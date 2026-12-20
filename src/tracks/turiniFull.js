import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 7.6,
  halfWidth: 3.8,
  shoulderWidth: 1.25,
  sampleSpacing: 2.5,
  terrainCorridorMaxDist: 88.0,
  terrainCellSize: 7.5,
  snowLineElevation: 1505.0
};

// =========================================================================
// 1. REAL-WORLD WGS-84 GPS TRACE: D2566 COL DE TURINI (LES LACETS -> 1,607m)
//    Anchored at Moulinet Canyon Approach (43.9672°N, 7.4002°E, 1,390m) up
//    7 consecutive stacked 180° Alpine switchbacks to Col de Turini Summit
//    (43.9772°N, 7.3916°E, 1,607m — Hôtel Les Trois Vallées)
// =========================================================================
const COL_DE_TURINI_D2566_GPS = [
  // Section 0: Lower Canyon S-Bends -> Overhanging Limestone & Icicle Cliff Gallery (1,390m -> 1,430m)
  { lat: 43.96720, lon: 7.40020, ele: 1390, bank:  0.0, snow: 0.0, wall: -1, landmark: 'start' },
  { lat: 43.96785, lon: 7.39975, ele: 1397, bank:  2.4, snow: 0.0, wall: -1 },
  { lat: 43.96858, lon: 7.39995, ele: 1406, bank: -2.8, snow: 0.0, wall: -1 },
  { lat: 43.96935, lon: 7.39945, ele: 1415, bank:  1.8, snow: 0.0, wall: -1, landmark: 'gallery' },
  { lat: 43.97010, lon: 7.39870, ele: 1425, bank: -2.6, snow: 0.0, wall: -1 },
  { lat: 43.97070, lon: 7.39895, ele: 1433, bank:  2.2, snow: 0.0, wall: -1 },

  // Section 1: LES LACETS DU TURINI — 7 Consecutive Stacked 180° Mountain Switchbacks!
  // Hairpin #1 (Left 180° — Wet Tarmac, 1,444m)
  { lat: 43.97135, lon: 7.39880, ele: 1440, bank:  2.8, snow: 0.0, wall: -1 },
  { lat: 43.97165, lon: 7.39832, ele: 1446, bank:  5.0, snow: 0.0, wall: -1, landmark: 'hp1' },
  { lat: 43.97128, lon: 7.39765, ele: 1453, bank:  2.4, snow: 0.0, wall:  1 },

  // Hairpin #2 (Right 180° — Wet Tarmac, 1,466m)
  { lat: 43.97072, lon: 7.39655, ele: 1461, bank: -2.6, snow: 0.1, wall:  1 },
  { lat: 43.97092, lon: 7.39605, ele: 1468, bank: -5.0, snow: 0.2, wall:  1, landmark: 'hp2' },
  { lat: 43.97162, lon: 7.39642, ele: 1475, bank: -2.4, snow: 0.2, wall: -1 },

  // Hairpin #3 (Left 180° — Patchy Slush Entering Snow Line, 1,488m)
  { lat: 43.97242, lon: 7.39735, ele: 1483, bank:  2.6, snow: 0.3, wall: -1 },
  { lat: 43.97282, lon: 7.39702, ele: 1490, bank:  5.2, snow: 0.4, wall: -1, landmark: 'hp3' },
  { lat: 43.97252, lon: 7.39618, ele: 1498, bank:  2.2, snow: 0.5, wall:  1 },

  // Hairpin #4 (Right 180° — CROSSING THE 1,505m SNOW & BLACK-ICE LINE!)
  { lat: 43.97205, lon: 7.39492, ele: 1506, bank: -2.6, snow: 0.8, wall:  1 },
  { lat: 43.97238, lon: 7.39440, ele: 1514, bank: -5.2, snow: 1.0, wall:  1, landmark: 'hp4' },
  { lat: 43.97305, lon: 7.39482, ele: 1522, bank: -2.4, snow: 1.0, wall: -1 },

  // Hairpin #5 (Left 180° — Snow-Covered Ice Switchback, 1,536m)
  { lat: 43.97385, lon: 7.39565, ele: 1530, bank:  2.8, snow: 1.0, wall: -1 },
  { lat: 43.97425, lon: 7.39525, ele: 1538, bank:  5.2, snow: 1.0, wall: -1, landmark: 'hp5' },
  { lat: 43.97398, lon: 7.39438, ele: 1546, bank:  2.2, snow: 1.0, wall:  1 },

  // Hairpin #6 (Right 180° — Night of the Long Knives Flare Arena!, 1,562m)
  { lat: 43.97362, lon: 7.39318, ele: 1555, bank: -2.8, snow: 1.0, wall:  1 },
  { lat: 43.97398, lon: 7.39268, ele: 1563, bank: -5.4, snow: 1.0, wall:  1, landmark: 'hp6' },
  { lat: 43.97468, lon: 7.39305, ele: 1571, bank: -2.4, snow: 1.0, wall: -1 },

  // Hairpin #7 (Left 180° — Final Snow Hairpin Before Summit Chicane, 1,586m)
  { lat: 43.97545, lon: 7.39375, ele: 1579, bank:  2.8, snow: 1.0, wall: -1 },
  { lat: 43.97585, lon: 7.39332, ele: 1587, bank:  5.2, snow: 1.0, wall: -1, landmark: 'hp7' },
  { lat: 43.97575, lon: 7.39235, ele: 1595, bank:  2.0, snow: 1.0, wall:  0 },

  // Section 2: Flare-Lit Summit S-Chicane -> Col de Turini 1,607m Crossroads & Hôtel Les Trois Vallées
  { lat: 43.97648, lon: 7.39210, ele: 1602, bank: -2.2, snow: 1.0, wall:  0 },
  { lat: 43.97720, lon: 7.39160, ele: 1607, bank:  0.0, snow: 1.0, wall:  0, landmark: 'summit' }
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
  const mPerLat = 111112.0; // Accurate WGS-84 scale at 43.97°N
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
    snow: p.snow ?? (p.ele >= STAGE_CONFIG.snowLineElevation ? 1.0 : 0.0),
    wallSide: p.wall ?? -1,
    landmark: p.landmark || null
  }));
  return { pts, minEle, maxEle, elevClimb: maxEle - minEle };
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
    const ele = eleNode ? parseFloat(eleNode.textContent) : 1400;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    raw.push({ lat, lon, ele: Number.isFinite(ele) ? ele : 1400 });
  }
  if (raw.length < 4) throw new Error('No valid lat/lon coordinates found.');

  const projRaw = projectGpsToLocal(raw);
  const filtered = [raw[0]];
  let lastP = projRaw.pts[0];
  for (let i = 1; i < raw.length - 1; i++) {
    const cur = projRaw.pts[i];
    if (Math.hypot(cur.x - lastP.x, cur.z - lastP.z) >= 14.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  let minE = Infinity, maxE = -Infinity;
  filtered.forEach((p) => { if (p.ele < minE) minE = p.ele; if (p.ele > maxE) maxE = p.ele; });
  const midE = (minE + maxE) * 0.5;

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    const e = prev * 0.25 + p.ele * 0.5 + next * 0.25;
    return { ...p, ele: e, bank: 0, snow: e > midE ? 1.0 : 0.0, wall: -1 };
  });

  const tmp = projectGpsToLocal(smoothed).pts;
  for (let i = 1; i < smoothed.length - 1; i++) {
    const a = tmp[i - 1], b = tmp[i], c = tmp[i + 1];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2);
    const turnSign = -Math.sign(cross);
    if (Math.abs(cross) > 0.16) {
      smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.5, 1.6, 5.0);
      smoothed[i].wall = -turnSign;
    }
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, isCustom: true };
}

// =========================================================================
// 3. HIGH-FIDELITY PBR MONTE CARLO WET TARMAC, SNOW/ICE & ALPINE TEXTURES
// =========================================================================
function createTuriniTextures() {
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

  let seed = 16070;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 Glistening Wet French Mountain Tarmac (Lower Canyon & Hairpins 1–3)
  const wetTarmacAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#212730'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40000; i++) {
      const v = 22 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 3},${v + 8},0.46)`;
      ctx.fillRect(rand() * w, rand() * h, 1.8 + rand() * 3.2, 1.8 + rand() * 3.2);
    }
    // Wet glossy tire-swept tracks
    [0.24, 0.38, 0.62, 0.76].forEach((u) => {
      const g = ctx.createLinearGradient(w * (u - 0.08), 0, w * (u + 0.08), 0);
      g.addColorStop(0, 'rgba(8,12,18,0)'); g.addColorStop(0.5, 'rgba(8,12,18,0.44)'); g.addColorStop(1, 'rgba(8,12,18,0)');
      ctx.fillStyle = g; ctx.fillRect(w * (u - 0.08), 0, w * 0.16, h);
    });
    // Frost & slush creeping onto road shoulders
    const lSlush = ctx.createLinearGradient(0, 0, w * 0.14, 0);
    lSlush.addColorStop(0, 'rgba(218, 232, 248, 0.85)'); lSlush.addColorStop(1, 'rgba(218, 232, 248, 0)');
    ctx.fillStyle = lSlush; ctx.fillRect(0, 0, w * 0.14, h);
    const rSlush = ctx.createLinearGradient(w * 0.86, 0, w, 0);
    rSlush.addColorStop(0, 'rgba(218, 232, 248, 0)'); rSlush.addColorStop(1, 'rgba(218, 232, 248, 0.85)');
    ctx.fillStyle = rSlush; ctx.fillRect(w * 0.86, 0, w * 0.14, h);

    // French white dashed centerline & edge lines
    ctx.fillStyle = 'rgba(235, 242, 250, 0.78)';
    ctx.fillRect(w * 0.05, 0, w * 0.017, h); ctx.fillRect(w * 0.933, 0, w * 0.017, h);
    for (let y = 24; y < h; y += 160) ctx.fillRect(w * 0.490, y, w * 0.020, 72);
  }, true, true);

  // 1B. Dedicated Tarmac Bump Map & Wet Specular Roughness Map
  const tarmacBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24000; i++) {
      const v = Math.floor(84 + rand() * 102);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, true, false);

  const wetRoughness = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9c9c9c'; ctx.fillRect(0, 0, w, h);
    [0.24, 0.38, 0.62, 0.76].forEach((u) => {
      const g = ctx.createLinearGradient(w * (u - 0.10), 0, w * (u + 0.10), 0);
      g.addColorStop(0, 'rgba(60,60,60,0)'); g.addColorStop(0.5, 'rgba(42,42,42,0.82)'); g.addColorStop(1, 'rgba(60,60,60,0)');
      ctx.fillStyle = g; ctx.fillRect(w * (u - 0.10), 0, w * 0.20, h);
    });
  }, true, false);

  // 2. 2048x1024 Monte Carlo Packed Snow & Glazed Black-Ice Switchback Overlay (Above 1,505m!)
  const snowIceAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#d4e2f2'; ctx.fillRect(0, 0, w, h);
    // Glazed icy dark-blue wheel ruts exposing black ice & wet tarmac peeks!
    [0.30, 0.70].forEach((u) => {
      const g = ctx.createLinearGradient(w * (u - 0.14), 0, w * (u + 0.14), 0);
      g.addColorStop(0.0, 'rgba(44, 56, 72, 0.0)');
      g.addColorStop(0.4, 'rgba(44, 56, 72, 0.65)');
      g.addColorStop(0.5, 'rgba(30, 40, 54, 0.80)');
      g.addColorStop(0.6, 'rgba(44, 56, 72, 0.65)');
      g.addColorStop(1.0, 'rgba(44, 56, 72, 0.0)');
      ctx.fillStyle = g; ctx.fillRect(w * (u - 0.14), 0, w * 0.28, h);
    });
    // Drifted bright snow ridges on edges & centerline
    [0.08, 0.50, 0.92].forEach((u) => {
      const sg = ctx.createLinearGradient(w * (u - 0.07), 0, w * (u + 0.07), 0);
      sg.addColorStop(0, 'rgba(246, 250, 255, 0)');
      sg.addColorStop(0.5, 'rgba(246, 250, 255, 0.92)');
      sg.addColorStop(1, 'rgba(246, 250, 255, 0)');
      ctx.fillStyle = sg; ctx.fillRect(w * (u - 0.07), 0, w * 0.14, h);
    });
    for (let i = 0; i < 24000; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(255,255,255,0.42)' : 'rgba(130, 158, 190, 0.34)';
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 4, 2 + rand() * 4);
    }
  }, true, true);

  // 3. Weathered European Alpes-Maritimes Stone Parapet & Cliff Gallery Masonry
  const stoneWallTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#383e46'; ctx.fillRect(0, 0, w, h);
    const rows = 5, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -(r % 2) * 34;
      while (x < w + 64) {
        const bw = 54 + Math.floor(rand() * 44);
        const s = 104 + Math.floor(rand() * 42);
        ctx.fillStyle = `rgb(${s + 8},${s + 4},${s})`;
        ctx.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6);
        if (rand() > 0.62) { ctx.fillStyle = 'rgba(226, 238, 252, 0.36)'; ctx.fillRect(x + 6, r * rh + 4, bw - 14, 9); }
        x += bw;
      }
    }
    const snowTop = ctx.createLinearGradient(0, 0, 0, h * 0.25);
    snowTop.addColorStop(0, 'rgba(240, 246, 255, 0.65)'); snowTop.addColorStop(1, 'rgba(240, 246, 255, 0)');
    ctx.fillStyle = snowTop; ctx.fillRect(0, 0, w, h * 0.25);
  }, true, true);

  // 4. Signs, ACM Monte-Carlo Gantries, Hôtel Les Trois Vallées, Monaco Flag & Glows
  const snowPoleTex = makeTex(64, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f97316'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 44, w, 52); ctx.fillRect(0, 152, w, 52);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, 22);
  });

  const frenchChevronTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.08); ctx.lineTo(w * 0.50, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.50); ctx.lineTo(w * 0.50, h * 0.92);
    ctx.lineTo(w * 0.16, h * 0.92); ctx.lineTo(w * 0.50, h * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  const makeAcmTex = (title, sub) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, w, h);
    const dw = 36, dh = 44;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#b91c1c';
        ctx.fillRect(c * dw, r * dh, dw, dh); ctx.fillRect(w - (c + 1) * dw, r * dh, dw, dh);
      }
    }
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(144, 0, w - 288, 16); ctx.fillRect(144, h - 16, w - 288, 16);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w * 0.5, h * 0.42);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 32px JetBrains Mono, monospace';
    ctx.fillText(sub, w * 0.5, h * 0.76);
  });

  const hotelSignTex = makeTex(512, 112, (ctx, w, h) => {
    ctx.fillStyle = '#3b2416'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 7; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#fef3c7'; ctx.font = 'italic 900 36px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HÔTEL LES TROIS VALLÉES', w * 0.5, h * 0.52);
  });

  const colPlaqueTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 12; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#facc15'; ctx.fillRect(w * 0.36, 22, w * 0.28, 42);
    ctx.fillStyle = '#111827'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 26px Inter, sans-serif'; ctx.fillText('D 2566', w * 0.5, 44);
    ctx.font = '900 54px Inter, sans-serif'; ctx.fillText('COL DE TURINI', w * 0.5, 134);
    ctx.fillStyle = '#1d4ed8'; ctx.font = '800 38px JetBrains Mono, monospace'; ctx.fillText('ALT. 1607 m', w * 0.5, 202);
  });

  const chaletWindowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffe3a6'); g.addColorStop(1, '#f59e0b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, w, 16); ctx.fillRect(0, h - 16, w, 16); ctx.fillRect(0, 0, 16, h); ctx.fillRect(w - 16, 0, 16, h);
    ctx.fillRect(w * 0.46, 0, w * 0.08, h); ctx.fillRect(0, h * 0.46, w, h * 0.08);
  });

  const monacoFlagTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#ce1126'; ctx.fillRect(0, 0, w, h * 0.5);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, h * 0.5, w, h * 0.5);
  });

  const flareGlowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.00, 'rgba(255, 240, 232, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 58, 56, 0.85)');
    g.addColorStop(0.56, 'rgba(220, 20, 42, 0.28)');
    g.addColorStop(1.00, 'rgba(180, 10, 20, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  const snowFlakeTex = makeTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.6, 'rgba(226,240,255,0.45)'); g.addColorStop(1, 'rgba(226,240,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    wetTarmacAlbedo, tarmacBump, wetRoughness, snowIceAlbedo, stoneWallTex,
    snowPoleTex, frenchChevronTex, hotelSignTex, colPlaqueTex, chaletWindowTex,
    monacoFlagTex, flareGlowTex, snowFlakeTex,
    startBannerTex: makeAcmTex('RALLYE MONTE-CARLO', 'D2566 LES LACETS · NIGHT STAGE START'),
    summitBannerTex: makeAcmTex('COL DE TURINI · 1607m', 'ACM SUMMIT FINISH · NIGHT OF THE LONG KNIVES')
  };
}

// =========================================================================
// 4. HIGH-FIDELITY COL DE TURINI STAGE BUILDER (ZERO-FLOATING STONEWORK!)
// =========================================================================
function buildTuriniFullStage(trackDef, sharedTex) {
  const tex = sharedTex;
  const group = new THREE.Group();
  group.name = `Stage_${trackDef.title}`;

  const projected = projectGpsToLocal(trackDef.gpsPoints);
  const localPts = projected.pts;
  const ctrlPts = localPts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const spline = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.45);
  const rawLen = spline.getLength();
  const nSamples = Math.max(160, Math.ceil(rawLen / STAGE_CONFIG.sampleSpacing));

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
      snowFrac: interpProp(t, 'snow'),
      wallSide: Math.round(interpProp(t, 'wallSide')),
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

  const sStart   = samples[Math.min(6, samples.length - 1)];
  const sGallery = findLandmarkSample('gallery', 0.11);
  const sHp2     = findLandmarkSample('hp2', 0.36);
  const sHp4     = findLandmarkSample('hp4', 0.56);
  const sHp6     = findLandmarkSample('hp6', 0.77);
  const sSummit  = samples[Math.max(0, samples.length - 10)];

  const hw = STAGE_CONFIG.halfWidth;
  const shw = STAGE_CONFIG.shoulderWidth;

  const mats = {
    wetTarmac: new THREE.MeshStandardMaterial({
      map: tex.wetTarmacAlbedo, bumpMap: tex.tarmacBump, bumpScale: 0.032,
      roughnessMap: tex.wetRoughness, roughness: 0.54, metalness: 0.14
    }),
    snowIce: new THREE.MeshStandardMaterial({
      map: tex.snowIceAlbedo, bumpMap: tex.tarmacBump, bumpScale: 0.025,
      roughness: 0.42, metalness: 0.10, polygonOffset: true, polygonOffsetFactor: -2
    }),
    stoneWall: new THREE.MeshStandardMaterial({ map: tex.stoneWallTex, roughness: 0.92, metalness: 0.04 }),
    snow: new THREE.MeshStandardMaterial({ color: 0xe6effa, roughness: 0.72, flatShading: true }),
    iceCrystal: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.12, clearcoat: 1.0, transparent: true, opacity: 0.78 }),
    snowPole: new THREE.MeshStandardMaterial({ map: tex.snowPoleTex, roughness: 0.42 }),
    chevron: new THREE.MeshStandardMaterial({ map: tex.frenchChevronTex, emissive: 0x1e3a8a, emissiveMap: tex.frenchChevronTex, emissiveIntensity: 0.35, roughness: 0.38 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.62, roughness: 0.40 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x26303d, metalness: 0.55, roughness: 0.48 }),
    acmPillar: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.44 }),
    startBanner: new THREE.MeshStandardMaterial({ map: tex.startBannerTex, emissive: 0x551212, emissiveMap: tex.startBannerTex, emissiveIntensity: 0.35, roughness: 0.36 }),
    summitBanner: new THREE.MeshStandardMaterial({ map: tex.summitBannerTex, emissive: 0x551212, emissiveMap: tex.summitBannerTex, emissiveIntensity: 0.35, roughness: 0.36 }),
    chaletPlaster: new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.90 }),
    chaletTimber: new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.88 }),
    chaletShutter: new THREE.MeshStandardMaterial({ color: 0x8f1d24, roughness: 0.72 }),
    chaletWindow: new THREE.MeshStandardMaterial({ map: tex.chaletWindowTex, emissive: 0xffb84d, emissiveMap: tex.chaletWindowTex, emissiveIntensity: 1.25, roughness: 0.24 }),
    hotelSign: new THREE.MeshStandardMaterial({ map: tex.hotelSignTex, emissive: 0xffcf70, emissiveMap: tex.hotelSignTex, emissiveIntensity: 0.55, roughness: 0.38 }),
    colPlaque: new THREE.MeshStandardMaterial({ map: tex.colPlaqueTex, roughness: 0.36 }),
    monacoFlag: new THREE.MeshStandardMaterial({ map: tex.monacoFlagTex, roughness: 0.58, side: THREE.DoubleSide }),
    flareCore: new THREE.MeshBasicMaterial({ color: 0xffd2ca }),
    flareHalo: new THREE.MeshBasicMaterial({
      map: tex.flareGlowTex, color: 0xff2a38, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }),
    flarePool: new THREE.MeshBasicMaterial({
      map: tex.flareGlowTex, color: 0xff2232, transparent: true, opacity: 0.50,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    iceDebug: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.50, side: THREE.DoubleSide })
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

  // Main 7-Column Crowned Wet Mountain Tarmac Ribbon
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.020, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.034, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.042, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.034, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.020, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
  ], mats.wetTarmac, 1 / 14);

  // Upper Alpine Packed Snow & Black-Ice Switchback Overlay (Above 1,505m Snow Line!)
  buildRibbon([
    () => ({ lat: -hw * 0.99, dy: 0.014, u: 0.00 }),
    () => ({ lat: -hw * 0.50, dy: 0.038, u: 0.25 }),
    () => ({ lat:  0.0,       dy: 0.052, u: 0.50 }),
    () => ({ lat:  hw * 0.50, dy: 0.038, u: 0.75 }),
    () => ({ lat:  hw * 0.99, dy: 0.014, u: 1.00 })
  ], mats.snowIce, 1 / 14, (s) => s.snowFrac > 0.42);

  // Continuous Weathered Stone Roadbed Retaining Skirts grounding the road cleanly into steep cliffs!
  buildRibbon([
    () => ({ lat: -hw - shw - 2.6, dy: -7.5, u: 0.0 }),
    () => ({ lat: -hw - 0.88,      dy:  0.02, u: 0.82 }),
    () => ({ lat: -hw,             dy:  0.00, u: 1.0 })
  ], mats.stoneWall, 1 / 8);

  buildRibbon([
    () => ({ lat: hw,             dy:  0.00, u: 1.0 }),
    () => ({ lat: hw + 0.88,      dy:  0.02, u: 0.82 }),
    () => ({ lat: hw + shw + 2.6, dy: -7.5, u: 0.0 })
  ], mats.stoneWall, 1 / 8);

  // Continuous Extruded European Stone Parapet Walls on Cliff Drop-Offs (Deeply Rooted — Zero Floating!)
  [-1, 1].forEach((side) => {
    const pPos = [], pUvs = [], pIdx = [];
    const baseLat = side * (hw + 0.34);
    const wT = 0.44, wH = 0.84;
    const prof = [
      [0, -0.45], [0, wH], [wT, wH], [wT, -1.85]
    ];

    let run = [];
    const flushRun = () => {
      if (run.length < 3) { run = []; return; }
      const nP = prof.length, vBase = pPos.length / 3;
      for (let k = 0; k < run.length; k++) {
        const s = run[k], v = s.s * 0.25;
        for (let p = 0; p < nP; p++) {
          const pt = roadPoint(s, baseLat + side * prof[p][0], prof[p][1]);
          pPos.push(pt.x, pt.y, pt.z); pUvs.push(p / (nP - 1), v);
        }
      }
      for (let k = 0; k < run.length - 1; k++) {
        for (let p = 0; p < nP - 1; p++) {
          const a = vBase + k * nP + p, b = a + 1, d = vBase + (k + 1) * nP + p, e = d + 1;
          if (side > 0) pIdx.push(a, d, b, b, d, e); else pIdx.push(a, b, d, b, e, d);
        }
      }
      run = [];
    };

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const nearGallery = !trackDef.isCustom && Math.abs(s.s - sGallery.s) < 20.0;
      const activeWall = !nearGallery && s.s > 22 && s.s < totalLength - 40 && (s.wallSide === side || Math.abs(s.curvature) > 0.015 && (s.curvature >= 0 ? -1 : 1) === side);
      if (activeWall) run.push(s); else flushRun();
    }
    flushRun();

    if (pIdx.length) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(pUvs, 2));
      geo.setIndex(pIdx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mats.stoneWall); m.castShadow = true; m.receiveShadow = true;
      group.add(m);
    }
  });

  // Toggleable Snow / Black-Ice Zone Debug Overlay
  const iceDebugGroup = new THREE.Group();
  iceDebugGroup.visible = false;
  group.add(iceDebugGroup);
  const dbgIce = buildRibbon([
    () => ({ lat: -hw, dy: 0.14, u: 0 }),
    () => ({ lat:  hw, dy: 0.14, u: 1 })
  ], mats.iceDebug, 1 / 10, (s) => s.snowFrac > 0.42);
  if (dbgIce) { group.remove(dbgIce); iceDebugGroup.add(dbgIce); }

  // -----------------------------------------------------------------------
  // B. HIGH-RES 7.5m ±88m CULLED ALPINE LIMESTONE & SNOW TERRAIN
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
            const w = 1.0 / (d2 + 20.0);
            wSum += w;
            ySum += w * (s.pos.y - 0.55);
          }
        }
      }
    }

    if (!nearest) return { active: false, y: 0, dist: Infinity, ele: 0 };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 22, dist: dMin, ele: nearest.ele };

    const roadShelf = nearest.pos.y - 0.45;
    if (dMin < 6.4) return { active: true, y: roadShelf, dist: dMin, ele: nearest.ele };

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 6.4, 15.5);

    const crags = (noise2(wx * 0.030, wz * 0.030) - 0.45) * 19.5 + (noise2(wx * 0.080, wz * 0.080) - 0.50) * 5.0;
    const edgeDrop = -18.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.68, maxCorridorD), 1.6);

    let targetY = idwY + crags * tFromShelf + edgeDrop;
    // Flatten summit terrace cleanly under Hôtel Les Trois Vallées
    const dSum = Math.hypot(wx - sSummit.pos.x, wz - sSummit.pos.z);
    if (!trackDef.isCustom && dSum < 30) {
      const fl = 1 - THREE.MathUtils.smoothstep(dSum, 14, 30);
      targetY = THREE.MathUtils.lerp(targetY, sSummit.pos.y - 0.4, fl);
    }

    const y = THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf);
    return { active: true, y, dist: dMin, ele: projected.minEle + y };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightAlpineTerrain() {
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
    const cPineFloor = new THREE.Color(0x1f2e24);
    const cLimestone = new THREE.Color(0x525b68);
    const cSnow      = new THREE.Color(0xdbe8f6);
    const snowThreshY = STAGE_CONFIG.snowLineElevation - projected.minEle;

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

        const snowT = THREE.MathUtils.smoothstep(y, snowThreshY - 38, snowThreshY + 18);
        tmpC.copy(cPineFloor).lerp(cSnow, snowT * 0.92);
        tmpC.lerp(cLimestone, THREE.MathUtils.smoothstep(slope, 0.45, 1.05) * 0.85);

        const jit = (hash2(ix * 1.7, iz * 2.3) - 0.5) * 0.045;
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
      vertexColors: true, roughness: 0.88, metalness: 0.03, flatShading: true
    }));
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  })();

  // -----------------------------------------------------------------------
  // C. INSTANCED ALPINE ROADSIDE HARDWARE: DEPTH POLES, CHEVRONS, FLARES & CROWD
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();
  const flareHalos = [];
  const flarePools = [];
  const wavingFlags = [];

  (function buildAlpineRoadsideProps() {
    const poleMats = [], chevMats = [], flareSpots = [], crowdSpots = [];

    for (let i = 4; i < samples.length - 6; i++) {
      const s = samples[i];
      const absK = Math.abs(s.curvature);
      const outerSide = s.curvature >= 0 ? -1 : 1;

      // Orange French Snow-Depth Marker Poles above 1,465m
      if (s.ele > 1465 && i % 6 === 0) {
        [-1, 1].forEach((side) => {
          dummy.position.copy(roadPoint(s, side * (hw + 0.92), 1.18));
          dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          poleMats.push(dummy.matrix.clone());
        });
      }

      // French Blue & White Balise J4 Hairpin Chevrons
      if (absK > 0.018 && i % 4 === 0) {
        dummy.position.copy(roadPoint(s, outerSide * (hw + 0.95), 1.48));
        dummy.rotation.set(0, s.yaw + Math.PI - outerSide * 0.25, 0);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chevMats.push(dummy.matrix.clone());
      }

      // Night of the Long Knives Crimson Magnesium Flares & Winter Spectators at Switchbacks + Summit!
      const isHotSpot = (absK > 0.022 && i % 5 === 0) || (s.s > totalLength - 135 && i % 5 === 0);
      if (isHotSpot) {
        const side = -outerSide; // Fans gather safely on the uphill alpine bank!
        const pF = roadPoint(s, side * (hw + 1.55), 0.35);
        if (flareSpots.length < 34) flareSpots.push({ pos: pF, s, side });

        for (let r = 0; r < 2; r++) {
          const lat = side * (hw + 2.2 + r * 1.9);
          const wx = s.pos.x + s.left.x * lat + (hash2(i, r * 11) - 0.5) * 1.4;
          const wz = s.pos.z + s.left.z * lat + (hash2(r * 13, i) - 0.5) * 1.4;
          const tr = evaluateCorridorTerrain(wx, wz);
          if (tr.active && tr.dist > hw + 1.2) {
            crowdSpots.push({ x: wx, y: tr.y, z: wz, yaw: s.yaw + (side > 0 ? Math.PI : 0), colIdx: (i + r) % 5 });
          }
        }
      }
    }

    if (poleMats.length) {
      const pI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.045, 2.35, 7), mats.snowPole, poleMats.length);
      poleMats.forEach((m, i) => pI.setMatrixAt(i, m)); group.add(pI);
    }
    if (chevMats.length) {
      const cI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.84, 0.72, 0.06), mats.chevron, chevMats.length);
      const cpI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.045, 1.5, 6), mats.darkSteel, chevMats.length);
      chevMats.forEach((m, i) => { cI.setMatrixAt(i, m); const pm = m.clone(); pm.elements[13] -= 0.75; cpI.setMatrixAt(i, pm); });
      group.add(cI, cpI);
    }
    if (crowdSpots.length) {
      const bI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.20, 0.18, 1.20, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true }), crowdSpots.length);
      const hI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.145, 0), new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.85, flatShading: true }), crowdSpots.length);
      const pal = [0xdc2626, 0x1d4ed8, 0xf59e0b, 0x0f766e, 0xe2e8f0].map((h) => new THREE.Color(h));
      crowdSpots.forEach((c, idx) => {
        dummy.position.set(c.x, c.y + 0.64, c.z); dummy.rotation.set(0, c.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        bI.setMatrixAt(idx, dummy.matrix); bI.setColorAt(idx, pal[c.colIdx]);
        dummy.position.set(c.x, c.y + 1.42, c.z); dummy.updateMatrix();
        hI.setMatrixAt(idx, dummy.matrix);
      });
      if (bI.instanceColor) bI.instanceColor.needsUpdate = true;
      group.add(bI, hI);
    }

    // Flickering Crimson Night Flares + Red Snow Light-Spill Pools!
    flareSpots.forEach((fl, idx) => {
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.flareCore);
      core.position.copy(fl.pos); group.add(core);

      const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), mats.flareHalo);
      halo.position.set(fl.pos.x, fl.pos.y + 0.35, fl.pos.z);
      halo.userData.phase = idx * 1.7;
      group.add(halo);
      flareHalos.push(halo);

      const pool = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), mats.flarePool);
      pool.rotation.x = -Math.PI / 2;
      pool.position.copy(roadPoint(fl.s, fl.side * 0.8, 0.075));
      group.add(pool);
      flarePools.push(pool);
    });
  })();

  // -----------------------------------------------------------------------
  // D. 4-LAYER HIGH-FIDELITY ALPINE WINTER FLORA & GEOLOGY:
  //    Layer 1: 4-Tier Snow-Laden Alpine Spruces
  //    Layer 2: Gnarled Frost-Dusted Winter Larches
  //    Layer 3: 920 Roadside Snow Drifts & Alpine Juniper Scrub
  //    Layer 4: 260 Alpine Limestone Boulders
  // -----------------------------------------------------------------------
  (function buildAlpineFourLayerFlora() {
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

    // 1. 4-Tier Snow-Laden Alpine Spruce
    const g1 = new THREE.ConeGeometry(2.4, 3.8, 7); g1.translate(0, 4.0, 0);
    const g2 = new THREE.ConeGeometry(1.9, 3.4, 7); g2.translate(0, 6.4, 0);
    const g3 = new THREE.ConeGeometry(1.3, 3.0, 7); g3.translate(0, 8.6, 0);
    const g4 = new THREE.ConeGeometry(0.8, 2.2, 7); g4.translate(0, 10.4, 0);
    const pineGreenGeo = mergeGeos([g1, g2, g3, g4]);

    const s1 = new THREE.ConeGeometry(2.1, 2.2, 7); s1.translate(0, 4.9, 0);
    const s2 = new THREE.ConeGeometry(1.6, 2.0, 7); s2.translate(0, 7.2, 0);
    const s3 = new THREE.ConeGeometry(1.1, 1.8, 7); s3.translate(0, 9.3, 0);
    const s4 = new THREE.ConeGeometry(0.65, 1.3, 7); s4.translate(0, 10.9, 0);
    const pineSnowGeo = mergeGeos([s1, s2, s3, s4]);
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 3.4, 6); trunkGeo.translate(0, 1.7, 0);

    // 2. Gnarled Frost-Dusted Winter Larch
    const lt1 = new THREE.CylinderGeometry(0.10, 0.24, 5.8, 6); lt1.translate(0, 2.9, 0);
    const lt2 = new THREE.CylinderGeometry(0.05, 0.09, 2.2, 5); lt2.rotateZ(0.65); lt2.translate(-0.7, 3.8, 0);
    const lt3 = new THREE.CylinderGeometry(0.05, 0.08, 1.9, 5); lt3.rotateZ(-0.62); lt3.translate(0.6, 4.5, 0.1);
    const larchGeo = mergeGeos([lt1, lt2, lt3]);

    // 3. Roadside Snow Drift / Juniper Scrub Mound
    const dr1 = new THREE.DodecahedronGeometry(0.85, 0); dr1.scale(1.5, 0.55, 1.0); dr1.translate(0, 0.25, 0);
    const dr2 = new THREE.DodecahedronGeometry(0.55, 0); dr2.scale(1.2, 0.50, 0.9); dr2.translate(0.8, 0.18, 0.2);
    const driftGeo = mergeGeos([dr1, dr2]);

    const spruces = [], larches = [], drifts = [], rocks = [];
    let pSeed = 1607;
    const prand = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };

    for (let i = 0; i < 4800 && (spruces.length + larches.length) < 1380; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 9.5 + Math.pow(prand(), 1.2) * 52.0;
      const tx = s.pos.x + s.left.x * side * off + (prand() - 0.5) * 9;
      const tz = s.pos.z + s.left.z * side * off + (prand() - 0.5) * 9;

      if (!trackDef.isCustom && Math.hypot(tx - sSummit.pos.x, tz - sSummit.pos.z) < 28) continue;
      if (!trackDef.isCustom && Math.hypot(tx - sGallery.pos.x, tz - sGallery.pos.z) < 22) continue;

      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.dist < 9.0) continue;
      const item = { x: tx, y: tr.y - 0.5, z: tz, sc: 0.72 + prand() * 0.72, ry: prand() * Math.PI * 2, shade: prand(), ele: tr.ele };
      if (tr.ele > 1495 && prand() < 0.28 && larches.length < 340) larches.push(item); else spruces.push(item);
    }

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      [-1, 1].forEach((side) => {
        if (drifts.length < 920) {
          const lat = side * (hw + 1.15 + prand() * 5.2);
          const dx = s.pos.x + s.left.x * lat + (prand() - 0.5) * 2.0;
          const dz = s.pos.z + s.left.z * lat + (prand() - 0.5) * 2.0;
          const tr = evaluateCorridorTerrain(dx, dz);
          if (tr.active && tr.dist > hw + 0.7) {
            drifts.push({ x: dx, y: tr.y - 0.05, z: dz, sc: 0.7 + prand() * 0.85, ry: s.yaw + (prand() - 0.5) * 0.8, snowy: s.snowFrac > 0.35 });
          }
        }
      });
    }

    for (let i = 0; i < 950 && rocks.length < 260; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 8.4 + prand() * 34.0;
      const rx = s.pos.x + s.left.x * side * off, rz = s.pos.z + s.left.z * side * off;
      const tr = evaluateCorridorTerrain(rx, rz);
      if (!tr.active || tr.dist < 8.0) continue;
      rocks.push({ x: rx, y: tr.y, z: rz, sx: 0.8 + prand() * 2.0, sy: 0.5 + prand() * 1.2, sz: 0.8 + prand() * 1.9, ry: prand() * Math.PI * 2 });
    }

    const tmpC = new THREE.Color();
    const tI = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.95 }), spruces.length);
    const gI = new THREE.InstancedMesh(pineGreenGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), spruces.length);
    const sI = new THREE.InstancedMesh(pineSnowGeo, mats.snow, spruces.length);
    const c1 = new THREE.Color(0x132c20), c2 = new THREE.Color(0x1f402e);
    spruces.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.ry, 0);
      dummy.scale.set(p.sc, p.sc * (0.9 + p.shade * 0.25), p.sc); dummy.updateMatrix();
      tI.setMatrixAt(i, dummy.matrix); gI.setMatrixAt(i, dummy.matrix); sI.setMatrixAt(i, dummy.matrix);
      gI.setColorAt(i, tmpC.copy(c1).lerp(c2, p.shade));
    });
    if (gI.instanceColor) gI.instanceColor.needsUpdate = true;

    const larchI = new THREE.InstancedMesh(larchGeo, new THREE.MeshStandardMaterial({ color: 0x564c44, roughness: 0.94, flatShading: true }), larches.length);
    larches.forEach((l, i) => {
      dummy.position.set(l.x, l.y, l.z); dummy.rotation.set((l.shade - 0.5) * 0.14, l.ry, 0);
      dummy.scale.set(l.sc, l.sc, l.sc); dummy.updateMatrix();
      larchI.setMatrixAt(i, dummy.matrix);
    });

    const driftI = new THREE.InstancedMesh(driftGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.80, flatShading: true }), drifts.length);
    const cSn = new THREE.Color(0xe2edf8), cJn = new THREE.Color(0x283f2a);
    drifts.forEach((d, i) => {
      dummy.position.set(d.x, d.y, d.z); dummy.rotation.set(0, d.ry, 0);
      dummy.scale.set(d.sc, d.sc, d.sc); dummy.updateMatrix();
      driftI.setMatrixAt(i, dummy.matrix);
      driftI.setColorAt(i, d.snowy ? cSn : cJn);
    });
    if (driftI.instanceColor) driftI.instanceColor.needsUpdate = true;

    const rockI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0x606976, roughness: 0.92, flatShading: true }), rocks.length);
    rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.sy * 0.3, r.z); dummy.rotation.set(i * 0.3, r.ry, i * 0.2);
      dummy.scale.set(r.sx, r.sy, r.sz); dummy.updateMatrix();
      rockI.setMatrixAt(i, dummy.matrix);
    });

    group.add(tI, gI, sI, larchI, driftI, rockI);
  })();

  // -----------------------------------------------------------------------
  // E. SIGNATURE MONTE CARLO LANDMARKS (100% ROOTED — ZERO FLOATING!):
  //    1. Spline-Anchored Overhanging Limestone & Icicle Cliff Gallery
  //    2. Grounded ACM Rallye Monte-Carlo Start & 1,607m Summit Gantries
  //    3. Hôtel Les Trois Vallées Summit Refuge, Fire Braziers & Monaco Flags!
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  const buildAcmGantry = (sample, bannerMat) => {
    const ag = new THREE.Group();
    ag.position.copy(sample.pos); ag.rotation.y = sample.yaw;
    landmarks.add(ag);
    const hs = 5.0, h = 5.2;
    [-hs, hs].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.2, 1.45), mats.darkSteel); base.position.set(px, -1.26, 0); ag.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.88, h, 0.88), mats.acmPillar); col.position.set(px, h * 0.5 + 0.18, 0); col.castShadow = true; ag.add(col);
    });
    const span = new THREE.Mesh(
      new THREE.BoxGeometry(hs * 2 + 0.88, 1.44, 0.78),
      [mats.acmPillar, mats.acmPillar, mats.acmPillar, mats.acmPillar, bannerMat, bannerMat]
    );
    span.position.set(0, h + 0.25, 0); span.castShadow = true; ag.add(span);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(hs * 2 + 0.84, 0.14, 0.76), mats.snow);
    cap.position.set(0, h + 1.04, 0); ag.add(cap);
  };

  buildAcmGantry(sStart, mats.startBanner);
  buildAcmGantry(sSummit, mats.summitBanner);

  // 1. Spline-Anchored Overhanging Alpine Limestone & Icicle Cliff Gallery (Follows Exact Curve & Climb — ZERO Floating!)
  if (!trackDef.isCustom) {
    const gg = new THREE.Group();
    landmarks.add(gg);

    const gallerySamples = samples.filter((s) => Math.abs(s.s - sGallery.s) <= 18.0);
    const nG = gallerySamples.length;

    const buildGalleryBeam = (prof2D, mat, uvScale = 0.25) => {
      const nP = prof2D.length;
      const bPos = [], bUvs = [], bIdx = [];
      for (let i = 0; i < nG; i++) {
        const s = gallerySamples[i], v = s.s * uvScale;
        for (let p = 0; p < nP; p++) {
          const pt = roadPoint(s, prof2D[p][0], prof2D[p][1]);
          bPos.push(pt.x, pt.y, pt.z);
          bUvs.push(p / nP, v);
        }
      }
      for (let i = 0; i < nG - 1; i++) {
        for (let p = 0; p < nP; p++) {
          const pn = (p + 1) % nP;
          const a = i * nP + p, b = i * nP + pn;
          const d = (i + 1) * nP + p, c = (i + 1) * nP + pn;
          bIdx.push(a, b, d, b, c, d);
        }
      }
      if (nP === 4) {
        bIdx.push(0, 3, 2, 0, 2, 1);
        const e = (nG - 1) * 4;
        bIdx.push(e, e + 1, e + 2, e, e + 2, e + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(bUvs, 2));
      g.setIndex(bIdx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true; m.receiveShadow = true;
      gg.add(m);
    };

    if (nG >= 4) {
      // (a) Inner (+X) Mountainside Retaining Wall rooted -8m into bedrock up to gallery roof
      buildGalleryBeam([
        [hw + 0.55, -8.0], [hw + 4.4, -8.0], [hw + 4.4, 7.2], [hw + 0.55, 6.4]
      ], mats.stoneWall, 0.22);

      // (b) Sloped Overhanging Stone Gallery Roof Slab & Snow Blanket following exact road grade
      buildGalleryBeam([
        [-(hw + 1.25), 5.45], [hw + 4.4, 6.05], [hw + 4.4, 7.35], [-(hw + 1.25), 6.75]
      ], mats.stoneWall, 0.22);

      buildGalleryBeam([
        [-(hw + 1.20), 6.75], [hw + 4.35, 7.35], [hw + 4.35, 7.75], [-(hw + 1.20), 7.15]
      ], mats.snow, 0.15);

      // (c) Outer (-X) Valley-Side Stone Gallery Piers deeply rooted -8m below the roadbed!
      for (let i = 0; i < nG; i += 2) {
        const s = gallerySamples[i];
        const pPier = roadPoint(s, -(hw + 0.72), 0);
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.96, 13.8, 1.25), mats.stoneWall);
        pier.position.set(pPier.x, pPier.y - 1.2, pPier.z);
        pier.rotation.y = s.yaw;
        pier.castShadow = true; pier.receiveShadow = true;
        gg.add(pier);
      }

      // (d) Hanging Translucent Alpine Icicles flush along the sloped overhanging stone roof lip!
      for (let i = 0; i < nG; i++) {
        const s = gallerySamples[i];
        const len = 0.48 + ((i * 19) % 5) * 0.16;
        const pIce = roadPoint(s, -(hw + 1.02), 5.50 - len * 0.5);
        const ic = new THREE.Mesh(new THREE.ConeGeometry(0.075, len, 5), mats.iceCrystal);
        ic.rotation.x = Math.PI;
        ic.position.copy(pIce);
        gg.add(ic);
      }
    }
  }

  // 2. Hôtel Les Trois Vallées Summit Refuge Chalet, Fire Braziers, Monaco Flags & Col Sign!
  if (!trackDef.isCustom) {
    const ch = new THREE.Group();
    const pCh = roadPoint(sSummit, 14.2, -0.2);
    ch.position.set(pCh.x, pCh.y, pCh.z);
    ch.rotation.y = sSummit.yaw - Math.PI * 0.48;
    landmarks.add(ch);

    // Deeply rooted -4.4m stone plinth foundation into summit slope
    const base = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.8, 6.2), mats.stoneWall); base.position.y = -1.0; base.castShadow = true; ch.add(base);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(11.2, 3.6, 5.9), mats.chaletPlaster); upper.position.y = 4.2; upper.castShadow = true; ch.add(upper);
    [-1, 1].forEach((side) => {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.24, 4.4), mats.snow);
      slope.position.set(0, 7.1, side * 1.85); slope.rotation.x = side * 0.54; slope.castShadow = true; ch.add(slope);
    });
    const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), mats.stoneWall); chim.position.set(-3.2, 7.8, -0.8); ch.add(chim);

    [-3.6, -1.2, 1.2, 3.6].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.35), mats.chaletWindow);
      win.position.set(wx, 4.4, 2.98); ch.add(win);
      [-0.78, 0.78].forEach((sx) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.38, 0.08), mats.chaletShutter);
        sh.position.set(wx + sx, 4.4, 2.99); ch.add(sh);
      });
    });

    const sign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 0.12), [
      mats.chaletTimber, mats.chaletTimber, mats.chaletTimber, mats.chaletTimber, mats.hotelSign, mats.chaletTimber
    ]);
    sign.position.set(0, 2.55, 3.12); ch.add(sign);

    // Famous White "COL DE TURINI · ALT. 1607 m" Summit Sign beside Finish
    const colSign = new THREE.Group();
    colSign.position.copy(roadPoint(sSummit, -(hw + 1.8), 0));
    colSign.rotation.y = sSummit.yaw + Math.PI;
    [-0.55, 0.55].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 2.5, 7), mats.steel); p.position.set(px, 1.25, 0); colSign.add(p);
    });
    const cPlq = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.85, 0.08), [
      mats.steel, mats.steel, mats.steel, mats.steel, mats.colPlaque, mats.steel
    ]);
    cPlq.position.set(0, 2.2, 0); colSign.add(cPlq);
    landmarks.add(colSign);

    // Glowing Spectator Fire Braziers & Waving Monaco Flags at HP4, HP6 & Turini Summit!
    [sHp4, sHp6, sSummit].forEach((sf, fi) => {
      const side = fi === 1 ? -1 : 1;
      const pB = roadPoint(sf, side * (hw + 2.4), 0);
      const tr = evaluateCorridorTerrain(pB.x, pB.z);
      const by = tr.active ? tr.y : pB.y;
      const braz = new THREE.Group(); braz.position.set(pB.x, by, pB.z);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.96, 10), mats.darkSteel); drum.position.y = 0.48; braz.add(drum);
      const flame = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.flareCore); flame.position.y = 1.02; braz.add(flame);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), mats.flareHalo); halo.position.y = 1.15; halo.userData.phase = fi * 2.3; braz.add(halo);
      flareHalos.push(halo);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 3.8, 5), mats.steel); pole.position.set(1.2, 1.9, 0); braz.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.88), mats.monacoFlag); flag.position.set(1.92, 3.3, 0); flag.userData.phase = fi * 1.4; braz.add(flag);
      wavingFlags.push(flag);
      landmarks.add(braz);
    });
  }

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED MONTE CARLO PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,               severity: 4, dir: 'STRAIGHT',      label: 'D2566 Canyon Start · Wet Tarmac Climb' },
    { sMeters: sGallery.s - 65, severity: 3, dir: 'LEFT',          label: 'CAUTION · Overhanging Limestone & Icicle Cliff Gallery!' },
    { sMeters: sHp2.s - 180,    severity: 1, dir: 'HAIRPIN_LEFT',  label: 'LES LACETS · Hairpin #1 Left · Stone Parapet Outside!' },
    { sMeters: sHp2.s - 55,     severity: 1, dir: 'HAIRPIN_RIGHT', label: 'Hairpin #2 Right · Watch Wet Patchy Slush!' },
    { sMeters: sHp4.s - 165,    severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Hairpin #3 Left · Approaching 1,505m Snow Line!' },
    { sMeters: sHp4.s - 55,     severity: 1, dir: 'HAIRPIN_RIGHT', label: 'SNOW & BLACK ICE!! Hairpin #4 Right · Studded Grip!' },
    { sMeters: sHp6.s - 175,    severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Hairpin #5 Left · Packed Snow & Snowbanks!' },
    { sMeters: sHp6.s - 55,     severity: 1, dir: 'HAIRPIN_RIGHT', label: 'NIGHT OF THE LONG KNIVES · Flare-Lit Hairpin #6!' },
    { sMeters: sSummit.s - 220, severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Final Hairpin #7 Left → Summit Chicane 1,607m!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 5, dir: 'STRAIGHT', label: `${trackDef.title} · Alpine Start` }];
    let lastS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.015 && s.s - lastS > 105) {
        const dir = s.curvature > 0 ? (k > 0.024 ? 'HAIRPIN_LEFT' : 'LEFT') : (k > 0.024 ? 'HAIRPIN_RIGHT' : 'RIGHT');
        notes.push({ sMeters: Math.max(0, s.s - 50), severity: k > 0.024 ? 1 : 3, dir, label: `${dir.replace('_', ' ')} · ${s.snowFrac > 0.4 ? 'Snow/Ice' : 'Wet Tarmac'}` });
        lastS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 110), severity: 6, dir: 'STRAIGHT', label: 'Final Sprint → Summit Finish!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + shw + 1.4) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.042 * (1 - (lat / hw) ** 2);
    return sample.pos.y + bankY + 0.02;
  }

  function sampleSurface(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + 0.4) return { surfaceId: 'snow' };
    return { surfaceId: sample.snowFrac > 0.45 ? 'snow' : 'tarmac' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const limit = hw + 0.24;
    if (Math.abs(lat) > limit) {
      const sign = Math.sign(lat), corr = (Math.abs(lat) - limit) * sign;
      pos.x -= sample.left.x * corr; pos.z -= sample.left.z * corr;
      const vn = vel.x * sample.left.x + vel.z * sample.left.z;
      if (vn * sign > 0) {
        vel.x -= 1.25 * vn * sample.left.x; vel.z -= 1.25 * vn * sample.left.z;
        vel.multiplyScalar(0.84);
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
    const effLen = Math.max(1, (totalLength - 34) - startS);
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
      snowFrac: THREE.MathUtils.lerp(s0.snowFrac, s1.snowFrac, frac),
      s: sMeters
    };
  }

  function update(timeSec, camPos) {
    for (let i = 0; i < flareHalos.length; i++) {
      const h = flareHalos[i];
      if (camPos) h.lookAt(camPos);
      const flk = 0.88 + Math.sin(timeSec * 14.0 + h.userData.phase) * 0.14 + Math.sin(timeSec * 29.0) * 0.05;
      h.scale.setScalar(flk);
    }
    for (let i = 0; i < wavingFlags.length; i++) {
      const f = wavingFlags[i];
      f.rotation.y = Math.sin(timeSec * 4.2 + f.userData.phase) * 0.25;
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
    group, samples, totalLength, finishLineS: totalLength - 34, pacenotes,
    minEle: projected.minEle, maxEle: projected.maxEle, elevClimb: projected.elevClimb,
    bounds: { minX, maxX, minZ, maxZ }, terrainCullPct,
    landmarksRef: { start: sStart, gallery: sGallery, hp2: sHp2, hp4: sHp4, hp6: sHp6, summit: sSummit },
    spawns: {
      start:  { x: sStart.pos.x,  y: sStart.pos.y,  z: sStart.pos.z,  yaw: sStart.yaw },
      finish: { x: sSummit.pos.x, y: sSummit.pos.y, z: sSummit.pos.z, yaw: sSummit.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, update, dispose,
    setZoneDebug(on) { iceDebugGroup.visible = on; },
    setNightLighting(nf) {
      mats.flareHalo.opacity = 0.35 + 0.60 * nf;
      mats.flarePool.opacity = 0.08 + 0.44 * nf;
      mats.chaletWindow.emissiveIntensity = 0.20 + 1.15 * nf;
    },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.wetTarmac.wireframe = on;
      mats.snowIce.wireframe = on;
    }
  };
}

export function buildTuriniStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Col de Turini · 1,607m',
        subtitle: 'Ice Gallery → 7 Lacets Switchbacks → Summit Refuge',
        gpsPoints: COL_DE_TURINI_D2566_GPS,
        isCustom: false,
      };
  const sharedTex = createTuriniTextures();
  const built = buildTuriniFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'col_de_turini',
    name: custom ? trackDef.title : 'Col de Turini (Monte Carlo)',
    loop: !!trackDef.loop || false,
    defaultNight: custom ? false : false,
  });
}
