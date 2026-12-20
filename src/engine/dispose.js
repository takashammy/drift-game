import * as THREE from 'three';

const TEXTURE_KEYS = [
  'map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap',
  'alphaMap', 'bumpMap', 'displacementMap', 'envMap', 'lightMap', 'specularMap',
];

export function disposeObject3D(root, { disposeTextures = true, disposeMaterials = true, sharedTextures = null } = {}) {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    const list = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const material of list) {
      if (!material) continue;
      materials.add(material);
      if (!disposeTextures) continue;
      for (const key of TEXTURE_KEYS) {
        const texture = material[key];
        if (texture?.isTexture) textures.add(texture);
      }
      if (material.uniforms) {
        for (const uniform of Object.values(material.uniforms)) {
          if (uniform?.value?.isTexture) textures.add(uniform.value);
        }
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  if (disposeMaterials) materials.forEach((material) => material.dispose());
  if (disposeTextures) {
    textures.forEach((texture) => {
      if (sharedTextures?.has(texture)) return;
      texture.dispose();
    });
  }
  if (root.parent) root.parent.remove(root);
}

export function toNonIndexedSafe(geometry) {
  if (!geometry) return geometry;
  return geometry.index ? geometry.toNonIndexed() : geometry.clone();
}
