export const RENDER_CONFIG = {
  width: 1920,
  height: 1080,
  pixelRatio: 1,
  splitHeight: 540,
  shadowMapSize: 1024,
  shadowFrustum: 24,
  shadowFrustumSplit: 36,
  maxDeltaSec: 0.05,
  physicsHz: 120,
};

export const SURFACES = {
  tarmac: {
    id: 'tarmac',
    grip: 1.18,
    peakSlipDeg: 7.5,
    slideGrip: 0.92,
    rollingResistance: 0.014,
    drag: 0.00042,
    dustColor: 0xdde4ee,
    skidColor: 0x1a1a1a,
    rumble: 0.04,
  },
  gravel: {
    id: 'gravel',
    grip: 0.74,
    peakSlipDeg: 12.5,
    slideGrip: 0.68,
    rollingResistance: 0.032,
    drag: 0.0007,
    dustColor: 0xb08958,
    skidColor: 0x6b4e2e,
    rumble: 0.22,
  },
  snow: {
    id: 'snow',
    grip: 0.48,
    peakSlipDeg: 10.0,
    slideGrip: 0.42,
    rollingResistance: 0.028,
    drag: 0.00062,
    dustColor: 0xf4f7fb,
    skidColor: 0xc5d0dc,
    rumble: 0.1,
  },
  gutter: {
    id: 'gutter',
    grip: 1.05,
    peakSlipDeg: 6.0,
    slideGrip: 1.12,
    rollingResistance: 0.02,
    drag: 0.0005,
    dustColor: 0xcfd6de,
    skidColor: 0x2a2a2a,
    rumble: 0.16,
    hookMinKmh: 25,
    hookForce: 18.5,
  },
};

export const DEFAULT_TUNING = {
  rally: {
    centerDiffRearBias: 0.55,
    driftAssist: 0.32,
    maxSteerDeg: 32,
    rideHeightOffset: 0.0,
    springStiffness: 1.0,
    brakeBiasFront: 0.62,
    finalDrive: 1.0,
  },
  tougeDrift: {
    centerDiffRearBias: 0.8,
    driftAssist: 0.58,
    maxSteerDeg: 44,
    rideHeightOffset: -0.02,
    springStiffness: 1.18,
    brakeBiasFront: 0.56,
    finalDrive: 1.08,
  },
};

export const CAR_PHYSICS_OVERRIDES = {
  impreza555: {
    id: 'impreza555',
    massKg: 1230,
    yawInertia: 2140,
    wheelbase: 2.52,
    trackFront: 1.465,
    trackRear: 1.455,
    cgHeight: 0.46,
    wheelRadius: 0.322,
    powerHp: 300,
    torqueNm: 470,
    drivetrain: 'AWD',
    maxSteerDeg: 34,
    brakeForceN: 14200,
    handbrakeForceN: 7800,
    dragCoeff: 0.34,
  },
  evoVI: {
    id: 'evoVI',
    massKg: 1230,
    yawInertia: 2280,
    wheelbase: 2.51,
    trackFront: 1.51,
    trackRear: 1.505,
    cgHeight: 0.47,
    wheelRadius: 0.326,
    powerHp: 300,
    torqueNm: 510,
    drivetrain: 'AWD',
    maxSteerDeg: 33,
    brakeForceN: 14600,
    handbrakeForceN: 8000,
    dragCoeff: 0.35,
  },
};

export const INPUT_LIMITS = {
  steerDeadzone: 0.04,
  gamepadDeadzone: 0.12,
};

export function cloneTuning(presetName = 'rally') {
  const src = DEFAULT_TUNING[presetName] || DEFAULT_TUNING.rally;
  return { ...src };
}
