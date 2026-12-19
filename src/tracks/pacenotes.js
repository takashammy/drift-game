const NOTE_LEAD_MIN = 70;
const NOTE_LEAD_MAX = 110;

export function buildPacenotes(samples) {
  if (!samples || samples.length < 4) return [];
  const corners = findCorners(samples);
  const crests = findCrests(samples);
  const notes = [...corners, ...crests].sort((a, b) => a.sMeters - b.sMeters);
  return spaceNotes(notes, samples[samples.length - 1].s);
}

function findCorners(samples) {
  const notes = [];
  let i = 2;
  while (i < samples.length - 2) {
    const radius = samples[i].radius;
    if (radius > 140) {
      i += 1;
      continue;
    }
    const dirSign = Math.sign(samples[i].curvature) || 1;
    let start = i;
    let end = i;
    let minRadius = radius;
    let peak = i;
    while (end < samples.length - 2 && samples[end].radius <= 150 && Math.sign(samples[end].curvature || dirSign) === dirSign) {
      if (samples[end].radius < minRadius) {
        minRadius = samples[end].radius;
        peak = end;
      }
      end += 1;
    }
    const turnIn = samples[start].s;
    const lead = leadDistance(minRadius);
    const severity = severityFromRadius(minRadius);
    const hairpin = minRadius < 22;
    const dir = hairpin
      ? (dirSign > 0 ? 'HAIRPIN_LEFT' : 'HAIRPIN_RIGHT')
      : (dirSign > 0 ? 'LEFT' : 'RIGHT');
    notes.push({
      sMeters: Math.max(0, turnIn - lead),
      severity,
      dir,
      label: `${hairpin ? 'HAIRPIN ' : ''}${dirSign > 0 ? 'LEFT' : 'RIGHT'} ${severity}`,
      turnInS: turnIn,
      radius: minRadius,
    });
    i = Math.max(end, peak + 1);
  }
  return notes;
}

function findCrests(samples) {
  const notes = [];
  for (let i = 4; i < samples.length - 4; i++) {
    const prev = samples[i - 4].y;
    const here = samples[i].y;
    const next = samples[i + 4].y;
    const rise = here - prev;
    const drop = here - next;
    if (rise > 0.45 && drop > 0.7 && here >= samples[i - 1].y && here >= samples[i + 1].y) {
      const lead = 90;
      notes.push({
        sMeters: Math.max(0, samples[i].s - lead),
        severity: 5,
        dir: 'CREST',
        label: 'CREST',
        turnInS: samples[i].s,
        radius: Infinity,
      });
      i += 8;
    }
  }
  return notes;
}

function spaceNotes(notes, totalLength) {
  const kept = [];
  for (const note of notes) {
    const prev = kept[kept.length - 1];
    if (prev && note.sMeters - prev.sMeters < 28 && note.dir !== 'CREST' && prev.dir !== 'CREST') {
      if (note.severity < prev.severity) kept[kept.length - 1] = note;
      continue;
    }
    kept.push(note);
  }
  return kept.map((note) => ({
    sMeters: Math.min(totalLength, Math.max(0, note.sMeters)),
    turnInS: Math.min(totalLength, Math.max(0, note.turnInS ?? note.sMeters)),
    severity: note.severity,
    dir: note.dir,
    label: note.label,
  }));
}

function severityFromRadius(radius) {
  if (radius < 18) return 1;
  if (radius < 28) return 2;
  if (radius < 42) return 3;
  if (radius < 65) return 4;
  if (radius < 100) return 5;
  return 6;
}

function leadDistance(radius) {
  if (radius < 24) return NOTE_LEAD_MAX;
  if (radius < 50) return 92;
  return NOTE_LEAD_MIN;
}

export function nextCornerFrom(pacenotes, sMeters) {
  if (!pacenotes || !pacenotes.length) return null;
  for (const note of pacenotes) {
    if (note.sMeters >= sMeters - 8) return note;
  }
  return pacenotes[pacenotes.length - 1];
}
