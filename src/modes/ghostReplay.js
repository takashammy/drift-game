const SAMPLE_HZ = 15;

export function ghostKey(trackId) {
  return `rally_touge_ghost_${trackId}`;
}

export function createGhostRecorder() {
  return { samples: [], accum: 0, recording: false };
}

export function startGhostRecording(recorder) {
  recorder.samples = [];
  recorder.accum = 0;
  recorder.recording = true;
}

export function recordGhostSample(recorder, dt, vehicle, steerRad) {
  if (!recorder.recording) return;
  recorder.accum += dt;
  const step = 1 / SAMPLE_HZ;
  while (recorder.accum >= step) {
    recorder.accum -= step;
    const t = recorder.samples.length * step;
    recorder.samples.push([
      round(t),
      round(vehicle.pos.x),
      round(vehicle.pos.y),
      round(vehicle.pos.z),
      round(vehicle.yaw),
      round(steerRad),
    ]);
  }
}

export function stopGhostRecording(recorder) {
  recorder.recording = false;
  return recorder.samples;
}

export function loadGhost(trackId) {
  try {
    const raw = localStorage.getItem(ghostKey(trackId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.samples) || !parsed.samples.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGhostIfBest(trackId, timeSec, carId, paintHex, samples) {
  const previous = loadGhost(trackId);
  if (previous && previous.bestTimeSec <= timeSec) {
    return { saved: false, delta: timeSec - previous.bestTimeSec, best: previous };
  }
  const record = {
    bestTimeSec: timeSec,
    carId,
    paintHex: paintHex || null,
    samples,
  };
  localStorage.setItem(ghostKey(trackId), JSON.stringify(record));
  return {
    saved: true,
    delta: previous ? previous.bestTimeSec - timeSec : 0,
    best: record,
  };
}

export function sampleGhost(record, timeSec) {
  const samples = record.samples;
  if (!samples.length) return null;
  const step = 1 / SAMPLE_HZ;
  const index = Math.min(samples.length - 1, Math.max(0, timeSec / step));
  const i0 = Math.floor(index);
  const i1 = Math.min(samples.length - 1, i0 + 1);
  const t = index - i0;
  const a = samples[i0];
  const b = samples[i1];
  return {
    x: lerp(a[1], b[1], t),
    y: lerp(a[2], b[2], t),
    z: lerp(a[3], b[3], t),
    yaw: lerpAngle(a[4], b[4], t),
    steerRad: lerp(a[5], b[5], t),
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let delta = b - a;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return a + delta * t;
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}
