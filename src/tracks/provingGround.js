import * as THREE from 'three';
import { disposeObject3D } from '../engine/dispose.js';
import { collapseStandardVertexPbr, mergeGroupByMaterial } from '../cars/carFactory.js';

const TOUGE = { x: 82, z: -48, rInner: 20, rOuter: 33.5, gMin: 19.6, gMax: 21.4 };
const GRAVEL = { x: -70, z: 38, rx: 46, rz: 36, halfW: 8.5 };
const SNOW = { minX: -115, maxX: -35, minZ: -108, maxZ: -38 };
const RAMP = { x: 0, zCenter: 58, halfW: 6.5, halfLen: 11.5, peakH: 2.55 };

const MATS = {
  grass: new THREE.MeshStandardMaterial({ color: 0x4c7042, roughness: 0.94 }),
  tarmac: new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.84, metalness: 0.04 }),
  paint: new THREE.MeshBasicMaterial({ color: 0xe2e8f0, polygonOffset: true, polygonOffsetFactor: -2 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }),
  gutter: new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 }),
  curb: new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.35 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }),
  gravel: new THREE.MeshStandardMaterial({ color: 0xb6824e, roughness: 0.96 }),
  snow: new THREE.MeshStandardMaterial({ color: 0xdcebf7, roughness: 0.34, metalness: 0.08 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x5b4632 }),
  foliage: new THREE.MeshStandardMaterial({ color: 0x2f5d34 }),
};

export function createProvingGround() {
  const group = new THREE.Group();
  group.name = 'ProvingGround';
  const dummy = new THREE.Object3D();

  addTerrain(group);
  addSkidpad(group);
  addTouge(group, dummy);
  addGravel(group);
  addSnow(group);
  addRamp(group);
  addSlalom(group, dummy);
  addTrees(group, dummy);
  mergeGroupByMaterial(group, { bakeInstanced: true });
  collapseStandardVertexPbr(group);

  const spawns = {
    skidpad: { x: 0, z: 18, yaw: 0 },
    touge: { x: 56, z: -8, yaw: 0.05 },
    gravel: { x: -64, z: 30, yaw: Math.PI },
    snow: { x: -72, z: -62, yaw: -Math.PI * 0.25 },
    ramp: { x: 0, z: 96, yaw: Math.PI },
    slalom: { x: 18, z: 48, yaw: Math.PI },
  };

  return {
    group,
    spawns,
    sampleHeight,
    sampleHeightAndNormal,
    sampleSurface,
    sampleBarrier,
    collideBounds,
    dispose() {
      disposeObject3D(group, { disposeTextures: false, disposeMaterials: false });
    },
    guardrailDistance(x, z) {
      const dzT = z - TOUGE.z;
      if (dzT < 0) {
        const rT = Math.hypot(x - TOUGE.x, dzT);
        if (rT >= TOUGE.rInner && rT <= TOUGE.rOuter + 2.5) {
          return Math.max(0, (TOUGE.rOuter - 1.1) - rT);
        }
      }
      return Math.max(0, 122 - Math.max(Math.abs(x), Math.abs(z)));
    },
  };
}

function addTerrain(group) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    MATS.grass,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);
}

function addSkidpad(group) {
  const tarmac = MATS.tarmac;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(66, 146), tarmac);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(6, 0.012, 42);
  pad.receiveShadow = true;
  group.add(pad);
  const paint = MATS.paint;
  [14, 24].forEach((r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.22, r + 0.22, 48), paint);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.02, 6);
    group.add(ring);
  });
}

function addTouge(group, dummy) {
  const tarmac = MATS.tarmac;
  const entry = plane(14.5, 68, tarmac, 55.2, 0.014, -14);
  const exit = plane(14.5, 68, tarmac, 108.8, 0.014, -14);
  const connector = plane(30, 18, tarmac, 44, 0.013, 12);
  group.add(entry, exit, connector);

  const hairpin = new THREE.Mesh(
    new THREE.RingGeometry(TOUGE.rInner, TOUGE.rOuter, 42, 1, 0, Math.PI),
    tarmac,
  );
  hairpin.rotation.x = -Math.PI / 2;
  hairpin.position.set(TOUGE.x, 0.015, TOUGE.z);
  hairpin.receiveShadow = true;
  group.add(hairpin);

  const yellow = new THREE.Mesh(
    new THREE.RingGeometry(26.55, 26.95, 42, 1, 0, Math.PI),
    MATS.yellow,
  );
  yellow.rotation.x = -Math.PI / 2;
  yellow.position.set(TOUGE.x, 0.02, TOUGE.z);
  group.add(yellow);

  const gutter = new THREE.Mesh(
    new THREE.RingGeometry(TOUGE.gMin, TOUGE.gMax, 42, 1, 0, Math.PI),
    MATS.gutter,
  );
  gutter.rotation.x = -Math.PI / 2;
  gutter.position.set(TOUGE.x, -0.095, TOUGE.z);
  gutter.receiveShadow = true;
  group.add(gutter);

  const curb = new THREE.Mesh(
    new THREE.RingGeometry(TOUGE.gMin - 0.55, TOUGE.gMin, 42, 1, 0, Math.PI),
    MATS.curb,
  );
  curb.rotation.x = -Math.PI / 2;
  curb.position.set(TOUGE.x, 0.01, TOUGE.z);
  group.add(curb);

  addGuardrails(group, dummy);
  addApexMirror(group);
}

function addGuardrails(group, dummy) {
  const steel = MATS.steel;
  const chevronMat = MATS.yellow;
  const segs = 28;
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), steel, segs + 1);
  const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(3.3, 0.28, 0.08), steel, segs);
  const chevs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.55, 0.06), chevronMat, 9);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI;
    dummy.position.set(
      TOUGE.x + Math.cos(a) * (TOUGE.rOuter + 0.5),
      0.42,
      TOUGE.z - Math.sin(a) * (TOUGE.rOuter + 0.5),
    );
    dummy.rotation.set(0, a + Math.PI / 2, 0);
    dummy.updateMatrix();
    posts.setMatrixAt(i, dummy.matrix);
    if (i < segs) {
      const mid = ((i + 0.5) / segs) * Math.PI;
      dummy.position.set(
        TOUGE.x + Math.cos(mid) * (TOUGE.rOuter + 0.45),
        0.58,
        TOUGE.z - Math.sin(mid) * (TOUGE.rOuter + 0.45),
      );
      dummy.rotation.set(0, mid + Math.PI / 2, 0);
      dummy.updateMatrix();
      rails.setMatrixAt(i, dummy.matrix);
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = ((i + 1) / 10) * Math.PI;
    dummy.position.set(
      TOUGE.x + Math.cos(a) * (TOUGE.rOuter + 1.4),
      1.35,
      TOUGE.z - Math.sin(a) * (TOUGE.rOuter + 1.4),
    );
    dummy.rotation.set(0, a + Math.PI / 2, 0);
    dummy.updateMatrix();
    chevs.setMatrixAt(i, dummy.matrix);
  }
  posts.castShadow = rails.castShadow = true;
  group.add(posts, rails, chevs);
}

function addApexMirror(group) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 3.2, 8),
    MATS.orange,
  );
  pole.position.set(TOUGE.x, 1.6, TOUGE.z - TOUGE.rOuter - 1.2);
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.08, 18),
    MATS.orange,
  );
  head.rotation.x = Math.PI / 2;
  head.position.set(TOUGE.x, 2.95, TOUGE.z - TOUGE.rOuter - 1.12);
  group.add(pole, head);
}

function addGravel(group) {
  const shape = new THREE.Shape();
  const hole = new THREE.Path();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const ox = Math.cos(a) * (GRAVEL.rx + GRAVEL.halfW);
    const oy = Math.sin(a) * (GRAVEL.rz + GRAVEL.halfW);
    const ix = Math.cos(a) * (GRAVEL.rx - GRAVEL.halfW);
    const iy = Math.sin(a) * (GRAVEL.rz - GRAVEL.halfW);
    if (i === 0) { shape.moveTo(ox, oy); hole.moveTo(ix, iy); }
    else { shape.lineTo(ox, oy); hole.lineTo(ix, iy); }
  }
  shape.holes.push(hole);
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    MATS.gravel,
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(GRAVEL.x, 0.016, GRAVEL.z);
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addSnow(group) {
  const w = SNOW.maxX - SNOW.minX;
  const d = SNOW.maxZ - SNOW.minZ;
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    MATS.snow,
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set((SNOW.minX + SNOW.maxX) * 0.5, 0.017, (SNOW.minZ + SNOW.maxZ) * 0.5);
  pad.receiveShadow = true;
  group.add(pad);
}

function rampHeightAtDz(dz) {
  if (Math.abs(dz) >= RAMP.halfLen) return 0;
  if (dz >= 0) {
    // Smooth concave kicker lip (approaching from +Z toward -Z): slope builds cleanly to lip at dz=0!
    const t = (RAMP.halfLen - dz) / RAMP.halfLen; // 0 at start -> 1 at lip
    return Math.pow(t, 1.35) * RAMP.peakH;
  }
  // Steep drop-off / landing ramp on the -Z side so car cleanly separates at dz=0
  const tDown = (dz + RAMP.halfLen) / RAMP.halfLen; // 1 at lip -> 0 at far end
  return Math.pow(tDown, 4.0) * RAMP.peakH;
}

function addRamp(group) {
  const geo = new THREE.PlaneGeometry(RAMP.halfW * 2, RAMP.halfLen * 2, 2, 28);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, rampHeightAtDz(pos.getZ(i)));
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, MATS.tarmac);
  mesh.position.set(RAMP.x, 0.015, RAMP.zCenter);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}

function addSlalom(group, dummy) {
  const cones = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.26, 0.72, 10),
    MATS.orange,
    9,
  );
  for (let i = 0; i < 9; i++) {
    dummy.position.set(18 + (i % 2 === 0 ? -1.4 : 1.4), 0.36, 40 - i * 8.5);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    cones.setMatrixAt(i, dummy.matrix);
  }
  cones.castShadow = true;
  group.add(cones);
}

function addTrees(group, dummy) {
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.22, 1.6, 6),
    MATS.trunk,
    144,
  );
  const foliage = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.35, 3.4, 7),
    MATS.foliage,
    144,
  );
  for (let i = 0; i < 144; i++) {
    const ang = (i / 144) * Math.PI * 2;
    const rad = 128 + (i % 5) * 6.5;
    const s = 0.85 + (i % 4) * 0.22;
    dummy.position.set(Math.cos(ang) * rad, 0.8 * s, Math.sin(ang) * rad);
    dummy.scale.setScalar(s);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 2.6 * s;
    dummy.updateMatrix();
    foliage.setMatrixAt(i, dummy.matrix);
  }
  trunks.castShadow = foliage.castShadow = true;
  group.add(trunks, foliage);
}

function sampleHeight(x, z) {
  const dxR = Math.abs(x - RAMP.x);
  const dzR = z - RAMP.zCenter;
  if (dxR <= RAMP.halfW && Math.abs(dzR) <= RAMP.halfLen) {
    return rampHeightAtDz(dzR);
  }
  const dxT = x - TOUGE.x;
  const dzT = z - TOUGE.z;
  if (dzT <= 0) {
    const rT = Math.hypot(dxT, dzT);
    if (rT >= TOUGE.gMin && rT <= TOUGE.gMax) return -0.095;
  }
  return 0;
}

function sampleHeightAndNormal(x, z) {
  const dxR = Math.abs(x - RAMP.x);
  const dzR = z - RAMP.zCenter;
  if (dxR <= RAMP.halfW && Math.abs(dzR) <= RAMP.halfLen) {
    const y = rampHeightAtDz(dzR);
    let dhdz;
    if (dzR >= 0) {
      const t = Math.max(0.001, (RAMP.halfLen - dzR) / RAMP.halfLen);
      dhdz = (-1.35 * Math.pow(t, 0.35) * RAMP.peakH) / RAMP.halfLen;
    } else {
      const tDown = Math.max(0.001, (dzR + RAMP.halfLen) / RAMP.halfLen);
      dhdz = (4.0 * Math.pow(tDown, 3.0) * RAMP.peakH) / RAMP.halfLen;
    }
    const inv = 1 / Math.hypot(0, 1, -dhdz);
    return {
      y,
      nx: 0,
      ny: inv,
      nz: -dhdz * inv,
      velYAlongVelocity: (_vx, vz) => vz * dhdz,
    };
  }
  return {
    y: sampleHeight(x, z),
    nx: 0,
    ny: 1,
    nz: 0,
    velYAlongVelocity: () => 0,
  };
}

function sampleBarrier(wx, wz) {
  const dxT = wx - TOUGE.x;
  const dzT = wz - TOUGE.z;
  if (dzT < 0) {
    const rT = Math.hypot(dxT, dzT);
    const rMax = TOUGE.rOuter - 0.3;
    if (rT > rMax && rT < TOUGE.rOuter + 2.8) {
      return {
        penetration: rT - rMax,
        nx: -dxT / rT,
        nz: -dzT / rT,
      };
    }
  }
  const lim = 123;
  if (Math.abs(wx) > lim) return { penetration: Math.abs(wx) - lim, nx: -Math.sign(wx), nz: 0 };
  if (Math.abs(wz) > lim) return { penetration: Math.abs(wz) - lim, nx: 0, nz: -Math.sign(wz) };
  return { penetration: 0, nx: 0, nz: 0 };
}

function sampleSurface(x, z) {
  const dxT = x - TOUGE.x;
  const dzT = z - TOUGE.z;
  const rT = Math.hypot(dxT, dzT);
  if (dzT <= 0.5 && rT >= TOUGE.gMin && rT <= TOUGE.gMax) {
    return {
      surfaceId: 'gutter',
      gutterDirX: -dxT / Math.max(0.01, rT),
      gutterDirZ: -dzT / Math.max(0.01, rT),
    };
  }
  if (dzT <= 2 && rT >= TOUGE.rInner && rT <= TOUGE.rOuter) return { surfaceId: 'tarmac' };
  if ((Math.abs(x - 55.2) <= 7.5 || Math.abs(x - 108.8) <= 7.5) && z >= -48 && z <= 20) {
    return { surfaceId: 'tarmac' };
  }
  if (x >= -27 && x <= 39 && z >= -31 && z <= 115) return { surfaceId: 'tarmac' };
  if (x >= SNOW.minX && x <= SNOW.maxX && z >= SNOW.minZ && z <= SNOW.maxZ) return { surfaceId: 'snow' };
  const gd = Math.hypot((x - GRAVEL.x) / GRAVEL.rx, (z - GRAVEL.z) / GRAVEL.rz);
  if (gd >= 0.78 && gd <= 1.24) return { surfaceId: 'gravel' };
  return { surfaceId: 'grass' };
}

function collideBounds(pos, vel) {
  let hit = false;
  let impulse = 0;
  const dxT = pos.x - TOUGE.x;
  const dzT = pos.z - TOUGE.z;
  if (dzT < 0) {
    const rT = Math.hypot(dxT, dzT);
    const rMax = TOUGE.rOuter - 1.1;
    if (rT > rMax && rT < TOUGE.rOuter + 2.5) {
      const nx = dxT / rT;
      const nz = dzT / rT;
      pos.x = TOUGE.x + nx * rMax;
      pos.z = TOUGE.z + nz * rMax;
      const vn = vel.x * nx + vel.z * nz;
      if (vn > 0) {
        vel.x -= 1.35 * vn * nx;
        vel.z -= 1.35 * vn * nz;
        vel.multiplyScalar(0.84);
        impulse = Math.abs(vn);
        hit = true;
      }
    }
  }
  const lim = 122;
  if (Math.abs(pos.x) > lim) {
    pos.x = Math.sign(pos.x) * lim;
    vel.x *= -0.4;
    hit = true;
    impulse = Math.max(impulse, Math.abs(vel.x));
  }
  if (Math.abs(pos.z) > lim) {
    pos.z = Math.sign(pos.z) * lim;
    vel.z *= -0.4;
    hit = true;
    impulse = Math.max(impulse, Math.abs(vel.z));
  }
  return { hit, impulse };
}

function tarmacMat() {
  return new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.84, metalness: 0.04 });
}

function plane(w, d, mat, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  return mesh;
}
