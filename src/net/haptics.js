const hasVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

let enabled = true;
let audio = null;
let lastGravel = 0;
let lastScrub = 0;

export function setHapticsEnabled(on) {
  enabled = !!on;
  if (!enabled && hasVibrate) navigator.vibrate(0);
}

export function unlockHaptics(existingAudio) {
  audio = existingAudio || audio;
  if (!audio) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audio = new Ctx();
  }
  if (audio?.state === 'suspended') audio.resume();
}

export function updateHaptics(telemetry) {
  if (!enabled || !telemetry) return;
  const now = performance.now();
  const speed = telemetry.speedKmh || 0;
  if (telemetry.surfaceId === 'gravel' && speed > 8 && now - lastGravel > 140) {
    lastGravel = now;
    pulse(Math.round(10 + Math.min(18, speed / 8)), 0.18);
  }
  if (telemetry.isDrifting && Math.abs(telemetry.slipDeg || 0) > 14 && now - lastScrub > 70) {
    lastScrub = now;
    pulse(8, 0.12, 90);
  }
}

export function playHaptic(kind, intensity = 0.6) {
  if (!enabled) return;
  const level = Math.max(0, Math.min(1, intensity));
  if (kind === 'gutter_enter') {
    if (hasVibrate) navigator.vibrate([28, 18, 22]);
    else {
      thump(60, 0.05, 0.35);
      setTimeout(() => thump(60, 0.045, 0.28), 46);
    }
    flashBorder();
    return;
  }
  if (kind === 'gear_shift') {
    pulse(18, 0.22);
    return;
  }
  if (kind === 'wall_hit' || kind === 'jump_land') {
    pulse(Math.round(30 + level * 60), 0.25 + level * 0.4);
  }
}

function pulse(ms, gain, freq = 55) {
  if (hasVibrate) navigator.vibrate(ms);
  else thump(freq, ms / 1000, gain);
}

function thump(freq, seconds, gain) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = 'triangle';
  osc.frequency.value = Math.max(45, Math.min(75, freq));
  amp.gain.value = gain;
  osc.connect(amp);
  amp.connect(audio.destination);
  const now = audio.currentTime;
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.start(now);
  osc.stop(now + seconds);
}

function flashBorder() {
  const flash = document.getElementById('shift-flash');
  if (!flash) return;
  flash.classList.add('on');
  setTimeout(() => flash.classList.remove('on'), 120);
}
