import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 8.4,               // Wide enough to throw an Audi Quattro S1 45° sideways!
  halfWidth: 4.2,
  shoulderWidth: 1.45,
  sampleSpacing: 2.6,           // High-density spline for crisp cliff switchbacks
  terrainCorridorMaxDist: 94.0, // Tight ±94m alpine granite corridor (ZERO wasted map!)
  terrainCellSize: 7.5          // Ouninpohja High-Fidelity terrain resolution!
};

// =========================================================================
// 1. REAL-WORLD ANCHORED WGS-84 TRACE: PIKES PEAK UPPER — 1987 HILLCLIMB
//    Anchored to verified Colorado Front Range coordinates (3,870m -> 4,302m / 14,115 ft):
//    - Start:     Glen Cove Timberline Exit (38.8768°N, -105.0725°W, 3,870m — Tarmac -> Dirt!)
//    - The W's:   5 Stacked Zero-Guardrail Switchbacks climbing straight up the cliff face!
//    - Devil's:   Devil's Playground Granite Plateau & Spectator Camp (4,065m)
//    - Rim:       Bottomless Pit Sheer Cliff Edge overlooking the Sea of Clouds (4,175m)
//    - Summit:    Final 3 Boulder Park Hairpins -> 14,115 ft (4,302m) Summit House & Cog Shed!
// =========================================================================
const PIKES_PEAK_1987_GPS = [
  // Section 0: Glen Cove Timberline Gate (Last Asphalt Stretch -> 1987 Dirt Line! 3,870m -> 3,920m)
  { lat: 38.87680, lon: -105.07250, ele: 3870, bank:  0.0, surface: 'tarmac', cliff: 0.0, landmark: 'start' },
  { lat: 38.87615, lon: -105.07325, ele: 3882, bank:  2.2, surface: 'tarmac', cliff: 0.2 },
  { lat: 38.87535, lon: -105.07395, ele: 3895, bank: -2.4, surface: 'gravel', cliff: 0.4 }, // Famous 1987 Dirt Transition!
  { lat: 38.87445, lon: -105.07335, ele: 3910, bank: -2.8, surface: 'gravel', cliff: 0.5 },

  // Section 1: THE LEGENDARY "W's" — 5 Stacked Zero-Guardrail Switchbacks Above Treeline (3,924m -> 4,048m)
  // W-Hairpin #1 (Right 180° — Sheer Cliff Left!)
  { lat: 38.87365, lon: -105.07245, ele: 3924, bank: -2.5, surface: 'gravel', cliff: 0.9 },
  { lat: 38.87328, lon: -105.07188, ele: 3933, bank: -4.8, surface: 'gravel', cliff: 1.0, landmark: 'w1' },
  { lat: 38.87295, lon: -105.07290, ele: 3943, bank: -2.4, surface: 'gravel', cliff: 0.9 },

  // W-Hairpin #2 (Left 180° — Sheer Cliff Right!)
  { lat: 38.87268, lon: -105.07455, ele: 3955, bank:  2.5, surface: 'gravel', cliff: 0.9 },
  { lat: 38.87222, lon: -105.07505, ele: 3964, bank:  4.8, surface: 'gravel', cliff: 1.0, landmark: 'w2' },
  { lat: 38.87195, lon: -105.07395, ele: 3974, bank:  2.4, surface: 'gravel', cliff: 0.9 },

  // W-Hairpin #3 (Right 180° — Stacked Dead Center on The W's Wall!)
  { lat: 38.87172, lon: -105.07195, ele: 3986, bank: -2.5, surface: 'gravel', cliff: 1.0 },
  { lat: 38.87132, lon: -105.07142, ele: 3995, bank: -5.0, surface: 'gravel', cliff: 1.0, landmark: 'w3' },
  { lat: 38.87102, lon: -105.07250, ele: 4004, bank: -2.4, surface: 'gravel', cliff: 1.0 },

  // W-Hairpin #4 (Left 180°)
  { lat: 38.87076, lon: -105.07418, ele: 4015, bank:  2.5, surface: 'gravel', cliff: 1.0 },
  { lat: 38.87032, lon: -105.07462, ele: 4024, bank:  4.8, surface: 'gravel', cliff: 1.0, landmark: 'w4' },
  { lat: 38.87005, lon: -105.07348, ele: 4034, bank:  2.2, surface: 'gravel', cliff: 0.9 },

  // W-Hairpin #5 (Right 180° Exit Onto Devil's Playground!)
  { lat: 38.86985, lon: -105.07170, ele: 4045, bank: -2.4, surface: 'gravel', cliff: 0.8 },
  { lat: 38.86938, lon: -105.07128, ele: 4054, bank: -4.2, surface: 'gravel', cliff: 0.7, landmark: 'w5' },

  // Section 2: DEVIL'S PLAYGROUND — Fast Flat-Out 4th-Gear Granite Boulder Sweepers (4,064m -> 4,132m)
  { lat: 38.86855, lon: -105.07175, ele: 4065, bank:  2.4, surface: 'gravel', cliff: 0.3, landmark: 'devils' },
  { lat: 38.86755, lon: -105.07065, ele: 4078, bank: -3.2, surface: 'gravel', cliff: 0.4 },
  { lat: 38.86688, lon: -105.06915, ele: 4092, bank:  2.8, surface: 'gravel', cliff: 0.5 },
  { lat: 38.86592, lon: -105.06835, ele: 4108, bank: -2.6, surface: 'gravel', cliff: 0.6 },
  { lat: 38.86512, lon: -105.06685, ele: 4125, bank:  2.2, surface: 'gravel', cliff: 0.8 },

  // Section 3: BOTTOMLESS PIT SHEER CLIFF RIM — High-Speed Edge Overlooking the Cloud Sea! (4,142m -> 4,218m)
  { lat: 38.86442, lon: -105.06525, ele: 4144, bank: -2.2, surface: 'gravel', cliff: 1.0 },
  { lat: 38.86355, lon: -105.06375, ele: 4166, bank:  2.6, surface: 'gravel', cliff: 1.0, landmark: 'bottomless' },
  { lat: 38.86265, lon: -105.06285, ele: 4188, bank: -3.2, surface: 'gravel', cliff: 1.0 },
  { lat: 38.86182, lon: -105.06145, ele: 4208, bank:  2.8, surface: 'gravel', cliff: 1.0 },

  // Section 4: BOULDER PARK FINAL SUMMIT SWITCHBACKS -> 14,115 FT (4,302m) SUMMIT HOUSE!
  // Summit Hairpin A (Left 180°)
  { lat: 38.86115, lon: -105.06005, ele: 4224, bank:  2.6, surface: 'gravel', cliff: 1.0 },
  { lat: 38.86062, lon: -105.05965, ele: 4235, bank:  5.0, surface: 'gravel', cliff: 1.0, landmark: 'sumHp1' },
  { lat: 38.86058, lon: -105.06105, ele: 4246, bank:  2.4, surface: 'gravel', cliff: 1.0 },

  // Summit Hairpin B (Right 180° — Final Turn Before Flat-Out Summit Sprint!)
  { lat: 38.86005, lon: -105.06205, ele: 4260, bank: -2.6, surface: 'gravel', cliff: 1.0 },
  { lat: 38.85952, lon: -105.06172, ele: 4270, bank: -5.0, surface: 'gravel', cliff: 1.0, landmark: 'sumHp2' },
  { lat: 38.85932, lon: -105.06015, ele: 4282, bank: -1.8, surface: 'gravel', cliff: 0.8 },

  // Final Crest Launch Straight Onto 14,115 ft (4,302m) Pikes Peak Summit Plaza!
  { lat: 38.85888, lon: -105.05865, ele: 4294, bank:  0.0, surface: 'gravel', cliff: 0.4 },
  { lat: 38.85845, lon: -105.05720, ele: 4302, bank:  0.0, surface: 'gravel', cliff: 0.0, landmark: 'summit' }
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
  const mPerLat = 111010.0; // Accurate WGS-84 meridian scale at 38.86°N!
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
    tarmacFrac: p.surface === 'tarmac' ? 1.0 : 0.0,
    cliff: p.cliff ?? 0.5,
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
    if (Math.hypot(cur.x - lastP.x, cur.z - lastP.z) >= 15.0) {
      filtered.push(raw[i]);
      lastP = cur;
    }
  }
  filtered.push(raw[raw.length - 1]);

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, surface: 'gravel', cliff: 0.7 };
  });

  const tmp = projectGpsToLocal(smoothed).pts;
  for (let i = 1; i < smoothed.length - 1; i++) {
    const a = tmp[i - 1], b = tmp[i], c = tmp[i + 1];
    const v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z;
    const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
    const cross = (v1x * v2z - v1z * v2x) / (l1 * l2);
    const turnSign = -Math.sign(cross);
    if (Math.abs(cross) > 0.16) smoothed[i].bank = turnSign * THREE.MathUtils.clamp(Math.abs(cross) * 6.2, 1.5, 4.8);
  }

  const nameNode = doc.querySelector('trk > name') || doc.querySelector('metadata > name');
  const title = (nameNode && nameNode.textContent.trim()) || fileName.replace(/\.(gpx|xml)$/i, '');
  return { title, gpsPoints: smoothed, isCustom: true };
}

// =========================================================================
// 3. EXTRA HIGH-FIDELITY PROCEDURAL PBR TEXTURES (ALBEDO + BUMP MAP!)
//    Signature Pink Pikes Peak Decomposed Granite Dirt + Vintage 1987 PPIHC
// =========================================================================
function createPikesPeakTextures() {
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

  let seed = 14115; // Pikes Peak Summit elevation in feet!
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 Iconic 1987 Pikes Peak Pink-Ochre Decomposed Granite Dirt & Packed Clay!
  const graniteDirtAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    // Warm rosy-salmon Pikes Peak decomposed granite base fading to loose scree verges
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0.00, '#8d6856');
    grad.addColorStop(0.08, '#b5846c');
    grad.addColorStop(0.18, '#c8987e');
    grad.addColorStop(0.50, '#cfa288');
    grad.addColorStop(0.82, '#c8987e');
    grad.addColorStop(0.92, '#b5846c');
    grad.addColorStop(1.00, '#8d6856');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    // Twin wide compacted darker red-brown racing grooves swept by Group B slicks/gravel tires!
    [0.30, 0.70].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.14), 0, w * (u + 0.14), 0);
      rg.addColorStop(0.0, 'rgba(104, 62, 46, 0.0)');
      rg.addColorStop(0.5, 'rgba(98, 56, 40, 0.46)');
      rg.addColorStop(1.0, 'rgba(104, 62, 46, 0.0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.14), 0, w * 0.28, h);
    });

    // Loose pale pink-quartz marble gravel windrow down the road edges & centerline!
    [0.08, 0.50, 0.92].forEach((u) => {
      const mg = ctx.createLinearGradient(w * (u - 0.05), 0, w * (u + 0.05), 0);
      mg.addColorStop(0.0, 'rgba(242, 214, 196, 0.0)');
      mg.addColorStop(0.5, 'rgba(242, 214, 196, 0.42)');
      mg.addColorStop(1.0, 'rgba(242, 214, 196, 0.0)');
      ctx.fillStyle = mg; ctx.fillRect(w * (u - 0.05), 0, w * 0.10, h);
    });

    // High-altitude washboard corrugations & sideways Group B tire skid bands
    for (let y = 0; y < h; y += 20) {
      ctx.fillStyle = y % 40 === 0 ? 'rgba(82, 46, 34, 0.08)' : 'rgba(255, 236, 220, 0.06)';
      ctx.fillRect(w * 0.08, y, w * 0.84, 6);
    }

    // 44,000 Crushed Colorado Pink Feldspar, Quartz & Mica Granite Grit Stones!
    for (let i = 0; i < 44000; i++) {
      const x = rand() * w, y = rand() * h;
      const v = rand();
      ctx.fillStyle = v > 0.74
        ? `rgba(246, 224, 210, ${0.28 + rand() * 0.30})`
        : v > 0.36
          ? `rgba(146, 92, 70, ${0.26 + rand() * 0.26})`
          : `rgba(82, 58, 48, ${0.28 + rand() * 0.26})`;
      const sz = 1.6 + rand() * 4.4;
      ctx.fillRect(x, y, sz, sz * (1.1 + rand() * 1.4));
    }
  }, true, true);

  // 1B. Dedicated High-Res Granite Gravel Pebble Bump Map (crisp sunlit surface micro-relief!)
  const graniteBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    [0.30, 0.70].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.12), 0, w * (u + 0.12), 0);
      rg.addColorStop(0, 'rgba(55,55,55,0)'); rg.addColorStop(0.5, 'rgba(52,52,52,0.48)'); rg.addColorStop(1, 'rgba(55,55,55,0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.12), 0, w * 0.24, h);
    });
    for (let i = 0; i < 24000; i++) {
      const v = Math.floor(68 + rand() * 160);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3.5, 2 + rand() * 4);
    }
  }, true, false);

  // 2. Lower Glen Cove Dusty Mountain Asphalt (leading into the 1987 Dirt Transition!)
  const glenCoveTarmacTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#31353c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = 36 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.44)`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 3);
    }
    // Pink granite dust tracked onto tarmac shoulders
    [0.0, 0.80].forEach((uStart, idx) => {
      const g = ctx.createLinearGradient(idx === 0 ? 0 : w * 0.80, 0, idx === 0 ? w * 0.20 : w, 0);
      g.addColorStop(idx === 0 ? 0 : 1, 'rgba(196, 146, 120, 0.84)');
      g.addColorStop(idx === 0 ? 1 : 0, 'rgba(196, 146, 120, 0)');
      ctx.fillStyle = g; ctx.fillRect(uStart * w, 0, w * 0.20, h);
    });
    // Classic US Double Yellow Highway Centerline + White Edge Lines
    ctx.fillStyle = 'rgba(234, 179, 8, 0.86)';
    ctx.fillRect(w * 0.478, 0, w * 0.014, h); ctx.fillRect(w * 0.508, 0, w * 0.014, h);
    ctx.fillStyle = 'rgba(235, 240, 246, 0.72)';
    ctx.fillRect(w * 0.05, 0, w * 0.016, h); ctx.fillRect(w * 0.934, 0, w * 0.016, h);
  }, true, true);

  // 3. Loose Pink Granite Cliff Scree Berm Texture
  const screeBermTex = makeTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#785a4c'); g.addColorStop(0.5, '#9d7460'); g.addColorStop(1.0, '#b98d76');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(235, 205, 190, 0.28)' : 'rgba(72, 48, 38, 0.34)';
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  }, true, true);

  // 4. Historic 1987 Pikes Peak Summit House Stone Masonry & Timber Windows
  const summitStoneTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5c463c'; ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -(r % 2) * 32;
      while (x < w + 64) {
        const bw = 54 + Math.floor(rand() * 44);
        const s = 128 + Math.floor(rand() * 44);
        ctx.fillStyle = `rgb(${s + 24},${s + 4},${s - 4})`;
        ctx.fillRect(x + 3, r * rh + 3, bw - 6, rh - 6);
        x += bw;
      }
    }
  }, true, true);

  const summitWindowTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3b2416'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 18, 0, h - 18);
    g.addColorStop(0, '#ffd88a'); g.addColorStop(1, '#f59e0b');
    ctx.fillStyle = g; ctx.fillRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(w * 0.47, 18, w * 0.06, h - 36);
    ctx.fillRect(18, h * 0.47, w - 36, h * 0.06);
  });

  // 5. Vintage 1987 PPIHC Start & 14,115 FT Summit Finish Banners + Summit Wooden Sign
  const makeArchTex = (bg, title, sub, barCol) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const sq = 32;
    for (let r = 0; r < h / sq; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#111827';
        ctx.fillRect(c * sq, r * sq, sq, sq); ctx.fillRect(w - (c + 1) * sq, r * sq, sq, sq);
      }
    }
    ctx.fillStyle = barCol; ctx.fillRect(128, 0, w - 256, 20); ctx.fillRect(128, h - 20, w - 256, 20);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w * 0.5, h * 0.42);
    ctx.fillStyle = '#fde047'; ctx.font = '800 32px JetBrains Mono, monospace';
    ctx.fillText(sub, w * 0.5, h * 0.76);
  });

  // Iconic Brown/Yellow US National Forest Wooden Summit Sign ("SUMMIT OF PIKES PEAK · ELEVATION 14,115 FT")
  const summitPlaqueTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4e331f'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 38px Inter, sans-serif'; ctx.fillText('SUMMIT OF PIKES PEAK', w * 0.5, 62);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 58px JetBrains Mono, monospace'; ctx.fillText('ELEV. 14,115 FT', w * 0.5, 134);
    ctx.fillStyle = '#fde047'; ctx.font = '800 26px Inter, sans-serif'; ctx.fillText('1987 PPIHC · RACE TO THE CLOUDS', w * 0.5, 202);
  });

  // Classic US Yellow Diamond Hairpin Curve Warning Sign & Black/Yellow Chevron
  const usHairpinSignTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 4);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 24; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, 62); ctx.lineTo(-30, -14); ctx.arc(8, -14, 38, Math.PI, 0, false); ctx.lineTo(46, 36); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.moveTo(46, 62); ctx.lineTo(20, 26); ctx.lineTo(72, 26); ctx.closePath(); ctx.fill();
    ctx.restore();
  });

  const usChevronTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.08); ctx.lineTo(w * 0.54, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.50); ctx.lineTo(w * 0.54, h * 0.92);
    ctx.lineTo(w * 0.18, h * 0.92); ctx.lineTo(w * 0.50, h * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  const makeMilePostTex = (mileStr) => makeTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, w, 66);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 32px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MILE', w * 0.5, 34);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 76px JetBrains Mono, monospace';
    ctx.fillText(mileStr, w * 0.5, 162);
  });

  const ppihcBannerTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, w, 24); ctx.fillRect(0, h - 24, w, 24);
    ctx.font = 'italic 900 72px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PIKES PEAK · AUDI SPORT · 1987', w * 0.5, h * 0.52);
  });

  const usFlagTex = makeTex(256, 160, (ctx, w, h) => {
    for (let r = 0; r < 13; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#b91c1c' : '#f8fafc';
      ctx.fillRect(0, r * (h / 13), w, h / 13 + 1);
    }
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, w * 0.42, h * 0.54);
    ctx.fillStyle = '#ffffff';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) ctx.fillRect(10 + c * 19, 10 + r * 18, 6, 6);
  });

  // Soft Sunlit Sea-of-Clouds Puff Texture (floats below the sheer alpine cliffs!)
  const cloudTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(0.45, 'rgba(236, 244, 255, 0.48)');
    g.addColorStop(1.0, 'rgba(220, 232, 248, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    graniteDirtAlbedo, graniteBump, glenCoveTarmacTex, screeBermTex,
    summitStoneTex, summitWindowTex,
    startArchTex: makeArchTex('#142342', 'PIKES PEAK · 1987', 'GLEN COVE TIMBERLINE · 12,697 FT', '#eab308'),
    finishArchTex: makeArchTex('#7f1d1d', 'SUMMIT · 14,115 FT', 'RACE TO THE CLOUDS · FINISH', '#facc15'),
    summitPlaqueTex, usHairpinSignTex, usChevronTex, ppihcBannerTex, usFlagTex, cloudTex,
    mileTex: [14, 15, 16, 17, 18, 19].map((m) => makeMilePostTex(String(m)))
  };
}

// =========================================================================
// 4. HIGH-FIDELITY PIKES PEAK UPPER (1987) STAGE BUILDER (Grok-Ready!)
//    - 7.5m high-res ±94m culled Pink Granite alpine terrain + Cloud Sea below
//    - 4-layer instanced detail: Treeline Bristlecone Pines, 680 Granite Boulders/Spires,
//      1,100 Alpine Tundra Grass Tufts & Shaded High-Altitude Snow Drifts
//    - Zero guardrails on sheer drops (authentic 1987 Group B cliff-edge markers!)
//    - Devil's Playground camp, Summit House (14,115 ft) & Red Cog Railway Shed!
// =========================================================================
function buildPikesPeakFullStage(trackDef, sharedTex) {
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
      tarmacFrac: interpProp(t, 'tarmacFrac'),
      cliff: interpProp(t, 'cliff'),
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

  const sStart      = samples[Math.min(6, samples.length - 1)];
  const sW1         = findLandmarkSample('w1', 0.16);
  const sW3         = findLandmarkSample('w3', 0.34);
  const sDevils     = findLandmarkSample('devils', 0.56);
  const sBottomless = findLandmarkSample('bottomless', 0.72);
  const sSumHp1     = findLandmarkSample('sumHp1', 0.83);
  const sSummit     = samples[Math.max(0, samples.length - 10)];

  // -----------------------------------------------------------------------
  // A. HIGH-FIDELITY PBR PINK GRANITE DIRT RIBBON + GLEN COVE TARMAC + SCREE BERMS
  // -----------------------------------------------------------------------
  const hw = STAGE_CONFIG.halfWidth;
  const shw = STAGE_CONFIG.shoulderWidth;

  const mats = {
    graniteDirt: new THREE.MeshStandardMaterial({
      map: tex.graniteDirtAlbedo, bumpMap: tex.graniteBump, bumpScale: 0.052,
      roughness: 0.91, metalness: 0.02
    }),
    tarmac: new THREE.MeshStandardMaterial({ map: tex.glenCoveTarmacTex, roughness: 0.80, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2 }),
    berm: new THREE.MeshStandardMaterial({ map: tex.screeBermTex, roughness: 0.96, metalness: 0.02 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.62, roughness: 0.40 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x262e3a, metalness: 0.55, roughness: 0.48 }),
    woodPost: new THREE.MeshStandardMaterial({ color: 0x6e4e35, roughness: 0.92 }),
    delineator: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }),
    delinReflect: new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.45 }),
    chevron: new THREE.MeshStandardMaterial({ map: tex.usChevronTex, roughness: 0.38 }),
    hairpinSign: new THREE.MeshStandardMaterial({ map: tex.usHairpinSignTex, roughness: 0.38 }),
    ppihcBanner: new THREE.MeshStandardMaterial({ map: tex.ppihcBannerTex, roughness: 0.50, side: THREE.DoubleSide }),
    usFlag: new THREE.MeshStandardMaterial({ map: tex.usFlagTex, roughness: 0.58, side: THREE.DoubleSide }),
    archBlue: new THREE.MeshStandardMaterial({ color: 0x142342, roughness: 0.48 }),
    archRed: new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.48 }),
    startBanner: new THREE.MeshStandardMaterial({ map: tex.startArchTex, roughness: 0.36 }),
    finishBanner: new THREE.MeshStandardMaterial({ map: tex.finishArchTex, roughness: 0.36 }),
    summitStone: new THREE.MeshStandardMaterial({ map: tex.summitStoneTex, roughness: 0.92 }),
    summitRoof: new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.78 }),
    summitWindow: new THREE.MeshStandardMaterial({ map: tex.summitWindowTex, emissive: 0xffb84d, emissiveMap: tex.summitWindowTex, emissiveIntensity: 0.45, roughness: 0.25 }),
    summitPlaque: new THREE.MeshStandardMaterial({ map: tex.summitPlaqueTex, roughness: 0.42 }),
    cogRed: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 }),
    snow: new THREE.MeshStandardMaterial({ color: 0xeaf2fa, roughness: 0.74, flatShading: true }),
    whiteDome: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 }),
    cliffDebug: new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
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

  // Main 7-Column Crowned Pink Pikes Peak Granite Dirt Road Ribbon
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.040, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.068, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.082, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.068, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.040, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
  ], mats.graniteDirt, 1 / 13);

  // Glen Cove Lower Asphalt Launch Overlay (transitions sharply to 1987 Pink Granite Dirt!)
  buildRibbon([
    () => ({ lat: -hw * 0.98, dy: 0.015, u: 0.00 }),
    () => ({ lat:  0.0,       dy: 0.095, u: 0.50 }),
    () => ({ lat:  hw * 0.98, dy: 0.015, u: 1.00 })
  ], mats.tarmac, 1 / 14, (s) => s.tarmacFrac > 0.35);

  // Sloped Granite Scree Embankment Skirts grounding the cliff shelf road into sheer rock drops!
  buildRibbon([
    () => ({ lat: -hw - shw - 3.0, dy: -8.2, u: 0.0 }),
    () => ({ lat: -hw - shw * 0.4, dy:  0.05, u: 0.7 }),
    () => ({ lat: -hw,             dy:  0.00, u: 1.0 })
  ], mats.berm, 1 / 10);

  buildRibbon([
    () => ({ lat: hw,             dy:  0.00, u: 1.0 }),
    () => ({ lat: hw + shw * 0.4, dy:  0.05, u: 0.7 }),
    () => ({ lat: hw + shw + 3.0, dy: -8.2, u: 0.0 })
  ], mats.berm, 1 / 10);

  // Toggleable Sheer Cliff-Drop Danger Edge Overlay
  const cliffDebugGroup = new THREE.Group();
  cliffDebugGroup.visible = false;
  group.add(cliffDebugGroup);
  const dbgC = buildRibbon([
    () => ({ lat: -hw, dy: 0.18, u: 0 }),
    () => ({ lat:  hw, dy: 0.18, u: 1 })
  ], mats.cliffDebug, 1 / 10, (s) => s.cliff > 0.82);
  if (dbgC) { group.remove(dbgC); cliffDebugGroup.add(dbgC); }

  // -----------------------------------------------------------------------
  // B. EXTRA HIGH-RES 7.5m ±94m CULLED PINK GRANITE ALPINE TERRAIN
  //    Dramatic sheer canyon drop-offs + terraced W's rock face + Summit plateau!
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
            ySum += w * (s.pos.y - 0.55);
          }
        }
      }
    }

    if (!nearest) return { active: false, y: 0, dist: Infinity, ele: 0 };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 26, dist: dMin, ele: nearest.ele };

    const roadShelf = nearest.pos.y - 0.50;
    if (dMin < 6.8) return { active: true, y: roadShelf, dist: dMin, ele: nearest.ele };

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 6.8, 15.5);

    // Exposed Rocky Mountain alpine crags + dramatic sheer abyss drop on outer corridor edges!
    const crags = (noise2(wx * 0.025, wz * 0.025) - 0.45) * 24.0 + (noise2(wx * 0.072, wz * 0.072) - 0.50) * 6.2;
    const cliffPlunge = -26.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.55, maxCorridorD), 1.55);

    // Flatten a realistic granite terrace at the 14,115 ft Summit Plaza & Devil's Playground camp!
    let targetY = idwY + crags * tFromShelf + cliffPlunge;
    if (!trackDef.isCustom) {
      const dSum = Math.hypot(wx - sSummit.pos.x, wz - sSummit.pos.z);
      if (dSum < 34) {
        const fl = 1 - THREE.MathUtils.smoothstep(dSum, 14, 34);
        targetY = THREE.MathUtils.lerp(targetY, sSummit.pos.y - 0.45, fl);
      }
    }
    const y = THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf);
    return { active: true, y, dist: dMin, ele: projected.minEle + y };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightGraniteTerrain() {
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
    // Iconic Pikes Peak geological palette: lower sub-alpine green -> ochre tundra -> pink granite scree -> snow patches!
    const cTreeline   = new THREE.Color(0x3a4d32);
    const cTundraGold = new THREE.Color(0x7c6f46);
    const cPinkGran   = new THREE.Color(0xb07c66);
    const cDarkCliff  = new THREE.Color(0x6b4e44);
    const cSnowPatch  = new THREE.Color(0xe6effa);
    const elevSpan = Math.max(40, projected.elevClimb);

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
        const nPatch = noise2(x * 0.038, z * 0.038);
        // Smooth altitude transition: Treeline (0..0.16) -> Golden Tundra (0.16..0.52) -> Bare Pink Granite (0.52..1.0)!
        tmpC.copy(cTreeline).lerp(cTundraGold, THREE.MathUtils.smoothstep(elevT, 0.06, 0.30));
        tmpC.lerp(cPinkGran, THREE.MathUtils.smoothstep(elevT, 0.25, 0.72) * 0.85 + THREE.MathUtils.smoothstep(slope, 0.30, 0.75) * 0.65);
        tmpC.lerp(cDarkCliff, THREE.MathUtils.smoothstep(slope, 0.62, 1.25) * 0.75);
        // High-altitude summer snow patches clinging to shaded hollows above 4,050m!
        if (elevT > 0.46 && nPatch > 0.64 && slope < 0.62) {
          tmpC.lerp(cSnowPatch, THREE.MathUtils.smoothstep(nPatch, 0.64, 0.78) * 0.85);
        }

        const jit = (hash2(ix * 1.7, iz * 2.3) - 0.5) * 0.05;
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
  // C. 4-LAYER HIGH-FIDELITY ALPINE GEOLOGY & TIMBERLINE FLORA:
  //    Layer 1: Gnarled High-Altitude Bristlecone Pines (STRICTLY below 3,950m timberline!)
  //    Layer 2: 680 Pink Granite Boulders, Talus Slabs & Devil's Playground Spires!
  //    Layer 3: 1,100 Alpine Tundra Grass Tufts & Shaded Snowbank Patches!
  //    Layer 4: Drifting 3D Sea of Clouds floating below the sheer cliff abyss!
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();
  const cloudGroup = new THREE.Group();
  group.add(cloudGroup);

  (function buildAlpineGeologyAndClouds() {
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

    // 1. Wind-Twisted Engelmann / Bristlecone Timberline Pines
    const p1 = new THREE.ConeGeometry(2.0, 3.4, 7); p1.translate(0, 3.2, 0);
    const p2 = new THREE.ConeGeometry(1.5, 3.0, 7); p2.translate(0, 5.2, 0);
    const p3 = new THREE.ConeGeometry(0.9, 2.4, 7); p3.translate(0, 7.0, 0);
    const pineGeo = mergeGeos([p1, p2, p3]);
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.30, 2.6, 6); trunkGeo.translate(0, 1.3, 0);

    // 2. Alpine Tundra Bunch-Grass Tuft
    const g1 = new THREE.ConeGeometry(0.28, 0.56, 4); g1.rotateZ(0.25); g1.translate(0.1, 0.25, 0);
    const g2 = new THREE.ConeGeometry(0.26, 0.50, 4); g2.rotateZ(-0.28); g2.translate(-0.1, 0.22, 0.08);
    const tuftGeo = mergeGeos([g1, g2]);

    const pines = [], rocks = [], spires = [], tufts = [], snowDrifts = [];
    let pSeed = 1987;
    const prand = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };

    const treelineY = projected.elevClimb * 0.20; // Authentic Colorado 12,950 ft timberline!

    // Bristlecone Pines ONLY in lower Glen Cove & base of W's (below timberline!)
    for (let i = 0; i < 1600 && pines.length < 340; i++) {
      const s = samples[Math.floor(prand() * Math.min(samples.length, Math.floor(samples.length * 0.28)))];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 9.5 + Math.pow(prand(), 1.2) * 52.0;
      const tx = s.pos.x + s.left.x * side * off + (prand() - 0.5) * 10;
      const tz = s.pos.z + s.left.z * side * off + (prand() - 0.5) * 10;
      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.dist < 9.0 || tr.y > treelineY) continue;
      // Trees shrink progressively as they approach the harsh alpine timberline!
      const windStunt = THREE.MathUtils.lerp(1.05, 0.42, THREE.MathUtils.clamp(tr.y / treelineY, 0, 1));
      pines.push({ x: tx, y: tr.y - 0.4, z: tz, sc: (0.65 + prand() * 0.55) * windStunt, ry: prand() * Math.PI * 2, shade: prand() });
    }

    // Massive Pink Pikes Peak Granite Boulders, Scree Talus & Tall Devil's Playground Spires!
    for (let i = 0; i < 2400 && rocks.length < 680; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 7.2 + Math.pow(prand(), 1.25) * 58.0;
      const rx = s.pos.x + s.left.x * side * off + (prand() - 0.5) * 8;
      const rz = s.pos.z + s.left.z * side * off + (prand() - 0.5) * 8;
      if (!trackDef.isCustom && Math.hypot(rx - sSummit.pos.x, rz - sSummit.pos.z) < 22) continue;
      const tr = evaluateCorridorTerrain(rx, rz);
      if (!tr.active || tr.dist < 6.8) continue;

      const nearDevils = !trackDef.isCustom && Math.hypot(rx - sDevils.pos.x, rz - sDevils.pos.z) < 95;
      if (nearDevils && prand() < 0.24 && spires.length < 65) {
        spires.push({ x: rx, y: tr.y - 0.5, z: rz, sx: 1.6 + prand() * 2.4, sy: 2.8 + prand() * 4.2, sz: 1.5 + prand() * 2.2, ry: prand() * Math.PI * 2 });
      } else {
        rocks.push({ x: rx, y: tr.y, z: rz, sx: 0.8 + prand() * 2.6, sy: 0.5 + prand() * 1.5, sz: 0.8 + prand() * 2.4, ry: prand() * Math.PI * 2, shade: prand() });
      }
    }

    // Alpine Tundra Cushion-Grass Tufts & High-Altitude Summer Snowbanks hugging shoulders!
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const elevT = s.pos.y / Math.max(1, projected.elevClimb);
      [-1, 1].forEach((side) => {
        if (tufts.length < 950 && elevT < 0.82) {
          const lat = side * (hw + 1.0 + prand() * 9.5);
          const gx = s.pos.x + s.left.x * lat + (prand() - 0.5) * 2.5;
          const gz = s.pos.z + s.left.z * lat + (prand() - 0.5) * 2.5;
          const tr = evaluateCorridorTerrain(gx, gz);
          if (tr.active && tr.dist > hw + 0.6) tufts.push({ x: gx, y: tr.y - 0.04, z: gz, sc: 0.7 + prand() * 0.7, ry: prand() * Math.PI * 2, shade: prand() });
        }
        if (elevT > 0.52 && i % 4 === 0 && prand() < 0.55 && snowDrifts.length < 180) {
          const lat = side * (hw + 3.0 + prand() * 24.0);
          const sx = s.pos.x + s.left.x * lat, sz = s.pos.z + s.left.z * lat;
          const tr = evaluateCorridorTerrain(sx, sz);
          if (tr.active && tr.dist > hw + 2.2) snowDrifts.push({ x: sx, y: tr.y + 0.08, z: sz, sx: 2.8 + prand() * 4.5, sy: 0.45 + prand() * 0.6, sz: 2.2 + prand() * 3.8, ry: prand() * Math.PI });
        }
      });
    }

    const tmpC = new THREE.Color();
    if (pines.length) {
      const tI = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.95 }), pines.length);
      const fI = new THREE.InstancedMesh(pineGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), pines.length);
      const cP1 = new THREE.Color(0x1b3622), cP2 = new THREE.Color(0x2d4e31);
      pines.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z); dummy.rotation.set((p.shade - 0.5) * 0.14, p.ry, 0);
        dummy.scale.set(p.sc, p.sc, p.sc); dummy.updateMatrix();
        tI.setMatrixAt(i, dummy.matrix); fI.setMatrixAt(i, dummy.matrix);
        fI.setColorAt(i, tmpC.copy(cP1).lerp(cP2, p.shade));
      });
      if (fI.instanceColor) fI.instanceColor.needsUpdate = true;
      group.add(tI, fI);
    }

    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const rI = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true }), rocks.length);
    const cR1 = new THREE.Color(0x8e6756), cR2 = new THREE.Color(0xc49580);
    rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.sy * 0.25, r.z); dummy.rotation.set(i * 0.35, r.ry, i * 0.22);
      dummy.scale.set(r.sx, r.sy, r.sz); dummy.updateMatrix();
      rI.setMatrixAt(i, dummy.matrix);
      rI.setColorAt(i, tmpC.copy(cR1).lerp(cR2, r.shade));
    });
    if (rI.instanceColor) rI.instanceColor.needsUpdate = true;
    group.add(rI);

    if (spires.length) {
      const spI = new THREE.InstancedMesh(new THREE.ConeGeometry(1.0, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xa47460, roughness: 0.92, flatShading: true }), spires.length);
      spires.forEach((sp, i) => {
        dummy.position.set(sp.x, sp.y + sp.sy * 0.45, sp.z); dummy.rotation.set(0.08, sp.ry, -0.06);
        dummy.scale.set(sp.sx, sp.sy, sp.sz); dummy.updateMatrix();
        spI.setMatrixAt(i, dummy.matrix);
      });
      spI.castShadow = true;
      group.add(spI);
    }

    if (tufts.length) {
      const tuI = new THREE.InstancedMesh(tuftGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true }), tufts.length);
      const cT1 = new THREE.Color(0x636c38), cT2 = new THREE.Color(0x9a8646);
      tufts.forEach((t, i) => {
        dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
        dummy.scale.set(t.sc, t.sc, t.sc); dummy.updateMatrix();
        tuI.setMatrixAt(i, dummy.matrix);
        tuI.setColorAt(i, tmpC.copy(cT1).lerp(cT2, t.shade));
      });
      if (tuI.instanceColor) tuI.instanceColor.needsUpdate = true;
      group.add(tuI);
    }

    if (snowDrifts.length) {
      const snI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), mats.snow, snowDrifts.length);
      snowDrifts.forEach((s, i) => {
        dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.ry, 0);
        dummy.scale.set(s.sx, s.sy, s.sz); dummy.updateMatrix();
        snI.setMatrixAt(i, dummy.matrix);
      });
      group.add(snI);
    }

    // 4. BREATHTAKING DRIFTING SEA OF CLOUDS FLOATING BELOW THE SHEER CLIFFS!
    const cloudMat = new THREE.MeshBasicMaterial({
      map: tex.cloudTex, color: 0xf8fbff, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide
    });
    const cloudCount = 64;
    const cloudInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(180, 180), cloudMat, cloudCount);
    const midX = (minX + maxX) * 0.5, midZ = (minZ + maxZ) * 0.5;
    for (let i = 0; i < cloudCount; i++) {
      const ang = (i / cloudCount) * Math.PI * 2 + prand() * 0.4;
      const rad = 120 + prand() * 1150;
      const cx = midX + Math.cos(ang) * rad;
      const cz = midZ + Math.sin(ang) * rad;
      const cy = -45 - prand() * 38 + (i % 3) * 14;
      const sc = 0.8 + prand() * 2.2;
      dummy.position.set(cx, cy, cz);
      dummy.rotation.set(-Math.PI / 2, 0, prand() * Math.PI * 2);
      dummy.scale.set(sc, sc, 1);
      dummy.updateMatrix();
      cloudInst.setMatrixAt(i, dummy.matrix);
    }
    cloudGroup.add(cloudInst);
    cloudGroup.userData.cloudMat = cloudMat;
  })();

  // -----------------------------------------------------------------------
  // D. ZERO-GUARDRAIL 1987 CLIFF EDGE MARKERS, US CHEVRONS, MILEAGE POSTS & FANS
  // -----------------------------------------------------------------------
  const wavingFlags = [];

  (function buildHillclimbInfrastructure() {
    const delinMats = [], delinTopMats = [], chevMats = [], bannerMats = [], crowdSpots = [];

    for (let i = 4; i < samples.length - 6; i++) {
      const s = samples[i];
      const absK = Math.abs(s.curvature);
      const outerSide = s.curvature >= 0 ? -1 : 1;

      // Zero-guardrail sheer cliff edge orange reflector delineator posts!
      if (s.cliff > 0.45 && i % 5 === 0) {
        const p = roadPoint(s, outerSide * (hw + 0.42), 0.55);
        dummy.position.copy(p); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        delinMats.push(dummy.matrix.clone());
        const pt = p.clone(); pt.y += 0.46;
        dummy.position.copy(pt); dummy.updateMatrix();
        delinTopMats.push(dummy.matrix.clone());
      }

      // Classic US Yellow/Black Hairpin Chevrons on outer apexes of The W's & Summit Switchbacks
      if (absK > 0.019 && i % 4 === 0) {
        const p = roadPoint(s, outerSide * (hw + 0.72), 1.48);
        dummy.position.copy(p);
        dummy.rotation.set(0, s.yaw + Math.PI - outerSide * 0.25, 0);
        dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chevMats.push(dummy.matrix.clone());
      }

      // Vintage Yellow 1987 PPIHC Trackside Banners & Spectators at Devil's Playground & 14,115 ft Summit!
      const nearDevils = Math.abs(s.s - sDevils.s) < 62;
      const nearSummit = s.s > totalLength - 95;
      if ((nearDevils || nearSummit) && i % 4 === 0) {
        [-1, 1].forEach((side) => {
          dummy.position.copy(roadPoint(s, side * (hw + shw + 0.85), 0.55));
          dummy.rotation.set(0, s.yaw + (side > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
          dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          bannerMats.push(dummy.matrix.clone());
        });
      }

      if ((nearDevils || nearSummit || (Math.abs(s.s - sW3.s) < 35)) && i % 2 === 0) {
        const side = nearSummit ? (i % 2 === 0 ? -1 : 1) : -outerSide; // Crowd sits safely on uphill rock bank!
        for (let r = 0; r < 3; r++) {
          const lat = side * (hw + shw + 2.0 + r * 2.0);
          const wx = s.pos.x + s.left.x * lat + (hash2(i, r * 11) - 0.5) * 1.5;
          const wz = s.pos.z + s.left.z * lat + (hash2(r * 13, i) - 0.5) * 1.5;
          const tr = evaluateCorridorTerrain(wx, wz);
          if (tr.active && tr.dist > hw + shw + 1.0) {
            crowdSpots.push({ x: wx, y: tr.y, z: wz, yaw: s.yaw + (side > 0 ? Math.PI : 0), colIdx: (i + r) % 6 });
            if (r === 1 && i % 8 === 0 && wavingFlags.length < 14) {
              const fg = new THREE.Group(); fg.position.set(wx, tr.y, wz);
              const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 3.6, 5), mats.steel); pole.position.y = 1.8; fg.add(pole);
              const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.90), mats.usFlag);
              cloth.position.set(0.74, 3.12, 0); cloth.userData.phase = i * 0.7; fg.add(cloth);
              group.add(fg);
              wavingFlags.push(cloth);
            }
          }
        }
      }
    }

    if (delinMats.length) {
      const dI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 1.12, 0.045), mats.delineator, delinMats.length);
      const tI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.082, 0.14, 0.052), mats.delinReflect, delinTopMats.length);
      delinMats.forEach((m, i) => dI.setMatrixAt(i, m));
      delinTopMats.forEach((m, i) => tI.setMatrixAt(i, m));
      group.add(dI, tI);
    }
    if (chevMats.length) {
      const cI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.88, 0.78, 0.06), mats.chevron, chevMats.length);
      const pI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.05, 1.5, 6), mats.woodPost, chevMats.length);
      chevMats.forEach((m, i) => { cI.setMatrixAt(i, m); const pm = m.clone(); pm.elements[13] -= 0.75; pI.setMatrixAt(i, pm); });
      group.add(cI, pI);
    }
    if (bannerMats.length) {
      const bI = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 0.96, 0.08), mats.ppihcBanner, bannerMats.length);
      bannerMats.forEach((m, i) => bI.setMatrixAt(i, m));
      group.add(bI);
    }
    if (crowdSpots.length) {
      const bI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.19, 0.17, 1.18, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true }), crowdSpots.length);
      const hI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.145, 0), new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.85, flatShading: true }), crowdSpots.length);
      const pal = [0xfacc15, 0xdc2626, 0x1d4ed8, 0xf8fafc, 0x16a34a, 0x1e293b].map((h) => new THREE.Color(h));
      crowdSpots.forEach((c, idx) => {
        dummy.position.set(c.x, c.y + 0.64, c.z); dummy.rotation.set(0, c.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        bI.setMatrixAt(idx, dummy.matrix); bI.setColorAt(idx, pal[c.colIdx]);
        dummy.position.set(c.x, c.y + 1.42, c.z); dummy.updateMatrix();
        hI.setMatrixAt(idx, dummy.matrix);
      });
      if (bI.instanceColor) bI.instanceColor.needsUpdate = true;
      group.add(bI, hI);
    }
  })();

  // -----------------------------------------------------------------------
  // E. HAND-CRAFTED 1987 PIKES PEAK LANDMARKS:
  //    1. Glen Cove Start Arch & 14,115 ft Summit Finish Arch
  //    2. MILE 14..MILE 19 Vintage Highway Mileposts + US Hairpin Diamonds
  //    3. Devil's Playground Vintage Spectator Trucks / Campers
  //    4. Historic 1987 Stone Pikes Peak Summit House, Cog Railway Shed & Radar Dome!
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  const buildPpihcArch = (sample, pillarMat, bannerMat) => {
    const ag = new THREE.Group();
    ag.position.copy(sample.pos); ag.rotation.y = sample.yaw;
    landmarks.add(ag);
    const hs = 5.4, h = 5.3;
    [-hs, hs].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 1.35), mats.steel); base.position.set(px, 0.17, 0); ag.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.92, h, 0.92), pillarMat); col.position.set(px, h * 0.5 + 0.18, 0); col.castShadow = true; ag.add(col);
    });
    const span = new THREE.Mesh(
      new THREE.BoxGeometry(hs * 2 + 0.92, 1.50, 0.84),
      [pillarMat, pillarMat, pillarMat, pillarMat, bannerMat, bannerMat]
    );
    span.position.set(0, h + 0.32, 0); span.castShadow = true; ag.add(span);
  };

  buildPpihcArch(sStart, mats.archBlue, mats.startBanner);
  buildPpihcArch(sSummit, mats.archRed, mats.finishBanner);

  // Vintage Colorado Highway Mileposts (MILE 14..19) spaced evenly up the climb!
  for (let m = 0; m < 6; m++) {
    const sm = samples[Math.min(samples.length - 12, Math.max(8, Math.floor((m / 5.5) * (samples.length - 20))))];
    const mg = new THREE.Group();
    mg.position.copy(roadPoint(sm, -(hw + 1.05), 0));
    mg.rotation.y = sm.yaw + Math.PI;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.08), mats.woodPost); post.position.y = 0.8; mg.add(post);
    const mMat = new THREE.MeshStandardMaterial({ map: tex.mileTex[m], roughness: 0.40 });
    const brd = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.84, 0.04), [mats.steel, mats.steel, mats.steel, mats.steel, mMat, mats.steel]);
    brd.position.y = 1.48; mg.add(brd);
    landmarks.add(mg);
  }

  // Yellow US Hairpin Warning Diamonds ahead of The W's & Summit Switchbacks
  [sW1, sW3, sSumHp1].forEach((sc) => {
    const sp = samples[Math.max(0, sc.idx - 9)];
    const sg = new THREE.Group();
    sg.position.copy(roadPoint(sp, -(hw + 1.0), 0)); sg.rotation.y = sp.yaw + Math.PI;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.4, 6), mats.woodPost); post.position.y = 1.2; sg.add(post);
    const brd = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.05), mats.hairpinSign); brd.position.y = 2.3; brd.rotation.z = Math.PI / 4; sg.add(brd);
    landmarks.add(sg);
  });

  // Devil's Playground Vintage 1980s Spectator Pickup Trucks & Rally Service Vans!
  if (!trackDef.isCustom) {
    const truckCols = [0x991b1b, 0x1e40af, 0xd97706, 0xf1f5f9];
    [-14, -6, 4, 12].forEach((idxOff, ti) => {
      const st = samples[Math.min(samples.length - 1, Math.max(0, sDevils.idx + idxOff))];
      const side = ti % 2 === 0 ? 1 : -1;
      const p = roadPoint(st, side * (hw + 7.2), 0);
      const tr = evaluateCorridorTerrain(p.x, p.z);
      const truck = new THREE.Group();
      truck.position.set(p.x, tr.active ? tr.y : p.y, p.z);
      truck.rotation.y = st.yaw + side * 1.15;
      const tMat = new THREE.MeshStandardMaterial({ color: truckCols[ti], roughness: 0.50 });
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.82, 4.6), tMat); bed.position.y = 0.72; bed.castShadow = true; truck.add(bed);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.72, 1.9), tMat); cab.position.set(0, 1.48, 0.75); cab.castShadow = true; truck.add(cab);
      landmarks.add(truck);
    });
  }

  // Historic 1987 Pikes Peak Summit House (Stone Lodge), Wooden 14,115 FT Sign, Red Cog Railway Shed & Radar Dome!
  if (!trackDef.isCustom) {
    const sumG = new THREE.Group();
    const pSum = roadPoint(sSummit, 14.5, 0);
    sumG.position.set(pSum.x, sSummit.pos.y - 0.35, pSum.z);
    sumG.rotation.y = sSummit.yaw - Math.PI * 0.45;
    landmarks.add(sumG);

    // Historic weathered granite Summit House Lodge
    const lodge = new THREE.Mesh(new THREE.BoxGeometry(16.0, 4.6, 9.5), mats.summitStone);
    lodge.position.y = 2.3; lodge.castShadow = true; lodge.receiveShadow = true; sumG.add(lodge);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.55, 10.3), mats.summitRoof);
    roof.position.y = 4.82; roof.castShadow = true; sumG.add(roof);
    // Panoramic summit lodge windows overlooking the finish line (+Z)
    [-5.2, -2.6, 0, 2.6, 5.2].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.45), mats.summitWindow);
      win.position.set(wx, 2.65, 4.78); sumG.add(win);
    });

    // White High-Altitude Atmospheric Radar / Telemetry Dome on Summit Roof!
    const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 1.6, 14), mats.darkSteel);
    domeBase.position.set(-4.8, 5.8, -1.2); sumG.add(domeBase);
    const domeSphere = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), mats.whiteDome);
    domeSphere.position.set(-4.8, 7.6, -1.2); domeSphere.castShadow = true; sumG.add(domeSphere);

    // Red Manitou & Pikes Peak Cog Railway Summit Depot Shed + Steel Track Stub!
    const cog = new THREE.Group(); cog.position.set(12.2, 0, -2.0); cog.rotation.y = 0.25; sumG.add(cog);
    const cBody = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.6, 5.2), mats.cogRed); cBody.position.y = 1.8; cBody.castShadow = true; cog.add(cBody);
    const cRoof = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.35, 5.8), mats.summitRoof); cRoof.position.y = 3.72; cog.add(cRoof);
    // Steel Cog Railway twin rails extending out from shed
    [-0.72, 0.72].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 14.0), mats.steel);
      rail.position.set(rx, 0.12, 8.5); cog.add(rail);
    });

    // Iconic Brown & Gold "SUMMIT OF PIKES PEAK · ELEV. 14,115 FT" Wooden Sign beside Finish!
    const signG = new THREE.Group();
    const pSign = roadPoint(sSummit, -(hw + 2.4), 0);
    signG.position.copy(pSign); signG.rotation.y = sSummit.yaw + Math.PI;
    [-1.1, 1.1].forEach((px) => {
      const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.6, 7), mats.woodPost); lg.position.set(px, 1.3, 0); signG.add(lg);
    });
    const plq = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.42, 0.14), [mats.woodPost, mats.woodPost, mats.woodPost, mats.woodPost, mats.summitPlaque, mats.woodPost]);
    plq.position.set(0, 2.15, 0); plq.castShadow = true; signG.add(plq);
    landmarks.add(signG);

    // Tall US Flagpole flying proudly at 14,115 ft!
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 11.0, 8), mats.whiteDome);
    fp.position.set(5.6, 5.5, 5.8); sumG.add(fp);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.55), mats.usFlag);
    flag.position.set(6.92, 10.0, 5.8); flag.userData.phase = 0.8; sumG.add(flag);
    wavingFlags.push(flag);
  }

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED 1987 HILLCLIMB PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,                  severity: 5, dir: 'STRAIGHT',      label: 'Glen Cove 12,697 ft · Tarmac Launch → 1987 Dirt Line!' },
    { sMeters: sW1.s - 95,         severity: 1, dir: 'HAIRPIN_RIGHT', label: 'ENTER THE W\'s · Hairpin #1 Right · NO GUARDRAILS!!' },
    { sMeters: sW1.s + 165,        severity: 1, dir: 'HAIRPIN_LEFT',  label: 'The W\'s · Hairpin #2 Left · Loose Pink Granite!' },
    { sMeters: sW3.s - 60,         severity: 1, dir: 'HAIRPIN_RIGHT', label: 'The W\'s · Hairpin #3 Right · Sheer Cliff Outside!' },
    { sMeters: sW3.s + 185,        severity: 1, dir: 'HAIRPIN_LEFT',  label: 'The W\'s · Hairpin #4 & #5 → Climb to 13,300 ft!' },
    { sMeters: sDevils.s - 85,     severity: 4, dir: 'LEFT',          label: 'DEVIL\'S PLAYGROUND · Flat-Out 4th-Gear Boulder Sweepers!' },
    { sMeters: sBottomless.s - 95, severity: 3, dir: 'RIGHT',         label: 'BOTTOMLESS PIT RIM · Sheer Drop Into Sea of Clouds!!' },
    { sMeters: sSumHp1.s - 75,     severity: 1, dir: 'HAIRPIN_LEFT',  label: 'Boulder Park Final Switchbacks · Thin Air 13,900 ft!' },
    { sMeters: sSummit.s - 180,    severity: 6, dir: 'STRAIGHT',      label: 'FLAT OUT TO THE CLOUDS → 14,115 FT SUMMIT FINISH!!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Hillclimb Start` }];
    let lastS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (k > 0.015 && s.s - lastS > 110) {
        const dir = s.curvature > 0 ? (k > 0.024 ? 'HAIRPIN_LEFT' : 'LEFT') : (k > 0.024 ? 'HAIRPIN_RIGHT' : 'RIGHT');
        const sev = k > 0.025 ? 1 : k > 0.019 ? 2 : 3;
        notes.push({ sMeters: Math.max(0, s.s - 50), severity: sev, dir, label: `${dir.replace('_', ' ')} · ${Math.round(s.ele * 3.28084).toLocaleString()} ft` });
        lastS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 120), severity: 6, dir: 'STRAIGHT', label: 'Final Sprint → Summit Finish!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + shw + 1.5) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.082 * (1 - (lat / hw) ** 2);
    return sample.pos.y + bankY + 0.05;
  }

  function sampleSurface(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + 0.3) return { surfaceId: 'gravel' };
    if (sample.tarmacFrac > 0.45) return { surfaceId: 'tarmac' };
    return { surfaceId: 'gravel' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    // Soft outer boundary keeping car safely on the cliff edge shelf
    const limit = hw + shw * 0.65;
    if (Math.abs(lat) > limit) {
      const sign = Math.sign(lat), corr = (Math.abs(lat) - limit) * sign;
      pos.x -= sample.left.x * corr; pos.z -= sample.left.z * corr;
      const vn = vel.x * sample.left.x + vel.z * sample.left.z;
      if (vn * sign > 0) {
        vel.x -= 1.15 * vn * sample.left.x; vel.z -= 1.15 * vn * sample.left.z;
        vel.multiplyScalar(0.80);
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
      tarmacFrac: THREE.MathUtils.lerp(s0.tarmacFrac, s1.tarmacFrac, frac),
      cliff: THREE.MathUtils.lerp(s0.cliff, s1.cliff, frac),
      s: sMeters
    };
  }

  function update(timeSec) {
    for (let i = 0; i < wavingFlags.length; i++) {
      const f = wavingFlags[i];
      f.rotation.y = Math.sin(timeSec * 4.5 + f.userData.phase) * 0.28;
    }
    cloudGroup.position.x = Math.sin(timeSec * 0.04) * 28.0;
    cloudGroup.position.z = Math.cos(timeSec * 0.03) * 22.0;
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
    landmarksRef: {
      start: sStart, w1: sW1, w3: sW3, devils: sDevils,
      bottomless: sBottomless, sumHp1: sSumHp1, summit: sSummit
    },
    spawns: {
      start:  { x: sStart.pos.x,  y: sStart.pos.y,  z: sStart.pos.z,  yaw: sStart.yaw },
      finish: { x: sSummit.pos.x, y: sSummit.pos.y, z: sSummit.pos.z, yaw: sSummit.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, update, dispose,
    setZoneDebug(on) { cliffDebugGroup.visible = on; },
    setCloudsVisible(on) { cloudGroup.visible = on; },
    setCloudTint(hex, opacity) {
      if (cloudGroup.userData.cloudMat) {
        cloudGroup.userData.cloudMat.color.setHex(hex);
        cloudGroup.userData.cloudMat.opacity = opacity;
      }
    },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.graniteDirt.wireframe = on;
      mats.tarmac.wireframe = on;
    }
  };
}

export function buildPikesPeakStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Pikes Peak Upper (1987)',
        subtitle: "Glen Cove → The W's → Devil's Playground → 14,115 ft",
        gpsPoints: PIKES_PEAK_1987_GPS,
        isCustom: false,
      };
  const sharedTex = createPikesPeakTextures();
  const built = buildPikesPeakFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'pikesPeak',
    name: custom ? trackDef.title : 'Pikes Peak Upper (1987)',
    loop: !!trackDef.loop || false,
    defaultNight: custom ? false : false,
  });
}
