import { CAR_PHYSICS_OVERRIDES, cloneTuning } from '../config/constants.js';

export const GARAGE_KEY = 'rally_touge_garage_v1';

const ENGINE_POWER = [1, 1.06, 1.12, 1.18];
const WEIGHT_DROP = [0, 45, 90, 140];
const BRAKE_GAIN = [1, 1.1, 1.2, 1.3];
const TIRE_GRIP = [1, 1.05, 1.1, 1.15];

const DEFAULT_SPOILER = {
  impreza555: 'grpa',
  evoVI: 'biplane',
  ae86Trueno: 'oem',
  rx7FD3S: 'spec99',
  caymanGT4: 'gt4',
  skylineR32: 'nismo',
  grYarisRally1: 'loop',
  lanciaStratos: 'roof',
  amgGtTrack: 'track',
  audiQuattroS1: 'e2',
};

function clampTier(value) {
  const tier = Number(value);
  if (!Number.isFinite(tier)) return 0;
  return Math.max(0, Math.min(3, Math.round(tier)));
}

export function defaultProfile(carId) {
  return {
    carId,
    paintHex: undefined,
    livery: carId === 'skylineR32' ? 'clean' : carId === 'grYarisRally1' ? 'dmgmori' : carId === 'amgGtTrack' ? 'track55' : 'rally',
    tireSetup: 'gravel',
    spoiler: DEFAULT_SPOILER[carId],
    caliperMode: 0,
    carbonHood: false,
    headlightMode: 'up',
    upgrades: { engineTier: 0, weightTier: 0, brakesTier: 0, tiresTier: 0 },
    tuning: cloneTuning('rally'),
  };
}

function normalizeProfile(carId, raw) {
  const base = defaultProfile(carId);
  const src = raw && typeof raw === 'object' ? raw : {};
  const upgrades = src.upgrades && typeof src.upgrades === 'object' ? src.upgrades : {};
  const tuning = src.tuning && typeof src.tuning === 'object' ? { ...base.tuning, ...src.tuning } : base.tuning;
  return {
    carId,
    paintHex: typeof src.paintHex === 'string' ? src.paintHex : undefined,
    livery: typeof src.livery === 'string' && src.livery ? src.livery : base.livery,
    tireSetup: ['tarmac', 'gravel', 'snow'].includes(src.tireSetup) ? src.tireSetup : base.tireSetup,
    spoiler: typeof src.spoiler === 'string' ? (src.spoiler === 'grpA' ? 'grpa' : src.spoiler) : base.spoiler,
    caliperMode: Number.isFinite(Number(src.caliperMode)) ? Number(src.caliperMode) : 0,
    carbonHood: !!src.carbonHood,
    headlightMode: ['up', 'sleepy', 'down'].includes(src.headlightMode) ? src.headlightMode : 'up',
    upgrades: {
      engineTier: clampTier(upgrades.engineTier),
      weightTier: clampTier(upgrades.weightTier),
      brakesTier: clampTier(upgrades.brakesTier),
      tiresTier: clampTier(upgrades.tiresTier),
    },
    tuning,
  };
}

function readStore() {
  try {
    const raw = localStorage.getItem(GARAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store) {
  localStorage.setItem(GARAGE_KEY, JSON.stringify(store));
}

export function hasProfile(carId) {
  const store = readStore();
  return !!store[carId];
}

export function getProfile(carId) {
  const store = readStore();
  return normalizeProfile(carId, store[carId]);
}

export function getSelection() {
  const store = readStore();
  const selected = store.selected && typeof store.selected === 'object' ? store.selected : {};
  return {
    p1: typeof selected.p1 === 'string' ? selected.p1 : 'impreza555',
    p2: typeof selected.p2 === 'string' ? selected.p2 : 'rx7FD3S',
  };
}

export function saveSelection(p1, p2) {
  const store = readStore();
  store.selected = { p1, p2 };
  writeStore(store);
}

export function saveProfile(carId, patch) {
  const store = readStore();
  const current = normalizeProfile(carId, store[carId]);
  const next = normalizeProfile(carId, {
    ...current,
    ...patch,
    upgrades: { ...current.upgrades, ...(patch?.upgrades || {}) },
    tuning: { ...current.tuning, ...(patch?.tuning || {}) },
  });
  store[carId] = next;
  writeStore(store);
  return next;
}

export function resetProfile(carId) {
  const store = readStore();
  delete store[carId];
  writeStore(store);
  return defaultProfile(carId);
}

export function computeEffectivePhysics(baseSpec, profile) {
  const spec = { ...baseSpec };
  const upgrades = profile?.upgrades || {};
  const engineTier = clampTier(upgrades.engineTier);
  const weightTier = clampTier(upgrades.weightTier);
  const brakesTier = clampTier(upgrades.brakesTier);
  const tiresTier = clampTier(upgrades.tiresTier);
  const power = ENGINE_POWER[engineTier];
  spec.powerHp = baseSpec.powerHp * power;
  spec.torqueNm = baseSpec.torqueNm * power;
  spec.massKg = Math.max(780, baseSpec.massKg - WEIGHT_DROP[weightTier]);
  spec.yawInertia = baseSpec.yawInertia * (spec.massKg / baseSpec.massKg);
  spec.brakeForceN = baseSpec.brakeForceN * BRAKE_GAIN[brakesTier];
  spec.handbrakeForceN = baseSpec.handbrakeForceN * BRAKE_GAIN[brakesTier];
  spec.gripScale = TIRE_GRIP[tiresTier] * (baseSpec.aeroGrip || 1);
  spec.revResponse = 1 + engineTier * 0.06;
  if (spec.shiftUpRpm) spec.shiftUpRpm = baseSpec.shiftUpRpm + engineTier * 120;
  if (spec.redlineRpm) spec.redlineRpm = baseSpec.redlineRpm + engineTier * 80;
  return spec;
}

export function effectiveSpecFor(carId, profile) {
  const base = CAR_PHYSICS_OVERRIDES[carId] || CAR_PHYSICS_OVERRIDES.impreza555;
  return computeEffectivePhysics(base, profile || defaultProfile(carId));
}
