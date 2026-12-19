import * as THREE from 'three';
import { CAR_PHYSICS_OVERRIDES, cloneTuning, RENDER_CONFIG } from './config/constants.js';
import {
  applyLightingMode,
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
import { listCarIds, loadCar } from './cars/carFactory.js';
import { createProvingGround } from './tracks/provingGround.js';
import { loadStage } from './tracks/trackLoader.js';
import harunaDownhill from './tracks/data/haruna_downhill.json';
import fafeGravel from './tracks/data/fafe_gravel.json';
import {
  battleSpawns,
  createBattleState,
  setRigOpacity,
  startBattle,
  stopBattle,
  updateBattle,
} from './modes/battleModes.js';

const shell = document.getElementById('viewport-shell');
const renderer = createRenderer(shell);
const { scene, lights } = createSceneBundle(renderer);
let track = createProvingGround();
scene.add(track.group);
let trackId = 'proving';
let stageClock = 0;
let stageRunning = false;
let stageFinished = false;
const STAGES = {
  proving: null,
  haruna_downhill: harunaDownhill,
  fafe_gravel: fafeGravel,
};

const effects = createEffects();
scene.add(effects.group);

const carIds = listCarIds();
let splitScreen = false;
let night = false;
let spawnName = 'skidpad';
const battle = createBattleState();
const players = [createPlayer(1, 'impreza555'), createPlayer(2, 'rx7FD3S')];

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
  const tuning = tuningForCar(carId, 'rally');
  const vehicle = createVehicle(carId, tuning);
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
    livery: 'rally',
    tires: 'gravel',
    lightPod: true,
    preset: 'rally',
    headlightMode: 'up',
    carbonHood: false,
    paintHex: null,
    prevGear: 1,
    prevGutter: false,
    prevAirborne: false,
    prevWall: 0,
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
  }[id] || id;
}

function tuningForCar(carId, presetName) {
  const tuning = cloneTuning(presetName);
  const spec = CAR_PHYSICS_OVERRIDES[carId];
  if (!spec) return tuning;
  if (spec.centerDiffRearBias != null) tuning.centerDiffRearBias = spec.centerDiffRearBias;
  if (spec.maxSteerDeg != null && (spec.centerDiffRearBias ?? 0) >= 0.95) tuning.maxSteerDeg = spec.maxSteerDeg;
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
  const live = activePlayers();
  for (const player of live) player.input = poll(player.slot, splitScreen);

  accumulator += dt;
  const step = 1 / RENDER_CONFIG.physicsHz;
  while (accumulator >= step) {
    for (const player of live) {
      player.telemetry = stepPhysics(player.vehicle, player.input, track, step);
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
  followSplitShadow(lights, live.map((player) => player.carRig.root.position), splitScreen);
  effects.update(live.map((player) => player.telemetry), dt);
  rtcHost.tick();
  for (const player of live) pushPhoneFeedback(player);

  const views = splitScreen
    ? createDefaultViews(players[0].cameraController.camera, players[1].cameraController.camera)
    : createDefaultViews(players[0].cameraController.camera);
  renderSplitScreen(scene, views, (_view, index) => applyGhostView(index));
  layoutSplitHud();
  renderBattleUi();
  updateStageHud(dt);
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
}

function handleHotkeys() {
  if (consumeKey('F2')) setSplitScreen(!splitScreen);
  if (consumeKey('Tab')) swapCar(players[0], nextCarId(players[0].carId));
  if (consumeKey('KeyN')) {
    night = !night;
    applyLightingMode(scene, renderer, lights, night);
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
    for (const player of activePlayers()) cycleCameraMode(player.cameraController);
  }
  if (consumeKey('KeyL')) {
    for (const player of activePlayers()) {
      player.livery = player.livery === 'rally' ? 'clean' : 'rally';
      player.carRig.setLivery(player.livery);
      const button = document.getElementById(player.slot === 1 ? 'p1-livery' : 'p2-livery');
      if (button) button.textContent = player.livery === 'rally' ? 'Rally' : 'Clean';
    }
  }
  if (consumeKey('KeyT')) {
    for (const player of activePlayers()) {
      player.tires = player.tires === 'gravel' ? 'tarmac' : player.tires === 'tarmac' ? 'snow' : 'gravel';
      player.carRig.setTireSetup(player.tires);
    }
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

function swapCar(player, carId) {
  scene.remove(player.carRig.root);
  player.carId = carId;
  player.paintHex = null;
  player.spoiler = 'gt4';
  player.caliperMode = 0;
  player.carRig = loadCar(carId);
  scene.add(player.carRig.root);
  player.carRig.optimizeStaticChassis();
  player.tuning = tuningForCar(carId, player.preset || 'rally');
  player.vehicle = createVehicle(carId, player.tuning);
  resetVehicle(player.vehicle, spawnFor(player.slot, track.spawns[spawnName]));
  player.telemetry = stepPhysics(player.vehicle, player.input, track, 0);
  applyPlayerVisuals(player);
  player.carRig.root.visible = player.slot === 1 || splitScreen;
  const select = document.getElementById(player.slot === 1 ? 'p1-car' : 'p2-car');
  if (select) select.value = carId;
  syncTuningPanel(players[0].tuning);
  refreshPopupControls();
}

function applyPlayerVisuals(player) {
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
  if (player.carRig.setSpoiler && player.carId === 'caymanGT4') player.carRig.setSpoiler(player.spoiler || 'gt4');
  if (player.carRig.setCaliperMode) player.carRig.setCaliperMode(player.caliperMode || 0);
  player.carRig.setRideHeight(player.tuning.rideHeightOffset);
  player.carRig.setNightBeams(night);
  refreshPopupControls();
}

function resetPlayers(name) {
  spawnName = track.spawns[name] ? name : 'start';
  stageClock = 0;
  stageRunning = false;
  stageFinished = false;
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

function switchTrack(nextId) {
  if (!STAGES.hasOwnProperty(nextId) || nextId === trackId) return;
  scene.remove(track.group);
  track.dispose?.();
  trackId = nextId;
  track = nextId === 'proving' ? createProvingGround() : loadStage(STAGES[nextId]);
  scene.add(track.group);
  spawnName = track.spawns.start ? 'start' : 'skidpad';
  const wantNight = !!track.stage?.defaultNight;
  if (wantNight !== night) {
    night = wantNight;
    applyLightingMode(scene, renderer, lights, night);
  }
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
  const select = document.getElementById('track-select');
  if (select) select.value = trackId;
  refreshPopupControls();
}

function updateStageHud(dt) {
  const pill = document.getElementById('stage-pill');
  const note = document.getElementById('pacenote');
  const finish = document.getElementById('finish-banner');
  if (!pill || !note || !finish) return;
  const pointToPoint = !!track.getProgress && track.stage && !track.stage.loop;
  pill.hidden = !pointToPoint;
  note.hidden = true;
  if (!pointToPoint) {
    finish.hidden = true;
    return;
  }
  const progress = track.getProgress(players[0].vehicle.pos);
  if (!stageFinished && players[0].telemetry.speedKmh > 8) stageRunning = true;
  if (stageRunning && !stageFinished) stageClock += dt;
  if (!stageFinished && progress.sMeters >= track.finishLineS) {
    stageFinished = true;
    stageRunning = false;
  }
  const pct = Math.round(progress.progress01 * 100);
  document.getElementById('stage-progress').textContent = `${pct}% · ${(progress.sMeters / 1000).toFixed(2)} km`;
  document.getElementById('stage-timer').textContent = formatStageTime(stageClock);
  const next = progress.nextCorner;
  if (next && !stageFinished) {
    const remain = Math.max(0, Math.round((next.turnInS ?? next.sMeters) - progress.sMeters));
    if (progress.sMeters >= next.sMeters - 4 && remain <= 140) {
      note.hidden = false;
      note.textContent = `${next.label} · ${remain}m`;
    }
  }
  finish.hidden = !stageFinished;
  if (stageFinished) finish.textContent = `Finish ${formatStageTime(stageClock)}`;
}

function formatStageTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

function setSplitScreen(on) {
  splitScreen = on;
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
  document.getElementById('hud').style.display = on ? 'none' : '';
  document.getElementById('hud-p1').style.display = on ? 'block' : 'none';
  document.getElementById('hud-p2').style.display = on ? 'block' : 'none';
  document.getElementById('split-divider').style.display = on ? 'block' : 'none';
  document.body.classList.toggle('split-mode', on);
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
    ? battleSpawns(battle.leadSlot, base)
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
  if (!splitScreen) return;
  const rect = renderer.domElement.getBoundingClientRect();
  const divider = document.getElementById('split-divider');
  divider.style.left = `${rect.left}px`;
  divider.style.width = `${rect.width}px`;
  divider.style.top = `${rect.top + rect.height / 2 - 1}px`;
  const p1 = document.getElementById('hud-p1');
  const p2 = document.getElementById('hud-p2');
  p1.style.top = `${rect.top + 12}px`;
  p1.style.right = `${window.innerWidth - rect.right + 12}px`;
  p1.style.left = 'auto';
  p2.style.bottom = `${window.innerHeight - rect.bottom + 12}px`;
  p2.style.right = `${window.innerWidth - rect.right + 12}px`;
  p2.style.left = 'auto';
  p2.style.top = 'auto';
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
}

function pushPhoneFeedback(player) {
  const telemetry = player.telemetry;
  rtcHost.sendTelemetry(player.slot, {
    t: 'tel',
    slot: player.slot,
    speedKmh: telemetry.speedKmh,
    rpm: telemetry.rpm,
    maxRpm: 8200,
    gear: telemetry.gear,
    slipDeg: telemetry.slipAngleDeg,
    surfaceId: telemetry.surfaceId,
    gutterHooked: telemetry.gutterHooked,
    isDrifting: telemetry.isDrifting,
  });
  if (telemetry.gutterHooked && !player.prevGutter) rtcHost.sendHaptic(player.slot, 'gutter_enter', 0.85);
  if (telemetry.wallHitImpulse > 1.2 && player.prevWall <= 1.2) {
    rtcHost.sendHaptic(player.slot, 'wall_hit', Math.min(1, telemetry.wallHitImpulse / 12));
  }
  if (telemetry.gear !== player.prevGear) rtcHost.sendHaptic(player.slot, 'gear_shift', 0.55);
  if (player.prevAirborne && !telemetry.airborne) rtcHost.sendHaptic(player.slot, 'jump_land', 0.8);
  player.prevGutter = telemetry.gutterHooked;
  player.prevWall = telemetry.wallHitImpulse;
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

function bindUi() {
  const modal = document.getElementById('pair-modal');
  document.getElementById('connect-phone').addEventListener('click', async () => {
    modal.classList.add('open');
    if (!rtcHost.status().roomCode) await rtcHost.start();
    await rtcHost.renderQr(document.getElementById('pair-qr'));
  });
  document.getElementById('pair-close').addEventListener('click', () => modal.classList.remove('open'));
  document.getElementById('split-toggle').addEventListener('click', () => setSplitScreen(!splitScreen));
  document.getElementById('track-select').addEventListener('change', (event) => switchTrack(event.target.value));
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
    });
  });
  document.querySelectorAll('[data-caliper]').forEach((button) => {
    button.addEventListener('click', () => {
      const player = players[Number(button.dataset.slot) - 1];
      if (!player.carRig.setCaliperMode) return;
      player.caliperMode = ((player.caliperMode || 0) + 1) % 3;
      player.carRig.setCaliperMode(player.caliperMode);
      refreshCaymanControls();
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
}

function bindSlider(id, labelId, key, digits) {
  const el = document.getElementById(id);
  el.addEventListener('input', () => {
    for (const player of players) {
      player.tuning[key] = Number(el.value);
      setVehicleTuning(player.vehicle, player.tuning);
      if (key === 'rideHeightOffset') player.carRig.setRideHeight(player.tuning.rideHeightOffset);
    }
    document.getElementById(labelId).textContent = Number(el.value).toFixed(digits);
  });
}

function toggleLivery(player, buttonId) {
  player.livery = player.livery === 'rally' ? 'clean' : 'rally';
  player.carRig.setLivery(player.livery);
  document.getElementById(buttonId).textContent = liveryLabel(player);
}

function liveryLabel(player) {
  if (player.carId === 'caymanGT4') return player.livery === 'rally' ? 'Beckenbauer #12' : 'Clean Factory';
  return player.livery === 'rally' ? 'Rally' : 'Clean';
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

  const stats = readRenderStats(renderer);
  document.getElementById('dbg-fps').textContent = fps.toFixed(0);
  document.getElementById('dbg-ms').textContent = (dt * 1000).toFixed(1);
  document.getElementById('dbg-res').textContent = `${stats.width}x${stats.height}${splitScreen ? ' · 2P' : ''}`;
  document.getElementById('dbg-draws').textContent = String(stats.drawCalls);
  document.getElementById('dbg-tris').textContent = String(stats.triangles);
  document.getElementById('dbg-slip').textContent = `${telemetry.slipAngleDeg.toFixed(1)}°`;
  document.getElementById('dbg-car').textContent = splitScreen
    ? `${players[0].carId} / ${players[1].carId}`
    : players[0].carId;
  if (splitScreen) {
    writeSplitHud(players[0]);
    writeSplitHud(players[1]);
  }
}
