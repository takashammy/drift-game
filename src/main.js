import * as THREE from 'three';
import { cloneTuning, RENDER_CONFIG } from './config/constants.js';
import {
  applyLightingMode,
  createDefaultViews,
  createRenderer,
  createSceneBundle,
  followSunShadow,
  readRenderStats,
  renderViewports,
} from './engine/renderer.js';
import { createChaseCamera, cycleCameraMode, updateChaseCamera } from './engine/camera.js';
import { consumeKey, readInput, setExternalInput } from './engine/input.js';
import { createRtcHost } from './net/rtcHost.js';
import { createEffects } from './engine/particles.js';
import {
  createVehicle,
  resetVehicle,
  setVehicleTuning,
  stepPhysics,
} from './engine/physics.js';
import { listCarIds, loadCar } from './cars/carFactory.js';
import { createProvingGround } from './tracks/provingGround.js';

const shell = document.getElementById('viewport-shell');
const renderer = createRenderer(shell);
const { scene, lights } = createSceneBundle(renderer);
const track = createProvingGround();
scene.add(track.group);

const effects = createEffects();
scene.add(effects.group);

const chase = createChaseCamera();
const carIds = listCarIds();
let carIndex = 0;
let car = loadCar(carIds[carIndex]);
scene.add(car.root);
car.optimizeStaticChassis();

let tuning = cloneTuning('rally');
let vehicle = createVehicle(carIds[carIndex], tuning);
resetVehicle(vehicle, track.spawns.skidpad);

let livery = 'rally';
let tires = 'gravel';
let lightPod = true;
let night = false;
let telemetry = stepPhysics(vehicle, readInput(), track, 0);
let prevGear = telemetry.gear;
let prevGutter = false;
let prevAirborne = false;
let prevWall = 0;

const rtcHost = createRtcHost({
  onInput: (slot, packet) => setExternalInput(slot, packet),
  onStatus: renderPairStatus,
});

applyCarVisuals();

const clock = new THREE.Clock();
let accumulator = 0;
let fps = 60;
let frames = 0;
let fpsTimer = 0;

bindUi();
requestAnimationFrame(loop);

function loop() {
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, RENDER_CONFIG.maxDeltaSec);
  handleHotkeys();
  const input = readInput();
  accumulator += dt;
  const step = 1 / RENDER_CONFIG.physicsHz;
  while (accumulator >= step) {
    telemetry = stepPhysics(vehicle, input, track, step);
    accumulator -= step;
  }

  syncCar(dt);
  updateChaseCamera(chase, telemetry, dt);
  followSunShadow(lights, car.root.position);
  effects.update(telemetry, dt);
  rtcHost.tick();
  pushPhoneFeedback();
  renderViewports(renderer, scene, createDefaultViews(chase.camera));
  updateHud(rawDt);
  requestAnimationFrame(loop);
}

function syncCar(dt) {
  car.root.position.copy(vehicle.pos);
  car.root.rotation.y = vehicle.yaw;
  car.chassisGroup.position.y = tuning.rideHeightOffset + vehicle.heave * 0.0;
  car.chassisGroup.rotation.x = vehicle.pitch;
  car.chassisGroup.rotation.z = vehicle.roll;
  car.setSteerAngle(vehicle.steerAngleDeg);
  car.setBrakes(readInput().brake > 0.1 || readInput().handbrake > 0.1);
  car.spinWheels(telemetry.forwardSpeedMs * dt);
  car.updateDrawInstances();
}

function handleHotkeys() {
  if (consumeKey('Tab')) {
    carIndex = (carIndex + 1) % carIds.length;
    swapCar(carIds[carIndex]);
  }
  if (consumeKey('KeyN')) {
    night = !night;
    applyLightingMode(scene, renderer, lights, night);
    car.setHeadlights(true);
    car.setNightBeams(night);
  }
  if (consumeKey('KeyH')) document.getElementById('debug-hud').classList.toggle('visible');
  if (consumeKey('KeyC')) cycleCameraMode(chase);
  if (consumeKey('KeyL')) {
    livery = livery === 'rally' ? 'clean' : 'rally';
    car.setLivery(livery);
  }
  if (consumeKey('KeyT')) {
    tires = tires === 'gravel' ? 'tarmac' : tires === 'tarmac' ? 'snow' : 'gravel';
    car.setTireSetup(tires);
  }
  if (consumeKey('KeyP')) {
    lightPod = !lightPod;
    car.setLightPod(lightPod);
  }
  if (consumeKey('Digit1')) resetVehicle(vehicle, track.spawns.skidpad);
  if (consumeKey('Digit2')) resetVehicle(vehicle, track.spawns.touge);
  if (consumeKey('Digit3')) resetVehicle(vehicle, track.spawns.gravel);
  if (consumeKey('Digit4')) resetVehicle(vehicle, track.spawns.snow);
  if (consumeKey('Digit5')) resetVehicle(vehicle, track.spawns.ramp);
  if (consumeKey('Digit6')) resetVehicle(vehicle, track.spawns.slalom);
}

function swapCar(carId) {
  scene.remove(car.root);
  car = loadCar(carId);
  scene.add(car.root);
  car.optimizeStaticChassis();
  vehicle = createVehicle(carId, tuning);
  resetVehicle(vehicle, track.spawns.skidpad);
  applyCarVisuals();
}

function applyCarVisuals() {
  car.setLivery(livery);
  car.setTireSetup(tires);
  car.setLightPod(lightPod);
  car.setHeadlights(true);
  car.setRideHeight(tuning.rideHeightOffset);
  car.setNightBeams(night);
}

function pushPhoneFeedback() {
  rtcHost.sendTelemetry(1, {
    t: 'tel',
    slot: 1,
    speedKmh: telemetry.speedKmh,
    rpm: telemetry.rpm,
    maxRpm: 8200,
    gear: telemetry.gear,
    slipDeg: telemetry.slipAngleDeg,
    surfaceId: telemetry.surfaceId,
    gutterHooked: telemetry.gutterHooked,
    isDrifting: telemetry.isDrifting,
  });
  if (telemetry.gutterHooked && !prevGutter) rtcHost.sendHaptic(1, 'gutter_enter', 0.85);
  if (telemetry.wallHitImpulse > 1.2 && prevWall <= 1.2) {
    rtcHost.sendHaptic(1, 'wall_hit', Math.min(1, telemetry.wallHitImpulse / 12));
  }
  if (telemetry.gear !== prevGear) rtcHost.sendHaptic(1, 'gear_shift', 0.55);
  if (prevAirborne && !telemetry.airborne) rtcHost.sendHaptic(1, 'jump_land', 0.8);
  prevGutter = telemetry.gutterHooked;
  prevWall = telemetry.wallHitImpulse;
  prevGear = telemetry.gear;
  prevAirborne = telemetry.airborne;
}

function renderPairStatus(state) {
  const code = document.getElementById('pair-code');
  const url = document.getElementById('pair-url');
  const slots = document.getElementById('pair-slots');
  if (!code || !slots) return;
  code.textContent = state.roomCode || '----';
  url.textContent = state.pairingUrl || 'Starting pairing…';
  const label = (slot, name) => `${name}: ${state.slots[slot].state}${state.slots[slot].device ? ` · ${state.slots[slot].device}` : ''}`;
  slots.innerHTML = `${label(1, 'P1 Wheel')}<br>${label(2, 'P2 Wheel (Ready for Phase 4)')}`;
}

function bindUi() {
  const modal = document.getElementById('pair-modal');
  document.getElementById('connect-phone').addEventListener('click', async () => {
    modal.classList.add('open');
    if (!rtcHost.status().roomCode) await rtcHost.start();
    await rtcHost.renderQr(document.getElementById('pair-qr'));
  });
  document.getElementById('pair-close').addEventListener('click', () => modal.classList.remove('open'));
  const panel = document.getElementById('tuning-panel');
  document.getElementById('tuning-toggle').addEventListener('click', () => {
    panel.classList.toggle('collapsed');
  });
  bindSlider('tune-bias', 'val-bias', 'centerDiffRearBias', 2);
  bindSlider('tune-assist', 'val-assist', 'driftAssist', 2);
  bindSlider('tune-steer', 'val-steer', 'maxSteerDeg', 0);
  bindSlider('tune-ride', 'val-ride', 'rideHeightOffset', 2);
  document.getElementById('preset-rally').addEventListener('click', () => applyPreset('rally'));
  document.getElementById('preset-touge').addEventListener('click', () => applyPreset('tougeDrift'));
}

function bindSlider(id, labelId, key, digits) {
  const el = document.getElementById(id);
  el.addEventListener('input', () => {
    tuning[key] = Number(el.value);
    document.getElementById(labelId).textContent = Number(el.value).toFixed(digits);
    setVehicleTuning(vehicle, tuning);
    if (key === 'rideHeightOffset') car.setRideHeight(tuning.rideHeightOffset);
  });
}

function applyPreset(name) {
  tuning = cloneTuning(name);
  setVehicleTuning(vehicle, tuning);
  car.setRideHeight(tuning.rideHeightOffset);
  document.getElementById('tune-bias').value = tuning.centerDiffRearBias;
  document.getElementById('tune-assist').value = tuning.driftAssist;
  document.getElementById('tune-steer').value = tuning.maxSteerDeg;
  document.getElementById('tune-ride').value = tuning.rideHeightOffset;
  document.getElementById('val-bias').textContent = tuning.centerDiffRearBias.toFixed(2);
  document.getElementById('val-assist').textContent = tuning.driftAssist.toFixed(2);
  document.getElementById('val-steer').textContent = String(tuning.maxSteerDeg);
  document.getElementById('val-ride').textContent = tuning.rideHeightOffset.toFixed(2);
}

function updateHud(dt) {
  frames += 1;
  fpsTimer += dt;
  if (fpsTimer >= 0.25) {
    fps = frames / fpsTimer;
    frames = 0;
    fpsTimer = 0;
  }
  document.getElementById('hud-speed').textContent = String(Math.round(telemetry.speedKmh));
  document.getElementById('hud-gear').textContent = String(telemetry.gear);
  document.getElementById('hud-rpm').textContent = String(Math.round(telemetry.rpm));
  document.getElementById('hud-rpm-fill').style.width = `${Math.min(100, (telemetry.rpm / 7500) * 100)}%`;
  document.getElementById('hud-surface').textContent = telemetry.surfaceId;
  document.getElementById('hud-drift').textContent = `drift ${telemetry.slipAngleDeg.toFixed(0)}°`;
  document.getElementById('gutter-hook').classList.toggle('active', telemetry.gutterHooked);

  const stats = readRenderStats(renderer);
  document.getElementById('dbg-fps').textContent = fps.toFixed(0);
  document.getElementById('dbg-ms').textContent = (dt * 1000).toFixed(1);
  document.getElementById('dbg-res').textContent = `${stats.width}x${stats.height}`;
  document.getElementById('dbg-draws').textContent = String(stats.drawCalls);
  document.getElementById('dbg-tris').textContent = String(stats.triangles);
  document.getElementById('dbg-slip').textContent = `${telemetry.slipAngleDeg.toFixed(1)}°`;
  document.getElementById('dbg-car').textContent = carIds[carIndex];
}
