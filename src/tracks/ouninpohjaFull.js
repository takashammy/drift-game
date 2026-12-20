import * as THREE from 'three';
import { finishStage } from './stageLandmarks.js';

const STAGE_CONFIG = {
  roadWidth: 7.8,               // Fast, tight authentic Finnish forest gravel!
  halfWidth: 3.9,
  ditchWidth: 1.55,
  ditchDepth: 0.34,             // Authentic shallow Finnish roadside drainage ditches
  sampleSpacing: 2.6,           // Finer spline resolution for razor-crisp jump crests!
  terrainCorridorMaxDist: 92.0, // Tight ±92m boreal forest corridor (zero wasted space)
  terrainCellSize: 7.5          // Extra-high-fidelity terrain grid resolution!
};

// =========================================================================
// 1. REAL-WORLD ANCHORED WGS-84 TRACE: OUNINPOHJA SPECIAL STAGE (JÄMSÄ, FINLAND)
//    Anchored at verified Yellow House Jump (61.76020°N, 24.98327°E) packing
//    the stage's legendary rollercoaster jumps, lake cove & Kakaristo Red Barn:
//    - Start:        Secto Rally Finland Birch Tunnel Launch (142m)
//    - Crest #1:     Fast Kink-Right Blind Forest Crest (+4.8m kick)
//    - Yellow House: Keltainen Talo 57m Mega Jump (61.76020°N, 24.98327°E, 161.8m peak!)
//    - Lake Cove:    Ouninjärvi Boreal Lake Sweeper & Wooden Sauna Dock (138m)
//    - Rollercoaster:Chained Triple Blind S-Crests (+5.5m / +5.0m mid-corner jumps!)
//    - Kakaristo:    Iconic 110° Hairpin Junction, Falu-Red Barn, Chicane & VIP Arena
//    - Finish:       Wolf Power Stage Final Crest Jump → Flying Finish Arch & STOP
// =========================================================================
const OUNINPOHJA_FINLAND_GPS = [
  // Section 0: Secto Rally Finland Start & Birch Forest Tunnel Launch (142m -> 150m)
  { lat: 61.75680, lon: 24.97420, ele: 142.0, bank:  0.0, jump: 0.0, landmark: 'start' },
  { lat: 61.75735, lon: 24.97560, ele: 144.5, bank:  1.8, jump: 0.0 },
  { lat: 61.75805, lon: 24.97650, ele: 149.2, bank: -2.4, jump: 0.5 },
  // Blind Crest #1 (Fast 5th-gear right kink right over the crest!)
  { lat: 61.75842, lon: 24.97765, ele: 153.6, bank: -2.8, jump: 1.0, landmark: 'crest1' },
  { lat: 61.75865, lon: 24.97910, ele: 146.5, bank: -2.2, jump: 0.3 },
  { lat: 61.75915, lon: 24.98065, ele: 144.8, bank:  2.8, jump: 0.0 },
  { lat: 61.75975, lon: 24.98185, ele: 147.0, bank:  1.4, jump: 0.0 },

  // Section 1: THE LEGENDARY YELLOW HOUSE JUMP (Keltainen Talo — 61.76020°N, 24.98327°E!)
  { lat: 61.76002, lon: 24.98265, ele: 154.5, bank:  0.0, jump: 0.7 },
  { lat: 61.76020, lon: 24.98327, ele: 161.8, bank:  0.0, jump: 1.0, landmark: 'yellowHouse' },
  { lat: 61.76038, lon: 24.98395, ele: 152.0, bank:  1.2, jump: 0.6 },
  { lat: 61.76065, lon: 24.98505, ele: 146.0, bank:  3.2, jump: 0.0 },

  // Section 2: Boreal Lake Cove Sweeper (Ouninjärvi Waterfront + Sauna Jetty, 146m -> 137m)
  { lat: 61.76130, lon: 24.98620, ele: 141.0, bank:  3.6, jump: 0.0 },
  { lat: 61.76210, lon: 24.98665, ele: 137.8, bank: -3.2, jump: 0.0, landmark: 'lakeCove' },
  { lat: 61.76278, lon: 24.98795, ele: 138.2, bank: -3.4, jump: 0.0 },
  { lat: 61.76305, lon: 24.98965, ele: 143.5, bank:  2.4, jump: 0.0 },

  // Section 3: OUNINPOHJA "ROLLERCOASTER" — Chained Blind Mid-Corner Forest Crests!
  // Crest #2 (Steep uphill blind left kink!)
  { lat: 61.76362, lon: 24.99105, ele: 151.0, bank:  2.6, jump: 0.6 },
  { lat: 61.76402, lon: 24.99185, ele: 158.2, bank:  2.8, jump: 1.0, landmark: 'crest2' },
  { lat: 61.76455, lon: 24.99210, ele: 148.5, bank:  2.2, jump: 0.4 },
  { lat: 61.76528, lon: 24.99140, ele: 145.5, bank: -3.6, jump: 0.0 },
  // Crest #3 (Fast compression trough -> violent blind right-kink jump crest!)
  { lat: 61.76582, lon: 24.99275, ele: 153.2, bank: -2.4, jump: 0.6 },
  { lat: 61.76608, lon: 24.99380, ele: 160.0, bank: -3.0, jump: 1.0, landmark: 'crest3' },
  { lat: 61.76582, lon: 24.99515, ele: 149.2, bank: -2.8, jump: 0.3 },
  { lat: 61.76512, lon: 24.99635, ele: 141.5, bank:  3.4, jump: 0.0 },
  { lat: 61.76535, lon: 24.99805, ele: 135.5, bank:  2.2, jump: 0.0 },

  // Section 4: KAKARISTO JUNCTION & ICONIC FALU-RED BARN SPECTATOR ARENA!
  // Braking straight past 150m/100m/50m boards + hay-bale chicane -> tight 115° right hairpin!
  { lat: 61.76582, lon: 24.99965, ele: 130.5, bank: -1.5, jump: 0.0 },
  { lat: 61.76628, lon: 25.00110, ele: 126.2, bank: -3.5, jump: 0.0 },
  { lat: 61.76618, lon: 25.00192, ele: 124.8, bank: -5.2, jump: 0.0, landmark: 'kakaristo' },
  { lat: 61.76542, lon: 25.00135, ele: 126.0, bank: -3.4, jump: 0.0 },
  { lat: 61.76468, lon: 25.00175, ele: 128.5, bank:  2.6, jump: 0.0 },

  // Section 5: Final Flat-Out Birch S-Bend & WOLF POWER STAGE FINISH CREST JUMP!
  { lat: 61.76445, lon: 25.00335, ele: 132.0, bank:  2.4, jump: 0.0 },
  { lat: 61.76478, lon: 25.00485, ele: 137.2, bank:  0.0, jump: 0.6 },
  { lat: 61.76498, lon: 25.00565, ele: 142.8, bank:  0.0, jump: 1.0, landmark: 'finishCrest' },
  { lat: 61.76516, lon: 25.00665, ele: 134.5, bank:  0.0, jump: 0.4 },
  { lat: 61.76534, lon: 25.00785, ele: 131.0, bank:  0.0, jump: 0.0, landmark: 'finish' }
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
  const mPerLat = 111450.0; // Accurate WGS-84 meridian scale at 61.76°N!
  const mPerLon = 111320.0 * Math.cos((lat0 * Math.PI) / 180);

  const pts = gpsPoints.map((p) => ({
    x: (p.lon - lon0) * mPerLon,
    y: (p.ele - minEle),
    z: -(p.lat - lat0) * mPerLat,
    ele: p.ele,
    bank: p.bank ?? 0,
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

  const smoothed = filtered.map((p, i) => {
    const prev = filtered[Math.max(0, i - 1)].ele;
    const next = filtered[Math.min(filtered.length - 1, i + 1)].ele;
    return { ...p, ele: prev * 0.25 + p.ele * 0.5 + next * 0.25, bank: 0, jump: 0 };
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
// 3. EXTRA HIGH-FIDELITY PROCEDURAL PBR TEXTURES (ALBEDO + ROUGHNESS + BUMP!)
// =========================================================================
function createOuninpohjaTextures() {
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

  let seed = 61760;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. 2048x1024 High-Fidelity Central Finland Hard-Packed Pale Sand/Clay Gravel Albedo
  const gravelAlbedo = makeTex(2048, 1024, (ctx, w, h) => {
    // Grassy-mossy roadside edges blending into bright compacted Central Finland clay-sand gravel!
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0.00, '#4d6134');
    grad.addColorStop(0.05, '#8f7d60');
    grad.addColorStop(0.11, '#c7b08b');
    grad.addColorStop(0.50, '#d4be98');
    grad.addColorStop(0.89, '#c7b08b');
    grad.addColorStop(0.95, '#8f7d60');
    grad.addColorStop(1.00, '#4d6134');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    // Twin compacted darker rally racing wheel tracks (swept clean by WRC cars!)
    [0.31, 0.69].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.13), 0, w * (u + 0.13), 0);
      rg.addColorStop(0.0, 'rgba(98, 78, 54, 0.0)');
      rg.addColorStop(0.5, 'rgba(92, 72, 48, 0.42)');
      rg.addColorStop(1.0, 'rgba(98, 78, 54, 0.0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.13), 0, w * 0.26, h);
    });

    // Bright loose marble-gravel ridge down the center crown & road shoulders
    [0.09, 0.50, 0.91].forEach((u) => {
      const mg = ctx.createLinearGradient(w * (u - 0.045), 0, w * (u + 0.045), 0);
      mg.addColorStop(0.0, 'rgba(236, 222, 194, 0.0)');
      mg.addColorStop(0.5, 'rgba(236, 222, 194, 0.36)');
      mg.addColorStop(1.0, 'rgba(236, 222, 194, 0.0)');
      ctx.fillStyle = mg; ctx.fillRect(w * (u - 0.045), 0, w * 0.09, h);
    });

    // Subtle longitudinal tire-drag striations & washboard gravel ripples
    for (let y = 0; y < h; y += 22) {
      ctx.fillStyle = y % 44 === 0 ? 'rgba(72, 56, 38, 0.07)' : 'rgba(255, 245, 225, 0.06)';
      ctx.fillRect(w * 0.10, y, w * 0.80, 7);
    }

    // Dense crushed Finnish granite pebbles & coarse sand grains (42,000 micro-stones!)
    for (let i = 0; i < 42000; i++) {
      const x = rand() * w, y = rand() * h;
      const v = rand();
      ctx.fillStyle = v > 0.72
        ? `rgba(244, 234, 212, ${0.28 + rand() * 0.28})`
        : v > 0.35
          ? `rgba(132, 108, 78, ${0.26 + rand() * 0.25})`
          : `rgba(74, 62, 48, ${0.28 + rand() * 0.26})`;
      const sz = 1.6 + rand() * 4.2;
      ctx.fillRect(x, y, sz, sz * (1.1 + rand() * 1.3));
    }

    // Lush encroaching grass blades & clover creeping onto extreme road edges
    for (let i = 0; i < 1600; i++) {
      const leftEdge = rand() < 0.5;
      const gx = leftEdge ? rand() * w * 0.085 : w * (0.915 + rand() * 0.085);
      const gy = rand() * h;
      ctx.fillStyle = rand() > 0.4 ? 'rgba(66, 98, 42, 0.58)' : 'rgba(98, 128, 54, 0.52)';
      ctx.fillRect(gx, gy, 3 + rand() * 6, 6 + rand() * 10);
    }
  }, true, true);

  // 1B. Dedicated High-Res Gravel Pebble Bump Map (adds crisp sunlit surface micro-relief!)
  const gravelBump = makeTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, w, h);
    // Slightly depressed smooth compacted ruts
    [0.31, 0.69].forEach((u) => {
      const rg = ctx.createLinearGradient(w * (u - 0.12), 0, w * (u + 0.12), 0);
      rg.addColorStop(0, 'rgba(60,60,60,0)'); rg.addColorStop(0.5, 'rgba(55,55,55,0.45)'); rg.addColorStop(1, 'rgba(60,60,60,0)');
      ctx.fillStyle = rg; ctx.fillRect(w * (u - 0.12), 0, w * 0.24, h);
    });
    for (let i = 0; i < 24000; i++) {
      const v = Math.floor(70 + rand() * 155);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 4);
    }
  }, true, false);

  // 2. Roadside Grassy Ditch & Forest Floor Verge Texture
  const ditchTex = makeTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#385228'); g.addColorStop(0.45, '#4c6832'); g.addColorStop(0.85, '#686b42'); g.addColorStop(1.0, '#968464');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(54, 78, 34, 0.35)' : 'rgba(132, 148, 66, 0.28)';
      ctx.fillRect(rand() * w, rand() * h, 4, 5);
    }
  }, true, true);

  // 3. Papery Nordic Silver Birch Bark (High-Detail White Bark + Dark Horizontal Lenticels!)
  const birchBarkTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f0ede6'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = `rgba(195, 190, 178, ${0.14 + rand() * 0.16})`;
      ctx.fillRect(x, 0, 3, h);
    }
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = rand() > 0.35 ? '#23252a' : '#5c5852';
      ctx.fillRect(rand() * w, rand() * h, 16 + rand() * 58, 2 + rand() * 5);
    }
    const baseG = ctx.createLinearGradient(0, h * 0.78, 0, h);
    baseG.addColorStop(0, 'rgba(34, 30, 26, 0)'); baseG.addColorStop(1, 'rgba(34, 30, 26, 0.94)');
    ctx.fillStyle = baseG; ctx.fillRect(0, h * 0.78, w, h * 0.22);
  }, true, true);

  // 4. Traditional Finnish Yellow Farmhouse Clapboard Siding (Keltainen Talo!)
  const yellowHouseTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e5a823'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) {
      ctx.fillStyle = 'rgba(255, 232, 150, 0.26)'; ctx.fillRect(0, y, w, 4);
      ctx.fillStyle = 'rgba(120, 74, 12, 0.34)'; ctx.fillRect(0, y + 20, w, 4);
    }
    // Subtle weathered wood grain streaks
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = 'rgba(145, 92, 16, 0.14)';
      ctx.fillRect(rand() * w, rand() * h, 24 + rand() * 44, 2);
    }
  }, true, true);

  // 5. Traditional Finnish Falu-Red Vertical Board-and-Batten Barn Siding (Kakaristo Barn!)
  const faluRedTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8b261d'; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 28) {
      ctx.fillStyle = 'rgba(42, 10, 8, 0.45)'; ctx.fillRect(x, 0, 4, h);
      ctx.fillStyle = 'rgba(185, 68, 52, 0.25)'; ctx.fillRect(x + 4, 0, 5, h);
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = 'rgba(58, 16, 12, 0.18)';
      ctx.fillRect(rand() * w, rand() * h, 2, 24 + rand() * 48);
    }
  }, true, true);

  // 6. Traditional White-Framed 6-Pane Nordic Window Texture
  const nordicWindowTex = makeTex(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    // Dark reflective interior glass
    const g = ctx.createLinearGradient(0, 24, 0, h - 24);
    g.addColorStop(0, '#1e354d'); g.addColorStop(0.5, '#122030'); g.addColorStop(1, '#263a4f');
    ctx.fillStyle = g; ctx.fillRect(22, 22, w - 44, h - 44);
    // Diagonal window reflection sheen
    ctx.fillStyle = 'rgba(219, 238, 255, 0.20)';
    ctx.beginPath(); ctx.moveTo(22, 90); ctx.lineTo(140, 22); ctx.lineTo(185, 22); ctx.lineTo(22, 145); ctx.closePath(); ctx.fill();
    // Crisp white wooden mullions
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.47, 22, w * 0.06, h - 44);
    ctx.fillRect(22, h * 0.36, w - 44, 12);
    ctx.fillRect(22, h * 0.66, w - 44, 12);
  });

  // 7. Secto Rally Finland Start & Wolf Power Stage Finish Banners + Sponsor Fence + Suomi Flag
  const makeArchTex = (bg, title, sub, barCol) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // Finnish flag blue/white Nordic cross motifs on both flanks
    [0, w - 160].forEach((ox) => {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(ox, 0, 160, h);
      ctx.fillStyle = '#003580'; ctx.fillRect(ox, h * 0.36, 160, h * 0.28); ctx.fillRect(ox + 56, 0, 44, h);
    });
    ctx.fillStyle = barCol; ctx.fillRect(160, 0, w - 320, 18); ctx.fillRect(160, h - 18, w - 320, 18);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w * 0.5, h * 0.42);
    ctx.fillStyle = '#facc15'; ctx.font = '800 32px JetBrains Mono, monospace';
    ctx.fillText(sub, w * 0.5, h * 0.76);
  });

  const sponsorFenceTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#003580'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, 24); ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 24, w, 10); ctx.fillRect(0, h - 34, w, 10);
    ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('secto  ·  RALLY FINLAND  ·  WRC', w * 0.5, h * 0.52);
  });

  const suomiFlagTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#003580';
    ctx.fillRect(0, h * 0.36, w, h * 0.28);
    ctx.fillRect(w * 0.28, 0, w * 0.18, h);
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
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 18; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.moveTo(28, 194); ctx.quadraticCurveTo(128, 80, 228, 194); ctx.lineTo(228, 210); ctx.lineTo(28, 210); ctx.closePath(); ctx.fill();
    ctx.font = '900 44px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JUMP', w * 0.5, 76);
  });

  const makeBoard = (txt, bg, fg) => makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fg; ctx.font = '900 72px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, w * 0.5, h * 0.52);
  });

  const strawTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#d4a64a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rand() > 0.5 ? '#e4be67' : '#a87826';
      ctx.fillRect(rand() * w, rand() * h, 14, 2);
    }
    ctx.fillStyle = '#6b4f2a'; ctx.fillRect(w * 0.25, 0, 5, h); ctx.fillRect(w * 0.75, 0, 5, h);
  });

  return {
    gravelAlbedo, gravelBump, ditchTex, birchBarkTex,
    yellowHouseTex, faluRedTex, nordicWindowTex,
    startArchTex: makeArchTex('#002b66', 'SECTO RALLY FINLAND', 'SS19 OUNINPOHJA · ROLLERCOASTER START', '#38bdf8'),
    finishArchTex: makeArchTex('#0f172a', 'OUNINPOHJA · FINISH', 'WOLF POWER STAGE · FLYING FINISH', '#facc15'),
    sponsorFenceTex, suomiFlagTex, wrcTapeTex, jumpSignTex, strawTex,
    board150Tex: makeBoard('150m', '#f8fafc', '#003580'),
    board100Tex: makeBoard('100m', '#f8fafc', '#dc2626'),
    board50Tex:  makeBoard('50m',  '#f8fafc', '#dc2626'),
    boardStopTex: makeBoard('STOP', '#dc2626', '#ffffff')
  };
}

// =========================================================================
// 4. EXTRA HIGH-FIDELITY OUNINPOHJA STAGE BUILDER (Grok-Ready Contract!)
//    - 7.5m high-res ±92m culled boreal terrain + sculpted lake cove basin
//    - 4-layer instanced boreal flora (Spruce, Scots Pine, Silver Birch, Grass + Wild Lupines)
//    - Hand-crafted Yellow House, Kakaristo Red Barn, Lake Jetty, Fences & Power Lines
// =========================================================================
function buildOuninpohjaFullStage(trackDef, sharedTex) {
  const tex = sharedTex;
  const group = new THREE.Group();
  group.name = `Stage_${trackDef.title}`;

  const projected = projectGpsToLocal(trackDef.gpsPoints);
  const localPts = projected.pts;
  const ctrlPts = localPts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const spline = new THREE.CatmullRomCurve3(ctrlPts, false, 'centripetal', 0.42);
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
      jump: interpProp(t, 'jump'),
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

  const sStart       = samples[Math.min(7, samples.length - 1)];
  const sCrest1      = findLandmarkSample('crest1', 0.14);
  const sYellowHouse = findLandmarkSample('yellowHouse', 0.27);
  const sLakeCove    = findLandmarkSample('lakeCove', 0.39);
  const sCrest2      = findLandmarkSample('crest2', 0.51);
  const sCrest3      = findLandmarkSample('crest3', 0.63);
  const sKakaristo   = findLandmarkSample('kakaristo', 0.79);
  const sFinishCrest = findLandmarkSample('finishCrest', 0.92);
  const sFinish      = samples[Math.max(0, samples.length - 12)];

  // Boreal Lake Ouninjärvi Cove World Center (nestled cleanly on outer +X/West side of Lake Sweeper!)
  const lakeCenter = new THREE.Vector3(
    sLakeCove.pos.x + sLakeCove.left.x * 48.0,
    sLakeCove.pos.y - 2.8,
    sLakeCove.pos.z + sLakeCove.left.z * 48.0
  );

  // -----------------------------------------------------------------------
  // A. HIGH-FIDELITY PBR GRAVEL ROAD RIBBON + 3D ROADSIDE DRAINAGE DITCHES
  // -----------------------------------------------------------------------
  const hw = STAGE_CONFIG.halfWidth;
  const dw = STAGE_CONFIG.ditchWidth;
  const dd = STAGE_CONFIG.ditchDepth;

  const mats = {
    gravel: new THREE.MeshStandardMaterial({
      map: tex.gravelAlbedo, bumpMap: tex.gravelBump, bumpScale: 0.048,
      roughness: 0.90, metalness: 0.02
    }),
    ditch: new THREE.MeshStandardMaterial({ map: tex.ditchTex, roughness: 0.96, metalness: 0.02 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.38 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x26303d, metalness: 0.55, roughness: 0.48 }),
    woodStake: new THREE.MeshStandardMaterial({ color: 0x7a5738, roughness: 0.92 }),
    woodWeather: new THREE.MeshStandardMaterial({ color: 0x6b5847, roughness: 0.94 }),
    yellowHouse: new THREE.MeshStandardMaterial({ map: tex.yellowHouseTex, roughness: 0.84 }),
    faluRed: new THREE.MeshStandardMaterial({ map: tex.faluRedTex, roughness: 0.88 }),
    whiteTrim: new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.68 }),
    slateRoof: new THREE.MeshStandardMaterial({ color: 0x2b313a, roughness: 0.72, metalness: 0.22 }),
    brick: new THREE.MeshStandardMaterial({ color: 0x8f3a2e, roughness: 0.92 }),
    windowPane: new THREE.MeshPhysicalMaterial({ map: tex.nordicWindowTex, roughness: 0.14, metalness: 0.18, clearcoat: 0.9 }),
    wrcTape: new THREE.MeshStandardMaterial({ map: tex.wrcTapeTex, roughness: 0.45, side: THREE.DoubleSide }),
    sponsorFence: new THREE.MeshStandardMaterial({ map: tex.sponsorFenceTex, roughness: 0.52, side: THREE.DoubleSide }),
    suomiFlag: new THREE.MeshStandardMaterial({ map: tex.suomiFlagTex, roughness: 0.60, side: THREE.DoubleSide }),
    jumpSign: new THREE.MeshStandardMaterial({ map: tex.jumpSignTex, roughness: 0.38 }),
    straw: new THREE.MeshStandardMaterial({ map: tex.strawTex, roughness: 0.94 }),
    tireRed: new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.78 }),
    tireWhite: new THREE.MeshStandardMaterial({ color: 0xe8edf3, roughness: 0.74 }),
    archBlue: new THREE.MeshStandardMaterial({ color: 0x002b66, roughness: 0.45 }),
    startBanner: new THREE.MeshStandardMaterial({ map: tex.startArchTex, roughness: 0.36 }),
    finishBanner: new THREE.MeshStandardMaterial({ map: tex.finishArchTex, roughness: 0.36 }),
    tentBlue: new THREE.MeshStandardMaterial({ color: 0x003580, roughness: 0.68, side: THREE.DoubleSide }),
    tentWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72, side: THREE.DoubleSide }),
    board150: new THREE.MeshStandardMaterial({ map: tex.board150Tex, roughness: 0.38 }),
    board100: new THREE.MeshStandardMaterial({ map: tex.board100Tex, roughness: 0.38 }),
    board50:  new THREE.MeshStandardMaterial({ map: tex.board50Tex, roughness: 0.38 }),
    boardStop: new THREE.MeshStandardMaterial({ map: tex.boardStopTex, roughness: 0.38 }),
    lakeWater: new THREE.MeshPhysicalMaterial({
      color: 0x16425b, roughness: 0.08, metalness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.06, transparent: true, opacity: 0.88
    }),
    jumpDebug: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.56, side: THREE.DoubleSide })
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

  // Main 7-column Crowned Finnish Gravel Road Ribbon (smooth parabolic crown!)
  buildRibbon([
    () => ({ lat: -hw,        dy: 0.000, u: 0.00 }),
    () => ({ lat: -hw * 0.68, dy: 0.042, u: 0.16 }),
    () => ({ lat: -hw * 0.34, dy: 0.068, u: 0.33 }),
    () => ({ lat:  0.0,       dy: 0.082, u: 0.50 }),
    () => ({ lat:  hw * 0.34, dy: 0.068, u: 0.67 }),
    () => ({ lat:  hw * 0.68, dy: 0.042, u: 0.84 }),
    () => ({ lat:  hw,        dy: 0.000, u: 1.00 })
  ], mats.gravel, 1 / 12);

  // Authentic Sculpted Finnish Grassy Drainage Ditches & Outer Berms on BOTH Verges!
  buildRibbon([
    () => ({ lat: -hw - dw - 2.6, dy: -4.2, u: 0.00 }),
    () => ({ lat: -hw - dw,       dy:  0.12, u: 0.35 }),
    () => ({ lat: -hw - dw * 0.48,dy: -dd,   u: 0.68 }),
    () => ({ lat: -hw,            dy:  0.00, u: 1.00 })
  ], mats.ditch, 1 / 10);

  buildRibbon([
    () => ({ lat: hw,            dy:  0.00, u: 1.00 }),
    () => ({ lat: hw + dw * 0.48,dy: -dd,   u: 0.68 }),
    () => ({ lat: hw + dw,       dy:  0.12, u: 0.35 }),
    () => ({ lat: hw + dw + 2.6, dy: -4.2,  u: 0.00 })
  ], mats.ditch, 1 / 10);

  // Toggleable Blind Jump Crest Inspection Overlay
  const zoneDebugGroup = new THREE.Group();
  zoneDebugGroup.visible = false;
  group.add(zoneDebugGroup);
  const dbgJ = buildRibbon([
    () => ({ lat: -hw, dy: 0.18, u: 0 }),
    () => ({ lat:  hw, dy: 0.18, u: 1 })
  ], mats.jumpDebug, 1 / 10, (s) => s.jump > 0.35);
  if (dbgJ) { group.remove(dbgJ); zoneDebugGroup.add(dbgJ); }

  // -----------------------------------------------------------------------
  // B. EXTRA HIGH-RESOLUTION ±92m CULLED BOREAL TERRAIN + LAKE COVE BASIN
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

    if (!nearest) return { active: false, y: 0, dist: Infinity, inLake: false };
    const dMin = Math.sqrt(minDistSq);
    if (dMin > maxCorridorD) return { active: false, y: nearest.pos.y - 16, dist: dMin, inLake: false };

    const roadShelf = nearest.pos.y - 0.55;
    if (dMin < 6.4) return { active: true, y: roadShelf, dist: dMin, inLake: false };

    // Sculpt shimmering Lake Ouninjärvi boreal cove basin right beside the Lake Sweeper!
    if (!trackDef.isCustom) {
      const dLake = Math.hypot(wx - lakeCenter.x, wz - lakeCenter.z);
      if (dLake < 46 && dMin > 9.5) {
        const basin = Math.cos((dLake / 46) * Math.PI * 0.5);
        const lakeY = lakeCenter.y - 4.2 * basin * basin;
        const blend = THREE.MathUtils.smoothstep(dMin, 9.5, 16.5);
        return { active: true, y: THREE.MathUtils.lerp(roadShelf, lakeY, blend), dist: dMin, inLake: dLake < 39 };
      }
    }

    const idwY = ySum / Math.max(1e-6, wSum);
    const tFromShelf = THREE.MathUtils.smoothstep(dMin, 6.4, 15.5);

    // Undulating Central Finland glacial esker ridges & Kakaristo natural spectator bowl!
    const eskers = (noise2(wx * 0.028, wz * 0.028) - 0.44) * 14.5 + (noise2(wx * 0.075, wz * 0.075) - 0.48) * 3.8;
    const dKak = Math.hypot(wx - sKakaristo.pos.x, wz - sKakaristo.pos.z);
    const kakBowl = (dKak < 48 && dMin > 12.0) ? THREE.MathUtils.smoothstep(dMin, 12.0, 32.0) * (1 - dKak / 48) * 6.5 : 0;
    const edgeDrop = -13.0 * Math.pow(THREE.MathUtils.smoothstep(dMin, maxCorridorD * 0.72, maxCorridorD), 1.6);

    // Flatten a neat terrace right under the Yellow House farmhouse yard!
    const dYH = Math.hypot(wx - (sYellowHouse.pos.x + sYellowHouse.left.x * 16), wz - (sYellowHouse.pos.z + sYellowHouse.left.z * 16));
    let targetY = idwY + (eskers + kakBowl) * tFromShelf + edgeDrop;
    if (!trackDef.isCustom && dYH < 18) {
      const flatT = 1 - THREE.MathUtils.smoothstep(dYH, 9, 18);
      targetY = THREE.MathUtils.lerp(targetY, sYellowHouse.pos.y - 1.2, flatT);
    }

    return { active: true, y: THREE.MathUtils.lerp(roadShelf, targetY, tFromShelf), dist: dMin, inLake: false };
  }

  let terrainCullPct = 0;
  const terrainMesh = (function buildTightBorealTerrain() {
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
    // Rich Finnish summer boreal palette: lush moss, sunlit hayfield meadow, pine-needle loam & pale granite!
    const cMoss     = new THREE.Color(0x2e4a24);
    const cMeadow   = new THREE.Color(0x4d7031);
    const cHayGold  = new THREE.Color(0x8c873e);
    const cGranite  = new THREE.Color(0x7c7d78);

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

        const meadowN = noise2(x * 0.042, z * 0.042);
        tmpC.copy(cMoss).lerp(cMeadow, THREE.MathUtils.smoothstep(meadowN, 0.25, 0.72));
        // Sunlit golden hayfield clearings near Yellow House & Kakaristo farm!
        const nearFarm = Math.min(
          Math.hypot(x - sYellowHouse.pos.x, z - sYellowHouse.pos.z),
          Math.hypot(x - sKakaristo.pos.x, z - sKakaristo.pos.z)
        );
        if (nearFarm < 46) tmpC.lerp(cHayGold, (1 - nearFarm / 46) * 0.55);
        tmpC.lerp(cGranite, THREE.MathUtils.smoothstep(slope, 0.42, 0.92) * 0.85);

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
  // C. EXTRA HIGH-FIDELITY 4-LAYER INSTANCED BOREAL FOREST & ROADSIDE FLORA
  //    Layer 1: Nordic Spruce & Scots Pine (1,100 trees)
  //    Layer 2: Papery White-Barked Finnish Silver Birch (680 trees!)
  //    Layer 3: Dense Roadside Grass Tufts & Purple Finnish Wild Lupines (1,400!)
  //    Layer 4: Mossy Glacial Granite Erratics & Fallen Birch Logs (260!)
  // -----------------------------------------------------------------------
  const dummy = new THREE.Object3D();

  (function buildHighFidelityBorealFlora() {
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

    // 1. Tall 4-Tier Nordic Spruce Geometry (extra layered silhouette!)
    const sp1 = new THREE.ConeGeometry(2.35, 3.8, 7); sp1.translate(0, 4.2, 0);
    const sp2 = new THREE.ConeGeometry(1.90, 3.6, 7); sp2.translate(0, 6.6, 0);
    const sp3 = new THREE.ConeGeometry(1.38, 3.2, 7); sp3.translate(0, 8.9, 0);
    const sp4 = new THREE.ConeGeometry(0.82, 2.6, 7); sp4.translate(0, 10.9, 0);
    const spruceFoliageGeo = mergeGeos([sp1, sp2, sp3, sp4]);
    const spruceTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 3.8, 6); spruceTrunkGeo.translate(0, 1.9, 0);

    // 2. Iconic Finnish Silver Birch Geometry (forked slender white trunk + airy 4-cluster foliage!)
    const bt1 = new THREE.CylinderGeometry(0.09, 0.21, 6.4, 7); bt1.translate(0, 3.2, 0);
    const bt2 = new THREE.CylinderGeometry(0.05, 0.09, 2.6, 5); bt2.rotateZ(-0.42); bt2.translate(0.55, 5.2, 0.1);
    const birchTrunkGeo = mergeGeos([bt1, bt2]);
    // Re-generate clean cylindrical UV for papery white birch bark!
    const bPos = birchTrunkGeo.attributes.position;
    const bUvs = new Float32Array(bPos.count * 2);
    for (let i = 0; i < bPos.count; i++) {
      const x = bPos.getX(i), y = bPos.getY(i), z = bPos.getZ(i);
      bUvs[i * 2] = (Math.atan2(x, z) / (Math.PI * 2)) + 0.5;
      bUvs[i * 2 + 1] = y * 0.25;
    }
    birchTrunkGeo.setAttribute('uv', new THREE.BufferAttribute(bUvs, 2));

    const bf1 = new THREE.DodecahedronGeometry(1.85, 0); bf1.translate(-0.2, 6.6, 0.0);
    const bf2 = new THREE.DodecahedronGeometry(1.50, 0); bf2.translate( 1.0, 6.0, 0.25);
    const bf3 = new THREE.DodecahedronGeometry(1.40, 0); bf3.translate(-0.85, 5.5, -0.4);
    const bf4 = new THREE.DodecahedronGeometry(1.25, 0); bf4.translate( 0.25, 7.9, -0.15);
    const birchFoliageGeo = mergeGeos([bf1, bf2, bf3, bf4]);

    // 3. Roadside Grass Tuft + Tall Finnish Wild Lupine Spire Geometry!
    const gBlade1 = new THREE.ConeGeometry(0.28, 0.72, 4); gBlade1.rotateZ(0.22); gBlade1.translate(0.10, 0.34, 0);
    const gBlade2 = new THREE.ConeGeometry(0.26, 0.66, 4); gBlade2.rotateZ(-0.26); gBlade2.translate(-0.10, 0.30, 0.08);
    const gBlade3 = new THREE.ConeGeometry(0.24, 0.60, 4); gBlade3.rotateX(0.24); gBlade3.translate(0, 0.28, -0.09);
    const grassTuftGeo = mergeGeos([gBlade1, gBlade2, gBlade3]);
    const lupineGeo = new THREE.ConeGeometry(0.11, 0.78, 5); lupineGeo.translate(0, 0.52, 0);

    const spruces = [], birches = [], tufts = [], lupines = [], rocks = [];
    let pSeed = 6176;
    const prand = () => { pSeed = (pSeed * 16807) % 2147483647; return (pSeed - 1) / 2147483646; };

    // Dense Boreal Forest Walls (hugging tightly 7.6m..60m from the fast gravel ribbon!)
    for (let i = 0; i < 6200 && (spruces.length + birches.length) < 1780; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const offset = 7.8 + Math.pow(prand(), 1.25) * 54.0;
      const tx = s.pos.x + s.left.x * side * offset + (prand() - 0.5) * 8;
      const tz = s.pos.z + s.left.z * side * offset + (prand() - 0.5) * 8;

      // Keep Yellow House yard, Kakaristo spectator bowl & Lake water clear of trees!
      if (!trackDef.isCustom) {
        if (Math.hypot(tx - sYellowHouse.pos.x, tz - sYellowHouse.pos.z) < 28) continue;
        if (Math.hypot(tx - sKakaristo.pos.x, tz - sKakaristo.pos.z) < 38) continue;
      }
      const tr = evaluateCorridorTerrain(tx, tz);
      if (!tr.active || tr.inLake || tr.dist < 7.6) continue;

      const item = { x: tx, y: tr.y - 0.45, z: tz, sc: 0.72 + prand() * 0.72, ry: prand() * Math.PI * 2, shade: prand() };
      // Silver Birches cluster closer to the sunlit roadside verge — authentic Rally Finland!
      if ((offset < 18 && prand() < 0.58) || prand() < 0.34) birches.push(item);
      else spruces.push(item);
    }

    // Dense Roadside Tall Grass & Vivid Purple/Pink Finnish Wild Lupines (hugging 4.7m..12.5m!)
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      [-1, 1].forEach((side) => {
        for (let k = 0; k < 2; k++) {
          const lat = side * (hw + 0.75 + prand() * 5.8);
          const gx = s.pos.x + s.left.x * lat + (prand() - 0.5) * 2.2;
          const gz = s.pos.z + s.left.z * lat + (prand() - 0.5) * 2.2;
          const tr = evaluateCorridorTerrain(gx, gz);
          if (!tr.active || tr.inLake) continue;
          const gy = Math.abs(lat) < hw + dw + 0.5 ? s.pos.y - dd * 0.45 : tr.y;
          if (tufts.length < 950) tufts.push({ x: gx, y: gy - 0.05, z: gz, sc: 0.75 + prand() * 0.75, ry: prand() * Math.PI * 2, shade: prand() });
          if (prand() < 0.42 && lupines.length < 480) {
            lupines.push({ x: gx + (prand() - 0.5) * 0.5, y: gy, z: gz + (prand() - 0.5) * 0.5, sc: 0.75 + prand() * 0.6, ry: prand() * Math.PI * 2, col: prand() });
          }
        }
      });
    }

    // Mossy Glacial Granite Erratics flanking ditches & lake shore!
    for (let i = 0; i < 900 && rocks.length < 240; i++) {
      const s = samples[Math.floor(prand() * samples.length)];
      const side = prand() < 0.5 ? -1 : 1;
      const off = 6.8 + prand() * 34.0;
      const rx = s.pos.x + s.left.x * side * off, rz = s.pos.z + s.left.z * side * off;
      const tr = evaluateCorridorTerrain(rx, rz);
      if (!tr.active || tr.dist < 6.4) continue;
      rocks.push({ x: rx, y: tr.y, z: rz, sx: 0.7 + prand() * 1.9, sy: 0.5 + prand() * 1.1, sz: 0.7 + prand() * 1.7, ry: prand() * Math.PI * 2 });
    }

    const spTrunkI = new THREE.InstancedMesh(spruceTrunkGeo, new THREE.MeshStandardMaterial({ color: 0x523826, roughness: 0.94 }), spruces.length);
    const spFolI   = new THREE.InstancedMesh(spruceFoliageGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, flatShading: true }), spruces.length);
    const cSp1 = new THREE.Color(0x173520), cSp2 = new THREE.Color(0x274d2c), tmpC = new THREE.Color();
    spruces.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.92 + t.shade * 0.28), t.sc); dummy.updateMatrix();
      spTrunkI.setMatrixAt(i, dummy.matrix); spFolI.setMatrixAt(i, dummy.matrix);
      spFolI.setColorAt(i, tmpC.copy(cSp1).lerp(cSp2, t.shade));
    });
    if (spFolI.instanceColor) spFolI.instanceColor.needsUpdate = true;

    const biTrunkI = new THREE.InstancedMesh(birchTrunkGeo, new THREE.MeshStandardMaterial({ map: tex.birchBarkTex, roughness: 0.84 }), birches.length);
    const biFolI   = new THREE.InstancedMesh(birchFoliageGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, flatShading: true }), birches.length);
    const cBi1 = new THREE.Color(0x4b7c2e), cBi2 = new THREE.Color(0x6e9c38), cBiGold = new THREE.Color(0xb8a034);
    birches.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc * (0.90 + t.shade * 0.25), t.sc); dummy.updateMatrix();
      biTrunkI.setMatrixAt(i, dummy.matrix); biFolI.setMatrixAt(i, dummy.matrix);
      tmpC.copy(cBi1).lerp(t.shade > 0.78 ? cBiGold : cBi2, t.shade);
      biFolI.setColorAt(i, tmpC);
    });
    if (biFolI.instanceColor) biFolI.instanceColor.needsUpdate = true;

    const tuftI = new THREE.InstancedMesh(grassTuftGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, flatShading: true }), tufts.length);
    const cG1 = new THREE.Color(0x3f6428), cG2 = new THREE.Color(0x6d8c38);
    tufts.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0);
      dummy.scale.set(t.sc, t.sc, t.sc); dummy.updateMatrix();
      tuftI.setMatrixAt(i, dummy.matrix);
      tuftI.setColorAt(i, tmpC.copy(cG1).lerp(cG2, t.shade));
    });
    if (tuftI.instanceColor) tuftI.instanceColor.needsUpdate = true;

    const lupI = new THREE.InstancedMesh(lupineGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true }), lupines.length);
    const lupCols = [0x7c3aed, 0x9333ea, 0xc026d3, 0xec4899, 0xe2e8f0].map((h) => new THREE.Color(h));
    lupines.forEach((l, i) => {
      dummy.position.set(l.x, l.y, l.z); dummy.rotation.set(0, l.ry, 0);
      dummy.scale.set(l.sc, l.sc, l.sc); dummy.updateMatrix();
      lupI.setMatrixAt(i, dummy.matrix);
      lupI.setColorAt(i, lupCols[Math.floor(l.col * lupCols.length) % lupCols.length]);
    });
    if (lupI.instanceColor) lupI.instanceColor.needsUpdate = true;

    const rockI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: 0x777a78, roughness: 0.92, flatShading: true }), rocks.length);
    rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.sy * 0.3, r.z); dummy.rotation.set(i * 0.4, r.ry, i * 0.2);
      dummy.scale.set(r.sx, r.sy, r.sz); dummy.updateMatrix();
      rockI.setMatrixAt(i, dummy.matrix);
    });

    group.add(spTrunkI, spFolI, biTrunkI, biFolI, tuftI, lupI, rockI);
  })();

  // -----------------------------------------------------------------------
  // D. INSTANCED FINNISH ROADSIDE INFRASTRUCTURE:
  //    Wooden Split-Rail Fences (Riukuaita), Telephone Poles + Wires,
  //    WRC Tape, Sponsor Fences, Hay Bales, Spectators & Waving Suomi Flags!
  // -----------------------------------------------------------------------
  const wavingFlags = [];

  (function buildRallyInfrastructure() {
    const stakeMats = [], tapeMats = [], fenceMats = [], woodRailPostMats = [], woodRailBarMats = [];
    const telPoleMats = [], wirePtsList = [], crowdSpots = [];

    for (let i = 4; i < samples.length - 6; i++) {
      const s = samples[i];
      const nearYH   = Math.abs(s.s - sYellowHouse.s) < 95;
      const nearKak  = Math.abs(s.s - sKakaristo.s) < 110;
      const nearJump = s.jump > 0.35;

      // Red/White WRC Spectator Tape & Stakes in spectator arenas and jump zones
      if ((nearYH || nearKak || nearJump) && i % 2 === 0) {
        [-1, 1].forEach((side) => {
          const lat = side * (hw + dw + 0.45);
          dummy.position.copy(roadPoint(s, lat, 0.56));
          dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          stakeMats.push(dummy.matrix.clone());
          if (i + 2 < samples.length) {
            const pA = roadPoint(s, lat, 0.88), pB = roadPoint(samples[i + 2], lat, 0.88);
            dummy.position.copy(pA).lerp(pB, 0.5); dummy.lookAt(pB); dummy.scale.set(1, 1, pA.distanceTo(pB)); dummy.updateMatrix();
            tapeMats.push(dummy.matrix.clone());
          }
        });
      }

      // Secto Rally Finland Trackside Sponsor Fences at Yellow House, Kakaristo & Wolf Finish!
      if ((nearYH && Math.abs(s.s - sYellowHouse.s) < 46 && i % 3 === 0) ||
          (nearKak && Math.abs(s.s - sKakaristo.s) < 55 && i % 3 === 0) ||
          (Math.abs(s.s - sFinishCrest.s) < 42 && i % 3 === 0)) {
        [-1, 1].forEach((side) => {
          dummy.position.copy(roadPoint(s, side * (hw + dw + 0.90), 0.54));
          dummy.rotation.set(0, s.yaw + (side > 0 ? Math.PI / 2 : -Math.PI / 2), 0);
          dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          fenceMats.push(dummy.matrix.clone());
        });
      }

      // Rustic Finnish Split-Rail Wooden Farm Fences (Riukuaita) along Yellow House & Kakaristo meadows!
      if ((nearYH && Math.abs(s.s - sYellowHouse.s) < 75 && i % 2 === 0) || (nearKak && Math.abs(s.s - sKakaristo.s) < 75 && i % 2 === 0)) {
        const side = nearYH ? 1 : -1;
        const lat = side * (hw + dw + 3.2);
        const p0 = roadPoint(s, lat, 0.55);
        dummy.position.copy(p0); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        woodRailPostMats.push(dummy.matrix.clone());
        if (i + 2 < samples.length) {
          const p1 = roadPoint(samples[i + 2], lat, 0.55);
          const len = p0.distanceTo(p1);
          [0.35, 0.78].forEach((hy) => {
            dummy.position.copy(p0).lerp(p1, 0.5); dummy.position.y += hy - 0.55;
            dummy.lookAt(p1.x, p1.y + hy - 0.55, p1.z); dummy.scale.set(1, 1, len); dummy.updateMatrix();
            woodRailBarMats.push(dummy.matrix.clone());
          });
        }
      }

      // Iconic Rural Finnish Wooden Telephone Poles + Overhead Power Lines along right side (-X)!
      if (i % 18 === 0) {
        const p = roadPoint(s, -(hw + dw + 2.4), 0);
        const tr = evaluateCorridorTerrain(p.x, p.z);
        const py = tr.active ? tr.y : p.y;
        dummy.position.set(p.x, py + 4.4, p.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        telPoleMats.push(dummy.matrix.clone());
        wirePtsList.push(new THREE.Vector3(p.x, py + 8.4, p.z));
      }

      // Packed Finnish Rally Fans + Waving Suomi Flags at Yellow House & Kakaristo Arena!
      if ((nearYH || nearKak) && i % 2 === 0) {
        [-1, 1].forEach((side) => {
          const rows = nearKak ? 4 : 3;
          for (let r = 0; r < rows; r++) {
            const lat = side * (hw + dw + 2.2 + r * 2.0 + ((i * 7 + r * 5) % 8) * 0.14);
            const wx = s.pos.x + s.left.x * lat + (hash2(i, r * 11) - 0.5) * 1.4;
            const wz = s.pos.z + s.left.z * lat + (hash2(r * 13, i) - 0.5) * 1.4;
            const tr = evaluateCorridorTerrain(wx, wz);
            if (tr.active && !tr.inLake && tr.dist > hw + dw + 1.2) {
              crowdSpots.push({ x: wx, y: tr.y, z: wz, yaw: s.yaw + (side > 0 ? Math.PI : 0), colIdx: (i + r) % 6 });
              if (r === 1 && i % 8 === 0 && wavingFlags.length < 18) {
                const fGrp = new THREE.Group();
                fGrp.position.set(wx, tr.y, wz);
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 3.6, 5), mats.steel); pole.position.y = 1.8; fGrp.add(pole);
                const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.90), mats.suomiFlag);
                cloth.position.set(0.74, 3.12, 0); cloth.userData.phase = i * 0.6; fGrp.add(cloth);
                group.add(fGrp);
                wavingFlags.push(cloth);
              }
            }
          }
        });
      }
    }

    if (stakeMats.length) {
      const iM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 1.22, 0.075), mats.woodStake, stakeMats.length);
      stakeMats.forEach((m, i) => iM.setMatrixAt(i, m)); group.add(iM);
    }
    if (tapeMats.length) {
      const iM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.105, 1.0), mats.wrcTape, tapeMats.length);
      tapeMats.forEach((m, i) => iM.setMatrixAt(i, m)); group.add(iM);
    }
    if (fenceMats.length) {
      const iM = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 0.98, 0.08), mats.sponsorFence, fenceMats.length);
      fenceMats.forEach((m, i) => iM.setMatrixAt(i, m)); group.add(iM);
    }
    if (woodRailPostMats.length) {
      const pM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.065, 1.25, 6), mats.woodWeather, woodRailPostMats.length);
      woodRailPostMats.forEach((m, i) => pM.setMatrixAt(i, m)); group.add(pM);
    }
    if (woodRailBarMats.length) {
      const bM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.09, 1.0), mats.woodWeather, woodRailBarMats.length);
      woodRailBarMats.forEach((m, i) => bM.setMatrixAt(i, m)); group.add(bM);
    }
    if (telPoleMats.length) {
      const tpM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.16, 8.8, 7), mats.woodWeather, telPoleMats.length);
      const xArmM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.12, 0.12), mats.woodWeather, telPoleMats.length);
      telPoleMats.forEach((m, i) => {
        tpM.setMatrixAt(i, m);
        const xm = m.clone(); xm.elements[13] += 3.9; xArmM.setMatrixAt(i, xm);
      });
      group.add(tpM, xArmM);
      // Continuous hanging overhead telephone line catenary!
      if (wirePtsList.length >= 2) {
        const linePts = [];
        for (let k = 0; k < wirePtsList.length - 1; k++) {
          const a = wirePtsList[k], b = wirePtsList[k + 1];
          for (let step = 0; step < 5; step++) {
            const u = step / 5;
            const p = a.clone().lerp(b, u);
            p.y -= Math.sin(u * Math.PI) * 0.95;
            linePts.push(p);
          }
        }
        linePts.push(wirePtsList[wirePtsList.length - 1]);
        const wireGeo = new THREE.BufferGeometry().setFromPoints(linePts);
        group.add(new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.65 })));
      }
    }
    if (crowdSpots.length) {
      const bI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.19, 0.17, 1.18, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true }), crowdSpots.length);
      const hI = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.145, 0), new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.85, flatShading: true }), crowdSpots.length);
      const palette = [0x003580, 0xf8fafc, 0xef4444, 0xf59e0b, 0x10b981, 0x1e293b].map((h) => new THREE.Color(h));
      crowdSpots.forEach((c, idx) => {
        dummy.position.set(c.x, c.y + 0.64, c.z); dummy.rotation.set(0, c.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        bI.setMatrixAt(idx, dummy.matrix); bI.setColorAt(idx, palette[c.colIdx]);
        dummy.position.set(c.x, c.y + 1.42, c.z); dummy.updateMatrix();
        hI.setMatrixAt(idx, dummy.matrix);
      });
      if (bI.instanceColor) bI.instanceColor.needsUpdate = true;
      group.add(bI, hI);
    }
  })();

  // -----------------------------------------------------------------------
  // E. HAND-CRAFTED FINNISH SIGNATURE LANDMARKS:
  //    1. The Yellow House (Keltainen Talo) & Red Sauna Shed
  //    2. Shimmering Boreal Lake Ouninjärvi Cove & Wooden Sauna Dock
  //    3. Kakaristo Falu-Red Barn, Chicane, Broadcast Tower & VIP Tents
  //    4. Secto Start & Wolf Power Stage Finish Arches + FIA Jump/Distance Boards
  // -----------------------------------------------------------------------
  const landmarks = new THREE.Group();
  group.add(landmarks);

  const buildSectoArch = (sample, bannerMat) => {
    const ag = new THREE.Group();
    ag.position.copy(sample.pos); ag.rotation.y = sample.yaw;
    landmarks.add(ag);
    const hs = 5.1, h = 5.2;
    [-hs, hs].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 1.35), mats.steel); base.position.set(px, 0.17, 0); ag.add(base);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.90, h, 0.90), mats.archBlue); col.position.set(px, h * 0.5 + 0.18, 0); col.castShadow = true; ag.add(col);
    });
    const span = new THREE.Mesh(
      new THREE.BoxGeometry(hs * 2 + 0.90, 1.50, 0.84),
      [mats.archBlue, mats.archBlue, mats.archBlue, mats.archBlue, bannerMat, bannerMat]
    );
    span.position.set(0, h + 0.32, 0); span.castShadow = true; ag.add(span);
  };

  buildSectoArch(sStart, mats.startBanner);
  buildSectoArch(sFinish, mats.finishBanner);

  // FIA Yellow Diamond JUMP Warning Signs before all 4 Major Crests!
  [sCrest1, sYellowHouse, sCrest2, sCrest3, sFinishCrest].forEach((sc) => {
    const sPre = samples[Math.max(0, sc.idx - 10)];
    [-1, 1].forEach((side) => {
      const sg = new THREE.Group();
      sg.position.copy(roadPoint(sPre, side * (hw + 0.95), 0));
      sg.rotation.y = sPre.yaw + Math.PI;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.5, 6), mats.steel); post.position.y = 1.25; sg.add(post);
      const brd = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.86, 0.05), mats.jumpSign); brd.position.y = 2.40; brd.rotation.z = Math.PI / 4; sg.add(brd);
      landmarks.add(sg);
    });
  });

  // 1. THE LEGENDARY YELLOW HOUSE (Keltainen Talo) Perched Right Above the Jump Crest!
  if (!trackDef.isCustom) {
    const yh = new THREE.Group();
    const pYH = roadPoint(sYellowHouse, 15.8, -1.2);
    yh.position.set(pYH.x, pYH.y, pYH.z);
    yh.rotation.y = sYellowHouse.yaw - Math.PI * 0.52;
    landmarks.add(yh);

    // Stone foundation + 2-story ochre-yellow Finnish clapboard farmhouse
    const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.1, 7.6), mats.steel); stoneBase.position.y = 0.55; yh.add(stoneBase);
    const walls = new THREE.Mesh(new THREE.BoxGeometry(10.4, 5.2, 7.4), mats.yellowHouse); walls.position.y = 3.7; walls.castShadow = true; walls.receiveShadow = true; yh.add(walls);

    // Crisp white wooden corner pilasters (unmistakable Finnish farmhouse craft!)
    [[-5.22, -3.72], [5.22, -3.72], [-5.22, 3.72], [5.22, 3.72]].forEach(([cx, cz]) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.25, 0.24), mats.whiteTrim); pil.position.set(cx, 3.7, cz); yh.add(pil);
    });

    // Steep Nordic pitched slate gable roof + white fascia + brick chimney!
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-3.7, 0); gableShape.lineTo(0, 2.8); gableShape.lineTo(3.7, 0); gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 10.36, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2); gableGeo.translate(-5.18, 6.28, 0);
    const gableM = new THREE.Mesh(gableGeo, mats.yellowHouse); gableM.castShadow = true; yh.add(gableM);

    [-1, 1].forEach((side) => {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 5.2), mats.slateRoof);
      slope.position.set(0, 7.62, side * 2.10); slope.rotation.x = side * 0.64; slope.castShadow = true; yh.add(slope);
    });
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.6, 0.92), mats.brick); chim.position.set(1.8, 8.9, -0.4); yh.add(chim);

    // Front gabled timber porch facing the Ouninpohja rally road (+Z)!
    const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 2.1), mats.woodWeather); porchFloor.position.set(0, 1.05, 4.7); yh.add(porchFloor);
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.4), mats.slateRoof); porchRoof.position.set(0, 3.65, 4.7); porchRoof.rotation.x = 0.20; yh.add(porchRoof);
    [-1.55, 1.55].forEach((px) => {
      const pCol = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.16), mats.whiteTrim); pCol.position.set(px, 2.38, 5.55); yh.add(pCol);
    });

    // Multi-pane white-framed windows across both stories
    [-3.4, -1.6, 1.6, 3.4].forEach((wx) => {
      [2.4, 4.9].forEach((wy) => {
        if (wy < 3.0 && Math.abs(wx) < 2.0) return;
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.45), mats.windowPane);
        win.position.set(wx, wy, 3.74); yh.add(win);
      });
    });

    // Neighboring Falu-Red Finnish Sauna / Woodshed Outbuilding + Tall White Flagpole w/ Suomi Flag!
    const shed = new THREE.Group(); shed.position.set(-9.5, 0, 1.8); shed.rotation.y = 0.14; yh.add(shed);
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 3.8), mats.faluRed); sBody.position.y = 1.4; sBody.castShadow = true; shed.add(sBody);
    [-1, 1].forEach((side) => {
      const sr = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 2.6), mats.slateRoof);
      sr.position.set(0, 3.32, side * 1.12); sr.rotation.x = side * 0.50; shed.add(sr);
    });

    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 10.5, 8), mats.whiteTrim);
    fp.position.set(7.2, 5.25, 4.8); yh.add(fp);
    const bigFlag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.45), mats.suomiFlag);
    bigFlag.position.set(8.42, 9.5, 4.8); bigFlag.userData.phase = 0.5; yh.add(bigFlag);
    wavingFlags.push(bigFlag);
  }

  // 2. SHIMMERING BOREAL LAKE OUNINJÄRVI COVE & RUSTIC WOODEN SAUNA DOCK!
  if (!trackDef.isCustom) {
    const lakeWater = new THREE.Mesh(new THREE.CircleGeometry(43, 36), mats.lakeWater);
    lakeWater.rotation.x = -Math.PI / 2;
    lakeWater.position.copy(lakeCenter);
    landmarks.add(lakeWater);

    // Weathered wooden Finnish swimming/boat jetty extending out into the lake cove!
    const dock = new THREE.Group();
    dock.position.set(sLakeCove.pos.x + sLakeCove.left.x * 16.5, lakeCenter.y + 0.35, sLakeCove.pos.z + sLakeCove.left.z * 16.5);
    dock.rotation.y = sLakeCove.yaw + Math.PI / 2;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 11.5), mats.woodWeather); deck.position.set(0, 0, 4.2); deck.castShadow = true; dock.add(deck);
    [-0.95, 0.95].forEach((dx) => {
      [1.2, 5.2, 9.2].forEach((dz) => {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 2.2, 6), mats.woodWeather);
        pile.position.set(dx, -1.0, dz); dock.add(pile);
      });
    });
    landmarks.add(dock);
  }

  // 3. KAKARISTO JUNCTION: FALU-RED TIMBER BARN, CHICANE, VIP TENTS & TV MEDIA TOWER!
  if (!trackDef.isCustom) {
    // FIA 150m / 100m / 50m Countdown Boards on Kakaristo high-speed braking approach!
    [
      { idxOff: 56, mat: mats.board150 },
      { idxOff: 38, mat: mats.board100 },
      { idxOff: 19, mat: mats.board50 }
    ].forEach(({ idxOff, mat }) => {
      const sb = samples[Math.max(0, sKakaristo.idx - idxOff)];
      const brd = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.06), mat);
      brd.position.copy(roadPoint(sb, -(hw + 1.1), 1.38)); brd.rotation.y = sb.yaw + Math.PI;
      landmarks.add(brd);
    });

    // Hay-Bale & Red/White Tire Chicane guarding the Kakaristo junction apex!
    const sChic = samples[Math.max(0, sKakaristo.idx - 9)];
    [-1, 1].forEach((side) => {
      const p = roadPoint(sChic, side * (hw - 0.65), 0.35);
      const bale = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.85), mats.straw);
      bale.position.copy(p); bale.rotation.y = sChic.yaw; bale.castShadow = true; landmarks.add(bale);
    });

    // Iconic Kakaristo Falu-Red Finnish Timber Barn (Punainen Lato) overlooking the Hairpin!
    const barn = new THREE.Group();
    const pBarn = roadPoint(sKakaristo, 16.5, 0);
    const trB = evaluateCorridorTerrain(pBarn.x, pBarn.z);
    barn.position.set(pBarn.x, trB.active ? trB.y - 0.3 : sKakaristo.pos.y, pBarn.z);
    barn.rotation.y = sKakaristo.yaw - Math.PI * 0.42;
    landmarks.add(barn);

    const bMain = new THREE.Mesh(new THREE.BoxGeometry(13.5, 5.2, 8.2), mats.faluRed); bMain.position.y = 2.6; bMain.castShadow = true; barn.add(bMain);
    const bGabS = new THREE.Shape();
    bGabS.moveTo(-4.1, 0); bGabS.lineTo(0, 3.1); bGabS.lineTo(4.1, 0); bGabS.closePath();
    const bGabG = new THREE.ExtrudeGeometry(bGabS, { depth: 13.44, bevelEnabled: false });
    bGabG.rotateY(Math.PI / 2); bGabG.translate(-6.72, 5.18, 0);
    barn.add(new THREE.Mesh(bGabG, mats.faluRed));
    [-1, 1].forEach((side) => {
      const br = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.24, 5.8), mats.slateRoof);
      br.position.set(0, 6.72, side * 2.38); br.rotation.x = side * 0.64; br.castShadow = true; barn.add(br);
    });
    // Iconic white-trimmed sliding barn doors + hay bales stacked outside!
    const bDoor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 0.14), mats.faluRed); bDoor.position.set(0, 1.9, 4.14); barn.add(bDoor);
    const bFrame = new THREE.Mesh(new THREE.BoxGeometry(3.68, 4.02, 0.08), mats.whiteTrim); bFrame.position.set(0, 2.0, 4.10); barn.add(bFrame);
    [[-5.2, 5.0], [-3.8, 5.2], [4.8, 5.1]].forEach(([hx, hz]) => {
      const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.35, 12), mats.straw);
      hb.rotation.z = Math.PI / 2; hb.position.set(hx, 0.75, hz); hb.castShadow = true; barn.add(hb);
    });

    // WRC TV Broadcast Camera Tower & Secto Rally Finland VIP Canopy Tents at Kakaristo!
    const tower = new THREE.Group();
    const pTw = roadPoint(sKakaristo, -13.5, 0);
    const trT = evaluateCorridorTerrain(pTw.x, pTw.z);
    tower.position.set(pTw.x, trT.active ? trT.y : sKakaristo.pos.y, pTw.z);
    [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 7.6, 6), mats.steel); leg.position.set(lx, 3.8, lz); tower.add(leg);
    });
    const plat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 2.8), mats.darkSteel); plat.position.y = 6.2; tower.add(plat);
    const tRoof = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 3.0), mats.tentBlue); tRoof.position.y = 8.4; tower.add(tRoof);
    landmarks.add(tower);

    [-18.0, -11.5].forEach((latOff, ti) => {
      const pT = roadPoint(samples[Math.max(0, sKakaristo.idx - 5 + ti * 8)], latOff, 0);
      const trP = evaluateCorridorTerrain(pT.x, pT.z);
      const tg = new THREE.Group(); tg.position.set(pT.x, trP.active ? trP.y : pT.y, pT.z); tg.rotation.y = sKakaristo.yaw;
      const rf = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.1, 4), ti === 0 ? mats.tentBlue : mats.tentWhite);
      rf.position.y = 2.9; rf.rotation.y = Math.PI / 4; rf.castShadow = true; tg.add(rf);
      [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]].forEach(([px, pz]) => {
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), mats.steel); lg.position.set(px, 1.2, pz); tg.add(lg);
      });
      landmarks.add(tg);
    });
  }

  // FIA STOP Control Board just beyond Wolf Power Stage Finish Arch
  const sStop = samples[Math.min(samples.length - 1, sFinish.idx + 9)];
  const stopB = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.06), mats.boardStop);
  stopB.position.copy(roadPoint(sStop, -(hw + 0.95), 1.42)); stopB.rotation.y = sStop.yaw + Math.PI;
  landmarks.add(stopB);

  // -----------------------------------------------------------------------
  // F. AUTO-GENERATED FINLAND PACENOTES & EXTENDED TRACK QUERY CONTRACT
  // -----------------------------------------------------------------------
  const pacenotes = !trackDef.isCustom ? [
    { sMeters: 0,                    severity: 6, dir: 'STRAIGHT',      label: 'Secto Start · Flat Out Through Silver Birch Tunnel!' },
    { sMeters: sCrest1.s - 85,       severity: 5, dir: 'CREST',         label: '5 RIGHT OVER BLIND CREST · Jump Maybe!' },
    { sMeters: sYellowHouse.s - 120, severity: 6, dir: 'CREST',         label: 'FLAT OUT · YELLOW HOUSE MEGA JUMP!! Keep Center!' },
    { sMeters: sLakeCove.s - 95,     severity: 4, dir: 'RIGHT',         label: 'Lake Ouninjärvi Cove · Fast 4 Right Don\'t Cut!' },
    { sMeters: sCrest2.s - 95,       severity: 5, dir: 'CREST',         label: 'ROLLERCOASTER · 5 Left Over Blind Crest Jump!' },
    { sMeters: sCrest3.s - 95,       severity: 4, dir: 'CREST',         label: 'Compression → 4 RIGHT KINK OVER BIG CREST!!' },
    { sMeters: sKakaristo.s - 155,   severity: 1, dir: 'HAIRPIN_RIGHT', label: 'BRAKE HARD · Chicane Into KAKARISTO RED BARN HAIRPIN!' },
    { sMeters: sFinishCrest.s - 115, severity: 6, dir: 'CREST',         label: 'FLAT OUT · WOLF POWER STAGE FINISH CREST JUMP!!' }
  ] : (function buildCustomNotes() {
    const notes = [{ sMeters: 0, severity: 6, dir: 'STRAIGHT', label: `${trackDef.title} · Stage Start` }];
    let lastS = 0;
    for (let i = 8; i < samples.length - 8; i++) {
      const s = samples[i], k = Math.abs(s.curvature);
      if (s.jump > 0.4 && s.s - lastS > 85) {
        notes.push({ sMeters: Math.max(0, s.s - 60), severity: 6, dir: 'CREST', label: `BIG JUMP OVER CREST · ${Math.round(s.ele)}m` });
        lastS = s.s;
      } else if (k > 0.014 && s.s - lastS > 110) {
        const dir = s.curvature > 0 ? 'LEFT' : 'RIGHT';
        const sev = k > 0.025 ? 1 : k > 0.018 ? 2 : 3;
        notes.push({ sMeters: Math.max(0, s.s - 50), severity: sev, dir, label: `${sev} ${dir} · Finnish Gravel` });
        lastS = s.s;
      }
    }
    notes.push({ sMeters: Math.max(0, totalLength - 120), severity: 6, dir: 'STRAIGHT', label: 'Flat Out → Flying Finish!' });
    return notes;
  })();

  function sampleHeight(x, z) {
    const { sample, dist } = findNearestSample(x, z, 2);
    if (dist > hw + dw + 1.5) return evaluateCorridorTerrain(x, z).y;
    const lat = (x - sample.pos.x) * sample.left.x + (z - sample.pos.z) * sample.left.z;
    const bankY = Math.sin(sample.bankRad) * lat;
    if (Math.abs(lat) <= hw) return sample.pos.y + bankY + 0.082 * (1 - (lat / hw) ** 2);
    // Physical dip into shallow Finnish roadside drainage ditch!
    const dtFrac = THREE.MathUtils.clamp((Math.abs(lat) - hw) / dw, 0, 1);
    return sample.pos.y + bankY - dd * Math.sin(dtFrac * Math.PI);
  }

  function sampleSurface(x, z) {
    return { surfaceId: 'gravel' };
  }

  function collideBounds(pos, vel) {
    const { sample } = findNearestSample(pos.x, pos.z, 2);
    const lat = (pos.x - sample.pos.x) * sample.left.x + (pos.z - sample.pos.z) * sample.left.z;
    const limit = hw + dw + 0.55;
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
      jump: THREE.MathUtils.lerp(s0.jump, s1.jump, frac),
      s: sMeters
    };
  }

  function update(timeSec) {
    for (let i = 0; i < wavingFlags.length; i++) {
      const f = wavingFlags[i];
      f.rotation.y = Math.sin(timeSec * 3.8 + f.userData.phase) * 0.24;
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
    minEle: projected.minEle, maxEle: projected.maxEle, elevSpan: projected.elevSpan,
    bounds: { minX, maxX, minZ, maxZ }, terrainCullPct,
    jumpCenters: [sCrest1.s, sYellowHouse.s, sCrest2.s, sCrest3.s, sFinishCrest.s],
    lakeCenter,
    landmarksRef: {
      start: sStart, yellowHouse: sYellowHouse, lakeCove: sLakeCove,
      crest2: sCrest2, kakaristo: sKakaristo, finishCrest: sFinishCrest, finish: sFinish
    },
    spawns: {
      start:  { x: sStart.pos.x,  y: sStart.pos.y,  z: sStart.pos.z,  yaw: sStart.yaw },
      finish: { x: sFinish.pos.x, y: sFinish.pos.y, z: sFinish.pos.z, yaw: sFinish.yaw }
    },
    sampleHeight, sampleSurface, collideBounds, getProgress, sampleAtS, update, dispose,
    setZoneDebug(on) { zoneDebugGroup.visible = on; },
    setWireframe(on) {
      terrainMesh.material.wireframe = on;
      mats.gravel.wireframe = on;
      mats.ditch.wireframe = on;
    }
  };
}

export function buildOuninpohjaStage(customTrackDef) {
  const trackDef = customTrackDef && customTrackDef.gpsPoints
    ? customTrackDef
    : {
        title: 'Ouninpohja Special Stage',
        subtitle: 'Yellow House Jump → Lake Cove → Kakaristo Red Barn',
        gpsPoints: OUNINPOHJA_FINLAND_GPS,
        isCustom: false,
      };
  const sharedTex = createOuninpohjaTextures();
  const built = buildOuninpohjaFullStage(trackDef, sharedTex);
  const custom = !!trackDef.isCustom;
  return finishStage(built, sharedTex, {
    id: custom ? `gpx_${String(trackDef.title || 'import').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 48)}` : 'ouninpohja',
    name: custom ? trackDef.title : 'Ouninpohja (Rally Finland)',
    loop: !!trackDef.loop || false,
    defaultNight: custom ? false : false,
  });
}
