import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'mazda_rx7_fd3s_1993',
  name: '1993 Mazda RX-7 (FD3S)',
  chassis: 'FD3S 2-Door Bubble-Hatch Coupe',
  driver: 'Keisuke Takahashi · Akagi RedSuns',
  plate: '群馬 37 お 63-887',
  engine: '13B-REW 1308cc Twin-Rotor Sequential Twin-Turbo',
  powerHp: 340,
  torqueNm: 353,
  weightKg: 1260,
  drivetrain: 'FR (Front-Midship RWD) + Torsen LSD',
  dim: {
    length: 4.280,             // exact tip-to-tip z = -2.140 to +2.140
    halfLength: 2.140,
    width: 1.750,              // wide muscular front & rear haunches
    halfWidth: 0.875,
    height: 1.230,             // verified double-bubble roof peak
    wheelbase: 2.425,
    zFront: 1.230,             // 910mm sleek bullet front overhang
    zRear: -1.195,             // 945mm plump rounded rear overhang
    frontTrackHalf: 0.742,     // flush sports coupe stance
    rearTrackHalf: 0.750,      // muscular rear track
    archRadius: 0.340,         // smooth circular wheel-arch opening
    archCenterY: 0.314         // 628mm tire diameter -> 0.314m center
  },
  colors: {
    defaultPaintHex: '#f5c800',
    te37Bronze: 0x6f5534,
    te37Gunmetal: 0x3b424d,
    oemSilver: 0xd9e0e8,
    darkTrim: 0x161920,
    rubber: 0x202328,
    caliperGold: 0x9c824a,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. DETAIL CANVAS TEXTURES (Alpha-Masked Fascia, Vents, Lenses & Decals)
// =========================================================================
function createFD3STextures() {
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

  // Rounded smiling FD3S black mesh front radiator mouth (with twin inner round fog lamps)
  const frontMouthTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 56);
    ctx.clip();

    ctx.fillStyle = '#090c11';
    ctx.fillRect(0, 0, w, h);
    for (let y = 18; y < h - 18; y += 12) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.fillRect(68, y, w - 136, 5);
    }
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.88)';
    ctx.lineWidth = 2.4;
    for (let x = -h; x < w + h; x += 16) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    // Twin small round recessed fog lamps tucked at left/right inner mouth corners
    [w * 0.13, w * 0.87].forEach((fx) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(fx, h * 0.54, 32, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createRadialGradient(fx, h * 0.54, 4, fx, h * 0.54, 26);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.6, '#cbd5e1');
      g.addColorStop(1, '#475569');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fx, h * 0.54, 24, 0, Math.PI * 2); ctx.fill();
    });
    const vig = ctx.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0.84)');
    vig.addColorStop(0.32, 'rgba(0,0,0,0.0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    ctx.strokeStyle = '#11161f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 56);
    ctx.stroke();
  });

  // Outboard lower bumper oil-cooler ducts with subtle fog/duct grille
  const sideIntakeTex = makeTex(256, 112, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, 20);
    ctx.clip();
    ctx.fillStyle = '#0c1017';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(w * 0.14, 0, w * 0.86, h);
    g.addColorStop(0, '#e2e8f0');
    g.addColorStop(0.5, '#cbd5e1');
    g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillRect(w * 0.14, h * 0.24, w * 0.72, h * 0.52);
    ctx.strokeStyle = 'rgba(15,23,42,0.35)';
    ctx.lineWidth = 3;
    for (let x = w * 0.20; x < w * 0.84; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, h * 0.24); ctx.lineTo(x, h * 0.76); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, 20);
    ctx.stroke();
  });

  // Sleek pill-shaped Series 6 front combo lamps (outer amber, inner smoked)
  const makeFrontComboLamp = (isLeftSide) => makeTex(256, 84, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 34);
    ctx.clip();

    const amberLeft = !isLeftSide;
    ctx.fillStyle = amberLeft ? '#ea7a08' : '#26303d';
    ctx.fillRect(0, 0, w * 0.48, h);
    ctx.fillStyle = amberLeft ? '#26303d' : '#ea7a08';
    ctx.fillRect(w * 0.48, 0, w * 0.52, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(0, h * 0.16, w, h * 0.18);
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.fillRect(x, 0, 3, h);
    }
    ctx.restore();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 34);
    ctx.stroke();
  });

  // Koito 7x6" rectangular glass headlamp lens inside pop-up pods
  const koitoLensTex = makeTex(256, 192, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
    g.addColorStop(0, '#fffef4');
    g.addColorStop(0.55, '#edf4ff');
    g.addColorStop(1, '#98aac2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 3;
    for (let x = 12; x < w; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, h - 6); ctx.stroke();
    }
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // Chrome Mazda / Efini oval emblem
  const mazdaBadgeTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, 48, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h * 0.38);
    ctx.quadraticCurveTo(w * 0.5, h * 0.68, w * 0.76, h * 0.38);
    ctx.moveTo(w * 0.32, h * 0.68);
    ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.68, h * 0.68);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 7;
    ctx.stroke();
  });

  // Iconic Arched Full-Width Smoked FD3S Taillight Bar (wraps smoothly around rounded tail!)
  const makeTailBarTex = (brakesOn) => makeTex(1024, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const traceSilhouette = () => {
      ctx.beginPath();
      ctx.moveTo(w * 0.50, h * 0.08);
      ctx.bezierCurveTo(w * 0.72, h * 0.08, w * 0.88, h * 0.14, w * 0.96, h * 0.28);
      ctx.quadraticCurveTo(w * 0.995, h * 0.52, w * 0.96, h * 0.78);
      ctx.quadraticCurveTo(w * 0.91, h * 0.92, w * 0.76, h * 0.90);
      ctx.bezierCurveTo(w * 0.68, h * 0.88, w * 0.66, h * 0.44, w * 0.50, h * 0.44);
      ctx.bezierCurveTo(w * 0.34, h * 0.44, w * 0.32, h * 0.88, w * 0.24, h * 0.90);
      ctx.quadraticCurveTo(w * 0.09, h * 0.92, w * 0.04, h * 0.78);
      ctx.quadraticCurveTo(w * 0.005, h * 0.52, w * 0.04, h * 0.28);
      ctx.bezierCurveTo(w * 0.12, h * 0.14, w * 0.28, h * 0.08, w * 0.50, h * 0.08);
      ctx.closePath();
    };

    ctx.save();
    traceSilhouette();
    ctx.clip();

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0d1016');
    bg.addColorStop(0.45, '#1d222c');
    bg.addColorStop(1, '#090b0f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // High-mount center stop strip embedded in the arched bridge
    ctx.fillStyle = brakesOn ? '#ff4444' : '#6e1616';
    ctx.fillRect(w * 0.39, h * 0.14, w * 0.22, h * 0.10);

    const drawOptic = (cx, cy, r, coreCol, ringCol, glowA) => {
      const glow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 1.45);
      glow.addColorStop(0, `rgba(255, 42, 42, ${glowA})`);
      glow.addColorStop(1, 'rgba(255, 0, 0, 0.0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = ringCol;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = coreCol;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2); ctx.stroke();
    };

    const redCore = brakesOn ? '#ff6464' : '#b91c1c';
    const redRing = brakesOn ? '#ef4444' : '#6e1414';
    const redGlow = brakesOn ? 0.90 : 0.30;

    [-1, 1].forEach((side) => {
      const base = w * 0.5 + side * (w * 0.34);
      ctx.fillStyle = '#6e340a';
      ctx.beginPath(); ctx.arc(base + side * 86, h * 0.56, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c2600d';
      ctx.beginPath(); ctx.arc(base + side * 86, h * 0.56, 22, 0, Math.PI * 2); ctx.fill();
      drawOptic(base + side * 6,  h * 0.56, 44, redCore, redRing, redGlow);
      drawOptic(base - side * 78, h * 0.56, 38, redCore, redRing, redGlow);
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fillRect(0, h * 0.14, w, h * 0.14);
    ctx.restore();

    ctx.strokeStyle = '#090b10';
    ctx.lineWidth = 6;
    traceSilhouette();
    ctx.stroke();
  });

  const rearReflectorTex = makeTex(192, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#c81e1e';
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 24);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,140,140,0.45)';
    ctx.fillRect(24, 16, w - 48, 10);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.stroke();
  });

  // Iconic FD3S Curved Crescent Front Fender Side Vent (alpha-masked transparent overlay!)
  const makeSideVentTex = (isLeft) => makeTex(256, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (isLeft) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    // Soft aerodynamic recessed shadow fading rearward toward door
    const grad = ctx.createLinearGradient(w * 0.78, h * 0.5, w * 0.08, h * 0.5);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.44)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.76, h * 0.08);
    ctx.quadraticCurveTo(w * 0.42, h * 0.52, w * 0.66, h * 0.90);
    ctx.lineTo(w * 0.08, h * 0.86);
    ctx.lineTo(w * 0.08, h * 0.22);
    ctx.closePath();
    ctx.fill();

    // Crisp dark curved crescent extractor opening
    ctx.fillStyle = '#0f131a';
    ctx.beginPath();
    ctx.moveTo(w * 0.78, h * 0.11);
    ctx.quadraticCurveTo(w * 0.46, h * 0.52, w * 0.66, h * 0.89);
    ctx.quadraticCurveTo(w * 0.78, h * 0.84, w * 0.76, h * 0.54);
    ctx.quadraticCurveTo(w * 0.84, h * 0.26, w * 0.78, h * 0.11);
    ctx.closePath();
    ctx.fill();

    // Subtle inner highlight bevel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.74, h * 0.16);
    ctx.quadraticCurveTo(w * 0.50, h * 0.52, w * 0.66, h * 0.85);
    ctx.stroke();
    ctx.restore();
  });

  // Side marker lamp texture (front amber / rear red)
  const makeMarkerTex = (hex) => makeTex(128, 48, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 12, 18);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(20, 12, w - 40, 8);
    ctx.strokeStyle = 'rgba(15,23,42,0.6)';
    ctx.lineWidth = 5;
    ctx.stroke();
  });

  // Transparent Akagi RedSuns Side Livery Overlay (works cleanly over ANY custom body paint!)
  const redSunsDecalTex = makeTex(512, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 32px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('赤城', w * 0.22, h * 0.28);
    ctx.fillStyle = '#0f172a';
    ctx.fillText('赤城', w * 0.22, h * 0.28);

    ctx.font = 'italic 900 72px Inter, sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText('RedSuns', w * 0.54, h * 0.62);
    ctx.fillStyle = '#dc2626';
    ctx.fillText('RedSuns', w * 0.54, h * 0.62);
  });

  const carbonTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#181c22';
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

  const plateTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#14532d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 56px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('群馬 37', w * 0.52, h * 0.27);
    ctx.font = '800 62px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('お', w * 0.14, h * 0.67);
    ctx.font = '900 104px JetBrains Mono, monospace';
    ctx.fillText('63-887', w * 0.56, h * 0.69);
  });

  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0a1220');
    grad.addColorStop(1, '#1a2738');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });

  return {
    frontMouthTex,
    sideIntakeTex,
    comboLampLeftTex: makeFrontComboLamp(true),
    comboLampRightTex: makeFrontComboLamp(false),
    koitoLensTex,
    mazdaBadgeTex,
    tailBarNormalTex: makeTailBarTex(false),
    tailBarBrakeTex: makeTailBarTex(true),
    rearReflectorTex,
    sideVentLeftTex: makeSideVentTex(true),
    sideVentRightTex: makeSideVentTex(false),
    amberMarkerTex: makeMarkerTex('#f59e0b'),
    redMarkerTex: makeMarkerTex('#dc2626'),
    silverRepeaterTex: makeMarkerTex('#cbd5e1'),
    redSunsDecalTex,
    carbonTex,
    plateTex,
    sunstripCleanTex
  };
}

// =========================================================================
// 3. WHEEL BUILDER: OEM 16" 5-SPOKE SILVER + VOLK RACING TE37
//    Strict local Z-axis orientation (+Z = outward, open-center LatheGeometry)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    oem:    { outerR: 0.314, rimR: 0.218, width: 0.232, spokes: 5, isOEM: true,  rimMat: mats.oemSilver },
    tarmac: { outerR: 0.315, rimR: 0.230, width: 0.240, spokes: 6, isOEM: false, rimMat: mats.te37Bronze },
    gravel: { outerR: 0.316, rimR: 0.242, width: 0.248, spokes: 6, isOEM: false, rimMat: mats.te37Gunmetal }
  }[type] || { outerR: 0.314, rimR: 0.218, width: 0.232, spokes: 5, isOEM: true, rimMat: mats.oemSilver };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `FD3SWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.016;
  const rHub = cfg.isOEM ? 0.068 : 0.058;
  const zLipFace = hw * 0.80;
  const zHubFace = cfg.isOEM ? hw * 0.64 : hw * 0.36;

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
  const tireMesh = new THREE.Mesh(tireGeo, mats.rubber);
  tireMesh.castShadow = true;
  tireMesh.receiveShadow = true;
  wheelAssembly.add(tireMesh);

  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         hw * 0.66),
    new THREE.Vector2(cfg.rimR - 0.024,  hw * 0.50),
    new THREE.Vector2(cfg.rimR - 0.024, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, cfg.rimMat);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  wheelAssembly.add(rimMesh);

  const spokeStart = rHub - 0.008;
  const spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart;
  const spokeMidX = (spokeStart + spokeEnd) * 0.5;
  const spokeTiltY = cfg.isOEM ? -0.05 : -Math.atan2(zLipFace - zHubFace, spokeLen) * 0.72;

  const spokeShape = new THREE.Shape();
  const halfL = spokeLen * 0.5;
  if (cfg.isOEM) {
    spokeShape.moveTo(-halfL, -0.028);
    spokeShape.lineTo( halfL, -0.020);
    spokeShape.lineTo( halfL,  0.020);
    spokeShape.lineTo(-halfL,  0.028);
  } else {
    spokeShape.moveTo(-halfL, -0.020);
    spokeShape.lineTo( halfL, -0.024);
    spokeShape.lineTo( halfL,  0.024);
    spokeShape.lineTo(-halfL,  0.020);
  }
  spokeShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.0035,
    bevelSize: 0.003,
    bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.009);

  for (let i = 0; i < cfg.spokes; i++) {
    const spokeArm = new THREE.Group();
    spokeArm.rotation.z = (i / cfg.spokes) * Math.PI * 2;
    const spokeMesh = new THREE.Mesh(spokeGeo, cfg.rimMat);
    spokeMesh.position.set(spokeMidX, 0, (zHubFace + zLipFace) * 0.5 - 0.008);
    spokeMesh.rotation.y = spokeTiltY;
    spokeMesh.castShadow = true;
    spokeArm.add(spokeMesh);
    wheelAssembly.add(spokeArm);
  }

  const hubGeo = new THREE.CylinderGeometry(rHub, rHub + 0.008, 0.042, 20);
  hubGeo.rotateX(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hubGeo, cfg.rimMat);
  hubMesh.position.z = zHubFace - 0.006;
  wheelAssembly.add(hubMesh);

  const capGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.012, 16);
  capGeo.rotateX(Math.PI / 2);
  const capMesh = new THREE.Mesh(capGeo, cfg.isOEM ? cfg.rimMat : mats.trim);
  capMesh.position.z = zHubFace + 0.015;
  wheelAssembly.add(capMesh);

  const lugGeo = new THREE.CylinderGeometry(0.0068, 0.0068, 0.018, 6);
  lugGeo.rotateX(Math.PI / 2);
  const boltR = 0.042;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + (cfg.isOEM ? Math.PI / 5 : 0);
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * boltR, Math.sin(a) * boltR, zHubFace + 0.014);
    wheelAssembly.add(lug);
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. CONTINUOUS SCULPTED 1993 MAZDA RX-7 (FD3S) BUILDER
//    - Unified Superellipsoidal Curved Lower Body (zero front/rear gaps!)
//    - Silky Non-Wobbly Double-Bubble Roof + Unified Curved Bubble Rear Glass
//    - Clean D-Shaped Side Door Windows + Smooth Sculpted Solid C-Pillar Sails
//    - Mathematically Verified Zero-Clipping Pop-Up Headlights
// =========================================================================
function buildRX7FD3S() {
  const state = {
    paintHex: CAR_SPECS.colors.defaultPaintHex,
    isRedSuns: false,
    carbonHood: false,
    platesOn: false,
    headlights: false,
    popUpTarget: 0.0,
    popUpCurrent: 0.0,
    brakes: false
  };

  const tex = createFD3STextures();
  const root = new THREE.Group();
  root.name = 'Mazda_RX7_FD3S_Root';

  const chassisGroup = new THREE.Group();
  chassisGroup.name = 'ChassisGroup';
  root.add(chassisGroup);

  // -----------------------------------------------------------------------
  // MATERIALS (All body-painted parts updated instantaneously by setBodyColor!)
  // -----------------------------------------------------------------------
  const mats = {
    bodyPaint: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.paintHex),
      metalness: 0.22,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    }),
    popUpLidMat: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.paintHex),
      metalness: 0.22,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    }),
    carbon: new THREE.MeshPhysicalMaterial({
      map: tex.carbonTex,
      metalness: 0.22,
      roughness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.10,
      polygonOffset: true,
      polygonOffsetFactor: -1
    }),
    trim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim,
      roughness: 0.72,
      metalness: 0.12
    }),
    shroudDark: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim,
      roughness: 0.78,
      metalness: 0.10,
      side: THREE.DoubleSide
    }),
    wheelWell: new THREE.MeshStandardMaterial({
      color: 0x101318,
      roughness: 0.94,
      metalness: 0.04,
      side: THREE.DoubleSide
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.rubber,
      roughness: 0.86,
      metalness: 0.04
    }),
    oemSilver: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.oemSilver,
      metalness: 0.72,
      roughness: 0.24
    }),
    te37Bronze: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.te37Bronze,
      metalness: 0.62,
      roughness: 0.34
    }),
    te37Gunmetal: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.te37Gunmetal,
      metalness: 0.56,
      roughness: 0.34
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.alloy,
      roughness: 0.22,
      metalness: 0.88
    }),
    caliper: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.caliperGold,
      roughness: 0.36,
      metalness: 0.52
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x121d2b,
      roughness: 0.04,
      metalness: 0.10,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    sunstrip: new THREE.MeshStandardMaterial({
      map: tex.sunstripCleanTex,
      roughness: 0.22,
      metalness: 0.10
    }),
    frontMouth: new THREE.MeshStandardMaterial({
      map: tex.frontMouthTex,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.52,
      metalness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    sideIntake: new THREE.MeshStandardMaterial({
      map: tex.sideIntakeTex,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.36,
      metalness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    koitoLens: new THREE.MeshStandardMaterial({
      map: tex.koitoLensTex,
      color: 0xffffff,
      emissive: 0xfff3d6,
      emissiveIntensity: 0.0,
      roughness: 0.14,
      metalness: 0.08
    }),
    comboLampL: new THREE.MeshStandardMaterial({
      map: tex.comboLampLeftTex,
      transparent: true,
      alphaTest: 0.15,
      emissive: 0xff9210,
      emissiveIntensity: 0.16,
      roughness: 0.14,
      metalness: 0.10,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    comboLampR: new THREE.MeshStandardMaterial({
      map: tex.comboLampRightTex,
      transparent: true,
      alphaTest: 0.15,
      emissive: 0xff9210,
      emissiveIntensity: 0.16,
      roughness: 0.14,
      metalness: 0.10,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    mazdaBadge: new THREE.MeshStandardMaterial({
      map: tex.mazdaBadgeTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.20,
      metalness: 0.80,
      polygonOffset: true,
      polygonOffsetFactor: -3
    }),
    tailBar: new THREE.MeshPhysicalMaterial({
      map: tex.tailBarNormalTex,
      transparent: true,
      alphaTest: 0.12,
      emissive: 0xff1e1e,
      emissiveMap: tex.tailBarNormalTex,
      emissiveIntensity: 0.24,
      roughness: 0.08,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    rearReflector: new THREE.MeshStandardMaterial({
      map: tex.rearReflectorTex,
      transparent: true,
      alphaTest: 0.15,
      emissive: 0x991b1b,
      emissiveIntensity: 0.14,
      roughness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    sideVentL: new THREE.MeshStandardMaterial({
      map: tex.sideVentLeftTex,
      transparent: true,
      roughness: 0.65,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    sideVentR: new THREE.MeshStandardMaterial({
      map: tex.sideVentRightTex,
      transparent: true,
      roughness: 0.65,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    amberMarker: new THREE.MeshStandardMaterial({
      map: tex.amberMarkerTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.20,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    redMarker: new THREE.MeshStandardMaterial({
      map: tex.redMarkerTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.20,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    silverRepeater: new THREE.MeshStandardMaterial({
      map: tex.silverRepeaterTex,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -2
    }),
    redSunsDecal: new THREE.MeshStandardMaterial({
      map: tex.redSunsDecalTex,
      transparent: true,
      roughness: 0.30,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.12,
      metalness: 0.96
    }),
    seatDark: new THREE.MeshStandardMaterial({
      color: 0x22262e,
      roughness: 0.88
    }),
    interiorDark: new THREE.MeshStandardMaterial({
      color: 0x1a1e26,
      roughness: 0.84
    })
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
  // A. CONTINUOUS SUPERELLIPSOIDAL PARAMETRIC FD3S BODY SURFACE
  //    NO flat side walls, NO vertical bumper corner seams!
  // -----------------------------------------------------------------------
  const { halfLength, zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const sillY = 0.136;
  const archHalfSpan = 0.350;
  const archCircleR  = 0.340;
  const archBlendD   = 0.332;
  const archBlendY   = archCenterY + Math.sqrt(archCircleR * archCircleR - archBlendD * archBlendD);

  // C1 Monotone Cubic Hermite Spline (Fritsch-Butland) — eliminates zero-slope staircase waves!
  function makeMonotoneSpline(pts) {
    const n = pts.length;
    const h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) {
      h[i] = pts[i + 1][0] - pts[i][0];
      d[i] = (pts[i + 1][1] - pts[i][1]) / h[i];
    }
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) {
        m[i] = 0;
      } else {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }
    return (z) => {
      if (z <= pts[0][0]) return pts[0][1];
      if (z >= pts[n - 1][0]) return pts[n - 1][1];
      for (let i = 0; i < n - 1; i++) {
        const z0 = pts[i][0], z1 = pts[i + 1][0];
        if (z <= z1) {
          const t = (z - z0) / h[i];
          const t2 = t * t, t3 = t2 * t;
          return (
            (2 * t3 - 3 * t2 + 1) * pts[i][1] +
            (t3 - 2 * t2 + t) * h[i] * m[i] +
            (-2 * t3 + 3 * t2) * pts[i + 1][1] +
            (t3 - t2) * h[i] * m[i + 1]
          );
        }
      }
      return pts[n - 1][1];
    };
  }

  // 1. Plan-view half-width: voluptuous coke-bottle waist + smooth superellipse nose & tail (reaches 0 at ±2.14m!)
  function getPlanHalfWidth(z) {
    let hw = 0.816; // Sleek pinched door waist
    const dF = Math.abs(z - zFront);
    if (dF < 0.74) {
      const c = Math.cos((dF / 0.74) * Math.PI * 0.5);
      hw += 0.054 * c * c; // Front muscular fenders (0.870m)
    }
    const dR = Math.abs(z - zRear);
    if (dR < 0.80) {
      const c = Math.cos((dR / 0.80) * Math.PI * 0.5);
      hw += 0.059 * c * c; // Wide voluptuous rear haunches (0.875m)
    }
    // Smooth superellipse wrap around bullet nose (z = 1.50 -> 2.140)
    if (z > 1.50) {
      const t = THREE.MathUtils.clamp((z - 1.50) / (halfLength - 1.50), 0, 1);
      const env = Math.pow(Math.max(0, 1 - Math.pow(t, 2.38)), 0.45);
      return hw * env;
    }
    // Smooth superellipse wrap around plump rounded tail (z = -1.52 -> -2.140)
    if (z < -1.52) {
      const t = THREE.MathUtils.clamp((-1.52 - z) / (halfLength - 1.52), 0, 1);
      const env = Math.pow(Math.max(0, 1 - Math.pow(t, 2.55)), 0.43);
      return hw * env;
    }
    return hw;
  }

  // 2. Smooth lower body bottom edge (full-depth front chin & plump rear bumper valence!)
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
    // Full-depth front bumper chin (0.136 -> 0.176m) seating flush onto the closed R1 front lip!
    if (z > zFront + archHalfSpan) {
      const t = THREE.MathUtils.clamp((z - (zFront + archHalfSpan)) / (halfLength - (zFront + archHalfSpan)), 0, 1);
      return sillY + 0.016 * t + 0.024 * Math.pow(t, 3.0);
    }
    // Plump FD3S rear bumper sweeping gently up from 0.136m to 0.242m at rear center (zero gap above exhaust/valance!)
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (halfLength - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.056 * Math.pow(t, 1.25) + 0.050 * Math.pow(t, 3.0);
    }
    return sillY;
  }

  // 3. Smooth shoulder height & upper deck centerline crown along full 4.28m length!
  const shoulderPts = [
    [-2.140, 0.495],
    [-2.120, 0.625],
    [-2.075, 0.715],
    [-2.000, 0.770],
    [-1.880, 0.794],
    [-1.580, 0.804],
    [-1.195, 0.812], // Muscular rear fender peak over rear wheel
    [-0.860, 0.788],
    [-0.600, 0.764],
    [-0.100, 0.748], // Sleek low waist along door
    [ 0.520, 0.752], // Cowl
    [ 0.940, 0.742],
    [ 1.230, 0.722], // Front fender peak over front wheel
    [ 1.560, 0.668],
    [ 1.820, 0.592],
    [ 1.980, 0.520],
    [ 2.080, 0.452],
    [ 2.125, 0.395],
    [ 2.140, 0.340]  // Rounded bullet nose tip!
  ];

  const getShoulderY = makeMonotoneSpline(shoulderPts);

  // Silky C2 cubic-Bezier crown from shoulder edge to centerline (zero cowl hump, drops cleanly to 0 at nose/tail!)
  function getTopCrown(z) {
    if (z >= 0.52 && z <= 2.14) {
      const t = (z - 0.52) / (2.14 - 0.52);
      const u = 1 - t;
      return 0.024 * u * u * u + 0.126 * t * u * u + 0.132 * t * t * u;
    }
    if (z >= -2.14 && z <= -1.58) {
      const t = (z - (-2.14)) / (-1.58 - (-2.14));
      return 0.024 * (t * t * (3 - 2 * t));
    }
    return 0.024;
  }

  // Organic barrel-sided FD3S cross-section width factor (0 = sill/bottom, 1 = shoulder edge)
  function getFlankXScale(hFrac) {
    if (hFrac < 0.28) return THREE.MathUtils.lerp(0.882, 0.990, Math.sin((hFrac / 0.28) * Math.PI * 0.5));
    if (hFrac < 0.58) return THREE.MathUtils.lerp(0.990, 1.000, Math.sin(((hFrac - 0.28) / 0.30) * Math.PI * 0.5));
    return THREE.MathUtils.lerp(1.000, 0.905, Math.pow((hFrac - 0.58) / 0.42, 1.35));
  }

  // Unified parametric surface evaluator:
  // a = 1.0 at sill/arch bottom, a = 0.58 at rounded shoulder transition, a = 0.0 at car centerline!
  const A_SHOULDER = 0.58;
  function evalBodyPoint(z, side, a) {
    const hw = getPlanHalfWidth(z);
    const yBot = getBottomY(z);
    const ySh  = Math.max(yBot + 0.015, getShoulderY(z));

    if (a >= A_SHOULDER) {
      // Side flank + curved barrel shoulder roll
      const tFlank = (1.0 - a) / (1.0 - A_SHOULDER); // 0 = bottom, 1 = shoulder
      const y = THREE.MathUtils.lerp(yBot, ySh, tFlank);
      const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.06, ySh - sillY), 0, 1);
      const x = side * hw * getFlankXScale(hFrac);
      return [x, y, z];
    } else {
      // Single continuous C2-smooth convex hood/deck dome (zero centerline V-crease, zero transverse ripples!)
      const sTop = a / A_SHOULDER; // 0 = centerline, 1 = shoulder
      const s2 = sTop * sTop;
      const xSh = hw * 0.905;
      const x = side * xSh * sTop;
      const crown = getTopCrown(z);
      const smoothDome = (1 - s2) * (1 + 0.35 * s2);
      let y = ySh + crown * smoothDome;
      // Ultra-subtle broad front fender shoulder fullness (C2 smooth across centerline & fenders)
      if (z > 0.56 && z < 1.94) {
        const zFade = Math.sin(((z - 0.56) / (1.94 - 0.56)) * Math.PI);
        const fenderLift = 0.005 * zFade * zFade * s2 * Math.pow(Math.sin(sTop * Math.PI * 0.82), 2);
        y += fenderLift;
      }
      return [x, y, z];
    }
  }

  // Exact half-width of the unified curved body at any (z, y) for surface-hugging projections
  function getBodyHalfXAtZY(z, y) {
    const hw = getPlanHalfWidth(z);
    if (hw <= 0.0005) return 0;
    const yBot = getBottomY(z);
    const ySh  = Math.max(yBot + 0.015, getShoulderY(z));
    const yTop = ySh + getTopCrown(z);
    if (y < yBot - 0.002 || y > yTop + 0.004) return -1;
    if (y <= ySh) {
      const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.06, ySh - sillY), 0, 1);
      return hw * getFlankXScale(hFrac);
    }
    const frac = THREE.MathUtils.clamp((y - ySh) / Math.max(0.004, yTop - ySh), 0, 1);
    const sTop = Math.sqrt(Math.max(0, 1 - frac));
    return hw * 0.905 * sTop;
  }

  // Exact 16-step binary search projecting any (x, y) onto the curved elliptical nose or tail!
  function findCurvedEndZ(x, y, isFront) {
    const ax = Math.abs(x);
    let lo = isFront ? 1.52 : -halfLength;
    let hi = isFront ? halfLength : -1.54;
    for (let iter = 0; iter < 16; iter++) {
      const mid = (lo + hi) * 0.5;
      const hx = getBodyHalfXAtZY(mid, y);
      if (isFront) {
        if (hx >= ax) lo = mid; else hi = mid;
      } else {
        if (hx >= ax) hi = mid; else lo = mid;
      }
    }
    return isFront ? lo : hi;
  }

  // Exact Z station list around a single circular wheel arch
  function getArchZList(zAx) {
    const list = [zAx - archHalfSpan, zAx - (archHalfSpan + archBlendD) * 0.5];
    const arcSegs = 22;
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
  // B. UNIFIED CONTINUOUS CURVED BODY SHELL (SHARED CENTERLINE + POP-UP BAYS)
  // -----------------------------------------------------------------------
  const popZBack  = 1.480;
  const popZFront = 1.780;
  const popAIn    = 0.285;
  const popAOut   = 0.490;

  const zStations = [];
  const pushUniqueZ = (z) => {
    if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z);
  };

  [
    -2.140, -2.134, -2.122, -2.104, -2.080, -2.048, -2.008, -1.960, -1.900, -1.820, -1.720, -1.600, -1.580,
    -0.820, -0.640, -0.400, -0.150, 0.150, 0.400, 0.520, 0.620, 0.720, 0.800,
    1.480, 1.540, 1.600, 1.660, 1.720, 1.780,
    1.835, 1.890, 1.945, 1.995, 2.040, 2.078, 2.106, 2.126, 2.136, 2.140
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  const aHalfStops = [
    0.000, 0.075, 0.150, 0.220, 0.285, 0.336, 0.388, 0.440, 0.490, 0.538, 0.580,
    0.625, 0.675, 0.730, 0.790, 0.855, 0.925, 1.000
  ];
  const uProfile = [];
  for (let i = aHalfStops.length - 1; i > 0; i--) uProfile.push(-aHalfStops[i]);
  for (let i = 0; i < aHalfStops.length; i++) uProfile.push(aHalfStops[i]);

  // Build ONE single shared-vertex curved body shell mesh (silky smooth across centerline, nose & tail!)
  (function buildUnifiedCurvedShell() {
    const nU = uProfile.length;
    const pos = [], idx = [];

    for (let iz = 0; iz < zStations.length; iz++) {
      const z = zStations[iz];
      for (let iu = 0; iu < nU; iu++) {
        const uVal = uProfile[iu];
        const side = uVal < 0 ? -1 : 1;
        const a = Math.abs(uVal);
        const p = evalBodyPoint(z, side, a);
        pos.push(p[0], p[1], p[2]);
      }
    }

    for (let iz = 0; iz < zStations.length - 1; iz++) {
      const z0 = zStations[iz], z1 = zStations[iz + 1];
      const zMid = (z0 + z1) * 0.5;
      const inPopZ = zMid > popZBack + 0.001 && zMid < popZFront - 0.001;
      const inCabinZ = zMid > -0.78 && zMid < 0.51;
      const inHatchZ = zMid > -1.48 && zMid <= -0.78;

      for (let iu = 0; iu < nU - 1; iu++) {
        const uMid = (uProfile[iu] + uProfile[iu + 1]) * 0.5;
        const aMid = Math.abs(uMid);

        if (inPopZ && aMid > popAIn + 0.001 && aMid < popAOut - 0.001) continue;
        if (inCabinZ && aMid < 0.44) continue;
        if (inHatchZ && aMid < 0.35) continue;

        const a0 = iz * nU + iu;
        const b0 = a0 + 1;
        const d0 = (iz + 1) * nU + iu;
        const c0 = d0 + 1;
        idx.push(a0, d0, b0, b0, d0, c0);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint, [0, 0, 0], [0, 0, 0], true);
  })();

  // Conformal Bonnet-Following Recessed Pop-Up Headlight Bays (ZERO walls poking above hood!)
  function buildConformalWall(ptsTop, yFloor, mat) {
    const n = ptsTop.length;
    const pos = [], idx = [];
    for (let i = 0; i < n; i++) {
      pos.push(ptsTop[i][0], yFloor, ptsTop[i][2]);
      pos.push(ptsTop[i][0], ptsTop[i][1], ptsTop[i][2]);
    }
    for (let i = 0; i < n - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      idx.push(a, b, d, b, c, d);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  const bayPopZStops = [1.480, 1.540, 1.600, 1.660, 1.720, 1.780];
  const bayPopAStops = [0.285, 0.336, 0.388, 0.440, 0.490];

  [-1, 1].forEach((side) => {
    const pFIn  = evalBodyPoint(popZFront, side, popAIn);
    const pFOut = evalBodyPoint(popZFront, side, popAOut);
    const pBIn  = evalBodyPoint(popZBack,  side, popAIn);
    const pBOut = evalBodyPoint(popZBack,  side, popAOut);
    const yFloor = Math.min(pFIn[1], pFOut[1]) - 0.148;

    const backTop  = bayPopAStops.map((a) => { const p = evalBodyPoint(popZBack,  side, a); return [p[0], p[1] - 0.002, p[2]]; });
    const frontTop = bayPopAStops.map((a) => { const p = evalBodyPoint(popZFront, side, a); return [p[0], p[1] - 0.002, p[2]]; });
    const inTop    = bayPopZStops.map((z) => { const p = evalBodyPoint(z, side, popAIn);  return [p[0], p[1] - 0.002, p[2]]; });
    const outTop   = bayPopZStops.map((z) => { const p = evalBodyPoint(z, side, popAOut); return [p[0], p[1] - 0.002, p[2]]; });

    const fPos = new Float32Array([
      pBIn[0],  yFloor, popZBack,   pBOut[0], yFloor, popZBack,
      pFOut[0], yFloor, popZFront,  pFIn[0],  yFloor, popZFront
    ]);
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    fGeo.setIndex([0, 1, 2, 0, 2, 3]);
    fGeo.computeVertexNormals();
    addMesh(chassisGroup, fGeo, mats.wheelWell, [0, 0, 0], [0, 0, 0], false);

    buildConformalWall(backTop, yFloor, mats.wheelWell);
    buildConformalWall(frontTop, yFloor, mats.wheelWell);
    buildConformalWall(inTop, yFloor, mats.wheelWell);
    buildConformalWall(outTop, yFloor, mats.wheelWell);
  });

  // Exact-Matched Sealed Underbody Trays (sharing EVERY zStations vertex along nose, sills & tail = ZERO gaps!)
  const wellInnerX = 0.452;

  function buildUnderbodyStrip(zList, halfXFn) {
    if (zList.length < 2) return;
    const pos = [], idx = [];
    for (let i = 0; i < zList.length; i++) {
      const z = zList[i];
      const y = getBottomY(z);
      const hx = halfXFn(z);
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

  const outerBotX = (z) => evalBodyPoint(z, 1, 1.0)[0];
  const rearTrayZs  = zStations.filter((z) => z <= zRear - archHalfSpan + 0.001);
  const midTrayZs   = zStations.filter((z) => z >= zRear + archHalfSpan - 0.001 && z <= zFront - archHalfSpan + 0.001);
  const frontTrayZs = zStations.filter((z) => z >= zFront + archHalfSpan - 0.001);

  buildUnderbodyStrip(zStations, (z) => Math.min(wellInnerX, outerBotX(z)));
  buildUnderbodyStrip(rearTrayZs, outerBotX);
  buildUnderbodyStrip(midTrayZs, outerBotX);
  buildUnderbodyStrip(frontTrayZs, outerBotX);

  // Enclosed Circular Wheelhouses
  [zRear, zFront].forEach((zAx) => {
    const archZs = getArchZList(zAx);
    [-1, 1].forEach((side) => {
      const xIn = side * wellInnerX;
      const tPos = [], tIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        const z = archZs[i];
        const pOut = evalBodyPoint(z, side, 1.0);
        tPos.push(xIn, pOut[1], z, pOut[0], pOut[1], z);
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
      for (let i = 0; i < archZs.length; i++) wPos.push(xIn, getBottomY(archZs[i]), archZs[i]);
      for (let i = 1; i < archZs.length; i++) wIdx.push(0, i, i + 1);
      const wallGeo = new THREE.BufferGeometry();
      wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
      wallGeo.setIndex(wIdx);
      wallGeo.computeVertexNormals();
      const wall = addMesh(chassisGroup, wallGeo, mats.wheelWell, [0, 0, 0], [0, 0, 0], false);
      wall.receiveShadow = false;
    });
  });

  // -----------------------------------------------------------------------
  // C. SILKY NON-WOBBLY DOUBLE-BUBBLE ROOF, UNIFIED WRAP-AROUND BUBBLE REAR
  //    HATCH GLASS, SINGLE D-SHAPED DOOR WINDOWS & SCULPTED C-PILLAR SAILS!
  // -----------------------------------------------------------------------
  const N_LAT = 24;

  function makeRoofCrossCurve(zBase, hw, yEdge, crown, zBow = 0.0, centerDip = 0.0) {
    const pts = [];
    for (let j = 0; j <= N_LAT; j++) {
      const s = (j / N_LAT) * 2 - 1;
      const x = s * hw;
      const smoothDome = crown * (1 - s * s);
      const subtleChannel = centerDip * Math.exp(-Math.pow(s / 0.28, 2));
      const y = yEdge + smoothDome - subtleChannel;
      const z = zBase + zBow * (1 - s * s);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }

  function lerpCurve(cA, cB, t) {
    return cA.map((p, i) => p.clone().lerp(cB[i], t));
  }

  function loftCurves(curves, mat, castShadow = true) {
    const pos = [], uvs = [], idx = [];
    const rows = curves.length;
    for (let i = 0; i < rows; i++) {
      const v = rows > 1 ? i / (rows - 1) : 0;
      for (let j = 0; j <= N_LAT; j++) {
        const p = curves[i][j];
        pos.push(p.x, p.y, p.z);
        uvs.push(j / N_LAT, v);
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

  function buildTrimTube(pts, radius, mat) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, radius, 8, false);
    return addMesh(chassisGroup, tubeGeo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  // 1. Deeply Raked Curved Windscreen (buried -14mm into sculpted hood cowl = ZERO front gap!)
  const cowlCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const side = s < 0 ? -1 : 1;
    const a = Math.abs(s) * 0.525;
    const z = 0.520 + 0.072 * (1 - s * s);
    const p = evalBodyPoint(z, side, a);
    return new THREE.Vector3(p[0], p[1] - 0.014, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(-0.040, 0.494, 1.182, 0.032, 0.052, 0.002);

  // Smooth 7-station arched roof (z = -0.04 to -0.68, exact peak = 1.230m)
  const roofCurves = [];
  const nRoofSegs = 6;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs;
    const z = THREE.MathUtils.lerp(-0.040, -0.680, t);
    const arch = Math.sin(t * Math.PI);
    const hw = THREE.MathUtils.lerp(0.494, 0.472, t) + 0.012 * arch;
    const yEdge = THREE.MathUtils.lerp(1.182, 1.174, t) + 0.018 * arch;
    const crown = 0.032 + 0.004 * arch;
    const zBow = THREE.MathUtils.lerp(0.052, -0.032, t);
    const dip = 0.002 + 0.004 * arch;
    roofCurves.push(makeRoofCrossCurve(z, hw, yEdge, crown, zBow, dip));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  const wsCurves = [];
  for (let i = 0; i <= 5; i++) {
    const t = (i / 5) * 0.86;
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    c.forEach((pt) => {
      pt.y += 0.012 * Math.sin(t * Math.PI);
      pt.z += 0.014 * Math.sin(t * Math.PI);
    });
    wsCurves.push(c);
  }
  const wsAllCurves = [...wsCurves, wsTopCurve];
  loftCurves(wsCurves, mats.glass, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsTopCurve], mats.sunstrip, true);
  loftCurves(roofCurves, mats.bodyPaint, true);

  // 2. WATERTIGHT COMPOUND-CURVED WRAP-AROUND BUBBLE REAR HATCH GLASS
  const hatchCurves = [];
  const nHatchSegs = 10;
  const nPillarRows = 4;
  const rearMidIdx = N_LAT / 2;

  function evalHatchOuterEdge(side, i) {
    if (i === 0) return rwTopCurve[side > 0 ? N_LAT : 0].clone();
    const pTop = rwTopCurve[side > 0 ? N_LAT : 0];
    const zJoin = -1.040;
    const aJoin = 0.458;
    const pJoinRaw = evalBodyPoint(zJoin, side, aJoin);
    const pJoin = new THREE.Vector3(pJoinRaw[0], pJoinRaw[1] - 0.014, zJoin);

    if (i <= nPillarRows) {
      const u = i / nPillarRows;
      const p = pTop.clone().lerp(pJoin, u);
      p.y += 0.036 * Math.sin(u * Math.PI);
      p.x += side * 0.024 * Math.sin(u * Math.PI);
      p.z -= 0.022 * Math.sin(u * Math.PI);
      return p;
    }
    const u = (i - nPillarRows) / (nHatchSegs - nPillarRows);
    const z = THREE.MathUtils.lerp(zJoin, -1.525, u);
    const a = THREE.MathUtils.lerp(aJoin, 0.410, Math.pow(u, 1.15));
    const pDeck = evalBodyPoint(z, side, a);
    return new THREE.Vector3(pDeck[0], pDeck[1] - 0.014, z);
  }

  for (let i = 0; i <= nHatchSegs; i++) {
    if (i === 0) {
      hatchCurves.push(rwTopCurve.map((p) => p.clone()));
      continue;
    }
    const t = i / nHatchSegs;
    const pEdgeR = evalHatchOuterEdge(-1, i);
    const pEdgeL = evalHatchOuterEdge( 1, i);
    const zCenter = THREE.MathUtils.lerp(rwTopCurve[rearMidIdx].z, -1.585, t);
    const pDeckCenter = evalBodyPoint(zCenter, 1, 0.0);
    const yCenter = THREE.MathUtils.lerp(rwTopCurve[rearMidIdx].y, pDeckCenter[1] - 0.014, Math.pow(t, 1.36))
                  + 0.024 * Math.sin(t * Math.PI);

    const pts = [];
    for (let j = 0; j <= N_LAT; j++) {
      const s = (j / N_LAT) * 2 - 1;
      const absS = Math.abs(s);
      const side = s < 0 ? -1 : 1;
      const pEdge = side > 0 ? pEdgeL : pEdgeR;

      if (i === nHatchSegs) {
        const zEnd = THREE.MathUtils.lerp(-1.585, pEdge.z, absS * absS);
        const pEnd = evalBodyPoint(zEnd, side, absS * 0.410);
        pts.push(new THREE.Vector3(pEnd[0], pEnd[1] - 0.014, zEnd));
      } else {
        const x = s * Math.abs(pEdge.x);
        const z = THREE.MathUtils.lerp(zCenter, pEdge.z, Math.pow(absS, 1.65));
        const dome = Math.pow(Math.max(0, 1 - absS * absS), 0.78);
        const y = THREE.MathUtils.lerp(pEdge.y, yCenter, dome);
        pts.push(new THREE.Vector3(x, y, z));
      }
    }
    hatchCurves.push(pts);
  }
  loftCurves(hatchCurves, mats.glass, false);

  const cowlSealPts = cowlCurve.map((p) => new THREE.Vector3(p.x, p.y + 0.011, p.z));
  const rearSealPts = hatchCurves[nHatchSegs].map((p) => new THREE.Vector3(p.x, p.y + 0.011, p.z));
  buildTrimTube(cowlSealPts, 0.010, mats.trim);
  buildTrimTube(wsTopCurve, 0.009, mats.trim);
  buildTrimTube(rwTopCurve, 0.009, mats.trim);
  buildTrimTube(rearSealPts, 0.010, mats.trim);

  // Twin tucked RHD windscreen wipers
  [-0.22, 0.24].forEach((wx) => {
    const pPivot = new THREE.Vector3(wx, 0.774, 0.575);
    const pMid   = new THREE.Vector3(wx - 0.19, 0.830, 0.475);
    const pTip   = new THREE.Vector3(wx - 0.38, 0.868, 0.400);
    makeStrut(pPivot, pMid, 0.0055, 0.005, mats.trim);
    makeStrut(pMid, pTip, 0.0055, 0.0055, mats.trim);
  });

  // 3. Left (+X) & Right (-X) WATERTIGHT COONS-PATCH D-SHAPED DOOR WINDOW & SOLID C-PILLAR SAIL
  [-1, 1].forEach((side) => {
    const edgeIdx = side > 0 ? N_LAT : 0;
    const beltAt = (z, aVal = 0.525) => {
      const p = evalBodyPoint(z, side, aVal);
      return new THREE.Vector3(p[0], p[1] - 0.014, z);
    };

    const topPts = [
      ...wsAllCurves.map((c) => c[edgeIdx].clone()),
      ...roofCurves.slice(1, 6).map((c) => c[edgeIdx].clone())
    ];
    const nU = topPts.length;

    const cFrontTop = roofCurves[5][edgeIdx].clone();
    const cFrontBot = beltAt(-0.620, 0.525);
    const cFrontChain = [];
    for (let iv = 0; iv <= nPillarRows; iv++) {
      const v = iv / nPillarRows;
      const p = cFrontBot.clone().lerp(cFrontTop, v);
      p.z -= 0.036 * Math.sin(v * Math.PI);
      p.x += side * 0.018 * Math.sin(v * Math.PI);
      cFrontChain.push(p);
    }

    const botPts = [];
    for (let iu = 0; iu < nU; iu++) {
      const u = iu / (nU - 1);
      if (iu === 0) botPts.push(topPts[0].clone());
      else if (iu === nU - 1) botPts.push(cFrontBot.clone());
      else botPts.push(beltAt(THREE.MathUtils.lerp(0.520, -0.620, u), 0.525));
    }

    const dgPos = [], dgIdx = [];
    const nV = nPillarRows + 1;
    for (let iv = 0; iv < nV; iv++) {
      const v = iv / nPillarRows;
      const chordRear = cFrontBot.clone().lerp(cFrontTop, v);
      const rearBow = cFrontChain[iv].clone().sub(chordRear);
      for (let iu = 0; iu < nU; iu++) {
        const u = iu / (nU - 1);
        const p = botPts[iu].clone().lerp(topPts[iu], v).addScaledVector(rearBow, u * u);
        dgPos.push(p.x, p.y, p.z);
      }
    }
    for (let iv = 0; iv < nPillarRows; iv++) {
      for (let iu = 0; iu < nU - 1; iu++) {
        const a = iv * nU + iu, b = a + 1;
        const d = (iv + 1) * nU + iu, c = d + 1;
        if (side > 0) dgIdx.push(a, b, d, b, c, d);
        else dgIdx.push(a, d, b, b, d, c);
      }
    }
    const doorGlassGeo = new THREE.BufferGeometry();
    doorGlassGeo.setAttribute('position', new THREE.Float32BufferAttribute(dgPos, 3));
    doorGlassGeo.setIndex(dgIdx);
    doorGlassGeo.computeVertexNormals();
    addMesh(chassisGroup, doorGlassGeo, mats.glass, [0, 0, 0], [0, 0, 0], false);

    const cRearChain = [];
    for (let iv = 0; iv <= nPillarRows; iv++) {
      cRearChain.push(hatchCurves[nPillarRows - iv][edgeIdx].clone());
    }
    const nJ = 4;
    const cPos = [], cIdx = [];
    for (let iv = 0; iv <= nPillarRows; iv++) {
      const v = iv / nPillarRows;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        let p;
        if (iv === 0) {
          const zB = THREE.MathUtils.lerp(cFrontChain[0].z, cRearChain[0].z, w);
          const aB = THREE.MathUtils.lerp(0.525, 0.458, w);
          p = beltAt(zB, aB);
        } else {
          p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
          const bulge = Math.sin(w * Math.PI) * Math.sin(v * Math.PI);
          p.x += side * 0.015 * bulge;
          p.y += 0.008 * bulge;
        }
        cPos.push(p.x, p.y, p.z);
      }
    }
    const cStride = nJ + 1;
    for (let iv = 0; iv < nPillarRows; iv++) {
      for (let ij = 0; ij < nJ; ij++) {
        const a = iv * cStride + ij, b = a + 1;
        const d = (iv + 1) * cStride + ij, c = d + 1;
        if (side > 0) cIdx.push(a, b, d, b, c, d);
        else cIdx.push(a, d, b, b, d, c);
      }
    }
    const cPillarGeo = new THREE.BufferGeometry();
    cPillarGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    cPillarGeo.setIndex(cIdx);
    cPillarGeo.computeVertexNormals();
    addMesh(chassisGroup, cPillarGeo, mats.bodyPaint, [0, 0, 0], [0, 0, 0], true);

    const aPillarPts = wsAllCurves.map((c) => c[edgeIdx].clone());
    const roofRailPts = roofCurves.map((c) => c[edgeIdx].clone());
    buildTrimTube(aPillarPts, 0.022, mats.bodyPaint);
    buildTrimTube(roofRailPts, 0.021, mats.bodyPaint);

    const beltSealPts = botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z));
    buildTrimTube(beltSealPts, 0.009, mats.trim);
    buildTrimTube(cFrontChain, 0.013, mats.trim);
    const hatchSideTrim = hatchCurves.map((row, idx) => {
      const pt = row[edgeIdx];
      return new THREE.Vector3(pt.x, pt.y + (idx >= nPillarRows ? 0.011 : 0.001), pt.z);
    });
    buildTrimTube(hatchSideTrim, 0.009, mats.trim);
  });

  // -----------------------------------------------------------------------
  // D. AUTHENTIC RHD DRIVER-CENTRIC FD3S COCKPIT (ZERO CLIPPING)
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.16, 0.04, 1.34), mats.interiorDark, [0, 0.20, -0.20], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.84, 0.04, 0.78), mats.interiorDark, [0, 0.20, -1.20], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.20, 1.72), mats.interiorDark, [0, 0.30, -0.36], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.18, 0.54, 0.04), mats.wheelWell, [0, 0.45, 0.52], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.86, 0.42, 0.04), mats.wheelWell, [0, 0.44, -1.56], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.00, 0.03, 0.74), mats.interiorDark, [0, 0.74, -1.16], [-0.04, 0, 0], false);

  addMesh(chassisGroup, new THREE.BoxGeometry(1.16, 0.17, 0.28), mats.trim, [0, 0.63, 0.36], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.35, 0.09, 0.19), mats.trim, [-0.26, 0.73, 0.30], [0, 0, 0], false);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 10), mats.trim);
  col.rotation.x = Math.PI / 2 + 0.16;
  col.position.set(-0.26, 0.64, 0.17);
  chassisGroup.add(col);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.015, 10, 20), mats.trim);
  steerWheel.position.set(-0.26, 0.66, 0.05);
  steerWheel.rotation.x = 0.20;
  chassisGroup.add(steerWheel);

  [-0.26, 0.26].forEach((sx) => {
    const seatGrp = new THREE.Group();
    seatGrp.position.set(sx, 0.23, -0.24);
    addMesh(seatGrp, new THREE.BoxGeometry(0.36, 0.08, 0.44), mats.seatDark, [0, 0.05, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.36, 0.58, 0.08), mats.seatDark, [0, 0.34, -0.17], [-0.26, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.06, 0.18, 0.36), mats.seatDark, [-0.15, 0.12, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.06, 0.18, 0.36), mats.seatDark, [ 0.15, 0.12, 0.04]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.06, 0.42, 0.14), mats.seatDark, [-0.16, 0.34, -0.11], [-0.26, 0, 0]);
    addMesh(seatGrp, new THREE.BoxGeometry(0.06, 0.42, 0.14), mats.seatDark, [ 0.16, 0.34, -0.11], [-0.26, 0, 0]);
    chassisGroup.add(seatGrp);
  });

  // -----------------------------------------------------------------------
  // E. ZERO-CLIPPING POP-UP HEADLIGHTS, CURVE-PROJECTED FASCIA, VENTS & WINGS
  // -----------------------------------------------------------------------
  const popUpPivots = [];
  const popUpOpenRad = 0.54;

  function buildMatchedPopUpLid(side, xMid, yHinge) {
    const segA = 6, segZ = 6;
    const padA = 0.003, padZ = 0.003;
    const thick = 0.010;
    const pos = [], uvs = [], idx = [];
    const stride = segA + 1;
    const gridCount = (segZ + 1) * stride;

    for (let pass = 0; pass < 2; pass++) {
      const yOff = pass === 0 ? 0.0008 : -thick;
      for (let iz = 0; iz <= segZ; iz++) {
        const v = iz / segZ;
        const zW = THREE.MathUtils.lerp(popZBack + padZ, popZFront - padZ, v);
        for (let ia = 0; ia <= segA; ia++) {
          const u = ia / segA;
          const aVal = side > 0
            ? THREE.MathUtils.lerp(popAIn + padA, popAOut - padA, u)
            : THREE.MathUtils.lerp(popAOut - padA, popAIn + padA, u);
          const p = evalBodyPoint(zW, side, aVal);
          pos.push(p[0] - xMid, p[1] + yOff - yHinge, p[2] - popZBack);
          uvs.push(u, v);
        }
      }
    }
    for (let iz = 0; iz < segZ; iz++) {
      for (let ia = 0; ia < segA; ia++) {
        const a = iz * stride + ia, b = a + 1;
        const c = (iz + 1) * stride + ia + 1, d = (iz + 1) * stride + ia;
        idx.push(a, d, b, b, d, c);
        const ab = gridCount + a, bb = gridCount + b, cb = gridCount + c, db = gridCount + d;
        idx.push(ab, bb, db, bb, cb, db);
      }
    }
    const stitchEdge = (ring) => {
      for (let i = 0; i < ring.length - 1; i++) {
        const t0 = ring[i], t1 = ring[i + 1];
        const b0 = gridCount + t0, b1 = gridCount + t1;
        idx.push(t0, t1, b0, t1, b1, b0);
      }
    };
    stitchEdge(Array.from({ length: stride }, (_, ia) => ia));
    stitchEdge(Array.from({ length: segZ + 1 }, (_, iz) => iz * stride + segA));
    stitchEdge(Array.from({ length: stride }, (_, ia) => segZ * stride + (segA - ia)));
    stitchEdge(Array.from({ length: segZ + 1 }, (_, iz) => (segZ - iz) * stride));

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  [-1, 1].forEach((side) => {
    const aMid = (popAIn + popAOut) * 0.5;
    const pHinge = evalBodyPoint(popZBack, side, aMid);
    const pFIn = evalBodyPoint(popZFront, side, popAIn);
    const pFOut = evalBodyPoint(popZFront, side, popAOut);
    const frontBayW = Math.abs(pFOut[0] - pFIn[0]);

    const pivot = new THREE.Group();
    pivot.name = `PopUpHeadlight_${side > 0 ? 'Left' : 'Right'}`;
    pivot.position.set(pHinge[0], pHinge[1], popZBack);
    chassisGroup.add(pivot);
    popUpPivots.push(pivot);

    addMesh(pivot, buildMatchedPopUpLid(side, pHinge[0], pHinge[1]), mats.popUpLidMat, [0, 0, 0], [0, 0, 0], true);

    const bucketW = frontBayW - 0.032;
    const bucketH = 0.084;
    const bucketD = 0.044;
    const bucket = new THREE.Group();
    bucket.position.set(side * -0.012, -0.118, 0.205);
    bucket.rotation.x = popUpOpenRad;
    pivot.add(bucket);

    addMesh(bucket, new THREE.BoxGeometry(bucketW, bucketH, bucketD), mats.trim, [0, 0, 0], [0, 0, 0], true);
    addMesh(bucket, new THREE.BoxGeometry(bucketW - 0.012, bucketH - 0.014, 0.008), mats.alloy, [0, 0, bucketD * 0.5 - 0.001], [0, 0, 0], false);
    addMesh(bucket, new THREE.BoxGeometry(bucketW - 0.022, bucketH - 0.022, 0.006), mats.koitoLens, [0, 0, bucketD * 0.5 + 0.003], [0, 0, 0], false);

    const shroudShape = new THREE.Shape();
    shroudShape.moveTo(0.026, -0.024);
    shroudShape.lineTo(0.242, -0.080);
    shroudShape.lineTo(0.194, -0.160);
    shroudShape.lineTo(0.052, -0.058);
    shroudShape.closePath();
    const shroudGeo = new THREE.ShapeGeometry(shroudShape);
    shroudGeo.rotateY(-Math.PI / 2);
    [-bucketW * 0.495, bucketW * 0.495].forEach((sx) => {
      addMesh(pivot, shroudGeo, mats.shroudDark, [side * -0.012 + sx, 0, 0], [0, 0, 0], false);
    });
  });

  // Surface-projected patch builder hugging the continuous superellipsoidal nose & tail to 0.1mm!
  function buildProjectedEndPatch(xMin, xMax, yMin, yMax, offset, mat, isFront = true, segX = 16, segY = 4) {
    const pos = [], uvs = [], idx = [];
    const dirZ = isFront ? 1 : -1;
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const y = THREE.MathUtils.lerp(yMin, yMax, v);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const x = THREE.MathUtils.lerp(xMin, xMax, u);
        const zSurf = findCurvedEndZ(x, y, isFront);
        const nx = x / 0.85;
        const nz = dirZ * 1.15;
        const nLen = Math.hypot(nx, nz) || 1;
        pos.push(x + (nx / nLen) * offset, y, zSurf + (nz / nLen) * offset);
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

  // Surface-projected side flank patch builder
  function buildProjectedSidePatch(side, zMin, zMax, aMin, aMax, offset, mat, segZ = 8, segA = 6) {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const u = iz / segZ;
      const z = THREE.MathUtils.lerp(zMin, zMax, u);
      for (let ia = 0; ia <= segA; ia++) {
        const v = ia / segA;
        const a = THREE.MathUtils.lerp(aMin, aMax, v);
        const p = evalBodyPoint(z, side, a);
        pos.push(p[0] + side * offset, p[1], p[2]);
        uvs.push(side > 0 ? 1 - u : u, 1 - v);
      }
    }
    const stride = segA + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let ia = 0; ia < segA; ia++) {
        const a = iz * stride + ia, b = (iz + 1) * stride + ia;
        const c = (iz + 1) * stride + ia + 1, d = iz * stride + ia + 1;
        if (side > 0) idx.push(a, b, d, b, c, d);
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

  // 2. Front Fascia Details Hugging the Smooth Bullet Nose!
  buildProjectedEndPatch(-0.365, 0.365, 0.184, 0.304, 0.006, mats.frontMouth, true, 18, 4);

  [-1, 1].forEach((side) => {
    const orderX = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    const [dIn, dOut] = orderX(0.455, 0.615);
    buildProjectedEndPatch(dIn, dOut, 0.194, 0.268, 0.006, mats.sideIntake, true, 8, 2);

    const [lIn, lOut] = orderX(0.405, 0.650);
    buildProjectedEndPatch(lIn, lOut, 0.324, 0.376, 0.007,
      side > 0 ? mats.comboLampL : mats.comboLampR, true, 10, 2);

    buildProjectedSidePatch(side, 0.56, 0.86, 0.66, 0.96, 0.004,
      side > 0 ? mats.sideVentL : mats.sideVentR, 8, 8);

    buildProjectedSidePatch(side, 0.75, 0.81, 0.66, 0.70, 0.004, mats.silverRepeater, 2, 2);
    buildProjectedSidePatch(side, 1.72, 1.84, 0.81, 0.86, 0.004, mats.amberMarker, 4, 2);
    buildProjectedSidePatch(side, -1.78, -1.66, 0.81, 0.86, 0.004, mats.redMarker, 4, 2);
  });

  // Centered Chrome Mazda / Efini Emblem on sloping rounded nose tip
  (function buildNoseEmblem() {
    const segX = 4, segZ = 4, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const v = iz / segZ;
      const z = THREE.MathUtils.lerp(1.90, 1.98, v);
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const s = u * 2 - 1;
        const side = s < 0 ? -1 : 1;
        const a = Math.abs(s) * 0.042;
        const p = evalBodyPoint(z, side, a);
        pos.push(p[0], p[1] + 0.005, p[2] + 0.004);
        uvs.push(u, 1 - v);
      }
    }
    const st = segX + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * st + ix, b = a + 1, c = (iz + 1) * st + ix + 1, d = (iz + 1) * st + ix;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.mazdaBadge, [0, 0, 0], [0, 0, 0], false);
  })();

  // Watertight Closed 4-Sided R1 Body-Colored Front Chin Lip (outward normals + flush overlap into nose!)
  (function buildBodyColoredChinLip() {
    const seg = 28;
    const pos = [], idx = [];
    const yRef = 0.186;
    const hwMax = Math.min(0.775, getBodyHalfXAtZY(1.62, yRef));

    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const x = s * hwMax;
      const zNose = findCurvedEndZ(x, yRef, true);
      const lipOut = 0.032 * (1 - 0.24 * s * s);
      const zF = zNose + lipOut;
      const zB = Math.max(zFront + archHalfSpan + 0.015, zNose - 0.18);
      const yBot = 0.128;
      const yTopF = 0.158;
      const yTopB = 0.192; // Tucks +16mm seamlessly inside the lower front bumper!
      // 4 cross-section vertices: 0=botBack, 1=botFront, 2=topFront, 3=topBack
      pos.push(
        x, yBot,  zB,
        x, yBot,  zF,
        x, yTopF, zF,
        x, yTopB, zB
      );
    }

    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a + 0, b + 0, a + 1,  b + 0, b + 1, a + 1); // Bottom (-Y)
      idx.push(a + 1, b + 1, a + 2,  b + 1, b + 2, a + 2); // Front (+Z)
      idx.push(a + 2, b + 2, a + 3,  b + 2, b + 3, a + 3); // Top (+Y / +Z)
      idx.push(a + 3, b + 3, a + 0,  b + 3, b + 0, a + 0); // Back (-Z)
    }
    // Watertight Right (-X) & Left (+X) end-caps
    idx.push(0, 1, 2,  0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1,  end, end + 3, end + 2);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint, [0, 0, 0], [0, 0, 0], true);
  })();

  // 3. Rear Fascia Details Wrapping Continuously Around the Plump Rounded Tail!
  buildProjectedEndPatch(-0.715, 0.715, 0.595, 0.752, 0.007, mats.tailBar, false, 28, 5);
  buildProjectedEndPatch(-0.044, 0.044, 0.608, 0.662, 0.009, mats.mazdaBadge, false, 4, 2);

  [-1, 1].forEach((side) => {
    const [rIn, rOut] = side > 0 ? [0.415, 0.595] : [-0.595, -0.415];
    buildProjectedEndPatch(rIn, rOut, 0.398, 0.436, 0.007, mats.rearReflector, false, 6, 2);
  });

  // Flush dark lower rear bumper valance arch seated directly on the plump rear bumper wall
  buildProjectedEndPatch(-0.540, 0.540, 0.248, 0.296, 0.005, mats.trim, false, 18, 2);

  // Twin Polished Stainless Exhaust Tips tucked cleanly under the right (-X) rear bumper arch
  [-0.430, -0.515].forEach((ex) => {
    const ez = findCurvedEndZ(ex, 0.255, false);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.24, 16), mats.chrome);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.222, ez + 0.075);
    pipe.castShadow = true;
    chassisGroup.add(pipe);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 14), mats.wheelWell);
    bore.rotation.x = Math.PI / 2;
    bore.position.set(ex, 0.222, ez - 0.036);
    chassisGroup.add(bore);
  });

  // Optional Toggleable Carbon Fiber Clamshell Hood Overlay
  const carbonHoodMesh = (function buildCarbonHoodOverlay() {
    const zList = [0.54, 0.74, 0.96, 1.18, 1.38, 1.48, 1.63, 1.78, 1.88];
    const aList = [0.00, 0.07, 0.14, 0.21, 0.28];
    const uList = [];
    for (let i = aList.length - 1; i > 0; i--) uList.push(-aList[i]);
    for (let i = 0; i < aList.length; i++) uList.push(aList[i]);
    const nU = uList.length;
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zList.length; iz++) {
      const z = zList[iz];
      const v = iz / (zList.length - 1);
      for (let iu = 0; iu < nU; iu++) {
        const uVal = uList[iu];
        const side = uVal < 0 ? -1 : 1;
        const p = evalBodyPoint(z, side, Math.abs(uVal));
        pos.push(p[0], p[1] + 0.0025, p[2]);
        uvs.push(iu / (nU - 1) * 2.5, v * 3.5);
      }
    }
    for (let iz = 0; iz < zList.length - 1; iz++) {
      for (let iu = 0; iu < nU - 1; iu++) {
        const a = iz * nU + iu, b = a + 1, d = (iz + 1) * nU + iu, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = addMesh(chassisGroup, geo, mats.carbon, [0, 0, 0], [0, 0, 0], false);
    m.visible = false;
        m.name = 'carbonHoodMesh';
        return m;
      })();

  // Optional Toggleable Akagi RedSuns Side Decals
  const redSunsGroup = new THREE.Group();
  redSunsGroup.visible = false;
  redSunsGroup.name = 'redSunsGroup';
  chassisGroup.add(redSunsGroup);
  [-1, 1].forEach((side) => {
    const decal = buildProjectedSidePatch(side, -0.78, -0.18, 0.65, 0.80, 0.005, mats.redSunsDecal, 8, 4);
    chassisGroup.remove(decal);
    redSunsGroup.add(decal);
  });

  // Optional Toggleable JDM Gunma 37 License Plates
  const platesGroup = new THREE.Group();
  platesGroup.visible = false;
  platesGroup.name = 'platesGroup';
  chassisGroup.add(platesGroup);
  const plateMat = new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.30, polygonOffset: true, polygonOffsetFactor: -3 });
  const frontPlateMesh = buildProjectedEndPatch(-0.145, 0.145, 0.215, 0.335, 0.014, plateMat, true, 6, 2);
  const rearPlateMesh  = buildProjectedEndPatch(-0.155, 0.155, 0.315, 0.442, 0.012, plateMat, false, 6, 2);
  chassisGroup.remove(frontPlateMesh);
  chassisGroup.remove(rearPlateMesh);
  platesGroup.add(frontPlateMesh, rearPlateMesh);

  // 4. Three Selectable Sculpted FD3S Rear Wings Seated Cleanly on the Flat Rear Boot Deck
  const wingSpec99 = new THREE.Group();
  wingSpec99.position.set(0, 0.798, -1.84);

  const hoopPylonShape = new THREE.Shape();
  hoopPylonShape.moveTo(-0.08, -0.02);
  hoopPylonShape.lineTo( 0.22, -0.02);
  hoopPylonShape.quadraticCurveTo(0.14, 0.095, 0.02, 0.188);
  hoopPylonShape.lineTo(-0.11, 0.188);
  hoopPylonShape.quadraticCurveTo(-0.13, 0.085, -0.08, -0.02);
  hoopPylonShape.closePath();

  const hoopPylonGeo = new THREE.ExtrudeGeometry(hoopPylonShape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 3
  });
  hoopPylonGeo.rotateY(-Math.PI / 2);
  hoopPylonGeo.translate(0.021, 0, 0);

  [-0.585, 0.585].forEach((wx) => addMesh(wingSpec99, hoopPylonGeo, mats.bodyPaint, [wx, 0, 0]));

  (function buildSpec99Blade() {
    const seg = 20, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const x = s * 0.635;
      const arch = 0.012 * (1 - s * s);
      const zBow = -0.026 * (1 - s * s);
      const yF = 0.166 + arch, yB = 0.190 + arch;
      const zF = 0.032 + zBow, zB = -0.132 + zBow;
      pos.push(
        x, yF + 0.013, zF,
        x, yB + 0.010, zB,
        x, yB - 0.010, zB,
        x, yF - 0.013, zF
      );
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
      idx.push(a + 1, b + 1, a + 2, b + 1, b + 2, a + 2);
      idx.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
      idx.push(a + 3, b + 3, a, b + 3, b, a);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(wingSpec99, geo, mats.bodyPaint, [0, 0, 0], [0, 0, 0], true);
  })();
  wingSpec99.name = 'wingSpec99';
  chassisGroup.add(wingSpec99);

  const wingOem = new THREE.Group();
  wingOem.position.set(0, 0.798, -1.86);
  wingOem.visible = false;
  (function buildOemBridge() {
    const seg = 18, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const x = s * 0.655;
      const lift = 0.076 * Math.pow(Math.cos(s * Math.PI * 0.48), 0.7);
      const zBow = -0.034 * (1 - s * s);
      const yTop = lift + 0.025, yBot = lift;
      const zF = 0.068 + zBow, zB = -0.102 + zBow;
      pos.push(x, yTop, zF, x, yTop + 0.008, zB, x, yBot + 0.002, zB, x, yBot - 0.004, zF);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
      idx.push(a + 1, b + 1, a + 2, b + 1, b + 2, a + 2);
      idx.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
      idx.push(a + 3, b + 3, a, b + 3, b, a);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(wingOem, geo, mats.bodyPaint, [0, 0, 0], [0, 0, 0], true);
  })();
  [-0.625, 0.625].forEach((wx) => addMesh(wingOem, new THREE.BoxGeometry(0.054, 0.076, 0.20), mats.bodyPaint, [wx, 0.015, 0.01]));
  wingOem.name = 'wingOem';
  chassisGroup.add(wingOem);

  const wingGT = new THREE.Group();
  wingGT.position.set(0, 0.798, -1.88);
  wingGT.visible = false;
  [-0.36, 0.36].forEach((sx) => {
    addMesh(wingGT, new THREE.BoxGeometry(0.016, 0.23, 0.11), mats.trim, [sx, 0.115, 0.02], [-0.22, 0, 0]);
    addMesh(wingGT, new THREE.BoxGeometry(0.06, 0.014, 0.14), mats.trim, [sx, 0.005, 0.04]);
  });
  addMesh(wingGT, new THREE.BoxGeometry(1.48, 0.022, 0.22), mats.carbon, [0, 0.232, -0.02], [0.10, 0, 0]);
  [-0.745, 0.745].forEach((ex) => addMesh(wingGT, new THREE.BoxGeometry(0.012, 0.12, 0.25), mats.carbon, [ex, 0.232, -0.02]));
  wingGT.name = 'wingGT';
  chassisGroup.add(wingGT);

  // 5. Sculpted Teardrop Aero Mirrors (Embedded Plinth + Flush Swept Neck + Reflective Glass = ZERO Gap!)
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    const mp = evalBodyPoint(0.36, side, 0.565);
    mir.position.set(mp[0] - side * 0.018, mp[1] - 0.012, 0.36);

    const foot = addMesh(mir, new THREE.CylinderGeometry(0.022, 0.030, 0.044, 12), mats.bodyPaint, [side * 0.016, 0.006, 0.0], [0, 0, -side * 0.38]);
    foot.scale.set(0.85, 1.0, 1.35);

    const stalk = addMesh(mir, new THREE.BoxGeometry(0.095, 0.024, 0.044), mats.bodyPaint, [side * 0.056, 0.028, -0.005], [0, 0, side * 0.30]);
    stalk.castShadow = true;

    const cap = addMesh(mir, new THREE.SphereGeometry(0.058, 16, 12), mats.bodyPaint, [side * 0.106, 0.046, -0.012]);
    cap.scale.set(1.26, 0.70, 0.90);

    const mirrorGlass = addMesh(mir, new THREE.CircleGeometry(0.044, 16), mats.chrome, [side * 0.108, 0.046, -0.059], [0, Math.PI, 0], false);
    mirrorGlass.scale.set(1.30, 0.72, 1.0);
    chassisGroup.add(mir);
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
    steerPivot.name = `${isFront ? 'Front' : 'Rear'}_${side > 0 ? 'Left' : 'Right'}_Pivot`;
    steerPivot.position.set(side * trackHalf, 0.314, isFront ? zFront : zRear);

    const sideGroup = new THREE.Group();
    sideGroup.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    steerPivot.add(sideGroup);

    const rotorGeo = new THREE.CylinderGeometry(0.154, 0.154, 0.020, 24);
    rotorGeo.rotateX(Math.PI / 2);
    const rotor = new THREE.Mesh(rotorGeo, mats.alloy);
    rotor.position.z = -0.026;
    sideGroup.add(rotor);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.080, 0.124, 0.050), mats.caliper);
    caliper.position.set(isFront ? -0.114 : 0.114, 0.014, -0.022);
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

  function setTireSetup(type = 'oem') {
    let currentOuterR = 0.314;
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
  setTireSetup('oem');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 + Live Custom setBodyColor API)
  // -----------------------------------------------------------------------
  popUpPivots.forEach((p) => { p.rotation.x = -popUpOpenRad * state.popUpCurrent; });

  function updateLights() {
    const lightsLit = state.headlights && state.popUpTarget > 0.1;
    mats.koitoLens.emissiveIntensity = lightsLit ? 1.9 : 0.0;
    mats.comboLampL.emissiveIntensity = state.headlights ? 0.32 : 0.14;
    mats.comboLampR.emissiveIntensity = state.headlights ? 0.32 : 0.14;

    const tailTex = state.brakes ? tex.tailBarBrakeTex : tex.tailBarNormalTex;
    mats.tailBar.map = tailTex;
    mats.tailBar.emissiveMap = tailTex;
    mats.tailBar.emissiveIntensity = state.brakes ? 2.8 : (state.headlights ? 0.55 : 0.22);
    mats.tailBar.needsUpdate = true;
  }

  function updatePopUps(dt) {
    const diff = state.popUpTarget - state.popUpCurrent;
    if (Math.abs(diff) > 0.001) {
      state.popUpCurrent += diff * Math.min(1, dt * 7.5);
      popUpPivots.forEach((p) => { p.rotation.x = -popUpOpenRad * state.popUpCurrent; });
    }
  }

  function setBodyColor(hex) {
    state.paintHex = hex;
    mats.bodyPaint.color.set(hex);
    if (!state.carbonHood) {
      mats.popUpLidMat.color.set(hex);
      mats.popUpLidMat.needsUpdate = true;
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
    carbonHoodMesh.visible = on;
    mats.popUpLidMat.map = on ? tex.carbonTex : null;
    mats.popUpLidMat.color.set(on ? '#ffffff' : state.paintHex);
    mats.popUpLidMat.needsUpdate = true;
  }

  function setLivery(mode) {
    state.isRedSuns = mode === 'rally';
    redSunsGroup.visible = state.isRedSuns;
  }

  function setRideHeight(offsetY) { chassisGroup.position.y = offsetY; }
  function setSteerAngle(deg) {
    const rad = THREE.MathUtils.degToRad(deg);
    wheelRig.steerPivots.forEach((p) => { p.rotation.y = rad; });
  }
  function setSpoiler(style) {
    wingSpec99.visible = style === 'spec99';
    wingOem.visible = style === 'oem';
    wingGT.visible = style === 'gt';
  }
  function setLightPod(visible) { platesGroup.visible = visible; }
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
    setBodyColor,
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
  return buildRX7FD3S();
}
