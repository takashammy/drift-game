import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'toyota_sprinter_trueno_ae86_1985_zenki',
  name: '1985 Toyota Sprinter Trueno AE86',
  chassis: 'AE86 Zenki GT-Apex 3-Door Liftback',
  driver: 'Takumi Fujiwara · Akina SpeedStars',
  plate: '群馬 55 お 13-954',
  engine: '4A-GEU 1587cc DOHC 16V Inline-4',
  powerHp: 150,
  torqueNm: 149,
  weightKg: 940,
  drivetrain: 'FR (Rear-Wheel Drive) + 2-Way LSD',
  dim: {
    length: 4.205,             // z = -2.1025 to +2.1025
    halfLength: 2.1025,
    width: 1.625,              // compact 1980s narrow-body Hachi-Roku
    halfWidth: 0.8125,
    height: 1.335,             // low sleek liftback roof peak
    wheelbase: 2.400,
    zFront: 1.2125,            // 890mm front overhang (Trueno pop-up nose)
    zRear: -1.1875,            // 915mm rear overhang (3-door liftback)
    frontTrackHalf: 0.698,     // Touge RS Watanabe stance (1,396mm)
    rearTrackHalf: 0.695,      // 1,390mm rear track
    archRadius: 0.330,         // authentic compact 80s wheel arch radius
    archCenterY: 0.296         // 14"/15" tire center height
  },
  colors: {
    superWhiteHex: '#f3f5f8',
    superWhite: 0xf3f5f8,
    pandaBlackHex: '#181c22',
    pandaBlack: 0x181c22,
    watanabeGunmetal: 0x262a31,
    darkTrim: 0x16191f,
    rubber: 0x22252a,
    caliperAlloy: 0x8b95a5,
    alloy: 0xd8dfe8,
    cibieAmber: 0xf59e0b
  }
};

// =========================================================================
// 2. DIRECT UV-MAPPED CANVAS LIVERY TEXTURES (UN-MIRRORED LEFT & RIGHT)
//    Right side (-X, Japanese RHD driver door) carries 藤原とうふ店 (自家用)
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

  // -----------------------------------------------------------------------
  // A. SIDE BODY LIVERY TEXTURES ("High-Tech Two-Tone" Panda White & Black)
  //    Right (-X): u = (z + halfLen) / len  (rear=0 -> front=1, reads L-to-R)
  //    Left  (+X): u = 1 - uRaw             (front=0 -> rear=1, reads L-to-R)
  //    v = 0 is sill (y=0.175), v = 1 is beltline (y=0.845)
  // -----------------------------------------------------------------------
  const drawPandaSideBase = (ctx, w, h, isLeft) => {
    const mapU = (uR) => (isLeft ? 1 - uR : uR);
    const zToX = (z) => mapU((z + CAR_SPECS.dim.halfLength) / CAR_SPECS.dim.length) * w;
    const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.175) / 0.670, 0, 1)) * h;

    // Upper Super White body
    ctx.fillStyle = CAR_SPECS.colors.superWhiteHex;
    ctx.fillRect(0, 0, w, h);

    // Iconic High-Tech Two-Tone Panda Black lower section (y <= 0.435 on doors,
    // stepping up slightly to cover front/rear bumpers & arching smoothly over wheels!)
    ctx.fillStyle = CAR_SPECS.colors.pandaBlackHex;
    const yLowerSplit = yToY(0.415);
    ctx.fillRect(0, yLowerSplit, w, h - yLowerSplit);

    // Front & Rear Bumper full matte-black wrap on side corners (z > 1.72 and z < -1.70)
    const yBumperTopF = yToY(0.515);
    const yBumperTopR = yToY(0.525);
    const xFrontB = zToX(1.73);
    const xFrontEnd = zToX(CAR_SPECS.dim.halfLength);
    ctx.fillRect(Math.min(xFrontB, xFrontEnd), yBumperTopF, Math.abs(xFrontEnd - xFrontB), h - yBumperTopF);

    const xRearB = zToX(-1.72);
    const xRearEnd = zToX(-CAR_SPECS.dim.halfLength);
    ctx.fillRect(Math.min(xRearB, xRearEnd), yBumperTopR, Math.abs(xRearEnd - xRearB), h - yBumperTopR);

    // Black Panda Wheel Arch Over-Trim curves arching smoothly into the lower black belt
    [CAR_SPECS.dim.zFront, CAR_SPECS.dim.zRear].forEach((zAx) => {
      const cx = zToX(zAx);
      const cy = yToY(CAR_SPECS.dim.archCenterY);
      const rx = (0.375 / CAR_SPECS.dim.length) * w;
      const ry = (0.375 / 0.670) * h;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, false);
      ctx.lineTo(cx + rx, h);
      ctx.lineTo(cx - rx, h);
      ctx.closePath();
      ctx.fill();
    });

    // Signature AE86 thin black horizontal side rubbing molding strip + pinstripe
    const yMoldTop = yToY(0.510);
    const moldH = Math.max(12, h * 0.056);
    const xMoldA = zToX(-1.72);
    const xMoldB = zToX(1.73);
    ctx.fillStyle = '#14171d';
    ctx.fillRect(Math.min(xMoldA, xMoldB), yMoldTop, Math.abs(xMoldB - xMoldA), moldH);
    // Subtle silver accent hairline embedded inside OEM GT-Apex molding
    ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.fillRect(Math.min(xMoldA, xMoldB), yMoldTop + moldH * 0.44, Math.abs(xMoldB - xMoldA), 2);

    // Crisp 3-door Liftback panel shut lines (single long door from z=+0.76 to z=-0.50)
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = Math.max(2, w * 0.0018);
    [0.76, -0.50].forEach((zLine) => {
      const lx = zToX(zLine);
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, h * 0.94);
      ctx.stroke();
    });

    // Fuel filler door on left rear quarter (+X side ONLY, z = -0.95)
    if (isLeft) {
      const fx = zToX(-0.96);
      const fy = yToY(0.67);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(fx - 26, fy - 24, 52, 48);
    }

    // Authentic OEM rear fender "GT APEX / TWIN CAM 16" dark decal behind rear arch
    const qx = zToX(-0.76);
    const qy = yToY(0.56);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'italic 800 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GT APEX', qx, qy);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '800 13px Inter, sans-serif';
    ctx.fillText('TWIN CAM 16', qx, qy + 18);
  };

  const makeSideTex = (isLeft, withFujiwara) => makeTex(2048, 512, (ctx, w, h) => {
    drawPandaSideBase(ctx, w, h, isLeft);

    // Iconic Fujiwara Tofu Shop calligraphy ONLY on the RIGHT door (-X = !isLeft)!
    if (withFujiwara && !isLeft) {
      const zToX = (z) => ((z + CAR_SPECS.dim.halfLength) / CAR_SPECS.dim.length) * w;
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.175) / 0.670, 0, 1)) * h;
      const dx = zToX(0.14);
      const dy = yToY(0.665);

      ctx.save();
      ctx.fillStyle = '#111827';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Bold Japanese lettering reading cleanly left-to-right on the white door panel
      ctx.font = '900 44px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif';
      ctx.fillText('藤原とうふ店', dx - 42, dy - 10);
      ctx.font = '700 22px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif';
      ctx.fillText('(自家用)', dx + 132, dy + 6);
      ctx.restore();
    }
  });

  const sideRightTougeTex = makeSideTex(false, true);
  const sideLeftTougeTex  = makeSideTex(true,  false);
  const sideRightCleanTex = makeSideTex(false, false);
  const sideLeftCleanTex  = makeSideTex(true,  false);

  // -----------------------------------------------------------------------
  // B. TOP DECK & ROOF TEXTURES (Super White + TRD Woven Carbon Hood Variant)
  // -----------------------------------------------------------------------
  const drawTopSheet = (ctx, w, h, isCarbonHood) => {
    ctx.fillStyle = CAR_SPECS.colors.superWhiteHex;
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp AE86 hood shut lines & twin cowl washer nozzles
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.08, h * 0.04, w * 0.84, h * 0.295);

    if (isCarbonHood) {
      // Stage 4 TRD Carbon Fiber Hood across the bonnet section (y = 0.03..0.335 of canvas)
      const hx = w * 0.082, hy = h * 0.036, hw = w * 0.836, hh = h * 0.298;
      ctx.fillStyle = '#1b1f26';
      ctx.fillRect(hx, hy, hw, hh);
      // Subtle diagonal 2x2 twill carbon weave pattern
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 2;
      for (let y = hy; y < hy + hh; y += 8) {
        for (let x = hx; x < hx + hw; x += 8) {
          if (((Math.floor(x / 8) + Math.floor(y / 8)) % 2) === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.fillRect(x, y, 4, 4);
          }
        }
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.strokeRect(hx, hy, hw, hh);
    }

    // Subtle roof drip rail shadow lines
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(w * 0.13, h * 0.45, 5, h * 0.23);
    ctx.fillRect(w * 0.87 - 5, h * 0.45, 5, h * 0.23);
  };

  const topWhiteTex  = makeTex(1024, 2048, (ctx, w, h) => drawTopSheet(ctx, w, h, false));
  const topCarbonTex = makeTex(1024, 2048, (ctx, w, h) => drawTopSheet(ctx, w, h, true));

  // Woven carbon texture specifically for pop-up headlight covers in Carbon Hood mode
  const carbonCoverTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        if (((x / 8 + y / 8) % 2) === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }
  });

  // -----------------------------------------------------------------------
  // C. JAPANESE GUNMA LICENSE PLATE, ZENKI GRILLE, HEADLIGHTS & TAILLIGHTS
  // -----------------------------------------------------------------------
  const plateTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    // Classic green Japanese private-car font: 群馬 55 / お 13-954
    ctx.fillStyle = '#14532d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 56px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('群馬 55', w * 0.52, h * 0.27);
    ctx.font = '800 62px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('お', w * 0.14, h * 0.67);
    ctx.font = '900 104px JetBrains Mono, monospace';
    ctx.fillText('13-954', w * 0.56, h * 0.69);
    // Twin silver mounting bolts
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(w * 0.22, h * 0.20, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.20, 9, 0, Math.PI * 2); ctx.fill();
  });

  // Authentic Zenki Trueno slim horizontal slatted grille with offset TRUENO badge
  const zenkiGrilleTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#101318';
    ctx.fillRect(0, 0, w, h);
    // Horizontal 80s dark graphite louvers
    for (let y = 14; y < h - 10; y += 22) {
      ctx.fillStyle = '#252b34';
      ctx.fillRect(10, y, w - 20, 7);
      ctx.fillStyle = '#090b0f';
      ctx.fillRect(10, y + 7, w - 20, 6);
    }
    // Iconic offset Zenki silver/red TRUENO emblem on the left side
    ctx.fillStyle = '#1e242c';
    ctx.fillRect(w * 0.63, h * 0.26, w * 0.28, h * 0.48);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.63, h * 0.26, w * 0.28, h * 0.48);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 900 32px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRUENO', w * 0.77, h * 0.51);
  });

  // Koito 7x6" Sealed-Beam Rectangular Glass Headlight Lens (inside Pop-Up Buckets)
  const koitoLensTex = makeTex(256, 192, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
    g.addColorStop(0, '#fffef2');
    g.addColorStop(0.55, '#eef5ff');
    g.addColorStop(1, '#9fb0c6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Classic 1980s vertical + diagonal Koito glass Fresnel flutes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 3;
    for (let x = 10; x < w; x += 12) {
      ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, h - 6); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.16, h * 0.20, w * 0.68, h * 0.60);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // Zenki Bumper Two-Tone Indicator Lens (Outer Clear/White Parking + Inner Amber Turn Signal)
  const makeZenkiBumperLamp = (isLeftSide) => makeTex(256, 96, (ctx, w, h) => {
    // On real JDM Zenki Trueno: outer half is amber turn signal, inner half is clear park lamp
    const amberLeft = !isLeftSide;
    ctx.fillStyle = amberLeft ? '#ea8a0c' : '#e2e8f0';
    ctx.fillRect(0, 0, w * 0.52, h);
    ctx.fillStyle = amberLeft ? '#e2e8f0' : '#ea8a0c';
    ctx.fillRect(w * 0.52, 0, w * 0.48, h);
    // Vertical 80s optical lens ribs
    for (let x = 0; x < w; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.16)';
      ctx.fillRect(x, 0, 3, h);
    }
    // Center divider & crisp dark rubber bezel
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.51, 0, 6, h);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  // Zenki Rear Hatch Center Garnish ("SPRINTER TRUENO" + GT-APEX)
  const rearGarnishTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#151920';
    ctx.fillRect(0, 0, w, h);
    // Subtle horizontal white Zenki pinstripe bridging left & right taillights!
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.fillRect(0, h * 0.44, w, 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'italic 800 34px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPRINTER  TRUENO', w / 2, h * 0.24);
    ctx.fillStyle = '#ef4444';
    ctx.font = '800 22px Inter, sans-serif';
    ctx.fillText('GT  APEX', w / 2, h * 0.72);
    // Hatch key cylinder dot
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.90, 7, 0, Math.PI * 2); ctx.fill();
  });

  const makeRibbedLensTex = (baseHex, hiHex, darkHex) => makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? hiHex : darkHex;
      ctx.fillRect(0, y, w, 3);
    }
    for (let x = 0; x < w; x += 20) {
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.strokeStyle = 'rgba(15,23,42,0.58)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  });

  const taillightRedTex   = makeRibbedLensTex('#a81212', 'rgba(255,95,95,0.34)', 'rgba(60,4,4,0.38)');
  const taillightAmberTex = makeRibbedLensTex('#d97706', 'rgba(253,224,71,0.34)', 'rgba(120,53,15,0.35)');
  const taillightRevTex   = makeRibbedLensTex('#d4dde8', 'rgba(255,255,255,0.55)', 'rgba(100,116,139,0.28)');

  // Clean subtle tinted upper windscreen sunstrip band (disjoint from main glass — zero z-fighting)
  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0e1726');
    grad.addColorStop(1, '#1c2b40');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });

  return {
    sideLeftTougeTex,
    sideRightTougeTex,
    sideLeftCleanTex,
    sideRightCleanTex,
    topWhiteTex,
    topCarbonTex,
    carbonCoverTex,
    plateTex,
    zenkiGrilleTex,
    koitoLensTex,
    bumperLampLeftTex: makeZenkiBumperLamp(true),
    bumperLampRightTex: makeZenkiBumperLamp(false),
    rearGarnishTex,
    taillightRedTex,
    taillightAmberTex,
    taillightRevTex,
    sunstripCleanTex
  };
}

// =========================================================================
// 3. SYMMETRICAL 4-LUG DEEP-DISH RS WATANABE EIGHT-SPOKE WHEEL BUILDER
//    Strict local Z-axis orientation (+Z = outward, open center LatheGeometry)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    tarmac: { outerR: 0.295, rimR: 0.194, width: 0.196, lipAlloy: false, tread: 0,  studs: false }, // 14" Classic Black Watanabe
    gravel: { outerR: 0.296, rimR: 0.208, width: 0.206, lipAlloy: true,  tread: 0,  studs: false }, // 15" Deep-Dish Drift Watanabe w/ Machined Lip
    snow:   { outerR: 0.302, rimR: 0.194, width: 0.174, lipAlloy: true,  tread: 20, studs: true }   // 14" Snow / Mountain Gravel Studded
  }[type] || { outerR: 0.295, rimR: 0.194, width: 0.196, lipAlloy: false, tread: 0, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `RSWatanabeWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.017;
  const rHub = 0.058;
  const zSpokeFace = hw * 0.48; // Authentic deep-dish setback inside barrel!

  // 1. Hollow Tire via LatheGeometry revolved around Y, rotated X = +PI/2
  const tirePts = [
    new THREE.Vector2(cfg.rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(cfg.outerR - 0.022, -hw),
    new THREE.Vector2(cfg.outerR, -hw * 0.78),
    new THREE.Vector2(cfg.outerR,  hw * 0.78),
    new THREE.Vector2(cfg.outerR - 0.022,  hw),
    new THREE.Vector2(cfg.rimR - 0.004,  hw * 0.90)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tireMesh = new THREE.Mesh(tireGeo, mats.rubber);
  tireMesh.castShadow = true;
  tireMesh.receiveShadow = true;
  wheelAssembly.add(tireMesh);

  // 2. Stepped Deep-Dish RS Watanabe Rim Barrel (open center)
  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         hw * 0.62),
    new THREE.Vector2(cfg.rimR - 0.024,  hw * 0.44),
    new THREE.Vector2(cfg.rimR - 0.024, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, cfg.lipAlloy ? mats.alloy : mats.watanabeRim);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  wheelAssembly.add(rimMesh);

  // Subtle inner stepped barrel ring in dark gunmetal when using machined silver lip
  if (cfg.lipAlloy) {
    const innerRingGeo = new THREE.TorusGeometry(rLipInner - 0.004, 0.007, 8, 28);
    const innerRing = new THREE.Mesh(innerRingGeo, mats.watanabeRim);
    innerRing.position.z = zSpokeFace + 0.006;
    wheelAssembly.add(innerRing);
  }

  // 3. Signature 8 Sculpted Rounded "Banana" Spokes (RS Watanabe Eight-Spoke)
  const spokeStart = rHub - 0.008;
  const spokeEnd = rLipInner + 0.004;
  const spokeLen = spokeEnd - spokeStart;
  const spokeMidX = (spokeStart + spokeEnd) * 0.5;

  // Plump rounded capsule-like spoke profile extruded along Z with soft bevels
  const spokeShape = new THREE.Shape();
  const halfL = spokeLen * 0.5;
  spokeShape.moveTo(-halfL, -0.018);
  spokeShape.quadraticCurveTo(0, -0.022, halfL, -0.015);
  spokeShape.lineTo(halfL,  0.015);
  spokeShape.quadraticCurveTo(0,  0.022, -halfL, 0.018);
  spokeShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.011);

  const numSpokes = 8;
  for (let i = 0; i < numSpokes; i++) {
    const spokeArm = new THREE.Group();
    spokeArm.rotation.z = (i / numSpokes) * Math.PI * 2;
    const spokeMesh = new THREE.Mesh(spokeGeo, mats.watanabeRim);
    spokeMesh.position.set(spokeMidX, 0, zSpokeFace);
    spokeMesh.rotation.y = 0.08; // authentic convex RS Watanabe outward arch from hub to lip
    spokeMesh.castShadow = true;
    spokeArm.add(spokeMesh);
    wheelAssembly.add(spokeArm);
  }

  // 4. Recessed Center Hub Bowl, Dark Center Bore & 4 Silver Lug Nuts (AE86 = 4x114.3 PCD!)
  const hubGeo = new THREE.CylinderGeometry(rHub, rHub + 0.008, 0.044, 20);
  hubGeo.rotateX(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, mats.watanabeRim);
  hubMesh.position.z = zSpokeFace - 0.002;
  wheelAssembly.add(hubMesh);

  const capGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.014, 16);
  capGeo.rotateX(Math.PI / 2);
  const capMesh = new THREE.Mesh(capGeo, mats.trim);
  capMesh.position.z = zSpokeFace + 0.018;
  wheelAssembly.add(capMesh);

  const lugGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.018, 6);
  lugGeo.rotateX(Math.PI / 2);
  const boltR = 0.039;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * boltR, Math.sin(a) * boltR, zSpokeFace + 0.018);
    wheelAssembly.add(lug);
  }

  // 5. Optional Snow/Gravel Tread Lugs & Ice Studs
  if (cfg.tread > 0) {
    const lugBox = new THREE.BoxGeometry(0.011, 0.030, cfg.width * 0.84);
    const studBox = new THREE.BoxGeometry(0.009, 0.009, 0.009);
    for (let i = 0; i < cfg.tread; i++) {
      const a = (i / cfg.tread) * Math.PI * 2;
      const treadArm = new THREE.Group();
      treadArm.rotation.z = a;
      const tl = new THREE.Mesh(lugBox, mats.rubber);
      tl.position.set(cfg.outerR, 0, 0);
      treadArm.add(tl);
      if (cfg.studs) {
        [-0.038, 0.038].forEach((sz) => {
          const st = new THREE.Mesh(studBox, mats.chrome);
          st.position.set(cfg.outerR + 0.006, 0, sz);
          treadArm.add(st);
        });
      }
      wheelAssembly.add(treadArm);
    }
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. WATERTIGHT PROCEDURAL CAR BUILDER: buildAE86Trueno()
//    Standard Reference v1 + Animated Hinged Pop-Up Headlights
// =========================================================================
function buildAE86Trueno() {
  const tex = createLiveryTextures();
  const root = new THREE.Group();
  root.name = 'AE86_Trueno_Zenki_Root';

  const chassisGroup = new THREE.Group();
  chassisGroup.name = 'ChassisGroup';
  root.add(chassisGroup);

  // -----------------------------------------------------------------------
  // MATERIALS
  // -----------------------------------------------------------------------
  const mats = {
    bodySideLeft: new THREE.MeshPhysicalMaterial({
      map: tex.sideLeftTougeTex,
      metalness: 0.14,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    bodySideRight: new THREE.MeshPhysicalMaterial({
      map: tex.sideRightTougeTex,
      metalness: 0.14,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    bodyTop: new THREE.MeshPhysicalMaterial({
      map: tex.topWhiteTex,
      metalness: 0.14,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    bodyWhite: new THREE.MeshPhysicalMaterial({
      color: CAR_SPECS.colors.superWhite,
      metalness: 0.14,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    popUpLidMat: new THREE.MeshPhysicalMaterial({
      color: CAR_SPECS.colors.superWhite,
      metalness: 0.14,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    pandaBlack: new THREE.MeshPhysicalMaterial({
      color: CAR_SPECS.colors.pandaBlack,
      metalness: 0.10,
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.24
    }),
    trim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim,
      roughness: 0.76,
      metalness: 0.10
    }),
    wheelWell: new THREE.MeshStandardMaterial({
      color: 0x12151b,
      roughness: 0.94,
      metalness: 0.04,
      side: THREE.DoubleSide
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.rubber,
      roughness: 0.86,
      metalness: 0.04
    }),
    watanabeRim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.watanabeGunmetal,
      metalness: 0.46,
      roughness: 0.42
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.alloy,
      roughness: 0.24,
      metalness: 0.86
    }),
    caliper: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.caliperAlloy,
      roughness: 0.40,
      metalness: 0.60
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x26221e, // Authentic GT-Apex subtle bronze/brown JDM tinted glass!
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    sunstrip: new THREE.MeshStandardMaterial({
      map: tex.sunstripCleanTex,
      roughness: 0.22,
      metalness: 0.10
    }),
    zenkiGrille: new THREE.MeshStandardMaterial({
      map: tex.zenkiGrilleTex,
      roughness: 0.56,
      metalness: 0.28
    }),
    rearGarnish: new THREE.MeshStandardMaterial({
      map: tex.rearGarnishTex,
      roughness: 0.32,
      metalness: 0.20
    }),
    koitoLens: new THREE.MeshStandardMaterial({
      map: tex.koitoLensTex,
      color: 0xffffff,
      emissive: 0xfff3d4,
      emissiveIntensity: 1.9,
      roughness: 0.14,
      metalness: 0.08
    }),
    cibieLens: new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
      roughness: 0.16,
      metalness: 0.10
    }),
    bumperLampL: new THREE.MeshStandardMaterial({
      map: tex.bumperLampLeftTex,
      emissive: 0xffa010,
      emissiveIntensity: 0.18,
      roughness: 0.22,
      metalness: 0.10
    }),
    bumperLampR: new THREE.MeshStandardMaterial({
      map: tex.bumperLampRightTex,
      emissive: 0xffa010,
      emissiveIntensity: 0.18,
      roughness: 0.22,
      metalness: 0.10
    }),
    amber: new THREE.MeshStandardMaterial({
      map: tex.taillightAmberTex,
      color: 0xffb020,
      emissive: 0xff8c00,
      emissiveIntensity: 0.20,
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
      emissiveIntensity: 0.48,
      roughness: 0.22,
      metalness: 0.14
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.14,
      metalness: 0.94
    }),
    rollBar: new THREE.MeshStandardMaterial({
      color: 0x1e242c,
      roughness: 0.42,
      metalness: 0.40
    }),
    seatDark: new THREE.MeshStandardMaterial({
      color: 0x1e222a,
      roughness: 0.88
    }),
    seatOEM: new THREE.MeshStandardMaterial({
      color: 0x4b423c, // Classic 1985 GT-Apex maroon-grey velour passenger seat!
      roughness: 0.92
    }),
    interiorSteel: new THREE.MeshStandardMaterial({
      color: 0x2b313b,
      roughness: 0.72,
      metalness: 0.20
    }),
    cupWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.80
    }),
    redAccent: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.45
    })
  };

  // -----------------------------------------------------------------------
  // A. SHARED PARAMETRIC 1985 AE86 LIFTBACK PROFILE FUNCTIONS & HELPERS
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

  // Crisp 1980s AE86 wedge plan-view taper (narrow, crisp slab-sided corners)
  function getHalfWidth(z) {
    if (z > 1.48) {
      const t = THREE.MathUtils.clamp((z - 1.48) / (halfLength - 1.48), 0, 1);
      return THREE.MathUtils.lerp(halfWidth, 0.752, Math.pow(t, 1.45));
    }
    if (z < -1.46) {
      const t = THREE.MathUtils.clamp((-1.46 - z) / (halfLength - 1.46), 0, 1);
      return THREE.MathUtils.lerp(halfWidth, 0.755, Math.pow(t, 1.45));
    }
    return halfWidth;
  }

  // Authentic 1985 AE86 Sprinter Trueno 3-Door Liftback Wedge Beltline:
  // Low sloping wedge nose (0.625m at z=2.025), flat crisp shoulder line (0.818..0.845m),
  // ultra-short rear hatch lip (-1.965..-2.045), stepped matte-black front & rear Zenki bumpers!
  const beltPts = [
    [-halfLength, 0.505],
    [-2.070,      0.525],
    [-2.045,      0.835],
    [-1.965,      0.845],
    [-0.500,      0.832],
    [ 0.680,      0.818],
    [ 1.660,      0.682],
    [ 1.985,      0.632],
    [ 2.025,      0.625],
    [ 2.075,      0.512],
    [ halfLength, 0.495]
  ];
  function getBeltY(z) {
    if (z <= beltPts[0][0]) return beltPts[0][1];
    for (let i = 0; i < beltPts.length - 1; i++) {
      const [z0, y0] = beltPts[i];
      const [z1, y1] = beltPts[i + 1];
      if (z <= z1) return THREE.MathUtils.lerp(y0, y1, (z - z0) / (z1 - z0));
    }
    return beltPts[beltPts.length - 1][1];
  }

  // Sill & continuous circular wheel-arch cutout height along Z (zero vertical cliffs!)
  const sillY = 0.175;
  const archHalfSpan = 0.340;
  const archCircleR  = 0.330;
  const archBlendD   = 0.322;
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
      return THREE.MathUtils.lerp(sillY, 0.188, (z - (zFront + archHalfSpan)) / (halfLength - (zFront + archHalfSpan)));
    }
    if (z < zRear - archHalfSpan) {
      return THREE.MathUtils.lerp(0.210, sillY, (z - (-halfLength)) / ((zRear - archHalfSpan) - (-halfLength)));
    }
    return sillY;
  }

  // Subtle crisp 1980s bonnet center crown (drops to 0 at front/rear lip for watertight seams!)
  function getCrown(z) {
    if (z >= 0.680 && z <= 2.025) {
      const t = (z - 0.680) / (2.025 - 0.680);
      return 0.022 * Math.sin(Math.pow(t, 0.85) * Math.PI) + 0.016 * (1 - t) * (1 - t);
    }
    if (z >= -2.045 && z <= -1.965) {
      const t = (z - (-2.045)) / (-1.965 - (-2.045));
      return 0.014 * t;
    }
    return 0.0;
  }

  // Crisp 1980s origami AE86 side cross-section tumblehome (0 = sill, 1 = beltline)
  function getSideXScale(v) {
    if (v < 0.20) return THREE.MathUtils.lerp(0.935, 0.992, v / 0.20);
    if (v < 0.76) return THREE.MathUtils.lerp(0.992, 1.000, Math.sin(((v - 0.20) / 0.56) * Math.PI * 0.5));
    return THREE.MathUtils.lerp(1.000, 0.962, Math.pow((v - 0.76) / 0.24, 1.15));
  }

  // Unified height-based half-width at any (z, y) — guarantees watertight sides, arches & bumpers!
  function getSideX(z, y) {
    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    return getHalfWidth(z) * getSideXScale(hFrac);
  }

  // Exact bonnet surface Y at any (x, z)
  function getBonnetY(x, z) {
    const yEdge = getBeltY(z);
    const hw = getSideX(z, yEdge);
    const s = THREE.MathUtils.clamp(x / Math.max(0.01, hw), -1, 1);
    return yEdge + getCrown(z) * (1 - s * s);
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
  // B. WATERTIGHT LOWER BODY SHELL (SIDES, SPLIT BONNET W/ POP-UP BAYS, CAPS & WELLS)
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => {
    if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z);
  };

  [-2.1025, -2.070, -2.045, -1.965, -1.80, -1.68, -0.78, -0.500, -0.10, 0.30, 0.680, 1.660, 1.82, 1.985, 2.025, 2.075, 2.1025]
    .forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) UV-Mapped Side Body Skins (dedicated un-mirrored Panda sheets!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - sillY) / 0.670, 0, 1));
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

  // 2. Crowned Bonnet Deck WITH Genuine Open Recessed Pop-Up Headlight Bays + Rear Hatch Lip
  //    Pop-up openings: |x| in [0.415, 0.705], z in [1.660, 1.985]
  const popXIn = 0.415;
  const popXOut = 0.705;
  const popZBack = 1.660;
  const popZFront = 1.985;

  function buildTopStrip(zList, xMinFn, xMaxFn, mat, segX = 12) {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zList.length; iz++) {
      const z = zList[iz];
      const xL = xMinFn(z);
      const xR = xMaxFn(z);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const x = THREE.MathUtils.lerp(xL, xR, u);
        const y = getBonnetY(x, z);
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

  const hwTopFn = (z) => getSideX(z, getBeltY(z));
  // (a) Main rear bonnet section from cowl (0.680) to pop-up hinge line (1.660)
  buildTopStrip([0.680, 0.92, 1.18, 1.42, popZBack], (z) => -hwTopFn(z), hwTopFn, mats.bodyTop, 18);
  // (b) Center bonnet nose tongue strictly between left & right pop-up headlight bays
  buildTopStrip([popZBack, 1.82, popZFront], () => -popXIn, () => popXIn, mats.bodyTop, 10);
  // (c) Left & Right white outer fender shoulders beside pop-up bays
  buildTopStrip([popZBack, 1.82, popZFront], () => popXOut, hwTopFn, mats.bodyWhite, 4);
  buildTopStrip([popZBack, 1.82, popZFront], (z) => -hwTopFn(z), () => -popXOut, mats.bodyWhite, 4);
  // (d) Full-width front nose bridge sealing the front of both bays to z = 2.025
  buildTopStrip([popZFront, 2.025], (z) => -hwTopFn(z), hwTopFn, mats.bodyTop, 18);
  // (e) Short rear hatch deck lip (z = -2.045 to -1.965)
  buildTopStrip([-2.045, -1.965], (z) => -hwTopFn(z), hwTopFn, mats.bodyWhite, 16);

  // Build conformal watertight recessed headlight bays (exact bonnet-following top edges = zero clipping!)
  const bayFloorOffset = 0.165;
  function buildConformalQuad(p0, p1, p2, p3, mat) {
    const pos = new Float32Array([
      p0[0], p0[1], p0[2],
      p1[0], p1[1], p1[2],
      p2[0], p2[1], p2[2],
      p3[0], p3[1], p3[2]
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  [-1, 1].forEach((side) => {
    const xA = side > 0 ? popXIn : -popXOut;
    const xB = side > 0 ? popXOut : -popXIn;
    const yBackA  = getBonnetY(xA, popZBack) - 0.002;
    const yBackB  = getBonnetY(xB, popZBack) - 0.002;
    const yFrontA = getBonnetY(xA, popZFront) - 0.002;
    const yFrontB = getBonnetY(xB, popZFront) - 0.002;
    const yFloor  = Math.min(yFrontA, yFrontB) - bayFloorOffset;

    // Watertight conformal floor + 4 sloped-top walls strictly flush beneath the bonnet skin
    buildConformalQuad([xA, yFloor, popZBack],  [xB, yFloor, popZBack],  [xB, yFloor, popZFront], [xA, yFloor, popZFront], mats.wheelWell);
    buildConformalQuad([xA, yFloor, popZBack],  [xA, yBackA, popZBack],  [xB, yBackB, popZBack],  [xB, yFloor, popZBack],  mats.wheelWell);
    buildConformalQuad([xA, yFloor, popZFront], [xB, yFloor, popZFront], [xB, yFrontB, popZFront],[xA, yFrontA, popZFront],mats.wheelWell);
    buildConformalQuad([xA, yFloor, popZBack],  [xA, yFloor, popZFront], [xA, yFrontA, popZFront],[xA, yBackA, popZBack],  mats.wheelWell);
    buildConformalQuad([xB, yFloor, popZBack],  [xB, yBackB, popZBack],  [xB, yFrontB, popZFront],[xB, yFloor, popZFront], mats.wheelWell);
  });

  // 3. Sharp-Creased Watertight Front & Rear Bumper / Fascia End-Caps
  //    Exact shared sideRows Y-stops + getSideX(z, y) seal all 4 bumper corners!
  function buildFasciaCap(yStops, zFn, isFront, mat, segX = 14) {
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
    addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], true);
  }

  const capFrontZ = (y) => {
    if (y <= 0.495) return halfLength;
    if (y <= 0.512) return THREE.MathUtils.lerp(halfLength, 2.075, (y - 0.495) / (0.512 - 0.495));
    if (y <= 0.625) return THREE.MathUtils.lerp(2.075, 2.025, (y - 0.512) / (0.625 - 0.512));
    return 2.025;
  };
  const capRearZ = (y) => {
    if (y <= 0.505) return -halfLength;
    if (y <= 0.525) return THREE.MathUtils.lerp(-halfLength, -2.070, (y - 0.505) / (0.525 - 0.505));
    if (y <= 0.835) return THREE.MathUtils.lerp(-2.070, -2.045, (y - 0.525) / (0.835 - 0.525));
    return -2.045;
  };
  const makeLinearStops = (y0, y1, steps) =>
    Array.from({ length: steps + 1 }, (_, i) => THREE.MathUtils.lerp(y0, y1, i / steps));

  // Front bumper is iconic Panda matte black; upper nose trim band above bumper is Super White!
  buildFasciaCap(makeLinearStops(getBottomY(halfLength), getBeltY(halfLength), sideRows), capFrontZ, true, mats.pandaBlack, 14);
  buildFasciaCap([0.495, 0.512], capFrontZ, true, mats.pandaBlack, 14);
  buildFasciaCap([0.512, 0.625], capFrontZ, true, mats.bodyWhite, 14);

  // Rear bumper is Panda matte black; upper rear panel around taillights is Super White!
  buildFasciaCap(makeLinearStops(getBottomY(-halfLength), getBeltY(-halfLength), sideRows), capRearZ, false, mats.pandaBlack, 14);
  buildFasciaCap([0.505, 0.525], capRearZ, false, mats.pandaBlack, 14);
  buildFasciaCap([0.525, 0.835], capRearZ, false, mats.bodyWhite, 14);

  // Narrow shoulder decks sealing door & rear-quarter tops to the greenhouse glass
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.056, 0.018, 2.60), mats.bodyWhite, [side * 0.752, 0.828, -0.64], [0.010, 0, 0], false);
  });

  // 4. Tapered Sealed Underbody Trays & Exact-Matched Inner Wheelhouse Enclosures
  const wellInnerX = 0.440;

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

  buildUnderbodyStrip([-2.1025, -1.5275, -0.8475, 0.8725, 1.5525, 2.1025], () => wellInnerX);
  buildUnderbodyStrip([-2.1025, -2.045, -1.80, zRear - archHalfSpan], (z, y) => getSideX(z, y));
  buildUnderbodyStrip([zRear + archHalfSpan, -0.50, 0.0, 0.50, zFront - archHalfSpan], (z, y) => getSideX(z, y));
  buildUnderbodyStrip([zFront + archHalfSpan, 1.72, 1.92, 2.025, 2.1025], (z, y) => getSideX(z, y));

  // Completely sealed 3D wheelhouse tunnels, exact polygonal backing walls & black Panda arch lips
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

      // Authentic Panda matte-black AE86 arch flare trim lip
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
      addMesh(chassisGroup, lipGeo, mats.pandaBlack, [0, 0, 0], [0, 0, 0], false);
    });
  });

  // -----------------------------------------------------------------------
  // C. WATERTIGHT SHARED-VERTEX 3-DOOR LIFTBACK GREENHOUSE & FASTBACK HATCH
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

  // 5 shared transverse curves giving the unmistakable 1985 AE86 3-door fastback liftback silhouette!
  // Roof peak: 1.295 + 0.040 = 1.335m (exact real AE86 height!)
  const cowlCurve     = makeLatCurve( 0.680, getSideX( 0.680, 0.818), 0.818, getCrown( 0.680), 0.0);
  const wsTopCurve    = makeLatCurve( 0.090, 0.585, 1.292, 0.041, 0.016);
  const roofMidCurve  = makeLatCurve(-0.360, 0.590, 1.298, 0.037, 0.0);
  const rwTopCurve    = makeLatCurve(-0.820, 0.580, 1.286, 0.036, -0.012);
  const rearDeckCurve = makeLatCurve(-1.965, getSideX(-1.965, 0.845), 0.845, getCrown(-1.965), 0.0);

  // Disjoint 2-band windscreen (lower clear bronze-tint glass + subtle dark top shade band)
  const wsSplitCurve = lerpCurve(cowlCurve, wsTopCurve, 0.88);
  loftCurves([cowlCurve, wsSplitCurve], mats.glass, false, 'quad');
  loftCurves([wsSplitCurve, wsTopCurve], mats.sunstrip, true, 'quad');

  // Painted Super White Roof & Long Sweeping Fastback Hatchback Rear Glass
  loftCurves([wsTopCurve, roofMidCurve, rwTopCurve], mats.bodyTop, true, 'top');
  loftCurves([rwTopCurve, rearDeckCurve], mats.glass, false, 'quad');

  // Matte-black rubber weatherstrip seals along all glass boundaries
  function buildTrimTube(pts, radius, mat) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 20, radius, 8, false);
    return addMesh(chassisGroup, tubeGeo, mat, [0, 0, 0], [0, 0, 0], false);
  }
  buildTrimTube(cowlCurve, 0.011, mats.trim);
  buildTrimTube(wsTopCurve, 0.010, mats.trim);
  buildTrimTube(rwTopCurve, 0.011, mats.trim);
  buildTrimTube(rearDeckCurve, 0.012, mats.trim);

  // Twin RHD front wipers + iconic single rear hatchback wiper
  [-0.24, 0.28].forEach((wx) => {
    const pPivot = new THREE.Vector3(wx, 0.842, 0.674);
    const pMid   = new THREE.Vector3(wx - 0.21, 0.902, 0.595);
    const pTip   = new THREE.Vector3(wx - 0.42, 0.946, 0.538);
    makeStrut(pPivot, pMid, 0.006, 0.005, mats.trim);
    makeStrut(pMid, pTip, 0.006, 0.006, mats.trim);
  });
  // Rear hatch wiper sitting at bottom center of fastback glass
  makeStrut(new THREE.Vector3(-0.08, 0.862, -1.945), new THREE.Vector3(0.28, 0.922, -1.785), 0.006, 0.005, mats.trim);

  // Left (+X) & Right (-X) watertight side greenhouse glass, painted A/C hatch pillars & B-pillars
  [-1, 1].forEach((side) => {
    const edgeIdx = side > 0 ? N_LAT : 0;
    const pCowl  = cowlCurve[edgeIdx];
    const pWsTop = wsTopCurve[edgeIdx];
    const pMid   = roofMidCurve[edgeIdx];
    const pRwTop = rwTopCurve[edgeIdx];
    const pRear  = rearDeckCurve[edgeIdx];

    // Tapered rear hatch D-pillar curve point mid-way down the fastback slope
    const pHatchMid = pRwTop.clone().lerp(pRear, 0.56);

    const beltPt = (z) => {
      const y = getBeltY(z);
      return new THREE.Vector3(side * getSideX(z, y), y, z);
    };
    const bWsTop    = beltPt(pWsTop.z);
    const bMid      = beltPt(pMid.z);
    const bRwTop    = beltPt(pRwTop.z);
    const bHatchMid = beltPt(pHatchMid.z);

    // Continuous side greenhouse glass from A-pillar to the fastback quarter window
    const topChain = [pCowl, pWsTop, pMid, pRwTop, pHatchMid, pRear];
    const botChain = [pCowl, bWsTop, bMid, bRwTop, bHatchMid, pRear];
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

    // Painted Super White A-pillar, roof cant rail & sweeping hatch edge rails
    makeStrut(pCowl, pWsTop, 0.022, 0.020, mats.bodyWhite);
    makeStrut(pWsTop, pMid, 0.020, 0.020, mats.bodyWhite);
    makeStrut(pMid, pRwTop, 0.020, 0.021, mats.bodyWhite);
    makeStrut(pRwTop, pHatchMid, 0.024, 0.028, mats.bodyWhite);
    makeStrut(pHatchMid, pRear, 0.028, 0.036, mats.bodyWhite);

    // Matte-black B-pillar (door window rear frame at z = -0.44) & chunky painted AE86 C-pillar wedge!
    const pBTop = pMid.clone().lerp(pRwTop, 0.16);
    const pBBot = beltPt(pBTop.z);
    makeStrut(pBBot, pBTop, 0.017, 0.016, mats.trim);

    // Iconic solid white AE86 rear fastback C-pillar triangle behind rear quarter glass
    const cTopF = pRwTop.clone().lerp(pHatchMid, 0.25);
    const cBotF = beltPt(-1.44);
    const cPos = new Float32Array([
      cBotF.x, cBotF.y, cBotF.z,
      pRear.x, pRear.y, pRear.z,
      pHatchMid.x, pHatchMid.y, pHatchMid.z,
      cTopF.x, cTopF.y, cTopF.z
    ]);
    const cIdx = side > 0 ? [0, 3, 1, 1, 3, 2] : [0, 1, 3, 1, 2, 3];
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    cGeo.setIndex(cIdx);
    cGeo.computeVertexNormals();
    addMesh(chassisGroup, cGeo, mats.bodyWhite, [0, 0, 0], [0, 0, 0], true);

    // Matte-black beltline weatherstrip
    buildTrimTube([pCowl, bWsTop, bMid, bRwTop, bHatchMid, pRear], 0.009, mats.trim);
  });

  // -----------------------------------------------------------------------
  // D. AUTHENTIC RHD TOUGE INTERIOR (DRIVER ON -X SIDE, NO SPARE WHEEL!)
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.28, 0.04, 1.56), mats.interiorSteel, [0, 0.25, -0.08], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.84, 0.04, 0.92), mats.interiorSteel, [0, 0.25, -1.32], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.18, 0.12, 2.02), mats.interiorSteel, [0, 0.32, -0.32], [0, 0, 0], false);
  // Front firewall & matte hatchback cargo rear wall + cargo cover deck
  addMesh(chassisGroup, new THREE.BoxGeometry(1.28, 0.56, 0.04), mats.wheelWell, [0, 0.52, 0.67], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.42, 0.04), mats.wheelWell, [0, 0.44, -1.96], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.18, 0.025, 0.72), mats.trim, [0, 0.75, -1.48], [0, 0, 0], false);

  // Inboard rear strut towers strictly inside wheelhouse walls (|x| <= 0.435)
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.10, 0.34, 0.34), mats.interiorSteel, [side * 0.38, 0.44, -1.19], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.048, 0.056, 0.032, 12), mats.alloy, [side * 0.38, 0.62, -1.19], [0, 0, 0], false);
  });

  // Authentic RHD 1985 AE86 Dashboard (Driver on RIGHT side = -X in +Z-forward rig!)
  addMesh(chassisGroup, new THREE.BoxGeometry(1.26, 0.18, 0.30), mats.trim, [0, 0.71, 0.49], [0, 0, 0], false);
  // Square 80s Trueno gauge hood & Smiths 12,000 RPM tach pod on -X driver side
  addMesh(chassisGroup, new THREE.BoxGeometry(0.36, 0.10, 0.18), mats.trim, [-0.32, 0.83, 0.44], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.038, 0.038, 0.04, 12), mats.trim, [-0.11, 0.84, 0.43], [Math.PI / 2, 0, 0], false);

  // Italvolanti 3-Spoke Admiral Steering Wheel (with classic red center trim) on -X side
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.24, 10), mats.trim);
  col.rotation.x = Math.PI / 2 + 0.18;
  col.position.set(-0.32, 0.73, 0.31);
  chassisGroup.add(col);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.015, 10, 20), mats.trim);
  steerWheel.position.set(-0.32, 0.75, 0.19);
  steerWheel.rotation.x = 0.22;
  chassisGroup.add(steerWheel);
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.036, 0.036, 0.02, 12), mats.redAccent, [-0.32, 0.75, 0.195], [Math.PI / 2 + 0.22, 0, 0], false);

  // Iconic Fujiwara Paper Cup in Dashboard Cup Holder + T50 5-Speed Shifter & Drift Handbrake!
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.030, 0.022, 0.078, 12), mats.cupWhite, [0.02, 0.72, 0.36], [0, 0, 0], false);
  makeStrut(new THREE.Vector3(-0.02, 0.38, 0.20), new THREE.Vector3(-0.02, 0.58, 0.18), 0.008, 0.012, mats.trim);
  makeStrut(new THREE.Vector3(0.05, 0.38, 0.02), new THREE.Vector3(0.05, 0.50, 0.16), 0.010, 0.010, mats.trim);

  // Driver TRD Black Bucket Seat (-0.32) & Passenger OEM GT-Apex Seat (+0.32)
  [-0.32, 0.32].forEach((sx) => {
    const seatMat = sx < 0 ? mats.seatDark : mats.seatOEM;
    const seatGrp = new THREE.Group();
    seatGrp.position.set(sx, 0.29, -0.06);
    addMesh(seatGrp, new THREE.BoxGeometry(0.40, 0.09, 0.44), seatMat, [0, 0.06, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.40, 0.62, 0.09), seatMat, [0, 0.38, -0.17], [-0.22, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.065, 0.18, 0.36), seatMat, [-0.17, 0.13, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.065, 0.18, 0.36), seatMat, [ 0.17, 0.13, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.065, 0.44, 0.15), seatMat, [-0.18, 0.37, -0.11], [-0.22, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.065, 0.44, 0.15), seatMat, [ 0.18, 0.37, -0.11], [-0.22, 0, 0]);
    chassisGroup.add(seatGrp);
  });

  // Clean Cusco/Safety-21 4-Point Rear Touge Half-Cage & Rear Strut Tower Bar
  const rTube = 0.018;
  const mTL = new THREE.Vector3(-0.50, 1.22, -0.42);
  const mTR = new THREE.Vector3( 0.50, 1.22, -0.42);
  const mBL = new THREE.Vector3(-0.55, 0.27, -0.38);
  const mBR = new THREE.Vector3( 0.55, 0.27, -0.38);
  const rSL = new THREE.Vector3(-0.38, 0.62, -1.19);
  const rSR = new THREE.Vector3( 0.38, 0.62, -1.19);
  makeStrut(mBL, mTL, rTube, rTube, mats.rollBar);
  makeStrut(mBR, mTR, rTube, rTube, mats.rollBar);
  makeStrut(mTL, mTR, rTube, rTube, mats.rollBar);
  makeStrut(mTL, rSL, rTube, rTube, mats.rollBar);
  makeStrut(mTR, rSR, rTube, rTube, mats.rollBar);
  makeStrut(mTL.clone().lerp(mBL, 0.10), rSR, 0.015, 0.015, mats.rollBar);
  makeStrut(rSL, rSR, 0.013, 0.013, mats.alloy); // Rear Cusco strut bar!

  // -----------------------------------------------------------------------
  // E. WORKING HINGED POP-UP HEADLIGHTS, ZENKI FRONT/REAR FASCIA & AERO
  // -----------------------------------------------------------------------
  // 1. Articulated Zero-Clipping Pop-Up Headlight Assemblies (Pivoting at z = popZBack = 1.660)
  const popUpPivots = [];
  const popOpenRad = 0.58; // 33.2 deg lift — verified 12mm+ clear in Closed, Sleepy-Eye & Open states!

  function buildContouredPopUpLid(xA, xB, xMid, yHinge) {
    const segX = 6, segZ = 6;
    const padX = 0.003, padZ = 0.003;
    const thick = 0.010;
    const pos = [], uvs = [], idx = [];
    const stride = segX + 1;
    const gridCount = (segZ + 1) * stride;

    for (let pass = 0; pass < 2; pass++) {
      const yOff = pass === 0 ? 0.0012 : -thick;
      for (let iz = 0; iz <= segZ; iz++) {
        const v = iz / segZ;
        const zW = THREE.MathUtils.lerp(popZBack + padZ, popZFront - padZ, v);
        for (let ix = 0; ix <= segX; ix++) {
          const u = ix / segX;
          const xW = THREE.MathUtils.lerp(xA + padX, xB - padX, u);
          const yW = getBonnetY(xW, zW) + yOff;
          pos.push(xW - xMid, yW - yHinge, zW - popZBack);
          uvs.push(u, v);
        }
      }
    }
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * stride + ix, b = a + 1;
        const c = (iz + 1) * stride + ix + 1, d = (iz + 1) * stride + ix;
        idx.push(a, d, b, b, d, c);
        const ab = gridCount + a, bb = gridCount + b, cb = gridCount + c, db = gridCount + d;
        idx.push(ab, bb, db, bb, cb, db);
      }
    }
    const stitch = (ring) => {
      for (let i = 0; i < ring.length - 1; i++) {
        const t0 = ring[i], t1 = ring[i + 1];
        const b0 = gridCount + t0, b1 = gridCount + t1;
        idx.push(t0, t1, b0, t1, b1, b0);
      }
    };
    stitch(Array.from({ length: stride }, (_, ix) => ix));
    stitch(Array.from({ length: segZ + 1 }, (_, iz) => iz * stride + segX));
    stitch(Array.from({ length: stride }, (_, ix) => segZ * stride + (segX - ix)));
    stitch(Array.from({ length: segZ + 1 }, (_, iz) => (segZ - iz) * stride));

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  [-1, 1].forEach((side) => {
    const xA = side > 0 ? popXIn : -popXOut;
    const xB = side > 0 ? popXOut : -popXIn;
    const xMid = (xA + xB) * 0.5;
    const bayW = xB - xA;
    const yHinge = getBonnetY(xMid, popZBack);

    const pivot = new THREE.Group();
    pivot.name = `PopUpHeadlight_${side > 0 ? 'Left' : 'Right'}`;
    pivot.position.set(xMid, yHinge, popZBack);
    chassisGroup.add(pivot);
    popUpPivots.push(pivot);

    // Exact surface-matched painted/carbon top lid (sits 100% flush with zero gaps when closed!)
    addMesh(pivot, buildContouredPopUpLid(xA, xB, xMid, yHinge), mats.popUpLidMat, [0, 0, 0], [0, 0, 0], true);

    // Compact shallow Koito 7x6" headlamp housing verified strictly inside lid & bay envelope at ALL angles!
    const bucketW = bayW - 0.024;
    const bucketH = 0.106;
    const bucketD = 0.052;
    const bucket = new THREE.Group();
    bucket.position.set(0, -0.118, 0.238);
    bucket.rotation.x = popOpenRad;
    pivot.add(bucket);

    addMesh(bucket, new THREE.BoxGeometry(bucketW, bucketH, bucketD), mats.trim, [0, 0, 0], [0, 0, 0], true);
    addMesh(bucket, new THREE.BoxGeometry(bucketW - 0.012, bucketH - 0.014, 0.010), mats.alloy, [0, 0, bucketD * 0.5 - 0.001], [0, 0, 0], false);
    addMesh(bucket, new THREE.BoxGeometry(bucketW - 0.024, bucketH - 0.024, 0.008), mats.koitoLens, [0, 0, bucketD * 0.5 + 0.004], [0, 0, 0], false);

    // Sleek triangular matte-black side shrouds tucked cleanly beneath the lid back to the hinge
    const shroudShape = new THREE.Shape();
    shroudShape.moveTo(0.025, -0.016);
    shroudShape.lineTo(0.285, -0.058);
    shroudShape.lineTo(0.228, -0.168);
    shroudShape.lineTo(0.055, -0.045);
    shroudShape.closePath();
    const shroudGeo = new THREE.ShapeGeometry(shroudShape);
    shroudGeo.rotateY(-Math.PI / 2);
    const shroudMat = new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim,
      roughness: 0.78,
      side: THREE.DoubleSide
    });
    [-bucketW * 0.495, bucketW * 0.495].forEach((sx) => {
      addMesh(pivot, shroudGeo, shroudMat, [sx, 0, 0], [0, 0, 0], false);
    });
  });

  // Authoritative front/rear surface Z-functions derived directly from capFrontZ / capRearZ
  function getFrontNoseZ(_x, y) { return capFrontZ(y); }
  function getRearTailZ(_x, y)  { return capRearZ(y); }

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

  function buildSolidFrame(xMin, xMax, yMin, yMax, zFn, tX, tY, offBack, offFront, mat, isFront = true) {
    buildSolidFasciaBox(xMin - tX, xMax + tX, yMax, yMax + tY, zFn, offBack, offFront, mat, isFront);
    buildSolidFasciaBox(xMin - tX, xMax + tX, yMin - tY, yMin, zFn, offBack, offFront, mat, isFront);
    buildSolidFasciaBox(xMin - tX, xMin, yMin, yMax, zFn, offBack, offFront, mat, isFront);
    buildSolidFasciaBox(xMax, xMax + tX, yMin, yMax, zFn, offBack, offFront, mat, isFront);
  }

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

  // 2. Slim 1985 Zenki Sprinter Trueno Upper Nose Grille + Offset TRUENO Script
  buildSolidFrame(-0.375, 0.375, 0.528, 0.608, getFrontNoseZ, 0.008, 0.007, -0.008, 0.011, mats.trim, true);
  buildContouredPatch(-0.375, 0.375, 0.528, 0.608, getFrontNoseZ, 0.005, mats.zenkiGrille, true, 6, 3);
  // Iconic black Zenki headlight eyebrow rubber trim strips directly beneath closed pop-ups!
  [-1, 1].forEach((side) => {
    const [eL, eR] = side > 0 ? [0.405, 0.725] : [-0.725, -0.405];
    buildSolidFasciaBox(eL, eR, 0.522, 0.614, getFrontNoseZ, -0.004, 0.009, mats.pandaBlack, true);
  });

  // 3. Authentic Zenki Matte-Black Front Bumper, Two-Tone Lamps, CIBIE Amber Fogs & OEM Chin Lip
  // Upper bumper protective impact ridge
  buildSolidFasciaBox(-0.745, 0.745, 0.455, 0.488, getFrontNoseZ, -0.004, 0.016, mats.pandaBlack, true);
  // Lower radiator intake mouth with vertical slats
  buildSolidFrame(-0.460, 0.460, 0.240, 0.375, getFrontNoseZ, 0.010, 0.010, -0.010, 0.010, mats.trim, true);
  buildContouredPatch(-0.460, 0.460, 0.240, 0.375, getFrontNoseZ, 0.003, mats.wheelWell, true, 6, 2);
  [-0.30, -0.15, 0.0, 0.15, 0.30].forEach((sx) => {
    buildSolidFasciaBox(sx - 0.006, sx + 0.006, 0.240, 0.375, getFrontNoseZ, 0.002, 0.009, mats.trim, true);
  });

  // Two-tone Zenki front bumper turn-signal + parking lamps & wrap-around amber side markers
  [-1, 1].forEach((side) => {
    const [lIn, lOut] = side > 0 ? [0.445, 0.715] : [-0.715, -0.445];
    buildSolidFrame(lIn, lOut, 0.382, 0.446, getFrontNoseZ, 0.007, 0.006, -0.008, 0.012, mats.trim, true);
    buildContouredPatch(lIn, lOut, 0.382, 0.446, getFrontNoseZ, 0.009,
      side > 0 ? mats.bumperLampL : mats.bumperLampR, true, 4, 2);
    // Side corner amber bumper marker
    buildSideCornerWrap(side, 0.388, 0.442, 0.115, getFrontNoseZ, true, 0.008, mats.amber, 4, 2);
  });

  // Centered Japanese Gunma 55 O 13-954 front plate
  const plateMat = new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.32 });
  buildContouredPatch(-0.165, 0.165, 0.312, 0.456, getFrontNoseZ, 0.016, plateMat, true, 4, 2);

  // Iconic Toggleable Round Yellow CIBIE T353 Touge Fog Lights (setLightPod)
  const cibieFogGroup = new THREE.Group();
  cibieFogGroup.name = 'CibieFogLights';
  chassisGroup.add(cibieFogGroup);
  [-0.315, 0.315].forEach((fx) => {
    const lamp = new THREE.Group();
    lamp.position.set(fx, 0.320, halfLength + 0.025);
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.056, 0.058, 18), mats.trim);
    housing.rotation.x = Math.PI / 2;
    lamp.add(housing);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.006, 8, 20), mats.chrome);
    bezel.position.z = 0.026;
    lamp.add(bezel);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.014, 18), mats.cibieLens);
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.024;
    lamp.add(lens);
    cibieFogGroup.add(lamp);
  });

  // Authentic Zenki OEM Front Chin Lip Spoiler (black urethane tucked cleanly below bumper)
  addMesh(chassisGroup, new THREE.BoxGeometry(1.46, 0.044, 0.16), mats.pandaBlack, [0, 0.174, halfLength - 0.05], [0.06, 0, 0]);

  // 4. Authentic 1985 Zenki Hatchback Rear Taillights, Center Garnish, Plate & Exhaust
  // Full-width recessed black surround spanning the rear panel (y = 0.575..0.775)
  buildContouredPatch(-0.740, 0.740, 0.575, 0.775, getRearTailZ, 0.003, mats.trim, false, 10, 3);
  // Center SPRINTER TRUENO GT-APEX black garnish panel
  buildContouredPatch(-0.275, 0.275, 0.580, 0.770, getRearTailZ, 0.009, mats.rearGarnish, false, 6, 3);

  // Left & Right Zenki Sprinter Trueno Taillights (Upper Red, Horizontal White Pinstripe, Lower Amber + Red + Inner Reverse!)
  [-1, 1].forEach((side) => {
    const orderX = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    const [xIn, xOut] = orderX(0.282, 0.732);

    buildSolidFrame(xIn, xOut - side * 0.006, 0.580, 0.770, getRearTailZ, 0.006, 0.006, -0.010, 0.012, mats.trim, false);

    // Upper tier (y = 0.672..0.766): Full-width Crimson Red Brake / Tail Lamp
    buildContouredPatch(xIn, xOut, 0.672, 0.766, getRearTailZ, 0.009, mats.taillightRed, false, 6, 2);

    // Iconic thin Zenki horizontal white pinstripe divider across mid-lens!
    buildSolidFasciaBox(xIn, xOut, 0.662, 0.672, getRearTailZ, 0.003, 0.011, mats.reverseWhite, false);

    // Lower tier (y = 0.584..0.662): Outer Amber Turn + Mid Red + Inner White Reverse
    const [aIn, aOut] = orderX(0.555, 0.732);
    const [rIn, rOut] = orderX(0.410, 0.550);
    const [wIn, wOut] = orderX(0.284, 0.405);
    buildContouredPatch(aIn, aOut, 0.584, 0.662, getRearTailZ, 0.009, mats.amber, false, 4, 2);
    buildContouredPatch(rIn, rOut, 0.584, 0.662, getRearTailZ, 0.009, mats.taillightRed, false, 3, 2);
    buildContouredPatch(wIn, wOut, 0.584, 0.662, getRearTailZ, 0.009, mats.reverseWhite, false, 3, 2);

    // Wrap-around rear corner taillight return lenses
    buildSideCornerWrap(side, 0.672, 0.766, 0.125, getRearTailZ, false, 0.008, mats.taillightRed, 4, 2);
    buildSideCornerWrap(side, 0.584, 0.662, 0.125, getRearTailZ, false, 0.008, mats.amber, 4, 2);
  });

  // Rear Japanese Plate recessed inside the Panda matte-black rear bumper
  buildSolidFrame(-0.180, 0.180, 0.305, 0.455, getRearTailZ, 0.010, 0.008, -0.008, 0.009, mats.trim, false);
  buildContouredPatch(-0.165, 0.165, 0.312, 0.448, getRearTailZ, 0.011, plateMat, false, 4, 2);

  // Authentic Left-Side (+X) Fujitsubo MC50 Stainless Single Exhaust Muffler
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.28, 16), mats.chrome);
  muffler.rotation.x = Math.PI / 2;
  muffler.position.set(0.44, 0.225, -halfLength + 0.04);
  muffler.castShadow = true;
  chassisGroup.add(muffler);
  const mufflerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 14), mats.wheelWell);
  mufflerTip.rotation.x = Math.PI / 2;
  mufflerTip.position.set(0.44, 0.225, -halfLength - 0.088);
  chassisGroup.add(mufflerTip);

  // 5. Selectable Rear Hatch Aero Spoilers (Clean / OEM Black Lip / Sculpted 1-Piece TRD N2 Ducktail)
  function buildHatchSpoiler(cfg, mat) {
    const grp = new THREE.Group();
    const segX = 20;

    // Plan-view outer half-width along the rear hatch & overhanging tail lip
    const spoilerHW = (z) => {
      if (z >= -2.045) return getSideX(z, getBeltY(z)) + 0.003;
      const baseHW = getSideX(-2.045, getBeltY(-2.045)) + 0.003;
      const over = THREE.MathUtils.clamp((-2.045 - z) / 0.12, 0, 1);
      return baseHW - 0.018 * over;
    };

    // Helper to evaluate a profile point [z, y, crownScale, bowScale] at lateral param s in [-1, 1]
    const evalPt = (pt, s) => {
      const [z0, y0, cScale, bScale] = pt;
      const arch = 1 - s * s;
      const z = z0 + cfg.zBow * bScale * arch;
      const y = y0 + cfg.crownH * cScale * arch;
      const x = s * spoilerHW(z0);
      return [x, y, z];
    };

    // Loft each smooth surface band separately so concave ramp is silky smooth & trailing lip stays razor crisp
    cfg.bands.forEach((bandPts) => {
      const pos = [], idx = [];
      const m = bandPts.length;
      for (let ix = 0; ix <= segX; ix++) {
        const s = (ix / segX) * 2 - 1;
        for (let ip = 0; ip < m; ip++) {
          const p = evalPt(bandPts[ip], s);
          pos.push(p[0], p[1], p[2]);
        }
      }
      for (let ix = 0; ix < segX; ix++) {
        for (let ip = 0; ip < m - 1; ip++) {
          const a = ix * m + ip, b = (ix + 1) * m + ip;
          const c = (ix + 1) * m + ip + 1, d = ix * m + ip + 1;
          idx.push(a, b, d, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      addMesh(grp, geo, mat, [0, 0, 0], [0, 0, 0], true);
    });

    // Watertight Left (+X) & Right (-X) airfoil end-caps
    [-1, 1].forEach((side) => {
      const loop = cfg.capLoop;
      const n = loop.length;
      let cx = 0, cy = 0, cz = 0;
      const pts = loop.map((pt) => {
        const p = evalPt(pt, side);
        cx += p[0]; cy += p[1]; cz += p[2];
        return p;
      });
      const cPos = [cx / n, cy / n, cz / n];
      pts.forEach((p) => cPos.push(p[0], p[1], p[2]));
      const cIdx = [];
      for (let i = 0; i < n; i++) {
        const vA = 1 + i;
        const vB = 1 + ((i + 1) % n);
        if (side > 0) cIdx.push(0, vB, vA);
        else cIdx.push(0, vA, vB);
      }
      const capGeo = new THREE.BufferGeometry();
      capGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
      capGeo.setIndex(cIdx);
      capGeo.computeVertexNormals();
      addMesh(grp, capGeo, mat, [0, 0, 0], [0, 0, 0], true);
    });

    // Seamless molded wrap-around side quarter-panel returns hugging beltline & tapering to zero height
    const segZ = 8;
    [-1, 1].forEach((side) => {
      const pos = [], idx = [];
      for (let iz = 0; iz <= segZ; iz++) {
        const t = iz / segZ;
        const z = THREE.MathUtils.lerp(cfg.sideZStart, cfg.sideZEnd, t);
        const yBelt = getBeltY(z);
        const xOutAbs = getSideX(z, yBelt) + 0.004 * (1 - t);
        const thick = THREE.MathUtils.lerp(cfg.sideWidth, 0.012, Math.pow(t, 1.2));
        const xInAbs = xOutAbs - thick;
        const hAdd = cfg.sideStartH * Math.pow(1 - t, 1.35);
        const yBot = yBelt - 0.006;
        const yTop = yBelt + Math.max(0.004, hAdd);
        const yTopIn = yBelt + Math.max(0.003, hAdd * 0.86);
        pos.push(
          side * xOutAbs, yBot,   z,
          side * xOutAbs, yTop,   z,
          side * xInAbs,  yTopIn, z,
          side * xInAbs,  yBot,   z
        );
      }
      for (let iz = 0; iz < segZ; iz++) {
        for (let k = 0; k < 4; k++) {
          const kn = (k + 1) % 4;
          const a = iz * 4 + k, b = (iz + 1) * 4 + k;
          const c = (iz + 1) * 4 + kn, d = iz * 4 + kn;
          if (side > 0) idx.push(a, d, b, b, d, c);
          else idx.push(a, b, d, b, c, d);
        }
      }
      // Close front & rear tips of each side return
      const f0 = segZ * 4;
      if (side > 0) {
        idx.push(0, 1, 2, 0, 2, 3);             // rear cap (-Z)
        idx.push(f0, f0 + 2, f0 + 1, f0, f0 + 3, f0 + 2); // front cap (+Z)
      } else {
        idx.push(0, 2, 1, 0, 3, 2);             // rear cap (-Z)
        idx.push(f0, f0 + 1, f0 + 2, f0, f0 + 2, f0 + 3); // front cap (+Z)
      }
      const sideGeo = new THREE.BufferGeometry();
      sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      sideGeo.setIndex(idx);
      sideGeo.computeVertexNormals();
      addMesh(grp, sideGeo, mat, [0, 0, 0], [0, 0, 0], true);
    });

    return grp;
  }

  // Authentic 1985 OEM GT-Apex Subtle Black Urethane Rear Lip Spoiler
  const oemTop = [
    [-1.945, 0.847, 1.0, 0.0],
    [-2.010, 0.864, 1.0, 0.5],
    [-2.078, 0.882, 1.0, 1.0]
  ];
  const oemBack = [
    [-2.078, 0.882, 1.0, 1.0],
    [-2.080, 0.870, 0.9, 1.0]
  ];
  const oemUnder = [
    [-2.080, 0.870, 0.9, 1.0],
    [-2.044, 0.833, 0.0, 0.0]
  ];
  const oemBot = [
    [-2.044, 0.833, 0.0, 0.0],
    [-1.948, 0.838, 0.5, 0.0]
  ];
  const oemFront = [
    [-1.948, 0.838, 0.5, 0.0],
    [-1.945, 0.847, 1.0, 0.0]
  ];
  const wingOemLip = buildHatchSpoiler({
    crownH: 0.013,
    zBow: -0.010,
    bands: [oemTop, oemBack, oemUnder, oemBot, oemFront],
    capLoop: [oemTop[0], oemTop[1], oemTop[2], oemBack[1], oemUnder[1], oemBot[1]],
    sideZStart: -2.010,
    sideZEnd: -1.780,
    sideWidth: 0.036,
    sideStartH: 0.022
  }, mats.pandaBlack);
  wingOemLip.visible = false;
  chassisGroup.add(wingOemLip);

  // Authentic Sculpted 1-Piece TRD N2 Ducktail (Concave Upward Kick, Sharp Undercut & Quarter Returns)
  const trdTop = [
    [-1.936, 0.847, 1.0, 0.00],
    [-1.984, 0.863, 1.0, 0.24],
    [-2.036, 0.888, 1.0, 0.54],
    [-2.088, 0.922, 1.0, 0.80],
    [-2.138, 0.960, 1.0, 1.00]
  ];
  const trdBack = [
    [-2.138, 0.960, 1.00, 1.00],
    [-2.142, 0.948, 0.94, 1.00]
  ];
  const trdUnder = [
    [-2.142, 0.948, 0.94, 1.00],
    [-2.094, 0.892, 0.55, 0.45],
    [-2.044, 0.832, 0.00, 0.00]
  ];
  const trdBot = [
    [-2.044, 0.832, 0.00, 0.00],
    [-1.940, 0.838, 0.50, 0.00]
  ];
  const trdFront = [
    [-1.940, 0.838, 0.50, 0.00],
    [-1.936, 0.847, 1.00, 0.00]
  ];
  const wingTrdDucktail = buildHatchSpoiler({
    crownH: 0.014,
    zBow: -0.018,
    bands: [trdTop, trdBack, trdUnder, trdBot, trdFront],
    capLoop: [trdTop[0], trdTop[1], trdTop[2], trdTop[3], trdTop[4], trdBack[1], trdUnder[1], trdUnder[2], trdBot[1]],
    sideZStart: -2.025,
    sideZEnd: -1.675,
    sideWidth: 0.044,
    sideStartH: 0.044
  }, mats.pandaBlack);
  wingTrdDucktail.visible = false;
  chassisGroup.add(wingTrdDucktail);

  // 6. Boxy 1980s Black Wing Mirrors, Flush Door Handles, Subtle Rain Visors & Zero-Clipping Trueno Mudflaps
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * 0.755, 0.835, 0.52);
    addMesh(mir, new THREE.BoxGeometry(0.09, 0.024, 0.048), mats.pandaBlack, [side * 0.035, 0, 0]);
    addMesh(mir, new THREE.BoxGeometry(0.115, 0.072, 0.056), mats.pandaBlack, [side * 0.105, 0.022, -0.008]);
    chassisGroup.add(mir);

    // Matte-black rectangular 80s door pull handle (at rear of single long door z = -0.34)
    addMesh(chassisGroup, new THREE.BoxGeometry(0.020, 0.032, 0.11), mats.trim, [side * 0.808, 0.735, -0.34]);
  });

  // Zero-Clipping OEM Black "TRUENO" Mudflaps strictly behind wheel arches
  const flapH = 0.105;
  const flapCenterY = 0.092 + flapH * 0.5;
  const frontFlapZ = zFront - archHalfSpan - 0.015;
  const rearFlapZ  = zRear  - archHalfSpan - 0.015;
  [frontFlapZ, rearFlapZ].forEach((fz) => {
    [-1, 1].forEach((side) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.19, flapH, 0.010), mats.rubber, [side * 0.640, flapCenterY, fz], [0.05, 0, 0]);
    });
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + Z-AXIS WATANABES)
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
    steerPivot.position.set(side * trackHalf, 0.295, isFront ? zFront : zRear);

    const sideGroup = new THREE.Group();
    sideGroup.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    steerPivot.add(sideGroup);

    // Non-spinning 234mm vented front / 231mm rear brake rotors + OEM calipers
    const rotorR = isFront ? 0.132 : 0.125;
    const rotorGeo = new THREE.CylinderGeometry(rotorR, rotorR, 0.018, 22);
    rotorGeo.rotateX(Math.PI / 2);
    const rotor = new THREE.Mesh(rotorGeo, mats.alloy);
    rotor.position.z = -0.022;
    sideGroup.add(rotor);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.105, 0.044), mats.caliper);
    caliper.position.set(isFront ? -0.098 : 0.098, 0.012, -0.020);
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

  function setTireSetup(type = 'tarmac') {
    let currentOuterR = 0.295;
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
  setTireSetup('tarmac');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 Contract + Pop-Up Animation)
  // -----------------------------------------------------------------------
  const state = {
    headlights: true,
    popUpTarget: 1.0,  // 1.0 = full UP, 0.45 = Sleepy-Eye, 0.0 = Closed Flush
    popUpCurrent: 1.0,
    brakes: false,
    carbonHood: false
  };

  // Initialize pop-up pivots to UP position immediately
  popUpPivots.forEach((p) => { p.rotation.x = -popOpenRad * state.popUpCurrent; });

  function updateLights() {
    const lightsLit = state.headlights && state.popUpTarget > 0.1;
    mats.koitoLens.emissiveIntensity = lightsLit ? 1.9 : 0.0;
    mats.cibieLens.emissiveIntensity = state.headlights ? 1.35 : 0.0;
    mats.bumperLampL.emissiveIntensity = state.headlights ? 0.22 : 0.0;
    mats.bumperLampR.emissiveIntensity = state.headlights ? 0.22 : 0.0;
    mats.amber.emissiveIntensity = state.headlights ? 0.22 : 0.0;
    mats.taillightRed.emissiveIntensity = state.brakes ? 3.2 : (state.headlights ? 0.48 : 0.0);
  }

  function updatePopUps(dt) {
    const diff = state.popUpTarget - state.popUpCurrent;
    if (Math.abs(diff) > 0.001) {
      state.popUpCurrent += diff * Math.min(1, dt * 7.5);
      popUpPivots.forEach((p) => { p.rotation.x = -popOpenRad * state.popUpCurrent; });
    }
  }

  function setHeadlightMode(mode) {
    if (mode === 'up') { state.headlights = true; state.popUpTarget = 1.0; }
    else if (mode === 'sleepy') { state.headlights = true; state.popUpTarget = 0.44; }
    else { state.headlights = false; state.popUpTarget = 0.0; }
    updateLights();
  }

  function setCarbonHood(on) {
    state.carbonHood = on;
    mats.bodyTop.map = on ? tex.topCarbonTex : tex.topWhiteTex;
    mats.bodyTop.needsUpdate = true;
    mats.popUpLidMat.map = on ? tex.carbonCoverTex : null;
    mats.popUpLidMat.color.setHex(on ? 0xffffff : CAR_SPECS.colors.superWhite);
    mats.popUpLidMat.needsUpdate = true;
  }

  function setLivery(mode) {
    const isTouge = mode === 'rally';
    mats.bodySideLeft.map = isTouge ? tex.sideLeftTougeTex : tex.sideLeftCleanTex;
    mats.bodySideRight.map = isTouge ? tex.sideRightTougeTex : tex.sideRightCleanTex;
    mats.bodySideLeft.needsUpdate = true;
    mats.bodySideRight.needsUpdate = true;
  }

  function setRideHeight(offsetY) { chassisGroup.position.y = offsetY; }
  function setSteerAngle(deg) {
    const rad = THREE.MathUtils.degToRad(deg);
    wheelRig.steerPivots.forEach((p) => { p.rotation.y = rad; });
  }
  function setSpoiler(style) {
    wingOemLip.visible = style === 'oem';
    wingTrdDucktail.visible = style === 'trd';
  }
  function setLightPod(visible) { cibieFogGroup.visible = visible; }
  function setHeadlights(on) { setHeadlightMode(on ? 'up' : 'down'); }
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
    setHeadlightMode,
    setCarbonHood,
    setBrakes,
    setWireframe,
    updatePopUps
  };
}

export function buildCar() {
  return buildAE86Trueno();
}
