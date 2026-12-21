import { INPUT_LIMITS } from '../config/constants.js';

const keys = new Set();
const tapped = new Set();
const slots = {
  1: { packet: null, seen: 0, linked: false },
  2: { packet: null, seen: 0, linked: false },
};

window.addEventListener('keydown', (event) => {
  if (!event.repeat) tapped.add(event.code);
  keys.add(event.code);
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftRight'].includes(event.code)) {
    event.preventDefault();
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.code));

export function setExternalInput(slot, packet) {
  const state = slots[slot];
  if (!state) return;
  if (!packet) {
    state.packet = null;
    state.linked = false;
    state.seen = 0;
    return;
  }
  state.linked = true;
  state.packet = packet;
  state.seen = performance.now();
}

export function poll(slot = 1, is2P = false) {
  const state = slots[slot];
  if (state?.linked) {
    const stale = !state.packet || state.packet.stale || performance.now() - state.seen > 500;
    if (!stale) {
      return {
        steer: clamp(state.packet.steer, -1, 1),
        throttle: clamp(state.packet.throttle, 0, 1),
        brake: clamp(state.packet.brake, 0, 1),
        handbrake: clamp(state.packet.handbrake, 0, 1),
        isGyro: state.packet.isGyro !== undefined ? !!state.packet.isGyro : true,
        deadzoneDeg: state.packet.deadzoneDeg ?? 2.5,
        source: 'PHONE_RTC',
      };
    }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, isGyro: false, source: 'PHONE_RTC' };
  }

  const padIndex = is2P && slot === 2 ? 1 : 0;
  const pad = readGamepad(padIndex);
  if (pad) return pad;

  if (!is2P) return readKeyboard(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight'], ['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown'], ['Space'], 'KEYBOARD');
  if (slot === 2) return readKeyboard(['ArrowLeft'], ['ArrowRight'], ['ArrowUp'], ['ArrowDown'], ['ShiftRight'], 'ARROWS');
  return readKeyboard(['KeyA'], ['KeyD'], ['KeyW'], ['KeyS'], ['Space'], 'WASD');
}

export function readInput(slot = 1) {
  return poll(slot, false);
}

export function consumeKey(code) {
  if (!tapped.has(code)) return false;
  tapped.delete(code);
  return true;
}

function readKeyboard(leftCodes, rightCodes, throttleCodes, brakeCodes, handbrakeCodes, source) {
  const left = leftCodes.some((code) => keys.has(code));
  const right = rightCodes.some((code) => keys.has(code));
  let steer = 0;
  if (left) steer += 1;
  if (right) steer -= 1;
  return {
    steer,
    throttle: throttleCodes.some((code) => keys.has(code)) ? 1 : 0,
    brake: brakeCodes.some((code) => keys.has(code)) ? 1 : 0,
    handbrake: handbrakeCodes.some((code) => keys.has(code)) ? 1 : 0,
    source,
  };
}

function readGamepad(index) {
  const pad = navigator.getGamepads?.()?.[index];
  if (!pad) return null;
  const steerRaw = -(pad.axes[0] || 0);
  const steer = Math.abs(steerRaw) < INPUT_LIMITS.gamepadDeadzone ? 0 : steerRaw;
  const throttle = pad.buttons[7]?.value ?? (pad.buttons[0]?.pressed ? 1 : 0);
  const brake = pad.buttons[6]?.value ?? (pad.buttons[1]?.pressed ? 1 : 0);
  const handbrake = pad.buttons[2]?.pressed || pad.buttons[5]?.pressed ? 1 : 0;
  const active = Math.abs(steer) + throttle + brake + handbrake > 0.05;
  if (!active) return null;
  return {
    steer: clamp(steer, -1, 1),
    throttle: clamp(throttle, 0, 1),
    brake: clamp(brake, 0, 1),
    handbrake,
    source: 'GAMEPAD',
  };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}
