import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 6.4,               // Famously claustrophobic, narrow Gunsai mountain tarmac!
  halfWidth: 3.2,
  shoulderWidth: 0.95,
  sampleSpacing: 2.5,           // High-density spline for sharp crests & tight chicanes
  terrainCorridorMaxDist: 86.0, // Tight ±86m forested Gunma hillside (ZERO wasted map!)
  terrainCellSize: 7.5          // High-Fidelity Ouninpohja/Hakone terrain resolution!
};

// =========================================================================
// 1. REAL-WORLD ANCHORED CLOSED-LOOP TRACE: GUNSAI TOUGE (MINAKAMI, GUNMA)
//    Anchored at Gunma Cycle Sports Center (36.7165°N, 138.9438°E, 668m–718m)
//    Seamless closed loop (loop: true) packing Gunsai's signature elevation,
//    narrow zero-runoff forest bends, Back-Straight Jump & Ravine Hairpin!
// =========================================================================
const GUNSAI_TOUGE_LOOP_GPS = [
  // Sector 0: Pit Shed Start/Finish Straight & Paddock (692m) -> Turn 1 Uphill Sweep
  { lat: 36.71650, lon: 138.94380, ele: 692.0, bank:  0.0, curb:  0, jump: 0, landmark: 'pit' },
  { lat: 36.71658, lon: 138.94510, ele: 694.5, bank:  0.5, curb:  0, jump: 0 },
  { lat: 36.71688, lon: 138.94620, ele: 700.0, bank:  3.2, curb:  1, jump: 0 },
  { lat: 36.71760, lon: 138.94670, ele: 707.5, bank:  3.8, curb:  1, jump: 0 },

  // Sector 1: Dappled Forest Canopy Technical S-Bends Climbing to Ridge (707m -> 718m)
  { lat: 36.71835, lon: 138.94605, ele: 713.0, bank: -3.4, curb: -1, jump: 0, landmark: 'forestS' },
  { lat: 36.71888, lon: 138.94695, ele: 716.5, bank: -3.6, curb: -1, jump: 0 },
  { lat: 36.71968, lon: 138.94722, ele: 718.0, bank:  3.2, curb:  1, jump: 0 },
  { lat: 36.72032, lon: 138.94625, ele: 715.0, bank:  4.0, curb:  1, jump: 0 },

  // Sector 2: THE FAMOUS GUNSAI BACK-STRAIGHT JUMP CREST (Blind Airborne Kicker!)
  { lat: 36.72025, lon: 138.94475, ele: 708.5, bank:  0.0, curb:  0, jump: 0.0 },
  { lat: 36.72010, lon: 138.94365, ele: 712.8, bank:  0.0, curb:  0, jump: 0.7 },
  { lat: 36.72002, lon: 138.94302, ele: 716.8, bank:  0.0, curb:  0, jump: 1.0, landmark: 'jump' },
  { lat: 36.71992, lon: 138.94228, ele: 707.5, bank:  0.0, curb:  0, jump: 0.5 },
  { lat: 36.71975, lon: 138.94125, ele: 701.5, bank:  2.4, curb:  1, jump: 0.0 },

  // Sector 3: Plunging Downhill Ravine Hairpin (Steep Drop 701m -> 668m!)
  { lat: 36.71925, lon: 138.94035, ele: 691.0, bank:  3.4, curb:  1, jump: 0 },
  { lat: 36.71845, lon: 138.94010, ele: 678.0, bank:  4.8, curb:  1, jump: 0 },
  { lat: 36.71785, lon: 138.94068, ele: 670.5, bank:  5.4, curb:  1, jump: 0, landmark: 'ravine' },
  { lat: 36.71815, lon: 138.94178, ele: 668.2, bank:  3.0, curb:  1, jump: 0 },

  // Sector 4: Narrow Overhanging Forest Chicane ("Hot Version S-Curve", 668m -> 686m)
  { lat: 36.71862, lon: 138.94275, ele: 671.5, bank: -3.6, curb: -1, jump: 0 },
  { lat: 36.71805, lon: 138.94348, ele: 675.5, bank: -4.2, curb: -1, jump: 0, landmark: 'chicane' },
  { lat: 36.71732, lon: 138.94285, ele: 680.5, bank:  3.8, curb:  1, jump: 0 },
  { lat: 36.71675, lon: 138.94172, ele: 685.5, bank:  4.4, curb:  1, jump: 0 },

  // Sector 5: Final Cambered Sweeper Back Onto Pit Shed Straight (685m -> 692m)
  { lat: 36.71638, lon: 138.94252, ele: 689.5, bank:  2.2, curb:  1, jump: 0 }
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
  const mPerLat = 110968.0; // Accurate WGS-84 scale at 36.71°N
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
    curb: p.curb ?? 0,
    jump: p.jump ?? 0,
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
    if (Math.hypot(cur.x - lastP.x, cur.z - lastP.z) >= 14.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  // Auto-detect whether imported GPX is a closed loop (start & end within 75m!)
  const pFirst = projRaw.pts[0], pLast = projRaw.pts[projRaw.pts.length - 1];
  const isLoop = Math.hypot(pFirst.x - pLast.x, pFirst.z - pLast.z) < 75.0;
  if (isLoop && filtered.length > 5) filtered.pop();

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[(i - 1 + filtered.length) % filtered.length].ele;
    const next = filtered[(i + 1) % filtered.length].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, curb: 0, jump: 0 };
  });

  const tmp = projectGpsToLocal(smoothed).pts;
  for (let i = 0; i < smoothed.length; i++) {
    const a = tmp[(i - 1 + tmp.length) % tmp.length], b = tmp[i], c = tmp[(i + 1) % tmp.length];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2);
    const turnSign = -Math.sign(cross);
    if (Math.abs(cross) > 0.16) {
      smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.5, 1.5, 4.8);
      smoothed[i].curb = turnSign;
    }
    if ((b.y - a.y) / l1 - (c.y - b.y) / l2 > 0.08) smoothed[i].jump = 1.0;
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, loop: isLoop, isCustom: true };
}

// =========================================================================
// 3. EXTRA HIGH-FIDELITY PBR WEATHERED GUNSAI ASPHALT, CURBS & PIT TEXTURES
// =========================================================================
function createGunsaiTextures() {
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

  let seed = 36716;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 Raw Bumpy Weather-Patched Gunsai Mountain Tarmac (NO yellow centerline!)
  const tarmacAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#2b3036'; ctx.fillRect(0, 0, w, h);

    // Weathered darker asphalt resurfacing patches (authentic bumpy Gunsai surface!)
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(22, 25, 30, 0.38)' : 'rgba(58, 64, 72, 0.25)';
      ctx.fillRect(w * (0.08 + rand() * 0.55), rand() * h, w * (0.15 + rand() * 0.25), 80 + rand() * 180);
    }

    // Coarse mountain road aggregate grain
    for (let i = 0; i < 42000; i++) {
      const v = 26 + Math.floor(rand() * 40);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.46)`;
      ctx.fillRect(rand() * w, rand() * h, 1.8 + rand() * 3.4, 1.8 + rand() * 3.4);
    }

    // Dark rubbered-in Touge racing grooves down the narrow 6.4m strip
    [0.32, 0.68].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.12), 0, w * (u + 0.12), 0);
      rg.addColorStop(0.0, 'rgba(10, 12, 16, 0.0)');
      rg.addColorStop(0.5, 'rgba(10, 12, 16, 0.36)');
      rg.addColorStop(1.0, 'rgba(10, 12, 16, 0.0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.12), 0, w * 0.24, h);
    });

    // Winding black tar-snake crack repairs!
    ctx.strokeStyle = 'rgba(8, 10, 14, 0.72)'; ctx.lineWidth = 4.5;
    for (let c = 0; c < 10; c++) {
      let cx = w * (0.14 + rand() * 0.72), cy = rand() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let s = 0; s < 12; s++) { cx += (rand() - 0.5) * 44; cy += 22 + rand() * 32; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }

    // Damp moss & fallen pine/leaf detritus encroaching onto extreme forest road edges
    const lMoss = ctx.createLinearGradient(0, 0, w * 0.11, 0);
    lMoss.addColorStop(0, 'rgba(34, 52, 24, 0.85)'); lMoss.addColorStop(1, 'rgba(34, 52, 24, 0)');
    ctx.fillStyle = lMoss; ctx.fillRect(0, 0, w * 0.11, h);
    const rMoss = ctx.createLinearGradient(w * 0.89, 0, w, 0);
    rMoss.addColorStop(0, 'rgba(34, 52, 24, 0)'); rMoss.addColorStop(1, 'rgba(34, 52, 24, 0.85)');
    ctx.fillStyle = rMoss; ctx.fillRect(w * 0.89, 0, w * 0.11, h);

    for (let i = 0; i < 650; i++) {
      const lx = rand() < 0.5 ? rand() * w * 0.12 : w * (0.88 + rand() * 0.12);
      ctx.fillStyle = rand() > 0.45 ? 'rgba(92, 118, 48, 0.65)' : 'rgba(148, 102, 46, 0.58)';
      ctx.fillRect(lx, rand() * h, 3 + rand() * 5, 3 + rand() * 5);
    }

    // Faded worn white edge lines (true Gunsai Cycle Course look!)
    ctx.fillStyle = 'rgba(232, 238, 244, 0.72)';
    ctx.fillRect(w * 0.048, 0, w * 0.018, h);
    ctx.fillRect(w * 0.934, 0, w * 0.018, h);
  }, true, true);

  // 1B. Dedicated High-Res Bumpy Aggregate + Crack Bump Map
  const tarmacBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24000; i++) {
      const v = Math.floor(78 + rand() * 110);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 2, 2 + rand() * 2);
    }
    ctx.strokeStyle = '#383838'; ctx.lineWidth = 3;
    for (let c = 0; c < 8; c++) {
      let cx = w * (0.15 + rand() * 0.7), cy = rand() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let s = 0; s < 10; s++) { cx += (rand() - 0.5) * 32; cy += 18 + rand() * 22; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
  }, true, false);

  // 2. Red & White Painted Gunsai Apex Curbing Texture
  const curbTex = makeTex(256, 512, (ctx, w, h) => {
    for (let y = 0; y < h; y += 128) {
      ctx.fillStyle = (y / 128) % 2 === 0 ? '#dc2626' : '#f1f5f9';
      ctx.fillRect(0, y, w, 128);
    }
    // Tire-scuff wear marks across curb apexes
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = 'rgba(18, 22, 26, 0.24)';
      ctx.fillRect(rand() * w, rand() * h, 8 + rand() * 14, 3);
    }
  }, true, true);

  // 3. Mossy Forest Ditch / Verge Skirt Texture
  const vergeTex = makeTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#273c1f'); g.addColorStop(0.55, '#3b522a'); g.addColorStop(0.88, '#585c48'); g.addColorStop(1.0, '#6e7274');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(34, 56, 22, 0.35)' : 'rgba(116, 94, 52, 0.25)';
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  }, true, true);

  // 4. Hot Version Touge Showdown Start/Finish Arch Banner & Pit Shed Sign
  const startBannerTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
    // Checkered motorsport side blocks
    const sq = 32;
    for (let r = 0; r < h / sq; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#111827';
        ctx.fillRect(c * sq, r * sq, sq, sq); ctx.fillRect(w - (c + 1) * sq, r * sq, sq, sq);
      }
    }
    ctx.fillStyle = '#22c55e'; ctx.fillRect(128, 0, w - 256, 18);
    ctx.fillStyle = '#facc15'; ctx.fillRect(128, h - 18, w - 256, 18);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 66px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('群馬サイクル · GUNSAI TOUGE', w * 0.5, h * 0.42);
    ctx.fillStyle = '#fde047'; ctx.font = '800 32px JetBrains Mono, monospace';
    ctx.fillText('HOT VERSION TOUGE SHOWDOWN · START / FINISH', w * 0.5, h * 0.76);
  });

  const startGridTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const sq = 32;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < w / sq; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(248, 250, 252, 0.90)' : 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(c * sq, h * 0.38 + r * sq, sq, sq);
      }
    }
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

  const pitSignTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 44px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('GUNSAI PIT · 魔王決定戦', w * 0.5, h * 0.52);
  });

  const glowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.0, 'rgba(255, 232, 175, 0.95)');
    g.addColorStop(0.4, 'rgba(255, 178, 72, 0.42)');
    g.addColorStop(1.0, 'rgba(245, 130, 32, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    tarmacAlbedo, tarmacBump, curbTex, vergeTex,
    startBannerTex, startGridTex, chevronTex, pitSignTex, glowTex
  };
}

// =========================================================================
// 4. HIGH-FIDELITY CLOSED-LOOP GUNSAI TOUGE STAGE BUILDER (Grok-Ready!)
//    - True seamless closed loop (`loop: true`) wrapping smoothly at s=0
//    - 7.5m ±86m culled dense Japanese mountain canyon terrain
//    - 4-layer instanced flora: Sugi Cedars, Overhanging Forest Canopy Beeches,
//      1,100 Roadside Kumazasa Bamboo-Grass & Ferns, Mossy Volcanic Rocks
//    - Red/white apex curbing, W-beam guardrails, convex mirrors, tire stacks & Pit Shed!
// =========================================================================
function buildGunsaiFullStage(trackDef, sharedTex) {
  const tex = sharedTex;
  const group = new THREE.Group();
  group.name = `Stage_${trackDef.title}`;

  const isLoop = trackDef.loop !== false;
  const projected = projectGpsToLocal(trackDef.gpsPoints);
  const localPts = projected.pts;
  const ctrlPts = localPts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const spline = new THREE.CatmullRomCurve3(ctrlPts, isLoop, 'centripetal', 0.45);
  const rawLen = spline.getLength();
  const nSamples = Math.max(180, Math.ceil(rawLen / STAGE_CONFIG.sampleSpacing));

  const UP = new THREE.Vector3(0, 1, 0);
  const samples = [];
  let accumS = 0;

  function interpProp(t, key) {
    const count = localPts.length;
    const f = isLoop ? (t * count) % count : t * (count - 1);
    const i0 = Math.floor(f) % count;
    const i1 = isLoop ? (i0 + 1) % count : Math.min(count - 1, i0 + 1);
    const a = f - Math.floor(f);
    const sa = a * a * (3 - 2 * a);
    return THREE.MathUtils.lerp(localPts[i0][key], localPts[i1][key], sa);
  }

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i <= nSamples; i++) {
    const t = isLoop ? (i % nSamples) / nSamples : i / nSamples;
    const pos = spline.getPointAt(t);
    const tan = spline.getTangentAt(t).normalize();
    if (i > 0) accumS += pos.distanceTo(samples[i - 1].pos);
    if (pos.x < minX) minX = pos.x; if (pos.x > maxX) maxX = pos.x;
    if (pos.z < minZ) minZ = pos.z; if (pos.z > maxZ) maxZ = pos.z;

    const hTan = new THREE.Vector3(tan.x, 0, tan.z).normalize();
    const left = new THREE.Vector3().crossVectors(UP, hTan).normalize();
    const yaw = Math.atan2(hTan.x, hTan.z);
    const curbVal = interpProp(t, 'curb');

    samples.push({
      idx: i, t, s: accumS, pos, tan, hTan, left, yaw,
      ele: projected.minEle + pos.y,
      bankRad: THREE.MathUtils.degToRad(interpProp(t, 'bank')),
      curbLeft:  THREE.MathUtils.clamp( curbVal, 0, 1),
      curbRight: THREE.MathUtils.clamp(-curbVal, 0, 1),
      jump: interpProp(t, 'jump'),
      curvature: 0
    });
  }
  const totalLength = accumS;

  for (let i = 0; i < samples.length; i++) {
    const prevIdx = isLoop ? (i - 3 + nSamples) % nSamples : Math.max(0, i - 3);
    const nextIdx = isLoop ? (i + 3) % nSamples : Math.min(samples.length - 1, i + 3);
    const prev = samples[prevIdx], next = samples[nextIdx];
    let dYaw = next.yaw - prev.yaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    let ds = next.s - prev.s;
    if (isLoop && ds < 0) ds += totalLength;
    samples[i].curvature = dYaw / Math.max(1.0, ds);
  }

  // Fast O(1) 2D Spatial Hash Grid (22m cells)
  const CELL = 22;
  const spatialGrid = new Map();
  const cellKey = (cx, cz) => `${cx},${cz}`;
  for (let i = 0; i < nSamples; i++) {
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
      for (let i = 0; i < nSamples; i += 5) {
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
      const targetT = isLoop ? ptIdx / localPts.length : ptIdx / (localPts.length - 1);
      return samples[Math.min(nSamples - 1, Math.round(targetT * nSamples))];
    }
    return samples[Math.min(nSamples - 1, Math.round(fallbackFrac * nSamples))];
  }

  const sPit     = samples[0];
  const sForestS = findLandmarkSample('forestS', 0.22);
  const sJump    = findLandmarkSample('jump', 0.45);
  const sRavine  = findLandmarkSample('ravine', 0.68);
  const sChicane = findLandmarkSample('chicane', 0.84);

  // -----------------------------------------------------------------------
  // A. NARROW 6.4m BUMPY TARMAC RIBBON, RED/WHITE APEX CURBS & FOREST VERGES
  // -----------------------------------------------------------------------
  const hw = STAGE_CONFIG.halfWidth;
  const shw = STAGE_CONFIG.shoulderWidth;

  const mats = {
    asphalt: new THREE.MeshStandardMaterial({
      map: tex.tarmacAlbedo, bumpMap: tex.tarmacBump, bumpScale: 0.044,
      roughness: 0.72, metalness: 0.06
    }),
    curb: new THREE.MeshStandardMaterial({ map: tex.curbTex, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -1 }),
    verge: new THREE.MeshStandardMaterial({ map: tex.vergeTex, roughness: 0.94, metalness: 0.02 }),
    steelRail: new THREE.MeshStandardMaterial({ color: 0xbac4d0, metalness: 0.66, roughness: 0.38 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x2c3440, metalness: 0.56, roughness: 0.48 }),
    woodTimber: new THREE.MeshStandardMaterial({ color: 0x5c412c, roughness: 0.90 }),
    tinRoof: new THREE.MeshStandardMaterial({ color: 0x3b4852, metalness: 0.52, roughness: 0.52 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x828a94, roughness: 0.88 }),
    tireRed: new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.78 }),
    tireWhite: new THREE.MeshStandardMaterial({ color: 0xe8edf3, roughness: 0.74 }),
    orangeMirror: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34 }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.08 }),
    chevronMat: new THREE.MeshStandardMaterial({ map: tex.chevronTex, roughness: 0.40 }),
    startBanner: new THREE.MeshStandardMaterial({ map: tex.startBannerTex, roughness: 0.36 }),
    pitSign: new THREE.MeshStandardMaterial({ map: tex.pitSignTex, roughness: 0.42 }),
    startGrid: new THREE.MeshBasicMaterial({ map: tex.startGridTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xffd27a }),
    roadPool: new THREE.MeshBasicMaterial({
      map: tex.glowTex, color: 0xffaa3b, transparent: true, opacity: 0.06,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    jumpDebug: new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.52, side: THREE.DoubleSide })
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

  // Main 7-Column Narrow 6.4m Bumpy Gunsai Tarmac Ribbon (with subtle realistic mountain road crown!)
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.025, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.042, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.050, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.042, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.025, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
  ], mats.asphalt, 1 / 12);

  // Painted Red & White Raised Concrete Apex Curbs on Tight Corners & Chicanes!
  buildRibbon([
    () => ({ lat:  hw - 0.04, dy: 0.015, u: 0 }),
    () => ({ lat:  hw + 0.42, dy: 0.068, u: 0.65 }),
    () => ({ lat:  hw + 0.68, dy: 0.025, u: 1 })
  ], mats.curb, 1 / 4.2, (s) => s.curbLeft > 0.35);

  buildRibbon([
    () => ({ lat: -hw - 0.68, dy: 0.025, u: 1 }),
    () => ({ lat: -hw - 0.42, dy: 0.068, u: 0.65 }),
    () => ({ lat: -hw + 0.04, dy: 0.015, u: 0 })
  ], mats.curb, 1 / 4.2, (s) => s.curbRight > 0.35);

  // Sloped Mossy Forest Verge Skirts grounding the narrow course cleanly into steep woods!
  buildRibbon([
    () => ({ lat: -hw - shw - 2.6, dy: -5.4, u: 0.0 }),
    () => ({ lat: -hw - shw * 0.5, dy:  0.04, u: 0.65 }),
    () => ({ lat: -hw,             dy:  0.00, u: 1.0 })
  ], mats.verge, 1 / 10);

  buildRibbon([
    () => ({ lat: hw,             dy:  0.00, u: 1.0 }),
    () => ({ lat: hw + shw * 0.5, dy:  0.04, u: 0.65 }),
    () => ({ lat: hw + shw + 2.6, dy: -5.4, u: 0.0 })
  ], mats.verge, 1 / 10);

  // Toggleable Jump Crest & Curbing Inspection Overlay
  const zoneDebugGroup = new THREE.Group();
  zoneDebugGroup.visible = false;
  group.add(zoneDebugGroup);
  const dbgJ = buildRibbon([
    () => ({ lat: -hw, dy: 0.16, u: 0 }),
    () => ({ lat:  hw, dy: 0.16, u: 1 })
  ], mats.jumpDebug, 1 / 10, (s) => s.jump > 0.35 || Math.abs(s.curvature) > 0.019);
  if (dbgJ) { group.remove(dbgJ); zoneDebugGroup.add(dbgJ); }

  // -----------------------------------------------------------------------
  // B. HIGH-RES 7.5m ±86m CULLED MINAKAMI FORESTED RAVINE TERRAIN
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
            const w = 1.0 / (d2 + 18.0);
            wSum += w;
            ySum += w * (s.pos.y - 0.45);
          }
        }
      }
    }

    if (!nearest) return { active: false, y: 0, dist: Infinity };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 18, dist: dMin };

    const roadShelf = nearest.pos.y - 0.42;
    if (dMin < 5.6) return { active: true, y: roadShelf, dist: dMin };

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 5.6, 14.5);

    const hills = (noise2(wx * 0.028, wz * 0.028) - 0.45) * 16.5 + (noise2(wx * 0.078, wz * 0.078) - 0.48) * 4.2;
    const edgeDrop = -16.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.68, maxCorridorD), 1.6);

    let targetY = idwY + hills * tFromShelf + edgeDrop;
    // Flatten a clean paddock pad beside the Gunsai Pit Shed!
    const dPit = Math.hypot(wx - (sPit.pos.x + sPit.left.x * 11), wz - (sPit.pos.z + sPit.left.z * 11));
    if (dPit < 26) {
      const fl = 1 - THREE.MathUtils.smoothstep(dPit, 12, 26);
      targetY = THREE.MathUtils.lerp(targetY, sPit.pos.y - 0.32, fl);
    }

    return { active: true, y: THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf), dist: dMin };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightGunsaiTerrain() {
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
    const cForestMoss = new THREE.Color(0x1e381d);
    const cFernGreen  = new THREE.Color(0x3a6128);
    const cLoam       = new THREE.Color(0x4b4232);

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

        const fernN = noise2(x * 0.044, z * 0.044);
        tmpC.copy(cForestMoss).lerp(cFernGreen, THREE.MathUtils.smoothstep(fernN, 0.25, 0.75));
        tmpC.lerp(cLoam, THREE.MathUtils.smoothstep(slope, 0.40, 0.92) * 0.85);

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
      vertexColors: true, roughness: 0.94, metalness: 0.02, flatShading: true
    }));
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  })();

  // -----------------------------------------------------------------------
  // C. 4-LAYER CLAUSTROPHOBIC OVERHANGING GUNSAI FOREST FLORA:
  //    Layer 1: Tall Japanese Sugi Cedars (1,050 trees)
  //    Layer 2: Broad Overhanging Beech & Mountain Maple Canopy Tunnel (580 trees!)
  //    Layer 3: Dense Roadside Kumazasa Bamboo-Grass & Ferns (1,100 tufts!)
  //    Layer 4: Mossy Gunma Volcanic Rocks (220!)
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();

  (function buildGunsaiFourLayerFlora() {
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
    const c1 = new THREE.ConeGeometry(2.3, 4.0, 7); c1.translate(0, 4.2, 0);
    const c2 = new THREE.ConeGeometry(1.8, 3.6, 7); c2.translate(0, 6.8, 0);
    const c3 = new THREE.ConeGeometry(1.25, 3.2, 7); c3.translate(0, 9.2, 0);
    const c4 = new THREE.ConeGeometry(0.75, 2.4, 7); c4.translate(0, 11.1, 0);
    const cedarGeo = mergeGeos([c1, c2, c3, c4]);
    const cedarTrunkGeo = new THREE.CylinderGeometry(0.19, 0.34, 3.8, 6); cedarTrunkGeo.translate(0, 1.9, 0);

    // 2. Broad Overhanging Japanese Beech / Maple Tree (leans subtly over the narrow 6.4m road!)
    const bt1 = new THREE.CylinderGeometry(0.15, 0.28, 4.8, 6); bt1.rotateZ(0.12); bt1.translate(-0.2, 2.3, 0);
    const bt2 = new THREE.CylinderGeometry(0.08, 0.14, 3.2, 5); bt2.rotateZ(-0.52); bt2.translate(0.9, 5.0, 0.1);
    const beechTrunkGeo = mergeGeos([bt1, bt2]);
    const bf1 = new THREE.DodecahedronGeometry(2.5, 0); bf1.translate(0.4, 6.6, 0.0);
    const bf2 = new THREE.DodecahedronGeometry(2.0, 0); bf2.translate(2.0, 6.3, 0.4);
    const bf3 = new THREE.DodecahedronGeometry(1.9, 0); bf3.translate(-1.1, 5.8, -0.4);
    const beechFolGeo = mergeGeos([bf1, bf2, bf3]);

    // 3. Roadside Kumazasa Bamboo-Grass & Mountain Fern Cluster
    const f1 = new THREE.ConeGeometry(0.32, 0.72, 4); f1.rotateZ(0.28); f1.translate(0.12, 0.32, 0);
    const f2 = new THREE.ConeGeometry(0.30, 0.66, 4); f2.rotateZ(-0.30); f2.translate(-0.12, 0.30, 0.08);
    const f3 = new THREE.ConeGeometry(0.28, 0.62, 4); f3.rotateX(0.26); f3.translate(0, 0.28, -0.10);
    const fernGeo = mergeGeos([f1, f2, f3]);

    const cedars = [], beeches = [], ferns = [], rocks = [];
    let pSeed = 3671;
    const prand = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };

    // Tight Overhanging Canopy Tunnel Trees hugging just 5.8m–9.5m off the narrow road!
    for (let i = 10; i < nSamples - 12; i += 4) {
      const s = samples[i];
      if (Math.hypot(s.pos.x - sPit.pos.x, s.pos.z - sPit.pos.z) < 34) continue;
      [-1, 1].forEach((side) => {
        if (prand() < 0.62 && beeches.length < 580) {
          const lat = side * (hw + shw + 1.8 + prand() * 2.2);
          const bx = s.pos.x + s.left.x * lat, bz = s.pos.z + s.left.z * lat;
          const tr = evaluateCorridorTerrain(bx, bz);
          if (tr.active && tr.dist > hw + shw + 1.1) {
            const inwardYaw = s.yaw + (side > 0 ? Math.PI : 0) + (prand() - 0.5) * 0.4;
            beeches.push({ x: bx, y: tr.y - 0.4, z: bz, sc: 0.85 + prand() * 0.42, ry: inwardYaw, shade: prand() });
          }
        }
      });
    }

    // Dense Sugi Cedar & Beech Forest filling the ±56m canyon!
    for (let i = 0; i < 5400 && (cedars.length + beeches.length) < 1630; i++) {
      const s = samples[Math.floor(prand() * nSamples)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 8.2 + Math.pow(prand(), 1.2) * 48.0;
      const tx = s.pos.x + s.left.x * side * off + (prand() - 0.5) * 9;
      const tz = s.pos.z + s.left.z * side * off + (prand() - 0.5) * 9;

      if (Math.hypot(tx - (sPit.pos.x + sPit.left.x * 11), tz - (sPit.pos.z + sPit.left.z * 11)) < 26) continue;
      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.dist < 7.2) continue;

      const item = { x: tx, y: tr.y - 0.5, z: tz, sc: 0.72 + prand() * 0.72, ry: prand() * Math.PI * 2, shade: prand() };
      if (prand() < 0.25 && beeches.length < 580) beeches.push(item); else cedars.push(item);
    }

    // Dense Roadside Kumazasa Bamboo-Grass & Ferns hugging zero-runoff verges!
    for (let i = 0; i < nSamples; i++) {
      const s = samples[i];
      [-1, 1].forEach((side) => {
        if (ferns.length < 1100) {
          const lat = side * (hw + 0.85 + prand() * 4.8);
          const fx = s.pos.x + s.left.x * lat + (prand() - 0.5) * 1.8;
          const fz = s.pos.z + s.left.z * lat + (prand() - 0.5) * 1.8;
          const tr = evaluateCorridorTerrain(fx, fz);
          if (tr.active && tr.dist > hw + 0.55) {
            ferns.push({ x: fx, y: tr.y - 0.05, z: fz, sc: 0.75 + prand() * 0.75, ry: prand() * Math.PI * 2, shade: prand() });
          }
        }
      });
    }

    // Mossy Volcanic Boulders
    for (let i = 0; i < 800 && rocks.length < 220; i++) {
      const s = samples[Math.floor(prand() * nSamples)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 6.2 + prand() * 32.0;
      const rx = s.pos.x + s.left.x * side * off, rz = s.pos.z + s.left.z * side * off;
      const tr = evaluateCorridorTerrain(rx, rz);
      if (!tr.active || tr.dist < 5.8) continue;
      rocks.push({ x: rx, y: tr.y, z: rz, sx: 0.7 + prand() * 1.8, sy: 0.4 + prand() * 1.1, sz: 0.7 + prand() * 1.7, ry: prand() * Math.PI * 2 });
    }

    const tmpC = new THREE.Color();
    const cTrI = new THREE.InstancedMesh(cedarTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x3e2d20, roughness: 0.95 }), cedars.length);
    const cFlI = new THREE.InstancedMesh(cedarGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), cedars.length);
    const cG1 = new THREE.Color(0x132b19), cG2 = new THREE.Color(0x234726);
    cedars.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.9 + t.shade * 0.28), t.sc); dummy.updateMatrix();
      cTrI.setMatrixAt(i, dummy.matrix); cFlI.setMatrixAt(i, dummy.matrix);
      cFlI.setColorAt(i, tmpC.copy(cG1).lerp(cG2, t.shade));
    });
    if (cFlI.instanceColor) cFlI.instanceColor.needsUpdate = true;

    const bTrI = new THREE.InstancedMesh(beechTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x4b4238, roughness: 0.92 }), beeches.length);
    const bFlI = new THREE.InstancedMesh(beechFolGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true }), beeches.length);
    const bCols = [0x2b5926, 0x3d722c, 0x548c32, 0x457a29].map((h) => new THREE.Color(h));
    beeches.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc, t.sc); dummy.updateMatrix();
      bTrI.setMatrixAt(i, dummy.matrix); bFlI.setMatrixAt(i, dummy.matrix);
      bFlI.setColorAt(i, bCols[Math.floor(t.shade * bCols.length) % bCols.length]);
    });
    if (bFlI.instanceColor) bFlI.instanceColor.needsUpdate = true;

    const fernI = new THREE.InstancedMesh(fernGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.90, flatShading: true }), ferns.length);
    const fG1 = new THREE.Color(0x2d5220), fG2 = new THREE.Color(0x5b8230);
    ferns.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z); dummy.rotation.set(0, f.ry, 0);
      dummy.scale.set(f.sc, f.sc, f.sc); dummy.updateMatrix();
      fernI.setMatrixAt(i, dummy.matrix);
      fernI.setColorAt(i, tmpC.copy(fG1).lerp(fG2, f.shade));
    });
    if (fernI.instanceColor) fernI.instanceColor.needsUpdate = true;

    const rockI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0x545958, roughness: 0.92, flatShading: true }), rocks.length);
    rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.sy * 0.3, r.z); dummy.rotation.set(i * 0.3, r.ry, i * 0.2);
      dummy.scale.set(r.sx, r.sy, r.sz); dummy.updateMatrix();
      rockI.setMatrixAt(i, dummy.matrix);
    });

    group.add(cTrI, cFlI, bTrI, bFlI, fernI, rockI);
  })();

  // -----------------------------------------------------------------------
  // D. CONTINUOUS W-BEAM GUARDRAILS, TIRE BARRIERS, CONVEX MIRRORS & LAMPS
  // -----------------------------------------------------------------------
  const nightGlows = [];

  (function buildGunsaiSafetyHardware() {
    const railPos = [], railIdx = [];
    const postMats = [], chevMats = [], mirrorSpots = [], tireRedMats = [], tireWhtMats = [];
    const wProf = [[0.00, 0.42], [-0.07, 0.49], [-0.01, 0.58], [-0.07, 0.67], [0.00, 0.74]];

    [-1, 1].forEach((side) => {
      const baseLat = side * (hw + shw * 0.55);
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
            dummy.position.copy(roadPoint(s, baseLat + side * 0.06, 0.35));
            dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            postMats.push(dummy.matrix.clone());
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
        const inPitLane = side > 0 && (s.s < 42 || s.s > totalLength - 32);
        if (!inPitLane) run.push(s); else flushRun();
      }
      flushRun();
    });

    let lastMirS = -80;
    for (let i = 4; i < nSamples - 4; i++) {
      const s = samples[i], absK = Math.abs(s.curvature);
      const outerSide = s.curvature >= 0 ? -1 : 1;

      if (absK > 0.017 && i % 4 === 0) {
        dummy.position.copy(roadPoint(s, outerSide * (hw + shw + 0.32), 1.45));
        dummy.rotation.set(0, s.yaw + Math.PI - outerSide * 0.28, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chevMats.push(dummy.matrix.clone());

        // Stacked Red/White Safety Tires cushioning outer guardrail on heavy hairpins!
        for (let row = 0; row < 3; row++) {
          dummy.position.copy(roadPoint(s, outerSide * (hw + 0.35), 0.12 + row * 0.23));
          dummy.rotation.set(Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          if ((i + row) % 2 === 0) tireRedMats.push(dummy.matrix.clone()); else tireWhtMats.push(dummy.matrix.clone());
        }
      }

      if (absK > 0.022 && s.s - lastMirS > 95) {
        mirrorSpots.push({ s, side: outerSide });
        lastMirS = s.s;
      }
    }

    if (railIdx.length) {
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(railPos, 3));
      rg.setIndex(railIdx); rg.computeVertexNormals();
      const rm = new THREE.Mesh(rg, mats.steelRail); rm.castShadow = true; rm.receiveShadow = true; group.add(rm);
    }
    if (postMats.length) {
      const pI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.055, 0.80, 6), mats.darkSteel, postMats.length);
      postMats.forEach((m, i) => pI.setMatrixAt(i, m)); group.add(pI);
    }
    if (chevMats.length) {
      const cI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.68, 0.06), mats.chevronMat, chevMats.length);
      const cpI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.045, 1.45, 6), mats.darkSteel, chevMats.length);
      chevMats.forEach((m, i) => { cI.setMatrixAt(i, m); const pm = m.clone(); pm.elements[13] -= 0.72; cpI.setMatrixAt(i, pm); });
      group.add(cI, cpI);
    }
    const tGeo = new THREE.TorusGeometry(0.28, 0.11, 8, 14);
    if (tireRedMats.length) { const iM = new THREE.InstancedMesh(tGeo, mats.tireRed, tireRedMats.length); tireRedMats.forEach((m, i) => iM.setMatrixAt(i, m)); group.add(iM); }
    if (tireWhtMats.length) { const iM = new THREE.InstancedMesh(tGeo, mats.tireWhite, tireWhtMats.length); tireWhtMats.forEach((m, i) => iM.setMatrixAt(i, m)); group.add(iM); }

    if (mirrorSpots.length) {
      const mPole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 8), mats.orangeMirror, mirrorSpots.length);
      const mHood = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 16), mats.orangeMirror, mirrorSpots.length);
      const mFace = new THREE.InstancedMesh(new THREE.CircleGeometry(0.42, 16), mats.mirrorGlass, mirrorSpots.length);
      mirrorSpots.forEach(({ s, side }, i) => {
        const mp = roadPoint(s, side * (hw + shw + 0.55), 0);
        dummy.position.set(mp.x, mp.y + 1.7, mp.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        mPole.setMatrixAt(i, dummy.matrix);
        dummy.position.set(mp.x, mp.y + 3.05, mp.z); dummy.rotation.set(Math.PI / 2, 0, -(s.yaw + Math.PI)); dummy.updateMatrix();
        mHood.setMatrixAt(i, dummy.matrix);
        dummy.position.copy(roadPoint(s, side * (hw + shw + 0.44), 3.05)); dummy.rotation.set(0, s.yaw + Math.PI - side * 0.35, 0); dummy.updateMatrix();
        mFace.setMatrixAt(i, dummy.matrix);
      });
      group.add(mPole, mHood, mFace);
    }
  })();

  // -----------------------------------------------------------------------
  // E. SIGNATURE GUNSAI LANDMARKS:
  //    Rustic Timber Pit Shed, Hot Version Start/Finish Arch & Touge Paddock!
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  (function buildGunsaiPitAndPaddock() {
    const pg = new THREE.Group();
    pg.position.copy(sPit.pos); pg.rotation.y = sPit.yaw;
    landmarks.add(pg);

    // Checkered Start/Finish Line painted on Pit Straight
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.8), mats.startGrid);
    grid.rotation.x = -Math.PI / 2; grid.position.set(0, 0.06, 0); pg.add(grid);

    // Hot Version Touge Showdown Start / Finish Overhead Truss Arch
    [-4.6, 4.6].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 6.2, 10), mats.darkSteel);
      post.position.set(px, 3.1, 0); post.castShadow = true; pg.add(post);
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.85, 0.18), [
      mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.startBanner, mats.startBanner
    ]);
    board.position.set(0, 5.8, 0); board.castShadow = true; pg.add(board);

    // Paved Paddock Apron & Rustic Wooden/Tin Gunma Cycle Sports Center Pit Shed (+X Left Side!)
    const pad = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.65, 38.0), mats.concrete);
    pad.position.set(11.4, -0.32, 2.0); pad.receiveShadow = true; pg.add(pad);

    const shed = new THREE.Group();
    shed.position.set(13.5, 0, -2.0);
    pg.add(shed);
    // Open-bay timber posts + back timber wall + pitched corrugated tin roof!
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 18.0), mats.woodTimber);
    backWall.position.set(3.2, 1.8, 0); backWall.castShadow = true; shed.add(backWall);
    [-8.8, -3.0, 3.0, 8.8].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), mats.woodTimber);
      post.position.set(-2.6, 1.9, pz); post.castShadow = true; shed.add(post);
    });
    const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 19.2), mats.tinRoof);
    shedRoof.position.set(0.3, 3.85, 0); shedRoof.rotation.z = -0.10; shedRoof.castShadow = true; shed.add(shedRoof);
    // Illuminated "GUNSAI PIT · 魔王決定戦" Fascia Sign facing the track!
    const pitBoard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 6.2), [
      mats.darkSteel, mats.pitSign, mats.darkSteel, mats.darkSteel, mats.darkSteel, mats.darkSteel
    ]);
    pitBoard.position.set(-2.78, 3.55, 0); shed.add(pitBoard);

    // Warm Pit Bay Floodlight Pools (shine vividly in Midnight Attack mode!)
    [-5.5, 0, 5.5].forEach((pz) => {
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.10, 0.65), mats.lampGlow);
      bulb.position.set(-1.5, 3.55, pz); shed.add(bulb);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), mats.roadPool);
      pool.rotation.x = -Math.PI / 2; pool.position.set(-1.5, 0.04, pz); shed.add(pool);
      nightGlows.push(pool);
    });

    // 2-Story Wooden Timekeeper Tower beside Pit Exit
    const tower = new THREE.Group();
    tower.position.set(11.5, 0, 12.5);
    pg.add(tower);
    const tBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.4, 4.2), mats.woodTimber); tBase.position.y = 2.7; tBase.castShadow = true; tower.add(tBase);
    const tRoof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.30, 5.0), mats.tinRoof); tRoof.position.y = 5.55; tower.add(tRoof);

    // 3 Parked Touge Showdown Paddock Cars sitting inside the Pit Shed!
    [0xfacc15, 0xc8102e, 0x0b3c8c].forEach((hex, ci) => {
      const pCar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.15, 4.15), new THREE.MeshPhysicalMaterial({ color: hex, clearcoat: 0.9, roughness: 0.24 }));
      pCar.position.set(0.2, 0.62, -6.0 + ci * 6.0);
      pCar.rotation.y = Math.PI * 0.45; pCar.castShadow = true;
      shed.add(pCar);
    });
  })();

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED TOUGE SHOWDOWN PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,               severity: 6, dir: 'STRAIGHT',      label: 'Pit Shed Start/Finish · Launch Into Forest Canopy!' },
    { sMeters: sForestS.s - 75, severity: 3, dir: 'LEFT',          label: 'Dappled Forest S-Bends · Use Red/White Apex Curbs!' },
    { sMeters: sJump.s - 105,   severity: 6, dir: 'CREST',         label: 'FLAT OUT · FAMOUS BACK-STRAIGHT JUMP CREST!!' },
    { sMeters: sRavine.s - 95,  severity: 1, dir: 'HAIRPIN_LEFT',  label: 'BRAKE HARD · Plunging Downhill Ravine Hairpin!' },
    { sMeters: sChicane.s - 80, severity: 2, dir: 'RIGHT',         label: 'Narrow Forest Chicane · Zero Runoff · Watch Guardrail!' },
    { sMeters: totalLength - 130,severity: 4, dir: 'LEFT',         label: 'Final Sweeper → Cross Pit Shed Line for Next Lap!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Circuit Start` }];
    let lastS = 0;
    for (let i = 8; i < nSamples - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (s.jump > 0.4 && s.s - lastS > 80) {
        notes.push({ sMeters: Math.max(0, s.s - 50), severity: 6, dir: 'CREST', label: 'BLIND JUMP CREST!' });
        lastS = s.s;
      } else if (k > 0.015 && s.s - lastS > 95) {
        const dir = s.curvature > 0 ? 'LEFT' : 'RIGHT';
        notes.push({ sMeters: Math.max(0, s.s - 45), severity: k > 0.025 ? 1 : 3, dir, label: `${dir} Apex · Watch Curbing` });
        lastS = s.s;
      }
    }
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + shw + 1.4) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.050 * (1 - (lat / hw) ** 2);
    return sample.pos.y + bankY + 0.05;
  }

  function sampleSurface(x, z) {
    const { dist } = findNearestSample(x, z, 2);
    return { surfaceId: dist > hw + 0.65 ? 'gravel' : 'tarmac' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const limit = hw + shw * 0.52;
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
    const nextCorner = pacenotes.find((p) => p.sMeters > sample.s - 20) || pacenotes[0];
    return {
      sMeters: sample.s, totalLength, progress01: THREE.MathUtils.clamp(sample.s / totalLength, 0, 1),
      lateralOffset: lat, headingYaw: sample.yaw, nextCorner, loop: isLoop
    };
  }

  function sampleAtS(sMeters) {
    const sWrapped = isLoop ? ((sMeters % totalLength) + totalLength) % totalLength : THREE.MathUtils.clamp(sMeters, 0, totalLength);
    const idx = Math.min(samples.length - 2, Math.max(0, Math.floor((sWrapped / totalLength) * (samples.length - 1))));
    const s0 = samples[idx], s1 = samples[idx + 1];
    const frac = THREE.MathUtils.clamp((sWrapped - s0.s) / Math.max(0.001, s1.s - s0.s), 0, 1);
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
      jump: THREE.MathUtils.lerp(s0.jump, s1.jump, frac),
      s: sWrapped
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
    group, samples, totalLength, finishLineS: totalLength, loop: isLoop, pacenotes,
    minEle: projected.minEle, maxEle: projected.maxEle, elevSpan: projected.elevSpan,
    bounds: { minX, maxX, minZ, maxZ }, terrainCullPct,
    landmarksRef: { pit: sPit, forestS: sForestS, jump: sJump, ravine: sRavine, chicane: sChicane },
    spawns: {
      start:  { x: sPit.pos.x, y: sPit.pos.y, z: sPit.pos.z, yaw: sPit.yaw },
      finish: { x: sPit.pos.x, y: sPit.pos.y, z: sPit.pos.z, yaw: sPit.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, dispose,
    setZoneDebug(on) { zoneDebugGroup.visible = on; },
    setNightLighting(nf) {
      nightGlows.forEach((p) => { p.material.opacity = 0.04 + 0.42 * nf; });
    },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.asphalt.wireframe = on;
      mats.verge.wireframe = on;
    }
  };
}

export function buildGunsaiStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Gunsai Touge · 群馬サイクル',
        subtitle: 'Closed Circuit · Narrow 6.4m Forest Tarmac + Jump Crest',
        gpsPoints: GUNSAI_TOUGE_LOOP_GPS,
    loop: true,
        isCustom: false,
      };
  const sharedTex = createGunsaiTextures();
  const built = buildGunsaiFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'gunsai',
    name: custom ? trackDef.title : 'Gunsai Touge (Closed Loop)',
    loop: !!trackDef.loop || true,
    defaultNight: custom ? false : false,
  });
}
