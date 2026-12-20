import * as THREE from 'three';
import { CAR_PHYSICS_OVERRIDES, RENDER_CONFIG, SURFACES } from '../config/constants.js';
import { computeEffectivePhysics, defaultProfile } from '../garage/garageStore.js';

const GEARS = [3.42, 2.14, 1.55, 1.22, 1.0, 0.84];
const REVERSE = 3.2;
const IDLE_RPM = 900;
const REDLINE = 7500;

export function createVehicle(carId, tuning, profile) {
  const base = CAR_PHYSICS_OVERRIDES[carId] || CAR_PHYSICS_OVERRIDES.impreza555;
  const spec = computeEffectivePhysics(base, profile || defaultProfile(carId));
  return {
    spec,
    tuning: { ...tuning },
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    yaw: 0,
    yawRate: 0,
    heave: 0,
    heaveVel: 0,
    pitch: 0,
    roll: 0,
    rpm: IDLE_RPM,
    gear: 1,
    steerAngleDeg: 0,
    airborne: false,
    lastHeight: 0,
  };
}

export function resetVehicle(vehicle, spawn) {
  vehicle.pos.set(spawn.x, 0, spawn.z);
  vehicle.vel.set(0, 0, 0);
  vehicle.yaw = spawn.yaw;
  vehicle.yawRate = 0;
  vehicle.heave = 0;
  vehicle.heaveVel = 0;
  vehicle.pitch = 0;
  vehicle.roll = 0;
  vehicle.rpm = IDLE_RPM;
  vehicle.gear = 1;
  vehicle.steerAngleDeg = 0;
  vehicle.airborne = false;
}

export function setVehicleTuning(vehicle, tuning) {
  vehicle.tuning = { ...tuning };
}

export function stepPhysics(vehicle, input, track, dt = 1 / RENDER_CONFIG.physicsHz) {
  const spec = vehicle.spec;
  const tune = vehicle.tuning;
  const surfInfo = track.sampleSurface(vehicle.pos.x, vehicle.pos.z);
  const surface = SURFACES[surfInfo.surfaceId] || SURFACES.tarmac;
  const height = track.sampleHeight(vehicle.pos.x, vehicle.pos.z);

  const forward = new THREE.Vector3(Math.sin(vehicle.yaw), 0, Math.cos(vehicle.yaw));
  const left = new THREE.Vector3(Math.cos(vehicle.yaw), 0, -Math.sin(vehicle.yaw));
  let fwdSpeed = vehicle.vel.dot(forward);
  let latSpeed = vehicle.vel.dot(left);

  const maxSteer = THREE.MathUtils.degToRad(tune.maxSteerDeg || spec.maxSteerDeg);
  const speedSteer = THREE.MathUtils.clamp(1 - Math.abs(fwdSpeed) / 78, 0.38, 1);
  vehicle.steerAngleDeg = input.steer * THREE.MathUtils.radToDeg(maxSteer) * speedSteer;
  const steerRad = THREE.MathUtils.degToRad(vehicle.steerAngleDeg);

  updateGearbox(vehicle, input, fwdSpeed, dt);

  const driveForce = computeDriveForce(vehicle, input, fwdSpeed);
  const brakeForce = input.brake * spec.brakeForceN * Math.sign(fwdSpeed || 1);
  const handbrake = input.handbrake * spec.handbrakeForceN;

  const longLoad = THREE.MathUtils.clamp((input.brake - input.throttle) * 0.22 + input.handbrake * 0.12, -0.28, 0.34);
  const gripScale = spec.gripScale || 1;
  const brakeBias = THREE.MathUtils.clamp(tune.brakeBiasFront ?? 0.62, 0.45, 0.8);
  const frontGrip = surface.grip * gripScale * (1 + longLoad) * (0.92 + brakeBias * 0.12);
  const rearGrip = surface.grip * gripScale * (1 - longLoad * 0.85) * (1 - input.handbrake * 0.55) * (1.08 - brakeBias * 0.12);

  const rearBias = THREE.MathUtils.clamp(tune.centerDiffRearBias, 0.3, 1);
  const mr = spec.drivetrain === 'MR';
  const fr = rearBias >= 0.95;
  const frontGripTurn = mr ? frontGrip * 1.08 : frontGrip;
  const rearGripDrive = fr && input.throttle > 0.28
    ? rearGrip * THREE.MathUtils.lerp(1, mr ? 0.9 : 0.84, Math.min(1, input.throttle))
    : rearGrip;

  const slipFront = Math.atan2(latSpeed + vehicle.yawRate * spec.wheelbase * 0.5, Math.max(2.2, Math.abs(fwdSpeed))) - steerRad;
  const slipRear = Math.atan2(latSpeed - vehicle.yawRate * spec.wheelbase * 0.5, Math.max(2.2, Math.abs(fwdSpeed)));
  const fyFront = pacejka(slipFront, frontGripTurn, surface) * spec.massKg * 4.6;
  const fyRear = pacejka(slipRear, rearGrip, surface) * spec.massKg * 4.6;
  const fyRearDrive = fr
    ? pacejka(slipRear, rearGripDrive, surface) * spec.massKg * 4.6
    : fyRear;
  const yawGain = mr ? 0.26 : fr ? 0.32 : 0.18;
  const yawTorque =
    fyFront * spec.wheelbase * 0.5 -
    fyRearDrive * spec.wheelbase * 0.5 +
    driveForce * (rearBias - 0.5) * yawGain * Math.sign(steerRad || 1);

  vehicle.yawRate += (yawTorque / spec.yawInertia) * dt;
  const counterSteer = fr && Math.sign(steerRad) !== 0 && Math.sign(steerRad) !== Math.sign(slipRear || steerRad);
  const highSpeed = Math.abs(fwdSpeed) > 28;
  const yawDamp = mr ? (highSpeed ? 2.05 : 1.35) : fr ? (counterSteer ? 1.15 : 1.55) : 1.8;
  const yawDampCap = mr ? (highSpeed ? 0.32 : 0.2) : fr ? (counterSteer ? 0.2 : 0.24) : 0.28;
  vehicle.yawRate *= 1 - Math.min(yawDampCap, yawDamp * dt);

  const assist = tune.driftAssist || 0;
  const slipAngle = Math.atan2(latSpeed, Math.max(1.5, Math.abs(fwdSpeed)));
  if (assist > 0 && Math.abs(fwdSpeed) > 6) {
    const targetYaw = vehicle.yaw + slipAngle;
    const err = wrapAngle(targetYaw - vehicle.yaw);
    vehicle.yawRate += err * assist * 2.4 * dt * 12;
    vehicle.yawRate += -Math.sign(slipAngle) * assist * 0.35 * dt * 8;
  }

  vehicle.yaw = wrapAngle(vehicle.yaw + vehicle.yawRate * dt);

  const rolling = surface.rollingResistance * spec.massKg * 9.81 * Math.sign(fwdSpeed || 0);
  const drag = surface.drag * fwdSpeed * Math.abs(fwdSpeed) * spec.massKg;
  const longForce = driveForce - brakeForce - Math.sign(fwdSpeed || 0) * handbrake * 0.35 - rolling - drag;
  fwdSpeed += (longForce / spec.massKg) * dt;
  latSpeed += ((fyFront + fyRearDrive) / spec.massKg) * dt;
  latSpeed *= 1 - Math.min(0.35, surface.grip * 1.6 * dt);

  if (surfInfo.surfaceId === 'gutter' && Math.abs(fwdSpeed) * 3.6 > (surface.hookMinKmh || 25)) {
    const hook = surface.hookForce || 18;
    vehicle.vel.x += (surfInfo.gutterDirX || 0) * hook * dt;
    vehicle.vel.z += (surfInfo.gutterDirZ || 0) * hook * dt;
    vehicle.roll = THREE.MathUtils.lerp(vehicle.roll, 0.08, 0.12);
    vehicle.gutterHooked = true;
  } else {
    vehicle.gutterHooked = false;
  }

  const newForward = new THREE.Vector3(Math.sin(vehicle.yaw), 0, Math.cos(vehicle.yaw));
  const newLeft = new THREE.Vector3(Math.cos(vehicle.yaw), 0, -Math.sin(vehicle.yaw));
  vehicle.vel.x = newForward.x * fwdSpeed + newLeft.x * latSpeed;
  vehicle.vel.z = newForward.z * fwdSpeed + newLeft.z * latSpeed;

  const nextHeight = track.sampleHeight(
    vehicle.pos.x + vehicle.vel.x * dt,
    vehicle.pos.z + vehicle.vel.z * dt,
  );
  const climb = (nextHeight - height) / Math.max(dt, 1e-4);
  if (!vehicle.airborne && climb > 3.2 && fwdSpeed > 12) {
    vehicle.airborne = true;
    vehicle.heaveVel = Math.max(vehicle.heaveVel, climb * 0.55);
  }

  if (vehicle.airborne) {
    vehicle.heaveVel -= 9.81 * dt;
    vehicle.heave += vehicle.heaveVel * dt;
    if (vehicle.heave <= nextHeight) {
      vehicle.heave = nextHeight;
      vehicle.heaveVel *= -0.18;
      vehicle.airborne = false;
    }
  } else {
    const targetHeave = nextHeight;
    vehicle.heaveVel += ((targetHeave - vehicle.heave) * 38 * tune.springStiffness - vehicle.heaveVel * 9) * dt;
    vehicle.heave += vehicle.heaveVel * dt;
  }

  vehicle.pos.x += vehicle.vel.x * dt;
  vehicle.pos.z += vehicle.vel.z * dt;
  vehicle.pos.y = vehicle.heave;

  const hit = track.collideBounds(vehicle.pos, vehicle.vel);
  vehicle.wallHitImpulse = hit.impulse;
  vehicle.lastHeight = nextHeight;

  const latG = (fwdSpeed * vehicle.yawRate) / 9.81;
  vehicle.pitch = THREE.MathUtils.lerp(vehicle.pitch, THREE.MathUtils.clamp((input.brake - input.throttle) * 0.07, -0.06, 0.08), 0.18);
  vehicle.roll = THREE.MathUtils.lerp(vehicle.roll, THREE.MathUtils.clamp(-latG * 0.045, -0.12, 0.12), 0.16);

  return telemetry(vehicle, input, surfInfo, fwdSpeed, latSpeed, slipAngle);
}

function computeDriveForce(vehicle, input, fwdSpeed) {
  const spec = vehicle.spec;
  const gearRatio = vehicle.gear === 'R' ? -REVERSE : GEARS[vehicle.gear - 1];
  const wheelOmega = (fwdSpeed / spec.wheelRadius) * gearRatio * vehicle.tuning.finalDrive;
  const redline = spec.redlineRpm || REDLINE;
  vehicle.rpm = THREE.MathUtils.clamp(Math.abs(wheelOmega) * 9.55 + IDLE_RPM, IDLE_RPM, redline);
  const na = spec.drivetrain === 'FR' || spec.drivetrain === 'MR' || spec.drivetrain === 'FMR';
  const peakRpm = spec.drivetrain === 'MR' ? 6800 : na ? 6200 : 4200;
  const torqueCurve = 1 - Math.abs(vehicle.rpm - peakRpm) / ((na ? 11000 : 9000) * (spec.revResponse || 1));
  const torque = spec.torqueNm * Math.max(0.35, torqueCurve) * input.throttle;
  const force = (torque * Math.abs(gearRatio) * vehicle.tuning.finalDrive) / spec.wheelRadius;
  if (vehicle.gear === 'R') return input.brake > 0.1 && fwdSpeed < 1.2 ? -force * 0.55 : 0;
  return force;
}

function updateGearbox(vehicle, input, fwdSpeed, dt) {
  if (input.brake > 0.4 && fwdSpeed < 0.8) {
    vehicle.gear = 'R';
    return;
  }
  if (vehicle.gear === 'R' && input.throttle > 0.2 && fwdSpeed >= 0) vehicle.gear = 1;
  if (vehicle.gear === 'R') return;
  const redline = vehicle.spec.redlineRpm || REDLINE;
  const shiftUp = vehicle.spec.shiftUpRpm || 6800;
  if (vehicle.rpm > shiftUp && vehicle.gear < 6) {
    vehicle.gear += 1;
    vehicle.rpm *= 0.72;
  } else if (vehicle.rpm < 2400 && vehicle.gear > 1) {
    vehicle.gear -= 1;
    vehicle.rpm = Math.min(redline, vehicle.rpm * 1.28);
  }
  void dt;
}

function pacejka(slip, grip, surface) {
  const peak = THREE.MathUtils.degToRad(surface.peakSlipDeg);
  const x = slip / Math.max(0.02, peak);
  const shaped = Math.sin(1.35 * Math.atan(1.15 * x));
  const slide = Math.abs(slip) > peak ? surface.slideGrip : grip;
  return -Math.sign(slip || 1) * Math.abs(shaped) * slide * grip;
}

function telemetry(vehicle, input, surfInfo, fwdSpeed, latSpeed, slipAngle) {
  const speedKmh = Math.hypot(vehicle.vel.x, vehicle.vel.z) * 3.6;
  const slipAngleDeg = THREE.MathUtils.radToDeg(slipAngle);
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
    rpm: vehicle.rpm,
    gear: vehicle.gear,
    pitch: vehicle.pitch,
    roll: vehicle.roll,
    heave: vehicle.heave,
    airborne: vehicle.airborne,
    gutterHooked: !!vehicle.gutterHooked,
    surfaceId: surfInfo.surfaceId,
    isDrifting: Math.abs(slipAngleDeg) > 12 && speedKmh > 28,
    wallHitImpulse: vehicle.wallHitImpulse || 0,
    throttle: input.throttle,
  };
}

function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
