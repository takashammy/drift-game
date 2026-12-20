import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'audi_sport_quattro_s1_e2_1985',
  name: '1985 Audi Sport Quattro S1 (E2)',
  chassis: 'Group B Short-Wheelbase Kevlar Coupe',
  driver: 'Walter Röhrl / Christian Geistdörfer #5',
  plate: 'IN-NL 5',
  engine: '2110cc DOHC 20V KKK K27 Turbo Inline-5',
  powerHp: 530,
  torqueNm: 590,
  weightKg: 1090,
  drivetrain: 'Permanent Quattro AWD + Locking Diffs',
  dim: {
    length: 4.240,             // Full tip-to-tip incl. snowplow splitter & rear wing
    halfLength: 2.120,
    width: 1.860,              // Extreme squared-off Group B box-fenders
    halfWidth: 0.930,
    height: 1.344,             // Roof peak
    wheelbase: 2.224,          // Famous 320mm chopped short wheelbase!
    zFront: 1.072,             // Long 1,048mm front overhang for longitudinal I5 + snowplow
    zRear: -1.152,             // Short stubby rear overhang
    frontTrackHalf: 0.770,     // 1,540mm track -> outer tire 0.890m < 0.930m box fender!
    rearTrackHalf: 0.760,      // 1,520mm track
    archRadius: 0.354,
    archCenterY: 0.326
  },
  colors: {
    alpineWhiteHex: '#f4f6f9',
    hbYellowHex: '#facc15',
    audiRedHex: '#c8102e',
    audiBrownHex: '#6b4c35',
    audiGreyHex: '#8d9299',
    whiteRim: 0xf1f5f9,
    darkTrim: 0x161920,
    rubber: 0x1e2126,
    caliperAlloy: 0x9aa4b2,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (1985 HB AUDI SPORT #5 LIVERY)
// =========================================================================
function createQuattroTextures() {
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

  const zFrontC = 1.960, zRearC = -1.940;
  const bodyLen = zFrontC - zRearC;

  function drawAudiRings(ctx, cx, cy, r, lw, col = '#f1f5f9') {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    const step = r * 1.38;
    [-1.5, -0.5, 0.5, 1.5].forEach((m) => {
      ctx.beginPath();
      ctx.arc(cx + m * step, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawAudiSportStripes(ctx, x0, y0, width, height, slant) {
    // Iconic 1985 Audi Sport diagonal tri-color bars: Silver-Grey, Warm Brown, Crimson Red
    const cols = [CAR_SPECS.colors.audiGreyHex, CAR_SPECS.colors.audiBrownHex, CAR_SPECS.colors.audiRedHex];
    const wEach = width / 3;
    cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x0 + i * wEach, y0 + height);
      ctx.lineTo(x0 + (i + 1) * wEach, y0 + height);
      ctx.lineTo(x0 + (i + 1) * wEach + slant, y0);
      ctx.lineTo(x0 + i * wEach + slant, y0);
      ctx.closePath();
      ctx.fill();
    });
  }

  // A. UN-MIRRORED LEFT (+X) & RIGHT (-X) SIDE BODY LIVERY SHEETS
  function makeSideLivery(isLeft, isRally) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.14) / 0.78, 0, 1)) * h;
      const fillZBand = (zA, zB, yTop, yBot, col) => {
        const xA = zToX(zA), xB = zToX(zB);
        const y0 = yToY(yTop), y1 = yToY(yBot);
        ctx.fillStyle = col;
        ctx.fillRect(Math.min(xA, xB), y0, Math.abs(xB - xA), y1 - y0);
      };

      if (!isRally) {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        // Crisp matte-black B2 side rub-strip & door shut-lines
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)'; ctx.lineWidth = 3;
        [0.58, -0.58].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
        return;
      }

      // Iconic 1985 HB Audi Sport White & Yellow Geometric Livery!
      ctx.fillStyle = CAR_SPECS.colors.alpineWhiteHex;
      ctx.fillRect(0, 0, w, h);

      // Bold HB Yellow lower body & front snowplow side flanks (matches 1985 Sanremo #5!)
      fillZBand(1.42, zFrontC, 0.56, 0.14, CAR_SPECS.colors.hbYellowHex);
      fillZBand(-0.62, 0.62, 0.52, 0.14, CAR_SPECS.colors.hbYellowHex);
      fillZBand(zRearC, -1.48, 0.50, 0.14, CAR_SPECS.colors.hbYellowHex);

      // Crisp thin dark divider line crowning the yellow sill/door zone
      fillZBand(-0.62, 0.62, 0.535, 0.515, '#1e293b');
      fillZBand(1.42, zFrontC, 0.575, 0.555, '#1e293b');

      // Iconic Audi Sport diagonal tri-color stripes sweeping up across rear box-fender haunch!
      const stripeX = zToX(-1.05);
      const dir = isLeft ? -1 : 1;
      drawAudiSportStripes(ctx, stripeX - 110, yToY(0.84), 190, yToY(0.28) - yToY(0.84), dir * 75);

      // Black/White Rallye Sanremo 1985 Door Number Plate "#5" cleanly centered on short door!
      const plateW = 240, plateH = 210;
      const px = zToX(0.02) - plateW * 0.5, py = yToY(0.84);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, plateW, plateH);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 5; ctx.strokeRect(px, py, plateW, plateH);
      ctx.fillStyle = '#c8102e'; ctx.fillRect(px, py, plateW, 42);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('RALLYE SANREMO', px + plateW * 0.5, py + 22);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 132px Inter, sans-serif';
      ctx.fillText('5', px + plateW * 0.5, py + 128);

      // Bold "HB" & "Audi Sport" Door Typography (reads Left-to-Right on BOTH sides!)
      ctx.fillStyle = '#111827';
      ctx.font = '900 66px Inter, sans-serif';
      ctx.fillText('Audi Sport', zToX(0.00), yToY(0.32));
      ctx.fillStyle = '#0f172a';
      ctx.font = 'italic 800 30px Inter, sans-serif';
      ctx.fillText('quattro', zToX(1.66), yToY(0.38));

      // Sponsor stack on front fender & rear haunch
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(zToX(1.66) - 62, yToY(0.50), 124, 28);
      ctx.fillStyle = '#facc15'; ctx.font = 'italic 900 20px Inter, sans-serif';
      ctx.fillText('MICHELIN', zToX(1.66), yToY(0.50) + 15);
      ctx.fillStyle = '#111827'; ctx.font = '800 26px Inter, sans-serif';
      ctx.fillText('BOSCH', zToX(-1.66), yToY(0.38));
      ctx.fillText('BILSTEIN', zToX(-1.66), yToY(0.26));

      // Door shut-lines
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)'; ctx.lineWidth = 3;
      [0.58, -0.58].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
    });
  }

  // B. BONNET / HOOD LIVERY (1 - v UVs -> Canvas TOP = cowl, BOTTOM = front nose, upright from front!)
  function makeHoodLivery(isRally) {
    return makeTex(1024, 1024, (ctx, w, h) => {
      if (!isRally) {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)'; ctx.lineWidth = 4;
        ctx.strokeRect(w * 0.14, h * 0.04, w * 0.72, h * 0.92);
        return;
      }
      ctx.fillStyle = CAR_SPECS.colors.alpineWhiteHex;
      ctx.fillRect(0, 0, w, h);

      // Iconic HB Yellow front hood & outer fender shoulder blocks!
      ctx.fillStyle = CAR_SPECS.colors.hbYellowHex;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillRect(0, 0, w * 0.16, h);
      ctx.fillRect(w * 0.84, 0, w * 0.16, h);

      // Diagonal Audi Sport tri-color stripes framing the bonnet center
      drawAudiSportStripes(ctx, w * 0.18, h * 0.06, 150, h * 0.72, -32);

      // Crisp Black/White #5 Rallye Sanremo Hood Plate + "Audi Sport"
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.36, h * 0.32, w * 0.28, h * 0.26);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 6; ctx.strokeRect(w * 0.36, h * 0.32, w * 0.28, h * 0.26);
      ctx.fillStyle = '#c8102e'; ctx.fillRect(w * 0.36, h * 0.32, w * 0.28, h * 0.055);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 26px Inter, sans-serif';
      ctx.fillText('SANREMO', w * 0.50, h * 0.348);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 156px Inter, sans-serif';
      ctx.fillText('5', w * 0.50, h * 0.48);

      // Bold "Audi Sport" & Four Rings on front yellow nose deck (reads upright from front!)
      ctx.fillStyle = '#111827'; ctx.font = '900 72px Inter, sans-serif';
      ctx.fillText('Audi Sport', w * 0.50, h * 0.88);
      drawAudiRings(ctx, w * 0.50, h * 0.70, 26, 6, '#1e293b');
    });
  }

  // C. ROOF LIVERY (Clean White + Audi Sport Stripes & #5 Roof Plate)
  function makeRoofLivery(isRally) {
    return makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = isRally ? CAR_SPECS.colors.alpineWhiteHex : '#ffffff';
      ctx.fillRect(0, 0, w, h);
      if (!isRally) return;
      ctx.fillStyle = CAR_SPECS.colors.hbYellowHex;
      ctx.fillRect(0, 0, w * 0.14, h); ctx.fillRect(w * 0.86, 0, w * 0.14, h);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.28, h * 0.24, w * 0.44, h * 0.46);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 5; ctx.strokeRect(w * 0.28, h * 0.24, w * 0.44, h * 0.46);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 164px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('5', w * 0.50, h * 0.49);
    });
  }

  // D. WINDSCREEN SUNSTRIP ("HB AUDI TEAM" — Upright & Left-to-Right!)
  const sunstripRallyTex = makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.hbYellowHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827'; ctx.fillRect(0, h - 18, w, 14);
    ctx.fillStyle = '#111827'; ctx.font = '900 104px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HB  AUDI  TEAM', w * 0.50, h * 0.48);
  });
  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // E. FRONT GRILLE (Horizontal Slats + Chrome 4-Ring Audi Emblem!), INTERCOOLER, HEADLIGHTS & TAILLIGHTS
  const audiGrilleTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0c0f15'; ctx.fillRect(0, 0, w, h);
    for (let y = 16; y < h - 14; y += 22) {
      ctx.fillStyle = '#252c36'; ctx.fillRect(8, y, w - 16, 7);
    }
    drawAudiRings(ctx, w * 0.50, h * 0.50, 34, 8, '#f1f5f9');
    ctx.strokeStyle = '#1e242d'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  const intercoolerTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0f131a'; ctx.fillRect(0, 0, w, h);
    for (let y = 10; y < h - 10; y += 10) {
      const g = ctx.createLinearGradient(0, y, 0, y + 6);
      g.addColorStop(0, '#d8e2ee'); g.addColorStop(0.5, '#96a3b3'); g.addColorStop(1, '#525e6d');
      ctx.fillStyle = g; ctx.fillRect(36, y, w - 72, 6);
    }
    ctx.fillStyle = '#6f7b8b'; ctx.fillRect(0, 10, 36, h - 20); ctx.fillRect(w - 36, 10, 36, h - 20);
    const sh = ctx.createLinearGradient(0, 0, 0, 44);
    sh.addColorStop(0, 'rgba(0,0,0,0.82)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, w, 44);
  });

  const meshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#384150'; ctx.lineWidth = 3.5;
    for (let x = -h; x < w + h; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  }, true);

  // Authentic 1985 Hella Twin Rectangular Fluted Glass Headlights + Outer Amber Indicator
  const makeHeadlightTex = (isLeft, lit) => makeTex(512, 224, (ctx, w, h) => {
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.fillStyle = '#151b24'; ctx.fillRect(0, 0, w, h);
    // Main large fluted Hella glass rectangle (inboard 74%)
    const g = ctx.createRadialGradient(w * 0.36, h * 0.50, 12, w * 0.36, h * 0.50, w * 0.36);
    g.addColorStop(0, lit ? '#ffffff' : '#dce5f0');
    g.addColorStop(0.55, lit ? '#fff2cc' : '#96a5b8');
    g.addColorStop(1, '#3b4656');
    ctx.fillStyle = g; ctx.fillRect(w * 0.04, h * 0.10, w * 0.68, h * 0.80);
    for (let x = w * 0.05; x < w * 0.72; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.18)';
      ctx.fillRect(x, h * 0.10, 3, h * 0.80);
    }
    // Outboard amber corner turn signal
    ctx.fillStyle = lit ? '#f59e0b' : '#b45309';
    ctx.fillRect(w * 0.74, h * 0.10, w * 0.22, h * 0.80);
    for (let y = h * 0.12; y < h * 0.88; y += 14) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(w * 0.74, y, w * 0.22, 4);
    }
    ctx.strokeStyle = '#0c0f15'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.restore();
  });

  // Iconic 1985 Audi B2 Smoked/Red Full-Width Rear Light Cluster + "quattro" Center Bar
  const makeRearTailBandTex = (lit, brake) => makeTex(1024, 192, (ctx, w, h) => {
    // Dark smoked center garnish panel between left & right taillights
    ctx.fillStyle = '#12151c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'italic 800 38px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('quattro', w * 0.50, h * 0.52);

    // Left & Right Classic B2 Horizontal Rectangular Taillights
    [false, true].forEach((isRight) => {
      ctx.save();
      if (isRight) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      // Upper outer amber turn + upper inner white reverse
      ctx.fillStyle = lit ? '#ea8c10' : '#9a5408';
      ctx.fillRect(w * 0.02, h * 0.10, w * 0.19, h * 0.36);
      ctx.fillStyle = '#d8e1ec';
      ctx.fillRect(w * 0.22, h * 0.10, w * 0.10, h * 0.36);
      // Full-width lower crimson red tail & brake lens
      ctx.fillStyle = brake ? '#ff3838' : lit ? '#c8181e' : '#6e1014';
      ctx.fillRect(w * 0.02, h * 0.50, w * 0.30, h * 0.40);
      // Classic horizontal 80s optical lens ribs
      for (let y = h * 0.12; y < h * 0.88; y += 12) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.fillRect(w * 0.02, y, w * 0.30, 3);
      }
      ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = 6;
      ctx.strokeRect(w * 0.02, h * 0.10, w * 0.30, h * 0.80);
      ctx.restore();
    });
  });

  // German Ingolstadt Factory Rally Plate "IN-NL 5"
  const plateTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 84px JetBrains Mono, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('IN-NL 5', w * 0.50, h * 0.54);
  });

  // Wing Endplate "HB / Audi Sport" Graphics
  const wingEndplateRallyTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.hbYellowHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827'; ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111827'; ctx.font = '900 104px Inter, sans-serif';
    ctx.fillText('HB', w * 0.50, h * 0.40);
    ctx.fillStyle = '#f8fafc'; ctx.font = '800 32px Inter, sans-serif';
    ctx.fillText('Audi Sport', w * 0.50, h * 0.86);
  });

  return {
    sideLeftRally: makeSideLivery(true, true),
    sideRightRally: makeSideLivery(false, true),
    sideLeftClean: makeSideLivery(true, false),
    sideRightClean: makeSideLivery(false, false),
    hoodRally: makeHoodLivery(true),
    hoodClean: makeHoodLivery(false),
    roofRally: makeRoofLivery(true),
    roofClean: makeRoofLivery(false),
    sunstripRallyTex, sunstripCleanTex,
    audiGrilleTex, intercoolerTex, meshTex, plateTex, wingEndplateRallyTex,
    headLeftLit: makeHeadlightTex(true, true),
    headRightLit: makeHeadlightTex(false, true),
    headLeftOff: makeHeadlightTex(true, false),
    headRightOff: makeHeadlightTex(false, false),
    tailLit: makeRearTailBandTex(true, false),
    tailBrake: makeRearTailBandTex(true, true),
    tailOff: makeRearTailBandTex(false, false)
  };
}

// =========================================================================
// 3. GROUP B WHEEL BUILDER: ICONIC WHITE FINNED AERO TURBOFANS + 5-SPOKE GRAVEL/SNOW
//    Strict local Z-axis orientation (+Z = outward, open-center LatheGeometry)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    tarmac: { outerR: 0.326, rimR: 0.222, width: 0.240, isTurbofan: true,  tread: 0,  studs: false },
    gravel: { outerR: 0.328, rimR: 0.206, width: 0.222, isTurbofan: false, tread: 20, studs: false },
    snow:   { outerR: 0.330, rimR: 0.214, width: 0.172, isTurbofan: false, tread: 22, studs: true }
  }[type] || { outerR: 0.326, rimR: 0.222, width: 0.240, isTurbofan: true, tread: 0, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `QuattroWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.064;
  const zFace = hw * 0.68;

  // 1. Hollow Tire Barrel
  const tirePts = [
    new THREE.Vector2(cfg.rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(cfg.outerR - 0.024, -hw),
    new THREE.Vector2(cfg.outerR, -hw * 0.78),
    new THREE.Vector2(cfg.outerR,  hw * 0.78),
    new THREE.Vector2(cfg.outerR - 0.024,  hw),
    new THREE.Vector2(cfg.rimR - 0.004,  hw * 0.90)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true; tire.receiveShadow = true;
  wheelAssembly.add(tire);

  // 2. White Magnesium Rim Barrel
  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         hw * 0.68),
    new THREE.Vector2(cfg.rimR - 0.022,  hw * 0.54),
    new THREE.Vector2(cfg.rimR - 0.022, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, mats.whiteRim);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  if (cfg.isTurbofan) {
    // ICONIC GROUP B WHITE FINNED AERO TURBOFAN DISC!
    // Recessed backing dish + 20 radial angled cooling fins + center-lock aero nut!
    const dishGeo = new THREE.CylinderGeometry(rLipInner, rLipInner, 0.014, 28);
    dishGeo.rotateX(Math.PI / 2);
    const dish = new THREE.Mesh(dishGeo, mats.trim);
    dish.position.z = zFace - 0.012;
    wheelAssembly.add(dish);

    const outerShroud = new THREE.Mesh(new THREE.RingGeometry(rLipInner * 0.72, rLipInner + 0.004, 28), mats.whiteRim);
    outerShroud.position.z = zFace + 0.010;
    wheelAssembly.add(outerShroud);

    const finLen = rLipInner - rHub;
    const finMid = (rHub + rLipInner) * 0.5;
    const finGeo = new THREE.BoxGeometry(finLen, 0.012, 0.024);
    for (let i = 0; i < 20; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / 20) * Math.PI * 2;
      const fin = new THREE.Mesh(finGeo, mats.whiteRim);
      fin.position.set(finMid, 0, zFace);
      fin.rotation.x = 0.42; // Angled brake-extractor turbine vane pitch!
      fin.castShadow = true;
      arm.add(fin);
      wheelAssembly.add(arm);
    }

    // Raised white turbofan center dome & dark hex center-lock nut
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.036, rHub + 0.008, 0.032, 20), mats.whiteRim);
    cone.rotation.x = Math.PI / 2; cone.position.z = zFace + 0.006;
    wheelAssembly.add(cone);
    const lockNut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.024, 6), mats.redAccent);
    lockNut.rotation.x = Math.PI / 2; lockNut.position.z = zFace + 0.020;
    wheelAssembly.add(lockNut);
  } else {
    // 5-Spoke White Ronal / Speedline Gravel & Snow Wheel
    const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
    const spokeLen = spokeEnd - spokeStart, spokeMid = (spokeStart + spokeEnd) * 0.5;
    const spShape = new THREE.Shape();
    spShape.moveTo(-spokeLen * 0.5, -0.028); spShape.lineTo(spokeLen * 0.5, -0.020);
    spShape.lineTo(spokeLen * 0.5,  0.020); spShape.lineTo(-spokeLen * 0.5,  0.028);
    spShape.closePath();
    const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.020, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2 });
    spGeo.translate(0, 0, -0.010);
    for (let i = 0; i < 5; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, mats.whiteRim);
      sp.position.set(spokeMid, 0, zFace - 0.004); sp.rotation.y = -0.05;
      sp.castShadow = true; arm.add(sp);
      wheelAssembly.add(arm);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.006, 0.042, 18), mats.whiteRim);
    hub.rotation.x = Math.PI / 2; hub.position.z = zFace - 0.006;
    wheelAssembly.add(hub);
    const lugGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6); lugGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const lug = new THREE.Mesh(lugGeo, mats.alloy);
      lug.position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, zFace + 0.014);
      wheelAssembly.add(lug);
    }
  }

  // Gravel / Snow Tread Lugs & Studs
  if (cfg.tread > 0) {
    const lugBox = new THREE.BoxGeometry(0.012, 0.032, cfg.width * 0.84);
    const studBox = new THREE.BoxGeometry(0.010, 0.010, 0.010);
    for (let i = 0; i < cfg.tread; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / cfg.tread) * Math.PI * 2;
      const tl = new THREE.Mesh(lugBox, mats.rubber);
      tl.position.set(cfg.outerR, 0, 0); arm.add(tl);
      if (cfg.studs) {
        [-0.042, 0.042].forEach((sz) => {
          const st = new THREE.Mesh(studBox, mats.chrome);
          st.position.set(cfg.outerR + 0.006, 0, sz); arm.add(st);
        });
      }
      wheelAssembly.add(arm);
    }
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 1985 AUDI SPORT QUATTRO S1 (E2) BUILDER
// =========================================================================
function buildAudiQuattroS1() {
  const state = {
    isRally: true,
    paintHex: CAR_SPECS.colors.alpineWhiteHex,
    wingStyle: 'e2',
    lightPod: true,
    headlights: true,
    brakes: false
  };

  const tex = createQuattroTextures();
  const root = new THREE.Group();
  root.name = 'Audi_Sport_Quattro_S1_E2';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodySideL: new THREE.MeshPhysicalMaterial({ map: tex.sideLeftRally,  roughness: 0.22, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.08 }),
    bodySideR: new THREE.MeshPhysicalMaterial({ map: tex.sideRightRally, roughness: 0.22, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.08 }),
    hoodTop:   new THREE.MeshPhysicalMaterial({ map: tex.hoodRally,      roughness: 0.22, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.08 }),
    roofTop:   new THREE.MeshPhysicalMaterial({ map: tex.roofRally,      roughness: 0.22, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.08 }),
    bodySolid: new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9,         roughness: 0.22, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.08 }),
    bodyYellow:new THREE.MeshPhysicalMaterial({ color: 0xfacc15,         roughness: 0.24, metalness: 0.12, clearcoat: 0.90, clearcoatRoughness: 0.08 }),
    wingEndplate: new THREE.MeshPhysicalMaterial({ map: tex.wingEndplateRallyTex, roughness: 0.26, clearcoat: 0.85 }),
    trim:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.16 }),
    trimDouble:new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.16, side: THREE.DoubleSide }),
    well:      new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    whiteRim:  new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.whiteRim, metalness: 0.20, roughness: 0.24 }),
    alloy:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.86, roughness: 0.22 }),
    caliper:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperAlloy, metalness: 0.56, roughness: 0.36 }),
    redAccent: new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.34, metalness: 0.26 }),
    chrome:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    audiGrille:new THREE.MeshStandardMaterial({ map: tex.audiGrilleTex, roughness: 0.50, metalness: 0.35, side: THREE.DoubleSide }),
    intercooler:new THREE.MeshStandardMaterial({ map: tex.intercoolerTex, roughness: 0.34, metalness: 0.78, side: THREE.DoubleSide }),
    mesh:      new THREE.MeshStandardMaterial({ map: tex.meshTex, roughness: 0.56, metalness: 0.40, side: THREE.DoubleSide }),
    plate:     new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    headLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.headLeftLit, emissive: 0xfff3d4, emissiveMap: tex.headLeftLit, emissiveIntensity: 0.88,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    headRight: new THREE.MeshPhysicalMaterial({
      map: tex.headRightLit, emissive: 0xfff3d4, emissiveMap: tex.headRightLit, emissiveIntensity: 0.88,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    podLens:   new THREE.MeshStandardMaterial({ color: 0xfffef4, emissive: 0xfff6dc, emissiveIntensity: 2.2, roughness: 0.10 }),
    tailBand:  new THREE.MeshPhysicalMaterial({
      map: tex.tailLit, emissive: 0xff2020, emissiveMap: tex.tailLit, emissiveIntensity: 0.78,
      roughness: 0.12, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    glass:     new THREE.MeshPhysicalMaterial({
      color: 0x101c2a, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip:  new THREE.MeshStandardMaterial({ map: tex.sunstripRallyTex, roughness: 0.26 }),
    rollCage:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.32 }),
    seatDark:  new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.88 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.88 })
  };

  const addMesh = (parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], castShadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // -----------------------------------------------------------------------
  // A. AUTHENTIC 1985 SPORT QUATTRO S1 (E2) PARAMETRIC PROFILES (ZERO GAPS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -1.940;
  const zFrontCorner =  1.960;
  const sillY = 0.155;
  const archHalfSpan = 0.364;
  const archCircleR  = 0.354;
  const archBlendD   = 0.346;
  const archBlendY   = archCenterY + Math.sqrt(archCircleR * archCircleR - archBlendD * archBlendD);

  function makeMonotoneSpline(pts) {
    const n = pts.length;
    const h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) {
      h[i] = pts[i + 1][0] - pts[i][0];
      d[i] = (pts[i + 1][1] - pts[i][1]) / h[i];
    }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else {
        const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    return (z) => {
      if (z <= pts[0][0]) return pts[0][1];
      if (z >= pts[n - 1][0]) return pts[n - 1][1];
      for (let i = 0; i < n - 1; i++) {
        const z0 = pts[i][0], z1 = pts[i + 1][0];
        if (z <= z1) {
          const t = (z - z0) / h[i], t2 = t * t, t3 = t2 * t;
          return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i]
               + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
        }
      }
      return pts[n - 1][1];
    };
  }

  // Crisp 1980s Origami Audi B2 Coupe Wedge Beltline (long flat hood + compact truncated rear!)
  const beltPts = [
    [zRearCorner,  0.885],
    [-1.780,       0.892],
    [-1.420,       0.902],
    [-0.780,       0.890],
    [ 0.150,       0.875],
    [ 0.620,       0.872], // Steep Audi 80 windshield cowl
    [ 1.072,       0.848], // Over front axle
    [ 1.560,       0.812],
    [ 1.840,       0.785],
    [zFrontCorner, 0.770]  // Upright blocky 80s Audi nose brow!
  ];
  const getBeltY = makeMonotoneSpline(beltPts);

  function getArchCutoutY(d) {
    if (d <= archBlendD) return archCenterY + Math.sqrt(Math.max(0, archCircleR * archCircleR - d * d));
    return THREE.MathUtils.lerp(archBlendY, sillY, THREE.MathUtils.clamp((d - archBlendD) / (archHalfSpan - archBlendD), 0, 1));
  }

  function getBottomY(z) {
    const dF = Math.abs(z - zFront);
    if (dF < archHalfSpan) return getArchCutoutY(dF);
    const dR = Math.abs(z - zRear);
    if (dR < archHalfSpan) return getArchCutoutY(dR);
    if (z > zFront + archHalfSpan) {
      const t = THREE.MathUtils.clamp((z - (zFront + archHalfSpan)) / (zFrontCorner - (zFront + archHalfSpan)), 0, 1);
      return sillY - 0.015 * t; // Low snowplow front chin
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.048 * Math.pow(t, 1.3);
    }
    return sillY;
  }

  // ICONIC STEPPED "TABLETOP" GROUP B KEVLAR BOX-FENDERS (0.930m lower hips -> 0.775m narrow B2 doors!)
  function getSideX(z, y) {
    // Front box fender spans z = 0.62..1.96 (trailing extraction behind front wheel at z = 0.62!)
    const fFlare = THREE.MathUtils.smoothstep(z, 0.56, 0.68) * (1 - THREE.MathUtils.smoothstep(z, 1.72, 1.96));
    // Massive Rear box fender spans z = -1.94..-0.64 (huge forward cooling scoop mouth at z = -0.68!)
    const rFlare = 1 - THREE.MathUtils.smoothstep(z, -0.76, -0.58);

    let lowerHW = 0.785 + 0.145 * Math.max(fFlare, rFlare); // Peaks at exact 0.930m (1.860m full width!)
    if (z > 1.74) lowerHW = THREE.MathUtils.lerp(lowerHW, 0.875, THREE.MathUtils.clamp((z - 1.74) / (zFrontCorner - 1.74), 0, 1));
    if (z < -1.80) lowerHW = THREE.MathUtils.lerp(lowerHW, 0.895, THREE.MathUtils.clamp((-1.80 - z) / (Math.abs(zRearCorner) - 1.80), 0, 1));

    // Upper narrow Audi B2 shoulder width (y >= 0.72m)
    let upperHW = 0.775;
    if (z > 1.50) upperHW = THREE.MathUtils.lerp(upperHW, 0.750, THREE.MathUtils.clamp((z - 1.50) / (zFrontCorner - 1.50), 0, 1));
    if (z < -1.50) upperHW = THREE.MathUtils.lerp(upperHW, 0.760, THREE.MathUtils.clamp((-1.50 - z) / (Math.abs(zRearCorner) - 1.50), 0, 1));

    const stepT = THREE.MathUtils.smoothstep(y, 0.68, 0.76);
    const baseX = THREE.MathUtils.lerp(lowerHW, upperHW, stepT);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.06, getBeltY(z) - sillY), 0, 1);
    const bottomTuck = hFrac < 0.12 ? THREE.MathUtils.lerp(0.96, 1.0, hFrac / 0.12) : 1.0;
    return baseX * bottomTuck;
  }

  // Shared grids guaranteeing 0.000mm seam precision across Sides, Hood, Roof, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.09, 0.22, 0.36, 0.50, 0.58, 0.68, 0.76, 0.86, 0.95, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.82, -0.70, -0.58, -0.44, -0.34, -0.20, 0.0, 0.20, 0.34, 0.44, 0.58, 0.70, 0.82, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.92, -0.80, -0.66, -0.50, -0.32, -0.22, 0.0, 0.22, 0.32, 0.50, 0.66, 0.80, 0.92, 1.00];

  const FRONT_TOP_CROWN = 0.012;
  const REAR_TOP_CROWN  = 0.016;

  // Iconic S1 E2 Front Fascia Profile: Protruding Lower Snowplow Bumper + Upright Recessed Audi Grille/Lights!
  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.042 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.8)), 0.75);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    // Massive protruding E2 snowplow apron below vFrac = 0.58 stepping sharply back to upright Audi face!
    let zPlow = 0;
    if (vFrac < 0.56) {
      zPlow = THREE.MathUtils.lerp(0.145, 0.088, vFrac / 0.56);
    } else if (vFrac < 0.66) {
      zPlow = THREE.MathUtils.lerp(0.088, 0.008, (vFrac - 0.56) / 0.10);
    } else {
      zPlow = THREE.MathUtils.lerp(0.008, -0.018, (vFrac - 0.66) / 0.34);
    }
    const z = zFrontCorner + bow + zPlow * (0.45 + 0.55 * edgeFade);
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.2);
    return [x, y, z];
  }

  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.036 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.8)), 0.75);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    const zStep = vFrac < 0.54 ? -0.045 : THREE.MathUtils.lerp(-0.025, 0.014, (vFrac - 0.54) / 0.46);
    const z = zRearCorner - bow + zStep * (0.5 + 0.5 * edgeFade);
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.2);
    return [x, y, z];
  }

  function evalTopDeckPoint(z, s) {
    const s2 = s * s;
    const edgeClamp = Math.max(0, 1 - s2);
    const yEdge = getBeltY(z);
    const hwEdge = getSideX(z, yEdge);
    const x = s * hwEdge;
    let y = yEdge;
    let zOut = z;

    if (z >= 0.62) {
      const tF = THREE.MathUtils.clamp((z - 0.62) / (zFrontCorner - 0.62), 0, 1);
      const crown = THREE.MathUtils.lerp(0.016, FRONT_TOP_CROWN, tF);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 2.0);
    } else if (z <= -1.48) {
      const tR = THREE.MathUtils.clamp((-1.48 - z) / (Math.abs(zRearCorner) - 1.48), 0, 1);
      const crown = THREE.MathUtils.lerp(0.018, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 2.0);
    } else {
      y += 0.016 * edgeClamp;
    }
    return [x, y, zOut];
  }

  function getArchZList(zAx) {
    const list = [zAx - archHalfSpan, zAx - (archHalfSpan + archBlendD) * 0.5];
    for (let i = 0; i <= 20; i++) list.push(zAx - Math.cos((i / 20) * Math.PI) * archBlendD);
    list.push(zAx + (archHalfSpan + archBlendD) * 0.5, zAx + archHalfSpan);
    return list;
  }

  function makeStrut(pA, pB, rA, rB, mat, parent = chassisGroup) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    if (len < 0.001) return null;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rB, rA, len, 10), mat);
    cyl.position.copy(pA).addScaledVector(dir, 0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    cyl.castShadow = true; cyl.receiveShadow = true;
    parent.add(cyl);
    return cyl;
  }

  function buildTrimTube(pts, radius, mat, closed = false, segs = 28) {
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.5);
    return addMesh(chassisGroup, new THREE.TubeGeometry(curve, segs, radius, 8, closed), mat, [0, 0, 0], [0, 0, 0], false);
  }

  function buildCutoutTunnel(botPts, topPts, leftPts, rightPts, offsetVec, wallMat, backMat, uvScale = [1, 1], flipBackUV = false) {
    const [ox, oy, oz] = offsetVec;
    const addWall = (pts) => {
      const n = pts.length, pos = [], idx = [];
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        pos.push(p[0], p[1], p[2], p[0] + ox, p[1] + oy, p[2] + oz);
      }
      for (let i = 0; i < n - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
        idx.push(a, b, d, b, c, d);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      addMesh(chassisGroup, g, wallMat, [0, 0, 0], [0, 0, 0], false);
    };
    addWall(botPts); addWall(topPts); addWall(leftPts); addWall(rightPts);

    const nx = botPts.length - 1, ny = leftPts.length - 1;
    const c00 = botPts[0], c10 = botPts[nx], c01 = topPts[0], c11 = topPts[nx];
    const bPos = [], bUvs = [], bIdx = [];
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      for (let ix = 0; ix <= nx; ix++) {
        const u = ix / nx;
        const px = (1 - v) * botPts[ix][0] + v * topPts[ix][0] + (1 - u) * leftPts[iy][0] + u * rightPts[iy][0]
                 - ((1 - u) * (1 - v) * c00[0] + u * (1 - v) * c10[0] + (1 - u) * v * c01[0] + u * v * c11[0]) + ox;
        const py = (1 - v) * botPts[ix][1] + v * topPts[ix][1] + (1 - u) * leftPts[iy][1] + u * rightPts[iy][1]
                 - ((1 - u) * (1 - v) * c00[1] + u * (1 - v) * c10[1] + (1 - u) * v * c01[1] + u * v * c11[1]) + oy;
        const pz = (1 - v) * botPts[ix][2] + v * topPts[ix][2] + (1 - u) * leftPts[iy][2] + u * rightPts[iy][2]
                 - ((1 - u) * (1 - v) * c00[2] + u * (1 - v) * c10[2] + (1 - u) * v * c01[2] + u * v * c11[2]) + oz;
        bPos.push(px, py, pz);
        bUvs.push((flipBackUV ? (1 - u) : u) * uvScale[0], v * uvScale[1]);
      }
    }
    const st = nx + 1;
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const a = iy * st + ix, b = a + 1, c = (iy + 1) * st + ix + 1, d = (iy + 1) * st + ix;
        bIdx.push(a, b, d, b, c, d);
      }
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
    bg.setAttribute('uv', new THREE.Float32BufferAttribute(bUvs, 2));
    bg.setIndex(bIdx); bg.computeVertexNormals();
    addMesh(chassisGroup, bg, backMat, [0, 0, 0], [0, 0, 0], false);
  }

  // -----------------------------------------------------------------------
  // B. WATERTIGHT GROUP B BOX-FENDER SIDE SKINS, HOOD, SNOWPLOW FRONT & REAR
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.80, -1.66, -1.52, -1.48, -0.76, -0.68, -0.58, -0.20, 0.20, 0.56, 0.62, 0.68,
    0.92, 1.24, 1.56, 1.74, 1.84, 1.90, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Stepped Kevlar Box-Fender Side Skins (Un-mirrored UVs!)
  const nSideY = sideYFracs.length - 1;
  const bodyLen = zFrontCorner - zRearCorner;
  [-1, 1].forEach((side) => {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zStations.length; iz++) {
      const z = zStations[iz], yBot = getBottomY(z), yTop = getBeltY(z);
      const uRaw = THREE.MathUtils.clamp((z - zRearCorner) / bodyLen, 0, 1);
      const u = side > 0 ? 1 - uRaw : uRaw;
      for (let iv = 0; iv <= nSideY; iv++) {
        const y = THREE.MathUtils.lerp(yBot, yTop, sideYFracs[iv]);
        pos.push(side * getSideX(z, y), y, z);
        uvs.push(u, THREE.MathUtils.clamp((y - 0.14) / 0.78, 0, 1));
      }
    }
    const st = nSideY + 1;
    for (let iz = 0; iz < zStations.length - 1; iz++) {
      for (let iv = 0; iv < nSideY; iv++) {
        const a = iz * st + iv, b = (iz + 1) * st + iv, c = (iz + 1) * st + iv + 1, d = iz * st + iv + 1;
        if (side > 0) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, side > 0 ? mats.bodySideL : mats.bodySideR);
  });

  // 2. Bonnet Deck (w/ Signature 3 Forward Sport Quattro Slots & Rear Louvers) + Rear Deck & Shoulders
  (function buildBonnetAndTopDecks() {
    const zHood = zStations.filter((z) => z >= 0.619);
    const nS = sFrontGrid.length, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.62) / (zFrontCorner - 0.62), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1], p[2]);
        // 1 - v -> Canvas TOP = cowl, Canvas BOTTOM = front nose (reads UPRIGHT from front!)
        uvs.push((s + 1) * 0.5, 1 - v);
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const isRearLouv = zMid > 0.70 && zMid < 1.02;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        if (isRearLouv && absS > 0.441 && absS < 0.699) continue;
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(idx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodTop);

    // Twin recessed rear Sport Quattro heat-extractor louver bays + slats
    const zLouv = zHood.filter((z) => z >= 0.679 && z <= 1.041);
    [-1, 1].forEach((side) => {
      const sV = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.439 && s <= 0.701) : (s <= -0.439 && s >= -0.701)));
      buildCutoutTunnel(
        sV.map((s) => evalTopDeckPoint(zLouv[0], s)),
        sV.map((s) => evalTopDeckPoint(zLouv[zLouv.length - 1], s)),
        zLouv.map((z) => evalTopDeckPoint(z, sV[0])),
        zLouv.map((z) => evalTopDeckPoint(z, sV[sV.length - 1])),
        [0, -0.024, -0.008], mats.trimDouble, mats.mesh, [2, 2]
      );
      for (let k = 1; k <= 4; k++) {
        const zSl = THREE.MathUtils.lerp(zLouv[0], zLouv[zLouv.length - 1], k / 5);
        const pL = evalTopDeckPoint(zSl, sV[0]), pR = evalTopDeckPoint(zSl, sV[sV.length - 1]);
        makeStrut(new THREE.Vector3(pL[0], pL[1] + 0.002, pL[2]), new THREE.Vector3(pR[0], pR[1] + 0.002, pR[2]), 0.006, 0.006, mats.trim);
      }
    });

    // Signature Sport Quattro 3 forward nose cooling slots just above the Audi grille!
    [-0.22, 0.0, 0.22].forEach((sx) => {
      const pSl = evalTopDeckPoint(1.91, sx);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.11, 0.012, 0.055), mats.trim, [pSl[0], pSl[1] + 0.002, pSl[2]], [0.06, 0, 0], false);
    });

    // Rear Trunk Deck & Door-Top Shoulder Decks
    const zRearD = zStations.filter((z) => z <= -1.479);
    const nSR = sRearGrid.length, rPos = [], rIdx = [];
    for (let iz = 0; iz < zRearD.length; iz++) {
      for (let is = 0; is < nSR; is++) {
        const p = evalTopDeckPoint(zRearD[iz], sRearGrid[is]);
        rPos.push(p[0], p[1], p[2]);
      }
    }
    for (let iz = 0; iz < zRearD.length - 1; iz++) {
      for (let is = 0; is < nSR - 1; is++) {
        const a = iz * nSR + is, b = a + 1, d = (iz + 1) * nSR + is, c = d + 1;
        rIdx.push(a, d, b, b, d, c);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rGeo.setIndex(rIdx); rGeo.computeVertexNormals();
    addMesh(chassisGroup, rGeo, mats.bodySolid);

    const zSh = zStations.filter((z) => z >= -1.481 && z <= 0.621);
    const sBand = [0.76, 0.84, 0.92, 1.00];
    [-1, 1].forEach((side) => {
      const sPos = [], sIdx = [], nB = sBand.length;
      for (let iz = 0; iz < zSh.length; iz++) {
        for (let ib = 0; ib < nB; ib++) {
          const p = evalTopDeckPoint(zSh[iz], side * sBand[ib]);
          sPos.push(p[0], p[1], p[2]);
        }
      }
      for (let iz = 0; iz < zSh.length - 1; iz++) {
        for (let ib = 0; ib < nB - 1; ib++) {
          const a = iz * nB + ib, b = a + 1, d = (iz + 1) * nB + ib, c = d + 1;
          if (side > 0) sIdx.push(a, d, b, b, d, c); else sIdx.push(a, b, d, b, c, d);
        }
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      sg.setIndex(sIdx); sg.computeVertexNormals();
      addMesh(chassisGroup, sg, mats.bodySolid);
    });
  })();

  // 3. MASSIVE S1 E2 FRONT SNOWPLOW BUMPER, RECESSED INTERCOOLER, 4-RING GRILLE & HELLA HEADLIGHTS
  (function buildFrontFasciaS1E2() {
    const yBot = getBottomY(zFrontCorner), yTop = getBeltY(zFrontCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sFrontGrid.length, nY = yGrid.length;
    const pos = [], idx = [];
    const lowPos = [], lowIdx = [];

    for (let iy = 0; iy < nY; iy++) {
      for (let is = 0; is < nS; is++) {
        const p = getFrontFacePoint(sFrontGrid[is], yGrid[iy]);
        pos.push(p[0], p[1], p[2]);
        lowPos.push(p[0], p[1], p[2]);
      }
    }
    for (let iy = 0; iy < nY - 1; iy++) {
      const fMid = (sideYFracs[iy] + sideYFracs[iy + 1]) * 0.5;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        // (1) Wide Center Snowplow Intercooler Mouth: |s| < 0.44, f in (0.09..0.50)
        if (absS < 0.439 && fMid > 0.091 && fMid < 0.499) continue;
        // (2) Outboard Snowplow Brake/Oil Ducts: |s| in (0.58..0.82), f in (0.09..0.50)
        if (absS > 0.581 && absS < 0.819 && fMid > 0.091 && fMid < 0.499) continue;
        // (3) Iconic Upright Audi 4-Ring Grille: |s| < 0.44, f in (0.68..0.95)
        if (absS < 0.439 && fMid > 0.681 && fMid < 0.949) continue;
        // (4) Rectangular Hella Glass Headlights: |s| in (0.44..0.92), f in (0.68..0.95)
        if (absS > 0.441 && absS < 0.919 && fMid > 0.681 && fMid < 0.949) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        if (fMid < 0.58) lowIdx.push(a, b, d, b, c, d); // HB Yellow snowplow apron in rally mode!
        else idx.push(a, b, d, b, c, d);
      }
    }
    const upGeo = new THREE.BufferGeometry();
    upGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    upGeo.setIndex(idx); upGeo.computeVertexNormals();
    addMesh(chassisGroup, upGeo, mats.bodySolid);

    const lwGeo = new THREE.BufferGeometry();
    lwGeo.setAttribute('position', new THREE.Float32BufferAttribute(lowPos, 3));
    lwGeo.setIndex(lowIdx); lwGeo.computeVertexNormals();
    addMesh(chassisGroup, lwGeo, mats.bodyYellow);

    // (a) Recessed Central Intercooler Mouth inside Snowplow
    const sIC = sFrontGrid.filter((s) => Math.abs(s) <= 0.441);
    const yIC = yGrid.slice(1, 5); // fracs 0.09..0.50
    buildCutoutTunnel(
      sIC.map((s) => getFrontFacePoint(s, yIC[0])),
      sIC.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
      yIC.map((y) => getFrontFacePoint(-0.44, y)),
      yIC.map((y) => getFrontFacePoint( 0.44, y)),
      [0, 0, -0.095], mats.trimDouble, mats.intercooler, [1, 1], true
    );
    // Outboard Brake/Oil Cooler Ducts
    [-1, 1].forEach((side) => {
      const sOD = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.579 && s <= 0.821) : (s <= -0.579 && s >= -0.821)));
      buildCutoutTunnel(
        sOD.map((s) => getFrontFacePoint(s, yIC[0])),
        sOD.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
        yIC.map((y) => getFrontFacePoint(sOD[0], y)),
        yIC.map((y) => getFrontFacePoint(sOD[sOD.length - 1], y)),
        [0, 0, -0.075], mats.trimDouble, mats.mesh, [2, 1.5], true
      );
    });

    // (b) Recessed Upright Audi 4-Ring Grille & Twin Rectangular Hella Headlights
    const yUp = yGrid.slice(6, 10); // fracs 0.68..0.95
    const sGr = sFrontGrid.filter((s) => Math.abs(s) <= 0.441);
    buildCutoutTunnel(
      sGr.map((s) => getFrontFacePoint(s, yUp[0])),
      sGr.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
      yUp.map((y) => getFrontFacePoint(-0.44, y)),
      yUp.map((y) => getFrontFacePoint( 0.44, y)),
      [0, 0, -0.045], mats.trimDouble, mats.audiGrille, [1, 1], true
    );

    [-1, 1].forEach((side) => {
      const sHL = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.439 && s <= 0.921) : (s <= -0.439 && s >= -0.921)));
      buildCutoutTunnel(
        sHL.map((s) => getFrontFacePoint(s, yUp[0])),
        sHL.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
        yUp.map((y) => getFrontFacePoint(sHL[0], y)),
        yUp.map((y) => getFrontFacePoint(sHL[sHL.length - 1], y)),
        [0, 0, -0.018], mats.trimDouble, side > 0 ? mats.headLeft : mats.headRight, [1, 1], true
      );
    });

    // (c) Protruding S1 E2 Front Snowplow Splitter Floor & Curved Corner Aero Dive-Plane Winglets!
    const pPlow = getFrontFacePoint(0, yBot);
    addMesh(chassisGroup, new THREE.BoxGeometry(1.76, 0.028, 0.24), mats.trim, [0, yBot - 0.012, pPlow[2] - 0.06]);
    [-1, 1].forEach((side) => {
      // Swept vertical Group B E2 snowplow corner winglet/dive-plane fins
      const wShape = new THREE.Shape();
      wShape.moveTo(0.0, 0.0);
      wShape.lineTo(0.24, 0.0);
      wShape.lineTo(0.14, 0.22);
      wShape.lineTo(0.0, 0.26);
      wShape.closePath();
      const wGeo = new THREE.ExtrudeGeometry(wShape, { depth: 0.022, bevelEnabled: false });
      wGeo.rotateY(-Math.PI / 2); wGeo.translate(0.011, 0, 0);
      const xWing = side * 0.895;
      addMesh(chassisGroup, wGeo, mats.bodyYellow, [xWing, yBot + 0.01, zFrontCorner + 0.14]);
      // Horizontal upper canard dive-plane blade along each bumper corner
      addMesh(chassisGroup, new THREE.BoxGeometry(0.18, 0.018, 0.12), mats.bodyYellow, [side * 0.81, yGrid[4] + 0.01, zFrontCorner + 0.09], [0.22, -side * 0.20, 0]);
    });

    // Front German Rally Plate "IN-NL 5" mounted cleanly on snowplow top bar
    const pPlF = getFrontFacePoint(0, yGrid[5]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.36, 0.088, 0.010), mats.plate, [0, yGrid[5], pPlF[2] + 0.014], [0, 0, 0], false);
  })();

  // 4. CLASSIC AUDI B2 REAR FASCIA, SMOKED "quattro" TAIL BAND, RADIATOR EXHAUST VENTS & PLATE
  (function buildRearFasciaS1E2() {
    const yBot = getBottomY(zRearCorner), yTop = getBeltY(zRearCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sRearGrid.length, nY = yGrid.length;
    const pos = [], idx = [];

    for (let iy = 0; iy < nY; iy++) {
      for (let is = 0; is < nS; is++) {
        const p = getRearFacePoint(sRearGrid[is], yGrid[iy]);
        pos.push(p[0], p[1], p[2]);
      }
    }
    for (let iy = 0; iy < nY - 1; iy++) {
      const fMid = (sideYFracs[iy] + sideYFracs[iy + 1]) * 0.5;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sRearGrid[is] + sRearGrid[is + 1]) * 0.5);
        // Cut open twin rear-mounted radiator exhaust vents below bumper line
        if (absS > 0.221 && absS < 0.659 && fMid > 0.091 && fMid < 0.359) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // Twin Recessed Rear Radiator Hot-Air Exhaust Outlets
    const yOut = yGrid.slice(1, 4);
    [-1, 1].forEach((side) => {
      const sOut = sRearGrid.filter((s) => (side > 0 ? (s >= 0.219 && s <= 0.661) : (s <= -0.219 && s >= -0.661)));
      buildCutoutTunnel(
        sOut.map((s) => getRearFacePoint(s, yOut[0])),
        sOut.map((s) => getRearFacePoint(s, yOut[yOut.length - 1])),
        yOut.map((y) => getRearFacePoint(sOut[0], y)),
        yOut.map((y) => getRearFacePoint(sOut[sOut.length - 1], y)),
        [0, 0, +0.068], mats.trimDouble, mats.mesh, [2.4, 1.2]
      );
    });

    // Full-Width Classic Audi B2 Horizontal Rear Taillight & "quattro" Center Band
    const tPos = [], tUvs = [], tIdx = [];
    const yTL = [yGrid[6], yGrid[9]]; // fracs 0.68..0.95
    const sTL = sRearGrid.filter((s) => Math.abs(s) <= 0.921);
    for (let iy = 0; iy <= 1; iy++) {
      for (let ix = 0; ix < sTL.length; ix++) {
        const p = getRearFacePoint(sTL[ix], yTL[iy]);
        tPos.push(p[0], p[1], p[2] - 0.012);
        tUvs.push(1 - ix / (sTL.length - 1), iy);
      }
    }
    for (let ix = 0; ix < sTL.length - 1; ix++) {
      const a = ix, b = ix + 1, d = sTL.length + ix, c = d + 1;
      tIdx.push(a, d, b, b, d, c);
    }
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
    tGeo.setAttribute('uv', new THREE.Float32BufferAttribute(tUvs, 2));
    tGeo.setIndex(tIdx); tGeo.computeVertexNormals();
    addMesh(chassisGroup, tGeo, mats.tailBand, [0, 0, 0], [0, 0, 0], false);

    // Rear German Rally Plate "IN-NL 5" + Large Group B 5-Cylinder Exhaust Cannon (+X Left Side!)
    const pPlR = getRearFacePoint(0, yGrid[4]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.38, 0.095, 0.010), mats.plate, [0, yGrid[4], pPlR[2] - 0.012], [0, Math.PI, 0], false);

    const pEx = getRearFacePoint(0.72, yBot + 0.03);
    const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.28, 16), mats.alloy);
    exPipe.rotation.x = Math.PI / 2; exPipe.position.set(pEx[0], 0.228, pEx[2] + 0.065);
    chassisGroup.add(exPipe);
    const exBore = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.03, 14), mats.well);
    exBore.rotation.x = Math.PI / 2; exBore.position.set(pEx[0], 0.228, pEx[2] - 0.072);
    chassisGroup.add(exBore);
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.455;
  function buildUnderbodyStrip(zList, halfXFn) {
    if (zList.length < 2) return;
    const pos = [], idx = [];
    for (let i = 0; i < zList.length; i++) {
      const z = zList[i], y = getBottomY(z), hx = halfXFn(z);
      pos.push(-hx, y, z, hx, y, z);
    }
    for (let i = 0; i < zList.length - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      idx.push(a, b, d, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    addMesh(chassisGroup, g, mats.well, [0, 0, 0], [0, 0, 0], false);
  }
  const outerBotX = (z) => getSideX(z, getBottomY(z));
  buildUnderbodyStrip(zStations, () => wellInnerX);
  buildUnderbodyStrip(zStations.filter((z) => z <= zRear - archHalfSpan + 0.001), outerBotX);
  buildUnderbodyStrip(zStations.filter((z) => z >= zRear + archHalfSpan - 0.001 && z <= zFront - archHalfSpan + 0.001), outerBotX);
  buildUnderbodyStrip(zStations.filter((z) => z >= zFront + archHalfSpan - 0.001), outerBotX);

  // Front & Rear Bumper Under-Caps
  (function buildEndUnderCaps() {
    const yBotF = getBottomY(zFrontCorner);
    const fPos = [], fIdx = [];
    for (let i = 0; i < sFrontGrid.length; i++) {
      const pF = getFrontFacePoint(sFrontGrid[i], yBotF);
      fPos.push(pF[0], yBotF, zFrontCorner, pF[0], pF[1], pF[2]);
    }
    for (let i = 0; i < sFrontGrid.length - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      fIdx.push(a, d, b, b, d, c);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    fg.setIndex(fIdx); fg.computeVertexNormals();
    addMesh(chassisGroup, fg, mats.well, [0, 0, 0], [0, 0, 0], false);

    const yBotR = getBottomY(zRearCorner);
    const rPos = [], rIdx = [];
    for (let i = 0; i < sRearGrid.length; i++) {
      const pR = getRearFacePoint(sRearGrid[i], yBotR);
      rPos.push(pR[0], yBotR, zRearCorner, pR[0], pR[1], pR[2]);
    }
    for (let i = 0; i < sRearGrid.length - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      rIdx.push(a, b, d, b, c, d);
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rg.setIndex(rIdx); rg.computeVertexNormals();
    addMesh(chassisGroup, rg, mats.well, [0, 0, 0], [0, 0, 0], false);
  })();

  [zRear, zFront].forEach((zAx) => {
    const archZs = getArchZList(zAx);
    [-1, 1].forEach((side) => {
      const xIn = side * wellInnerX;
      const tPos = [], tIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        const z = archZs[i], y = getBottomY(z);
        tPos.push(xIn, y, z, side * getSideX(z, y), y, z);
      }
      for (let i = 0; i < archZs.length - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
        tIdx.push(a, b, d, b, c, d);
      }
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
      lg.setIndex(tIdx); lg.computeVertexNormals();
      addMesh(chassisGroup, lg, mats.well, [0, 0, 0], [0, 0, 0], false);

      const wPos = [xIn, sillY, zAx], wIdx = [];
      for (let i = 0; i < archZs.length; i++) wPos.push(xIn, getBottomY(archZs[i]), archZs[i]);
      for (let i = 1; i < archZs.length; i++) wIdx.push(0, i, i + 1);
      const wg = new THREE.BufferGeometry();
      wg.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
      wg.setIndex(wIdx); wg.computeVertexNormals();
      addMesh(chassisGroup, wg, mats.well, [0, 0, 0], [0, 0, 0], false);
    });
  });

  // -----------------------------------------------------------------------
  // C. STEEP AUDI 80 WINDSHIELD, SHORT-WHEELBASE B2 GREENHOUSE & REAR RADIATOR LOUVERS
  // -----------------------------------------------------------------------
  const N_LAT = 18;
  const makeRoofCrossCurve = (zBase, hw, yEdge, crown, zBow = 0) =>
    Array.from({ length: N_LAT + 1 }, (_, j) => {
      const s = (j / N_LAT) * 2 - 1;
      return new THREE.Vector3(s * hw, yEdge + crown * (1 - s * s), zBase + zBow * (1 - s * s));
    });
  const lerpCurve = (a, b, t) => a.map((p, i) => p.clone().lerp(b[i], t));

  function loftCurves(curves, mat, castShadow = true, flipU = false) {
    const pos = [], uvs = [], idx = [], rows = curves.length;
    for (let i = 0; i < rows; i++) {
      const v = rows > 1 ? i / (rows - 1) : 0;
      for (let j = 0; j <= N_LAT; j++) {
        const p = curves[i][j];
        pos.push(p.x, p.y, p.z);
        uvs.push(flipU ? 1 - j / N_LAT : j / N_LAT, v);
      }
    }
    const stride = N_LAT + 1;
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < N_LAT; j++) {
        const a = i * stride + j, b = a + 1, c = (i + 1) * stride + j + 1, d = (i + 1) * stride + j;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], castShadow);
  }

  const cowlCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = 0.620 + 0.022 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.915);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  // Signature Steep Upright Audi 80 Sedan Windscreen (z = 0.62 -> 0.24 = crisp anti-glare rally rake!)
  const wsTopCurve = makeRoofCrossCurve(0.240, 0.562, 1.312, 0.028, 0.024);
  const roofCurves = [];
  const nRoofSegs = 5;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(0.240, -0.760, t),
      THREE.MathUtils.lerp(0.562, 0.556, t) + 0.006 * arch,
      THREE.MathUtils.lerp(1.312, 1.304, t) + 0.008 * arch,
      0.028 + 0.004 * arch,
      THREE.MathUtils.lerp(0.024, -0.016, t)
    ));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.480 - 0.016 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.875);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  const wsCurves = Array.from({ length: 5 }, (_, i) => lerpCurve(cowlCurve, wsTopCurve, (i / 4) * 0.78));
  const wsSunMid = lerpCurve(cowlCurve, wsTopCurve, 0.89);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = lerpCurve(cowlCurve, wsTopCurve, 0.03);
  const rwCurves = Array.from({ length: 6 }, (_, i) => lerpCurve(rwTopCurve, rearDeckCurve, i / 5));

  // flipU = false maps u=0 to -X (viewer's left from front) -> "HB AUDI TEAM" reads upright & left-to-right!
  loftCurves(wsCurves, mats.glass, false, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true, false);
  loftCurves(roofCurves, mats.roofTop, true, false);
  loftCurves(rwCurves, mats.glass, false, false);

  // Iconic S1 E2 Rear-Mounted Trunk Radiator Louver Slats across fastback rear window!
  for (let k = 1; k <= 5; k++) {
    const t = k / 6;
    const pL = rwTopCurve[2].clone().lerp(rearDeckCurve[2], t);
    const pR = rwTopCurve[N_LAT - 2].clone().lerp(rearDeckCurve[N_LAT - 2], t);
    const mid = pL.clone().lerp(pR, 0.5);
    const width = pL.distanceTo(pR);
    addMesh(chassisGroup, new THREE.BoxGeometry(width, 0.014, 0.088), mats.trim, [mid.x, mid.y + 0.012, mid.z], [0.24, 0, 0]);
  }

  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 28);
  buildTrimTube(wsTopCurve, 0.008, mats.trim, false, 28);
  buildTrimTube(rwTopCurve, 0.008, mats.trim, false, 28);
  buildTrimTube(rwCurves[rwCurves.length - 1].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 28);

  // Twin LHD Windscreen Wipers & Rally Roof Ventilation Scoop
  [-0.22, 0.24].forEach((wx) => {
    makeStrut(new THREE.Vector3(wx, 0.892, 0.625), new THREE.Vector3(wx + 0.36, 0.975, 0.535), 0.005, 0.005, mats.trim);
  });
  addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.044, 0.26), mats.bodySolid, [0, 1.352, -0.05]);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.18, 0.026, 0.028), mats.well, [0, 1.350, 0.075], [0, 0, 0], false);

  // Side Short-Wheelbase Windows, Matte-Black B-Pillar & Chunky Iconic B2 C-Pillar Sails
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = 0.915) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };

    const topPts = [...wsAllCurves.map((c) => c[ei].clone()), ...roofCurves.slice(1, 5).map((c) => c[ei].clone())];
    const nU = topPts.length;
    const cFrontTop = roofCurves[4][ei].clone();
    const cFrontBot = beltAt(-0.980, 0.915);
    const nV = 5;
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => cFrontBot.clone().lerp(cFrontTop, iv / nV));

    const botPts = topPts.map((pt, iu) => {
      if (iu === 0) return pt.clone();
      if (iu === nU - 1) return cFrontBot.clone();
      return beltAt(THREE.MathUtils.lerp(topPts[0].z, cFrontBot.z, iu / (nU - 1)), 0.915);
    });

    const dgPos = [], dgIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let iu = 0; iu < nU; iu++) {
        const p = botPts[iu].clone().lerp(topPts[iu], v);
        dgPos.push(p.x, p.y, p.z);
      }
    }
    for (let iv = 0; iv < nV; iv++) {
      for (let iu = 0; iu < nU - 1; iu++) {
        const a = iv * nU + iu, b = a + 1, d = (iv + 1) * nU + iu, c = d + 1;
        if (side > 0) dgIdx.push(a, b, d, b, c, d); else dgIdx.push(a, d, b, b, d, c);
      }
    }
    const sgGeo = new THREE.BufferGeometry();
    sgGeo.setAttribute('position', new THREE.Float32BufferAttribute(dgPos, 3));
    sgGeo.setIndex(dgIdx); sgGeo.computeVertexNormals();
    addMesh(chassisGroup, sgGeo, mats.glass, [0, 0, 0], [0, 0, 0], false);

    // Matte-black B-pillar separating short coupe door window & stubby quarter glass
    makeStrut(beltAt(-0.56, 0.915), roofCurves[3][ei].clone(), 0.017, 0.016, mats.trim);

    // Chunky Solid Painted Audi B2 C-Pillar Sail stitched bit-for-bit to rear window edge
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse();
    const nJ = 4, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      for (let ij = 0; ij <= nJ; ij++) {
        const p = cFrontChain[iv].clone().lerp(cRearChain[iv], ij / nJ);
        cPos.push(p.x, p.y, p.z);
      }
    }
    for (let iv = 0; iv < nV; iv++) {
      for (let ij = 0; ij < nJ; ij++) {
        const a = iv * cs + ij, b = a + 1, d = (iv + 1) * cs + ij, c = d + 1;
        if (side > 0) cIdx.push(a, b, d, b, c, d); else cIdx.push(a, d, b, b, d, c);
      }
    }
    const cpGeo = new THREE.BufferGeometry();
    cpGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    cpGeo.setIndex(cIdx); cpGeo.computeVertexNormals();
    addMesh(chassisGroup, cpGeo, mats.bodySolid);

    buildTrimTube(wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)), 0.022, mats.bodySolid, false, 20);
    buildTrimTube(roofCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)), 0.021, mats.bodySolid, false, 20);
    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.008, mats.trim, false, 20);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z)), 0.008, mats.trim, false, 24);
  });

  // -----------------------------------------------------------------------
  // D. STRIPPED GROUP B LHD COCKPIT, FULL ROLL CAGE & REAR RADIATOR CORE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.04, 1.88), mats.interiorDark, [0, 0.24, -0.34], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.62, 0.04), mats.well, [0, 0.54, 0.62], [0, 0, 0], false);
  // LHD Group B Rally Dashboard (driver on +X left side!)
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.22, 0.30), mats.trim, [0, 0.76, 0.44], [0, 0, 0], false);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 10, 18), mats.trim);
  sw.position.set(0.30, 0.80, 0.14); sw.rotation.x = 0.22;
  chassisGroup.add(sw);
  [-0.30, 0.30].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.28, -0.22);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.09, 0.44), mats.seatDark, [0, 0.06, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.66, 0.09), mats.seatDark, [0, 0.40, -0.16], [-0.18, 0, 0]);
    chassisGroup.add(sg);
  });
  // Trunk-mounted tilted aluminum rear radiator visible beneath rear hatch louvers!
  addMesh(chassisGroup, new THREE.BoxGeometry(0.92, 0.36, 0.14), mats.intercooler, [0, 0.72, -1.12], [0.58, 0, 0], false);

  // Weld-in Group B Matter Aluminum Roll Cage
  const mTL = new THREE.Vector3(-0.50, 1.26, -0.52), mTR = new THREE.Vector3(0.50, 1.26, -0.52);
  makeStrut(new THREE.Vector3(-0.55, 0.28, -0.48), mTL, 0.019, 0.019, mats.rollCage);
  makeStrut(new THREE.Vector3( 0.55, 0.28, -0.48), mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, new THREE.Vector3(-0.42, 0.72, -1.26), 0.017, 0.017, mats.rollCage);
  makeStrut(mTR, new THREE.Vector3( 0.42, 0.72, -1.26), 0.017, 0.017, mats.rollCage);
  makeStrut(mTL, new THREE.Vector3( 0.42, 0.72, -1.26), 0.015, 0.015, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. BOX-FENDER VENTS, MIRRORS, MUDFLAPS, 3 REAR WINGS & HELLA LIGHT POD
  // -----------------------------------------------------------------------
  [-1, 1].forEach((side) => {
    // 1. Rear Extraction Pocket Behind Front Box-Fender (z = 0.62) & Forward Intake Scoop on Rear Box-Fender (z = -0.68)!
    const xDoor = getSideX(0.0, 0.44);
    const xFOut = getSideX(0.84, 0.44);
    const xROut = getSideX(-0.92, 0.44);
    addMesh(chassisGroup, new THREE.BoxGeometry(Math.max(0.11, xFOut - xDoor), 0.44, 0.032), mats.well, [side * (xDoor + 0.068), 0.44, 0.62], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.BoxGeometry(Math.max(0.12, xROut - xDoor), 0.44, 0.032), mats.mesh, [side * (xDoor + 0.072), 0.45, -0.68], [0, 0, 0], false);
    // Boxed Kevlar Side Skirts + Door Handles + Classic 80s Boxy Wing Mirrors
    addMesh(chassisGroup, new THREE.BoxGeometry(0.095, 0.055, 1.32), mats.bodyYellow, [side * (xDoor + 0.04), sillY + 0.025, -0.02]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.020, 0.028, 0.125), mats.trim, [side * (xDoor + 0.006), 0.79, -0.44]);

    const mir = new THREE.Group();
    mir.position.set(side * (getSideX(0.46, 0.86) - 0.01), 0.87, 0.46);
    addMesh(mir, new THREE.BoxGeometry(0.09, 0.026, 0.048), mats.bodySolid, [side * 0.04, 0.01, 0]);
    addMesh(mir, new THREE.BoxGeometry(0.12, 0.078, 0.062), mats.bodySolid, [side * 0.105, 0.03, -0.008]);
    chassisGroup.add(mir);

    // Zero-Clipping White Group B Rally Mudflaps strictly behind wheel arches!
    [zFront - archHalfSpan - 0.016, zRear - archHalfSpan - 0.016].forEach((fz) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.28, 0.145, 0.012), mats.redAccent, [side * 0.75, 0.16, fz], [0.05, 0, 0]);
    });
  });

  // 2. TOWERING 1985 S1 E2 MONSTER MULTI-PLANE GROUP B REAR WING (Named for carFactory exclusion!)
  const wingE2 = new THREE.Group();
  wingE2.name = 'Wing_S1E2';
  wingE2.position.set(0, 0.885, -1.84);
  chassisGroup.add(wingE2);

  // Massive Tall Group B Side Endplates ("HB / Audi Sport") rising from the wide rear box-fenders!
  const epShape = new THREE.Shape();
  epShape.moveTo(-0.26, -0.02);
  epShape.lineTo( 0.24, -0.02);
  epShape.lineTo( 0.08,  0.54);
  epShape.lineTo(-0.28,  0.54);
  epShape.closePath();
  const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.013, 0, 0);

  [-0.755, 0.755].forEach((ex) => {
    addMesh(wingE2, epGeo, mats.bodyYellow, [ex, 0, 0]);
    addMesh(wingE2, new THREE.PlaneGeometry(0.42, 0.44), mats.wingEndplate, [ex + Math.sign(ex) * 0.018, 0.28, -0.06], [0, ex > 0 ? Math.PI / 2 : -Math.PI / 2, 0], false);
  });
  // Twin inner vertical stabilizing strakes + Main towering upper airfoil + Lower secondary aero beam!
  [-0.26, 0.26].forEach((sx) => addMesh(wingE2, new THREE.BoxGeometry(0.022, 0.50, 0.28), mats.bodySolid, [sx, 0.25, -0.08]));
  addMesh(wingE2, new THREE.BoxGeometry(1.50, 0.036, 0.34), mats.bodySolid, [0, 0.50, -0.10], [0.16, 0, 0]);
  addMesh(wingE2, new THREE.BoxGeometry(1.50, 0.022, 0.042), mats.bodyYellow, [0, 0.54, -0.26]); // Gurney flap
  addMesh(wingE2, new THREE.BoxGeometry(1.48, 0.028, 0.22), mats.bodySolid, [0, 0.22, -0.05], [0.10, 0, 0]);

  // Optional S1 E1 Compact Wing & Road Sport Quattro Lip Spoiler
  const wingE1 = new THREE.Group();
  wingE1.name = 'Wing_S1E1';
  wingE1.position.set(0, 0.885, -1.84);
  wingE1.visible = false;
  [-0.72, 0.72].forEach((ex) => addMesh(wingE1, new THREE.BoxGeometry(0.036, 0.26, 0.32), mats.bodySolid, [ex, 0.13, -0.04]));
  addMesh(wingE1, new THREE.BoxGeometry(1.44, 0.038, 0.24), mats.bodySolid, [0, 0.24, -0.08], [0.12, 0, 0]);
  chassisGroup.add(wingE1);

  const wingLip = new THREE.Group();
  wingLip.name = 'Wing_RoadLip';
  wingLip.position.set(0, 0.892, -1.89);
  wingLip.visible = false;
  addMesh(wingLip, new THREE.BoxGeometry(1.46, 0.045, 0.14), mats.trim, [0, 0.02, -0.02], [0.18, 0, 0]);
  chassisGroup.add(wingLip);

  // 3. Iconic Group B 4-Lamp Hood + 2-Lamp Bumper Hella Rally Light Pod (Named for carFactory exclusion!)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'LightPod_GroupB';
  lightPodGroup.visible = state.lightPod;
  chassisGroup.add(lightPodGroup);

  // 4-lamp contoured hood pod
  const podY = evalTopDeckPoint(1.80, 0)[1] + 0.04;
  addMesh(lightPodGroup, new THREE.BoxGeometry(1.06, 0.14, 0.24), mats.bodySolid, [0, podY, 1.76], [0.06, 0, 0]);
  [-0.38, -0.13, 0.13, 0.38].forEach((px, idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(px, podY + 0.015, 1.88);
    lamp.rotation.y = idx === 0 ? -0.12 : idx === 3 ? 0.12 : 0;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.076, 0.10, 14), mats.trim);
    b.rotation.x = Math.PI / 2; lamp.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.022, 14), mats.podLens);
    l.rotation.x = Math.PI / 2; l.position.z = 0.048; lamp.add(l);
    lightPodGroup.add(lamp);
  });
  // Twin lower Hella spotlights mounted onto the snowplow shelf!
  [-0.46, 0.46].forEach((px) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.08, 14), mats.trim);
    b.rotation.x = Math.PI / 2; b.position.set(px, 0.56, 2.09); lightPodGroup.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.070, 0.020, 14), mats.podLens);
    l.rotation.x = Math.PI / 2; l.position.set(px, 0.56, 2.13); lightPodGroup.add(l);
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + TURBOFANS)
  // -----------------------------------------------------------------------
  const wheelRig = { steerPivots: [], allPivots: [], sideGroups: [] };
  [
    { isFront: true, side: 1 }, { isFront: true, side: -1 },
    { isFront: false, side: 1 }, { isFront: false, side: -1 }
  ].forEach(({ isFront, side }) => {
    const trackHalf = isFront ? CAR_SPECS.dim.frontTrackHalf : CAR_SPECS.dim.rearTrackHalf;
    const piv = new THREE.Group();
    piv.position.set(side * trackHalf, CAR_SPECS.dim.archCenterY, isFront ? zFront : zRear);
    const sg = new THREE.Group();
    sg.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    piv.add(sg);

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.024, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.025;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.140, 0.054), mats.caliper);
    cal.position.set(isFront ? -0.122 : 0.122, 0.015, -0.020);
    sg.add(cal);

    const mount = new THREE.Group();
    sg.add(mount);
    root.add(piv);
    if (isFront) wheelRig.steerPivots.push(piv);
    wheelRig.allPivots.push(piv);
    wheelRig.sideGroups.push(mount);
  });

  function setTireSetup(type = 'tarmac') {
    let curR = CAR_SPECS.dim.archCenterY;
    wheelRig.sideGroups.forEach((m) => {
      while (m.children.length) {
        const old = m.children[0];
        old.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        m.remove(old);
      }
      const res = buildWheel(type, mats);
      curR = res.outerR;
      m.add(res.wheelAssembly);
    });
    wheelRig.allPivots.forEach((p) => { p.position.y = curR; });
  }
  setTireSetup('tarmac');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 + Custom Paint API)
  // -----------------------------------------------------------------------
  function updateLights() {
    mats.headLeft.map  = state.headlights ? tex.headLeftLit  : tex.headLeftOff;
    mats.headRight.map = state.headlights ? tex.headRightLit : tex.headRightOff;
    mats.headLeft.emissiveMap  = mats.headLeft.map;
    mats.headRight.emissiveMap = mats.headRight.map;
    mats.headLeft.emissiveIntensity  = state.headlights ? 0.90 : 0.0;
    mats.headRight.emissiveIntensity = state.headlights ? 0.90 : 0.0;
    mats.headLeft.needsUpdate = mats.headRight.needsUpdate = true;
    mats.podLens.emissiveIntensity = state.headlights ? 2.2 : 0.0;

    mats.tailBand.map = state.brakes ? tex.tailBrake : state.headlights ? tex.tailLit : tex.tailOff;
    mats.tailBand.emissiveMap = mats.tailBand.map;
    mats.tailBand.emissiveIntensity = state.brakes ? 2.7 : state.headlights ? 0.78 : 0.04;
    mats.tailBand.needsUpdate = true;
  }

  function applyPaintAndLivery() {
    const isR = state.isRally;
    const tint = isR ? new THREE.Color(0xffffff) : new THREE.Color(state.paintHex);

    mats.bodySideL.map = isR ? tex.sideLeftRally : tex.sideLeftClean; mats.bodySideL.color.copy(tint); mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = isR ? tex.sideRightRally : tex.sideRightClean; mats.bodySideR.color.copy(tint); mats.bodySideR.needsUpdate = true;
    mats.hoodTop.map   = isR ? tex.hoodRally : tex.hoodClean; mats.hoodTop.color.copy(tint); mats.hoodTop.needsUpdate = true;
    mats.roofTop.map   = isR ? tex.roofRally : tex.roofClean; mats.roofTop.color.copy(tint); mats.roofTop.needsUpdate = true;
    mats.sunstrip.map  = isR ? tex.sunstripRallyTex : tex.sunstripCleanTex; mats.sunstrip.needsUpdate = true;

    mats.bodySolid.color.set(isR ? CAR_SPECS.colors.alpineWhiteHex : state.paintHex);
    mats.bodyYellow.color.set(isR ? CAR_SPECS.colors.hbYellowHex : state.paintHex);
    mats.wingEndplate.map = isR ? tex.wingEndplateRallyTex : null;
    mats.wingEndplate.color.set(isR ? '#ffffff' : state.paintHex);
    mats.wingEndplate.needsUpdate = true;
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor(hex) {
      state.paintHex = hex;
      state.isRally = false;
      applyPaintAndLivery();
    },
    setLivery(mode) {
      state.isRally = mode === 'rally';
      applyPaintAndLivery();
    },
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(style) {
      state.wingStyle = style;
      wingE2.visible  = style === 'e2';
      wingE1.visible  = style === 'e1';
      wingLip.visible = style === 'lip';
    },
    setLightPod(on) { state.lightPod = on; lightPodGroup.visible = on; },
    setHeadlights(on) { state.headlights = on; updateLights(); },
    setBrakes(on) { state.brakes = on; updateLights(); },
    setWireframe(on) {
      root.traverse((o) => {
        if (o.isMesh && o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => (m.wireframe = on));
          else o.material.wireframe = on;
        }
      });
    }
  };
}

export function buildCar() {
  return buildAudiQuattroS1();
}
