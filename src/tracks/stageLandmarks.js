import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { attachSplineRuntime } from './splineRuntime.js';

const STAGE_WIDTH_HINTS = {
  gunsai: { halfWidth: 3.3, wallExtra: 1.35, fallbackSurface: 'tarmac' },
  haruna_downhill: { halfWidth: 3.6, wallExtra: 1.35, fallbackSurface: 'tarmac' },
  irohazaka: { halfWidth: 3.6, wallExtra: 1.4, fallbackSurface: 'tarmac' },
  hakone: { halfWidth: 3.9, wallExtra: 1.45, fallbackSurface: 'tarmac' },
  fafe_gravel: { halfWidth: 3.8, wallExtra: 1.5, fallbackSurface: 'gravel' },
  ouninpohja: { halfWidth: 4.0, wallExtra: 1.55, fallbackSurface: 'gravel' },
  col_de_turini: { halfWidth: 3.5, wallExtra: 1.35, fallbackSurface: 'snow' },
  pikesPeak: { halfWidth: 4.2, wallExtra: 1.6, fallbackSurface: 'tarmac' },
};

function isTurbineRotor(group) {
  if (!group?.isGroup) return false;
  const hasNose = group.children.some((child) => child.geometry?.type === 'ConeGeometry');
  const hasArms = group.children.some((child) => child.isGroup);
  return hasNose && hasArms;
}

function isLiveMesh(obj) {
  if (obj.userData?.phase != null) return true;
  if (obj.geometry?.type === 'SphereGeometry' && obj.position.y > 19) return true;
  let parent = obj.parent;
  while (parent) {
    if (isTurbineRotor(parent)) return true;
    parent = parent.parent;
  }
  const mat = obj.material;
  if (!mat || Array.isArray(mat)) return true;
  if (mat.transparent || mat.emissiveMap || mat.isMeshBasicMaterial) return true;
  if ((mat.emissiveIntensity || 0) > 0.15 && mat.emissive && mat.emissive.getHex() !== 0) return true;
  return false;
}

export function findLandmarksGroup(group) {
  for (let i = group.children.length - 1; i >= 0; i -= 1) {
    const child = group.children[i];
    if (child.isGroup && child.visible !== false) return child;
  }
  return null;
}

function materialKey(mat) {
  if (!mat || mat.type !== 'MeshStandardMaterial' || mat.map || mat.transparent || mat.vertexColors) return mat.uuid;
  return [
    mat.type,
    mat.color?.getHexString?.() || '',
    mat.roughness ?? '',
    mat.metalness ?? '',
    mat.emissive?.getHexString?.() || '',
    mat.emissiveIntensity ?? '',
    mat.side ?? '',
    mat.flatShading ? 1 : 0,
  ].join('|');
}

export function mergeStaticLandmarks(root) {
  if (!root) return;
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const doomed = [];
  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry || isLiveMesh(obj)) return;
    const mat = obj.material;
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('position')) {
      geo.dispose();
      return;
    }
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (!geo.getAttribute('uv')) {
      const count = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    Object.keys(geo.attributes).forEach((name) => {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
    });
    geo.applyMatrix4(obj.matrixWorld);
    const key = materialKey(mat);
    if (!buckets.has(key)) buckets.set(key, { mat, geos: [], castShadow: false, receiveShadow: false });
    const bucket = buckets.get(key);
    bucket.geos.push(geo);
    bucket.castShadow = bucket.castShadow || obj.castShadow;
    bucket.receiveShadow = bucket.receiveShadow || obj.receiveShadow;
    doomed.push(obj);
  });
  doomed.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry?.dispose();
  });
  buckets.forEach(({ mat, geos, castShadow, receiveShadow }) => {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (!merged) {
      geos.forEach((geo) => {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        root.add(mesh);
      });
      return;
    }
    if (geos.length > 1) geos.forEach((geo) => geo.dispose());
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.name = 'merged_landmark';
    root.add(mesh);
  });
}

const ECO_OPTIONAL_NAME = /(grass|fern|tuft|weed|rock|pebble|boulder|reflector|wire|crowd|spectator|cloud|bush|flower|shrub)/i;

export function tagSmallFlora(root) {
  if (!root) return;
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  root.traverse((obj) => {
    if (!obj.isMesh && !obj.isInstancedMesh) return;
    const namedEco = ECO_OPTIONAL_NAME.test(obj.name || '') || ECO_OPTIONAL_NAME.test(obj.parent?.name || '');
    if (obj.isInstancedMesh && obj.geometry) {
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      box.copy(obj.geometry.boundingBox);
      box.getSize(size);
      let height = size.y;
      if (obj.count > 0) {
        obj.getMatrixAt(0, matrix);
        matrix.decompose(position, quaternion, scale);
        height *= Math.max(scale.y, 0.001);
      }
      const organic = !!obj.instanceColor;
      const small = organic && height < 2.8;
      obj.userData.smallRoadside = small;
      if (small || namedEco) obj.userData.ecoOptional = true;
    } else if (namedEco) {
      obj.userData.ecoOptional = true;
    }
  });
}

const TOUGE_IDS = new Set(['gunsai', 'haruna_downhill', 'irohazaka', 'hakone']);

export function finishStage(built, sharedTex, meta) {
  mergeStaticLandmarks(built.group);
  tagSmallFlora(built.group);
  const start = built.spawns.start;
  const hint = STAGE_WIDTH_HINTS[meta.id] || { halfWidth: 3.8, wallExtra: 1.4, fallbackSurface: 'tarmac' };
  const isTouge = TOUGE_IDS.has(meta.id);
  if (isTouge && built.samples?.length) {
    // Ensure inside apex edges of sharp corners support Initial D gutter-hook physics
    for (const s of built.samples) {
      if (s.gutterSide) continue;
      const k = s.curvature || 0;
      if (Math.abs(k) > 0.012) {
        s.gutterSide = k > 0 ? 1 : -1;
      }
    }
  }
  built.stage = {
    id: meta.id,
    name: meta.name,
    loop: !!meta.loop,
    defaultNight: !!meta.defaultNight,
    roadHalfWidth: hint.halfWidth,
  };
  built.loop = !!meta.loop;
  attachSplineRuntime(built, {
    loop: !!meta.loop,
    roadHalfWidth: hint.halfWidth,
    wallExtra: hint.wallExtra,
    fallbackSurface: hint.fallbackSurface,
    keepCustomHeight: true,
  });
  // Route touge stages through splineRuntime.sampleSurface so gutter zones work consistently
  if (isTouge && built.splineRuntime) {
    const legacySurf = built.sampleSurface;
    built.sampleSurface = (x, z) => {
      const rt = built.splineRuntime.sampleSurface(x, z);
      if (rt.surfaceId === 'gutter') return rt;
      return legacySurf ? legacySurf(x, z) : rt;
    };
  }
  built.spawns = {
    start,
    finish: built.spawns.finish,
    skidpad: start,
    touge: start,
    gravel: start,
    snow: start,
    ramp: start,
    slalom: start,
  };
  built.guardrailDistance = (x, z) => {
    const progress = built.getProgress({ x, z });
    const half = built.stage.roadHalfWidth || 4;
    return Math.max(0, half + 1.0 - Math.abs(progress.lateralOffset));
  };
  const disposeStage = built.dispose;
  built.dispose = () => {
    disposeStage();
    for (const tex of Object.values(sharedTex)) tex?.dispose?.();
  };
  return built;
}
