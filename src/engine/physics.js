import { CAR_PHYSICS_OVERRIDES, RENDER_CONFIG, SURFACES } from '../config/constants.js';
import { computeEffectivePhysics, defaultProfile } from '../garage/garageStore.js';

const GEARS = [3.42, 2.14, 1.55, 1.22, 1.0, 0.84];
const REVERSE = 2.6;
const MAX_REVERSE_MS = 8.4; // ~30 km/h realistic reverse governor
const IDLE_RPM = 900;
const REDLINE = 7500;

const G_HORIZ = 9.81;
const G_JUMP = 14.5;
const AIR_DENSITY = 1.225;
const FRONTAL_AREA_DEFAULT = 2.05;
const DEFAULT_HALF_WIDTH = 0.90;
const DEFAULT_HALF_LENGTH = 2.15;

// Calibrated drivetrain force scaling per car so 0-100 km/h sits cleanly in:
//   ~2.7-3.2 s: grYarisRally1 / audiQuattroS1
//   ~3.8-4.5 s: impreza555 / evoVI / skylineR32 / caymanGT4 / amgGtTrack
//   ~5.0-6.2 s: ae86Trueno / lanciaStratos / rx7FD3S
const CAR_CALIBRATION = {
  grYarisRally1: { driveGain: 0.84, finalDriveBase: 4.05, downforceCoef: 0.0026, frontalArea: 2.05, halfW: 0.93, halfL: 2.06 },
  audiQuattroS1: { driveGain: 0.65, finalDriveBase: 3.90, downforceCoef: 0.0028, frontalArea: 2.12, halfW: 0.95, halfL: 2.12 },
  impreza555:    { driveGain: 0.72, finalDriveBase: 3.85, downforceCoef: 0.0016, frontalArea: 2.02, halfW: 0.88, halfL: 2.17 },
  evoVI:         { driveGain: 0.68, finalDriveBase: 3.85, downforceCoef: 0.0018, frontalArea: 2.04, halfW: 0.89, halfL: 2.18 },
  skylineR32:    { driveGain: 0.90, finalDriveBase: 3.65, downforceCoef: 0.0016, frontalArea: 2.06, halfW: 0.88, halfL: 2.27 },
  caymanGT4:     { driveGain: 0.95, finalDriveBase: 3.80, downforceCoef: 0.0024, frontalArea: 1.92, halfW: 0.90, halfL: 2.22 },
  amgGtTrack:    { driveGain: 0.56, finalDriveBase: 3.12, downforceCoef: 0.0034, frontalArea: 2.08, halfW: 0.96, halfL: 2.29 },
  rx7FD3S:       { driveGain: 0.86, finalDriveBase: 3.85, downforceCoef: 0.0014, frontalArea: 1.88, halfW: 0.88, halfL: 2.14 },
  ae86Trueno:    { driveGain: 1.05, finalDriveBase: 4.30, downforceCoef: 0.0008, frontalArea: 1.88, halfW: 0.82, halfL: 2.09 },
  lanciaStratos: { driveGain: 0.72, finalDriveBase: 3.60, downforceCoef: 0.0012, frontalArea: 1.80, halfW: 0.88, halfL: 1.86 },
};

const SURFACE_PROPS = {
  tarmac: { grip: 1.12, peakSlipDeg: 7.5,  slideRetention: 0.84, rollingRes: 0.014, dragScale: 1.0 },
  curb:   { grip: 1.04, peakSlipDeg: 8.0,  slideRetention: 0.84, rollingRes: 0.018, dragScale: 1.0 },
  gravel: { grip: 0.78, peakSlipDeg: 11.5, slideRetention: 0.88, rollingRes: 0.032, dragScale: 1.18 },
  grass:  { grip: 0.60, peakSlipDeg: 11.0, slideRetention: 0.85, rollingRes: 0.048, dragScale: 1.28 },
  snow:   { grip: 0.54, peakSlipDeg: 10.0, slideRetention: 0.86, rollingRes: 0.028, dragScale: 1.12 },
  gutter: { grip: 1.08, peakSlipDeg: 7.5,  slideRetention: 0.86, rollingRes: 0.020, dragScale: 1.05 },
};

function makeVec3(x = 0, y = 0, z = 0) {
  return {
    x,
    y,
    z,
    set(nx, ny, nz) {
      this.x = nx;
      this.y = ny;
      this.z = nz;
      return this;
    },
    copy(v) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    },
    clone() {
      return makeVec3(this.x, this.y, this.z);
    },
    distanceTo(v) {
      return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z);
    },
    multiplyScalar(s) {
      this.x *= s;
      this.y *= s;
      this.z *= s;
      return this;
    },
    add(v) {
      this.x += v.x;
      this.y += v.y;
      this.z += v.z;
      return this;
    },
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function degToRad(d) {
  return d * (Math.PI / 180);
}

function radToDeg(r) {
  return r * (180 / Math.PI);
}

// One-Euro adaptive low-pass filter for crisp wrist-tremor rejection + instant flicks.
function createOneEuroState(minCutoff = 1.8, dCutoff = 1.2, beta = 1.45) {
  return {
    minCutoff,
    dCutoff,
    beta,
    xPrev: 0,
    dxPrev: 0,
    initialized: false,
  };
}

function oneEuroAlpha(cutoffHz, dt) {
  const tau = 1 / (2 * Math.PI * Math.max(0.01, cutoffHz));
  return 1 / (1 + tau / Math.max(1e-5, dt));
}

function stepOneEuro(state, raw, dt) {
  if (!state.initialized) {
    state.xPrev = raw;
    state.dxPrev = 0;
    state.initialized = true;
    return raw;
  }
  const safeDt = Math.max(1e-5, dt);
  const dx = (raw - state.xPrev) / safeDt;
  const ad = oneEuroAlpha(state.dCutoff, safeDt);
  const edx = ad * dx + (1 - ad) * state.dxPrev;
  const cutoff = clamp(state.minCutoff + state.beta * Math.abs(edx), state.minCutoff, 16.0);
  const a = oneEuroAlpha(cutoff, safeDt);
  const out = a * raw + (1 - a) * state.xPrev;
  state.xPrev = out;
  state.dxPrev = edx;
  return out;
}

function resetOneEuro(state) {
  state.xPrev = 0;
  state.dxPrev = 0;
  state.initialized = false;
}

export function createVehicle(carId, tuning, profile) {
  const base = CAR_PHYSICS_OVERRIDES[carId] || CAR_PHYSICS_OVERRIDES.impreza555;
  const spec = computeEffectivePhysics(base, profile || defaultProfile(carId));
  const cal = CAR_CALIBRATION[carId] || CAR_CALIBRATION.impreza555;
  spec.driveGain = cal.driveGain;
  spec.finalDriveBase = cal.finalDriveBase;
  spec.downforceCoef = cal.downforceCoef;
  spec.frontalArea = cal.frontalArea || FRONTAL_AREA_DEFAULT;
  spec.halfWidth = cal.halfW || DEFAULT_HALF_WIDTH;
  spec.halfLength = cal.halfL || DEFAULT_HALF_LENGTH;

  return {
    carId,
    spec,
    tuning: { ...tuning },
    pos: makeVec3(),
    vel: makeVec3(),
    yaw: 0,
    yawRate: 0,
    heave: 0,
    heaveVel: 0,
    suspCompress: 0,
    suspVel: 0,
    pitch: 0,
    roll: 0,
    groundPitch: 0,
    groundRoll: 0,
    rpm: IDLE_RPM,
    gear: 1,
    shiftCooldown: 0,
    steerAngleDeg: 0,
    steerFiltered: 0,
    steerOneEuro: createOneEuroState(1.8, 1.2, 1.45),
    driftState: 0,
    airborne: false,
    airTimeSec: 0,
    airLaunchX: 0,
    airLaunchZ: 0,
    lastJumpAirSec: 0,
    lastJumpDistM: 0,
    lastHeight: 0,
    wallHitImpulse: 0,
    wallScraping: false,
    wallNormalX: 0,
    wallNormalZ: 0,
    wallContactX: 0,
    wallContactY: 0,
    wallContactZ: 0,
    gutterHooked: false,
    gutterSide: 0,
    lastLatG: 0,
    justShifted: false,
    justBackfired: false,
    prevThrottle: 0,
  };
}

export function resetVehicle(vehicle, spawn) {
  vehicle.pos.set(spawn.x || 0, spawn.y || 0, spawn.z || 0);
  vehicle.vel.set(0, 0, 0);
  vehicle.yaw = spawn.yaw || 0;
  vehicle.yawRate = 0;
  vehicle.heave = spawn.y || 0;
  vehicle.heaveVel = 0;
  vehicle.suspCompress = 0;
  vehicle.suspVel = 0;
  vehicle.pitch = 0;
  vehicle.roll = 0;
  vehicle.groundPitch = 0;
  vehicle.groundRoll = 0;
  vehicle.rpm = IDLE_RPM;
  vehicle.gear = 1;
  vehicle.shiftCooldown = 0;
  vehicle.steerAngleDeg = 0;
  vehicle.steerFiltered = 0;
  resetOneEuro(vehicle.steerOneEuro);
  vehicle.driftState = 0;
  vehicle.airborne = false;
  vehicle.airTimeSec = 0;
  vehicle.airLaunchX = spawn.x || 0;
  vehicle.airLaunchZ = spawn.z || 0;
  vehicle.lastJumpAirSec = 0;
  vehicle.lastJumpDistM = 0;
  vehicle.lastHeight = spawn.y || 0;
  vehicle.wallHitImpulse = 0;
  vehicle.wallScraping = false;
  vehicle.wallNormalX = 0;
  vehicle.wallNormalZ = 0;
  vehicle.gutterHooked = false;
  vehicle.gutterSide = 0;
  vehicle.lastLatG = 0;
  vehicle.justShifted = false;
  vehicle.justBackfired = false;
  vehicle.prevThrottle = 0;
}

export function setVehicleTuning(vehicle, tuning) {
  vehicle.tuning = { ...tuning };
}

/**
 * Progressive Magic-Formula style lateral tire curve with continuous decay
 * toward slideRetention (zero step discontinuity at peak slip angle).
 */
export function smoothTireForce(slipRad, muLoad, surfaceProps) {
  const peak = degToRad(surfaceProps.peakSlipDeg || 8.0);
  const absSlip = Math.abs(slipRad);
  if (absSlip < 1e-6) return 0;
  const x = absSlip / Math.max(0.02, peak);
  const rise = Math.sin(1.42 * Math.atan(1.38 * x)) / Math.sin(1.42 * Math.atan(1.38));
  const retention = surfaceProps.slideRetention ?? 0.84;
  const decay = x <= 1.0 ? 1.0 : retention + (1.0 - retention) * Math.exp(-1.15 * (x - 1.0));
  return -Math.sign(slipRad) * clamp(rise, 0, 1.02) * decay * muLoad;
}

/**
 * Adaptive One-Euro phone-gyro + keyboard steering conditioning with
 * grip-locked speed sensitivity and counter-steer bonus.
 */
export function conditionSteering(vehicle, input, fwdSpeed, slipAngle, dt) {
  const spec = vehicle.spec;
  const tune = vehicle.tuning;
  const isGyro = !!input.isGyro;
  const rawSteer = clamp(input.steer || 0, -1, 1);
  const speedAbs = Math.abs(fwdSpeed);
  const driftAssist = clamp(tune.driftAssist ?? 0.35, 0, 1);

  if (isGyro) {
    // Respect phone deadzone slider (clamped safely to 1.5..6 deg; default 2.5 deg -> 0.083)
    const dzDeg = clamp(Number(input.deadzoneDeg) || 2.5, 1.5, 6.0);
    const dz = dzDeg / 30;
    const absRaw = Math.abs(rawSteer);
    let shaped = 0;
    if (absRaw > dz) {
      const u = clamp((absRaw - dz) / (1 - dz), 0, 1);
      // Calm center + crisp 5-12 deg sweepers
      shaped = Math.sign(rawSteer) * (0.55 * u + 0.45 * u * u * u);
    }
    vehicle.steerFiltered = dt > 0 ? stepOneEuro(vehicle.steerOneEuro, shaped, dt) : shaped;
  } else {
    // Keyboard / gamepad: smooth exponential turn-in and crisp return-to-center
    const speedCalm = clamp(1 - speedAbs / 82, 0.52, 1.0);
    const centering = Math.abs(rawSteer) < Math.abs(vehicle.steerFiltered) || Math.sign(rawSteer) !== Math.sign(vehicle.steerFiltered);
    const rate = centering ? 12.5 : 7.8 * speedCalm;
    const alpha = dt > 0 ? 1 - Math.exp(-rate * dt) : 1;
    vehicle.steerFiltered = lerp(vehicle.steerFiltered, rawSteer, alpha);
    if (Math.abs(rawSteer) < 0.01 && Math.abs(vehicle.steerFiltered) < 0.002) vehicle.steerFiltered = 0;
  }

  // Grip-locked speed-sensitive max steer angle
  const delta0 = degToRad(tune.maxSteerDeg || spec.maxSteerDeg || 34);
  const steerSens = clamp(tune.steerSens ?? 1.0, 0.65, 1.35);
  let maxSteerRad = (delta0 / (1 + Math.pow(speedAbs / 19.5, 1.45))) * steerSens;

  // Give ample counter-steer lock whenever sliding opposite to steering input
  const counterSteering = vehicle.steerFiltered !== 0 && Math.abs(slipAngle) > 0.08
    && Math.sign(vehicle.steerFiltered) === Math.sign(slipAngle);
  if (counterSteering || vehicle.driftState > 0.25) {
    maxSteerRad += clamp(Math.abs(slipAngle) * 0.72, 0, 0.28);
  }

  let steerRad = vehicle.steerFiltered * maxSteerRad;

  // Simulated pneumatic-trail self-aligning counter-steer for phone gyro.
  // Note: On a LEFT drift (yawRate > 0), car velocity points RIGHT relative to nose
  // (latSpeed < 0 => slipAngle < 0). Counter-steering RIGHT requires NEGATIVE steerRad,
  // so the self-aligning torque term uses +slipAngle (NOT -slipAngle).
  if (isGyro && !vehicle.airborne && fwdSpeed > 7.0 && Math.abs(slipAngle) > 0.10) {
    const pneuTrail = clamp(slipAngle * 0.22 * Math.max(0.45, driftAssist), -0.16, 0.16);
    steerRad += pneuTrail;
  }

  steerRad = clamp(steerRad, -degToRad(52), degToRad(52));
  vehicle.steerAngleDeg = radToDeg(steerRad);
  return steerRad;
}

/**
 * Optimal 4-corner rigid-body OBB wall collision solver.
 * Projects all 4 chassis corners against dynamic local track barrier bounds.
 */
export function solveOBBWallCollision(vehicle, track, dt) {
  const spec = vehicle.spec;
  const hw = spec.halfWidth || DEFAULT_HALF_WIDTH;
  const hl = spec.halfLength || DEFAULT_HALF_LENGTH;
  const fy = Math.cos(vehicle.yaw);
  const fx = Math.sin(vehicle.yaw);
  // Vehicle local left vector (+X left in this game's convention: yaw=0 faces +Z, left=+X)
  const lx = fy;
  const lz = -fx;

  const corners = [
    [ hl,  hw], // FL
    [ hl, -hw], // FR
    [-hl,  hw], // RL
    [-hl, -hw], // RR
  ];

  const queryWall = typeof track.sampleBarrier === 'function'
    ? (wx, wz) => track.sampleBarrier(wx, wz)
    : null;

  if (!queryWall) {
    const hit = track.collideBounds ? track.collideBounds(vehicle.pos, vehicle.vel) : { hit: false, impulse: 0 };
    return {
      hit: !!hit.hit,
      impulse: hit.impulse || 0,
      scraping: !!hit.hit && Math.hypot(vehicle.vel.x, vehicle.vel.z) > 2.5,
      nx: hit.nx || 0,
      nz: hit.nz || 0,
      contactX: vehicle.pos.x,
      contactZ: vehicle.pos.z,
    };
  }

  let maxPen = 0;
  let wSum = 0;
  let rxSum = 0;
  let rzSum = 0;
  let nxSum = 0;
  let nzSum = 0;
  let cxSum = 0;
  let czSum = 0;

  for (let i = 0; i < 4; i++) {
    const [fl, side] = corners[i];
    const rx = fx * fl + lx * side;
    const rz = fy * fl + lz * side;
    const wx = vehicle.pos.x + rx;
    const wz = vehicle.pos.z + rz;
    const b = queryWall(wx, wz);
    if (!b || b.penetration <= 0) continue;
    const pen = b.penetration;
    if (pen > maxPen) maxPen = pen;
    wSum += pen;
    rxSum += rx * pen;
    rzSum += rz * pen;
    nxSum += b.nx * pen;
    nzSum += b.nz * pen;
    cxSum += wx * pen;
    czSum += wz * pen;
  }

  if (maxPen <= 0 || wSum <= 1e-6) {
    return { hit: false, impulse: 0, scraping: false, nx: 0, nz: 0, contactX: 0, contactZ: 0 };
  }

  const nLen = Math.hypot(nxSum, nzSum);
  const nx = nLen > 1e-6 ? nxSum / nLen : 0;
  const nz = nLen > 1e-6 ? nzSum / nLen : 1;

  // Push out by exact maximum penetration so chassis never clips through barriers
  vehicle.pos.x += nx * maxPen;
  vehicle.pos.z += nz * maxPen;

  const rx = rxSum / wSum;
  const rz = rzSum / wSum;
  const contactX = cxSum / wSum + nx * maxPen;
  const contactZ = czSum / wSum + nz * maxPen;

  const tx = -nz;
  const tz = nx;

  // Contact point velocity: v_c = v + omega x r (in XZ plane, +yawRate rotates +Z toward +X)
  const vcx = vehicle.vel.x + vehicle.yawRate * rz;
  const vcz = vehicle.vel.z - vehicle.yawRate * rx;

  const vn = vcx * nx + vcz * nz; // negative means moving INTO wall
  const vt = vcx * tx + vcz * tz;

  const mass = spec.massKg || 1230;
  const izz = spec.yawInertia || 2100;
  const rn = rz * nx - rx * nz;
  const rFwdProj = rx * fx + rz * fy;
  const impactSpeed = Math.max(0, -vn);
  const isRearGentleTap = rFwdProj < -0.5 && impactSpeed < 6.0;

  let impulse = 0;
  if (vn < 0) {
    const e = impactSpeed < 1.2 ? 0.0 : clamp(0.11 + (impactSpeed / 26) * 0.07, 0.11, 0.18);
    const angularScale = isRearGentleTap ? 0.42 : 0.92;
    const denom = (1 / mass) + (angularScale * rn * rn) / izz;
    const jn = -(1 + e) * vn / denom;

    vehicle.vel.x += (jn * nx) / mass;
    vehicle.vel.z += (jn * nz) / mass;
    vehicle.yawRate += ((angularScale * rn * jn) / izz);

    // Coulomb impact friction (smooth steel guardrail slide, softened on rear drift taps)
    const mu = isRearGentleTap ? 0.07 : clamp(0.06 + (impactSpeed / 120) * 0.03, 0.06, 0.09);
    const jt = clamp(-mass * vt * 0.28, -mu * jn, mu * jn);
    const rt = rz * tx - rx * tz;
    vehicle.vel.x += (jt * tx) / mass;
    vehicle.vel.z += (jt * tz) / mass;
    vehicle.yawRate += (rt * jt * (isRearGentleTap ? 0.20 : 0.35)) / izz;

    impulse = jn / mass;
  }

  // dt-independent continuous scrape drag along the wall
  const speedT = Math.abs(vehicle.vel.x * tx + vehicle.vel.z * tz);
  const scraping = speedT > 1.2 && impulse < 2.0;
  if (scraping && dt > 0) {
    const scrapeAccel = 4.1 + 0.09 * speedT;
    const drop = Math.min(speedT, scrapeAccel * dt);
    const sSign = Math.sign(vehicle.vel.x * tx + vehicle.vel.z * tz) || 1;
    vehicle.vel.x -= tx * sSign * drop;
    vehicle.vel.z -= tz * sSign * drop;
  }

  // Determine whether the driver is actively steering away from the wall
  const wallOnLeft = (lx * nx + lz * nz) < 0; // inward normal points RIGHT (-lx) => wall is on LEFT (+lx)
  const steeringAway = (wallOnLeft && vehicle.steerFiltered < -0.10)
    || (!wallOnLeft && vehicle.steerFiltered > 0.10);

  // Clean steer-away peel-off: assist separating cleanly without wall stickiness
  if (steeringAway && dt > 0) {
    const vIn = vehicle.vel.x * nx + vehicle.vel.z * nz;
    if (vIn < 1.2) {
      const peelAccel = 6.5 * Math.abs(vehicle.steerFiltered);
      vehicle.vel.x += nx * peelAccel * dt;
      vehicle.vel.z += nz * peelAccel * dt;
    }
  } else {
    // Only align nose with wall tangent if angled INTO wall AND not steering away
    const fwdIntoWall = -(fx * nx + fy * nz);
    if (fwdIntoWall > 0.04 && dt > 0) {
      const desiredSign = Math.sign(vehicle.vel.x * tx + vehicle.vel.z * tz) || 1;
      const wallYaw = Math.atan2(tx * desiredSign, tz * desiredSign);
      const yawErr = wrapAngle(wallYaw - vehicle.yaw);
      const alignRate = isRearGentleTap ? 5.2 : impactSpeed > 6.0 ? 7.5 : 3.2;
      vehicle.yawRate = lerp(vehicle.yawRate, clamp(yawErr * alignRate, -1.75, 1.75), clamp(dt * 12, 0, 1));
    }
  }

  // Keep glancing impacts calm so cars don't snap-spin at 2.4 rad/s
  const maxImpactYaw = impactSpeed < 8.0 ? 1.65 : 2.15;
  vehicle.yawRate = clamp(vehicle.yawRate, -maxImpactYaw, maxImpactYaw);

  return {
    hit: true,
    impulse,
    scraping,
    nx,
    nz,
    contactX,
    contactZ,
  };
}

function sampleTrackGround(track, x, z) {
  if (typeof track.sampleHeightAndNormal === 'function') {
    return track.sampleHeightAndNormal(x, z);
  }
  const eps = 0.35;
  const y = track.sampleHeight(x, z);
  const yx = track.sampleHeight(x + eps, z);
  const yz = track.sampleHeight(x, z + eps);
  const dhdx = (yx - y) / eps;
  const dhdz = (yz - y) / eps;
  const invLen = 1 / Math.hypot(-dhdx, 1, -dhdz);
  return {
    y,
    nx: -dhdx * invLen,
    ny: 1 * invLen,
    nz: -dhdz * invLen,
    velYAlongVelocity(vx, vz) {
      return vx * dhdx + vz * dhdz;
    },
  };
}

export function stepPhysics(vehicle, input, track, dt = 1 / RENDER_CONFIG.physicsHz) {
  const safeInput = input || { steer: 0, throttle: 0, brake: 0, handbrake: 0, isGyro: false };
  const spec = vehicle.spec;
  const tune = vehicle.tuning;
  const mass = spec.massKg || 1230;
  const izz = spec.yawInertia || 2100;
  const wheelbase = spec.wheelbase || 2.5;
  const halfWB = wheelbase * 0.5;
  const safeDt = Math.max(0, dt);

  const surfInfo = track.sampleSurface ? track.sampleSurface(vehicle.pos.x, vehicle.pos.z) : { surfaceId: 'tarmac' };
  const surfId = surfInfo.surfaceId || 'tarmac';
  const surfProps = SURFACE_PROPS[surfId] || SURFACE_PROPS.tarmac;
  const ground = sampleTrackGround(track, vehicle.pos.x, vehicle.pos.z);

  const fx = Math.sin(vehicle.yaw);
  const fz = Math.cos(vehicle.yaw);
  const lx = fz;
  const lz = -fx;

  const fwdSpeed = vehicle.vel.x * fx + vehicle.vel.z * fz;
  const latSpeed = vehicle.vel.x * lx + vehicle.vel.z * lz;
  const horizSpeed = Math.hypot(vehicle.vel.x, vehicle.vel.z);
  const slipAngle = horizSpeed > 1.2 ? Math.atan2(latSpeed, Math.max(1.2, Math.abs(fwdSpeed))) : 0;

  // 1. Condition steering (One-Euro for gyro, smooth exponential for keyboard)
  const steerRad = conditionSteering(vehicle, safeInput, fwdSpeed, slipAngle, safeDt);

  // 2. Gearbox & engine RPM with hysteresis and clutch-slip launch
  vehicle.justShifted = false;
  vehicle.justBackfired = false;
  const throttle = clamp(safeInput.throttle || 0, 0, 1);
  const brake = clamp(safeInput.brake || 0, 0, 1);
  const handbrake = clamp(safeInput.handbrake || 0, 0, 1);
  updateGearbox(vehicle, throttle, brake, fwdSpeed, safeDt);

  if (vehicle.prevThrottle > 0.72 && throttle < 0.2 && vehicle.rpm > 4500 && safeDt > 0) {
    vehicle.justBackfired = true;
  }
  vehicle.prevThrottle = throttle;

  if (safeDt <= 1e-6) {
    return telemetry(vehicle, safeInput, surfInfo, fwdSpeed, latSpeed, slipAngle, horizSpeed);
  }

  // 3. Handbrake-gated drift state equilibrium [0, 1] + distinct FR/MR/AWD feel
  const isAWD = spec.drivetrain === 'AWD';
  const isMR = spec.drivetrain === 'MR';
  const isFR = !isAWD && !isMR; // FR or FMR
  const absSlipDeg = Math.abs(radToDeg(slipAngle));
  const reversing = vehicle.gear === 'R' && fwdSpeed < -0.15;

  // Subtle power-on drift trigger for FR/FMR (and lively MR) when on full throttle + steering!
  const powerOverActive = !reversing && !vehicle.airborne && throttle > 0.70
    && Math.abs(vehicle.steerFiltered) > 0.35 && horizSpeed > 9.0 && horizSpeed < 34.0;

  if (handbrake > 0.15 && horizSpeed > 4.0) {
    vehicle.driftState = Math.min(1, vehicle.driftState + 4.8 * safeDt);
  } else if (throttle > 0.25 && absSlipDeg > 8.0 && horizSpeed > 5.0) {
    vehicle.driftState = clamp(vehicle.driftState + 1.5 * safeDt, 0.25, 1.0);
  } else if (powerOverActive && isFR) {
    vehicle.driftState = Math.min(0.72, vehicle.driftState + 1.6 * safeDt);
  } else if (powerOverActive && isMR) {
    vehicle.driftState = Math.min(0.42, vehicle.driftState + 0.9 * safeDt);
  } else if (throttle <= 0.15) {
    vehicle.driftState = Math.max(0, vehicle.driftState - 5.2 * safeDt);
  } else {
    vehicle.driftState = Math.max(0, vehicle.driftState - 1.6 * safeDt);
  }

  // 4. Separate horizontal normal load (true g = 9.81 + modest aero downforce)
  const downforceN = mass * G_HORIZ * ((spec.downforceCoef || 0.0016) * 0.045) * (fwdSpeed * fwdSpeed);
  const totalNormalN = mass * G_HORIZ + downforceN;
  const loadShift = clamp(brake * 0.14 - throttle * 0.06 + handbrake * 0.08, -0.06, 0.20);
  const fzFront = totalNormalN * (0.50 + loadShift);
  const fzRear = totalNormalN * (0.50 - loadShift);

  const gripScale = spec.gripScale || 1.0;
  const rearBias = isAWD ? clamp(tune.centerDiffRearBias ?? spec.centerDiffRearBias ?? 0.55, 0.35, 0.85) : 1.0;
  const driftAssist = clamp(tune.driftAssist ?? 0.35, 0, 1);

  // 5. Drivetrain force (with Forza auto-clutch handbrake disengagement + soft rev limiter)
  const rawDriveForce = computeDriveForce(vehicle, throttle, brake, fwdSpeed);
  const hbClutch = 1 - handbrake * 0.92;
  const awdLaunchBonus = isAWD && Math.abs(fwdSpeed) < 16 ? 1.12 : 1.0;
  const maxTractionN = totalNormalN * surfProps.grip * gripScale * awdLaunchBonus * (isAWD ? 1.08 : 0.98);
  const driveForce = clamp(rawDriveForce * hbClutch, -maxTractionN * 0.6, maxTractionN);

  // 6. Real world-space aerodynamic drag (NEVER multiplied by mass) + rolling resistance
  const aeroDragN = 0.5 * AIR_DENSITY * (spec.dragCoeff || 0.34) * (spec.frontalArea || FRONTAL_AREA_DEFAULT)
    * surfProps.dragScale * fwdSpeed * Math.abs(fwdSpeed);
  const rollingN = surfProps.rollingRes * mass * G_HORIZ * Math.sign(fwdSpeed || 0);

  // Longitudinal braking & rear handbrake
  let brakeN = 0;
  if (vehicle.gear !== 'R' && brake > 0.01 && fwdSpeed > 0.25) {
    brakeN = Math.min(brake * (spec.brakeForceN || 14000), totalNormalN * surfProps.grip * gripScale * 1.12);
  }
  const hbBrakeN = handbrake > 0.01 && Math.abs(fwdSpeed) > 0.2
    ? 0.34 * (spec.handbrakeForceN || 7800) * handbrake * Math.sign(fwdSpeed)
    : 0;

  // Front & rear lateral tire grip (distinct FR / MR / AWD personality!)
  const looseSurf = surfId === 'gravel' || surfId === 'snow';
  const kammRear = isFR
    ? (looseSurf ? 0.35 : 0.42)
    : isMR
      ? 0.45
      : (looseSurf ? 0.41 : 0.47);
  const rearDriftFactor = lerp(
    1.0,
    Math.min(handbrake > 0.15 ? 0.52 : 1.0, kammRear + (1 - throttle) * 0.25),
    vehicle.driftState,
  );
  const rearGripMult = handbrake > 0.15 ? Math.min(rearDriftFactor, 0.52) : rearDriftFactor;
  const frontGripMult = isMR ? 1.06 : isAWD ? 1.03 : 1.04;

  const vxDenom = Math.max(2.6, Math.abs(fwdSpeed));
  const slipFront = Math.atan2(latSpeed + vehicle.yawRate * halfWB, vxDenom) - steerRad;
  const slipRear = Math.atan2(latSpeed - vehicle.yawRate * halfWB, vxDenom);

  let fyFront = 0;
  let fyRear = 0;
  let fxWorld = 0;
  let fzWorld = 0;
  let yawTorque = 0;

  if (!vehicle.airborne) {
    const muBase = surfProps.grip * gripScale;
    const muFront = muBase * frontGripMult * fzFront;
    const muRear = muBase * rearGripMult * fzRear;

    if (reversing) {
      // Textbook kinematic Ackermann steering while backing up:
      // steering LEFT (+steerRad) while moving backward (fwdSpeed < 0) swings rear LEFT,
      // rotating nose RIGHT (negative yawRate)!
      const revTargetYawRate = (fwdSpeed / wheelbase) * Math.tan(steerRad);
      const revAlpha = 1 - Math.exp(-9.0 * safeDt);
      vehicle.yawRate = lerp(vehicle.yawRate, clamp(revTargetYawRate, -1.65, 1.65), revAlpha);
      // Damp lateral slide smoothly during reversing
      const dampLat = Math.exp(-8.0 * safeDt);
      const nextLat = latSpeed * dampLat;
      const dLat = nextLat - latSpeed;
      fxWorld += lx * (dLat / safeDt) * mass;
      fzWorld += lz * (dLat / safeDt) * mass;
    } else {
      fyFront = smoothTireForce(slipFront, muFront, surfProps);
      fyRear = smoothTireForce(slipRear, muRear, surfProps);

      const lowSpeedFade = clamp(horizSpeed / 1.4, 0, 1);
      fyFront *= lowSpeedFade;
      fyRear *= lowSpeedFade;

      fxWorld += lx * (fyFront + fyRear);
      fzWorld += lz * (fyFront + fyRear);
      yawTorque += fyFront * halfWB - fyRear * halfWB;

      // Subtle authentic throttle oversteer kick on FR/FMR cars when pushing hard in corners
      if (powerOverActive && isFR && handbrake < 0.1) {
        const kick = Math.sin(steerRad) * (driveForce / mass) * 0.42;
        yawTorque += kick * izz * 0.28;
      }
    }

    // World-space drive vector: AWD splits front pull along steered front wheels!
    if (isAWD && driveForce > 0 && !reversing) {
      const frontSplit = 1 - rearBias;
      const fDriveFront = driveForce * frontSplit;
      const fDriveRear = driveForce * rearBias;
      const fWheelYaw = vehicle.yaw + steerRad;
      fxWorld += Math.sin(fWheelYaw) * fDriveFront + fx * fDriveRear;
      fzWorld += Math.cos(fWheelYaw) * fDriveFront + fz * fDriveRear;
      const frontLatPull = fDriveFront * Math.sin(steerRad);
      yawTorque += frontLatPull * halfWB * 0.45;
    } else {
      fxWorld += fx * driveForce;
      fzWorld += fz * driveForce;
    }

    // World-space braking, drag, rolling resistance
    const longResist = -brakeN - hbBrakeN - aeroDragN - rollingN;
    fxWorld += fx * longResist;
    fzWorld += fz * longResist;

    // Road slope & banked corner gravity (0.65x lateral banking assist)
    const gravSlopeX = -ground.nx * mass * G_HORIZ;
    const gravSlopeZ = -ground.nz * mass * G_HORIZ;
    const gLong = gravSlopeX * fx + gravSlopeZ * fz;
    const gLat = (gravSlopeX * lx + gravSlopeZ * lz) * 0.65;
    fxWorld += fx * gLong + lx * gLat;
    fzWorld += fz * gLong + lz * gLat;

    // 7. Passive Initial D Gutter-Hook (bounded outward resistance, never pulls into wall)
    const gutterSide = surfInfo.gutterSide || (surfId === 'gutter' ? Math.sign(-(surfInfo.gutterDirX || 0) * lx - (surfInfo.gutterDirZ || 0) * lz) : 0);
    if (!reversing && surfId === 'gutter' && horizSpeed * 3.6 > 28 && vehicle.steerFiltered * gutterSide >= -0.12) {
      const inX = surfInfo.gutterDirX || 0;
      const inZ = surfInfo.gutterDirZ || 0;
      const inLen = Math.hypot(inX, inZ);
      if (inLen > 1e-4) {
        const nxIn = inX / inLen;
        const nzIn = inZ / inLen;
        const vOutward = -(vehicle.vel.x * nxIn + vehicle.vel.z * nzIn);
        let hookAccel = 0;
        if (vOutward > 0) hookAccel += clamp(vOutward * 4.5, 0, 5.4);
        if (vehicle.steerFiltered * gutterSide > 0.12) {
          hookAccel += Math.min(1.6, 0.8 + Math.abs(vehicle.steerFiltered) * 0.8);
        }
        fxWorld += nxIn * hookAccel * mass;
        fzWorld += nzIn * hookAccel * mass;
        vehicle.gutterHooked = true;
        vehicle.gutterSide = gutterSide;
      } else {
        vehicle.gutterHooked = false;
        vehicle.gutterSide = 0;
      }
    } else {
      vehicle.gutterHooked = false;
      vehicle.gutterSide = 0;
    }

    // Apply world-space acceleration (velocity is NEVER rebuilt in post-rotation yaw frame!)
    vehicle.vel.x += (fxWorld / mass) * safeDt;
    vehicle.vel.z += (fzWorld / mass) * safeDt;

    // Smooth reverse speed governor (~30 km/h cap)
    if (vehicle.gear === 'R') {
      const revSpd = -(vehicle.vel.x * fx + vehicle.vel.z * fz);
      if (revSpd > MAX_REVERSE_MS) {
        const excess = revSpd - MAX_REVERSE_MS;
        vehicle.vel.x += fx * excess;
        vehicle.vel.z += fz * excess;
      }
    }

    if (throttle < 0.05 && brake > 0.05 && horizSpeed < 0.65 && vehicle.gear !== 'R') {
      vehicle.vel.x *= Math.exp(-8 * safeDt);
      vehicle.vel.z *= Math.exp(-8 * safeDt);
    }

    if (!reversing) {
      vehicle.yawRate += (yawTorque / izz) * safeDt;

      // Distinct drift slip caps: juicy FR/FMR touge angles, crisp MR, planted AWD
      const maxSlipCapDeg = isFR ? 36 : isMR ? 33 : 29;
      const activeSlipRad = Math.atan2(
        vehicle.vel.x * lx + vehicle.vel.z * lz,
        Math.max(1.8, Math.abs(vehicle.vel.x * fx + vehicle.vel.z * fz)),
      );
      const activeSlipDeg = Math.abs(radToDeg(activeSlipRad));
      if (vehicle.driftState > 0.1 || activeSlipDeg > maxSlipCapDeg * 0.72) {
        const overDeg = Math.max(0, activeSlipDeg - maxSlipCapDeg * 0.75);
        if (overDeg > 0) {
          const restore = overDeg * (0.16 + driftAssist * 0.18);
          vehicle.yawRate += Math.sign(activeSlipRad) * restore * safeDt * 7.8;
          if (activeSlipDeg > maxSlipCapDeg) {
            const latV = vehicle.vel.x * lx + vehicle.vel.z * lz;
            const trim = clamp((activeSlipDeg - maxSlipCapDeg) * 0.42 * safeDt, 0, 0.28);
            vehicle.vel.x -= lx * latV * trim;
            vehicle.vel.z -= lz * latV * trim;
          }
        }
      }

      if (Math.abs(vehicle.steerFiltered) < 0.12 && horizSpeed > 4.0) {
        const centerDamp = (2.6 + driftAssist * 2.2) * safeDt;
        vehicle.yawRate *= Math.max(0, 1 - centerDamp);
      }

      const yawDampRate = lerp(0.45, 2.35, vehicle.driftState);
      vehicle.yawRate *= Math.exp(-yawDampRate * safeDt);

      const maxYawRate = lerp(2.10, 1.85, Math.min(1, vehicle.driftState * 1.4));
      vehicle.yawRate = clamp(vehicle.yawRate, -maxYawRate, maxYawRate);
    }
    vehicle.yaw = wrapAngle(vehicle.yaw + vehicle.yawRate * safeDt);
  } else {
    const airDrag = Math.exp(-0.08 * safeDt);
    vehicle.vel.x *= airDrag;
    vehicle.vel.z *= airDrag;
    vehicle.yawRate *= Math.exp(-1.5 * safeDt);
    vehicle.yaw = wrapAngle(vehicle.yaw + vehicle.yawRate * safeDt);
    vehicle.gutterHooked = false;
    vehicle.gutterSide = 0;
  }

  // 8. Horizontal position integration
  vehicle.pos.x += vehicle.vel.x * safeDt;
  vehicle.pos.z += vehicle.vel.z * safeDt;

  // 9. Optimal 4-corner OBB wall collision
  const hit = solveOBBWallCollision(vehicle, track, safeDt);
  vehicle.wallHitImpulse = hit.impulse;
  vehicle.wallScraping = !!hit.scraping;
  vehicle.wallNormalX = hit.nx;
  vehicle.wallNormalZ = hit.nz;
  vehicle.wallContactX = hit.contactX;
  vehicle.wallContactY = vehicle.pos.y + 0.42;
  vehicle.wallContactZ = hit.contactZ;

  // 10. True ballistic vertical & ramp-jump physics (analytical slope velY, never discrete delta)
  const nextG = sampleTrackGround(track, vehicle.pos.x, vehicle.pos.z);
  const slopeVelY = typeof nextG.velYAlongVelocity === 'function'
    ? nextG.velYAlongVelocity(vehicle.vel.x, vehicle.vel.z)
    : 0;

  if (!vehicle.airborne) {
    const prevSlopeVy = typeof ground.velYAlongVelocity === 'function'
      ? ground.velYAlongVelocity(vehicle.vel.x, vehicle.vel.z)
      : 0;
    const ballisticY = vehicle.pos.y + Math.max(0, prevSlopeVy) * safeDt - G_JUMP * safeDt * safeDt;
    const drop = ballisticY - nextG.y;
    const crestLaunch = prevSlopeVy > 1.8 && (prevSlopeVy - slopeVelY) > 2.5;

    if (hit.hit) {
      vehicle.vel.y = Math.min(0, slopeVelY);
      vehicle.pos.y = nextG.y;
    } else if ((crestLaunch || drop > 0.14) && horizSpeed > 11.0) {
      // Launch cleanly at crest takeoff velocity; 0.14m drop guard prevents bumpy-road micro-hops
      vehicle.airborne = true;
      vehicle.airTimeSec = 0;
      vehicle.airLaunchX = vehicle.pos.x;
      vehicle.airLaunchZ = vehicle.pos.z;
      vehicle.vel.y = Math.max(prevSlopeVy, vehicle.vel.y);
      vehicle.vel.y -= G_JUMP * safeDt;
      vehicle.pos.y += vehicle.vel.y * safeDt;
    } else {
      vehicle.pos.y = nextG.y;
      vehicle.vel.y = slopeVelY;
    }
  } else {
    vehicle.airTimeSec += safeDt;
    vehicle.vel.y -= G_JUMP * safeDt;
    vehicle.pos.y += vehicle.vel.y * safeDt;

    if (vehicle.pos.y <= nextG.y) {
      const impactVy = Math.max(0, -(vehicle.vel.y - slopeVelY));
      vehicle.pos.y = nextG.y;
      vehicle.vel.y = slopeVelY;
      vehicle.airborne = false;
      if (vehicle.airTimeSec >= 0.15) {
        vehicle.lastJumpAirSec = vehicle.airTimeSec;
        vehicle.lastJumpDistM = Math.hypot(vehicle.pos.x - vehicle.airLaunchX, vehicle.pos.z - vehicle.airLaunchZ);
      }
      vehicle.suspVel -= Math.min(3.5, impactVy * 0.28);
      vehicle.airTimeSec = 0;
    }
  }

  vehicle.heave = vehicle.pos.y;
  vehicle.lastHeight = nextG.y;

  // Critically-damped visual suspension spring (k = 180, c = 23)
  const k = 180 * (tune.springStiffness || 1.0);
  const c = 23 * Math.sqrt(tune.springStiffness || 1.0);
  vehicle.suspVel += (-k * vehicle.suspCompress - c * vehicle.suspVel) * safeDt;
  vehicle.suspCompress = clamp(vehicle.suspCompress + vehicle.suspVel * safeDt, -0.18, 0.14);

  const latG = !vehicle.airborne ? ((fyFront + fyRear) / mass) / G_HORIZ : 0;
  vehicle.lastLatG = latG;
  const targetPitch = vehicle.airborne
    ? clamp(-Math.atan2(vehicle.vel.y, Math.max(6, horizSpeed)) * 0.65, -0.35, 0.35)
    : clamp((brake * 0.055 - throttle * 0.045), -0.06, 0.07) - vehicle.suspCompress * 0.12;
  const targetRoll = vehicle.airborne
    ? 0
    : clamp(-latG * 0.042, -0.11, 0.11) + (vehicle.gutterHooked ? vehicle.gutterSide * 0.055 : 0);

  const bodyAlpha = 1 - Math.exp(-10 * safeDt);
  vehicle.pitch = lerp(vehicle.pitch, targetPitch, bodyAlpha);
  vehicle.roll = lerp(vehicle.roll, targetRoll, bodyAlpha);

  const groundPitchTarget = Math.atan2(fx * ground.nx + fz * ground.nz, Math.max(0.2, ground.ny));
  const groundRollTarget = Math.atan2(-(lx * ground.nx + lz * ground.nz), Math.max(0.2, ground.ny));
  vehicle.groundPitch = lerp(vehicle.groundPitch, clamp(groundPitchTarget, -0.38, 0.38), bodyAlpha);
  vehicle.groundRoll = lerp(vehicle.groundRoll, clamp(groundRollTarget, -0.32, 0.32), bodyAlpha);

  const newFwd = vehicle.vel.x * fx + vehicle.vel.z * fz;
  const newLat = vehicle.vel.x * lx + vehicle.vel.z * lz;
  const newHoriz = Math.hypot(vehicle.vel.x, vehicle.vel.z);
  const newSlip = newHoriz > 1.2 ? Math.atan2(newLat, Math.max(1.2, Math.abs(newFwd))) : 0;

  return telemetry(vehicle, safeInput, surfInfo, newFwd, newLat, newSlip, newHoriz);
}

function computeDriveForce(vehicle, throttle, brake, fwdSpeed) {
  const spec = vehicle.spec;
  const finalDrive = (spec.finalDriveBase || 3.9) * (vehicle.tuning.finalDrive || 1.0);
  const gearRatio = vehicle.gear === 'R' ? -REVERSE : GEARS[vehicle.gear - 1];
  const wheelOmega = (fwdSpeed / Math.max(0.18, spec.wheelRadius || 0.32)) * gearRatio * finalDrive;
  const redline = spec.redlineRpm || REDLINE;

  const wheelRpm = Math.abs(wheelOmega) * 9.5493;
  const launchRpm = vehicle.gear === 1 && Math.abs(fwdSpeed) < 12 ? IDLE_RPM + throttle * 3400 : IDLE_RPM;
  const targetRpm = clamp(Math.max(launchRpm, wheelRpm + IDLE_RPM * 0.35), IDLE_RPM, redline);
  vehicle.rpm = lerp(vehicle.rpm, targetRpm, 0.32);

  // Soft rev-limiter taper prevents bouncing hard at redline in top gear
  const limiter = vehicle.rpm >= redline - 180
    ? clamp((redline - vehicle.rpm) / 180, 0.15, 1.0)
    : 1.0;

  const peakRpm = spec.drivetrain === 'MR' ? 6200 : spec.drivetrain === 'AWD' ? 4600 : 5600;
  const torqueBand = 1 - Math.abs(vehicle.rpm - peakRpm) / (redline * 1.45);
  const effTorque = (spec.torqueNm || 320) * clamp(torqueBand, 0.68, 1.08);
  const driveEff = 0.88 * (spec.driveGain || 1.1) * limiter;
  const wheelForce = (effTorque * Math.abs(gearRatio) * finalDrive * driveEff) / Math.max(0.18, spec.wheelRadius || 0.32);

  if (vehicle.gear === 'R') {
    if (brake <= 0.1 || fwdSpeed >= 1.2) return 0;
    // Taper reverse force cleanly to zero as car approaches MAX_REVERSE_MS (~30 km/h)
    const revSpeed = Math.max(0, -fwdSpeed);
    const gov = clamp(1 - revSpeed / MAX_REVERSE_MS, 0, 1);
    return -wheelForce * brake * 0.45 * gov;
  }
  return wheelForce * throttle;
}

function updateGearbox(vehicle, throttle, brake, fwdSpeed, dt) {
  if (vehicle.shiftCooldown > 0) vehicle.shiftCooldown = Math.max(0, vehicle.shiftCooldown - dt);

  if (brake > 0.4 && fwdSpeed < 0.8 && throttle < 0.1) {
    vehicle.gear = 'R';
    return;
  }
  if (vehicle.gear === 'R' && (throttle > 0.15 || fwdSpeed >= 0.4)) {
    vehicle.gear = 1;
    vehicle.shiftCooldown = 0.14;
    return;
  }
  if (vehicle.gear === 'R' || vehicle.shiftCooldown > 0) return;

  const redline = vehicle.spec.redlineRpm || REDLINE;
  const shiftUp = vehicle.spec.shiftUpRpm || Math.round(redline * 0.90);
  const shiftDown = Math.round(redline * 0.40);

  if (vehicle.rpm >= shiftUp && vehicle.gear < 6 && throttle > 0.15) {
    vehicle.gear += 1;
    vehicle.rpm *= 0.72;
    vehicle.shiftCooldown = 0.16;
    vehicle.justShifted = true;
  } else if (vehicle.rpm < shiftDown && vehicle.gear > 1) {
    vehicle.gear -= 1;
    vehicle.rpm = Math.min(redline, vehicle.rpm * 1.28);
    vehicle.shiftCooldown = 0.14;
    vehicle.justShifted = true;
  }
}

function telemetry(vehicle, input, surfInfo, fwdSpeed, latSpeed, slipAngle, horizSpeed) {
  const speedKmh = horizSpeed * 3.6;
  const slipAngleDeg = radToDeg(slipAngle);
  return {
    pos: vehicle.pos,
    vel: vehicle.vel,
    yaw: vehicle.yaw,
    yawRate: vehicle.yawRate,
    steerAngleDeg: vehicle.steerAngleDeg,
    forwardSpeedMs: fwdSpeed,
    lateralSpeedMs: latSpeed,
    speedKmh,
    slipAngleDeg,
    latG: vehicle.lastLatG,
    rpm: vehicle.rpm,
    maxRpm: vehicle.spec.redlineRpm || REDLINE,
    gear: vehicle.gear,
    pitch: vehicle.pitch,
    roll: vehicle.roll,
    groundPitch: vehicle.groundPitch,
    groundRoll: vehicle.groundRoll,
    heave: vehicle.heave,
    suspCompress: vehicle.suspCompress,
    airborne: vehicle.airborne,
    lastJumpAirSec: vehicle.lastJumpAirSec,
    lastJumpDistM: vehicle.lastJumpDistM,
    driftState: vehicle.driftState,
    gutterHooked: !!vehicle.gutterHooked,
    surfaceId: surfInfo.surfaceId || 'tarmac',
    isDrifting: (Math.abs(slipAngleDeg) > 10 || vehicle.driftState > 0.28) && speedKmh > 24,
    wallHitImpulse: vehicle.wallHitImpulse || 0,
    wallScraping: !!vehicle.wallScraping,
    wallContactX: vehicle.wallContactX,
    wallContactY: vehicle.wallContactY,
    wallContactZ: vehicle.wallContactZ,
    wallNormalX: vehicle.wallNormalX,
    wallNormalZ: vehicle.wallNormalZ,
    justShifted: !!vehicle.justShifted,
    justBackfired: !!vehicle.justBackfired,
    throttle: clamp(input.throttle || 0, 0, 1),
    isGyro: !!input.isGyro,
  };
}
