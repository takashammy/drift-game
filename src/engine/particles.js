import * as THREE from 'three';
import { SURFACES } from '../config/constants.js';

const PUFF_COUNT = 200;
const SKID_COUNT = 250;

export function createEffects() {
  const puffMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.22, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false }),
    PUFF_COUNT,
  );
  puffMesh.frustumCulled = false;
  puffMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const skidMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.28, 0.85),
    new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.55, depthWrite: false }),
    SKID_COUNT,
  );
  skidMesh.frustumCulled = false;
  skidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  skidMesh.rotation.x = 0;

  const puffs = Array.from({ length: PUFF_COUNT }, () => ({ life: 0 }));
  const dummy = new THREE.Object3D();
  let puffCursor = 0;
  let skidCursor = 0;
  hideAll(puffMesh, dummy, PUFF_COUNT);
  hideAll(skidMesh, dummy, SKID_COUNT);

  return {
    group: (() => {
      const g = new THREE.Group();
      g.add(puffMesh, skidMesh);
      return g;
    })(),
    update(telemetry, dt) {
      const cars = Array.isArray(telemetry) ? telemetry : [telemetry];
      for (const carTelemetry of cars) {
        if (carTelemetry) emit(carTelemetry);
      }
      stepPuffs(dt);
    },
  };

  function emit(t) {
    if (!t.isDrifting && t.surfaceId === 'tarmac') return;
    if (t.speedKmh < 18) return;
    const surface = SURFACES[t.surfaceId] || SURFACES.tarmac;
    const rearZ = -1.2;
    [-0.72, 0.72].forEach((x) => {
      spawnPuff(t, x, rearZ, surface.dustColor);
      if (t.isDrifting || t.surfaceId !== 'tarmac') spawnSkid(t, x, rearZ, surface.skidColor);
    });
  }

  function spawnPuff(t, lx, lz, color) {
    const i = puffCursor++ % PUFF_COUNT;
    const p = puffs[i];
    p.life = 0.55;
    p.x = t.pos.x + Math.cos(t.yaw) * lx + Math.sin(t.yaw) * lz;
    p.y = t.pos.y + 0.18;
    p.z = t.pos.z - Math.sin(t.yaw) * lx + Math.cos(t.yaw) * lz;
    p.vx = (Math.random() - 0.5) * 0.8;
    p.vy = 0.6 + Math.random() * 0.5;
    p.vz = (Math.random() - 0.5) * 0.8;
    p.scale = 0.6 + Math.random() * 0.5;
    puffMesh.setColorAt(i, new THREE.Color(color));
    if (puffMesh.instanceColor) puffMesh.instanceColor.needsUpdate = true;
  }

  function spawnSkid(t, lx, lz, color) {
    const i = skidCursor++ % SKID_COUNT;
    dummy.position.set(
      t.pos.x + Math.cos(t.yaw) * lx + Math.sin(t.yaw) * lz,
      t.pos.y + 0.03,
      t.pos.z - Math.sin(t.yaw) * lx + Math.cos(t.yaw) * lz,
    );
    dummy.rotation.set(-Math.PI / 2, t.yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    skidMesh.setMatrixAt(i, dummy.matrix);
    skidMesh.instanceMatrix.needsUpdate = true;
    skidMesh.setColorAt(i, new THREE.Color(color));
    if (skidMesh.instanceColor) skidMesh.instanceColor.needsUpdate = true;
  }

  function stepPuffs(dt) {
    for (let i = 0; i < PUFF_COUNT; i++) {
      const p = puffs[i];
      if (p.life <= 0) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.scale += dt * 1.4;
        dummy.position.set(p.x, p.y, p.z);
        dummy.scale.setScalar(p.scale);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      puffMesh.setMatrixAt(i, dummy.matrix);
    }
    puffMesh.instanceMatrix.needsUpdate = true;
  }
}

function hideAll(mesh, dummy, count) {
  dummy.position.set(0, -20, 0);
  dummy.scale.setScalar(0.001);
  dummy.updateMatrix();
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, dummy.matrix);
  mesh.instanceMatrix.needsUpdate = true;
}
