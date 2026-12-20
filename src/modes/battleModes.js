const WIN_GAP_M = 35;
const OVERTAKE_HOLD_SEC = 2;
const BATTLE_TIME_SEC = 90;
const CAR_RADIUS_M = 2.15;

function wrappedStageGap(track, leadPos, chasePos) {
  const leadS = track.getProgress(leadPos).sMeters;
  const chaseS = track.getProgress(chasePos).sMeters;
  let gap = leadS - chaseS;
  if (track.stage?.loop) {
    const length = track.totalLength || track.getProgress(leadPos).totalLength || 1;
    const half = length * 0.5;
    if (gap > half) gap -= length;
    if (gap < -half) gap += length;
  }
  return gap;
}

export function createBattleState() {
  return {
    modeId: 'touge_battle',
    active: false,
    leadSlot: 1,
    gapMeters: 0,
    tugProgress: 0,
    timeRemainingSec: BATTLE_TIME_SEC,
    winnerSlot: 0,
    statusText: 'Pick a 2P mode',
    overtakeHoldSec: 0,
    contactImpulse: 0,
  };
}

export function battleSpawns(leadSlot, base, track) {
  if (track?.sampleAtS && track.getProgress && track.totalLength) {
    const progress = track.getProgress({ x: base.x, z: base.z });
    const startS = progress.rawS ?? progress.sMeters;
    let leadS = startS;
    let chaseS = startS - 9;
    if (chaseS < 0) {
      chaseS = 0;
      leadS = Math.min((track.samples?.at(-1)?.s ?? track.totalLength) - 1, startS + 9);
    }
    const leadAt = track.sampleAtS(leadS);
    const chaseAt = track.sampleAtS(chaseS);
    const lead = { x: leadAt.pos.x, z: leadAt.pos.z, yaw: leadAt.yaw };
    const chase = { x: chaseAt.pos.x, z: chaseAt.pos.z, yaw: chaseAt.yaw };
    return leadSlot === 1 ? { 1: lead, 2: chase } : { 1: chase, 2: lead };
  }
  const fx = Math.sin(base.yaw);
  const fz = Math.cos(base.yaw);
  const lead = { x: base.x, z: base.z, yaw: base.yaw };
  const chase = { x: base.x - fx * 9, z: base.z - fz * 9, yaw: base.yaw };
  return leadSlot === 1 ? { 1: lead, 2: chase } : { 1: chase, 2: lead };
}

export function startBattle(state, modeId, leadSlot = state.leadSlot) {
  state.modeId = modeId;
  state.active = true;
  state.leadSlot = leadSlot === 2 ? 2 : 1;
  state.gapMeters = modeId === 'touge_battle' ? 9 : 0;
  state.tugProgress = 0;
  state.timeRemainingSec = BATTLE_TIME_SEC;
  state.winnerSlot = 0;
  state.overtakeHoldSec = 0;
  state.contactImpulse = 0;
  state.statusText = modeLabel(modeId);
  return state;
}

export function stopBattle(state) {
  state.active = false;
  state.winnerSlot = 0;
  state.contactImpulse = 0;
  state.statusText = 'Pick a 2P mode';
  return state;
}

export function updateBattle(state, players, dt, track) {
  state.contactImpulse = 0;
  if (!state.active || state.winnerSlot) return state;

  if (state.modeId === 'head_to_head') {
    state.contactImpulse = resolveCarCollision(players[0].vehicle, players[1].vehicle);
    state.gapMeters = planarGap(players[0].vehicle, players[1].vehicle);
    state.statusText = state.contactImpulse > 0.4 ? 'Door to door' : 'Head-to-Head';
    return state;
  }

  if (state.modeId === 'ghost_rally') {
    state.gapMeters = planarGap(players[0].vehicle, players[1].vehicle);
    state.statusText = 'Ghost Rally';
    return state;
  }

  const lead = players[state.leadSlot - 1].vehicle;
  const chase = players[state.leadSlot === 1 ? 1 : 0].vehicle;
  const gap = track?.getProgress && track.stage
    ? wrappedStageGap(track, lead.pos, chase.pos)
    : signedGap(lead, chase);
  state.gapMeters = gap;
  state.tugProgress = clamp(gap / WIN_GAP_M, -1, 1);
  state.timeRemainingSec = Math.max(0, state.timeRemainingSec - dt);

  if (gap >= WIN_GAP_M) {
    state.winnerSlot = state.leadSlot;
    state.statusText = `P${state.leadSlot} Lead wins`;
    return state;
  }

  if (gap < 0) state.overtakeHoldSec += dt;
  else state.overtakeHoldSec = 0;

  if (state.overtakeHoldSec >= OVERTAKE_HOLD_SEC) {
    state.winnerSlot = state.leadSlot === 1 ? 2 : 1;
    state.statusText = `P${state.winnerSlot} Chase wins`;
    return state;
  }

  if (state.timeRemainingSec <= 0) {
    state.winnerSlot = gap >= 0 ? state.leadSlot : (state.leadSlot === 1 ? 2 : 1);
    state.statusText = `Time · P${state.winnerSlot} wins`;
    return state;
  }

  const gapText = `${gap >= 0 ? '+' : ''}${gap.toFixed(1)}m`;
  state.statusText = state.overtakeHoldSec > 0
    ? `Chase ahead ${state.overtakeHoldSec.toFixed(1)}s`
    : `Gap ${gapText}`;
  return state;
}

export function resolveCarCollision(a, b) {
  const dx = b.pos.x - a.pos.x;
  const dz = b.pos.z - a.pos.z;
  const dist = Math.hypot(dx, dz);
  const minDist = CAR_RADIUS_M * 2;
  if (dist >= minDist) return 0;
  const nx = dist > 1e-4 ? dx / dist : 1;
  const nz = dist > 1e-4 ? dz / dist : 0;
  const overlap = minDist - Math.max(dist, 1e-4);
  a.pos.x -= nx * overlap * 0.5;
  a.pos.z -= nz * overlap * 0.5;
  b.pos.x += nx * overlap * 0.5;
  b.pos.z += nz * overlap * 0.5;

  const closing = (b.vel.x - a.vel.x) * nx + (b.vel.z - a.vel.z) * nz;
  if (closing >= 0) return overlap;
  const impulse = -closing * 0.72;
  a.vel.x -= nx * impulse;
  a.vel.z -= nz * impulse;
  b.vel.x += nx * impulse;
  b.vel.z += nz * impulse;
  return Math.max(overlap, Math.abs(closing));
}

export function setRigOpacity(rig, opacity) {
  rig.root.traverse((obj) => {
    if (!obj.isMesh && !obj.isInstancedMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat) continue;
      if (mat.userData.baseOpacity == null) {
        mat.userData.baseOpacity = mat.opacity;
        mat.userData.baseTransparent = mat.transparent;
        mat.userData.baseDepthWrite = mat.depthWrite;
      }
      const ghost = opacity < 0.999;
      mat.transparent = ghost || mat.userData.baseTransparent;
      mat.opacity = ghost ? opacity : mat.userData.baseOpacity;
      mat.depthWrite = ghost ? false : mat.userData.baseDepthWrite;
      mat.needsUpdate = true;
    }
  });
}

function signedGap(lead, chase) {
  const fx = Math.sin(lead.yaw);
  const fz = Math.cos(lead.yaw);
  return (lead.pos.x - chase.pos.x) * fx + (lead.pos.z - chase.pos.z) * fz;
}

function planarGap(a, b) {
  return Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
}

function modeLabel(modeId) {
  if (modeId === 'head_to_head') return 'Head-to-Head';
  if (modeId === 'ghost_rally') return 'Ghost Rally';
  return 'Touge Battle';
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
