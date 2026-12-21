import * as THREE from 'three';
import { SURFACES } from '../config/constants.js';

const PUFF_COUNT = 200;
const SKID_COUNT = 250;
const SPARK_COUNT = 96;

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
    new THREE.MeshBasicMaterial({
      color: 0x111111,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    SKID_COUNT,
  );
  skidMesh.frustumCulled = false;
  skidMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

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

  const sparkMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.04, 0.04, 0.22),
    new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }),
    SPARK_COUNT,
  );
  sparkMesh.frustumCulled = false;
  sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const tmpColor = new THREE.Color();
  const flames = Array.from({ length: 8 }, () => ({ life: 0 }));
  const trails = Array.from({ length: 48 }, () => ({ life: 0 }));
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
  const puffs = Array.from({ length: PUFF_COUNT }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, scale: 1 }));
  const dummy = new THREE.Object3D();
  let flameCursor = 0;
  let trailCursor = 0;
  let puffCursor = 0;
  let skidCursor = 0;
  let sparkCursor = 0;

  hideAll(flameMesh, dummy, 8);
  hideAll(trailMesh, dummy, 48);
  hideAll(puffMesh, dummy, PUFF_COUNT);
  hideAll(skidMesh, dummy, SKID_COUNT);
  hideAll(sparkMesh, dummy, SPARK_COUNT);

  const group = new THREE.Group();
  group.name = 'PooledFX';
  group.add(puffMesh, skidMesh, flameMesh, trailMesh, sparkMesh);

  return {
    group,
    update(telemetry, dt, night = false) {
      const cars = Array.isArray(telemetry) ? telemetry : [telemetry];
      for (const carTelemetry of cars) {
        if (carTelemetry) emit(carTelemetry, night);
      }
      stepPuffs(dt);
      stepFlames(dt);
      stepTrails(dt);
      stepSparks(dt);
    },
    popBackfire(telemetry) {
      if (!telemetry) return;
      for (const side of [-0.28, 0.28]) spawnFlame(telemetry, side);
    },
    emitSparks(telemetry, count = 8) {
      if (!telemetry) return;
      for (let i = 0; i < count; i++) spawnSpark(telemetry);
    },
  };

  function spawnSpark(t) {
    const i = sparkCursor++ % SPARK_COUNT;
    const s = sparks[i];
    s.life = 0.22 + Math.random() * 0.22;
    const cx = t.wallContactX ?? t.pos.x;
    const cy = t.wallContactY ?? (t.pos.y + 0.42);
    const cz = t.wallContactZ ?? t.pos.z;
    s.x = cx;
    s.y = cy;
    s.z = cz;
    const nx = t.wallNormalX || 0;
    const nz = t.wallNormalZ || 0;
    s.vx = -t.vel.x * 0.28 + nx * (2.5 + Math.random() * 4.5) + (Math.random() - 0.5) * 4.0;
    s.vy = 1.6 + Math.random() * 3.8;
    s.vz = -t.vel.z * 0.28 + nz * (2.5 + Math.random() * 4.5) + (Math.random() - 0.5) * 4.0;
  }

  function stepSparks(dt) {
    let anyDirty = false;
    for (let i = 0; i < SPARK_COUNT; i++) {
      const s = sparks[i];
      if (s.life <= 0) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        anyDirty = true;
        s.life -= dt;
        s.vy -= 12.0 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, Math.atan2(s.vx, s.vz), 0);
        const k = Math.max(0.2, s.life / 0.35);
        dummy.scale.set(k, k, 0.7 + k * 0.9);
      }
      dummy.updateMatrix();
      sparkMesh.setMatrixAt(i, dummy.matrix);
    }
    if (anyDirty || dt >= 0) sparkMesh.instanceMatrix.needsUpdate = true;
  }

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
    if (t.wallHitImpulse > 0.8) {
      const n = Math.min(12, 3 + Math.round(t.wallHitImpulse * 0.6));
      for (let k = 0; k < n; k++) spawnSpark(t);
    } else if (t.wallScraping && t.speedKmh > 14) {
      spawnSpark(t);
      spawnSpark(t);
    }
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
    tmpColor.setHex(color);
    puffMesh.setColorAt(i, tmpColor);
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
    tmpColor.setHex(color);
    skidMesh.setColorAt(i, tmpColor);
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
