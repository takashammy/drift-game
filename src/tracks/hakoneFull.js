import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 9.2,               // Wide, fast, flowing "Japan's Nürburgring" toll highway!
  halfWidth: 4.6,
  shoulderWidth: 1.35,
  sampleSpacing: 2.8,
  terrainCorridorMaxDist: 94.0, // Tight ±94m forested volcanic corridor (ZERO wasted map!)
  terrainCellSize: 7.5          // High-Fidelity Ouninpohja/Pikes Peak standard grid!
};

// =========================================================================
// 1. REAL-WORLD ANCHORED WGS-84 TRACE: HAKONE TURNPIKE (ANEST IWATA)
//    Climbing SW along the Kanagawa ridge from Odawara Toll approach (645m)
//    to Daikanzan Observatory (35.1846°N, 139.0488°E, 1,010m) facing Mt. Fuji!
// =========================================================================
const HAKONE_TURNPIKE_GPS = [
  // Section 0: Odawara Toll Gate Plaza Launch -> Sakura Cherry Blossom Tunnel (645m -> 714m)
  { lat: 35.20720, lon: 139.07150, ele:  645, bank:  0.0, sakura: 0.4, landmark: 'toll' },
  { lat: 35.20635, lon: 139.07045, ele:  656, bank:  2.0, sakura: 0.9 },
  { lat: 35.20545, lon: 139.06955, ele:  670, bank: -2.4, sakura: 1.0, landmark: 'sakura' },
  { lat: 35.20445, lon: 139.06895, ele:  685, bank:  2.8, sakura: 1.0 },
  { lat: 35.20352, lon: 139.06790, ele:  699, bank: -2.6, sakura: 1.0 },
  { lat: 35.20282, lon: 139.06640, ele:  714, bank:  2.2, sakura: 0.8 },

  // Section 1: Fast Undulating 4th-Gear Ridge Sweepers -> Shirakumo Red Arch Bridge (730m -> 800m)
  { lat: 35.20205, lon: 139.06505, ele:  730, bank:  3.6, sakura: 0.4 },
  { lat: 35.20092, lon: 139.06445, ele:  746, bank: -3.2, sakura: 0.3 },
  { lat: 35.19995, lon: 139.06325, ele:  762, bank: -3.8, sakura: 0.2 },
  { lat: 35.19945, lon: 139.06165, ele:  776, bank:  2.0, sakura: 0.2 },
  { lat: 35.19875, lon: 139.06020, ele:  788, bank:  0.0, sakura: 0.3, isBridge: 1, landmark: 'bridge' },
  { lat: 35.19795, lon: 139.05895, ele:  800, bank:  2.4, sakura: 0.3 },

  // Section 2: Famous MF Ghost "Kamaboko" Fast Flowing S-Curve Sequence (816m -> 914m)
  { lat: 35.19685, lon: 139.05855, ele:  816, bank:  4.2, sakura: 0.2 },
  { lat: 35.19572, lon: 139.05740, ele:  832, bank: -4.0, sakura: 0.2 },
  { lat: 35.19518, lon: 139.05580, ele:  848, bank: -3.6, sakura: 0.2, landmark: 'sweepers' },
  { lat: 35.19422, lon: 139.05485, ele:  866, bank:  4.4, sakura: 0.2 },
  { lat: 35.19305, lon: 139.05525, ele:  882, bank:  4.2, sakura: 0.2 },
  { lat: 35.19195, lon: 139.05425, ele:  898, bank: -3.8, sakura: 0.3 },
  { lat: 35.19135, lon: 139.05265, ele:  914, bank: -3.4, sakura: 0.3 },

  // Section 3: High-Altitude Crest Straight & Fuji-Vista Sweeper -> Daikanzan Sky Lounge (932m -> 1,010m)
  { lat: 35.19042, lon: 139.05155, ele:  932, bank:  3.0, sakura: 0.4 },
  { lat: 35.18928, lon: 139.05120, ele:  948, bank:  3.8, sakura: 0.5 },
  { lat: 35.18812, lon: 139.05045, ele:  964, bank: -2.8, sakura: 0.6 },
  { lat: 35.18715, lon: 139.04935, ele:  978, bank: -3.2, sakura: 0.7 },
  { lat: 35.18625, lon: 139.04880, ele:  992, bank:  2.4, sakura: 0.8 },
  { lat: 35.18535, lon: 139.04890, ele: 1004, bank:  1.0, sakura: 0.9 },
  { lat: 35.18460, lon: 139.04880, ele: 1010, bank:  0.0, sakura: 0.8, landmark: 'daikanzan' }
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
  const mPerLat = 110945.0; // Accurate WGS-84 meridian scale at 35.2°N
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
    sakura: p.sakura ?? 0.45,
    isBridge: p.isBridge ?? 0,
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
    if (Math.hypot(cur.x - lastP.x, cur.z - lastP.z) >= 16.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, sakura: 0.55, isBridge: 0 };
  });

  const tmp = projectGpsToLocal(smoothed).pts;
  for (let i = 1; i < smoothed.length - 1; i++) {
    const a = tmp[i - 1], b = tmp[i], c = tmp[i + 1];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2);
    const turnSign = -Math.sign(cross);
    if (Math.abs(cross) > 0.12) smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.5, 1.5, 4.6);
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, isCustom: true };
}

// =========================================================================
// 3. EXTRA HIGH-FIDELITY PROCEDURAL PBR TOLL-HIGHWAY & JAPANESE TEXTURES
// =========================================================================
function createHakoneTextures() {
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

  let seed = 35184;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 Silky Japanese Private Toll-Highway Asphalt (Orange-Amber Centerline + Sakura Petals!)
  const tarmacAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#252a32'; ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 36000; i++) {
      const v = 26 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 6},0.42)`;
      ctx.fillRect(rand() * w, rand() * h, 1.8 + rand() * 3.0, 1.8 + rand() * 3.0);
    }

    // Twin slightly polished dark racing tire tracks in each lane
    [0.24, 0.36, 0.64, 0.76].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.06), 0, w * (u + 0.06), 0);
      rg.addColorStop(0.0, 'rgba(12, 15, 20, 0.0)');
      rg.addColorStop(0.5, 'rgba(12, 15, 20, 0.32)');
      rg.addColorStop(1.0, 'rgba(12, 15, 20, 0.0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.06), 0, w * 0.12, h);
    });

    // Subtle wind-swept blush pink Sakura cherry petals scattered along extreme road edges
    const petalCols = ['rgba(255,214,228,0.82)', 'rgba(249,168,212,0.78)', 'rgba(255,236,242,0.75)'];
    for (let i = 0; i < 650; i++) {
      const leftSide = rand() < 0.5;
      const px = leftSide ? rand() * w * 0.11 : w * (0.89 + rand() * 0.11);
      ctx.fillStyle = petalCols[Math.floor(rand() * petalCols.length)];
      ctx.fillRect(px, rand() * h, 3 + rand() * 5, 2.5 + rand() * 4);
    }

    // Crisp Japanese Private Toll-Road White Shoulder Lines & Bold Orange-Amber No-Passing Centerline
    ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
    ctx.fillRect(w * 0.045, 0, w * 0.017, h);
    ctx.fillRect(w * 0.938, 0, w * 0.017, h);

    ctx.fillStyle = 'rgba(245, 166, 24, 0.94)';
    ctx.fillRect(w * 0.486, 0, w * 0.028, h);
    for (let y = 64; y < h; y += 256) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(w * 0.493, y, w * 0.014, 18);
    }
  }, true, true);

  // 1B. Dedicated High-Res Asphalt Aggregate Bump Map
  const tarmacBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 20000; i++) {
      const v = Math.floor(90 + rand() * 88);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, true, false);

  // 2. Roadside Concrete Drainage Curb & Mossy Slope Skirt Texture
  const shoulderTex = makeTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#364d2b'); g.addColorStop(0.45, '#596360'); g.addColorStop(0.85, '#767d85'); g.addColorStop(1.0, '#8d959e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(20, 24, 28, 0.45)'; ctx.lineWidth = 4;
    for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(w * 0.5, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, true, true);

  // 3. Odawara Toll Gate & Daikanzan Sky Lounge Banners
  const makeGantryTex = (bg, title, sub, barCol) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = barCol; ctx.fillRect(14, h - 26, w - 28, 14);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 66px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText(title, w * 0.5, h * 0.39);
    ctx.fillStyle = '#fde68a'; ctx.font = '800 32px JetBrains Mono, monospace';
    ctx.fillText(sub, w * 0.5, h * 0.74);
  });

  // 4. Japanese Highway Green Overhead Distance Sign ("大観山 · 芦ノ湖 / MT. FUJI VISTA")
  const highwaySignTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#046a38'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 62px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('大観山 · 芦ノ湖', w * 0.5, h * 0.35);
    ctx.font = '800 34px Inter, sans-serif';
    ctx.fillText('DAIKANZAN  ·  MT. FUJI VISTA', w * 0.5, h * 0.68);
    ctx.fillStyle = '#fde047'; ctx.font = '800 26px JetBrains Mono, monospace';
    ctx.fillText('↑  STRAIGHT  ·  TOLLWAY', w * 0.5, h * 0.88);
  });

  // 5. Japanese "速度落せ SLOW" Road Stencil & Yellow/Black Chevron
  const slowStencilTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.84)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 96px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('速度落せ', w * 0.5, h * 0.38);
    ctx.font = '900 48px Inter, sans-serif';
    ctx.fillText('SLOW · FAST SWEEPER', w * 0.5, h * 0.80);
  });

  const chevronTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.08); ctx.lineTo(w * 0.52, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.50); ctx.lineTo(w * 0.52, h * 0.92);
    ctx.lineTo(w * 0.18, h * 0.92); ctx.lineTo(w * 0.50, h * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // 6. Daikanzan Sky Lounge Panoramic Glass Curtain-Wall Texture
  const skyLoungeGlassTex = makeTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6aa6d6'); g.addColorStop(0.55, '#2b4d6e'); g.addColorStop(1, '#182b3e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const warm = ctx.createLinearGradient(0, h * 0.45, 0, h);
    warm.addColorStop(0, 'rgba(255, 200, 110, 0.0)'); warm.addColorStop(1, 'rgba(255, 190, 95, 0.55)');
    ctx.fillStyle = warm; ctx.fillRect(0, h * 0.45, w, h * 0.55);
    ctx.fillStyle = '#1e293b';
    for (let x = 0; x <= w; x += 64) ctx.fillRect(x - 4, 0, 8, h);
    ctx.fillRect(0, 0, w, 12); ctx.fillRect(0, h - 12, w, 12); ctx.fillRect(0, h * 0.52, w, 8);
  });

  // 7. Soft Pink Sakura Petal Particle Sprite
  const petalTex = makeTex(64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, 22, 13, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(w * 0.38, h * 0.54, 10, 6, 0.35, 0, Math.PI * 2);
    ctx.fill();
  });

  // 8. Soft Radial Sunset Lamp Glow
  const glowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.0, 'rgba(255, 232, 175, 0.95)');
    g.addColorStop(0.4, 'rgba(255, 176, 80, 0.40)');
    g.addColorStop(1.0, 'rgba(255, 150, 60, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    tarmacAlbedo, tarmacBump, shoulderTex,
    tollBannerTex: makeGantryTex('#0d3b66', '箱根ターンパイク · 料金所', 'HAKONE TURNPIKE · ODAWARA TOLL START', '#f472b6'),
    finishBannerTex: makeGantryTex('#1e293b', '大観山スカイラウンジ · GOAL', 'DAIKANZAN OBSERVATORY · 1,011m FINISH', '#38bdf8'),
    highwaySignTex, slowStencilTex, chevronTex, skyLoungeGlassTex, petalTex, glowTex
  };
}

// =========================================================================
// 4. HIGH-FIDELITY HAKONE TURNPIKE STAGE BUILDER (Grok-Ready Contract!)
//    - 7.5m high-res ±94m culled Hakone volcanic ridge terrain
//    - 4-layer instanced flora: Sugi Cedars, Blooming Yoshino Sakura Trees,
//      1,050 Roadside Ferns & Hakone Hydrangeas, Mossy Volcanic Rocks
//    - Spline-Following Shirakumo Red Steel Arch Bridge (ZERO floating ends!)
//    - Odawara Toll Gate Plaza, Daikanzan Sky Lounge & Mount Fuji + Lake Ashi!
// =========================================================================
function buildHakoneFullStage(trackDef, sharedTex) {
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
      sakura: interpProp(t, 'sakura'),
      isBridge: interpProp(t, 'isBridge'),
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

  function findLandmarkSample(tag, fallbackFrac) {
    const ptIdx = localPts.findIndex((p) => p.landmark === tag);
    if (ptIdx >= 0) {
      const targetT = ptIdx / (localPts.length - 1);
      return samples[Math.min(samples.length - 1, Math.round(targetT * (samples.length - 1)))];
    }
    return samples[Math.min(samples.length - 1, Math.round(fallbackFrac * (samples.length - 1)))];
  }

  const sToll      = samples[Math.min(8, samples.length - 1)];
  const sSakura    = findLandmarkSample('sakura', 0.14);
  const sBridge    = findLandmarkSample('bridge', 0.42);
  const sSweepers  = findLandmarkSample('sweepers', 0.62);
  const sDaikanzan = samples[Math.max(0, samples.length - 12)];

  const BRIDGE_HALF_SPAN = 26.0;
  const isOnBridge = (s, margin = 0.0) => !trackDef.isCustom && Math.abs(s.s - sBridge.s) <= (BRIDGE_HALF_SPAN + margin);

  // -----------------------------------------------------------------------
  // A. HIGH-FIDELITY PBR TOLL-HIGHWAY TARMAC + SHOULDERS + APEX DEBUG
  // -----------------------------------------------------------------------
  const hw = STAGE_CONFIG.halfWidth;
  const shw = STAGE_CONFIG.shoulderWidth;

  const mats = {
    asphalt: new THREE.MeshStandardMaterial({
      map: tex.tarmacAlbedo, bumpMap: tex.tarmacBump, bumpScale: 0.024,
      roughness: 0.62, metalness: 0.08
    }),
    shoulder: new THREE.MeshStandardMaterial({ map: tex.shoulderTex, roughness: 0.90, metalness: 0.04 }),
    steelRail: new THREE.MeshStandardMaterial({ color: 0xc2ccd8, metalness: 0.68, roughness: 0.34 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x2c3440, metalness: 0.56, roughness: 0.46 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x8a929c, roughness: 0.88, metalness: 0.05 }),
    bridgeRed: new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.42, roughness: 0.38 }),
    tollRoof: new THREE.MeshStandardMaterial({ color: 0x0d3b66, roughness: 0.45, metalness: 0.25 }),
    tollBooth: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42 }),
    tollBanner: new THREE.MeshStandardMaterial({ map: tex.tollBannerTex, roughness: 0.35 }),
    finishBanner: new THREE.MeshStandardMaterial({ map: tex.finishBannerTex, roughness: 0.35 }),
    highwaySign: new THREE.MeshStandardMaterial({ map: tex.highwaySignTex, roughness: 0.35 }),
    slowStencil: new THREE.MeshBasicMaterial({ map: tex.slowStencilTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
    chevronMat: new THREE.MeshStandardMaterial({ map: tex.chevronTex, roughness: 0.40 }),
    skyLoungeWall: new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.72 }),
    skyLoungeGlass: new THREE.MeshPhysicalMaterial({ map: tex.skyLoungeGlassTex, roughness: 0.14, metalness: 0.28, clearcoat: 1.0 }),
    reflectorRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2a2a, emissiveIntensity: 1.4 }),
    reflectorAmber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xffaa00, emissiveIntensity: 1.3 }),
    apexDebug: new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.50, side: THREE.DoubleSide }),
    lakeWater: new THREE.MeshPhysicalMaterial({ color: 0x164a6e, roughness: 0.08, metalness: 0.24, clearcoat: 1.0 }),
    fujiBase: new THREE.MeshStandardMaterial({ color: 0x3b4d6e, roughness: 0.92, flatShading: true, fog: false }),
    fujiSnow: new THREE.MeshStandardMaterial({ color: 0xf1f6fc, roughness: 0.72, flatShading: true, fog: false })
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

  // Main 7-Column Crowned Smooth Toll-Highway Asphalt Ribbon (runs continuously across bridge!)
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.022, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.036, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.044, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.036, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.022, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
  ], mats.asphalt, 1 / 16);

  // Sloped Shoulder & Concrete Drainage Apron Skirts grounding road cleanly into hillside
  // (Stopped cleanly inside the Shirakumo Bridge concrete abutments so no dirt hangs under the bridge!)
  buildRibbon([
    () => ({ lat: -hw - shw - 2.6, dy: -5.4, u: 0.0 }),
    () => ({ lat: -hw - shw * 0.5, dy:  0.06, u: 0.72 }),
    () => ({ lat: -hw,             dy:  0.00, u: 1.0 })
  ], mats.shoulder, 1 / 10, (s) => !isOnBridge(s, -2.5));

  buildRibbon([
    () => ({ lat: hw,             dy:  0.00, u: 1.0 }),
    () => ({ lat: hw + shw * 0.5, dy:  0.06, u: 0.72 }),
    () => ({ lat: hw + shw + 2.6, dy: -5.4, u: 0.0 })
  ], mats.shoulder, 1 / 10, (s) => !isOnBridge(s, -2.5));

  // Toggleable High-Speed Sweeper Apex Inspection Overlay
  const apexDebugGroup = new THREE.Group();
  apexDebugGroup.visible = false;
  group.add(apexDebugGroup);
  const dbgApex = buildRibbon([
    () => ({ lat: -hw, dy: 0.15, u: 0 }),
    () => ({ lat:  hw, dy: 0.15, u: 1 })
  ], mats.apexDebug, 1 / 10, (s) => Math.abs(s.curvature) > 0.009);
  if (dbgApex) { group.remove(dbgApex); apexDebugGroup.add(dbgApex); }

  // -----------------------------------------------------------------------
  // B. HIGH-RES 7.5m ±94m CULLED HAKONE VOLCANIC RIDGE TERRAIN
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
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 20, dist: dMin };

    // Carve perpendicular Hakone ravine cleanly underneath the sloped Shirakumo Bridge span
    // (Smoothly returns to zero depth right at the ±26m concrete abutments on both uphill & downhill ends!)
    let ravineDrop = 0.0;
    if (!trackDef.isCustom) {
      const rdx = wx - sBridge.pos.x, rdz = wz - sBridge.pos.z;
      const alongBridge = Math.abs(rdx * sBridge.hTan.x + rdz * sBridge.hTan.z);
      if (alongBridge < BRIDGE_HALF_SPAN) {
        const prof = Math.cos((alongBridge / BRIDGE_HALF_SPAN) * Math.PI * 0.5);
        ravineDrop = 16.5 * prof * prof;
      }
    }

    const roadShelf = nearest.pos.y - 0.45 - ravineDrop;
    if (dMin < 7.2) return { active: true, y: roadShelf, dist: dMin };

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 7.2, 17.0);

    const hills = (noise2(wx * 0.025, wz * 0.025) - 0.44) * 19.0 + (noise2(wx * 0.072, wz * 0.072) - 0.48) * 4.5;
    const edgeDrop = -18.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.68, maxCorridorD), 1.6);

    let targetY = idwY + hills * tFromShelf + edgeDrop - ravineDrop;
    // Flatten Daikanzan Observatory parking terrace cleanly!
    if (!trackDef.isCustom) {
      const dDaik = Math.hypot(wx - sDaikanzan.pos.x, wz - sDaikanzan.pos.z);
      if (dDaik < 36) {
        const fl = 1 - THREE.MathUtils.smoothstep(dDaik, 16, 36);
        targetY = THREE.MathUtils.lerp(targetY, sDaikanzan.pos.y - 0.42, fl);
      }
    }

    return { active: true, y: THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf), dist: dMin };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightHakoneTerrain() {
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
    const cCedarFloor = new THREE.Color(0x223b21);
    const cSpringLawn = new THREE.Color(0x4b7433);
    const cVolcanic   = new THREE.Color(0x4a4d54);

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

        const lawnN = noise2(x * 0.038, z * 0.038);
        tmpC.copy(cCedarFloor).lerp(cSpringLawn, THREE.MathUtils.smoothstep(lawnN, 0.25, 0.78));
        tmpC.lerp(cVolcanic, THREE.MathUtils.smoothstep(slope, 0.42, 0.94) * 0.85);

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
      vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true
    }));
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  })();

  // -----------------------------------------------------------------------
  // C. 4-LAYER HIGH-FIDELITY HAKONE FLORA:
  //    Layer 1: Tall Japanese Sugi Cedars (1,150 trees)
  //    Layer 2: Overarching Blooming Yoshino Sakura Cherry Blossom Trees (520 trees!)
  //    Layer 3: Roadside Ferns & Hakone Hydrangea (Ajisai) Bushes (1,050!)
  //    Layer 4: Mossy Volcanic Hakone Basalt Rocks (240!)
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();

  (function buildHakoneFourLayerFlora() {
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

    // 1. Tall 4-Tier Japanese Sugi Cedar
    const c1 = new THREE.ConeGeometry(2.5, 4.2, 7); c1.translate(0, 4.4, 0);
    const c2 = new THREE.ConeGeometry(2.0, 3.8, 7); c2.translate(0, 7.0, 0);
    const c3 = new THREE.ConeGeometry(1.4, 3.4, 7); c3.translate(0, 9.4, 0);
    const c4 = new THREE.ConeGeometry(0.85, 2.6, 7); c4.translate(0, 11.4, 0);
    const cedarGeo = mergeGeos([c1, c2, c3, c4]);
    const cedarTrunkGeo = new THREE.CylinderGeometry(0.20, 0.36, 4.0, 6); cedarTrunkGeo.translate(0, 2.0, 0);

    // 2. Sculpted Overarching Yoshino Sakura Cherry Blossom Tree (gnarled trunk + lush blossom clouds!)
    const st1 = new THREE.CylinderGeometry(0.16, 0.32, 4.4, 7); st1.rotateZ(0.16); st1.translate(-0.25, 2.1, 0);
    const st2 = new THREE.CylinderGeometry(0.10, 0.16, 3.0, 6); st2.rotateZ(-0.55); st2.translate(0.95, 4.6, 0.15);
    const sakuraTrunkGeo = mergeGeos([st1, st2]);

    const sb1 = new THREE.DodecahedronGeometry(2.6, 0); sb1.translate(0.4, 6.2, 0.0);
    const sb2 = new THREE.DodecahedronGeometry(2.1, 0); sb2.translate(2.1, 5.8, 0.4);
    const sb3 = new THREE.DodecahedronGeometry(2.0, 0); sb3.translate(-1.2, 5.4, -0.5);
    const sb4 = new THREE.DodecahedronGeometry(1.7, 0); sb4.translate(0.8, 7.5, -0.2);
    const sakuraBloomGeo = mergeGeos([sb1, sb2, sb3, sb4]);

    // 3. Roadside Hakone Hydrangea (Ajisai) / Fern Cluster Geometry
    const b1 = new THREE.DodecahedronGeometry(0.55, 0); b1.translate(0, 0.42, 0);
    const b2 = new THREE.DodecahedronGeometry(0.42, 0); b2.translate(0.38, 0.32, 0.18);
    const bushGeo = mergeGeos([b1, b2]);

    const cedars = [], sakuras = [], bushes = [], rocks = [];
    let pSeed = 3518;
    const prand = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };

    // Dedicated Overarching "Sakura Tunnel" (桜のトンネル) Rows Lining Both Verges of the Lower Climb!
    for (let i = 10; i < samples.length - 16; i += 4) {
      const s = samples[i];
      if (s.sakura > 0.72 && !isOnBridge(s, 4.0)) {
        [-1, 1].forEach((side) => {
          const lat = side * (hw + shw + 2.3 + prand() * 1.4);
          const sx = s.pos.x + s.left.x * lat, sz = s.pos.z + s.left.z * lat;
          const tr = evaluateCorridorTerrain(sx, sz);
          if (tr.active) {
            // Angle sakura boughs INWARD over the tollway to form a real cherry-blossom arch!
            const inwardYaw = s.yaw + (side > 0 ? Math.PI : 0) + (prand() - 0.5) * 0.35;
            sakuras.push({ x: sx, y: tr.y - 0.4, z: sz, sc: 0.92 + prand() * 0.38, ry: inwardYaw, shade: prand() });
          }
        });
      }
    }

    // Dense Sugi Cedar & Scattered Hillside Sakura Forest across the ±60m Corridor!
    for (let i = 0; i < 5800 && (cedars.length + sakuras.length) < 1680; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 10.5 + Math.pow(prand(), 1.2) * 52.0;
      const tx = s.pos.x + s.left.x * side * off + (prand() - 0.5) * 9;
      const tz = s.pos.z + s.left.z * side * off + (prand() - 0.5) * 9;

      if (!trackDef.isCustom) {
        if (Math.hypot(tx - sToll.pos.x, tz - sToll.pos.z) < 28) continue;
        if (Math.hypot(tx - sDaikanzan.pos.x, tz - sDaikanzan.pos.z) < 34) continue;
      }
      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.dist < 10.2) continue;

      const item = { x: tx, y: tr.y - 0.5, z: tz, sc: 0.75 + prand() * 0.72, ry: prand() * Math.PI * 2, shade: prand() };
      if (s.sakura > 0.35 && prand() < 0.34 && sakuras.length < 520) sakuras.push(item);
      else cedars.push(item);
    }

    // Roadside Hakone Hydrangea (Ajisai) & Fern Bushes hugging both shoulders!
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      if (isOnBridge(s, 4.0)) continue;
      [-1, 1].forEach((side) => {
        if (bushes.length < 1050) {
          const lat = side * (hw + shw + 1.0 + prand() * 5.2);
          const bx = s.pos.x + s.left.x * lat + (prand() - 0.5) * 2.0;
          const bz = s.pos.z + s.left.z * lat + (prand() - 0.5) * 2.0;
          const tr = evaluateCorridorTerrain(bx, bz);
          if (tr.active && tr.dist > hw + shw + 0.5) {
            bushes.push({ x: bx, y: tr.y - 0.08, z: bz, sc: 0.72 + prand() * 0.75, ry: prand() * Math.PI * 2, kind: prand() });
          }
        }
      });
    }

    // Mossy Volcanic Hakone Basalt Rocks
    for (let i = 0; i < 900 && rocks.length < 240; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 8.4 + prand() * 34.0;
      const rx = s.pos.x + s.left.x * side * off, rz = s.pos.z + s.left.z * side * off;
      const tr = evaluateCorridorTerrain(rx, rz);
      if (!tr.active || tr.dist < 8.0) continue;
      rocks.push({ x: rx, y: tr.y, z: rz, sx: 0.8 + prand() * 2.0, sy: 0.5 + prand() * 1.2, sz: 0.8 + prand() * 1.8, ry: prand() * Math.PI * 2 });
    }

    const tmpC = new THREE.Color();
    const cTrunkI = new THREE.InstancedMesh(cedarTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x453224, roughness: 0.95 }), cedars.length);
    const cFolI   = new THREE.InstancedMesh(cedarGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), cedars.length);
    const cG1 = new THREE.Color(0x16321f), cG2 = new THREE.Color(0x274c2c);
    cedars.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.9 + t.shade * 0.28), t.sc); dummy.updateMatrix();
      cTrunkI.setMatrixAt(i, dummy.matrix); cFolI.setMatrixAt(i, dummy.matrix);
      cFolI.setColorAt(i, tmpC.copy(cG1).lerp(cG2, t.shade));
    });
    if (cFolI.instanceColor) cFolI.instanceColor.needsUpdate = true;

    const sTrunkI = new THREE.InstancedMesh(sakuraTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x3b2d29, roughness: 0.92 }), sakuras.length);
    const sBloomI = new THREE.InstancedMesh(sakuraBloomGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }), sakuras.length);
    const sakCols = [0xfce7f3, 0xfbcfe8, 0xf9a8d4, 0xffe4ec].map((h) => new THREE.Color(h));
    sakuras.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc, t.sc); dummy.updateMatrix();
      sTrunkI.setMatrixAt(i, dummy.matrix); sBloomI.setMatrixAt(i, dummy.matrix);
      sBloomI.setColorAt(i, sakCols[Math.floor(t.shade * sakCols.length) % sakCols.length]);
    });
    if (sBloomI.instanceColor) sBloomI.instanceColor.needsUpdate = true;

    const bushI = new THREE.InstancedMesh(bushGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, flatShading: true }), bushes.length);
    const bushPalette = [0x355926, 0x4b7433, 0x3d632c, 0x818cf8, 0xc084fc, 0xf472b6].map((h) => new THREE.Color(h));
    bushes.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(0, b.ry, 0);
      dummy.scale.set(b.sc, b.sc * 0.85, b.sc); dummy.updateMatrix();
      bushI.setMatrixAt(i, dummy.matrix);
      bushI.setColorAt(i, bushPalette[b.kind > 0.68 ? 3 + Math.floor((b.kind - 0.68) * 9) % 3 : Math.floor(b.kind * 4.4) % 3]);
    });
    if (bushI.instanceColor) bushI.instanceColor.needsUpdate = true;

    const rockI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0x565a62, roughness: 0.92, flatShading: true }), rocks.length);
    rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.sy * 0.3, r.z); dummy.rotation.set(i * 0.3, r.ry, i * 0.2);
      dummy.scale.set(r.sx, r.sy, r.sz); dummy.updateMatrix();
      rockI.setMatrixAt(i, dummy.matrix);
    });

    group.add(cTrunkI, cFolI, sTrunkI, sBloomI, bushI, rockI);
  })();

  // -----------------------------------------------------------------------
  // D. CONTINUOUS W-BEAM GUARDRAILS, REFLECTORS & HIGH-SPEED SWEEPER CHEVRONS
  // -----------------------------------------------------------------------
  (function buildTollwayGuardrails() {
    const railPos = [], railIdx = [];
    const postMats = [], redMats = [], ambMats = [], chevMats = [];
    const wProf = [[0.00, 0.44], [-0.07, 0.51], [-0.01, 0.60], [-0.07, 0.69], [0.00, 0.76]];

    [-1, 1].forEach((side) => {
      const baseLat = side * (hw + shw * 0.46);
      let run = [];
      const flushRun = () => {
        if (run.length < 3) { run = []; return; }
        const nP = wProf.length, vBase = railPos.length / 3;
        for (let k = 0; k < run.length; k++) {
          const s = run[k];
          for (let p = 0; p < nP; p++) {
            const pt = roadPoint(s, baseLat + side * wProf[p][0], wProf[p][1]);
            railPos.push(pt.x, pt.y, pt.z);
          }
          if (k % 2 === 0) {
            dummy.position.copy(roadPoint(s, baseLat + side * 0.06, 0.36));
            dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            postMats.push(dummy.matrix.clone());
            if (k % 4 === 0) {
              dummy.position.copy(roadPoint(s, baseLat + side * 0.02, 0.80)); dummy.updateMatrix();
              if (side < 0) redMats.push(dummy.matrix.clone()); else ambMats.push(dummy.matrix.clone());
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
        if (s.s > 36 && s.s < totalLength - 44 && !isOnBridge(s, -1.5)) run.push(s); else flushRun();
      }
      flushRun();
    });

    for (let i = 6; i < samples.length - 8; i++) {
      const s = samples[i];
      if (Math.abs(s.curvature) > 0.010 && i % 5 === 0 && !isOnBridge(s, 2.0)) {
        const outerSide = s.curvature >= 0 ? -1 : 1;
        dummy.position.copy(roadPoint(s, outerSide * (hw + shw + 0.45), 1.48));
        dummy.rotation.set(0, s.yaw + Math.PI - outerSide * 0.25, 0);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chevMats.push(dummy.matrix.clone());
      }
    }

    if (railIdx.length) {
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3));
      rg.setIndex(railIdx); rg.computeVertexNormals();
      const rm = new THREE.Mesh(rg, mats.steelRail); rm.castShadow = true; rm.receiveShadow = true; group.add(rm);
    }
    if (postMats.length) {
      const pI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 6), mats.darkSteel, postMats.length);
      postMats.forEach((m, i) => pI.setMatrixAt(i, m)); group.add(pI);
    }
    const refG = new THREE.BoxGeometry(0.09, 0.10, 0.06);
    if (redMats.length) { const rI = new THREE.InstancedMesh(refG, mats.reflectorRed, redMats.length); redMats.forEach((m, i) => rI.setMatrixAt(i, m)); group.add(rI); }
    if (ambMats.length) { const aI = new THREE.InstancedMesh(refG, mats.reflectorAmber, ambMats.length); ambMats.forEach((m, i) => aI.setMatrixAt(i, m)); group.add(aI); }
    if (chevMats.length) {
      const cI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.92, 0.72, 0.07), mats.chevronMat, chevMats.length);
      const cpI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, 1.5, 6), mats.darkSteel, chevMats.length);
      chevMats.forEach((m, i) => { cI.setMatrixAt(i, m); const pm = m.clone(); pm.elements[13] -= 0.75; cpI.setMatrixAt(i, pm); });
      group.add(cI, cpI);
    }
  })();

  // -----------------------------------------------------------------------
  // E. SIGNATURE HAKONE LANDMARKS:
  //    1. Odawara Toll Gate Plaza (箱根ターンパイク 料金所)
  //    2. Spline-Anchored Shirakumo Red Steel Arch Bridge (ZERO Floating!)
  //    3. Japanese Overhead Green Highway Gantry & Road "速度落せ SLOW" Stencils
  //    4. Daikanzan Sky Lounge Observatory (1,011m) + Lake Ashi + Snow-Capped Mt. Fuji!
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  // 1. Odawara Toll Gate Plaza Canopy & Toll Booths
  (function buildOdawaraTollGate() {
    const tg = new THREE.Group();
    tg.position.copy(sToll.pos); tg.rotation.y = sToll.yaw;
    landmarks.add(tg);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1.35, 6.2), mats.tollRoof);
    canopy.position.set(0, 5.4, 0); canopy.castShadow = true; tg.add(canopy);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.85, 0.16), [
      mats.tollRoof, mats.tollRoof, mats.tollRoof, mats.tollRoof, mats.tollBanner, mats.tollBanner
    ]);
    sign.position.set(0, 6.85, 0); tg.add(sign);

    // Outer toll booths flanking the two wide express ETC lanes
    [-6.4, 6.4].forEach((bx) => {
      const island = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 9.5), mats.concrete);
      island.position.set(bx, 0.18, 0); tg.add(island);
      const booth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.7, 3.6), mats.tollBooth);
      booth.position.set(bx, 1.65, 0); booth.castShadow = true; tg.add(booth);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.0, 10), mats.darkSteel);
      col.position.set(bx, 2.5, 2.0); tg.add(col);
    });
  })();

  // 2. Shirakumo Red Steel Arch Bridge Spanning the Forested Hakone Ravine!
  //    Built directly from the sloped spline samples so both downhill & uphill ends
  //    follow the exact road grade & anchor solidly into concrete ravine abutments!
  if (!trackDef.isCustom) {
    const bg = new THREE.Group();
    landmarks.add(bg);

    const bridgeSamples = samples.filter((s) => Math.abs(s.s - sBridge.s) <= BRIDGE_HALF_SPAN);
    const nB = bridgeSamples.length;
    const deckHW = hw + 0.88;

    if (nB >= 4) {
      // (a) Continuous Spline-Following Steel Under-Deck Box Girder & Concrete Bridge Deck Slab
      const dPos = [], dIdx = [];
      const deckProf = [
        [-deckHW, -0.02], [-deckHW, -1.18], [deckHW, -1.18], [deckHW, -0.02]
      ];
      for (let i = 0; i < nB; i++) {
        const s = bridgeSamples[i];
        for (let p = 0; p < 4; p++) {
          const pt = roadPoint(s, deckProf[p][0], deckProf[p][1]);
          dPos.push(pt.x, pt.y, pt.z);
        }
      }
      for (let i = 0; i < nB - 1; i++) {
        for (let p = 0; p < 4; p++) {
          const pn = (p + 1) % 4;
          const a = i * 4 + p, b = (i + 1) * 4 + p, c = (i + 1) * 4 + pn, d = i * 4 + pn;
          dIdx.push(a, d, b, b, d, c);
        }
      }
      const deckGeo = new THREE.BufferGeometry();
      deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
      deckGeo.setIndex(dIdx); deckGeo.computeVertexNormals();
      const deckMesh = new THREE.Mesh(deckGeo, mats.darkSteel);
      deckMesh.castShadow = true; deckMesh.receiveShadow = true;
      bg.add(deckMesh);

      // (b) Twin Spline-Following Parabolic Crimson Steel Arches, Parapet Rails & Vertical Hangers!
      const archTopPts = { '-1': [], '1': [] };
      [-1, 1].forEach((side) => {
        const latArch = side * (hw + 0.68);
        const railPts = [];
        const archPts = [];

        for (let i = 0; i < nB; i++) {
          const s = bridgeSamples[i];
          const u = i / (nB - 1);
          const archLift = Math.sin(u * Math.PI) * 7.6;
          const pDeck = roadPoint(s, latArch, 0.30);
          const pArch = roadPoint(s, latArch, 0.30 + archLift);
          railPts.push(roadPoint(s, latArch, 0.72));
          archPts.push(pArch);
          archTopPts[String(side)].push(pArch);

          // Vertical crimson steel suspension hanger connecting arch down to exact sloped deck!
          if (i >= 2 && i <= nB - 3 && i % 2 === 0) {
            const hLen = Math.max(0.4, pArch.y - pDeck.y);
            const hang = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, hLen, 6), mats.bridgeRed);
            hang.position.set(pDeck.x, pDeck.y + hLen * 0.5, pDeck.z);
            hang.castShadow = true;
            bg.add(hang);
          }
        }

        // Sweeping crimson steel arch rib anchored at exact downhill & uphill road elevations!
        const archTube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 28, 0.30, 8, false),
          mats.bridgeRed
        );
        archTube.castShadow = true;
        bg.add(archTube);

        // Continuous crimson bridge parapet rail meeting approaching/departing W-beam guardrails
        const railTube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 24, 0.14, 6, false),
          mats.bridgeRed
        );
        railTube.castShadow = true;
        bg.add(railTube);

        // Lower concrete safety curb along bridge edge
        const curbPts = bridgeSamples.map((s) => roadPoint(s, latArch, 0.22));
        const curbTube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curbPts), 24, 0.22, 6, false),
          mats.concrete
        );
        bg.add(curbTube);
      });

      // (c) Overhead Crimson Cross-Braces Connecting Twin Arches High Above Traffic Clearance
      [0.32, 0.50, 0.68].forEach((uFrac) => {
        const idxC = Math.min(nB - 1, Math.max(0, Math.round(uFrac * (nB - 1))));
        const pL = archTopPts['1'][idxC], pR = archTopPts['-1'][idxC];
        const dir = new THREE.Vector3().subVectors(pR, pL);
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, dir.length(), 8), mats.bridgeRed);
        cross.position.copy(pL).addScaledVector(dir, 0.5);
        cross.quaternion.setFromUnitVectors(UP, dir.normalize());
        bg.add(cross);
      });

      // (d) Massive Reinforced-Concrete Bridge Abutments Anchoring BOTH Ends Deep Into Ravine Slopes!
      [bridgeSamples[0], bridgeSamples[nB - 1]].forEach((sEnd) => {
        const abut = new THREE.Group();
        abut.position.copy(sEnd.pos);
        abut.rotation.y = sEnd.yaw;
        // Full-width concrete abutment wall extending -18m down into bedrock
        const wall = new THREE.Mesh(new THREE.BoxGeometry(deckHW * 2 + 1.8, 18.0, 4.2), mats.concrete);
        wall.position.set(0, -9.02, 0);
        wall.castShadow = true; wall.receiveShadow = true;
        abut.add(wall);
        // Twin concrete bridge portal end-piers receiving the crimson arches & W-beam guardrails
        [-hw - 0.72, hw + 0.72].forEach((px) => {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 1.65), mats.concrete);
          pier.position.set(px, 0.58, 0);
          pier.castShadow = true;
          abut.add(pier);
        });
        bg.add(abut);
      });
    }
  }

  // 3. Japanese Overhead Green Highway Sign Gantry & Road "速度落せ SLOW" Stencils
  [sSweepers, samples[Math.min(samples.length - 1, sSakura.idx + 36)]].forEach((sMark, idx) => {
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), mats.slowStencil);
    decal.position.copy(roadPoint(sMark, 0, 0.065));
    decal.rotation.set(-Math.PI / 2, 0, sMark.yaw, 'YXZ');
    landmarks.add(decal);

    if (idx === 0) {
      const hg = new THREE.Group();
      hg.position.copy(sMark.pos); hg.rotation.y = sMark.yaw;
      [-6.2, 6.2].forEach((px) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 7.2, 8), mats.darkSteel);
        p.position.set(px, 3.6, 0); hg.add(p);
      });
      const truss = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.36, 0.36), mats.steelRail);
      truss.position.set(0, 6.9, 0); hg.add(truss);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 0.14), [
        mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.highwaySign, mats.highwaySign
      ]);
      sign.position.set(0, 6.8, 0.22); hg.add(sign);
      landmarks.add(hg);
    }
  });

  // 4. Daikanzan Sky Lounge Observatory (1,011m) + Finish Gantry + Distant Lake Ashi & Mount Fuji!
  (function buildDaikanzanAndMtFuji() {
    const fg = new THREE.Group();
    fg.position.copy(sDaikanzan.pos); fg.rotation.y = sDaikanzan.yaw;
    landmarks.add(fg);

    // Overhead Daikanzan Finish Gantry
    [-6.0, 6.0].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 7.2, 10), mats.darkSteel);
      post.position.set(px, 3.6, 0); fg.add(post);
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.1, 0.18), [
      mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.finishBanner, mats.finishBanner
    ]);
    board.position.set(0, 6.7, 0); fg.add(board);

    // Modernist 2-Story Daikanzan Sky Lounge Observatory & Panoramic Viewing Deck!
    const lounge = new THREE.Group();
    lounge.position.set(-16.5, -0.25, -4.0);
    lounge.rotation.y = 0.28;
    fg.add(lounge);

    const basePad = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.6, 15.0), mats.concrete);
    basePad.position.y = 0.3; lounge.add(basePad);
    const body = new THREE.Mesh(new THREE.BoxGeometry(18.0, 6.2, 10.5), mats.skyLoungeWall);
    body.position.y = 3.5; body.castShadow = true; lounge.add(body);
    const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(16.8, 4.8), mats.skyLoungeGlass);
    glassFront.position.set(0, 3.8, 5.28); lounge.add(glassFront);
    const glassBack = new THREE.Mesh(new THREE.PlaneGeometry(16.8, 4.8), mats.skyLoungeGlass);
    glassBack.position.set(0, 3.8, -5.28); glassBack.rotation.y = Math.PI; lounge.add(glassBack);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.72, 12.8), mats.darkSteel);
    roof.position.y = 6.9; roof.castShadow = true; lounge.add(roof);

    // Scenic Lake Ashi Shimmering in the Caldera Valley & Iconic Snow-Capped Mount Fuji (3,776m)!
    const fujiPos = new THREE.Vector3(sDaikanzan.pos.x - 1350, sDaikanzan.pos.y - 260, sDaikanzan.pos.z - 1550);
    const lake = new THREE.Mesh(new THREE.CircleGeometry(340, 32), mats.lakeWater);
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(sDaikanzan.pos.x - 420, sDaikanzan.pos.y - 255, sDaikanzan.pos.z - 520);
    landmarks.add(lake);

    // Sculpted Stratovolcano Mount Fuji Silhouette (graceful concave slopes + bright snow cap!)
    const fujiGroup = new THREE.Group();
    fujiGroup.position.copy(fujiPos);
    const fujiPts = [
      new THREE.Vector2(880, 0),
      new THREE.Vector2(520, 175),
      new THREE.Vector2(290, 370),
      new THREE.Vector2(145, 560),
      new THREE.Vector2(68,  670),
      new THREE.Vector2(38,  652) // Crater rim!
    ];
    const fujiGeo = new THREE.LatheGeometry(fujiPts, 28);
    fujiGroup.add(new THREE.Mesh(fujiGeo, mats.fujiBase));

    const snowPts = [
      new THREE.Vector2(230, 445),
      new THREE.Vector2(148, 562),
      new THREE.Vector2(70,  672),
      new THREE.Vector2(40,  654)
    ];
    const snowGeo = new THREE.LatheGeometry(snowPts, 28);
    fujiGroup.add(new THREE.Mesh(snowGeo, mats.fujiSnow));
    landmarks.add(fujiGroup);
  })();

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED MF GHOST PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,                 severity: 6, dir: 'STRAIGHT', label: 'Odawara Toll Gate Launch → Enter Sakura Cherry Blossom Tunnel!' },
    { sMeters: sSakura.s - 60,    severity: 5, dir: 'LEFT',     label: 'SAKURA TUNNEL (桜のトンネル) · Flowing 4th-Gear Sweepers!' },
    { sMeters: sBridge.s - 125,   severity: 4, dir: 'RIGHT',    label: 'Fast Ridge Descent → SHIRAKUMO RED ARCH BRIDGE!' },
    { sMeters: sSweepers.s - 110, severity: 4, dir: 'LEFT',     label: 'MFG KAMABOKO S-CURVES · Hold 4th Gear Through Banked Apexes!' },
    { sMeters: sSweepers.s + 220, severity: 3, dir: 'RIGHT',    label: 'High-Speed Crest Sweepers · Watch Volcanic Fog Zone!' },
    { sMeters: sDaikanzan.s - 210,severity: 5, dir: 'LEFT',     label: 'MT. FUJI VISTA · Flat Out to DAIKANZAN SKY LOUNGE (1,011m)!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Tollway Start` }];
    let lastS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.011 && s.s - lastS > 125) {
        const dir = s.curvature > 0 ? 'LEFT' : 'RIGHT';
        const sev = k > 0.022 ? 2 : k > 0.015 ? 3 : 4;
        notes.push({ sMeters: Math.max(0, s.s - 55), severity: sev, dir, label: `Fast ${sev} ${dir} · ${Math.round(s.ele)}m` });
        lastS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 120), severity: 6, dir: 'STRAIGHT', label: 'Final Sprint → Observatory Finish!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + shw + 1.5) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.044 * (1 - (lat / hw) ** 2);
    return sample.pos.y + bankY + 0.06;
  }

  function sampleSurface(x, z) {
    const { dist } = findNearestSample(x, z, 2);
    return { surfaceId: dist > hw + 0.5 ? 'gravel' : 'tarmac' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const limit = hw + shw * 0.44;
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

  function getProgress(pos) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const startS = sToll.s;
    const sMeters = Math.max(0, sample.s - startS);
    const effLen = Math.max(1, (totalLength - 36) - startS);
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
      sakura: THREE.MathUtils.lerp(s0.sakura, s1.sakura, frac),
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
    group, samples, totalLength, finishLineS: totalLength - 36, pacenotes,
    minEle: projected.minEle, maxEle: projected.maxEle, elevClimb: projected.elevClimb,
    bounds: { minX, maxX, minZ, maxZ }, terrainCullPct,
    landmarksRef: { toll: sToll, sakura: sSakura, bridge: sBridge, sweepers: sSweepers, daikanzan: sDaikanzan },
    spawns: {
      start:  { x: sToll.pos.x,      y: sToll.pos.y,      z: sToll.pos.z,      yaw: sToll.yaw },
      finish: { x: sDaikanzan.pos.x, y: sDaikanzan.pos.y, z: sDaikanzan.pos.z, yaw: sDaikanzan.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, dispose,
    setApexDebug(on) { apexDebugGroup.visible = on; },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.asphalt.wireframe = on;
      mats.shoulder.wireframe = on;
    }
  };
}

export function buildHakoneStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Hakone Turnpike · 箱根ターンパイク',
        subtitle: 'Toll Gate 645m → Sakura Tunnel → Daikanzan 1,010m',
        gpsPoints: HAKONE_TURNPIKE_GPS,
        isCustom: false,
      };
  const sharedTex = createHakoneTextures();
  const built = buildHakoneFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'hakone',
    name: custom ? trackDef.title : 'Hakone Turnpike (MF Ghost)',
    loop: !!trackDef.loop || false,
    defaultNight: custom ? false : false,
  });
}
