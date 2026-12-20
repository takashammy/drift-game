import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function isLiveMesh(obj) {
  if (obj.userData?.phase != null) return true;
  if (obj.geometry?.type === 'SphereGeometry' && obj.position.y > 19) return true;
  let parent = obj.parent;
  while (parent) {
    if (parent.isGroup && parent.children.some((child) => child.geometry?.type === 'ConeGeometry')) return true;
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

export function mergeStaticLandmarks(root) {
  if (!root) return;
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const doomed = [];
  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry || isLiveMesh(obj)) return;
    const mat = obj.material;
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('position')) return;
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (!geo.getAttribute('uv')) {
      const count = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    Object.keys(geo.attributes).forEach((name) => {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
    });
    geo.applyMatrix4(obj.matrixWorld);
    const key = mat.uuid;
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

export function finishStage(built, sharedTex, meta) {
  mergeStaticLandmarks(built.group);
  const start = built.spawns.start;
  built.stage = {
    id: meta.id,
    name: meta.name,
    loop: !!meta.loop,
    defaultNight: !!meta.defaultNight,
  };
  built.loop = !!meta.loop;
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
