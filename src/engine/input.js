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
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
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

export function readInput(slot = 1) {
  const state = slots[slot];
  if (state?.linked) {
    const stale = !state.packet || state.packet.stale || performance.now() - state.seen > 500;
    if (stale) return { steer: 0, throttle: 0, brake: 0, handbrake: 0, source: 'PHONE_RTC' };
    return {
      steer: clamp(state.packet.steer, -1, 1),
      throttle: clamp(state.packet.throttle, 0, 1),
      brake: clamp(state.packet.brake, 0, 1),
      handbrake: clamp(state.packet.handbrake, 0, 1),
      source: 'PHONE_RTC',
    };
  }

  if (slot !== 1) return { steer: 0, throttle: 0, brake: 0, handbrake: 0, source: 'NONE' };

  const pad = readGamepad();
  if (pad) return pad;

  const left = keys.has('KeyA') || keys.has('ArrowLeft');
  const right = keys.has('KeyD') || keys.has('ArrowRight');
  const throttle = keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0;
  const brake = keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0;
  const handbrake = keys.has('Space') ? 1 : 0;
  let steer = 0;
  if (left) steer += 1;
  if (right) steer -= 1;
  return { steer, throttle, brake, handbrake, source: 'KEYBOARD' };
}

export function consumeKey(code) {
  if (!tapped.has(code)) return false;
  tapped.delete(code);
  return true;
}

function readGamepad() {
  const pads = navigator.getGamepads?.() || [];
  const pad = [...pads].find(Boolean);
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
