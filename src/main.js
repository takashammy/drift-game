import * as THREE from 'three';
import { CAR_PHYSICS_OVERRIDES, cloneTuning, RENDER_CONFIG } from './config/constants.js';
import {
  applyEcoStageVisibility,
  applyLightingMode,
  applyShadowQuality,
  createDefaultViews,
  createRenderer,
  createSceneBundle,
  followSplitShadow,
  readRenderStats,
  renderSplitScreen,
} from './engine/renderer.js';
import { createChaseCamera, cycleCameraMode, updateChaseCamera } from './engine/camera.js';
import { consumeKey, poll, setExternalInput } from './engine/input.js';
import { createRtcHost } from './net/rtcHost.js';
import { createEffects } from './engine/particles.js';
import {
  createVehicle,
  resetVehicle,
  setVehicleTuning,
  stepPhysics,
} from './engine/physics.js';
import { listCarIds, loadCar, loadCarAsync, preloadCarModule } from './cars/carFactory.js';
import { createGarageScene, disposeCarRig } from './garage/garageScene.js';
import { disposeObject3D } from './engine/dispose.js';
import {
  computeEffectivePhysics,
  getProfile,
  getSelection,
  hasProfile,
  resetProfile,
  saveProfile,
  saveSelection,
} from './garage/garageStore.js';
import { createProvingGround } from './tracks/provingGround.js';
import { hasStageId, loadStageById, parseGpxXmlLazy } from './tracks/stageLoader.js';
import { tagSmallFlora } from './tracks/stageLandmarks.js';
import { createRouteMinimap } from './tracks/routeMinimap.js';
import { createLapTracker, resetLapTracker, updateLapTracker } from './modes/lapTimer.js';
import { runPhysicsSuite } from './qa/physicsSuite.js';
import {
  createGhostRecorder,
  loadGhost,
  recordGhostSample,
  sampleGhost,
  saveGhostIfBest,
  startGhostRecording,
  stopGhostRecording,
} from './modes/ghostReplay.js';
import {
  battleSpawns,
  createBattleState,
  setRigOpacity,
  startBattle,
  stopBattle,
  updateBattle,
} from './modes/battleModes.js';
import { createDriftScore, updateDriftScore } from './modes/driftScoring.js';
import { createAudioEngine } from './engine/audio.js';

const shell = document.getElementById('viewport-shell');
const renderer = createRenderer(shell);
const { scene, lights } = createSceneBundle(renderer);
let track = createProvingGround();
tagSmallFlora(track.group);
scene.add(track.group);
let trackId = 'proving';
let stageClock = 0;
let stageRunning = false;
let stageFinished = false;
let stageElapsed = 0;
const lapTracker = createLapTracker(1);
let customGpxDef = null;
const routeMinimap = createRouteMinimap(document.getElementById('route-minimap'));
const ghostRecorder = createGhostRecorder();
let ghostEnabled = true;
let ghostRecord = null;
let ghostRig = null;
let recordBannerTimer = 0;
let ghostLoadToken = 0;
const carSwapTokens = { 1: 0, 2: 0 };

const effects = createEffects();
scene.add(effects.group);

const SPOILER_OPTIONS = {
  impreza555: [['grpa', 'Group A'], ['wrc97', 'WRC 97'], ['lip', 'Clean Lip']],
  evoVI: [['biplane', 'Biplane'], ['low', 'Low Wing'], ['lip', 'Stealth Lip']],
  ae86Trueno: [['clean', 'Clean'], ['oem', 'OEM Lip'], ['trd', 'TRD Ducktail']],
  rx7FD3S: [['clean', 'Clean'], ['spec99', 'Spec 99'], ['oem', 'OEM'], ['gt', 'GT Wing']],
  caymanGT4: [['gt4', 'OEM GT4'], ['gt4rs', 'GT4 RS'], ['touring', 'Touring Lip']],
  skylineR32: [['nismo', 'Nismo Double'], ['oem', 'OEM Arch'], ['lip', 'Stealth Lip']],
  grYarisRally1: [['loop', 'Loop Wing'], ['none', 'Wing Off']],
  lanciaStratos: [['roof', 'Roof Wing'], ['none', 'Wing Off']],
  amgGtTrack: [['track', 'Track Bi-Plane'], ['gt3', 'GT3 Swan-Neck'], ['clean', 'Clean']],
  audiQuattroS1: [['e2', 'S1 E2'], ['e1', 'S1 E1'], ['lip', 'Road Lip']],
};
const PAINT_SWATCHES = ['#4b515a', '#c8c9c4', '#f1f5f9', '#f5c800', '#c8102e', '#1d4ed8', '#111827'];
const SKYLINE_WHEELS = { tarmac: 'OEM 16" Gun', gravel: 'TE37 17" Brz', snow: 'Gr.A 18" Wht' };
const CAR_WHEELS = {
  skylineR32: SKYLINE_WHEELS,
  lanciaStratos: { tarmac: 'Gold Campagnolo', gravel: 'Alitalia Yel-Red', snow: 'Stud Snow' },
  amgGtTrack: { tarmac: 'Black 18"', gravel: 'Gold 18"', snow: 'Titanium 18"' },
  audiQuattroS1: { tarmac: '16" Turbofan', gravel: '15" 5-Spk Grv', snow: '16" Stud Snow' },
  grYarisRally1: { tarmac: '18" Gunmetal', gravel: '15" 10-Hole', snow: '18" Wht Monte' },
};

const carIds = listCarIds();
let splitScreen = false;
let night = false;
let spawnName = 'skidpad';
const battle = createBattleState();
const selection = getSelection();
await Promise.all([preloadCarModule(selection.p1), preloadCarModule(selection.p2)]);
const players = [createPlayer(1, selection.p1), createPlayer(2, selection.p2)];
const garage = createGarageScene(renderer);
let garageOpen = false;
let garageShutterOpen = true;
let paused = false;
let quality = 'high';
let shadowFrame = 0;
let garageSlot = 1;
let garageRig = null;

const audio = createAudioEngine();
window.addEventListener('pointerdown', () => audio.unlock(), { once: false });
window.addEventListener('keydown', () => audio.unlock(), { once: false });

const rtcHost = createRtcHost({
  onInput: (slot, packet) => setExternalInput(slot, packet),
  onStatus: renderPairStatus,
});

applyPlayerVisuals(players[0]);
fillCarSelect(1, players[0].carId);
fillCarSelect(2, players[1].carId);
syncTuningPanel(players[0].tuning);
setSplitScreen(false);

const clock = new THREE.Clock();
let accumulator = 0;
let fps = 60;
let frames = 0;
let fpsTimer = 0;

bindUi();
requestAnimationFrame(loop);

function createPlayer(slot, carId) {
  const carRig = loadCar(carId);
  scene.add(carRig.root);
  carRig.optimizeStaticChassis();
  const profile = getProfile(carId);
  const tuning = hasProfile(carId) ? { ...profile.tuning } : tuningForCar(carId, 'rally');
  const vehicle = createVehicle(carId, tuning, profile);
  resetVehicle(vehicle, spawnFor(slot, track.spawns.skidpad));
  const player = {
    slot,
    carId,
    carRig,
    vehicle,
    tuning,
    cameraController: createChaseCamera(),
    telemetry: null,
    input: { steer: 0, throttle: 0, brake: 0, handbrake: 0, source: 'KEYBOARD' },
    livery: profile.livery,
    tires: profile.tireSetup,
    lightPod: carId !== 'skylineR32',
    preset: 'rally',
    headlightMode: profile.headlightMode || 'up',
    carbonHood: !!profile.carbonHood,
    paintHex: profile.paintHex || null,
    spoiler: profile.spoiler,
    sideAero: 'pod',
    caliperMode: profile.caliperMode || 0,
    prevGear: 1,
    prevGutter: false,
    prevAirborne: false,
    prevWall: 0,
    prevThrottle: 0,
    brakeHeat: 0,
    driftScore: createDriftScore(),
  };
  player.telemetry = stepPhysics(vehicle, player.input, track, 0);
  player.prevGear = player.telemetry.gear;
  return player;
}

function activePlayers() {
  return splitScreen ? players : [players[0]];
}

function carLabel(id) {
  return {
    impreza555: 'Impreza 555',
    evoVI: 'Lancer Evo VI',
    ae86Trueno: 'AE86 Trueno',
    rx7FD3S: 'RX-7 FD3S',
    caymanGT4: '718 Cayman GT4',
    skylineR32: 'Skyline GT-R R32',
    grYarisRally1: 'GR Yaris Rally1',
    lanciaStratos: 'Lancia Stratos HF',
    amgGtTrack: 'AMG GT Track Series',
    audiQuattroS1: 'Audi Quattro S1 E2',
  }[id] || id;
}

function tuningForCar(carId, presetName) {
  const tuning = cloneTuning(presetName);
  const spec = CAR_PHYSICS_OVERRIDES[carId];
  if (!spec) return tuning;
  if (spec.centerDiffRearBias != null) tuning.centerDiffRearBias = spec.centerDiffRearBias;
  if (spec.maxSteerDeg != null && ((spec.centerDiffRearBias ?? 0) >= 0.95 || ['skylineR32', 'grYarisRally1', 'audiQuattroS1', 'lanciaStratos', 'amgGtTrack'].includes(carId))) tuning.maxSteerDeg = spec.maxSteerDeg;
  if ((spec.centerDiffRearBias ?? 0) >= 0.95) tuning.driftAssist = Math.max(tuning.driftAssist, 0.46);
  return tuning;
}

function syncTuningPanel(tuning) {
  document.getElementById('tune-bias').value = tuning.centerDiffRearBias;
  document.getElementById('tune-assist').value = tuning.driftAssist;
  document.getElementById('tune-steer').value = tuning.maxSteerDeg;
  document.getElementById('tune-ride').value = tuning.rideHeightOffset;
  document.getElementById('val-bias').textContent = Number(tuning.centerDiffRearBias).toFixed(2);
  document.getElementById('val-assist').textContent = Number(tuning.driftAssist).toFixed(2);
  document.getElementById('val-steer').textContent = String(tuning.maxSteerDeg);
  document.getElementById('val-ride').textContent = Number(tuning.rideHeightOffset).toFixed(2);
}

function refreshPopupControls() {
  for (const player of players) {
    const row = document.getElementById(player.slot === 1 ? 'p1-popup' : 'p2-popup');
    if (!row) continue;
    const supported = typeof player.carRig.setHeadlightMode === 'function';
    const show = supported && (player.slot === 1 || splitScreen);
    row.hidden = !show;
    row.querySelectorAll('[data-popup]').forEach((button) => {
      button.classList.toggle('active', button.dataset.popup === (player.headlightMode || 'up'));
    });
    refreshPaintControls(player);
    refreshCaymanControls();
    refreshSkylineControls();
    refreshExtraControls();
    refreshTireControls();
    const carbon = document.getElementById(player.slot === 1 ? 'p1-carbon' : 'p2-carbon');
    if (carbon) {
      carbon.hidden = typeof player.carRig.setCarbonHood !== 'function';
      carbon.classList.toggle('active', !!player.carbonHood);
      carbon.textContent = player.carbonHood ? 'Carbon Hood On' : 'Carbon Hood';
    }
  }
}

function refreshPaintControls(player) {
  const wrap = document.getElementById(player.slot === 1 ? 'p1-paint' : 'p2-paint');
  const input = document.getElementById(player.slot === 1 ? 'p1-paint-color' : 'p2-paint-color');
  const swatch = document.getElementById(player.slot === 1 ? 'p1-paint-swatch' : 'p2-paint-swatch');
  if (!wrap || !input || !swatch) return;
  const supported = typeof player.carRig.setBodyColor === 'function';
  wrap.hidden = !supported || (player.slot === 2 && !splitScreen);
  input.disabled = !supported;
  const hex = player.paintHex || player.carRig.specs?.colors?.defaultPaintHex || '#f5c800';
  input.value = hex;
  swatch.style.background = hex;
}

function applyPaint(player, hex) {
  if (!player.carRig.setBodyColor) return;
  player.paintHex = hex;
  player.carRig.setBodyColor(hex);
  refreshPaintControls(player);
}

function toggleCarbon(player) {
  if (!player.carRig.setCarbonHood) return;
  player.carbonHood = !player.carbonHood;
  player.carRig.setCarbonHood(player.carbonHood);
  refreshPopupControls();
}

function spawnFor(slot, base) {
  if (slot === 1) return { ...base };
  if (track.sampleAtS && track.getProgress) {
    const progress = track.getProgress({ x: base.x, z: base.z });
    const startS = progress.rawS ?? progress.sMeters;
    const behindS = startS - 9;
    if (behindS >= 0) {
      const sample = track.sampleAtS(behindS);
      return { x: sample.pos.x, z: sample.pos.z, yaw: sample.yaw };
    }
  }
  if (track.getProgress) {
    return {
      x: base.x - Math.sin(base.yaw) * 8,
      z: base.z - Math.cos(base.yaw) * 8,
      yaw: base.yaw,
    };
  }
  return { x: base.x + 4.6, z: base.z - 1.5, yaw: base.yaw };
}

function loop() {
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, RENDER_CONFIG.maxDeltaSec);
  handleHotkeys();
  if (paused && !garageOpen) {
    const livePaused = activePlayers();
    for (const player of livePaused) {
      syncCar(player, 0);
      updateChaseCamera(player.cameraController, player.telemetry, 0);
    }
    const viewsPaused = splitScreen
      ? createDefaultViews(players[0].cameraController.camera, players[1].cameraController.camera)
      : createDefaultViews(players[0].cameraController.camera);
    renderSplitScreen(scene, viewsPaused, (_view, index) => applyGhostView(index));
    updateHud(rawDt);
    requestAnimationFrame(loop);
    return;
  }
  if (garageOpen) {
    garage.update(dt);
    if (garageRig) {
      garageRig.setRideHeight(players[garageSlot - 1].tuning.rideHeightOffset);
      garageRig.updateDrawInstances();
      garageRig.updatePopUps?.(dt);
      garageRig.updateCoolingFans?.(dt);
    }
    renderSplitScreen(garage.scene, createDefaultViews(garage.camera));
    updateHud(rawDt);
    requestAnimationFrame(loop);
    return;
  }
  const live = activePlayers();
  for (const player of live) player.input = poll(player.slot, splitScreen);

  accumulator += dt;
  const step = 1 / RENDER_CONFIG.physicsHz;
  for (const player of live) {
    player.frameShift = false;
    player.frameGutter = false;
    player.frameWallMax = 0;
    player.frameLanded = false;
  }
  while (accumulator >= step) {
    for (const player of live) {
      const prevAir = !!player.telemetry?.airborne;
      player.telemetry = stepPhysics(player.vehicle, player.input, track, step);
      if (player.telemetry.justShifted) player.frameShift = true;
      if (player.telemetry.gutterHooked) player.frameGutter = true;
      if (player.telemetry.wallHitImpulse > player.frameWallMax) player.frameWallMax = player.telemetry.wallHitImpulse;
      if (prevAir && !player.telemetry.airborne) player.frameLanded = true;
    }
    accumulator -= step;
  }
  if (splitScreen && battle.active) {
    updateBattle(battle, players, dt, track);
    if (battle.contactImpulse > 1.2) {
      const intensity = Math.min(1, battle.contactImpulse / 12);
      rtcHost.sendHaptic(1, 'wall_hit', intensity);
      rtcHost.sendHaptic(2, 'wall_hit', intensity);
    }
  }

  for (const player of live) {
    syncCar(player, dt);
    updateChaseCamera(player.cameraController, player.telemetry, dt);
  }
  stageElapsed += dt;
  updateActiveStage(dt);
  shadowFrame += 1;
  if (quality !== 'eco' || shadowFrame % 2 === 0) {
    followSplitShadow(lights, live.map((player) => player.carRig.root.position), splitScreen, quality === 'eco' ? 0.5 : 1);
  }
  for (const player of live) updatePlayerJuice(player, dt);
  audio.update(players, splitScreen);
  effects.update(live.map((player) => player.telemetry), dt, night);
  rtcHost.tick();
  for (const player of live) pushPhoneFeedback(player);

  const views = splitScreen
    ? createDefaultViews(players[0].cameraController.camera, players[1].cameraController.camera)
    : createDefaultViews(players[0].cameraController.camera);
  applyEcoFarPlane();
  renderSplitScreen(scene, views, (_view, index) => applyGhostView(index));
  layoutSplitHud();
  renderBattleUi();
  updateStageHud(dt);
  routeMinimap.draw(track, players, splitScreen);
  updateHud(rawDt);
  requestAnimationFrame(loop);
}

function syncCar(player, dt) {
  const { carRig, vehicle, tuning, telemetry, input } = player;
  carRig.root.position.copy(vehicle.pos);
  carRig.root.rotation.y = vehicle.yaw;
  carRig.chassisGroup.position.y = tuning.rideHeightOffset + vehicle.heave * 0.0;
  carRig.chassisGroup.rotation.x = vehicle.pitch;
  carRig.chassisGroup.rotation.z = vehicle.roll;
  carRig.setSteerAngle(vehicle.steerAngleDeg);
  carRig.setBrakes(input.brake > 0.1 || input.handbrake > 0.1);
  carRig.spinWheels(telemetry.forwardSpeedMs * dt);
  carRig.updateDrawInstances();
  carRig.updatePopUps?.(dt);
  carRig.updateCoolingFans?.(dt);
}

function handleHotkeys() {
  if (consumeKey('KeyM')) {
    audio.setMuted(!audio.isMuted());
    const button = document.getElementById('audio-toggle');
    if (button) button.textContent = audio.isMuted() ? 'Audio: OFF' : 'Audio: ON';
  }
  if (consumeKey('Escape')) setPaused(!paused);
  if (consumeKey('F11')) toggleFullscreen();
  if (paused) return;
  if (consumeKey('KeyG')) setGarageOpen(!garageOpen);
  if (garageOpen) return;
  if (consumeKey('KeyR')) resetPlayers(spawnName);
  if (consumeKey('F2')) setSplitScreen(!splitScreen);
  if (consumeKey('Tab')) swapCar(players[0], nextCarId(players[0].carId));
  if (consumeKey('KeyN')) {
    night = !night;
    applyEcoFarPlane();
    applyLightingMode(scene, renderer, lights, night);
    track.setNightLighting?.(night ? 1.0 : 0.15);
    for (const player of players) {
      if (night && player.carRig.setHeadlightMode) player.carRig.setHeadlightMode('up');
      else player.carRig.setHeadlights(true);
      player.carRig.setNightBeams(night);
      player.headlightMode = night && player.carRig.setHeadlightMode ? 'up' : player.headlightMode;
    }
    refreshPopupControls();
  }
  if (consumeKey('KeyH')) document.getElementById('debug-hud').classList.toggle('visible');
  if (consumeKey('KeyC')) {
    let nextMode = 'rally';
    for (const player of activePlayers()) nextMode = cycleCameraMode(player.cameraController);
    const camBtn = document.getElementById('camera-toggle');
    if (camBtn) camBtn.textContent = `Cam: ${nextMode[0].toUpperCase()}${nextMode.slice(1)}`;
  }
  if (consumeKey('KeyL')) {
    for (const player of activePlayers()) {
      player.livery = nextLivery(player);
      player.carRig.setLivery(player.livery);
      const button = document.getElementById(player.slot === 1 ? 'p1-livery' : 'p2-livery');
      if (button) button.textContent = liveryLabel(player);
    }
  }
  if (consumeKey('KeyT')) {
    for (const player of activePlayers()) {
      player.tires = player.tires === 'gravel' ? 'tarmac' : player.tires === 'tarmac' ? 'snow' : 'gravel';
      player.carRig.setTireSetup(player.tires);
    }
    refreshTireControls();
  }
  if (consumeKey('KeyP')) {
    for (const player of activePlayers()) {
      player.lightPod = !player.lightPod;
      player.carRig.setLightPod(player.lightPod);
    }
  }
  if (consumeKey('Digit1')) resetPlayers('skidpad');
  if (consumeKey('Digit2')) resetPlayers('touge');
  if (consumeKey('Digit3')) resetPlayers('gravel');
  if (consumeKey('Digit4')) resetPlayers('snow');
  if (consumeKey('Digit5')) resetPlayers('ramp');
  if (consumeKey('Digit6')) resetPlayers('slalom');
}

function nextCarId(carId) {
  const index = carIds.indexOf(carId);
  return carIds[(index + 1) % carIds.length];
}

async function swapCar(player, carId) {
  const token = ++carSwapTokens[player.slot];
  await preloadCarModule(carId);
  if (token !== carSwapTokens[player.slot]) return;
  scene.remove(player.carRig.root);
  disposeObject3D(player.carRig.root);
  player.carId = carId;
  const profile = getProfile(carId);
  player.paintHex = profile.paintHex || null;
  player.spoiler = profile.spoiler;
  player.caliperMode = profile.caliperMode || 0;
  player.livery = profile.livery;
  player.tires = profile.tireSetup;
  player.carbonHood = !!profile.carbonHood;
  player.headlightMode = profile.headlightMode || 'up';
  player.lightPod = carId !== 'skylineR32';
  player.carRig = loadCar(carId);
  scene.add(player.carRig.root);
  player.carRig.optimizeStaticChassis();
  player.tuning = hasProfile(carId) ? { ...profile.tuning } : tuningForCar(carId, player.preset || 'rally');
  player.vehicle = createVehicle(carId, player.tuning, profile);
  saveSelection(players[0].carId, players[1].carId);
  resetVehicle(player.vehicle, spawnFor(player.slot, track.spawns[spawnName] || track.spawns.start || track.spawns.skidpad));
  snapToRoad(player);
  player.telemetry = stepPhysics(player.vehicle, player.input, track, 0);
  applyPlayerVisuals(player);
  player.carRig.root.visible = player.slot === 1 || splitScreen;
  const select = document.getElementById(player.slot === 1 ? 'p1-car' : 'p2-car');
  if (select) select.value = carId;
  syncTuningPanel(players[0].tuning);
  refreshPopupControls();
}

function syncYarisSideAero(player) {
  if (player.carId !== 'grYarisRally1' || player.livery === 'clean') return;
  player.sideAero = player.livery === 'dmgmori' || player.livery === 'rally' ? 'pod' : 'hex';
}

function applyPlayerVisuals(player) {
  syncYarisSideAero(player);
  player.carRig.setLivery(player.livery);
  player.carRig.setTireSetup(player.tires);
  player.carRig.setLightPod(player.lightPod);
  if (player.carRig.setHeadlightMode) {
    player.headlightMode = player.headlightMode || 'up';
    player.carRig.setHeadlightMode(player.headlightMode);
  } else {
    player.carRig.setHeadlights(true);
  }
  if (player.carRig.setCarbonHood) player.carRig.setCarbonHood(!!player.carbonHood);
  if (player.paintHex && player.carRig.setBodyColor) player.carRig.setBodyColor(player.paintHex);
  if (player.carRig.setSpoiler && player.spoiler) player.carRig.setSpoiler(player.spoiler);
  if (player.carRig.setSideAero) player.carRig.setSideAero(player.sideAero || 'pod');
  if (player.carRig.setCaliperMode) player.carRig.setCaliperMode(player.caliperMode || 0);
  persistPlayer(player);
  player.carRig.setRideHeight(player.tuning.rideHeightOffset);
  player.carRig.setNightBeams(night);
  refreshPopupControls();
}

function resetPlayers(name) {
  spawnName = track.spawns[name] ? name : 'start';
  stageClock = 0;
  stageRunning = false;
  stageFinished = false;
  resetLapTracker(lapTracker, track.totalLength || track.finishLineS || 1);
  startGhostRecording(ghostRecorder);
  for (const player of players) {
    resetVehicle(player.vehicle, spawnFor(player.slot, track.spawns[spawnName] || track.spawns.start || track.spawns.skidpad));
    snapToRoad(player);
    player.telemetry = stepPhysics(player.vehicle, player.input, track, 0);
  }
}

function snapToRoad(player) {
  const y = track.sampleHeight(player.vehicle.pos.x, player.vehicle.pos.z);
  player.vehicle.pos.y = y;
  player.vehicle.heave = y;
  player.vehicle.lastHeight = y;
}

async function switchTrack(nextId, force = false) {
  const known = nextId === 'gpx_import' ? !!customGpxDef : hasStageId(nextId);
  if (!known || (!force && nextId === trackId)) return;
  const loaded = await loadStageById(nextId, customGpxDef);
  if (loaded.stale) {
    loaded.track.dispose?.();
    return;
  }
  scene.remove(track.group);
  track.dispose?.();
  trackId = nextId;
  track = loaded.track;
  scene.add(track.group);
  tagSmallFlora(track.group);
  applyRoadsideShadows();
  spawnName = track.spawns.start ? 'start' : 'skidpad';
  const wantNight = !!track.stage?.defaultNight;
  if (wantNight !== night) {
    night = wantNight;
    applyLightingMode(scene, renderer, lights, night);
  }
  applyEcoFarPlane();
  track.setNightLighting?.(night ? 1.0 : 0.15);
  for (const player of players) {
    if (night && player.carRig.setHeadlightMode) {
      player.headlightMode = 'up';
      player.carRig.setHeadlightMode('up');
    }
    player.carRig.setNightBeams(night);
    resetVehicle(player.vehicle, spawnFor(player.slot, track.spawns[spawnName] || track.spawns.skidpad));
    player.vehicle.pos.y = track.sampleHeight(player.vehicle.pos.x, player.vehicle.pos.z);
    player.vehicle.heave = player.vehicle.pos.y;
    player.telemetry = stepPhysics(player.vehicle, player.input, track, 0);
  }
  stageClock = 0;
  stageRunning = false;
  stageFinished = false;
  resetLapTracker(lapTracker, track.totalLength || track.finishLineS || 1);
  startGhostRecording(ghostRecorder);
  refreshGhostForTrack();
  const select = document.getElementById('track-select');
  if (select) select.value = trackId;
  if (nextId !== 'gpx_import') clearGpxStatus();
  refreshPopupControls();
}

function clearGpxStatus() {
  const status = document.getElementById('gpx-status');
  if (!status) return;
  status.hidden = true;
  status.textContent = '';
}

function updateActiveStage(dt) {
  if (typeof track.update !== 'function') return;
  const cam = players[0].cameraController.camera.position;
  if (track.stage?.id === 'fafe_gravel') track.update(dt);
  else if (track.stage?.id === 'col_de_turini') track.update(stageElapsed, cam);
  else track.update(stageElapsed);
}

function updateStageHud(dt) {
  const pill = document.getElementById('stage-pill');
  const note = document.getElementById('pacenote');
  const finish = document.getElementById('finish-banner');
  if (!pill || !note || !finish) return;
  const timed = !!track.getProgress && !!track.stage;
  const loop = !!track.stage?.loop;
  if (garageOpen) {
    pill.hidden = true;
    note.hidden = true;
    finish.hidden = true;
    return;
  }
  pill.hidden = !timed;
  note.hidden = true;
  if (!timed) {
    finish.hidden = true;
    return;
  }
  const progress = track.getProgress(players[0].vehicle.pos);
  if (!stageFinished && players[0].telemetry.speedKmh > 8) stageRunning = true;
  if (stageRunning && !stageFinished) {
    stageClock += dt;
    if (!splitScreen) recordGhostSample(ghostRecorder, dt, players[0].vehicle, THREE.MathUtils.degToRad(players[0].vehicle.steerAngleDeg));
  }
  updateGhostCar();
  if (loop) {
    lapTracker.totalLength = track.totalLength || progress.totalLength || 1;
    const lapState = updateLapTracker(lapTracker, progress.sMeters, 0, stageRunning && !stageFinished);
    lapTracker.lapClockSec = stageClock;
    if (lapState.completedLap) {
      finishGhostRun();
      stageClock = 0;
      lapTracker.lapClockSec = 0;
      startGhostRecording(ghostRecorder);
    }
  } else if (!stageFinished && progress.sMeters >= track.finishLineS) {
    stageFinished = true;
    stageRunning = false;
    finishGhostRun();
  }
  const pct = Math.round(progress.progress01 * 100);
  if (loop) {
    const best = lapTracker.bestLapSec == null ? '—' : formatStageTime(lapTracker.bestLapSec);
    document.getElementById('stage-progress').textContent = `LAP ${lapTracker.lapCount} · S${lapTracker.sector + 1} · ${pct}%`;
    document.getElementById('stage-timer').textContent = `${formatStageTime(stageClock)} · Best ${best}`;
  } else {
    document.getElementById('stage-progress').textContent = `${pct}% · ${(progress.sMeters / 1000).toFixed(2)} km`;
    document.getElementById('stage-timer').textContent = formatStageTime(stageClock);
  }
  const next = progress.nextCorner;
  if (next && !stageFinished) {
    let delta = (next.turnInS ?? next.sMeters) - progress.sMeters;
    if (loop && delta < -((track.totalLength || progress.totalLength || 1) * 0.5)) delta += track.totalLength || progress.totalLength;
    const remain = Math.max(0, Math.round(delta));
    if (progress.sMeters >= next.sMeters - 4 && remain <= 140) {
      note.hidden = false;
      note.textContent = `${next.label} · ${remain}m`;
      if (remain <= 90) audio.speakPacenote(next.label);
    }
  }
  finish.hidden = !stageFinished;
  if (stageFinished) finish.textContent = `Finish ${formatStageTime(stageClock)}`;
  if (recordBannerTimer > 0) {
    recordBannerTimer -= dt;
    if (recordBannerTimer <= 0) document.getElementById('record-banner').hidden = true;
  }
}

function formatStageTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

function setPaused(on) {
  paused = on;
  const overlay = document.getElementById('pause-overlay');
  if (overlay) overlay.hidden = !paused;
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.();
}

function setQuality(next) {
  quality = next === 'eco' ? 'eco' : 'high';
  applyShadowQuality(renderer, lights, quality);
  applyRoadsideShadows();
  applyEcoFarPlane();
  const button = document.getElementById('quality-toggle');
  if (button) button.textContent = quality === 'eco' ? 'Eco 2P' : 'High';
}

function applyRoadsideShadows() {
  const eco = quality === 'eco';
  applyEcoStageVisibility(track.group, eco && splitScreen);
  track.group?.traverse((obj) => {
    if (!obj.isInstancedMesh) return;
    if (obj.userData.castShadowWanted == null) obj.userData.castShadowWanted = obj.castShadow;
    const small = obj.userData.smallRoadside === true || obj.userData.ecoOptional === true;
    obj.castShadow = (eco && small) ? false : obj.userData.castShadowWanted;
  });
}

const ECO_FOREST_STAGES = new Set([
  'haruna_downhill',
  'fafe_gravel',
  'irohazaka',
  'ouninpohja',
  'hakone',
  'gunsai',
  'gpx_import',
]);

function applyEcoFarPlane() {
  const isEcoSplit = quality === 'eco' && splitScreen;
  const tight = isEcoSplit && (night || ECO_FOREST_STAGES.has(trackId));
  const far = tight ? 360 : isEcoSplit ? 480 : 480;
  for (const player of players) {
    const camera = player.cameraController?.camera;
    if (!camera || camera.far === far) continue;
    camera.far = far;
    camera.updateProjectionMatrix();
  }
}

function setSplitScreen(on) {
  splitScreen = on;
  applyEcoFarPlane();
  applyRoadsideShadows();
  if (!on) stopBattle(battle);
  players[1].carRig.root.visible = on;
  if (on) {
    resetVehicle(players[1].vehicle, spawnFor(2, track.spawns[spawnName] || track.spawns.start || track.spawns.skidpad));
    snapToRoad(players[1]);
    players[1].telemetry = stepPhysics(players[1].vehicle, players[1].input, track, 0);
    applyPlayerVisuals(players[1]);
  }
  const button = document.getElementById('split-toggle');
  button.textContent = on ? '2P Split' : '1P';
  button.classList.toggle('active', on);
  document.getElementById('hud').style.display = on || garageOpen ? 'none' : '';
  document.getElementById('hud-p1').style.display = on && !garageOpen ? 'block' : 'none';
  document.getElementById('hud-p2').style.display = on && !garageOpen ? 'block' : 'none';
  document.getElementById('split-divider').style.display = on && !garageOpen ? 'block' : 'none';
  document.body.classList.toggle('split-mode', on);
  document.getElementById('tuning-panel').classList.toggle('collapsed', on);
  refreshPopupControls();
  if (!on) {
    setRigOpacity(players[0].carRig, 1);
    setRigOpacity(players[1].carRig, 1);
  }
  layoutSplitHud();
  renderBattleUi();
}

function beginMode(modeId) {
  if (!splitScreen) setSplitScreen(true);
  startBattle(battle, modeId, battle.leadSlot);
  spawnName = modeId === 'touge_battle' ? 'touge' : 'skidpad';
  placeBattleCars();
  renderBattleUi();
}

function placeBattleCars() {
  const base = track.spawns[spawnName];
  const spots = battle.modeId === 'touge_battle'
    ? battleSpawns(battle.leadSlot, base, track)
    : {
      1: { x: base.x, z: base.z, yaw: base.yaw },
      2: { x: base.x + 4.6, z: base.z - 1.5, yaw: base.yaw },
    };
  for (const player of players) {
    resetVehicle(player.vehicle, spots[player.slot]);
    snapToRoad(player);
    player.telemetry = stepPhysics(player.vehicle, player.input, track, 0);
  }
}

function applyGhostView(viewIndex) {
  const ghost = splitScreen && battle.active && battle.modeId === 'ghost_rally';
  setRigOpacity(players[0].carRig, ghost && viewIndex === 1 ? 0.45 : 1);
  setRigOpacity(players[1].carRig, ghost && viewIndex === 0 ? 0.45 : 1);
}

function renderBattleUi() {
  const tug = document.getElementById('tug-bar');
  const showTug = splitScreen && battle.active && battle.modeId === 'touge_battle';
  tug.style.display = showTug ? 'block' : 'none';
  document.querySelectorAll('#mode-menu button').forEach((button) => {
    button.classList.toggle('active', battle.active && button.dataset.mode === battle.modeId);
  });
  if (!showTug) return;
  const rect = renderer.domElement.getBoundingClientRect();
  tug.style.left = `${rect.left + rect.width / 2}px`;
  tug.style.top = `${rect.top + rect.height / 2}px`;
  const fill = document.getElementById('tug-fill');
  const amount = Math.abs(battle.tugProgress) * 50;
  fill.style.width = `${amount}%`;
  fill.style.left = battle.tugProgress >= 0 ? '50%' : `${50 - amount}%`;
  fill.style.background = battle.tugProgress >= 0 ? '#f5c542' : '#60a5fa';
  const gap = `${battle.gapMeters >= 0 ? '+' : ''}${battle.gapMeters.toFixed(1)}m`;
  document.getElementById('tug-label').textContent = battle.winnerSlot ? battle.statusText : gap;
}

function fillCarSelect(slot, carId) {
  const select = document.getElementById(slot === 1 ? 'p1-car' : 'p2-car');
  if (!select) return;
  if (!select.options.length) {
    for (const id of carIds) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = carLabel(id);
      select.appendChild(option);
    }
  }
  select.value = carId;
}

function layoutSplitHud() {
  if (!splitScreen) {
    const p2Controls = document.getElementById('p2-controls');
    if (p2Controls) {
      p2Controls.style.top = '';
      p2Controls.style.left = '';
    }
    return;
  }
  const rect = renderer.domElement.getBoundingClientRect();
  const divider = document.getElementById('split-divider');
  divider.style.left = `${rect.left}px`;
  divider.style.width = `${rect.width}px`;
  divider.style.top = `${rect.top + rect.height / 2 - 1}px`;
  const p1 = document.getElementById('hud-p1');
  const p2 = document.getElementById('hud-p2');
  p1.style.top = `${rect.top + 56}px`;
  p1.style.left = `${rect.left + 334}px`;
  p1.style.right = 'auto';
  p2.style.top = 'auto';
  p2.style.left = 'auto';
  p2.style.right = `${window.innerWidth - rect.right + 12}px`;
  p2.style.bottom = `${window.innerHeight - rect.bottom + 12}px`;
  const p2Controls = document.getElementById('p2-controls');
  if (p2Controls) {
    p2Controls.style.top = `${rect.top + rect.height / 2 + 10}px`;
    p2Controls.style.left = `${Math.max(12, rect.left + 12)}px`;
  }
}

function sourceBadge(player) {
  if (player.input.source === 'PHONE_RTC') return `P${player.slot} PHONE`;
  if (player.input.source === 'GAMEPAD') return `P${player.slot} PAD`;
  if (player.slot === 2) return 'ARROWS';
  return splitScreen ? 'WASD' : 'KEYBOARD';
}

function writeSplitHud(player) {
  const prefix = player.slot === 1 ? 'p1' : 'p2';
  const telemetry = player.telemetry;
  document.getElementById(`${prefix}-speed`).textContent = String(Math.round(telemetry.speedKmh));
  document.getElementById(`${prefix}-gear`).textContent = String(telemetry.gear);
  document.getElementById(`${prefix}-rpm`).textContent = String(Math.round(telemetry.rpm));
  document.getElementById(`${prefix}-rpm-fill`).style.width = `${Math.min(100, (telemetry.rpm / (player.vehicle.spec.redlineRpm || 7500)) * 100)}%`;
  document.getElementById(`${prefix}-surface`).textContent = telemetry.surfaceId;
  document.getElementById(`${prefix}-drift`).textContent = `drift ${telemetry.slipAngleDeg.toFixed(0)}°`;
  document.getElementById(`${prefix}-source`).textContent = sourceBadge(player);
  document.getElementById(`${prefix}-gutter`).classList.toggle('active', telemetry.gutterHooked);
  writeDriftHud(player, `${prefix}-drift-score`);
}

function updatePlayerJuice(player, dt) {
  const telemetry = player.telemetry;
  const distance = track.guardrailDistance
    ? track.guardrailDistance(telemetry.pos.x, telemetry.pos.z)
    : 99;
  updateDriftScore(player.driftScore, telemetry, dt, distance);
  const lifted = player.prevThrottle > 0.55 && telemetry.throttle < 0.2;
  const downshift = telemetry.gear !== 'R' && player.prevGear !== 'R' && telemetry.gear < player.prevGear;
  if (telemetry.rpm > 5800 && (lifted || downshift)) {
    effects.popBackfire(telemetry);
    audio.backfire();
  }
  if (lifted && player.carId === 'evoVI') audio.blowOff();
  if (lifted && (player.carId === 'skylineR32' || player.carId === 'audiQuattroS1')) audio.wastegate();
  if (lifted && player.carId === 'grYarisRally1') audio.antilag();
  if (player.carId === 'amgGtTrack' && telemetry.gear !== 'R' && player.prevGear !== 'R' && telemetry.gear > player.prevGear) audio.shiftCut();
  if ((telemetry.gutterHooked || player.frameGutter) && !player.prevGutter) audio.gutterClunk();
  if (telemetry.gear !== player.prevGear || player.frameShift) audio.gearShift();
  const wallImp = Math.max(telemetry.wallHitImpulse || 0, player.frameWallMax || 0);
  if (wallImp > 1.2 && player.prevWall <= 1.2) audio.guardrail();
  player.prevThrottle = telemetry.throttle;
  if (player.input.brake > 0.5 && telemetry.speedKmh > 55) player.brakeHeat = Math.min(1, player.brakeHeat + dt * 0.8);
  else player.brakeHeat = Math.max(0, player.brakeHeat - dt * 0.45);
  player.carRig.setBrakeGlow?.(player.brakeHeat);
}

function writeDriftHud(player, scoreId, popupId) {
  const score = player.driftScore;
  const el = document.getElementById(scoreId);
  if (el) {
    const bonus = score.gutterBonusActive ? ' · GUTTER HOOK!' : score.proximityBonusActive ? ' · GUARDRAIL KISS!' : '';
    el.textContent = `Drift ${Math.round(score.totalScore)} · x${score.multiplier.toFixed(1)} · ${Math.round(score.activePoints)}${bonus}`;
  }
  if (!popupId) return;
  const popup = document.getElementById(popupId);
  if (!popup) return;
  popup.hidden = !score.lastBankedPopup;
  if (score.lastBankedPopup) popup.textContent = `${score.lastBankedPopup.label} +${score.lastBankedPopup.points}`;
}

function pushPhoneFeedback(player) {
  const telemetry = player.telemetry;
  const wallImp = Math.max(telemetry.wallHitImpulse || 0, player.frameWallMax || 0);
  const gutterNow = !!(telemetry.gutterHooked || player.frameGutter);
  rtcHost.sendTelemetry(player.slot, {
    t: 'tel',
    slot: player.slot,
    speedKmh: telemetry.speedKmh,
    rpm: telemetry.rpm,
    maxRpm: player.vehicle.spec.redlineRpm || 7500,
    gear: telemetry.gear,
    slipDeg: telemetry.slipAngleDeg,
    surfaceId: telemetry.surfaceId,
    gutterHooked: gutterNow,
    isDrifting: telemetry.isDrifting,
    driftScore: Math.round(player.driftScore.totalScore + player.driftScore.activePoints),
  });
  if (gutterNow && !player.prevGutter) rtcHost.sendHaptic(player.slot, 'gutter_enter', 0.85);
  if (wallImp > 1.2 && player.prevWall <= 1.2) {
    rtcHost.sendHaptic(player.slot, 'wall_hit', Math.min(1, wallImp / 12));
  }
  if (telemetry.gear !== player.prevGear || player.frameShift) rtcHost.sendHaptic(player.slot, 'gear_shift', 0.55);
  if ((player.prevAirborne && !telemetry.airborne) || player.frameLanded) rtcHost.sendHaptic(player.slot, 'jump_land', 0.8);
  player.prevGutter = gutterNow;
  player.prevWall = wallImp;
  player.prevGear = telemetry.gear;
  player.prevAirborne = telemetry.airborne;
}

function renderPairStatus(state) {
  const code = document.getElementById('pair-code');
  const url = document.getElementById('pair-url');
  const slots = document.getElementById('pair-slots');
  if (!code || !slots) return;
  code.textContent = state.roomCode || '----';
  url.textContent = state.pairingUrl || 'Starting pairing…';
  const label = (slot, name) => `${name}: ${state.slots[slot].state}${state.slots[slot].device ? ` · ${state.slots[slot].device}` : ''}`;
  slots.innerHTML = `${label(1, 'P1 Wheel')}<br>${label(2, 'P2 Wheel')}`;
}

function persistPlayer(player) {
  saveProfile(player.carId, {
    paintHex: player.paintHex || undefined,
    livery: player.livery,
    tireSetup: player.tires,
    spoiler: player.spoiler,
    caliperMode: player.caliperMode || 0,
    carbonHood: !!player.carbonHood,
    headlightMode: player.headlightMode || 'up',
    tuning: { ...player.tuning },
    upgrades: getProfile(player.carId).upgrades,
  });
  saveSelection(players[0].carId, players[1].carId);
}

function applyRigVisuals(rig, player) {
  syncYarisSideAero(player);
  rig.setLivery(player.livery);
  rig.setTireSetup(player.tires);
  rig.setLightPod(player.lightPod);
  if (rig.setHeadlightMode) rig.setHeadlightMode(player.headlightMode || 'up');
  else rig.setHeadlights(true);
  if (rig.setCarbonHood) rig.setCarbonHood(!!player.carbonHood);
  if (player.paintHex && rig.setBodyColor) rig.setBodyColor(player.paintHex);
  if (rig.setSpoiler && player.spoiler) rig.setSpoiler(player.spoiler);
  if (rig.setSideAero) rig.setSideAero(player.sideAero || 'pod');
  if (rig.setCaliperMode) rig.setCaliperMode(player.caliperMode || 0);
  rig.setRideHeight(player.tuning.rideHeightOffset);
}

function showGarageCar() {
  if (garageRig) {
    garage.setCar(null);
    disposeCarRig(garageRig);
    garageRig = null;
  }
  const player = players[garageSlot - 1];
  garageRig = loadCar(player.carId);
  garageRig.optimizeStaticChassis();
  applyRigVisuals(garageRig, player);
  garage.setCar(garageRig.root);
}

function setGarageOpen(on) {
  garageOpen = on;
  garage.setActive(on);
  document.body.classList.toggle('garage-mode', on);
  document.getElementById('garage-panel').hidden = !on;
  document.getElementById('garage-toggle').classList.toggle('active', on);
  document.getElementById('slot-menu').style.display = on ? 'none' : '';
  document.getElementById('tuning-panel').style.display = on ? 'none' : '';
  document.getElementById('hud').style.display = on || splitScreen ? 'none' : '';
  document.getElementById('garage-p2-tab').hidden = !splitScreen;
  if (on) {
    document.getElementById('stage-pill').hidden = true;
    document.getElementById('pacenote').hidden = true;
    document.getElementById('finish-banner').hidden = true;
    document.getElementById('record-banner').hidden = true;
    document.getElementById('route-minimap').hidden = true;
    document.getElementById('debug-hud').classList.remove('visible');
    document.getElementById('gpx-status').hidden = true;
    document.getElementById('split-divider').style.display = 'none';
    document.getElementById('hud-p1').style.display = 'none';
    document.getElementById('hud-p2').style.display = 'none';
  } else if (trackId === 'gpx_import') {
    const status = document.getElementById('gpx-status');
    if (status && status.textContent) status.hidden = false;
    document.getElementById('hud-p1').style.display = splitScreen ? 'block' : 'none';
    document.getElementById('hud-p2').style.display = splitScreen ? 'block' : 'none';
    document.getElementById('split-divider').style.display = splitScreen ? 'block' : 'none';
  } else {
    document.getElementById('hud-p1').style.display = splitScreen ? 'block' : 'none';
    document.getElementById('hud-p2').style.display = splitScreen ? 'block' : 'none';
    document.getElementById('split-divider').style.display = splitScreen ? 'block' : 'none';
  }
  if (on) {
    showGarageCar();
    refreshGaragePanel();
  } else {
    if (garageRig) {
      garage.setCar(null);
      disposeCarRig(garageRig);
      garageRig = null;
    }
    for (const player of players) applyGarageBuild(player);
  }
}

function applyGarageBuild(player) {
  const profile = getProfile(player.carId);
  if (player.carRig.carId !== player.carId) {
    swapCar(player, player.carId);
    return;
  }
  player.livery = profile.livery;
  player.tires = profile.tireSetup;
  player.paintHex = profile.paintHex || null;
  player.spoiler = profile.spoiler;
  player.caliperMode = profile.caliperMode || 0;
  player.carbonHood = !!profile.carbonHood;
  player.headlightMode = profile.headlightMode || 'up';
  player.tuning = { ...profile.tuning };
  const keep = { x: player.vehicle.pos.x, z: player.vehicle.pos.z, yaw: player.vehicle.yaw };
  player.vehicle = createVehicle(player.carId, player.tuning, profile);
  resetVehicle(player.vehicle, keep);
  snapToRoad(player);
  setVehicleTuning(player.vehicle, player.tuning);
  applyPlayerVisuals(player);
  if (player.slot === 1) syncTuningPanel(player.tuning);
}

function refreshGaragePanel() {
  const player = players[garageSlot - 1];
  const profile = getProfile(player.carId);
  const spec = computeEffectivePhysics(CAR_PHYSICS_OVERRIDES[player.carId], profile);
  document.querySelectorAll('[data-garage-slot]').forEach((button) => {
    button.classList.toggle('active', Number(button.dataset.garageSlot) === garageSlot);
  });
  const roster = document.getElementById('garage-roster');
  roster.innerHTML = '';
  for (const id of carIds) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = carLabel(id);
    button.classList.toggle('active', id === player.carId);
    button.addEventListener('click', () => {
      player.carId = id;
      const next = getProfile(id);
      player.livery = next.livery;
      player.tires = next.tireSetup;
      player.paintHex = next.paintHex || null;
      player.spoiler = next.spoiler;
      player.caliperMode = next.caliperMode || 0;
      player.carbonHood = !!next.carbonHood;
      player.headlightMode = next.headlightMode || 'up';
      player.tuning = hasProfile(id) ? { ...next.tuning } : tuningForCar(id, 'rally');
      saveSelection(players[0].carId, players[1].carId);
      showGarageCar();
      refreshGaragePanel();
    });
    roster.appendChild(button);
  }
  const power = spec.powerHp;
  const weight = spec.massKg;
  const grip = (spec.gripScale || 1) * 100;
  const drift = player.tuning.maxSteerDeg;
  document.getElementById('stat-power').textContent = `${Math.round(power)} PS`;
  document.getElementById('stat-weight').textContent = `${Math.round(weight)} kg`;
  document.getElementById('stat-grip').textContent = `${grip.toFixed(0)}%`;
  document.getElementById('stat-drift').textContent = `${drift}°`;
  document.getElementById('bar-power').style.width = `${Math.min(100, (power / 520) * 100)}%`;
  document.getElementById('bar-weight').style.width = `${Math.min(100, ((1600 - weight) / 700) * 100)}%`;
  document.getElementById('bar-grip').style.width = `${Math.min(100, grip - 80)}%`;
  document.getElementById('bar-drift').style.width = `${Math.min(100, (drift / 48) * 100)}%`;

  const swatches = document.getElementById('garage-swatches');
  swatches.innerHTML = '';
  const paintSupported = typeof garageRig?.setBodyColor === 'function';
  document.getElementById('garage-paint').disabled = !paintSupported;
  if (paintSupported) {
    for (const hex of PAINT_SWATCHES) {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.background = hex;
      button.addEventListener('click', () => setGaragePaint(hex));
      swatches.appendChild(button);
    }
    document.getElementById('garage-paint').value = player.paintHex || garageRig.specs?.colors?.defaultPaintHex || '#c8c9c4';
  }

  const visuals = document.getElementById('garage-visuals');
  visuals.innerHTML = '';
  const addVisual = (label, active, onClick) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.classList.toggle('active', !!active);
    button.addEventListener('click', onClick);
    visuals.appendChild(button);
  };
  addVisual(liveryLabel(player), player.livery === 'rally', () => {
    player.livery = nextLivery(player);
    persistPlayer(player);
    applyRigVisuals(garageRig, player);
    refreshGaragePanel();
  });
  for (const tire of ['tarmac', 'gravel', 'snow']) {
    addVisual(CAR_WHEELS[player.carId]?.[tire] || tire, player.tires === tire, () => {
      player.tires = tire;
      persistPlayer(player);
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  for (const [style, label] of SPOILER_OPTIONS[player.carId] || []) {
    addVisual(label, player.spoiler === style, () => {
      player.spoiler = style;
      persistPlayer(player);
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  if (garageRig.setCaliperMode) {
    const labels = ['PCCB Yellow', 'Guards Red', 'Satin Black'];
    addVisual(labels[player.caliperMode || 0], true, () => {
      player.caliperMode = ((player.caliperMode || 0) + 1) % 3;
      persistPlayer(player);
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  if (garageRig.setCarbonHood) {
    addVisual(player.carbonHood ? 'Carbon Hood On' : 'Carbon Hood', player.carbonHood, () => {
      player.carbonHood = !player.carbonHood;
      persistPlayer(player);
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  if (garageRig.setSideAero) {
    addVisual(player.sideAero === 'hex' ? 'Hex Vent' : '3D Pod', true, () => {
      player.sideAero = player.sideAero === 'hex' ? 'pod' : 'hex';
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  if (garageRig.setLightPod && player.carId !== 'ae86Trueno' && player.carId !== 'skylineR32') {
    const podLabel = player.carId === 'amgGtTrack' ? 'Front Canards' : player.carId === 'lanciaStratos' ? 'Carello Pod' : player.carId === 'grYarisRally1' ? 'LED Pod' : player.carId === 'audiQuattroS1' ? 'Hella Pod' : 'Light Pod';
    addVisual(player.lightPod ? `${podLabel} ON` : `${podLabel} OFF`, player.lightPod, () => {
      player.lightPod = !player.lightPod;
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  if (player.carId === 'skylineR32' && garageRig.setLightPod) {
    addVisual(player.lightPod ? 'Nismo Hood Lip ON' : 'Nismo Hood Lip OFF', player.lightPod, () => {
      player.lightPod = !player.lightPod;
      applyRigVisuals(garageRig, player);
      refreshGaragePanel();
    });
  }
  if (garageRig.setHeadlightMode) {
    for (const mode of ['up', 'sleepy', 'down']) {
      addVisual(`Lights ${mode}`, player.headlightMode === mode, () => {
        player.headlightMode = mode;
        persistPlayer(player);
        applyRigVisuals(garageRig, player);
        refreshGaragePanel();
      });
    }
  }

  const upgrades = document.getElementById('garage-upgrades');
  upgrades.innerHTML = '';
  for (const [key, label] of [['engineTier', 'Engine'], ['weightTier', 'Weight'], ['brakesTier', 'Brakes'], ['tiresTier', 'Tires']]) {
    const button = document.createElement('button');
    button.type = 'button';
    const tier = profile.upgrades[key];
    button.textContent = `${label} T${tier}`;
    button.classList.toggle('active', tier > 0);
    button.addEventListener('click', () => {
      const nextTier = (tier + 1) % 4;
      saveProfile(player.carId, { upgrades: { [key]: nextTier } });
      refreshGaragePanel();
    });
    upgrades.appendChild(button);
  }

  const setSlider = (id, labelId, value, digits) => {
    document.getElementById(id).value = value;
    document.getElementById(labelId).textContent = Number(value).toFixed(digits);
  };
  setSlider('g-tune-bias', 'g-val-bias', player.tuning.centerDiffRearBias, 2);
  setSlider('g-tune-assist', 'g-val-assist', player.tuning.driftAssist, 2);
  setSlider('g-tune-steer', 'g-val-steer', player.tuning.maxSteerDeg, 0);
  setSlider('g-tune-ride', 'g-val-ride', player.tuning.rideHeightOffset, 2);
  setSlider('g-tune-brake', 'g-val-brake', player.tuning.brakeBiasFront, 2);
  setSlider('g-tune-final', 'g-val-final', player.tuning.finalDrive, 2);
  document.getElementById('garage-mood').textContent = garage.getMood() === 'touge' ? 'Midnight Touge Shop' : 'WRC Service Bay';
  document.getElementById('garage-shutter').textContent = garageShutterOpen ? 'Bay Shutter: Open' : 'Bay Shutter: Closed';
  document.getElementById('garage-spin').textContent = garage.getSpinEnabled() ? 'Turntable Spin: ON' : 'Turntable Spin: OFF';
}

function setGaragePaint(hex) {
  const player = players[garageSlot - 1];
  if (!garageRig?.setBodyColor) return;
  player.paintHex = hex;
  persistPlayer(player);
  garageRig.setBodyColor(hex);
  refreshGaragePanel();
}

function bindGarageUi() {
  document.getElementById('garage-toggle').addEventListener('click', () => setGarageOpen(!garageOpen));
  document.getElementById('camera-toggle')?.addEventListener('click', (event) => {
    let nextMode = 'rally';
    for (const player of activePlayers()) nextMode = cycleCameraMode(player.cameraController);
    event.currentTarget.textContent = `Cam: ${nextMode[0].toUpperCase()}${nextMode.slice(1)}`;
  });
  document.getElementById('garage-back').addEventListener('click', () => setGarageOpen(false));
  document.getElementById('garage-mood').addEventListener('click', () => {
    garage.setTheme(garage.getMood() === 'wrc' ? 'touge' : 'wrc');
    refreshGaragePanel();
  });
  document.getElementById('garage-shutter').addEventListener('click', () => {
    garageShutterOpen = !garageShutterOpen;
    garage.setShutterOpen(garageShutterOpen);
    refreshGaragePanel();
  });
  document.getElementById('garage-spin').addEventListener('click', () => {
    garage.setSpinEnabled(!garage.getSpinEnabled());
    refreshGaragePanel();
  });
  document.getElementById('garage-reset').addEventListener('click', () => {
    const player = players[garageSlot - 1];
    const profile = resetProfile(player.carId);
    player.livery = profile.livery;
    player.tires = profile.tireSetup;
    player.paintHex = null;
    player.spoiler = profile.spoiler;
    player.caliperMode = 0;
    player.carbonHood = false;
    player.tuning = tuningForCar(player.carId, 'rally');
    showGarageCar();
    refreshGaragePanel();
  });
  document.querySelectorAll('[data-garage-slot]').forEach((button) => {
    button.addEventListener('click', () => {
      garageSlot = Number(button.dataset.garageSlot);
      showGarageCar();
      refreshGaragePanel();
    });
  });
  document.getElementById('garage-paint').addEventListener('input', (event) => setGaragePaint(event.target.value));
  const bindGarageSlider = (id, key, digits) => {
    document.getElementById(id).addEventListener('input', (event) => {
      const player = players[garageSlot - 1];
      player.tuning[key] = Number(event.target.value);
      persistPlayer(player);
      if (key === 'rideHeightOffset' && garageRig) garageRig.setRideHeight(player.tuning.rideHeightOffset);
      refreshGaragePanel();
    });
  };
  bindGarageSlider('g-tune-bias', 'centerDiffRearBias', 2);
  bindGarageSlider('g-tune-assist', 'driftAssist', 2);
  bindGarageSlider('g-tune-steer', 'maxSteerDeg', 0);
  bindGarageSlider('g-tune-ride', 'rideHeightOffset', 2);
  bindGarageSlider('g-tune-brake', 'brakeBiasFront', 2);
  bindGarageSlider('g-tune-final', 'finalDrive', 2);
  document.querySelectorAll('[data-garage-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[garageSlot - 1];
      player.tuning = tuningForCar(player.carId, button.dataset.garagePreset);
      player.preset = button.dataset.garagePreset;
      persistPlayer(player);
      if (garageRig) garageRig.setRideHeight(player.tuning.rideHeightOffset);
      refreshGaragePanel();
    });
  });
}

function bindUi() {
  const modal = document.getElementById('pair-modal');
  document.getElementById('connect-phone').addEventListener('click', async () => {
    modal.classList.add('open');
    if (!rtcHost.status().roomCode) await rtcHost.start();
    await rtcHost.renderQr(document.getElementById('pair-qr'));
  });
  document.getElementById('pair-close').addEventListener('click', () => modal.classList.remove('open'));
  document.getElementById('split-toggle').addEventListener('click', () => setSplitScreen(!splitScreen));
  document.getElementById('quality-toggle').addEventListener('click', () => setQuality(quality === 'high' ? 'eco' : 'high'));
  document.getElementById('fullscreen-toggle').addEventListener('click', () => toggleFullscreen());
  document.getElementById('pause-resume').addEventListener('click', () => setPaused(false));
  document.getElementById('pause-restart').addEventListener('click', () => {
    setPaused(false);
    resetPlayers(spawnName);
  });
  document.getElementById('pause-garage').addEventListener('click', () => {
    setPaused(false);
    setGarageOpen(true);
  });
  document.getElementById('track-select').addEventListener('change', (event) => switchTrack(event.target.value));
  const gpxInput = document.getElementById('gpx-input');
  document.getElementById('gpx-import').addEventListener('click', () => gpxInput.click());
  gpxInput.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const status = document.getElementById('gpx-status');
    try {
      customGpxDef = await parseGpxXmlLazy(await file.text(), file.name);
      customGpxDef.subtitle = `Imported GPX · ${customGpxDef.gpsPoints.length} waypoints`;
      let option = document.querySelector('#track-select option[value="gpx_import"]');
      if (!option) {
        option = document.createElement('option');
        option.value = 'gpx_import';
        document.getElementById('track-select').appendChild(option);
      }
      option.textContent = customGpxDef.title;
      document.getElementById('track-select').value = 'gpx_import';
      switchTrack('gpx_import', true);
      if (status) {
        status.hidden = false;
        status.textContent = `${customGpxDef.title} · ${customGpxDef.gpsPoints.length} pts`;
      }
    } catch (error) {
      if (status) {
        status.hidden = false;
        status.textContent = error.message || 'GPX import failed';
      }
    }
  });
  document.getElementById('p1-car').addEventListener('change', (event) => swapCar(players[0], event.target.value));
  document.getElementById('p2-car').addEventListener('change', (event) => swapCar(players[1], event.target.value));
  document.getElementById('p1-livery').addEventListener('click', () => toggleLivery(players[0], 'p1-livery'));
  document.getElementById('p2-livery').addEventListener('click', () => toggleLivery(players[1], 'p2-livery'));
  document.querySelectorAll('[data-popup]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      if (!player.carRig.setHeadlightMode) return;
      player.headlightMode = button.dataset.popup;
      player.carRig.setHeadlightMode(player.headlightMode);
      refreshPopupControls();
    });
  });
  document.getElementById('p1-carbon').addEventListener('click', () => toggleCarbon(players[0]));
  document.getElementById('p2-carbon').addEventListener('click', () => toggleCarbon(players[1]));
  document.getElementById('p1-paint-color').addEventListener('input', (event) => applyPaint(players[0], event.target.value));
  document.getElementById('p2-paint-color').addEventListener('input', (event) => applyPaint(players[1], event.target.value));
  document.querySelectorAll('[data-wing]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      if (player.carId !== 'caymanGT4' || !player.carRig.setSpoiler) return;
      player.spoiler = button.dataset.wing;
      player.carRig.setSpoiler(player.spoiler);
      refreshCaymanControls();
      refreshSkylineControls();
    });
  });
  document.querySelectorAll('[data-r32-wing]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      if (player.carId !== 'skylineR32' || !player.carRig.setSpoiler) return;
      player.spoiler = button.dataset.r32Wing;
      player.carRig.setSpoiler(player.spoiler);
      persistPlayer(player);
      refreshSkylineControls();
    });
  });
  document.querySelectorAll('[data-extra]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      const kind = button.dataset.extra;
      if (kind === 'wing' && player.carRig.setSpoiler) {
        const options = (SPOILER_OPTIONS[player.carId] || []).map(([style]) => style);
        if (!options.length) return;
        const index = Math.max(0, options.indexOf(player.spoiler));
        player.spoiler = options[(index + 1) % options.length];
        player.carRig.setSpoiler(player.spoiler);
      } else if (kind === 'aero' && player.carRig.setSideAero) {
        player.sideAero = player.sideAero === 'hex' ? 'pod' : 'hex';
        player.carRig.setSideAero(player.sideAero);
      } else if (kind === 'pod' && player.carRig.setLightPod) {
        player.lightPod = !player.lightPod;
        player.carRig.setLightPod(player.lightPod);
      } else {
        return;
      }
      persistPlayer(player);
      refreshExtraControls();
    });
  });
  document.querySelectorAll('[data-hood-lip]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      if (player.carId !== 'skylineR32' || !player.carRig.setLightPod) return;
      player.lightPod = !player.lightPod;
      player.carRig.setLightPod(player.lightPod);
      refreshSkylineControls();
    });
  });
  document.querySelectorAll('[data-caliper]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      if (!player.carRig.setCaliperMode) return;
      player.caliperMode = ((player.caliperMode || 0) + 1) % 3;
      player.carRig.setCaliperMode(player.caliperMode);
      refreshCaymanControls();
      refreshSkylineControls();
    });
  });
  document.querySelectorAll('#mode-menu button').forEach((button) => {
    button.addEventListener('click', () => beginMode(button.dataset.mode));
  });
  document.getElementById('swap-lead').addEventListener('click', () => {
    battle.leadSlot = battle.leadSlot === 1 ? 2 : 1;
    beginMode('touge_battle');
  });
  document.getElementById('rematch').addEventListener('click', () => beginMode(battle.modeId || 'touge_battle'));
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
  bindGarageUi();
  document.getElementById('audio-toggle').addEventListener('click', () => {
    audio.unlock();
    audio.setMuted(!audio.isMuted());
    document.getElementById('audio-toggle').textContent = audio.isMuted() ? 'Audio: OFF' : 'Audio: ON';
  });
  document.getElementById('pacenote-toggle').addEventListener('click', () => {
    audio.setPacenotes(!audio.pacenotesEnabled());
    document.getElementById('pacenote-toggle').textContent = audio.pacenotesEnabled() ? 'Pacenotes Voice: ON' : 'Pacenotes Voice: OFF';
  });
  document.getElementById('audio-volume').addEventListener('input', (event) => {
    audio.unlock();
    audio.setVolume(Number(event.target.value));
  });
  document.getElementById('ghost-toggle').addEventListener('click', () => {
    ghostEnabled = !ghostEnabled;
    document.getElementById('ghost-toggle').textContent = ghostEnabled ? 'Ghost: ON' : 'Ghost: OFF';
    if (ghostRig) ghostRig.root.visible = ghostEnabled && !!ghostRecord;
  });
  document.getElementById('drawer-toggle').addEventListener('click', () => {
    const col = document.getElementById('hud-left-col');
    const collapsed = col.classList.toggle('collapsed');
    document.getElementById('drawer-toggle').textContent = collapsed ? 'Show Controls' : 'Hide Controls';
  });
  document.querySelectorAll('[data-tire]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      player.tires = button.dataset.tire;
      player.carRig.setTireSetup(player.tires);
      persistPlayer(player);
      refreshTireControls();
    });
  });
  refreshTireControls();
}

function refreshTireControls() {
  for (const player of players) {
    document.querySelectorAll(`[data-slot="${player.slot}"][data-tire]`).forEach((button) => {
      button.classList.toggle('active', button.dataset.tire === player.tires);
      if (CAR_WHEELS[player.carId]) button.textContent = CAR_WHEELS[player.carId][button.dataset.tire];
      else button.textContent = button.dataset.tire[0].toUpperCase() + button.dataset.tire.slice(1);
    });
  }
}

async function refreshGhostForTrack() {
  const token = ++ghostLoadToken;
  if (ghostRig) {
    scene.remove(ghostRig.root);
    disposeObject3D(ghostRig.root);
    ghostRig = null;
  }
  ghostRecord = track.getProgress ? loadGhost(track.stage?.id || trackId) : null;
  if (!ghostRecord || splitScreen) return;
  const loadedRig = await loadCarAsync(ghostRecord.carId || players[0].carId);
  if (token !== ghostLoadToken) {
    disposeObject3D(loadedRig.root);
    return;
  }
  ghostRig = loadedRig;
  ghostRig.optimizeStaticChassis();
  if (ghostRecord.paintHex && ghostRig.setBodyColor) ghostRig.setBodyColor(ghostRecord.paintHex);
  setRigOpacity(ghostRig, 0.42);
  ghostRig.root.visible = ghostEnabled;
  scene.add(ghostRig.root);
}

function updateGhostCar() {
  if (!ghostRig || !ghostRecord || !ghostEnabled || splitScreen || !stageRunning) {
    if (ghostRig) ghostRig.root.visible = false;
    return;
  }
  const pose = sampleGhost(ghostRecord, stageClock);
  if (!pose) return;
  ghostRig.root.visible = true;
  ghostRig.root.position.set(pose.x, pose.y, pose.z);
  ghostRig.root.rotation.y = pose.yaw;
  ghostRig.setSteerAngle(THREE.MathUtils.radToDeg(pose.steerRad));
  ghostRig.updateDrawInstances();
}

function finishGhostRun() {
  if (splitScreen || !track.getProgress) return;
  const samples = stopGhostRecording(ghostRecorder);
  const result = saveGhostIfBest(track.stage?.id || trackId, stageClock, players[0].carId, players[0].paintHex, samples);
  const banner = document.getElementById('record-banner');
  if (result.saved && banner) {
    banner.hidden = false;
    banner.textContent = result.delta > 0 ? `NEW RECORD! (-${result.delta.toFixed(2)}s)` : 'NEW RECORD!';
    recordBannerTimer = 3;
  }
  refreshGhostForTrack();
}

function bindSlider(id, labelId, key, digits) {
  const el = document.getElementById(id);
  el.addEventListener('input', () => {
    for (const player of players) {
      player.tuning[key] = Number(el.value);
      setVehicleTuning(player.vehicle, player.tuning);
      if (key === 'rideHeightOffset') player.carRig.setRideHeight(player.tuning.rideHeightOffset);
      persistPlayer(player);
    }
    document.getElementById(labelId).textContent = Number(el.value).toFixed(digits);
  });
}

function nextLivery(player) {
  if (player.carId === 'evoVI') {
    if (player.livery === 'rally') return 'tme';
    if (player.livery === 'tme') return 'clean';
    return 'rally';
  }
  if (player.carId === 'grYarisRally1') {
    const order = ['dmgmori', 'redwhite', 'black', 'silver', 'clean'];
    return order[(order.indexOf(player.livery) + 1) % order.length];
  }
  if (player.carId === 'amgGtTrack') {
    const order = ['track55', 'petronas', 'magma', 'clean'];
    return order[(order.indexOf(player.livery) + 1) % order.length];
  }
  return player.livery === 'rally' ? 'clean' : 'rally';
}

function toggleLivery(player, buttonId) {
  player.livery = nextLivery(player);
  player.carRig.setLivery(player.livery);
  syncYarisSideAero(player);
  if (player.carRig.setSideAero) player.carRig.setSideAero(player.sideAero || 'pod');
  document.getElementById(buttonId).textContent = liveryLabel(player);
  refreshExtraControls();
}

function liveryLabel(player) {
  if (player.carId === 'caymanGT4') return player.livery === 'rally' ? 'Beckenbauer #12' : 'Clean Factory';
  if (player.carId === 'skylineR32') return player.livery === 'rally' ? 'Calsonic #12 Gr.A' : 'Factory / Nismo';
  if (player.carId === 'evoVI') return player.livery === 'tme' ? 'Tommi Makinen' : player.livery === 'rally' ? 'Rally' : 'Clean';
  if (player.carId === 'grYarisRally1') {
    return { dmgmori: 'DMG MORI', redwhite: 'Red/White GR', black: 'Matte Black', silver: 'Finland Silver #69', clean: 'Custom Paint' }[player.livery] || 'DMG MORI';
  }
  if (player.carId === 'lanciaStratos') return player.livery === 'rally' ? 'Alitalia #1' : 'Clean';
  if (player.carId === 'amgGtTrack') {
    return { track55: 'Silver Magno #55', petronas: 'Stealth Teal', magma: 'Magma Beam', clean: 'Custom Paint' }[player.livery] || 'Silver Magno #55';
  }
  if (player.carId === 'audiQuattroS1') return player.livery === 'rally' ? 'HB Röhrl #5' : 'Clean';
  return player.livery === 'rally' ? 'Rally' : 'Clean';
}

function refreshExtraControls() {
  for (const player of players) {
    const row = document.getElementById(player.slot === 1 ? 'p1-extra' : 'p2-extra');
    if (!row) continue;
    const show = ['grYarisRally1', 'audiQuattroS1', 'lanciaStratos', 'amgGtTrack'].includes(player.carId) && (player.slot === 1 || splitScreen);
    row.hidden = !show;
    const wing = row.querySelector('[data-extra="wing"]');
    const aero = row.querySelector('[data-extra="aero"]');
    const pod = row.querySelector('[data-extra="pod"]');
    const wingLabel = ({
      grYarisRally1: { loop: 'Loop Wing', none: 'Wing Off' },
      lanciaStratos: { roof: 'Roof Wing', none: 'Wing Off' },
      amgGtTrack: { track: 'Track Bi-Plane', gt3: 'GT3 Swan-Neck', clean: 'Clean' },
      audiQuattroS1: { e2: 'S1 E2', e1: 'S1 E1', lip: 'Road Lip' },
    }[player.carId] || {})[player.spoiler] || 'Wing';
    if (wing) wing.textContent = wingLabel;
    if (aero) {
      aero.hidden = typeof player.carRig.setSideAero !== 'function';
      aero.textContent = player.sideAero === 'hex' ? 'Hex Vent' : '3D Pod';
    }
    if (pod) {
      pod.hidden = typeof player.carRig.setLightPod !== 'function';
      const podLabel = player.carId === 'amgGtTrack' ? 'Canards' : player.carId === 'lanciaStratos' ? 'Carello' : player.carId === 'audiQuattroS1' ? 'Hella Pod' : 'LED Pod';
      pod.textContent = player.lightPod ? `${podLabel} ON` : `${podLabel} OFF`;
    }
  }
}

function refreshSkylineControls() {
  for (const player of players) {
    const row = document.getElementById(player.slot === 1 ? 'p1-skyline' : 'p2-skyline');
    if (!row) continue;
    const show = player.carId === 'skylineR32' && (player.slot === 1 || splitScreen);
    row.hidden = !show;
    row.querySelectorAll('[data-r32-wing]').forEach((button) => {
      button.classList.toggle('active', button.dataset.r32Wing === (player.spoiler || 'nismo'));
    });
    const lip = row.querySelector('[data-hood-lip]');
    if (lip) {
      lip.classList.toggle('active', !!player.lightPod);
      lip.textContent = player.lightPod ? 'Nismo Hood Lip ON' : 'Nismo Hood Lip OFF';
    }
    const liveryButton = document.getElementById(player.slot === 1 ? 'p1-livery' : 'p2-livery');
    if (liveryButton && player.carId === 'skylineR32') liveryButton.textContent = liveryLabel(player);
  }
}

function refreshCaymanControls() {
  for (const player of players) {
    const row = document.getElementById(player.slot === 1 ? 'p1-cayman' : 'p2-cayman');
    if (!row) continue;
    const show = player.carId === 'caymanGT4' && (player.slot === 1 || splitScreen);
    row.hidden = !show;
    row.querySelectorAll('[data-wing]').forEach((button) => {
      button.classList.toggle('active', button.dataset.wing === (player.spoiler || 'gt4'));
    });
    const caliper = row.querySelector('[data-caliper]');
    if (caliper) {
      const labels = ['PCCB Yellow', 'Guards Red', 'Satin Black'];
      caliper.textContent = labels[player.caliperMode || 0];
    }
    const liveryButton = document.getElementById(player.slot === 1 ? 'p1-livery' : 'p2-livery');
    if (liveryButton) liveryButton.textContent = liveryLabel(player);
  }
}

function applyPreset(name) {
  const preset = cloneTuning(name);
  for (const player of players) {
    player.preset = name;
    player.tuning = tuningForCar(player.carId, name);
    setVehicleTuning(player.vehicle, player.tuning);
    player.carRig.setRideHeight(player.tuning.rideHeightOffset);
  }
  syncTuningPanel(players[0].tuning);
}

function updateHud(dt) {
  frames += 1;
  fpsTimer += dt;
  if (fpsTimer >= 0.25) {
    fps = frames / fpsTimer;
    frames = 0;
    fpsTimer = 0;
  }
  const telemetry = players[0].telemetry;
  document.getElementById('hud-speed').textContent = String(Math.round(telemetry.speedKmh));
  document.getElementById('hud-gear').textContent = String(telemetry.gear);
  document.getElementById('hud-rpm').textContent = String(Math.round(telemetry.rpm));
  document.getElementById('hud-rpm-fill').style.width = `${Math.min(100, (telemetry.rpm / (players[0].vehicle.spec.redlineRpm || 7500)) * 100)}%`;
  document.getElementById('hud-surface').textContent = telemetry.surfaceId;
  document.getElementById('hud-drift').textContent = `drift ${telemetry.slipAngleDeg.toFixed(0)}°`;
  document.getElementById('gutter-hook').classList.toggle('active', telemetry.gutterHooked);
  writeDriftHud(players[0], 'drift-score', 'drift-popup');

  const stats = readRenderStats(renderer);
  document.getElementById('dbg-fps').textContent = fps.toFixed(0);
  document.getElementById('dbg-ms').textContent = (dt * 1000).toFixed(1);
  document.getElementById('dbg-res').textContent = `${stats.width}x${stats.height}${splitScreen ? ' · 2P' : ''}`;
  document.getElementById('dbg-draws').textContent = String(stats.drawCalls);
  document.getElementById('dbg-tris').textContent = String(stats.triangles);
  document.getElementById('dbg-slip').textContent = `${telemetry.slipAngleDeg.toFixed(1)}°`;
  document.getElementById('dbg-car').textContent = garageOpen
    ? `garage ${players[garageSlot - 1].carId}`
    : splitScreen
      ? `${players[0].carId} / ${players[1].carId}`
      : players[0].carId;
  document.getElementById('dbg-geo').textContent = String(renderer.info.memory.geometries);
  document.getElementById('dbg-tex').textContent = String(renderer.info.memory.textures);
  if (splitScreen) {
    writeSplitHud(players[0]);
    writeSplitHud(players[1]);
  }
}

function qaInput(input = {}) {
  return {
    steer: Number(input.steer) || 0,
    throttle: Number(input.throttle) || 0,
    brake: Number(input.brake) || 0,
    handbrake: Number(input.handbrake) || 0,
    source: 'QA',
  };
}

function installQaHook() {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('qa') && !import.meta.env.DEV) return;
  window.__RALLY_QA__ = {
    stepPhysics(seconds, input = {}) {
      const step = 1 / RENDER_CONFIG.physicsHz;
      const steps = Math.max(0, Math.round(Number(seconds) / step));
      const packet = qaInput(input);
      const live = activePlayers();
      for (let i = 0; i < steps; i += 1) {
        for (const player of live) {
          player.input = packet;
          player.telemetry = stepPhysics(player.vehicle, player.input, track, step);
          updatePlayerJuice(player, step);
        }
        updateStageHud(step);
      }
      for (const player of live) {
        syncCar(player, step);
        updateChaseCamera(player.cameraController, player.telemetry, step);
      }
      return this.getTelemetry();
    },
    getTelemetry() {
      const player = players[0];
      const progress = track.getProgress ? track.getProgress(player.vehicle.pos) : null;
      return {
        speedKmh: player.telemetry?.speedKmh ?? 0,
        slipAngleDeg: player.telemetry?.slipAngleDeg ?? 0,
        stageClock,
        stageRunning,
        stageFinished,
        lapCount: lapTracker.lapCount,
        sector: lapTracker.sector,
        highestSectorPassed: lapTracker.highestSectorPassed,
        bestLapSec: lapTracker.bestLapSec,
        progress,
        driftScore: player.driftScore?.totalScore ?? 0,
        driftActive: player.driftScore?.activePoints ?? 0,
        ghostSamples: ghostRecorder?.samples?.length ?? ghostRecorder?.frames?.length ?? 0,
        trackId,
        carId: player.carId,
        yaw: player.vehicle.yaw,
      };
    },
    getMemory() {
      return {
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      };
    },
    switchTrack(nextId) {
      switchTrack(nextId, true);
      return this.getTelemetry();
    },
    setSplitScreen(on) {
      setSplitScreen(!!on);
      return this.getRenderState();
    },
    setQuality(next) {
      setQuality(next);
      return this.getRenderState();
    },
    setGarage(on) {
      setGarageOpen(!!on);
      return this.getMemory();
    },
    setGarageTheme(theme) {
      garage.setTheme(theme);
      return garage.getMood();
    },
    getRenderState() {
      return {
        drawCalls: readRenderStats(renderer).drawCalls,
        splitScreen,
        quality,
        shadowAutoUpdate: renderer.shadowMap.autoUpdate,
        shadowNeedsUpdate: renderer.shadowMap.needsUpdate,
        far: players[0].cameraController.camera.far,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        trackId,
        carId: players[0].carId,
        garageOpen,
      };
    },
    async swapCar(carId) {
      await swapCar(players[0], carId);
      return this.getMemory();
    },
    runPhysicsSuite() {
      return runPhysicsSuite();
    },
    getLapState() {
      return { ...lapTracker };
    },
    driveStage(maxSeconds = 420) {
      const step = 1 / RENDER_CONFIG.physicsHz;
      const limit = Math.round(maxSeconds / step);
      const player = players[0];
      for (let i = 0; i < limit && !stageFinished; i += 1) {
        const progress = track.getProgress(player.vehicle.pos);
        let err = (progress.headingYaw ?? player.vehicle.yaw) - player.vehicle.yaw;
        while (err > Math.PI) err -= Math.PI * 2;
        while (err < -Math.PI) err += Math.PI * 2;
        const steer = THREE.MathUtils.clamp(err * 1.5 - (progress.lateralOffset || 0) * 0.12, -1, 1);
        const speed = player.telemetry?.speedKmh ?? 0;
        const packet = qaInput({
          steer,
          throttle: speed > 48 ? 0.25 : 1,
          brake: speed > 72 ? 0.28 : 0,
        });
        player.input = packet;
        player.telemetry = stepPhysics(player.vehicle, player.input, track, step);
        updatePlayerJuice(player, step);
        updateStageHud(step);
      }
      syncCar(player, step);
      updateChaseCamera(player.cameraController, player.telemetry, step);
      return this.getTelemetry();
    },
  };
}

installQaHook();
