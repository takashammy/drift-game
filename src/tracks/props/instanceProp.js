import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const dummy = new THREE.Object3D();
const local = new THREE.Matrix4();

export function alongRoadYaw(heading) {
  return heading - Math.PI / 2;
}

function collapseProp(prototype) {
  prototype.updateMatrixWorld(true);
  const buckets = new Map();
  const leftovers = [];
  prototype.traverse((obj) => {
    if (!obj.isMesh) return;
    if (Array.isArray(obj.material)) {
      leftovers.push(obj);
      return;
    }
    const key = `${obj.material.uuid}:${obj.castShadow ? 1 : 0}:${obj.receiveShadow ? 1 : 0}`;
    if (!buckets.has(key)) {
      buckets.set(key, {
        material: obj.material,
        castShadow: obj.castShadow,
        receiveShadow: obj.receiveShadow,
        geos: [],
      });
    }
    const geo = obj.geometry.clone();
    geo.applyMatrix4(obj.matrixWorld);
    buckets.get(key).geos.push(geo);
  });

  const collapsed = new THREE.Group();
  for (const bucket of buckets.values()) {
    const geometry = bucket.geos.length === 1 ? bucket.geos[0] : mergeGeometries(bucket.geos, false);
    if (!geometry) {
      bucket.geos.forEach((geo) => {
        const mesh = new THREE.Mesh(geo, bucket.material);
        mesh.castShadow = bucket.castShadow;
        mesh.receiveShadow = bucket.receiveShadow;
        collapsed.add(mesh);
      });
      continue;
    }
    if (bucket.geos.length > 1) bucket.geos.forEach((geo) => geo.dispose());
    const mesh = new THREE.Mesh(geometry, bucket.material);
    mesh.castShadow = bucket.castShadow;
    mesh.receiveShadow = bucket.receiveShadow;
    collapsed.add(mesh);
  }
  leftovers.forEach((obj) => {
    const geo = obj.geometry.clone();
    geo.applyMatrix4(obj.matrixWorld);
    const mesh = new THREE.Mesh(geo, obj.material);
    mesh.castShadow = obj.castShadow;
    mesh.receiveShadow = obj.receiveShadow;
    collapsed.add(mesh);
  });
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

export function placeProp(prototype, pose) {
  prototype.position.set(pose.x, pose.y, pose.z);
  prototype.rotation.y = pose.yaw || 0;
  return prototype;
}
