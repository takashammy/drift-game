import * as THREE from 'three';

const MODES = ['rally', 'touge', 'hood', 'orbit'];

export function createChaseCamera() {
  const camera = new THREE.PerspectiveCamera(60, 1920 / 1080, 0.12, 480);
  return {
    camera,
    mode: 'rally',
    yaw: 0,
    smoothPos: new THREE.Vector3(),
    smoothLook: new THREE.Vector3(),
    initialized: false,
    impactShake: 0,
    shakeTime: 0,
    orbitAngle: 0.7,
    orbitHeight: 2.4,
    orbitDist: 8.5,
  };
}

export function cycleCameraMode(rig) {
  const idx = (MODES.indexOf(rig.mode) + 1) % MODES.length;
  rig.mode = MODES[idx];
  return rig.mode;
}

export function resetChaseCamera(rig) {
  rig.initialized = false;
  rig.impactShake = 0;
}

export function updateChaseCamera(rig, telemetry, dt) {
  const cam = rig.camera;
  const pos = telemetry.pos;
  const safeDt = Math.max(0, dt);

  if (rig.mode === 'orbit') {
    rig.orbitAngle += safeDt * 0.15;
    cam.position.set(
      pos.x + Math.sin(rig.orbitAngle) * rig.orbitDist,
      pos.y + rig.orbitHeight,
      pos.z + Math.cos(rig.orbitAngle) * rig.orbitDist,
    );
    cam.lookAt(pos.x, pos.y + 0.7, pos.z);
    if (Math.abs(cam.fov - 50) > 0.05) {
      cam.fov = 50;
      cam.updateProjectionMatrix();
    }
    return;
  }

  // Trigger and exponentially decay wall-impact shake (exp(-11 * dt))
  const hitImp = telemetry.wallHitImpulse || 0;
  if (hitImp > 0.5) {
    rig.impactShake = Math.max(rig.impactShake, Math.min(0.45, hitImp * 0.032));
  }
  rig.impactShake *= Math.exp(-11 * safeDt);
  rig.shakeTime += safeDt;

  const speed = telemetry.speedKmh || 0;
  const speedRatio = Math.min(1, speed / 220);

  if (rig.mode === 'hood') {
    const fx = Math.sin(telemetry.yaw);
    const fz = Math.cos(telemetry.yaw);
    const shakeOff = computeShake(rig, telemetry.surfaceId, speed, 0.35);
    cam.position.set(
      pos.x + fx * 0.62 + shakeOff.x,
      pos.y + 1.18 + shakeOff.y,
      pos.z + fz * 0.62 + shakeOff.z,
    );
    const pitchLift = Math.sin(telemetry.groundPitch || 0) * 14;
    cam.lookAt(
      pos.x + fx * 22,
      pos.y + 1.02 + pitchLift,
      pos.z + fz * 22,
    );
    const targetFov = 64 + speedRatio * 13;
    if (Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov += (targetFov - cam.fov) * (safeDt > 0 ? 1 - Math.exp(-8 * safeDt) : 1);
      cam.updateProjectionMatrix();
    }
    rig.smoothPos.copy(cam.position);
    rig.initialized = true;
    return;
  }

  const low = rig.mode === 'touge';
  const dist = (low ? 5.3 : 6.8) + speed * 0.011;
  const height = (low ? 1.25 : 1.58) + speed * 0.0035;

  // Continuous velocity-blended drift swing (no boolean isDrifting snap!)
  const vx = telemetry.vel.x || 0;
  const vz = telemetry.vel.z || 0;
  const hSpeed = Math.hypot(vx, vz);
  const velYaw = hSpeed > 1.5 ? Math.atan2(vx, vz) : telemetry.yaw;
  const driftBlend = Math.min(0.58, (telemetry.driftState || 0) * 0.42 + Math.min(0.28, Math.abs(telemetry.slipAngleDeg || 0) / 80));
  const velFactor = Math.min(1, hSpeed / 6.0);
  const targetYaw = lerpAngle(telemetry.yaw, velYaw, driftBlend * velFactor);

  if (!rig.initialized || safeDt <= 0) {
    rig.yaw = targetYaw;
  } else {
    rig.yaw = lerpAngle(rig.yaw, targetYaw, 1 - Math.exp(-10.5 * safeDt));
  }

  const sinY = Math.sin(rig.yaw);
  const cosY = Math.cos(rig.yaw);

  // Hill-aware look-ahead pitch compensation
  const groundPitch = telemetry.groundPitch || 0;
  const slopeLift = Math.sin(groundPitch) * 3.8;
  const desiredPosX = pos.x - sinY * dist;
  const desiredPosY = pos.y + height - Math.min(0.9, Math.max(-0.9, slopeLift * 0.35));
  const desiredPosZ = pos.z - cosY * dist;

  const lookDist = low ? 5.2 : 4.8;
  const desiredLookX = pos.x + sinY * lookDist;
  const desiredLookY = pos.y + (low ? 0.62 : 0.78) + slopeLift * 0.65;
  const desiredLookZ = pos.z + cosY * lookDist;

  if (!rig.initialized) {
    rig.smoothPos.set(desiredPosX, desiredPosY, desiredPosZ);
    rig.smoothLook.set(desiredLookX, desiredLookY, desiredLookZ);
    rig.initialized = true;
  } else if (safeDt > 0) {
    // Decoupled spring-damped smoothPos (XZ 12.5/s, Y 8.5/s grounded / 6.5/s air) & smoothLook (14.0/s)
    const aXZ = 1 - Math.exp(-12.5 * safeDt);
    const aY = 1 - Math.exp(-(telemetry.airborne ? 6.5 : 8.5) * safeDt);
    const aLook = 1 - Math.exp(-14.0 * safeDt);
    rig.smoothPos.x += (desiredPosX - rig.smoothPos.x) * aXZ;
    rig.smoothPos.y += (desiredPosY - rig.smoothPos.y) * aY;
    rig.smoothPos.z += (desiredPosZ - rig.smoothPos.z) * aXZ;
    rig.smoothLook.x += (desiredLookX - rig.smoothLook.x) * aLook;
    rig.smoothLook.y += (desiredLookY - rig.smoothLook.y) * aLook;
    rig.smoothLook.z += (desiredLookZ - rig.smoothLook.z) * aLook;
  }

  const shake = computeShake(rig, telemetry.surfaceId, speed, 1.0);
  cam.position.set(
    rig.smoothPos.x + shake.x,
    rig.smoothPos.y + shake.y,
    rig.smoothPos.z + shake.z,
  );
  cam.lookAt(rig.smoothLook.x, rig.smoothLook.y, rig.smoothLook.z);

  const baseFov = low ? 62 : 58;
  const targetFov = baseFov + speedRatio * 13;
  if (Math.abs(cam.fov - targetFov) > 0.04) {
    cam.fov += (targetFov - cam.fov) * (safeDt > 0 ? 1 - Math.exp(-7 * safeDt) : 1);
    cam.updateProjectionMatrix();
  }
}

function computeShake(rig, surfaceId, speed, scale) {
  const surfAmp = surfaceId === 'gravel' ? 0.032 : surfaceId === 'gutter' ? 0.045 : surfaceId === 'snow' ? 0.015 : 0.006;
  const t = rig.shakeTime * 22;
  const mag = (surfAmp * Math.min(1, speed / 80) + rig.impactShake) * scale;
  if (mag < 0.0005) return { x: 0, y: 0, z: 0 };
  return {
    x: Math.sin(t * 1.7) * mag,
    y: Math.cos(t * 2.1) * mag * 0.65,
    z: Math.sin(t * 1.3) * mag,
  };
}

function lerpAngle(a, b, t) {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * t;
}
