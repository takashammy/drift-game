import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'mitsubishi_lancer_evo_vi_1999_cp9a',
  name: '1999 Mitsubishi Lancer Evolution VI',
  chassis: 'CP9A Group A Widebody Saloon',
  driver: 'Tommi Mäkinen / Risto Mannisenmäki #1',
  plate: 'S2 TMR',
  engine: '4G63T 1997cc Inline-4 Turbo',
  powerHp: 300,
  torqueNm: 510,
  weightKg: 1230,
  drivetrain: 'Full-Time AWD + Active Center Diff',
  dim: {
    length: 4.350,             // z = -2.175 to +2.175
    halfLength: 2.175,
    width: 1.770,              // widebody CP9A over blister fenders
    halfWidth: 0.885,
    height: 1.426,             // WRC gravel-spec roof peak
    wheelbase: 2.510,
    zFront: 1.215,             // 960mm front overhang (verified blueprint)
    zRear: -1.295,             // 880mm rear overhang (verified blueprint)
    frontTrackHalf: 0.755,     // 1.510m front track
    rearTrackHalf: 0.7525,     // 1.505m rear track
    archRadius: 0.362,         // circular wheel arch cutout radius
    archCenterY: 0.328         // axle / arch center height
  },
  colors: {
    passionRedHex: '#c8102e',
    passionRed: 0xc8102e,
    ralliartWhiteHex: '#f8fafc',
    ralliartWhite: 0xf4f6f9,
    ozWhite: 0xf1f5f9,
    darkTrim: 0x1a1e24,
    rubber: 0x22252a,
    caliperRed: 0xdc2626,
    alloy: 0xd8dfe8
  }
};

// =========================================================================
// 2. DIRECT UV-MAPPED CANVAS LIVERY TEXTURES (UN-MIRRORED LEFT & RIGHT)
// =========================================================================
function createLiveryTextures() {
  const makeTex = (w, h, drawFn) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  function drawMitsubishiDiamonds(ctx, cx, cy, scale = 1.0, color = '#c8102e') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    const drawDiamond = (rotDeg) => {
      ctx.save();
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, -24);
      ctx.lineTo(0, -48);
      ctx.lineTo(14, -24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawDiamond(0);
    drawDiamond(120);
    drawDiamond(240);
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // A. SIDE BODY LIVERY TEXTURES (LEFT & RIGHT DEDICATED SHEETS)
  //    Matches 1999 Rally New Zealand #1 (S2 TMR / Tamiya 24220)
  // -----------------------------------------------------------------------
  const drawSideBase = (ctx, w, h, isLeft) => {
    const mapU = (uR) => (isLeft ? 1 - uR : uR);
    ctx.fillStyle = CAR_SPECS.colors.passionRedHex;
    ctx.fillRect(0, 0, w, h);

    // Panel shut lines (rear quarter, rear door, front door, front fender)
    ctx.strokeStyle = 'rgba(35, 8, 12, 0.42)';
    ctx.lineWidth = Math.max(2, w * 0.002);
    [0.29, 0.485, 0.675].forEach((uR) => {
      const u = mapU(uR);
      ctx.beginPath();
      ctx.moveTo(u * w, 0);
      ctx.lineTo(u * w, h * 0.94);
      ctx.stroke();
    });

    // Subtle lower Evo VI aero side-skirt crease line
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(w * 0.28, h * 0.82, w * 0.44, h * 0.026);
  };

  const makeSideRallyTex = (isLeft) => makeTex(2048, 512, (ctx, w, h) => {
    const mapU = (uR) => (isLeft ? 1 - uR : uR);
    drawSideBase(ctx, w, h, isLeft);

    // Iconic 1999 Rally NZ black & white horizontal shoulder flash tapering from front fender to rear quarter
    const fx0 = mapU(0.84) * w;
    const fx1 = mapU(0.68) * w;
    const fx2 = mapU(0.24) * w;
    const fx3 = mapU(0.03) * w;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(fx0, h * 0.22);
    ctx.lineTo(fx1, h * 0.14);
    ctx.lineTo(fx2, h * 0.14);
    ctx.lineTo(fx2, h * 0.27);
    ctx.lineTo(fx1, h * 0.25);
    ctx.closePath();
    ctx.fill();

    // Crisp white stripe immediately underneath the black shoulder flash
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(fx0, h * 0.24);
    ctx.lineTo(fx1, h * 0.25);
    ctx.lineTo(fx2, h * 0.27);
    ctx.lineTo(fx2, h * 0.34);
    ctx.lineTo(fx1, h * 0.31);
    ctx.closePath();
    ctx.fill();

    // Rear quarter iconic black block with white/red/orange RALLIART lettering
    const rxA = mapU(0.24) * w;
    const rxB = mapU(0.04) * w;
    const rxMin = Math.min(rxA, rxB);
    const rxW = Math.abs(rxB - rxA);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(rxMin, h * 0.11, rxW, h * 0.24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 62px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RALLI', rxMin + rxW * 0.30, h * 0.23);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(rxMin + rxW * 0.56, h * 0.14, rxW * 0.04, h * 0.18);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(rxMin + rxW * 0.61, h * 0.14, rxW * 0.04, h * 0.18);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('ART', rxMin + rxW * 0.80, h * 0.23);

    // White rear bumper corner wrap matching rear view
    const bxA = mapU(0.08) * w;
    const bxB = mapU(0.00) * w;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(Math.min(bxA, bxB), h * 0.50, Math.abs(bxB - bxA), h * 0.26);

    // Front door white WRC number panel (#1 Rally New Zealand)
    const pw = w * 0.125, ph = h * 0.54;
    const px = mapU(0.585) * w - pw * 0.5;
    const py = h * 0.21;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.fillText('RALLY', px + pw * 0.5, py + ph * 0.10);
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('NEW ZEALAND', px + pw * 0.5, py + ph * 0.18);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 162px Inter, sans-serif';
    ctx.fillText('1', px + pw * 0.5, py + ph * 0.65);

    // Flanking contingency sponsors (OMP / OHLINS / NGK on front, Sabelt / PIAA on rear)
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px Inter, sans-serif';
    const spFrontX = mapU(0.662) * w;
    ctx.fillText('OMP', spFrontX, h * 0.50);
    ctx.fillText('ÖHLINS', spFrontX, h * 0.60);
    ctx.fillText('NGK', spFrontX, h * 0.70);
    const spRearX = mapU(0.495) * w;
    ctx.fillText('Sabelt', spRearX, h * 0.54);
    ctx.fillText('PIAA', spRearX, h * 0.68);

    // Front bumper cheek MICHELIN badge
    const mfX = mapU(0.90) * w;
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(mfX - 52, h * 0.44, 104, 30);
    ctx.fillStyle = '#facc15';
    ctx.font = '900 18px Inter, sans-serif';
    ctx.fillText('MICHELIN', mfX, h * 0.44 + 16);
  });

  const sideRightRallyTex = makeSideRallyTex(false);
  const sideLeftRallyTex  = makeSideRallyTex(true);
  const sideRightCleanTex = makeTex(1024, 256, (ctx, w, h) => drawSideBase(ctx, w, h, false));
  const sideLeftCleanTex  = makeTex(1024, 256, (ctx, w, h) => drawSideBase(ctx, w, h, true));

  // -----------------------------------------------------------------------
  // B. TOP DECK & ROOF LIVERY TEXTURES (BONNET TOMMI GRAPHIC, ROOF & BOOT)
  // -----------------------------------------------------------------------
  const drawTopBase = (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.passionRedHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle curved bonnet creases & compact boot shut lines
    ctx.strokeStyle = 'rgba(35, 8, 12, 0.32)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.strokeRect(w * 0.08, h * 0.04, w * 0.84, h * 0.25);
    ctx.strokeRect(w * 0.10, h * 0.85, w * 0.80, h * 0.12);

    // Subtle sculpted Evo VI twin hood power-dome lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = Math.max(2, w * 0.003);
    [0.24, 0.76].forEach((u) => {
      ctx.beginPath();
      ctx.moveTo(w * u, h * 0.05);
      ctx.lineTo(w * (u < 0.5 ? u - 0.04 : u + 0.04), h * 0.29);
      ctx.stroke();
    });
  };

  const topRallyTex = makeTex(1024, 2048, (ctx, w, h) => {
    drawTopBase(ctx, w, h);

    // Iconic 1999 S2 TMR white hood mask framing the sculpted nose & recessed heat-extractor vent
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(w * 0.17, h * 0.030);
    ctx.lineTo(w * 0.83, h * 0.030);
    ctx.lineTo(w * 0.89, h * 0.092);
    ctx.lineTo(w * 0.85, h * 0.178);
    ctx.lineTo(w * 0.68, h * 0.178);
    ctx.lineTo(w * 0.66, h * 0.090);
    ctx.lineTo(w * 0.34, h * 0.090);
    ctx.lineTo(w * 0.32, h * 0.178);
    ctx.lineTo(w * 0.15, h * 0.178);
    ctx.lineTo(w * 0.11, h * 0.092);
    ctx.closePath();
    ctx.fill();

    // Crisp dark accent border framing the outer white hood flares
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(w * 0.17, h * 0.030);
    ctx.lineTo(w * 0.11, h * 0.092);
    ctx.lineTo(w * 0.15, h * 0.178);
    ctx.moveTo(w * 0.83, h * 0.030);
    ctx.lineTo(w * 0.89, h * 0.092);
    ctx.lineTo(w * 0.85, h * 0.178);
    ctx.stroke();

    // Bold TOMMI lettering rotated 180 deg so it reads upright & left-to-right from the front
    ctx.save();
    ctx.translate(w * 0.5, h * 0.060);
    ctx.rotate(Math.PI);
    ctx.font = '900 108px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#94a3b8';
    ctx.strokeText('TOMMI', 0, 0);
    ctx.fillStyle = '#0f172a';
    ctx.fillText('TOMMI', 0, 0);
    ctx.restore();

    // White championship #1 panel across roof
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.20, h * 0.48, w * 0.60, h * 0.22);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 220px Inter, sans-serif';
    ctx.fillText('1', w * 0.5, h * 0.59);

    // Subtle RALLIART stripe on rear boot deck
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.20, h * 0.88, w * 0.60, h * 0.055);
    ctx.fillStyle = '#c8102e';
    ctx.font = 'italic 900 54px Inter, sans-serif';
    ctx.fillText('RALLIART', w * 0.5, h * 0.908);
  });

  const topCleanTex = makeTex(512, 1024, (ctx, w, h) => {
    drawTopBase(ctx, w, h);
  });

  // -----------------------------------------------------------------------
  // C. WINDSHIELD SUNSTRIP, PLATES (S2 TMR), BADGES, GRILLE, FOG COVERS & LENSES
  // -----------------------------------------------------------------------
  const sunstripTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.passionRedHex;
    ctx.fillRect(0, 0, w, h);
    // White flanking Mitsubishi emblem boxes (matches front view blueprint!)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(58, 36, 128, 128);
    ctx.fillRect(w - 186, 36, 128, 128);
    drawMitsubishiDiamonds(ctx, 122, 134, 1.35, '#c8102e');
    drawMitsubishiDiamonds(ctx, w - 122, 134, 1.35, '#c8102e');
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 94px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MITSUBISHI', w / 2, h * 0.44);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, h - 16, w, 10);
  });

  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0a1424');
    grad.addColorStop(1, '#16263a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });

  const makePlate = (bg) => makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 88px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S2 TMR', w / 2, h / 2 + 4);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  const badgeTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    drawMitsubishiDiamonds(ctx, w / 2, h * 0.72, 2.55, '#ef4444');
  });

  const fogCoverTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.passionRedHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, h * 0.40, w, h * 0.20);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 900 38px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RALLIART', w / 2, h * 0.50);
  });

  const michelinTex = makeTex(512, 112, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#facc15';
    ctx.font = 'italic 900 66px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MICHELIN', w / 2, h / 2 + 3);
  });

  const rearBumperTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    // Dark horizontal bumper recess groove
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, h * 0.62, w, h * 0.10);
    // Bold centered TOMMI (matches rear view blueprint!)
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 132px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TOMMI', w / 2, h * 0.40);
    // Flanking corner RALLIART decals
    ctx.font = 'italic 900 32px Inter, sans-serif';
    ctx.fillText('RALLIART', w * 0.11, h * 0.34);
    ctx.fillText('RALLIART', w * 0.89, h * 0.34);
  });

  const grilleMeshTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0b0e13';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.15)';
    for (let y = 8; y < h; y += 8) ctx.fillRect(8, y, w - 16, 2);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.85)';
    ctx.lineWidth = 2.6;
    const step = 16;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h * 0.9, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h * 0.9, 0); ctx.stroke();
    }
    const vig = ctx.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0.68)');
    vig.addColorStop(0.24, 'rgba(0,0,0,0.0)');
    vig.addColorStop(0.80, 'rgba(0,0,0,0.0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  });

  const intercoolerTex = makeTex(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#161b22';
    ctx.fillRect(0, 0, w, h);
    for (let y = 10; y < h - 10; y += 11) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 7);
      grad.addColorStop(0, '#c8d2de');
      grad.addColorStop(0.5, '#8c99a8');
      grad.addColorStop(1, '#525e6d');
      ctx.fillStyle = grad;
      ctx.fillRect(34, y, w - 68, 6.5);
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    for (let x = 38; x < w - 34; x += 6) ctx.fillRect(x, 10, 1.5, h - 20);
    // Subtle Mitsubishi Three-Diamond stencil behind dark mesh (matches front view blueprint!)
    drawMitsubishiDiamonds(ctx, w / 2, h * 0.66, 1.45, 'rgba(200, 16, 46, 0.62)');
    // Protective dark gravel mesh over intercooler
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.lineWidth = 2.2;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    ctx.fillStyle = '#6c7786';
    ctx.fillRect(0, 10, 34, h - 20);
    ctx.fillRect(w - 34, 10, 34, h - 20);
    const topSh = ctx.createLinearGradient(0, 0, 0, 38);
    topSh.addColorStop(0, 'rgba(0,0,0,0.68)');
    topSh.addColorStop(1, 'rgba(0,0,0,0.0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(0, 0, w, 38);
  });

  const headlightLensTex = makeTex(512, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Clear late-90s Evo VI crystal polycarbonate lens
    ctx.fillStyle = 'rgba(232, 242, 255, 0.14)';
    ctx.fillRect(0, 0, w, h);
    const drawOpticGlow = (cx, cy, r) => {
      const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      g.addColorStop(0, 'rgba(255,253,242,0.44)');
      g.addColorStop(0.62, 'rgba(226,238,255,0.16)');
      g.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2); ctx.stroke();
    };
    drawOpticGlow(w * 0.34, h * 0.50, 76);
    drawOpticGlow(w * 0.72, h * 0.50, 62);
    ctx.strokeStyle = 'rgba(15,23,42,0.72)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  const makeRibbedLensTex = (baseHex, hiHex, darkHex, hotspot = true) => makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? hiHex : darkHex;
      ctx.fillRect(0, y, w, 3);
    }
    if (hotspot) {
      const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.42);
      g.addColorStop(0, 'rgba(255,255,255,0.28)');
      g.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = 'rgba(15,23,42,0.52)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  });

  const taillightRedTex   = makeRibbedLensTex('#a31313', 'rgba(255,90,90,0.34)', 'rgba(60,4,4,0.38)', true);
  const taillightAmberTex = makeRibbedLensTex('#d97706', 'rgba(253,224,71,0.34)', 'rgba(120,53,15,0.35)', true);
  const taillightRevTex   = makeRibbedLensTex('#cbd5e1', 'rgba(255,255,255,0.55)', 'rgba(100,116,139,0.28)', false);

  const rearGarnishTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#181c23';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LANCER EVO VI', w / 2, h * 0.48);
  });

  return {
    sideLeftRallyTex,
    sideRightRallyTex,
    sideLeftCleanTex,
    sideRightCleanTex,
    topRallyTex,
    topCleanTex,
    sunstripTex,
    sunstripCleanTex,
    frontPlateTex: makePlate('#f8fafc'),
    rearPlateTex: makePlate('#facc15'),
    badgeTex,
    fogCoverTex,
    michelinTex,
    rearBumperTex,
    grilleMeshTex,
    intercoolerTex,
    headlightLensTex,
    taillightRedTex,
    taillightAmberTex,
    taillightRevTex,
    rearGarnishTex
  };
}

// =========================================================================
// 3. SYMMETRICAL WHITE OZ RACING RALLY WHEEL BUILDER: buildWheel()
//    Strict local Z-axis rotation (wheel face in XY plane, +Z = outward)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    gravel: { outerR: 0.326, rimR: 0.206, width: 0.218, numSpokes: 5,  spokeW: 0.056, tread: 20, studs: false },
    tarmac: { outerR: 0.324, rimR: 0.240, width: 0.236, numSpokes: 10, spokeW: 0.024, tread: 0,  studs: false },
    snow:   { outerR: 0.328, rimR: 0.212, width: 0.172, numSpokes: 5,  spokeW: 0.046, tread: 22, studs: true }
  }[type] || { outerR: 0.326, rimR: 0.206, width: 0.218, numSpokes: 5, spokeW: 0.056, tread: 20, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `OZWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.016;
  const rHub = 0.062;
  const zSpokeFace = hw * 0.64;

  // 1. Hollow Tire via LatheGeometry rotated X = +PI/2
  const tirePts = [
    new THREE.Vector2(cfg.rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(cfg.outerR - 0.026, -hw),
    new THREE.Vector2(cfg.outerR, -hw * 0.78),
    new THREE.Vector2(cfg.outerR,  hw * 0.78),
    new THREE.Vector2(cfg.outerR - 0.026,  hw),
    new THREE.Vector2(cfg.rimR - 0.004,  hw * 0.90)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tireMesh = new THREE.Mesh(tireGeo, mats.rubber);
  tireMesh.castShadow = true;
  tireMesh.receiveShadow = true;
  wheelAssembly.add(tireMesh);

  // 2. White OZ Racing Rim Barrel & Lip (open center)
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
  const rimMesh = new THREE.Mesh(rimGeo, mats.ozRim);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  wheelAssembly.add(rimMesh);

  // 3. Symmetrical Radial 3D OZ Spokes
  const spokeStart = rHub - 0.008;
  const spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart;
  const spokeMidX = (spokeStart + spokeEnd) * 0.5;

  const wIn = cfg.spokeW * 0.52;
  const wOut = cfg.spokeW * 0.38;
  const spokeShape = new THREE.Shape();
  spokeShape.moveTo(-spokeLen * 0.5, -wIn);
  spokeShape.lineTo( spokeLen * 0.5, -wOut);
  spokeShape.lineTo( spokeLen * 0.5,  wOut);
  spokeShape.lineTo(-spokeLen * 0.5,  wIn);
  spokeShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.0035,
    bevelSize: 0.0025,
    bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.011);

  for (let i = 0; i < cfg.numSpokes; i++) {
    const spokeArm = new THREE.Group();
    spokeArm.rotation.z = (i / cfg.numSpokes) * Math.PI * 2;
    const spokeMesh = new THREE.Mesh(spokeGeo, mats.ozRim);
    spokeMesh.position.set(spokeMidX, 0, zSpokeFace);
    spokeMesh.rotation.y = -0.04;
    spokeMesh.castShadow = true;
    spokeArm.add(spokeMesh);
    wheelAssembly.add(spokeArm);
  }

  // 4. White Hub, Red OZ Center Cap & 5 Silver Lug Bolts
  const hubGeo = new THREE.CylinderGeometry(rHub, rHub + 0.006, 0.044, 20);
  hubGeo.rotateX(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, mats.ozRim);
  hubMesh.position.z = zSpokeFace - 0.006;
  wheelAssembly.add(hubMesh);

  const capGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.014, 16);
  capGeo.rotateX(Math.PI / 2);
  const capMesh = new THREE.Mesh(capGeo, mats.caliper);
  capMesh.position.z = zSpokeFace + 0.014;
  wheelAssembly.add(capMesh);

  const lugGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.018, 8);
  lugGeo.rotateX(Math.PI / 2);
  const boltR = 0.041;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * boltR, Math.sin(a) * boltR, zSpokeFace + 0.016);
    wheelAssembly.add(lug);
  }

  // 5. Gravel / Snow Tread Lugs & Ice Studs
  if (cfg.tread > 0) {
    const lugBox = new THREE.BoxGeometry(0.012, 0.034, cfg.width * 0.86);
    const studBox = new THREE.BoxGeometry(0.010, 0.010, 0.010);
    for (let i = 0; i < cfg.tread; i++) {
      const a = (i / cfg.tread) * Math.PI * 2;
      const treadArm = new THREE.Group();
      treadArm.rotation.z = a;
      const tl = new THREE.Mesh(lugBox, mats.rubber);
      tl.position.set(cfg.outerR, 0, 0);
      treadArm.add(tl);

      if (cfg.studs) {
        [-0.042, 0.042].forEach((sz) => {
          const st = new THREE.Mesh(studBox, mats.chrome);
          st.position.set(cfg.outerR + 0.007, 0, sz);
          treadArm.add(st);
        });
      }
      wheelAssembly.add(treadArm);
    }
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. WATERTIGHT PROCEDURAL CAR BUILDER: buildEvoVI()
//    Curved Front Bonnet, Grille & Bumper + Compact CP9A Boot + Bi-Plane Wing
// =========================================================================
function buildEvoVI() {
  const tex = createLiveryTextures();
  const root = new THREE.Group();
  root.name = 'LancerEvoVI_CP9A_Root';

  const chassisGroup = new THREE.Group();
  chassisGroup.name = 'ChassisGroup';
  root.add(chassisGroup);

  // -----------------------------------------------------------------------
  // MATERIALS
  // -----------------------------------------------------------------------
  const mats = {
    bodySideLeft: new THREE.MeshPhysicalMaterial({
      map: tex.sideLeftRallyTex,
      metalness: 0.28,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07
    }),
    bodySideRight: new THREE.MeshPhysicalMaterial({
      map: tex.sideRightRallyTex,
      metalness: 0.28,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07
    }),
    bodyTop: new THREE.MeshPhysicalMaterial({
      map: tex.topRallyTex,
      metalness: 0.28,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07
    }),
    bodySolid: new THREE.MeshPhysicalMaterial({
      color: CAR_SPECS.colors.passionRed,
      metalness: 0.28,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07
    }),
    ralliartWhite: new THREE.MeshPhysicalMaterial({
      color: CAR_SPECS.colors.ralliartWhite,
      metalness: 0.14,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08
    }),
    trim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim,
      roughness: 0.72,
      metalness: 0.12
    }),
    wheelWell: new THREE.MeshStandardMaterial({
      color: 0x14181e,
      roughness: 0.92,
      metalness: 0.05,
      side: THREE.DoubleSide
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.rubber,
      roughness: 0.86,
      metalness: 0.04
    }),
    ozRim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.ozWhite,
      metalness: 0.18,
      roughness: 0.26
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.alloy,
      roughness: 0.26,
      metalness: 0.84
    }),
    caliper: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.caliperRed,
      roughness: 0.32,
      metalness: 0.35
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x16263a,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.40,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    lensGlass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: tex.headlightLensTex,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    }),
    grilleMesh: new THREE.MeshStandardMaterial({
      map: tex.grilleMeshTex,
      roughness: 0.62,
      metalness: 0.42
    }),
    intercooler: new THREE.MeshStandardMaterial({
      map: tex.intercoolerTex,
      roughness: 0.36,
      metalness: 0.78
    }),
    rearGarnish: new THREE.MeshStandardMaterial({
      map: tex.rearGarnishTex,
      roughness: 0.55,
      metalness: 0.18
    }),
    sunstrip: Object.assign(new THREE.MeshStandardMaterial({
      map: tex.sunstripTex,
      roughness: 0.26,
      metalness: 0.14,
      transparent: false,
      depthWrite: true
    }), { userData: { livery: true } }),
    rollCage: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.32,
      metalness: 0.38
    }),
    seat: new THREE.MeshStandardMaterial({
      color: 0x1d232b,
      roughness: 0.88
    }),
    harness: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.58
    }),
    interiorSteel: new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.65,
      metalness: 0.25
    }),
    carbonTray: new THREE.MeshStandardMaterial({
      color: 0x181c22,
      roughness: 0.45,
      metalness: 0.25
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.14,
      metalness: 0.94
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff4d6,
      emissiveIntensity: 1.8,
      roughness: 0.15,
      metalness: 0.10
    }),
    podLens: new THREE.MeshStandardMaterial({
      color: 0xfffef5,
      emissive: 0xfff6dc,
      emissiveIntensity: 2.2,
      roughness: 0.12,
      metalness: 0.08
    }),
    amber: new THREE.MeshStandardMaterial({
      map: tex.taillightAmberTex,
      color: 0xffb020,
      emissive: 0xff8c00,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.12
    }),
    reverseWhite: new THREE.MeshStandardMaterial({
      map: tex.taillightRevTex,
      color: 0xf1f5f9,
      roughness: 0.20,
      metalness: 0.10
    }),
    taillightRed: new THREE.MeshStandardMaterial({
      map: tex.taillightRedTex,
      color: 0xdc2626,
      emissive: 0xff1a1a,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.14
    })
  };

  // -----------------------------------------------------------------------
  // A. SHARED PARAMETRIC CP9A EVO VI PROFILE FUNCTIONS & HELPERS
  // -----------------------------------------------------------------------
  const addMesh = (parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], castShadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const { halfLength, halfWidth, zFront, zRear, archCenterY } = CAR_SPECS.dim;

  // Authentic CP9A Evo VI plan-view width: tucked core doors (1.70m) + widebody blister fenders (1.77m)
  function getHalfWidth(z) {
    let hw = 0.850;
    const dF = Math.abs(z - zFront);
    if (dF < 0.54) {
      const c = Math.cos((dF / 0.54) * Math.PI * 0.5);
      hw += 0.035 * c * c;
    }
    const dR = Math.abs(z - zRear);
    if (dR < 0.50) {
      const c = Math.cos((dR / 0.50) * Math.PI * 0.5);
      hw += 0.035 * c * c;
    }
    if (z > 1.52) {
      const t = THREE.MathUtils.clamp((z - 1.52) / (halfLength - 1.52), 0, 1);
      return THREE.MathUtils.lerp(hw, 0.812, Math.pow(t, 1.45));
    }
    if (z < -1.56) {
      const t = THREE.MathUtils.clamp((-1.56 - z) / (halfLength - 1.56), 0, 1);
      return THREE.MathUtils.lerp(hw, 0.798, Math.pow(t, 1.40));
    }
    return hw;
  }

  // Authentic 1999 CP9A Evo VI wedge beltline (matches Tamiya 24220 side profile!)
  // Compact high boot (-1.62..-2.065), balanced Lancer door line, sleek downward-curving nose & tall Evo VI bumper
  const beltPts = [
    [-halfLength, 0.545],
    [-2.110,      0.575],
    [-2.065,      0.920],
    [-1.620,      0.935],
    [-0.350,      0.898],
    [ 0.850,      0.868],
    [ 1.120,      0.852],
    [ 1.360,      0.830],
    [ 1.600,      0.800],
    [ 1.800,      0.768],
    [ 1.940,      0.742],
    [ 2.035,      0.724],
    [ 2.075,      0.598],
    [ 2.150,      0.576],
    [ halfLength, 0.542]
  ];
  function getBeltY(z) {
    if (z <= beltPts[0][0]) return beltPts[0][1];
    for (let i = 0; i < beltPts.length - 1; i++) {
      const [z0, y0] = beltPts[i];
      const [z1, y1] = beltPts[i + 1];
      if (z <= z1) {
        return THREE.MathUtils.lerp(y0, y1, (z - z0) / (z1 - z0));
      }
    }
    return beltPts[beltPts.length - 1][1];
  }

  // Sill & continuous circular wheel-arch cutout height along Z (zero vertical cliff!)
  const sillY = 0.195;
  const archHalfSpan = 0.372; // Fore-aft half-width at sill level
  const archCircleR  = 0.362; // Circular arch radius centered at (zAx, archCenterY)
  const archBlendD   = 0.352; // Smooth lower leg from circular arc down to sillY
  const archBlendY   = archCenterY + Math.sqrt(archCircleR * archCircleR - archBlendD * archBlendD);

  function getArchCutoutY(d) {
    if (d <= archBlendD) {
      return archCenterY + Math.sqrt(Math.max(0, archCircleR * archCircleR - d * d));
    }
    const t = THREE.MathUtils.clamp((d - archBlendD) / (archHalfSpan - archBlendD), 0, 1);
    return THREE.MathUtils.lerp(archBlendY, sillY, t);
  }

  function getBottomY(z) {
    const dF = Math.abs(z - zFront);
    if (dF < archHalfSpan) return getArchCutoutY(dF);
    const dR = Math.abs(z - zRear);
    if (dR < archHalfSpan) return getArchCutoutY(dR);
    if (z > zFront + archHalfSpan) {
      return THREE.MathUtils.lerp(sillY, 0.178, (z - (zFront + archHalfSpan)) / (halfLength - (zFront + archHalfSpan)));
    }
    if (z < zRear - archHalfSpan) {
      return THREE.MathUtils.lerp(0.215, sillY, (z - (-halfLength)) / ((zRear - archHalfSpan) - (-halfLength)));
    }
    return sillY;
  }

  // Curved Evo VI center crown on bonnet & ultra-compact boot lid
  function getCrown(z) {
    if (z >= 0.850 && z <= 2.035) {
      const t = (z - 0.850) / (2.035 - 0.850);
      return 0.028 * (1 - t) + 0.020 * t + 0.020 * Math.sin(Math.pow(t, 0.85) * Math.PI);
    }
    if (z >= -2.065 && z <= -1.620) {
      const t = (z - (-2.065)) / (-1.620 - (-2.065));
      return 0.024 * Math.sin(t * Math.PI * 0.5) + 0.012 * (1 - t);
    }
    return 0.0;
  }

  // Widebody CP9A Evo VI side cross-section tumblehome (0 = sill, 1 = beltline)
  function getSideXScale(v) {
    if (v < 0.16) return THREE.MathUtils.lerp(0.945, 0.992, v / 0.16);
    if (v < 0.72) return THREE.MathUtils.lerp(0.992, 1.000, Math.sin(((v - 0.16) / 0.56) * Math.PI * 0.5));
    return THREE.MathUtils.lerp(1.000, 0.952, Math.pow((v - 0.72) / 0.28, 1.2));
  }

  // Unified height-based body half-width at any (z, y) — guarantees watertight sides, arches & bumpers!
  function getSideX(z, y) {
    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    return getHalfWidth(z) * getSideXScale(hFrac);
  }

  // Smooth 3D Evo VI bonnet sculpting: subtle fender shoulders, raised flanking cheeks & recessed heat-extractor pocket
  // Guaranteed 0.0 at cowl (z=0.850), front brow (z=2.035) & outer fender edges (|s|=1) for watertight seams!
  function getBonnetSculpt(x, z, hw) {
    if (z <= 0.865 || z >= 2.015) return 0.0;
    const absS = Math.min(1, Math.abs(x) / Math.max(0.01, hw));
    const edgeFade = Math.sin(THREE.MathUtils.clamp((z - 0.865) / (2.015 - 0.865), 0, 1) * Math.PI);
    const sideFade = Math.max(0, 1 - Math.pow(absS, 6));

    // Subtle power-dome & raised fender-crown definition
    let dy = 0.008 * edgeFade * sideFade * Math.cos(absS * Math.PI * 0.5);
    const fenderCrease = Math.exp(-Math.pow((absS - 0.74) / 0.06, 2));
    dy -= 0.006 * fenderCrease * edgeFade;

    // Genuine 3D recessed central trapezoidal Evo VI heat-extractor pocket (z = 1.44..1.80)
    if (z > 1.38 && z < 1.86) {
      const tz = THREE.MathUtils.clamp((z - 1.44) / (1.80 - 1.44), 0, 1);
      const halfVentX = THREE.MathUtils.lerp(0.325, 0.245, tz);
      const ax = Math.abs(x);

      const zWin = THREE.MathUtils.smoothstep(z, 1.41, 1.47) * (1 - THREE.MathUtils.smoothstep(z, 1.77, 1.83));
      const xIn = 1 - THREE.MathUtils.smoothstep(ax, halfVentX - 0.035, halfVentX + 0.015);
      // Deep recessed vent depression (-24mm) inside the trapezoid
      dy -= 0.024 * zWin * xIn;

      // Sculpted raised aero vent cheeks flanking left and right of the recess
      const cheekBand = Math.exp(-Math.pow((ax - (halfVentX + 0.045)) / 0.045, 2));
      dy += 0.010 * zWin * cheekBand;
    }
    return dy;
  }

  // Exact curved & sculpted bonnet height, longitudinal pitch & lateral roll
  function getBonnetY(x, z, includeSculpt = true) {
    const yEdge = getBeltY(z);
    const hw = getSideX(z, yEdge);
    const s = THREE.MathUtils.clamp(x / Math.max(0.01, hw), -1, 1);
    const base = yEdge + getCrown(z) * (1 - s * s);
    return includeSculpt ? base + getBonnetSculpt(x, z, hw) : base;
  }
  function getBonnetSlopeX(x, z) {
    const dz = 0.02;
    return -Math.atan2(getBonnetY(x, z + dz, false) - getBonnetY(x, z - dz, false), 2 * dz);
  }
  function getBonnetRollZ(x, z) {
    const dx = 0.02;
    return Math.atan2(getBonnetY(x + dx, z, false) - getBonnetY(x - dx, z, false), 2 * dx);
  }

  // Shared curved front & rear fascia Z-functions (bow = 0 at |x|=hw so side corners stay 100% sealed!)
  const frontTopCrown = getCrown(2.035);
  const frontTopHW = getSideX(2.035, 0.724);
  const rearTopCrown = getCrown(-2.065);
  const rearTopHW = getSideX(-2.065, 0.920);

  function getFrontTopY(x) {
    const s = THREE.MathUtils.clamp(x / Math.max(0.01, frontTopHW), -1, 1);
    return 0.724 + frontTopCrown * (1 - s * s);
  }

  function getFrontBaseZ(y) {
    if (y <= 0.542) return halfLength;
    if (y <= 0.576) return THREE.MathUtils.lerp(halfLength, 2.150, (y - 0.542) / (0.576 - 0.542));
    if (y <= 0.598) return THREE.MathUtils.lerp(2.150, 2.075, (y - 0.576) / (0.598 - 0.576));
    if (y <= 0.724) return THREE.MathUtils.lerp(2.075, 2.035, (y - 0.598) / (0.724 - 0.598));
    return 2.035;
  }

  function getFrontNoseZ(x, y) {
    const zBase = getFrontBaseZ(Math.min(y, 0.724));
    const hw = getSideX(zBase, Math.min(y, 0.724));
    const s = THREE.MathUtils.clamp(x / Math.max(0.01, hw), -1, 1);
    const bowFactor = 1 - s * s;

    if (y <= 0.542) {
      const tB = THREE.MathUtils.clamp((y - 0.178) / (0.542 - 0.178), 0, 1);
      const chinFlare = 0.014 * Math.pow(1 - tB, 2.6);
      const upperBar = 0.010 * Math.pow(tB, 2.0);
      const planBow = THREE.MathUtils.lerp(0.068, 0.082, Math.sin(tB * Math.PI * 0.5));
      return halfLength + (planBow + chinFlare + upperBar) * bowFactor;
    }
    if (y <= 0.576) {
      const t = (y - 0.542) / (0.576 - 0.542);
      return THREE.MathUtils.lerp(halfLength + 0.092 * bowFactor, 2.150 + 0.088 * bowFactor, t);
    }
    if (y <= 0.598) {
      const t = (y - 0.576) / (0.598 - 0.576);
      return THREE.MathUtils.lerp(2.150 + 0.088 * bowFactor, 2.075 + 0.072 * bowFactor, t);
    }
    const yTop = getFrontTopY(x);
    const t = THREE.MathUtils.clamp((y - 0.598) / Math.max(0.01, yTop - 0.598), 0, 1);
    return THREE.MathUtils.lerp(2.075 + 0.072 * bowFactor, 2.035 + 0.064 * bowFactor, t);
  }

  function getFrontYawY(x, y) {
    const dx = 0.03;
    const dz = getFrontNoseZ(x + dx, y) - getFrontNoseZ(x - dx, y);
    return Math.atan2(-dz, 2 * dx);
  }

  function getRearBaseZ(y) {
    if (y <= 0.545) return -halfLength;
    if (y <= 0.575) return THREE.MathUtils.lerp(-halfLength, -2.110, (y - 0.545) / (0.575 - 0.545));
    if (y <= 0.920) return THREE.MathUtils.lerp(-2.110, -2.065, (y - 0.575) / (0.920 - 0.575));
    return -2.065;
  }

  function getRearTailZ(x, y) {
    const zBase = getRearBaseZ(Math.min(y, 0.920));
    const hw = getSideX(zBase, Math.min(y, 0.920));
    const s = THREE.MathUtils.clamp(x / Math.max(0.01, hw), -1, 1);
    const bowFactor = 1 - s * s;

    if (y <= 0.545) {
      const tB = THREE.MathUtils.clamp((y - 0.215) / (0.545 - 0.215), 0, 1);
      const vertBulge = 0.018 * Math.sin(tB * Math.PI);
      const planBow = THREE.MathUtils.lerp(0.044, 0.056, Math.sin(tB * Math.PI * 0.65));
      return -halfLength - (planBow + vertBulge) * bowFactor;
    }
    if (y <= 0.575) {
      const t = (y - 0.545) / (0.575 - 0.545);
      return THREE.MathUtils.lerp(-halfLength - 0.054 * bowFactor, -2.110 - 0.050 * bowFactor, t);
    }
    const sTop = THREE.MathUtils.clamp(x / Math.max(0.01, rearTopHW), -1, 1);
    const yTop = 0.920 + rearTopCrown * (1 - sTop * sTop);
    const t = THREE.MathUtils.clamp((y - 0.575) / Math.max(0.01, yTop - 0.575), 0, 1);
    return THREE.MathUtils.lerp(-2.110 - 0.050 * bowFactor, -2.065 - 0.042 * bowFactor, t);
  }

  // Exact Z station list around a single wheel arch (shared by outer skin & inner wheelhouse)
  function getArchZList(zAx) {
    const list = [zAx - archHalfSpan, zAx - (archHalfSpan + archBlendD) * 0.5];
    const arcSegs = 20;
    for (let i = 0; i <= arcSegs; i++) {
      const ang = (i / arcSegs) * Math.PI;
      list.push(zAx - Math.cos(ang) * archBlendD);
    }
    list.push(zAx + (archHalfSpan + archBlendD) * 0.5, zAx + archHalfSpan);
    return list;
  }

  // Cylinder strut / roll-cage tube builder connecting any two 3D points
  function makeStrut(pA, pB, rA, rB, mat) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    if (len < 0.001) return null;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rB, rA, len, 10), mat);
    cyl.position.copy(pA).addScaledVector(dir, 0.5);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    chassisGroup.add(cyl);
    return cyl;
  }

  // -----------------------------------------------------------------------
  // B. WATERTIGHT LOWER BODY SHELL (SHARED-VERTEX SIDES, DECK, CAPS & WELLS)
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => {
    if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z);
  };

  [-2.175, -2.110, -2.065, -1.90, -1.74, -1.620, -0.82, -0.58, -0.350, 0.05, 0.45, 0.850, 1.66, 1.80, 1.94, 2.035, 2.075, 2.150, 2.175]
    .forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) UV-Mapped Side Body Skins (dedicated un-mirrored textures!)
  const sideRows = 8;
  [-1, 1].forEach((side) => {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zStations.length; iz++) {
      const z = zStations[iz];
      const yBot = getBottomY(z);
      const yTop = getBeltY(z);
      const uRaw = (z + halfLength) / CAR_SPECS.dim.length;
      const u = side > 0 ? 1 - uRaw : uRaw;
      for (let iv = 0; iv <= sideRows; iv++) {
        const vFrac = iv / sideRows;
        const y = THREE.MathUtils.lerp(yBot, yTop, vFrac);
        const x = side * getSideX(z, y);
        pos.push(x, y, z);
        uvs.push(u, THREE.MathUtils.clamp((y - sillY) / 0.74, 0, 1));
      }
    }
    const stride = sideRows + 1;
    for (let iz = 0; iz < zStations.length - 1; iz++) {
      for (let iv = 0; iv < sideRows; iv++) {
        const a = iz * stride + iv, b = (iz + 1) * stride + iv;
        const c = (iz + 1) * stride + iv + 1, d = iz * stride + iv + 1;
        if (side > 0) idx.push(a, d, b, b, d, c);
        else idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, side > 0 ? mats.bodySideLeft : mats.bodySideRight, [0, 0, 0], [0, 0, 0], true);
  });

  // 2. Sculpted Multi-Zone Evo VI Bonnet Deck & Compact Boot Deck (UV-mapped directly to topRallyTex)
  function buildBonnetDeck() {
    const zList = [0.850, 0.96, 1.08, 1.20, 1.32, 1.40, 1.44, 1.50, 1.58, 1.66, 1.74, 1.80, 1.85, 1.92, 1.98, 2.035];
    const segX = 28;
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zList.length; iz++) {
      const z = zList[iz];
      const yEdge = getBeltY(z);
      const hw = getSideX(z, yEdge);
      const tBon = THREE.MathUtils.clamp((z - 0.850) / (2.035 - 0.850), 0, 1);
      for (let ix = 0; ix <= segX; ix++) {
        const s = (ix / segX) * 2 - 1;
        const x = s * hw;
        const bowFactor = 1 - s * s;
        const y = getBonnetY(x, z, true);
        const zOut = z + 0.064 * Math.pow(tBon, 1.85) * bowFactor;
        pos.push(x, y, zOut);
        uvs.push(0.5 - x / CAR_SPECS.dim.width, (zOut + halfLength) / CAR_SPECS.dim.length);
      }
    }
    const stride = segX + 1;
    for (let iz = 0; iz < zList.length - 1; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * stride + ix, b = a + 1;
        const c = (iz + 1) * stride + ix + 1, d = (iz + 1) * stride + ix;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyTop, [0, 0, 0], [0, 0, 0], true);
  }

  function buildTopDeck(zList, mat, segX = 16) {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zList.length; iz++) {
      const z = zList[iz];
      const yEdge = getBeltY(z);
      const crown = getCrown(z);
      const hw = getSideX(z, yEdge);
      for (let ix = 0; ix <= segX; ix++) {
        const s = (ix / segX) * 2 - 1;
        const x = s * hw;
        const bowFactor = 1 - s * s;
        const y = yEdge + crown * bowFactor;
        const tTrk = THREE.MathUtils.clamp((-1.620 - z) / (-1.620 - (-2.065)), 0, 1);
        const zOut = z - 0.042 * Math.pow(tTrk, 1.5) * bowFactor;
        pos.push(x, y, zOut);
        uvs.push(0.5 - x / CAR_SPECS.dim.width, (zOut + halfLength) / CAR_SPECS.dim.length);
      }
    }
    const stride = segX + 1;
    for (let iz = 0; iz < zList.length - 1; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * stride + ix, b = a + 1;
        const c = (iz + 1) * stride + ix + 1, d = (iz + 1) * stride + ix;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], true);
  }
  buildBonnetDeck();
  buildTopDeck([-2.065, -1.96, -1.84, -1.72, -1.620], mats.bodyTop, 16);

  // 3. Curved Watertight Front Shelf & Rear Bumper / Fascia End-Caps
  //    (Front bumper face [0.178..0.542] & upper grille/headlight fascia [0.598..yTop] are built in
  //     Section E with REAL 3D recessed cavities sharing exact sideRows & hood vertices!)
  function buildFasciaCap(yStops, zBaseFn, zCurvedFn, isFront, segX = 16, topCrown = 0) {
    const pos = [], uvs = [], idx = [];
    const ny = yStops.length - 1;
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      const yBase = yStops[iy];
      const zEdge = zBaseFn(yBase);
      const hw = getSideX(zEdge, yBase);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const s = u * 2 - 1;
        const x = s * hw;
        const y = yBase + topCrown * v * (1 - s * s);
        const z = zCurvedFn(x, y);
        pos.push(x, y, z);
        uvs.push(u, v);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix, b = a + 1;
        const c = (iy + 1) * stride + ix + 1, d = (iy + 1) * stride + ix;
        if (isFront) idx.push(a, b, d, b, c, d);
        else idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid, [0, 0, 0], [0, 0, 0], true);
  }

  const makeLinearStops = (y0, y1, steps) =>
    Array.from({ length: steps + 1 }, (_, i) => THREE.MathUtils.lerp(y0, y1, i / steps));

  buildFasciaCap([0.542, 0.576], getFrontBaseZ, getFrontNoseZ, true, 16);
  buildFasciaCap([0.576, 0.598], getFrontBaseZ, getFrontNoseZ, true, 16);

  buildFasciaCap(makeLinearStops(getBottomY(-halfLength), getBeltY(-halfLength), sideRows), getRearBaseZ, getRearTailZ, false, 16);
  buildFasciaCap([0.545, 0.575], getRearBaseZ, getRearTailZ, false, 16);
  buildFasciaCap([0.575, 0.920], getRearBaseZ, getRearTailZ, false, 16, rearTopCrown);

  // Narrow shoulder decks sealing door tops between wedge beltline skin and greenhouse glass
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.062, 0.020, 2.46), mats.bodySolid, [side * 0.782, 0.898, -0.385], [0.026, 0, 0], false);
  });

  // 4. Tapered Sealed Underbody Trays & Exact-Matched Inner Wheelhouse Enclosures
  const wellInnerX = 0.470;

  function buildUnderbodyStrip(zList, maxHalfXFn) {
    const pos = [], idx = [];
    for (let i = 0; i < zList.length; i++) {
      const z = zList[i];
      const y = getBottomY(z);
      const hx = maxHalfXFn(z, y);
      pos.push(-hx, y, z, hx, y, z);
    }
    for (let i = 0; i < zList.length - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      idx.push(a, b, d, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.wheelWell, [0, 0, 0], [0, 0, 0], false);
  }

  buildUnderbodyStrip([-2.175, -1.667, -0.923, 0.843, 1.587, 2.175], () => wellInnerX);
  buildUnderbodyStrip([-2.175, -2.065, -1.90, -1.74, zRear - archHalfSpan], (z, y) => getSideX(z, y));
  buildUnderbodyStrip([zRear + archHalfSpan, -0.60, 0.0, 0.50, zFront - archHalfSpan], (z, y) => getSideX(z, y));
  buildUnderbodyStrip([zFront + archHalfSpan, 1.76, 1.92, 2.035, 2.175], (z, y) => getSideX(z, y));

  // Completely sealed 3D wheelhouse tunnels, exact polygonal backing walls & flared Evo VI arch lips
  [zRear, zFront].forEach((zAx) => {
    const archZs = getArchZList(zAx);
    [-1, 1].forEach((side) => {
      const xIn = side * wellInnerX;

      const tPos = [], tIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        const z = archZs[i];
        const y = getBottomY(z);
        const xOut = side * getSideX(z, y);
        tPos.push(xIn, y, z, xOut, y, z);
      }
      for (let i = 0; i < archZs.length - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
        tIdx.push(a, b, d, b, c, d);
      }
      const linerGeo = new THREE.BufferGeometry();
      linerGeo.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
      linerGeo.setIndex(tIdx);
      linerGeo.computeVertexNormals();
      addMesh(chassisGroup, linerGeo, mats.wheelWell, [0, 0, 0], [0, 0, 0], false);

      const wPos = [xIn, sillY, zAx];
      const wIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        wPos.push(xIn, getBottomY(archZs[i]), archZs[i]);
      }
      for (let i = 1; i < archZs.length; i++) {
        wIdx.push(0, i, i + 1);
      }
      const wallGeo = new THREE.BufferGeometry();
      wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
      wallGeo.setIndex(wIdx);
      wallGeo.computeVertexNormals();
      const wall = addMesh(chassisGroup, wallGeo, mats.wheelWell, [0, 0, 0], [0, 0, 0], false);
      wall.receiveShadow = false;

      // Widebody CP9A Evo VI flared blister arch lip
      const lPos = [], lIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        const z = archZs[i];
        const y = getBottomY(z);
        const dz = z - zAx;
        const dy = y - archCenterY;
        const len = Math.hypot(dz, dy) || 1;
        const zOut = z + (dz / len) * 0.024;
        const yOut = Math.max(sillY, y + (dy / len) * 0.024);
        const xInnerEdge = side * (getSideX(z, y) + 0.014);
        const xOuterEdge = side * (getSideX(zOut, yOut) + 0.002);
        lPos.push(xInnerEdge, y, z, xOuterEdge, yOut, zOut);
      }
      for (let i = 0; i < archZs.length - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
        if (side > 0) lIdx.push(a, d, b, b, d, c);
        else lIdx.push(a, b, d, b, c, d);
      }
      const lipGeo = new THREE.BufferGeometry();
      lipGeo.setAttribute('position', new THREE.Float32BufferAttribute(lPos, 3));
      lipGeo.setIndex(lIdx);
      lipGeo.computeVertexNormals();
      addMesh(chassisGroup, lipGeo, mats.bodySolid, [0, 0, 0], [0, 0, 0], false);
    });
  });

  // -----------------------------------------------------------------------
  // C. WATERTIGHT SHARED-VERTEX GREENHOUSE, DISJOINT SUNSTRIP BANNER & ROOF
  // -----------------------------------------------------------------------
  const N_LAT = 14;
  function makeLatCurve(zBase, hw, yEdge, crown, zBow = 0.0) {
    const pts = [];
    for (let j = 0; j <= N_LAT; j++) {
      const s = (j / N_LAT) * 2 - 1;
      const x = s * hw;
      const y = yEdge + crown * (1 - s * s);
      const z = zBase + zBow * (1 - s * s);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }

  function lerpCurve(cA, cB, t) {
    return cA.map((p, i) => p.clone().lerp(cB[i], t));
  }

  function loftCurves(curves, mat, castShadow = true, uvMode = 'quad') {
    const pos = [], uvs = [], idx = [];
    const rows = curves.length;
    for (let i = 0; i < rows; i++) {
      const v = rows > 1 ? i / (rows - 1) : 0;
      for (let j = 0; j <= N_LAT; j++) {
        const p = curves[i][j];
        pos.push(p.x, p.y, p.z);
        if (uvMode === 'top') {
          uvs.push(0.5 - p.x / CAR_SPECS.dim.width, (p.z + halfLength) / CAR_SPECS.dim.length);
        } else {
          uvs.push(j / N_LAT, v);
        }
      }
    }
    const stride = N_LAT + 1;
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < N_LAT; j++) {
        const a = i * stride + j, b = a + 1;
        const c = (i + 1) * stride + j + 1, d = (i + 1) * stride + j;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], castShadow);
  }

  // 5 shared transverse curves matching the sleek arched CP9A Evo VI greenhouse (blueprint verified)
  const cowlCurve     = makeLatCurve( 0.850, getSideX( 0.850, 0.868), 0.868, getCrown( 0.850), 0.0);
  const wsTopCurve    = makeLatCurve( 0.175, 0.595, 1.358, 0.044, 0.020);
  const roofMidCurve  = makeLatCurve(-0.360, 0.602, 1.380, 0.046, 0.0);
  const rwTopCurve    = makeLatCurve(-0.960, 0.590, 1.355, 0.042, -0.018);
  const rearDeckCurve = makeLatCurve(-1.620, getSideX(-1.620, 0.935), 0.935, getCrown(-1.620), 0.0);

  // Strictly disjoint 2-band windscreen (lower clear glass + upper opaque MITSUBISHI sunstrip)
  const wsSplitCurve = lerpCurve(cowlCurve, wsTopCurve, 0.80);
  loftCurves([cowlCurve, wsSplitCurve], mats.glass, false, 'quad');
  loftCurves([wsSplitCurve, wsTopCurve], mats.sunstrip, true, 'quad');

  // Painted Passion Red roof (UV-mapped directly to topRallyTex for roof #1 plate) & rear glass
  loftCurves([wsTopCurve, roofMidCurve, rwTopCurve], mats.bodyTop, true, 'top');
  loftCurves([rwTopCurve, rearDeckCurve], mats.glass, false, 'quad');

  // Matte-black rubber weatherstrip seals
  function buildTrimTube(pts, radius, mat) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 20, radius, 8, false);
    return addMesh(chassisGroup, tubeGeo, mat, [0, 0, 0], [0, 0, 0], false);
  }
  buildTrimTube(cowlCurve, 0.011, mats.trim);
  buildTrimTube(wsTopCurve, 0.010, mats.trim);
  buildTrimTube(rwTopCurve, 0.010, mats.trim);
  buildTrimTube(rearDeckCurve, 0.011, mats.trim);

  // Twin matte-black LHD wipers cleanly offset proud of lower glass
  [-0.28, 0.24].forEach((wx) => {
    const pPivot = new THREE.Vector3(wx, 0.896, 0.840);
    const pMid   = new THREE.Vector3(wx + 0.22, 0.962, 0.755);
    const pTip   = new THREE.Vector3(wx + 0.42, 1.008, 0.695);
    makeStrut(pPivot, pMid, 0.006, 0.005, mats.trim);
    makeStrut(pMid, pTip, 0.006, 0.006, mats.trim);
  });

  // Left (+X) & Right (-X) watertight side greenhouse glass, painted A/C pillars & B-pillar dividers
  [-1, 1].forEach((side) => {
    const edgeIdx = side > 0 ? N_LAT : 0;
    const pCowl  = cowlCurve[edgeIdx];
    const pWsTop = wsTopCurve[edgeIdx];
    const pMid   = roofMidCurve[edgeIdx];
    const pRwTop = rwTopCurve[edgeIdx];
    const pRear  = rearDeckCurve[edgeIdx];

    const beltPt = (z) => {
      const y = getBeltY(z);
      return new THREE.Vector3(side * getSideX(z, y), y, z);
    };
    const bWsTop = beltPt(pWsTop.z);
    const bMid   = beltPt(pMid.z);
    const bRwTop = beltPt(pRwTop.z);

    const topChain = [pCowl, pWsTop, pMid, pRwTop, pRear];
    const botChain = [pCowl, bWsTop, bMid, bRwTop, pRear];
    const gPos = [], gIdx = [];
    for (let i = 0; i < topChain.length; i++) {
      gPos.push(botChain[i].x, botChain[i].y, botChain[i].z);
      gPos.push(topChain[i].x, topChain[i].y, topChain[i].z);
    }
    for (let i = 0; i < topChain.length - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      if (side > 0) gIdx.push(a, b, d, b, c, d);
      else gIdx.push(a, d, b, b, d, c);
    }
    const sideGlassGeo = new THREE.BufferGeometry();
    sideGlassGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
    sideGlassGeo.setIndex(gIdx);
    sideGlassGeo.computeVertexNormals();
    addMesh(chassisGroup, sideGlassGeo, mats.glass, [0, 0, 0], [0, 0, 0], false);

    makeStrut(pCowl, pWsTop, 0.024, 0.021, mats.bodySolid);
    makeStrut(pWsTop, pMid, 0.021, 0.021, mats.bodySolid);
    makeStrut(pMid, pRwTop, 0.021, 0.022, mats.bodySolid);
    makeStrut(pRwTop, pRear, 0.032, 0.046, mats.bodySolid);

    makeStrut(bMid, pMid, 0.017, 0.016, mats.trim);
    const pQtrTop = pRwTop.clone().lerp(pRear, 0.16);
    const pQtrBot = beltPt(pQtrTop.z);
    makeStrut(pQtrBot, pQtrTop, 0.010, 0.010, mats.trim);
    buildTrimTube([pCowl, bWsTop, bMid, bRwTop, pRear], 0.009, mats.trim);
  });

  // -----------------------------------------------------------------------
  // D. STRIPPED GROUP A LHD RALLY INTERIOR (NO SPARE WHEEL — PERFORMANCE OPTIMIZED)
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.04, 1.72), mats.interiorSteel, [0, 0.28, -0.04], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.04, 0.72), mats.interiorSteel, [0, 0.28, -1.25], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.20, 0.13, 2.38), mats.interiorSteel, [0, 0.35, -0.38], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.58, 0.04), mats.wheelWell, [0, 0.56, 0.84], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.40, 0.04), mats.wheelWell, [0, 0.48, -1.620], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.22, 0.24, 0.04), mats.wheelWell, [0, 0.79, -1.620], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.20, 0.035, 0.42), mats.carbonTray, [0, 0.89, -1.40], [0, 0, 0], false);

  // Inboard rear shock towers strictly inside wheelhouse walls (|x| <= 0.465) over zRear = -1.295
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.11, 0.38, 0.36), mats.interiorSteel, [side * 0.41, 0.49, -1.29], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.055, 0.065, 0.036, 12), mats.alloy, [side * 0.41, 0.69, -1.29], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.016, 0.016, 0.05, 8), mats.caliper, [side * 0.41, 0.71, -1.29], [0, 0, 0], false);
  });

  // LHD Works Ralliart Dashboard, Digital Cluster & Steering Wheel (driver at +0.34 = LHD left side!)
  addMesh(chassisGroup, new THREE.BoxGeometry(1.34, 0.19, 0.32), mats.trim, [0, 0.74, 0.64], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.32, 0.075, 0.14), mats.carbonTray, [0.34, 0.85, 0.58], [0, 0, 0], false);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.24, 10), mats.trim);
  col.rotation.x = Math.PI / 2 + 0.18;
  col.position.set(0.34, 0.76, 0.46);
  chassisGroup.add(col);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 10, 20), mats.trim);
  steerWheel.position.set(0.34, 0.78, 0.34);
  steerWheel.rotation.x = 0.22;
  chassisGroup.add(steerWheel);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.025, 0.04, 0.025), mats.harness, [0.34, 0.92, 0.37], [0.22, 0, 0], false);
  makeStrut(new THREE.Vector3(-0.04, 0.41, 0.28), new THREE.Vector3(-0.04, 0.70, 0.22), 0.009, 0.011, mats.alloy);
  makeStrut(new THREE.Vector3(0.04, 0.41, 0.36), new THREE.Vector3(0.04, 0.74, 0.34), 0.009, 0.011, mats.alloy);

  // Twin Recaro Bucket Seats with Red Sabelt 4-Point Harnesses
  [-0.34, 0.34].forEach((sx) => {
    const seatGrp = new THREE.Group();
    seatGrp.position.set(sx, 0.33, 0.02);
    addMesh(seatGrp, new THREE.BoxGeometry(0.42, 0.09, 0.44), mats.seat, [0, 0.06, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.42, 0.66, 0.09), mats.seat, [0, 0.39, -0.17], [-0.20, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.20, 0.36), mats.seat, [-0.18, 0.14, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.20, 0.36), mats.seat, [0.18, 0.14, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.48, 0.17), mats.seat, [-0.19, 0.39, -0.11], [-0.20, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.48, 0.17), mats.seat, [0.19, 0.39, -0.11], [-0.20, 0, 0]);
    [-0.085, 0.085].forEach((hx) => {
      makeStrut(new THREE.Vector3(hx, 0.56, -0.15), new THREE.Vector3(hx, 0.41, -0.26), 0.016, 0.016, mats.harness);
    });
    chassisGroup.add(seatGrp);
  });

  // Weld-In White/Silver Ralliart FIA Roll Cage (with Rear Stays, X-Brace & Diagonal Bar)
  const rTube = 0.020;
  const mTL = new THREE.Vector3(-0.52, 1.31, -0.36);
  const mTR = new THREE.Vector3(0.52, 1.31, -0.36);
  const mBL = new THREE.Vector3(-0.57, 0.30, -0.32);
  const mBR = new THREE.Vector3(0.57, 0.30, -0.32);
  const rSL = new THREE.Vector3(-0.41, 0.69, -1.29);
  const rSR = new THREE.Vector3(0.41, 0.69, -1.29);
  const fTL = new THREE.Vector3(-0.51, 1.29, 0.18);
  const fTR = new THREE.Vector3(0.51, 1.29, 0.18);
  const fML = new THREE.Vector3(-0.59, 0.81, 0.78);
  const fMR = new THREE.Vector3(0.59, 0.81, 0.78);
  const fBL = new THREE.Vector3(-0.59, 0.30, 0.78);
  const fBR = new THREE.Vector3(0.59, 0.30, 0.78);

  makeStrut(mBL, mTL, rTube, rTube, mats.rollCage);
  makeStrut(mBR, mTR, rTube, rTube, mats.rollCage);
  makeStrut(mTL, mTR, rTube, rTube, mats.rollCage);
  makeStrut(new THREE.Vector3(-0.57, 0.76, -0.26), new THREE.Vector3(0.57, 0.76, -0.26), 0.017, 0.017, mats.rollCage);
  makeStrut(mTL, rSL, rTube, rTube, mats.rollCage);
  makeStrut(mTR, rSR, rTube, rTube, mats.rollCage);
  makeStrut(mTL.clone().lerp(mBL, 0.08), rSR, 0.016, 0.016, mats.rollCage);
  makeStrut(mTR.clone().lerp(mBR, 0.08), rSL, 0.016, 0.016, mats.rollCage);
  makeStrut(mTL, fTL, rTube, rTube, mats.rollCage);
  makeStrut(mTR, fTR, rTube, rTube, mats.rollCage);
  makeStrut(fTL, fTR, rTube, rTube, mats.rollCage);
  makeStrut(fTL, fML, rTube, rTube, mats.rollCage);
  makeStrut(fTR, fMR, rTube, rTube, mats.rollCage);
  makeStrut(fML, fBL, rTube, rTube, mats.rollCage);
  makeStrut(fMR, fBR, rTube, rTube, mats.rollCage);
  makeStrut(fML.clone().lerp(fBL, 0.30), mBL.clone().lerp(mTL, 0.14), 0.016, 0.016, mats.rollCage);
  makeStrut(fMR.clone().lerp(fBR, 0.30), mBR.clone().lerp(mTR, 0.14), 0.016, 0.016, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. RE-SCULPTED 3D FRONT END (RECESSED BONNET VENT, OPEN GRILLE, CRYSTAL
  //    HEADLIGHTS & TRUE 3D RECESSED EVO VI WRC FRONT BUMPER) + REAR DETAILS
  // -----------------------------------------------------------------------
  // 1. Recessed Trapezoidal Evo VI Bonnet Heat-Extractor Louvers & Asymmetric Intake
  const ventCenterZ = 1.62;
  const mainVent = new THREE.Group();
  mainVent.position.set(0, getBonnetY(0, ventCenterZ, false) - 0.013, ventCenterZ);
  mainVent.rotation.x = getBonnetSlopeX(0, ventCenterZ);

  // Deep dark radiator backing plate seated cleanly inside the sculpted bonnet depression
  const ventShape = new THREE.Shape();
  ventShape.moveTo(-0.315, -0.175);
  ventShape.lineTo( 0.315, -0.175);
  ventShape.lineTo( 0.235,  0.175);
  ventShape.lineTo(-0.235,  0.175);
  ventShape.closePath();
  const ventBackGeo = new THREE.ExtrudeGeometry(ventShape, { depth: 0.008, bevelEnabled: false });
  ventBackGeo.rotateX(Math.PI / 2);
  addMesh(mainVent, ventBackGeo, mats.grilleMesh, [0, 0.002, 0], [0, 0, 0], false);

  // Four crisp angled brushed-aluminum Evo VI louver blades + slender center spine
  [-0.125, -0.042, 0.042, 0.125].forEach((lz, i) => {
    const wSl = THREE.MathUtils.lerp(0.57, 0.45, i / 3);
    addMesh(mainVent, new THREE.BoxGeometry(wSl, 0.007, 0.036), mats.alloy, [0, 0.010, lz], [-0.24, 0, 0], false);
  });
  addMesh(mainVent, new THREE.BoxGeometry(0.016, 0.014, 0.33), mats.trim, [0, 0.010, 0], [0, 0, 0], false);
  chassisGroup.add(mainVent);

  // Asymmetric secondary cam-belt/turbo intake vent hugging the -X bonnet shoulder
  const secZ = 1.60, secX = -0.475;
  const secVent = new THREE.Group();
  secVent.position.set(secX, getBonnetY(secX, secZ, false) + 0.003, secZ);
  secVent.rotation.set(getBonnetSlopeX(secX, secZ), 0, getBonnetRollZ(secX, secZ));
  addMesh(secVent, new THREE.BoxGeometry(0.165, 0.014, 0.22), mats.bodySolid, [0, 0, 0]);
  addMesh(secVent, new THREE.BoxGeometry(0.125, 0.018, 0.165), mats.grilleMesh, [0, 0.002, 0], [0, 0, 0], false);
  chassisGroup.add(secVent);

  // Quick-release bonnet hood pins hugging curved front hood corners
  [-0.55, 0.55].forEach((px) => {
    const pz = 1.94;
    const py = getBonnetY(px, pz, true) + 0.004;
    const sx = getBonnetSlopeX(px, pz);
    const rz = getBonnetRollZ(px, pz);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.015, 0.017, 0.006, 12), mats.alloy, [px, py, pz], [sx, 0, rz], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.0045, 0.0045, 0.013, 8), mats.chrome, [px, py + 0.004, pz], [sx, 0, rz], false);
  });

  const frontSlopeAngle = Math.atan2(2.075 - 2.035, 0.724 - 0.598); // ~17.6° sleek CP9A nose rake

  // Contoured surface-offset patch builder (samples exact curved fascia surface — used by front & rear)
  function buildContouredPatch(xMin, xMax, yMin, yMax, zFn, offset, mat, isFront = true, segX = 8, segY = 4) {
    const pos = [], uvs = [], idx = [];
    const dir = isFront ? 1 : -1;
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE.MathUtils.lerp(yMin, yMax, v);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const x = THREE.MathUtils.lerp(xMin, xMax, u);
        const z = zFn(x, y) + dir * offset;
        pos.push(x, y, z);
        uvs.push(isFront ? u : 1 - u, v);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix, b = a + 1;
        const c = (iy + 1) * stride + ix + 1, d = (iy + 1) * stride + ix;
        if (isFront) idx.push(a, b, d, b, c, d);
        else idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Contoured trapezoidal patch builder (used by angled CP9A taillights & fascia details)
  function buildTrapezoidPatch(xBotMin, xBotMax, xTopMin, xTopMax, yMin, yMax, zFn, offset, mat, isFront = true, segX = 8, segY = 4) {
    const pos = [], uvs = [], idx = [];
    const dir = isFront ? 1 : -1;
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE.MathUtils.lerp(yMin, yMax, v);
      const xL = THREE.MathUtils.lerp(xBotMin, xTopMin, v);
      const xR = THREE.MathUtils.lerp(xBotMax, xTopMax, v);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const x = THREE.MathUtils.lerp(xL, xR, u);
        const z = zFn(x, y) + dir * offset;
        pos.push(x, y, z);
        uvs.push(isFront ? u : 1 - u, v);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix, b = a + 1;
        const c = (iy + 1) * stride + ix + 1, d = (iy + 1) * stride + ix;
        if (isFront) idx.push(a, b, d, b, c, d);
        else idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Slope-exact extruded 3D bezel strip / solid block from zFn(x,y)+offBack to +offFront
  function buildSolidFasciaBox(xMin, xMax, yMin, yMax, zFn, offBack, offFront, mat, isFront = true) {
    const dir = isFront ? 1 : -1;
    const zBL_b = zFn(xMin, yMin) + dir * offBack,  zBR_b = zFn(xMax, yMin) + dir * offBack;
    const zTL_b = zFn(xMin, yMax) + dir * offBack,  zTR_b = zFn(xMax, yMax) + dir * offBack;
    const zBL_f = zFn(xMin, yMin) + dir * offFront, zBR_f = zFn(xMax, yMin) + dir * offFront;
    const zTL_f = zFn(xMin, yMax) + dir * offFront, zTR_f = zFn(xMax, yMax) + dir * offFront;

    const verts = new Float32Array([
      xMin, yMin, zBL_b,  xMax, yMin, zBR_b,  xMax, yMax, zTR_b,  xMin, yMax, zTL_b,
      xMin, yMin, zBL_f,  xMax, yMin, zBR_f,  xMax, yMax, zTR_f,  xMin, yMax, zTL_f
    ]);
    const idx = isFront
      ? [4,5,6, 4,6,7,  7,6,2, 7,2,3,  0,1,5, 0,5,4,  0,4,7, 0,7,3,  5,1,2, 5,2,6]
      : [4,6,5, 4,7,6,  7,2,6, 7,3,2,  0,5,1, 0,4,5,  0,7,4, 0,3,7,  5,2,1, 5,6,2];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Slope-exact 4-sided 3D bezel perimeter frame
  function buildSolidFrame(xMin, xMax, yMin, yMax, zFn, tX, tY, offBack, offFront, mat, isFront = true) {
    buildSolidFasciaBox(xMin - tX, xMax + tX, yMax, yMax + tY, zFn, offBack, offFront, mat, isFront);
    buildSolidFasciaBox(xMin - tX, xMax + tX, yMin - tY, yMin, zFn, offBack, offFront, mat, isFront);
    buildSolidFasciaBox(xMin - tX, xMin, yMin, yMax, zFn, offBack, offFront, mat, isFront);
    buildSolidFasciaBox(xMax, xMax + tX, yMin, yMax, zFn, offBack, offFront, mat, isFront);
  }

  // Fender-hugging wrap-around side corner lens patch meeting the curved front/rear seam cleanly
  function buildSideCornerWrap(side, yMin, yMax, wrapLen, zEdgeFn, isFront, offset, mat, segZ = 5, segY = 3) {
    const pos = [], uvs = [], idx = [];
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE.MathUtils.lerp(yMin, yMax, v);
      const zSeam = zEdgeFn(side * halfWidth, y) + (isFront ? offset : -offset);
      const zInner = isFront ? zSeam - wrapLen : zSeam + wrapLen;
      const zStart = isFront ? zInner : zSeam;
      const zEnd   = isFront ? zSeam  : zInner;
      for (let iz = 0; iz <= segZ; iz++) {
        const u = iz / segZ;
        const z = THREE.MathUtils.lerp(zStart, zEnd, u);
        const zClamp = THREE.MathUtils.clamp(z, -halfLength, halfLength);
        const x = side * (getSideX(zClamp, y) + offset);
        pos.push(x, y, z);
        uvs.push(u, v);
      }
    }
    const stride = segZ + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let iz = 0; iz < segZ; iz++) {
        const a = iy * stride + iz, b = a + 1;
        const c = (iy + 1) * stride + iz + 1, d = (iy + 1) * stride + iz;
        if (side > 0) idx.push(a, d, b, b, d, c);
        else idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // --- TRUE 3D RECESSED FRONT-END MANIFOLD BUILDERS (ZERO STICKERS, ZERO GAPS) ---
  // Curved upper-fascia strip whose top/bottom edges follow exact hood crown & bumper shelf
  function buildUpperFasciaPatch(xBotL, xBotR, xTopL, xTopR, yBotFn, yTopFn, zOffset, mat, segX = 6, segY = 3, castShadow = true) {
    const pos = [], uvs = [], idx = [];
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const xB = THREE.MathUtils.lerp(xBotL, xBotR, u);
        const xT = THREE.MathUtils.lerp(xTopL, xTopR, u);
        const x = THREE.MathUtils.lerp(xB, xT, v);
        const y = THREE.MathUtils.lerp(yBotFn(x), yTopFn(x), v);
        const z = getFrontNoseZ(x, y) + zOffset;
        pos.push(x, y, z);
        uvs.push(u, v);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix, b = a + 1;
        const c = (iy + 1) * stride + ix + 1, d = (iy + 1) * stride + ix;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], castShadow);
  }

  // 4-walled inward 3D tunnel connecting a front opening (zOffset=0) to its recessed back (zOffset=-depth)
  function buildRecessedTunnel(xBotL, xBotR, xTopL, xTopR, yBotFn, yTopFn, depth, mat, segX = 8, segY = 3) {
    const pos = [], idx = [];
    const addStrip = (ptsBack, ptsFront, flip) => {
      const base = pos.length / 3;
      const n = ptsBack.length;
      for (let i = 0; i < n; i++) pos.push(ptsBack[i][0], ptsBack[i][1], ptsBack[i][2]);
      for (let i = 0; i < n; i++) pos.push(ptsFront[i][0], ptsFront[i][1], ptsFront[i][2]);
      for (let i = 0; i < n - 1; i++) {
        const a = base + i, b = a + 1, d = base + n + i, c = d + 1;
        if (flip) idx.push(a, d, b, b, d, c);
        else idx.push(a, b, d, b, c, d);
      }
    };

    const botB = [], botF = [], topB = [], topF = [];
    for (let i = 0; i <= segX; i++) {
      const u = i / segX;
      const xb = THREE.MathUtils.lerp(xBotL, xBotR, u);
      const yb = yBotFn(xb), zb = getFrontNoseZ(xb, yb);
      botB.push([xb, yb, zb - depth]); botF.push([xb, yb, zb]);
      const xt = THREE.MathUtils.lerp(xTopL, xTopR, u);
      const yt = yTopFn(xt), zt = getFrontNoseZ(xt, yt);
      topB.push([xt, yt, zt - depth]); topF.push([xt, yt, zt]);
    }
    const leftB = [], leftF = [], rightB = [], rightF = [];
    for (let j = 0; j <= segY; j++) {
      const v = j / segY;
      const xl = THREE.MathUtils.lerp(xBotL, xTopL, v);
      const yl = THREE.MathUtils.lerp(yBotFn(xl), yTopFn(xl), v);
      const zl = getFrontNoseZ(xl, yl);
      leftB.push([xl, yl, zl - depth]); leftF.push([xl, yl, zl]);
      const xr = THREE.MathUtils.lerp(xBotR, xTopR, v);
      const yr = THREE.MathUtils.lerp(yBotFn(xr), yTopFn(xr), v);
      const zr = getFrontNoseZ(xr, yr);
      rightB.push([xr, yr, zr - depth]); rightF.push([xr, yr, zr]);
    }

    addStrip(botB, botF, true);    // Floor (+Y normal)
    addStrip(topB, topF, false);   // Ceiling (-Y normal)
    addStrip(leftB, leftF, false); // Left wall (+X normal)
    addStrip(rightB, rightF, true);// Right wall (-X normal)

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Watertight front bumper panel builder sharing exact sideRows Y-stops at outer edges
  function buildBumperStrip(xMinFn, xMaxFn, yStops, zOffset, mat, segX = 6, castShadow = true) {
    const pos = [], uvs = [], idx = [];
    const ny = yStops.length - 1;
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      const y = yStops[iy];
      const xL = xMinFn(y), xR = xMaxFn(y);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const x = THREE.MathUtils.lerp(xL, xR, u);
        const z = getFrontNoseZ(x, y) + zOffset;
        pos.push(x, y, z);
        uvs.push(u, v);
      }
    }
    const stride = segX + 1;
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * stride + ix, b = a + 1;
        const c = (iy + 1) * stride + ix + 1, d = (iy + 1) * stride + ix;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], castShadow);
  }

  // 2. TRUE 3D RECESSED EVO VI INVERTED-TRAPEZOID FRONT GRILLE & FLOATING MITSUBISHI EMBLEM
  const yShelf = 0.598;
  const yGrilleBot = 0.608;
  const yGrilleTopFn = (x) => getFrontTopY(x) - 0.012;
  const yLampBot = 0.604;
  const yLampTopFn = (x) => getFrontTopY(x) - 0.010;

  // Flush curved Passion Red grille top brow, lower sill & angled side cheeks (zero blocky unibrow!)
  buildUpperFasciaPatch(-0.295, 0.295, -0.295, 0.295, yGrilleTopFn, getFrontTopY, 0.0, mats.bodySolid, 8, 2);
  buildUpperFasciaPatch(-0.228, 0.228, -0.228, 0.228, () => yShelf, () => yGrilleBot, 0.0, mats.bodySolid, 6, 1);
  // Angled Passion Red cheeks between inverted-trapezoid grille and crystal headlights
  buildUpperFasciaPatch(-0.282, -0.228, -0.340, -0.295, () => yShelf, getFrontTopY, 0.0, mats.bodySolid, 2, 3);
  buildUpperFasciaPatch( 0.228,  0.282,  0.295,  0.340, () => yShelf, getFrontTopY, 0.0, mats.bodySolid, 2, 3);

  // Genuine 44mm deep recessed grille cavity + dark diamond radiator mesh + floating red 3-Diamonds
  buildRecessedTunnel(-0.228, 0.228, -0.295, 0.295, () => yGrilleBot, yGrilleTopFn, 0.044, mats.trim, 8, 3);
  buildUpperFasciaPatch(-0.228, 0.228, -0.295, 0.295, () => yGrilleBot, yGrilleTopFn, -0.042, mats.grilleMesh, 8, 3, false);
  // Subtle center dark emblem mount strut + crisp red Mitsubishi Three-Diamond emblem floating in opening
  buildSolidFasciaBox(-0.040, 0.040, 0.642, 0.696, getFrontNoseZ, -0.042, -0.012, mats.trim, true);
  buildContouredPatch(-0.046, 0.046, 0.634, 0.706, getFrontNoseZ, -0.008,
    new THREE.MeshStandardMaterial({ map: tex.badgeTex, transparent: true, alphaTest: 0.2, roughness: 0.25, metalness: 0.30 }), true, 4, 2);

  // 3. TRUE 3D RECESSED CP9A CRYSTAL HEADLIGHTS & FLUSH WRAP-AROUND AMBER CORNER LAMPS
  const xBotCornerOut = getSideX(2.075, yShelf);
  const xTopCornerOut = getSideX(2.035, 0.724);

  [-1, 1].forEach((side) => {
    const orderX = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    const [hbIn, hbOut] = orderX(0.282, 0.648);
    const [htIn, htOut] = orderX(0.340, 0.654);

    // Flush Passion Red brow above & thin sill below each crystal headlight pocket
    buildUpperFasciaPatch(hbIn, hbOut, htIn, htOut, yLampTopFn, getFrontTopY, 0.0, mats.bodySolid, 6, 1);
    buildUpperFasciaPatch(hbIn, hbOut, hbIn, hbOut, () => yShelf, () => yLampBot, 0.0, mats.bodySolid, 6, 1);

    // Genuine 36mm deep recessed headlight pocket with dark housing walls & curved bright chrome bowl
    buildRecessedTunnel(hbIn, hbOut, htIn, htOut, () => yLampBot, yLampTopFn, 0.036, mats.trim, 6, 3);
    buildUpperFasciaPatch(hbIn, hbOut, htIn, htOut, () => yLampBot, yLampTopFn, -0.034, mats.chrome, 6, 3, false);

    // Vertical chrome reflector divider separating outer main crystal beam from inner high beam
    const xDiv = side * 0.482;
    buildSolidFasciaBox(xDiv - 0.004, xDiv + 0.004, yLampBot + 0.004, yLampTopFn(xDiv) - 0.004, getFrontNoseZ, -0.034, -0.012, mats.alloy, true);

    // Dual crystal circular optics seated deeply inside the recessed headlight housing
    const optics = [
      { x: side * 0.562, rRing: 0.041, rBulb: 0.029 }, // outer main crystal reflector
      { x: side * 0.404, rRing: 0.032, rBulb: 0.022 }  // inner high-beam reflector
    ];
    optics.forEach(({ x, rRing, rBulb }) => {
      const yC = 0.664;
      const zOptic = getFrontNoseZ(x, yC) - 0.022;
      const yawY = getFrontYawY(x, yC);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rRing, 0.0042, 8, 20), mats.alloy);
      ring.position.set(x, yC, zOptic);
      ring.rotation.set(-frontSlopeAngle, yawY, 0, 'YXZ');
      chassisGroup.add(ring);

      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(rBulb, rBulb * 1.15, 0.010, 16), mats.headlight);
      bulb.rotation.set(Math.PI / 2 - frontSlopeAngle, yawY, 0, 'YXZ');
      bulb.position.set(x, yC, zOptic);
      chassisGroup.add(bulb);
    });

    // Flush clear polycarbonate crystal lens sealing the headlight pocket cleanly
    buildUpperFasciaPatch(hbIn, hbOut, htIn, htOut, () => yLampBot, yLampTopFn, 0.002, mats.lensGlass, 8, 3, false);

    // Flush outer amber Evo VI corner lamp meeting the front fender seam with ZERO gap
    const [cbIn, cbOut] = orderX(0.648, xBotCornerOut);
    const [ctIn, ctOut] = orderX(0.654, xTopCornerOut);
    buildUpperFasciaPatch(cbIn, cbOut, ctIn, ctOut, yLampTopFn, getFrontTopY, 0.0, mats.bodySolid, 3, 1);
    buildUpperFasciaPatch(cbIn, cbOut, cbIn, cbOut, () => yShelf, () => yLampBot, 0.0, mats.bodySolid, 3, 1);
    buildRecessedTunnel(cbIn, cbOut, ctIn, ctOut, () => yLampBot, yLampTopFn, 0.014, mats.trim, 3, 2);
    buildUpperFasciaPatch(cbIn, cbOut, ctIn, ctOut, () => yLampBot, yLampTopFn, 0.002, mats.amber, 4, 3, false);
    buildSideCornerWrap(side, yLampBot, 0.714, 0.165, getFrontNoseZ, true, 0.004, mats.amber, 5, 3);
  });

  // 4. TRUE 3D RECESSED EVO VI WRC FRONT BUMPER (SHARES EXACT sideRows = 8 CORNER STOPS!)
  const bStops = makeLinearStops(getBottomY(halfLength), getBeltY(halfLength), sideRows); // 9 stops: i=0..8
  const bLowerStops = bStops.slice(0, 3); // 0.178, 0.2235, 0.269
  const bMidStops   = bStops.slice(2, 8); // 0.269, 0.3145, 0.360, 0.4055, 0.451, 0.4965
  const bUpperStops = bStops.slice(7, 9); // 0.4965, 0.542
  const hwFront = (y) => getSideX(halfLength, y);

  // (a) Continuous smooth curved Upper Bumper Bar (0.4965..0.542) & Lower Chin Beam (0.178..0.269)
  buildBumperStrip((y) => -hwFront(y), hwFront, bUpperStops, 0.0, mats.bodySolid, 16);
  buildBumperStrip((y) => -hwFront(y), hwFront, bLowerStops, 0.0, mats.bodySolid, 16);

  // (b) Mid Bumper Zone (0.269..0.4965): Flush Outer Cheeks, Tapered Pillars & REAL 3D Recessed Openings
  // Left & Right outer cheeks connecting cleanly to side body skin
  buildBumperStrip((y) => -hwFront(y), () => -0.525, bMidStops, 0.0, mats.bodySolid, 5);
  buildBumperStrip(() => 0.525, hwFront, bMidStops, 0.0, mats.bodySolid, 5);
  // Flush sculpted vertical Passion Red pillars framing the intercooler mouth
  buildBumperStrip(() => -0.405, () => -0.335, bMidStops, 0.0, mats.bodySolid, 2);
  buildBumperStrip(() =>  0.335, () =>  0.405, bMidStops, 0.0, mats.bodySolid, 2);

  // Central Intercooler Mouth (-0.335..+0.335): REAL 68mm deep recessed duct + intercooler core!
  const yMidBot = bStops[2], yMidTop = bStops[7];
  buildRecessedTunnel(-0.335, 0.335, -0.335, 0.335, () => yMidBot, () => yMidTop, 0.068, mats.bodySolid, 8, 3);
  buildBumperStrip(() => -0.335, () => 0.335, bMidStops, -0.064, mats.intercooler, 8, false);

  // Asymmetric Oil-Cooler Duct (-0.525..-0.405 on -X side): REAL 55mm deep recessed duct + dark mesh!
  buildRecessedTunnel(-0.525, -0.405, -0.525, -0.405, () => yMidBot, () => yMidTop, 0.055, mats.bodySolid, 4, 3);
  buildBumperStrip(() => -0.525, () => -0.405, bMidStops, -0.052, mats.grilleMesh, 4, false);

  // Right-Side Brake-Cooling Duct (+0.405..+0.525 on +X side): solid lower/upper body + 45mm recessed slot!
  buildBumperStrip(() => 0.405, () => 0.525, bStops.slice(2, 5), 0.0, mats.bodySolid, 3);
  buildBumperStrip(() => 0.405, () => 0.525, bStops.slice(6, 8), 0.0, mats.bodySolid, 3);
  buildRecessedTunnel(0.405, 0.525, 0.405, 0.525, () => bStops[4], () => bStops[6], 0.045, mats.trim, 3, 2);
  buildBumperStrip(() => 0.405, () => 0.525, bStops.slice(4, 7), -0.042, mats.grilleMesh, 3, false);

  // Centered S2 TMR Front Plate on upper bumper bar + centered MICHELIN badge on lower chin beam
  const michelinMat = new THREE.MeshStandardMaterial({ map: tex.michelinTex, roughness: 0.38 });
  buildContouredPatch(-0.142, 0.142, 0.500, 0.556, getFrontNoseZ, 0.008,
    new THREE.MeshStandardMaterial({ map: tex.frontPlateTex, roughness: 0.35 }), true, 5, 2);
  buildContouredPatch(-0.175, 0.175, 0.212, 0.252, getFrontNoseZ, 0.006, michelinMat, true, 5, 2);

  // Iconic Evo VI WRC Outboard Round Red RALLIART Fog Pods seamlessly integrated into the curved cheeks
  const fogCoverMat = new THREE.MeshStandardMaterial({ map: tex.fogCoverTex, roughness: 0.28, metalness: 0.22 });
  [-1, 1].forEach((side) => {
    const fx = side * 0.652;
    const fy = 0.368;
    const fz = getFrontNoseZ(fx, fy);
    const fYaw = getFrontYawY(fx, fy);
    const fogGrp = new THREE.Group();
    fogGrp.position.set(fx, fy, fz);
    fogGrp.rotation.y = fYaw;

    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.106, 0.026, 24), mats.bodySolid);
    housing.rotation.x = Math.PI / 2;
    housing.position.z = -0.002;
    fogGrp.add(housing);

    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.020, 24), mats.trim);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.z = 0.007;
    fogGrp.add(bezel);

    const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.081, 0.083, 0.014, 24), fogCoverMat);
    cover.rotation.x = Math.PI / 2;
    cover.position.z = 0.014;
    fogGrp.add(cover);
    chassisGroup.add(fogGrp);

    // Outer bumper corner MICHELIN decal sitting cleanly above each fog pod
    const [mIn, mOut] = side > 0 ? [0.680, 0.778] : [-0.778, -0.680];
    buildContouredPatch(mIn, mOut, 0.456, 0.490, getFrontNoseZ, 0.006, michelinMat, true, 3, 2);
  });

  // Authentic Evo VI Bulldog Lower Chin Splitter: arched center + subtle dropped outer corner aero pods
  (function buildCurvedChinLip() {
    const seg = 18;
    const pos = [], idx = [];
    const hw = getSideX(halfLength, 0.178);
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const x = s * hw;
      const absS = Math.abs(s);
      const cornerDrop = absS > 0.46 ? 0.018 * Math.sin(((absS - 0.46) / 0.54) * Math.PI * 0.5) : 0.0;
      const yBot = 0.186 - cornerDrop;
      const yTop = 0.214 - cornerDrop * 0.30;
      const lipOut = 0.018 + 0.008 * Math.pow(absS, 1.4);
      const zF = getFrontNoseZ(x, 0.178) + lipOut;
      const zB = halfLength - 0.15;
      pos.push(x, yBot, zB, x, yBot, zF, x, yTop, zF);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 3, b = (i + 1) * 3;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
      idx.push(a + 1, a + 2, b + 1, b + 1, a + 2, b + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid, [0, 0, 0], [0, 0, 0], true);
  })();
  addMesh(chassisGroup, new THREE.BoxGeometry(0.92, 0.024, 0.56), mats.alloy, [0, 0.176, 1.88], [-0.13, 0, 0]);
  const towEye = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 16), mats.caliper);
  towEye.position.set(0.30, 0.256, getFrontNoseZ(0.30, 0.256) + 0.014);
  towEye.rotation.x = Math.PI / 2;
  chassisGroup.add(towEye);

  // 5. Authentic 1999 CP9A Evo VI Angled Trapezoidal Taillights, S2 TMR Plate & White TOMMI Rear Bumper
  // Yellow S2 TMR plate + MICHELIN boot badge centered cleanly between the angled taillights
  buildContouredPatch(-0.195, 0.195, 0.672, 0.770, getRearTailZ, 0.010,
    new THREE.MeshStandardMaterial({ map: tex.rearPlateTex, roughness: 0.35 }), false, 6, 2);
  buildContouredPatch(-0.185, 0.185, 0.800, 0.850, getRearTailZ, 0.010,
    new THREE.MeshStandardMaterial({ map: tex.michelinTex, roughness: 0.38 }), false, 5, 2);

  // White TOMMI rear bumper fascia band (matches rear view blueprint!)
  buildContouredPatch(-0.770, 0.770, 0.340, 0.542, getRearTailZ, 0.007,
    new THREE.MeshStandardMaterial({ map: tex.rearBumperTex, roughness: 0.28, metalness: 0.14 }), false, 14, 3);
  buildContouredPatch(-0.62, 0.62, 0.546, 0.574, getRearTailZ, 0.006, mats.trim, false, 10, 2);

  // Iconic CP9A Angled Trapezoidal / Triangular Taillight Clusters (slanting inward toward C-pillars!)
  [-1, 1].forEach((side) => {
    const orderX = (a, b) => (side > 0 ? [a, b] : [-b, -a]);

    // Dark outer gasket outline (slightly proud perimeter behind lenses)
    const [bgIn, bgOut] = orderX(0.305, 0.758);
    const [tgIn, tgOut] = orderX(0.452, 0.635);
    buildTrapezoidPatch(bgIn, bgOut, tgIn, tgOut, 0.622, 0.882, getRearTailZ, 0.004, mats.trim, false, 6, 4);

    // Lower wide crimson tail/brake wedge (y = 0.628..0.728)
    const [b1In, b1Out] = orderX(0.312, 0.750);
    const [m1In, m1Out] = orderX(0.368, 0.704);
    buildTrapezoidPatch(b1In, b1Out, m1In, m1Out, 0.628, 0.728, getRearTailZ, 0.010, mats.taillightRed, false, 6, 2);

    // Mid band (y = 0.732..0.788): Inner Red + Outer White Reverse Lamp
    const [m2In, m2Out] = orderX(0.370, 0.702);
    const [u1In, u1Out] = orderX(0.404, 0.674);
    const [mrIn, mrOut] = orderX(0.370, 0.498);
    const [urIn, urOut] = orderX(0.404, 0.515);
    const [mwIn, mwOut] = orderX(0.504, 0.702);
    const [uwIn, uwOut] = orderX(0.521, 0.674);
    buildTrapezoidPatch(mrIn, mrOut, urIn, urOut, 0.732, 0.788, getRearTailZ, 0.010, mats.taillightRed, false, 4, 2);
    buildTrapezoidPatch(mwIn, mwOut, uwIn, uwOut, 0.732, 0.788, getRearTailZ, 0.010, mats.reverseWhite, false, 4, 2);

    // Upper angled Amber Turn Signal triangle/trapezoid (y = 0.792..0.876)
    const [u2In, u2Out] = orderX(0.406, 0.672);
    const [t2In, t2Out] = orderX(0.456, 0.630);
    buildTrapezoidPatch(u2In, u2Out, t2In, t2Out, 0.792, 0.876, getRearTailZ, 0.010, mats.amber, false, 5, 2);

    // Wrap-around rear quarter corner return lenses
    buildSideCornerWrap(side, 0.768, 0.855, 0.140, getRearTailZ, false, 0.009, mats.amber, 5, 2);
    buildSideCornerWrap(side, 0.632, 0.764, 0.145, getRearTailZ, false, 0.009, mats.taillightRed, 5, 2);
  });

  // Left-side Stainless Rally Exhaust Tip (+X = left in rear view, matches blueprint!)
  const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.30 });
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.050, 0.28, 14), exhaustMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.rotation.z = -0.06;
  exhaust.position.set(0.48, 0.293, getRearTailZ(0.48, 0.293) + 0.10);
  exhaust.castShadow = true;
  exhaust.name = 'exhaustTip';
  const exhaustBore = new THREE.Mesh(
    new THREE.CircleGeometry(0.034, 14),
    new THREE.MeshStandardMaterial({ color: 0x0f1318, roughness: 0.92, metalness: 0.05 })
  );
  exhaustBore.rotation.x = Math.PI / 2;
  exhaustBore.position.y = -0.141;
  exhaust.add(exhaustBore);
  chassisGroup.add(exhaust);

  // 6. Authentic 1999 Evo VI Bi-Plane Rear Wing (Compact Roof-Aligned Span, Arched Lower Deck & Swept Endplates)
  const wingBiplane = new THREE.Group();
  wingBiplane.name = 'wingBiplane';
  wingBiplane.position.set(0, 0.922, -1.94);

  // Sharply swept-back tapered side endplate profile in YZ plane (matches Tamiya 24220 side profile!)
  const endplateShape = new THREE.Shape();
  endplateShape.moveTo(-0.12, 0.0);
  endplateShape.lineTo( 0.26, 0.0);
  endplateShape.lineTo( 0.02, 0.275);
  endplateShape.lineTo(-0.14, 0.275);
  endplateShape.closePath();
  const endplateGeo = new THREE.ExtrudeGeometry(endplateShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2
  });
  endplateGeo.rotateY(-Math.PI / 2);
  endplateGeo.translate(0.016, 0, 0);

  // Endplates positioned at x = ±0.625m (aligned cleanly with roofline / C-pillar width!)
  [-0.625, 0.625].forEach((wx) => {
    addMesh(wingBiplane, endplateGeo, mats.bodySolid, [wx, 0, 0]);
    // Small white square Mitsubishi badge on outer face of endplate (visible in side blueprint!)
    addMesh(wingBiplane, new THREE.BoxGeometry(0.038, 0.072, 0.072), mats.ralliartWhite, [wx, 0.165, -0.04], [0, 0, 0], false);
  });

  // Signature Evo VI Arched Lower Deck Wing Plane (curves upward subtly in the center!)
  (function buildArchedLowerBlade() {
    const seg = 16;
    const pos = [], idx = [];
    const zFrontB = 0.14, zBackB = -0.04;
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const x = s * 0.625;
      const archY = 0.055 + 0.052 * Math.cos(s * Math.PI * 0.5);
      // Top front, top back, bottom back, bottom front
      pos.push(
        x, archY + 0.024, zFrontB,
        x, archY + 0.032, zBackB,
        x, archY,         zBackB,
        x, archY - 0.006, zFrontB
      );
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1);         // top
      idx.push(a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); // back
      idx.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3); // bottom
      idx.push(a + 3, b + 3, a, b + 3, b, a);         // front
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(wingBiplane, geo, mats.bodySolid, [0, 0, 0], [0, 0, 0], true);
  })();

  // Upper adjustable silver-white / red aluminum airfoil spanning cleanly between endplates
  addMesh(wingBiplane, new THREE.BoxGeometry(1.24, 0.024, 0.155), mats.ralliartWhite, [0, 0.252, -0.060], [0.14, 0, 0]);
  addMesh(wingBiplane, new THREE.BoxGeometry(1.24, 0.012, 0.020), mats.bodySolid, [0, 0.264, -0.135]);
  chassisGroup.add(wingBiplane);

  // Optional Group A Single-Plane Wing
  const wingLow = new THREE.Group();
  wingLow.name = 'wingLow';
  wingLow.position.set(0, 0.922, -1.94);
  wingLow.visible = false;
  [-0.625, 0.625].forEach((wx) => {
    const lowEp = addMesh(wingLow, endplateGeo, mats.bodySolid, [wx, 0, 0]);
    lowEp.scale.set(1, 0.72, 1);
  });
  addMesh(wingLow, new THREE.BoxGeometry(1.24, 0.032, 0.18), mats.bodySolid, [0, 0.185, -0.045], [0.10, 0, 0]);
  addMesh(wingLow, new THREE.BoxGeometry(0.050, 0.18, 0.14), mats.bodySolid, [0, 0.090, -0.02]);
  chassisGroup.add(wingLow);

  // 7. Aerodynamic Mirrors, Door Handles, Red Roof Vent & Centered WRC Antenna
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * 0.80, 0.87, 0.68);
    addMesh(mir, new THREE.BoxGeometry(0.11, 0.028, 0.055), mats.bodySolid, [side * 0.04, 0, 0]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.056, 10, 8), mats.bodySolid, [side * 0.10, 0.01, -0.01]);
    cap.scale.set(1.25, 0.72, 0.88);
    chassisGroup.add(mir);

    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.032, 0.11), mats.trim, [side * 0.85, 0.75, 0.10]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.032, 0.11), mats.trim, [side * 0.85, 0.77, -0.62]);
  });

  const roofVent = new THREE.Group();
  roofVent.position.set(0.0, 1.422, -0.02);
  addMesh(roofVent, new THREE.BoxGeometry(0.24, 0.042, 0.24), mats.bodySolid, [0, 0, 0]);
  addMesh(roofVent, new THREE.BoxGeometry(0.19, 0.024, 0.024), mats.trim, [0, 0, 0.118]);
  chassisGroup.add(roofVent);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.006, 0.44, 6), mats.trim);
  antenna.position.set(0.0, 1.62, -0.34);
  antenna.rotation.x = -0.14;
  chassisGroup.add(antenna);

  // 8. ZERO-CLIPPING BOLD RED RALLIART MUDFLAPS (matches rear & side blueprints!)
  const flapH = 0.155;
  const flapCenterY = 0.088 + flapH * 0.5;
  const frontFlapZ = zFront - archHalfSpan - 0.015;
  const rearFlapZ  = zRear  - archHalfSpan - 0.015;

  [frontFlapZ, rearFlapZ].forEach((fz) => {
    [-1, 1].forEach((side) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.24, flapH, 0.012), mats.caliper, [side * 0.695, flapCenterY, fz], [0.05, 0, 0]);
    });
  });

  // 9. Removable Night-Stage 4-Lamp Rally Light Pod (mounted flush on curved bonnet)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'lightPodGroup';
  lightPodGroup.position.set(0, getBonnetY(0, 1.85) + 0.005, 1.85);
  lightPodGroup.visible = false;
  chassisGroup.add(lightPodGroup);

  addMesh(lightPodGroup, new THREE.BoxGeometry(0.98, 0.14, 0.24), mats.ralliartWhite, [0, 0.04, -0.04], [0.12, 0, 0]);
  [-0.36, -0.122, 0.122, 0.36].forEach((px, idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(px, 0.05, 0.08);
    lamp.rotation.y = idx === 0 ? -0.12 : idx === 3 ? 0.12 : 0;
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.10, 14), mats.trim);
    bucket.rotation.x = Math.PI / 2;
    lamp.add(bucket);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.022, 14), mats.podLens);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.048;
    lamp.add(lens);
    lightPodGroup.add(lamp);
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BREMBO BRAKES + Z-AXIS WHEELS)
  // -----------------------------------------------------------------------
  const wheelRig = {
    steerPivots: [],
    allPivots: [],
    sideGroups: []
  };

  function createCorner(isFront, side) {
    const trackHalf = isFront ? CAR_SPECS.dim.frontTrackHalf : CAR_SPECS.dim.rearTrackHalf;
    const steerPivot = new THREE.Group();
    steerPivot.name = `${isFront ? 'Front' : 'Rear'}_${side > 0 ? 'Left' : 'Right'}_Pivot`;
    steerPivot.position.set(side * trackHalf, 0.326, isFront ? zFront : zRear);

    const sideGroup = new THREE.Group();
    sideGroup.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    steerPivot.add(sideGroup);

    const rotorGeo = new THREE.CylinderGeometry(0.162, 0.162, 0.022, 24);
    rotorGeo.rotateX(Math.PI / 2);
    const rotor = new THREE.Mesh(rotorGeo, mats.alloy);
    rotor.position.z = -0.025;
    sideGroup.add(rotor);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.130, 0.054), mats.caliper);
    caliper.position.set(isFront ? -0.120 : 0.120, 0.015, -0.022);
    sideGroup.add(caliper);

    const wheelMount = new THREE.Group();
    sideGroup.add(wheelMount);

    root.add(steerPivot);
    if (isFront) wheelRig.steerPivots.push(steerPivot);
    wheelRig.allPivots.push(steerPivot);
    wheelRig.sideGroups.push(wheelMount);
  }

  createCorner(true, 1);
  createCorner(true, -1);
  createCorner(false, 1);
  createCorner(false, -1);

  function setTireSetup(type = 'gravel') {
    let currentOuterR = 0.326;
    wheelRig.sideGroups.forEach((mount) => {
      while (mount.children.length > 0) {
        const old = mount.children[0];
        old.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        mount.remove(old);
      }
      const { wheelAssembly, outerR } = buildWheel(type, mats);
      currentOuterR = outerR;
      mount.add(wheelAssembly);
    });
    wheelRig.allPivots.forEach((p) => { p.position.y = currentOuterR; });
  }
  setTireSetup('gravel');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 Contract)
  // -----------------------------------------------------------------------
  const state = { headlights: true, brakes: false };

  function updateLights() {
    mats.headlight.emissiveIntensity = state.headlights ? 1.8 : 0.0;
    mats.podLens.emissiveIntensity = state.headlights ? 2.2 : 0.0;
    mats.amber.emissiveIntensity = state.headlights ? 0.25 : 0.0;
    mats.taillightRed.emissiveIntensity = state.brakes ? 3.2 : (state.headlights ? 0.45 : 0.0);
  }

  function setLivery(mode) {
    const isRally = mode === 'rally';
    mats.bodySideLeft.map = isRally ? tex.sideLeftRallyTex : tex.sideLeftCleanTex;
    mats.bodySideRight.map = isRally ? tex.sideRightRallyTex : tex.sideRightCleanTex;
    mats.bodyTop.map = isRally ? tex.topRallyTex : tex.topCleanTex;
    mats.sunstrip.map = isRally ? tex.sunstripTex : tex.sunstripCleanTex;
    mats.bodySideLeft.needsUpdate = true;
    mats.bodySideRight.needsUpdate = true;
    mats.bodyTop.needsUpdate = true;
    mats.sunstrip.needsUpdate = true;
  }

  function setRideHeight(offsetY) { chassisGroup.position.y = offsetY; }
  function setSteerAngle(deg) {
    const rad = THREE.MathUtils.degToRad(deg);
    wheelRig.steerPivots.forEach((p) => { p.rotation.y = rad; });
  }
  function setSpoiler(style) {
    wingBiplane.visible = style === 'biplane';
    wingLow.visible = style === 'low';
  }
  function setLightPod(visible) { lightPodGroup.visible = visible; }
  function setHeadlights(on) { state.headlights = on; updateLights(); }
  function setBrakes(on) { state.brakes = on; updateLights(); }
  function setWireframe(on) {
    root.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => (m.wireframe = on));
        else obj.material.wireframe = on;
      }
    });
  }

  updateLights();

  return {
    root,
    chassisGroup,
    wheelRig,
    setLivery,
    setTireSetup,
    setRideHeight,
    setSteerAngle,
    setSpoiler,
    setLightPod,
    setHeadlights,
    setBrakes,
    setWireframe
  };
}

export function buildCar() {
  return buildEvoVI();
}
