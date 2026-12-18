import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as impreza555 from './models/impreza555.js';
import * as evoVI from './models/evoVI.js';

const CARS = {
  impreza555,
  evoVI,
};

const SKIP_NAME = /wing|pod|spoiler|lightpod/i;

export function loadCar(carId) {
  const mod = CARS[carId];
  if (!mod) throw new Error(`Unknown carId: ${carId}`);
  const rig = mod.buildCar();
  rig.carId = carId;
  rig.specs = mod.CAR_SPECS;
  rig.spinWheels = (deltaDistMeters) => spinWheels(rig, deltaDistMeters);
  rig.setNightBeams = (on) => setNightBeams(rig, on);
  const originalSetTireSetup = rig.setTireSetup;
  rig.setTireSetup = (type) => {
    originalSetTireSetup(type);
    optimizeWheels(rig);
  };
  rig.optimizeStaticChassis = () => {
    optimizeStaticChassis(rig.chassisGroup);
    optimizeWheels(rig);
  };
  return rig;
}

export function listCarIds() {
  return Object.keys(CARS);
}

function spinWheels(rig, deltaDistMeters) {
  const radius = rig.specs?.dim?.archCenterY || 0.32;
  const angle = deltaDistMeters / Math.max(0.05, radius);
  rig.wheelRig.sideGroups.forEach((mount, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    mount.rotation.z += angle * side;
  });
}

function setNightBeams(rig, on) {
  if (!rig.nightBeams) {
    const left = makeBeam(-0.52);
    const right = makeBeam(0.52);
    rig.chassisGroup.add(left, right, left.target, right.target);
    rig.nightBeams = [left, right];
  }
  rig.nightBeams.forEach((beam) => {
    beam.visible = on;
    beam.intensity = on ? 420 : 0;
  });
}

function makeBeam(x) {
  const spot = new THREE.SpotLight(0xfff3c4, 0, 70, 0.62, 0.55, 1.2);
  spot.position.set(x, 0.52, 2.05);
  spot.target.position.set(x * 0.15, -0.35, 14);
  spot.castShadow = false;
  return spot;
}

function optimizeWheels(rig) {
  rig.wheelRig.sideGroups.forEach((mount) => optimizeStaticChassis(mount));
}

export function optimizeStaticChassis(chassisGroup) {
  const buckets = new Map();
  const doomed = [];

  chassisGroup.updateMatrixWorld(true);
  chassisGroup.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || obj.isInstancedMesh) return;
    if (shouldSkip(obj)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (mats.length !== 1) return;
    const mat = mats[0];
    if (!mat || mat.transparent) return;
    const key = mat.uuid;
    if (!buckets.has(key)) buckets.set(key, { mat, meshes: [] });
    buckets.get(key).meshes.push(obj);
  });

  buckets.forEach(({ mat, meshes }) => {
    if (meshes.length < 2) return;
    const geos = [];
    const groupMeshes = [];
    meshes.forEach((mesh) => {
      const geo = prepareGeometry(mesh, chassisGroup);
      if (!geo) return;
      geos.push(geo);
      groupMeshes.push(mesh);
    });
    if (geos.length < 2) {
      geos.forEach((g) => g.dispose());
      return;
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const combined = new THREE.Mesh(merged, mat);
    combined.castShadow = true;
    combined.receiveShadow = true;
    combined.name = `merged_${mat.name || mat.uuid.slice(0, 6)}`;
    chassisGroup.add(combined);
    doomed.push(...groupMeshes);
  });

  doomed.forEach((mesh) => {
    mesh.parent?.remove(mesh);
  });

  chassisGroup.userData.mergeStats = {
    buckets: buckets.size,
    removed: doomed.length,
  };
}

function prepareGeometry(mesh, chassisGroup) {
  const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  if (!geo.getAttribute('position')) {
    geo.dispose();
    return null;
  }
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  if (!geo.getAttribute('uv')) {
    const count = geo.getAttribute('position').count;
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  Object.keys(geo.attributes).forEach((name) => {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
  });
  geo.applyMatrix4(mesh.matrixWorld);
  const local = new THREE.Matrix4().copy(chassisGroup.matrixWorld).invert();
  geo.applyMatrix4(local);
  geo.morphAttributes = {};
  return geo;
}

function shouldSkip(obj) {
  let node = obj;
  while (node) {
    if (node.name && SKIP_NAME.test(node.name)) return true;
    node = node.parent;
  }
  return false;
}
