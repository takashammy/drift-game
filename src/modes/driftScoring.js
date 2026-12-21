const TRANSITION_COOLDOWN_SEC = 0.45;
const TRANSITION_MIN_SLIP_DEG = 15;

export function createDriftScore() {
  return {
    totalScore: 0,
    activePoints: 0,
    multiplier: 1,
    comboTimeLeft: 0,
    gutterBonusActive: false,
    proximityBonusActive: false,
    lastBankedPopup: null,
    drifting: false,
    lastSlipSign: 0,
    slipHoldSec: 0,
  };
}

export function updateDriftScore(state, telemetry, dt, guardrailDistance) {
  if (state.lastBankedPopup) {
    state.lastBankedPopup.ttl -= dt;
    if (state.lastBankedPopup.ttl <= 0) state.lastBankedPopup = null;
  }

  if ((telemetry.wallHitImpulse || 0) > 5) {
    state.activePoints = 0;
    state.multiplier = 1;
    state.comboTimeLeft = 0;
    state.drifting = false;
    state.gutterBonusActive = false;
    state.proximityBonusActive = false;
    state.slipHoldSec = 0;
    state.lastSlipSign = 0;
    return state;
  }

  const slip = Math.abs(telemetry.slipAngleDeg || 0);
  const drifting = !telemetry.airborne && telemetry.speedKmh > 28 && slip > 13;
  state.gutterBonusActive = drifting && !!telemetry.gutterHooked;
  state.proximityBonusActive = drifting && guardrailDistance <= 1.6;

  if (drifting) {
    const slipSign = Math.sign(telemetry.slipAngleDeg) || 1;
    if (!state.drifting && state.comboTimeLeft > 0) {
      if (state.slipHoldSec >= TRANSITION_COOLDOWN_SEC || state.lastSlipSign === 0) {
        state.multiplier = Math.min(5, state.multiplier + 0.5);
      }
      state.slipHoldSec = 0;
    } else if (!state.drifting && state.comboTimeLeft <= 0 && state.activePoints <= 0) {
      state.multiplier = 1;
      state.slipHoldSec = 0;
    }
    if (state.drifting && state.lastSlipSign && slipSign !== state.lastSlipSign) {
      // Prevent rapid left-right wiggle exploits: require a sustained drift hold + >=15 deg angle
      if (state.slipHoldSec >= TRANSITION_COOLDOWN_SEC && slip >= TRANSITION_MIN_SLIP_DEG) {
        state.multiplier = Math.min(5, state.multiplier + 0.5);
        state.comboTimeLeft = 1.8;
        state.slipHoldSec = 0;
      }
    } else {
      state.slipHoldSec += dt;
    }
    state.lastSlipSign = slipSign;
    state.drifting = true;
    state.comboTimeLeft = 1.8;
    let bonus = 1;
    if (state.gutterBonusActive) bonus += 1.5;
    if (state.proximityBonusActive) bonus += 1;
    state.activePoints += telemetry.speedKmh * slip * dt * 0.35 * state.multiplier * bonus;
    return state;
  }

  if (state.drifting) {
    state.drifting = false;
    state.comboTimeLeft = 1.8;
  } else if (state.comboTimeLeft > 0) {
    state.comboTimeLeft -= dt;
    if (state.comboTimeLeft <= 0 && state.activePoints > 0) bank(state);
  }
  state.gutterBonusActive = false;
  state.proximityBonusActive = false;
  return state;
}

function bank(state) {
  const points = Math.round(state.activePoints);
  state.totalScore += points;
  state.lastBankedPopup = {
    points,
    label: state.multiplier >= 5 ? 'MAX COMBO' : 'BANKED',
    ttl: 1.4,
  };
  state.activePoints = 0;
  state.multiplier = 1;
  state.comboTimeLeft = 0;
  state.lastSlipSign = 0;
  state.slipHoldSec = 0;
}
