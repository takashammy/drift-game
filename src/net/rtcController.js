import { playHaptic, setHapticsEnabled, unlockHaptics, updateHaptics } from './haptics.js';

const STUN = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const MAX_TILT = 30;

const state = {
  steer: 0,
  throttle: 0,
  brake: 0,
  handbrake: 0,
  deadzone: 2.5,
  neutral: 0,
  angle: 0,
  beta: 0,
  gamma: 0,
  channel: null,
  haptics: true,
};

const roomFromUrl = new URLSearchParams(location.search).get('room');
const roomInput = document.getElementById('room-input');
if (roomFromUrl) roomInput.value = roomFromUrl.toUpperCase();

document.getElementById('connect-btn').addEventListener('click', () => connectAndCalibrate());
document.getElementById('recenter').addEventListener('click', () => {
  state.neutral = landscapeTilt(state.beta, state.gamma, state.angle);
});
document.getElementById('deadzone').addEventListener('input', (event) => {
  state.deadzone = Number(event.target.value);
  document.getElementById('deadzone-val').textContent = `${state.deadzone}°`;
});
document.getElementById('haptics-toggle').addEventListener('click', (event) => {
  state.haptics = !state.haptics;
  setHapticsEnabled(state.haptics);
  event.currentTarget.textContent = state.haptics ? 'Haptics: ON' : 'Haptics: OFF';
});

bindPad('brake', (amount) => { state.brake = amount; });
bindPad('throttle', (amount) => { state.throttle = amount; });
bindHold('handbrake', (down) => { state.handbrake = down ? 1 : 0; });

window.addEventListener('deviceorientation', (event) => {
  state.beta = event.beta || 0;
  state.gamma = event.gamma || 0;
  state.angle = screen.orientation?.angle ?? window.orientation ?? 0;
  state.steer = steerFromTilt(landscapeTilt(state.beta, state.gamma, state.angle) - state.neutral);
  document.getElementById('steer-readout').textContent = `steer ${state.steer.toFixed(2)}`;
});

setInterval(sendPacket, 1000 / 60);
setInterval(() => {
  if (state.channel?.readyState === 'open') {
    state.channel.send(JSON.stringify({ t: 'ping', ts: performance.now() }));
  }
}, 500);

async function connectAndCalibrate() {
  const status = document.getElementById('gate-status');
  const roomCode = roomInput.value.trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(roomCode)) {
    status.textContent = 'Enter the 4-letter room code.';
    return;
  }
  try {
    await unlockSensors();
    state.angle = screen.orientation?.angle ?? window.orientation ?? 0;
    state.neutral = landscapeTilt(state.beta, state.gamma, state.angle);
    status.textContent = 'Pairing…';
    await joinRoom(roomCode);
    document.getElementById('gate').classList.add('hidden');
  } catch (error) {
    status.textContent = error.message || 'Pairing failed.';
  }
}

async function unlockSensors() {
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    const result = await DeviceOrientationEvent.requestPermission();
    if (result !== 'granted') throw new Error('Gyroscope permission was denied.');
  }
  try { await navigator.wakeLock?.request('screen'); } catch { /* wake lock is optional */ }
  const audio = new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') await audio.resume();
  window.__wheelAudio = audio;
  unlockHaptics(audio);
}

async function joinRoom(roomCode) {
  const ws = new WebSocket(signalUrl());
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  const device = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'ios' : 'android';
  const inbox = [];
  ws.addEventListener('message', (event) => inbox.push(JSON.parse(event.data)));
  ws.send(JSON.stringify({ type: 'join_room', roomCode, device }));
  const joined = await waitFor(inbox, (msg) => msg.type === 'peer_joined' || msg.type === 'error');
  if (joined.type === 'error') throw new Error(joined.message);

  const pc = new RTCPeerConnection(STUN);
  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    ws.send(JSON.stringify({
      type: 'signal',
      roomCode,
      targetId: joined.hostPeerId,
      payload: { candidate: event.candidate.toJSON(), from: joined.peerId },
    }));
  };
  pc.ondatachannel = (event) => bindChannel(event.channel);
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') document.getElementById('gate-status').textContent = 'Connection failed.';
  };

  const offerMsg = await waitFor(inbox, (msg) => msg.type === 'signal' && msg.payload?.sdp);
  await pc.setRemoteDescription(offerMsg.payload.sdp);
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  ws.send(JSON.stringify({
    type: 'signal',
    roomCode,
    targetId: joined.hostPeerId,
    payload: { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }, from: joined.peerId },
  }));

  const seen = new Set();
  const started = performance.now();
  while (state.channel?.readyState !== 'open' && performance.now() - started < 8000) {
    for (const msg of inbox) {
      if (msg.type === 'signal' && msg.payload?.candidate && !seen.has(msg)) {
        seen.add(msg);
        await pc.addIceCandidate(msg.payload.candidate);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  if (state.channel?.readyState !== 'open') throw new Error('Wheel channel did not open.');

  setInterval(async () => {
    for (const msg of inbox) {
      if (msg.type === 'signal' && msg.payload?.candidate && !seen.has(msg)) {
        seen.add(msg);
        await pc.addIceCandidate(msg.payload.candidate);
      }
    }
  }, 250);
}

function bindChannel(channel) {
  state.channel = channel;
  channel.binaryType = 'arraybuffer';
  channel.addEventListener('message', (event) => {
    if (typeof event.data !== 'string') return;
    const packet = JSON.parse(event.data);
    if (packet.t === 'pong' && packet.pingEchoTs) {
      document.getElementById('ping').textContent = `Ping ${Math.max(0, Math.round(performance.now() - packet.pingEchoTs))} ms`;
    }
    if (packet.t === 'tel') {
      renderTelemetry(packet);
      updateHaptics(packet);
    }
    if (packet.t === 'hap') playHaptic(packet.kind, packet.intensity);
  });
}

function sendPacket() {
  if (state.channel?.readyState !== 'open') return;
  const packet = new Int16Array(6);
  packet[0] = Math.round(clamp(state.steer, -1, 1) * 32767);
  packet[1] = Math.round(clamp(state.throttle, 0, 1) * 32767);
  packet[2] = Math.round(clamp(state.brake, 0, 1) * 32767);
  packet[3] = Math.round(clamp(state.handbrake, 0, 1) * 32767);
  packet[4] = 1; // isGyro = true -> enables host One-Euro filter & pneumatic-trail counter-steer
  packet[5] = Math.round(clamp(state.deadzone, 1.5, 6.0) * 10);
  state.channel.send(packet.buffer);
}

function renderTelemetry(packet) {
  document.getElementById('gear').textContent = String(packet.gear ?? 'N');
  document.getElementById('speed').textContent = `${Math.round(packet.speedKmh || 0)} km/h`;
  const rpm = packet.rpm || 0;
  const maxRpm = packet.maxRpm || 7500;
  document.getElementById('rpm-fill').style.width = `${Math.min(100, (rpm / maxRpm) * 100)}%`;
  document.getElementById('shift-flash').classList.toggle('on', rpm >= maxRpm * 0.90);
  document.getElementById('drift').textContent = `drift ${Math.round(packet.slipDeg || 0)}°`;
  document.getElementById('surface').textContent = packet.surfaceId || 'tarmac';
  document.getElementById('gutter').classList.toggle('on', !!packet.gutterHooked);
}

function landscapeTilt(beta, gamma, angle) {
  if (angle === 90) return beta;
  if (angle === 270 || angle === -90) return -beta;
  if (angle === 180) return -gamma;
  return gamma;
}

function steerFromTilt(deltaDeg) {
  // Send raw normalized tilt (-tiltDeg / 30); host applies +/-2.5 deg deadzone,
  // progressive curve, One-Euro filter, and pneumatic-trail counter-steer.
  return clamp(-deltaDeg / MAX_TILT, -1, 1);
}

function bindPad(id, setAmount) {
  const el = document.getElementById(id);
  const fill = el.querySelector('i');
  const update = (event) => {
    const rect = el.getBoundingClientRect();
    const amount = clamp((rect.bottom - event.clientY) / rect.height, 0, 1);
    setAmount(amount || 1);
    el.classList.add('active');
    if (fill) fill.style.height = `${Math.round((amount || 1) * 100)}%`;
  };
  el.addEventListener('pointerdown', (event) => {
    el.setPointerCapture(event.pointerId);
    update(event);
  });
  el.addEventListener('pointermove', (event) => {
    if (el.hasPointerCapture(event.pointerId)) update(event);
  });
  const clear = (event) => {
    if (event && el.hasPointerCapture?.(event.pointerId)) el.releasePointerCapture(event.pointerId);
    setAmount(0);
    el.classList.remove('active');
    if (fill) fill.style.height = '0';
  };
  el.addEventListener('pointerup', clear);
  el.addEventListener('pointercancel', clear);
}

function bindHold(id, setDown) {
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', (event) => {
    el.setPointerCapture(event.pointerId);
    setDown(true);
    el.classList.add('active');
  });
  const clear = () => {
    setDown(false);
    el.classList.remove('active');
  };
  el.addEventListener('pointerup', clear);
  el.addEventListener('pointercancel', clear);
}

function signalUrl() {
  if (import.meta.env.VITE_SIGNAL_URL) return import.meta.env.VITE_SIGNAL_URL;
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${location.host}/ws-signal`;
}

function waitFor(inbox, pred) {
  return new Promise((resolve, reject) => {
    const started = performance.now();
    const timer = setInterval(() => {
      const hit = inbox.find(pred);
      if (hit) {
        clearInterval(timer);
        resolve(hit);
      } else if (performance.now() - started > 8000) {
        clearInterval(timer);
        reject(new Error('Pairing timed out.'));
      }
    }, 40);
  });
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
