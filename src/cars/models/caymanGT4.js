import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'porsche_718_cayman_gt4_982',
  name: '2020 Porsche 718 Cayman GT4',
  chassis: '982 Mid-Engine GT Coupe',
  driver: 'Michael Beckenbauer · MF Ghost #12',
  plate: '品川 363 3-014',
  engine: '4.0L Naturally Aspirated Flat-6',
  powerHp: 420,
  torqueNm: 420,
  weightKg: 1420,
  drivetrain: 'MR (Mid-Engine RWD) + Mechanical LSD',
  dim: {
    length: 4.456,
    halfLength: 2.228,
    width: 1.892,
    halfWidth: 0.946,
    height: 1.269,
    wheelbase: 2.484,
    zFront: 1.133,
    zRear: -1.351,
    frontTrackHalf: 0.768,
    rearTrackHalf: 0.772,
    archRadius: 0.360,
    archCenterY: 0.340
  },
  colors: {
    defaultPaintHex: '#c8c9c4',
    satinPlatinum: 0x626974,
    aurumGold: 0xbfa064,
    satinBlack: 0x1e2228,
    darkTrim: 0x161920,
    rubber: 0x1e2127,
    pccbYellow: 0xeab308,
    redCaliper: 0xc8102e,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. HIGH-CONTRAST PROCEDURAL CANVAS TEXTURES
// =========================================================================
function createGT4Textures() {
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

  const honeycombTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#090c11';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 4);

    ctx.strokeStyle = '#3f4857';
    ctx.lineWidth = 4.2;
    const r = 18, dx = r * 1.5, dy = r * Math.sqrt(3);
    for (let col = -1; col < w / dx + 2; col++) {
      for (let row = -1; row < h / dy + 2; row++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
      }
    }
  });
  honeycombTex.wrapS = THREE.RepeatWrapping;
  honeycombTex.wrapT = THREE.RepeatWrapping;

  const porscheBarTex = makeTex(1024, 128, (ctx, w, h) => {
    ctx.fillStyle = '#11141b'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'; ctx.fillRect(0, 0, w, 6);
    ctx.fillStyle = '#6e7684';
    ctx.font = '800 54px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    'PORSCHE'.split('').forEach((ch, idx) => ctx.fillText(ch, w * (0.19 + idx * 0.103), h * 0.54));
  });

  const makeTaillightTex = (isLeft, lit, brake) => makeTex(512, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (!isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, brake ? '#52060e' : lit ? '#36070d' : '#181d26');
    bg.addColorStop(0.5, brake ? '#990e1c' : lit ? '#610c16' : '#2a313f');
    bg.addColorStop(1, '#0e1117');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    if (lit || brake) {
      const gB = ctx.createLinearGradient(0, h * 0.28, 0, h * 0.72);
      gB.addColorStop(0, 'rgba(255, 40, 40, 0)');
      gB.addColorStop(0.5, brake ? 'rgba(255, 85, 85, 0.96)' : 'rgba(255, 45, 45, 0.85)');
      gB.addColorStop(1, 'rgba(255, 40, 40, 0)');
      ctx.fillStyle = gB; ctx.fillRect(w * 0.04, h * 0.28, w * 0.92, h * 0.44);
    }
    ctx.fillStyle = brake ? '#ffb8b8' : lit ? '#ff5454' : '#cbd5e1';
    ctx.fillRect(w * 0.05, h * 0.46, w * 0.90, h * 0.085);

    [0.18, 0.38, 0.58, 0.78].forEach((fx) => {
      if (lit || brake) {
        const g = ctx.createRadialGradient(w * fx, h * 0.50, 4, w * fx, h * 0.50, brake ? 58 : 42);
        g.addColorStop(0, brake ? 'rgba(255, 130, 130, 0.98)' : 'rgba(255, 55, 55, 0.88)');
        g.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w * fx, h * 0.50, brake ? 58 : 42, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = brake ? '#ffc8c8' : lit ? '#ff6464' : 'rgba(226, 232, 240, 0.46)';
      ctx.fillRect(w * fx - 24, h * 0.28, 48, 22);
      ctx.fillRect(w * fx - 24, h * 0.62, 48, 20);
    });
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'; ctx.fillRect(w * 0.04, h * 0.10, w * 0.92, h * 0.10);
    ctx.strokeStyle = '#0c0f14'; ctx.lineWidth = 14; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.restore();
  });

  const makeHeadlightTex = (isLeft, lit) => makeTex(256, 420, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const drawOval = () => {
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h * 0.04);
      ctx.bezierCurveTo(w * 0.90, h * 0.06, w * 0.95, h * 0.46, w * 0.80, h * 0.82);
      ctx.bezierCurveTo(w * 0.68, h * 0.96, w * 0.24, h * 0.96, w * 0.12, h * 0.78);
      ctx.bezierCurveTo(w * 0.02, h * 0.50, w * 0.12, h * 0.06, w * 0.48, h * 0.04);
      ctx.closePath();
    };
    drawOval(); ctx.clip();
    const bg = ctx.createRadialGradient(w * 0.52, h * 0.52, 16, w * 0.50, h * 0.50, h * 0.52);
    bg.addColorStop(0, '#26303d'); bg.addColorStop(0.55, '#121720'); bg.addColorStop(1, '#080b10');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    const cx = w * 0.50, cy = h * 0.58;
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.stroke();

    const projG = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
    projG.addColorStop(0, lit ? '#ffffff' : '#94a3b8');
    projG.addColorStop(0.55, lit ? '#dbeafe' : '#475569');
    projG.addColorStop(1, '#1e293b');
    ctx.fillStyle = projG; ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();

    [[cx - 44, cy - 44], [cx + 44, cy - 44], [cx - 44, cy + 44], [cx + 44, cy + 44]].forEach(([px, py]) => {
      if (lit) {
        const g = ctx.createRadialGradient(px, py, 2, px, py, 20);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(219,234,254,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lit ? '#ffffff' : '#cbd5e1';
      ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.ellipse(w * 0.36, h * 0.34, 34, 96, -0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 10; drawOval(); ctx.stroke();
    ctx.restore();
  });

  const porscheCrestTex = makeTex(128, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.08); ctx.lineTo(w * 0.86, h * 0.08);
    ctx.lineTo(w * 0.84, h * 0.62); ctx.quadraticCurveTo(w * 0.50, h * 0.96, w * 0.50, h * 0.96);
    ctx.quadraticCurveTo(w * 0.50, h * 0.96, w * 0.16, h * 0.62); ctx.closePath();
    ctx.fillStyle = '#d4af37'; ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#991b1b'; ctx.fillRect(w * 0.50, h * 0.24, w * 0.26, h * 0.24); ctx.fillRect(w * 0.24, h * 0.48, w * 0.26, h * 0.24);
    ctx.fillStyle = '#111827'; ctx.fillRect(w * 0.24, h * 0.24, w * 0.26, h * 0.24); ctx.fillRect(w * 0.50, h * 0.48, w * 0.26, h * 0.24);
  });

  const rearGT4BadgeTex = makeTex(256, 80, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#161a22';
    ctx.font = 'italic 900 56px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GT4', w * 0.5, h * 0.52);
  });

  const rearReflectorTex = makeTex(224, 48, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#cc1b1b';
    ctx.beginPath(); ctx.roundRect(6, 8, w - 12, h - 16, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,160,160,0.45)'; ctx.fillRect(20, 14, w - 40, 6);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4; ctx.stroke();
  });

  const mfg12Tex = makeTex(512, 384, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 245px Inter, sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 22; ctx.strokeStyle = '#926c15'; ctx.strokeText('12', w * 0.5, h * 0.54);
    ctx.lineWidth = 12; ctx.strokeStyle = '#eab308'; ctx.strokeText('12', w * 0.5, h * 0.54);
    const g = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.85);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#fef08a'); g.addColorStop(1, '#d97706');
    ctx.fillStyle = g; ctx.fillText('12', w * 0.5, h * 0.54);
  });

  const plateTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#14532d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 54px sans-serif'; ctx.fillText('品川 363', w * 0.52, h * 0.27);
    ctx.font = '800 52px sans-serif'; ctx.fillText('ぬ', w * 0.13, h * 0.68);
    ctx.font = '900 104px JetBrains Mono, monospace'; ctx.fillText('3-014', w * 0.56, h * 0.69);
  });

  const sideMarkerTex = makeTex(128, 48, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ea7a08';
    ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.55)'; ctx.lineWidth = 4; ctx.stroke();
  });

  const carbonTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#181c22'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        if (((x / 8 + y / 8) % 2) === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, 4, 4); }
      }
    }
  });

  const sunstripTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    honeycombTex, porscheBarTex,
    tailLeftLit: makeTaillightTex(true, true, false),
    tailRightLit: makeTaillightTex(false, true, false),
    tailLeftBrake: makeTaillightTex(true, true, true),
    tailRightBrake: makeTaillightTex(false, true, true),
    tailLeftOff: makeTaillightTex(true, false, false),
    tailRightOff: makeTaillightTex(false, false, false),
    headlightLeftLit: makeHeadlightTex(true, true),
    headlightRightLit: makeHeadlightTex(false, true),
    headlightLeftOff: makeHeadlightTex(true, false),
    headlightRightOff: makeHeadlightTex(false, false),
    porscheCrestTex, rearGT4BadgeTex, rearReflectorTex,
    mfg12Tex, plateTex, sideMarkerTex, carbonTex, sunstripTex
  };
}

// =========================================================================
// 3. STAGGERED 20" FORGED 10-SPOKE GT4 WHEEL BUILDER (245 Front / 295 Rear)
// =========================================================================
function buildWheel(type, isRear, mats) {
  const rimMat = type === 'gravel' ? mats.aurumGold : type === 'snow' ? mats.satinBlack : mats.satinPlatinum;
  const outerR = CAR_SPECS.dim.archCenterY;
  const rimR = 0.258;
  const width = isRear ? 0.292 : 0.242;
  const hw = width / 2;
  const rLipInner = rimR - 0.014;
  const rHub = 0.058;
  const zLipFace = hw * 0.86;
  const zHubFace = isRear ? hw * 0.36 : hw * 0.56;

  const wheelAssembly = new THREE.Group();
  const tirePts = [
    new THREE.Vector2(rimR - 0.004, -hw * 0.92),
    new THREE.Vector2(outerR - 0.016, -hw),
    new THREE.Vector2(outerR, -hw * 0.82),
    new THREE.Vector2(outerR,  hw * 0.82),
    new THREE.Vector2(outerR - 0.016,  hw),
    new THREE.Vector2(rimR - 0.004,  hw * 0.92)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true; tire.receiveShadow = true;
  wheelAssembly.add(tire);

  const rimPts = [
    new THREE.Vector2(rimR - 0.010, -hw * 0.90),
    new THREE.Vector2(rimR,         -hw * 0.90),
    new THREE.Vector2(rimR,          hw * 0.90),
    new THREE.Vector2(rLipInner,     hw * 0.92),
    new THREE.Vector2(rLipInner,     hw * 0.72),
    new THREE.Vector2(rimR - 0.022,  hw * 0.58),
    new THREE.Vector2(rimR - 0.022, -hw * 0.82),
    new THREE.Vector2(rimR - 0.010, -hw * 0.90)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart, spokeMidX = (spokeStart + spokeEnd) * 0.5;
  const spokeTiltY = -Math.atan2(zLipFace - zHubFace, spokeLen) * 0.80;

  const spokeShape = new THREE.Shape();
  const halfL = spokeLen * 0.5;
  spokeShape.moveTo(-halfL, -0.011); spokeShape.lineTo( halfL, -0.008);
  spokeShape.lineTo( halfL,  0.008); spokeShape.lineTo(-halfL,  0.011);
  spokeShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(spokeShape, {
    depth: 0.016, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.008);

  for (let i = 0; i < 5; i++) {
    const baseA = (i / 5) * Math.PI * 2;
    [-0.17, 0.17].forEach((off) => {
      const arm = new THREE.Group();
      arm.rotation.z = baseA + off;
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.position.set(spokeMidX, 0, (zHubFace + zLipFace) * 0.5 - 0.006);
      sp.rotation.y = spokeTiltY;
      sp.castShadow = true;
      arm.add(sp);
      wheelAssembly.add(arm);
    });
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.007, 0.040, 20), rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zHubFace - 0.006;
  wheelAssembly.add(hub);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 16), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zHubFace + 0.014;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6);
  lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.trim);
    lug.position.set(Math.cos(a) * 0.043, Math.sin(a) * 0.043, zHubFace + 0.014);
    wheelAssembly.add(lug);
  }

  return { wheelAssembly, outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 2020 PORSCHE 718 CAYMAN GT4 BUILDER
// =========================================================================
function buildCaymanGT4() {
  const state = {
    paintHex: CAR_SPECS.colors.defaultPaintHex,
    isBeckenbauer: false,
    headlights: true,
    brakes: false,
    caliperMode: 0
  };

  const tex = createGT4Textures();
  const root = new THREE.Group();
  root.name = 'Porsche_718_Cayman_GT4_v2';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodyPaint: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.paintHex),
      metalness: 0.12, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05
    }),
    bodyPaintDouble: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.paintHex),
      metalness: 0.12, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05,
      side: THREE.DoubleSide
    }),
    carbon: new THREE.MeshPhysicalMaterial({
      map: tex.carbonTex, metalness: 0.22, roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: 0.10
    }),
    trim: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim, roughness: 0.58, metalness: 0.18
    }),
    trimDouble: new THREE.MeshStandardMaterial({
      color: CAR_SPECS.colors.darkTrim, roughness: 0.58, metalness: 0.18, side: THREE.DoubleSide
    }),
    well: new THREE.MeshStandardMaterial({
      color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide
    }),
    rubber: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    satinPlatinum: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.satinPlatinum, metalness: 0.72, roughness: 0.26 }),
    aurumGold: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.aurumGold, metalness: 0.72, roughness: 0.28 }),
    satinBlack: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.satinBlack, metalness: 0.42, roughness: 0.36 }),
    alloy: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.88, roughness: 0.22 }),
    caliper: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.pccbYellow, metalness: 0.32, roughness: 0.28 }),
    exhaustMetal: new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.90, roughness: 0.22 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    drlLed: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef6ff, emissiveIntensity: 1.4, roughness: 0.12 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x101a28, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.56, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip: new THREE.MeshStandardMaterial({ map: tex.sunstripTex, roughness: 0.22 }),
    thirdBrake: new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1e1e, emissiveIntensity: 1.8, roughness: 0.2 }),
    honeycomb: new THREE.MeshStandardMaterial({
      map: tex.honeycombTex, roughness: 0.52, metalness: 0.45, side: THREE.DoubleSide
    }),
    porscheBar: new THREE.MeshPhysicalMaterial({ map: tex.porscheBarTex, roughness: 0.16, metalness: 0.22, clearcoat: 0.9 }),
    tailLeft: new THREE.MeshPhysicalMaterial({
      map: tex.tailLeftLit, emissive: 0xff2222, emissiveMap: tex.tailLeftLit, emissiveIntensity: 1.4,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    tailRight: new THREE.MeshPhysicalMaterial({
      map: tex.tailRightLit, emissive: 0xff2222, emissiveMap: tex.tailRightLit, emissiveIntensity: 1.4,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    headlightL: new THREE.MeshPhysicalMaterial({
      map: tex.headlightLeftLit, transparent: true, alphaTest: 0.12,
      emissive: 0xeef6ff, emissiveMap: tex.headlightLeftLit, emissiveIntensity: 0.55,
      roughness: 0.08, clearcoat: 1.0, polygonOffset: true, polygonOffsetFactor: -2
    }),
    headlightR: new THREE.MeshPhysicalMaterial({
      map: tex.headlightRightLit, transparent: true, alphaTest: 0.12,
      emissive: 0xeef6ff, emissiveMap: tex.headlightRightLit, emissiveIntensity: 0.55,
      roughness: 0.08, clearcoat: 1.0, polygonOffset: true, polygonOffsetFactor: -2
    }),
    porscheCrest: new THREE.MeshStandardMaterial({
      map: tex.porscheCrestTex, transparent: true, alphaTest: 0.15, roughness: 0.20, metalness: 0.72,
      polygonOffset: true, polygonOffsetFactor: -3
    }),
    rearGT4Badge: new THREE.MeshStandardMaterial({
      map: tex.rearGT4BadgeTex, transparent: true, alphaTest: 0.12, roughness: 0.30,
      polygonOffset: true, polygonOffsetFactor: -3
    }),
    rearReflector: new THREE.MeshStandardMaterial({
      map: tex.rearReflectorTex, transparent: true, alphaTest: 0.15,
      emissive: 0x991b1b, emissiveIntensity: 0.16, roughness: 0.18,
      polygonOffset: true, polygonOffsetFactor: -2
    }),
    mfg12: new THREE.MeshStandardMaterial({
      map: tex.mfg12Tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4
    }),
    plate: new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.30, polygonOffset: true, polygonOffsetFactor: -3 }),
    sideMarker: new THREE.MeshStandardMaterial({
      map: tex.sideMarkerTex, transparent: true, alphaTest: 0.15, polygonOffset: true, polygonOffsetFactor: -2
    }),
    seatDark: new THREE.MeshStandardMaterial({ color: 0x1d2128, roughness: 0.88 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x151920, roughness: 0.86 }),
    goldAccent: new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.55, roughness: 0.32 })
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
  // A. AUTHORITATIVE PARAMETRIC 982 GT4 PROFILE FUNCTIONS (0.000mm SEAMS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -2.060;
  const zFrontCorner =  2.020;
  const sillY = 0.128;
  const archHalfSpan = 0.370;
  const archCircleR  = 0.360;
  const archBlendD   = 0.352;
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

  function getHalfWidth(z) {
    let hw = 0.864;
    const dF = Math.abs(z - zFront);
    if (dF < 0.78) hw += 0.060 * Math.pow(Math.cos((dF / 0.78) * Math.PI * 0.5), 2);
    const dR = Math.abs(z - zRear);
    if (dR < 0.86) hw += 0.082 * Math.pow(Math.cos((dR / 0.86) * Math.PI * 0.5), 2);

    if (z > 1.42) {
      const t = THREE.MathUtils.clamp((z - 1.42) / (zFrontCorner - 1.42), 0, 1);
      return THREE.MathUtils.lerp(hw, 0.735, Math.pow(t, 1.75));
    }
    if (z < -1.46) {
      const t = THREE.MathUtils.clamp((-1.46 - z) / (Math.abs(zRearCorner) - 1.46), 0, 1);
      return THREE.MathUtils.lerp(hw, 0.818, Math.pow(t, 1.65));
    }
    return hw;
  }

  const beltPts = [
    [zRearCorner, 0.838],
    [-1.820,      0.864],
    [-1.560,      0.876],
    [-1.280,      0.888],
    [-0.860,      0.848],
    [-0.480,      0.816],
    [-0.080,      0.806],
    [ 0.500,      0.804],
    [ 0.880,      0.786],
    [ 1.150,      0.774],
    [ 1.480,      0.710],
    [ 1.760,      0.608],
    [ 1.940,      0.525],
    [zFrontCorner,0.478]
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
      return sillY + 0.016 * t;
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.072 * Math.pow(t, 1.3);
    }
    return sillY;
  }

  function getSideXScale(hFrac) {
    if (hFrac < 0.22) return THREE.MathUtils.lerp(0.922, 0.996, Math.sin((hFrac / 0.22) * Math.PI * 0.5));
    if (hFrac < 0.68) return THREE.MathUtils.lerp(0.996, 1.000, Math.sin(((hFrac - 0.22) / 0.46) * Math.PI * 0.5));
    return THREE.MathUtils.lerp(1.000, 0.916, Math.pow((hFrac - 0.68) / 0.32, 1.35));
  }

  // Door-to-intake scallop ends cleanly at z = -0.84 (14cm ahead of rear wheel arch at -0.981!)
  function getSideX(z, y, includeScallop = true) {
    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.06, yTop - sillY), 0, 1);
    let xMag = getHalfWidth(z) * getSideXScale(hFrac);

    if (includeScallop && z > -0.84 && z < 0.04 && hFrac > 0.10 && hFrac < 0.90) {
      const zIn  = 1 - THREE.MathUtils.smoothstep(z, -0.66, 0.04);
      const zOut = THREE.MathUtils.smoothstep(z, -0.84, -0.68);
      const yWin = Math.sin(((hFrac - 0.10) / 0.80) * Math.PI);
      xMag -= 0.058 * zIn * zOut * Math.pow(yWin, 0.65);
    }
    return xMag;
  }

  // Shared grids guaranteeing 0.000mm seam gaps across Side Skins, Bonnet, Boot, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.075, 0.16, 0.24, 0.33, 0.42, 0.51, 0.60, 0.69, 0.78, 0.86, 0.93, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.84, -0.74, -0.66, -0.56, -0.46, -0.37, -0.26, -0.14, 0.0, 0.14, 0.26, 0.37, 0.46, 0.56, 0.66, 0.74, 0.84, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.90, -0.78, -0.66, -0.52, -0.36, -0.22, -0.11, 0.0, 0.11, 0.22, 0.36, 0.52, 0.66, 0.78, 0.90, 1.00];

  const REAR_TOP_CROWN = 0.024;
  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase, false);
    const x = s * hw;

    const bow = 0.152 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.35)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    let zProfile = 0;
    if (vFrac < 0.78) {
      const tB = vFrac / 0.78;
      zProfile = -0.026 * Math.sin(tB * Math.PI * 0.92);
    } else {
      const tC = (vFrac - 0.78) / 0.22;
      zProfile = THREE.MathUtils.lerp(-0.008, 0.024, Math.min(1, tC * 1.4));
    }
    const z = zRearCorner - bow + zProfile * edgeFade;
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  function getFrontFacePoint(s, y) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, y, false);
    const x = s * hw;

    const bow = 0.208 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.15)), 0.72);
    const vFrac = THREE.MathUtils.clamp((y - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    const zSlope = (0.022 * Math.sin(vFrac * Math.PI * 0.88) - 0.036 * Math.pow(vFrac, 2.2)) * edgeFade;
    const z = zFrontCorner + bow + zSlope;
    return [x, y, z];
  }

  // Unified Top Deck / Bonnet / Shoulder / Boot Surface Evaluator:
  // STRICTLY zero-clamped at |s| = 1 -> y === getBeltY(z) to 0.000mm (ZERO bonnet edge gaps!)
  function evalTopDeckPoint(z, s) {
    const absS = Math.abs(s);
    const s2 = s * s;
    const edgeClamp = Math.max(0, 1 - s2);
    const yEdge = getBeltY(z);
    const hwEdge = getSideX(z, yEdge, false);
    const x = s * hwEdge;
    let y = yEdge;
    let zOut = z;

    if (z >= 0.50) {
      const tF = THREE.MathUtils.clamp((z - 0.50) / (zFrontCorner - 0.50), 0, 1);
      const zFade = Math.sin(Math.pow(tF, 0.82) * Math.PI);
      let dy = 0;
      dy += 0.092 * Math.pow(zFade, 0.72) * Math.exp(-Math.pow((absS - 0.72) / 0.21, 2));
      dy -= 0.026 * Math.pow(zFade, 0.85) * Math.exp(-Math.pow(absS / 0.48, 2));
      dy += 0.015 * Math.pow(zFade, 0.90) * Math.exp(-Math.pow(absS / 0.26, 2));
      dy -= 0.006 * zFade * Math.exp(-Math.pow((absS - 0.48) / 0.022, 2));
      y += dy * Math.pow(edgeClamp, 0.65);

      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 2.1);
    } else if (z <= -1.48) {
      const tR = THREE.MathUtils.clamp((-1.48 - z) / (Math.abs(zRearCorner) - 1.48), 0, 1);
      const crownH = THREE.MathUtils.lerp(0.036, REAR_TOP_CROWN, tR);
      y += crownH * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.85);
    } else {
      const tMid = THREE.MathUtils.clamp((z - (-1.48)) / (0.50 - (-1.48)), 0, 1);
      y += THREE.MathUtils.lerp(0.036, 0.000, tMid) * edgeClamp;
    }
    return [x, y, zOut];
  }

  function getArchZList(zAx) {
    const list = [zAx - archHalfSpan, zAx - (archHalfSpan + archBlendD) * 0.5];
    for (let i = 0; i <= 22; i++) list.push(zAx - Math.cos((i / 22) * Math.PI) * archBlendD);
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
    cyl.castShadow = true; cyl.receiveShadow = true;
    chassisGroup.add(cyl);
    return cyl;
  }

  function buildTrimTube(pts, radius, mat, closed = false, segs = 36) {
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.5);
    return addMesh(chassisGroup, new THREE.TubeGeometry(curve, segs, radius, 8, closed), mat, [0, 0, 0], [0, 0, 0], false);
  }

  // Watertight 3D Recessed Tunnel Builder (optional skipBot to prevent coplanar floor Z-fighting!)
  function buildCutoutTunnel(botPts, topPts, leftPts, rightPts, offsetVec, wallMat, backMat, uvScale = [2, 2], skipBot = false) {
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

    if (!skipBot) addWall(botPts);
    addWall(topPts);
    addWall(leftPts);
    addWall(rightPts);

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
        bUvs.push(u * uvScale[0], v * uvScale[1]);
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
    zRearCorner, -1.96, -1.84, -1.72, -1.58, -1.48,
    -0.94, -0.84, -0.74, -0.62, -0.48, -0.22, 0.05, 0.30, 0.50,
    0.66, 0.84, 1.02, 1.20, 1.38, 1.54, 1.66, 1.78, 1.82, 1.885, 1.945, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Curved Side Body Skins
  const nSideY = sideYFracs.length - 1;
  [-1, 1].forEach((side) => {
    const pos = [], idx = [];
    for (let iz = 0; iz < zStations.length; iz++) {
      const z = zStations[iz];
      const yBot = getBottomY(z), yTop = getBeltY(z);
      for (let iv = 0; iv <= nSideY; iv++) {
        const y = THREE.MathUtils.lerp(yBot, yTop, sideYFracs[iv]);
        pos.push(side * getSideX(z, y, true), y, z);
      }
    }
    const stride = nSideY + 1;
    for (let iz = 0; iz < zStations.length - 1; iz++) {
      for (let iv = 0; iv < nSideY; iv++) {
        const a = iz * stride + iv, b = (iz + 1) * stride + iv;
        const c = (iz + 1) * stride + iv + 1, d = iz * stride + iv + 1;
        if (side > 0) idx.push(a, d, b, b, d, c);
        else idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);
  });

  // 2. Watertight Sculpted Front Bonnet WITH 3D Cut-Out GT4 Smile Vent (100% shared zStations!)
  (function buildFrontBonnetWithCutoutVent() {
    const zHood = zStations.filter((z) => z >= 0.499);
    const nS = sFrontGrid.length;
    const pos = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      for (let is = 0; is < nS; is++) {
        const p = evalTopDeckPoint(zHood[iz], sFrontGrid[is]);
        pos.push(p[0], p[1], p[2]);
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const isVentZ = zMid > 1.886 && zMid < 1.944;
      for (let is = 0; is < nS - 1; is++) {
        const sMid = (sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5;
        if (isVentZ && Math.abs(sMid) < 0.459) continue;
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    const sVent = sFrontGrid.filter((s) => Math.abs(s) <= 0.461);
    const zVent = zHood.filter((z) => z >= 1.884 && z <= 1.946);
    const rearPts  = sVent.map((s) => evalTopDeckPoint(1.885, s));
    const frontPts = sVent.map((s) => evalTopDeckPoint(1.945, s));
    const leftPts  = zVent.map((z) => evalTopDeckPoint(z, -0.46));
    const rightPts = zVent.map((z) => evalTopDeckPoint(z,  0.46));
    buildCutoutTunnel(rearPts, frontPts, leftPts, rightPts, [0, -0.028, -0.012], mats.trimDouble, mats.honeycomb, [5.0, 1.0]);

    buildTrimTube(rearPts.map((p) => new THREE.Vector3(p[0], p[1] + 0.002, p[2])), 0.0065, mats.trim);
    buildTrimTube(frontPts.map((p) => new THREE.Vector3(p[0], p[1] + 0.002, p[2])), 0.0055, mats.trim);
  })();

  // 3. Watertight Rear Boot Deck & Exact-Matched Side Shoulder Decks
  (function buildRearBootAndShoulders() {
    const zDeck = zStations.filter((z) => z <= -1.479);
    const nS = sRearGrid.length;
    const pos = [], idx = [];
    for (let iz = 0; iz < zDeck.length; iz++) {
      for (let is = 0; is < nS; is++) {
        const p = evalTopDeckPoint(zDeck[iz], sRearGrid[is]);
        pos.push(p[0], p[1], p[2]);
      }
    }
    for (let iz = 0; iz < zDeck.length - 1; iz++) {
      for (let is = 0; is < nS - 1; is++) {
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    const zSh = zStations.filter((z) => z >= -1.481 && z <= 0.501);
    const sBand = [0.36, 0.50, 0.64, 0.78, 0.90, 1.00];
    [-1, 1].forEach((side) => {
      const sPos = [], sIdx = [], nB = sBand.length;
      for (let iz = 0; iz < zSh.length; iz++) {
        const z = zSh[iz];
        for (let ib = 0; ib < nB; ib++) {
          const p = evalTopDeckPoint(z, side * sBand[ib]);
          sPos.push(p[0], p[1], p[2]);
        }
      }
      for (let iz = 0; iz < zSh.length - 1; iz++) {
        for (let ib = 0; ib < nB - 1; ib++) {
          const a = iz * nB + ib, b = a + 1, d = (iz + 1) * nB + ib, c = d + 1;
          if (side > 0) sIdx.push(a, d, b, b, d, c);
          else sIdx.push(a, b, d, b, c, d);
        }
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      sg.setIndex(sIdx); sg.computeVertexNormals();
      addMesh(chassisGroup, sg, mats.bodyPaint);
    });
  })();

  // 4. CURVED FRONT BUMPER FASCIA WITH 3 REAL 3D CUT-OUT HONEYCOMB INTAKES
  (function buildFrontFasciaWithCutouts() {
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
        if (absS < 0.369 && fMid > 0.076 && fMid < 0.509) continue;
        if (absS > 0.461 && absS < 0.839 && fMid > 0.076 && fMid < 0.689) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    const sCen = sFrontGrid.filter((s) => Math.abs(s) <= 0.371);
    const yCen = yGrid.slice(1, 7);
    buildCutoutTunnel(
      sCen.map((s) => getFrontFacePoint(s, yCen[0])),
      sCen.map((s) => getFrontFacePoint(s, yCen[yCen.length - 1])),
      yCen.map((y) => getFrontFacePoint(-0.37, y)),
      yCen.map((y) => getFrontFacePoint( 0.37, y)),
      [0, 0, -0.068], mats.trimDouble, mats.honeycomb, [4.5, 1.3]
    );
    const yCenMid = (yCen[0] + yCen[yCen.length - 1]) * 0.5;
    const pCenMid = getFrontFacePoint(0, yCenMid);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, yCen[yCen.length - 1] - yCen[0], 0.052), mats.trim, [0, yCenMid, pCenMid[2] - 0.036], [0, 0, 0], false);

    const ySide = yGrid.slice(1, 9);
    [-1, 1].forEach((side) => {
      const sSide = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.459 && s <= 0.841) : (s <= -0.459 && s >= -0.841)));
      const botP = sSide.map((s) => getFrontFacePoint(s, ySide[0]));
      const topP = sSide.map((s) => getFrontFacePoint(s, ySide[ySide.length - 1]));
      const lftP = ySide.map((y) => getFrontFacePoint(sSide[0], y));
      const rgtP = ySide.map((y) => getFrontFacePoint(sSide[sSide.length - 1], y));
      buildCutoutTunnel(botP, topP, lftP, rgtP, [0, 0, -0.062], mats.trimDouble, mats.honeycomb, [2.6, 1.6]);

      buildTrimTube(topP.map((p) => new THREE.Vector3(p[0], p[1] + 0.002, p[2] + 0.005)), 0.013, mats.trim);
      const outerEdge = side > 0 ? rgtP : lftP;
      buildTrimTube(outerEdge.map((p) => new THREE.Vector3(p[0], p[1], p[2] + 0.005)), 0.014, mats.trim);
      buildTrimTube(botP.map((p) => new THREE.Vector3(p[0], p[1], p[2] + 0.004)), 0.009, mats.trim);

      const ledPts = sSide.map((s) => {
        const p = getFrontFacePoint(s, ySide[ySide.length - 1] - 0.022);
        return new THREE.Vector3(p[0], p[1], p[2] - 0.006);
      });
      buildTrimTube(ledPts, 0.0075, mats.drlLed);
    });
  })();

  // 5. BROAD CURVED 718 REAR FASCIA + ZERO-GLITCHING VENTURI DIFFUSER & BOUNDED SPLITTERS!
  (function buildRearFasciaPhotoMatched() {
    const yBot = getBottomY(zRearCorner), yTop = getBeltY(zRearCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sRearGrid.length, nY = yGrid.length;
    const pos = [], idx = [];

    for (let iy = 0; iy < nY; iy++) {
      for (let is = 0; is < nS; is++) {
        let sVal = sRearGrid[is];
        if (Math.abs(Math.abs(sVal) - 0.22) < 0.001 && iy === 4) sVal = Math.sign(sVal) * 0.20;
        const p = getRearFacePoint(sVal, yGrid[iy]);
        pos.push(p[0], p[1], p[2]);
      }
    }
    for (let iy = 0; iy < nY - 1; iy++) {
      const fMid = (sideYFracs[iy] + sideYFracs[iy + 1]) * 0.5;
      for (let is = 0; is < nS - 1; is++) {
        const sMid = (sRearGrid[is] + sRearGrid[is + 1]) * 0.5;
        const absS = Math.abs(sMid);
        if (absS < 0.779 && fMid < 0.239) continue;
        if (absS < 0.219 && fMid > 0.331 && fMid < 0.599) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    // (a) Real 3D Recessed Trapezoidal License-Plate Pocket
    const sPlateB = [-0.20, -0.11, 0.0, 0.11, 0.20];
    const sPlateT = [-0.22, -0.11, 0.0, 0.11, 0.22];
    const yPl = yGrid.slice(4, 8);
    buildCutoutTunnel(
      sPlateB.map((s) => getRearFacePoint(s, yPl[0])),
      sPlateT.map((s) => getRearFacePoint(s, yPl[yPl.length - 1])),
      yPl.map((y, i) => getRearFacePoint(i === 0 ? -0.20 : -0.22, y)),
      yPl.map((y, i) => getRearFacePoint(i === 0 ?  0.20 :  0.22, y)),
      [0, 0, +0.042], mats.bodyPaintDouble, mats.bodyPaintDouble, [1, 1]
    );
    const yPlMid = (yPl[0] + yPl[yPl.length - 1]) * 0.5;
    const pPlateCenter = getRearFacePoint(0, yPlMid);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.295, 0.132, 0.008), mats.trim, [0, yPlMid, pPlateCenter[2] + 0.034], [0, 0, 0], false);

    // (b) ZERO-GLITCHING 3D ARCHED TWIN-TUNNEL GT4 REAR DIFFUSER (skipBot = true -> ZERO Z-fighting!)
    const sDiff = sRearGrid.filter((s) => Math.abs(s) <= 0.781);
    const yDiff = yGrid.slice(0, 4);
    const dBot = sDiff.map((s) => getRearFacePoint(s, yDiff[0]));
    const dTop = sDiff.map((s) => getRearFacePoint(s, yDiff[yDiff.length - 1]));
    const dLft = yDiff.map((y) => getRearFacePoint(-0.78, y));
    const dRgt = yDiff.map((y) => getRearFacePoint( 0.78, y));
    const diffDepth = 0.135;
    buildCutoutTunnel(dBot, dTop, dLft, dRgt, [0, 0, +diffDepth], mats.trimDouble, mats.trimDouble, [1, 1], true);

    (function buildCleanDiffuserFloor() {
      const flPos = [], flIdx = [];
      for (let i = 0; i < sDiff.length; i++) {
        const pRear = dBot[i];
        const zBack = pRear[2] + diffDepth;
        flPos.push(pRear[0], yBot, zRearCorner, pRear[0], yBot + 0.008, zBack);
      }
      for (let i = 0; i < sDiff.length - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
        flIdx.push(a, d, b, b, d, c);
      }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute(flPos, 3));
      fg.setIndex(flIdx); fg.computeVertexNormals();
      addMesh(chassisGroup, fg, mats.trimDouble, [0, 0, 0], [0, 0, 0], false);
    })();

    const archRimPts = [
      new THREE.Vector3(dLft[0][0] - 0.005, dLft[0][1] - 0.008, dLft[0][2] - 0.006),
      new THREE.Vector3(dLft[2][0] - 0.005, dLft[2][1],         dLft[2][2] - 0.008),
      ...dTop.map((p, i) => {
        const s = sDiff[i];
        const archLift = 0.015 * (1 - Math.pow(Math.abs(s) / 0.78, 2));
        return new THREE.Vector3(p[0], p[1] + archLift, p[2] - 0.010);
      }),
      new THREE.Vector3(dRgt[2][0] + 0.005, dRgt[2][1],         dRgt[2][2] - 0.008),
      new THREE.Vector3(dRgt[0][0] + 0.005, dRgt[0][1] - 0.008, dRgt[0][2] - 0.006)
    ];
    buildTrimTube(archRimPts, 0.014, mats.trim, false, 40);

    const strakeDefs = [
      { s: -0.68, isMain: false },
      { s: -0.54, isMain: false },
      { s: -0.19, isMain: true  },
      { s:  0.19, isMain: true  },
      { s:  0.54, isMain: false },
      { s:  0.68, isMain: false }
    ];
    strakeDefs.forEach(({ s, isMain }) => {
      const pTop = getRearFacePoint(s, yDiff[yDiff.length - 1]);
      const pBot = getRearFacePoint(s, yDiff[0]);
      const x = pBot[0];
      const yTopMax = pTop[1] - 0.010;
      const yBotMin = yBot - (isMain ? 0.022 : 0.012);
      const zBack = pBot[2] + diffDepth - 0.004;
      const zFrontTop = pTop[2] - 0.004;
      const zFrontBot = pBot[2] - (isMain ? 0.024 : 0.012);

      const finShape = new THREE.Shape();
      finShape.moveTo(zBack,     yBot + 0.008);
      finShape.lineTo(zFrontBot, yBotMin);
      finShape.lineTo(zFrontTop, yTopMax);
      finShape.lineTo(zBack,     yTopMax);
      finShape.closePath();

      const finW = isMain ? 0.024 : 0.018;
      const finGeo = new THREE.ExtrudeGeometry(finShape, {
        depth: finW, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1
      });
      finGeo.rotateY(-Math.PI / 2);
      finGeo.translate(x + finW * 0.5, 0, 0);
      addMesh(chassisGroup, finGeo, mats.trim, [0, 0, 0], [0, 0, 0], true);
    });

    [-0.37, 0.37].forEach((sEx) => {
      const pEx = getRearFacePoint(sEx, 0.268);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.050, 0.145, 20), mats.exhaustMetal);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(pEx[0], 0.268, pEx[2] + 0.062);
      pipe.castShadow = true;
      chassisGroup.add(pipe);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.005, 8, 22), mats.alloy);
      rim.position.set(pEx[0], 0.268, pEx[2] - 0.010);
      chassisGroup.add(rim);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.03, 16), mats.well);
      bore.rotation.x = Math.PI / 2;
      bore.position.set(pEx[0], 0.268, pEx[2] - 0.008);
      chassisGroup.add(bore);
    });

    // (c) Recessed Gloss-Black "P O R S C H E" Center Trim Bar
    (function buildPorscheTrimBar() {
      const seg = 14, pos = [], uvs = [], idx = [];
      for (let iy = 0; iy <= 1; iy++) {
        const y = iy === 0 ? 0.764 : 0.816;
        for (let ix = 0; ix <= seg; ix++) {
          const u = ix / seg, s = THREE.MathUtils.lerp(-0.56, 0.56, u);
          const p = getRearFacePoint(s, y);
          pos.push(p[0], p[1], p[2] - 0.010);
          uvs.push(1 - u, iy);
        }
      }
      const st = seg + 1;
      for (let ix = 0; ix < seg; ix++) {
        const a = ix, b = ix + 1, d = st + ix, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      bg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      bg.setIndex(idx); bg.computeVertexNormals();
      addMesh(chassisGroup, bg, mats.porscheBar, [0, 0, 0], [0, 0, 0], false);
    })();

    // (d) 3D Sculpted Smoked 718 Wrap-Around Taillights
    [-1, 1].forEach((side) => {
      const matT = side > 0 ? mats.tailLeft : mats.tailRight;
      const segRear = 10, segSide = 6, totalCols = segRear + segSide;
      const pos = [], uvs = [], idx = [];
      for (let iy = 0; iy <= 2; iy++) {
        const v = iy / 2;
        for (let ic = 0; ic <= totalCols; ic++) {
          const uTotal = ic / totalCols;
          let x, y, z;
          if (ic <= segRear) {
            const tR = ic / segRear;
            const s = side * THREE.MathUtils.lerp(0.555, 0.995, tR);
            const yLow = THREE.MathUtils.lerp(0.762, 0.735, Math.pow(tR, 0.75));
            const yHi  = THREE.MathUtils.lerp(0.818, 0.836, Math.pow(tR, 0.75));
            const p = getRearFacePoint(s, THREE.MathUtils.lerp(yLow, yHi, v));
            const bulge = 0.016 * Math.sin(v * Math.PI) + 0.008;
            x = p[0]; y = p[1]; z = p[2] - bulge;
          } else {
            const tS = (ic - segRear) / segSide;
            const zSide = THREE.MathUtils.lerp(zRearCorner, -1.855, tS);
            const yLow = THREE.MathUtils.lerp(0.735, 0.785, Math.pow(tS, 1.1));
            const yHi  = THREE.MathUtils.lerp(0.836, 0.818, Math.pow(tS, 1.1));
            y = THREE.MathUtils.lerp(yLow, yHi, v);
            const bulge = (0.014 * Math.sin(v * Math.PI) + 0.006) * (1 - 0.65 * tS);
            x = side * (getSideX(zSide, y, false) + bulge);
            z = zSide;
          }
          pos.push(x, y, z); uvs.push(uTotal, v);
        }
      }
      const st = totalCols + 1;
      for (let iy = 0; iy < 2; iy++) {
        for (let ic = 0; ic < totalCols; ic++) {
          const a = iy * st + ic, b = a + 1, d = (iy + 1) * st + ic, c = d + 1;
          if (side > 0) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
        }
      }
      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      tg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      tg.setIndex(idx); tg.computeVertexNormals();
      addMesh(chassisGroup, tg, matT, [0, 0, 0], [0, 0, 0], false);
    });

    // (e) Watertight 3D Overhanging Integrated Ducktail Lip
    (function buildIntegratedDucktailLip() {
      const seg = 22, pos = [], idx = [];
      for (let i = 0; i <= seg; i++) {
        const s = (i / seg) * 2 - 1, sSpan = s * 0.72, env = Math.cos(s * Math.PI * 0.48);
        const pEdge = getRearFacePoint(sSpan, yTop);
        const proj = 0.058 * Math.pow(env, 0.60);
        const yTF = pEdge[1] + 0.010, yTB = yTF + 0.010 * env;
        const yBB = yTB - 0.018 * Math.max(0.35, env), yBF = pEdge[1] - 0.016;
        const zF = pEdge[2] + 0.095, zB = pEdge[2] - proj;
        pos.push(pEdge[0], yTF, zF, pEdge[0], yTB, zB, pEdge[0], yBB, zB, pEdge[0], yBF, zF);
      }
      for (let i = 0; i < seg; i++) {
        const a = i * 4, b = (i + 1) * 4;
        idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
      }
      idx.push(0, 1, 2, 0, 2, 3);
      const end = seg * 4;
      idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      dg.setIndex(idx); dg.computeVertexNormals();
      addMesh(chassisGroup, dg, mats.bodyPaint);
    })();

    // (f) Satin-Black "GT4" Emblem + Slim Lower Corner Red Reflectors
    function buildRearOverlayPatch(sMin, sMax, yMin, yMax, zOff, mat) {
      const segX = 6, pos = [], uvs = [], idx = [];
      for (let iy = 0; iy <= 1; iy++) {
        const y = iy === 0 ? yMin : yMax;
        for (let ix = 0; ix <= segX; ix++) {
          const u = ix / segX, s = THREE.MathUtils.lerp(sMin, sMax, u);
          const p = getRearFacePoint(s, y);
          pos.push(p[0], p[1], p[2] - zOff);
          uvs.push(1 - u, iy);
        }
      }
      const st = segX + 1;
      for (let ix = 0; ix < segX; ix++) {
        const a = ix, b = ix + 1, d = st + ix, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals();
      return addMesh(chassisGroup, g, mat, [0, 0, 0], [0, 0, 0], false);
    }
    buildRearOverlayPatch(-0.12, 0.12, 0.642, 0.692, 0.007, mats.rearGT4Badge);
    buildRearOverlayPatch( 0.66, 0.90, 0.376, 0.402, 0.007, mats.rearReflector);
    buildRearOverlayPatch(-0.90, -0.66, 0.376, 0.402, 0.007, mats.rearReflector);
  })();

  // 6. Sealed Underbody Trays (Non-overlapping with the rear diffuser venturi bay!)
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
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.well, [0, 0, 0], [0, 0, 0], false);
  }
  const outerBotX = (z) => getSideX(z, getBottomY(z), false);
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
    [-1, 1].forEach((side) => {
      const sCheek = sRearGrid.filter((s) => (side > 0 ? s >= 0.779 : s <= -0.779));
      const rPos = [], rIdx = [];
      for (let i = 0; i < sCheek.length; i++) {
        const pR = getRearFacePoint(sCheek[i], yBotR);
        rPos.push(pR[0], yBotR, zRearCorner, pR[0], pR[1], pR[2]);
      }
      for (let i = 0; i < sCheek.length - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
        rIdx.push(a, b, d, b, c, d);
      }
      const rg = new THREE.BufferGeometry();
      rg.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rg.setIndex(rIdx); rg.computeVertexNormals();
      addMesh(chassisGroup, rg, mats.well, [0, 0, 0], [0, 0, 0], false);
    });
  })();

  // Enclosed Circular Wheelhouses
  [zRear, zFront].forEach((zAx) => {
    const archZs = getArchZList(zAx);
    [-1, 1].forEach((side) => {
      const xIn = side * wellInnerX;
      const tPos = [], tIdx = [];
      for (let i = 0; i < archZs.length; i++) {
        const z = archZs[i], y = getBottomY(z);
        tPos.push(xIn, y, z, side * getSideX(z, y, false), y, z);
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
  // C. NARROW TAPERED 718 CAYMAN GREENHOUSE + FULL SOLID PAINTED FASTBACK
  //    C-PILLAR BUTTRESS WALLS & FLUSH WINDSCREEN RUBBER SEALS!
  // -----------------------------------------------------------------------
  const N_LAT = 24;
  const makeRoofCrossCurve = (zBase, hw, yEdge, crown, zBow = 0) =>
    Array.from({ length: N_LAT + 1 }, (_, j) => {
      const s = (j / N_LAT) * 2 - 1;
      return new THREE.Vector3(s * hw, yEdge + crown * (1 - s * s), zBase + zBow * (1 - s * s));
    });
  const lerpCurve = (a, b, t) => a.map((p, i) => p.clone().lerp(b[i], t));

  function loftCurves(curves, mat, castShadow = true) {
    const pos = [], uvs = [], idx = [], rows = curves.length;
    for (let i = 0; i < rows; i++) {
      const v = rows > 1 ? i / (rows - 1) : 0;
      for (let j = 0; j <= N_LAT; j++) {
        const p = curves[i][j];
        pos.push(p.x, p.y, p.z); uvs.push(j / N_LAT, v);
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
    const z = 0.500 + 0.052 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.905);
    return new THREE.Vector3(p[0], p[1] - 0.012, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(-0.085, 0.505, 1.202, 0.036, 0.052);
  const roofCurves = [];
  const nRoofSegs = 8;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(-0.085, -0.750, t),
      THREE.MathUtils.lerp(0.505, 0.452, t) + 0.010 * arch,
      THREE.MathUtils.lerp(1.202, 1.186, t) + 0.022 * arch,
      0.036 + 0.005 * arch,
      THREE.MathUtils.lerp(0.052, -0.034, t)
    ));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  // Shared exact windscreen surface evaluator (glass, sunstrip & flush black rubber all sample this!)
  function evalWindscreenRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    const bowY = 0.011 * Math.sin(t * Math.PI);
    const bowZ = 0.013 * Math.sin(t * Math.PI);
    c.forEach((pt) => { pt.y += bowY; pt.z += bowZ; });
    return c;
  }

  const wsCurves = [];
  for (let i = 0; i <= 6; i++) {
    wsCurves.push(evalWindscreenRow((i / 6) * 0.86));
  }
  const wsSunMid = evalWindscreenRow(0.93);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWindscreenRow(0.028); // Exact line where windscreen emerges from hood/cowl!
  loftCurves(wsCurves, mats.glass, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true);
  loftCurves(roofCurves, mats.bodyPaint, true);

  const roofNub = addMesh(chassisGroup, new THREE.SphereGeometry(0.022, 10, 8), mats.bodyPaint, [0, 1.236, -0.66], [0, 0, 0], false);
  roofNub.scale.set(0.70, 0.55, 1.85);

  // Single-Curve Smooth Tapered Cayman Rear Hatch Glass (fully framed by solid fastback buttress walls!)
  const nHatchSegs = 12, nPillarRows = 6, rearMidIdx = N_LAT / 2;
  const hatchEdgeCurves = {};
  [-1, 1].forEach((side) => {
    const p0 = rwTopCurve[side > 0 ? N_LAT : 0].clone();
    const pEndRaw = evalTopDeckPoint(-1.580, side * 0.45);
    const p3 = new THREE.Vector3(pEndRaw[0], pEndRaw[1] - 0.008, pEndRaw[2]);
    const p1 = new THREE.Vector3(p0.x + side * 0.032, p0.y - 0.068, p0.z - 0.28);
    const p2 = new THREE.Vector3(p3.x + side * 0.052, p3.y + 0.112, p3.z + 0.27);
    hatchEdgeCurves[side] = new THREE.CubicBezierCurve3(p0, p1, p2, p3);
  });

  const hatchCurves = [];
  for (let i = 0; i <= nHatchSegs; i++) {
    if (i === 0) { hatchCurves.push(rwTopCurve.map((p) => p.clone())); continue; }
    const t = i / nHatchSegs;
    const pEdgeR = hatchEdgeCurves[-1].getPoint(t);
    const pEdgeL = hatchEdgeCurves[ 1].getPoint(t);
    const zCenter = THREE.MathUtils.lerp(rwTopCurve[rearMidIdx].z, -1.640, t);
    const pDeckCenter = evalTopDeckPoint(zCenter, 0.0);
    const yCenter = THREE.MathUtils.lerp(rwTopCurve[rearMidIdx].y, pDeckCenter[1] - 0.008, Math.pow(t, 1.22)) + 0.014 * Math.sin(t * Math.PI);

    const pts = [];
    for (let j = 0; j <= N_LAT; j++) {
      const s = (j / N_LAT) * 2 - 1, absS = Math.abs(s), side = s < 0 ? -1 : 1;
      const pEdge = side > 0 ? pEdgeL : pEdgeR;
      if (i === nHatchSegs) {
        const zEnd = THREE.MathUtils.lerp(-1.640, pEdge.z, absS * absS);
        const pEnd = evalTopDeckPoint(zEnd, s * 0.45);
        pts.push(new THREE.Vector3(pEnd[0], pEnd[1] - 0.008, zEnd));
      } else {
        const x = s * Math.abs(pEdge.x);
        const z = THREE.MathUtils.lerp(zCenter, pEdge.z, Math.pow(absS, 1.55));
        const dome = Math.pow(Math.max(0, 1 - absS * absS), 0.85);
        pts.push(new THREE.Vector3(x, THREE.MathUtils.lerp(pEdge.y, yCenter, dome), z));
      }
    }
    hatchCurves.push(pts);
  }
  loftCurves(hatchCurves, mats.glass, false);

  const thirdBrakePts = [];
  for (let j = 5; j <= N_LAT - 5; j++) {
    const p = hatchCurves[1][j];
    thirdBrakePts.push(new THREE.Vector3(p.x, p.y - 0.007, p.z + 0.004));
  }
  buildTrimTube(thirdBrakePts, 0.006, mats.thirdBrake, false, 24);

  // Flush front windscreen cowl & header rubber seals sampled directly on the exact glass surface
  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 36);
  buildTrimTube(wsTopCurve, 0.0075, mats.trim, false, 36);
  buildTrimTube(rwTopCurve, 0.0075, mats.trim, false, 36);
  buildTrimTube(hatchCurves[nHatchSegs].map((p) => new THREE.Vector3(p.x, p.y + 0.009, p.z)), 0.008, mats.trim, false, 36);

  // Compact Teardrop Side Windows + TWO-SECTION SOLID PAINTED C-PILLAR & FASTBACK BUTTRESS WALLS!
  [-1, 1].forEach((side) => {
    const edgeIdx = side > 0 ? N_LAT : 0;
    const shoulderPtAt = (z, sFrac = 0.905) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.008, p[2]);
    };

    const topPts = [
      ...wsAllCurves.map((c) => c[edgeIdx].clone()),
      ...roofCurves.slice(1, 8).map((c) => c[edgeIdx].clone())
    ];
    const nU = topPts.length;

    const cFrontTop = roofCurves[7][edgeIdx].clone();
    const cFrontBot = shoulderPtAt(-0.835, 0.905);
    const rearTipCurve = new THREE.CubicBezierCurve3(
      cFrontBot,
      new THREE.Vector3(cFrontBot.x + side * 0.012, cFrontBot.y + 0.075, cFrontBot.z - 0.036),
      new THREE.Vector3(cFrontTop.x + side * 0.014, cFrontTop.y - 0.075, cFrontTop.z - 0.042),
      cFrontTop
    );
    const cFrontChain = Array.from({ length: nPillarRows + 1 }, (_, iv) => rearTipCurve.getPoint(iv / nPillarRows));

    const pBeltStart = topPts[0].clone();
    const botPts = [];
    for (let iu = 0; iu < nU; iu++) {
      const u = iu / (nU - 1);
      if (iu === 0) botPts.push(pBeltStart.clone());
      else if (iu === nU - 1) botPts.push(cFrontBot.clone());
      else {
        const z = THREE.MathUtils.lerp(pBeltStart.z, cFrontBot.z, u);
        const ySmooth = THREE.MathUtils.lerp(pBeltStart.y, cFrontBot.y, Math.pow(u, 1.35));
        const xSmooth = side * getSideX(z, ySmooth + 0.010, false) * 0.905;
        botPts.push(new THREE.Vector3(xSmooth, ySmooth, z));
      }
    }

    // Watertight Coons-patch side window glass
    const dgPos = [], dgIdx = [];
    for (let iv = 0; iv <= nPillarRows; iv++) {
      const v = iv / nPillarRows;
      const rearBow = cFrontChain[iv].clone().sub(cFrontBot.clone().lerp(cFrontTop, v));
      for (let iu = 0; iu < nU; iu++) {
        const u = iu / (nU - 1);
        const p = botPts[iu].clone().lerp(topPts[iu], v).addScaledVector(rearBow, u * u);
        dgPos.push(p.x, p.y, p.z);
      }
    }
    for (let iv = 0; iv < nPillarRows; iv++) {
      for (let iu = 0; iu < nU - 1; iu++) {
        const a = iv * nU + iu, b = a + 1, d = (iv + 1) * nU + iu, c = d + 1;
        if (side > 0) dgIdx.push(a, b, d, b, c, d); else dgIdx.push(a, d, b, b, d, c);
      }
    }
    const sgGeo = new THREE.BufferGeometry();
    sgGeo.setAttribute('position', new THREE.Float32BufferAttribute(dgPos, 3));
    sgGeo.setIndex(dgIdx); sgGeo.computeVertexNormals();
    addMesh(chassisGroup, sgGeo, mats.glass, [0, 0, 0], [0, 0, 0], false);

    // Clean straight B-pillar divider
    const bTop = roofCurves[4][edgeIdx].clone();
    const uB = THREE.MathUtils.clamp((pBeltStart.z - (-0.470)) / (pBeltStart.z - cFrontBot.z), 0, 1);
    const yBBot = THREE.MathUtils.lerp(pBeltStart.y, cFrontBot.y, Math.pow(uB, 1.35));
    const bBot = new THREE.Vector3(side * getSideX(-0.470, yBBot + 0.010, false) * 0.905, yBBot, -0.470);
    makeStrut(bBot, bTop, 0.011, 0.010, mats.trim);

    // SOLID PAINTED FASTBACK C-PILLAR & REAR WINDOW BUTTRESS WALL (SEALS 100% OF REAR WINDOW!)
    // Panel 1 (Upper Sail): connects cFrontChain to upper rear hatch edge (t = 0.00..0.42)
    const tMidHatch = 0.42;
    const cMidRow = [];
    const nJ = 6;
    const cUpperRear = Array.from({ length: nPillarRows + 1 }, (_, iv) =>
      hatchEdgeCurves[side].getPoint((1 - iv / nPillarRows) * tMidHatch)
    );
    const uPos = [], uIdx = [];
    for (let iv = 0; iv <= nPillarRows; iv++) {
      const v = iv / nPillarRows;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        const p = cFrontChain[iv].clone().lerp(cUpperRear[iv], w);
        const bulge = Math.sin(w * Math.PI) * Math.sin(v * Math.PI * 0.85);
        p.x += side * 0.020 * bulge;
        p.y += 0.012 * bulge;
        uPos.push(p.x, p.y, p.z);
        if (iv === 0) cMidRow.push(p.clone());
      }
    }
    const cs = nJ + 1;
    for (let iv = 0; iv < nPillarRows; iv++) {
      for (let ij = 0; ij < nJ; ij++) {
        const a = iv * cs + ij, b = a + 1, d = (iv + 1) * cs + ij, c = d + 1;
        if (side > 0) uIdx.push(a, b, d, b, c, d); else uIdx.push(a, d, b, b, d, c);
      }
    }
    const upperPillarGeo = new THREE.BufferGeometry();
    upperPillarGeo.setAttribute('position', new THREE.Float32BufferAttribute(uPos, 3));
    upperPillarGeo.setIndex(uIdx); upperPillarGeo.computeVertexNormals();
    addMesh(chassisGroup, upperPillarGeo, mats.bodyPaintDouble);

    // Panel 2 (Lower Fastback Buttress Wall): shares cMidRow bit-for-bit and sweeps down to the rear boot deck!
    const nLow = 8;
    const lPos = [], lIdx = [];
    for (let il = 0; il <= nLow; il++) {
      const u = il / nLow;
      const tHatch = THREE.MathUtils.lerp(tMidHatch, 1.0, u);
      const pInner = hatchEdgeCurves[side].getPoint(tHatch);
      const zOuter = THREE.MathUtils.lerp(-0.835, -1.580, u);
      const pOuter = shoulderPtAt(zOuter, THREE.MathUtils.lerp(0.905, 0.72, u));
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        let p;
        if (il === 0) {
          p = cMidRow[ij].clone();
        } else if (il === nLow) {
          const sEnd = THREE.MathUtils.lerp(0.72, 0.45, w);
          const pe = evalTopDeckPoint(-1.580, side * sEnd);
          p = new THREE.Vector3(pe[0], pe[1] - 0.008, pe[2]);
        } else {
          p = pOuter.clone().lerp(pInner, w);
          const crown = Math.sin(w * Math.PI) * (1 - u) * 0.014;
          p.x += side * crown * 1.1;
          p.y += crown;
        }
        lPos.push(p.x, p.y, p.z);
      }
    }
    for (let il = 0; il < nLow; il++) {
      for (let ij = 0; ij < nJ; ij++) {
        const a = il * cs + ij, b = a + 1, d = (il + 1) * cs + ij, c = d + 1;
        if (side > 0) lIdx.push(a, d, b, b, d, c); else lIdx.push(a, b, d, b, c, d);
      }
    }
    const lowerPillarGeo = new THREE.BufferGeometry();
    lowerPillarGeo.setAttribute('position', new THREE.Float32BufferAttribute(lPos, 3));
    lowerPillarGeo.setIndex(lIdx); lowerPillarGeo.computeVertexNormals();
    addMesh(chassisGroup, lowerPillarGeo, mats.bodyPaintDouble);

    // Separate Painted A-Pillar & Roof Rail (zero Catmull-Rom corner overshoot at windscreen header!)
    const aPillarPainted = wsAllCurves.map((c) => new THREE.Vector3(c[edgeIdx].x + side * 0.009, c[edgeIdx].y + 0.008, c[edgeIdx].z));
    const roofRailPainted = roofCurves.map((c) => new THREE.Vector3(c[edgeIdx].x + side * 0.009, c[edgeIdx].y + 0.008, c[edgeIdx].z));
    buildTrimTube(aPillarPainted, 0.020, mats.bodyPaint, false, 28);
    buildTrimTube(roofRailPainted, 0.020, mats.bodyPaint, false, 28);
    const cornerPt = aPillarPainted[aPillarPainted.length - 1];
    addMesh(chassisGroup, new THREE.SphereGeometry(0.020, 10, 8), mats.bodyPaint, [cornerPt.x, cornerPt.y, cornerPt.z], [0, 0, 0], false);

    // Clean flush black window borders (separate front windscreen A-pillar gasket + side window trim!)
    const pMidBelt = botPts[Math.floor(nU * 0.52)].clone();
    buildTrimTube([
      cowlSealRow[edgeIdx].clone(),
      new THREE.Vector3(pMidBelt.x,  pMidBelt.y  + 0.012, pMidBelt.z),
      new THREE.Vector3(cFrontBot.x, cFrontBot.y + 0.012, cFrontBot.z)
    ], 0.0075, mats.trim, false, 36);

    // Front windscreen A-pillar black gasket hugging the exact glass edge from cowlSealRow to wsTopCurve
    const wsSideGasket = [
      cowlSealRow[edgeIdx].clone(),
      ...wsAllCurves.slice(1).map((c) => c[edgeIdx].clone())
    ];
    buildTrimTube(wsSideGasket, 0.0075, mats.trim, false, 28);

    // Side window upper black weatherstrip along roof rail (independent curve, zero corner bow!)
    const roofSideTrim = roofCurves.slice(0, 8).map((c) => new THREE.Vector3(c[edgeIdx].x - side * 0.002, c[edgeIdx].y - 0.003, c[edgeIdx].z));
    buildTrimTube(roofSideTrim, 0.0075, mats.trim, false, 28);
    buildTrimTube(cFrontChain.map((p) => new THREE.Vector3(p.x, p.y + 0.002, p.z)), 0.008, mats.trim, false, 24);

    const smoothHatchEdge = Array.from({ length: 25 }, (_, k) => {
      const p = hatchEdgeCurves[side].getPoint(k / 24);
      return new THREE.Vector3(p.x, p.y + 0.004, p.z);
    });
    buildTrimTube(smoothHatchEdge, 0.0075, mats.trim, false, 40);
  });

  // -----------------------------------------------------------------------
  // D. WATERTIGHT DARK RHD 718 CAYMAN GT4 COCKPIT
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.22, 0.04, 1.48), mats.interiorDark, [0, 0.21, -0.22], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.84, 0.04, 0.80), mats.interiorDark, [0, 0.21, -1.24], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.22, 1.56), mats.interiorDark, [0, 0.32, -0.26], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.42, 0.62, 0.04), mats.well, [0, 0.50, 0.50], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.58, 0.04), mats.well, [0, 0.50, -1.62], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.12, 0.04, 0.92), mats.interiorDark, [0, 0.76, -1.16], [-0.03, 0, 0], false);
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.04, 0.58, 1.56), mats.interiorDark, [side * 0.68, 0.50, -0.22], [0, 0, 0], false);
  });

  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.18, 0.30), mats.trim, [0, 0.66, 0.32], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.036, 0.040, 0.052, 12), mats.trim, [0, 0.78, 0.28], [Math.PI * 0.35, 0, 0], false);
  addMesh(chassisGroup, new THREE.CircleGeometry(0.028, 12), mats.goldAccent, [0, 0.785, 0.252], [0, Math.PI, 0], false);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.015, 10, 20), mats.trim);
  steerWheel.position.set(-0.27, 0.69, 0.01); steerWheel.rotation.x = 0.20;
  chassisGroup.add(steerWheel);
  [-0.27, 0.27].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.24, -0.32);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.08, 0.44), mats.seatDark, [0, 0.05, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.64, 0.08), mats.seatDark, [0, 0.37, -0.17], [-0.22, 0, 0]);
    chassisGroup.add(sg);
  });

  // -----------------------------------------------------------------------
  // E. HEADLIGHTS, CREST, SPLITTER, ARCH-CLEAR SIDE INTAKES, MIRRORS & WINGS
  // -----------------------------------------------------------------------
  function buildProjectedTopPatch(zMin, zMax, sMin, sMax, offset, mat, segZ = 10, segS = 8) {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const v = iz / segZ, z = THREE.MathUtils.lerp(zMin, zMax, v);
      for (let is = 0; is <= segS; is++) {
        const u = is / segS, s = THREE.MathUtils.lerp(sMin, sMax, u);
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1] + offset, p[2] + offset * 0.40);
        uvs.push(u, 1 - v);
      }
    }
    const stride = segS + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let is = 0; is < segS; is++) {
        const a = iz * stride + is, b = a + 1, d = (iz + 1) * stride + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  function buildProjectedSidePatch(side, zMin, zMax, yFracMin, yFracMax, offset, mat, segZ = 8, segY = 6) {
    const pos = [], uvs = [], idx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const u = iz / segZ, z = THREE.MathUtils.lerp(zMin, zMax, u);
      const yBot = getBottomY(z), yTop = getBeltY(z);
      for (let iy = 0; iy <= segY; iy++) {
        const v = iy / segY;
        const y = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(yBot, yTop, yFracMin),
          THREE.MathUtils.lerp(yBot, yTop, yFracMax),
          v
        );
        pos.push(side * (getSideX(z, y, true) + offset), y, z);
        uvs.push(side > 0 ? 1 - u : u, v);
      }
    }
    const stride = segY + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let iy = 0; iy < segY; iy++) {
        const a = iz * stride + iy, b = (iz + 1) * stride + iy;
        const c = (iz + 1) * stride + iy + 1, d = iz * stride + iy + 1;
        if (side > 0) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], false);
  }

  buildProjectedTopPatch(1.745, 1.845, -0.085, 0.085, 0.006, mats.porscheCrest, 4, 4);

  [-1, 1].forEach((side) => {
    const [sA, sB] = side > 0 ? [0.50, 0.94] : [-0.94, -0.50];
    buildProjectedTopPatch(1.42, 1.94, sA, sB, 0.007, side > 0 ? mats.headlightL : mats.headlightR, 12, 8);

    buildProjectedSidePatch(side, 1.54, 1.67, 0.34, 0.44, 0.005, mats.sideMarker, 4, 2);
    const xCurtain = side * getSideX(1.525, 0.23, false);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.024, 0.195, 0.048), mats.trim, [xCurtain, 0.232, 1.525], [0, side * 0.14, 0], false);

    // SEALED GT4 SIDE AIR INTAKE STRICTLY CLEAR OF REAR WHEEL ARCH (zRear + archHalfSpan = -0.981m!)
    (function buildSideIntake() {
      const segY = 14;
      const zMouthAt = (t) => THREE.MathUtils.lerp(-0.515, -0.680, t);
      const yBotI = 0.245, yTopI = 0.715;
      const zBackClamp = -0.905;
      const mPos = [], mUvs = [], mIdx = [], outerPts = [], innerPts = [];

      for (let iy = 0; iy <= segY; iy++) {
        const t = iy / segY;
        const y = THREE.MathUtils.lerp(yTopI, yBotI, t);
        const zM = zMouthAt(t);
        const env = Math.sin(t * Math.PI);
        const xDoor = getSideX(zM, y, true);
        const xHaunch = getSideX(Math.max(zM - 0.16, zBackClamp), y, true);
        const xIn = side * (xDoor - 0.010);
        const xOut = side * Math.max(xHaunch + 0.008 * env, xDoor + 0.070 * Math.pow(env, 0.55));
        const zIn = Math.max(zM - 0.068, zBackClamp + 0.04);
        const zOut = zM + 0.016 * env;

        mPos.push(xIn, y, zIn, xOut, y, zOut);
        mUvs.push(0, t * 2.5, 1.2, t * 2.5);
        innerPts.push(new THREE.Vector3(xIn, y, zIn));
        outerPts.push(new THREE.Vector3(xOut, y, zOut));
      }
      for (let iy = 0; iy < segY; iy++) {
        const a = iy * 2, b = a + 1, c = a + 3, d = a + 2;
        if (side > 0) mIdx.push(a, b, d, b, c, d); else mIdx.push(a, d, b, b, d, c);
      }
      const mg = new THREE.BufferGeometry();
      mg.setAttribute('position', new THREE.Float32BufferAttribute(mPos, 3));
      mg.setAttribute('uv', new THREE.Float32BufferAttribute(mUvs, 2));
      mg.setIndex(mIdx); mg.computeVertexNormals();
      addMesh(chassisGroup, mg, mats.honeycomb, [0, 0, 0], [0, 0, 0], false);

      const segZ = 6, sPos = [], sIdx = [];
      for (let iz = 0; iz <= segZ; iz++) {
        const tz = iz / segZ;
        for (let iy = 0; iy <= segY; iy++) {
          const t = iy / segY;
          const y = THREE.MathUtils.lerp(yTopI, yBotI, t);
          const zEnd = Math.max(outerPts[iy].z - 0.21, zBackClamp);
          const z = THREE.MathUtils.lerp(outerPts[iy].z, zEnd, tz);
          const xBody = side * getSideX(z, y, true);
          const xStart = (iy === 0 || iy === segY) ? side * getSideX(outerPts[iy].z, y, true) : outerPts[iy].x;
          sPos.push(THREE.MathUtils.lerp(xStart, xBody, Math.pow(tz, 0.80)), y, z);
        }
      }
      const st = segY + 1;
      for (let iz = 0; iz < segZ; iz++) {
        for (let iy = 0; iy < segY; iy++) {
          const a = iz * st + iy, b = (iz + 1) * st + iy, c = (iz + 1) * st + iy + 1, d = iz * st + iy + 1;
          if (side > 0) sIdx.push(a, d, b, b, d, c); else sIdx.push(a, b, d, b, c, d);
        }
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      sg.setIndex(sIdx); sg.computeVertexNormals();
      addMesh(chassisGroup, sg, mats.bodyPaint);

      [0, segY].forEach((idxEnd) => {
        const pIn = innerPts[idxEnd], pOut = outerPts[idxEnd];
        const zEnd = Math.max(pOut.z - 0.21, zBackClamp);
        const pBack = new THREE.Vector3(side * getSideX(zEnd, pOut.y, true), pOut.y, zEnd);
        const capG = new THREE.BufferGeometry();
        capG.setAttribute('position', new THREE.Float32BufferAttribute([
          pIn.x, pIn.y, pIn.z,  pOut.x, pOut.y, pOut.z,  pBack.x, pBack.y, pBack.z
        ], 3));
        capG.setIndex([0, 1, 2]); capG.computeVertexNormals();
        addMesh(chassisGroup, capG, mats.trimDouble, [0, 0, 0], [0, 0, 0], false);
      });

      buildTrimTube(outerPts, 0.010, mats.bodyPaint, false, 28);
      buildTrimTube(innerPts, 0.010, mats.trim, false, 28);
      const midIdx = Math.floor(segY * 0.50);
      makeStrut(innerPts[midIdx], outerPts[midIdx], 0.008, 0.010, mats.trim);
    })();

    // Door handle cleanly ahead of side intake mouth
    const xHdl = side * getSideX(-0.30, 0.67, true);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.025, 0.140), mats.bodyPaint, [xHdl + side * 0.006, 0.67, -0.30]);

    // Porsche SportDesign Twin-Stalk Door Mirrors
    const mir = new THREE.Group();
    const xMir = side * getSideX(0.26, 0.785, false);
    mir.position.set(xMir - side * 0.014, 0.775, 0.26);
    const foot = addMesh(mir, new THREE.CylinderGeometry(0.018, 0.024, 0.044, 10), mats.bodyPaint, [side * 0.016, 0.006, 0], [0, 0, -side * 0.35]);
    foot.scale.set(0.85, 1.0, 1.45);
    addMesh(mir, new THREE.BoxGeometry(0.095, 0.018, 0.036), mats.bodyPaint, [side * 0.058, 0.036, 0.006], [0, 0, side * 0.32]);
    addMesh(mir, new THREE.BoxGeometry(0.095, 0.014, 0.028), mats.trim, [side * 0.058, 0.018, -0.008], [0, 0, side * 0.32]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.056, 16, 12), mats.bodyPaint, [side * 0.108, 0.052, -0.008]);
    cap.scale.set(1.30, 0.68, 0.88);
    const mgl = addMesh(mir, new THREE.CircleGeometry(0.044, 16), mats.chrome, [side * 0.110, 0.052, -0.054], [0, Math.PI, 0], false);
    mgl.scale.set(1.32, 0.70, 1.0);
    chassisGroup.add(mir);
  });

  // Watertight Closed Matte-Black GT4 Front Chin Splitter
  (function buildFrontSplitter() {
    const seg = 28, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const pNose = getFrontFacePoint(s, 0.155);
      const x = pNose[0] * 1.015;
      const zF = pNose[2] + 0.055 * (1 - 0.14 * s * s);
      const zB = Math.max(zFront + archHalfSpan + 0.015, pNose[2] - 0.22);
      pos.push(x, 0.112, zB, x, 0.112, zF, x, 0.142, zF, x, 0.168, zB);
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
    addMesh(chassisGroup, geo, mats.trim);
  })();
  [-1, 1].forEach((side) => {
    const xSk = side * getSideX(-0.10, sillY, false);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.052, 0.022, 1.66), mats.trim, [xSk + side * 0.012, sillY + 0.008, -0.11]);
  });

  // OEM 718 GT4 REAR WING
  const wingGT4 = new THREE.Group();
  wingGT4.position.set(0, 0.876, -1.96);
  [-1, 1].forEach((side) => {
    const xBot = side * 0.430, xTop = side * 0.472;
    const pBF = new THREE.Vector3(xBot, -0.018, 0.08), pBR = new THREE.Vector3(xBot, -0.018, -0.05);
    const pTF = new THREE.Vector3(xTop,  0.194, 0.03), pTR = new THREE.Vector3(xTop,  0.200, -0.06);
    const mkLeg = (a, b, r) => {
      const dir = new THREE.Vector3().subVectors(b, a);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 8), mats.trim);
      cyl.position.copy(a).addScaledVector(dir, 0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      cyl.castShadow = true; wingGT4.add(cyl);
    };
    mkLeg(pBF, pTF, 0.011); mkLeg(pBR, pTR, 0.010); mkLeg(pBF, pTR, 0.007);
    addMesh(wingGT4, new THREE.BoxGeometry(0.032, 0.014, 0.15), mats.trim, [xBot, -0.008, 0.015]);
  });

  (function buildGT4Blade() {
    const seg = 24, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1, x = s * 0.754;
      const arch = 0.036 * (1 - s * s), zBow = -0.044 * (1 - s * s);
      const yF = 0.172 + arch, yB = 0.196 + arch;
      const zF = 0.052 + zBow, zB = -0.148 + zBow;
      pos.push(x, yF + 0.012, zF, x, yB + 0.009, zB, x, yB - 0.008, zB, x, yF - 0.011, zF);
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
    addMesh(wingGT4, geo, mats.bodyPaint);
  })();

  const epShape = new THREE.Shape();
  epShape.moveTo(-0.15, 0.115);
  epShape.quadraticCurveTo(0.02, 0.118, 0.11, 0.165);
  epShape.quadraticCurveTo(0.11, 0.205, 0.03, 0.212);
  epShape.lineTo(-0.16, 0.216);
  epShape.closePath();
  const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.008, 0, 0);
  [-1, 1].forEach((side) => addMesh(wingGT4, epGeo, mats.bodyPaint, [side * 0.752, 0, 0], [0, 0, -side * 0.16]));
  wingGT4.name = 'wingGT4';
  chassisGroup.add(wingGT4);

  const wingGT4RS = new THREE.Group();
  wingGT4RS.position.set(0, 0.876, -1.96);
  wingGT4RS.visible = false;
  [-0.40, 0.40].forEach((sx) => {
    const swan = new THREE.Shape();
    swan.moveTo(-0.04, -0.02); swan.lineTo(0.10, -0.02); swan.lineTo(0.07, 0.290);
    swan.lineTo(-0.02, 0.290); swan.lineTo(-0.05, 0.245); swan.lineTo(0.01, 0.245); swan.lineTo(-0.04, 0.14);
    swan.closePath();
    const swanGeo = new THREE.ExtrudeGeometry(swan, { depth: 0.018, bevelEnabled: false });
    swanGeo.rotateY(-Math.PI / 2); swanGeo.translate(0.009, 0, 0);
    addMesh(wingGT4RS, swanGeo, mats.trim, [sx, 0, 0.02]);
  });
  addMesh(wingGT4RS, new THREE.BoxGeometry(1.50, 0.024, 0.24), mats.carbon, [0, 0.245, -0.04], [0.10, 0, 0]);
  [-0.755, 0.755].forEach((ex) => addMesh(wingGT4RS, new THREE.BoxGeometry(0.014, 0.14, 0.28), mats.carbon, [ex, 0.240, -0.04]));
  wingGT4RS.name = 'wingGT4RS';
  chassisGroup.add(wingGT4RS);

  // Michael Beckenbauer MF Ghost #12 Edition Overlay
  const beckenbauerGroup = new THREE.Group();
  beckenbauerGroup.visible = false;
  beckenbauerGroup.name = 'beckenbauerGroup';
  chassisGroup.add(beckenbauerGroup);
  [-1, 1].forEach((side) => {
    const dNum = buildProjectedSidePatch(side, -0.44, 0.26, 0.24, 0.86, 0.007, mats.mfg12, 8, 6);
    chassisGroup.remove(dNum); beckenbauerGroup.add(dNum);
  });
  const hoodNum = buildProjectedTopPatch(0.95, 1.58, -0.40, 0.40, 0.006, mats.mfg12, 8, 8);
  chassisGroup.remove(hoodNum); beckenbauerGroup.add(hoodNum);
  const pRearPl = getRearFacePoint(0, 0.496);
  addMesh(beckenbauerGroup, new THREE.BoxGeometry(0.296, 0.134, 0.010), mats.plate, [0, 0.496, pRearPl[2] + 0.032], [0, Math.PI, 0], false);
  const pFrontPl = getFrontFacePoint(0, 0.355);
  addMesh(beckenbauerGroup, new THREE.BoxGeometry(0.290, 0.130, 0.010), mats.plate, [0, 0.365, pFrontPl[2] + 0.010], [0, 0, 0], false);

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & STAGGERED 20" GT4 WHEEL RIG
  // -----------------------------------------------------------------------
  const wheelRig = { steerPivots: [], allPivots: [], sideGroups: [], isRearFlags: [] };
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.188, 0.024, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.024;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.155, 0.056), mats.caliper);
    cal.position.set(isFront ? -0.136 : 0.136, 0.015, -0.020);
    sg.add(cal);

    const mount = new THREE.Group();
    sg.add(mount);
    root.add(piv);
    if (isFront) wheelRig.steerPivots.push(piv);
    wheelRig.allPivots.push(piv);
    wheelRig.sideGroups.push(mount);
    wheelRig.isRearFlags.push(!isFront);
  });

  function setTireSetup(type = 'tarmac') {
    wheelRig.sideGroups.forEach((m, i) => {
      while (m.children.length) {
        const old = m.children[0];
        old.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        m.remove(old);
      }
      m.add(buildWheel(type, wheelRig.isRearFlags[i], mats).wheelAssembly);
    });
  }
  setTireSetup('tarmac');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 + Custom Paint API)
  // -----------------------------------------------------------------------
  function updateLights() {
    mats.headlightL.map = state.headlights ? tex.headlightLeftLit : tex.headlightLeftOff;
    mats.headlightR.map = state.headlights ? tex.headlightRightLit : tex.headlightRightOff;
    mats.headlightL.emissiveMap = mats.headlightL.map;
    mats.headlightR.emissiveMap = mats.headlightR.map;
    mats.headlightL.emissiveIntensity = state.headlights ? 0.65 : 0.0;
    mats.headlightR.emissiveIntensity = state.headlights ? 0.65 : 0.0;
    mats.drlLed.emissiveIntensity = state.headlights ? 1.6 : 0.0;
    mats.headlightL.needsUpdate = mats.headlightR.needsUpdate = true;

    mats.tailLeft.map  = state.brakes ? tex.tailLeftBrake  : state.headlights ? tex.tailLeftLit  : tex.tailLeftOff;
    mats.tailRight.map = state.brakes ? tex.tailRightBrake : state.headlights ? tex.tailRightLit : tex.tailRightOff;
    mats.tailLeft.emissiveMap  = mats.tailLeft.map;
    mats.tailRight.emissiveMap = mats.tailRight.map;
    const tInt = state.brakes ? 2.8 : state.headlights ? 1.45 : 0.05;
    mats.tailLeft.emissiveIntensity = tInt;
    mats.tailRight.emissiveIntensity = tInt;
    mats.tailLeft.needsUpdate = mats.tailRight.needsUpdate = true;
    mats.thirdBrake.emissiveIntensity = state.brakes ? 3.2 : state.headlights ? 1.4 : 0.05;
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
      state.isBeckenbauer = mode === 'rally';
      beckenbauerGroup.visible = state.isBeckenbauer;
    },
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(s) { wingGT4.visible = s === 'gt4'; wingGT4RS.visible = s === 'gt4rs'; },
    setLightPod() {},
    setCaliperMode(m) {
      state.caliperMode = m;
      mats.caliper.color.setHex(m === 0 ? CAR_SPECS.colors.pccbYellow : m === 1 ? CAR_SPECS.colors.redCaliper : CAR_SPECS.colors.satinBlack);
    },
    setHeadlights(on) { state.headlights = on; updateLights(); },
    setBrakes(on) { state.brakes = on; updateLights(); },
    setWireframe(on) {
      root.traverse((o) => { if (o.isMesh && o.material) o.material.wireframe = on; });
    }
  };
}

export function buildCar() {
  return buildCaymanGT4();
}
