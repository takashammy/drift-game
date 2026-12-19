import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const STAGE_CONFIG = {
  roadWidth: 8.0,
  halfWidth: 4.0,
  gutterWidth: 1.15,
  gutterDepth: 0.11,
  sampleSpacing: 3.0,
  terrainCorridorMaxDist: 88.0, // Tight ±88m mountain corridor hugging the track (ZERO wasted map!)
  terrainCellSize: 9.0
};

// =========================================================================
// 1. REAL-WORLD WGS-84 GPS TRACE: GUNMA PREFECTURAL ROUTE 33 (MT. HARUNA)
//    Verified geographic anchors:
//    - Start:  Yaseone Pass Old Toll Gate / Water Tower (36.48376°N, 138.89660°E, 1,170m)
//    - Mid:    Ikaho Forest Park & Ikaho Rink Skate Center (~1,060m)
//    - Rim:    Takane Observation Deck (36.49255°N, 138.90599°E, 1,029m)
//    - Slope:  5 Consecutive Switchback Hairpins descending NE (1,029m -> 885m)
//    - Finish: Tokutomi Roka Memorial Museum Parking, Ikaho (36.49841°N, 138.91490°E, 760m)
// =========================================================================
const GUNMA_ROUTE_33_GPS = [
  // Section 0: Yaseone Pass Start Straight & Water Tower (1,170m -> 1,148m)
  { lat: 36.48376, lon: 138.89660, ele: 1170, bank:  0.0, gutter:  0 },
  { lat: 36.48445, lon: 138.89725, ele: 1164, bank:  0.0, gutter:  0 },
  { lat: 36.48535, lon: 138.89808, ele: 1154, bank: -1.5, gutter:  0 },
  { lat: 36.48618, lon: 138.89895, ele: 1144, bank: -2.8, gutter: -1 },

  // Section 1: Fast Ridge Sweepers Past Ikaho Forest Park (1,144m -> 1,082m)
  { lat: 36.48685, lon: 138.90018, ele: 1132, bank: -2.0, gutter:  0 },
  { lat: 36.48768, lon: 138.90075, ele: 1120, bank:  3.0, gutter:  1 },
  { lat: 36.48842, lon: 138.89985, ele: 1108, bank: -3.0, gutter: -1 },
  { lat: 36.48925, lon: 138.90068, ele: 1094, bank: -1.8, gutter:  0 },
  { lat: 36.49005, lon: 138.90192, ele: 1080, bank:  2.4, gutter:  1 },

  // Section 2: Ikaho Skate Center ("Skate Link") Chicanes -> Takane Observation Deck (1,029m)
  { lat: 36.49085, lon: 138.90155, ele: 1068, bank: -3.2, gutter: -1 },
  { lat: 36.49165, lon: 138.90235, ele: 1054, bank: -2.4, gutter:  0 },
  { lat: 36.49190, lon: 138.90390, ele: 1042, bank:  1.5, gutter:  0 },
  { lat: 36.49255, lon: 138.90599, ele: 1029, bank: -2.0, gutter:  0, landmark: 'takane' },

  // Section 3: The Real 5 Consecutive Switchback Hairpins (5連ヘアピン) Below Takane Deck!
  // Hairpin #1 (Left 180° — Inside Gutter LEFT +1)
  { lat: 36.49218, lon: 138.90695, ele: 1012, bank:  2.2, gutter:  1 },
  { lat: 36.49202, lon: 138.90738, ele: 1002, bank:  5.0, gutter:  1, landmark: 'hp1' },
  { lat: 36.49255, lon: 138.90732, ele:  992, bank:  2.0, gutter:  1 },

  // Hairpin #2 (Right 180° — Inside Gutter RIGHT -1)
  { lat: 36.49345, lon: 138.90655, ele:  980, bank: -2.2, gutter: -1 },
  { lat: 36.49386, lon: 138.90636, ele:  972, bank: -5.0, gutter: -1, landmark: 'hp2' },
  { lat: 36.49382, lon: 138.90705, ele:  962, bank: -2.2, gutter: -1 },

  // Hairpin #3 (Left 180° — Inside Gutter LEFT +1)
  { lat: 36.49326, lon: 138.90825, ele:  950, bank:  2.2, gutter:  1 },
  { lat: 36.49310, lon: 138.90872, ele:  942, bank:  5.0, gutter:  1, landmark: 'hp3' },
  { lat: 36.49364, lon: 138.90866, ele:  932, bank:  2.2, gutter:  1 },

  // Hairpin #4 (Right 180° — Inside Gutter RIGHT -1, clean open hillside!)
  { lat: 36.49452, lon: 138.90790, ele:  920, bank: -2.2, gutter: -1 },
  { lat: 36.49492, lon: 138.90774, ele:  912, bank: -5.0, gutter: -1, landmark: 'hp4' },
  { lat: 36.49488, lon: 138.90842, ele:  902, bank: -2.2, gutter: -1 },

  // Hairpin #5 (Left 180° — Inside Gutter LEFT +1, final hairpin exit!)
  { lat: 36.49432, lon: 138.90960, ele:  890, bank:  2.2, gutter:  1 },
  { lat: 36.49416, lon: 138.91008, ele:  882, bank:  5.0, gutter:  1, landmark: 'hp5' },
  { lat: 36.49474, lon: 138.91002, ele:  872, bank:  2.0, gutter:  1 },

  // Section 4: Lower Ikaho Technical Bends & Famous Climactic Final Corners -> Tokutomi Roka Finish (760m)
  { lat: 36.49562, lon: 138.90975, ele:  856, bank: -2.5, gutter: -1 },
  { lat: 36.49622, lon: 138.91085, ele:  840, bank:  2.2, gutter:  1 },
  { lat: 36.49692, lon: 138.91078, ele:  824, bank: -3.2, gutter: -1 },
  { lat: 36.49752, lon: 138.91195, ele:  806, bank:  2.8, gutter:  1 },
  { lat: 36.49732, lon: 138.91328, ele:  788, bank: -2.8, gutter: -1 },
  { lat: 36.49788, lon: 138.91425, ele:  772, bank:  1.2, gutter:  0 },
  { lat: 36.49841, lon: 138.91490, ele:  760, bank:  0.0, gutter:  0, landmark: 'finish' }
];

// =========================================================================
// 2. WGS-84 (LAT, LON, ELE) -> LOCAL METERS PROJECTION + LIVE .GPX PARSER
// =========================================================================
function projectGpsToLocal(gpsPoints) {
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  let minEle = Infinity, maxEle = -Infinity;
  for (let i = 0; i < gpsPoints.length; i++) {
    const p = gpsPoints[i];
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
    if (p.ele < minEle) minEle = p.ele;
    if (p.ele > maxEle) maxEle = p.ele;
  }
  const lat0 = (minLat + maxLat) * 0.5;
  const lon0 = (minLon + maxLon) * 0.5;
  const mPerLat = 111132.0;
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,       // +X = East
    y: (p.ele - minEle),               // +Y = Up (0 = lowest finish point)
    z: -(p.lat - lat0) * mPerLat,      // -Z = North, +Z = South
    ele: p.ele,
    bank: p.bank ?? 0,
    gutter: p.gutter ?? 0,
    landmark: p.landmark || null
  }));

  return { pts, minEle, maxEle, elevDrop: maxEle - minEle };
}

function parseGpxXml(xmlText, fileName) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error('Invalid XML / GPX syntax.');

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
  if (raw.length < 4) throw new Error('Could not parse valid lat/lon coordinates from GPX.');

  // Downsample dense 1Hz GPS points to clean ~16m spacing for silky CatmullRom splines
  const projRaw = projectGpsToLocal(raw);
  const filtered = [raw[0]];
  let lastP = projRaw.pts[0];
  for (let i = 1; i < raw.length - 1; i++) {
    const cur = projRaw.pts[i];
    const d = Math.hypot(cur.x - lastP.x, cur.z - lastP.z);
    if (d >= 16.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  // Gentle 3-point elevation smoothing to remove raw GPS altitude jitter
  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, gutter: 0 };
  });

  // Auto-tag inside concrete gutters & subtle banking on sharp corners!
  const tempProj = projectGpsToLocal(smoothed).pts;
  for (let i = 1; i < smoothed.length - 1; i++) {
    const a = tempProj[i - 1], b = tempProj[i], c = tempProj[i + 1];
    const v1x = b.x - a.x, v1z = b.z - a.z;
    const v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2); // + right, - left in XZ
    const turnSign = -Math.sign(cross); // +1 left, -1 right in Standard Ref v1
    if (Math.abs(cross) > 0.22) {
      smoothed[i].gutter = turnSign;
      smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.5, 1.5, 4.8);
    }
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, isCustom: true };
}

// =========================================================================
// 3. PROCEDURAL HIGH-RES TOUGE TEXTURES (ASPHALT, GUTTERS, SIGNS & HALOS)
// =========================================================================
function createTougeTextures() {
  const makeTex = (w, h, drawFn, repeat = false) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
    t.needsUpdate = true;
    return t;
  };

  const makeDataTex = (w, h, drawFn, repeat = true) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
    t.needsUpdate = true;
    return t;
  };

  let seed = 1337;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const asphaltAlbedo = makeTex(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#262b33';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) {
      const v = Math.floor(24 + rand() * 36);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.48)`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 3);
    }
    [0.24, 0.38, 0.62, 0.76].forEach((laneU) => {
      const g = ctx.createLinearGradient(w * (laneU - 0.08), 0, w * (laneU + 0.08), 0);
      g.addColorStop(0, 'rgba(10,12,16,0)');
      g.addColorStop(0.5, 'rgba(10,12,16,0.34)');
      g.addColorStop(1, 'rgba(10,12,16,0)');
      ctx.fillStyle = g;
      ctx.fillRect(w * (laneU - 0.08), 0, w * 0.16, h);
    });
    ctx.strokeStyle = 'rgba(8, 10, 14, 0.58)';
    ctx.lineWidth = 3;
    for (let c = 0; c < 6; c++) {
      let cx = w * (0.12 + rand() * 0.76), cy = rand() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let s = 0; s < 10; s++) { cx += (rand() - 0.5) * 34; cy += 18 + rand() * 26; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
    const edgeL = ctx.createLinearGradient(0, 0, w * 0.08, 0);
    edgeL.addColorStop(0, 'rgba(18, 22, 18, 0.62)'); edgeL.addColorStop(1, 'rgba(18, 22, 18, 0.0)');
    ctx.fillStyle = edgeL; ctx.fillRect(0, 0, w * 0.08, h);
    const edgeR = ctx.createLinearGradient(w * 0.92, 0, w, 0);
    edgeR.addColorStop(0, 'rgba(18, 22, 18, 0.0)'); edgeR.addColorStop(1, 'rgba(18, 22, 18, 0.62)');
    ctx.fillStyle = edgeR; ctx.fillRect(w * 0.92, 0, w * 0.08, h);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.80)';
    ctx.fillRect(w * 0.042, 0, w * 0.018, h);
    ctx.fillRect(w * 0.940, 0, w * 0.018, h);
    ctx.fillStyle = 'rgba(234, 165, 22, 0.90)';
    ctx.fillRect(w * 0.489, 0, w * 0.022, h);
    ctx.fillStyle = 'rgba(38, 43, 51, 0.35)';
    for (let i = 0; i < 40; i++) ctx.fillRect(w * 0.488, rand() * h, w * 0.025, 3 + rand() * 8);
  }, true);

  const asphaltRoughness = makeDataTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfcfcf'; ctx.fillRect(0, 0, w, h);
    [0.24, 0.38, 0.62, 0.76].forEach((laneU) => {
      const g = ctx.createLinearGradient(w * (laneU - 0.09), 0, w * (laneU + 0.09), 0);
      g.addColorStop(0, 'rgba(120,120,120,0)');
      g.addColorStop(0.5, 'rgba(95,95,95,0.68)');
      g.addColorStop(1, 'rgba(120,120,120,0)');
      ctx.fillStyle = g; ctx.fillRect(w * (laneU - 0.09), 0, w * 0.18, h);
    });
  }, true);

  const gutterTex = makeTex(512, 512, (ctx, w, h) => {
    const trenchSh = ctx.createLinearGradient(0, 0, w, 0);
    trenchSh.addColorStop(0.00, '#4a5058');
    trenchSh.addColorStop(0.20, '#363b42');
    trenchSh.addColorStop(0.75, '#4c535c');
    trenchSh.addColorStop(1.00, '#818994');
    ctx.fillStyle = trenchSh; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(20, 24, 30, 0.65)'; ctx.lineWidth = 4;
    for (let y = 0; y < h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (let y = 24; y < h; y += 256) {
      ctx.fillStyle = '#20252d'; ctx.fillRect(w * 0.14, y, w * 0.62, 68);
      ctx.fillStyle = '#737d8c';
      for (let gx = w * 0.16; gx < w * 0.74; gx += 18) ctx.fillRect(gx, y + 4, 8, 60);
    }
  }, true);

  const embankmentTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4e555d'; ctx.fillRect(0, 0, w, h);
    const bh = 64, bw = 128;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        const shade = 70 + Math.floor(rand() * 22);
        ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 4})`;
        ctx.fillRect(col * bw + off + 3, row * bh + 3, bw - 6, bh - 6);
      }
    }
  }, true);

  const chevronTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(w * 0.20, h * 0.08); ctx.lineTo(w * 0.54, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.50); ctx.lineTo(w * 0.54, h * 0.92);
    ctx.lineTo(w * 0.20, h * 0.92); ctx.lineTo(w * 0.52, h * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  const slowStencilTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.84)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 112px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('減 速', w * 0.5, h * 0.38);
    ctx.font = '900 54px Inter, sans-serif';
    ctx.fillText('SLOW · 5 HAIRPINS', w * 0.5, h * 0.80);
  });

  const startLineTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
    ctx.fillRect(0, h * 0.14, w, h * 0.12);
    ctx.fillRect(0, h * 0.74, w, h * 0.12);
    ctx.font = '900 84px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('START', w * 0.5, h * 0.50);
  });

  const makeVendingTex = (accentHex, title) => makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accentHex; ctx.fillRect(0, 0, w, 72);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, w * 0.5, 38);
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(16, 86, w - 32, 224);
    const colors = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#0ea5e9', '#9333ea', '#f59e0b'];
    for (let r = 0; r < 3; r++) {
      const ry = 104 + r * 68;
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(20, ry + 48, w - 40, 8);
      for (let c = 0; c < 7; c++) {
        ctx.fillStyle = colors[(r * 7 + c) % colors.length];
        ctx.fillRect(28 + c * 29, ry + 8, 20, 38);
      }
    }
    ctx.fillStyle = '#2563eb'; ctx.fillRect(20, 322, w * 0.52, 16);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(w * 0.54, 322, w * 0.38, 16);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(26, 396, w - 52, 84);
  });

  const finishSignTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 72px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('伊香保温泉   ·   FINISH', w * 0.5, h * 0.36);
    ctx.fillStyle = '#fde047'; ctx.font = '800 42px Inter, sans-serif';
    ctx.fillText('TOKUTOMI ROKA  ·  ROUTE 33  ·  760m GOAL', w * 0.5, h * 0.74);
  });

  const glowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0.00, 'rgba(255, 224, 150, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 176, 66, 0.55)');
    g.addColorStop(0.65, 'rgba(245, 130, 32, 0.16)');
    g.addColorStop(1.00, 'rgba(245, 120, 20, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  const skidTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    [h * 0.28, h * 0.72].forEach((yc) => {
      const g = ctx.createLinearGradient(0, yc - 18, 0, yc + 18);
      g.addColorStop(0, 'rgba(5, 7, 10, 0)');
      g.addColorStop(0.5, 'rgba(5, 7, 10, 0.62)');
      g.addColorStop(1, 'rgba(5, 7, 10, 0)');
      ctx.fillStyle = g; ctx.fillRect(0, yc - 18, w, 36);
    });
  }, true);

  return {
    asphaltAlbedo, asphaltRoughness, gutterTex, embankmentTex,
    chevronTex, slowStencilTex, startLineTex,
    vendingRedTex: makeVendingTex('#b91c1c', 'COFFEE · HOT'),
    vendingBlueTex: makeVendingTex('#1d4ed8', 'DRINK · COLD'),
    finishSignTex, glowTex, skidTex
  };
}

// =========================================================================
// 4. TIGHT-CORRIDOR REAL-WORLD TOUGE STAGE BUILDER (Grok-Ready Contract!)
//    - ZERO random concrete walls around hairpins!
//    - Tight ±88m triangle-culled corridor terrain (zero wasted distant map!)
//    - Works for BOTH built-in Gunma Route 33 AND any user-imported .GPX!
// =========================================================================
function mergeStaticLandmarks(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const doomed = [];
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || Array.isArray(obj.material)) return;
    const mat = obj.material;
    const live = mat.transparent || mat.emissiveMap || mat.isMeshBasicMaterial
      || ((mat.emissiveIntensity || 0) > 0.15 && mat.emissive && mat.emissive.getHex() !== 0);
    if (live) return;
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('position')) return;
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (!geo.getAttribute('uv')) {
      const count = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    Object.keys(geo.attributes).forEach((name) => {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
    });
    geo.applyMatrix4(obj.matrixWorld);
    const key = mat.uuid;
    if (!buckets.has(key)) buckets.set(key, { mat, geos: [], castShadow: false, receiveShadow: false });
    const bucket = buckets.get(key);
    bucket.geos.push(geo);
    bucket.castShadow = bucket.castShadow || obj.castShadow;
    bucket.receiveShadow = bucket.receiveShadow || obj.receiveShadow;
    doomed.push(obj);
  });
  doomed.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry?.dispose();
  });
  buckets.forEach(({ mat, geos, castShadow, receiveShadow }) => {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (!merged) {
      geos.forEach((geo, index) => {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        root.add(mesh);
      });
      return;
    }
    if (geos.length > 1) geos.forEach((geo) => geo.dispose());
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.name = 'merged_landmark';
    root.add(mesh);
  });
}

function bakeInstancedByMaterial(root, predicate) {
  const buckets = new Map();
  root.traverse((obj) => {
    if (!obj.isInstancedMesh || !predicate(obj)) return;
    const key = obj.material.uuid;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(obj);
  });
  const matrix = new THREE.Matrix4();
  buckets.forEach((instances) => {
    if (instances.length < 2 && instances[0].count < 2) return;
    const geos = [];
    instances.forEach((inst) => {
      for (let i = 0; i < inst.count; i += 1) {
        inst.getMatrixAt(i, matrix);
        const geo = inst.geometry.index ? inst.geometry.toNonIndexed() : inst.geometry.clone();
        if (!geo.getAttribute('normal')) geo.computeVertexNormals();
        if (!geo.getAttribute('uv')) {
          const count = geo.getAttribute('position').count;
          geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
        }
        Object.keys(geo.attributes).forEach((name) => {
          if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
        });
        geo.applyMatrix4(matrix);
        geos.push(geo);
      }
    });
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (!merged) {
      geos.forEach((geo) => geo.dispose());
      return;
    }
    if (geos.length > 1) geos.forEach((geo) => geo.dispose());
    const mesh = new THREE.Mesh(merged, instances[0].material);
    mesh.castShadow = instances.some((inst) => inst.castShadow);
    mesh.receiveShadow = instances.some((inst) => inst.receiveShadow);
    mesh.name = 'baked_instanced';
    root.add(mesh);
    instances.forEach((inst) => {
      inst.parent?.remove(inst);
      inst.dispose();
    });
  });
}

function collapseLandmarkLeftovers(root) {
  root.updateMatrixWorld(true);
  const geos = [];
  const doomed = [];
  let castShadow = false;
  let receiveShadow = false;
  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry || Array.isArray(obj.material)) return;
    const mat = obj.material;
    if (!mat?.isMeshStandardMaterial || mat.map || mat.transparent || mat.emissiveMap) return;
    if (mat.emissive && mat.emissive.getHex() !== 0 && (mat.emissiveIntensity ?? 1) > 0.12) return;
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const count = geo.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      colors[i * 3] = mat.color.r;
      colors[i * 3 + 1] = mat.color.g;
      colors[i * 3 + 2] = mat.color.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    if (!geo.getAttribute('uv')) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    geo.applyMatrix4(obj.matrixWorld);
    geos.push(geo);
    doomed.push(obj);
    castShadow = castShadow || obj.castShadow;
    receiveShadow = receiveShadow || obj.receiveShadow;
  });
  if (geos.length < 2) {
    geos.forEach((geo) => geo.dispose());
    return;
  }
  const merged = mergeGeometries(geos, false);
  geos.forEach((geo) => geo.dispose());
  if (!merged) return;
  doomed.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry?.dispose();
  });
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.72, metalness: 0.12 });
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  mesh.name = 'merged_landmark_vertex';
  root.add(mesh);
}

function atlasLandmarkMaps(root) {
  root.updateMatrixWorld(true);
  const entries = [];
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || Array.isArray(obj.material)) return;
    const mat = obj.material;
    if (!mat?.isMeshStandardMaterial || !mat.map?.image || mat.transparent || mat.emissiveMap) return;
    entries.push(obj);
  });
  if (entries.length < 2) return;
  const cell = 256;
  const cols = Math.ceil(Math.sqrt(entries.length));
  const rows = Math.ceil(entries.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const geos = [];
  entries.forEach((obj, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    ctx.drawImage(obj.material.map.image, col * cell, row * cell, cell, cell);
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (!geo.getAttribute('uv')) {
      const count = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    const uv = geo.getAttribute('uv');
    const pad = 1 / cell;
    const scaleU = (1 - pad * 2) / cols;
    const scaleV = (1 - pad * 2) / rows;
    const offsetU = col / cols + pad / cols;
    const offsetV = 1 - (row + 1) / rows + pad / rows;
    for (let i = 0; i < uv.count; i += 1) {
      const u = THREE.MathUtils.clamp(uv.getX(i), 0, 1);
      const v = THREE.MathUtils.clamp(uv.getY(i), 0, 1);
      uv.setXY(i, offsetU + u * scaleU, offsetV + v * scaleV);
    }
    Object.keys(geo.attributes).forEach((name) => {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
    });
    geo.applyMatrix4(obj.matrixWorld);
    geos.push(geo);
  });
  const merged = mergeGeometries(geos, false);
  geos.forEach((geo) => geo.dispose());
  if (!merged) return;
  entries.forEach((obj) => {
    obj.parent?.remove(obj);
    obj.geometry?.dispose();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7, metalness: 0.05 }));
  mesh.name = 'merged_landmark_atlas';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
}

function atlasHarunaSurfaces(root, materials) {
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse((obj) => {
    if (obj.isMesh && materials.includes(obj.material) && obj.geometry) meshes.push(obj);
  });
  if (meshes.length < 2) return;
  const cell = 256;
  const cols = Math.ceil(Math.sqrt(materials.length));
  const rows = Math.ceil(materials.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext('2d');
  materials.forEach((mat, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    if (mat.map?.image) ctx.drawImage(mat.map.image, col * cell, row * cell, cell, cell);
  });
  const geos = [];
  meshes.forEach((mesh) => {
    const index = materials.indexOf(mesh.material);
    const map = mesh.material.map;
    const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const uv = geo.getAttribute('uv');
    const col = index % cols;
    const row = Math.floor(index / cols);
    const pad = 1 / cell;
    const scaleU = (1 - pad * 2) / cols;
    const scaleV = (1 - pad * 2) / rows;
    const offsetU = col / cols + pad / cols;
    const offsetV = 1 - (row + 1) / rows + pad / rows;
    for (let i = 0; i < uv.count; i += 1) {
      let u = uv.getX(i) * (map?.repeat.x ?? 1) + (map?.offset.x ?? 0);
      let v = uv.getY(i) * (map?.repeat.y ?? 1) + (map?.offset.y ?? 0);
      u -= Math.floor(u);
      v -= Math.floor(v);
      uv.setXY(i, offsetU + u * scaleU, offsetV + v * scaleV);
    }
    Object.keys(geo.attributes).forEach((name) => {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') geo.deleteAttribute(name);
    });
    geo.applyMatrix4(mesh.matrixWorld);
    geos.push(geo);
  });
  const merged = mergeGeometries(geos, false);
  geos.forEach((geo) => geo.dispose());
  if (!merged) return;
  meshes.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry?.dispose();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.84, metalness: 0.04 });
  material.name = 'harunaSurfaceAtlas';
  const surface = new THREE.Mesh(merged, material);
  surface.name = 'HarunaSurfaceAtlas';
  surface.receiveShadow = true;
  root.add(surface);
  root.userData.surfaceAtlas = material;
}

function buildTougeStage(trackDef, sharedTex) {
  const tex = sharedTex;
  const group = new THREE.Group();
  group.name = `Stage_${trackDef.title}`;

  const projected = projectGpsToLocal(trackDef.gpsPoints);
  const localPts = projected.pts;
  const ctrlPts = localPts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const spline = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.45);
  const rawLen = spline.getLength();
  const nSamples = Math.max(120, Math.ceil(rawLen / STAGE_CONFIG.sampleSpacing));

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
    if (pos.x < minX) minX = pos.x;
    if (pos.x > maxX) maxX = pos.x;
    if (pos.z < minZ) minZ = pos.z;
    if (pos.z > maxZ) maxZ = pos.z;

    const hTan = new THREE.Vector3(tan.x, 0, tan.z).normalize();
    const left = new THREE.Vector3().crossVectors(UP, hTan).normalize();
    const yaw = Math.atan2(hTan.x, hTan.z);

    const bankDeg = interpProp(t, 'bank');
    const gutterVal = interpProp(t, 'gutter');

    samples.push({
      idx: i, t, s: accumS, pos, tan, hTan, left, yaw,
      ele: projected.minEle + pos.y,
      bankRad: THREE.MathUtils.degToRad(bankDeg),
      gutterLeft:  THREE.MathUtils.clamp( gutterVal, 0, 1),
      gutterRight: THREE.MathUtils.clamp(-gutterVal, 0, 1),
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

  // Fast O(1) 2D Spatial Hash Grid (24m cells)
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

  // -----------------------------------------------------------------------
  // A. WATERTIGHT 3D ROAD RIBBON + RECESSED CONCRETE GUTTERS + EMBANKMENT SKIRTS
  // -----------------------------------------------------------------------
  const hw = STAGE_CONFIG.halfWidth;
  const gw = STAGE_CONFIG.gutterWidth;
  const gd = STAGE_CONFIG.gutterDepth;

  const mats = {
    asphalt: new THREE.MeshStandardMaterial({ map: tex.asphaltAlbedo, roughnessMap: tex.asphaltRoughness, roughness: 0.78, metalness: 0.06 }),
    gutter: new THREE.MeshStandardMaterial({ map: tex.gutterTex, roughness: 0.88, metalness: 0.08 }),
    embankment: new THREE.MeshStandardMaterial({ map: tex.embankmentTex, roughness: 0.92, metalness: 0.04 }),
    steelRail: new THREE.MeshStandardMaterial({ color: 0xbac4d0, metalness: 0.68, roughness: 0.36 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x3b4450, metalness: 0.55, roughness: 0.52 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x8a929c, roughness: 0.88, metalness: 0.05 }),
    woodDeck: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.88, metalness: 0.04 }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xffcf70 }),
    haloSprite: new THREE.MeshBasicMaterial({
      map: tex.glowTex, color: 0xffb347, transparent: true, opacity: 0.68,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }),
    roadPool: new THREE.MeshBasicMaterial({
      map: tex.glowTex, color: 0xffaa3b, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    gutterDebug: new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    orangeMirror: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.15 }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.08 }),
    chevronMat: new THREE.MeshStandardMaterial({ map: tex.chevronTex, emissive: 0x6b5208, emissiveMap: tex.chevronTex, emissiveIntensity: 0.45, roughness: 0.42 }),
    reflectorRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2a2a, emissiveIntensity: 1.6, roughness: 0.2 }),
    reflectorAmber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xffaa00, emissiveIntensity: 1.5, roughness: 0.2 })
  };

  function roadPoint(s, lat, dy = 0) {
    const bankY = Math.sin(s.bankRad) * lat;
    return new THREE.Vector3(s.pos.x + s.left.x * lat, s.pos.y + bankY + dy, s.pos.z + s.left.z * lat);
  }

  function buildRibbon(colsDef, mat, uvRepeatsPerMeter) {
    const nC = colsDef.length;
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i], v = s.s * uvRepeatsPerMeter;
      for (let c = 0; c < nC; c++) {
        const { lat, dy, u } = colsDef[c](s);
        const pt = roadPoint(s, lat, dy);
        pos.push(pt.x, pt.y, pt.z); uvs.push(u, v);
      }
    }
    for (let i = 0; i < samples.length - 1; i++) {
      for (let c = 0; c < nC - 1; c++) {
        const a = i * nC + c, b = a + 1, d = (i + 1) * nC + c, e = d + 1;
        idx.push(a, d, b, b, d, e);
      }
    }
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

  // Main Crowned Asphalt Ribbon
  buildRibbon([
    () => ({ lat: -hw,       dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.5, dy: 0.024, u: 0.25 }),
    () => ({ lat:  0.0,      dy: 0.036, u: 0.50 }),
    () => ({ lat:  hw * 0.5, dy: 0.024, u: 0.75 }),
    () => ({ lat:  hw,       dy: 0.000, u: 1.00 })
  ], mats.asphalt, 1 / 16);

  // Right (-X) & Left (+X) 3D Recessed Concrete Drainage Gutters
  buildRibbon([
    (s) => ({ lat: -hw - gw - 0.30, dy: 0.14 * s.gutterRight + 0.04, u: 1.00 }),
    (s) => ({ lat: -hw - gw,        dy: 0.14 * s.gutterRight + 0.04, u: 0.85 }),
    (s) => ({ lat: -hw - gw + 0.08, dy: -gd * s.gutterRight - 0.01,  u: 0.72 }),
    (s) => ({ lat: -hw - 0.06,      dy: -gd * s.gutterRight - 0.01,  u: 0.12 }),
    ()  => ({ lat: -hw,             dy: 0.00,                        u: 0.00 })
  ], mats.gutter, 1 / 6);

  buildRibbon([
    ()  => ({ lat: hw,             dy: 0.00,                       u: 0.00 }),
    (s) => ({ lat: hw + 0.06,      dy: -gd * s.gutterLeft - 0.01,  u: 0.12 }),
    (s) => ({ lat: hw + gw - 0.08, dy: -gd * s.gutterLeft - 0.01,  u: 0.72 }),
    (s) => ({ lat: hw + gw,        dy: 0.14 * s.gutterLeft + 0.04, u: 0.85 }),
    (s) => ({ lat: hw + gw + 0.30, dy: 0.14 * s.gutterLeft + 0.04, u: 1.00 })
  ], mats.gutter, 1 / 6);

  // Continuous Sloped Roadbed Embankment Skirts (grounds road cleanly into terrain with ZERO floating slabs!)
  buildRibbon([
    ()  => ({ lat: -hw - gw - 1.85, dy: -5.5, u: 0.0 }),
    (s) => ({ lat: -hw - gw - 0.28, dy: 0.14 * s.gutterRight + 0.04, u: 1.0 })
  ], mats.embankment, 1 / 8);

  buildRibbon([
    (s) => ({ lat: hw + gw + 0.28, dy: 0.14 * s.gutterLeft + 0.04, u: 1.0 }),
    ()  => ({ lat: hw + gw + 1.85, dy: -5.5, u: 0.0 })
  ], mats.embankment, 1 / 8);

  // Toggleable Yellow Gutter-Hook Debug Overlay
  const gutterDebugGroup = new THREE.Group();
  gutterDebugGroup.visible = false;
  group.add(gutterDebugGroup);
  [-1, 1].forEach((side) => {
    const dPos = [], dIdx = [];
    for (let i = 0; i < samples.length - 1; i++) {
      const s0 = samples[i], s1 = samples[i + 1];
      const g0 = side > 0 ? s0.gutterLeft : s0.gutterRight;
      const g1 = side > 0 ? s1.gutterLeft : s1.gutterRight;
      if (g0 < 0.25 && g1 < 0.25) continue;
      const base = dPos.length / 3;
      const p0a = roadPoint(s0, side * (hw + 0.12), -gd * g0 + 0.04);
      const p0b = roadPoint(s0, side * (hw + gw - 0.12), -gd * g0 + 0.04);
      const p1a = roadPoint(s1, side * (hw + 0.12), -gd * g1 + 0.04);
      const p1b = roadPoint(s1, side * (hw + gw - 0.12), -gd * g1 + 0.04);
      dPos.push(p0a.x, p0a.y, p0a.z, p0b.x, p0b.y, p0b.z, p1a.x, p1a.y, p1a.z, p1b.x, p1b.y, p1b.z);
      dIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    if (dPos.length > 0) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
      g.setIndex(dIdx);
      gutterDebugGroup.add(new THREE.Mesh(g, mats.gutterDebug));
    }
  });

  // Baked Drift Rubber Marks in Sharp Corners & Hairpins
  (function buildSkidmarks() {
    const sPos = [], sUvs = [], sIdx = [];
    const skidMat = new THREE.MeshBasicMaterial({
      map: tex.skidTex, transparent: true, opacity: 0.70, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3
    });
    for (let i = 0; i < samples.length - 1; i++) {
      const s0 = samples[i], s1 = samples[i + 1];
      if (Math.abs(s0.curvature) < 0.015 && Math.abs(s1.curvature) < 0.015) continue;
      const lat0 = THREE.MathUtils.clamp(Math.sign(s0.curvature) * 1.15, -2.5, 2.5);
      const lat1 = THREE.MathUtils.clamp(Math.sign(s1.curvature) * 1.15, -2.5, 2.5);
      const base = sPos.length / 3;
      const p0a = roadPoint(s0, lat0 - 0.95, 0.045), p0b = roadPoint(s0, lat0 + 0.95, 0.045);
      const p1a = roadPoint(s1, lat1 - 0.95, 0.045), p1b = roadPoint(s1, lat1 + 0.95, 0.045);
      sPos.push(p0a.x, p0a.y, p0a.z, p0b.x, p0b.y, p0b.z, p1a.x, p1a.y, p1a.z, p1b.x, p1b.y, p1b.z);
      sUvs.push(0, s0.s * 0.25, 1, s0.s * 0.25, 0, s1.s * 0.25, 1, s1.s * 0.25);
      sIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    if (sPos.length > 0) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(sUvs, 2));
      g.setIndex(sIdx);
      group.add(new THREE.Mesh(g, skidMat));
    }
  })();

  // -----------------------------------------------------------------------
  // B. TIGHT CORRIDOR-CULLED VOLCANIC TERRAIN (ZERO WASTED DISTANT SPACE!)
  //    Samples high-res grid ONLY inside ±88m around the road spline,
  //    discarding ~75% of empty bounding-box triangles cleanly!
  // -----------------------------------------------------------------------
  function hash2(x, z) {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function noise2(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz), b = hash2(ix + 1, iz);
    const c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }

  const maxCorridorD = STAGE_CONFIG.terrainCorridorMaxDist;

  function evaluateCorridorTerrain(wx, wz) {
    const cx = Math.floor(wx / CELL), cz = Math.floor(wz / CELL);
    let minDistSq = Infinity;
    let nearest = null;
    let wSum = 0, ySum = 0;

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
            ySum += w * (s.pos.y - 0.55);
          }
        }
      }
    }

    if (!nearest) return { active: false, y: 0, dist: Infinity };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 20, dist: dMin };

    const roadShelf = nearest.pos.y - 0.45;
    if (dMin < 6.4) return { active: true, y: roadShelf, dist: dMin };

    const idwRoadY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 6.4, 16.0);

    // Directional mountain relief: uphill NW side rises naturally into forested slopes,
    // downhill SE valley side drops cleanly away toward Shibukawa/Ikaho!
    const sideDot = (wx - nearest.pos.x) * nearest.left.x + (wz - nearest.pos.z) * nearest.left.z;
    const slopeBias = THREE.MathUtils.clamp((wx - nearest.pos.x) * -0.14 + (wz - nearest.pos.z) * -0.06, -16, 22);
    const organic = (noise2(wx * 0.032, wz * 0.032) - 0.46) * 14.0 + (noise2(wx * 0.08, wz * 0.08) - 0.5) * 4.5;
    // Gently feather outer corridor rim downward into mist so there is never a harsh cut edge!
    const edgeFadeDrop = -18.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.68, maxCorridorD), 1.6);

    const targetY = idwRoadY + (slopeBias * 0.55 + organic) * tFromShelf + edgeFadeDrop;
    // Extra safety check: keep terrain immediately beside road shoulders below road deck unless clearly uphill
    const safeY = (dMin < 11.5 && sideDot < 0) ? Math.min(targetY, roadShelf + 0.8) : targetY;
    return { active: true, y: THREE.MathUtils.lerp(roadShelf, safeY, tFromShelf), dist: dMin };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightCorridorTerrain() {
    const pad = maxCorridorD + 12;
    const tMinX = minX - pad, tMaxX = maxX + pad;
    const tMinZ = minZ - pad, tMaxZ = maxZ + pad;
    const step = STAGE_CONFIG.terrainCellSize;
    const segX = Math.max(24, Math.ceil((tMaxX - tMinX) / step));
    const segZ = Math.max(24, Math.ceil((tMaxZ - tMinZ) / step));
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
    const cLow      = new THREE.Color(0x16221c);
    const cForest   = new THREE.Color(0x213524);
    const cMossRock = new THREE.Color(0x3a443b);
    const cCliff    = new THREE.Color(0x4b525a);
    const cPeak     = new THREE.Color(0x2a3b2c);
    const elevSpan  = Math.max(40, projected.elevDrop);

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

        const elevT = THREE.MathUtils.clamp(y / elevSpan, 0, 1);
        tmpC.copy(cLow).lerp(cForest, THREE.MathUtils.smoothstep(elevT, 0.05, 0.55));
        tmpC.lerp(cPeak, THREE.MathUtils.smoothstep(elevT, 0.65, 1.0) * 0.55);
        const cliffT = THREE.MathUtils.smoothstep(slope, 0.38, 0.88);
        tmpC.lerp(cMossRock, cliffT * 0.55);
        tmpC.lerp(cCliff, THREE.MathUtils.smoothstep(slope, 0.68, 1.28) * 0.72);

        const jit = (hash2(ix * 1.7, iz * 2.3) - 0.5) * 0.05;
        col.push(
          THREE.MathUtils.clamp(tmpC.r + jit, 0, 1),
          THREE.MathUtils.clamp(tmpC.g + jit, 0, 1),
          THREE.MathUtils.clamp(tmpC.b + jit, 0, 1)
        );
      }
    }

    // Only emit triangles whose 4 corner vertices exist inside the tight ±88m road corridor!
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const va = vertRemap[iz * cols + ix];
        const vb = vertRemap[iz * cols + ix + 1];
        const vd = vertRemap[(iz + 1) * cols + ix];
        const vc = vertRemap[(iz + 1) * cols + ix + 1];
        if (va >= 0 && vb >= 0 && vc >= 0 && vd >= 0) {
          idx.push(va, vd, vb, vb, vd, vc);
        }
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
  // C. CONTINUOUS CORRUGATED W-BEAM GUARDRAILS + POSTS & REFLECTORS
  //    (ZERO random concrete wall slabs anywhere on the track!)
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();

  (function buildGuardrails() {
    const railPos = [], railIdx = [];
    const postMatrices = [], redRefMatrices = [], ambRefMatrices = [];
    const wProfile = [[0.00, 0.44], [-0.07, 0.51], [-0.01, 0.60], [-0.07, 0.69], [0.00, 0.76]];

    [-1, 1].forEach((side) => {
      const baseLat = side * (hw + gw + 0.22);
      let run = [];
      const flushRun = () => {
        if (run.length < 3) { run = []; return; }
        const nP = wProfile.length, vBase = railPos.length / 3;
        for (let k = 0; k < run.length; k++) {
          const s = run[k];
          const curbLift = 0.14 * (side > 0 ? s.gutterLeft : s.gutterRight);
          for (let p = 0; p < nP; p++) {
            const pt = roadPoint(s, baseLat + side * wProfile[p][0], wProfile[p][1] + curbLift);
            railPos.push(pt.x, pt.y, pt.z);
          }
          if (k % 2 === 0) {
            const pPos = roadPoint(s, baseLat + side * 0.06, 0.36 + curbLift);
            dummy.position.copy(pPos); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            postMatrices.push(dummy.matrix.clone());
            if (k % 4 === 0) {
              const rPos = roadPoint(s, baseLat + side * 0.02, 0.80 + curbLift);
              dummy.position.copy(rPos); dummy.updateMatrix();
              if (side < 0) redRefMatrices.push(dummy.matrix.clone());
              else ambRefMatrices.push(dummy.matrix.clone());
            }
          }
        }
        for (let k = 0; k < run.length - 1; k++) {
          for (let p = 0; p < nP - 1; p++) {
            const a = vBase + k * nP + p, b = a + 1, d = vBase + (k + 1) * nP + p, e = d + 1;
            if (side > 0) railIdx.push(a, d, b, b, d, e); else railIdx.push(a, b, d, b, e, d);
          }
        }
        run = [];
      };

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        const inStartTurnout = side > 0 && s.s < 75;
        const inFinishTurnout = s.s > totalLength - 45;
        if (!inStartTurnout && !inFinishTurnout) run.push(s);
        else flushRun();
      }
      flushRun();
    });

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3));
    rGeo.setIndex(railIdx); rGeo.computeVertexNormals();
    const railMesh = new THREE.Mesh(rGeo, mats.steelRail);
    railMesh.castShadow = true; railMesh.receiveShadow = true;
    group.add(railMesh);

    const postInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 6), mats.darkSteel, postMatrices.length);
    postMatrices.forEach((m, i) => postInst.setMatrixAt(i, m));
    group.add(postInst);

    const refGeo = new THREE.BoxGeometry(0.09, 0.10, 0.06);
    const redInst = new THREE.InstancedMesh(refGeo, mats.reflectorRed, redRefMatrices.length);
    redRefMatrices.forEach((m, i) => redInst.setMatrixAt(i, m));
    const ambInst = new THREE.InstancedMesh(refGeo, mats.reflectorAmber, ambRefMatrices.length);
    ambRefMatrices.forEach((m, i) => ambInst.setMatrixAt(i, m));
    group.add(redInst, ambInst);
  })();

  // -----------------------------------------------------------------------
  // D. CLEAN INSTANCED ROADSIDE PROPS (LAMPS, CHEVRONS, ORANGE MIRRORS)
  //    (Removed wallBlockMatrices completely — ZERO random floating walls!)
  // -----------------------------------------------------------------------
  const lampLightPools = [];
  const lampHaloMeshes = [];

  (function buildRoadsideProps() {
    const lampSpots = [], chevronMatrices = [], mirrorSpots = [];

    for (let i = 4; i < samples.length - 4; i++) {
      const s = samples[i];
      const absK = Math.abs(s.curvature);
      const outerSide = s.curvature >= 0 ? -1 : 1;

      const isHairpinZone = absK > 0.018;
      if ((isHairpinZone && i % 9 === 0) || (!isHairpinZone && i % 34 === 0)) {
        lampSpots.push({ s, side: outerSide });
      }

      if (absK > 0.018 && i % 4 === 0) {
        const p = roadPoint(s, outerSide * (hw + gw + 0.65), 1.48);
        dummy.position.copy(p);
        dummy.rotation.set(0, s.yaw + Math.PI - outerSide * 0.28, 0);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chevronMatrices.push(dummy.matrix.clone());
      }
    }

    let lastMirrorS = -100;
    for (let i = 10; i < samples.length - 10; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.022 && s.s - lastMirrorS > 95) {
        if (k >= Math.abs(samples[i - 2].curvature) && k >= Math.abs(samples[i + 2].curvature)) {
          mirrorSpots.push({ s, side: s.curvature >= 0 ? -1 : 1 });
          lastMirrorS = s.s;
        }
      }
    }

    if (lampSpots.length > 0) {
      const poleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.12, 7.6, 8), mats.darkSteel, lampSpots.length);
      const armInst  = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.065, 2.4, 6), mats.darkSteel, lampSpots.length);
      const headInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.14, 0.72), mats.lampGlow, lampSpots.length);
      const poolInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(14.5, 18.0), mats.roadPool, lampSpots.length);
      const haloInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(5.6, 5.6), mats.haloSprite, lampSpots.length);

      lampSpots.forEach(({ s, side }, idx) => {
        const base = roadPoint(s, side * (hw + gw + 0.65), 0);
        dummy.position.set(base.x, base.y + 3.8, base.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        poleInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.copy(roadPoint(s, side * (hw + gw - 0.35), 7.65)); dummy.rotation.set(0, s.yaw, side * 1.32); dummy.updateMatrix();
        armInst.setMatrixAt(idx, dummy.matrix);

        const headPos = roadPoint(s, side * (hw + gw - 1.35), 7.82);
        dummy.position.copy(headPos); dummy.rotation.set(0, s.yaw, 0); dummy.updateMatrix();
        headInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(headPos.x, headPos.y - 0.15, headPos.z); dummy.updateMatrix();
        haloInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.copy(roadPoint(s, side * 1.2, 0.065)); dummy.rotation.set(-Math.PI / 2, 0, s.yaw); dummy.updateMatrix();
        poolInst.setMatrixAt(idx, dummy.matrix);
      });
      group.add(poleInst, armInst, headInst, poolInst, haloInst);
      lampLightPools.push(poolInst);
      lampHaloMeshes.push(haloInst);
    }

    if (chevronMatrices.length > 0) {
      const chevInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.72, 0.07), mats.chevronMat, chevronMatrices.length);
      const chevPost = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, 1.5, 6), mats.darkSteel, chevronMatrices.length);
      chevronMatrices.forEach((m, i) => {
        chevInst.setMatrixAt(i, m);
        const pM = m.clone(); pM.elements[13] -= 0.75;
        chevPost.setMatrixAt(i, pM);
      });
      group.add(chevInst, chevPost);
    }

    if (mirrorSpots.length > 0) {
      const mPole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.065, 3.6, 8), mats.orangeMirror, mirrorSpots.length);
      const mHood = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.56, 0.56, 0.12, 16), mats.orangeMirror, mirrorSpots.length);
      const mFace = new THREE.InstancedMesh(new THREE.CircleGeometry(0.46, 16), mats.mirrorGlass, mirrorSpots.length);
      mirrorSpots.forEach(({ s, side }, i) => {
        const mp = roadPoint(s, side * (hw + gw + 0.75), 0);
        dummy.position.set(mp.x, mp.y + 1.8, mp.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        mPole.setMatrixAt(i, dummy.matrix);
        dummy.position.set(mp.x, mp.y + 3.25, mp.z); dummy.rotation.set(Math.PI / 2, 0, -(s.yaw + Math.PI)); dummy.updateMatrix();
        mHood.setMatrixAt(i, dummy.matrix);
        dummy.position.copy(roadPoint(s, side * (hw + gw + 0.62), 3.25)); dummy.rotation.set(0, s.yaw + Math.PI - side * 0.35, 0); dummy.updateMatrix();
        mFace.setMatrixAt(i, dummy.matrix);
      });
      group.add(mPole, mHood, mFace);
    }
  })();

  // -----------------------------------------------------------------------
  // E. REAL MT. HARUNA LANDMARKS (YASEONE WATER TOWER, TAKANE DECK, IKAHO FINISH)
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  function findLandmarkSample(tag, fallbackFrac) {
    const ptIdx = localPts.findIndex((p) => p.landmark === tag);
    if (ptIdx >= 0) {
      const targetT = ptIdx / (localPts.length - 1);
      return samples[Math.min(samples.length - 1, Math.round(targetT * (samples.length - 1)))];
    }
    return samples[Math.min(samples.length - 1, Math.round(fallbackFrac * (samples.length - 1)))];
  }

  const sStart  = samples[Math.min(6, samples.length - 1)];
  const sTakane = findLandmarkSample('takane', 0.34);
  const sHp2    = findLandmarkSample('hp2', 0.52);
  const sHp4    = findLandmarkSample('hp4', 0.68);
  const sFinish = samples[Math.max(0, samples.length - 12)];

  // 1. Yaseone Pass Start Parking, Water Tower & Glowing Vending Machines
  (function buildStartLandmark() {
    const sg = new THREE.Group();
    sg.position.copy(sStart.pos); sg.rotation.y = sStart.yaw;
    landmarks.add(sg);

    const startMark = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 3.6),
      new THREE.MeshBasicMaterial({ map: tex.startLineTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    startMark.rotation.x = -Math.PI / 2; startMark.position.set(0, 0.06, 0);
    sg.add(startMark);

    const turnout = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.2, 46), mats.asphalt);
    turnout.position.set(12.2, -1.08, 6); turnout.receiveShadow = true;
    sg.add(turnout);

    // Iconic Yaseone Concrete Water Tower
    const tower = new THREE.Group();
    tower.position.set(18.5, 0, -12);
    sg.add(tower);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.0, 2.2, 8), mats.concrete);
    plinth.position.y = 0.7; tower.add(plinth);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 11.5, 8), mats.concrete);
      leg.position.set(Math.cos(a) * 2.1, 6.8, Math.sin(a) * 2.1); tower.add(leg);
    }
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 12.0, 10), mats.darkSteel);
    riser.position.y = 6.8; tower.add(riser);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 5.4, 20), mats.concrete);
    tank.position.y = 14.8; tower.add(tank);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.85, 1.7, 20), mats.darkSteel);
    roof.position.y = 18.35; tower.add(roof);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mats.reflectorRed);
    beacon.position.y = 19.35; tower.add(beacon);

    // Glowing Japanese Vending Machines & Shelter
    const shelter = new THREE.Group();
    shelter.position.set(17.2, 0, 12);
    sg.add(shelter);
    const roofSl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 7.6), mats.darkSteel);
    roofSl.position.set(0, 3.05, 0); roofSl.rotation.z = -0.10; shelter.add(roofSl);
    [-3.4, 3.4].forEach((pz) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.0, 0.18), mats.darkSteel);
      p.position.set(1.2, 1.5, pz); shelter.add(p);
    });
    [{ z: -1.15, t: tex.vendingRedTex }, { z: 1.15, t: tex.vendingBlueTex }].forEach((vm) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.15, 1.45), mats.concrete);
      body.position.set(0.5, 1.08, vm.z); shelter.add(body);
      const fMat = new THREE.MeshStandardMaterial({ map: vm.t, emissive: 0xffffff, emissiveMap: vm.t, emissiveIntensity: 0.95, roughness: 0.25 });
      const front = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 2.06), fMat);
      front.rotation.y = -Math.PI / 2; front.position.set(0.01, 1.08, vm.z); shelter.add(front);
    });
    const vmGlow = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 8.5), mats.roadPool);
    vmGlow.rotation.x = -Math.PI / 2; vmGlow.position.set(-2.4, 0.08, 0); shelter.add(vmGlow);
    lampLightPools.push(vmGlow);
  })();

  // 2. Takane Observation Deck (高根展望台 — Real Wooden Panoramic Lookout Overlooking the 5 Hairpins!)
  if (!trackDef.isCustom) {
    const deckGrp = new THREE.Group();
    deckGrp.position.copy(sTakane.pos);
    deckGrp.rotation.y = sTakane.yaw;
    landmarks.add(deckGrp);

    // Wooden viewing platform perched on the outer overlook side (+X / Left overlooking NE valley!)
    const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.35, 16.0), mats.woodDeck);
    deckFloor.position.set(8.6, 0.12, 0);
    deckGrp.add(deckFloor);
    // Timber stilt legs grounding platform cleanly into steep hillside
    [-6.5, 0, 6.5].forEach((pz) => {
      const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.0, 8), mats.darkSteel);
      stilt.position.set(11.2, -3.4, pz);
      deckGrp.add(stilt);
    });
    // Timber railing along cliff outlook edge
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 16.0), mats.woodDeck);
    railTop.position.set(11.75, 1.15, 0);
    deckGrp.add(railTop);
    for (let rz = -7.5; rz <= 7.5; rz += 2.5) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), mats.woodDeck);
      post.position.set(11.75, 0.65, rz);
      deckGrp.add(post);
    }

    // Painted "減速 SLOW · 5 HAIRPINS" road warning just past Takane Deck!
    const sWarn = samples[Math.min(samples.length - 1, sTakane.idx + 12)];
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 3.4),
      new THREE.MeshBasicMaterial({ map: tex.slowStencilTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    decal.position.copy(roadPoint(sWarn, 0, 0.055));
    decal.rotation.set(-Math.PI / 2, 0, sWarn.yaw, 'YXZ');
    landmarks.add(decal);
  }

  // 3. Ikaho Onsen / Tokutomi Roka Overhead Finish Gantry
  (function buildFinishGantry() {
    const fg = new THREE.Group();
    fg.position.copy(sFinish.pos); fg.rotation.y = sFinish.yaw;
    landmarks.add(fg);
    [-5.8, 5.8].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.6, 10), mats.darkSteel);
      post.position.set(px, 3.8, 0); fg.add(post);
    });
    const truss = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.42, 0.42), mats.steelRail);
    truss.position.set(0, 7.2, 0); fg.add(truss);
    const sMat = new THREE.MeshStandardMaterial({ map: tex.finishSignTex, emissive: 0xffffff, emissiveMap: tex.finishSignTex, emissiveIntensity: 0.72, roughness: 0.30 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.2, 0.16), sMat);
    board.position.set(0, 6.9, 0.24); fg.add(board);
    const finLine = new THREE.Mesh(
      new THREE.PlaneGeometry(7.8, 2.2),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    finLine.rotation.x = -Math.PI / 2; finLine.position.set(0, 0.055, 0);
    fg.add(finLine);
  })();

  // -----------------------------------------------------------------------
  // F. TIGHT-CORRIDOR JAPANESE CEDAR FOREST (1,550 SUGI PINES — 2 DRAW CALLS!)
  //    Strictly hugs 9.5m..62m from the road — ZERO wasted distant trees!
  // -----------------------------------------------------------------------
  (function buildTightCedarCorridor() {
    const tier1 = new THREE.ConeGeometry(2.7, 5.2, 7); tier1.translate(0, 5.2, 0);
    const tier2 = new THREE.ConeGeometry(2.1, 4.6, 7); tier2.translate(0, 8.0, 0);
    const tier3 = new THREE.ConeGeometry(1.4, 3.8, 7); tier3.translate(0, 10.6, 0);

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

    const foliageGeo = mergeGeos([tier1, tier2, tier3]);
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 4.0, 6); trunkGeo.translate(0, 2.0, 0);

    const trees = [];
    let tSeed = 4242;
    const trand = () => { tSeed = (tSeed * 16807) % 2147483647; return (tSeed - 1) / 2147483646; };

    for (let i = 0; i < 4200 && trees.length < 1550; i++) {
      const s = samples[Math.floor(trand() * samples.length)];
      const side = trand() < 0.5 ? -1 : 1;
      const offset = 9.8 + Math.pow(trand(), 1.25) * 52.0; // Strictly inside tight ±62m corridor!
      const tx = s.pos.x + s.left.x * side * offset + (trand() - 0.5) * 10;
      const tz = s.pos.z + s.left.z * side * offset + (trand() - 0.5) * 10;

      // Keep start turnout & Takane viewing deck clear of trees!
      if (Math.hypot(tx - sStart.pos.x, tz - sStart.pos.z) < 34) continue;
      if (!trackDef.isCustom && Math.hypot(tx - sTakane.pos.x, tz - sTakane.pos.z) < 22) continue;

      const tRes = evaluateCorridorTerrain(tx, tz);
      if (!tRes.active || tRes.dist < 9.5) continue;

      trees.push({ x: tx, y: tRes.y - 0.7, z: tz, scale: 0.72 + trand() * 0.78, rotY: trand() * Math.PI * 2, shade: trand() });
    }

    const trunkInst = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.95 }), trees.length);
    const foliageInst = new THREE.InstancedMesh(foliageGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), trees.length);
    const c1 = new THREE.Color(0x142b1c), c2 = new THREE.Color(0x1f3d28), c3 = new THREE.Color(0x172b28), tmpCol = new THREE.Color();

    trees.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.set(t.scale, t.scale * (0.9 + t.shade * 0.3), t.scale);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      foliageInst.setMatrixAt(i, dummy.matrix);
      tmpCol.copy(c1).lerp(t.shade > 0.5 ? c2 : c3, t.shade);
      foliageInst.setColorAt(i, tmpCol);
    });
    if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
    group.add(trunkInst, foliageInst);
  })();

  // -----------------------------------------------------------------------
  // G. TIGHTLY POSITIONED IKAHO / SHIBUKAWA VALLEY LIGHTS BELOW FINISH SLOPE
  // -----------------------------------------------------------------------
  const cityLightsPoints = (function buildValleyLights() {
    const count = 1100;
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    let cSeed = 8686;
    const crand = () => { cSeed = (cSeed * 16807) % 2147483647; return (cSeed - 1) / 2147483646; };
    const palette = [new THREE.Color(0xffb84d), new THREE.Color(0xffe19c), new THREE.Color(0x93c5fd), new THREE.Color(0xf97316)];

    const vCenterX = sFinish.pos.x + 220;
    const vCenterZ = sFinish.pos.z - 60;
    const vBaseY   = sFinish.pos.y - 38;

    for (let i = 0; i < count; i++) {
      let lx, lz;
      if (i < 420) {
        const lineIdx = Math.floor(crand() * 8);
        if (i % 2 === 0) { lx = vCenterX - 240 + crand() * 520; lz = vCenterZ - 240 + lineIdx * 68 + (crand() - 0.5) * 6; }
        else { lx = vCenterX - 240 + lineIdx * 70 + (crand() - 0.5) * 6; lz = vCenterZ - 260 + crand() * 540; }
      } else {
        lx = vCenterX + (crand() - 0.5) * 640;
        lz = vCenterZ + (crand() - 0.5) * 640;
      }
      pos[i * 3] = lx; pos[i * 3 + 1] = vBaseY - crand() * 14; pos[i * 3 + 2] = lz;
      const c = palette[Math.floor(crand() * palette.length)], br = 0.55 + crand() * 0.45;
      col[i * 3] = c.r * br; col[i * 3 + 1] = c.g * br; col[i * 3 + 2] = c.b * br;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 4.8, map: tex.glowTex, vertexColors: true, transparent: true, opacity: 0.90,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    }));
    group.add(pts);
    return pts;
  })();

  // -----------------------------------------------------------------------
  // H. AUTO-GENERATED PACENOTES & EXTENDED TRACK QUERY CONTRACT (GROK-READY)
  // -----------------------------------------------------------------------
  const pacenotes = (function buildPacenotes() {
    if (!trackDef.isCustom) {
      return [
        { sMeters: 0,                  severity: 6, dir: 'STRAIGHT',      label: 'Yaseone Pass 1,170m · Water Tower Start' },
        { sMeters: totalLength * 0.12, severity: 4, dir: 'RIGHT',         label: 'Ikaho Forest Park · Fast Ridge Sweepers' },
        { sMeters: totalLength * 0.25, severity: 3, dir: 'LEFT',          label: 'Ikaho Skate Center · Technical Chicanes' },
        { sMeters: sTakane.s - 35,     severity: 4, dir: 'RIGHT',         label: 'Takane Observation Deck (1,029m) · Valley View' },
        { sMeters: sTakane.s + 60,     severity: 1, dir: 'HAIRPIN_LEFT',  label: 'CAUTION · Hairpin #1 Left · Inside Gutter!' },
        { sMeters: sHp2.s - 65,        severity: 1, dir: 'HAIRPIN_RIGHT', label: 'Hairpin #2 Right · Hook Inside Trench!' },
        { sMeters: (sHp2.s + sHp4.s) * 0.5 - 55, severity: 1, dir: 'HAIRPIN_LEFT', label: 'Hairpin #3 Left · Stacked Switchbacks!' },
        { sMeters: sHp4.s - 65,        severity: 1, dir: 'HAIRPIN_RIGHT', label: 'Hairpin #4 Right · Open Hillside · Gutter!' },
        { sMeters: sHp4.s + 140,       severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Hairpin #5 Left · Final Switchback Exit!' },
        { sMeters: totalLength * 0.82, severity: 3, dir: 'RIGHT',         label: 'Lower Ikaho Bends → Tokutomi Roka Finish (760m)' }
      ];
    }
    // Dynamic curvature-based pacenotes for any custom user .GPX track!
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Stage Start` }];
    let lastNoteS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.014 && s.s - lastNoteS > 120) {
        const dir = s.curvature > 0 ? (k > 0.024 ? 'HAIRPIN_LEFT' : 'LEFT') : (k > 0.024 ? 'HAIRPIN_RIGHT' : 'RIGHT');
        const sev = k > 0.025 ? 1 : k > 0.019 ? 2 : 3;
        notes.push({
          sMeters: Math.max(0, s.s - 50),
          severity: sev,
          dir,
          label: `${dir.replace('_', ' ')} (Sev ${sev}) · ${Math.round(s.ele)}m Elev`
        });
        lastNoteS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 140), severity: 6, dir: 'STRAIGHT', label: 'Final Sprint → Finish Gantry!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + gw + 1.5) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.036 * (1 - (lat / hw) ** 2);
    if (lat > hw && lat <= hw + gw) return sample.pos.y + bankY - gd * sample.gutterLeft;
    if (lat < -hw && lat >= -hw - gw) return sample.pos.y + bankY - gd * sample.gutterRight;
    return sample.pos.y + bankY + 0.12;
  }

  function sampleSurface(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + gw + 0.5) return { surfaceId: 'gravel' };
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    if (lat > hw && lat <= hw + gw && sample.gutterLeft > 0.35) return { surfaceId: 'gutter', gutterDirX: sample.left.x, gutterDirZ: sample.left.z };
    if (lat < -hw && lat >= -hw - gw && sample.gutterRight > 0.35) return { surfaceId: 'gutter', gutterDirX: -sample.left.x, gutterDirZ: -sample.left.z };
    return { surfaceId: 'tarmac' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const limit = hw + gw - 0.15;
    if (Math.abs(lat) > limit) {
      const sign = Math.sign(lat), corr = (Math.abs(lat) - limit) * sign;
      pos.x -= sample.left.x * corr; pos.z -= sample.left.z * corr;
      const vn = vel.x * sample.left.x + vel.z * sample.left.z;
      if (vn * sign > 0) {
        vel.x -= 1.25 * vn * sample.left.x; vel.z -= 1.25 * vn * sample.left.z;
        vel.multiplyScalar(0.86);
        return { hit: true, impulse: Math.abs(vn) };
      }
    }
    return { hit: false, impulse: 0 };
  }

  atlasHarunaSurfaces(group, [mats.asphalt, mats.gutter, mats.embankment]);
  mergeStaticLandmarks(landmarks);
  collapseLandmarkLeftovers(landmarks);
  atlasLandmarkMaps(landmarks);
  bakeInstancedByMaterial(group, (inst) => (
    inst.material?.isMeshStandardMaterial
    && !inst.material.map
    && !inst.material.transparent
    && !inst.instanceColor
    && !(inst.material.emissive && inst.material.emissive.getHex() !== 0)
    && (inst.material.color.getHex() === 0x3b4450 || inst.material.color.getHex() === 0xf97316)
  ));
  bakeInstancedByMaterial(group, (inst) => (
    inst.material?.isMeshStandardMaterial
    && inst.material.emissive
    && inst.material.emissive.getHex() !== 0
    && !inst.instanceColor
  ));

  const startS = sStart.s;
  const stageSpan = Math.max(1, (totalLength - 36) - startS);

  function shiftNote(note) {
    if (!note) return note;
    return {
      ...note,
      sMeters: Math.max(0, note.sMeters - startS),
      turnInS: note.turnInS == null ? undefined : Math.max(0, note.turnInS - startS),
    };
  }

  function getProgress(pos) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const nextCorner = pacenotes.find((p) => p.sMeters > sample.s - 25) || pacenotes[pacenotes.length - 1];
    const sMeters = Math.max(0, sample.s - startS);
    return {
      sMeters,
      rawS: sample.s,
      totalLength: stageSpan,
      progress01: THREE.MathUtils.clamp(sMeters / stageSpan, 0, 1),
      lateralOffset: lat, headingYaw: sample.yaw, nextCorner: shiftNote(nextCorner)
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
      s: sMeters
    };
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
    group, samples, totalLength, finishLineS: stageSpan, startS, pacenotes,
    elevDrop: projected.elevDrop, minEle: projected.minEle, maxEle: projected.maxEle,
    bounds: { minX, maxX, minZ, maxZ },
    terrainCullPct,
    landmarksRef: { start: sStart, takane: sTakane, hp2: sHp2, hp4: sHp4, finish: sFinish },
    spawns: {
      start:  { x: sStart.pos.x,  y: sStart.pos.y,  z: sStart.pos.z,  yaw: sStart.yaw },
      finish: { x: sFinish.pos.x, y: sFinish.pos.y, z: sFinish.pos.z, yaw: sFinish.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, dispose,
    setGutterDebug(on) { gutterDebugGroup.visible = on; },
    setNightLighting(nf) {
      lampLightPools.forEach((m) => { m.material.opacity = 0.04 + 0.34 * nf; });
      lampHaloMeshes.forEach((m) => { m.material.opacity = 0.06 + 0.64 * nf; });
      cityLightsPoints.material.opacity = 0.10 + 0.85 * nf;
    },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.asphalt.wireframe = on;
      mats.gutter.wireframe = on;
      if (group.userData.surfaceAtlas) group.userData.surfaceAtlas.wireframe = on;
    }
  };
}

export { GUNMA_ROUTE_33_GPS, parseGpxXml };

export function buildHighCraftTougeStage(trackDef) {
  return buildHighCraftHarunaStage(trackDef);
}

export function buildHighCraftHarunaStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Mt. Haruna (Akina) Real Pass',
        subtitle: 'Yaseone 1,170m → Takane 1,029m → Ikaho 760m',
        gpsPoints: GUNMA_ROUTE_33_GPS,
        isCustom: false,
      };
  const sharedTex = createTougeTextures();
  const built = buildTougeStage(trackDef, sharedTex);
  const start = built.spawns.start;
  const custom = !!trackDef.isCustom;
  built.stage = {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'haruna_downhill',
    name: custom ? trackDef.title : 'Mt. Haruna (Real Route 33)',
    loop: false,
    defaultNight: !custom,
  };
  built.spawns = {
    start,
    finish: built.spawns.finish,
    skidpad: start,
    touge: start,
    gravel: start,
    snow: start,
    ramp: start,
    slalom: start,
  };
  built.guardrailDistance = (x, z) => {
    const progress = built.getProgress({ x, z });
    return Math.max(0, STAGE_CONFIG.halfWidth + STAGE_CONFIG.gutterWidth - 0.15 - Math.abs(progress.lateralOffset));
  };
  const disposeStage = built.dispose;
  built.dispose = () => {
    disposeStage();
    for (const tex of Object.values(sharedTex)) tex?.dispose?.();
  };
  return built;
}
