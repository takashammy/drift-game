import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'nissan_skyline_gtr_r32_1990',
  name: '1990 Nissan Skyline GT-R (BNR32)',
  chassis: 'BNR32 2-Door Group A Homologation Coupe',
  driver: 'Kazuyoshi Hoshino #12 · Takeshi Nakazato',
  plate: '群馬 33 て 71-094',
  engine: 'RB26DETT 2568cc Twin-Turbo Inline-6',
  powerHp: 320,
  torqueNm: 380,
  weightKg: 1430,
  drivetrain: 'ATTESA E-TS AWD + Super HICAS',
  dim: {
    length: 4.545,             // z = -2.2725 to +2.2725
    halfLength: 2.2725,
    width: 1.755,              // boxed widebody GT-R blister fenders
    halfWidth: 0.8775,
    height: 1.340,             // roof peak
    wheelbase: 2.615,
    zFront: 1.3375,            // 935mm front overhang
    zRear: -1.2775,            // 995mm rear overhang
    frontTrackHalf: 0.742,     // 225/50 ZR16 tucked cleanly inside 0.878m fenders
    rearTrackHalf: 0.742,
    archRadius: 0.345,
    archCenterY: 0.318
  },
  colors: {
    defaultPaintHex: '#4b515a', // KH2 Gun Grey Metallic
    oemGunmetal: 0x626b78,
    te37Bronze: 0x725634,
    groupAWhite: 0xf1f5f9,
    darkTrim: 0x151920,
    rubber: 0x1e2127,
    caliperGunmetal: 0x3b424d,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (BNR32 & CALSONIC #12)
// =========================================================================
function createBNR32Textures() {
  const makeTex = (w, h, drawFn) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };

  // 1. RB26DETT Front-Mount Intercooler Core (horizontal bar-and-plate aluminum fins)
  const intercoolerTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0e1218'; ctx.fillRect(0, 0, w, h);
    for (let y = 10; y < h - 10; y += 10) {
      const g = ctx.createLinearGradient(0, y, 0, y + 6.5);
      g.addColorStop(0, '#dde5ef');
      g.addColorStop(0.5, '#9eaab9');
      g.addColorStop(1, '#556170');
      ctx.fillStyle = g;
      ctx.fillRect(38, y, w - 76, 6);
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    for (let x = 42; x < w - 38; x += 5.5) ctx.fillRect(x, 10, 1.5, h - 20);
    // Cast aluminum end tanks + weld bead highlight
    ctx.fillStyle = '#758191';
    ctx.fillRect(0, 10, 38, h - 20);
    ctx.fillRect(w - 38, 10, 38, h - 20);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(36, 12, 3, h - 24);
    ctx.fillRect(w - 39, 12, 3, h - 24);
    // Deep top shadow inside recessed bumper mouth
    const sh = ctx.createLinearGradient(0, 0, 0, 48);
    sh.addColorStop(0, 'rgba(0,0,0,0.84)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, w, 48);
  });

  // 2A. Dark Motorsport Diamond Mesh (for Nismo N1 slots & brake ducts)
  const meshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 3);
    ctx.strokeStyle = '#384150'; ctx.lineWidth = 3.2;
    for (let x = -h; x < w + h; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  });
  meshTex.wrapS = THREE.RepeatWrapping;
  meshTex.wrapT = THREE.RepeatWrapping;

  // 2B. Upper BNR32 GT-R Grille Mesh with Subtle Recessed Twin Horns Behind Mesh
  const upperGrilleTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#080b10'; ctx.fillRect(0, 0, w, h);
    [w * 0.34, w * 0.66].forEach((hx) => {
      ctx.fillStyle = '#141922';
      ctx.beginPath(); ctx.arc(hx, h * 0.56, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#242c38'; ctx.lineWidth = 4; ctx.stroke();
    });
    ctx.strokeStyle = '#323b4a'; ctx.lineWidth = 2.6;
    for (let x = -h; x < w + h; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    const topSh = ctx.createLinearGradient(0, 0, 0, 36);
    topSh.addColorStop(0, 'rgba(0,0,0,0.85)'); topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh; ctx.fillRect(0, 0, w, 36);
  });

  // 3. Authentic 1990 BNR32 Fluted Glass Projector Headlight (outboard circular projector + inboard fluted high-beam!)
  //    With flipBackUV = true: u=0 is viewer's LEFT (+X), u=1 is viewer's RIGHT (-X).
  const makeHeadlightTex = (isLeft, lit) => makeTex(512, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#161c26'); bg.addColorStop(0.45, '#3b4656'); bg.addColorStop(1, '#121720');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Inboard rectangular fluted high-beam reflector
    const hbG = ctx.createRadialGradient(w * 0.27, h * 0.52, 8, w * 0.27, h * 0.52, w * 0.26);
    hbG.addColorStop(0, lit ? '#fffdf2' : '#d8e1ec');
    hbG.addColorStop(0.6, lit ? '#e8e0c4' : '#8593a6');
    hbG.addColorStop(1, '#26303d');
    ctx.fillStyle = hbG;
    ctx.fillRect(w * 0.05, h * 0.14, w * 0.43, h * 0.72);
    for (let x = w * 0.06; x < w * 0.48; x += 9) {
      ctx.fillStyle = x % 18 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.20)';
      ctx.fillRect(x, h * 0.14, 3, h * 0.72);
    }

    // Signature R32 Outboard Circular Glass Projector Lens
    const px = w * 0.74, py = h * 0.52;
    ctx.fillStyle = '#0e131b';
    ctx.beginPath(); ctx.arc(px, py, 74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9aa8ba'; ctx.lineWidth = 8; ctx.stroke();

    const pGrad = ctx.createRadialGradient(px - 6, py - 6, 4, px, py, 58);
    pGrad.addColorStop(0, lit ? '#ffffff' : '#dce5f0');
    pGrad.addColorStop(0.50, lit ? '#fff5d6' : '#7c8ba0');
    pGrad.addColorStop(1, '#1b2432');
    ctx.fillStyle = pGrad;
    ctx.beginPath(); ctx.arc(px, py, 56, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#94a3b8'; ctx.fillRect(w * 0.49, h * 0.10, 6, h * 0.80);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'; ctx.fillRect(0, h * 0.07, w, h * 0.14);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.48)'; ctx.fillRect(0, 0, w, h * 0.08);
    ctx.strokeStyle = '#0b0e14'; ctx.lineWidth = 12; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.restore();
  });

  // 4A. Authentic 1990 BNR32 Frosted Crystal-Clear Wrap-Around Corner Lamp
  const cornerClearTex = makeTex(256, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#eef3f9'); g.addColorStop(0.55, '#cbd6e3'); g.addColorStop(1, '#8c99aa');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.55, 6, w * 0.5, h * 0.55, w * 0.44);
    glow.addColorStop(0, 'rgba(255, 228, 168, 0.55)'); glow.addColorStop(1, 'rgba(255, 228, 168, 0.0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 9) {
      ctx.fillStyle = y % 18 === 0 ? 'rgba(255, 255, 255, 0.35)' : 'rgba(30, 41, 59, 0.14)';
      ctx.fillRect(0, y, w, 3);
    }
    ctx.strokeStyle = '#11161f'; ctx.lineWidth = 9; ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  // 4B. Recessed Front Bumper Amber Turn-Signal Lens
  const bumperSignalTex = makeTex(256, 96, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fbbf24'); g.addColorStop(0.5, '#ea7b0c'); g.addColorStop(1, '#9a3412');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? 'rgba(255, 245, 200, 0.35)' : 'rgba(67, 20, 7, 0.25)';
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.strokeStyle = '#0e1218'; ctx.lineWidth = 10; ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  // 5A. Authentic BNR32 Circular "Stove-Burner" Crimson Taillight Lens Disc
  const makeStoveBurnerDiscTex = (lit, brake) => makeTex(256, 256, (ctx, w, h) => {
    const cx = w * 0.5, cy = h * 0.5, r = w * 0.46;
    ctx.fillStyle = '#1a0508'; ctx.fillRect(0, 0, w, h);

    const baseG = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    baseG.addColorStop(0.0, brake ? '#991118' : lit ? '#61090f' : '#35090d');
    baseG.addColorStop(0.65, brake ? '#cf151e' : lit ? '#8c0d16' : '#4a0c11');
    baseG.addColorStop(1.0, '#1e0609');
    ctx.fillStyle = baseG;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

    if (lit || brake) {
      const glow = ctx.createRadialGradient(cx, cy, r * 0.24, cx, cy, r * 1.05);
      glow.addColorStop(0.0, 'rgba(255, 45, 45, 0.12)');
      glow.addColorStop(0.55, brake ? 'rgba(255, 130, 120, 1.0)' : 'rgba(255, 46, 46, 0.96)');
      glow.addColorStop(0.84, brake ? 'rgba(255, 32, 32, 0.88)' : 'rgba(200, 14, 14, 0.55)');
      glow.addColorStop(1.0, 'rgba(180, 0, 0, 0.0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = brake ? '#ffb0a8' : lit ? '#ff4040' : '#991b1b';
    ctx.lineWidth = r * 0.28;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'; ctx.lineWidth = 2;
    [0.44, 0.58, 0.72, 0.86].forEach((rf) => {
      ctx.beginPath(); ctx.arc(cx, cy, r * rf, 0, Math.PI * 2); ctx.stroke();
    });

    ctx.fillStyle = brake ? '#ff6464' : lit ? '#a8161e' : '#581016';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.86, Math.PI * 1.12, Math.PI * 1.82); ctx.stroke();
  });

  // 5B. Lower Horizontal Reverse (Inboard White) & Turn-Signal (Outboard Amber) Bar
  //     sUnit runs ascending: for +X (isLeft=true), u=0 is INBOARD (+0.28) -> u=1 is OUTBOARD (+0.94).
  //     For -X (isLeft=false), u=0 is OUTBOARD (-0.94) -> u=1 is INBOARD (-0.28), so flip !isLeft!
  const makeLowerTailStripTex = (isLeft, lit) => makeTex(512, 64, (ctx, w, h) => {
    ctx.save();
    if (!isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.fillStyle = '#12151c'; ctx.fillRect(0, 0, w, h);
    // Inboard white fluted reverse lamp
    ctx.fillStyle = '#dde5ef';
    ctx.fillRect(w * 0.04, h * 0.14, w * 0.40, h * 0.72);
    // Outboard amber fluted turn signal
    ctx.fillStyle = lit ? '#f59e0b' : '#b45309';
    ctx.fillRect(w * 0.48, h * 0.14, w * 0.48, h * 0.72);
    for (let x = 0; x < w; x += 12) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(x, h * 0.14, 3, h * 0.72);
    }
    ctx.strokeStyle = '#090b10'; ctx.lineWidth = 8; ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.restore();
  });

  // 6. Iconic Red & Silver GT-R Grille / Trunk Emblem + Left Trunk "NISSAN" Badge
  const gtrBadgeTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#11151c'; ctx.fillRect(6, 6, w - 12, h - 12);
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'italic 900 72px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GT', w * 0.38, h * 0.48);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'italic 900 94px Inter, sans-serif';
    ctx.fillText('R', w * 0.77, h * 0.54);
  });

  const nissanBadgeTex = makeTex(256, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#dce4ee';
    ctx.font = '800 34px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    'NISSAN'.split('').forEach((ch, i) => ctx.fillText(ch, w * (0.14 + i * 0.144), h * 0.52));
  });

  // Authentic 1990 BNR32 Skyline "S" Hood Nose Emblem (65892-05U00)
  const skylineSEmblemTex = makeTex(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#141820';
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h * 0.12); ctx.lineTo(w * 0.78, h * 0.12);
    ctx.lineTo(w * 0.86, h * 0.86); ctx.lineTo(w * 0.14, h * 0.86);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#dce4ee'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'italic 900 76px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('S', w * 0.50, h * 0.53);
  });

  // 7. Rear Embossed "S K Y L I N E" Center Boot Strip (Transparent over body paint!)
  const skylineScriptTex = makeTex(512, 80, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.font = '800 34px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    'SKYLINE'.split('').forEach((ch, i) => ctx.fillText(ch, w * (0.14 + i * 0.12), h * 0.54));
    ctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
    'SKYLINE'.split('').forEach((ch, i) => ctx.fillText(ch, w * (0.14 + i * 0.12) - 1, h * 0.50));
  });

  // 8. Authentic Gunma JDM License Plate (群馬 33 て 71-094)
  const plateTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#14532d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 54px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('群馬 33', w * 0.52, h * 0.27);
    ctx.font = '800 56px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('て', w * 0.14, h * 0.67);
    ctx.font = '900 102px JetBrains Mono, monospace';
    ctx.fillText('71-094', w * 0.56, h * 0.69);
  });

  // 9. 1990 JTCC Group A CALSONIC #12 Livery Overlays (Upright & Left-to-Right!)
  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  const sunstripCalsonicTex = makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0056b3'; ctx.fillRect(0, h - 22, w, 14);
    ctx.fillStyle = '#0056b3';
    ctx.font = 'italic 900 128px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CALSONIC', w * 0.5, h * 0.46);
  });

  const calsonicSideTex = makeTex(1024, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.36, h * 0.08, w * 0.26, h * 0.62);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6;
    ctx.strokeRect(w * 0.36, h * 0.08, w * 0.26, h * 0.62);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w * 0.36, h * 0.08, w * 0.26, h * 0.13);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 26px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JTCC  GROUP A', w * 0.49, h * 0.145);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 165px Inter, sans-serif';
    ctx.fillText('12', w * 0.49, h * 0.46);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 72px Inter, sans-serif';
    ctx.fillText('CALSONIC', w * 0.50, h * 0.86);
    ctx.font = 'italic 900 34px Inter, sans-serif';
    ctx.fillText('IMPUL', w * 0.16, h * 0.44);
    ctx.fillText('NISSAN', w * 0.82, h * 0.44);
    ctx.fillStyle = '#facc15';
    ctx.font = '800 24px Inter, sans-serif';
    ctx.fillText('BRIDGESTONE', w * 0.82, h * 0.60);
  });

  const calsonicHoodTex = makeTex(512, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(w * 0.32, h * 0.10, w * 0.36, h * 0.42);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 5;
    ctx.strokeRect(w * 0.32, h * 0.10, w * 0.36, h * 0.42);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w * 0.32, h * 0.10, w * 0.36, h * 0.085);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 106px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('12', w * 0.50, h * 0.355);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 84px Inter, sans-serif';
    ctx.fillText('CALSONIC', w * 0.50, h * 0.78);
  });

  return {
    intercoolerTex, meshTex, upperGrilleTex, cornerClearTex, bumperSignalTex,
    gtrBadgeTex, nissanBadgeTex, skylineSEmblemTex, skylineScriptTex, plateTex,
    headLeftLit: makeHeadlightTex(true, true),
    headRightLit: makeHeadlightTex(false, true),
    headLeftOff: makeHeadlightTex(true, false),
    headRightOff: makeHeadlightTex(false, false),
    tailDiscLit: makeStoveBurnerDiscTex(true, false),
    tailDiscBrake: makeStoveBurnerDiscTex(true, true),
    tailDiscOff: makeStoveBurnerDiscTex(false, false),
    tailStripLeftLit: makeLowerTailStripTex(true, true),
    tailStripRightLit: makeLowerTailStripTex(false, true),
    tailStripLeftOff: makeLowerTailStripTex(true, false),
    tailStripRightOff: makeLowerTailStripTex(false, false),
    sunstripCleanTex, sunstripCalsonicTex, calsonicSideTex, calsonicHoodTex
  };
}

// =========================================================================
// 3. SYMMETRICAL 5-LUG Z-AXIS BNR32 WHEEL BUILDER (OEM 16" / TE37 / Gr.A 18")
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    tarmac: { outerR: 0.318, rimR: 0.214, width: 0.228, spokes: 5, spokeW: 0.044, rimMat: mats.oemGunmetal, isOem: true },
    gravel: { outerR: 0.318, rimR: 0.230, width: 0.234, spokes: 6, spokeW: 0.036, rimMat: mats.te37Bronze,  isOem: false },
    snow:   { outerR: 0.320, rimR: 0.242, width: 0.240, spokes: 6, spokeW: 0.030, rimMat: mats.groupAWhite, isOem: false }
  }[type] || { outerR: 0.318, rimR: 0.214, width: 0.228, spokes: 5, spokeW: 0.044, rimMat: mats.oemGunmetal, isOem: true };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `BNR32Wheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.060;
  const zLipFace = hw * 0.82;
  const zHubFace = cfg.isOem ? hw * 0.56 : hw * 0.40;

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

  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         hw * 0.66),
    new THREE.Vector2(cfg.rimR - 0.024,  hw * 0.52),
    new THREE.Vector2(cfg.rimR - 0.024, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, cfg.rimMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart, spokeMidX = (spokeStart + spokeEnd) * 0.5;
  const spokeTiltY = -Math.atan2(zLipFace - zHubFace, spokeLen) * 0.72;

  const spokeShape = new THREE.Shape();
  const halfL = spokeLen * 0.5;
  const wIn = cfg.spokeW * 0.52, wOut = cfg.spokeW * (cfg.isOem ? 0.36 : 0.44);
  spokeShape.moveTo(-halfL, -wIn); spokeShape.lineTo( halfL, -wOut);
  spokeShape.lineTo( halfL,  wOut); spokeShape.lineTo(-halfL,  wIn);
  spokeShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.020, bevelEnabled: true, bevelThickness: 0.0035, bevelSize: 0.0025, bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.010);

  for (let i = 0; i < cfg.spokes; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / cfg.spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spokeGeo, cfg.rimMat);
    sp.position.set(spokeMidX, 0, (zHubFace + zLipFace) * 0.5 - 0.006);
    sp.rotation.y = spokeTiltY;
    sp.castShadow = true;
    arm.add(sp);
    wheelAssembly.add(arm);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.007, 0.042, 20), cfg.rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zHubFace - 0.006;
  wheelAssembly.add(hub);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 16), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zHubFace + 0.014;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6);
  lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, zHubFace + 0.015);
    wheelAssembly.add(lug);
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 1990 NISSAN SKYLINE GT-R (BNR32) BUILDER
// =========================================================================
function buildSkylineR32() {
  const state = {
    paintHex: CAR_SPECS.colors.defaultPaintHex,
    isCalsonic: false,
    headlights: true,
    brakes: false,
    hoodLip: false
  };

  const tex = createBNR32Textures();
  const root = new THREE.Group();
  root.name = 'Nissan_Skyline_GTR_BNR32';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodyPaint: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.paintHex),
      metalness: 0.34, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.06
    }),
    bodyPaintDouble: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.paintHex),
      metalness: 0.34, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.06,
      side: THREE.DoubleSide
    }),
    trim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.62, metalness: 0.16 }),
    trimDouble: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.62, metalness: 0.16, side: THREE.DoubleSide }),
    well: new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    oemGunmetal: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.oemGunmetal, metalness: 0.72, roughness: 0.26 }),
    te37Bronze: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.te37Bronze, metalness: 0.65, roughness: 0.30 }),
    groupAWhite: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.groupAWhite, metalness: 0.20, roughness: 0.24 }),
    alloy: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.88, roughness: 0.22 }),
    caliper: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperGunmetal, metalness: 0.45, roughness: 0.36 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x101c2a, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.50, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip: new THREE.MeshStandardMaterial({ map: tex.sunstripCleanTex, roughness: 0.24 }),
    intercooler: new THREE.MeshStandardMaterial({ map: tex.intercoolerTex, roughness: 0.34, metalness: 0.80, side: THREE.DoubleSide }),
    mesh: new THREE.MeshStandardMaterial({ map: tex.meshTex, roughness: 0.58, metalness: 0.38, side: THREE.DoubleSide }),
    upperGrille: new THREE.MeshStandardMaterial({ map: tex.upperGrilleTex, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide }),
    headLeft: new THREE.MeshPhysicalMaterial({
      map: tex.headLeftLit, emissive: 0xfff3d4, emissiveMap: tex.headLeftLit, emissiveIntensity: 0.85,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    headRight: new THREE.MeshPhysicalMaterial({
      map: tex.headRightLit, emissive: 0xfff3d4, emissiveMap: tex.headRightLit, emissiveIntensity: 0.85,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    cornerClear: new THREE.MeshPhysicalMaterial({
      map: tex.cornerClearTex, emissive: 0xffe4b0, emissiveIntensity: 0.16,
      roughness: 0.10, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    bumperSignal: new THREE.MeshPhysicalMaterial({
      map: tex.bumperSignalTex, emissive: 0xff8c00, emissiveIntensity: 0.24,
      roughness: 0.14, clearcoat: 0.9, side: THREE.DoubleSide
    }),
    tailDisc: new THREE.MeshPhysicalMaterial({
      map: tex.tailDiscLit, emissive: 0xff1e1e, emissiveMap: tex.tailDiscLit, emissiveIntensity: 1.45,
      roughness: 0.08, clearcoat: 1.0
    }),
    tailStripLeft: new THREE.MeshPhysicalMaterial({
      map: tex.tailStripLeftLit, emissive: 0xff9810, emissiveIntensity: 0.14,
      roughness: 0.14, clearcoat: 0.9, side: THREE.DoubleSide
    }),
    tailStripRight: new THREE.MeshPhysicalMaterial({
      map: tex.tailStripRightLit, emissive: 0xff9810, emissiveIntensity: 0.14,
      roughness: 0.14, clearcoat: 0.9, side: THREE.DoubleSide
    }),
    wingBrakeLed: new THREE.MeshStandardMaterial({
      color: 0x5c0a0e, emissive: 0xff1e1e, emissiveIntensity: 0.18, roughness: 0.18
    }),
    gtrBadge: new THREE.MeshStandardMaterial({
      map: tex.gtrBadgeTex, roughness: 0.24, metalness: 0.45, polygonOffset: true, polygonOffsetFactor: -3
    }),
    nissanBadge: new THREE.MeshStandardMaterial({
      map: tex.nissanBadgeTex, transparent: true, depthWrite: false, roughness: 0.24, metalness: 0.72, polygonOffset: true, polygonOffsetFactor: -3
    }),
    skylineSEmblem: new THREE.MeshStandardMaterial({
      map: tex.skylineSEmblemTex, transparent: true, alphaTest: 0.15, roughness: 0.22, metalness: 0.65, polygonOffset: true, polygonOffsetFactor: -3
    }),
    skylineScript: new THREE.MeshStandardMaterial({
      map: tex.skylineScriptTex, transparent: true, depthWrite: false, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -3
    }),
    plate: new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    calsonicSide: new THREE.MeshStandardMaterial({
      map: tex.calsonicSideTex, transparent: true, depthWrite: false, roughness: 0.28, polygonOffset: true, polygonOffsetFactor: -4
    }),
    calsonicHood: new THREE.MeshStandardMaterial({
      map: tex.calsonicHoodTex, transparent: true, depthWrite: false, roughness: 0.28, polygonOffset: true, polygonOffsetFactor: -4
    }),
    seatDark: new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.88 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.86 }),
    rollCage: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.45, roughness: 0.32 })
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
  // A. AUTHORITATIVE 1990 BNR32 PARAMETRIC PROFILES (ZERO-GAP SEAMS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -2.185;
  const zFrontCorner =  2.135;
  const sillY = 0.165;
  const archHalfSpan = 0.355;
  const archCircleR  = 0.345;
  const archBlendD   = 0.337;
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

  // Authentic BNR32 boxed widebody blister fenders (0.878m over axles vs 0.832m doors -> zero wheel poke!)
  function getHalfWidth(z) {
    let hw = 0.832;
    const dF = Math.abs(z - zFront);
    if (dF < 0.62) hw += 0.046 * Math.pow(Math.cos((dF / 0.62) * Math.PI * 0.5), 1.6);
    const dR = Math.abs(z - zRear);
    if (dR < 0.66) hw += 0.048 * Math.pow(Math.cos((dR / 0.66) * Math.PI * 0.5), 1.6);

    if (z > 1.65) {
      const t = THREE.MathUtils.clamp((z - 1.65) / (zFrontCorner - 1.65), 0, 1);
      return THREE.MathUtils.lerp(hw, 0.785, Math.pow(t, 1.55));
    }
    if (z < -1.62) {
      const t = THREE.MathUtils.clamp((-1.62 - z) / (Math.abs(zRearCorner) - 1.62), 0, 1);
      return THREE.MathUtils.lerp(hw, 0.795, Math.pow(t, 1.55));
    }
    return hw;
  }

  // Flattened, taut 1990 BNR32 2-door coupe beltline (sleek flat aluminum hood wedge!)
  const beltPts = [
    [zRearCorner,  0.868],
    [-1.980,       0.880],
    [-1.620,       0.892],
    [-1.280,       0.896],
    [-0.700,       0.880],
    [ 0.150,       0.868],
    [ 0.780,       0.862],
    [ 1.340,       0.822],
    [ 1.780,       0.784],
    [ 2.020,       0.758],
    [zFrontCorner, 0.742]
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
      return sillY - 0.012 * t; // Slightly lower aggressive GT-R front bumper lip
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.048 * Math.pow(t, 1.3);
    }
    return sillY;
  }

  function getSideXScale(hFrac) {
    if (hFrac < 0.18) return THREE.MathUtils.lerp(0.945, 0.996, Math.sin((hFrac / 0.18) * Math.PI * 0.5));
    if (hFrac < 0.72) return THREE.MathUtils.lerp(0.996, 1.000, Math.sin(((hFrac - 0.18) / 0.54) * Math.PI * 0.5));
    return THREE.MathUtils.lerp(1.000, 0.955, Math.pow((hFrac - 0.72) / 0.28, 1.25));
  }

  function getSideX(z, y) {
    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    return getHalfWidth(z) * getSideXScale(hFrac);
  }

  // Shared grids guaranteeing 0.000mm seams across Side Skins, Bonnet, Boot, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.07, 0.14, 0.28, 0.42, 0.48, 0.57, 0.65, 0.72, 0.83, 0.94, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.82, -0.71, -0.60, -0.50, -0.40, -0.34, -0.22, -0.12, -0.05, 0.0, 0.05, 0.12, 0.22, 0.34, 0.40, 0.50, 0.60, 0.71, 0.82, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.94, -0.84, -0.77, -0.62, -0.47, -0.28, -0.23, -0.12, 0.0, 0.12, 0.23, 0.28, 0.47, 0.62, 0.77, 0.84, 0.94, 1.00];

  const FRONT_TOP_CROWN = 0.008;
  const REAR_TOP_CROWN  = 0.020;

  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;

    const bow = 0.126 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.35)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    // Authentic BNR32 bumper step ledge at vFrac ~ 0.62: lower bumper protrudes slightly ahead of recessed grille/headlights!
    let zStep = 0;
    if (vFrac < 0.62) {
      zStep = 0.020 * Math.sin((vFrac / 0.62) * Math.PI * 0.85) + 0.012;
    } else {
      const tUp = (vFrac - 0.62) / 0.38;
      zStep = THREE.MathUtils.lerp(0.012, -0.024, Math.pow(tUp, 0.85));
    }
    const z = zFrontCorner + bow + zStep * edgeFade;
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

    const bow = 0.088 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.50)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    // Crisp BNR32 rear bumper shelf stepping cleanly inward to the upright taillight & trunk panel!
    let zStep = 0;
    if (vFrac < 0.58) {
      zStep = -0.022 * Math.sin((vFrac / 0.58) * Math.PI * 0.85) - 0.010;
    } else {
      const tUp = (vFrac - 0.58) / 0.42;
      zStep = THREE.MathUtils.lerp(-0.008, 0.020, Math.pow(tUp, 0.90));
    }
    const z = zRearCorner - bow + zStep * edgeFade;
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.2);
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

    if (z >= 0.78) {
      const tF = THREE.MathUtils.clamp((z - 0.78) / (zFrontCorner - 0.78), 0, 1);
      // Flat, crisp 1990 BNR32 aluminum bonnet (no balloon dome or mid-hood hump!)
      const crown = THREE.MathUtils.lerp(0.014, FRONT_TOP_CROWN, tF);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 2.0);
    } else if (z <= -1.46) {
      const tR = THREE.MathUtils.clamp((-1.46 - z) / (Math.abs(zRearCorner) - 1.46), 0, 1);
      const crown = THREE.MathUtils.lerp(0.022, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.9);
    } else {
      const tMid = THREE.MathUtils.clamp((z - (-1.46)) / (0.78 - (-1.46)), 0, 1);
      y += THREE.MathUtils.lerp(0.022, 0.014, tMid) * edgeClamp;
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

  function buildTrimTube(pts, radius, mat, closed = false, segs = 32) {
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.5);
    return addMesh(chassisGroup, new THREE.TubeGeometry(curve, segs, radius, 8, closed), mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Watertight Transfinite Coons Recessed Cutout Tunnel Builder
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
    const stride = nx + 1;
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const a = iy * stride + ix, b = a + 1, c = (iy + 1) * stride + ix + 1, d = (iy + 1) * stride + ix;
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
  // B. WATERTIGHT SIDE SKINS, TOP DECKS, CURVED FRONT & REAR FASCIA CUTOUTS
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -2.06, -1.92, -1.78, -1.62, -1.46,
    -0.88, -0.62, -0.32, 0.0, 0.34, 0.62, 0.78,
    0.96, 1.15, 1.34, 1.54, 1.72, 1.88, 2.02, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Boxed GT-R Widebody Side Skins
  const nSideY = sideYFracs.length - 1;
  [-1, 1].forEach((side) => {
    const pos = [], idx = [];
    for (let iz = 0; iz < zStations.length; iz++) {
      const z = zStations[iz], yBot = getBottomY(z), yTop = getBeltY(z);
      for (let iv = 0; iv <= nSideY; iv++) {
        const y = THREE.MathUtils.lerp(yBot, yTop, sideYFracs[iv]);
        pos.push(side * getSideX(z, y), y, z);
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
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);
  });

  // 2. Watertight Bonnet, Rear Boot Deck & Side Shoulder Decks (100% shared zStations!)
  (function buildTopDecks() {
    const buildDeckBand = (zList, sGrid) => {
      const nS = sGrid.length, pos = [], idx = [];
      for (let iz = 0; iz < zList.length; iz++) {
        for (let is = 0; is < nS; is++) {
          const p = evalTopDeckPoint(zList[iz], sGrid[is]);
          pos.push(p[0], p[1], p[2]);
        }
      }
      for (let iz = 0; iz < zList.length - 1; iz++) {
        for (let is = 0; is < nS - 1; is++) {
          const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
          idx.push(a, d, b, b, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      addMesh(chassisGroup, g, mats.bodyPaint);
    };

    buildDeckBand(zStations.filter((z) => z >= 0.779), sFrontGrid);
    buildDeckBand(zStations.filter((z) => z <= -1.459), sRearGrid);

    // Door-top shoulder decks sealing cabin edges cleanly
    const zSh = zStations.filter((z) => z >= -1.461 && z <= 0.781);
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
      addMesh(chassisGroup, sg, mats.bodyPaint);
    });
  })();

  // 3. CURVED BNR32 FRONT FASCIA WITH REAL 3D RECESSED GRILLE, HEADLIGHTS,
  //    TWIN NISMO N1 SLOTS, RB26 INTERCOOLER MOUTH & SLATTED BRAKE DUCTS!
  (function buildFrontFasciaBNR32() {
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
        const sMid = (sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5;
        const absS = Math.abs(sMid);
        // (1) Wide Center Intercooler Mouth: |s| < 0.40, f in (0.14..0.42)
        if (absS < 0.399 && fMid > 0.141 && fMid < 0.419) continue;
        // (2) Twin Nismo N1 Bumper Air Slots: |s| in (0.05..0.34), f in (0.48..0.57)
        if (absS > 0.051 && absS < 0.339 && fMid > 0.481 && fMid < 0.569) continue;
        // (3) Outboard Brake Cooling Ducts: |s| in (0.60..0.82), f in (0.14..0.42)
        if (absS > 0.601 && absS < 0.819 && fMid > 0.141 && fMid < 0.419) continue;
        // (4) Slim Horizontal GT-R Upper Grille: |s| < 0.34, f in (0.72..0.94)
        if (absS < 0.339 && fMid > 0.721 && fMid < 0.939) continue;
        // (5) Rectangular Projector Headlights: |s| in (0.40..0.82), f in (0.72..0.94)
        if (absS > 0.401 && absS < 0.819 && fMid > 0.721 && fMid < 0.939) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    // (a) RB26DETT Front-Mount Intercooler Mouth (74mm deep recessed bay + vertical bumper strakes!)
    const sIC = sFrontGrid.filter((s) => Math.abs(s) <= 0.401);
    const yIC = yGrid.slice(2, 5); // fracs 0.14, 0.28, 0.42
    buildCutoutTunnel(
      sIC.map((s) => getFrontFacePoint(s, yIC[0])),
      sIC.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
      yIC.map((y) => getFrontFacePoint(-0.40, y)),
      yIC.map((y) => getFrontFacePoint( 0.40, y)),
      [0, 0, -0.074], mats.trimDouble, mats.intercooler, [1, 1], true
    );
    [-0.22, 0.22].forEach((sBar) => {
      const yMid = (yIC[0] + yIC[yIC.length - 1]) * 0.5;
      const pBar = getFrontFacePoint(sBar, yMid);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.014, yIC[yIC.length - 1] - yIC[0], 0.042), mats.trim, [pBar[0], yMid, pBar[2] - 0.026], [0, 0, 0], false);
    });

    // (b) Twin Nismo N1 Recessed Bumper Air Slots with crisp dark perimeter surrounds
    const yN1 = yGrid.slice(5, 7); // fracs 0.48, 0.57
    [-1, 1].forEach((side) => {
      const sN1 = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.049 && s <= 0.341) : (s <= -0.049 && s >= -0.341)));
      const botP = sN1.map((s) => getFrontFacePoint(s, yN1[0]));
      const topP = sN1.map((s) => getFrontFacePoint(s, yN1[1]));
      buildCutoutTunnel(
        botP, topP,
        yN1.map((y) => getFrontFacePoint(sN1[0], y)),
        yN1.map((y) => getFrontFacePoint(sN1[sN1.length - 1], y)),
        [0, 0, -0.052], mats.trimDouble, mats.mesh, [2.4, 0.8], true
      );
      buildTrimTube(topP.map((p) => new THREE.Vector3(p[0], p[1], p[2] + 0.002)), 0.0045, mats.trim, false, 12);
      buildTrimTube(botP.map((p) => new THREE.Vector3(p[0], p[1], p[2] + 0.002)), 0.0045, mats.trim, false, 12);
    });

    // (c) Outboard Front Brake-Cooling Ducts with Sleek Horizontal Aero Louver Slats
    [-1, 1].forEach((side) => {
      const sDuct = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.599 && s <= 0.821) : (s <= -0.599 && s >= -0.821)));
      buildCutoutTunnel(
        sDuct.map((s) => getFrontFacePoint(s, yIC[0])),
        sDuct.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
        yIC.map((y) => getFrontFacePoint(sDuct[0], y)),
        yIC.map((y) => getFrontFacePoint(sDuct[sDuct.length - 1], y)),
        [0, 0, -0.060], mats.trimDouble, mats.mesh, [1.8, 1.2], true
      );
      [0.33, 0.67].forEach((fSl) => {
        const ySl = THREE.MathUtils.lerp(yIC[0], yIC[yIC.length - 1], fSl);
        const slatPts = sDuct.map((s) => {
          const p = getFrontFacePoint(s, ySl);
          return new THREE.Vector3(p[0], p[1], p[2] - 0.016);
        });
        buildTrimTube(slatPts, 0.0055, mats.trim, false, 10);
      });
    });

    // (d) Slim Horizontal GT-R Upper Grille + Recessed Twin Horns + Center Slat + Offset "GT-R" Emblem!
    const sGrille = sFrontGrid.filter((s) => Math.abs(s) <= 0.341);
    const yUp = yGrid.slice(8, 11); // fracs 0.72, 0.83, 0.94
    buildCutoutTunnel(
      sGrille.map((s) => getFrontFacePoint(s, yUp[0])),
      sGrille.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
      yUp.map((y) => getFrontFacePoint(-0.34, y)),
      yUp.map((y) => getFrontFacePoint( 0.34, y)),
      [0, 0, -0.048], mats.trimDouble, mats.upperGrille, [1, 1], true
    );
    const slatPts = sGrille.map((s) => {
      const p = getFrontFacePoint(s, yUp[1]);
      return new THREE.Vector3(p[0], p[1], p[2] - 0.012);
    });
    buildTrimTube(slatPts, 0.007, mats.trim, false, 18);
    const browSeamPts = sFrontGrid.filter((s) => Math.abs(s) <= 0.821).map((s) => {
      const p = getFrontFacePoint(s, yUp[yUp.length - 1]);
      return new THREE.Vector3(p[0], p[1] + 0.001, p[2]);
    });
    buildTrimTube(browSeamPts, 0.0025, mats.trim, false, 24);

    // Authentic 1990 BNR32 Skyline "S" Hood Nose Emblem (clean front grille — no R33/R34 grille GT-R badge!)
    const pSEmb  = evalTopDeckPoint(1.985, 0);
    const pSEmbF = evalTopDeckPoint(2.015, 0);
    const hoodPitch = -Math.atan2(pSEmbF[1] - pSEmb[1], pSEmbF[2] - pSEmb[2]);
    addMesh(chassisGroup, new THREE.PlaneGeometry(0.044, 0.048), mats.skylineSEmblem, [0, pSEmb[1] + 0.005, pSEmb[2]], [-Math.PI / 2 + hoodPitch, 0, 0], false);

    // (e) Recessed Rectangular R32 Projector Headlights + Frosted Crystal-Clear Wrap-Around Corner Lamps!
    [-1, 1].forEach((side) => {
      const sHL = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.399 && s <= 0.821) : (s <= -0.399 && s >= -0.821)));
      buildCutoutTunnel(
        sHL.map((s) => getFrontFacePoint(s, yUp[0])),
        sHL.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
        yUp.map((y) => getFrontFacePoint(sHL[0], y)),
        yUp.map((y) => getFrontFacePoint(sHL[sHL.length - 1], y)),
        [0, 0, -0.012], mats.trimDouble, side > 0 ? mats.headLeft : mats.headRight, [1, 1], true
      );

      const sCorn = sFrontGrid.filter((s) => (side > 0 ? s >= 0.819 : s <= -0.819));
      const cPos = [], cUvs = [], cIdx = [];
      const nSC = sCorn.length, nYC = yUp.length;
      for (let iy = 0; iy < nYC; iy++) {
        for (let ix = 0; ix < nSC; ix++) {
          const p = getFrontFacePoint(sCorn[ix], yUp[iy]);
          cPos.push(p[0] + side * 0.004, p[1], p[2] + 0.004);
          cUvs.push(ix / (nSC - 1) * 0.45, iy / (nYC - 1));
        }
      }
      for (let iy = 0; iy < nYC - 1; iy++) {
        for (let ix = 0; ix < nSC - 1; ix++) {
          const a = iy * nSC + ix, b = a + 1, d = (iy + 1) * nSC + ix, c = d + 1;
          cIdx.push(a, b, d, b, c, d);
        }
      }
      const cfGeo = new THREE.BufferGeometry();
      cfGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
      cfGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUvs, 2));
      cfGeo.setIndex(cIdx); cfGeo.computeVertexNormals();
      addMesh(chassisGroup, cfGeo, mats.cornerClear, [0, 0, 0], [0, 0, 0], false);

      const zWrap = [zFrontCorner - 0.145, zFrontCorner - 0.072, zFrontCorner];
      const swPos = [], swUvs = [], swIdx = [];
      for (let iz = 0; iz < zWrap.length; iz++) {
        for (let iy = 0; iy < nYC; iy++) {
          const y = yUp[iy];
          swPos.push(side * (getSideX(zWrap[iz], y) + 0.005), y, zWrap[iz]);
          swUvs.push(iz / (zWrap.length - 1), iy / (nYC - 1));
        }
      }
      for (let iz = 0; iz < zWrap.length - 1; iz++) {
        for (let iy = 0; iy < nYC - 1; iy++) {
          const a = iz * nYC + iy, b = (iz + 1) * nYC + iy;
          const c = (iz + 1) * nYC + iy + 1, d = iz * nYC + iy + 1;
          if (side > 0) swIdx.push(a, d, b, b, d, c); else swIdx.push(a, b, d, b, c, d);
        }
      }
      const swGeo = new THREE.BufferGeometry();
      swGeo.setAttribute('position', new THREE.Float32BufferAttribute(swPos, 3));
      swGeo.setAttribute('uv', new THREE.Float32BufferAttribute(swUvs, 2));
      swGeo.setIndex(swIdx); swGeo.computeVertexNormals();
      addMesh(chassisGroup, swGeo, mats.cornerClear, [0, 0, 0], [0, 0, 0], false);

      // Recessed front bumper amber turn-signal lamps above outboard brake ducts
      const sSig = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.599 && s <= 0.821) : (s <= -0.599 && s >= -0.821)));
      const sigPos = [], sigUvs = [], sigIdx = [];
      for (let iy = 0; iy <= 1; iy++) {
        const y = iy === 0 ? yN1[0] : yN1[1];
        for (let ix = 0; ix < sSig.length; ix++) {
          const p = getFrontFacePoint(sSig[ix], y);
          sigPos.push(p[0], p[1], p[2] + 0.006);
          sigUvs.push(ix / (sSig.length - 1), iy);
        }
      }
      for (let ix = 0; ix < sSig.length - 1; ix++) {
        const a = ix, b = ix + 1, d = sSig.length + ix, c = d + 1;
        sigIdx.push(a, b, d, b, c, d);
      }
      const sigGeo = new THREE.BufferGeometry();
      sigGeo.setAttribute('position', new THREE.Float32BufferAttribute(sigPos, 3));
      sigGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sigUvs, 2));
      sigGeo.setIndex(sigIdx); sigGeo.computeVertexNormals();
      addMesh(chassisGroup, sigGeo, mats.bumperSignal, [0, 0, 0], [0, 0, 0], false);
    });

    // (f) Hood Shut-Line Creases & Raised Front Gunma JDM Plate (exposing RB26 intercooler!)
    [-1, 1].forEach((side) => {
      const seamPts = [0.80, 1.15, 1.50, 1.80, 2.02, zFrontCorner].map((z) => {
        const p = evalTopDeckPoint(z, side * 0.82);
        return new THREE.Vector3(p[0], p[1] + 0.001, p[2]);
      });
      buildTrimTube(seamPts, 0.0022, mats.trim, false, 18);
    });

    const yPlF = (yN1[0] + yN1[1]) * 0.5 - 0.025;
    const pFPl = getFrontFacePoint(0, yPlF);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.310, 0.148, 0.010), mats.plate, [0, yPlF, pFPl[2] + 0.014], [0, 0, 0], false);
  })();

  // 4. REFINED BNR32 REAR FASCIA WITH BODY-COLORED TAILLIGHT MASKS, TRUE 3D QUAD ROUND
  //    "STOVE-BURNER" PODS, LOWER REVERSE/AMBER BARS, TRUNK SHUT-LINES & TWIN-TIP EXHAUST!
  (function buildRearFasciaBNR32() {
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
        const sMid = (sRearGrid[is] + sRearGrid[is + 1]) * 0.5;
        if (Math.abs(sMid) < 0.229 && fMid > 0.281 && fMid < 0.569) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    // (a) Real 3D Recessed Rear License-Plate Pocket + Illumination Lamp Pods + JDM Gunma Plate
    const sPl = sRearGrid.filter((s) => Math.abs(s) <= 0.231);
    const yPl = yGrid.slice(3, 7); // fracs 0.28..0.57
    buildCutoutTunnel(
      sPl.map((s) => getRearFacePoint(s, yPl[0])),
      sPl.map((s) => getRearFacePoint(s, yPl[yPl.length - 1])),
      yPl.map((y) => getRearFacePoint(-0.23, y)),
      yPl.map((y) => getRearFacePoint( 0.23, y)),
      [0, 0, +0.052], mats.bodyPaintDouble, mats.bodyPaintDouble, [1, 1]
    );
    const yPlMid = (yPl[0] + yPl[yPl.length - 1]) * 0.5;
    const pRPl = getRearFacePoint(0, yPlMid);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.310, 0.150, 0.010), mats.plate, [0, yPlMid, pRPl[2] + 0.042], [0, Math.PI, 0], false);
    [-0.08, 0.08].forEach((lx) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.036, 0.014, 0.022), mats.trim, [lx, yPl[yPl.length - 1] - 0.008, pRPl[2] + 0.024], [0, 0, 0], false);
    });

    // (b) AUTHENTIC 1990 BNR32 QUAD ROUND "STOVE-BURNER" TAILLIGHTS IN BODY-COLORED MASK!
    //     Exact 3D surface tangent frame guarantees ZERO clipping on outer curved pods!
    function getRearSurfaceFrame(s, y) {
      const ds = 0.02, dy = 0.02;
      const pC = new THREE.Vector3(...getRearFacePoint(s, y));
      const pX = new THREE.Vector3(...getRearFacePoint(Math.min(1, s + ds), y))
        .sub(new THREE.Vector3(...getRearFacePoint(Math.max(-1, s - ds), y))).normalize();
      const pY = new THREE.Vector3(...getRearFacePoint(s, y + dy))
        .sub(new THREE.Vector3(...getRearFacePoint(s, y - dy))).normalize();
      const outN = new THREE.Vector3().crossVectors(pY, pX).normalize();
      const zIn = outN.clone().negate();
      const orthoY = new THREE.Vector3().crossVectors(zIn, pX).normalize();
      const orthoX = new THREE.Vector3().crossVectors(orthoY, zIn).normalize();
      const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(orthoX, orthoY, zIn));
      return { pos: pC, outN, quat };
    }

    const yTLBot = 0.602; // Sits cleanly above rear bumper step crease, leaving upper trunk lid band for badges!
    const yTLTop = 0.774;
    const yStripTop = 0.638;
    const yRingCenter = 0.706;

    [-1, 1].forEach((side) => {
      const sUnit = sRearGrid.filter((s) => (side > 0 ? (s >= 0.279 && s <= 0.941) : (s <= -0.279 && s >= -0.941)));
      const topEdge = sUnit.map((s) => { const p = getRearFacePoint(s, yTLTop); return new THREE.Vector3(p[0], p[1], p[2] - 0.003); });
      const botEdge = sUnit.map((s) => { const p = getRearFacePoint(s, yTLBot); return new THREE.Vector3(p[0], p[1], p[2] - 0.003); });
      const inEdge  = [yTLBot, yRingCenter, yTLTop].map((y) => { const p = getRearFacePoint(side * 0.28, y); return new THREE.Vector3(p[0], p[1], p[2] - 0.003); });
      const outEdge = [yTLBot, yRingCenter, yTLTop].map((y) => { const p = getRearFacePoint(side * 0.94, y); return new THREE.Vector3(p[0], p[1], p[2] - 0.003); });
      buildTrimTube(topEdge, 0.0045, mats.trim, false, 14);
      buildTrimTube(botEdge, 0.0045, mats.trim, false, 14);
      buildTrimTube(inEdge,  0.0045, mats.trim, false, 8);
      buildTrimTube(outEdge, 0.0045, mats.trim, false, 8);

      // Lower horizontal White Reverse (inboard) + Amber Turn (outboard) strip
      const stPos = [], stUvs = [], stIdx = [];
      for (let iy = 0; iy <= 1; iy++) {
        const y = iy === 0 ? yTLBot + 0.004 : yStripTop;
        for (let ix = 0; ix < sUnit.length; ix++) {
          const p = getRearFacePoint(sUnit[ix], y);
          stPos.push(p[0], p[1], p[2] - 0.007);
          stUvs.push(ix / (sUnit.length - 1), iy);
        }
      }
      const nU = sUnit.length;
      for (let ix = 0; ix < nU - 1; ix++) {
        const a = ix, b = ix + 1, d = nU + ix, c = d + 1;
        stIdx.push(a, d, b, b, d, c);
      }
      const stGeo = new THREE.BufferGeometry();
      stGeo.setAttribute('position', new THREE.Float32BufferAttribute(stPos, 3));
      stGeo.setAttribute('uv', new THREE.Float32BufferAttribute(stUvs, 2));
      stGeo.setIndex(stIdx); stGeo.computeVertexNormals();
      addMesh(chassisGroup, stGeo, side > 0 ? mats.tailStripLeft : mats.tailStripRight, [0, 0, 0], [0, 0, 0], false);

      // TWO ICONIC 3D ROUND "STOVE-BURNER" TAILLIGHT PODS PER SIDE (aligned flush to surface normal!)
      [
        { s: side * 0.45, r: 0.048 },
        { s: side * 0.73, r: 0.054 }
      ].forEach(({ s, r }) => {
        const frame = getRearSurfaceFrame(s, yRingCenter);
        const pod = new THREE.Group();
        pod.position.copy(frame.pos).addScaledVector(frame.outN, 0.011);
        pod.quaternion.copy(frame.quat);
        chassisGroup.add(pod);

        pod.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.0075, 10, 28), mats.trim));
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.026, 24), mats.trim);
        cup.rotation.x = Math.PI / 2; cup.position.z = 0.013;
        pod.add(cup);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(r - 0.003, 24), mats.tailDisc);
        lens.rotation.y = Math.PI; lens.position.z = -0.003;
        pod.add(lens);
      });
    });

    // (c) Horizontal Rear Bumper Step Seam + Chrome Trunk Keyhole Cylinder
    const bumperSeamPts = sRearGrid.map((s) => {
      const p = getRearFacePoint(s, 0.592);
      return new THREE.Vector3(p[0], p[1], p[2] - 0.003);
    });
    buildTrimTube(bumperSeamPts, 0.004, mats.trim, false, 24);

    const keyFrame = getRearSurfaceFrame(0, 0.668);
    const keyCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.014, 12), mats.chrome);
    keyCyl.position.copy(keyFrame.pos).addScaledVector(keyFrame.outN, 0.003);
    keyCyl.quaternion.copy(keyFrame.quat);
    keyCyl.rotateX(Math.PI / 2);
    chassisGroup.add(keyCyl);

    // (d) Factory-Accurate 1990 BNR32 Rear Emblems:
    //     Center "S K Y L I N E", Upper-Left Trunk "NISSAN", Upper-Right Trunk "GT-R"!
    const skyFrame = getRearSurfaceFrame(0, 0.742);
    const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.056), mats.skylineScript);
    skyMesh.position.copy(skyFrame.pos).addScaledVector(skyFrame.outN, 0.005);
    skyMesh.quaternion.copy(skyFrame.quat);
    skyMesh.rotateY(Math.PI);
    chassisGroup.add(skyMesh);

    const nisFrame = getRearSurfaceFrame(0.58, 0.822);
    const nisMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.034), mats.nissanBadge);
    nisMesh.position.copy(nisFrame.pos).addScaledVector(nisFrame.outN, 0.006);
    nisMesh.quaternion.copy(nisFrame.quat);
    nisMesh.rotateY(Math.PI);
    chassisGroup.add(nisMesh);

    const gtrFrame = getRearSurfaceFrame(-0.60, 0.824);
    const gtrMesh = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.048, 0.008), mats.gtrBadge);
    gtrMesh.position.copy(gtrFrame.pos).addScaledVector(gtrFrame.outN, 0.005);
    gtrMesh.quaternion.copy(gtrFrame.quat);
    gtrMesh.rotateY(Math.PI);
    chassisGroup.add(gtrMesh);

    // (e) Matte-Black Lower Rear Valance Apron + Twin-Tip Stainless GT-R Exhaust (+X Left Side!)
    const valPts = sRearGrid.filter((s) => Math.abs(s) <= 0.801).map((s) => {
      const p = getRearFacePoint(s, yBot + 0.012);
      return new THREE.Vector3(p[0], p[1], p[2] - 0.002);
    });
    buildTrimTube(valPts, 0.012, mats.trim, false, 20);

    [0.50, 0.61].forEach((sEx) => {
      const pEx = getRearFacePoint(sEx, yBot + 0.018);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.24, 18), mats.chrome);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(pEx[0], 0.228, pEx[2] + 0.072);
      pipe.castShadow = true;
      chassisGroup.add(pipe);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.03, 16), mats.well);
      bore.rotation.x = Math.PI / 2;
      bore.position.set(pEx[0], 0.228, pEx[2] - 0.042);
      chassisGroup.add(bore);
    });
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

  // Curved Front & Rear Bumper Under-Caps (zero edge slits!)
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
  // C. WATERTIGHT BNR32 2-DOOR COUPE GREENHOUSE & FLUSH WINDOW BORDERS
  // -----------------------------------------------------------------------
  const N_LAT = 20;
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
    const z = 0.780 + 0.030 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.915);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(0.155, 0.562, 1.300, 0.036, 0.034);
  const roofCurves = [];
  const nRoofSegs = 6;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(0.155, -0.840, t),
      THREE.MathUtils.lerp(0.562, 0.548, t) + 0.008 * arch,
      THREE.MathUtils.lerp(1.300, 1.292, t) + 0.012 * arch,
      0.036 + 0.004 * arch,
      THREE.MathUtils.lerp(0.034, -0.022, t)
    ));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.460 - 0.022 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.855);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  function evalWindscreenRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    const bowY = 0.008 * Math.sin(t * Math.PI), bowZ = 0.010 * Math.sin(t * Math.PI);
    c.forEach((pt) => { pt.y += bowY; pt.z += bowZ; });
    return c;
  }
  const wsCurves = Array.from({ length: 6 }, (_, i) => evalWindscreenRow((i / 5) * 0.84));
  const wsSunMid = evalWindscreenRow(0.92);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWindscreenRow(0.026);

  const rwCurves = Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    const c = lerpCurve(rwTopCurve, rearDeckCurve, t);
    c.forEach((pt) => { pt.y += 0.008 * Math.sin(t * Math.PI); pt.z -= 0.006 * Math.sin(t * Math.PI); });
    return c;
  });

  // Disjoint 2-band windscreen (lower glass + upper sunstrip banner with flipU=true so CALSONIC reads L-to-R!)
  loftCurves(wsCurves, mats.glass, false, true);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true, true);
  loftCurves(roofCurves, mats.bodyPaint, true, false);
  loftCurves(rwCurves, mats.glass, false, false);

  // Flush black rubber windscreen & rear glass seals
  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 32);
  buildTrimTube(wsTopCurve, 0.0075, mats.trim, false, 32);
  buildTrimTube(rwTopCurve, 0.0075, mats.trim, false, 32);
  buildTrimTube(rwCurves[rwCurves.length - 1].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 32);

  // Twin RHD Windscreen Wipers
  [-0.24, 0.24].forEach((wx) => {
    const pPiv = new THREE.Vector3(wx, 0.900, 0.785);
    const pMid = new THREE.Vector3(wx - 0.20, 0.955, 0.700);
    const pTip = new THREE.Vector3(wx - 0.40, 0.990, 0.640);
    makeStrut(pPiv, pMid, 0.005, 0.0045, mats.trim);
    makeStrut(pMid, pTip, 0.005, 0.005, mats.trim);
  });

  // Left (+X) & Right (-X) Side Coupe Windows, B-Pillar Mullions & Solid Painted BNR32 C-Pillar Sails
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = 0.915) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };

    const topPts = [
      ...wsAllCurves.map((c) => c[ei].clone()),
      ...roofCurves.slice(1, 6).map((c) => c[ei].clone())
    ];
    const nU = topPts.length;
    const cFrontTop = roofCurves[5][ei].clone();
    const cFrontBot = beltAt(-1.140, 0.915);
    const nV = 6;
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      const p = cFrontBot.clone().lerp(cFrontTop, v);
      p.z -= 0.016 * Math.sin(v * Math.PI);
      return p;
    });

    const botPts = [];
    for (let iu = 0; iu < nU; iu++) {
      const u = iu / (nU - 1);
      if (iu === 0) botPts.push(topPts[0].clone());
      else if (iu === nU - 1) botPts.push(cFrontBot.clone());
      else botPts.push(beltAt(THREE.MathUtils.lerp(topPts[0].z, cFrontBot.z, u), 0.915));
    }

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

    // Matte-black B-pillar divider separating long coupe door glass from rear quarter glass
    const bTop = roofCurves[3][ei].clone();
    const bBot = beltAt(-0.400, 0.915);
    makeStrut(bBot, bTop, 0.015, 0.014, mats.trim);

    // Solid Painted BNR32 C-Pillar Sail stitched bit-for-bit to rear window side edge!
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse(); // bottom -> top
    const nJ = 5, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        const p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
        const bulge = Math.sin(w * Math.PI) * Math.sin(v * Math.PI) * 0.014;
        p.x += side * bulge; p.y += bulge * 0.5;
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
    addMesh(chassisGroup, cpGeo, mats.bodyPaintDouble);

    // Painted A-pillars & roof rails + independent flush black rubber window borders
    const aPainted = wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z));
    const rPainted = roofCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z));
    buildTrimTube(aPainted, 0.020, mats.bodyPaint, false, 24);
    buildTrimTube(rPainted, 0.020, mats.bodyPaint, false, 24);
    const cornerPt = aPainted[aPainted.length - 1];
    addMesh(chassisGroup, new THREE.SphereGeometry(0.020, 10, 8), mats.bodyPaint, [cornerPt.x, cornerPt.y, cornerPt.z], [0, 0, 0], false);

    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.0075, mats.trim, false, 24);
    buildTrimTube(roofCurves.slice(0, 6).map((c) => new THREE.Vector3(c[ei].x - side * 0.002, c[ei].y - 0.003, c[ei].z)), 0.0075, mats.trim, false, 24);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z)), 0.0075, mats.trim, false, 32);
    buildTrimTube(cFrontChain, 0.008, mats.trim, false, 18);
    buildTrimTube(rwCurves.map((row) => new THREE.Vector3(row[ei].x, row[ei].y + 0.004, row[ei].z)), 0.0075, mats.trim, false, 24);
  });

  // -----------------------------------------------------------------------
  // D. WATERTIGHT RHD BNR32 COCKPIT + TOGGLEABLE GROUP A ROLL CAGE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.04, 1.98), mats.interiorDark, [0, 0.24, -0.22], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.22, 0.16, 1.96), mats.interiorDark, [0, 0.34, -0.22], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.42, 0.64, 0.04), mats.well, [0, 0.56, 0.78], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.60, 0.04), mats.well, [0, 0.56, -1.48], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.04, 0.56), mats.interiorDark, [0, 0.82, -1.16], [0, 0, 0], false);
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.04, 0.58, 2.24), mats.interiorDark, [side * 0.70, 0.56, -0.34], [0, 0, 0], false);
  });

  // RHD GT-R Dashboard (Driver on -X side) + iconic center triple-gauge pod!
  addMesh(chassisGroup, new THREE.BoxGeometry(1.28, 0.20, 0.32), mats.trim, [0, 0.75, 0.56], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.38, 0.09, 0.18), mats.trim, [-0.31, 0.87, 0.50], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.22, 0.07, 0.14), mats.trim, [ 0.00, 0.86, 0.52], [0, 0, 0], false);

  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 10), mats.trim);
  steerCol.rotation.x = Math.PI / 2 + 0.16; steerCol.position.set(-0.31, 0.77, 0.36);
  chassisGroup.add(steerCol);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.015, 10, 20), mats.trim);
  steerWheel.position.set(-0.31, 0.79, 0.24); steerWheel.rotation.x = 0.20;
  chassisGroup.add(steerWheel);

  [-0.31, 0.31].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.28, -0.14);
    addMesh(sg, new THREE.BoxGeometry(0.40, 0.09, 0.44), mats.seatDark, [0, 0.06, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.40, 0.66, 0.09), mats.seatDark, [0, 0.39, -0.17], [-0.20, 0, 0]);
    chassisGroup.add(sg);
  });

  // Group A Roll Cage (visible in Calsonic #12 edition!)
  const groupACage = new THREE.Group();
  groupACage.visible = false;
  chassisGroup.add(groupACage);
  const mTL = new THREE.Vector3(-0.50, 1.25, -0.36), mTR = new THREE.Vector3(0.50, 1.25, -0.36);
  const mBL = new THREE.Vector3(-0.56, 0.28, -0.34), mBR = new THREE.Vector3(0.56, 0.28, -0.34);
  const rSL = new THREE.Vector3(-0.42, 0.80, -1.24), rSR = new THREE.Vector3(0.42, 0.80, -1.24);
  makeStrut(mBL, mTL, 0.018, 0.018, mats.rollCage, groupACage);
  makeStrut(mBR, mTR, 0.018, 0.018, mats.rollCage, groupACage);
  makeStrut(mTL, mTR, 0.018, 0.018, mats.rollCage, groupACage);
  makeStrut(mTL, rSL, 0.016, 0.016, mats.rollCage, groupACage);
  makeStrut(mTR, rSR, 0.016, 0.016, mats.rollCage, groupACage);
  makeStrut(mTL, rSR, 0.014, 0.014, mats.rollCage, groupACage);

  // -----------------------------------------------------------------------
  // E. EXTERIOR AERO: CHIN LIP, NISMO HOOD LIP, SIDE SKIRTS, MIRRORS, WINGS & CALSONIC #12
  // -----------------------------------------------------------------------
  // 1. Watertight Closed Matte-Black Front Chin Lip Spoiler
  (function buildFrontChinLip() {
    const seg = 22, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const pN = getFrontFacePoint(s, getBottomY(zFrontCorner));
      const x = pN[0] * 1.006;
      const zF = pN[2] + 0.026 * (1 - 0.16 * s * s);
      const zB = Math.max(zFront + archHalfSpan + 0.015, pN[2] - 0.18);
      pos.push(x, 0.128, zB, x, 0.128, zF, x, 0.156, zF, x, 0.172, zB);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 3, b + 3, a, b + 3, b, a);
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    addMesh(chassisGroup, g, mats.trim);
  })();

  // 2. Toggleable 1990 Nismo Bonnet Lip Spoiler along leading hood edge (OFF by default for flat OEM hood!)
  const nismoHoodLip = (function buildNismoHoodLip() {
    const seg = 16, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = THREE.MathUtils.lerp(-0.42, 0.42, i / seg);
      const pB = evalTopDeckPoint(2.055, s);
      const pF = evalTopDeckPoint(zFrontCorner, s);
      pos.push(
        pB[0], pB[1] - 0.002, pB[2],
        pF[0], pF[1] - 0.002, pF[2],
        pF[0], pF[1] + 0.008, pF[2] + 0.003,
        pB[0], pB[1] + 0.003, pB[2]
      );
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 3, b + 3, a, b + 3, b, a);
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const lipMesh = addMesh(chassisGroup, g, mats.bodyPaint);
    lipMesh.visible = state.hoodLip;
    return lipMesh;
  })();

  // 3. Side Skirts, Door Handles, Side Mirrors & Subtle Side Rub-Strips
  [-1, 1].forEach((side) => {
    const xSk = side * getSideX(0.0, sillY);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.044, 0.045, 1.84), mats.bodyPaint, [xSk + side * 0.008, sillY + 0.022, 0.02]);

    const xHdl = side * getSideX(-0.34, 0.77);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.020, 0.030, 0.135), mats.trim, [xHdl + side * 0.005, 0.77, -0.34]);

    // Sculpted 1990 BNR32 aero door mirrors mounted cleanly on door corner
    const mir = new THREE.Group();
    const xMir = side * getSideX(0.56, 0.85);
    mir.position.set(xMir - side * 0.012, 0.85, 0.56);
    addMesh(mir, new THREE.BoxGeometry(0.088, 0.024, 0.055), mats.bodyPaint, [side * 0.044, 0.016, 0]);
    const cap = addMesh(mir, new THREE.BoxGeometry(0.118, 0.078, 0.068), mats.bodyPaint, [side * 0.112, 0.038, -0.008]);
    addMesh(mir, new THREE.PlaneGeometry(0.098, 0.060), mats.chrome, [side * 0.112, 0.038, -0.043], [0, Math.PI, 0], false);
    chassisGroup.add(mir);
  });

  // 4. Selectable BNR32 Rear Aero Wings (Sculpted OEM Arch Wing w/ 3rd Brake Light + Nismo Boot Lip!)
  const wingOemArch = new THREE.Group();
  wingOemArch.name = 'Wing_OEMArch';
  wingOemArch.position.set(0, 0.884, -2.02);

  const pylonShape = new THREE.Shape();
  pylonShape.moveTo(-0.10, -0.018);
  pylonShape.lineTo( 0.24, -0.018);
  pylonShape.quadraticCurveTo(0.15, 0.085, 0.06, 0.172);
  pylonShape.lineTo(-0.12, 0.172);
  pylonShape.quadraticCurveTo(-0.13, 0.075, -0.10, -0.018);
  pylonShape.closePath();
  const pylonGeo = new THREE.ExtrudeGeometry(pylonShape, { depth: 0.044, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.005, bevelSegments: 2 });
  pylonGeo.rotateY(-Math.PI / 2); pylonGeo.translate(0.022, 0, 0);
  [-0.692, 0.692].forEach((wx) => addMesh(wingOemArch, pylonGeo, mats.bodyPaint, [wx, 0, 0]));

  (function buildOemBlade() {
    const seg = 22, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1, x = s * 0.715;
      const arch = 0.016 * (1 - s * s), zBow = -0.030 * (1 - s * s);
      const yF = 0.156 + arch, yB = 0.184 + arch;
      const zF = 0.082 + zBow, zB = -0.125 + zBow;
      pos.push(x, yF + 0.015, zF, x, yB + 0.011, zB, x, yB - 0.010, zB, x, yF - 0.012, zF);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 3, b + 3, a, b + 3, b, a);
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(wingOemArch, geo, mats.bodyPaint);
    // Signature recessed red LED 3rd brake light embedded in trailing edge of BNR32 wing!
    addMesh(wingOemArch, new THREE.BoxGeometry(0.32, 0.016, 0.012), mats.wingBrakeLed, [0, 0.200, -0.156], [0, 0, 0], false);
  })();
  chassisGroup.add(wingOemArch);

  // Iconic 1990 GT-R Nismo Secondary Boot-Deck Lip Spoiler
  const nismoBootLip = (function buildNismoBootLip() {
    const seg = 18, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = THREE.MathUtils.lerp(-0.84, 0.84, i / seg);
      const env = Math.cos((i / seg - 0.5) * Math.PI * 0.92);
      const pF = evalTopDeckPoint(-2.068, s);
      const pB = evalTopDeckPoint(-2.172, s);
      pos.push(
        pF[0], pF[1] - 0.002, pF[2],
        pB[0], pB[1] - 0.002, pB[2],
        pB[0], pB[1] + 0.028 * Math.max(0.35, env), pB[2] - 0.016 * env,
        pF[0], pF[1] + 0.008, pF[2]
      );
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 3, b + 3, a, b + 3, b, a);
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mats.bodyPaint);
  })();

  // 5. Toggleable 1990 JTCC Group A CALSONIC #12 Livery Group (Upright & Un-Mirrored!)
  const calsonicGroup = new THREE.Group();
  calsonicGroup.name = 'Calsonic12_GroupA_Livery';
  calsonicGroup.visible = false;
  chassisGroup.add(calsonicGroup);

  // Left & Right Door CALSONIC #12 Overlays
  [-1, 1].forEach((side) => {
    const segZ = 10, segY = 6, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const u = iz / segZ, z = THREE.MathUtils.lerp(-0.82, 0.62, u);
      const yBot = getBottomY(z), yTop = getBeltY(z);
      for (let iy = 0; iy <= segY; iy++) {
        const v = iy / segY;
        const y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(yBot, yTop, 0.08), THREE.MathUtils.lerp(yBot, yTop, 0.84), v);
        pos.push(side * (getSideX(z, y) + 0.005), y, z);
        uvs.push(side > 0 ? 1 - u : u, v);
      }
    }
    const st = segY + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let iy = 0; iy < segY; iy++) {
        const a = iz * st + iy, b = (iz + 1) * st + iy, c = (iz + 1) * st + iy + 1, d = iz * st + iy + 1;
        if (side > 0) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx); g.computeVertexNormals();
    calsonicGroup.add(new THREE.Mesh(g, mats.calsonicSide));
  });

  // Hood CALSONIC #12 Graphic Overlay (1 - u, 1 - v so it reads UPRIGHT & LEFT-TO-RIGHT from front!)
  (function buildCalsonicHoodDecal() {
    const segZ = 8, segS = 8, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const v = iz / segZ, z = THREE.MathUtils.lerp(1.06, 1.94, v);
      for (let is = 0; is <= segS; is++) {
        const u = is / segS, s = THREE.MathUtils.lerp(-0.56, 0.56, u);
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1] + 0.005, p[2]);
        uvs.push(1 - u, 1 - v);
      }
    }
    const st = segS + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let is = 0; is < segS; is++) {
        const a = iz * st + is, b = a + 1, d = (iz + 1) * st + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx); g.computeVertexNormals();
    calsonicGroup.add(new THREE.Mesh(g, mats.calsonicHood));
  })();

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING SUMITOMO BRAKES)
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
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.024;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.080, 0.132, 0.052), mats.caliper);
    cal.position.set(isFront ? -0.118 : 0.118, 0.015, -0.020);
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
  // G. PUBLIC RIG API (Standard Reference v1 + Live Custom Paint API)
  // -----------------------------------------------------------------------
  function updateLights() {
    mats.headLeft.map  = state.headlights ? tex.headLeftLit  : tex.headLeftOff;
    mats.headRight.map = state.headlights ? tex.headRightLit : tex.headRightOff;
    mats.headLeft.emissiveMap  = mats.headLeft.map;
    mats.headRight.emissiveMap = mats.headRight.map;
    mats.headLeft.emissiveIntensity  = state.headlights ? 0.92 : 0.0;
    mats.headRight.emissiveIntensity = state.headlights ? 0.92 : 0.0;
    mats.cornerClear.emissiveIntensity = state.headlights ? 0.24 : 0.0;
    mats.bumperSignal.emissiveIntensity = state.headlights ? 0.28 : 0.0;
    mats.headLeft.needsUpdate = mats.headRight.needsUpdate = true;

    mats.tailDisc.map = state.brakes ? tex.tailDiscBrake : state.headlights ? tex.tailDiscLit : tex.tailDiscOff;
    mats.tailDisc.emissiveMap = mats.tailDisc.map;
    mats.tailDisc.emissiveIntensity = state.brakes ? 2.9 : state.headlights ? 1.45 : 0.05;
    mats.tailDisc.needsUpdate = true;

    mats.tailStripLeft.map  = state.headlights ? tex.tailStripLeftLit  : tex.tailStripLeftOff;
    mats.tailStripRight.map = state.headlights ? tex.tailStripRightLit : tex.tailStripRightOff;
    mats.tailStripLeft.emissiveIntensity  = state.headlights ? 0.20 : 0.0;
    mats.tailStripRight.emissiveIntensity = state.headlights ? 0.20 : 0.0;
    mats.tailStripLeft.needsUpdate = mats.tailStripRight.needsUpdate = true;

    mats.wingBrakeLed.emissiveIntensity = state.brakes ? 3.2 : state.headlights ? 0.22 : 0.02;
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor(hex) {
      state.paintHex = hex;
      mats.bodyPaint.color.set(hex);
      mats.bodyPaintDouble.color.set(hex);
    },
    setLivery(mode) {
      state.isCalsonic = mode === 'rally';
      calsonicGroup.visible = state.isCalsonic;
      groupACage.visible = state.isCalsonic;
      mats.sunstrip.map = state.isCalsonic ? tex.sunstripCalsonicTex : tex.sunstripCleanTex;
      mats.sunstrip.needsUpdate = true;
    },
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(style) {
      wingOemArch.visible  = style === 'nismo' || style === 'oem';
      nismoBootLip.visible = style === 'nismo' || style === 'lip';
    },
    setLightPod(on) { state.hoodLip = on; nismoHoodLip.visible = on; },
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

function wrapToggleMesh(mesh, name) {
  const group = new THREE.Group();
  group.name = name;
  mesh.parent.add(group);
  group.add(mesh);
  return group;
}

export function buildCar() {
  const rig = buildSkylineR32();
  rig.chassisGroup.traverse((obj) => {
    if (obj.name === 'Wing_OEMArch') obj.name = 'wingOemArch';
    if (obj.name === 'Calsonic12_GroupA_Livery') obj.name = 'calsonicGroup';
  });
  for (const child of [...rig.chassisGroup.children]) {
    if (child.isGroup && !child.name && child.visible === false) child.name = 'groupACage';
    if (!child.isMesh || !child.geometry) continue;
    const count = child.geometry.getAttribute('position')?.count;
    if (count === 68 && child.visible === false) wrapToggleMesh(child, 'nismoHoodLip');
    if (count === 76) wrapToggleMesh(child, 'nismoBootLip');
  }
  return rig;
}
