import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'mazda_rx7_fd3s_1993',
  name: '1993 Mazda RX-7 Type R (FD3S)',
  chassis: 'FD3S Series 6 Twin-Turbo Rotary Coupe',
  driver: 'Keisuke Takahashi · Akagi RedSuns',
  plate: '群馬 37 お 63-887',
  engine: '13B-REW 1308cc Sequential Twin-Turbo Rotary',
  powerHp: 340,
  torqueNm: 365,
  weightKg: 1260,
  drivetrain: 'FR (Front-Mid Engine RWD) + Torsen LSD',
  dim: {
    length: 4.280,
    halfLength: 2.140,
    width: 1.760,
    halfWidth: 0.880,
    height: 1.230,
    wheelbase: 2.425,
    zFront: 1.240,
    zRear: -1.185,
    frontTrackHalf: 0.748,
    rearTrackHalf: 0.752,
    archRadius: 0.342,
    archCenterY: 0.314
  },
  colors: {
    compYellowHex: '#f5c800',
    te37Bronze: 0x7a5c36,
    oemSilver: 0xc2cbd6,
    te37Gunmetal: 0x3b424d,
    darkTrim: 0x15181e,
    rubber: 0x1d2025,
    caliperRed: 0xc8102e,
    alloy: 0xdce3ec,
    exhaustTi: 0xb4becb
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (FD3S PHOTO-MATCHED DETAILS)
// =========================================================================
function createFD3STextures() {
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

  // 1. Front Smiling Radiator Mouth w/ Exposed Intercooler & Twin Inner Round Fogs
  const frontMouthTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    // Horizontal intercooler core bars
    for (let y = 18; y < h - 14; y += 12) {
      const g = ctx.createLinearGradient(0, y, 0, y + 6);
      g.addColorStop(0, '#cfd8e3'); g.addColorStop(0.5, '#7e8b9b'); g.addColorStop(1, '#3d4652');
      ctx.fillStyle = g; ctx.fillRect(68, y, w - 136, 5.5);
    }
    // Subtle vertical dark grille mesh bars
    ctx.fillStyle = 'rgba(12, 16, 22, 0.58)';
    for (let x = 68; x < w - 68; x += 22) ctx.fillRect(x, 12, 5, h - 24);
    // Twin inboard round FD3S fog lamps tucked inside corners of mouth
    [w * 0.14, w * 0.86].forEach((fx) => {
      const g = ctx.createRadialGradient(fx, h * 0.52, 4, fx, h * 0.52, 28);
      g.addColorStop(0, '#fffce8'); g.addColorStop(0.55, '#cbd5e1'); g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, h * 0.52, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.stroke();
    });
    const topSh = ctx.createLinearGradient(0, 0, 0, 44);
    topSh.addColorStop(0, 'rgba(0,0,0,0.85)'); topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh; ctx.fillRect(0, 0, w, 44);
  });

  // 2. Outboard Oil-Cooler Duct Texture
  const oilDuctTex = makeTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#07090d'; ctx.fillRect(0, 0, w, h);
    for (let y = 16; y < h - 14; y += 14) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)'; ctx.fillRect(14, y, w - 28, 5);
    }
    ctx.strokeStyle = '#1e2530'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, w - 6, h - 6);
  });

  // 3. Slim Pill-Shaped Front Combo Turn-Signal / Position Lamp (matches image_0290a0 & image_03015a!)
  const makeComboLampTex = (isLeft, lit) => makeTex(256, 80, (ctx, w, h) => {
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.fillStyle = '#12161e'; ctx.fillRect(0, 0, w, h);
    // Inner amber turn section (0..58%) + outer frosted clear crystal position lamp (58..96%)
    const gAmb = ctx.createLinearGradient(0, 0, 0, h);
    gAmb.addColorStop(0, lit ? '#fcd34d' : '#d97706');
    gAmb.addColorStop(0.55, lit ? '#f59e0b' : '#b45309');
    gAmb.addColorStop(1, '#78350f');
    ctx.fillStyle = gAmb;
    ctx.beginPath(); ctx.roundRect(6, 8, w * 0.54, h - 16, 14); ctx.fill();

    const gClr = ctx.createLinearGradient(0, 0, 0, h);
    gClr.addColorStop(0, '#f8fafc'); gClr.addColorStop(0.55, '#cbd5e1'); gClr.addColorStop(1, '#64748b');
    ctx.fillStyle = gClr;
    ctx.beginPath(); ctx.roundRect(w * 0.58, 8, w * 0.36, h - 16, 14); ctx.fill();

    // Crisp vertical optical ribs
    for (let x = 14; x < w - 14; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.18)';
      ctx.fillRect(x, 8, 3, h - 16);
    }
    ctx.strokeStyle = '#0c0f15'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(4, 4, w - 8, h - 8, 18); ctx.stroke();
    ctx.restore();
  });

  // 4. Koito 7x6" Rectangular Fluted Pop-Up Headlamp Lens
  const koitoLensTex = makeTex(256, 192, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.56);
    g.addColorStop(0, '#fffef4'); g.addColorStop(0.55, '#edf4ff'); g.addColorStop(1, '#92a5bd');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let x = 10; x < w - 10; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.38)' : 'rgba(15,23,42,0.14)';
      ctx.fillRect(x, 6, 3, h - 12);
    }
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // 5. Photo-Matched Arched Smoked FD3S "Bridge" Taillights (image_021fc4.jpg!)
  //    Thick rounded smoked outer pods with twin glowing circular red lamps + outer amber turn pod,
  //    joined across the top by a slim curved gloss-black bridge leaving the painted center trunk open!
  const makeTailBarTex = (lit, brake) => makeTex(1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Trace the iconic FD3S curved smoked mask silhouette (arched top bridge + wide outer pods!)
    const traceMask = () => {
      ctx.beginPath();
      // Top graceful convex arch across full width
      ctx.moveTo(w * 0.015, h * 0.28);
      ctx.quadraticCurveTo(w * 0.50, h * 0.02, w * 0.985, h * 0.28);
      // Right outer rounded cheek
      ctx.quadraticCurveTo(w * 0.996, h * 0.64, w * 0.960, h * 0.86);
      // Right pod bottom edge curving up into center bridge
      ctx.lineTo(w * 0.745, h * 0.86);
      ctx.quadraticCurveTo(w * 0.705, h * 0.86, w * 0.690, h * 0.56);
      ctx.quadraticCurveTo(w * 0.675, h * 0.34, w * 0.630, h * 0.34);
      // Slim arched black center bridge leaving the lower center trunk wide open for Mazda & RX-7 badges!
      ctx.quadraticCurveTo(w * 0.50, h * 0.25, w * 0.370, h * 0.34);
      ctx.quadraticCurveTo(w * 0.325, h * 0.34, w * 0.310, h * 0.56);
      ctx.quadraticCurveTo(w * 0.295, h * 0.86, w * 0.255, h * 0.86);
      // Left pod bottom edge & left outer rounded cheek
      ctx.lineTo(w * 0.040, h * 0.86);
      ctx.quadraticCurveTo(w * 0.004, h * 0.64, w * 0.015, h * 0.28);
      ctx.closePath();
    };

    ctx.save();
    traceMask();
    ctx.clip();

    // Deep smoked polycarbonate lens background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0.0, '#181c24');
    bg.addColorStop(0.5, '#0c0f15');
    bg.addColorStop(1.0, '#141820');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Twin glowing circular crimson brake/tail pods + outer smoked amber turn pod on BOTH sides!
    [false, true].forEach((isRight) => {
      ctx.save();
      if (isRight) { ctx.translate(w, 0); ctx.scale(-1, 1); }

      // Outer circular amber turn signal (x = 0.072w)
      const ax = w * 0.075, ay = h * 0.56;
      const gA = ctx.createRadialGradient(ax, ay, 4, ax, ay, 36);
      gA.addColorStop(0, lit ? '#f59e0b' : '#92400e');
      gA.addColorStop(0.7, lit ? '#b45309' : '#451a03');
      gA.addColorStop(1, 'rgba(30, 15, 5, 0)');
      ctx.fillStyle = gA;
      ctx.beginPath(); ctx.arc(ax, ay, 34, 0, Math.PI * 2); ctx.fill();

      // Two iconic glowing crimson circular tail/brake lamps (x = 0.155w & 0.232w)
      [w * 0.155, w * 0.232].forEach((cx) => {
        const cy = h * 0.55;
        if (lit || brake) {
          const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, brake ? 58 : 48);
          halo.addColorStop(0, brake ? 'rgba(255, 110, 90, 1.0)' : 'rgba(255, 42, 42, 0.96)');
          halo.addColorStop(0.65, brake ? 'rgba(255, 30, 30, 0.78)' : 'rgba(210, 14, 18, 0.52)');
          halo.addColorStop(1, 'rgba(180, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath(); ctx.arc(cx, cy, brake ? 58 : 48, 0, Math.PI * 2); ctx.fill();
        }
        const core = ctx.createRadialGradient(cx, cy, 3, cx, cy, 33);
        core.addColorStop(0, brake ? '#ff9e94' : lit ? '#ff3838' : '#7f1d1d');
        core.addColorStop(0.65, brake ? '#ff2020' : lit ? '#d9121a' : '#4c0a0e');
        core.addColorStop(1, '#260609');
        ctx.fillStyle = core;
        ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
      });

      ctx.restore();
    });

    // Subtle curved polycarbonate specular highlight across top arch
    ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.26);
    ctx.quadraticCurveTo(w * 0.50, h * 0.07, w * 0.96, h * 0.26);
    ctx.quadraticCurveTo(w * 0.50, h * 0.15, w * 0.04, h * 0.26);
    ctx.closePath(); ctx.fill();

    ctx.restore();
  });

  // 6. Slim Pill-Shaped Rear Bumper Reverse/Reflector Lamps (image_021fc4.jpg!)
  const bumperRevLampTex = makeTex(256, 64, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#181c24';
    ctx.beginPath(); ctx.roundRect(4, 6, w - 8, h - 12, 22); ctx.fill();
    ctx.fillStyle = '#8b161c';
    ctx.beginPath(); ctx.roundRect(12, 13, w * 0.44, h - 26, 14); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.roundRect(w * 0.52, 13, w * 0.40, h - 26, 14); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(6, 8, w - 12, h - 16, 20); ctx.stroke();
  });

  // 7. Chrome Mazda Winged-M / Efini Oval Emblem & High-Contrast Rear "RX-7" Trunk Script
  const mazdaBadgeTex = makeTex(256, 200, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5;
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.ellipse(cx, cy, 86, 68, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(cx, cy, 86, 68, 0, 0, Math.PI * 2); ctx.stroke();
    // Flying-M V wings inside oval
    ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 66, cy - 22);
    ctx.quadraticCurveTo(cx - 22, cy - 8, cx, cy + 28);
    ctx.quadraticCurveTo(cx + 22, cy - 8, cx + 66, cy - 22);
    ctx.stroke();
  });

  const rx7RearBadgeTex = makeTex(256, 84, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 58px Inter, sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeText('RX-7', w * 0.5, h * 0.54);
    const g = ctx.createLinearGradient(0, 12, 0, h - 12);
    g.addColorStop(0, '#f8fafc');
    g.addColorStop(0.5, '#cbd5e1');
    g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillText('RX-7', w * 0.5, h * 0.54);
  });

  // 8. Woven Carbon Fiber Hood & Wing Texture
  const carbonTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161a21'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        if (((x / 16 + y / 16) % 2) === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(x, y, 14, 14);
        }
      }
    }
  }, true);
  carbonTex.repeat.set(3, 3);

  // 9. Authentic Akagi RedSuns Door Decal (Un-Mirrored!) & Gunma 37 Plate ("群馬 37 お 63-887")
  const redSunsTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111827';
    ctx.font = '900 44px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('赤 城', w * 0.22, h * 0.46);
    ctx.fillStyle = '#c8102e';
    ctx.font = 'italic 900 62px Inter, sans-serif';
    ctx.fillText('RedSuns', w * 0.64, h * 0.48);
    ctx.fillStyle = '#111827';
    ctx.fillRect(w * 0.12, h * 0.78, w * 0.76, 6);
  });

  const plateTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#14532d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 54px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'; ctx.fillText('群馬 37', w * 0.52, h * 0.27);
    ctx.font = '800 58px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'; ctx.fillText('お', w * 0.13, h * 0.67);
    ctx.font = '900 96px JetBrains Mono, monospace'; ctx.fillText('63-887', w * 0.57, h * 0.69);
  });

  const sunstripTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    frontMouthTex, oilDuctTex, koitoLensTex, bumperRevLampTex,
    mazdaBadgeTex, rx7RearBadgeTex, carbonTex, redSunsTex, plateTex, sunstripTex,
    comboL: makeComboLampTex(true, true),
    comboR: makeComboLampTex(false, true),
    comboLOff: makeComboLampTex(true, false),
    comboROff: makeComboLampTex(false, false),
    tailLit: makeTailBarTex(true, false),
    tailBrake: makeTailBarTex(true, true),
    tailOff: makeTailBarTex(false, false)
  };
}

// =========================================================================
// 3. 5-LUG VOLK TE37 / FD3S OEM WHEEL BUILDER (Z-AXIS ORIENTED, ZERO POKE)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    tarmac: { outerR: 0.314, rimR: 0.228, width: 0.236, spokes: 6, spokeW: 0.036, rimMat: mats.te37Bronze,   concave: true },
    gravel: { outerR: 0.314, rimR: 0.214, width: 0.226, spokes: 5, spokeW: 0.044, rimMat: mats.oemSilver,    concave: false },
    snow:   { outerR: 0.316, rimR: 0.240, width: 0.242, spokes: 6, spokeW: 0.032, rimMat: mats.te37Gunmetal, concave: true }
  }[type] || { outerR: 0.314, rimR: 0.228, width: 0.236, spokes: 6, spokeW: 0.036, rimMat: mats.te37Bronze, concave: true };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `FD3SWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.058;
  const zLipFace = hw * 0.84;
  const zHubFace = cfg.concave ? hw * 0.38 : hw * 0.56;

  const tirePts = [
    new THREE.Vector2(cfg.rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(cfg.outerR - 0.022, -hw),
    new THREE.Vector2(cfg.outerR, -hw * 0.80),
    new THREE.Vector2(cfg.outerR,  hw * 0.80),
    new THREE.Vector2(cfg.outerR - 0.022,  hw),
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
    new THREE.Vector2(rLipInner,         hw * 0.70),
    new THREE.Vector2(cfg.rimR - 0.022,  hw * 0.54),
    new THREE.Vector2(cfg.rimR - 0.022, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, cfg.rimMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart, spokeMid = (spokeStart + spokeEnd) * 0.5;
  const spokeTiltY = -Math.atan2(zLipFace - zHubFace, spokeLen) * 0.75;
  const halfL = spokeLen * 0.5;

  const spShape = new THREE.Shape();
  spShape.moveTo(-halfL, -cfg.spokeW * 0.50); spShape.lineTo( halfL, -cfg.spokeW * 0.42);
  spShape.lineTo( halfL,  cfg.spokeW * 0.42); spShape.lineTo(-halfL,  cfg.spokeW * 0.50);
  spShape.closePath();
  const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.020, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2 });
  spGeo.translate(0, 0, -0.010);

  for (let i = 0; i < cfg.spokes; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / cfg.spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spGeo, cfg.rimMat);
    sp.position.set(spokeMid, 0, (zHubFace + zLipFace) * 0.5 - 0.006);
    sp.rotation.y = spokeTiltY; sp.castShadow = true;
    arm.add(sp); wheelAssembly.add(arm);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.007, 0.042, 20), cfg.rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zHubFace - 0.006;
  wheelAssembly.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 16), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zHubFace + 0.014;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6); lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * 0.040, Math.sin(a) * 0.040, zHubFace + 0.015);
    wheelAssembly.add(lug);
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 1993 MAZDA RX-7 TYPE R (FD3S) BUILDER v2
// =========================================================================
function buildRX7FD3S() {
  const state = {
    paintHex: CAR_SPECS.colors.compYellowHex,
    isRedSuns: true,
    carbonHood: false,
    platesOn: true,
    spoiler: 'spec99',
    popUpTarget: 0.0,
    popUpCurrent: 0.0,
    headlights: false,
    brakes: false
  };

  const tex = createFD3STextures();
  const root = new THREE.Group();
  root.name = 'Mazda_RX7_FD3S_v2';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodyPaint:  new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.paintHex), roughness: 0.16, metalness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 }),
    bodyDouble: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.paintHex), roughness: 0.16, metalness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05, side: THREE.DoubleSide }),
    hoodCenter: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.paintHex), roughness: 0.16, metalness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 }),
    popUpLid:   new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.paintHex), roughness: 0.16, metalness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 }),
    carbon:     new THREE.MeshPhysicalMaterial({ map: tex.carbonTex, roughness: 0.28, metalness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.10 }),
    trim:       new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.64, metalness: 0.14 }),
    trimDouble: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.64, metalness: 0.14, side: THREE.DoubleSide }),
    well:       new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    te37Bronze:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.te37Bronze,   metalness: 0.66, roughness: 0.28 }),
    oemSilver:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.oemSilver,    metalness: 0.72, roughness: 0.24 }),
    te37Gunmetal: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.te37Gunmetal, metalness: 0.58, roughness: 0.30 }),
    alloy:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.88, roughness: 0.22 }),
    exhaustTi:  new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.exhaustTi, metalness: 0.90, roughness: 0.20 }),
    exhaustBurn:new THREE.MeshStandardMaterial({ color: 0x5c6f96, metalness: 0.92, roughness: 0.18 }),
    caliper:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperRed, metalness: 0.34, roughness: 0.32 }),
    chrome:     new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    frontMouth: new THREE.MeshStandardMaterial({ map: tex.frontMouthTex, roughness: 0.44, metalness: 0.46, side: THREE.DoubleSide }),
    oilDuct:    new THREE.MeshStandardMaterial({ map: tex.oilDuctTex, roughness: 0.56, metalness: 0.38, side: THREE.DoubleSide }),
    comboL:     new THREE.MeshPhysicalMaterial({ map: tex.comboL, emissive: 0xffa500, emissiveMap: tex.comboL, emissiveIntensity: 0.35, roughness: 0.12, clearcoat: 1.0, side: THREE.DoubleSide }),
    comboR:     new THREE.MeshPhysicalMaterial({ map: tex.comboR, emissive: 0xffa500, emissiveMap: tex.comboR, emissiveIntensity: 0.35, roughness: 0.12, clearcoat: 1.0, side: THREE.DoubleSide }),
    koitoLens:  new THREE.MeshStandardMaterial({ map: tex.koitoLensTex, color: 0xffffff, emissive: 0xfff3d4, emissiveIntensity: 0.0, roughness: 0.12 }),
    tailBar:    new THREE.MeshPhysicalMaterial({
      map: tex.tailLit, transparent: true, alphaTest: 0.12,
      emissive: 0xff2222, emissiveMap: tex.tailLit, emissiveIntensity: 1.35,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2
    }),
    bumperRevLamp: new THREE.MeshPhysicalMaterial({
      map: tex.bumperRevLampTex, transparent: true, alphaTest: 0.15,
      roughness: 0.14, clearcoat: 0.9, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2
    }),
    mazdaBadge: new THREE.MeshStandardMaterial({
      map: tex.mazdaBadgeTex, transparent: true, alphaTest: 0.15,
      metalness: 0.85, roughness: 0.18, polygonOffset: true, polygonOffsetFactor: -3
    }),
    rx7Badge: new THREE.MeshStandardMaterial({
      map: tex.rx7RearBadgeTex, transparent: true, depthWrite: false,
      metalness: 0.72, roughness: 0.24, polygonOffset: true, polygonOffsetFactor: -4
    }),
    redSuns: new THREE.MeshStandardMaterial({
      map: tex.redSunsTex, transparent: true, depthWrite: false,
      roughness: 0.30, polygonOffset: true, polygonOffsetFactor: -4
    }),
    plate: new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x0e1826, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.50, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip: new THREE.MeshStandardMaterial({ map: tex.sunstripTex, roughness: 0.24 }),
    seatDark: new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.88 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x161a21, roughness: 0.88 })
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
  // A. CURVY SEALED 1993 FD3S PARAMETRIC PROFILES (ZERO-GAP SHARED GRIDS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -1.890;
  const zFrontCorner =  1.840;
  const sillY = 0.145;
  const archHalfSpan = 0.350;
  const archCircleR  = 0.340;
  const archBlendD   = 0.332;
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

  // Voluptuous Sinuous 1993 FD3S Beltline sloping organically into broad muscular rear haunches
  // and a sleek, wide, smoothly curved front nose!
  const beltPts = [
    [zRearCorner,  0.784], // Broad, full FD3S rear deck corner
    [-1.720,       0.836],
    [-1.460,       0.864],
    [-1.180,       0.874], // Muscular rounded rear haunch crest
    [-0.760,       0.824],
    [-0.300,       0.794],
    [ 0.250,       0.790],
    [ 0.560,       0.794], // Windscreen cowl
    [ 0.940,       0.782],
    [ 1.225,       0.774], // Full rounded front fender peak
    [ 1.540,       0.712],
    [ 1.720,       0.630],
    [zFrontCorner, 0.542]  // Smooth rounded FD3S nose corner (matches image_03015a!)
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
      return sillY + 0.008 * t;
    }
    // Raised lower rear valance clearance (outer cheeks sit cleanly behind tires, center arches +95mm over diffuser!)
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.088 * Math.pow(t, 1.15);
    }
    return sillY;
  }

  // Voluptuous Coke-Bottle Waist (0.810m) -> Wide Muscular Front (0.884m -> 0.818m) & Broad Planted Rear Hips (0.892m -> 0.832m)!
  function getSideX(z, y) {
    let hw = 0.810;
    const dF = Math.abs(z - zFront);
    if (dF < 0.76) hw += 0.074 * Math.pow(Math.cos((dF / 0.76) * Math.PI * 0.5), 1.65);
    const dR = Math.abs(z - zRear);
    if (dR < 0.84) hw += 0.082 * Math.pow(Math.cos((dR / 0.84) * Math.PI * 0.5), 1.65);

    // Smooth organic front fender curve leading tangent into the wide rounded front bumper!
    if (z > 1.32) {
      const t = THREE.MathUtils.clamp((z - 1.32) / (zFrontCorner - 1.32), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.818, Math.pow(t, 1.55));
    }
    // Smooth organic rear fender curve leading tangent into the wide rounded rear bumper!
    if (z < -1.28) {
      const t = THREE.MathUtils.clamp((-1.28 - z) / (Math.abs(zRearCorner) - 1.28), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.832, Math.pow(t, 1.55));
    }

    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    const rearBroad  = THREE.MathUtils.smoothstep(-z, 0.95, 1.80);
    const frontBroad = THREE.MathUtils.smoothstep( z, 1.05, 1.80);
    const endBroad   = Math.max(rearBroad, frontBroad * 0.88);
    const topScale = THREE.MathUtils.lerp(0.890, 0.942, endBroad);
    const botScale = THREE.MathUtils.lerp(0.900, 0.948, endBroad);
    const scale = hFrac < 0.24
      ? THREE.MathUtils.lerp(botScale, 0.996, Math.sin((hFrac / 0.24) * Math.PI * 0.5))
      : hFrac < 0.62
        ? THREE.MathUtils.lerp(0.996, 1.000, Math.sin(((hFrac - 0.24) / 0.38) * Math.PI * 0.5))
        : THREE.MathUtils.lerp(1.000, topScale, Math.pow((hFrac - 0.62) / 0.38, 1.35));

    // Signature subtle FD3S front-fender extractor cove behind front arch
    let cove = 0;
    if (z > 0.50 && z < 0.86 && hFrac > 0.16 && hFrac < 0.66) {
      cove = 0.020 * Math.sin(((z - 0.50) / 0.36) * Math.PI) * Math.sin(((hFrac - 0.16) / 0.50) * Math.PI);
    }
    return hw * scale - cove;
  }

  // High-density shared grids with extra corner stations (±0.985, ±0.96, ±0.92) for silky rounded corners & 0.000mm seams!
  const sideYFracs = [0.00, 0.08, 0.18, 0.30, 0.42, 0.48, 0.60, 0.72, 0.84, 0.93, 1.00];
  const sFrontGrid = [-1.00, -0.985, -0.96, -0.92, -0.88, -0.82, -0.74, -0.62, -0.56, -0.50, -0.34, -0.17, 0.0, 0.17, 0.34, 0.50, 0.56, 0.62, 0.74, 0.82, 0.88, 0.92, 0.96, 0.985, 1.00];
  const sRearGrid  = [-1.00, -0.98, -0.94, -0.88, -0.80, -0.70, -0.61, -0.46, -0.32, -0.24, -0.12, 0.0, 0.12, 0.24, 0.32, 0.46, 0.61, 0.70, 0.80, 0.88, 0.94, 0.98, 1.00];

  const FRONT_TOP_CROWN = 0.036;
  const REAR_TOP_CROWN  = 0.048;

  // Tangent-Continuous Rounded FD3S Front Nose (dx/dz = 0 at |s|=1 -> silky rounded corners & ZERO seam gap!)
  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.258 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.55)), 0.52);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    const zSlope = (0.042 * Math.sin(vFrac * Math.PI * 0.84) - 0.044 * Math.pow(vFrac, 2.0)) * Math.pow(edgeFade, 0.55);
    const z = zFrontCorner + bow + zSlope;
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 1.8);
    return [x, y, z];
  }

  // Tangent-Continuous Rounded FD3S Boat-Tail Rear End (0.000mm gap to rear fender side skins!)
  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.205 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.55)), 0.52);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    let zProf;
    if (vFrac < 0.48) {
      zProf = -0.062 * Math.sin((vFrac / 0.48) * Math.PI * 0.86) - 0.010;
    } else if (vFrac < 0.60) {
      const tS = (vFrac - 0.48) / 0.12;
      zProf = THREE.MathUtils.lerp(-0.040, 0.008, tS * tS * (3 - 2 * tS));
    } else {
      const tU = (vFrac - 0.60) / 0.40;
      zProf = THREE.MathUtils.lerp(0.008, 0.036, Math.pow(tU, 1.35));
    }
    const z = zRearCorner - bow + zProf * Math.pow(edgeFade, 0.55);
    const archLift = 0.095 * Math.pow(Math.max(0, 1 - Math.pow(absS / 0.88, 2.4)), 0.82) * Math.pow(1 - vFrac, 1.55);
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 1.8) + archLift;
    return [x, y, z];
  }

  // Unified Top Deck / Clamshell Bonnet / Boat-Tail Rear Deck Evaluator (0.000mm edge clamp!)
  function evalTopDeckPoint(z, s) {
    const absS = Math.abs(s);
    const s2 = s * s;
    const edgeClamp = Math.max(0, 1 - s2);
    const yEdge = getBeltY(z);
    const hwEdge = getSideX(z, yEdge);
    const x = s * hwEdge;
    let y = yEdge;
    let zOut = z;

    if (z >= 0.56) {
      const tF = THREE.MathUtils.clamp((z - 0.56) / (zFrontCorner - 0.56), 0, 1);
      const zFade = Math.sin(tF * Math.PI);
      let dy = THREE.MathUtils.lerp(0.028, FRONT_TOP_CROWN, tF) * edgeClamp;
      // Smooth organic FD3S front fender barrel swell
      dy += 0.024 * zFade * Math.pow(edgeClamp, 0.62) * Math.exp(-Math.pow((absS - 0.66) / 0.24, 2));
      y += dy;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 1.90);
    } else if (z <= -1.615) {
      const tR = THREE.MathUtils.clamp((-1.615 - z) / (Math.abs(zRearCorner) - 1.615), 0, 1);
      const zFadeR = Math.sin(tR * Math.PI);
      let dy = THREE.MathUtils.lerp(0.036, REAR_TOP_CROWN, tR) * edgeClamp;
      // Subtle sculpted rear trunk ducktail swell above arched taillight bridge
      dy += 0.016 * zFadeR * edgeClamp;
      y += dy;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.80);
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
        if (flipBackUV) bIdx.push(a, d, b, b, d, c);
        else bIdx.push(a, b, d, b, c, d);
      }
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
    bg.setAttribute('uv', new THREE.Float32BufferAttribute(bUvs, 2));
    bg.setIndex(bIdx); bg.computeVertexNormals();
    addMesh(chassisGroup, bg, backMat, [0, 0, 0], [0, 0, 0], false);
  }

  // -----------------------------------------------------------------------
  // B. WATERTIGHT COKE-BOTTLE SIDE SKINS, BONNET W/ POP-UPS, FRONT & REAR
  // -----------------------------------------------------------------------
  const popZBack  = 1.440;
  const popZFront = 1.720;
  const popSIn    = 0.500;
  const popSOut   = 0.880;

  // Exact Shared Cowl & Rear-Hatch Boundary Curves (used identically by Bonnet, Rear Deck & Greenhouse -> 0.000mm gaps!)
  const S_COWL_EDGE  = 0.880;
  const S_HATCH_EDGE = 0.610;
  const getCowlZ = (s) => {
    const u = Math.min(1, Math.abs(s) / S_COWL_EDGE);
    return 0.560 + 0.056 * (1 - u * u);
  };
  const getHatchBaseZ = (s) => {
    const u = Math.min(1, Math.abs(s) / S_HATCH_EDGE);
    return -1.615 - 0.048 * (1 - u * u);
  };

  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.82, -1.72, -1.615, -1.46, -0.980, -0.84, -0.62, -0.34, -0.02, 0.28, 0.56,
    0.72, 0.86, 1.06, 1.225, 1.36, 1.440, 1.580, 1.720, 1.78, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Coke-Bottle Widebody Side Skins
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

  // 2. Sculpted Bonnet (Terminates 0.000mm flush at curved cowlCurve & side shoulders — ZERO gaps!)
  //    + Rear Hatch Deck (Starts 0.000mm flush at curved rearDeckCurve & side shoulders — ZERO gaps!)
  (function buildBonnetAndTopDecks() {
    const zHood = zStations.filter((z) => z >= 0.559);
    const nS = sFrontGrid.length;
    const pos = [], uvs = [], hoodIdx = [], fenderIdx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.56) / (zFrontCorner - 0.56), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        let zEval = z;
        if (z < 1.225) {
          const tWarp = THREE.MathUtils.clamp((z - 0.560) / (1.225 - 0.560), 0, 1);
          zEval = THREE.MathUtils.lerp(getCowlZ(s), 1.225, tWarp);
        }
        const p = evalTopDeckPoint(zEval, s);
        pos.push(p[0], p[1], p[2]);
        uvs.push((s + 1) * 0.5, 1 - v);
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const inPopZ = zMid > popZBack + 0.002 && zMid < popZFront - 0.002;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        if (inPopZ && absS > popSIn + 0.002 && absS < popSOut - 0.002) continue;
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        const inHoodSpan = zMid < popZFront - 0.002 && (zMid < popZBack + 0.002 ? absS < 0.879 : absS < 0.499);
        if (inHoodSpan) hoodIdx.push(a, d, b, b, d, c);
        else fenderIdx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(hoodIdx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodCenter);

    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    fGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    fGeo.setIndex(fenderIdx); fGeo.computeVertexNormals();
    addMesh(chassisGroup, fGeo, mats.bodyPaint);

    // Deep -180mm Recessed Pop-Up Headlight Bays (zero clipping!)
    const zPopList = zHood.filter((z) => z >= popZBack - 0.001 && z <= popZFront + 0.001);
    [-1, 1].forEach((side) => {
      const sPopList = sFrontGrid.filter((s) => (side > 0 ? (s >= popSIn - 0.001 && s <= popSOut + 0.001) : (s <= -popSIn + 0.001 && s >= -popSOut - 0.001)));
      buildCutoutTunnel(
        sPopList.map((s) => evalTopDeckPoint(popZBack, s)),
        sPopList.map((s) => evalTopDeckPoint(popZFront, s)),
        zPopList.map((z) => evalTopDeckPoint(z, sPopList[0])),
        zPopList.map((z) => evalTopDeckPoint(z, sPopList[sPopList.length - 1])),
        [0, -0.180, 0], mats.well, mats.well, [1, 1]
      );
    });

    // Sealed Matte-Black Recessed Wiper Cowl Plenum Tray directly beneath windscreen base (ZERO gap!)
    const sCowlTray = sFrontGrid.filter((s) => Math.abs(s) <= 0.921);
    const cTrayPos = [], cTrayIdx = [];
    for (let is = 0; is < sCowlTray.length; is++) {
      const s = sCowlTray[is];
      const pFront = evalTopDeckPoint(getCowlZ(s) + 0.020, s);
      const pBack  = evalTopDeckPoint(getCowlZ(s) - 0.110, s);
      cTrayPos.push(pFront[0], pFront[1] - 0.006, pFront[2], pBack[0], pBack[1] - 0.026, pBack[2]);
    }
    for (let is = 0; is < sCowlTray.length - 1; is++) {
      const a = is * 2, b = a + 1, c = a + 3, d = a + 2;
      cTrayIdx.push(a, d, b, b, d, c);
    }
    const cTrayGeo = new THREE.BufferGeometry();
    cTrayGeo.setAttribute('position', new THREE.Float32BufferAttribute(cTrayPos, 3));
    cTrayGeo.setIndex(cTrayIdx); cTrayGeo.computeVertexNormals();
    addMesh(chassisGroup, cTrayGeo, mats.trimDouble, [0, 0, 0], [0, 0, 0], false);

    // Crisp Signature FD3S Clamshell Bonnet Shut-Lines (Matching image_03015a!)
    const sHoodFront = sFrontGrid.filter((s) => Math.abs(s) <= popSIn + 0.001);
    buildTrimTube(sHoodFront.map((s) => {
      const p = evalTopDeckPoint(popZFront, s);
      return new THREE.Vector3(p[0], p[1] + 0.0018, p[2]);
    }), 0.0024, mats.trim, false, 20);
    const zSeamList = [0.57, 0.78, 1.00, 1.225, 1.36, popZBack];
    [-1, 1].forEach((side) => {
      buildTrimTube(zSeamList.map((z) => {
        const p = evalTopDeckPoint(z, side * popSOut);
        return new THREE.Vector3(p[0], p[1] + 0.0018, p[2]);
      }), 0.0024, mats.trim, false, 18);
    });

    // Curved Boat-Tail Rear Deck matching getHatchBaseZ(s) bit-for-bit (0.000mm gap to hatch glass & side shoulders!)
    const zRearD = zStations.filter((z) => z <= -1.614);
    const nSR = sRearGrid.length, rPos = [], rIdx = [];
    for (let iz = 0; iz < zRearD.length; iz++) {
      const z = zRearD[iz];
      for (let is = 0; is < nSR; is++) {
        const s = sRearGrid[is];
        let zEval = z;
        if (z > -1.820) {
          const tWarp = THREE.MathUtils.clamp((-1.615 - z) / (-1.615 - (-1.820)), 0, 1);
          zEval = THREE.MathUtils.lerp(getHatchBaseZ(s), -1.820, tWarp);
        }
        const p = evalTopDeckPoint(zEval, s);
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
    addMesh(chassisGroup, rGeo, mats.bodyPaint);

    // Sealed Matte-Black Rear Hatch Seal Shelf directly beneath rearDeckCurve (ZERO light leak!)
    const sHatchShelf = sRearGrid.filter((s) => Math.abs(s) <= 0.701);
    const hsPos = [], hsIdx = [];
    for (let is = 0; is < sHatchShelf.length; is++) {
      const s = sHatchShelf[is];
      const pBack  = evalTopDeckPoint(getHatchBaseZ(s) - 0.020, s);
      const pFront = evalTopDeckPoint(getHatchBaseZ(s) + 0.140, s);
      hsPos.push(pBack[0], pBack[1] - 0.006, pBack[2], pFront[0], pFront[1] - 0.032, pFront[2]);
    }
    for (let is = 0; is < sHatchShelf.length - 1; is++) {
      const a = is * 2, b = a + 1, c = a + 3, d = a + 2;
      hsIdx.push(a, b, d, b, c, d);
    }
    const hsGeo = new THREE.BufferGeometry();
    hsGeo.setAttribute('position', new THREE.Float32BufferAttribute(hsPos, 3));
    hsGeo.setIndex(hsIdx); hsGeo.computeVertexNormals();
    addMesh(chassisGroup, hsGeo, mats.trimDouble, [0, 0, 0], [0, 0, 0], false);

    // Side Shoulder Strips extending cleanly past window/C-pillar bases (ZERO seam gaps!)
    const zSh = zStations.filter((z) => z >= -1.616 && z <= 0.561);
    const nB = 5;
    [-1, 1].forEach((side) => {
      const sPos = [], sIdx = [];
      for (let iz = 0; iz < zSh.length; iz++) {
        const z = zSh[iz];
        const sInner = z >= -0.980
          ? 0.840
          : THREE.MathUtils.lerp(0.840, 0.560, THREE.MathUtils.clamp((-0.980 - z) / (-0.980 - (-1.615)), 0, 1));
        for (let ib = 0; ib < nB; ib++) {
          const sFrac = THREE.MathUtils.lerp(sInner, 1.00, ib / (nB - 1));
          const p = evalTopDeckPoint(z, side * sFrac);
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

  // 3. WIDE ROUNDED FD3S FRONT FASCIA: RECESSED SMILING RADIATOR MOUTH,
  //    OUTBOARD OIL DUCTS, PILL COMBO LAMPS, MAZDA BADGE & R1 CHIN SPLITTER!
  (function buildFrontFasciaFD3S() {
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
        // (1) Wide Smiling FD3S Radiator Mouth: |s| < 0.50, f in (0.08..0.42)
        if (absS < 0.499 && fMid > 0.081 && fMid < 0.419) continue;
        // (2) Compact Outboard Oil-Cooler Ducts: |s| in (0.62..0.88), f in (0.08..0.30)
        if (absS > 0.621 && absS < 0.879 && fMid > 0.081 && fMid < 0.299) continue;
        // (3) Recessed Pill Combo Turn/Position Lamps: |s| in (0.56..0.88), f in (0.48..0.60)
        if (absS > 0.561 && absS < 0.879 && fMid > 0.481 && fMid < 0.599) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    // (a) Recessed Smiling Radiator Mouth
    const sMouth = sFrontGrid.filter((s) => Math.abs(s) <= 0.501);
    const yMouth = yGrid.slice(1, 5); // fracs 0.08..0.42
    buildCutoutTunnel(
      sMouth.map((s) => getFrontFacePoint(s, yMouth[0])),
      sMouth.map((s) => getFrontFacePoint(s, yMouth[yMouth.length - 1])),
      yMouth.map((y) => getFrontFacePoint(-0.50, y)),
      yMouth.map((y) => getFrontFacePoint( 0.50, y)),
      [0, 0, -0.082], mats.bodyDouble, mats.frontMouth, [1, 1], false
    );

    // (b) Recessed Outboard Oil-Cooler Ducts & Slim Pill Combo Turn/Position Lamps
    const yOil = yGrid.slice(1, 4);   // fracs 0.08..0.30
    const yCombo = yGrid.slice(5, 7); // fracs 0.48..0.60
    [-1, 1].forEach((side) => {
      const sOil = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.619 && s <= 0.881) : (s <= -0.619 && s >= -0.881)));
      buildCutoutTunnel(
        sOil.map((s) => getFrontFacePoint(s, yOil[0])),
        sOil.map((s) => getFrontFacePoint(s, yOil[yOil.length - 1])),
        yOil.map((y) => getFrontFacePoint(sOil[0], y)),
        yOil.map((y) => getFrontFacePoint(sOil[sOil.length - 1], y)),
        [0, 0, -0.056], mats.trimDouble, mats.oilDuct, [1, 1], false
      );

      const sCom = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.559 && s <= 0.881) : (s <= -0.559 && s >= -0.881)));
      buildCutoutTunnel(
        sCom.map((s) => getFrontFacePoint(s, yCombo[0])),
        sCom.map((s) => getFrontFacePoint(s, yCombo[yCombo.length - 1])),
        yCombo.map((y) => getFrontFacePoint(sCom[0], y)),
        yCombo.map((y) => getFrontFacePoint(sCom[sCom.length - 1], y)),
        [0, 0, -0.018], mats.trimDouble, side > 0 ? mats.comboL : mats.comboR, [1, 1], false
      );
    });

    // Centered Mazda Nose Emblem sitting cleanly on the smooth curved nose just ahead of hood line!
    const pBadge = evalTopDeckPoint(1.80, 0);
    addMesh(chassisGroup, new THREE.PlaneGeometry(0.084, 0.066), mats.mazdaBadge, [0, pBadge[1] + 0.008, pBadge[2] + 0.012], [-1.05, 0, 0], false);

    // Closed Matte-Black R1 Front Chin Splitter Lip hugging the wide rounded FD3S front bumper!
    const seg = 32, lPos = [], lIdx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const pN = getFrontFacePoint(s, yBot);
      const x = pN[0] * 1.012;
      const zF = pN[2] + 0.038 * (1 - 0.25 * s * s);
      const zB = Math.max(zFront + archHalfSpan + 0.015, pN[2] - 0.24);
      lPos.push(x, 0.122, zB, x, 0.122, zF, x, 0.152, zF, x, 0.175, zB);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      lIdx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 3, b + 3, a, b + 3, b, a);
    }
    lIdx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    lIdx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lPos, 3));
    lg.setIndex(lIdx); lg.computeVertexNormals();
    addMesh(chassisGroup, lg, mats.trim);
  })();

  // 4. PHOTO-MATCHED BROAD CURVED FD3S REAR FASCIA (image_021fc4.jpg!):
  //    Arched Smoked Bridge Taillights, Unobstructed RX-7 Badge, Twin Bumper Lamps,
  //    Recessed Plate Pocket, 4-Strake Diffuser & Single Angled Titanium Cannon!
  (function buildRearFasciaFD3S() {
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
        // Cut open recessed center license-plate pocket: |s| < 0.24, f in (0.08..0.42)
        if (absS < 0.239 && fMid > 0.081 && fMid < 0.419) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyPaint);

    // Helper for conformed curved rear-panel overlays (zero z-fighting!)
    function buildRearOverlay(sMin, sMax, yMin, yMax, zPush, mat, segX = 20, segY = 4, renderOrder = 0) {
      const oPos = [], oUvs = [], oIdx = [];
      for (let iy = 0; iy <= segY; iy++) {
        const v = iy / segY, y = THREE.MathUtils.lerp(yMin, yMax, v);
        for (let ix = 0; ix <= segX; ix++) {
          const u = ix / segX, s = THREE.MathUtils.lerp(sMin, sMax, u);
          const p = getRearFacePoint(s, y);
          oPos.push(p[0], p[1], p[2] - zPush);
          oUvs.push(1 - u, v);
        }
      }
      const st = segX + 1;
      for (let iy = 0; iy < segY; iy++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = iy * st + ix, b = a + 1, d = (iy + 1) * st + ix, c = d + 1;
          oIdx.push(a, d, b, b, d, c);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(oPos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(oUvs, 2));
      g.setIndex(oIdx); g.computeVertexNormals();
      const m = addMesh(chassisGroup, g, mat, [0, 0, 0], [0, 0, 0], false);
      if (renderOrder) m.renderOrder = renderOrder;
      return m;
    }

    // (a) Photo-Matched Arched Smoked Bridge Taillight Mask spanning full rear rump width!
    buildRearOverlay(-0.96, 0.96, yGrid[6] - 0.010, yGrid[9] + 0.018, 0.012, mats.tailBar, 28, 6, 2);

    // (b) Centered Chrome Mazda Emblem, Round Black Trunk Keyhole & Unobstructed High-Contrast "RX-7" Script!
    const yEmb = THREE.MathUtils.lerp(yGrid[6], yGrid[7], 0.56);
    buildRearOverlay(-0.070, 0.070, yEmb - 0.032, yEmb + 0.032, 0.015, mats.mazdaBadge, 6, 2, 3);
    const pKey = getRearFacePoint(0, yEmb - 0.056);
    const keyCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.010, 10), mats.trim);
    keyCyl.rotation.x = Math.PI / 2; keyCyl.position.set(0, pKey[1], pKey[2] - 0.008);
    chassisGroup.add(keyCyl);

    // Placed cleanly in the open painted trunk area to the right (-X) below the black bridge!
    buildRearOverlay(-0.42, -0.18, yGrid[6] - 0.012, yGrid[6] + 0.044, 0.019, mats.rx7Badge, 8, 2, 4);

    // (c) Twin Slim Pill-Shaped Lower Bumper Reverse / Reflector Lamps flanking the plate pocket!
    buildRearOverlay( 0.54,  0.84, yGrid[3] - 0.012, yGrid[3] + 0.034, 0.011, mats.bumperRevLamp, 8, 2, 2);
    buildRearOverlay(-0.84, -0.54, yGrid[3] - 0.012, yGrid[3] + 0.034, 0.011, mats.bumperRevLamp, 8, 2, 2);

    // (d) Recessed Center Rear License-Plate Pocket
    const sPl = sRearGrid.filter((s) => Math.abs(s) <= 0.241);
    const yPl = yGrid.slice(1, 5); // fracs 0.08..0.42
    buildCutoutTunnel(
      sPl.map((s) => getRearFacePoint(s, yPl[0])),
      sPl.map((s) => getRearFacePoint(s, yPl[yPl.length - 1])),
      yPl.map((y) => getRearFacePoint(-0.24, y)),
      yPl.map((y) => getRearFacePoint( 0.24, y)),
      [0, 0, +0.056], mats.bodyDouble, mats.trimDouble, [1, 1], true
    );

    // (e) Sealed Arched 4-Strake Matte-Black Rear Diffuser & Single Large Angled Titanium Exhaust Cannon (-X Right!)
    const sDiffList = sRearGrid.filter((s) => Math.abs(s) <= 0.881);
    const dPos = [], dIdx = [];
    for (let i = 0; i < sDiffList.length; i++) {
      const pRear = getRearFacePoint(sDiffList[i], yBot);
      dPos.push(pRear[0], pRear[1], pRear[2], pRear[0], sillY + 0.014, zRearCorner + 0.34);
    }
    for (let i = 0; i < sDiffList.length - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 3, d = a + 2;
      dIdx.push(a, d, b, b, d, c);
    }
    const diffGeo = new THREE.BufferGeometry();
    diffGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
    diffGeo.setIndex(dIdx); diffGeo.computeVertexNormals();
    addMesh(chassisGroup, diffGeo, mats.trimDouble, [0, 0, 0], [0, 0, 0], false);

    [-0.48, -0.18, 0.18, 0.48].forEach((sFin) => {
      const pF = getRearFacePoint(sFin, yBot);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.018, 0.115, 0.28), mats.trim, [pF[0], pF[1] - 0.052, pF[2] + 0.16], [-0.14, 0, 0]);
    });

    // Single large angled titanium exhaust cannon on the right (-X side, matching image_021fc4.jpg!)
    const pEx = getRearFacePoint(-0.62, yBot);
    const exGrp = new THREE.Group();
    exGrp.position.set(pEx[0], pEx[1] - 0.058, pEx[2] + 0.055);
    exGrp.rotation.set(0.06, -0.10, 0);
    chassisGroup.add(exGrp);
    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.24, 18), mats.exhaustTi);
    muffler.rotation.x = Math.PI / 2; muffler.position.z = 0.12; exGrp.add(muffler);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.056, 0.14, 20), mats.exhaustBurn);
    tip.rotation.x = Math.PI / 2; tip.position.z = -0.03; exGrp.add(tip);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.03, 18), mats.well);
    bore.rotation.x = Math.PI / 2; bore.position.z = -0.095; exGrp.add(bore);
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.445;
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

    // Seal outer rear bumper cheeks underneath from zRearCorner to curved rear bumper lip (ZERO rear under-gap!)
    const yBotR = getBottomY(zRearCorner);
    [-1, 1].forEach((side) => {
      const sCheek = sRearGrid.filter((s) => (side > 0 ? s >= 0.879 : s <= -0.879));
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
  // C. SMOOTH NON-WAVY FD3S FASTBACK GREENHOUSE & SEAMLESS C-PILLAR SAILS
  // -----------------------------------------------------------------------
  const N_LAT = 24;
  const S_HATCH_TOP = 0.78;

  function evalRoofPoint(zBase, hw, yEdge, crown, zBow, s, bubbleScale = 0.20) {
    const s2 = s * s;
    const edgeFade = Math.max(0, 1 - s2);
    // Silky smooth arched FD3S roof contour (no wavy distortion!)
    const subtleArch = 0.004 * bubbleScale * edgeFade;
    const x = s * hw;
    const y = yEdge + crown * edgeFade + subtleArch;
    const z = zBase + zBow * edgeFade;
    return new THREE.Vector3(x, y, z);
  }

  const makeRoofCrossCurve = (zBase, hw, yEdge, crown, zBow = 0, bubbleScale = 0.20) =>
    Array.from({ length: N_LAT + 1 }, (_, j) => evalRoofPoint(zBase, hw, yEdge, crown, zBow, (j / N_LAT) * 2 - 1, bubbleScale));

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
    const sDeck = s * S_COWL_EDGE;
    const p = evalTopDeckPoint(getCowlZ(sDeck), sDeck);
    return new THREE.Vector3(p[0], p[1] - 0.012, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(-0.045, 0.516, 1.180, 0.044, 0.046, 0.20);
  const roofCurves = [];
  const nRoofSegs = 8;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(-0.045, -0.780, t),
      THREE.MathUtils.lerp(0.516, 0.486, t) + 0.008 * arch,
      THREE.MathUtils.lerp(1.180, 1.168, t) + 0.014 * arch,
      0.044 + 0.004 * arch,
      THREE.MathUtils.lerp(0.046, -0.028, t),
      0.20
    ));
  }

  function evalWsRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    c.forEach((pt) => { pt.y += 0.012 * Math.sin(t * Math.PI); pt.z += 0.014 * Math.sin(t * Math.PI); });
    return c;
  }
  const wsCurves = Array.from({ length: 6 }, (_, i) => evalWsRow((i / 5) * 0.86));
  const wsSunMid = evalWsRow(0.93);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWsRow(0.028);

  // Compact Inset Rear Hatch Glass sampled directly on the roof rear edge (0.000mm step!)
  const rwTopGlassCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = ((j / N_LAT) * 2 - 1) * S_HATCH_TOP;
    return evalRoofPoint(-0.780, 0.486, 1.168, 0.044, -0.028, s, 0.20);
  });
  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const sDeck = s * S_HATCH_EDGE;
    const p = evalTopDeckPoint(getHatchBaseZ(sDeck), sDeck);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  const nHatchRows = 8;
  const rwCurves = Array.from({ length: nHatchRows + 1 }, (_, i) => {
    const t = i / nHatchRows;
    const c = lerpCurve(rwTopGlassCurve, rearDeckCurve, t);
    c.forEach((pt) => {
      pt.y += 0.024 * Math.sin(t * Math.PI);
      pt.z -= 0.010 * Math.sin(t * Math.PI);
    });
    return c;
  });

  loftCurves(wsCurves, mats.glass, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true);
  loftCurves(roofCurves, mats.bodyPaint, true);
  loftCurves(rwCurves, mats.glass, false);

  // Slim, Flush Black Weatherstrip Seals Hugging Exact Glass Perimeters (zero light leaks!)
  buildTrimTube(cowlSealRow, 0.0085, mats.trim, false, 32);
  buildTrimTube(wsTopCurve, 0.0070, mats.trim, false, 32);
  buildTrimTube(rwTopGlassCurve, 0.0070, mats.trim, false, 32);
  buildTrimTube(rwCurves[nHatchRows].map((p) => new THREE.Vector3(p.x, p.y + 0.009, p.z)), 0.0085, mats.trim, false, 32);

  // Twin RHD Windscreen Wipers
  [-0.20, 0.22].forEach((wx) => {
    makeStrut(new THREE.Vector3(wx, 0.806, 0.600), new THREE.Vector3(wx - 0.34, 0.892, 0.440), 0.0045, 0.0045, mats.trim);
  });

  // Teardrop FD3S Side Windows + Continuous Shared-Edge Roof-to-C-Pillar Sails (ZERO Kinks or Gaps!)
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = S_COWL_EDGE) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.012, p[2]);
    };

    const topPts = [...wsAllCurves.map((c) => c[ei].clone()), ...roofCurves.slice(1).map((c) => c[ei].clone())];
    const nU = topPts.length;
    const cFrontTop = roofCurves[nRoofSegs][ei].clone();
    const cFrontBot = beltAt(-0.980, S_COWL_EDGE);
    const nV = nHatchRows;
    const cFrontBezier = new THREE.CubicBezierCurve3(
      cFrontBot,
      new THREE.Vector3(cFrontBot.x + side * 0.012, cFrontBot.y + 0.095, cFrontBot.z - 0.036),
      new THREE.Vector3(cFrontTop.x + side * 0.010, cFrontTop.y - 0.085, cFrontTop.z - 0.044),
      cFrontTop
    );
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => cFrontBezier.getPoint(iv / nV));

    const botPts = topPts.map((pt, iu) => {
      if (iu === 0) return pt.clone();
      if (iu === nU - 1) return cFrontBot.clone();
      return beltAt(THREE.MathUtils.lerp(topPts[0].z, cFrontBot.z, iu / (nU - 1)), S_COWL_EDGE);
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

    // Slim flush B-pillar divider tucked inside door glass
    makeStrut(beltAt(-0.460, S_COWL_EDGE), roofCurves[4][ei].clone(), 0.0095, 0.009, mats.trim);

    // Seamless Painted C-Pillar Sail stitched bit-for-bit to roof, side glass & rear hatch glass!
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse();
    const nJ = 6, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        let p;
        if (iv === nV) {
          const sRoof = side * THREE.MathUtils.lerp(1.0, S_HATCH_TOP, w);
          p = evalRoofPoint(-0.780, 0.486, 1.168, 0.044, -0.028, sRoof, 0.20);
        } else if (iv === 0) {
          const zB = THREE.MathUtils.lerp(cFrontChain[0].z, cRearChain[0].z, w);
          const sB = THREE.MathUtils.lerp(S_COWL_EDGE, S_HATCH_EDGE, w);
          p = beltAt(zB, sB);
        } else {
          p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
          const bulge = Math.sin(w * Math.PI) * Math.sin(v * Math.PI);
          p.x += side * 0.012 * bulge;
          p.y += 0.006 * bulge;
        }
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

    // Single Smooth Continuous Painted A-Pillar -> Roof Cant-Rail -> C-Pillar Arch
    const cantPts = [
      ...wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.004, c[ei].y + 0.004, c[ei].z)),
      ...roofCurves.slice(1).map((c) => new THREE.Vector3(c[ei].x + side * 0.004, c[ei].y + 0.004, c[ei].z)),
      ...cFrontChain.slice(0, nV).reverse().map((p) => new THREE.Vector3(p.x + side * 0.004, p.y + 0.004, p.z))
    ];
    buildTrimTube(cantPts, 0.016, mats.bodyPaint, false, 48);

    // Flush non-clipping black glass perimeter seals centered on exact glass boundaries
    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.0075, mats.trim, false, 24);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x - side * 0.002, p.y + 0.011, p.z)), 0.0072, mats.trim, false, 28);
    buildTrimTube(cFrontChain.map((p) => new THREE.Vector3(p.x - side * 0.002, p.y, p.z)), 0.0068, mats.trim, false, 18);
    buildTrimTube(cRearChain.map((p) => new THREE.Vector3(p.x, p.y + 0.003, p.z)), 0.0072, mats.trim, false, 24);
  });

  // -----------------------------------------------------------------------
  // D. WATERTIGHT RHD FD3S WRAP-AROUND COCKPIT (ZERO SKY/FLOOR LIGHT LEAKS!)
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.32, 0.04, 1.88), mats.interiorDark, [0, 0.20, -0.42], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.22, 0.22, 1.56), mats.interiorDark, [0, 0.30, -0.32], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.36, 0.56, 0.04), mats.well, [0, 0.48, 0.54], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.50, 0.04), mats.well, [0, 0.48, -1.62], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.26, 0.03, 0.78), mats.interiorDark, [0, 0.72, -1.26], [0, 0, 0], false);
  [-1, 1].forEach((side) => {
    addMesh(chassisGroup, new THREE.BoxGeometry(0.04, 0.54, 1.88), mats.interiorDark, [side * 0.68, 0.48, -0.42], [0, 0, 0], false);
  });
  addMesh(chassisGroup, new THREE.BoxGeometry(1.28, 0.18, 0.30), mats.trim, [0, 0.65, 0.34], [0, 0, 0], false);

  // RHD Driver Instrument Binnacle & Steering Wheel (-X side!)
  addMesh(chassisGroup, new THREE.BoxGeometry(0.36, 0.10, 0.18), mats.trim, [-0.29, 0.76, 0.28], [0, 0, 0], false);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.015, 10, 18), mats.trim);
  steerWheel.position.set(-0.29, 0.69, 0.05); steerWheel.rotation.x = 0.22;
  chassisGroup.add(steerWheel);
  [-0.29, 0.29].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.23, -0.34);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.08, 0.44), mats.seatDark, [0, 0.05, 0.04], [0, 0, 0], false);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.60, 0.08), mats.seatDark, [0, 0.35, -0.16], [-0.22, 0, 0], false);
    chassisGroup.add(sg);
  });

  // -----------------------------------------------------------------------
  // E. ZERO-CLIPPING POP-UPS, MIRRORS, REBUILT 3D CAMBERED WINGS, DECALS & PLATES
  // -----------------------------------------------------------------------
  const popUpPivots = [];
  const popOpenRad = 0.54;

  function buildMatchedPopUpLid(side, pHinge) {
    const segS = 6, segZ = 6, padS = 0.006, padZ = 0.005, thick = 0.009;
    const pos = [], uvs = [], idx = [];
    const stride = segS + 1, gridCount = (segZ + 1) * stride;

    for (let pass = 0; pass < 2; pass++) {
      const yOff = pass === 0 ? 0.001 : -thick;
      for (let iz = 0; iz <= segZ; iz++) {
        const v = iz / segZ, zW = THREE.MathUtils.lerp(popZBack + padZ, popZFront - padZ, v);
        for (let is = 0; is <= segS; is++) {
          const u = is / segS;
          const sVal = side > 0
            ? THREE.MathUtils.lerp(popSIn + padS, popSOut - padS, u)
            : THREE.MathUtils.lerp(-popSOut + padS, -popSIn - padS, u);
          const p = evalTopDeckPoint(zW, sVal);
          pos.push(p[0] - pHinge[0], p[1] + yOff - pHinge[1], p[2] - pHinge[2]);
          uvs.push(u, v);
        }
      }
    }
    for (let iz = 0; iz < segZ; iz++) {
      for (let is = 0; is < segS; is++) {
        const a = iz * stride + is, b = a + 1, c = (iz + 1) * stride + is + 1, d = (iz + 1) * stride + is;
        idx.push(a, d, b, b, d, c);
        const ab = gridCount + a, bb = gridCount + b, cb = gridCount + c, db = gridCount + d;
        idx.push(ab, bb, db, bb, cb, db);
      }
    }
    const stitch = (ring) => {
      for (let i = 0; i < ring.length - 1; i++) {
        const t0 = ring[i], t1 = ring[i + 1], b0 = gridCount + t0, b1 = gridCount + t1;
        idx.push(t0, t1, b0, t1, b1, b0);
      }
    };
    stitch(Array.from({ length: stride }, (_, ix) => ix));
    stitch(Array.from({ length: segZ + 1 }, (_, iz) => iz * stride + segS));
    stitch(Array.from({ length: stride }, (_, ix) => segZ * stride + (segS - ix)));
    stitch(Array.from({ length: segZ + 1 }, (_, iz) => (segZ - iz) * stride));

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  [-1, 1].forEach((side) => {
    const sMid = side * (popSIn + popSOut) * 0.5;
    const pHinge = evalTopDeckPoint(popZBack, sMid);
    const pFrontMid = evalTopDeckPoint(popZFront, sMid);
    const pFIn = evalTopDeckPoint(popZFront, side * popSIn);
    const pFOut = evalTopDeckPoint(popZFront, side * popSOut);
    const bayW = Math.abs(pFOut[0] - pFIn[0]);
    const dzFront = pFrontMid[2] - pHinge[2];
    const dyFront = pFrontMid[1] - pHinge[1];

    const pivot = new THREE.Group();
    pivot.name = `PopUpHeadlight_${side > 0 ? 'Left' : 'Right'}`;
    pivot.position.set(pHinge[0], pHinge[1], pHinge[2]);
    chassisGroup.add(pivot);
    popUpPivots.push(pivot);

    addMesh(pivot, buildMatchedPopUpLid(side, pHinge), mats.popUpLid);

    // Shallow Koito headlamp bucket strictly tucked below closed lid with 18mm clearance!
    const bW = bayW - 0.036, bH = 0.088, bD = 0.044;
    const bucket = new THREE.Group();
    bucket.position.set(0, dyFront - bH * 0.5 - 0.018, dzFront * 0.72);
    bucket.rotation.x = popOpenRad;
    pivot.add(bucket);
    addMesh(bucket, new THREE.BoxGeometry(bW, bH, bD), mats.trim);
    addMesh(bucket, new THREE.BoxGeometry(bW - 0.018, bH - 0.018, 0.008), mats.koitoLens, [0, 0, bD * 0.5 + 0.003], [0, 0, 0], false);

    // Sculpted Organic FD3S Tear-Drop Wing Mirrors
    const mir = new THREE.Group();
    const xMir = side * getSideX(0.32, 0.77);
    mir.position.set(xMir - side * 0.01, 0.78, 0.32);
    addMesh(mir, new THREE.BoxGeometry(0.085, 0.022, 0.042), mats.bodyPaint, [side * 0.042, 0.022, 0], [0, 0, side * 0.28]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.056, 16, 12), mats.bodyPaint, [side * 0.098, 0.048, -0.008]);
    cap.scale.set(1.28, 0.70, 0.88);
    chassisGroup.add(mir);
  });

  // Helper for True 3D Curved Cambered Wing Airfoils
  function buildCurvedWingAirfoil(parent, halfSpan, chord, thick, yBase, zBase, archY, zSweep, pitchRad, mat) {
    const seg = 24, pos = [], uvs = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, s = u * 2 - 1, arch = 1 - s * s;
      const x = s * halfSpan;
      const yc = yBase + archY * arch;
      const zc = zBase - zSweep * arch;
      const dyP = Math.sin(pitchRad) * chord * 0.5;
      const zF = zc + chord * 0.5, zB = zc - chord * 0.5;
      pos.push(
        x, yc - dyP + thick * 0.65, zF,
        x, yc + dyP + thick * 0.35, zB,
        x, yc + dyP - thick * 0.35, zB,
        x, yc - dyP - thick * 0.65, zF
      );
      uvs.push(u, 0, u, 1, u, 1, u, 0);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
      idx.push(a + 1, b + 1, a + 2, b + 1, b + 2, a + 2);
      idx.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
      idx.push(a + 3, b + 3, a, b + 3, b, a);
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return addMesh(parent, g, mat);
  }

  // 1. 1999-SPEC FD3S TYPE RS / SPIRIT R ADJUSTABLE WING (Wide Sculpted Pods + Curved Airfoil + Inner Struts)
  const wingSpec99 = new THREE.Group();
  wingSpec99.name = 'wingSpec99';
  wingSpec99.visible = true;
  chassisGroup.add(wingSpec99);
  (function buildWingSpec99() {
    const zWing = -1.815;
    const pCenterDeck = evalTopDeckPoint(zWing, 0);
    const yBlade = pCenterDeck[1] + 0.165;
    const zBlade = pCenterDeck[2] - 0.045;

    // Main curved 3D cambered wing airfoil + matte-black trailing gurney flap
    buildCurvedWingAirfoil(wingSpec99, 0.725, 0.215, 0.028, yBlade, zBlade, 0.016, 0.042, 0.10, mats.bodyPaint);
    buildCurvedWingAirfoil(wingSpec99, 0.715, 0.028, 0.014, yBlade + 0.018, zBlade - 0.102, 0.016, 0.042, 0.0, mats.trim);

    // Sculpted teardrop outer end-pods embedded cleanly into wide rear haunches + twin inner support pedestals
    const podShape = new THREE.Shape();
    podShape.moveTo(-0.18, -0.035);
    podShape.lineTo( 0.20, -0.035);
    podShape.quadraticCurveTo(0.14, 0.095, 0.05, 0.225);
    podShape.lineTo(-0.16, 0.225);
    podShape.quadraticCurveTo(-0.22, 0.100, -0.18, -0.035);
    podShape.closePath();
    const podGeo = new THREE.ExtrudeGeometry(podShape, { depth: 0.054, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
    podGeo.rotateY(-Math.PI / 2); podGeo.translate(0.027, 0, 0);

    [-1, 1].forEach((side) => {
      const pPod = evalTopDeckPoint(zWing, side * 0.90);
      addMesh(wingSpec99, podGeo, mats.bodyPaint, [side * 0.722, pPod[1] - 0.010, pPod[2] - 0.015], [0, 0, side * 0.06]);
      // Recessed dark side adjustment plate on outer pod face
      addMesh(wingSpec99, new THREE.BoxGeometry(0.010, 0.065, 0.145), mats.trim, [side * 0.752, yBlade + 0.002, zBlade - 0.005], [0, 0, 0], false);
      // Twin inner support pedestals anchoring cleanly onto rear deck
      const pIn = evalTopDeckPoint(zWing, side * 0.42);
      const strutH = (yBlade + 0.010) - (pIn[1] - 0.015);
      addMesh(wingSpec99, new THREE.BoxGeometry(0.028, strutH, 0.135), mats.bodyPaint, [side * 0.30, pIn[1] - 0.015 + strutH * 0.5, zBlade + 0.015], [-0.12, 0, 0]);
    });
  })();

  // 2. 1993 OEM R1 / TYPE R CONTOURED WRAP-AROUND HOOP WING (Low-Slung Organic Full-Width Arch!)
  const wingOem = new THREE.Group();
  wingOem.name = 'wingOem';
  wingOem.visible = false;
  chassisGroup.add(wingOem);
  (function buildWingR1Hoop() {
    const zWing = -1.825;
    const pCen = evalTopDeckPoint(zWing, 0);
    const yBlade = pCen[1] + 0.088;
    const zBlade = pCen[2] - 0.048;

    buildCurvedWingAirfoil(wingOem, 0.695, 0.185, 0.026, yBlade, zBlade, 0.022, 0.052, 0.06, mats.bodyPaint);

    // Sweeping organic wrap-around fender legs hugging the boat-tail haunches
    [-1, 1].forEach((side) => {
      const pFoot = evalTopDeckPoint(zWing + 0.06, side * 0.92);
      const legCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(pFoot[0], pFoot[1] - 0.018, pFoot[2] + 0.02),
        new THREE.Vector3(side * 0.735, yBlade - 0.030, zBlade + 0.03),
        new THREE.Vector3(side * 0.680, yBlade + 0.004, zBlade)
      ]);
      const legMesh = addMesh(wingOem, new THREE.TubeGeometry(legCurve, 14, 0.034, 8, false), mats.bodyPaint);
      legMesh.scale.set(1.0, 0.65, 2.1);
    });
  })();

  // 3. RE AMEMIYA / TOUGE CARBON SWAN-NECK GT WING (1.64m Curved Carbon Airfoil + Forged Swan-Necks!)
  const wingGT = new THREE.Group();
  wingGT.name = 'wingGT';
  wingGT.visible = false;
  chassisGroup.add(wingGT);
  (function buildWingGT() {
    const zWing = -1.835;
    const pCen = evalTopDeckPoint(zWing, 0);
    const yBlade = pCen[1] + 0.255;
    const zBlade = pCen[2] - 0.085;

    buildCurvedWingAirfoil(wingGT, 0.820, 0.255, 0.028, yBlade, zBlade, 0.020, 0.050, 0.12, mats.carbon);

    // Forged matte-black swan-neck uprights bolted cleanly to rear deck
    const swanShape = new THREE.Shape();
    swanShape.moveTo(-0.04, -0.02);
    swanShape.lineTo( 0.11, -0.02);
    swanShape.lineTo( 0.07,  0.305);
    swanShape.lineTo(-0.03,  0.305);
    swanShape.lineTo(-0.07,  0.260);
    swanShape.lineTo( 0.01,  0.260);
    swanShape.lineTo(-0.04,  0.14);
    swanShape.closePath();
    const swanGeo = new THREE.ExtrudeGeometry(swanShape, { depth: 0.016, bevelEnabled: false });
    swanGeo.rotateY(-Math.PI / 2); swanGeo.translate(0.008, 0, 0);

    const epShape = new THREE.Shape();
    epShape.moveTo(-0.16, -0.09);
    epShape.lineTo( 0.14, -0.07);
    epShape.lineTo( 0.16,  0.07);
    epShape.lineTo(-0.18,  0.09);
    epShape.closePath();
    const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
    epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.006, 0, 0);

    [-1, 1].forEach((side) => {
      const pBase = evalTopDeckPoint(zWing, side * 0.44);
      addMesh(wingGT, swanGeo, mats.trim, [side * 0.34, pBase[1] - 0.010, pBase[2] + 0.02]);
      addMesh(wingGT, epGeo, mats.carbon, [side * 0.825, yBlade, zBlade]);
    });
  })();

  // 4. Un-Mirrored Akagi RedSuns Door Decals & Toggleable Gunma 37 JDM Plates
  const redSunsGroup = new THREE.Group();
  redSunsGroup.name = 'redSunsGroup';
  redSunsGroup.visible = state.isRedSuns;
  chassisGroup.add(redSunsGroup);
  [-1, 1].forEach((side) => {
    const segZ = 8, segY = 4, dPos = [], dUvs = [], dIdx = [];
    for (let iz = 0; iz <= segZ; iz++) {
      const u = iz / segZ, z = THREE.MathUtils.lerp(-0.46, 0.28, u);
      for (let iy = 0; iy <= segY; iy++) {
        const v = iy / segY, y = THREE.MathUtils.lerp(0.32, 0.56, v);
        dPos.push(side * (getSideX(z, y) + 0.005), y, z);
        dUvs.push(side > 0 ? 1 - u : u, v);
      }
    }
    const st = segY + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let iy = 0; iy < segY; iy++) {
        const a = iz * st + iy, b = (iz + 1) * st + iy, c = (iz + 1) * st + iy + 1, d = iz * st + iy + 1;
        if (side > 0) dIdx.push(a, d, b, b, d, c); else dIdx.push(a, b, d, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(dUvs, 2));
    g.setIndex(dIdx); g.computeVertexNormals();
    redSunsGroup.add(new THREE.Mesh(g, mats.redSuns));
  });

  const platesGroup = new THREE.Group();
  platesGroup.name = 'platesGroup';
  platesGroup.visible = state.platesOn;
  chassisGroup.add(platesGroup);
  const yBotF = getBottomY(zFrontCorner), yTopF = getBeltY(zFrontCorner);
  const yPlF = THREE.MathUtils.lerp(yBotF, yTopF, 0.28);
  const pPlF = getFrontFacePoint(0, yPlF);
  addMesh(platesGroup, new THREE.BoxGeometry(0.30, 0.145, 0.010), mats.plate, [0, yPlF, pPlF[2] + 0.014], [0, 0, 0], false);

  const yBotR = getBottomY(zRearCorner), yTopR = getBeltY(zRearCorner);
  const yPlR = THREE.MathUtils.lerp(yBotR, yTopR, 0.25);
  const pPlR = getRearFacePoint(0, yPlR);
  addMesh(platesGroup, new THREE.BoxGeometry(0.30, 0.145, 0.010), mats.plate, [0, yPlR, pPlR[2] + 0.044], [0, Math.PI, 0], false);

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + TE37/OEM)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.022, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.024;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.080, 0.128, 0.050), mats.caliper);
    cal.position.set(isFront ? -0.115 : 0.115, 0.014, -0.020);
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
  // G. PUBLIC RIG API (Standard Reference v1 + Pop-Ups + Carbon Hood + setBodyColor)
  // -----------------------------------------------------------------------
  function applyCarbonHood() {
    mats.hoodCenter.map = state.carbonHood ? tex.carbonTex : null;
    mats.hoodCenter.color.set(state.carbonHood ? '#ffffff' : state.paintHex);
    mats.hoodCenter.roughness = state.carbonHood ? 0.28 : 0.16;
    mats.hoodCenter.needsUpdate = true;

    mats.popUpLid.map = state.carbonHood ? tex.carbonTex : null;
    mats.popUpLid.color.set(state.carbonHood ? '#ffffff' : state.paintHex);
    mats.popUpLid.roughness = state.carbonHood ? 0.28 : 0.16;
    mats.popUpLid.needsUpdate = true;
  }

  function updateLights() {
    const popLit = state.headlights && state.popUpTarget > 0.1;
    mats.koitoLens.emissiveIntensity = popLit ? 2.0 : 0.0;

    mats.comboL.map = state.headlights ? tex.comboL : tex.comboLOff;
    mats.comboR.map = state.headlights ? tex.comboR : tex.comboROff;
    mats.comboL.emissiveIntensity = state.headlights ? 0.38 : 0.05;
    mats.comboR.emissiveIntensity = state.headlights ? 0.38 : 0.05;
    mats.comboL.needsUpdate = mats.comboR.needsUpdate = true;

    mats.tailBar.map = state.brakes ? tex.tailBrake : tex.tailLit;
    mats.tailBar.emissiveMap = mats.tailBar.map;
    mats.tailBar.emissiveIntensity = state.brakes ? 2.8 : 1.35;
    mats.tailBar.needsUpdate = true;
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
    else if (mode === 'sleepy') { state.headlights = true; state.popUpTarget = 0.46; }
    else { state.headlights = false; state.popUpTarget = 0.0; }
    updateLights();
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor(hex) {
      state.paintHex = hex;
      mats.bodyPaint.color.set(hex);
      mats.bodyDouble.color.set(hex);
      applyCarbonHood();
    },
    setLivery(mode) {
      state.isRedSuns = mode === 'rally';
      redSunsGroup.visible = state.isRedSuns;
    },
    setCarbonHood(on) { state.carbonHood = on; applyCarbonHood(); },
    setPlates(on) { state.platesOn = on; platesGroup.visible = on; },
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(style) {
      state.spoiler = style;
      wingSpec99.visible = style === 'spec99';
      wingOem.visible    = style === 'oem';
      wingGT.visible     = style === 'gt';
    },
    setLightPod() {},
    setHeadlights(on) { setHeadlightMode(on ? 'up' : 'down'); },
    setHeadlightMode,
    setBrakes(on) { state.brakes = on; updateLights(); },
    setWireframe(on) {
      root.traverse((o) => {
        if (o.isMesh && o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => (m.wireframe = on));
          else o.material.wireframe = on;
        }
      });
    },
    updatePopUps
  };
}

export function buildCar() {
  return buildRX7FD3S();
}
