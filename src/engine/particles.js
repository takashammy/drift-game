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

  const flameMesh = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.07, 0.28, 6),
    new THREE.MeshBasicMaterial({ color: 0xff7a18, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }),
    8,
  );
  flameMesh.frustumCulled = false;
  flameMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const trailMesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.16, 1.1),
    new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
    48,
  );
  trailMesh.frustumCulled = false;
  trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const flames = Array.from({ length: 8 }, () => ({ life: 0 }));
  const trails = Array.from({ length: 48 }, () => ({ life: 0 }));
  let flameCursor = 0;
  let trailCursor = 0;
  hideAll(flameMesh, new THREE.Object3D(), 8);
  hideAll(trailMesh, new THREE.Object3D(), 48);

  const puffs = Array.from({ length: PUFF_COUNT }, () => ({ life: 0 }));
  const dummy = new THREE.Object3D();
  let puffCursor = 0;
  let skidCursor = 0;
  hideAll(puffMesh, dummy, PUFF_COUNT);
  hideAll(skidMesh, dummy, SKID_COUNT);

  return {
    group: (() => {
      const g = new THREE.Group();
      g.add(puffMesh, skidMesh, flameMesh, trailMesh);
      return g;
    })(),
    update(telemetry, dt, night = false) {
      const cars = Array.isArray(telemetry) ? telemetry : [telemetry];
      for (const carTelemetry of cars) {
        if (carTelemetry) emit(carTelemetry, night);
      }
      stepPuffs(dt);
      stepFlames(dt);
      stepTrails(dt);
    },
    popBackfire(telemetry) {
      if (!telemetry) return;
      for (const side of [-0.28, 0.28]) spawnFlame(telemetry, side);
    },
  };

  function spawnFlame(t, lx) {
    const i = flameCursor++ % 8;
    const flame = flames[i];
    flame.life = 0.08;
    const lz = -2.15;
    flame.x = t.pos.x + Math.cos(t.yaw) * lx + Math.sin(t.yaw) * lz;
    flame.y = t.pos.y + 0.28;
    flame.z = t.pos.z - Math.sin(t.yaw) * lx + Math.cos(t.yaw) * lz;
    flame.yaw = t.yaw;
  }

  function stepFlames(dt) {
    for (let i = 0; i < 8; i++) {
      const flame = flames[i];
      if (flame.life <= 0) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        flame.life -= dt;
        dummy.position.set(flame.x, flame.y, flame.z);
        dummy.rotation.set(Math.PI / 2, flame.yaw, 0);
        dummy.scale.setScalar(1);
      }
      dummy.updateMatrix();
      flameMesh.setMatrixAt(i, dummy.matrix);
    }
    flameMesh.instanceMatrix.needsUpdate = true;
  }

  function stepTrails(dt) {
    for (let i = 0; i < 48; i++) {
      const trail = trails[i];
      if (trail.life <= 0) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        trail.life -= dt;
        dummy.position.set(trail.x, trail.y, trail.z);
        dummy.rotation.set(-Math.PI / 2, trail.yaw, 0);
        dummy.scale.set(1, Math.max(0.15, trail.life / 0.45), 1);
      }
      dummy.updateMatrix();
      trailMesh.setMatrixAt(i, dummy.matrix);
    }
    trailMesh.instanceMatrix.needsUpdate = true;
  }

  function emit(t, night) {
    if (night && t.speedKmh > 45) {
      for (const lx of [-0.62, 0.62]) {
        const i = trailCursor++ % 48;
        const trail = trails[i];
        trail.life = 0.45;
        const lz = -2.05;
        trail.x = t.pos.x + Math.cos(t.yaw) * lx + Math.sin(t.yaw) * lz;
        trail.y = t.pos.y + 0.42;
        trail.z = t.pos.z - Math.sin(t.yaw) * lx + Math.cos(t.yaw) * lz;
        trail.yaw = t.yaw;
      }
    }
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
