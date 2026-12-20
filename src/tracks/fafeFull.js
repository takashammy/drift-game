import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 8.6,
  halfWidth: 4.3,
  shoulderWidth: 1.4,
  sampleSpacing: 2.5,
  terrainCorridorMaxDist: 90.0,
  terrainCellSize: 7.5
};

// =========================================================================
// 1. REAL-WORLD WGS-84 GPS TRACE: WRC RALLY DE PORTUGAL — FAFE POWER STAGE
//    Anchored to Bancada do Confurco (41.49744°N, -8.07775°W, 617m) &
//    Salto da Pedra Sentada Jump (41.48469°N, -8.06594°W, 658m)
// =========================================================================
const FAFE_PORTUGAL_GPS = [
  // Section 0: North Ridge Approach -> Drop into Bancada do Confurco Bowl (640m -> 617m)
  { lat: 41.50030, lon: -8.07960, ele: 640.0, bank:  0.0, tarmac: 0, jump: 0, landmark: 'start' },
  { lat: 41.49952, lon: -8.07892, ele: 634.5, bank:  1.8, tarmac: 0, jump: 0 },
  { lat: 41.49862, lon: -8.07845, ele: 626.0, bank: -2.4, tarmac: 0, jump: 0 },
  { lat: 41.49792, lon: -8.07812, ele: 619.5, bank: -3.2, tarmac: 1, jump: 0 },
  // Famous Confurco Tarmac Crossroad S-Bend (ZE3!)
  { lat: 41.49744, lon: -8.07775, ele: 617.0, bank:  3.8, tarmac: 1, jump: 0, landmark: 'confurco' },
  { lat: 41.49698, lon: -8.07718, ele: 618.2, bank: -3.4, tarmac: 1, jump: 0 },
  { lat: 41.49635, lon: -8.07645, ele: 623.0, bank: -2.0, tarmac: 0, jump: 0 },

  // Section 1: Climbing Fast Terracotta Sweepers Across Serra de Fafe Wind Ridge (623m -> 672m)
  { lat: 41.49550, lon: -8.07560, ele: 633.0, bank:  2.8, tarmac: 0, jump: 0 },
  { lat: 41.49468, lon: -8.07445, ele: 644.0, bank:  3.2, tarmac: 0, jump: 0 },
  { lat: 41.49382, lon: -8.07368, ele: 654.5, bank: -3.0, tarmac: 0, jump: 0 },
  { lat: 41.49285, lon: -8.07245, ele: 663.0, bank: -2.6, tarmac: 0, jump: 0 },
  { lat: 41.49195, lon: -8.07152, ele: 669.5, bank:  2.8, tarmac: 0, jump: 0 },
  { lat: 41.49140, lon: -8.07060, ele: 672.0, bank:  2.2, tarmac: 0, jump: 0, landmark: 'turbines' },
  { lat: 41.49052, lon: -8.06982, ele: 669.0, bank: -3.2, tarmac: 0, jump: 0 },
  { lat: 41.48948, lon: -8.06885, ele: 664.0, bank: -2.4, tarmac: 0, jump: 0 },

  // Section 2: Granite Outcrop Technical Bends -> Approach Straight to Pedra Sentada Jump
  { lat: 41.48842, lon: -8.06825, ele: 658.5, bank:  3.4, tarmac: 0, jump: 0 },
  { lat: 41.48752, lon: -8.06725, ele: 653.0, bank: -3.4, tarmac: 0, jump: 0 },
  { lat: 41.48658, lon: -8.06665, ele: 650.0, bank:  2.0, tarmac: 0, jump: 0 },
  { lat: 41.48562, lon: -8.06620, ele: 653.5, bank:  0.0, tarmac: 0, jump: 0.4 },

  // Section 3: ICONIC SALTO DA PEDRA SENTADA JUMP CREST (41.48469°N, -8.06594°W)
  { lat: 41.48498, lon: -8.06602, ele: 658.2, bank:  0.0, tarmac: 0, jump: 0.8 },
  { lat: 41.48469, lon: -8.06594, ele: 660.8, bank:  0.0, tarmac: 0, jump: 1.0, landmark: 'jump' },
  { lat: 41.48428, lon: -8.06625, ele: 652.0, bank:  0.8, tarmac: 0, jump: 0.6 },
  { lat: 41.48365, lon: -8.06695, ele: 646.5, bank:  2.6, tarmac: 0, jump: 0 },

  // Section 4: Fast Final Sweeper -> Lameirinha Flying Finish Arch & STOP Control
  { lat: 41.48292, lon: -8.06795, ele: 641.0, bank:  2.0, tarmac: 0, jump: 0 },
  { lat: 41.48205, lon: -8.06895, ele: 636.0, bank:  0.0, tarmac: 0, jump: 0, landmark: 'finish' }
];

// =========================================================================
// 2. WGS-84 (LAT, LON, ELE) -> LOCAL METERS PROJECTION + LIVE .GPX PARSER
// =========================================================================
function projectGpsToLocal(gpsPoints) {
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  let minEle = Infinity, maxEle = -Infinity;
  for (let i = 0; i < gpsPoints.length; i++) {
    const p = gpsPoints[i];
    if (p.lat < minLat) minLat = p.lat; if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon; if (p.lon > maxLon) maxLon = p.lon;
    if (p.ele < minEle) minEle = p.ele; if (p.ele > maxEle) maxEle = p.ele;
  }
  const lat0 = (minLat + maxLat) * 0.5;
  const lon0 = (minLon + maxLon) * 0.5;
  const mPerLat = 111065.0;
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
    tarmacFrac: p.tarmac ?? 0,
    jumpZone: p.jump ?? 0,
    landmark: p.landmark || null
  }));
  return { pts, minEle, maxEle, elevSpan: maxEle - minEle };
}

function parseGpxXml(xmlText, fileName) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('Invalid XML / GPX syntax.');
  let nodes = Array.from(doc.querySelectorAll('trkpt'));
  if (nodes.length < 4) nodes = Array.from(doc.querySelectorAll('rtept'));
  if (nodes.length < 4) throw new Error('GPX needs at least 4 <trkpt> or <rtept> points.');

  const raw = [];
  for (let i = 0; i < nodes.length; i++) {
    const lat = parseFloat(nodes[i].getAttribute('lat'));
    const lon = parseFloat(nodes[i].getAttribute('lon'));
    const eleNode = nodes[i].querySelector('ele');
    const ele = eleNode ? parseFloat(eleNode.textContent) : 0;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    raw.push({ lat, lon, ele: Number.isFinite(ele) ? ele : 0 });
  }
  if (raw.length < 4) throw new Error('No valid lat/lon coordinates found.');

  const projRaw = projectGpsToLocal(raw);
  const filtered = [raw[0]];
  let lastP = projRaw.pts[0];
  for (let i = 1; i < raw.length - 1; i++) {
    const cur = projRaw.pts[i];
    if (Math.hypot(cur.x - lastP.x, cur.z - lastP.z) >= 15.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, tarmac: 0, jump: 0 };
  });

  const tmp = projectGpsToLocal(smoothed).pts;
  for (let i = 1; i < smoothed.length - 1; i++) {
    const a = tmp[i - 1], b = tmp[i], c = tmp[i + 1];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2);
    const turnSign = -Math.sign(cross);
    if (Math.abs(cross) > 0.16) smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.0, 1.4, 4.5);
    if ((b.y - a.y) / l1 - (c.y - b.y) / l2 > 0.08) smoothed[i].jump = 1.0;
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, isCustom: true };
}

// =========================================================================
// 3. HIGH-FIDELITY PBR PORTUGUESE GRAVEL, TARMAC & MINHO LANDMARK TEXTURES
// =========================================================================
function createFafeTextures() {
  const makeTex = (w, h, drawFn, repeat = false, isSRGB = true) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if (isSRGB) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
    t.needsUpdate = true;
    return t;
  };

  let seed = 2024;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 High-Fidelity Terracotta Portuguese Gravel Surface
  const gravelAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    const baseG = ctx.createLinearGradient(0, 0, w, 0);
    baseG.addColorStop(0.00, '#5a6338');
    baseG.addColorStop(0.06, '#846240');
    baseG.addColorStop(0.14, '#ae7e4b');
    baseG.addColorStop(0.50, '#c29058');
    baseG.addColorStop(0.86, '#ae7e4b');
    baseG.addColorStop(0.94, '#846240');
    baseG.addColorStop(1.00, '#5a6338');
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 0, w, h);

    // Twin compacted darker rally wheel ruts
    [0.31, 0.69].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.14), 0, w * (u + 0.14), 0);
      rg.addColorStop(0.0, 'rgba(84, 52, 26, 0.0)');
      rg.addColorStop(0.5, 'rgba(76, 46, 20, 0.48)');
      rg.addColorStop(1.0, 'rgba(84, 52, 26, 0.0)');
      ctx.fillStyle = rg;
      ctx.fillRect(w * (u - 0.14), 0, w * 0.28, h);
    });

    // Loose bright marble-gravel ridge down center & shoulders
    [0.08, 0.50, 0.92].forEach((u) => {
      const bg = ctx.createLinearGradient(w * (u - 0.05), 0, w * (u + 0.05), 0);
      bg.addColorStop(0.0, 'rgba(232, 196, 148, 0)');
      bg.addColorStop(0.5, 'rgba(232, 196, 148, 0.36)');
      bg.addColorStop(1.0, 'rgba(232, 196, 148, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(w * (u - 0.05), 0, w * 0.10, h);
    });

    // Subtle washboard gravel ripples
    for (let y = 0; y < h; y += 24) {
      ctx.fillStyle = y % 48 === 0 ? 'rgba(74, 48, 24, 0.07)' : 'rgba(248, 224, 188, 0.05)';
      ctx.fillRect(w * 0.10, y, w * 0.80, 7);
    }

    // 40,000 scattered Portuguese granite & terracotta gravel pebbles
    for (let i = 0; i < 40000; i++) {
      const x = rand() * w, y = rand() * h;
      const v = rand();
      ctx.fillStyle = v > 0.72
        ? `rgba(238, 212, 174, ${0.24 + rand() * 0.28})`
        : v > 0.32
          ? `rgba(124, 82, 44, ${0.24 + rand() * 0.24})`
          : `rgba(68, 50, 36, ${0.28 + rand() * 0.26})`;
      const sz = 1.6 + rand() * 4.2;
      ctx.fillRect(x, y, sz, sz * (1.1 + rand() * 1.4));
    }
  }, true, true);

  // 1B. Dedicated High-Res Gravel Pebble Bump Map
  const gravelBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    [0.31, 0.69].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.12), 0, w * (u + 0.12), 0);
      rg.addColorStop(0, 'rgba(56,56,56,0)'); rg.addColorStop(0.5, 'rgba(52,52,52,0.45)'); rg.addColorStop(1, 'rgba(56,56,56,0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.12), 0, w * 0.24, h);
    });
    for (let i = 0; i < 22000; i++) {
      const v = Math.floor(68 + rand() * 158);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 4);
    }
  }, true, false);

  // 2. Confurco Dusty Portuguese Tarmac Overlay Texture
  const tarmacTex = makeTex(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#30353d'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) {
      const v = 34 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.45)`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 3);
    }
    const lDust = ctx.createLinearGradient(0, 0, w * 0.24, 0);
    lDust.addColorStop(0, 'rgba(182, 132, 78, 0.84)'); lDust.addColorStop(1, 'rgba(182, 132, 78, 0)');
    ctx.fillStyle = lDust; ctx.fillRect(0, 0, w * 0.24, h);
    const rDust = ctx.createLinearGradient(w * 0.76, 0, w, 0);
    rDust.addColorStop(0, 'rgba(182, 132, 78, 0)'); rDust.addColorStop(1, 'rgba(182, 132, 78, 0.84)');
    ctx.fillStyle = rDust; ctx.fillRect(w * 0.76, 0, w * 0.24, h);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.68)';
    ctx.fillRect(w * 0.055, 0, w * 0.018, h); ctx.fillRect(w * 0.927, 0, w * 0.018, h);
    for (let y = 24; y < h; y += 140) ctx.fillRect(w * 0.49, y, w * 0.020, 64);
  }, true, true);

  // 3. Gravel Embankment, Drystone Wall, Peeling Eucalyptus Bark & Portugal Flag
  const bermTex = makeTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#4f6138'); g.addColorStop(0.45, '#7c6543'); g.addColorStop(1.0, '#966d42');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(65, 80, 42, 0.32)' : 'rgba(165, 126, 78, 0.30)';
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  }, true, true);

  const drystoneTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#403e38'; ctx.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -(r % 2) * 34;
      while (x < w + 64) {
        const bw = 48 + Math.floor(rand() * 44);
        const s = 112 + Math.floor(rand() * 42);
        ctx.fillStyle = `rgb(${s + 8},${s + 4},${s - 4})`;
        ctx.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6);
        if (rand() > 0.65) { ctx.fillStyle = 'rgba(84, 108, 48, 0.36)'; ctx.fillRect(x + 6, r * rh + 4, bw - 14, 10); }
        x += bw;
      }
    }
  }, true, true);

  const eucBarkTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8c0b4'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = rand() > 0.45 ? '#8a7e6e' : '#dfd9ce';
      ctx.fillRect(rand() * w, rand() * h, 10 + rand() * 24, 65 + rand() * 140);
    }
  }, true, true);

  const portugalFlagTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#046a38'; ctx.fillRect(0, 0, w * 0.40, h);
    ctx.fillStyle = '#da291c'; ctx.fillRect(w * 0.40, 0, w * 0.60, h);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(w * 0.40, h * 0.50, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#da291c'; ctx.fillRect(w * 0.40 - 15, h * 0.50 - 18, 30, 36);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.40 - 9, h * 0.50 - 12, 18, 24);
  });

  const makeArchTex = (title, sub, accentHex) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0d2244'; ctx.fillRect(0, 0, w, h);
    const sq = 32;
    for (let r = 0; r < h / sq; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#0f172a';
        ctx.fillRect(c * sq, r * sq, sq, sq); ctx.fillRect(w - (c + 1) * sq, r * sq, sq, sq);
      }
    }
    ctx.fillStyle = accentHex; ctx.fillRect(128, 0, w - 256, 20);
    ctx.fillStyle = '#facc15'; ctx.fillRect(128, h - 20, w - 256, 20);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 72px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w * 0.5, h * 0.42);
    ctx.fillStyle = '#fde047'; ctx.font = '800 32px JetBrains Mono, monospace';
    ctx.fillText(sub, w * 0.5, h * 0.76);
  });

  const sponsorFenceTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0b3c8c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, 24); ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 68px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('VODAFONE · PIRELLI · WRC FAFE', w * 0.5, h * 0.52);
  });

  const wrcTapeTex = makeTex(256, 32, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dc2626';
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 24, 0); ctx.lineTo(x + 12, h); ctx.lineTo(x - 12, h); ctx.closePath(); ctx.fill();
    }
  }, true, true);
  wrcTapeTex.repeat.set(3, 1);

  const jumpSignTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.moveTo(28, 194); ctx.quadraticCurveTo(128, 86, 228, 194); ctx.lineTo(228, 210); ctx.lineTo(28, 210); ctx.closePath(); ctx.fill();
    ctx.font = '900 44px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JUMP', w * 0.5, 76);
  });

  const strawTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#d4a64a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#e4be67' : '#a87826';
      ctx.fillRect(rand() * w, rand() * h, 14, 2);
    }
    ctx.fillStyle = '#6b4f2a'; ctx.fillRect(w * 0.25, 0, 5, h); ctx.fillRect(w * 0.75, 0, 5, h);
  });

  const makeBoard = (txt, bg, fg) => makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fg; ctx.font = '900 72px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, w * 0.5, h * 0.52);
  });

  return {
    gravelAlbedo, gravelBump, tarmacTex, bermTex, drystoneTex, eucBarkTex, portugalFlagTex,
    startArchTex: makeArchTex('RALLY DE PORTUGAL', 'SS19 FAFE · POWER STAGE START', '#16a34a'),
    finishArchTex: makeArchTex('FAFE · FLYING FINISH', 'PEDRA SENTADA · TIMING CONTROL', '#dc2626'),
    sponsorFenceTex, wrcTapeTex, jumpSignTex, strawTex,
    board150Tex: makeBoard('150m', '#f8fafc', '#0b3c8c'),
    board100Tex: makeBoard('100m', '#f8fafc', '#dc2626'),
    board50Tex:  makeBoard('50m',  '#f8fafc', '#dc2626'),
    boardStopTex: makeBoard('STOP', '#dc2626', '#ffffff')
  };
}

// =========================================================================
// 4. HIGH-FIDELITY REAL-WORLD FAFE GRAVEL STAGE BUILDER (Grok-Ready!)
// =========================================================================
function buildFafeFullStage(trackDef, sharedTex) {
  const tex = sharedTex;
  const group = new THREE.Group();
  group.name = `Stage_${trackDef.title}`;

  const projected = projectGpsToLocal(trackDef.gpsPoints);
  const localPts = projected.pts;
  const ctrlPts = localPts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const spline = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.42);
  const rawLen = spline.getLength();
  const nSamples = Math.max(140, Math.ceil(rawLen / STAGE_CONFIG.sampleSpacing));

  const UP = new THREE.Vector3(0, 1, 0);
  const samples = [];
  let accumS = 0;

  function interpProp(t, key) {
    const f = t * (localPts.length - 1);
    const i0 = Math.min(localPts.length - 1, Math.floor(f));
    const i1 = Math.min(localPts.length - 1, i0 + 1);
    const a = f - i0;
    const sa = a * a * (3 - 2 * a);
    return THREE.MathUtils.lerp(localPts[i0][key], localPts[i1][key], sa);
  }

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i <= nSamples; i++) {
    const t = i / nSamples;
    const pos = spline.getPointAt(t);
    const tan = spline.getTangentAt(t).normalize();
    if (i > 0) accumS += pos.distanceTo(samples[i - 1].pos);
    if (pos.x < minX) minX = pos.x; if (pos.x > maxX) maxX = pos.x;
    if (pos.z < minZ) minZ = pos.z; if (pos.z > maxZ) maxZ = pos.z;

    const hTan = new THREE.Vector3(tan.x, 0, tan.z).normalize();
    const left = new THREE.Vector3().crossVectors(UP, hTan).normalize();
    const yaw = Math.atan2(hTan.x, hTan.z);

    samples.push({
      idx: i, t, s: accumS, pos, tan, hTan, left, yaw,
      ele: projected.minEle + pos.y,
      bankRad: THREE.MathUtils.degToRad(interpProp(t, 'bank')),
      tarmacFrac: interpProp(t, 'tarmacFrac'),
      jumpZone: interpProp(t, 'jumpZone'),
      curvature: 0
    });
  }
  const totalLength = accumS;

  for (let i = 1; i < samples.length - 1; i++) {
    const prev = samples[Math.max(0, i - 3)];
    const next = samples[Math.min(samples.length - 1, i + 3)];
    let dYaw = next.yaw - prev.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    samples[i].curvature = dYaw / Math.max(1.0, next.s - prev.s);
  }

  const CELL = 24;
  const spatialGrid = new Map();
  const cellKey = (cx, cz) => `${cx},${cz}`;
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i].pos;
    const k = cellKey(Math.floor(p.x / CELL), Math.floor(p.z / CELL));
    if (!spatialGrid.has(k)) spatialGrid.set(k, []);
    spatialGrid.get(k).push(i);
  }

  function findNearestSample(wx, wz, searchCells = 2) {
    const cx = Math.floor(wx / CELL), cz = Math.floor(wz / CELL);
    let bestIdx = -1, bestDistSq = Infinity;
    for (let dx = -searchCells; dx <= searchCells; dx++) {
      for (let dz = -searchCells; dz <= searchCells; dz++) {
        const list = spatialGrid.get(cellKey(cx + dx, cz + dz));
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const s = samples[list[k]];
          const d2 = (wx - s.pos.x) ** 2 + (wz - s.pos.z) ** 2;
          if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = s.idx; }
        }
      }
    }
    if (bestIdx === -1) {
      for (let i = 0; i < samples.length; i += 6) {
        const s = samples[i];
        const d2 = (wx - s.pos.x) ** 2 + (wz - s.pos.z) ** 2;
        if (d2 < bestDistSq) { bestDistSq = d2; bestIdx = s.idx; }
      }
    }
    return { sample: samples[bestIdx], dist: Math.sqrt(bestDistSq) };
  }

  function findLandmarkSample(tag, fallbackFrac) {
    const ptIdx = localPts.findIndex((p) => p.landmark === tag);
    if (ptIdx >= 0) {
      const targetT = ptIdx / (localPts.length - 1);
      return samples[Math.min(samples.length - 1, Math.round(targetT * (samples.length - 1)))];
    }
    return samples[Math.min(samples.length - 1, Math.round(fallbackFrac * (samples.length - 1)))];
  }

  const sStart    = samples[Math.min(6, samples.length - 1)];
  const sConfurco = findLandmarkSample('confurco', 0.19);
  const sTurbines = findLandmarkSample('turbines', 0.48);
  const sJump     = findLandmarkSample('jump', 0.80);
  const sFinish   = samples[Math.max(0, samples.length - 14)];

  const hw = STAGE_CONFIG.halfWidth;
  const shw = STAGE_CONFIG.shoulderWidth;

  const mats = {
    gravel: new THREE.MeshStandardMaterial({
      map: tex.gravelAlbedo, bumpMap: tex.gravelBump, bumpScale: 0.050,
      roughness: 0.92, metalness: 0.02
    }),
    tarmac: new THREE.MeshStandardMaterial({
      map: tex.tarmacTex, bumpMap: tex.gravelBump, bumpScale: 0.018,
      roughness: 0.80, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2
    }),
    berm: new THREE.MeshStandardMaterial({ map: tex.bermTex, roughness: 0.96, metalness: 0.02 }),
    drystone: new THREE.MeshStandardMaterial({ map: tex.drystoneTex, roughness: 0.94 }),
    portugalFlag: new THREE.MeshStandardMaterial({ map: tex.portugalFlagTex, roughness: 0.58, side: THREE.DoubleSide }),
    minhoWall: new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.88 }),
    terracottaRoof: new THREE.MeshStandardMaterial({ color: 0xb8532a, roughness: 0.82 }),
    windowDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.2 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.38 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x26303d, metalness: 0.55, roughness: 0.48 }),
    whiteTurbine: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.36, metalness: 0.14 }),
    redStripe: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
    woodStake: new THREE.MeshStandardMaterial({ color: 0x7a5738, roughness: 0.92 }),
    wrcTape: new THREE.MeshStandardMaterial({ map: tex.wrcTapeTex, roughness: 0.46, side: THREE.DoubleSide }),
    sponsorFence: new THREE.MeshStandardMaterial({ map: tex.sponsorFenceTex, roughness: 0.54, side: THREE.DoubleSide }),
    jumpSign: new THREE.MeshStandardMaterial({ map: tex.jumpSignTex, roughness: 0.38 }),
    straw: new THREE.MeshStandardMaterial({ map: tex.strawTex, roughness: 0.94 }),
    tentBlue: new THREE.MeshStandardMaterial({ color: 0x0b3c8c, roughness: 0.68, side: THREE.DoubleSide }),
    tentRed: new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.68, side: THREE.DoubleSide }),
    archPillar: new THREE.MeshStandardMaterial({ color: 0x0d2244, roughness: 0.48 }),
    startBanner: new THREE.MeshStandardMaterial({ map: tex.startArchTex, roughness: 0.38 }),
    finishBanner: new THREE.MeshStandardMaterial({ map: tex.finishArchTex, roughness: 0.38 }),
    board150: new THREE.MeshStandardMaterial({ map: tex.board150Tex, roughness: 0.38 }),
    board100: new THREE.MeshStandardMaterial({ map: tex.board100Tex, roughness: 0.38 }),
    board50:  new THREE.MeshStandardMaterial({ map: tex.board50Tex,  roughness: 0.38 }),
    boardStop: new THREE.MeshStandardMaterial({ map: tex.boardStopTex, roughness: 0.38 }),
    zoneJumpDebug: new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    zoneTarmacDebug: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
  };

  function roadPoint(s, lat, dy = 0) {
    const bankY = Math.sin(s.bankRad) * lat;
    return new THREE.Vector3(s.pos.x + s.left.x * lat, s.pos.y + bankY + dy, s.pos.z + s.left.z * lat);
  }

  function buildRibbon(colsDef, mat, uvRepeatsPerMeter, filterFn = null) {
    const nC = colsDef.length;
    const pos = [], uvs = [], idx = [];
    const remap = new Int32Array(samples.length).fill(-1);
    let rowCount = 0;

    for (let i = 0; i < samples.length; i++) {
      if (filterFn && !filterFn(samples[i])) continue;
      remap[i] = rowCount++;
      const s = samples[i], v = s.s * uvRepeatsPerMeter;
      for (let c = 0; c < nC; c++) {
        const { lat, dy, u } = colsDef[c](s);
        const pt = roadPoint(s, lat, dy);
        pos.push(pt.x, pt.y, pt.z); uvs.push(u, v);
      }
    }
    for (let i = 0; i < samples.length - 1; i++) {
      const r0 = remap[i], r1 = remap[i + 1];
      if (r0 < 0 || r1 < 0) continue;
      for (let c = 0; c < nC - 1; c++) {
        const a = r0 * nC + c, b = a + 1, d = r1 * nC + c, e = d + 1;
        idx.push(a, d, b, b, d, e);
      }
    }
    if (idx.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  // Main 7-Column Crowned Terracotta Gravel Stage Ribbon
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.042, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.068, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.082, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.068, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.042, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
  ], mats.gravel, 1 / 14);

  // Confurco Tarmac S-Bend Overlay Ribbon
  buildRibbon([
    () => ({ lat: -hw * 0.98, dy: 0.015, u: 0.00 }),
    () => ({ lat: -hw * 0.48, dy: 0.072, u: 0.25 }),
    () => ({ lat:  0.0,       dy: 0.095, u: 0.50 }),
    () => ({ lat:  hw * 0.48, dy: 0.072, u: 0.75 }),
    () => ({ lat:  hw * 0.98, dy: 0.015, u: 1.00 })
  ], mats.tarmac, 1 / 14, (s) => s.tarmacFrac > 0.30);

  // Continuous Sloped Terracotta Gravel Berms & Embankment Skirts
  buildRibbon([
    () => ({ lat: -hw - shw - 2.2, dy: -4.8, u: 0.0 }),
    () => ({ lat: -hw - shw * 0.5, dy:  0.14, u: 0.55 }),
    () => ({ lat: -hw,             dy:  0.00, u: 1.0 })
  ], mats.berm, 1 / 12);

  buildRibbon([
    () => ({ lat: hw,             dy:  0.00, u: 1.0 }),
    () => ({ lat: hw + shw * 0.5, dy:  0.14, u: 0.55 }),
    () => ({ lat: hw + shw + 2.2, dy: -4.8, u: 0.0 })
  ], mats.berm, 1 / 12);

  // Toggleable Jump Crest & Confurco Tarmac Zone Debug Overlay
  const zoneDebugGroup = new THREE.Group();
  zoneDebugGroup.visible = false;
  group.add(zoneDebugGroup);
  const addZoneOverlay = (filterFn, mat) => {
    const m = buildRibbon([
      () => ({ lat: -hw, dy: 0.16, u: 0 }),
      () => ({ lat:  hw, dy: 0.16, u: 1 })
    ], mat, 1 / 10, filterFn);
    if (m) { group.remove(m); zoneDebugGroup.add(m); }
  };
  addZoneOverlay((s) => s.jumpZone > 0.25, mats.zoneJumpDebug);
  addZoneOverlay((s) => s.tarmacFrac > 0.30, mats.zoneTarmacDebug);

  // -----------------------------------------------------------------------
  // B. HIGH-RES 7.5m ±90m CULLED SERRA DE FAFE MOORLAND TERRAIN
  // -----------------------------------------------------------------------
  function hash2(x, z) {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function noise2(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  const maxCorridorD = STAGE_CONFIG.terrainCorridorMaxDist;

  function evaluateCorridorTerrain(wx, wz) {
    const cx = Math.floor(wx / CELL), cz = Math.floor(wz / CELL);
    let minDistSq = Infinity, nearest = null, wSum = 0, ySum = 0;

    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const list = spatialGrid.get(cellKey(cx + dx, cz + dz));
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const s = samples[list[k]];
          const d2 = (wx - s.pos.x) ** 2 + (wz - s.pos.z) ** 2;
          if (d2 < minDistSq) { minDistSq = d2; nearest = s; }
          if (d2 < maxCorridorD * maxCorridorD) {
            const w = 1.0 / (d2 + 22.0);
            wSum += w;
            ySum += w * (s.pos.y - 0.50);
          }
        }
      }
    }

    if (!nearest) return { active: false, y: 0, dist: Infinity };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 16, dist: dMin };

    const roadShelf = nearest.pos.y - 0.45;
    if (dMin < 6.6) return { active: true, y: roadShelf, dist: dMin };

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 6.6, 16.0);

    const hills = (noise2(wx * 0.026, wz * 0.026) - 0.44) * 16.5 + (noise2(wx * 0.072, wz * 0.072) - 0.48) * 4.2;
    const dConf = Math.hypot(wx - sConfurco.pos.x, wz - sConfurco.pos.z);
    const dJump = Math.hypot(wx - sJump.pos.x, wz - sJump.pos.z);
    const bowlLift = ((dConf < 52 ? (1 - dConf / 52) : 0) + (dJump < 58 ? (1 - dJump / 58) : 0))
                   * THREE.MathUtils.smoothstep(dMin, 10.0, 32.0) * 8.0;
    const edgeDrop = -15.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.70, maxCorridorD), 1.6);

    const targetY = idwY + (hills + bowlLift) * tFromShelf + edgeDrop;
    return { active: true, y: THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf), dist: dMin };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightCorridorTerrain() {
    const pad = maxCorridorD + 12;
    const tMinX = minX - pad, tMaxX = maxX + pad, tMinZ = minZ - pad, tMaxZ = maxZ + pad;
    const step = STAGE_CONFIG.terrainCellSize;
    const segX = Math.max(28, Math.ceil((tMaxX - tMinX) / step));
    const segZ = Math.max(28, Math.ceil((tMaxZ - tMinZ) / step));
    const cols = segX + 1, rows = segZ + 1;

    const xs = new Float32Array(cols), zs = new Float32Array(rows);
    for (let ix = 0; ix < cols; ix++) xs[ix] = THREE.MathUtils.lerp(tMinX, tMaxX, ix / segX);
    for (let iz = 0; iz < rows; iz++) zs[iz] = THREE.MathUtils.lerp(tMinZ, tMaxZ, iz / segZ);

    const heights = new Float32Array(cols * rows);
    const active  = new Uint8Array(cols * rows);
    const vertRemap = new Int32Array(cols * rows).fill(-1);

    let activeCount = 0;
    for (let iz = 0; iz < rows; iz++) {
      for (let ix = 0; ix < cols; ix++) {
        const k = iz * cols + ix;
        const res = evaluateCorridorTerrain(xs[ix], zs[iz]);
        heights[k] = res.y;
        if (res.active) { active[k] = 1; activeCount++; }
      }
    }
    terrainCullPct = Math.round((1 - activeCount / (cols * rows)) * 100);

    const pos = [], col = [], idx = [];
    const tmpC = new THREE.Color();
    const cOlive    = new THREE.Color(0x465b2d);
    const cGorse    = new THREE.Color(0x888438);
    const cTerra    = new THREE.Color(0x9a6b42);
    const cGranite  = new THREE.Color(0x868178);

    for (let iz = 0; iz < rows; iz++) {
      for (let ix = 0; ix < cols; ix++) {
        const k = iz * cols + ix;
        if (!active[k]) continue;
        vertRemap[k] = pos.length / 3;
        const x = xs[ix], z = zs[iz], y = heights[k];
        pos.push(x, y, z);

        const hL = active[iz * cols + Math.max(0, ix - 1)] ? heights[iz * cols + Math.max(0, ix - 1)] : y;
        const hR = active[iz * cols + Math.min(cols - 1, ix + 1)] ? heights[iz * cols + Math.min(cols - 1, ix + 1)] : y;
        const hD = active[Math.max(0, iz - 1) * cols + ix] ? heights[Math.max(0, iz - 1) * cols + ix] : y;
        const hU = active[Math.min(rows - 1, iz + 1) * cols + ix] ? heights[Math.min(rows - 1, iz + 1) * cols + ix] : y;
        const slope = Math.hypot((hR - hL) / (2 * step), (hU - hD) / (2 * step));

        const scrubN = noise2(x * 0.04, z * 0.04);
        tmpC.copy(cOlive).lerp(cGorse, THREE.MathUtils.smoothstep(scrubN, 0.30, 0.78));
        tmpC.lerp(cTerra, THREE.MathUtils.smoothstep(slope, 0.25, 0.62) * 0.55);
        tmpC.lerp(cGranite, THREE.MathUtils.smoothstep(slope, 0.48, 0.95) * 0.85);

        const jit = (hash2(ix * 1.7, iz * 2.3) - 0.5) * 0.048;
        col.push(
          THREE.MathUtils.clamp(tmpC.r + jit, 0, 1),
          THREE.MathUtils.clamp(tmpC.g + jit, 0, 1),
          THREE.MathUtils.clamp(tmpC.b + jit, 0, 1)
        );
      }
    }

    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const va = vertRemap[iz * cols + ix], vb = vertRemap[iz * cols + ix + 1];
        const vd = vertRemap[(iz + 1) * cols + ix], vc = vertRemap[(iz + 1) * cols + ix + 1];
        if (va >= 0 && vb >= 0 && vc >= 0 && vd >= 0) idx.push(va, vd, vb, vb, vd, vc);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.94, metalness: 0.02, flatShading: true
    }));
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  })();

  // -----------------------------------------------------------------------
  // C. INSTANCED WRC ROADSIDE PROPS (TAPE, STAKES, DRYSTONE WALLS, CROWD, FLAGS)
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();
  const wavingFlags = [];

  (function buildInstancedRallyProps() {
    const stakeMatrices = [], tapeMatrices = [], fenceMatrices = [], baleMatrices = [], dryWallMats = [];
    const crowdSpots = [];

    for (let i = 4; i < samples.length - 6; i++) {
      const s = samples[i];
      const absK = Math.abs(s.curvature);
      const nearConfurco = Math.abs(s.s - sConfurco.s) < 95;
      const nearJump = Math.abs(s.s - sJump.s) < 110;
      const isSpectatorZone = nearConfurco || nearJump || absK > 0.017;

      if (isSpectatorZone && i % 2 === 0) {
        [-1, 1].forEach((side) => {
          const lat = side * (hw + shw + 0.65);
          dummy.position.copy(roadPoint(s, lat, 0.58));
          dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          stakeMatrices.push(dummy.matrix.clone());

          if (i + 2 < samples.length) {
            const pA = roadPoint(s, lat, 0.88), pB = roadPoint(samples[i + 2], lat, 0.88);
            dummy.position.copy(pA).lerp(pB, 0.5); dummy.lookAt(pB); dummy.scale.set(1, 1, pA.distanceTo(pB)); dummy.updateMatrix();
            tapeMatrices.push(dummy.matrix.clone());
          }
        });
      }

      if ((nearJump && Math.abs(s.s - sJump.s) < 62 && i % 3 === 0) || (nearConfurco && Math.abs(s.s - sConfurco.s) < 42 && i % 3 === 0)) {
        [-1, 1].forEach((side) => {
          dummy.position.copy(roadPoint(s, side * (hw + shw + 1.05), 0.56));
          dummy.rotation.set(0, s.yaw + (side > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
          dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          fenceMatrices.push(dummy.matrix.clone());
        });
      }

      if (absK > 0.020 && i % 7 === 0) {
        const insideSide = s.curvature >= 0 ? 1 : -1;
        dummy.position.copy(roadPoint(s, insideSide * (hw + 0.45), 0.28));
        dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        baleMatrices.push(dummy.matrix.clone());
      }

      if ((nearConfurco || nearJump) && i % 4 === 0) {
        const side = nearConfurco ? -1 : 1;
        const p = roadPoint(s, side * (hw + shw + 3.4), 0);
        const tr = evaluateCorridorTerrain(p.x, p.z);
        if (tr.active && tr.dist > hw + shw + 2.0) {
          dummy.position.set(p.x, tr.y + 0.48, p.z);
          dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          dryWallMats.push(dummy.matrix.clone());
        }
      }

      if ((nearJump || nearConfurco) && i % 2 === 0) {
        [-1, 1].forEach((side) => {
          const rows = nearJump ? 4 : 3;
          for (let r = 0; r < rows; r++) {
            const lat = side * (hw + shw + 2.4 + r * 2.2 + ((i * 7 + r * 3) % 10) * 0.14);
            const wx = s.pos.x + s.left.x * lat + (hash2(i, r * 11) - 0.5) * 1.4;
            const wz = s.pos.z + s.left.z * lat + (hash2(r * 13, i) - 0.5) * 1.4;
            const tr = evaluateCorridorTerrain(wx, wz);
            if (tr.active && tr.dist > hw + shw + 1.4) {
              crowdSpots.push({ x: wx, y: tr.y, z: wz, yaw: s.yaw + (side > 0 ? Math.PI : 0) + (hash2(wx, wz) - 0.5) * 0.6, colIdx: (i + r) % 6 });
              if (r === 1 && i % 8 === 0 && wavingFlags.length < 18) {
                const fg = new THREE.Group(); fg.position.set(wx, tr.y, wz);
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 3.6, 5), mats.steel); pole.position.y = 1.8; fg.add(pole);
                const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.90), mats.portugalFlag);
                cloth.position.set(0.74, 3.12, 0); cloth.userData.phase = i * 0.6; fg.add(cloth);
                group.add(fg);
                wavingFlags.push(cloth);
              }
            }
          }
        });
      }
    }

    if (stakeMatrices.length) {
      const stInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 1.25, 0.08), mats.woodStake, stakeMatrices.length);
      stakeMatrices.forEach((m, i) => stInst.setMatrixAt(i, m)); group.add(stInst);
    }
    if (tapeMatrices.length) {
      const tpInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.11, 1.0), mats.wrcTape, tapeMatrices.length);
      tapeMatrices.forEach((m, i) => tpInst.setMatrixAt(i, m)); group.add(tpInst);
    }
    if (fenceMatrices.length) {
      const fnInst = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 1.0, 0.08), mats.sponsorFence, fenceMatrices.length);
      fenceMatrices.forEach((m, i) => fnInst.setMatrixAt(i, m)); group.add(fnInst);
    }
    if (baleMatrices.length) {
      const blInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 0.56, 1.30), mats.straw, baleMatrices.length);
      baleMatrices.forEach((m, i) => blInst.setMatrixAt(i, m)); blInst.castShadow = true; group.add(blInst);
    }
    if (dryWallMats.length) {
      const dwInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 1.05, 8.6), mats.drystone, dryWallMats.length);
      dryWallMats.forEach((m, i) => dwInst.setMatrixAt(i, m)); dwInst.castShadow = true; dwInst.receiveShadow = true; group.add(dwInst);
    }

    if (crowdSpots.length) {
      const bodyInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.19, 0.17, 1.18, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true }), crowdSpots.length);
      const headInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.145, 0), new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.85, flatShading: true }), crowdSpots.length);
      const palette = [0xef4444, 0x2563eb, 0xf59e0b, 0x10b981, 0xf8fafc, 0x1e293b].map((h) => new THREE.Color(h));
      crowdSpots.forEach((c, idx) => {
        dummy.position.set(c.x, c.y + 0.64, c.z); dummy.rotation.set(0, c.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        bodyInst.setMatrixAt(idx, dummy.matrix); bodyInst.setColorAt(idx, palette[c.colIdx]);
        dummy.position.set(c.x, c.y + 1.42, c.z); dummy.updateMatrix();
        headInst.setMatrixAt(idx, dummy.matrix);
      });
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      group.add(bodyInst, headInst);
    }
  })();

  // -----------------------------------------------------------------------
  // D. 4-LAYER HIGH-FIDELITY PORTUGUESE MINHO FLORA & GRANITE OUTCROPS
  //    Layer 1: 4-Tier Maritime Pines
  //    Layer 2: Tall Pale-Barked Peeling Eucalyptus Trees
  //    Layer 3: Golden Gorse & Purple Heather Roadside Scrub Tufts
  //    Layer 4: 320 Minho Granite Boulders
  // -----------------------------------------------------------------------
  (function buildTightForestAndGranite() {
    const mergeGeos = (geos) => {
      const nonIdx = geos.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
      let totalV = 0; nonIdx.forEach((g) => { totalV += g.attributes.position.count; });
      const pos = new Float32Array(totalV * 3), nrm = new Float32Array(totalV * 3);
      let off = 0;
      nonIdx.forEach((g) => {
        g.computeVertexNormals();
        pos.set(g.attributes.position.array, off);
        nrm.set(g.attributes.normal.array, off);
        off += g.attributes.position.array.length;
      });
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      return out;
    };

    const t1 = new THREE.ConeGeometry(2.5, 4.0, 7); t1.translate(0, 4.4, 0);
    const t2 = new THREE.ConeGeometry(1.9, 3.6, 7); t2.translate(0, 6.8, 0);
    const t3 = new THREE.ConeGeometry(1.3, 3.2, 7); t3.translate(0, 9.0, 0);
    const t4 = new THREE.ConeGeometry(0.8, 2.4, 7); t4.translate(0, 10.9, 0);
    const pineFoliageGeo = mergeGeos([t1, t2, t3, t4]);
    const pineTrunkGeo = new THREE.CylinderGeometry(0.20, 0.34, 3.8, 6); pineTrunkGeo.translate(0, 1.9, 0);

    const et1 = new THREE.CylinderGeometry(0.11, 0.24, 7.2, 7); et1.translate(0, 3.6, 0);
    const et2 = new THREE.CylinderGeometry(0.06, 0.11, 2.8, 5); et2.rotateZ(-0.38); et2.translate(0.55, 6.0, 0.1);
    const eucTrunkGeo = mergeGeos([et1, et2]);
    const ePos = eucTrunkGeo.attributes.position, eUvs = new Float32Array(ePos.count * 2);
    for (let i = 0; i < ePos.count; i++) {
      eUvs[i * 2] = Math.atan2(ePos.getX(i), ePos.getZ(i)) / (Math.PI * 2) + 0.5;
      eUvs[i * 2 + 1] = ePos.getY(i) * 0.22;
    }
    eucTrunkGeo.setAttribute('uv', new THREE.BufferAttribute(eUvs, 2));
    const ef1 = new THREE.DodecahedronGeometry(2.1, 0); ef1.translate(-0.2, 7.6, 0);
    const ef2 = new THREE.DodecahedronGeometry(1.7, 0); ef2.translate(1.2, 7.2, 0.3);
    const ef3 = new THREE.DodecahedronGeometry(1.6, 0); ef3.translate(-0.9, 6.6, -0.4);
    const eucFoliageGeo = mergeGeos([ef1, ef2, ef3]);

    const g1 = new THREE.DodecahedronGeometry(0.55, 0); g1.translate(0, 0.42, 0);
    const g2 = new THREE.DodecahedronGeometry(0.42, 0); g2.translate(0.38, 0.32, 0.20);
    const gorseGeo = mergeGeos([g1, g2]);

    const pines = [], eucs = [], gorses = [], boulders = [];
    let pSeed = 9504;
    const prand = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };

    for (let i = 0; i < 4200 && (pines.length + eucs.length) < 1100; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const offset = 11.2 + Math.pow(prand(), 1.2) * 56.0;
      const tx = s.pos.x + s.left.x * side * offset + (prand() - 0.5) * 10;
      const tz = s.pos.z + s.left.z * side * offset + (prand() - 0.5) * 10;

      if (Math.hypot(tx - sJump.pos.x, tz - sJump.pos.z) < 46) continue;
      if (Math.hypot(tx - sConfurco.pos.x, tz - sConfurco.pos.z) < 34) continue;

      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.dist < 10.6) continue;
      const item = { x: tx, y: tr.y - 0.5, z: tz, sc: 0.72 + prand() * 0.72, ry: prand() * Math.PI * 2, shade: prand() };
      if (prand() < 0.30 && eucs.length < 320) eucs.push(item); else pines.push(item);
    }

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      [-1, 1].forEach((side) => {
        if (gorses.length < 1100) {
          const lat = side * (hw + shw + 0.9 + prand() * 7.5);
          const gx = s.pos.x + s.left.x * lat + (prand() - 0.5) * 2.2;
          const gz = s.pos.z + s.left.z * lat + (prand() - 0.5) * 2.2;
          const tr = evaluateCorridorTerrain(gx, gz);
          if (tr.active && tr.dist > hw + shw + 0.4) {
            gorses.push({ x: gx, y: tr.y - 0.08, z: gz, sc: 0.7 + prand() * 0.8, ry: prand() * Math.PI * 2, kind: prand() });
          }
        }
      });
    }

    for (let i = 0; i < 1100 && boulders.length < 320; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const offset = 7.8 + prand() * 40.0;
      const bx = s.pos.x + s.left.x * side * offset;
      const bz = s.pos.z + s.left.z * side * offset;
      const tr = evaluateCorridorTerrain(bx, bz);
      if (!tr.active || tr.dist < 7.4) continue;
      boulders.push({ x: bx, y: tr.y, z: bz, sx: 0.9 + prand() * 2.2, sy: 0.6 + prand() * 1.4, sz: 0.9 + prand() * 2.0, ry: prand() * Math.PI * 2 });
    }

    const tmpCol = new THREE.Color();
    const trunkInst = new THREE.InstancedMesh(pineTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.95 }), pines.length);
    const foliageInst = new THREE.InstancedMesh(pineFoliageGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), pines.length);
    const c1 = new THREE.Color(0x234427), c2 = new THREE.Color(0x375d32), c3 = new THREE.Color(0x4c6835);
    pines.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.9 + t.shade * 0.28), t.sc); dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix); foliageInst.setMatrixAt(i, dummy.matrix);
      foliageInst.setColorAt(i, tmpCol.copy(c1).lerp(t.shade > 0.5 ? c2 : c3, t.shade));
    });
    if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;

    const eucTrI = new THREE.InstancedMesh(eucTrunkGeo, new THREE.MeshStandardMaterial({ map: tex.eucBarkTex, roughness: 0.88 }), eucs.length);
    const eucFlI = new THREE.InstancedMesh(eucFoliageGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true }), eucs.length);
    const eC1 = new THREE.Color(0x4a6b48), eC2 = new THREE.Color(0x6c8860);
    eucs.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc, t.sc); dummy.updateMatrix();
      eucTrI.setMatrixAt(i, dummy.matrix); eucFlI.setMatrixAt(i, dummy.matrix);
      eucFlI.setColorAt(i, tmpCol.copy(eC1).lerp(eC2, t.shade));
    });
    if (eucFlI.instanceColor) eucFlI.instanceColor.needsUpdate = true;

    const gorseI = new THREE.InstancedMesh(gorseGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), gorses.length);
    const gCols = [0x4c682e, 0x5f7432, 0xcba126, 0xddb42c, 0x8a528c].map((h) => new THREE.Color(h));
    gorses.forEach((g, i) => {
      dummy.position.set(g.x, g.y, g.z); dummy.rotation.set(0, g.ry, 0);
      dummy.scale.set(g.sc, g.sc * 0.85, g.sc); dummy.updateMatrix();
      gorseI.setMatrixAt(i, dummy.matrix);
      gorseI.setColorAt(i, gCols[Math.floor(g.kind * gCols.length) % gCols.length]);
    });
    if (gorseI.instanceColor) gorseI.instanceColor.needsUpdate = true;

    const rockInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0x868178, roughness: 0.92, flatShading: true }), boulders.length);
    boulders.forEach((b, i) => {
      dummy.position.set(b.x, b.y + b.sy * 0.35, b.z);
      dummy.rotation.set(i * 0.3, b.ry, i * 0.2);
      dummy.scale.set(b.sx, b.sy, b.sz); dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    });
    group.add(trunkInst, foliageInst, eucTrI, eucFlI, gorseI, rockInst);
  })();

  // -----------------------------------------------------------------------
  // E. REAL FAFE LANDMARKS: WIND TURBINES, CONFURCO FARMHOUSE, PEDRA SENTADA
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);
  const turbineRotors = [];

  const buildWrcArch = (sample, bannerMat) => {
    const ag = new THREE.Group();
    ag.position.copy(sample.pos); ag.rotation.y = sample.yaw;
    landmarks.add(ag);
    const hs = 5.4, h = 5.3;
    [-hs, hs].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 1.35), mats.steel); base.position.set(px, 0.17, 0); ag.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.92, h, 0.92), mats.archPillar); col.position.set(px, h * 0.5 + 0.18, 0); col.castShadow = true; ag.add(col);
    });
    const span = new THREE.Mesh(
      new THREE.BoxGeometry(hs * 2 + 0.92, 1.50, 0.84),
      [mats.archPillar, mats.archPillar, mats.archPillar, mats.archPillar, bannerMat, bannerMat]
    );
    span.position.set(0, h + 0.32, 0); span.castShadow = true; ag.add(span);
  };

  buildWrcArch(sStart, mats.startBanner);
  buildWrcArch(sFinish, mats.finishBanner);

  // FIA 150m / 100m / 50m / STOP Boards
  [{ off: 52, mat: mats.board150 }, { off: 32, mat: mats.board100 }, { off: 18, mat: mats.board50 }].forEach(({ off, mat }) => {
    const sb = samples[Math.max(0, sFinish.idx - off)];
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.06), mat);
    b.position.copy(roadPoint(sb, -(hw + 0.9), 1.35)); b.rotation.y = sb.yaw + Math.PI;
    landmarks.add(b);
  });
  const sStop = samples[Math.min(samples.length - 1, sFinish.idx + 10)];
  const stopBoard = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.06), mats.boardStop);
  stopBoard.position.copy(roadPoint(sStop, -hw - 0.9, 1.40));
  stopBoard.rotation.y = sStop.yaw + Math.PI;
  landmarks.add(stopBoard);

  // Rotating 3-Blade Serra de Fafe Wind Turbines
  if (!trackDef.isCustom) {
    const turbineOffsets = [
      { s: sTurbines, lat:  36, dz: -25 },
      { s: sTurbines, lat: -44, dz:  48 },
      { s: sTurbines, lat:  46, dz:  88 },
      { s: sJump,     lat:  52, dz: -42 },
      { s: sConfurco, lat: -48, dz:  32 }
    ];
    const bladeGeo = new THREE.BoxGeometry(0.65, 16.5, 0.24);
    bladeGeo.translate(0, 8.25, 0);

    turbineOffsets.forEach((cfg, idx) => {
      const wx = cfg.s.pos.x + cfg.s.left.x * cfg.lat;
      const wz = cfg.s.pos.z + cfg.s.left.z * cfg.lat + cfg.dz;
      const tr = evaluateCorridorTerrain(wx, wz);
      const wy = tr.active ? tr.y - 1.0 : cfg.s.pos.y + 4.0;

      const tg = new THREE.Group();
      tg.position.set(wx, wy, wz); tg.rotation.y = 0.45 + idx * 0.12;
      landmarks.add(tg);

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.65, 34.0, 12), mats.whiteTurbine); mast.position.y = 17.0; mast.castShadow = true; tg.add(mast);
      const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.15, 2.2, 12), mats.redStripe); stripe.position.y = 22.0; tg.add(stripe);
      const nacelle = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.1, 4.6), mats.whiteTurbine); nacelle.position.set(0, 34.2, 0.4); tg.add(nacelle);

      const rotor = new THREE.Group();
      rotor.position.set(0, 34.2, 2.85); rotor.rotation.z = idx * 0.9;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.8, 10), mats.whiteTurbine); nose.rotation.x = Math.PI / 2; nose.position.z = 0.65; rotor.add(nose);
      for (let b = 0; b < 3; b++) {
        const arm = new THREE.Group(); arm.rotation.z = (b / 3) * Math.PI * 2;
        const blade = new THREE.Mesh(bladeGeo, mats.whiteTurbine); blade.rotation.y = 0.16;
        arm.add(blade); rotor.add(arm);
      }
      tg.add(rotor);
      turbineRotors.push(rotor);
    });
  }

  (function buildConfurcoAndJumpLandmarks() {
    const addTent = (sample, lat, dy, tentMat) => {
      const p = roadPoint(sample, lat, dy);
      const tr = evaluateCorridorTerrain(p.x, p.z);
      const tg = new THREE.Group();
      tg.position.set(p.x, tr.active ? tr.y : p.y, p.z); tg.rotation.y = sample.yaw;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.05, 4), tentMat);
      roof.position.y = 2.8; roof.rotation.y = Math.PI / 4; roof.castShadow = true; tg.add(roof);
      [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6), mats.steel); leg.position.set(px, 1.175, pz); tg.add(leg);
      });
      landmarks.add(tg);
    };
    addTent(sConfurco, -12.5, 0, mats.tentBlue);
    addTent(sConfurco,  13.2, 0, mats.tentRed);
    addTent(sJump,     -14.5, 0, mats.tentBlue);
    addTent(sJump,      14.0, 0, mats.tentRed);

    const sJumpPre = samples[Math.max(0, sJump.idx - 8)];
    [-1, 1].forEach((side) => {
      const sg = new THREE.Group();
      sg.position.copy(roadPoint(sJumpPre, side * (hw + 1.05), 0)); sg.rotation.y = sJumpPre.yaw + Math.PI;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.6, 7), mats.steel); post.position.y = 1.3; sg.add(post);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.88, 0.05), mats.jumpSign); board.position.y = 2.45; board.rotation.z = Math.PI / 4; sg.add(board);
      landmarks.add(sg);
    });

    // Pedra Sentada Iconic Sitting Boulder & WRC Broadcast TV Tower
    const pStone = roadPoint(sJump, 12.2, 0);
    const trS = evaluateCorridorTerrain(pStone.x, pStone.z);
    const pedra = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 0), new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.90, flatShading: true }));
    pedra.scale.set(1.35, 0.88, 1.15);
    pedra.position.set(pStone.x, (trS.active ? trS.y : pStone.y) + 2.1, pStone.z); pedra.castShadow = true;
    landmarks.add(pedra);

    const tv = new THREE.Group();
    const pTv = roadPoint(sJump, -12.6, 0);
    const trTv = evaluateCorridorTerrain(pTv.x, pTv.z);
    tv.position.set(pTv.x, trTv.active ? trTv.y : pTv.y, pTv.z);
    [[-1.0, -1.0], [1.0, -1.0], [-1.0, 1.0], [1.0, 1.0]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 7.6, 6), mats.steel); leg.position.set(lx, 3.8, lz); tv.add(leg);
    });
    const plat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.6), mats.darkSteel); plat.position.y = 6.2; tv.add(plat);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 2.8), mats.tentBlue); canopy.position.y = 8.3; tv.add(canopy);
    landmarks.add(tv);

    // Whitewashed Terracotta-Roof Portuguese Minho Farmhouse overlooking Confurco Bowl!
    if (!trackDef.isCustom) {
      const fh = new THREE.Group();
      const pFh = roadPoint(sConfurco, -21.0, 0);
      const trFh = evaluateCorridorTerrain(pFh.x, pFh.z);
      fh.position.set(pFh.x, (trFh.active ? trFh.y : pFh.y) - 0.3, pFh.z);
      fh.rotation.y = sConfurco.yaw + 0.45;
      const fBase = new THREE.Mesh(new THREE.BoxGeometry(10.2, 2.2, 6.8), mats.drystone); fBase.position.y = 1.1; fBase.castShadow = true; fh.add(fBase);
      const fUp = new THREE.Mesh(new THREE.BoxGeometry(10.0, 3.2, 6.6), mats.minhoWall); fUp.position.y = 3.8; fUp.castShadow = true; fh.add(fUp);
      [-1, 1].forEach((side) => {
        const rS = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.24, 4.4), mats.terracottaRoof);
        rS.position.set(0, 6.15, side * 1.85); rS.rotation.x = side * 0.42; rS.castShadow = true; fh.add(rS);
      });
      [-3.2, 0, 3.2].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.35), mats.windowDark); win.position.set(wx, 3.9, 3.34); fh.add(win);
      });
      landmarks.add(fh);
    }
  })();

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED WRC PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,                  severity: 6, dir: 'STRAIGHT', label: 'Fafe SS19 Start · Flat Over Crests to Confurco' },
    { sMeters: sConfurco.s - 95,   severity: 2, dir: 'LEFT',     label: 'CAUTION · Confurco Tarmac S-Bend! Surface Change!' },
    { sMeters: sConfurco.s + 65,   severity: 4, dir: 'RIGHT',    label: 'Back to Gravel · Climb to Serra de Fafe Wind Ridge' },
    { sMeters: sTurbines.s - 120,  severity: 5, dir: 'LEFT',     label: 'Fast 5th-Gear Sweepers Past Wind Turbines!' },
    { sMeters: sTurbines.s + 140,  severity: 3, dir: 'RIGHT',    label: 'Granite Rock Cuts · Don\'t Cut Inside Boulders!' },
    { sMeters: sJump.s - 135,      severity: 6, dir: 'CREST',    label: 'FLAT OUT · SALTO DA PEDRA SENTADA BIG JUMP!!' },
    { sMeters: sJump.s + 55,       severity: 4, dir: 'LEFT',     label: 'Land Clean → 4 Left Into Flying Finish Arch!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Stage Start` }];
    let lastS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (s.jumpZone > 0.3 && s.s - lastS > 90) {
        notes.push({ sMeters: Math.max(0, s.s - 60), severity: 6, dir: 'CREST', label: `BIG JUMP OVER CREST · ${Math.round(s.ele)}m` });
        lastS = s.s;
      } else if (k > 0.014 && s.s - lastS > 110) {
        const dir = s.curvature > 0 ? 'LEFT' : 'RIGHT';
        notes.push({ sMeters: Math.max(0, s.s - 50), severity: k > 0.024 ? 1 : 3, dir, label: `${dir} · Gravel` });
        lastS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 120), severity: 6, dir: 'STRAIGHT', label: 'Flat Out → Flying Finish!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + shw + 1.5) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.082 * (1 - (lat / hw) ** 2);
    return sample.pos.y + bankY + 0.14;
  }

  function sampleSurface(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + 0.4) return { surfaceId: 'gravel' };
    return { surfaceId: sample.tarmacFrac > 0.45 ? 'tarmac' : 'gravel' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const limit = hw + shw + 0.4;
    if (Math.abs(lat) > limit) {
      const sign = Math.sign(lat), corr = (Math.abs(lat) - limit) * sign;
      pos.x -= sample.left.x * corr; pos.z -= sample.left.z * corr;
      const vn = vel.x * sample.left.x + vel.z * sample.left.z;
      if (vn * sign > 0) {
        vel.x -= 1.15 * vn * sample.left.x; vel.z -= 1.15 * vn * sample.left.z;
        vel.multiplyScalar(0.82);
        return { hit: true, impulse: Math.abs(vn) };
      }
    }
    return { hit: false, impulse: 0 };
  }

  function getProgress(pos) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const startS = sStart.s;
    const sMeters = Math.max(0, sample.s - startS);
    const effLen = Math.max(1, (totalLength - 42) - startS);
    const nextCorner = pacenotes.find((p) => p.sMeters > sample.s - 25) || pacenotes[pacenotes.length - 1];
    return {
      sMeters, totalLength: effLen, progress01: THREE.MathUtils.clamp(sMeters / effLen, 0, 1),
      lateralOffset: lat, headingYaw: sample.yaw, nextCorner
    };
  }

  function sampleAtS(sMeters) {
    const idx = Math.min(samples.length - 2, Math.max(0, Math.floor((sMeters / totalLength) * (samples.length - 1))));
    const s0 = samples[idx], s1 = samples[idx + 1];
    const frac = THREE.MathUtils.clamp((sMeters - s0.s) / Math.max(0.001, s1.s - s0.s), 0, 1);
    const pos = s0.pos.clone().lerp(s1.pos, frac);
    let dyaw = s1.yaw - s0.yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    return {
      pos, yaw: s0.yaw + dyaw * frac,
      ele: THREE.MathUtils.lerp(s0.ele, s1.ele, frac),
      left: s0.left.clone().lerp(s1.left, frac).normalize(),
      tan: s0.tan.clone().lerp(s1.tan, frac).normalize(),
      curvature: THREE.MathUtils.lerp(s0.curvature, s1.curvature, frac),
      bankRad: THREE.MathUtils.lerp(s0.bankRad, s1.bankRad, frac),
      tarmacFrac: THREE.MathUtils.lerp(s0.tarmacFrac, s1.tarmacFrac, frac),
      jumpZone: THREE.MathUtils.lerp(s0.jumpZone, s1.jumpZone, frac),
      s: sMeters
    };
  }

  let animTime = 0;
  function update(dt) {
    animTime += dt;
    for (let i = 0; i < turbineRotors.length; i++) {
      turbineRotors[i].rotation.z -= dt * (0.72 + (i % 3) * 0.14);
    }
    for (let i = 0; i < wavingFlags.length; i++) {
      const f = wavingFlags[i];
      f.rotation.y = Math.sin(animTime * 4.2 + f.userData.phase) * 0.26;
    }
  }

  function dispose() {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
  }

  return {
    group, samples, totalLength, finishLineS: totalLength - 42, pacenotes,
    minEle: projected.minEle, maxEle: projected.maxEle, elevSpan: projected.elevSpan,
    bounds: { minX, maxX, minZ, maxZ }, terrainCullPct,
    landmarksRef: { start: sStart, confurco: sConfurco, turbines: sTurbines, jump: sJump, finish: sFinish },
    spawns: {
      start:  { x: sStart.pos.x,  y: sStart.pos.y,  z: sStart.pos.z,  yaw: sStart.yaw },
      finish: { x: sFinish.pos.x, y: sFinish.pos.y, z: sFinish.pos.z, yaw: sFinish.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, update, dispose,
    setZoneDebug(on) { zoneDebugGroup.visible = on; },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.gravel.wireframe = on;
      mats.tarmac.wireframe = on;
    }
  };
}

export function buildFafeStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Fafe Power Stage (SS19)',
        subtitle: 'Confurco 617m → Wind Ridge → Pedra Sentada Jump',
        gpsPoints: FAFE_PORTUGAL_GPS,
        isCustom: false,
      };
  const sharedTex = createFafeTextures();
  const built = buildFafeFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'fafe_gravel',
    name: custom ? trackDef.title : 'Fafe Gravel (WRC)',
    loop: !!trackDef.loop || false,
    defaultNight: custom ? false : false,
  });
}
