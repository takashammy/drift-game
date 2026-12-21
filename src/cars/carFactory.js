import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { disposeObject3D } from '../engine/dispose.js';

const CAR_IMPORTERS = {
  impreza555:    () => import('./models/impreza555.js'),
  evoVI:         () => import('./models/evoVI.js'),
  ae86Trueno:    () => import('./models/ae86Trueno.js'),
  rx7FD3S:       () => import('./models/rx7FD3S.js'),
  caymanGT4:     () => import('./models/caymanGT4.js'),
  skylineR32:    () => import('./models/skylineR32.js'),
  grYarisRally1: () => import('./models/grYarisRally1.js'),
  audiQuattroS1: () => import('./models/audiQuattroS1.js'),
  lanciaStratos: () => import('./models/lanciaStratos.js'),
  amgGtTrack:    () => import('./models/amgGtTrack.js'),
};
const CAR_MODULE_CACHE = new Map();
const TOGGLE_GROUP = /^(wingGrpA|wingWRC97|wingBiplane|wingLow|lightPodGroup|wingOemLip|wingTrdDucktail|wingSpec99|wingOem|wingGT|wingGT4|wingGT4RS|beckenbauerGroup|PopUpHeadlight_Left|PopUpHeadlight_Right|CibieFogLights|carbonHoodMesh|redSunsGroup|platesGroup|wingOemArch|nismoBootLip|nismoHoodLip|calsonicGroup|groupACage|Wing_GrpA1995|Wing_WRC1997|Wing_CleanLip|LightPod_Prodrive|Wing_Biplane|Wing_GrpASingle|Wing_StealthLip|LightPod_Ralliart|TommiRearOverlay|Wing_OemBlackLip|Wing_TrdDucktail|SideAero_3DPods|SideAero_FlushHex|Wing_Rally1_PanasonicLoop|LightPod_Rally1|CoolingFan_0|CoolingFan_1|Wing_RoofStratos|LightPod_Stratos|FrontCanards_Aero|Wing_TrackSeries|Wing_GT3Swan|Wing_S1E2|Wing_S1E1|Wing_RoadLip|LightPod_GroupB)$/;

export async function preloadCarModule(carId) {
  if (CAR_MODULE_CACHE.has(carId)) return CAR_MODULE_CACHE.get(carId);
  const loader = CAR_IMPORTERS[carId];
  if (!loader) throw new Error(`Unknown carId: ${carId}`);
  const mod = await loader();
  CAR_MODULE_CACHE.set(carId, mod);
  return mod;
}

export async function loadCarAsync(carId) {
  await preloadCarModule(carId);
  return loadCar(carId);
}

export function loadCar(carId) {
  const mod = CAR_MODULE_CACHE.get(carId);
  if (!mod) throw new Error(`Car module not loaded yet: ${carId}. Call loadCarAsync() or preloadCarModule() first.`);
  const rig = mod.buildCar();
  rig.carId = carId;
  rig.specs = mod.CAR_SPECS;
  tagHiddenSpoilers(rig);
  rig.spinWheels = (deltaDistMeters) => spinWheels(rig, deltaDistMeters);
  rig.updateDrawInstances = () => updateDrawInstances(rig);
  rig.setBrakeGlow = (amount) => setBrakeGlow(rig, amount);
  rig.setNightBeams = (on) => setNightBeams(rig, on);
  forwardOptional(rig, 'setHeadlightMode');
  forwardOptional(rig, 'setCarbonHood');
  forwardOptional(rig, 'updatePopUps');
  forwardOptional(rig, 'setBodyColor');
  forwardOptional(rig, 'setSpoiler');
  forwardOptional(rig, 'setCaliperMode');
  forwardOptional(rig, 'setSideAero');
  forwardOptional(rig, 'updateCoolingFans');
  forwardOptional(rig, 'setPlates');
  const originalSetTireSetup = rig.setTireSetup;
  rig.setTireSetup = (type) => {
    rig.wheelRig?.sideGroups?.forEach((mount) => {
      [...mount.children].forEach((child) => disposeObject3D(child, { disposeTextures: false, disposeMaterials: false }));
    });
    originalSetTireSetup(type);
    optimizeWheels(rig);
    rebuildWheelInstances(rig);
    ownVertexMaterials(rig);
  };
  rig.optimizeStaticChassis = () => {
    optimizeCarRig(rig);
    ownVertexMaterials(rig);
  };
  return rig;
}

function forwardOptional(rig, name) {
  if (typeof rig[name] === 'function') return;
  rig[name] = undefined;
}

function tagHiddenSpoilers(rig) {
  if (rig.carId !== 'ae86Trueno') return;
  const hidden = rig.chassisGroup.children.filter((child) => child.isGroup && !child.name && child.visible === false);
  if (hidden[0] && !hidden[0].name) hidden[0].name = 'wingOemLip';
  if (hidden[1] && !hidden[1].name) hidden[1].name = 'wingTrdDucktail';
}

function ownVertexMaterials(rig) {
  const clones = new Map();
  rig.root.traverse((obj) => {
    if (!obj.isMesh && !obj.isInstancedMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const next = mats.map((mat) => {
      if (!mat || (mat.name !== 'vertexPbr' && mat.name !== 'vertexPbrMap')) return mat;
      if (mat.userData.ownerRig === rig) return mat;
      if (!clones.has(mat.uuid)) {
        const clone = mat.clone();
        clone.onBeforeCompile = mat.onBeforeCompile;
        clone.customProgramCacheKey = () => mat.customProgramCacheKey();
        clone.userData.ownerRig = rig;
        clones.set(mat.uuid, clone);
      }
      return clones.get(mat.uuid);
    });
    obj.material = Array.isArray(obj.material) ? next : next[0];
  });
}

export function listCarIds() {
  return Object.keys(CAR_IMPORTERS);
}

export function mergeGroupByMaterial(group, options = {}) {
  const { bakeInstanced = false, skipToggleGroups = false } = options;
  if (!group) return 0;
  group.updateMatrixWorld(true);

  const buckets = new Map();
  const doomed = [];

  group.traverse((obj) => {
    if (skipToggleGroups && obj !== group && TOGGLE_GROUP.test(obj.name || '')) return;
    if (obj.isInstancedMesh) {
      if (!bakeInstanced) return;
      collectInstanced(obj, group, buckets, doomed);
      return;
    }
    if (!obj.isMesh || !obj.geometry) return;
    if (skipToggleGroups && isInsideToggleGroup(obj, group)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (mats.length !== 1 || !mats[0]) return;
    const mat = mats[0];
    const key = mat.uuid;
    if (!buckets.has(key)) buckets.set(key, { mat, geos: [], meshes: [] });
    const geo = prepareGeometry(obj, group);
    if (!geo) return;
    buckets.get(key).geos.push(geo);
    buckets.get(key).meshes.push(obj);
  });

  let mergedCount = 0;
  buckets.forEach(({ mat, geos, meshes }) => {
    if (!geos || geos.length < 2) {
      geos.forEach((g) => g.dispose());
      return;
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = meshes.some((src) => src.castShadow);
    mesh.receiveShadow = meshes.some((src) => src.receiveShadow);
    mesh.name = `merged_${mat.name || mat.uuid.slice(0, 6)}`;
    group.add(mesh);
    meshes.forEach((src) => {
      doomed.push(src);
    });
    mergedCount += 1;
  });

  doomed.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    if (mesh.geometry) mesh.geometry.dispose();
  });

  return mergedCount;
}

export function optimizeStaticChassis(chassisGroup) {
  return mergeGroupByMaterial(chassisGroup, { skipToggleGroups: true });
}

export function collapseStandardVertexPbr(group, options = {}) {
  const { skipToggleGroups = false } = options;
  if (!group) return 0;
  group.updateMatrixWorld(true);

  const meshes = [];
  group.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry) return;
    if (skipToggleGroups && isInsideToggleGroup(obj, group)) return;
    if (!isCollapsibleStandard(obj.material)) return;
    meshes.push(obj);
  });
  if (meshes.length < 2) return 0;

  const geos = [];
  const kept = [];
  meshes.forEach((mesh) => {
    const geo = prepareGeometry(mesh, group);
    if (!geo) return;
    bakePartAttributes(geo, mesh.material);
    geos.push(geo);
    kept.push(mesh);
  });
  if (geos.length < 2) {
    geos.forEach((g) => g.dispose());
    return 0;
  }

  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return 0;

  const mesh = new THREE.Mesh(merged, getVertexPbrMaterial());
  mesh.castShadow = kept.some((src) => src.castShadow);
  mesh.receiveShadow = kept.some((src) => src.receiveShadow);
  mesh.name = 'merged_vertex_pbr';
  group.add(mesh);
  kept.forEach((src) => {
    src.parent?.remove(src);
    src.geometry?.dispose();
  });
  return 1;
}

function articulatedGroups(rig) {
  const groups = [];
  rig.chassisGroup.traverse((obj) => {
    if (obj !== rig.chassisGroup && TOGGLE_GROUP.test(obj.name || '')) groups.push(obj);
  });
  return groups;
}

function optimizeCarRig(rig) {
  // Merge inside each pop-up pivot, Cibie fog group, and AMG canard group
  // so the hinges still move while those kits cost fewer draw calls.
  articulatedGroups(rig).forEach((group) => {
    mergeGroupByMaterial(group);
    collapseStandardVertexPbr(group);
  });
  optimizeStaticChassis(rig.chassisGroup);
  collapseStandardVertexPbr(rig.chassisGroup, { skipToggleGroups: true });
  atlasStaticDecals(rig.chassisGroup, { skipToggleGroups: true });
  atlasTransparentDecals(rig.chassisGroup, { skipToggleGroups: true });
  articulatedGroups(rig).forEach((group) => {
    atlasStaticDecals(group);
    atlasTransparentDecals(group);
  });
  optimizeWheels(rig);
  optimizeBrakes(rig);
  rebuildWheelInstances(rig);
  rebuildBrakeInstances(rig);
}

function optimizeWheels(rig) {
  rig.wheelRig.sideGroups.forEach((mount) => {
    mount.children.forEach((child) => {
      mergeGroupByMaterial(child);
      collapseStandardVertexPbr(child);
    });
  });
}

function optimizeBrakes(rig) {
  const seen = new Set();
  rig.wheelRig.sideGroups.forEach((mount) => {
    const sideGroup = mount.parent;
    if (!sideGroup || seen.has(sideGroup)) return;
    seen.add(sideGroup);
    let brakeRoot = sideGroup.getObjectByName('brakeMergeRoot');
    if (!brakeRoot) {
      brakeRoot = new THREE.Group();
      brakeRoot.name = 'brakeMergeRoot';
      const movers = [];
      sideGroup.children.forEach((child) => {
        if (child !== mount && child.isMesh) movers.push(child);
      });
      movers.forEach((mesh) => brakeRoot.add(mesh));
      sideGroup.add(brakeRoot);
    }
    mergeGroupByMaterial(brakeRoot);
    collapseStandardVertexPbr(brakeRoot);
  });
}

function rebuildWheelInstances(rig) {
  clearInstances(rig, 'wheelInstances');
  const sources = [];
  rig.wheelRig.sideGroups.forEach((mount) => {
    mount.traverse((obj) => {
      if (obj.isMesh) sources.push(obj);
    });
    mount.visible = false;
  });
  rig.wheelInstances = createInstances(rig.root, sources);
}

function rebuildBrakeInstances(rig) {
  clearInstances(rig, 'brakeInstances');
  const sources = [];
  const seen = new Set();
  rig.wheelRig.sideGroups.forEach((mount) => {
    const sideGroup = mount.parent;
    if (!sideGroup || seen.has(sideGroup)) return;
    seen.add(sideGroup);
    sideGroup.traverse((obj) => {
      if (!obj.isMesh) return;
      let node = obj;
      let underWheel = false;
      while (node && node !== sideGroup) {
        if (node === mount) underWheel = true;
        node = node.parent;
      }
      if (!underWheel) sources.push(obj);
    });
    sideGroup.children.forEach((child) => {
      if (child !== mount) child.visible = false;
    });
  });
  rig.brakeInstances = createInstances(rig.root, sources);
}

function createInstances(root, sources) {
  const buckets = new Map();
  sources.forEach((mesh) => {
    const key = `${mesh.material.uuid}|${mesh.geometry.attributes.position.count}`;
    if (!buckets.has(key)) buckets.set(key, { mat: mesh.material, geo: mesh.geometry, meshes: [] });
    buckets.get(key).meshes.push(mesh);
  });
  const instances = [];
  buckets.forEach(({ mat, geo, meshes }) => {
    const inst = new THREE.InstancedMesh(geo, mat, meshes.length);
    inst.castShadow = meshes.some((mesh) => mesh.castShadow);
    inst.receiveShadow = meshes.some((mesh) => mesh.receiveShadow);
    inst.frustumCulled = false;
    root.add(inst);
    instances.push({ inst, meshes });
  });
  return instances;
}

function setBrakeGlow(rig, amount) {
  const glow = THREE.MathUtils.clamp(amount, 0, 1);
  const seen = new Set();
  for (const entry of rig.brakeInstances || []) {
    const material = entry.inst.material;
    if (!material || seen.has(material)) continue;
    seen.add(material);
    if (!material.emissive) continue;
    if (material.userData.baseEmissive == null) {
      material.userData.baseEmissive = material.emissive.getHex();
      material.userData.baseEmissiveIntensity = material.emissiveIntensity ?? 1;
    }
    material.emissive.setHex(glow > 0.05 ? 0xff4a12 : material.userData.baseEmissive);
    material.emissiveIntensity = material.userData.baseEmissiveIntensity + glow * 1.8;
  }
}

function updateDrawInstances(rig) {
  rig.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(rig.root.matrixWorld).invert();
  const local = new THREE.Matrix4();
  [...(rig.wheelInstances || []), ...(rig.brakeInstances || [])].forEach(({ inst, meshes }) => {
    meshes.forEach((mesh, i) => {
      mesh.updateMatrixWorld(true);
      local.copy(inv).multiply(mesh.matrixWorld);
      inst.setMatrixAt(i, local);
    });
    inst.instanceMatrix.needsUpdate = true;
  });
}

function clearInstances(rig, key) {
  (rig[key] || []).forEach(({ inst }) => {
    inst.parent?.remove(inst);
  });
  rig[key] = [];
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

function collectInstanced(inst, root, buckets, doomed) {
  const mat = inst.material;
  if (!mat || Array.isArray(mat)) return;
  const key = mat.uuid;
  if (!buckets.has(key)) buckets.set(key, { mat, geos: [], meshes: [] });
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < inst.count; i++) {
    inst.getMatrixAt(i, matrix);
    const geo = prepareGeometryFrom(inst.geometry, matrix.clone().premultiply(inst.matrixWorld), root);
    if (geo) buckets.get(key).geos.push(geo);
  }
  buckets.get(key).meshes.push(inst);
}

function prepareGeometry(mesh, root) {
  return prepareGeometryFrom(mesh.geometry, mesh.matrixWorld, root);
}

function prepareGeometryFrom(source, worldMatrix, root) {
  const geo = source.index ? source.toNonIndexed() : source.clone(); // guarded: indexed sources only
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
  geo.applyMatrix4(worldMatrix);
  const local = new THREE.Matrix4().copy(root.matrixWorld).invert();
  geo.applyMatrix4(local);
  geo.morphAttributes = {};
  return geo;
}

function bakePartAttributes(geo, material) {
  const count = geo.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  const roughness = new Float32Array(count);
  const metalness = new Float32Array(count);
  const color = material.color || new THREE.Color(0xffffff);
  const rough = material.roughness ?? 1;
  const metal = material.metalness ?? 0;
  for (let i = 0; i < count; i++) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    roughness[i] = rough;
    metalness[i] = metal;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('partRoughness', new THREE.BufferAttribute(roughness, 1));
  geo.setAttribute('partMetalness', new THREE.BufferAttribute(metalness, 1));
}

function atlasStaticDecals(group, options = {}) {
  const { skipToggleGroups = false } = options;
  if (!group) return 0;
  group.updateMatrixWorld(true);
  const meshes = [];
  group.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry) return;
    if (skipToggleGroups && isInsideToggleGroup(obj, group)) return;
    if (!isAtlasDecal(obj.material)) return;
    meshes.push(obj);
  });
  if (meshes.length < 2) return 0;

  const cell = 256;
  const cols = Math.ceil(Math.sqrt(meshes.length));
  const rows = Math.ceil(meshes.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const geos = [];
  const kept = [];
  meshes.forEach((mesh, index) => {
    const image = mesh.material.map?.image;
    if (!image) return;
    const col = index % cols;
    const row = Math.floor(index / cols);
    ctx.drawImage(image, col * cell, row * cell, cell, cell);
    const geo = prepareGeometry(mesh, group);
    if (!geo) return;
    bakePartAttributes(geo, mesh.material);
    const uv = geo.getAttribute('uv');
    const pad = 0.5 / cell;
    const scaleU = (1 - pad * 2) / cols;
    const scaleV = (1 - pad * 2) / rows;
    const offsetU = col / cols + pad / cols;
    const offsetV = 1 - (row + 1) / rows + pad / rows;
    for (let i = 0; i < uv.count; i++) {
      const u = THREE.MathUtils.clamp(uv.getX(i), 0, 1);
      const v = THREE.MathUtils.clamp(uv.getY(i), 0, 1);
      uv.setXY(i, offsetU + u * scaleU, offsetV + v * scaleV);
    }
    uv.needsUpdate = true;
    geos.push(geo);
    kept.push(mesh);
  });
  if (geos.length < 2) {
    geos.forEach((g) => g.dispose());
    return 0;
  }
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return 0;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const material = getVertexPbrMaterial(texture);
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = kept.some((src) => src.castShadow);
  mesh.receiveShadow = kept.some((src) => src.receiveShadow);
  mesh.name = 'merged_decal_atlas';
  group.add(mesh);
  kept.forEach((src) => {
    src.parent?.remove(src);
    src.geometry?.dispose();
  });
  return 1;
}

function atlasTransparentDecals(group, options = {}) {
  const { skipToggleGroups = false } = options;
  if (!group) return 0;
  group.updateMatrixWorld(true);
  const meshes = [];
  group.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry) return;
    if (skipToggleGroups && isInsideToggleGroup(obj, group)) return;
    if (!isAtlasTransparentDecal(obj.material)) return;
    meshes.push(obj);
  });
  if (meshes.length < 2) return 0;

  const cell = 256;
  const cols = Math.ceil(Math.sqrt(meshes.length));
  const rows = Math.ceil(meshes.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const geos = [];
  const kept = [];
  meshes.forEach((mesh, index) => {
    const image = mesh.material.map?.image;
    if (!image) return;
    const col = index % cols;
    const row = Math.floor(index / cols);
    ctx.drawImage(image, col * cell, row * cell, cell, cell);
    const geo = prepareGeometry(mesh, group);
    if (!geo) return;
    const uv = geo.getAttribute('uv');
    const pad = 0.5 / cell;
    const scaleU = (1 - pad * 2) / cols;
    const scaleV = (1 - pad * 2) / rows;
    const offsetU = col / cols + pad / cols;
    const offsetV = 1 - (row + 1) / rows + pad / rows;
    for (let i = 0; i < uv.count; i++) {
      const u = THREE.MathUtils.clamp(uv.getX(i), 0, 1);
      const v = THREE.MathUtils.clamp(uv.getY(i), 0, 1);
      uv.setXY(i, offsetU + u * scaleU, offsetV + v * scaleV);
    }
    uv.needsUpdate = true;
    geos.push(geo);
    kept.push(mesh);
  });
  if (geos.length < 2) {
    geos.forEach((g) => g.dispose());
    return 0;
  }
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) return 0;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texture,
    transparent: true,
    alphaTest: 0.04,
    depthWrite: false,
    roughness: 0.55,
    metalness: 0.04,
  });
  material.name = 'transparentDecalAtlas';
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = false;
  mesh.receiveShadow = kept.some((src) => src.receiveShadow);
  mesh.name = 'merged_transparent_decal_atlas';
  group.add(mesh);
  kept.forEach((src) => {
    src.parent?.remove(src);
    src.geometry?.dispose();
  });
  return 1;
}

function isAtlasTransparentDecal(material) {
  if (!material || Array.isArray(material)) return false;
  if (material.type !== 'MeshStandardMaterial') return false;
  if (!material.map || !material.transparent || material.opacity < 1) return false;
  if (material.userData?.livery) return false;
  if (material.emissive && material.emissive.getHex() !== 0) return false;
  return true;
}

function isAtlasDecal(material) {
  if (!material || Array.isArray(material)) return false;
  if (material.type !== 'MeshStandardMaterial') return false;
  if (!material.map || material.transparent || material.opacity < 1) return false;
  if (material.userData?.livery) return false;
  if (material.emissive && material.emissive.getHex() !== 0) return false;
  return true;
}

function isCollapsibleStandard(material) {
  if (!material || Array.isArray(material)) return false;
  if (material.type !== 'MeshStandardMaterial') return false;
  if (material.map || material.transparent || material.opacity < 1) return false;
  if (material.side === THREE.DoubleSide) return false;
  if (material.emissive && material.emissive.getHex() !== 0) return false;
  if (material.vertexColors) return false;
  return true;
}

let vertexPbrMaterial = null;
const mappedPbrMaterials = new WeakMap();
function getVertexPbrMaterial(map = null) {
  if (map) {
    if (mappedPbrMaterials.has(map)) return mappedPbrMaterials.get(map);
    const mapped = createVertexPbrMaterial(map);
    mappedPbrMaterials.set(map, mapped);
    return mapped;
  }
  if (vertexPbrMaterial) return vertexPbrMaterial;
  vertexPbrMaterial = createVertexPbrMaterial(null);
  return vertexPbrMaterial;
}

function createVertexPbrMaterial(map) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map,
    vertexColors: true,
    roughness: 1,
    metalness: 1,
  });
  mat.name = map ? 'vertexPbrMap' : 'vertexPbr';
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float partRoughness;
attribute float partMetalness;
varying float vPartRoughness;
varying float vPartMetalness;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vPartRoughness = partRoughness;
vPartMetalness = partMetalness;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vPartRoughness;
varying float vPartMetalness;`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = vPartRoughness;`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
metalnessFactor = vPartMetalness;`,
      );
  };
  mat.customProgramCacheKey = () => (map ? 'vertex-pbr-map-v1' : 'vertex-pbr-v1');
  return mat;
}

function isInsideToggleGroup(obj, root) {
  let node = obj.parent;
  while (node && node !== root) {
    if (TOGGLE_GROUP.test(node.name || '')) return true;
    node = node.parent;
  }
  return false;
}
