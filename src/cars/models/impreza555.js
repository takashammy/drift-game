import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'subaru_impreza_555_1995_gc8',
  name: '1995 Subaru Impreza 555',
  chassis: 'GC8 Group A 4-Door Saloon',
  driver: 'Colin McRae / Derek Ringer #4',
  plate: 'L 555 BAT',
  engine: 'EJ20 1994cc Boxer Turbo',
  powerHp: 300,
  torqueNm: 470,
  weightKg: 1230,
  drivetrain: 'Full-Time AWD',
  dim: {
    length: 4.340,             // z = -2.170 to +2.170
    halfLength: 2.170,
    width: 1.690,              // narrow-body GC8
    halfWidth: 0.845,
    height: 1.405,             // roof peak
    wheelbase: 2.520,
    zFront: 1.280,             // front axle Z
    zRear: -1.240,             // rear axle Z
    frontTrackHalf: 0.7325,    // 1.465m front track
    rearTrackHalf: 0.7275,     // 1.455m rear track
    archRadius: 0.358,         // circular wheel arch cutout radius
    archCenterY: 0.325         // axle / arch center height
  },
  colors: {
    sonicBlueHex: '#0b3c8c',
    sonicBlue: 0x0b3c8c,
    rallyYellowHex: '#ffd500',
    rallyYellow: 0xffd500,
    speedlineGold: 0xdfb13b,
    darkTrim: 0x1b2028,
    rubber: 0x24272c,
    caliperRed: 0xc81e1e,
    alloy: 0xd5dce6
  }
};

// =========================================================================
// 2. DIRECT UV-MAPPED CANVAS LIVERY TEXTURES (ZERO FLOATING DECALS)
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

  function draw555Logo(ctx, cx, cy, scale = 1.0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Sweeping outer rally yellow crescent swoosh
    ctx.fillStyle = CAR_SPECS.colors.rallyYellowHex;
    ctx.beginPath();
    ctx.arc(0, 0, 128, Math.PI * 0.72, Math.PI * 1.92, false);
    ctx.arc(14, 10, 102, Math.PI * 1.88, Math.PI * 0.78, true);
    ctx.closePath();
    ctx.fill();

    // Bold italic "555"
    ctx.fillStyle = CAR_SPECS.colors.rallyYellowHex;
    ctx.font = 'italic 900 112px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('555', 8, 12);

    // Crisp speed underline
    ctx.fillRect(-72, 66, 168, 10);
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // A. SIDE BODY LIVERY TEXTURES (LEFT & RIGHT DEDICATED SHEETS)
  //    Right (-X): u = (z + 2.17) / 4.34 (rear=0 -> front=1, reads L-to-R)
  //    Left  (+X): u = 1 - (z + 2.17) / 4.34 (front=0 -> rear=1, reads L-to-R)
  // -----------------------------------------------------------------------
  const drawSideBase = (ctx, w, h, isLeft) => {
    const mapU = (uRight) => (isLeft ? 1 - uRight : uRight);
    ctx.fillStyle = CAR_SPECS.colors.sonicBlueHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle dark panel shut lines (doors, front fender, rear quarter)
    ctx.strokeStyle = 'rgba(7, 20, 48, 0.42)';
    ctx.lineWidth = Math.max(2, w * 0.002);
    [0.31, 0.495, 0.68].forEach((uR) => {
      const u = mapU(uR);
      ctx.beginPath();
      ctx.moveTo(u * w, 0);
      ctx.lineTo(u * w, h * 0.94);
      ctx.stroke();
    });

    // Subtle GC8 lower side rubbing strip (symmetric between arches)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(w * 0.30, h * 0.69, w * 0.40, h * 0.045);
  };

  const makeSideRallyTex = (isLeft) => makeTex(2048, 512, (ctx, w, h) => {
    const mapU = (uRight) => (isLeft ? 1 - uRight : uRight);
    drawSideBase(ctx, w, h, isLeft);

    // Front door white rally number plate (#4) — strictly between front & rear arches
    const pw = w * 0.13, ph = h * 0.50;
    const px = mapU(0.59) * w - pw * 0.5;
    const py = h * 0.14;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = '#0b3c8c';
    ctx.fillRect(px, py, pw, ph * 0.20);
    ctx.fillStyle = '#ffd500';
    ctx.font = '800 32px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RAC RALLY', px + pw * 0.5, py + ph * 0.10);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 156px Inter, sans-serif';
    ctx.fillText('4', px + pw * 0.5, py + ph * 0.62);

    // Iconic yellow 555 logo on rear door / quarter (well clear of rear arch)
    draw555Logo(ctx, mapU(0.405) * w, h * 0.38, 0.92);

    // Lower sill & rear quarter sponsor lettering (always reading left-to-right)
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PIRELLI   ·   SPEEDLINE', mapU(0.495) * w, h * 0.85);
    ctx.fillStyle = CAR_SPECS.colors.rallyYellowHex;
    ctx.font = 'italic 900 36px Inter, sans-serif';
    ctx.fillText('SUBARU', mapU(0.11) * w, h * 0.26);
  });

  const sideRightRallyTex = makeSideRallyTex(false);
  const sideLeftRallyTex  = makeSideRallyTex(true);
  const sideRightCleanTex = makeTex(1024, 256, (ctx, w, h) => drawSideBase(ctx, w, h, false));
  const sideLeftCleanTex  = makeTex(1024, 256, (ctx, w, h) => drawSideBase(ctx, w, h, true));

  // -----------------------------------------------------------------------
  // B. TOP DECK & ROOF LIVERY TEXTURES (1024x2048 Rally & Clean Sonic Blue)
  //    u = (x + 0.845)/1.69, v = (z + 2.17)/4.34 (canvas Y = 0 is front nose)
  // -----------------------------------------------------------------------
  const drawTopBase = (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.sonicBlueHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle bonnet & trunk shut lines
    ctx.strokeStyle = 'rgba(7, 20, 48, 0.35)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.strokeRect(w * 0.09, h * 0.04, w * 0.82, h * 0.28);
    ctx.strokeRect(w * 0.10, h * 0.81, w * 0.80, h * 0.16);
  };

  const topRallyTex = makeTex(1024, 2048, (ctx, w, h) => {
    drawTopBase(ctx, w, h);

    // Bonnet iconic yellow 555 crest (centered in front of hood scoop)
    draw555Logo(ctx, w * 0.5, h * 0.125, 1.35);

    // Roof rally number plate (#4) & 555 graphics
    const rx = w * 0.27, ry = h * 0.50, rw = w * 0.46, rh = h * 0.145;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 220px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('4', w * 0.5, ry + rh * 0.54);

    // Subtle yellow 555 swoosh on rear trunk deck
    draw555Logo(ctx, w * 0.5, h * 0.885, 0.72);
  });

  const topCleanTex = makeTex(512, 1024, (ctx, w, h) => {
    drawTopBase(ctx, w, h);
  });

  // -----------------------------------------------------------------------
  // C. WINDSHIELD SUNSTRIP (1024x256), CLEAN SUNSTRIP, PLATES, FOG COVERS, BADGE
  // -----------------------------------------------------------------------
  const sunstripTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.sonicBlueHex;
    ctx.fillRect(0, 0, w, h);
    // Subtle white pinstripe border along bottom edge
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h - 18, w, 10);
    // Flanking yellow 555 swoosh arcs
    draw555Logo(ctx, 175, h * 0.46, 0.56);
    draw555Logo(ctx, w - 175, h * 0.46, 0.56);
    // Crisp bold white SUBARU lettering
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 112px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SUBARU', w / 2, h * 0.48);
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
    ctx.font = '900 84px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('L 555 BAT', w / 2, h / 2 + 4);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  const fogCoverTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0b3c8c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffd500';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PIAA', w / 2, h / 2 + 2);
  });

  const subaruBadgeTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#072254';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 118, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    const star = (x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.28, y - r * 0.28);
      ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.28, y + r * 0.28);
      ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.28, y + r * 0.28);
      ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.28, y - r * 0.28);
      ctx.closePath();
      ctx.fill();
    };
    star(88, 64, 28);
    star(140, 44, 14); star(172, 52, 12);
    star(148, 82, 13); star(182, 78, 11); star(122, 72, 12);
  });

  // -----------------------------------------------------------------------
  // D. FRONT GRILLE MESH, INTERCOOLER CORE, FLUTED HEADLIGHT & TAILLIGHT TEXTURES
  // -----------------------------------------------------------------------
  const grilleMeshTex = makeTex(512, 160, (ctx, w, h) => {
    // Deep radiator cavity background with subtle horizontal radiator fins behind mesh
    ctx.fillStyle = '#0b0e13';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    for (let y = 8; y < h; y += 8) {
      ctx.fillRect(10, y, w - 20, 2);
    }
    // Subtle twin vertical core-support bars & hood latch shadow behind mesh
    ctx.fillStyle = '#07090d';
    ctx.fillRect(w * 0.28, 0, 12, h);
    ctx.fillRect(w * 0.70, 0, 12, h);
    ctx.fillRect(w * 0.485, 0, 16, h * 0.65);

    // Crisp dark gunmetal motorsport diamond wire mesh
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.85)';
    ctx.lineWidth = 2.6;
    const step = 16;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h * 0.9, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h * 0.9, 0); ctx.stroke();
    }
    // Perimeter recess vignette so mesh looks deeply inset
    const vig = ctx.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0.68)');
    vig.addColorStop(0.22, 'rgba(0,0,0,0.0)');
    vig.addColorStop(0.82, 'rgba(0,0,0,0.0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  });

  const intercoolerTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#181e26';
    ctx.fillRect(0, 0, w, h);
    // Brushed aluminum horizontal bar-and-plate core
    for (let y = 10; y < h - 10; y += 12) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 8);
      grad.addColorStop(0, '#cfd8e3');
      grad.addColorStop(0.5, '#9aa6b5');
      grad.addColorStop(1, '#5b6675');
      ctx.fillStyle = grad;
      ctx.fillRect(42, y, w - 84, 7);
    }
    // Subtle vertical cooling fin ribs
    ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
    for (let x = 46; x < w - 42; x += 6) {
      ctx.fillRect(x, 10, 1.5, h - 20);
    }
    // Cast aluminum side end-tanks
    ctx.fillStyle = '#7c8796';
    ctx.fillRect(0, 10, 42, h - 20);
    ctx.fillRect(w - 42, 10, 42, h - 20);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(42, 0, 4, h);
    ctx.fillRect(w - 46, 0, 4, h);
    // Top/bottom recess shadow inside bumper mouth
    const topSh = ctx.createLinearGradient(0, 0, 0, 32);
    topSh.addColorStop(0, 'rgba(0,0,0,0.62)');
    topSh.addColorStop(1, 'rgba(0,0,0,0.0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(0, 0, w, 32);
  });

  const headlightLensTex = makeTex(512, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Soft vintage glass base sheen
    ctx.fillStyle = 'rgba(226, 238, 255, 0.16)';
    ctx.fillRect(0, 0, w, h);
    // Vertical pre-facelift GC8 glass flutes
    for (let x = 0; x < w; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.20)' : 'rgba(148,163,184,0.10)';
      ctx.fillRect(x, 0, 3, h);
    }
    // Bright circular Fresnel diffuser rings for H4 main & inner city lamp
    const drawFresnel = (cx, cy, r) => {
      const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      g.addColorStop(0, 'rgba(255,253,240,0.42)');
      g.addColorStop(0.65, 'rgba(226,238,255,0.18)');
      g.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    };
    drawFresnel(w * 0.36, h * 0.50, 74);
    drawFresnel(w * 0.74, h * 0.50, 56);
    // Horizontal prism cut line & dark rubber gasket edge border
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(0, h * 0.48, w, 3);
    ctx.strokeStyle = 'rgba(15,23,42,0.72)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  const makeRibbedLensTex = (baseHex, hiHex, darkHex, hotspot = true) => makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    // Horizontal molded acrylic optical ribs
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? hiHex : darkHex;
      ctx.fillRect(0, y, w, 3);
    }
    // Subtle vertical reflector grid lines
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let x = 0; x < w; x += 24) {
      ctx.fillRect(x, 0, 2, h);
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
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f1318';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 54px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Spaced OEM-style SUBARU boot garnish lettering
    const letters = ['S', 'U', 'B', 'A', 'R', 'U'];
    letters.forEach((ch, idx) => {
      ctx.fillText(ch, w * (0.16 + idx * 0.136), h * 0.42);
    });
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
    fogCoverTex,
    subaruBadgeTex,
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
// 3. PERFECTLY SYMMETRICAL GOLD SPEEDLINE RALLY WHEEL BUILDER: buildWheel()
//    Strict local Z-axis rotation (wheel face in XY plane, +Z = outward)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    gravel: { outerR: 0.322, rimR: 0.204, width: 0.214, numSpokes: 5, spokeW: 0.056, tread: 20, studs: false },
    tarmac: { outerR: 0.320, rimR: 0.236, width: 0.228, numSpokes: 6, spokeW: 0.036, tread: 0,  studs: false },
    snow:   { outerR: 0.324, rimR: 0.210, width: 0.168, numSpokes: 5, spokeW: 0.044, tread: 22, studs: true }
  }[type] || { outerR: 0.322, rimR: 0.204, width: 0.214, numSpokes: 5, spokeW: 0.056, tread: 20, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `SpeedlineWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.016;
  const rHub = 0.062;
  const zSpokeFace = hw * 0.62;

  // 1. Hollow Tire via LatheGeometry revolved around Y, then rotated X = +PI/2
  //    so the wheel center is 100% open along the local Z axis!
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

  // 2. Satin Rally Gold Rim Barrel & Stepped Dish Lip via LatheGeometry (open center)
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
  const rimMesh = new THREE.Mesh(rimGeo, mats.goldRim);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  wheelAssembly.add(rimMesh);

  // 3. Perfectly Symmetrical 3D Gold Speedline Spokes (360° radial spokeArm groups)
  const spokeStart = rHub - 0.008;
  const spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart;
  const spokeMidX = (spokeStart + spokeEnd) * 0.5;

  // Tapered rally spoke profile in XY extruded along Z
  const wIn = cfg.spokeW * 0.52;
  const wOut = cfg.spokeW * 0.36;
  const spokeShape = new THREE.Shape();
  spokeShape.moveTo(-spokeLen * 0.5, -wIn);
  spokeShape.lineTo( spokeLen * 0.5, -wOut);
  spokeShape.lineTo( spokeLen * 0.5,  wOut);
  spokeShape.lineTo(-spokeLen * 0.5,  wIn);
  spokeShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.012); // center extrusion on Z=0

  for (let i = 0; i < cfg.numSpokes; i++) {
    const spokeArm = new THREE.Group();
    spokeArm.rotation.z = (i / cfg.numSpokes) * Math.PI * 2;

    const spokeMesh = new THREE.Mesh(spokeGeo, mats.goldRim);
    spokeMesh.position.set(spokeMidX, 0, zSpokeFace);
    spokeMesh.rotation.y = -0.045; // subtle authentic concave rally dish tilt
    spokeMesh.castShadow = true;
    spokeArm.add(spokeMesh);

    wheelAssembly.add(spokeArm);
  }

  // 4. Central Gold Hub Cylinder, Recessed Dark Center Cap & 5 Silver Lug Bolts
  const hubGeo = new THREE.CylinderGeometry(rHub, rHub + 0.006, 0.046, 20);
  hubGeo.rotateX(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, mats.goldRim);
  hubMesh.position.z = zSpokeFace - 0.006;
  wheelAssembly.add(hubMesh);

  const capGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.014, 16);
  capGeo.rotateX(Math.PI / 2);
  const capMesh = new THREE.Mesh(capGeo, mats.trim);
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

  // 5. Gravel / Snow Tread Lugs & Ice Studs around XY perimeter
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
// 4. WATERTIGHT PROCEDURAL CAR BUILDER: buildImpreza555()
//    Unified Lower Manifold + Shared-Vertex Greenhouse + Clearance Mudflaps
// =========================================================================
function buildImpreza555() {
  const tex = createLiveryTextures();
  const root = new THREE.Group();
  root.name = 'Impreza555_GC8_Root';

  const chassisGroup = new THREE.Group();
  chassisGroup.name = 'ChassisGroup';
  root.add(chassisGroup);

  // -----------------------------------------------------------------------
  // MATERIALS
  // -----------------------------------------------------------------------
  const mats = {
    bodySideLeft: new THREE.MeshPhysicalMaterial({
      map: tex.sideLeftRallyTex,
      metalness: 0.34,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    bodySideRight: new THREE.MeshPhysicalMaterial({
      map: tex.sideRightRallyTex,
      metalness: 0.34,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    bodyTop: new THREE.MeshPhysicalMaterial({
      map: tex.topRallyTex,
      metalness: 0.34,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    bodySolid: new THREE.MeshPhysicalMaterial({
      color: CAR_SPECS.colors.sonicBlue,
      metalness: 0.34,
      roughness: 0.24,
      clearcoat: 1.0,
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
    goldRim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.speedlineGold,
      metalness: 0.72,
      roughness: 0.28
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.alloy,
      roughness: 0.26,
      metalness: 0.84
    }),
    caliper: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.caliperRed,
      roughness: 0.34,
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
      roughness: 0.08,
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
      roughness: 0.28,
      metalness: 0.18,
      transparent: false,
      depthWrite: true
    }), { userData: { livery: true } }),
    rollCage: new THREE.MeshStandardMaterial({
      color: 0x1d5bbf,
      roughness: 0.34,
      metalness: 0.42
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
      color: 0x3b4859,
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
  // A. SHARED PARAMETRIC GC8 PROFILE FUNCTIONS & HELPERS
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

  // Narrow-body GC8 plan-view taper at nose & tail (keeps front/rear lights flush)
  function getHalfWidth(z) {
    if (z > 1.48) {
      const t = THREE.MathUtils.clamp((z - 1.48) / (halfLength - 1.48), 0, 1);
      return THREE.MathUtils.lerp(halfWidth, 0.768, Math.pow(t, 1.45));
    }
    if (z < -1.45) {
      const t = THREE.MathUtils.clamp((-1.45 - z) / (halfLength - 1.45), 0, 1);
      return THREE.MathUtils.lerp(halfWidth, 0.768, Math.pow(t, 1.45));
    }
    return halfWidth;
  }

  // Authentic 1995 GC8 beltline, raised bonnet slope & stepped front/rear bumper profile
  const beltPts = [
    [-halfLength, 0.575],
    [-2.105,      0.595],
    [-2.070,      0.900],
    [-1.270,      0.924],
    [ 0.740,      0.910],
    [ 2.040,      0.735],
    [ 2.085,      0.570],
    [ halfLength, 0.545]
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
  const sillY = 0.210;
  const archHalfSpan = 0.370; // Fore-aft half-width at sill level
  const archCircleR  = 0.360; // Circular arch radius centered at (zAx, archCenterY)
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
      return THREE.MathUtils.lerp(sillY, 0.228, (z - (zFront + archHalfSpan)) / (halfLength - (zFront + archHalfSpan)));
    }
    if (z < zRear - archHalfSpan) {
      return THREE.MathUtils.lerp(0.235, sillY, (z - (-halfLength)) / ((zRear - archHalfSpan) - (-halfLength)));
    }
    return sillY;
  }

  // Subtle center crown on bonnet and trunk deck (returns 0 at front/rear edges for flush seams)
  function getCrown(z) {
    if (z >= 0.740 && z <= 2.040) {
      const t = (z - 0.740) / (2.040 - 0.740);
      return 0.036 * Math.sin(Math.pow(t, 0.85) * Math.PI) + 0.024 * (1 - t) * (1 - t);
    }
    if (z >= -2.070 && z <= -1.270) {
      const t = (z - (-2.070)) / (-1.270 - (-2.070));
      return 0.022 * Math.sin(t * Math.PI * 0.5);
    }
    return 0.0;
  }

  // Smooth narrow-body GC8 side cross-section tumblehome (0 = sill, 1 = beltline)
  function getSideXScale(v) {
    if (v < 0.18) return THREE.MathUtils.lerp(0.930, 0.985, v / 0.18);
    if (v < 0.72) return THREE.MathUtils.lerp(0.985, 1.000, Math.sin(((v - 0.18) / 0.54) * Math.PI * 0.5));
    return THREE.MathUtils.lerp(1.000, 0.955, Math.pow((v - 0.72) / 0.28, 1.2));
  }

  // Unified height-based body half-width at any (z, y) — guarantees watertight sides, arches & bumpers!
  function getSideX(z, y) {
    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    return getHalfWidth(z) * getSideXScale(hFrac);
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

  // Base structural breakpoints strictly outside circular wheel-arch openings
  [-2.170, -2.105, -2.070, -1.90, -1.72, -0.82, -0.60, -0.24, 0.10, 0.45, 0.740, 1.80, 1.94, 2.040, 2.085, 2.170]
    .forEach(pushUniqueZ);
  // High-density continuous wheel arch cutout stations for rear and front axles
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
        uvs.push(u, THREE.MathUtils.clamp((y - sillY) / 0.73, 0, 1));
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

  // 2. Crowned Bonnet Deck & Trunk Deck (UV-mapped directly to topRallyTex)
  function buildTopDeck(zList, mat, segX = 14) {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zList.length; iz++) {
      const z = zList[iz];
      const yEdge = getBeltY(z);
      const crown = getCrown(z);
      const hw = getSideX(z, yEdge);
      for (let ix = 0; ix <= segX; ix++) {
        const s = (ix / segX) * 2 - 1;
        const x = s * hw;
        const y = yEdge + crown * (1 - s * s);
        pos.push(x, y, z);
        uvs.push(0.5 - x / CAR_SPECS.dim.width, (z + halfLength) / CAR_SPECS.dim.length);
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
  buildTopDeck([0.740, 0.96, 1.18, 1.38, 1.62, 1.84, 1.94, 2.040], mats.bodyTop, 16);
  buildTopDeck([-2.070, -1.94, -1.78, -1.58, -1.40, -1.270], mats.bodyTop, 16);

  // 3. Sharp-Creased Watertight Front & Rear Bumper / Fascia End-Caps
  //    Exact shared sideRows Y-stops + getSideX(z, y) eliminate all 4 bumper corner gaps!
  function buildFasciaCap(yStops, zFn, isFront, segX = 14) {
    const pos = [], uvs = [], idx = [];
    const ny = yStops.length - 1;
    for (let iy = 0; iy <= ny; iy++) {
      const y = yStops[iy];
      const z = zFn(y);
      const hw = getSideX(z, y);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        pos.push(THREE.MathUtils.lerp(-hw, hw, u), y, z);
        uvs.push(u, iy / ny);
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

  const capFrontZ = (y) => {
    if (y <= 0.545) return halfLength;
    if (y <= 0.570) return THREE.MathUtils.lerp(halfLength, 2.085, (y - 0.545) / (0.570 - 0.545));
    if (y <= 0.735) return THREE.MathUtils.lerp(2.085, 2.040, (y - 0.570) / (0.735 - 0.570));
    return 2.040;
  };
  const capRearZ = (y) => {
    if (y <= 0.575) return -halfLength;
    if (y <= 0.595) return THREE.MathUtils.lerp(-halfLength, -2.105, (y - 0.575) / (0.595 - 0.575));
    if (y <= 0.900) return THREE.MathUtils.lerp(-2.105, -2.070, (y - 0.595) / (0.900 - 0.595));
    return -2.070;
  };
  const makeLinearStops = (y0, y1, steps) =>
    Array.from({ length: steps + 1 }, (_, i) => THREE.MathUtils.lerp(y0, y1, i / steps));

  // Three distinct bands keep the bumper top shelf crease crisp with bit-for-bit matched corners
  buildFasciaCap(makeLinearStops(getBottomY(halfLength), getBeltY(halfLength), sideRows), capFrontZ, true, 14);
  buildFasciaCap([0.545, 0.570], capFrontZ, true, 14);
  buildFasciaCap([0.570, 0.735], capFrontZ, true, 14);

  buildFasciaCap(makeLinearStops(getBottomY(-halfLength), getBeltY(-halfLength), sideRows), capRearZ, false, 14);
  buildFasciaCap([0.575, 0.595], capRearZ, false, 14);
  buildFasciaCap([0.595, 0.900], capRearZ, false, 14);

  // Narrow shoulder decks sealing door tops between beltline skin and greenhouse glass
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.060, 0.020, 2.00), mats.bodySolid, [side * 0.780, 0.906, -0.26], [0.008, 0, 0], false);
  });

  // 4. Tapered Sealed Underbody Trays & Exact-Matched Inner Wheelhouse Enclosures
  const wellInnerX = 0.456;

  // Exact-tapered underbody trays matching side skin bottom edges (zero corner poke-through!)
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

  // Full-length center spine between left & right inboard wheelhouse walls
  buildUnderbodyStrip([-2.170, -1.610, -0.870, 0.910, 1.650, 2.170], () => wellInnerX);
  // Full-width tapered trays outside front & rear wheel arches (exact match to sills & bumpers)
  buildUnderbodyStrip([-2.170, -2.070, -1.90, -1.72, zRear - archHalfSpan], (z, y) => getSideX(z, y));
  buildUnderbodyStrip([zRear + archHalfSpan, -0.60, 0.0, 0.60, zFront - archHalfSpan], (z, y) => getSideX(z, y));
  buildUnderbodyStrip([zFront + archHalfSpan, 1.80, 1.94, 2.040, 2.170], (z, y) => getSideX(z, y));

  // Completely sealed 3D wheelhouse tunnels, exact polygonal backing walls & flush arch lips
  [zRear, zFront].forEach((zAx) => {
    const archZs = getArchZList(zAx);
    [-1, 1].forEach((side) => {
      const xIn = side * wellInnerX;

      // (a) Wheelhouse arch tunnel sharing EXACT outer vertices with the side body skin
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

      // (b) Exact-matched vertical inboard backing wall (zero gap from sillY to arch peak!)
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

      // (c) Contour-following painted narrow-body GC8 arch lip framing the cutout
      const lPos = [], lIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        const z = archZs[i];
        const y = getBottomY(z);
        const dz = z - zAx;
        const dy = y - archCenterY;
        const len = Math.hypot(dz, dy) || 1;
        const zOut = z + (dz / len) * 0.018;
        const yOut = Math.max(sillY, y + (dy / len) * 0.018);
        const xInnerEdge = side * (getSideX(z, y) + 0.008);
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
      const s = (j / N_LAT) * 2 - 1; // -1 (-X) to +1 (+X)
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
          // u = 0 at -X (viewer's left from front), u = 1 at +X (viewer's right from front)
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

  // 5 shared transverse curves stitched directly to bonnet cowl (z=0.740) & rear deck (z=-1.270)
  const cowlCurve     = makeLatCurve( 0.740, getSideX( 0.740, 0.910), 0.910, getCrown( 0.740), 0.0);
  const wsTopCurve    = makeLatCurve( 0.235, 0.618, 1.352, 0.044, 0.014);
  const roofMidCurve  = makeLatCurve(-0.260, 0.624, 1.362, 0.045, 0.0);
  const rwTopCurve    = makeLatCurve(-0.820, 0.616, 1.346, 0.042, -0.012);
  const rearDeckCurve = makeLatCurve(-1.270, getSideX(-1.270, 0.924), 0.924, getCrown(-1.270), 0.0);

  // Strictly disjoint 2-band windscreen (lower clear glass + upper opaque SUBARU/555 sunstrip)
  const wsSplitCurve = lerpCurve(cowlCurve, wsTopCurve, 0.77);
  loftCurves([cowlCurve, wsSplitCurve], mats.glass, false, 'quad');
  loftCurves([wsSplitCurve, wsTopCurve], mats.sunstrip, true, 'quad');

  // Painted Sonic Blue roof (UV-mapped directly to topRallyTex for roof #4 plate) & rear glass
  loftCurves([wsTopCurve, roofMidCurve, rwTopCurve], mats.bodyTop, true, 'top');
  loftCurves([rwTopCurve, rearDeckCurve], mats.glass, false, 'quad');

  // Matte-black rubber weatherstrip seals along windscreen cowl, roof header & rear window edges
  function buildTrimTube(pts, radius, mat) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 20, radius, 8, false);
    return addMesh(chassisGroup, tubeGeo, mat, [0, 0, 0], [0, 0, 0], false);
  }
  buildTrimTube(cowlCurve, 0.011, mats.trim);
  buildTrimTube(wsTopCurve, 0.010, mats.trim);
  buildTrimTube(rwTopCurve, 0.010, mats.trim);
  buildTrimTube(rearDeckCurve, 0.011, mats.trim);

  // Twin matte-black windscreen wipers cleanly offset +10mm proud of lower glass
  [-0.30, 0.22].forEach((wx) => {
    const pPivot = new THREE.Vector3(wx, 0.935, 0.735);
    const pMid   = new THREE.Vector3(wx - 0.22, 0.995, 0.665);
    const pTip   = new THREE.Vector3(wx - 0.44, 1.035, 0.618);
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

    // Continuous side greenhouse glass sealing A-pillar, roof rail, C-pillar & beltline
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

    // Painted Sonic Blue A-pillar, roof cant rail & chunky GC8 C-pillar
    makeStrut(pCowl, pWsTop, 0.024, 0.021, mats.bodySolid);
    makeStrut(pWsTop, pMid, 0.021, 0.021, mats.bodySolid);
    makeStrut(pMid, pRwTop, 0.021, 0.022, mats.bodySolid);
    makeStrut(pRwTop, pRear, 0.030, 0.044, mats.bodySolid);

    // Matte-black B-pillar (door divider), rear quarter-glass mullion & beltline weatherstrip
    makeStrut(bMid, pMid, 0.017, 0.016, mats.trim);
    const pQtrTop = pRwTop.clone().lerp(pRear, 0.16);
    const pQtrBot = beltPt(pQtrTop.z);
    makeStrut(pQtrBot, pQtrTop, 0.010, 0.010, mats.trim);
    buildTrimTube([pCowl, bWsTop, bMid, bRwTop, pRear], 0.009, mats.trim);
  });

  // -----------------------------------------------------------------------
  // D. STRIPPED GROUP A RALLY INTERIOR (CLEARANCE-CLAMPED & PERFORMANCE-OPTIMIZED)
  // -----------------------------------------------------------------------
  // Main cabin floor pan (strictly clear of front arch z=+0.910 and rear arch z=-0.870)
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.04, 1.62), mats.interiorSteel, [0, 0.30, -0.05], [0, 0, 0], false);
  // Narrowed rear compartment floor between sealed rear wheelhouse walls (|x| <= 0.43 < 0.456)
  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.04, 0.46), mats.interiorSteel, [0, 0.30, -1.07], [0, 0, 0], false);
  // Driveshaft / exhaust tunnel
  addMesh(chassisGroup, new THREE.BoxGeometry(0.20, 0.13, 1.98), mats.interiorSteel, [0, 0.37, -0.25], [0, 0, 0], false);
  // Front firewall & matte rear bulkhead / parcel shelf
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.62, 0.04), mats.wheelWell, [0, 0.59, 0.74], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.40, 0.04), mats.wheelWell, [0, 0.48, -1.27], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.22, 0.24, 0.04), mats.wheelWell, [0, 0.79, -1.27], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.20, 0.035, 0.28), mats.carbonTray, [0, 0.87, -1.14], [0, 0, 0], false);

  // Inboard rear strut/shock tower mounts strictly inside wheelhouse walls (|x| <= 0.455)
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.11, 0.38, 0.36), mats.interiorSteel, [side * 0.40, 0.51, -1.09], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.055, 0.065, 0.036, 12), mats.alloy, [side * 0.40, 0.71, -1.12], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.016, 0.016, 0.05, 8), mats.caliper, [side * 0.40, 0.73, -1.12], [0, 0, 0], false);
  });

  // RHD Rally Dashboard (matching UK L 555 BAT specification), Stack cluster & steering wheel
  addMesh(chassisGroup, new THREE.BoxGeometry(1.32, 0.20, 0.30), mats.trim, [0, 0.79, 0.56], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.32, 0.08, 0.14), mats.carbonTray, [0.35, 0.90, 0.50], [0, 0, 0], false);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.24, 10), mats.trim);
  col.rotation.x = Math.PI / 2 + 0.18;
  col.position.set(0.35, 0.80, 0.38);
  chassisGroup.add(col);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 10, 20), mats.trim);
  steerWheel.position.set(0.35, 0.82, 0.26);
  steerWheel.rotation.x = 0.22;
  chassisGroup.add(steerWheel);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.025, 0.04, 0.025), mats.harness, [0.35, 0.96, 0.29], [0.22, 0, 0], false);
  // Tall hydraulic handbrake & sequential shifter on center tunnel
  makeStrut(new THREE.Vector3(-0.04, 0.43, 0.24), new THREE.Vector3(-0.04, 0.72, 0.18), 0.009, 0.011, mats.alloy);
  makeStrut(new THREE.Vector3(0.04, 0.43, 0.32), new THREE.Vector3(0.04, 0.76, 0.30), 0.009, 0.011, mats.alloy);

  // Twin Recaro Bucket Seats with Red Sabelt 4-Point Harnesses
  [-0.35, 0.35].forEach((sx) => {
    const seatGrp = new THREE.Group();
    seatGrp.position.set(sx, 0.35, 0.02);
    addMesh(seatGrp, new THREE.BoxGeometry(0.42, 0.09, 0.44), mats.seat, [0, 0.06, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.42, 0.64, 0.09), mats.seat, [0, 0.38, -0.17], [-0.20, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.20, 0.36), mats.seat, [-0.18, 0.14, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.20, 0.36), mats.seat, [0.18, 0.14, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.48, 0.17), mats.seat, [-0.19, 0.38, -0.11], [-0.20, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.48, 0.17), mats.seat, [0.19, 0.38, -0.11], [-0.20, 0, 0]);
    // Red Sabelt shoulder straps back toward harness bar
    [-0.085, 0.085].forEach((hx) => {
      makeStrut(new THREE.Vector3(hx, 0.56, -0.15), new THREE.Vector3(hx, 0.41, -0.26), 0.016, 0.016, mats.harness);
    });
    chassisGroup.add(seatGrp);
  });

  // Weld-In WRC Blue FIA Roll Cage (with Rear Stays, X-Brace & Harness Bar)
  const rTube = 0.020;
  const mTL = new THREE.Vector3(-0.54, 1.29, -0.26);
  const mTR = new THREE.Vector3(0.54, 1.29, -0.26);
  const mBL = new THREE.Vector3(-0.58, 0.32, -0.22);
  const mBR = new THREE.Vector3(0.58, 0.32, -0.22);
  const rSL = new THREE.Vector3(-0.40, 0.71, -1.12);
  const rSR = new THREE.Vector3(0.40, 0.71, -1.12);
  const fTL = new THREE.Vector3(-0.53, 1.27, 0.23);
  const fTR = new THREE.Vector3(0.53, 1.27, 0.23);
  const fML = new THREE.Vector3(-0.60, 0.87, 0.67);
  const fMR = new THREE.Vector3(0.60, 0.87, 0.67);
  const fBL = new THREE.Vector3(-0.60, 0.32, 0.67);
  const fBR = new THREE.Vector3(0.60, 0.32, 0.67);

  // Main hoop + harness bar
  makeStrut(mBL, mTL, rTube, rTube, mats.rollCage);
  makeStrut(mBR, mTR, rTube, rTube, mats.rollCage);
  makeStrut(mTL, mTR, rTube, rTube, mats.rollCage);
  makeStrut(new THREE.Vector3(-0.56, 0.76, -0.24), new THREE.Vector3(0.56, 0.76, -0.24), 0.017, 0.017, mats.rollCage);
  // Rear stays + rear diagonal X-brace
  makeStrut(mTL, rSL, rTube, rTube, mats.rollCage);
  makeStrut(mTR, rSR, rTube, rTube, mats.rollCage);
  makeStrut(mTL.clone().lerp(mBL, 0.08), rSR, 0.016, 0.016, mats.rollCage);
  makeStrut(mTR.clone().lerp(mBR, 0.08), rSL, 0.016, 0.016, mats.rollCage);
  // Front roof side rails, header bar, A-pillar legs & door bars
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
  // E. EXTERIOR DETAILS — BONNET SCOOP, FASCIA, LIGHTS, WINGS & MUDFLAPS
  // -----------------------------------------------------------------------
  // 1. Iconic 1995 GC8 Bonnet Intercooler Hood Scoop & Twin Side Cooling Vents
  const scoopY = getBeltY(1.38) + getCrown(1.38);
  const hoodSlope = 0.134;
  const hoodScoop = new THREE.Group();
  hoodScoop.position.set(0, scoopY + 0.016, 1.38);
  hoodScoop.rotation.x = hoodSlope;
  addMesh(hoodScoop, new THREE.BoxGeometry(0.46, 0.064, 0.34), mats.bodySolid, [0, 0.008, 0]);
  addMesh(hoodScoop, new THREE.BoxGeometry(0.38, 0.036, 0.032), mats.trim, [0, 0.008, 0.162], [0, 0, 0], false);
  addMesh(hoodScoop, new THREE.BoxGeometry(0.012, 0.036, 0.034), mats.bodySolid, [0, 0.008, 0.163], [0, 0, 0], false);
  chassisGroup.add(hoodScoop);

  [-0.44, 0.44].forEach((vx) => {
    const vy = getBeltY(1.34) + getCrown(1.34) * (1 - Math.pow(vx / 0.80, 2));
    addMesh(chassisGroup, new THREE.BoxGeometry(0.18, 0.016, 0.22), mats.trim, [vx, vy + 0.002, 1.34], [hoodSlope, 0, 0], false);
  });

  // Authoritative fascia surface Z-functions derived EXACTLY from getBeltY(z)
  // Zero edgeDrop mismatch so outer corner lights & wrap-arounds sit 100% flush!
  function getFrontNoseZ(_x, y) {
    if (y <= 0.545) return halfLength;
    if (y <= 0.570) return THREE.MathUtils.lerp(halfLength, 2.085, (y - 0.545) / (0.570 - 0.545));
    if (y <= 0.735) return THREE.MathUtils.lerp(2.085, 2.040, (y - 0.570) / (0.735 - 0.570));
    return 2.040;
  }

  function getRearTailZ(_x, y) {
    if (y <= 0.575) return -halfLength;
    if (y <= 0.595) return THREE.MathUtils.lerp(-halfLength, -2.105, (y - 0.575) / (0.595 - 0.575));
    if (y <= 0.900) return THREE.MathUtils.lerp(-2.105, -2.070, (y - 0.595) / (0.900 - 0.595));
    return -2.070;
  }

  const frontSlopeAngle = Math.atan2(2.085 - 2.040, 0.735 - 0.570); // ~15.25°

  // Contoured surface-offset patch builder (8x4 grid sampled directly from fascia function)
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

  // Slope-exact extruded 3D bezel strip / solid block from zFn(x,y)+offBack to +offFront
  function buildSolidFasciaBox(xMin, xMax, yMin, yMax, zFn, offBack, offFront, mat, isFront = true) {
    const dir = isFront ? 1 : -1;
    const zBL_b = zFn(xMin, yMin) + dir * offBack,  zBR_b = zFn(xMax, yMin) + dir * offBack;
    const zTL_b = zFn(xMin, yMax) + dir * offBack,  zTR_b = zFn(xMax, yMax) + dir * offBack;
    const zBL_f = zFn(xMin, yMin) + dir * offFront, zBR_f = zFn(xMax, yMin) + dir * offFront;
    const zTL_f = zFn(xMin, yMax) + dir * offFront, zTR_f = zFn(xMax, yMax) + dir * offFront;

    const verts = new Float32Array([
      xMin, yMin, zBL_b,  xMax, yMin, zBR_b,  xMax, yMax, zTR_b,  xMin, yMax, zTL_b, // 0..3 back
      xMin, yMin, zBL_f,  xMax, yMin, zBR_f,  xMax, yMax, zTR_f,  xMin, yMax, zTL_f  // 4..7 front
    ]);
    // Front, Top, Bottom, Left, Right faces (correct outward winding for both +Z and -Z)
    const idx = isFront
      ? [4,5,6, 4,6,7,  7,6,2, 7,2,3,  0,1,5, 0,5,4,  0,4,7, 0,7,3,  5,1,2, 5,2,6]
      : [4,6,5, 4,7,6,  7,2,6, 7,3,2,  0,5,1, 0,4,5,  0,7,4, 0,3,7,  5,2,1, 5,6,2];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Slope-exact 4-sided 3D bezel perimeter frame (zero diagonal clipping!)
  function buildSolidFrame(xMin, xMax, yMin, yMax, zFn, tX, tY, offBack, offFront, mat, isFront = true) {
    buildSolidFasciaBox(xMin - tX, xMax + tX, yMax, yMax + tY, zFn, offBack, offFront, mat, isFront); // top
    buildSolidFasciaBox(xMin - tX, xMax + tX, yMin - tY, yMin, zFn, offBack, offFront, mat, isFront); // bottom
    buildSolidFasciaBox(xMin - tX, xMin, yMin, yMax, zFn, offBack, offFront, mat, isFront);           // left
    buildSolidFasciaBox(xMax, xMax + tX, yMin, yMax, zFn, offBack, offFront, mat, isFront);           // right
  }

  // Fender-hugging wrap-around side corner lens patch (meets front/rear seam exactly!)
  function buildSideCornerWrap(side, yMin, yMax, wrapLen, zEdgeFn, isFront, offset, mat, segZ = 5, segY = 3) {
    const pos = [], uvs = [], idx = [];
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE.MathUtils.lerp(yMin, yMax, v);
      const zSeam = zEdgeFn(side * 0.72, y) + (isFront ? offset : -offset);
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

  // 2. Detailed 1995 Pre-Facelift Front Grille (Diamond Mesh, Twin Slats, Blue Surround & Oval Badge)
  buildContouredPatch(-0.295, 0.295, 0.592, 0.712, getFrontNoseZ, 0.003, mats.grilleMesh, true, 6, 3);
  // Outer body-colored Sonic Blue surround frame (recessed black inner lip + raised outer bezel)
  buildSolidFrame(-0.292, 0.292, 0.596, 0.708, getFrontNoseZ, 0.007, 0.007, -0.008, 0.011, mats.trim, true);
  buildSolidFrame(-0.299, 0.299, 0.589, 0.715, getFrontNoseZ, 0.014, 0.012, -0.012, 0.015, mats.bodySolid, true);
  // Twin pre-facelift horizontal grille slats flanking the center Subaru emblem
  buildSolidFasciaBox(-0.292, 0.292, 0.647, 0.664, getFrontNoseZ, -0.002, 0.012, mats.bodySolid, true);
  buildSolidFasciaBox(-0.292, 0.292, 0.619, 0.629, getFrontNoseZ, -0.002, 0.009, mats.trim, true);
  // Sculpted center badge plinth + slope-aligned Subaru Pleiades oval emblem
  buildSolidFasciaBox(-0.072, 0.072, 0.628, 0.684, getFrontNoseZ, 0.002, 0.015, mats.trim, true);
  buildContouredPatch(-0.062, 0.062, 0.630, 0.682, getFrontNoseZ, 0.017,
    new THREE.MeshStandardMaterial({ map: tex.subaruBadgeTex, roughness: 0.22, metalness: 0.30 }), true, 4, 2);

  // Authentic Group A bonnet quick-release hood pins (pair above outer corners of grille)
  [-0.54, 0.54].forEach((px) => {
    const py = getBeltY(1.94) + getCrown(1.94) * (1 - Math.pow(px / 0.76, 2)) + 0.003;
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.016, 0.018, 0.006, 12), mats.alloy, [px, py, 1.94], [0.13, 0, 0], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.005, 0.005, 0.014, 8), mats.chrome, [px, py + 0.004, 1.94], [0.13, 0, 0], false);
  });

  // 3. Tweaked Pre-Facelift Headlights (Slope-Aligned Dual Optics, Fluted Glass & Wrap-Around Corners)
  [-1, 1].forEach((side) => {
    const xIn = side > 0 ? 0.324 : -0.628;
    const xOut = side > 0 ? 0.628 : -0.324;
    // Solid dark outer seal housing + crisp thin silver inner reflector bezel
    buildSolidFrame(xIn, xOut, 0.588, 0.712, getFrontNoseZ, 0.010, 0.010, -0.014, 0.017, mats.trim, true);
    buildContouredPatch(xIn, xOut, 0.588, 0.712, getFrontNoseZ, 0.002, mats.trim, true, 6, 3);
    buildContouredPatch(xIn + 0.008, xOut - 0.008, 0.596, 0.704, getFrontNoseZ, 0.005, mats.chrome, true, 8, 4);
    // Subtle vertical divider rib separating outer H4 main beam from inner city/parking beam
    const xDiv = side * 0.440;
    buildSolidFasciaBox(xDiv - 0.005, xDiv + 0.005, 0.596, 0.704, getFrontNoseZ, 0.004, 0.009, mats.alloy, true);

    // Dual optics accurately tilted to frontSlopeAngle (~15.25°) so nothing pokes through the glass!
    const optics = [
      { x: side * 0.528, rRing: 0.044, rBulb: 0.032 }, // outer H4 main beam
      { x: side * 0.382, rRing: 0.033, rBulb: 0.023 }  // inner parking / side beam
    ];
    optics.forEach(({ x, rRing, rBulb }) => {
      const yC = 0.650;
      const zOptic = getFrontNoseZ(x, yC) + 0.007;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rRing, 0.0045, 8, 20), mats.alloy);
      ring.position.set(x, yC, zOptic);
      ring.rotation.x = -frontSlopeAngle;
      chassisGroup.add(ring);

      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(rBulb, rBulb * 1.15, 0.009, 16), mats.headlight);
      bulb.rotation.x = Math.PI / 2 - frontSlopeAngle;
      bulb.position.set(x, yC, zOptic);
      chassisGroup.add(bulb);
    });

    // Contoured fluted vintage glass lens cleanly proud of optics (+0.015m)
    buildContouredPatch(xIn, xOut, 0.588, 0.712, getFrontNoseZ, 0.015, mats.lensGlass, true, 8, 4);

    // Wrap-around amber corner indicator (front patch mitered flush to side fender corner wrap!)
    const cIn = side > 0 ? 0.638 : -0.742;
    const cOut = side > 0 ? 0.742 : -0.638;
    buildSolidFrame(cIn, cOut - side * 0.008, 0.588, 0.710, getFrontNoseZ, 0.006, 0.006, -0.010, 0.012, mats.trim, true);
    buildContouredPatch(cIn, cOut, 0.588, 0.710, getFrontNoseZ, 0.009, mats.amber, true, 4, 3);
    buildSideCornerWrap(side, 0.588, 0.710, 0.125, getFrontNoseZ, true, 0.009, mats.amber, 5, 3);
  });

  // 4. Bumper Turn Signals, Intercooler Mouth, PIAA Fog Covers, L 555 BAT Plate, Sump Guard
  [-1, 1].forEach((side) => {
    const tIn = side > 0 ? 0.385 : -0.630;
    const tOut = side > 0 ? 0.630 : -0.385;
    buildSolidFrame(tIn, tOut, 0.486, 0.526, getFrontNoseZ, 0.006, 0.006, -0.010, 0.012, mats.trim, true);
    buildContouredPatch(tIn, tOut, 0.486, 0.526, getFrontNoseZ, 0.009, mats.amber, true, 4, 2);
    // Inner white sidelight corner inside bumper lamp cluster (authentic GC8 two-tone bumper lamp)
    const sIn = side > 0 ? 0.385 : -0.455;
    const sOut = side > 0 ? 0.455 : -0.385;
    buildContouredPatch(sIn, sOut, 0.486, 0.526, getFrontNoseZ, 0.010, mats.reverseWhite, true, 2, 2);

    buildSolidFrame(side * 0.505 - 0.112, side * 0.505 + 0.112, 0.285, 0.425, getFrontNoseZ, 0.009, 0.009, -0.010, 0.012, mats.trim, true);
    buildContouredPatch(side * 0.505 - 0.112, side * 0.505 + 0.112, 0.285, 0.425, getFrontNoseZ, 0.010,
      new THREE.MeshStandardMaterial({ map: tex.fogCoverTex, roughness: 0.32 }), true, 4, 2);
  });
  // Lower central bumper intake + detailed bar-and-plate front-mount intercooler core + center strut
  buildSolidFrame(-0.355, 0.355, 0.258, 0.425, getFrontNoseZ, 0.010, 0.010, -0.010, 0.011, mats.trim, true);
  buildContouredPatch(-0.355, 0.355, 0.258, 0.425, getFrontNoseZ, 0.004, mats.trim, true, 6, 2);
  buildContouredPatch(-0.325, 0.325, 0.272, 0.410, getFrontNoseZ, 0.008, mats.intercooler, true, 6, 2);
  buildSolidFasciaBox(-0.010, 0.010, 0.258, 0.425, getFrontNoseZ, 0.004, 0.012, mats.trim, true);

  // Flush front plate (strictly on vertical bumper face y <= 0.545)
  buildContouredPatch(-0.205, 0.205, 0.448, 0.540, getFrontNoseZ, 0.012,
    new THREE.MeshStandardMaterial({ map: tex.frontPlateTex, roughness: 0.35 }), true, 4, 2);

  // Red front rally tow eye peeking beside lower intercooler intake
  const towEye = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 16), mats.caliper);
  towEye.position.set(0.28, 0.27, halfLength + 0.022);
  towEye.rotation.x = Math.PI / 2;
  chassisGroup.add(towEye);

  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.024, 0.56), mats.alloy, [0, 0.215, 1.88], [-0.16, 0, 0]);

  // 5. Authentic 1995 GC8 Rear Taillights, Boot Garnish, Flush Rear Plate, Bumper Shelf & Exhaust
  // Center dark boot garnish recess strictly between left & right taillights (x = -0.265..+0.265)
  buildContouredPatch(-0.268, 0.268, 0.625, 0.830, getRearTailZ, 0.004, mats.trim, false, 6, 3);
  buildContouredPatch(-0.262, 0.262, 0.768, 0.826, getRearTailZ, 0.009, mats.rearGarnish, false, 4, 2);
  // Flush yellow UK L 555 BAT plate centered cleanly beneath SUBARU garnish strip
  buildContouredPatch(-0.205, 0.205, 0.648, 0.752, getRearTailZ, 0.011,
    new THREE.MeshStandardMaterial({ map: tex.rearPlateTex, roughness: 0.35 }), false, 4, 2);

  // Left & Right GC8 Pre-Facelift Two-Tier Taillight Clusters (right above rear bumper step shelf!)
  [-1, 1].forEach((side) => {
    const xIn  = side > 0 ? 0.272 : -0.742;
    const xOut = side > 0 ? 0.742 : -0.272;
    // Solid rubber weatherstrip perimeter seal around each tail cluster
    buildSolidFrame(xIn, xOut - side * 0.008, 0.625, 0.830, getRearTailZ, 0.006, 0.006, -0.012, 0.013, mats.trim, false);
    buildContouredPatch(xIn, xOut, 0.625, 0.830, getRearTailZ, 0.003, mats.trim, false, 6, 3);

    // Upper tier (y = 0.736..0.826): Outer Amber Turn Signal + Inner Clear/White Reverse Lamp
    const aIn = side > 0 ? 0.482 : -0.742;
    const aOut = side > 0 ? 0.742 : -0.482;
    const rIn = side > 0 ? 0.274 : -0.478;
    const rOut = side > 0 ? 0.478 : -0.274;
    buildContouredPatch(aIn, aOut, 0.738, 0.826, getRearTailZ, 0.009, mats.amber, false, 5, 2);
    buildContouredPatch(rIn, rOut, 0.738, 0.826, getRearTailZ, 0.009, mats.reverseWhite, false, 4, 2);

    // Thin horizontal black rubber lens divider separating upper and lower tiers
    buildSolidFasciaBox(xIn, xOut, 0.727, 0.738, getRearTailZ, 0.002, 0.012, mats.trim, false);

    // Lower tier (y = 0.628..0.727): Full-width Deep Crimson Red Tail / Brake / Fog Lens
    buildContouredPatch(xIn, xOut, 0.628, 0.727, getRearTailZ, 0.009, mats.taillightRed, false, 6, 2);

    // True wrap-around rear quarter taillight return lenses (hugging rear fender corners!)
    buildSideCornerWrap(side, 0.738, 0.826, 0.145, getRearTailZ, false, 0.009, mats.amber, 5, 2);
    buildSideCornerWrap(side, 0.727, 0.738, 0.145, getRearTailZ, false, 0.010, mats.trim, 4, 1);
    buildSideCornerWrap(side, 0.628, 0.727, 0.145, getRearTailZ, false, 0.009, mats.taillightRed, 5, 2);

    // Subtle rear bumper lower corner safety reflectors
    const refIn = side > 0 ? 0.51 : -0.63;
    const refOut = side > 0 ? 0.63 : -0.51;
    buildSolidFrame(refIn, refOut, 0.315, 0.348, getRearTailZ, 0.005, 0.005, -0.008, 0.009, mats.trim, false);
    buildContouredPatch(refIn, refOut, 0.315, 0.348, getRearTailZ, 0.007, mats.taillightRed, false, 3, 1);
  });

  // Subtle matte-black loading scuff strip along horizontal rear bumper top step shelf
  addMesh(chassisGroup, new THREE.BoxGeometry(1.06, 0.012, 0.048), mats.trim, [0, 0.586, -2.138], [0.29, 0, 0], false);

  // Right-side Stainless Exhaust Tip
  const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.30 });
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.26, 14), exhaustMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.rotation.z = 0.10;
  exhaust.position.set(0.48, 0.285, -2.08);
  exhaust.castShadow = true;
  exhaust.name = 'exhaustTip';
  const exhaustBore = new THREE.Mesh(
    new THREE.CircleGeometry(0.032, 14),
    new THREE.MeshStandardMaterial({ color: 0x0f1318, roughness: 0.92, metalness: 0.05 })
  );
  exhaustBore.rotation.x = Math.PI / 2;
  exhaustBore.position.y = -0.131;
  exhaust.add(exhaustBore);
  chassisGroup.add(exhaust);

  // Selectable Rear Wings seated flush into trunk deck (y = 0.90)
  const wingGrpA = new THREE.Group();
  wingGrpA.name = 'wingGrpA';
  wingGrpA.position.set(0, 0.90, -1.94);
  addMesh(wingGrpA, new THREE.BoxGeometry(1.44, 0.042, 0.21), mats.bodySolid, [0, 0.115, -0.02], [0.06, 0, 0]);
  [-0.70, 0.70].forEach((wx) => addMesh(wingGrpA, new THREE.BoxGeometry(0.05, 0.14, 0.26), mats.bodySolid, [wx, 0.055, 0.02]));
  addMesh(wingGrpA, new THREE.BoxGeometry(0.06, 0.12, 0.16), mats.bodySolid, [0, 0.05, 0.0]);
  chassisGroup.add(wingGrpA);

  const wingWRC97 = new THREE.Group();
  wingWRC97.name = 'wingWRC97';
  wingWRC97.position.set(0, 0.90, -1.95);
  wingWRC97.visible = false;
  [-0.70, 0.70].forEach((wx) => addMesh(wingWRC97, new THREE.BoxGeometry(0.045, 0.36, 0.36), mats.bodySolid, [wx, 0.165, 0]));
  addMesh(wingWRC97, new THREE.BoxGeometry(1.42, 0.045, 0.26), mats.bodySolid, [0, 0.325, -0.02], [0.14, 0, 0]);
  addMesh(wingWRC97, new THREE.BoxGeometry(1.38, 0.032, 0.17), mats.bodySolid, [0, 0.165, 0.04], [0.06, 0, 0]);
  [-0.24, 0.24].forEach((sx) => addMesh(wingWRC97, new THREE.BoxGeometry(0.035, 0.32, 0.15), mats.bodySolid, [sx, 0.15, 0.02]));
  chassisGroup.add(wingWRC97);

  // 4. Aerodynamic Mirrors, Door Handles, Roof Vent & Antenna
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * 0.78, 0.92, 0.62);
    addMesh(mir, new THREE.BoxGeometry(0.11, 0.028, 0.055), mats.bodySolid, [side * 0.04, 0, 0]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.058, 10, 8), mats.bodySolid, [side * 0.10, 0.01, -0.01]);
    cap.scale.set(1.25, 0.72, 0.88);
    chassisGroup.add(mir);

    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.032, 0.11), mats.trim, [side * 0.84, 0.79, 0.14]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.032, 0.11), mats.trim, [side * 0.84, 0.80, -0.58]);
  });

  const roofVent = new THREE.Group();
  roofVent.position.set(0.14, 1.402, 0.06);
  addMesh(roofVent, new THREE.BoxGeometry(0.17, 0.040, 0.20), mats.bodySolid, [0, 0, 0]);
  addMesh(roofVent, new THREE.BoxGeometry(0.13, 0.024, 0.024), mats.trim, [0, 0, 0.098]);
  chassisGroup.add(roofVent);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.006, 0.50, 6), mats.trim);
  antenna.position.set(-0.14, 1.61, -0.70);
  antenna.rotation.x = -0.32;
  chassisGroup.add(antenna);

  // 5. ZERO-CLIPPING PRODRIVE RALLY MUDFLAPS
  //    Front: z = zFront - archHalfSpan - 0.015 = +0.895m (strictly behind front arch, clear at ±28° lock!)
  //    Rear:  z = zRear  - archHalfSpan - 0.015 = -1.625m (strictly behind rear arch!)
  //    Bottom edge y = 0.095m -> still +55mm above floor even at -0.04m ride height!
  const flapH = 0.135;
  const flapCenterY = 0.095 + flapH * 0.5; // 0.1625m (top at 0.23m, tucked behind lower sill)
  const frontFlapZ = zFront - archHalfSpan - 0.015; // +0.895m
  const rearFlapZ  = zRear  - archHalfSpan - 0.015; // -1.625m

  [frontFlapZ, rearFlapZ].forEach((fz) => {
    [-1, 1].forEach((side) => {
      // Tucked inboard of outer sill (x = ±0.665, width = 0.21 -> outer edge = 0.77 < 0.786 sill)
      addMesh(chassisGroup, new THREE.BoxGeometry(0.21, flapH, 0.012), mats.rubber, [side * 0.665, flapCenterY, fz], [0.06, 0, 0]);
    });
  });

  // 6. Removable Night-Stage 4-Lamp Rally Light Pod (mounted flush on bonnet)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'lightPodGroup';
  lightPodGroup.position.set(0, 0.805, 1.84);
  lightPodGroup.visible = false;
  chassisGroup.add(lightPodGroup);

  addMesh(lightPodGroup, new THREE.BoxGeometry(0.96, 0.14, 0.24), mats.bodySolid, [0, 0.04, -0.04], [0.135, 0, 0]);
  [-0.35, -0.118, 0.118, 0.35].forEach((px, idx) => {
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
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + Z-AXIS WHEELS)
  // -----------------------------------------------------------------------
  const wheelRig = {
    steerPivots: [],
    allPivots: [],
    sideGroups: []
  };

  function createCorner(isFront, side) {
    const trackHalf = isFront ? CAR_SPECS.dim.frontTrackHalf : CAR_SPECS.dim.rearTrackHalf;
    const steerPivot = new THREE.Group();
    steerPivot.name = `${isFront ? 'Front' : 'Rear'}_${side > 0 ? 'Right' : 'Left'}_Pivot`;
    steerPivot.position.set(side * trackHalf, 0.322, isFront ? zFront : zRear);

    // sideGroup aligns local +Z strictly OUTWARD on both left and right sides!
    const sideGroup = new THREE.Group();
    sideGroup.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    steerPivot.add(sideGroup);

    // Non-spinning Brake Rotor + Red AP Racing Caliper mounted strictly INBOARD (z = -0.025)
    const rotorGeo = new THREE.CylinderGeometry(0.158, 0.158, 0.022, 24);
    rotorGeo.rotateX(Math.PI / 2);
    const rotor = new THREE.Mesh(rotorGeo, mats.alloy);
    rotor.position.z = -0.025;
    sideGroup.add(rotor);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.125, 0.052), mats.caliper);
    caliper.position.set(isFront ? -0.118 : 0.118, 0.015, -0.022);
    sideGroup.add(caliper);

    // Container for the spinning Z-axis Speedline wheelAssembly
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
    let currentOuterR = 0.322;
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
  // G. PUBLIC RIG API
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
    wingGrpA.visible = style === 'grpA';
    wingWRC97.visible = style === 'wrc97';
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
  return buildImpreza555();
}
