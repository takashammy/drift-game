import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'subaru_impreza_555_1995_gc8',
  name: '1995 Subaru Impreza 555 (GC8)',
  chassis: 'GC8 Group A 4-Door Rally Saloon',
  driver: 'Colin McRae / Derek Ringer #4',
  plate: 'L 555 BAT',
  engine: 'EJ20G 1994cc DOHC Flat-4 Turbo',
  powerHp: 320,
  torqueNm: 480,
  weightKg: 1230,
  drivetrain: 'Symmetrical Full-Time AWD + Active Center Diff',
  dim: {
    length: 4.340,
    halfLength: 2.170,
    width: 1.736,              // Authentic taut GC8 + subtle Prodrive blister arch lip
    halfWidth: 0.868,
    height: 1.402,             // Gravel-spec roof peak
    wheelbase: 2.520,
    zFront: 1.280,             // 890mm front overhang
    zRear: -1.240,             // 930mm rear overhang
    frontTrackHalf: 0.728,     // Outer tire edge 0.842m < 0.868m arch flare (zero poke!)
    rearTrackHalf: 0.726,
    archRadius: 0.354,
    archCenterY: 0.326
  },
  colors: {
    sonicBlueHex: '#0b3c8c',
    sonicBlue: 0x0b3c8c,
    fiveYellowHex: '#ffd500',
    fiveYellow: 0xffd500,
    speedlineGold: 0xdfb13b,
    darkTrim: 0x161a21,
    rubber: 0x1e2126,
    caliperRed: 0xc81e1e,
    alloy: 0xdce3ec,
    exhaustSteel: 0x94a3b8
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (1995 McRAE #4 555 LIVERY)
// =========================================================================
function createImprezaTextures() {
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

  const zFrontC = 2.040, zRearC = -2.060;
  const bodyLen = zFrontC - zRearC;

  // Iconic State Express 555 Yellow Crescent Swoosh & Bold Italic Numerals
  function draw555Emblem(ctx, cx, cy, scale = 1.0, flipCrescent = false) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    ctx.save();
    if (flipCrescent) ctx.scale(-1, 1);
    ctx.fillStyle = CAR_SPECS.colors.fiveYellowHex;
    ctx.beginPath();
    ctx.arc(0, 0, 122, Math.PI * 0.70, Math.PI * 1.94, false);
    ctx.arc(16, 12, 95, Math.PI * 1.90, Math.PI * 0.76, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crisp italic "555" always reading left-to-right!
    ctx.fillStyle = CAR_SPECS.colors.fiveYellowHex;
    ctx.font = 'italic 900 112px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('555', 6, 14);
    ctx.fillRect(-72, 66, 162, 11);
    ctx.restore();
  }

  function drawSubaruStars(ctx, cx, cy, scale = 1.0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Classic 1995 dark blue/gold oval with 6 Pleiades 4-point stars
    ctx.fillStyle = '#092b66';
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; ctx.stroke();

    const drawStar = (x, y, r) => {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.28, y - r * 0.28);
      ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.28, y + r * 0.28);
      ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.28, y + r * 0.28);
      ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.28, y - r * 0.28);
      ctx.closePath(); ctx.fill();
    };
    drawStar(-22, 0, 15);
    drawStar(6, -12, 7.5);
    drawStar(22, -6, 7.5);
    drawStar(6, 2, 7.0);
    drawStar(24, 8, 7.5);
    drawStar(36, 0, 6.5);
    ctx.restore();
  }

  // A. UN-MIRRORED LEFT (+X) & RIGHT (-X) SIDE BODY LIVERY SHEETS
  function makeSideLivery(isLeft, isRally) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.16) / 0.78, 0, 1)) * h;

      ctx.fillStyle = isRally ? CAR_SPECS.colors.sonicBlueHex : '#ffffff';
      ctx.fillRect(0, 0, w, h);

      // Crisp 4-door saloon panel shut-lines (rear quarter, rear door, front door, front fender)
      ctx.strokeStyle = isRally ? 'rgba(6, 16, 42, 0.45)' : 'rgba(15, 23, 42, 0.28)';
      ctx.lineWidth = 3;
      [0.74, -0.10, -0.88].forEach((zL) => {
        ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke();
      });
      // Subtle lower aero rocker line
      ctx.fillStyle = 'rgba(8, 16, 32, 0.18)';
      ctx.fillRect(w * 0.22, h * 0.85, w * 0.56, h * 0.024);

      if (!isRally) return;

      // Iconic 1995 Network Q RAC Rally White Number Panel (#4 Colin McRae) on front door
      const pw = 248, ph = 246;
      const px = zToX(0.32) - pw * 0.5, py = yToY(0.84);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.strokeRect(px, py, pw, ph);
      ctx.fillStyle = '#0b3c8c'; ctx.fillRect(px, py, pw, 54);
      ctx.fillStyle = '#ffd500'; ctx.font = '900 24px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('NETWORK Q · RAC', px + pw * 0.5, py + 28);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 156px Inter, sans-serif';
      ctx.fillText('4', px + pw * 0.5, py + 154);

      // Bold Sweeping Yellow "555" Crescent across Rear Door & Quarter Panel!
      draw555Emblem(ctx, zToX(-0.62), yToY(0.56), 1.04, isLeft);

      // Authentic 1995 Prodrive Contingency Sponsor Stack
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 900 32px Inter, sans-serif';
      ctx.fillText('SUBARU', zToX(-1.56), yToY(0.58));
      ctx.fillStyle = '#ffd500'; ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('prodrive', zToX(-1.56), yToY(0.46));

      // Lower sill sponsor strip (PIRELLI · SPEEDLINE · KENWOOD)
      ctx.fillStyle = '#facc15'; ctx.fillRect(zToX(0.32) - 82, yToY(0.32), 164, 30);
      ctx.fillStyle = '#dc2626'; ctx.font = '900 22px Inter, sans-serif';
      ctx.fillText('PIRELLI', zToX(0.32), yToY(0.32) + 16);

      ctx.fillStyle = '#f8fafc'; ctx.font = '800 24px Inter, sans-serif';
      ctx.fillText('SPEEDLINE · KENWOOD', zToX(-0.60), yToY(0.24));

      // Front bumper cheek PIRELLI & BILSTEIN stickers
      const fX = zToX(1.74);
      ctx.fillStyle = '#facc15'; ctx.fillRect(fX - 52, yToY(0.48), 104, 24);
      ctx.fillStyle = '#dc2626'; ctx.font = '900 16px Inter, sans-serif';
      ctx.fillText('PIRELLI', fX, yToY(0.48) + 12);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 20px Inter, sans-serif';
      ctx.fillText('PIAA', fX, yToY(0.36));
    });
  }

  // B. BONNET / HOOD LIVERY (1 - v UVs -> Canvas TOP = cowl, BOTTOM = front nose, upright from front!)
  function makeHoodLivery(isRally) {
    return makeTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = isRally ? CAR_SPECS.colors.sonicBlueHex : '#ffffff';
      ctx.fillRect(0, 0, w, h);

      // Crisp GC8 bonnet shut lines
      ctx.strokeStyle = isRally ? 'rgba(6, 16, 42, 0.35)' : 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 4;
      ctx.strokeRect(w * 0.12, h * 0.04, w * 0.76, h * 0.92);

      if (!isRally) return;

      // Bold centered Yellow 555 Crescent right below the TMIC scoop (reads UPRIGHT from front!)
      draw555Emblem(ctx, w * 0.50, h * 0.70, 1.55, false);

      // Crisp white "SUBARU" & "PIAA" shoulder accents flanking the scoop
      ctx.fillStyle = '#ffffff'; ctx.font = '900 38px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('SUBARU', w * 0.50, h * 0.92);
    });
  }

  // C. ROOF LIVERY (Clean Sonic Blue + White Championship #4 Panel + Prodrive Stripe)
  function makeRoofLivery(isRally) {
    return makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = isRally ? CAR_SPECS.colors.sonicBlueHex : '#ffffff';
      ctx.fillRect(0, 0, w, h);
      if (!isRally) return;
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(w * 0.24, h * 0.22, w * 0.52, h * 0.50);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6; ctx.strokeRect(w * 0.24, h * 0.22, w * 0.52, h * 0.50);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 180px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('4', w * 0.50, h * 0.49);
      ctx.fillStyle = CAR_SPECS.colors.fiveYellowHex;
      ctx.fillRect(w * 0.24, h * 0.74, w * 0.52, 16);
    });
  }

  // D. WINDSCREEN SUNSTRIP ("555 · SUBARU · 555" — Upright & Left-to-Right!)
  const sunstripRallyTex = makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.sonicBlueHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, h - 16, w, 10);
    draw555Emblem(ctx, 165, h * 0.46, 0.52, false);
    draw555Emblem(ctx, w - 165, h * 0.46, 0.52, false);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 96px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SUBARU', w * 0.50, h * 0.48);
  });
  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // E. PRE-FACELIFT GC8 GRILLE (1 Horizontal Bar + Centered 6-Star Subaru Emblem!), INTERCOOLER, HEADLIGHTS & TAILLIGHTS
  const grilleTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0a0d12'; ctx.fillRect(0, 0, w, h);
    // Dark protective diamond gravel mesh behind grille slat
    ctx.strokeStyle = '#333d4b'; ctx.lineWidth = 2.8;
    for (let x = -h; x < w + h; x += 16) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    // Signature 1995 pre-facelift GC8 horizontal mid-grille bar
    ctx.fillStyle = '#1d2430'; ctx.fillRect(6, h * 0.43, w - 12, h * 0.14);
    drawSubaruStars(ctx, w * 0.50, h * 0.50, 1.05);
    const topSh = ctx.createLinearGradient(0, 0, 0, 38);
    topSh.addColorStop(0, 'rgba(0,0,0,0.82)'); topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh; ctx.fillRect(0, 0, w, 38);
  });

  const intercoolerTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0e1218'; ctx.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 12; y += 11) {
      const g = ctx.createLinearGradient(0, y, 0, y + 6.5);
      g.addColorStop(0, '#d8e2ee'); g.addColorStop(0.5, '#92a0b0'); g.addColorStop(1, '#4c5866');
      ctx.fillStyle = g; ctx.fillRect(36, y, w - 72, 6);
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)'; ctx.lineWidth = 2.4;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    ctx.fillStyle = '#647080'; ctx.fillRect(0, 12, 36, h - 24); ctx.fillRect(w - 36, 12, 36, h - 24);
    const sh = ctx.createLinearGradient(0, 0, 0, 44);
    sh.addColorStop(0, 'rgba(0,0,0,0.82)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, w, 44);
  });

  const meshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#384150'; ctx.lineWidth = 3.2;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  }, true);

  // Authentic 1995 GC8 Fluted Glass H4 Headlight + Frosted Corner Indicator
  const makeHeadlightTex = (isLeft, lit) => makeTex(512, 224, (ctx, w, h) => {
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1e2632'); bg.addColorStop(0.5, '#58677a'); bg.addColorStop(1, '#1a212c');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Main H4 reflector bowl
    const g = ctx.createRadialGradient(w * 0.44, h * 0.50, 14, w * 0.44, h * 0.50, w * 0.44);
    g.addColorStop(0, lit ? '#ffffff' : '#dce5f0');
    g.addColorStop(0.55, lit ? '#fff3cc' : '#8e9eb2');
    g.addColorStop(1, '#2a3442');
    ctx.fillStyle = g; ctx.fillRect(w * 0.04, h * 0.10, w * 0.72, h * 0.80);
    // Classic 1995 vertical glass Fresnel flutes
    for (let x = w * 0.05; x < w * 0.76; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(255,255,255,0.30)' : 'rgba(15,23,42,0.16)';
      ctx.fillRect(x, h * 0.10, 3, h * 0.80);
    }
    // Outboard amber/frosted corner marker strip
    ctx.fillStyle = lit ? '#f59e0b' : '#b45309';
    ctx.fillRect(w * 0.78, h * 0.10, w * 0.18, h * 0.80);
    ctx.strokeStyle = '#0d1118'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.restore();
  });

  // Iconic Round Blue/White "PIAA" Front Fog Lamp Cover
  const piaaCoverTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.sonicBlueHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, h * 0.36, w, h * 0.28);
    ctx.fillStyle = '#0b3c8c'; ctx.font = 'italic 900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PIAA', w * 0.50, h * 0.51);
  });

  // Authentic 1995 GC8 Two-Tier Horizontal Rear Taillight Cluster
  //   u = 0 is INBOARD, u = 1 is OUTBOARD (when mirrored cleanly for left/right)
  const makeTaillightTex = (isLeft, lit, brake) => makeTex(512, 224, (ctx, w, h) => {
    ctx.save();
    if (!isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.fillStyle = '#12151c'; ctx.fillRect(0, 0, w, h);
    // Upper inboard White Reverse (0..44%) + Upper outboard Amber Turn (46..98%)
    ctx.fillStyle = '#dce4ee';
    ctx.fillRect(w * 0.02, h * 0.08, w * 0.42, h * 0.38);
    ctx.fillStyle = lit ? '#ea8c10' : '#9a5408';
    ctx.fillRect(w * 0.46, h * 0.08, w * 0.52, h * 0.38);
    // Lower full-width Crimson Red Brake/Tail Lens
    if (lit || brake) {
      const g = ctx.createLinearGradient(0, h * 0.48, 0, h * 0.94);
      g.addColorStop(0, brake ? '#ff6464' : '#e02424');
      g.addColorStop(0.5, brake ? '#ff3030' : '#b91c1c');
      g.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = '#681014';
    }
    ctx.fillRect(w * 0.02, h * 0.50, w * 0.96, h * 0.42);
    // Horizontal 1990s lens ribs
    for (let y = h * 0.10; y < h * 0.90; y += 14) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)'; ctx.fillRect(w * 0.02, y, w * 0.96, 3);
    }
    ctx.strokeStyle = '#0a0d12'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.restore();
  });

  const makePlateTex = (bg) => makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 84px JetBrains Mono, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('L 555 BAT', w * 0.50, h * 0.54);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  const rearTrunkBadgeTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '800 44px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    'SUBARU'.split('').forEach((ch, i) => ctx.fillText(ch, w * (0.14 + i * 0.144), h * 0.50));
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
    grilleTex, intercoolerTex, meshTex, piaaCoverTex, rearTrunkBadgeTex,
    frontPlateTex: makePlateTex('#f8fafc'),
    rearPlateTex: makePlateTex('#facc15'),
    headLeftLit: makeHeadlightTex(true, true),
    headRightLit: makeHeadlightTex(false, true),
    headLeftOff: makeHeadlightTex(true, false),
    headRightOff: makeHeadlightTex(false, false),
    tailLeftLit: makeTaillightTex(true, true, false),
    tailRightLit: makeTaillightTex(false, true, false),
    tailLeftBrake: makeTaillightTex(true, true, true),
    tailRightBrake: makeTaillightTex(false, true, true),
    tailLeftOff: makeTaillightTex(true, false, false),
    tailRightOff: makeTaillightTex(false, false, false)
  };
}

// =========================================================================
// 3. SYMMETRICAL GOLD SPEEDLINE RALLY WHEEL BUILDER (GRAVEL / TARMAC / SNOW)
//    Strict local Z-axis orientation (+Z = outward, open-center LatheGeometry)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    gravel: { outerR: 0.326, rimR: 0.204, width: 0.214, spokes: 5, spokeW: 0.054, tread: 20, studs: false },
    tarmac: { outerR: 0.324, rimR: 0.236, width: 0.228, spokes: 6, spokeW: 0.036, tread: 0,  studs: false },
    snow:   { outerR: 0.328, rimR: 0.212, width: 0.172, spokes: 5, spokeW: 0.044, tread: 22, studs: true }
  }[type] || { outerR: 0.326, rimR: 0.204, width: 0.214, spokes: 5, spokeW: 0.054, tread: 20, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `SpeedlineWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.062;
  const zSpokeFace = hw * 0.64;

  const tirePts = [
    new THREE.Vector2(cfg.rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(cfg.outerR - 0.025, -hw),
    new THREE.Vector2(cfg.outerR, -hw * 0.78),
    new THREE.Vector2(cfg.outerR,  hw * 0.78),
    new THREE.Vector2(cfg.outerR - 0.025,  hw),
    new THREE.Vector2(cfg.rimR - 0.004,  hw * 0.90)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true; tire.receiveShadow = true;
  wheelAssembly.add(tire);

  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         hw * 0.68),
    new THREE.Vector2(cfg.rimR - 0.022,  hw * 0.56),
    new THREE.Vector2(cfg.rimR - 0.022, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, mats.speedlineGold);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart, spokeMid = (spokeStart + spokeEnd) * 0.5;
  const halfL = spokeLen * 0.5;
  const spShape = new THREE.Shape();
  spShape.moveTo(-halfL, -cfg.spokeW * 0.52); spShape.lineTo( halfL, -cfg.spokeW * 0.36);
  spShape.lineTo( halfL,  cfg.spokeW * 0.36); spShape.lineTo(-halfL,  cfg.spokeW * 0.52);
  spShape.closePath();
  const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.0035, bevelSize: 0.0025, bevelSegments: 2 });
  spGeo.translate(0, 0, -0.011);

  for (let i = 0; i < cfg.spokes; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / cfg.spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spGeo, mats.speedlineGold);
    sp.position.set(spokeMid, 0, zSpokeFace); sp.rotation.y = -0.05;
    sp.castShadow = true; arm.add(sp);
    wheelAssembly.add(arm);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.006, 0.044, 20), mats.speedlineGold);
  hub.rotation.x = Math.PI / 2; hub.position.z = zSpokeFace - 0.006;
  wheelAssembly.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 16), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zSpokeFace + 0.015;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0068, 0.0068, 0.018, 6); lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, zSpokeFace + 0.016);
    wheelAssembly.add(lug);
  }

  if (cfg.tread > 0) {
    const lugBox = new THREE.BoxGeometry(0.012, 0.032, cfg.width * 0.84);
    const studBox = new THREE.BoxGeometry(0.009, 0.009, 0.009);
    for (let i = 0; i < cfg.tread; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / cfg.tread) * Math.PI * 2;
      const tl = new THREE.Mesh(lugBox, mats.rubber);
      tl.position.set(cfg.outerR, 0, 0); arm.add(tl);
      if (cfg.studs) {
        [-0.040, 0.040].forEach((sz) => {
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
// 4. SEALED SEAMLESS 1995 SUBARU IMPREZA 555 (GC8 GROUP A) BUILDER v2
// =========================================================================
function buildImpreza555() {
  const state = {
    isRally: true,
    paintHex: CAR_SPECS.colors.sonicBlueHex,
    wingStyle: 'grpa',
    lightPod: false,
    headlights: true,
    brakes: false
  };

  const tex = createImprezaTextures();
  const root = new THREE.Group();
  root.name = 'Subaru_Impreza_555_GC8_v2';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodySideL: new THREE.MeshPhysicalMaterial({ map: tex.sideLeftRally,  roughness: 0.20, metalness: 0.30, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    bodySideR: new THREE.MeshPhysicalMaterial({ map: tex.sideRightRally, roughness: 0.20, metalness: 0.30, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    hoodTop:   new THREE.MeshPhysicalMaterial({ map: tex.hoodRally,      roughness: 0.20, metalness: 0.30, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    roofTop:   new THREE.MeshPhysicalMaterial({ map: tex.roofRally,      roughness: 0.20, metalness: 0.30, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    bodySolid: new THREE.MeshPhysicalMaterial({ color: CAR_SPECS.colors.sonicBlue, roughness: 0.20, metalness: 0.30, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    bodyDouble:new THREE.MeshPhysicalMaterial({ color: CAR_SPECS.colors.sonicBlue, roughness: 0.20, metalness: 0.30, clearcoat: 1.0, clearcoatRoughness: 0.06, side: THREE.DoubleSide }),
    trim:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.64, metalness: 0.16 }),
    trimDouble:new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.64, metalness: 0.16, side: THREE.DoubleSide }),
    well:      new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    speedlineGold: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.speedlineGold, metalness: 0.72, roughness: 0.26 }),
    alloy:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.88, roughness: 0.22 }),
    exhaustSteel: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.exhaustSteel, metalness: 0.85, roughness: 0.28 }),
    caliper:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperRed, metalness: 0.35, roughness: 0.32 }),
    chrome:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    amberLamp: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xff8c00, emissiveIntensity: 0.30, roughness: 0.20 }),
    grille:    new THREE.MeshStandardMaterial({ map: tex.grilleTex, roughness: 0.45, metalness: 0.38, side: THREE.DoubleSide }),
    intercooler: new THREE.MeshStandardMaterial({ map: tex.intercoolerTex, roughness: 0.36, metalness: 0.76, side: THREE.DoubleSide }),
    mesh:      new THREE.MeshStandardMaterial({ map: tex.meshTex, roughness: 0.58, metalness: 0.40, side: THREE.DoubleSide }),
    piaaCover: new THREE.MeshStandardMaterial({ map: tex.piaaCoverTex, roughness: 0.28, metalness: 0.18 }),
    frontPlate:new THREE.MeshStandardMaterial({ map: tex.frontPlateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    rearPlate: new THREE.MeshStandardMaterial({ map: tex.rearPlateTex,  roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    rearBadge: new THREE.MeshStandardMaterial({ map: tex.rearTrunkBadgeTex, transparent: true, depthWrite: false, metalness: 0.72, roughness: 0.24, polygonOffset: true, polygonOffsetFactor: -3 }),
    headLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.headLeftLit, emissive: 0xfff3d4, emissiveMap: tex.headLeftLit, emissiveIntensity: 0.92,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    headRight: new THREE.MeshPhysicalMaterial({
      map: tex.headRightLit, emissive: 0xfff3d4, emissiveMap: tex.headRightLit, emissiveIntensity: 0.92,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    podLens:   new THREE.MeshStandardMaterial({ color: 0xfffef4, emissive: 0xfff6dc, emissiveIntensity: 2.2, roughness: 0.10 }),
    tailLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.tailLeftLit, emissive: 0xff2020, emissiveMap: tex.tailLeftLit, emissiveIntensity: 0.90,
      roughness: 0.10, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    tailRight: new THREE.MeshPhysicalMaterial({
      map: tex.tailRightLit, emissive: 0xff2020, emissiveMap: tex.tailRightLit, emissiveIntensity: 0.90,
      roughness: 0.10, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    glass:     new THREE.MeshPhysicalMaterial({
      color: 0x101d2e, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip:  new THREE.MeshStandardMaterial({ map: tex.sunstripRallyTex, roughness: 0.26 }),
    rollCage:  new THREE.MeshStandardMaterial({ color: 0x1d5bbf, metalness: 0.45, roughness: 0.34 }),
    seatDark:  new THREE.MeshStandardMaterial({ color: 0x1d222b, roughness: 0.88 }),
    harness:   new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.56 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x1b212c, roughness: 0.86 })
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
  // A. CURVY SEALED 1995 GC8 PARAMETRIC PROFILES (ZERO-GAP SHARED GRIDS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -2.060;
  const zFrontCorner =  2.040;
  const sillY = 0.195;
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

  // Authentic 1995 GC8 4-Door Saloon Beltline: sleek tapering front nose, horizontal doors, tidy boot!
  const beltPts = [
    [zRearCorner,  0.896],
    [-1.820,       0.910],
    [-1.340,       0.920], // Rear deck cowl
    [-0.500,       0.904],
    [ 0.250,       0.892],
    [ 0.740,       0.888], // Windscreen cowl
    [ 1.280,       0.844], // Over front axle
    [ 1.660,       0.794],
    [ 1.900,       0.752],
    [zFrontCorner, 0.728]  // Rounded pre-facelift GC8 brow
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
      return sillY + 0.012 * t;
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.042 * Math.pow(t, 1.3);
    }
    return sillY;
  }

  // Organic Barrel-Curved 1995 GC8 Flanks + Subtle Prodrive Arch Flares (0.868m over wheels -> zero poke!)
  function getSideX(z, y) {
    let hw = 0.834;
    const dF = Math.abs(z - zFront);
    if (dF < 0.56) hw += 0.034 * Math.pow(Math.cos((dF / 0.56) * Math.PI * 0.5), 1.6);
    const dR = Math.abs(z - zRear);
    if (dR < 0.58) hw += 0.034 * Math.pow(Math.cos((dR / 0.58) * Math.PI * 0.5), 1.6);

    if (z > 1.54) {
      const t = THREE.MathUtils.clamp((z - 1.54) / (zFrontCorner - 1.54), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.760, Math.pow(t, 1.55));
    }
    if (z < -1.52) {
      const t = THREE.MathUtils.clamp((-1.52 - z) / (Math.abs(zRearCorner) - 1.52), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.768, Math.pow(t, 1.55));
    }

    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    const scale = hFrac < 0.22
      ? THREE.MathUtils.lerp(0.922, 0.994, Math.sin((hFrac / 0.22) * Math.PI * 0.5))
      : hFrac < 0.66
        ? THREE.MathUtils.lerp(0.994, 1.000, Math.sin(((hFrac - 0.22) / 0.44) * Math.PI * 0.5))
        : THREE.MathUtils.lerp(1.000, 0.928, Math.pow((hFrac - 0.66) / 0.34, 1.32));
    return hw * scale;
  }

  // Shared grids guaranteeing 0.000mm seams across Side Skins, Bonnet, Boot, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.09, 0.20, 0.34, 0.48, 0.58, 0.68, 0.76, 0.85, 0.94, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.82, -0.72, -0.58, -0.44, -0.34, -0.18, 0.0, 0.18, 0.34, 0.44, 0.58, 0.72, 0.82, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.92, -0.80, -0.66, -0.50, -0.34, -0.24, -0.12, 0.0, 0.12, 0.24, 0.34, 0.50, 0.66, 0.80, 0.92, 1.00];

  const FRONT_TOP_CROWN = 0.026;
  const REAR_TOP_CROWN  = 0.024;

  // Curvy Rounded 1995 Pre-Facelift GC8 Front Bumper & Recessed Grille/Headlight Face!
  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.128 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.25)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    // Rounded lower bumper belly protruding slightly ahead of the raked grille & fluted glass lamps!
    let zProf = 0;
    if (vFrac < 0.64) {
      zProf = 0.026 * Math.sin((vFrac / 0.64) * Math.PI * 0.85) + 0.012;
    } else {
      const tUp = (vFrac - 0.64) / 0.36;
      zProf = THREE.MathUtils.lerp(0.012, -0.028, Math.pow(tUp, 0.90));
    }
    const z = zFrontCorner + bow + zProf * edgeFade;
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  // Curvy Rounded GC8 Rear Bumper & Upright Two-Tier Taillight Tail Panel!
  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.110 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.35)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    let zProf = 0;
    if (vFrac < 0.56) {
      zProf = -0.024 * Math.sin((vFrac / 0.56) * Math.PI * 0.88) - 0.012;
    } else {
      zProf = THREE.MathUtils.lerp(-0.008, 0.022, (vFrac - 0.56) / 0.44);
    }
    const z = zRearCorner - bow + zProf * edgeFade;
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  // Unified Top Deck / Bonnet / Boot Surface Evaluator (0.000mm edge clamp at |s|=1!)
  function evalTopDeckPoint(z, s) {
    const s2 = s * s;
    const edgeClamp = Math.max(0, 1 - s2);
    const yEdge = getBeltY(z);
    const hwEdge = getSideX(z, yEdge);
    const x = s * hwEdge;
    let y = yEdge;
    let zOut = z;

    if (z >= 0.74) {
      const tF = THREE.MathUtils.clamp((z - 0.74) / (zFrontCorner - 0.74), 0, 1);
      const crown = THREE.MathUtils.lerp(0.032, FRONT_TOP_CROWN, tF) + 0.016 * Math.sin(tF * Math.PI);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 1.90);
    } else if (z <= -1.34) {
      const tR = THREE.MathUtils.clamp((-1.34 - z) / (Math.abs(zRearCorner) - 1.34), 0, 1);
      const crown = THREE.MathUtils.lerp(0.030, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.85);
    } else {
      y += 0.030 * edgeClamp;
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
  // B. WATERTIGHT SIDE SKINS, TMIC SCOOP BONNET, RECESSED FRONT & REAR END
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.94, -1.80, -1.66, -1.50, -1.34, -0.82, -0.45, -0.08, 0.32, 0.74,
    0.96, 1.14, 1.28, 1.44, 1.62, 1.78, 1.92, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Barrel-Curved 4-Door GC8 Side Skins (Un-mirrored UVs!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - 0.16) / 0.78, 0, 1));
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

  // 2. Bonnet WITH Twin Recessed Side Louver Vents + Sculpted 3D Central TMIC Hood Scoop!
  (function buildBonnetAndTopDecks() {
    const zHood = zStations.filter((z) => z >= 0.739);
    const nS = sFrontGrid.length, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.74) / (zFrontCorner - 0.74), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1], p[2]);
        // 1 - v -> Canvas TOP = cowl, BOTTOM = front nose (reads UPRIGHT from front!)
        uvs.push((s + 1) * 0.5, 1 - v);
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const isSideVent = zMid > 1.142 && zMid < 1.438;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        if (isSideVent && absS > 0.441 && absS < 0.719) continue; // Twin GC8 side hood extractor vents!
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(idx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodTop);

    // Twin Recessed GC8 Side Bonnet Heat-Extractor Vents + Louver Blades
    const zV = zHood.filter((z) => z >= 1.139 && z <= 1.441);
    [-1, 1].forEach((side) => {
      const sV = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.439 && s <= 0.721) : (s <= -0.439 && s >= -0.721)));
      buildCutoutTunnel(
        sV.map((s) => evalTopDeckPoint(zV[0], s)),
        sV.map((s) => evalTopDeckPoint(zV[zV.length - 1], s)),
        zV.map((z) => evalTopDeckPoint(z, sV[0])),
        zV.map((z) => evalTopDeckPoint(z, sV[sV.length - 1])),
        [0, -0.024, -0.008], mats.trimDouble, mats.mesh, [2, 2]
      );
      for (let k = 1; k <= 3; k++) {
        const zSl = THREE.MathUtils.lerp(zV[0], zV[zV.length - 1], k / 4);
        const pA = evalTopDeckPoint(zSl, sV[0]), pB = evalTopDeckPoint(zSl, sV[sV.length - 1]);
        makeStrut(new THREE.Vector3(pA[0], pA[1] + 0.002, pA[2]), new THREE.Vector3(pB[0], pB[1] + 0.002, pB[2]), 0.006, 0.006, mats.trim);
      }
    });

    // Sculpted 3D Iconic GC8 Central Top-Mount Intercooler (TMIC) Hood Scoop!
    (function buildTmicHoodScoop() {
      const zList = [1.14, 1.24, 1.34, 1.44, 1.50];
      const sVals = [-0.34, -0.26, -0.14, 0.0, 0.14, 0.26, 0.34];
      const nZ = zList.length, nX = sVals.length;
      const sPos = [], sIdx = [];
      for (let iz = 0; iz < nZ; iz++) {
        const t = iz / (nZ - 1);
        // Smoothly ramps up from flush at back (z=1.14) to bold 62mm scoop brow at front (z=1.50)!
        const lift = 0.062 * Math.pow(t, 0.72);
        for (let ix = 0; ix < nX; ix++) {
          const s = sVals[ix], env = Math.max(0, 1 - Math.pow(Math.abs(s) / 0.34, 2.6));
          const p = evalTopDeckPoint(zList[iz], s);
          sPos.push(p[0], p[1] + lift * env - 0.003, p[2]);
        }
      }
      for (let iz = 0; iz < nZ - 1; iz++) {
        for (let ix = 0; ix < nX - 1; ix++) {
          const a = iz * nX + ix, b = a + 1, d = (iz + 1) * nX + ix, c = d + 1;
          sIdx.push(a, d, b, b, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      g.setIndex(sIdx); g.computeVertexNormals();
      addMesh(chassisGroup, g, mats.bodySolid);

      // Dark recessed intake mouth & horizontal splitter bar on front of TMIC scoop!
      const mPos = [], mIdx = [];
      for (let ix = 0; ix < nX; ix++) {
        const s = sVals[ix], env = Math.max(0, 1 - Math.pow(Math.abs(s) / 0.34, 2.6));
        const p = evalTopDeckPoint(1.50, s);
        mPos.push(p[0], p[1] - 0.002, p[2], p[0], p[1] + 0.059 * env, p[2]);
      }
      for (let ix = 0; ix < nX - 1; ix++) {
        const a = ix * 2, b = a + 1, c = a + 3, d = a + 2;
        mIdx.push(a, d, b, b, d, c);
      }
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.Float32BufferAttribute(mPos, 3));
      mg.setIndex(mIdx); mg.computeVertexNormals();
      addMesh(chassisGroup, mg, mats.well, [0, 0, 0], [0, 0, 0], false);
    })();

    // Quick-release chrome rally hood pins near front corners
    [-0.50, 0.50].forEach((sx) => {
      const pPin = evalTopDeckPoint(1.92, sx);
      addMesh(chassisGroup, new THREE.CylinderGeometry(0.015, 0.016, 0.006, 12), mats.alloy, [pPin[0], pPin[1] + 0.004, pPin[2]], [0.12, 0, 0], false);
    });

    // Rear Boot Deck & Door-Top Shoulder Strips
    const zRearD = zStations.filter((z) => z <= -1.339);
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

    const zSh = zStations.filter((z) => z >= -1.341 && z <= 0.741);
    const sBand = [0.76, 0.88, 1.00];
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

  // 3. CURVY PRE-FACELIFT GC8 FRONT FASCIA: RECESSED 6-STAR GRILLE, FLUTED H4
  //    HEADLIGHTS, INTERCOOLER MOUTH, ROUND PIAA FOGS & L 555 BAT PLATE!
  (function buildFrontFasciaGC8() {
    const yBot = getBottomY(zFrontCorner), yTop = getBeltY(zFrontCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sFrontGrid.length, nY = yGrid.length;
    const pos = [], idx = [];

    for (let iy = 0; iy < nY; iy++) {
      for (let is = 0; is < nS; is++) {
        const p = getFrontFacePoint(sFrontGrid[is], yGrid[iy]);
        pos.push(p[0], p[1], p[2]);
      }
    }
    for (let iy = 0; iy < nY - 1; iy++) {
      const fMid = (sideYFracs[iy] + sideYFracs[iy + 1]) * 0.5;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        // (1) Wide Center Intercooler Bumper Mouth: |s| < 0.44, f in (0.09..0.48)
        if (absS < 0.439 && fMid > 0.091 && fMid < 0.479) continue;
        // (2) Pre-Facelift GC8 Upper Grille: |s| < 0.34, f in (0.68..0.94)
        if (absS < 0.339 && fMid > 0.681 && fMid < 0.939) continue;
        // (3) Wide Rectangular Fluted H4 Headlights: |s| in (0.34..0.92), f in (0.68..0.94)
        if (absS > 0.341 && absS < 0.919 && fMid > 0.681 && fMid < 0.939) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // (a) Recessed Center Bumper Intercooler Mouth + Aluminum Skidplate Sump Guard
    const sIC = sFrontGrid.filter((s) => Math.abs(s) <= 0.441);
    const yIC = yGrid.slice(1, 5); // fracs 0.09..0.48
    buildCutoutTunnel(
      sIC.map((s) => getFrontFacePoint(s, yIC[0])),
      sIC.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
      yIC.map((y) => getFrontFacePoint(-0.44, y)),
      yIC.map((y) => getFrontFacePoint( 0.44, y)),
      [0, 0, -0.072], mats.trimDouble, mats.intercooler, [1, 1], false
    );
    addMesh(chassisGroup, new THREE.BoxGeometry(0.88, 0.024, 0.56), mats.alloy, [0, 0.190, 1.84], [-0.14, 0, 0]);

    // (b) Recessed Pre-Facelift GC8 Grille + 6-Star Subaru Emblem
    const sGr = sFrontGrid.filter((s) => Math.abs(s) <= 0.341);
    const yUp = yGrid.slice(6, 10); // fracs 0.68..0.94
    buildCutoutTunnel(
      sGr.map((s) => getFrontFacePoint(s, yUp[0])),
      sGr.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
      yUp.map((y) => getFrontFacePoint(-0.34, y)),
      yUp.map((y) => getFrontFacePoint( 0.34, y)),
      [0, 0, -0.045], mats.trimDouble, mats.grille, [1, 1], false
    );

    // (c) Recessed Fluted H4 Headlights + Iconic Round PIAA Fog Lamp Pods + Amber Bumper Indicators
    [-1, 1].forEach((side) => {
      const sHL = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.339 && s <= 0.921) : (s <= -0.339 && s >= -0.921)));
      buildCutoutTunnel(
        sHL.map((s) => getFrontFacePoint(s, yUp[0])),
        sHL.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
        yUp.map((y) => getFrontFacePoint(sHL[0], y)),
        yUp.map((y) => getFrontFacePoint(sHL[sHL.length - 1], y)),
        [0, 0, -0.016], mats.trimDouble, side > 0 ? mats.headLeft : mats.headRight, [1, 1], false
      );

      // Iconic GC8 Large Round Outboard PIAA Fog Lights (with blue/white PIAA rally cover!)
      const pFog = getFrontFacePoint(side * 0.68, 0.355);
      const fog = new THREE.Group();
      fog.position.set(pFog[0], 0.355, pFog[2] + 0.004);
      fog.rotation.y = side * 0.14;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.032, 22), mats.trim);
      bezel.rotation.x = Math.PI / 2; fog.add(bezel);
      const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.080, 0.016, 22), mats.piaaCover);
      cover.rotation.x = Math.PI / 2; cover.position.z = 0.014; fog.add(cover);
      chassisGroup.add(fog);

      // Slim horizontal amber bumper turn-signal lamp tucked cleanly above each PIAA fog pod!
      const pSig = getFrontFacePoint(side * 0.68, 0.488);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.185, 0.036, 0.020), mats.amberLamp, [pSig[0], 0.488, pSig[2] + 0.004], [0, side * 0.14, 0], false);
    });

    // Centered White UK Rally Front Plate "L 555 BAT"
    const pPlF = getFrontFacePoint(0, yGrid[5]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.38, 0.092, 0.010), mats.frontPlate, [0, yGrid[5] - 0.01, pPlF[2] + 0.012], [0, 0, 0], false);
  })();

  // 4. CURVY GC8 REAR END: TWO-TIER HORIZONTAL TAILLIGHTS, RECESSED PLATE & TUCKED TITANIUM EXHAUST
  (function buildRearFasciaGC8() {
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
        // Cut open central rear license-plate recess
        if (absS < 0.239 && fMid > 0.581 && fMid < 0.849) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // Recessed Rear Plate Pocket + Yellow "L 555 BAT" Plate + Chrome "S U B A R U" Trunk Script
    const sPl = sRearGrid.filter((s) => Math.abs(s) <= 0.241);
    const yPl = yGrid.slice(5, 9); // fracs 0.58..0.85
    buildCutoutTunnel(
      sPl.map((s) => getRearFacePoint(s, yPl[0])),
      sPl.map((s) => getRearFacePoint(s, yPl[yPl.length - 1])),
      yPl.map((y) => getRearFacePoint(-0.24, y)),
      yPl.map((y) => getRearFacePoint( 0.24, y)),
      [0, 0, +0.042], mats.bodyDouble, mats.trimDouble, [1, 1]
    );
    const yPlMid = (yPl[0] + yPl[yPl.length - 1]) * 0.5;
    const pRPl = getRearFacePoint(0, yPlMid);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.38, 0.095, 0.010), mats.rearPlate, [0, yPlMid - 0.01, pRPl[2] + 0.032], [0, Math.PI, 0], false);
    const pBadge = getRearFacePoint(0, yGrid[9]);
    addMesh(chassisGroup, new THREE.PlaneGeometry(0.34, 0.068), mats.rearBadge, [0, yGrid[9] - 0.008, pBadge[2] - 0.008], [0, Math.PI, 0], false);

    // Classic GC8 Two-Tier Horizontal Rear Taillight Clusters (Curved flush to rear fascia!)
    const yTL = [yGrid[5], yGrid[9]]; // fracs 0.58..0.85
    [-1, 1].forEach((side) => {
      const sTL = sRearGrid.filter((s) => (side > 0 ? (s >= 0.339 && s <= 0.921) : (s <= -0.339 && s >= -0.921)));
      const tPos = [], tUvs = [], tIdx = [];
      for (let iy = 0; iy <= 1; iy++) {
        for (let ix = 0; ix < sTL.length; ix++) {
          const p = getRearFacePoint(sTL[ix], yTL[iy]);
          tPos.push(p[0], p[1], p[2] - 0.012);
          tUvs.push(ix / (sTL.length - 1), iy);
        }
      }
      for (let ix = 0; ix < sTL.length - 1; ix++) {
        const a = ix, b = ix + 1, d = sTL.length + ix, c = d + 1;
        tIdx.push(a, d, b, b, d, c);
      }
      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
      tg.setAttribute('uv', new THREE.Float32BufferAttribute(tUvs, 2));
      tg.setIndex(tIdx); tg.computeVertexNormals();
      addMesh(chassisGroup, tg, side > 0 ? mats.tailLeft : mats.tailRight, [0, 0, 0], [0, 0, 0], false);
    });

    // Tucked Brushed-Titanium Prodrive Rally Exhaust Cannon with Dark Inner Bore (-X Right Side!)
    const pEx = getRearFacePoint(-0.62, yBot + 0.02);
    const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.24, 18), mats.exhaustSteel);
    exPipe.rotation.x = Math.PI / 2; exPipe.position.set(pEx[0], 0.258, pEx[2] + 0.092);
    chassisGroup.add(exPipe);
    const exBore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), mats.well);
    exBore.rotation.x = Math.PI / 2; exBore.position.set(pEx[0], 0.258, pEx[2] - 0.025);
    chassisGroup.add(exBore);
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.450;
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

  (function buildCurvedEndUnderCaps() {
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
  // C. ARCHED 1995 GC8 4-DOOR SALOON GREENHOUSE, SUNSTRIP & ROOF VENT
  // -----------------------------------------------------------------------
  const N_LAT = 22;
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
    const z = 0.740 + 0.044 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.905);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(0.200, 0.592, 1.344, 0.046, 0.036);
  const roofCurves = [];
  const nRoofSegs = 6;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(0.200, -0.820, t),
      THREE.MathUtils.lerp(0.592, 0.578, t) + 0.010 * arch,
      THREE.MathUtils.lerp(1.344, 1.334, t) + 0.016 * arch,
      0.046 + 0.005 * arch,
      THREE.MathUtils.lerp(0.036, -0.024, t)
    ));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.340 - 0.024 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.875);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  function evalWsRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    c.forEach((pt) => { pt.y += 0.010 * Math.sin(t * Math.PI); pt.z += 0.012 * Math.sin(t * Math.PI); });
    return c;
  }
  const wsCurves = Array.from({ length: 6 }, (_, i) => evalWsRow((i / 5) * 0.78));
  const wsSunMid = evalWsRow(0.89);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWsRow(0.028);
  const rwCurves = Array.from({ length: 6 }, (_, i) => {
    const t = i / 5, c = lerpCurve(rwTopCurve, rearDeckCurve, t);
    c.forEach((pt) => { pt.y += 0.008 * Math.sin(t * Math.PI); });
    return c;
  });

  // flipU = false maps u=0 to -X (viewer's left from front) -> "SUBARU" reads upright & L-to-R!
  loftCurves(wsCurves, mats.glass, false, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true, false);
  loftCurves(roofCurves, mats.roofTop, true, false);
  loftCurves(rwCurves, mats.glass, false, false);

  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 30);
  buildTrimTube(wsTopCurve, 0.008, mats.trim, false, 30);
  buildTrimTube(rwTopCurve, 0.008, mats.trim, false, 30);
  buildTrimTube(rwCurves[rwCurves.length - 1].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 30);

  // Twin RHD Windscreen Wipers, Group A Roof Vent Scoop & WRC Whip Antenna
  [-0.24, 0.24].forEach((wx) => {
    makeStrut(new THREE.Vector3(wx, 0.922, 0.750), new THREE.Vector3(wx - 0.36, 1.005, 0.625), 0.005, 0.005, mats.trim);
  });
  addMesh(chassisGroup, new THREE.BoxGeometry(0.22, 0.044, 0.24), mats.bodySolid, [0, 1.404, 0.04]);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.17, 0.026, 0.028), mats.well, [0, 1.402, 0.155], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.003, 0.005, 0.44, 6), mats.trim, [0, 1.60, -0.32], [-0.14, 0, 0], false);

  // Side 4-Door Saloon Windows, Matte-Black B-Pillar & Swept GC8 C-Pillar Sails
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = 0.905) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };

    const topPts = [...wsAllCurves.map((c) => c[ei].clone()), ...roofCurves.slice(1, 6).map((c) => c[ei].clone())];
    const nU = topPts.length;
    const cFrontTop = roofCurves[5][ei].clone();
    const cFrontBot = beltAt(-0.980, 0.905);
    const nV = 5;
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV, p = cFrontBot.clone().lerp(cFrontTop, v);
      p.z -= 0.018 * Math.sin(v * Math.PI); return p;
    });

    const botPts = topPts.map((pt, iu) => {
      if (iu === 0) return pt.clone();
      if (iu === nU - 1) return cFrontBot.clone();
      return beltAt(THREE.MathUtils.lerp(topPts[0].z, cFrontBot.z, iu / (nU - 1)), 0.905);
    });

    const dgPos = [], dgIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      const bow = cFrontChain[iv].clone().sub(cFrontBot.clone().lerp(cFrontTop, v));
      for (let iu = 0; iu < nU; iu++) {
        const u = iu / (nU - 1);
        const p = botPts[iu].clone().lerp(topPts[iu], v).addScaledVector(bow, u * u);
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

    // Matte-black B-pillar & rear-door quarter glass divider
    makeStrut(beltAt(-0.12, 0.905), roofCurves[2][ei].clone(), 0.016, 0.015, mats.trim);
    makeStrut(beltAt(-0.78, 0.905), roofCurves[5][ei].clone().lerp(roofCurves[4][ei], 0.35), 0.010, 0.010, mats.trim);

    // Solid Painted GC8 C-Pillar Sail stitched bit-for-bit to rear window side edge
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse();
    const nJ = 4, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        const p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
        p.x += side * Math.sin(w * Math.PI) * Math.sin(v * Math.PI) * 0.014;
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
    addMesh(chassisGroup, cpGeo, mats.bodyDouble);

    const fullCant = [
      ...wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)),
      ...roofCurves.slice(1).map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z))
    ];
    buildTrimTube(fullCant, 0.020, mats.bodySolid, false, 32);
    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.008, mats.trim, false, 24);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z)), 0.008, mats.trim, false, 28);
  });

  // -----------------------------------------------------------------------
  // D. STRIPPED RHD PRODRIVE GROUP A COCKPIT & SONIC BLUE FIA ROLL CAGE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.04, 1.98), mats.interiorDark, [0, 0.26, -0.22], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.34, 0.58, 0.04), mats.well, [0, 0.56, 0.74], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.20, 0.30), mats.trim, [0, 0.77, 0.54], [0, 0, 0], false);

  // RHD Colin McRae Steering Wheel (-X side!), sequential lever & vertical hydraulic handbrake!
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 10, 18), mats.trim);
  sw.position.set(-0.32, 0.81, 0.24); sw.rotation.x = 0.22;
  chassisGroup.add(sw);
  makeStrut(new THREE.Vector3(0.02, 0.38, 0.22), new THREE.Vector3(0.02, 0.70, 0.18), 0.009, 0.011, mats.alloy);

  [-0.32, 0.32].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.30, -0.06);
    addMesh(sg, new THREE.BoxGeometry(0.40, 0.09, 0.44), mats.seatDark, [0, 0.06, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.40, 0.66, 0.09), mats.seatDark, [0, 0.39, -0.17], [-0.20, 0, 0]);
    [-0.08, 0.08].forEach((hx) => makeStrut(new THREE.Vector3(hx, 0.54, -0.14), new THREE.Vector3(hx, 0.38, -0.25), 0.015, 0.015, mats.harness, sg));
    chassisGroup.add(sg);
  });

  // Signature Prodrive Blue FIA Roll Cage with Rear X-Brace
  const mTL = new THREE.Vector3(-0.52, 1.30, -0.30), mTR = new THREE.Vector3(0.52, 1.30, -0.30);
  const rSL = new THREE.Vector3(-0.42, 0.72, -1.20), rSR = new THREE.Vector3(0.42, 0.72, -1.20);
  makeStrut(new THREE.Vector3(-0.56, 0.28, -0.26), mTL, 0.019, 0.019, mats.rollCage);
  makeStrut(new THREE.Vector3( 0.56, 0.28, -0.26), mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, rSL, 0.017, 0.017, mats.rollCage);
  makeStrut(mTR, rSR, 0.017, 0.017, mats.rollCage);
  makeStrut(mTL, rSR, 0.015, 0.015, mats.rollCage);
  makeStrut(mTR, rSL, 0.015, 0.015, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. EXTERIOR AERO: MIRRORS, HANDLES, MUDFLAPS, 3 WINGS & PRODRIVE LIGHT POD
  // -----------------------------------------------------------------------
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * (getSideX(0.58, 0.88) - 0.01), 0.88, 0.58);
    addMesh(mir, new THREE.BoxGeometry(0.10, 0.026, 0.050), mats.bodySolid, [side * 0.045, 0.01, 0]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.055, 14, 10), mats.bodySolid, [side * 0.105, 0.024, -0.008]);
    cap.scale.set(1.26, 0.72, 0.88);
    chassisGroup.add(mir);

    // Front & Rear 4-door flush matte-black handles
    [0.06, -0.64].forEach((hz) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.020, 0.030, 0.115), mats.trim, [side * (getSideX(hz, 0.76) + 0.004), 0.76, hz]);
    });

    // Zero-clipping matte-black Prodrive rally mudflaps strictly behind arches!
    [zFront - archHalfSpan - 0.016, zRear - archHalfSpan - 0.016].forEach((fz) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.145, 0.012), mats.rubber, [side * 0.695, 0.165, fz], [0.05, 0, 0]);
    });
  });

  // 1. Classic 1995 Group A Prodrive 3-Post Rear Wing (Default)
  const wingGrpA = new THREE.Group();
  wingGrpA.name = 'Wing_GrpA1995';
  wingGrpA.position.set(0, 0.905, -1.94);
  addMesh(wingGrpA, new THREE.BoxGeometry(1.44, 0.038, 0.21), mats.bodySolid, [0, 0.125, -0.02], [0.07, 0, 0]);
  [-0.69, 0.69].forEach((wx) => addMesh(wingGrpA, new THREE.BoxGeometry(0.048, 0.145, 0.26), mats.bodySolid, [wx, 0.065, 0.01]));
  addMesh(wingGrpA, new THREE.BoxGeometry(0.056, 0.125, 0.16), mats.bodySolid, [0, 0.06, 0.0]);
  chassisGroup.add(wingGrpA);

  // 2. Sculpted 1997–98 WRC High Rally Rear Wing
  const wingWRC97 = new THREE.Group();
  wingWRC97.name = 'Wing_WRC1997';
  wingWRC97.position.set(0, 0.905, -1.95);
  wingWRC97.visible = false;
  const epShape = new THREE.Shape();
  epShape.moveTo(-0.14, 0); epShape.lineTo(0.24, 0); epShape.lineTo(0.06, 0.30); epShape.lineTo(-0.16, 0.30);
  epShape.closePath();
  const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.018, 0, 0);
  [-0.66, 0.66].forEach((wx) => addMesh(wingWRC97, epGeo, mats.bodySolid, [wx, 0, 0]));
  addMesh(wingWRC97, new THREE.BoxGeometry(1.32, 0.034, 0.22), mats.bodySolid, [0, 0.285, -0.06], [0.11, 0, 0]);
  addMesh(wingWRC97, new THREE.BoxGeometry(1.30, 0.024, 0.14), mats.bodySolid, [0, 0.125, 0.03], [0.05, 0, 0]);
  chassisGroup.add(wingWRC97);

  // 3. Clean Bunta / Street Subtle Boot Lip Spoiler
  const wingLip = new THREE.Group();
  wingLip.name = 'Wing_CleanLip';
  wingLip.position.set(0, 0.905, -2.02);
  wingLip.visible = false;
  addMesh(wingLip, new THREE.BoxGeometry(1.38, 0.036, 0.12), mats.bodySolid, [0, 0.018, -0.02], [0.15, 0, 0]);
  chassisGroup.add(wingLip);

  // 4. Removable 4-Lamp Prodrive Night-Stage Rally Light Pod (Named for carFactory exclusion!)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'LightPod_Prodrive';
  const podY = evalTopDeckPoint(1.86, 0)[1] + 0.012;
  lightPodGroup.position.set(0, podY, 1.86);
  lightPodGroup.visible = state.lightPod;
  chassisGroup.add(lightPodGroup);

  addMesh(lightPodGroup, new THREE.BoxGeometry(1.00, 0.145, 0.24), mats.bodySolid, [0, 0.045, -0.03], [0.12, 0, 0]);
  [-0.36, -0.122, 0.122, 0.36].forEach((px, idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(px, 0.052, 0.09);
    lamp.rotation.y = idx === 0 ? -0.12 : idx === 3 ? 0.12 : 0;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.10, 14), mats.trim);
    b.rotation.x = Math.PI / 2; lamp.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.022, 14), mats.podLens);
    l.rotation.x = Math.PI / 2; l.position.z = 0.048; lamp.add(l);
    lightPodGroup.add(lamp);
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + SPEEDLINES)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.022, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.025;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.128, 0.052), mats.caliper);
    cal.position.set(isFront ? -0.118 : 0.118, 0.015, -0.022);
    sg.add(cal);

    const mount = new THREE.Group();
    sg.add(mount);
    root.add(piv);
    if (isFront) wheelRig.steerPivots.push(piv);
    wheelRig.allPivots.push(piv);
    wheelRig.sideGroups.push(mount);
  });

  function setTireSetup(type = 'gravel') {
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
  setTireSetup('gravel');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 + Live Custom Paint API)
  // -----------------------------------------------------------------------
  function updateLights() {
    mats.headLeft.map  = state.headlights ? tex.headLeftLit  : tex.headLeftOff;
    mats.headRight.map = state.headlights ? tex.headRightLit : tex.headRightOff;
    mats.headLeft.emissiveMap  = mats.headLeft.map;
    mats.headRight.emissiveMap = mats.headRight.map;
    mats.headLeft.emissiveIntensity  = state.headlights ? 0.92 : 0.0;
    mats.headRight.emissiveIntensity = state.headlights ? 0.92 : 0.0;
    mats.amberLamp.emissiveIntensity = state.headlights ? 0.30 : 0.0;
    mats.podLens.emissiveIntensity   = state.headlights ? 2.2 : 0.0;
    mats.headLeft.needsUpdate = mats.headRight.needsUpdate = true;

    mats.tailLeft.map  = state.brakes ? tex.tailLeftBrake  : state.headlights ? tex.tailLeftLit  : tex.tailLeftOff;
    mats.tailRight.map = state.brakes ? tex.tailRightBrake : state.headlights ? tex.tailRightLit : tex.tailRightOff;
    mats.tailLeft.emissiveMap  = mats.tailLeft.map;
    mats.tailRight.emissiveMap = mats.tailRight.map;
    const tInt = state.brakes ? 2.8 : state.headlights ? 0.90 : 0.04;
    mats.tailLeft.emissiveIntensity  = tInt;
    mats.tailRight.emissiveIntensity = tInt;
    mats.tailLeft.needsUpdate = mats.tailRight.needsUpdate = true;
  }

  function applyPaintAndLivery() {
    const isR = state.isRally;
    const tint = isR ? new THREE.Color(0xffffff) : new THREE.Color(state.paintHex);

    mats.bodySideL.map = isR ? tex.sideLeftRally : tex.sideLeftClean; mats.bodySideL.color.copy(tint); mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = isR ? tex.sideRightRally : tex.sideRightClean; mats.bodySideR.color.copy(tint); mats.bodySideR.needsUpdate = true;
    mats.hoodTop.map   = isR ? tex.hoodRally : tex.hoodClean; mats.hoodTop.color.copy(tint); mats.hoodTop.needsUpdate = true;
    mats.roofTop.map   = isR ? tex.roofRally : tex.roofClean; mats.roofTop.color.copy(tint); mats.roofTop.needsUpdate = true;
    mats.sunstrip.map  = isR ? tex.sunstripRallyTex : tex.sunstripCleanTex; mats.sunstrip.needsUpdate = true;

    const solidCol = isR ? CAR_SPECS.colors.sonicBlueHex : state.paintHex;
    mats.bodySolid.color.set(solidCol);
    mats.bodyDouble.color.set(solidCol);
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
      wingGrpA.visible  = style === 'grpa';
      wingWRC97.visible = style === 'wrc97';
      wingLip.visible   = style === 'lip';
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
  return buildImpreza555();
}
