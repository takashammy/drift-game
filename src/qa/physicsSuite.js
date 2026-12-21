import { cloneTuning, RENDER_CONFIG } from '../config/constants.js';
import { createVehicle, resetVehicle, stepPhysics } from '../engine/physics.js';
import { defaultProfile } from '../garage/garageStore.js';

const DT = 1 / RENDER_CONFIG.physicsHz;

// 5 representative chassis spanning FR, AWD, Rally1, Group B AWD, and MR -> 5 * 8 = 40 tests!
export const QA_CARS = [
  { id: 'ae86Trueno',    preset: 'tougeDrift', label: 'AE86 (FR)',         t0100: [5.0, 6.2] },
  { id: 'impreza555',    preset: 'rally',      label: 'Impreza 555 (AWD)', t0100: [3.8, 4.5] },
  { id: 'grYarisRally1', preset: 'rally',      label: 'GR Yaris Rally1',   t0100: [2.7, 3.2] },
  { id: 'caymanGT4',     preset: 'trackGrip',  label: 'Cayman GT4 (MR)',   t0100: [3.8, 4.5] },
  { id: 'audiQuattroS1', preset: 'rally',      label: 'Quattro S1 (AWD)',  t0100: [2.7, 3.2] },
];

function makeFlatTrack(surfaceId = 'tarmac', wallX = null, gutterCfg = null) {
  return {
    sampleHeight: (x, z) => {
      if (gutterCfg && x >= gutterCfg.xMin && x <= gutterCfg.xMax) return -0.095;
      void z;
      return 0;
    },
    sampleHeightAndNormal: (x, z) => {
      const y = gutterCfg && x >= gutterCfg.xMin && x <= gutterCfg.xMax ? -0.095 : 0;
      void z;
      return { y, nx: 0, ny: 1, nz: 0, velYAlongVelocity: () => 0 };
    },
    sampleSurface: (x) => {
      if (gutterCfg && x >= gutterCfg.xMin && x <= gutterCfg.xMax) {
        return {
          surfaceId: 'gutter',
          gutterSide: gutterCfg.side,
          gutterDirX: gutterCfg.inX,
          gutterDirZ: gutterCfg.inZ,
        };
      }
      return { surfaceId };
    },
    sampleBarrier: (wx) => {
      if (wallX == null) return { penetration: 0, nx: 0, nz: 0 };
      if (wallX > 0 && wx > wallX) {
        return { penetration: wx - wallX, nx: -1, nz: 0 };
      }
      if (wallX < 0 && wx < wallX) {
        return { penetration: wallX - wx, nx: 1, nz: 0 };
      }
      return { penetration: 0, nx: 0, nz: 0 };
    },
  };
}

function makeRampTrack() {
  const halfLen = 11.5;
  const zCenter = 60;
  const peakH = 3.15;
  const halfW = 8.0;
  const heightAt = (x, z) => {
    if (Math.abs(x) > halfW) return 0;
    const dz = z - zCenter;
    if (dz < -halfLen || dz > 0) return 0;
    // Smooth upward ramp ending cleanly at crest (z = zCenter) -> drop-off cliff for clean launch!
    const t = (dz + halfLen) / halfLen;
    return 0.5 * (1 - Math.cos(Math.PI * t)) * peakH;
  };
  const dhdzAt = (x, z) => {
    if (Math.abs(x) > halfW) return 0;
    const dz = z - zCenter;
    if (dz < -halfLen || dz > 0) return 0;
    const t = (dz + halfLen) / halfLen;
    return (0.5 * Math.PI * Math.sin(Math.PI * t) * peakH) / halfLen;
  };
  return {
    sampleHeight: heightAt,
    sampleHeightAndNormal: (x, z) => {
      const y = heightAt(x, z);
      const slope = dhdzAt(x, z);
      const inv = 1 / Math.hypot(0, 1, -slope);
      return {
        y,
        nx: 0,
        ny: inv,
        nz: -slope * inv,
        velYAlongVelocity: (_vx, vz) => vz * slope,
      };
    },
    sampleSurface: () => ({ surfaceId: 'tarmac' }),
    sampleBarrier: (wx) => {
      if (Math.abs(wx) > 12) return { penetration: Math.abs(wx) - 12, nx: -Math.sign(wx), nz: 0 };
      return { penetration: 0, nx: 0, nz: 0 };
    },
  };
}

function runSteps(v, track, durationSec, inputFn) {
  const n = Math.round(durationSec / DT);
  let tel = null;
  for (let i = 0; i < n; i++) {
    const t = i * DT;
    tel = stepPhysics(v, inputFn(t, v, tel), track, DT);
  }
  return tel;
}

function makeCar(entry, overrideTune = null) {
  const tune = { ...cloneTuning(entry.preset), ...(overrideTune || {}) };
  const v = createVehicle(entry.id, tune, defaultProfile(entry.id));
  return v;
}

function test1LaunchAndStraight(entry) {
  const track = makeFlatTrack('tarmac');
  const v = makeCar(entry);
  resetVehicle(v, { x: 0, y: 0, z: 0, yaw: 0 });
  let t100 = null;
  let maxWander = 0;
  for (let i = 0; i < Math.round(8.0 / DT); i++) {
    const t = i * DT;
    const tel = stepPhysics(v, { steer: 0, throttle: 1, brake: 0, handbrake: 0, isGyro: false }, track, DT);
    maxWander = Math.max(maxWander, Math.abs(v.pos.x));
    if (t100 == null && tel.speedKmh >= 100) t100 = t;
  }
  const [lo, hi] = entry.t0100;
  const pass = t100 != null && t100 >= Math.min(2.4, lo - 0.35) && t100 <= Math.max(6.8, hi + 0.45) && maxWander < 0.15;
  return {
    name: '1_Launch_Straight',
    car: entry.id,
    pass,
    metrics: `0-100=${t100 == null ? 'DNF' : t100.toFixed(2) + 's'} (target ${lo}-${hi}s), wander=${maxWander.toFixed(4)}m`,
    t100,
    maxWander,
  };
}

function test2NormalCornering(entry) {
  const track = makeFlatTrack('tarmac');
  const v = makeCar(entry);
  resetVehicle(v, { x: 0, y: 0, z: 0, yaw: 0 });
  // Bring up to 80 km/h
  v.vel.set(0, 0, 80 / 3.6);
  v.gear = 3;
  v.rpm = 4800;
  let peakLatG = 0;
  let maxSlip = 0;
  for (let i = 0; i < Math.round(2.5 / DT); i++) {
    const tel = stepPhysics(v, { steer: 0.72, throttle: 0.35, brake: 0, handbrake: 0, isGyro: false }, track, DT);
    peakLatG = Math.max(peakLatG, Math.abs(tel.latG));
    maxSlip = Math.max(maxSlip, Math.abs(tel.slipAngleDeg));
  }
  const turnedDeg = Math.abs(v.yaw * (180 / Math.PI));
  const pass = peakLatG >= 0.88 && peakLatG <= 1.38 && maxSlip < 16 && turnedDeg > 34;
  return {
    name: '2_Normal_Cornering',
    car: entry.id,
    pass,
    metrics: `peakLatG=${peakLatG.toFixed(2)}G, maxSlip=${maxSlip.toFixed(1)}deg, turn=${turnedDeg.toFixed(1)}deg`,
  };
}

function test3HandbrakeDrift(entry) {
  const track = makeFlatTrack('tarmac');
  const v = makeCar(entry);
  resetVehicle(v, { x: 0, y: 0, z: 0, yaw: 0 });
  v.vel.set(0, 0, 82 / 3.6);
  v.gear = 3;
  v.rpm = 5200;

  let peakSlip = 0;
  let holdSlipSum = 0;
  let holdCount = 0;
  let maxYawRate = 0;
  let exitSlip = 0;

  // 0.0-0.48s: Initiate drift with handbrake + steering left
  // 0.48-2.05s: Counter-steer & hold throttle
  // 2.05-3.25s: Lift throttle & center steering -> clean grip exit
  let tel = null;
  for (let i = 0; i < Math.round(3.25 / DT); i++) {
    const t = i * DT;
    let inp;
    if (t < 0.48) {
      inp = { steer: 0.85, throttle: 0.80, brake: 0, handbrake: 1, isGyro: false };
    } else if (t < 2.05) {
      const slipDeg = tel ? tel.slipAngleDeg : 0;
      // On left drift, slipDeg < 0; positive steer turns into corner, negative counter-steers.
      const holdSteer = Math.max(-0.75, Math.min(0.75, slipDeg * 0.025 + 0.55));
      inp = { steer: holdSteer, throttle: 0.90, brake: 0, handbrake: 0, isGyro: false };
    } else {
      inp = { steer: 0, throttle: 0, brake: 0, handbrake: 0, isGyro: false };
    }
    tel = stepPhysics(v, inp, track, DT);
    const slipAbs = Math.abs(tel.slipAngleDeg);
    peakSlip = Math.max(peakSlip, slipAbs);
    maxYawRate = Math.max(maxYawRate, Math.abs(tel.yawRate));
    if (t >= 0.65 && t < 2.0) {
      holdSlipSum += slipAbs;
      holdCount += 1;
    }
    exitSlip = slipAbs;
  }
  const avgHold = holdCount ? holdSlipSum / holdCount : 0;
  const pass = peakSlip >= 18 && peakSlip <= 44 && avgHold >= 13 && maxYawRate <= 2.15 && exitSlip < 10;
  return {
    name: '3_Handbrake_Drift',
    car: entry.id,
    pass,
    metrics: `peak=${peakSlip.toFixed(1)}deg, hold=${avgHold.toFixed(1)}deg, maxYaw=${maxYawRate.toFixed(2)}rad/s, exit=${exitSlip.toFixed(1)}deg`,
  };
}

function test4GyroTremorAndFlick(entry) {
  const track = makeFlatTrack('tarmac');
  // A. Straight 6 Hz +/- 2 deg wrist tremor rejection
  const v1 = makeCar(entry);
  resetVehicle(v1, { x: 0, y: 0, z: 0, yaw: 0 });
  v1.vel.set(0, 0, 95 / 3.6);
  v1.gear = 4;
  let straightMaxWobble = 0;
  for (let i = 0; i < Math.round(1.5 / DT); i++) {
    const t = i * DT;
    const tiltDeg = 2.0 * Math.sin(2 * Math.PI * 6 * t);
    const tel = stepPhysics(v1, { steer: -tiltDeg / 30, throttle: 0.5, brake: 0, handbrake: 0, isGyro: true }, track, DT);
    straightMaxWobble = Math.max(straightMaxWobble, Math.abs(tel.steerAngleDeg));
  }

  // B. Mid-corner 10 deg sweeper + 6 Hz +/- 2 deg tremor
  const v2 = makeCar(entry);
  resetVehicle(v2, { x: 0, y: 0, z: 0, yaw: 0 });
  v2.vel.set(0, 0, 85 / 3.6);
  v2.gear = 3;
  runSteps(v2, track, 0.8, () => ({ steer: -10 / 30, throttle: 0.55, brake: 0, handbrake: 0, isGyro: true }));
  let minSteer = Infinity;
  let maxSteer = -Infinity;
  for (let i = 0; i < Math.round(1.0 / DT); i++) {
    const t = i * DT;
    const tiltDeg = 10.0 + 2.0 * Math.sin(2 * Math.PI * 6 * t);
    const tel = stepPhysics(v2, { steer: -tiltDeg / 30, throttle: 0.55, brake: 0, handbrake: 0, isGyro: true }, track, DT);
    minSteer = Math.min(minSteer, tel.steerAngleDeg);
    maxSteer = Math.max(maxSteer, tel.steerAngleDeg);
  }
  const rippleHalf = (maxSteer - minSteer) * 0.5;

  // C. Fast -28 deg opposite-lock flick response (< 140 ms to 65% lock)
  const v3 = makeCar(entry);
  resetVehicle(v3, { x: 0, y: 0, z: 0, yaw: 0 });
  v3.vel.set(0, 0, 75 / 3.6);
  v3.gear = 3;
  // Warm up filter while driving straight so flick measures true dynamic rise time
  runSteps(v3, track, 0.1, () => ({ steer: 0, throttle: 0.5, brake: 0, handbrake: 0, isGyro: true }));
  let flickTimeMs = null;
  const targetInput = 28 / 30;
  const uTarget = (targetInput - 2.5 / 30) / (1 - 2.5 / 30);
  const targetShaped = 0.55 * uTarget + 0.45 * uTarget * uTarget * uTarget;
  for (let i = 0; i < Math.round(0.4 / DT); i++) {
    const t = i * DT;
    stepPhysics(v3, { steer: targetInput, throttle: 0.5, brake: 0, handbrake: 0, isGyro: true }, track, DT);
    if (flickTimeMs == null && v3.steerFiltered >= 0.65 * targetShaped) {
      flickTimeMs = t * 1000;
    }
  }

  const pass = straightMaxWobble < 0.6 && rippleHalf < 0.85 && flickTimeMs != null && flickTimeMs < 140;
  return {
    name: '4_Gyro_OneEuro',
    car: entry.id,
    pass,
    metrics: `wobble=${straightMaxWobble.toFixed(2)}deg, ripple=+/-${rippleHalf.toFixed(2)}deg, flick=${flickTimeMs == null ? 'DNF' : flickTimeMs.toFixed(0) + 'ms'}`,
  };
}

function test5GlancingWallScrape(entry) {
  const track = makeFlatTrack('tarmac', 6.0);
  const v = makeCar(entry);
  const initSpeed = 100 / 3.6;
  const angleRad = 15 * (Math.PI / 180);
  // Heading slightly toward +X wall (yaw = +15 deg)
  resetVehicle(v, { x: 4.5, y: 0, z: 0, yaw: angleRad });
  v.vel.set(Math.sin(angleRad) * initSpeed, 0, Math.cos(angleRad) * initSpeed);
  v.gear = 4;
  let maxVy = 0;
  let hitCount = 0;
  for (let i = 0; i < Math.round(1.0 / DT); i++) {
    const tel = stepPhysics(v, { steer: 0, throttle: 0.4, brake: 0, handbrake: 0, isGyro: false }, track, DT);
    maxVy = Math.max(maxVy, Math.abs(v.vel.y));
    if (tel.wallHitImpulse > 0 || tel.wallScraping) hitCount += 1;
  }
  const endSpeed = Math.hypot(v.vel.x, v.vel.z);
  const retention = endSpeed / initSpeed;
  const alignErrDeg = Math.abs(v.yaw * (180 / Math.PI));
  const pass = hitCount > 0 && retention >= 0.62 && retention <= 0.93 && alignErrDeg < 20 && maxVy < 0.6;
  return {
    name: '5_Glancing_Scrape',
    car: entry.id,
    pass,
    metrics: `ret=${(retention * 100).toFixed(1)}%, alignErr=${alignErrDeg.toFixed(1)}deg, maxVy=${maxVy.toFixed(2)}`,
  };
}

function test6SteepWallCrash(entry) {
  const track = makeFlatTrack('tarmac', 6.0);
  const v = makeCar(entry);
  const initSpeed = 90 / 3.6;
  const angleRad = 55 * (Math.PI / 180);
  resetVehicle(v, { x: 3.8, y: 0, z: 0, yaw: angleRad });
  v.vel.set(Math.sin(angleRad) * initSpeed, 0, Math.cos(angleRad) * initSpeed);
  v.gear = 3;
  let everAir = false;
  let maxVy = 0;
  let postImpactSpeed = null;
  const totalSteps = Math.round(0.6 / DT);
  const impactStep = Math.round(0.04 / DT);
  for (let i = 0; i < totalSteps; i++) {
    const tel = stepPhysics(v, { steer: 0, throttle: 0, brake: 0, handbrake: 0, isGyro: false }, track, DT);
    if (tel.airborne) everAir = true;
    maxVy = Math.max(maxVy, Math.abs(v.vel.y));
    if (i === impactStep) postImpactSpeed = Math.hypot(v.vel.x, v.vel.z);
  }
  const endSpeed = postImpactSpeed ?? Math.hypot(v.vel.x, v.vel.z);
  const eLoss = 1 - (endSpeed * endSpeed) / (initSpeed * initSpeed);
  const pass = !everAir && maxVy < 0.1 && eLoss >= 0.35 && eLoss <= 0.85;
  return {
    name: '6_Steep_Crash',
    car: entry.id,
    pass,
    metrics: `eLoss=${(eLoss * 100).toFixed(1)}%, air=${everAir}, maxVy=${maxVy.toFixed(2)}`,
  };
}

function test7BallisticJump(entry) {
  const track = makeRampTrack();
  const v = makeCar(entry);
  resetVehicle(v, { x: 0, y: 0, z: 10, yaw: 0 });
  v.vel.set(0, 0, 125 / 3.6);
  v.gear = 4;
  let wallHits = 0;
  for (let i = 0; i < Math.round(3.5 / DT); i++) {
    const tel = stepPhysics(v, { steer: 0, throttle: 1, brake: 0, handbrake: 0, isGyro: false }, track, DT);
    if (tel.wallHitImpulse > 0) wallHits += 1;
  }
  const pass = v.lastJumpAirSec >= 0.65 && v.lastJumpDistM >= 20 && wallHits === 0 && !v.airborne;
  return {
    name: '7_Ballistic_Jump',
    car: entry.id,
    pass,
    metrics: `air=${v.lastJumpAirSec.toFixed(2)}s, dist=${v.lastJumpDistM.toFixed(1)}m, walls=${wallHits}`,
  };
}

function test8GravelAndGutter(entry) {
  // A. Gravel powerslide
  const gravelTrack = makeFlatTrack('gravel');
  const v1 = makeCar(entry);
  resetVehicle(v1, { x: 0, y: 0, z: 0, yaw: 0 });
  v1.vel.set(0, 0, 74 / 3.6);
  v1.gear = 3;
  let peakSlip = 0;
  let holdSum = 0;
  let holdN = 0;
  for (let i = 0; i < Math.round(2.2 / DT); i++) {
    const t = i * DT;
    const inp = t < 0.45
      ? { steer: 0.9, throttle: 0.9, brake: 0, handbrake: 1, isGyro: false }
      : { steer: 0.65, throttle: 0.95, brake: 0, handbrake: 0, isGyro: false };
    const tel = stepPhysics(v1, inp, gravelTrack, DT);
    const s = Math.abs(tel.slipAngleDeg);
    peakSlip = Math.max(peakSlip, s);
    if (t >= 0.55 && t < 2.0) {
      holdSum += s;
      holdN += 1;
    }
  }
  const gravelHold = holdN ? holdSum / holdN : 0;

  // B. Passive gutter hook + clean steer-out (wall is on right side = -X; left=+X is inward)
  const gutterTrack = makeFlatTrack('tarmac', -4.6, { xMin: -3.2, xMax: -1.6, side: -1, inX: 1, inZ: 0 });
  const v2 = makeCar(entry);
  resetVehicle(v2, { x: -2.4, y: -0.095, z: 0, yaw: 0 });
  v2.vel.set(-0.9, 0, 18); // gentle drift toward right-side gutter/wall
  v2.gear = 2;
  let hooked = false;
  let wallHits = 0;
  for (let i = 0; i < Math.round(0.65 / DT); i++) {
    const tel = stepPhysics(v2, { steer: -0.05, throttle: 0.5, brake: 0, handbrake: 0, isGyro: false }, gutterTrack, DT);
    if (tel.gutterHooked) hooked = true;
    if (tel.wallHitImpulse > 0) wallHits += 1;
  }
  // Steer LEFT (+0.65, away from -X wall back onto tarmac at x = 0)
  for (let i = 0; i < Math.round(0.9 / DT); i++) {
    const tel = stepPhysics(v2, { steer: 0.65, throttle: 0.6, brake: 0, handbrake: 0, isGyro: false }, gutterTrack, DT);
    if (tel.wallHitImpulse > 0) wallHits += 1;
  }
  const clearedGutter = v2.pos.x > -1.2;

  const pass = peakSlip >= 18 && peakSlip <= 46 && gravelHold >= 14 && hooked && wallHits === 0 && clearedGutter;
  return {
    name: '8_Gravel_Gutter',
    car: entry.id,
    pass,
    metrics: `gravelPeak=${peakSlip.toFixed(1)}deg, gravelHold=${gravelHold.toFixed(1)}deg, hooked=${hooked}, walls=${wallHits}, exitX=${v2.pos.x.toFixed(2)}m`,
  };
}

export function runPhysicsSuite() {
  const results = [];
  for (const entry of QA_CARS) {
    results.push(test1LaunchAndStraight(entry));
    results.push(test2NormalCornering(entry));
    results.push(test3HandbrakeDrift(entry));
    results.push(test4GyroTremorAndFlick(entry));
    results.push(test5GlancingWallScrape(entry));
    results.push(test6SteepWallCrash(entry));
    results.push(test7BallisticJump(entry));
    results.push(test8GravelAndGutter(entry));
  }
  const passed = results.filter((r) => r.pass).length;
  return {
    total: results.length,
    passed,
    failed: results.length - passed,
    allPass: passed === results.length,
    results,
  };
}
