import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 7.6,
  halfWidth: 3.8,
  gutterWidth: 1.15,
  gutterDepth: 0.11,
  sampleSpacing: 2.5,
  terrainCorridorMaxDist: 88.0,
  terrainCellSize: 7.5
};

// =========================================================================
// 1. REAL-WORLD WGS-84 GPS TRACE: FIRST IROHAZAKA (第一いろは坂 · ROUTE 120)
//    Anchored at Chuzenji One-Way Gate (36.7394°N, 139.5030°E, 1,265m) down
//    8 stacked 180° Kana switchbacks to Umagaeshi (840m, -425m vertical drop!)
// =========================================================================
const IROHAZAKA_ROUTE_120_GPS = [
  // Section 0: Chuzenji Vermilion Torii & One-Way Start Gate (1,265m -> 1,226m)
  { lat: 36.73940, lon: 139.50300, ele: 1265, bank:  0.0, gutter:  0, jumpApex: 0, landmark: 'torii' },
  { lat: 36.73875, lon: 139.50370, ele: 1254, bank: -2.0, gutter:  0, jumpApex: 0 },
  { lat: 36.73815, lon: 139.50465, ele: 1240, bank:  2.4, gutter:  1, jumpApex: 0 },
  { lat: 36.73765, lon: 139.50565, ele: 1226, bank: -2.2, gutter:  0, jumpApex: 0 },

  // Section 1: Upper 4 Stacked Kana Switchbacks (ね · な · ら · む, 1,210m -> 1,075m)
  // Curve 21 「ね」 (Left 180° — Inside Gutter LEFT +1)
  { lat: 36.73725, lon: 139.50670, ele: 1210, bank:  2.8, gutter:  1, jumpApex: 0 },
  { lat: 36.73732, lon: 139.50725, ele: 1198, bank:  5.4, gutter:  1, jumpApex: 0, kana: 'ね', curveNum: '21', landmark: 'hp1' },
  { lat: 36.73790, lon: 139.50712, ele: 1185, bank:  2.6, gutter:  1, jumpApex: 0 },

  // Curve 22 「な」 (Right 180° — Inside Gutter RIGHT -1)
  { lat: 36.73865, lon: 139.50642, ele: 1168, bank: -2.8, gutter: -1, jumpApex: 0 },
  { lat: 36.73905, lon: 139.50635, ele: 1156, bank: -5.4, gutter: -1, jumpApex: 0, kana: 'な', curveNum: '22', landmark: 'hp2' },
  { lat: 36.73900, lon: 139.50715, ele: 1144, bank: -2.6, gutter: -1, jumpApex: 0 },

  // Curve 23 「ら」 (Left 180°)
  { lat: 36.73835, lon: 139.50830, ele: 1128, bank:  2.8, gutter:  1, jumpApex: 0 },
  { lat: 36.73822, lon: 139.50888, ele: 1116, bank:  5.4, gutter:  1, jumpApex: 0, kana: 'ら', curveNum: '23', landmark: 'hp3' },
  { lat: 36.73882, lon: 139.50882, ele: 1104, bank:  2.6, gutter:  1, jumpApex: 0 },

  // Curve 24 「む」 (Right 180°)
  { lat: 36.73958, lon: 139.50812, ele: 1088, bank: -2.8, gutter: -1, jumpApex: 0 },
  { lat: 36.73998, lon: 139.50806, ele: 1076, bank: -5.4, gutter: -1, jumpApex: 0, kana: 'む', curveNum: '24', landmark: 'hp4' },
  { lat: 36.73992, lon: 139.50888, ele: 1064, bank: -2.6, gutter: -1, jumpApex: 0 },

  // Section 2: LEGENDARY INITIAL D "IROHAZAKA JUMP" HAIRPINS (お · く · や · ま, 1,046m -> 906m!)
  // Curve 27 「お」 (Left 180° — Open Inside Jump-Cut Ledge!)
  { lat: 36.73928, lon: 139.51005, ele: 1046, bank:  3.0, gutter:  1, jumpApex: 0.7 },
  { lat: 36.73914, lon: 139.51065, ele: 1034, bank:  5.8, gutter:  1, jumpApex: 1.0, kana: 'お', curveNum: '27', landmark: 'hp5' },
  { lat: 36.73974, lon: 139.51058, ele: 1022, bank:  2.8, gutter:  1, jumpApex: 0.6 },

  // Curve 28 「く」 (Right 180° — Jump Hairpin #2!)
  { lat: 36.74050, lon: 139.50988, ele: 1004, bank: -3.0, gutter: -1, jumpApex: 0.7 },
  { lat: 36.74090, lon: 139.50982, ele:  992, bank: -5.8, gutter: -1, jumpApex: 1.0, kana: 'く', curveNum: '28', landmark: 'hp6' },
  { lat: 36.74084, lon: 139.51064, ele:  980, bank: -2.8, gutter: -1, jumpApex: 0.6 },

  // Curve 29 「や」 (Left 180° — Jump Hairpin #3!)
  { lat: 36.74018, lon: 139.51182, ele:  962, bank:  3.0, gutter:  1, jumpApex: 0.7 },
  { lat: 36.74005, lon: 139.51242, ele:  950, bank:  5.8, gutter:  1, jumpApex: 1.0, kana: 'や', curveNum: '29', landmark: 'hp7' },
  { lat: 36.74066, lon: 139.51236, ele:  938, bank:  2.8, gutter:  1, jumpApex: 0.6 },

  // Curve 30 「ま」 (Right 180° — Final Switchback Exit Into Gorge!)
  { lat: 36.74142, lon: 139.51168, ele:  920, bank: -2.8, gutter: -1, jumpApex: 0 },
  { lat: 36.74180, lon: 139.51165, ele:  908, bank: -5.4, gutter: -1, jumpApex: 0, kana: 'ま', curveNum: '30', landmark: 'hp8' },
  { lat: 36.74175, lon: 139.51265, ele:  896, bank: -2.4, gutter: -1, jumpApex: 0 },

  // Section 3: High-Speed Gorge Run -> Daiya River Steel Truss Bridge -> Umagaeshi Finish (840m)
  { lat: 36.74135, lon: 139.51385, ele:  880, bank:  2.4, gutter:  0, jumpApex: 0 },
  { lat: 36.74162, lon: 139.51495, ele:  864, bank:  0.0, gutter:  0, jumpApex: 0, landmark: 'bridge' },
  { lat: 36.74190, lon: 139.51610, ele:  850, bank: -1.8, gutter:  0, jumpApex: 0 },
  { lat: 36.74215, lon: 139.51715, ele:  840, bank:  0.0, gutter:  0, jumpApex: 0, landmark: 'finish' }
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
  const mPerLat = 110970.0; // Accurate WGS-84 scale at 36.74°N
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
    gutter: p.gutter ?? 0,
    jumpApex: p.jumpApex ?? 0,
    kana: p.kana || null,
    curveNum: p.curveNum || null,
    landmark: p.landmark || null
  }));
  return { pts, minEle, maxEle, elevDrop: maxEle - minEle };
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
    if (Math.hypot(cur.x - lastP.x, cur.z - lastP.z) >= 14.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, gutter: 0, jumpApex: 0 };
  });

  const tmp = projectGpsToLocal(smoothed).pts;
  for (let i = 1; i < smoothed.length - 1; i++) {
    const a = tmp[i - 1], b = tmp[i], c = tmp[i + 1];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2);
    const turnSign = -Math.sign(cross);
    if (Math.abs(cross) > 0.18) {
      smoothed[i].gutter = turnSign;
      smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.5, 1.8, 5.4);
    }
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, isCustom: true };
}

// =========================================================================
// 3. HIGH-FIDELITY PBR ONE-WAY IROHAZAKA ASPHALT, KANA SIGNS & TEXTURES
// =========================================================================
function createIrohaTextures() {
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

  let seed = 12048;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 High-Fidelity First Irohazaka ONE-WAY 2-Lane Downhill Asphalt
  const asphaltAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#232830'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(16, 20, 26, 0.34)' : 'rgba(50, 56, 64, 0.22)';
      ctx.fillRect(w * (0.06 + rand() * 0.56), rand() * h, w * (0.14 + rand() * 0.25), 90 + rand() * 190);
    }
    for (let i = 0; i < 42000; i++) {
      const v = 22 + Math.floor(rand() * 36);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.46)`;
      ctx.fillRect(rand() * w, rand() * h, 1.8 + rand() * 3.2, 1.8 + rand() * 3.2);
    }
    [0.24, 0.38, 0.62, 0.76].forEach((u) => {
      const g = ctx.createLinearGradient(w * (u - 0.08), 0, w * (u + 0.08), 0);
      g.addColorStop(0, 'rgba(8,10,14,0)'); g.addColorStop(0.5, 'rgba(8,10,14,0.38)'); g.addColorStop(1, 'rgba(8,10,14,0)');
      ctx.fillStyle = g; ctx.fillRect(w * (u - 0.08), 0, w * 0.16, h);
    });
    ctx.strokeStyle = 'rgba(7, 9, 13, 0.66)'; ctx.lineWidth = 4;
    for (let c = 0; c < 8; c++) {
      let cx = w * (0.12 + rand() * 0.76), cy = rand() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let s = 0; s < 11; s++) { cx += (rand() - 0.5) * 42; cy += 22 + rand() * 30; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
    const leafCols = ['#dc2626', '#ea580c', '#d97706', '#991b1b', '#eab308'];
    for (let i = 0; i < 650; i++) {
      const lx = rand() < 0.5 ? rand() * w * 0.10 : w * (0.90 + rand() * 0.10);
      ctx.fillStyle = leafCols[Math.floor(rand() * leafCols.length)];
      ctx.fillRect(lx, rand() * h, 4 + rand() * 5, 3 + rand() * 4);
    }
    // Crisp white edge lines + ONE-WAY white dashed center lane divider + reflective studs
    ctx.fillStyle = 'rgba(235, 241, 248, 0.86)';
    ctx.fillRect(w * 0.045, 0, w * 0.018, h); ctx.fillRect(w * 0.937, 0, w * 0.018, h);
    for (let y = 24; y < h; y += 160) ctx.fillRect(w * 0.490, y, w * 0.020, 76);
    for (let y = 112; y < h; y += 320) { ctx.fillStyle = '#fef08a'; ctx.fillRect(w * 0.494, y, w * 0.012, 16); }
  }, true, true);

  // 1B. Dedicated High-Res Aggregate Bump Map & Specular Wheel-Track Roughness Map
  const asphaltBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24000; i++) {
      const v = Math.floor(82 + rand() * 104);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, true, false);

  const asphaltRoughness = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d4d4d4'; ctx.fillRect(0, 0, w, h);
    [0.24, 0.38, 0.62, 0.76].forEach((u) => {
      const g = ctx.createLinearGradient(w * (u - 0.09), 0, w * (u + 0.09), 0);
      g.addColorStop(0, 'rgba(110,110,110,0)'); g.addColorStop(0.5, 'rgba(82,82,82,0.72)'); g.addColorStop(1, 'rgba(110,110,110,0)');
      ctx.fillStyle = g; ctx.fillRect(w * (u - 0.09), 0, w * 0.18, h);
    });
  }, true, false);

  // 2. Concrete Drainage Gutter & Japanese Waffle Crib Retaining Embankment
  const gutterTex = makeTex(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#494f58'); g.addColorStop(0.25, '#353a42'); g.addColorStop(0.75, '#4b525c'); g.addColorStop(1.0, '#7e8692');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(18, 22, 28, 0.65)'; ctx.lineWidth = 4;
    for (let y = 0; y < h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (let y = 32; y < h; y += 256) {
      ctx.fillStyle = '#1f242c'; ctx.fillRect(w * 0.14, y, w * 0.60, 62);
      ctx.fillStyle = '#6e7888';
      for (let gx = w * 0.16; gx < w * 0.72; gx += 18) ctx.fillRect(gx, y + 4, 8, 54);
    }
  }, true, true);

  const cribEmbankmentTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#313731'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const g = 36 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${g},${g + 5},${g - 2})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
    ctx.strokeStyle = '#757d86'; ctx.lineWidth = 28;
    for (let i = 0; i <= w; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, true, true);

  // 3. Official Japanese Iroha Kana Hairpin Marker Plaque Generator
  const kanaTexCache = {};
  function getKanaSignTex(ch, numLabel, isJump) {
    if (kanaTexCache[ch]) return kanaTexCache[ch];
    const t = makeTex(256, 320, (ctx, w, h) => {
      ctx.fillStyle = isJump ? '#7c2d12' : '#432818';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = isJump ? '#fb923c' : '#f8fafc';
      ctx.lineWidth = 12; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#fef3c7'; ctx.font = '800 30px JetBrains Mono, monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`CURVE ${numLabel}`, w * 0.5, 44);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 154px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif';
      ctx.fillText(ch, w * 0.5, h * 0.55);
      ctx.fillStyle = isJump ? '#fdba74' : '#e2e8f0'; ctx.font = '800 24px Inter, sans-serif';
      ctx.fillText(isJump ? 'JUMP APEX · 急坂' : 'IROHAZAKA · 1-WAY', w * 0.5, h - 36);
    });
    kanaTexCache[ch] = t;
    return t;
  }

  // 4. Route 120 Shield, Vending Machine, Maple Leaf Sprite & Gantries
  const route120SignTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 38px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'; ctx.fillText('国道', w * 0.5, 56);
    ctx.font = '900 96px Inter, sans-serif'; ctx.fillText('120', w * 0.5, 146);
    ctx.font = '700 24px Inter, sans-serif'; ctx.fillText('ROUTE 120', w * 0.5, 218);
  });

  const makeVendingTex = (accentHex, title) => makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e5e9f0'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accentHex; ctx.fillRect(0, 0, w, 74);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, w * 0.5, 38);
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(14, 86, w - 28, 224);
    const colors = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#0ea5e9', '#f59e0b'];
    for (let r = 0; r < 3; r++) {
      const ry = 104 + r * 68;
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(18, ry + 48, w - 36, 8);
      for (let c = 0; c < 7; c++) { ctx.fillStyle = colors[(r * 7 + c) % colors.length]; ctx.fillRect(24 + c * 30, ry + 8, 20, 38); }
    }
    ctx.fillStyle = '#1e293b'; ctx.fillRect(24, 404, w - 48, 80);
  });

  const mapleLeafTex = makeTex(64, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(32, 8); ctx.lineTo(42, 24); ctx.lineTo(56, 26); ctx.lineTo(44, 38);
    ctx.lineTo(48, 54); ctx.lineTo(32, 46); ctx.lineTo(16, 54); ctx.lineTo(20, 38);
    ctx.lineTo(8, 26); ctx.lineTo(22, 24); ctx.closePath(); ctx.fill();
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

  const oneWayRoadTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 94px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('一方通行', w * 0.5, h * 0.36);
    ctx.font = '900 48px Inter, sans-serif';
    ctx.fillText('ONE WAY · DOWNHILL', w * 0.5, h * 0.78);
  });

  const makeGantryTex = (bg, title, sub) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 68px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText(title, w * 0.5, h * 0.38);
    ctx.fillStyle = '#fde047'; ctx.font = '800 36px JetBrains Mono, monospace';
    ctx.fillText(sub, w * 0.5, h * 0.76);
  });

  const glowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.00, 'rgba(255, 224, 150, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 170, 58, 0.55)');
    g.addColorStop(0.65, 'rgba(234, 88, 12, 0.16)');
    g.addColorStop(1.00, 'rgba(234, 88, 12, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  const skidTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    [h * 0.28, h * 0.72].forEach((yc) => {
      const g = ctx.createLinearGradient(0, yc - 18, 0, yc + 18);
      g.addColorStop(0, 'rgba(5, 7, 10, 0)'); g.addColorStop(0.5, 'rgba(5, 7, 10, 0.65)'); g.addColorStop(1, 'rgba(5, 7, 10, 0)');
      ctx.fillStyle = g; ctx.fillRect(0, yc - 18, w, 36);
    });
  }, true, true);

  return {
    asphaltAlbedo, asphaltBump, asphaltRoughness, gutterTex, cribEmbankmentTex, getKanaSignTex,
    route120SignTex, mapleLeafTex,
    vendingRedTex: makeVendingTex('#b91c1c', 'HOT COFFEE'),
    vendingBlueTex: makeVendingTex('#1d4ed8', 'COLD DRINK'),
    chevronTex, oneWayRoadTex, glowTex, skidTex,
    startBannerTex:  makeGantryTex('#1e3a8a', '第一いろは坂 · 一方通行', 'ROUTE 120 DOWNHILL START · 1,265m'),
    finishBannerTex: makeGantryTex('#0c4a6e', '馬返   UMAGAESHI   FINISH', 'DAIYA RIVER BRIDGE · 840m GOAL')
  };
}

// =========================================================================
// 4. HIGH-FIDELITY REAL-WORLD IROHAZAKA STAGE BUILDER (Grok-Ready!)
// =========================================================================
function buildIrohaFullStage(trackDef, sharedTex) {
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
    const gutterVal = interpProp(t, 'gutter');

    samples.push({
      idx: i, t, s: accumS, pos, tan, hTan, left, yaw,
      ele: projected.minEle + pos.y,
      bankRad: THREE.MathUtils.degToRad(interpProp(t, 'bank')),
      gutterLeft:  THREE.MathUtils.clamp( gutterVal, 0, 1),
      gutterRight: THREE.MathUtils.clamp(-gutterVal, 0, 1),
      jumpApex: interpProp(t, 'jumpApex'),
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

  const sTorii  = samples[Math.min(6, samples.length - 1)];
  const sHp2    = findLandmarkSample('hp2', 0.25);
  const sHp5    = findLandmarkSample('hp5', 0.56);
  const sHp7    = findLandmarkSample('hp7', 0.74);
  const sBridge = findLandmarkSample('bridge', 0.92);
  const sFinish = samples[Math.max(0, samples.length - 10)];

  const BRIDGE_HALF_SPAN = 18.0;
  const isOnBridge = (s, margin = 0.0) => !trackDef.isCustom && Math.abs(s.s - sBridge.s) <= (BRIDGE_HALF_SPAN + margin);

  // -----------------------------------------------------------------------
  // A. ONE-WAY ASPHALT, REAL 3D GUTTERS, JUMP LEDGES & CRIB EMBANKMENT SKIRTS
  // -----------------------------------------------------------------------
  const hw = STAGE_CONFIG.halfWidth;
  const gw = STAGE_CONFIG.gutterWidth;
  const gd = STAGE_CONFIG.gutterDepth;

  const mats = {
    asphalt: new THREE.MeshStandardMaterial({
      map: tex.asphaltAlbedo, bumpMap: tex.asphaltBump, bumpScale: 0.036,
      roughnessMap: tex.asphaltRoughness, roughness: 0.74, metalness: 0.08
    }),
    gutter: new THREE.MeshStandardMaterial({ map: tex.gutterTex, roughness: 0.88, metalness: 0.08 }),
    crib: new THREE.MeshStandardMaterial({ map: tex.cribEmbankmentTex, roughness: 0.92, metalness: 0.04 }),
    steelRail: new THREE.MeshStandardMaterial({ color: 0xc2ccd8, metalness: 0.68, roughness: 0.36 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x363f4b, metalness: 0.56, roughness: 0.48 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8231c, roughness: 0.44, metalness: 0.14 }),
    bridgeSteel: new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.48, roughness: 0.42 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x878f9a, roughness: 0.88 }),
    route120Sign: new THREE.MeshStandardMaterial({ map: tex.route120SignTex, emissive: 0x1e3a8a, emissiveMap: tex.route120SignTex, emissiveIntensity: 0.32, roughness: 0.38 }),
    riverWater: new THREE.MeshPhysicalMaterial({ color: 0x164e63, roughness: 0.14, metalness: 0.18, clearcoat: 1.0, transparent: true, opacity: 0.82 }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xffcf70 }),
    haloSprite: new THREE.MeshBasicMaterial({
      map: tex.glowTex, color: 0xffa838, transparent: true, opacity: 0.68,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }),
    roadPool: new THREE.MeshBasicMaterial({
      map: tex.glowTex, color: 0xff9f30, transparent: true, opacity: 0.36,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    orangeMirror: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.14 }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.08 }),
    chevronMat: new THREE.MeshStandardMaterial({ map: tex.chevronTex, emissive: 0x6b5208, emissiveMap: tex.chevronTex, emissiveIntensity: 0.42, roughness: 0.42 }),
    reflectorRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2a2a, emissiveIntensity: 1.6, roughness: 0.2 }),
    reflectorAmber: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xffaa00, emissiveIntensity: 1.5, roughness: 0.2 }),
    gutterDebug: new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.56, side: THREE.DoubleSide }),
    jumpDebug: new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.58, side: THREE.DoubleSide })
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

  // Main 7-Column Crowned One-Way Asphalt Ribbon
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.018, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.030, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.038, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.030, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.018, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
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

  // Continuous Sloped Concrete Waffle Crib Retaining Embankments (stopped cleanly at Daiya Bridge abutments!)
  buildRibbon([
    ()  => ({ lat: -hw - gw - 2.1, dy: -6.8, u: 0.0 }),
    (s) => ({ lat: -hw - gw - 0.30, dy: 0.14 * s.gutterRight + 0.04, u: 1.0 })
  ], mats.crib, 1 / 8, (s) => !isOnBridge(s, -2.0));

  buildRibbon([
    (s) => ({ lat: hw + gw + 0.30, dy: 0.14 * s.gutterLeft + 0.04, u: 1.0 }),
    ()  => ({ lat: hw + gw + 2.1, dy: -6.8, u: 0.0 })
  ], mats.crib, 1 / 8, (s) => !isOnBridge(s, -2.0));

  // Toggleable Gutter & Jump-Cut Apex Debug Overlay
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
      const p0a = roadPoint(s0, side * (hw + 0.10), -gd * g0 + 0.05);
      const p0b = roadPoint(s0, side * (hw + gw - 0.10), -gd * g0 + 0.05);
      const p1a = roadPoint(s1, side * (hw + 0.10), -gd * g1 + 0.05);
      const p1b = roadPoint(s1, side * (hw + gw - 0.10), -gd * g1 + 0.05);
      dPos.push(p0a.x, p0a.y, p0a.z, p0b.x, p0b.y, p0b.z, p1a.x, p1a.y, p1a.z, p1b.x, p1b.y, p1b.z);
      dIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    if (dPos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
      g.setIndex(dIdx);
      gutterDebugGroup.add(new THREE.Mesh(g, mats.gutterDebug));
    }
  });
  const dbgJump = buildRibbon([
    () => ({ lat: -hw, dy: 0.14, u: 0 }),
    () => ({ lat:  hw, dy: 0.14, u: 1 })
  ], mats.jumpDebug, 1 / 10, (s) => s.jumpApex > 0.45);
  if (dbgJump) { group.remove(dbgJump); gutterDebugGroup.add(dbgJump); }

  // Baked Touge Drift Skidmarks Through All 8 Kana Switchbacks!
  (function buildSkidmarks() {
    const sPos = [], sUvs = [], sIdx = [];
    const skidMat = new THREE.MeshBasicMaterial({
      map: tex.skidTex, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3
    });
    for (let i = 0; i < samples.length - 1; i++) {
      const s0 = samples[i], s1 = samples[i + 1];
      if (Math.abs(s0.curvature) < 0.015 && Math.abs(s1.curvature) < 0.015) continue;
      const lat0 = THREE.MathUtils.clamp(Math.sign(s0.curvature) * 1.1, -2.3, 2.3);
      const lat1 = THREE.MathUtils.clamp(Math.sign(s1.curvature) * 1.1, -2.3, 2.3);
      const base = sPos.length / 3;
      const p0a = roadPoint(s0, lat0 - 0.90, 0.048), p0b = roadPoint(s0, lat0 + 0.90, 0.048);
      const p1a = roadPoint(s1, lat1 - 0.90, 0.048), p1b = roadPoint(s1, lat1 + 0.90, 0.048);
      sPos.push(p0a.x, p0a.y, p0a.z, p0b.x, p0b.y, p0b.z, p1a.x, p1a.y, p1a.z, p1b.x, p1b.y, p1b.z);
      sUvs.push(0, s0.s * 0.25, 1, s0.s * 0.25, 0, s1.s * 0.25, 1, s1.s * 0.25);
      sIdx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    if (sPos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(sUvs, 2));
      g.setIndex(sIdx);
      group.add(new THREE.Mesh(g, skidMat));
    }
  })();

  // -----------------------------------------------------------------------
  // B. HIGH-RES 7.5m ±88m CULLED NIKKO GORGE TERRAIN & DAIYA RIVER CARVE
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

    if (!nearest) return { active: false, y: 0, dist: Infinity };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 22, dist: dMin };

    // Carve perpendicular Daiya River gorge cleanly beneath the sloped steel truss bridge!
    let gorgeDrop = 0;
    if (!trackDef.isCustom) {
      const rdx = wx - sBridge.pos.x, rdz = wz - sBridge.pos.z;
      const alongBridge = Math.abs(rdx * sBridge.hTan.x + rdz * sBridge.hTan.z);
      if (alongBridge < BRIDGE_HALF_SPAN) {
        const prof = Math.cos((alongBridge / BRIDGE_HALF_SPAN) * Math.PI * 0.5);
        gorgeDrop = 14.5 * prof * prof;
      }
    }

    const roadShelf = nearest.pos.y - 0.45 - gorgeDrop;
    if (dMin < 6.2) return { active: true, y: roadShelf, dist: dMin };

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 6.2, 15.5);

    const crags = (noise2(wx * 0.032, wz * 0.032) - 0.45) * 19.0 + (noise2(wx * 0.082, wz * 0.082) - 0.50) * 5.2;
    const edgeDrop = -20.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.68, maxCorridorD), 1.6);

    let targetY = idwY + crags * tFromShelf + edgeDrop - gorgeDrop;
    // Flatten Chuzenji start turnout under vending shelter cleanly
    const dStart = Math.hypot(wx - (sTorii.pos.x - sTorii.left.x * 10), wz - (sTorii.pos.z - sTorii.left.z * 10));
    if (!trackDef.isCustom && dStart < 20) {
      const fl = 1 - THREE.MathUtils.smoothstep(dStart, 10, 20);
      targetY = THREE.MathUtils.lerp(targetY, sTorii.pos.y - 0.35, fl);
    }

    return { active: true, y: THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf), dist: dMin };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightNikkoTerrain() {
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
    const cForest = new THREE.Color(0x1f301d);
    const cAutumn = new THREE.Color(0x6e3018);
    const cGold   = new THREE.Color(0x8a5c1e);
    const cCliff  = new THREE.Color(0x4b515a);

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

        const koyo = noise2(x * 0.036, z * 0.036);
        tmpC.copy(cForest).lerp(koyo > 0.56 ? cAutumn : cGold, THREE.MathUtils.smoothstep(koyo, 0.34, 0.78) * 0.72);
        tmpC.lerp(cCliff, THREE.MathUtils.smoothstep(slope, 0.52, 1.15) * 0.85);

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
      vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true
    }));
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  })();

  // -----------------------------------------------------------------------
  // C. CONTINUOUS W-BEAM GUARDRAILS, STREETLAMPS, CHEVRONS, MIRRORS & UTILITY POLES
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();
  const lampLightPools = [];
  const lampHaloMeshes = [];

  (function buildGuardrailsAndRoadsideInfra() {
    const railPos = [], railIdx = [];
    const postMats = [], redRefMats = [], ambRefMats = [];
    const wProf = [[0.00, 0.44], [-0.07, 0.51], [-0.01, 0.60], [-0.07, 0.69], [0.00, 0.76]];

    [-1, 1].forEach((side) => {
      const baseLat = side * (hw + gw + 0.24);
      let run = [];
      const flushRun = () => {
        if (run.length < 3) { run = []; return; }
        const nP = wProf.length, vBase = railPos.length / 3;
        for (let k = 0; k < run.length; k++) {
          const s = run[k];
          const curbLift = 0.14 * (side > 0 ? s.gutterLeft : s.gutterRight);
          for (let p = 0; p < nP; p++) {
            const pt = roadPoint(s, baseLat + side * wProf[p][0], wProf[p][1] + curbLift);
            railPos.push(pt.x, pt.y, pt.z);
          }
          if (k % 2 === 0) {
            dummy.position.copy(roadPoint(s, baseLat + side * 0.06, 0.36 + curbLift));
            dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            postMats.push(dummy.matrix.clone());
            if (k % 4 === 0) {
              dummy.position.copy(roadPoint(s, baseLat + side * 0.02, 0.80 + curbLift)); dummy.updateMatrix();
              if (side < 0) redRefMats.push(dummy.matrix.clone()); else ambRefMats.push(dummy.matrix.clone());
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
        const insideSide = s.curvature >= 0 ? 1 : -1;
        const isJumpCutOpening = s.jumpApex > 0.45 && side === insideSide;
        const onBridge = isOnBridge(s, -1.0);
        if (!isJumpCutOpening && !onBridge && s.s > 24 && s.s < totalLength - 28) run.push(s);
        else flushRun();
      }
      flushRun();
    });

    if (railIdx.length) {
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3));
      rGeo.setIndex(railIdx); rGeo.computeVertexNormals();
      const railMesh = new THREE.Mesh(rGeo, mats.steelRail); railMesh.castShadow = true; railMesh.receiveShadow = true;
      group.add(railMesh);
    }
    if (postMats.length) {
      const pI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.06, 0.82, 6), mats.darkSteel, postMats.length);
      postMats.forEach((m, i) => pI.setMatrixAt(i, m)); group.add(pI);
    }
    const refGeo = new THREE.BoxGeometry(0.09, 0.10, 0.06);
    if (redRefMats.length) { const rI = new THREE.InstancedMesh(refGeo, mats.reflectorRed, redRefMats.length); redRefMats.forEach((m, i) => rI.setMatrixAt(i, m)); group.add(rI); }
    if (ambRefMats.length) { const aI = new THREE.InstancedMesh(refGeo, mats.reflectorAmber, ambRefMats.length); ambRefMats.forEach((m, i) => aI.setMatrixAt(i, m)); group.add(aI); }

    const lampSpots = [], chevronMatrices = [], mirrorSpots = [], utilPoleMats = [], wirePts = [];
    for (let i = 4; i < samples.length - 5; i++) {
      const s = samples[i];
      const absK = Math.abs(s.curvature);
      const outerSide = s.curvature >= 0 ? -1 : 1;

      if ((absK > 0.018 && i % 9 === 0) || (absK <= 0.018 && i % 36 === 0)) {
        if (!isOnBridge(s, 2.0)) lampSpots.push({ s, side: outerSide });
      }
      if (absK > 0.018 && i % 4 === 0) {
        dummy.position.copy(roadPoint(s, outerSide * (hw + gw + 0.65), 1.48));
        dummy.rotation.set(0, s.yaw + Math.PI - outerSide * 0.28, 0);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chevronMatrices.push(dummy.matrix.clone());
      }
      if (i % 24 === 0 && s.s > 40 && s.s < sHp5.s - 30) {
        const p = roadPoint(s, -(hw + gw + 2.2), 0);
        const tr = evaluateCorridorTerrain(p.x, p.z);
        const py = tr.active ? tr.y : p.y;
        dummy.position.set(p.x, py + 4.8, p.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        utilPoleMats.push(dummy.matrix.clone());
        wirePts.push(new THREE.Vector3(p.x, py + 9.1, p.z));
      }
    }

    let lastMirrorS = -100;
    for (let i = 10; i < samples.length - 10; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.022 && s.s - lastMirrorS > 90) {
        if (k >= Math.abs(samples[i - 2].curvature) && k >= Math.abs(samples[i + 2].curvature)) {
          mirrorSpots.push({ s, side: s.curvature >= 0 ? -1 : 1 });
          lastMirrorS = s.s;
        }
      }
    }

    if (lampSpots.length) {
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
      lampLightPools.push(poolInst); lampHaloMeshes.push(haloInst);
    }

    if (chevronMatrices.length) {
      const chevInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.72, 0.07), mats.chevronMat, chevronMatrices.length);
      const chevPost = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, 1.5, 6), mats.darkSteel, chevronMatrices.length);
      chevronMatrices.forEach((m, i) => { chevInst.setMatrixAt(i, m); const pm = m.clone(); pm.elements[13] -= 0.75; chevPost.setMatrixAt(i, pm); });
      group.add(chevInst, chevPost);
    }

    if (mirrorSpots.length) {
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

    if (utilPoleMats.length) {
      const uP = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.16, 9.6, 7), mats.concrete, utilPoleMats.length);
      const uA = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), mats.darkSteel, utilPoleMats.length);
      utilPoleMats.forEach((m, i) => { uP.setMatrixAt(i, m); const am = m.clone(); am.elements[13] += 4.2; uA.setMatrixAt(i, am); });
      group.add(uP, uA);
      if (wirePts.length >= 2) {
        const pts = [];
        for (let k = 0; k < wirePts.length - 1; k++) {
          const a = wirePts[k], b = wirePts[k + 1];
          for (let st = 0; st < 5; st++) { const u = st / 5, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * 1.1; pts.push(p); }
        }
        pts.push(wirePts[wirePts.length - 1]);
        group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.65 })));
      }
    }
  })();

  // -----------------------------------------------------------------------
  // D. 4-LAYER HIGH-FIDELITY NIKKO AUTUMN KŌYŌ GORGE FLORA:
  //    Layer 1: 4-Tier Nikko Sugi Cedars (820 trees)
  //    Layer 2: Vivid Crimson & Gold Momiji Autumn Maples (640 trees!)
  //    Layer 3: Roadside Kumazasa Bamboo-Grass & Autumn Ferns (1,100 tufts!)
  //    Layer 4: Mossy Nikko Basalt Boulders (240!)
  // -----------------------------------------------------------------------
  (function buildNikkoAutumnForest() {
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

    const c1 = new THREE.ConeGeometry(2.5, 4.4, 7); c1.translate(0, 4.4, 0);
    const c2 = new THREE.ConeGeometry(1.9, 3.8, 7); c2.translate(0, 7.0, 0);
    const c3 = new THREE.ConeGeometry(1.3, 3.4, 7); c3.translate(0, 9.4, 0);
    const c4 = new THREE.ConeGeometry(0.8, 2.6, 7); c4.translate(0, 11.4, 0);
    const cedarGeo = mergeGeos([c1, c2, c3, c4]);

    const m1 = new THREE.DodecahedronGeometry(2.4, 0); m1.translate(0, 4.8, 0);
    const m2 = new THREE.DodecahedronGeometry(1.85, 0); m2.translate(1.3, 5.9, 0.5);
    const m3 = new THREE.DodecahedronGeometry(1.75, 0); m3.translate(-1.2, 5.6, -0.4);
    const mapleGeo = mergeGeos([m1, m2, m3]);
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 3.8, 6); trunkGeo.translate(0, 1.9, 0);

    const f1 = new THREE.ConeGeometry(0.32, 0.72, 4); f1.rotateZ(0.28); f1.translate(0.12, 0.32, 0);
    const f2 = new THREE.ConeGeometry(0.30, 0.66, 4); f2.rotateZ(-0.30); f2.translate(-0.12, 0.30, 0.08);
    const fernGeo = mergeGeos([f1, f2]);

    const cedars = [], maples = [], ferns = [], rocks = [];
    let tSeed = 7788;
    const trand = () => { tSeed = (tSeed * 16807) % 2147483647; return (tSeed - 1) / 2147483646; };

    for (let i = 0; i < 4800 && (cedars.length + maples.length) < 1460; i++) {
      const s = samples[Math.floor(trand() * samples.length)];
      const side = trand() < 0.5 ? -1 : 1;
      const offset = 10.0 + Math.pow(trand(), 1.2) * 52.0;
      const tx = s.pos.x + s.left.x * side * offset + (trand() - 0.5) * 9;
      const tz = s.pos.z + s.left.z * side * offset + (trand() - 0.5) * 9;

      if (!trackDef.isCustom && Math.hypot(tx - sBridge.pos.x, tz - sBridge.pos.z) < 28) continue;
      if (!trackDef.isCustom && Math.hypot(tx - sTorii.pos.x, tz - sTorii.pos.z) < 22) continue;
      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.dist < 9.5) continue;

      const item = { x: tx, y: tr.y - 0.5, z: tz, sc: 0.72 + trand() * 0.72, ry: trand() * Math.PI * 2, shade: trand() };
      if (trand() < 0.46 && maples.length < 640) maples.push(item); else cedars.push(item);
    }

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      if (isOnBridge(s, 3.0)) continue;
      [-1, 1].forEach((side) => {
        if (ferns.length < 1100) {
          const lat = side * (hw + gw + 0.95 + trand() * 5.2);
          const fx = s.pos.x + s.left.x * lat + (trand() - 0.5) * 1.8;
          const fz = s.pos.z + s.left.z * lat + (trand() - 0.5) * 1.8;
          const tr = evaluateCorridorTerrain(fx, fz);
          if (tr.active && tr.dist > hw + gw + 0.5) {
            ferns.push({ x: fx, y: tr.y - 0.06, z: fz, sc: 0.75 + trand() * 0.75, ry: trand() * Math.PI * 2, shade: trand() });
          }
        }
      });
    }

    for (let i = 0; i < 900 && rocks.length < 240; i++) {
      const s = samples[Math.floor(trand() * samples.length)];
      const side = trand() < 0.5 ? -1 : 1;
      const off = 8.4 + trand() * 34.0;
      const rx = s.pos.x + s.left.x * side * off, rz = s.pos.z + s.left.z * side * off;
      const tr = evaluateCorridorTerrain(rx, rz);
      if (!tr.active || tr.dist < 8.0) continue;
      rocks.push({ x: rx, y: tr.y, z: rz, sx: 0.75 + trand() * 1.9, sy: 0.45 + trand() * 1.15, sz: 0.75 + trand() * 1.8, ry: trand() * Math.PI * 2 });
    }

    const allTrees = [...cedars, ...maples];
    const trunkInst = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.95 }), allTrees.length);
    const cedarInst = new THREE.InstancedMesh(cedarGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), cedars.length);
    const mapleInst = new THREE.InstancedMesh(mapleGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true }), maples.length);

    const g1 = new THREE.Color(0x142c1d), g2 = new THREE.Color(0x21402a);
    const autumnPalette = [0xb91c1c, 0xdc2626, 0xea580c, 0xd97706, 0xca8a04].map((h) => new THREE.Color(h));
    const tmpC = new THREE.Color();

    cedars.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.9 + t.shade * 0.28), t.sc); dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix); cedarInst.setMatrixAt(i, dummy.matrix);
      cedarInst.setColorAt(i, tmpC.copy(g1).lerp(g2, t.shade));
    });
    maples.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.88 + t.shade * 0.25), t.sc); dummy.updateMatrix();
      trunkInst.setMatrixAt(cedars.length + i, dummy.matrix); mapleInst.setMatrixAt(i, dummy.matrix);
      mapleInst.setColorAt(i, autumnPalette[Math.floor(t.shade * autumnPalette.length) % autumnPalette.length]);
    });
    if (cedarInst.instanceColor) cedarInst.instanceColor.needsUpdate = true;
    if (mapleInst.instanceColor) mapleInst.instanceColor.needsUpdate = true;

    const fernI = new THREE.InstancedMesh(fernGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.90, flatShading: true }), ferns.length);
    const fCols = [0x2c4e22, 0x4b6e2c, 0x9a5a24, 0xb86b20].map((h) => new THREE.Color(h));
    ferns.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z); dummy.rotation.set(0, f.ry, 0);
      dummy.scale.set(f.sc, f.sc, f.sc); dummy.updateMatrix();
      fernI.setMatrixAt(i, dummy.matrix);
      fernI.setColorAt(i, fCols[Math.floor(f.shade * fCols.length) % fCols.length]);
    });
    if (fernI.instanceColor) fernI.instanceColor.needsUpdate = true;

    const rockI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0x52575c, roughness: 0.92, flatShading: true }), rocks.length);
    rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.sy * 0.3, r.z); dummy.rotation.set(i * 0.3, r.ry, i * 0.2);
      dummy.scale.set(r.sx, r.sy, r.sz); dummy.updateMatrix();
      rockI.setMatrixAt(i, dummy.matrix);
    });

    group.add(trunkInst, cedarInst, mapleInst, fernI, rockI);
  })();

  // -----------------------------------------------------------------------
  // E. SIGNATURE IROHAZAKA LANDMARKS:
  //    1. Chuzenji Vermilion Shinto Torii, One-Way Start Gate, Vending Shelter & Route 120 Shield
  //    2. Authentic Japanese Iroha Kana Hairpin Plaques (ね な ら む お く や ま)
  //    3. Spline-Anchored Sloped Daiya River Steel Truss Bridge (ZERO Floating!)
  //    4. Umagaeshi (馬返) Finish Gantry
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  // 1. Chuzenji Start Gate, Vermilion Shinto Torii, Vending Shelter & Route 120 Shield
  (function buildChuzenjiStart() {
    const sg = new THREE.Group();
    sg.position.copy(sTorii.pos); sg.rotation.y = sTorii.yaw;
    landmarks.add(sg);

    const oneWayDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 3.2),
      new THREE.MeshBasicMaterial({ map: tex.oneWayRoadTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    oneWayDecal.rotation.x = -Math.PI / 2; oneWayDecal.position.set(0, 0.055, 8); sg.add(oneWayDecal);

    // One-Way Start Overhead Gantry (deeply rooted posts)
    [-5.4, 5.4].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.25, 9.5, 10), mats.darkSteel);
      post.position.set(px, 2.65, 0); sg.add(post);
    });
    const sMat = new THREE.MeshStandardMaterial({ map: tex.startBannerTex, emissive: 0xffffff, emissiveMap: tex.startBannerTex, emissiveIntensity: 0.45, roughness: 0.32 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.2, 0.16), sMat); board.position.set(0, 6.7, 0); sg.add(board);

    // Iconic Vermilion Nikko Shinto Torii standing beside the Chuzenji turnout (+X side!)
    const torii = new THREE.Group();
    torii.position.set(9.8, 0, -4.5); torii.rotation.y = -0.35; sg.add(torii);
    [-2.4, 2.4].forEach((tx) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 3.2, 10), mats.darkSteel); base.position.set(tx, -0.6, 0); torii.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 6.8, 12), mats.vermilion); col.position.set(tx, 3.8, 0); col.castShadow = true; torii.add(col);
    });
    const kasagi = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.48, 0.62), mats.vermilion); kasagi.position.set(0, 7.2, 0); torii.add(kasagi);
    const capDark = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 0.66), mats.darkSteel); capDark.position.set(0, 7.50, 0); torii.add(capDark);
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 0.32), mats.vermilion); nuki.position.set(0, 5.85, 0); torii.add(nuki);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.14), mats.darkSteel); plaque.position.set(0, 6.52, 0); torii.add(plaque);

    // Illuminated Chuzenji Vending Shelter & Route 120 National Highway Shield!
    const sh = new THREE.Group(); sh.position.set(-10.5, 0, 5.5); sg.add(sh);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.6, 8.2), mats.concrete); pad.position.set(0, -1.32, 0); sh.add(pad);
    const shRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 6.2), mats.darkSteel); shRoof.position.set(0, 2.95, 0); sh.add(shRoof);
    [-2.8, 2.8].forEach((pz) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.95, 0.16), mats.darkSteel); p.position.set(-1.1, 1.48, pz); sh.add(p);
    });
    [{ z: -1.1, t: tex.vendingRedTex }, { z: 1.1, t: tex.vendingBlueTex }].forEach((vm) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.05, 1.4), mats.concrete); b.position.set(-0.4, 1.03, vm.z); sh.add(b);
      const fMat = new THREE.MeshStandardMaterial({ map: vm.t, emissive: 0xffffff, emissiveMap: vm.t, emissiveIntensity: 0.90, roughness: 0.25 });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.96), fMat); face.rotation.y = Math.PI / 2; face.position.set(0.08, 1.03, vm.z); sh.add(face);
    });
    const vmGlow = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 7.6), mats.roadPool);
    vmGlow.rotation.x = -Math.PI / 2; vmGlow.position.set(2.2, 0.08, 0); sh.add(vmGlow);
    lampLightPools.push(vmGlow);

    const r120 = new THREE.Group(); r120.position.set(5.6, 0, 12); r120.rotation.y = Math.PI;
    const rP = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.8, 6), mats.darkSteel); rP.position.y = 1.2; r120.add(rP);
    const rB = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.05), [mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.route120Sign, mats.darkSteel]);
    rB.position.y = 2.45; r120.add(rB); sg.add(r120);
  })();

  // 2. Official Japanese Iroha Kana Hairpin Plaques (ね な ら む お く や ま) at all 8 Hairpins!
  if (!trackDef.isCustom) {
    localPts.forEach((pt, pIdx) => {
      if (!pt.kana) return;
      const targetT = pIdx / (localPts.length - 1);
      const sHp = samples[Math.min(samples.length - 1, Math.round(targetT * (samples.length - 1)))];
      const outerSide = sHp.curvature >= 0 ? -1 : 1;
      const kTex = tex.getKanaSignTex(pt.kana, pt.curveNum, pt.jumpApex > 0.5);
      const kMat = new THREE.MeshStandardMaterial({ map: kTex, emissive: 0xffffff, emissiveMap: kTex, emissiveIntensity: 0.35, roughness: 0.38 });

      const kg = new THREE.Group();
      kg.position.copy(roadPoint(sHp, outerSide * (hw + gw + 1.05), 0));
      kg.rotation.y = sHp.yaw + Math.PI - outerSide * 0.32;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 4.2, 7), mats.darkSteel); post.position.y = 1.6; kg.add(post);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.08), [mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.darkSteel, kMat, mats.darkSteel]);
      sign.position.y = 3.25; kg.add(sign);
      landmarks.add(kg);
    });
  }

  // 3. Spline-Anchored Daiya River Steel Truss Bridge (Follows Exact Downhill Grade, ZERO Floating!)
  if (!trackDef.isCustom) {
    const bg = new THREE.Group();
    landmarks.add(bg);

    const brSamples = samples.filter((s) => Math.abs(s.s - sBridge.s) <= BRIDGE_HALF_SPAN);
    const nB = brSamples.length;
    const brHalfW = hw + 0.85, brH = 5.4;

    if (nB >= 4) {
      // Continuous sloped under-deck steel girder slab
      const dPos = [], dIdx = [];
      const prof = [[-brHalfW, -0.02], [-brHalfW, -1.05], [brHalfW, -1.05], [brHalfW, -0.02]];
      for (let i = 0; i < nB; i++) {
        for (let p = 0; p < 4; p++) {
          const pt = roadPoint(brSamples[i], prof[p][0], prof[p][1]);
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
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
      dg.setIndex(dIdx); dg.computeVertexNormals();
      bg.add(new THREE.Mesh(dg, mats.darkSteel));

      // Twin sloped crimson steel Warren trusses following exact downhill grade!
      const addBeam = (pA, pB, r) => {
        const dir = new THREE.Vector3().subVectors(pB, pA);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 6), mats.bridgeSteel);
        m.position.copy(pA).addScaledVector(dir, 0.5);
        m.quaternion.setFromUnitVectors(UP, dir.normalize());
        m.castShadow = true;
        bg.add(m);
      };

      [-1, 1].forEach((side) => {
        const lat = side * brHalfW;
        const botPts = brSamples.map((s) => roadPoint(s, lat, 0.25));
        const topPts = brSamples.slice(1, nB - 1).map((s) => roadPoint(s, lat, brH));
        bg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(botPts), 20, 0.16, 6, false), mats.bridgeSteel));
        bg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(topPts), 16, 0.15, 6, false), mats.bridgeSteel));
        addBeam(botPts[0], topPts[0], 0.15);
        addBeam(botPts[nB - 1], topPts[topPts.length - 1], 0.15);
        for (let i = 1; i < nB - 1; i += 2) {
          const pBot = botPts[i], pTop = roadPoint(brSamples[i], lat, brH);
          addBeam(pBot, pTop, 0.11);
          if (i + 2 < nB - 1) addBeam(pBot, roadPoint(brSamples[i + 2], lat, brH), 0.10);
        }
      });

      // Overhead cross portals & deep -16m reinforced concrete ravine abutments on BOTH ends!
      [Math.floor(nB * 0.25), Math.floor(nB * 0.5), Math.floor(nB * 0.75)].forEach((ci) => {
        addBeam(roadPoint(brSamples[ci], -brHalfW, brH), roadPoint(brSamples[ci], brHalfW, brH), 0.14);
      });
      [brSamples[0], brSamples[nB - 1]].forEach((sEnd) => {
        const ab = new THREE.Group(); ab.position.copy(sEnd.pos); ab.rotation.y = sEnd.yaw;
        const wall = new THREE.Mesh(new THREE.BoxGeometry(brHalfW * 2 + 1.6, 16.0, 3.8), mats.concrete);
        wall.position.set(0, -8.02, 0); ab.add(wall);
        bg.add(ab);
      });

      // Glistening Daiya River surface flowing deep through the gorge beneath the bridge!
      const river = new THREE.Mesh(new THREE.PlaneGeometry(54, 24), mats.riverWater);
      river.rotation.x = -Math.PI / 2;
      river.position.set(sBridge.pos.x, sBridge.pos.y - 11.5, sBridge.pos.z);
      river.rotation.z = sBridge.yaw;
      bg.add(river);
    }
  }

  // 4. Umagaeshi (馬返) Finish Gantry (deeply rooted posts)
  (function buildUmagaeshiFinish() {
    const fg = new THREE.Group();
    fg.position.copy(sFinish.pos); fg.rotation.y = sFinish.yaw;
    landmarks.add(fg);
    [-5.4, 5.4].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 9.6, 10), mats.darkSteel);
      post.position.set(px, 2.8, 0); fg.add(post);
    });
    const fMat = new THREE.MeshStandardMaterial({ map: tex.finishBannerTex, emissive: 0xffffff, emissiveMap: tex.finishBannerTex, emissiveIntensity: 0.65, roughness: 0.28 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.2, 0.16), fMat); board.position.set(0, 6.8, 0); fg.add(board);
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 2.0),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    line.rotation.x = -Math.PI / 2; line.position.set(0, 0.055, 0); fg.add(line);
  })();

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED IROHAZAKA PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,              severity: 6, dir: 'STRAIGHT',      label: 'Chuzenji 1,265m · One-Way Downhill Launch!' },
    { sMeters: sHp2.s - 180,   severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Curve 21 「ね」 Left · Steep Drop · Inside Gutter!' },
    { sMeters: sHp2.s - 55,    severity: 1, dir: 'HAIRPIN_RIGHT', label: 'Curve 22 「な」 Right · One-Way 2-Lane Switchback!' },
    { sMeters: sHp5.s - 280,   severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Curve 23 「ら」 & 24 「む」 · Stacked Nikko Hairpins!' },
    { sMeters: sHp5.s - 65,    severity: 1, dir: 'HAIRPIN_LEFT',  label: 'IROHAZAKA JUMP!! Curve 27 「お」 · Cut Inside Ledge!' },
    { sMeters: sHp7.s - 175,   severity: 1, dir: 'HAIRPIN_RIGHT', label: 'IROHAZAKA JUMP #2! Curve 28 「く」 Right!' },
    { sMeters: sHp7.s - 55,    severity: 1, dir: 'HAIRPIN_LEFT',  label: 'IROHAZAKA JUMP #3! Curve 29 「や」 Left!' },
    { sMeters: sBridge.s - 200,severity: 1, dir: 'HAIRPIN_RIGHT', label: 'Final Curve 30 「ま」 Right → Gorge Sprint!' },
    { sMeters: sBridge.s - 70, severity: 5, dir: 'STRAIGHT',      label: 'Daiya River Steel Truss Bridge → Umagaeshi 840m Finish!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Downhill Start` }];
    let lastS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.015 && s.s - lastS > 100) {
        const dir = s.curvature > 0 ? (k > 0.024 ? 'HAIRPIN_LEFT' : 'LEFT') : (k > 0.024 ? 'HAIRPIN_RIGHT' : 'RIGHT');
        notes.push({ sMeters: Math.max(0, s.s - 50), severity: k > 0.024 ? 1 : 3, dir, label: `${dir.replace('_', ' ')} · ${Math.round(s.ele)}m` });
        lastS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 110), severity: 6, dir: 'STRAIGHT', label: 'Final Sprint → Finish Gantry!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + gw + 1.5) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.038 * (1 - (lat / hw) ** 2);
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
    const limit = hw + gw - 0.14;
    if (Math.abs(lat) > limit) {
      const sign = Math.sign(lat), corr = (Math.abs(lat) - limit) * sign;
      pos.x -= sample.left.x * corr; pos.z -= sample.left.z * corr;
      const vn = vel.x * sample.left.x + vel.z * sample.left.z;
      if (vn * sign > 0) {
        vel.x -= 1.25 * vn * sample.left.x; vel.z -= 1.25 * vn * sample.left.z;
        vel.multiplyScalar(0.85);
        return { hit: true, impulse: Math.abs(vn) };
      }
    }
    return { hit: false, impulse: 0 };
  }

  function getProgress(pos) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const startS = sTorii.s;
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
      jumpApex: THREE.MathUtils.lerp(s0.jumpApex, s1.jumpApex, frac),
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
    group, samples, totalLength, finishLineS: totalLength - 34, pacenotes,
    minEle: projected.minEle, maxEle: projected.maxEle, elevDrop: projected.elevDrop,
    bounds: { minX, maxX, minZ, maxZ }, terrainCullPct,
    landmarksRef: { torii: sTorii, hp2: sHp2, hp5: sHp5, hp7: sHp7, bridge: sBridge, finish: sFinish },
    spawns: {
      start:  { x: sTorii.pos.x,  y: sTorii.pos.y,  z: sTorii.pos.z,  yaw: sTorii.yaw },
      finish: { x: sFinish.pos.x, y: sFinish.pos.y, z: sFinish.pos.z, yaw: sFinish.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, dispose,
    setGutterDebug(on) { gutterDebugGroup.visible = on; },
    setNightLighting(nf) {
      lampLightPools.forEach((m) => { m.material.opacity = 0.04 + 0.36 * nf; });
      lampHaloMeshes.forEach((m) => { m.material.opacity = 0.05 + 0.64 * nf; });
    },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.asphalt.wireframe = on;
      mats.gutter.wireframe = on;
    }
  };
}

export function buildIrohazakaStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Irohazaka Downhill · 第一いろは坂',
        subtitle: 'Chuzenji 1,265m → 8 Kana Hairpins → Daiya Bridge → 840m',
        gpsPoints: IROHAZAKA_ROUTE_120_GPS,
        isCustom: false,
      };
  const sharedTex = createIrohaTextures();
  const built = buildIrohaFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'irohazaka',
    name: custom ? trackDef.title : 'Irohazaka Downhill (Nikko)',
    loop: !!trackDef.loop || false,
    defaultNight: custom ? false : true,
  });
}
