import * as THREE from 'three';

const MODES = ['rally', 'touge', 'orbit'];

export function createChaseCamera() {
  const camera = new THREE.PerspectiveCamera(60, 1920 / 1080, 0.12, 420);
  return {
    camera,
    mode: 'rally',
    yaw: 0,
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

export function updateChaseCamera(rig, telemetry, dt) {
  const cam = rig.camera;
  const pos = telemetry.pos;
  if (rig.mode === 'orbit') {
    rig.orbitAngle += dt * 0.15;
    cam.position.set(
      pos.x + Math.sin(rig.orbitAngle) * rig.orbitDist,
      pos.y + rig.orbitHeight,
      pos.z + Math.cos(rig.orbitAngle) * rig.orbitDist,
    );
    cam.lookAt(pos.x, pos.y + 0.7, pos.z);
    cam.fov = 50;
    cam.updateProjectionMatrix();
    return;
  }

  const speed = telemetry.speedKmh;
  const low = rig.mode === 'touge';
  const dist = (low ? 5.4 : 7.6) + speed * 0.012;
  const height = (low ? 1.15 : 2.55) + speed * 0.004;
  const velYaw = Math.atan2(telemetry.vel.x, telemetry.vel.z);
  const blend = telemetry.isDrifting ? 0.55 : 0.18;
  const targetYaw = telemetry.isDrifting ? lerpAngle(telemetry.yaw, velYaw, blend) : telemetry.yaw;
  rig.yaw = lerpAngle(rig.yaw, targetYaw, 1 - Math.pow(0.001, dt));

  const shake = surfaceShake(telemetry.surfaceId, speed);
  cam.position.set(
    pos.x - Math.sin(rig.yaw) * dist + shake.x,
    pos.y + height + shake.y,
    pos.z - Math.cos(rig.yaw) * dist + shake.z,
  );
  cam.lookAt(pos.x + Math.sin(rig.yaw) * 4.5, pos.y + (low ? 0.55 : 0.9), pos.z + Math.cos(rig.yaw) * 4.5);
  cam.fov = (low ? 62 : 58) + Math.min(12, speed * 0.045);
  cam.updateProjectionMatrix();
}

function surfaceShake(surfaceId, speed) {
  const amp = surfaceId === 'gravel' ? 0.035 : surfaceId === 'gutter' ? 0.05 : 0.008;
  const t = performance.now() * 0.02;
  const mag = amp * Math.min(1, speed / 80);
  return {
    x: Math.sin(t * 1.7) * mag,
    y: Math.cos(t * 2.1) * mag * 0.6,
    z: Math.sin(t * 1.3) * mag,
  };
}

function lerpAngle(a, b, t) {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + d * t;
}
