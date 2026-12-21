const PROFILES = {
  impreza555: { wave: 'sawtooth', wave2: 'triangle', base: 42, detune: 11, filter: 780, turbo: 0.18, bov: false, rotary: false },
  evoVI: { wave: 'square', wave2: 'sawtooth', base: 58, detune: 4, filter: 1200, turbo: 0.28, bov: true, rotary: false },
  ae86Trueno: { wave: 'sawtooth', wave2: 'square', base: 70, detune: 7, filter: 1600, turbo: 0, bov: false, rotary: false },
  rx7FD3S: { wave: 'sawtooth', wave2: 'sawtooth', base: 64, detune: 18, filter: 1900, turbo: 0.16, bov: false, rotary: true },
  caymanGT4: { wave: 'sawtooth', wave2: 'triangle', base: 52, detune: 3, filter: 1500, turbo: 0, bov: false, rotary: false },
  skylineR32: { wave: 'sawtooth', wave2: 'triangle', base: 46, detune: 5, filter: 980, turbo: 0.34, bov: true, rotary: false, six: true },
  grYarisRally1: { wave: 'square', wave2: 'sawtooth', base: 78, detune: 9, filter: 1700, turbo: 0.36, bov: true, rotary: false, three: true, hybrid: true },
  lanciaStratos: { wave: 'sawtooth', wave2: 'triangle', base: 86, detune: 14, filter: 2400, turbo: 0, bov: false, rotary: false, v6: true },
  amgGtTrack: { wave: 'sawtooth', wave2: 'square', base: 38, detune: 7, filter: 860, turbo: 0.22, bov: false, rotary: false, v8: true },
  audiQuattroS1: { wave: 'sawtooth', wave2: 'square', base: 54, detune: 16, filter: 1320, turbo: 0.4, bov: true, rotary: false, five: true },
};

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let muted = false;
  let volume = 0.7;
  let pacenotesOn = true;
  let lastNoteAt = 0;
  let lastNote = '';
  const voices = new Map();
  let screech = null;
  let gravel = null;
  let unlocked = false;

  function unlock() {
    if (unlocked) {
      if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume;
    master.connect(ctx.destination);
    screech = makeNoiseVoice(1800, 0.0001);
    gravel = makeNoiseVoice(420, 0.0001);
    scrape = makeNoiseVoice(2600, 0.0001);
    unlocked = true;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function makeNoiseVoice(freq, gainValue) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    return { filter, gain };
  }

  function voiceFor(slot, carId) {
    const key = `${slot}:${carId}`;
    if (voices.has(key)) return voices.get(key);
    for (const [existing, voice] of voices) {
      if (existing.startsWith(`${slot}:`)) {
        voice.stop();
        voices.delete(existing);
      }
    }
    const profile = PROFILES[carId] || PROFILES.impreza555;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = profile.wave;
    oscB.type = profile.wave2;
    oscB.detune.value = profile.detune;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = profile.filter;
    filter.Q.value = profile.rotary ? 0.7 : 1.1;
    const shaper = ctx.createWaveShaper();
    shaper.curve = distortionCurve(profile.rotary ? 8 : 18);
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(shaper);
    shaper.connect(gain);
    gain.connect(master);
    oscA.start();
    oscB.start();
    let turbo = null;
    if (profile.turbo > 0) {
      turbo = ctx.createOscillator();
      turbo.type = 'sine';
      const turboGain = ctx.createGain();
      turboGain.gain.value = 0.0001;
      turbo.connect(turboGain);
      turboGain.connect(master);
      turbo.start();
      turbo.gainNode = turboGain;
    }
    const voice = {
      profile,
      oscA,
      oscB,
      filter,
      gain,
      turbo,
      stop() {
        try { oscA.stop(); oscB.stop(); turbo?.stop(); } catch { /* already stopped */ }
      },
    };
    voices.set(key, voice);
    return voice;
  }

  function update(players, splitScreen) {
    if (!unlocked || !ctx || muted) return;
    const live = splitScreen ? players : [players[0]];
    let screechAmt = 0;
    let gravelAmt = 0;
    let scrapeAmt = 0;
    for (const player of live) {
      const telemetry = player.telemetry;
      if (!telemetry) continue;
      const voice = voiceFor(player.slot, player.carId);
      const rpm = Math.max(900, telemetry.rpm || 900);
      const hz = voice.profile.base + rpm * (voice.profile.rotary ? 0.045 : 0.028);
      voice.oscA.frequency.setTargetAtTime(hz, ctx.currentTime, 0.03);
      const harmonic = voice.profile.rotary ? 2.01 : voice.profile.six ? 3 : voice.profile.five ? 2.5 : voice.profile.three ? 1.5 : voice.profile.v6 ? 2.5 : voice.profile.v8 ? 2 : 1.5;
      voice.oscB.frequency.setTargetAtTime(hz * harmonic, ctx.currentTime, 0.03);
      const load = 0.03 + (player.input?.throttle || 0) * 0.07;
      voice.gain.gain.setTargetAtTime(splitScreen ? load * 0.7 : load, ctx.currentTime, 0.04);
      voice.filter.frequency.setTargetAtTime(voice.profile.filter + rpm * 0.08, ctx.currentTime, 0.05);
      if (voice.turbo) {
        voice.turbo.frequency.setTargetAtTime((voice.profile.hybrid ? 1400 : 400) + rpm * (voice.profile.hybrid ? 0.55 : 0.35), ctx.currentTime, 0.05);
        voice.turbo.gainNode.gain.setTargetAtTime((player.input?.throttle || 0) * voice.profile.turbo * 0.04, ctx.currentTime, 0.06);
      }
      const slip = Math.abs(telemetry.slipAngleDeg || 0);
      if (telemetry.surfaceId === 'tarmac' && slip > 8 && telemetry.speedKmh > 24) {
        screechAmt = Math.max(screechAmt, Math.min(0.08, (slip - 8) * 0.004));
      }
      if ((telemetry.surfaceId === 'gravel' || telemetry.surfaceId === 'snow') && telemetry.speedKmh > 12) {
        gravelAmt = Math.max(gravelAmt, Math.min(0.06, telemetry.speedKmh / 900));
      }
      if (telemetry.wallScraping && telemetry.speedKmh > 10) {
        scrapeAmt = Math.max(scrapeAmt, Math.min(0.09, telemetry.speedKmh / 1400));
      }
    }
    screech.gain.gain.setTargetAtTime(screechAmt, ctx.currentTime, 0.05);
    gravel.gain.gain.setTargetAtTime(gravelAmt, ctx.currentTime, 0.06);
    scrape?.gain.gain.setTargetAtTime(scrapeAmt, ctx.currentTime, 0.04);
  }

  function blip(freq, duration, type, gainValue) {
    if (!unlocked || muted || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = gainValue;
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  function noiseBurst(duration, gainValue, freq) {
    if (!unlocked || muted || !ctx) return;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
  }

  function setMuted(next) {
    muted = next;
    if (master) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.02);
    if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function setVolume(next) {
    volume = Math.max(0, Math.min(1, next));
    if (master && !muted) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02);
  }

  function speakPacenote(text) {
    if (!pacenotesOn || muted || !text || text === lastNote) return;
    const now = performance.now();
    if (now - lastNoteAt < 2200) return;
    if (!window.speechSynthesis) return;
    if (window.speechSynthesis.speaking) return;
    lastNote = text;
    lastNoteAt = now;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.05;
    utter.volume = volume;
    window.speechSynthesis.speak(utter);
  }

  return {
    unlock,
    update,
    setMuted,
    setVolume,
    isMuted: () => muted,
    setPacenotes: (on) => { pacenotesOn = on; if (!on && window.speechSynthesis) window.speechSynthesis.cancel(); },
    pacenotesEnabled: () => pacenotesOn,
    speakPacenote,
    backfire: () => noiseBurst(0.09, 0.18, 900),
    gutterClunk: () => blip(140, 0.08, 'square', 0.08),
    gearShift: () => blip(90, 0.06, 'triangle', 0.07),
    guardrail: () => noiseBurst(0.16, 0.16, 500),
    blowOff: () => noiseBurst(0.12, 0.1, 2400),
    antilag: () => {
      noiseBurst(0.04, 0.12, 1800);
      noiseBurst(0.05, 0.08, 900);
    },
    shiftCut: () => blip(70, 0.05, 'square', 0.09),
    wastegate: () => {
      noiseBurst(0.05, 0.07, 2800);
      noiseBurst(0.04, 0.05, 3400);
      noiseBurst(0.06, 0.04, 2200);
    },
  };
}

function distortionCurve(amount) {
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 256 - 1;
    curve[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}
