import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const dummy = new THREE.Object3D();
const local = new THREE.Matrix4();

export function alongRoadYaw(heading) {
  return heading - Math.PI / 2;
}

function prepareMergeGeometry(source, matrixWorld) {
  const geo = source.index ? source.toNonIndexed() : source.clone();
  if (!geo.getAttribute('position')) {
    geo.dispose();
    return null;
  }
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  if (!geo.getAttribute('uv')) {
    const count = geo.getAttribute('position').count;
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  geo.applyMatrix4(matrixWorld);
  geo.morphAttributes = {};
  geo.clearGroups();
  return geo;
}

function extractGroupGeometry(geometry, group) {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = source.getAttribute('position');
  const normal = source.getAttribute('normal');
  const uv = source.getAttribute('uv');
  const color = source.getAttribute('color');
  const start = group.start;
  const count = Math.min(group.count, position.count - start);
  const geo = new THREE.BufferGeometry();
  const copyAttr = (attr, itemSize) => {
    if (!attr) return null;
    const array = new Float32Array(count * itemSize);
    for (let i = 0; i < count; i += 1) {
      for (let k = 0; k < itemSize; k += 1) array[i * itemSize + k] = attr.array[(start + i) * itemSize + k];
    }
    return new THREE.BufferAttribute(array, itemSize);
  };
  geo.setAttribute('position', copyAttr(position, 3));
  if (normal) geo.setAttribute('normal', copyAttr(normal, 3));
  if (uv) geo.setAttribute('uv', copyAttr(uv, 2));
  if (color) geo.setAttribute('color', copyAttr(color, 3));
  if (source !== geometry) source.dispose();
  return geo;
}

function collectParts(prototype) {
  const parts = [];
  prototype.updateMatrixWorld(true);
  prototype.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    if (materials.length === 1) {
      parts.push({
        geometry: obj.geometry,
        material: materials[0],
        matrixWorld: obj.matrixWorld,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
      });
      return;
    }
    const source = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
    const groups = source.groups.length
      ? source.groups
      : [{ start: 0, count: source.getAttribute('position').count, materialIndex: 0 }];
    groups.forEach((group) => {
      const material = materials[group.materialIndex] || materials[0];
      parts.push({
        geometry: extractGroupGeometry(source, group),
        material,
        matrixWorld: obj.matrixWorld,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
        owned: true,
      });
    });
    if (source !== obj.geometry) source.dispose();
  });
  return parts;
}

function isGlowMaterial(material) {
  if (!material) return true;
  if (material.isMeshBasicMaterial) return true;
  if (material.transparent || (material.alphaTest ?? 0) > 0) return true;
  if (material.emissiveMap) return true;
  if (material.emissive && material.emissive.getHex() !== 0 && (material.emissiveIntensity ?? 1) > 0.12) return true;
  return false;
}

function uvOutsideUnit(geo) {
  const uv = geo.getAttribute('uv');
  if (!uv) return false;
  for (let i = 0; i < uv.count; i += 1) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    if (u < -0.01 || u > 1.01 || v < -0.01 || v > 1.01) return true;
  }
  return false;
}

function textureRepeats(texture) {
  if (!texture) return false;
  return texture.repeat.x !== 1 || texture.repeat.y !== 1 || texture.offset.x !== 0 || texture.offset.y !== 0;
}

function canAtlas(material, geo) {
  if (!material?.map?.image) return false;
  const wrapRepeat = material.map.wrapS === THREE.RepeatWrapping || material.map.wrapT === THREE.RepeatWrapping;
  if (!wrapRepeat && uvOutsideUnit(geo)) return false;
  return true;
}

function atlasUv(texture, u, v) {
  let uu = u * texture.repeat.x + texture.offset.x;
  let vv = v * texture.repeat.y + texture.offset.y;
  if (texture.wrapS === THREE.RepeatWrapping) uu = uu - Math.floor(uu);
  else uu = THREE.MathUtils.clamp(uu, 0, 1);
  if (texture.wrapT === THREE.RepeatWrapping) vv = vv - Math.floor(vv);
  else vv = THREE.MathUtils.clamp(vv, 0, 1);
  return [uu, vv];
}

function flattenNormals(geo) {
  const pos = geo.getAttribute('position');
  const nrm = geo.getAttribute('normal');
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    ab.cross(ac).normalize();
    nrm.setXYZ(i, ab.x, ab.y, ab.z);
    nrm.setXYZ(i + 1, ab.x, ab.y, ab.z);
    nrm.setXYZ(i + 2, ab.x, ab.y, ab.z);
  }
  nrm.needsUpdate = true;
}

function ensureColor(geo, material) {
  const count = geo.getAttribute('position').count;
  const existing = geo.getAttribute('color');
  const colors = new Float32Array(count * 3);
  const tint = material.color || new THREE.Color(0xffffff);
  for (let i = 0; i < count; i += 1) {
    const r = existing ? existing.getX(i) : 1;
    const g = existing ? existing.getY(i) : 1;
    const b = existing ? existing.getZ(i) : 1;
    colors[i * 3] = r * tint.r;
    colors[i * 3 + 1] = g * tint.g;
    colors[i * 3 + 2] = b * tint.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

function ensurePbr(geo, material) {
  const count = geo.getAttribute('position').count;
  const roughness = new Float32Array(count);
  const metalness = new Float32Array(count);
  const rough = material.roughness ?? 0.8;
  const metal = material.metalness ?? 0.04;
  roughness.fill(rough);
  metalness.fill(metal);
  geo.setAttribute('partRoughness', new THREE.BufferAttribute(roughness, 1));
  geo.setAttribute('partMetalness', new THREE.BufferAttribute(metalness, 1));
}

function stripForMerge(geo, keep) {
  Object.keys(geo.attributes).forEach((name) => {
    if (!keep.includes(name)) geo.deleteAttribute(name);
  });
}

function mergeOrKeep(geos) {
  if (!geos.length) return null;
  if (geos.length === 1) return geos[0];
  const merged = mergeGeometries(geos, false);
  geos.forEach((geo) => geo.dispose());
  return merged;
}

function makeVertexPbrMaterial() {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 1,
    metalness: 1,
  });
  material.name = 'propVertexPbr';
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute float partRoughness;
attribute float partMetalness;
varying float vPartRoughness;
varying float vPartMetalness;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vPartRoughness = partRoughness;
vPartMetalness = partMetalness;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vPartRoughness;
varying float vPartMetalness;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = vPartRoughness;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = vPartMetalness;`);
  };
  material.customProgramCacheKey = () => 'prop-vertex-pbr-v1';
  return material;
}

function atlasEntries(entries, emissive) {
  const maps = [];
  const seen = new Map();
  entries.forEach((entry) => {
    const image = entry.material.map.image;
    const tint = emissive ? (entry.material.emissive || entry.material.color) : entry.material.color;
    const key = `${image.width || image.videoWidth || 0}x${image.height || 0}:${tint?.getHex?.() ?? 0xffffff}:${entry.material.map.uuid}`;
    if (!seen.has(key)) {
      seen.set(key, maps.length);
      maps.push({ image, tint: tint ? tint.clone() : new THREE.Color(0xffffff) });
    }
    entry.atlasIndex = seen.get(key);
  });
  const cell = 256;
  const cols = Math.ceil(Math.sqrt(maps.length));
  const rows = Math.ceil(maps.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, cols * cell);
  canvas.height = Math.max(1, rows * cell);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  maps.forEach((map, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    ctx.drawImage(map.image, col * cell, row * cell, cell, cell);
    if (map.tint && map.tint.getHex() !== 0xffffff) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `#${map.tint.getHexString()}`;
      ctx.fillRect(col * cell, row * cell, cell, cell);
      ctx.restore();
    }
  });
  const geos = entries.map((entry) => {
    const geo = entry.geo;
    const uv = geo.getAttribute('uv');
    const col = entry.atlasIndex % cols;
    const row = Math.floor(entry.atlasIndex / cols);
    const pad = 1 / cell;
    const scaleU = (1 - pad * 2) / cols;
    const scaleV = (1 - pad * 2) / rows;
    const offsetU = col / cols + pad / cols;
    const offsetV = 1 - (row + 1) / rows + pad / rows;
    for (let i = 0; i < uv.count; i += 1) {
      const [u, v] = atlasUv(entry.material.map, uv.getX(i), uv.getY(i));
      uv.setXY(i, offsetU + u * scaleU, offsetV + v * scaleV);
    }
    uv.needsUpdate = true;
    ensurePbr(geo, entry.material);
    stripForMerge(geo, ['position', 'normal', 'uv', 'partRoughness', 'partMetalness']);
    return geo;
  });
  const merged = mergeOrKeep(geos);
  if (!merged) return null;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const cutout = entries.some((entry) => (entry.material.alphaTest ?? 0) > 0);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 1,
    metalness: 1,
    emissive: emissive ? 0xffffff : 0x000000,
    emissiveMap: emissive ? texture : null,
    emissiveIntensity: emissive ? 0.55 : 1,
    alphaTest: cutout ? 0.15 : 0,
    side: entries.some((entry) => entry.material.side === THREE.DoubleSide) ? THREE.DoubleSide : THREE.FrontSide,
    vertexColors: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute float partRoughness;
attribute float partMetalness;
varying float vPartRoughness;
varying float vPartMetalness;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vPartRoughness = partRoughness;
vPartMetalness = partMetalness;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vPartRoughness;
varying float vPartMetalness;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = vPartRoughness;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = vPartMetalness;`);
  };
  material.customProgramCacheKey = () => (emissive ? 'prop-atlas-emissive-v1' : 'prop-atlas-v1');
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = entries.some((entry) => entry.castShadow);
  mesh.receiveShadow = entries.some((entry) => entry.receiveShadow);
  return mesh;
}

function mergeMaterialBuckets(entries) {
  const buckets = new Map();
  entries.forEach((entry) => {
    const key = entry.material.uuid;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(entry);
  });
  const meshes = [];
  buckets.forEach((bucket) => {
    const geos = bucket.map((entry) => {
      stripForMerge(entry.geo, ['position', 'normal', 'uv', 'color']);
      return entry.geo;
    });
    const merged = mergeOrKeep(geos);
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, bucket[0].material);
    mesh.castShadow = bucket.some((entry) => entry.castShadow);
    mesh.receiveShadow = bucket.some((entry) => entry.receiveShadow);
    meshes.push(mesh);
  });
  return meshes;
}

function collapseProp(prototype) {
  const collapsed = new THREE.Group();
  const parts = collectParts(prototype);
  const opaqueVertex = new Map();
  const opaqueAtlas = [];
  const opaqueMapped = [];
  const glowAtlas = [];
  const glowRest = [];

  parts.forEach((part) => {
    const geo = prepareMergeGeometry(part.geometry, part.matrixWorld);
    if (part.owned) part.geometry.dispose();
    if (!geo || !part.material) return;
    const entry = {
      geo,
      material: part.material,
      castShadow: part.castShadow,
      receiveShadow: part.receiveShadow,
    };
    const unlitSolid = part.material.isMeshBasicMaterial && !part.material.map && !part.material.transparent;
    const emissiveSolid = part.material.isMeshStandardMaterial && !part.material.map && !part.material.transparent
      && part.material.emissive && part.material.emissive.getHex() !== 0;
    if (unlitSolid || emissiveSolid) {
      const key = 'opaque';
      if (!opaqueVertex.has(key)) opaqueVertex.set(key, []);
      ensureColor(geo, { color: emissiveSolid ? part.material.emissive : part.material.color });
      ensurePbr(geo, { roughness: 0.35, metalness: 0.05 });
      stripForMerge(geo, ['position', 'normal', 'uv', 'color', 'partRoughness', 'partMetalness']);
      opaqueVertex.get(key).push({ geo, material: part.material, castShadow: false, receiveShadow: part.receiveShadow });
      return;
    }
    const alphaCutout = (part.material.alphaTest ?? 0) > 0 && !part.material.emissiveMap && part.material.isMeshStandardMaterial;
    if (alphaCutout && canAtlas(part.material, geo)) {
      opaqueAtlas.push(entry);
      return;
    }
    if (isGlowMaterial(part.material)) {
      if (canAtlas(part.material, geo) && part.material.isMeshStandardMaterial) glowAtlas.push(entry);
      else glowRest.push(entry);
      return;
    }
    if (part.material.map) {
      if (canAtlas(part.material, geo)) opaqueAtlas.push(entry);
      else opaqueMapped.push(entry);
      return;
    }
    const key = 'opaque';
    if (!opaqueVertex.has(key)) opaqueVertex.set(key, []);
    if (part.material.flatShading) flattenNormals(geo);
    ensureColor(geo, part.material);
    ensurePbr(geo, part.material);
    stripForMerge(geo, ['position', 'normal', 'uv', 'color', 'partRoughness', 'partMetalness']);
    opaqueVertex.get(key).push(entry);
  });

  opaqueVertex.forEach((bucket) => {
    const merged = mergeOrKeep(bucket.map((entry) => entry.geo));
    if (!merged) return;
    const material = makeVertexPbrMaterial();
    material.side = bucket.some((entry) => entry.material.side === THREE.DoubleSide) ? THREE.DoubleSide : THREE.FrontSide;
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = bucket.some((entry) => entry.castShadow);
    mesh.receiveShadow = bucket.some((entry) => entry.receiveShadow);
    collapsed.add(mesh);
  });

  if (opaqueAtlas.length) {
    const mesh = atlasEntries(opaqueAtlas, false);
    if (mesh) collapsed.add(mesh);
    else opaqueMapped.push(...opaqueAtlas);
  }
  mergeMaterialBuckets(opaqueMapped).forEach((mesh) => collapsed.add(mesh));

  if (glowAtlas.length) {
    const mesh = atlasEntries(glowAtlas, true);
    if (mesh) collapsed.add(mesh);
    else glowRest.push(...glowAtlas);
  }
  const additive = [];
  const glowOther = [];
  glowRest.forEach((entry) => {
    if (entry.material.isMeshBasicMaterial && entry.material.transparent && entry.material.blending === THREE.AdditiveBlending && entry.material.map) {
      additive.push(entry);
    } else glowOther.push(entry);
  });
  if (additive.length) {
    const sharedMap = additive.every((entry) => entry.material.map === additive[0].material.map) ? additive[0].material.map : null;
    additive.forEach((entry) => {
      ensureColor(entry.geo, entry.material);
      const opacity = entry.material.opacity ?? 1;
      const color = entry.geo.getAttribute('color');
      for (let i = 0; i < color.count; i += 1) {
        color.setXYZ(i, color.getX(i) * opacity, color.getY(i) * opacity, color.getZ(i) * opacity);
      }
      stripForMerge(entry.geo, ['position', 'normal', 'uv', 'color']);
    });
    const merged = mergeOrKeep(additive.map((entry) => entry.geo));
    if (merged) {
      const material = new THREE.MeshBasicMaterial({
        map: sharedMap,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      collapsed.add(mesh);
    }
  }
  const emissiveSolid = [];
  const glowFinal = [];
  glowOther.forEach((entry) => {
    if (entry.material.isMeshStandardMaterial && !entry.material.map && !entry.material.transparent) emissiveSolid.push(entry);
    else glowFinal.push(entry);
  });
  if (emissiveSolid.length) {
    emissiveSolid.forEach((entry) => {
      ensureColor(entry.geo, { color: entry.material.emissive || entry.material.color });
      stripForMerge(entry.geo, ['position', 'normal', 'uv', 'color']);
    });
    const merged = mergeOrKeep(emissiveSolid.map((entry) => entry.geo));
    if (merged) {
      const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        emissive: 0xffffff,
        emissiveIntensity: 0.85,
        roughness: 0.28,
      }));
      mesh.castShadow = false;
      collapsed.add(mesh);
    }
  }
  mergeMaterialBuckets(glowFinal).forEach((mesh) => collapsed.add(mesh));
  return collapsed;
}

export function instanceProp(prototype, poses, name) {
  const group = new THREE.Group();
  group.name = name;
  if (!poses.length) return group;

  const collapsed = collapseProp(prototype);
  const meshes = [];
  collapsed.traverse((obj) => {
    if (obj.isMesh) meshes.push(obj);
  });

  for (const mesh of meshes) {
    const inst = new THREE.InstancedMesh(mesh.geometry, mesh.material, poses.length);
    inst.castShadow = mesh.castShadow;
    inst.receiveShadow = mesh.receiveShadow;
    inst.frustumCulled = false;
    inst.userData.smallRoadside = !/Tree|Cedar|Pine|Wall|Parapet|Cliff|Boulder|Chalet|Gantry|Arch|Landmark/i.test(name);
    inst.userData.ecoOptional = inst.userData.smallRoadside;
    poses.forEach((pose, index) => {
      dummy.position.set(pose.x, pose.y, pose.z);
      dummy.rotation.set(0, pose.yaw || 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      local.copy(dummy.matrix).multiply(mesh.matrix);
      inst.setMatrixAt(index, local);
    });
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  }
  return group;
}

export function collapseTemplateByMaterial(prototype) {
  return collapseProp(prototype);
}

export function placeProp(prototype, pose) {
  const collapsed = collapseProp(prototype);
  collapsed.position.set(pose.x, pose.y, pose.z);
  collapsed.rotation.y = pose.yaw || 0;
  return collapsed;
}
