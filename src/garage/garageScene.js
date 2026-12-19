import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RENDER_CONFIG } from '../config/constants.js';

function concreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#8d9096';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(40, 44, 52, 0.28)';
  ctx.lineWidth = 1;
  for (let r = 24; r < 250; r += 24) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(a) * 250, 256 + Math.sin(a) * 250);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createGarageScene(renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, RENDER_CONFIG.width / RENDER_CONFIG.height, 0.1, 80);
  camera.position.set(4.6, 2.1, 6.2);

  const floorTex = concreteTexture();
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, color: 0xb7bcc4, roughness: 0.86, metalness: 0.04 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9.5, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x6d7178, roughness: 0.42, metalness: 0.35 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.25, 0.16, 48), plinthMat);
  plinth.position.y = 0.08;
  plinth.castShadow = true;
  plinth.receiveShadow = true;

  const turntable = new THREE.Group();
  turntable.add(plinth);
  scene.add(turntable);

  const stripMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fb,
    emissive: 0xf2f6ff,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const strips = new THREE.Group();
  const stripGeo = new THREE.BoxGeometry(3.4, 0.06, 0.18);
  [[-1.7, 4.4, -1.2], [1.7, 4.4, -1.2], [0, 4.4, 1.6]].forEach(([x, y, z]) => {
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(x, y, z);
    strips.add(strip);
  });
  scene.add(strips);

  const hemi = new THREE.HemisphereLight(0xd7e4f5, 0x3a3f48, 0.7);
  const key = new THREE.DirectionalLight(0xfff4e4, 1.6);
  key.position.set(4, 8, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(hemi, key);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.7, 0);
  controls.minDistance = 3.2;
  controls.maxDistance = 11;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.enabled = false;

  let mood = 'wrc';
  let rotating = true;
  let dragging = false;
  controls.addEventListener('start', () => { dragging = true; });
  controls.addEventListener('end', () => { dragging = false; });

  function setMood(next) {
    mood = next === 'midnight' ? 'midnight' : 'wrc';
    if (mood === 'midnight') {
      scene.background = new THREE.Color(0x070b14);
      scene.fog = new THREE.Fog(0x070b14, 10, 28);
      floorMat.color.set(0x3a414c);
      plinthMat.color.set(0x2a3038);
      stripMat.emissive.set(0x7dd3fc);
      stripMat.emissiveIntensity = 2.1;
      hemi.color.set(0x1c2a44);
      hemi.groundColor.set(0x080b10);
      hemi.intensity = 0.55;
      key.color.set(0xc5d4f0);
      key.intensity = 1.15;
      stripMat.emissiveIntensity = 2.4;
    } else {
      scene.background = new THREE.Color(0xc5d0dc);
      scene.fog = new THREE.Fog(0xc5d0dc, 14, 36);
      floorMat.color.set(0xb7bcc4);
      plinthMat.color.set(0x6d7178);
      stripMat.emissive.set(0xf2f6ff);
      stripMat.emissiveIntensity = 1.4;
      hemi.color.set(0xd7e4f5);
      hemi.groundColor.set(0x3a3f48);
      hemi.intensity = 0.7;
      key.color.set(0xfff4e4);
      key.intensity = 1.6;
    }
  }
  setMood('wrc');

  function setCar(root) {
    const previous = turntable.getObjectByName('garageCar');
    if (previous) turntable.remove(previous);
    if (!root) return;
    root.name = 'garageCar';
    root.position.set(0, 0.16, 0);
    root.rotation.set(0, 0, 0);
    turntable.add(root);
  }

  function setActive(on) {
    controls.enabled = on;
  }

  function update(dt) {
    if (rotating && !dragging) turntable.rotation.y += dt * 0.35;
    controls.update();
  }

  function bayDrawEstimate() {
    let draws = 0;
    scene.traverse((obj) => {
      if (obj.isMesh && obj.visible && obj.name !== 'garageCar') draws += 1;
    });
    return draws;
  }

  return {
    scene,
    camera,
    controls,
    setMood,
    getMood: () => mood,
    setCar,
    setActive,
    update,
    bayDrawEstimate,
    setRotating: (on) => { rotating = on; },
  };
}

export function disposeCarRig(rig) {
  if (!rig?.root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  rig.root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    const list = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const material of list) {
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) textures.add(value);
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
  rig.root.removeFromParent();
}
