import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RENDER_CONFIG } from '../config/constants.js';

const DAYLIGHT = {
  background: 0x8fb4d8,
  fog: 0x8fb4d8,
  fogNear: 90,
  fogFar: 280,
  hemiSky: 0xd7e7f7,
  hemiGround: 0x6b5a45,
  hemiInt: 0.72,
  sunColor: 0xfff1d2,
  sunInt: 2.15,
  fillInt: 0.38,
  exposure: 1.08,
};

const NIGHT = {
  background: 0x070b14,
  fog: 0x070b14,
  fogNear: 28,
  fogFar: 140,
  hemiSky: 0x1a2740,
  hemiGround: 0x0a0d12,
  hemiInt: 0.18,
  sunColor: 0x8aa0c8,
  sunInt: 0.22,
  fillInt: 0.08,
  exposure: 0.92,
};

export function createRenderer(shell) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(RENDER_CONFIG.pixelRatio);
  renderer.setSize(RENDER_CONFIG.width, RENDER_CONFIG.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = DAYLIGHT.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;
  shell.appendChild(renderer.domElement);
  fitCanvasCss(renderer.domElement);
  window.addEventListener('resize', () => fitCanvasCss(renderer.domElement));
  return renderer;
}

export function fitCanvasCss(canvas) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / RENDER_CONFIG.width, vh / RENDER_CONFIG.height);
  const cssW = Math.round(RENDER_CONFIG.width * scale);
  const cssH = Math.round(RENDER_CONFIG.height * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
}

export function createSceneBundle(renderer) {
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(DAYLIGHT.hemiSky, DAYLIGHT.hemiGround, DAYLIGHT.hemiInt);
  const sun = new THREE.DirectionalLight(DAYLIGHT.sunColor, DAYLIGHT.sunInt);
  sun.castShadow = true;
  sun.shadow.mapSize.set(RENDER_CONFIG.shadowMapSize, RENDER_CONFIG.shadowMapSize);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 90;
  const f = RENDER_CONFIG.shadowFrustum;
  sun.shadow.camera.left = -f;
  sun.shadow.camera.right = f;
  sun.shadow.camera.top = f;
  sun.shadow.camera.bottom = -f;
  sun.shadow.bias = -0.00025;
  sun.position.set(18, 32, 12);

  const fill = new THREE.DirectionalLight(0xbfd4ee, DAYLIGHT.fillInt);
  fill.position.set(-16, 10, -8);

  scene.add(hemi, sun, sun.target, fill);
  applyLightingMode(scene, renderer, { hemi, sun, fill }, false);
  return { scene, lights: { hemi, sun, fill } };
}

export function applyLightingMode(scene, renderer, lights, night) {
  const mode = night ? NIGHT : DAYLIGHT;
  scene.background = new THREE.Color(mode.background);
  scene.fog = new THREE.Fog(mode.fog, mode.fogNear, mode.fogFar);
  lights.hemi.color.setHex(mode.hemiSky);
  lights.hemi.groundColor.setHex(mode.hemiGround);
  lights.hemi.intensity = mode.hemiInt;
  lights.sun.color.setHex(mode.sunColor);
  lights.sun.intensity = mode.sunInt;
  lights.fill.intensity = mode.fillInt;
  renderer.toneMappingExposure = mode.exposure;
}

export function followSunShadow(lights, target) {
  const sun = lights.sun;
  sun.target.position.copy(target);
  sun.position.set(target.x + 18, target.y + 32, target.z + 12);
  sun.target.updateMatrixWorld();
}

export function createDefaultViews(camera1, camera2 = null) {
  if (!camera2) {
    return [{ camera: camera1, x: 0, y: 0, w: RENDER_CONFIG.width, h: RENDER_CONFIG.height }];
  }
  return [
    { camera: camera1, x: 0, y: RENDER_CONFIG.splitHeight, w: RENDER_CONFIG.width, h: RENDER_CONFIG.splitHeight },
    { camera: camera2, x: 0, y: 0, w: RENDER_CONFIG.width, h: RENDER_CONFIG.splitHeight },
  ];
}

export function renderViewports(renderer, scene, views) {
  const canvas = renderer.domElement;
  renderer.setScissorTest(true);
  renderer.setClearColor(scene.background || 0x000000, 1);
  renderer.clear();
  for (const view of views) {
    renderer.setViewport(view.x, view.y, view.w, view.h);
    renderer.setScissor(view.x, view.y, view.w, view.h);
    if (view.camera.isPerspectiveCamera) {
      view.camera.aspect = view.w / view.h;
      view.camera.updateProjectionMatrix();
    }
    renderer.render(scene, view.camera);
  }
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, canvas.width, canvas.height);
}

export function readRenderStats(renderer) {
  return {
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    width: RENDER_CONFIG.width,
    height: RENDER_CONFIG.height,
  };
}
