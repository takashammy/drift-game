import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'toyota_sprinter_trueno_ae86_1985',
  name: '1985 Toyota Sprinter Trueno AE86',
  chassis: 'AE86 Zenki 3-Door GT-Apex Liftback',
  driver: 'Takumi Fujiwara · Akina SpeedStars',
  plate: '群馬 55 お 13-954',
  engine: '4A-GEU 1587cc DOHC 16V Inline-4',
  powerHp: 150,
  torqueNm: 155,
  weightKg: 940,
  drivetrain: 'FR (Front-Engine RWD) + 2-Way LSD',
  dim: {
    length: 4.205,
    halfLength: 2.1025,
    width: 1.625,
    halfWidth: 0.8125,
    height: 1.335,
    wheelbase: 2.400,
    zFront: 1.200,
    zRear: -1.200,
    frontTrackHalf: 0.698,     // Outer tire edge 0.796m < 0.8125m fender (zero poke!)
    rearTrackHalf: 0.695,
    archRadius: 0.330,
    archCenterY: 0.296
  },
  colors: {
    superWhiteHex: '#f4f6f9',
    pandaBlackHex: '#181c23',
    watanabeMag: 0x353b44,
    watanabeGold: 0xcaa038,
    darkTrim: 0x15181e,
    rubber: 0x1e2126,
    caliperGrey: 0x6b7482,
    alloy: 0xdce3ec,
    exhaustSteel: 0xaab4c2
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (PANDA TWO-TONE & ZENKI DETAILS)
// =========================================================================
function createAE86Textures() {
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

  const zFrontC = 2.020, zRearC = -2.025;
  const bodyLen = zFrontC - zRearC;

  // A. DYNAMIC HIGH-TECH TWO-TONE PANDA SIDE SHEETS (Supports ANY Upper Paint Color!)
  function makeSideSheet(isLeft, withFujiwara, upperHex) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.175) / 0.675, 0, 1)) * h;

      // Upper painted body zone
      ctx.fillStyle = upperHex;
      ctx.fillRect(0, 0, w, h);

      // Iconic High-Tech Two-Tone Panda Matte-Black Lower Section
      ctx.fillStyle = CAR_SPECS.colors.pandaBlackHex;
      const ySplit = yToY(0.415);
      ctx.fillRect(0, ySplit, w, h - ySplit);

      // Full black bumper corner wrap at front & rear overhangs
      const xFB = zToX(1.70), xFE = zToX(zFrontC), yBF = yToY(0.495);
      ctx.fillRect(Math.min(xFB, xFE), yBF, Math.abs(xFE - xFB), h - yBF);

      const xRB = zToX(-1.70), xRE = zToX(zRearC), yBR = yToY(0.515);
      ctx.fillRect(Math.min(xRB, xRE), yBR, Math.abs(xRE - xRB), h - yBR);

      // Black Panda wheel-arch trim curves arching smoothly over both wheels!
      [CAR_SPECS.dim.zFront, CAR_SPECS.dim.zRear].forEach((zAx) => {
        const cx = zToX(zAx), cy = yToY(CAR_SPECS.dim.archCenterY);
        const rx = (0.372 / bodyLen) * w, ry = (0.372 / 0.675) * h;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, false);
        ctx.lineTo(cx + rx, h); ctx.lineTo(cx - rx, h);
        ctx.closePath(); ctx.fill();
      });

      // Iconic thin black horizontal AE86 side rubbing molding strip + silver hairline
      const yMold = yToY(0.506), moldH = 26;
      ctx.fillStyle = '#13161c';
      ctx.fillRect(Math.min(xRB, xFB), yMold, Math.abs(xFB - xRB), moldH);
      ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
      ctx.fillRect(Math.min(xRB, xFB), yMold + 11, Math.abs(xFB - xRB), 2.5);

      // 3-door liftback single long door shut-lines (z = +0.66 front, z = -0.44 middle B-pillar!)
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)'; ctx.lineWidth = 3.5;
      [0.66, -0.44].forEach((zL) => {
        const lx = zToX(zL);
        ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h * 0.94); ctx.stroke();
      });

      // Fuel filler door on left rear quarter (+X side ONLY)
      if (isLeft) {
        const fx = zToX(-0.98), fy = yToY(0.67);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)'; ctx.lineWidth = 2.5;
        ctx.strokeRect(fx - 26, fy - 24, 52, 48);
      }

      // Authentic rear quarter "GT APEX / TWIN CAM 16" OEM badge
      const qx = zToX(-0.76), qy = yToY(0.56);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1e293b'; ctx.font = 'italic 800 18px Inter, sans-serif';
      ctx.fillText('GT APEX', qx, qy);
      ctx.fillStyle = '#b91c1c'; ctx.font = '800 13px Inter, sans-serif';
      ctx.fillText('TWIN CAM 16', qx, qy + 18);

      // Iconic Fujiwara Tofu Shop calligraphy ONLY on RIGHT (-X) driver door!
      if (withFujiwara && !isLeft) {
        const dx = zToX(0.10), dy = yToY(0.655);
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 44px "Hiragino Mincho ProN", "Yu Mincho", "MS PMincho", serif';
        ctx.fillText('藤原とうふ店', dx - 52, dy);
        ctx.font = '700 22px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
        ctx.fillText('(自家用)', dx + 132, dy + 3);
      }
    });
  }

  // B. CARBON WEAVE (Stage 4 TRD Carbon Hood + Pop-Up Lids!)
  const carbonTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#171b22'; ctx.fillRect(0, 0, w, h);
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

  // C. ZENKI SLATTED UPPER GRILLE WITH OFFSET "TRUENO" SCRIPT
  const zenkiGrilleTex = makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0b0e14'; ctx.fillRect(0, 0, w, h);
    for (let y = 18; y < h - 14; y += 22) {
      ctx.fillStyle = '#242b36'; ctx.fillRect(8, y, w - 16, 8);
    }
    // Iconic 1985 offset TRUENO emblem box on viewer's right (driver side)
    ctx.fillStyle = '#131720'; ctx.fillRect(w * 0.56, h * 0.24, w * 0.36, h * 0.52);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.strokeRect(w * 0.56, h * 0.24, w * 0.36, h * 0.52);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 900 34px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('TRUENO', w * 0.74, h * 0.51);
  });

  // D. TWO-TONE ZENKI FRONT BUMPER CORNER/TURN LAMPS (Inner Amber + Outer Clear Position!)
  const makeBumperLampTex = (isLeft, lit) => makeTex(256, 96, (ctx, w, h) => {
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    // Inboard amber turn signal (0..58%), outboard clear white parking lamp (60..98%)
    ctx.fillStyle = lit ? '#f59e0b' : '#b45309';
    ctx.fillRect(4, 6, w * 0.56, h - 12);
    ctx.fillStyle = lit ? '#eef5ff' : '#cbd5e1';
    ctx.fillRect(w * 0.62, 6, w * 0.34, h - 12);
    for (let x = 8; x < w - 8; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.16)';
      ctx.fillRect(x, 6, 3, h - 12);
    }
    ctx.strokeStyle = '#0c0f15'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.restore();
  });

  // E. KOITO 7x6" RECTANGULAR FLUTED GLASS POP-UP HEADLAMP LENS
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

  // F. AUTHENTIC 1985 ZENKI FULL-WIDTH PINSTRIPE TAILLIGHT BAND ("SPRINTER TRUENO · GT APEX")
  const makeZenkiTailBandTex = (lit, brake) => makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = '#14171f'; ctx.fillRect(0, 0, w, h);

    // Center dark license/garnish bridge with classic "SPRINTER TRUENO · GT APEX" badge!
    ctx.fillStyle = '#0e1118'; ctx.fillRect(w * 0.34, 8, w * 0.32, h - 16);
    ctx.fillStyle = '#e2e8f0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 22px Inter, sans-serif'; ctx.fillText('SPRINTER TRUENO', w * 0.50, h * 0.34);
    ctx.fillStyle = '#ef4444'; ctx.font = 'italic 900 28px Inter, sans-serif'; ctx.fillText('GT APEX', w * 0.50, h * 0.68);

    // Left & Right Iconic Zenki Striped Multi-Chamber Taillight Lenses
    [false, true].forEach((isRight) => {
      ctx.save();
      if (isRight) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      // Outer Amber Turn Signal (2..14%)
      ctx.fillStyle = lit ? '#ea8c10' : '#9a5408';
      ctx.fillRect(w * 0.02, 12, w * 0.11, h - 24);
      // Main Crimson Tail/Brake Block (13..28%)
      ctx.fillStyle = brake ? '#ff3a3a' : lit ? '#c8161e' : '#6e1014';
      ctx.fillRect(w * 0.135, 12, w * 0.145, h - 24);
      // Inboard Clear White Reverse Lamp (28..33%)
      ctx.fillStyle = '#dce5ef';
      ctx.fillRect(w * 0.285, 12, w * 0.052, h - 24);

      // Signature 1985 Zenki crisp horizontal white pinstripe dividing line!
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(w * 0.02, h * 0.48, w * 0.317, 7);
      // Subtle vertical optical lens fluting
      for (let x = w * 0.02; x < w * 0.337; x += 10) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.20)'; ctx.fillRect(x, 12, 3, h - 24);
      }
      ctx.strokeStyle = '#0a0d12'; ctx.lineWidth = 8;
      ctx.strokeRect(w * 0.02, 12, w * 0.317, h - 24);
      ctx.restore();
    });
  });

  // G. AUTHENTIC GUNMA 55 JDM PLATE ("群馬 55 お 13-954") & SUNSTRIP
  const plateTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#14532d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 54px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'; ctx.fillText('群馬 55', w * 0.52, h * 0.27);
    ctx.font = '800 58px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'; ctx.fillText('お', w * 0.14, h * 0.67);
    ctx.font = '900 100px JetBrains Mono, monospace'; ctx.fillText('13-954', w * 0.56, h * 0.69);
  });

  const sunstripTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    makeSideSheet, carbonTex, zenkiGrilleTex, koitoLensTex, plateTex, sunstripTex,
    bumperLampL: makeBumperLampTex(true, true),
    bumperLampR: makeBumperLampTex(false, true),
    bumperLampLOff: makeBumperLampTex(true, false),
    bumperLampROff: makeBumperLampTex(false, false),
    tailLit: makeZenkiTailBandTex(true, false),
    tailBrake: makeZenkiTailBandTex(true, true),
    tailOff: makeZenkiTailBandTex(false, false)
  };
}

// =========================================================================
// 3. 4-LUG DEEP-DISH RS WATANABE 8-SPOKE WHEEL BUILDER (Z-AXIS ORIENTED)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    tarmac: { outerR: 0.296, rimR: 0.194, width: 0.196, rimMat: mats.watanabeMag,  lipMat: mats.watanabeMag, studs: false },
    gravel: { outerR: 0.298, rimR: 0.206, width: 0.204, rimMat: mats.watanabeGold, lipMat: mats.alloy,       studs: false },
    snow:   { outerR: 0.300, rimR: 0.194, width: 0.168, rimMat: mats.watanabeMag,  lipMat: mats.watanabeMag, studs: true }
  }[type] || { outerR: 0.296, rimR: 0.194, width: 0.196, rimMat: mats.watanabeMag, lipMat: mats.watanabeMag, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `RSWatanabe_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.056;
  const zSpokeFace = hw * 0.42; // Iconic deep-dish RS Watanabe Type-R offset!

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
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true; tire.receiveShadow = true;
  wheelAssembly.add(tire);

  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         zSpokeFace + 0.020),
    new THREE.Vector2(cfg.rimR - 0.024,  zSpokeFace - 0.008),
    new THREE.Vector2(cfg.rimR - 0.024, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, cfg.lipMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  // 8 Rounded Banana-Style RS Watanabe Spokes!
  const spokeLen = rLipInner - rHub + 0.012;
  const spokeMid = (rHub + rLipInner) * 0.5;
  const spGeo = new THREE.CylinderGeometry(0.013, 0.017, spokeLen, 8);
  spGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < 8; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(spGeo, cfg.rimMat);
    sp.position.set(spokeMid, 0, zSpokeFace); sp.scale.set(1.0, 1.0, 0.72);
    sp.rotation.y = 0.08; sp.castShadow = true;
    arm.add(sp); wheelAssembly.add(arm);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.006, 0.044, 18), cfg.rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zSpokeFace - 0.004;
  wheelAssembly.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.014, 14), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zSpokeFace + 0.016;
  wheelAssembly.add(cap);

  // Authentic 4x114.3 JDM 4-Lug Studs!
  const lugGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6); lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * 0.038, Math.sin(a) * 0.038, zSpokeFace + 0.017);
    wheelAssembly.add(lug);
  }

  if (cfg.studs) {
    const lugBox = new THREE.BoxGeometry(0.011, 0.028, cfg.width * 0.84);
    const studBox = new THREE.BoxGeometry(0.009, 0.009, 0.009);
    for (let i = 0; i < 20; i++) {
      const arm = new THREE.Group(); arm.rotation.z = (i / 20) * Math.PI * 2;
      const tl = new THREE.Mesh(lugBox, mats.rubber); tl.position.set(cfg.outerR, 0, 0); arm.add(tl);
      [-0.038, 0.038].forEach((sz) => {
        const st = new THREE.Mesh(studBox, mats.chrome); st.position.set(cfg.outerR + 0.006, 0, sz); arm.add(st);
      });
      wheelAssembly.add(arm);
    }
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 1985 TOYOTA SPRINTER TRUENO AE86 BUILDER v2
// =========================================================================
function buildAE86Trueno() {
  const state = {
    isFujiwara: true,
    upperHex: CAR_SPECS.colors.superWhiteHex,
    carbonHood: false,
    fogsOn: true,
    spoiler: 'clean',
    popUpTarget: 1.0,
    popUpCurrent: 1.0,
    headlights: true,
    brakes: false
  };

  const tex = createAE86Textures();
  const root = new THREE.Group();
  root.name = 'Toyota_Sprinter_Trueno_AE86_v2';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  let curSideL = tex.makeSideSheet(true, true, state.upperHex);
  let curSideR = tex.makeSideSheet(false, true, state.upperHex);

  const mats = {
    bodySideL:  new THREE.MeshPhysicalMaterial({ map: curSideL, roughness: 0.22, metalness: 0.14, clearcoat: 0.94, clearcoatRoughness: 0.08 }),
    bodySideR:  new THREE.MeshPhysicalMaterial({ map: curSideR, roughness: 0.22, metalness: 0.14, clearcoat: 0.94, clearcoatRoughness: 0.08 }),
    bodyUpper:  new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.upperHex), roughness: 0.20, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.07 }),
    bodyDouble: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.upperHex), roughness: 0.20, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.07, side: THREE.DoubleSide }),
    hoodCenter: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.upperHex), roughness: 0.20, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.07 }),
    popUpLid:   new THREE.MeshPhysicalMaterial({ color: new THREE.Color(state.upperHex), roughness: 0.20, metalness: 0.14, clearcoat: 0.95, clearcoatRoughness: 0.07 }),
    pandaBlack: new THREE.MeshStandardMaterial({ color: 0x181c23, roughness: 0.56, metalness: 0.14 }),
    pandaDouble:new THREE.MeshStandardMaterial({ color: 0x181c23, roughness: 0.56, metalness: 0.14, side: THREE.DoubleSide }),
    trim:       new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.14 }),
    trimDouble: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.14, side: THREE.DoubleSide }),
    well:       new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    watanabeMag:  new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.watanabeMag,  metalness: 0.48, roughness: 0.34 }),
    watanabeGold: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.watanabeGold, metalness: 0.68, roughness: 0.28 }),
    alloy:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.86, roughness: 0.22 }),
    exhaustSteel: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.exhaustSteel, metalness: 0.88, roughness: 0.24 }),
    caliper:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperGrey, metalness: 0.45, roughness: 0.38 }),
    chrome:     new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    zenkiGrille:new THREE.MeshStandardMaterial({ map: tex.zenkiGrilleTex, roughness: 0.52, metalness: 0.24, side: THREE.DoubleSide }),
    bumperLampL:new THREE.MeshPhysicalMaterial({ map: tex.bumperLampL, emissive: 0xff9a10, emissiveMap: tex.bumperLampL, emissiveIntensity: 0.38, roughness: 0.12, clearcoat: 1.0, side: THREE.DoubleSide }),
    bumperLampR:new THREE.MeshPhysicalMaterial({ map: tex.bumperLampR, emissive: 0xff9a10, emissiveMap: tex.bumperLampR, emissiveIntensity: 0.38, roughness: 0.12, clearcoat: 1.0, side: THREE.DoubleSide }),
    koitoLens:  new THREE.MeshStandardMaterial({ map: tex.koitoLensTex, color: 0xffffff, emissive: 0xfff3d4, emissiveIntensity: 2.0, roughness: 0.12 }),
    cibieFog:   new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.5, roughness: 0.16 }),
    tailBand:   new THREE.MeshPhysicalMaterial({ map: tex.tailLit, emissive: 0xff2222, emissiveMap: tex.tailLit, emissiveIntensity: 0.88, roughness: 0.12, clearcoat: 1.0, side: THREE.DoubleSide }),
    plate:      new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    glass:      new THREE.MeshPhysicalMaterial({
      color: 0x111d2c, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip:   new THREE.MeshStandardMaterial({ map: tex.sunstripTex, roughness: 0.24 }),
    seatDark:   new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.88 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.88 }),
    cupWhite:   new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }),
    redAccent:  new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.40 }),
    rollCage:   new THREE.MeshStandardMaterial({ color: 0x262d38, metalness: 0.48, roughness: 0.36 })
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
  // A. AUTHORITATIVE 1985 ZENKI AE86 PARAMETRIC PROFILES (ZERO-GAP SEAMS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -2.025;
  const zFrontCorner =  2.020;
  const sillY = 0.175;
  const archHalfSpan = 0.340;
  const archCircleR  = 0.330;
  const archBlendD   = 0.322;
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

  // Authentic 1985 AE86 3-Door Liftback Wedge Beltline (longer sleek hood, lower crisp Zenki nose!)
  const beltPts = [
    [zRearCorner,  0.838],
    [-1.870,       0.844],
    [-1.320,       0.850],
    [-0.500,       0.838],
    [ 0.150,       0.828],
    [ 0.600,       0.822], // Sleeker, set-back windscreen cowl
    [ 1.200,       0.772], // Over front axle
    [ 1.670,       0.706], // Pop-up hinge line
    [ 1.880,       0.658],
    [zFrontCorner, 0.625]  // Razor-crisp low 1985 Zenki wedge nose brow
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
      return sillY - 0.008 * t;
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.036 * Math.pow(t, 1.3);
    }
    return sillY;
  }

  // Authentic Compact 1.625m AE86 Flanks with Subtle Arch Lip Fullness (keeps RS Watanabes tucked with zero poke!)
  function getSideX(z, y) {
    let hw = 0.794;
    const dF = Math.abs(z - zFront);
    if (dF < 0.48) hw += 0.0185 * Math.pow(Math.cos((dF / 0.48) * Math.PI * 0.5), 1.6);
    const dR = Math.abs(z - zRear);
    if (dR < 0.48) hw += 0.0185 * Math.pow(Math.cos((dR / 0.48) * Math.PI * 0.5), 1.6);

    if (z > 1.58) {
      const t = THREE.MathUtils.clamp((z - 1.58) / (zFrontCorner - 1.58), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.766, Math.pow(t, 1.55));
    }
    if (z < -1.56) {
      const t = THREE.MathUtils.clamp((-1.56 - z) / (Math.abs(zRearCorner) - 1.56), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.758, Math.pow(t, 1.55));
    }

    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    const scale = hFrac < 0.20
      ? THREE.MathUtils.lerp(0.935, 0.994, Math.sin((hFrac / 0.20) * Math.PI * 0.5))
      : hFrac < 0.68
        ? THREE.MathUtils.lerp(0.994, 1.000, Math.sin(((hFrac - 0.20) / 0.48) * Math.PI * 0.5))
        : THREE.MathUtils.lerp(1.000, 0.946, Math.pow((hFrac - 0.68) / 0.32, 1.25));
    return hw * scale;
  }

  // Shared grids guaranteeing 0.000mm seams across Side Skins, Bonnet, Pop-Up Bays, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.10, 0.22, 0.36, 0.48, 0.58, 0.68, 0.74, 0.84, 0.95, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.82, -0.70, -0.56, -0.45, -0.32, -0.16, 0.0, 0.16, 0.32, 0.45, 0.56, 0.70, 0.82, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.92, -0.80, -0.64, -0.48, -0.34, -0.24, -0.12, 0.0, 0.12, 0.24, 0.34, 0.48, 0.64, 0.80, 0.92, 1.00];

  const FRONT_TOP_CROWN = 0.012;
  const REAR_TOP_CROWN  = 0.014;

  // Crisp 1985 Zenki Protruding Matte-Black Front Bumper + Slim Slatted Grille Face!
  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.040 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.85)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    let zProf = 0;
    if (vFrac < 0.22) {
      zProf = THREE.MathUtils.lerp(0.016, 0.040, vFrac / 0.22);
    } else if (vFrac < 0.64) {
      zProf = 0.042 + 0.005 * Math.sin(((vFrac - 0.22) / 0.42) * Math.PI);
    } else if (vFrac < 0.72) {
      zProf = THREE.MathUtils.lerp(0.042, 0.002, (vFrac - 0.64) / 0.08);
    } else {
      zProf = THREE.MathUtils.lerp(0.002, -0.018, (vFrac - 0.72) / 0.28);
    }
    const z = zFrontCorner + bow + zProf * (0.55 + 0.45 * edgeFade);
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  // Subtly Bowed 1985 Zenki Protruding Matte-Black Rear Bumper + Upright Full-Width Taillight Panel!
  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.036 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.75)), 0.75);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    let zProf = 0;
    if (vFrac < 0.48) {
      zProf = -0.040 - 0.008 * Math.sin((vFrac / 0.48) * Math.PI);
    } else if (vFrac < 0.56) {
      zProf = THREE.MathUtils.lerp(-0.040, -0.004, (vFrac - 0.48) / 0.08);
    } else {
      zProf = THREE.MathUtils.lerp(-0.004, 0.016, (vFrac - 0.56) / 0.44);
    }
    const z = zRearCorner - bow + zProf * (0.50 + 0.50 * edgeFade);
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  // Unified Top Deck / Bonnet / Rear Hatch Rim Evaluator (0.000mm edge clamp at |s|=1!)
  function evalTopDeckPoint(z, s) {
    const s2 = s * s;
    const edgeClamp = Math.max(0, 1 - s2);
    const yEdge = getBeltY(z);
    const hwEdge = getSideX(z, yEdge);
    const x = s * hwEdge;
    let y = yEdge;
    let zOut = z;

    if (z >= 0.60) {
      const tF = THREE.MathUtils.clamp((z - 0.60) / (zFrontCorner - 0.60), 0, 1);
      const crown = THREE.MathUtils.lerp(0.016, FRONT_TOP_CROWN, tF);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 2.0);
    } else if (z <= -1.87) {
      const tR = THREE.MathUtils.clamp((-1.87 - z) / (Math.abs(zRearCorner) - 1.87), 0, 1);
      const crown = THREE.MathUtils.lerp(0.016, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.9);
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

  // Helper for smooth contoured side greenhouse & 3D pillar grids (rows[iv][iu])
  function buildSideGrid(rows, side, mat, castShadow = true) {
    const nV = rows.length - 1, nU = rows[0].length - 1, stride = nU + 1;
    const pos = [], idx = [];
    for (let iv = 0; iv <= nV; iv++) {
      for (let iu = 0; iu <= nU; iu++) {
        const p = rows[iv][iu];
        pos.push(p.x, p.y, p.z);
      }
    }
    for (let iv = 0; iv < nV; iv++) {
      for (let iu = 0; iu < nU; iu++) {
        const a = iv * stride + iu, b = a + 1, d = (iv + 1) * stride + iu, c = d + 1;
        if (side > 0) idx.push(a, b, d, b, c, d); else idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    return addMesh(chassisGroup, geo, mat, [0, 0, 0], [0, 0, 0], castShadow);
  }

  // -----------------------------------------------------------------------
  // B. WATERTIGHT PANDA SIDE SKINS, BONNET W/ POP-UP BAYS, ZENKI FRONT & REAR
  // -----------------------------------------------------------------------
  const popZBack  = 1.670;
  const popZFront = 1.975;
  const popSIn    = 0.450;
  const popSOut   = 0.920;

  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.95, -1.87, -1.70, -1.56, -1.32, -0.76, -0.44, -0.10, 0.25, 0.60, 0.66,
    1.00, 1.200, 1.48, 1.670, 1.78, 1.88, 1.975, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Two-Tone Panda Side Body Skins (Un-mirrored UVs!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - 0.175) / 0.675, 0, 1));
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

  // 2. Bonnet (with Carbon-Swappable Center & Open Pop-Up Bays) + Rear Hatch Rim & Shoulders
  (function buildBonnetAndTopDecks() {
    const zHood = zStations.filter((z) => z >= 0.599);
    const nS = sFrontGrid.length;
    const pos = [], uvs = [], hoodIdx = [], fenderIdx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.60) / (zFrontCorner - 0.60), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        const p = evalTopDeckPoint(z, s);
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
        if (absS < 0.819 && zMid < popZFront) hoodIdx.push(a, d, b, b, d, c);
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
    addMesh(chassisGroup, fGeo, mats.bodyUpper);

    // Conformal Recessed Pop-Up Headlight Bays (zero clipping!)
    const zPopList = zHood.filter((z) => z >= popZBack - 0.001 && z <= popZFront + 0.001);
    [-1, 1].forEach((side) => {
      const sPopList = sFrontGrid.filter((s) => (side > 0 ? (s >= popSIn - 0.001 && s <= popSOut + 0.001) : (s <= -popSIn + 0.001 && s >= -popSOut - 0.001)));
      buildCutoutTunnel(
        sPopList.map((s) => evalTopDeckPoint(popZBack, s)),
        sPopList.map((s) => evalTopDeckPoint(popZFront, s)),
        zPopList.map((z) => evalTopDeckPoint(z, sPopList[0])),
        zPopList.map((z) => evalTopDeckPoint(z, sPopList[sPopList.length - 1])),
        [0, -0.140, 0], mats.well, mats.well, [1, 1]
      );
    });

    // Short Rear Hatch Deck Rim (z = -2.025..-1.870) & Side Shoulder Strips
    const zRearD = zStations.filter((z) => z <= -1.869);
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
    addMesh(chassisGroup, rGeo, mats.bodyUpper);

    const zSh = zStations.filter((z) => z >= -1.871 && z <= 0.601);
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
      addMesh(chassisGroup, sg, mats.bodyUpper);
    });
  })();

  // 3. CRISP 1985 ZENKI FRONT FASCIA: SLIM SLATTED TRUENO GRILLE, MATTE-BLACK
  //    PROTRUDING BUMPER, RECESSED RADIATOR MOUTH & TWO-TONE BUMPER LAMPS!
  (function buildFrontFasciaZenki() {
    const yBot = getBottomY(zFrontCorner), yTop = getBeltY(zFrontCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sFrontGrid.length, nY = yGrid.length;
    const pos = [], upIdx = [], blkIdx = [];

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
        // (1) Recessed Lower Bumper Radiator Mouth: |s| < 0.45, f in (0.10..0.48)
        if (absS < 0.449 && fMid > 0.101 && fMid < 0.479) continue;
        // (2) Recessed Two-Tone Zenki Bumper Lamps: |s| in (0.56..0.92), f in (0.36..0.58)
        if (absS > 0.561 && absS < 0.919 && fMid > 0.361 && fMid < 0.579) continue;
        // (3) Slim Recessed Zenki Slatted Upper Grille w/ Offset TRUENO Badge: |s| < 0.45, f in (0.74..0.95)
        if (absS < 0.449 && fMid > 0.741 && fMid < 0.949) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        if (fMid < 0.68) blkIdx.push(a, b, d, b, c, d);
        else upIdx.push(a, b, d, b, c, d);
      }
    }
    const uGeo = new THREE.BufferGeometry();
    uGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    uGeo.setIndex(upIdx); uGeo.computeVertexNormals();
    addMesh(chassisGroup, uGeo, mats.bodyUpper);

    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    bGeo.setIndex(blkIdx); bGeo.computeVertexNormals();
    addMesh(chassisGroup, bGeo, mats.pandaBlack);

    // (a) Slim Recessed Zenki Slatted Upper Grille + Offset TRUENO Script
    const sGr = sFrontGrid.filter((s) => Math.abs(s) <= 0.451);
    const yUp = yGrid.slice(7, 10); // fracs 0.74..0.95 (~9.3cm slim Zenki grille!)
    buildCutoutTunnel(
      sGr.map((s) => getFrontFacePoint(s, yUp[0])),
      sGr.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
      yUp.map((y) => getFrontFacePoint(-0.45, y)),
      yUp.map((y) => getFrontFacePoint( 0.45, y)),
      [0, 0, -0.044], mats.trimDouble, mats.zenkiGrille, [1, 1], false
    );

    // (b) Recessed Lower Bumper Radiator Mouth + Vertical Black Zenki Slats
    const yRad = yGrid.slice(1, 5); // fracs 0.10..0.48
    buildCutoutTunnel(
      sGr.map((s) => getFrontFacePoint(s, yRad[0])),
      sGr.map((s) => getFrontFacePoint(s, yRad[yRad.length - 1])),
      yRad.map((y) => getFrontFacePoint(-0.45, y)),
      yRad.map((y) => getFrontFacePoint( 0.45, y)),
      [0, 0, -0.062], mats.pandaDouble, mats.well, [1, 1], false
    );
    [-0.32, -0.16, 0.0, 0.16, 0.32].forEach((sBar) => {
      const yM = (yRad[0] + yRad[yRad.length - 1]) * 0.5;
      const pB = getFrontFacePoint(sBar, yM);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.014, yRad[yRad.length - 1] - yRad[0], 0.038), mats.pandaBlack, [pB[0], yM, pB[2] - 0.024], [0, 0, 0], false);
    });

    // (c) Recessed Two-Tone Zenki Bumper Turn/Position Lamps + Front Gunma Plate
    const yBL = yGrid.slice(3, 6); // fracs 0.36..0.58
    [-1, 1].forEach((side) => {
      const sBL = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.559 && s <= 0.921) : (s <= -0.559 && s >= -0.921)));
      buildCutoutTunnel(
        sBL.map((s) => getFrontFacePoint(s, yBL[0])),
        sBL.map((s) => getFrontFacePoint(s, yBL[yBL.length - 1])),
        yBL.map((y) => getFrontFacePoint(sBL[0], y)),
        yBL.map((y) => getFrontFacePoint(sBL[sBL.length - 1], y)),
        [0, 0, -0.018], mats.trimDouble, side > 0 ? mats.bumperLampL : mats.bumperLampR, [1, 1], false
      );
      // Matte-black headlight eyebrow trim bezel along upper nose corners
      const sEye = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.449 && s <= 0.921) : (s <= -0.449 && s >= -0.921)));
      buildTrimTube(sEye.map((s) => { const p = getFrontFacePoint(s, yUp[yUp.length - 1]); return new THREE.Vector3(p[0], p[1], p[2] + 0.004); }), 0.006, mats.trim, false, 12);
    });

    // Front Gunma 55 JDM License Plate centered on bumper bar
    const pPlF = getFrontFacePoint(0, yGrid[5]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.30, 0.145, 0.010), mats.plate, [0, yGrid[5] - 0.025, pPlF[2] + 0.016], [0, 0, 0], false);
  })();

  // 4. 1985 ZENKI REAR FASCIA: FULL-WIDTH PINSTRIPE TAILLIGHT BAND, RECESSED
  //    GUNMA 55 PLATE POCKET & TUCKED FUJITSUBO MC50 STAINLESS EXHAUST!
  (function buildRearFasciaZenki() {
    const yBot = getBottomY(zRearCorner), yTop = getBeltY(zRearCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sRearGrid.length, nY = yGrid.length;
    const pos = [], upIdx = [], blkIdx = [];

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
        // (1) Full-Width Zenki Pinstripe Taillight Band: |s| < 0.92, f in (0.58..0.95)
        if (absS < 0.919 && fMid > 0.581 && fMid < 0.949) continue;
        // (2) Recessed Rear License Plate Pocket in Matte-Black Bumper: |s| < 0.24, f in (0.10..0.48)
        if (absS < 0.239 && fMid > 0.101 && fMid < 0.479) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        if (fMid < 0.52) blkIdx.push(a, d, b, b, d, c);
        else upIdx.push(a, d, b, b, d, c);
      }
    }
    const uGeo = new THREE.BufferGeometry();
    uGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    uGeo.setIndex(upIdx); uGeo.computeVertexNormals();
    addMesh(chassisGroup, uGeo, mats.bodyUpper);

    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    bGeo.setIndex(blkIdx); bGeo.computeVertexNormals();
    addMesh(chassisGroup, bGeo, mats.pandaBlack);

    // (a) Full-Width Recessed Zenki Taillight & "SPRINTER TRUENO · GT APEX" Band
    const sTL = sRearGrid.filter((s) => Math.abs(s) <= 0.921);
    const yTL = yGrid.slice(5, 10); // fracs 0.58..0.95
    buildCutoutTunnel(
      sTL.map((s) => getRearFacePoint(s, yTL[0])),
      sTL.map((s) => getRearFacePoint(s, yTL[yTL.length - 1])),
      yTL.map((y) => getRearFacePoint(-0.92, y)),
      yTL.map((y) => getRearFacePoint( 0.92, y)),
      [0, 0, +0.022], mats.trimDouble, mats.tailBand, [1, 1], true
    );

    // (b) Recessed Rear Gunma 55 Plate Pocket + Plate
    const sPl = sRearGrid.filter((s) => Math.abs(s) <= 0.241);
    const yPl = yGrid.slice(1, 5); // fracs 0.10..0.48
    buildCutoutTunnel(
      sPl.map((s) => getRearFacePoint(s, yPl[0])),
      sPl.map((s) => getRearFacePoint(s, yPl[yPl.length - 1])),
      yPl.map((y) => getRearFacePoint(-0.24, y)),
      yPl.map((y) => getRearFacePoint( 0.24, y)),
      [0, 0, +0.046], mats.pandaDouble, mats.pandaDouble, [1, 1], true
    );
    const yPlM = (yPl[0] + yPl[yPl.length - 1]) * 0.5;
    const pPlR = getRearFacePoint(0, yPlM);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.30, 0.145, 0.010), mats.plate, [0, yPlM, pPlR[2] + 0.032], [0, Math.PI, 0], false);

    // (c) Tucked Brushed-Stainless Fujitsubo MC50 Exhaust Pipe (+X Left Side!)
    const pEx = getRearFacePoint(0.64, yBot);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.26, 16), mats.exhaustSteel);
    pipe.rotation.x = Math.PI / 2; pipe.position.set(pEx[0], 0.205, pEx[2] + 0.078);
    chassisGroup.add(pipe);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.03, 14), mats.well);
    bore.rotation.x = Math.PI / 2; bore.position.set(pEx[0], 0.205, pEx[2] - 0.050);
    chassisGroup.add(bore);
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.430;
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
  // C. AUTHENTIC 1985 AE86 3-DOOR LIFTBACK GREENHOUSE, PILLARS & WINDOWS
  // -----------------------------------------------------------------------
  const N_LAT = 22;
  const zWsTop = -0.020;   // Sporty 36.4° front windscreen rake (z = 0.600 -> -0.020!)
  const zRoofEnd = -1.100; // Extended liftback roofline for slim fastback C-pillars
  const makeRoofCrossCurve = (zBase, hw, yEdge, crown, zBow = 0) =>
    Array.from({ length: N_LAT + 1 }, (_, j) => {
      const s = (j / N_LAT) * 2 - 1;
      return new THREE.Vector3(s * hw, yEdge + crown * (1 - s * s), zBase + zBow * (1 - s * s));
    });
  const lerpCurve = (a, b, t) => a.map((p, i) => p.clone().lerp(b[i], t));

  function evalRoofRailPt(z, side) {
    const t = THREE.MathUtils.clamp((zWsTop - z) / (zWsTop - zRoofEnd), 0, 1);
    const arch = Math.sin(t * Math.PI);
    const hw = THREE.MathUtils.lerp(0.578, 0.566, t) + 0.008 * arch;
    const y = THREE.MathUtils.lerp(1.280, 1.272, t) + 0.012 * arch;
    return new THREE.Vector3(side * hw, y, z);
  }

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
    const z = 0.600 + 0.028 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.930);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(zWsTop, 0.578, 1.280, 0.036, 0.026);
  const roofCurves = [];
  const nRoofSegs = 8;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(zWsTop, zRoofEnd, t),
      THREE.MathUtils.lerp(0.578, 0.566, t) + 0.008 * arch,
      THREE.MathUtils.lerp(1.280, 1.272, t) + 0.012 * arch,
      0.036 + 0.004 * arch,
      THREE.MathUtils.lerp(0.026, -0.018, t)
    ));
  }

  // Rear hatch glass framed cleanly by slim painted AE86 C-pillar frames (0.000mm roof seam!)
  const hatchTopRatio = 0.524 / 0.566;
  const rwGlassTop = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = ((j / N_LAT) * 2 - 1) * hatchTopRatio;
    return new THREE.Vector3(s * 0.566, 1.272 + 0.036 * (1 - s * s), zRoofEnd - 0.018 * (1 - s * s));
  });
  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.870 - 0.020 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.855);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  function evalWsRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    c.forEach((pt) => { pt.y += 0.008 * Math.sin(t * Math.PI); pt.z += 0.010 * Math.sin(t * Math.PI); });
    return c;
  }
  const wsCurves = Array.from({ length: 6 }, (_, i) => evalWsRow((i / 5) * 0.90));
  const wsSunMid = evalWsRow(0.95);
  const cowlSealRow = evalWsRow(0.024);

  const nHatchV = 6;
  const rwCurves = Array.from({ length: nHatchV + 1 }, (_, i) => {
    const t = i / nHatchV, c = lerpCurve(rwGlassTop, rearDeckCurve, t);
    c.forEach((pt) => { pt.y += 0.008 * Math.sin(t * Math.PI); });
    return c;
  });

  loftCurves(wsCurves, mats.glass, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true);
  loftCurves(roofCurves, mats.bodyUpper, true);
  loftCurves(rwCurves, mats.glass, false);

  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 30);
  buildTrimTube(wsTopCurve, 0.0075, mats.trim, false, 30);
  buildTrimTube(rwGlassTop, 0.0075, mats.trim, false, 28);
  buildTrimTube(rwCurves[nHatchV].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 28);

  // Twin RHD Front Wipers & Iconic Single Rear Hatchback Wiper
  [-0.22, 0.24].forEach((wx) => {
    makeStrut(new THREE.Vector3(wx, 0.838, 0.605), new THREE.Vector3(wx - 0.38, 0.935, 0.455), 0.005, 0.005, mats.trim);
  });
  makeStrut(new THREE.Vector3(-0.08, 0.862, -1.868), new THREE.Vector3(0.28, 0.924, -1.705), 0.0055, 0.005, mats.trim);

  // Authentic 1985 AE86 Side Greenhouse: Slim Painted A-Pillar, Door Glass,
  // Chunky 18cm Matte-Black B-Pillar, Long Rear Quarter Glass & Slim Fastback C-Pillar!
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const nV = nHatchV;
    const beltAt = (z, sFrac = 0.930) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };
    const evalSidePt = (pBot, pTop, v) => {
      const p = pBot.clone().lerp(pTop, v);
      p.x += side * 0.008 * Math.sin(v * Math.PI);
      return p;
    };

    // 1. Slim Painted A-Pillar (matches exact raked windshield edge to door glass front!)
    const aFrontChain = Array.from({ length: nV + 1 }, (_, iv) => evalWsRow(iv / nV)[ei].clone());
    const aRearBot = beltAt(0.545, 0.930);
    const aRearTop = evalRoofRailPt(-0.062, side);
    const aRearChain = Array.from({ length: nV + 1 }, (_, iv) => evalSidePt(aRearBot, aRearTop, iv / nV));
    buildSideGrid(aFrontChain.map((pf, iv) => [pf, aRearChain[iv]]), side, mats.bodyDouble, true);

    // 2. Front Door Window Glass (z = +0.545..-0.355 beltline, -0.062..-0.405 roof)
    const bFrontBot = beltAt(-0.355, 0.930);
    const bFrontTop = evalRoofRailPt(-0.405, side);
    const nDoorCols = 8;
    const doorRows = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      return Array.from({ length: nDoorCols + 1 }, (_, iu) => {
        const u = iu / nDoorCols;
        const zBot = THREE.MathUtils.lerp(0.545, -0.355, u);
        const zTop = THREE.MathUtils.lerp(-0.062, -0.405, u);
        return evalSidePt(beltAt(zBot, 0.930), evalRoofRailPt(zTop, side), v);
      });
    });
    buildSideGrid(doorRows, side, mats.glass, false);

    // Matte-black front mirror corner gusset triangle at lower front corner of door glass
    const sailRows = [
      [beltAt(0.545, 0.930), beltAt(0.415, 0.930)],
      [evalSidePt(aRearBot, aRearTop, 0.25), evalSidePt(beltAt(0.415, 0.930), evalRoofRailPt(-0.14, side), 0.16)]
    ];
    sailRows.forEach((row) => row.forEach((pt) => { pt.x += side * 0.003; }));
    buildSideGrid(sailRows, side, mats.trimDouble, false);

    // 3. Chunky Authentic AE86 Middle B-Pillar (18cm wide at beltline, 16cm at roof!)
    const bRearBot = beltAt(-0.535, 0.930);
    const bRearTop = evalRoofRailPt(-0.565, side);
    const bRows = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      const pF = evalSidePt(bFrontBot, bFrontTop, v);
      const pM = evalSidePt(beltAt(-0.445, 0.930), evalRoofRailPt(-0.485, side), v);
      const pR = evalSidePt(bRearBot, bRearTop, v);
      pF.x += side * 0.003; pM.x += side * 0.0035; pR.x += side * 0.003;
      return [pF, pM, pR];
    });
    buildSideGrid(bRows, side, mats.trimDouble, true);

    // 4. Long Authentic AE86 Rear Quarter Window (stretches all the way to z = -1.640 beltline & -0.960 roof!)
    const cFrontBot = beltAt(-1.640, 0.930);
    const cFrontTop = evalRoofRailPt(-0.960, side);
    const nQtrCols = 8;
    const qtrRows = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      return Array.from({ length: nQtrCols + 1 }, (_, iu) => {
        const u = iu / nQtrCols;
        const zBot = THREE.MathUtils.lerp(-0.535, -1.640, u);
        const zTop = THREE.MathUtils.lerp(-0.565, -0.960, u);
        return evalSidePt(beltAt(zBot, 0.930), evalRoofRailPt(zTop, side), v);
      });
    });
    buildSideGrid(qtrRows, side, mats.glass, false);

    // 5. Slim Authentic AE86 Fastback C-Pillar (23cm Z-base / 14cm Z-top -> crisp ~11cm pillar!)
    const cFrontChain = qtrRows.map((row) => row[nQtrCols].clone());
    const cCornerBot = beltAt(-1.870, 0.930);
    const cCornerTop = roofCurves[nRoofSegs][ei].clone();
    const cCornerChain = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      const p = cCornerBot.clone().lerp(cCornerTop, v);
      p.y += 0.008 * Math.sin(v * Math.PI);
      p.x += side * 0.005 * Math.sin(v * Math.PI);
      return p;
    });
    const cRearChain = Array.from({ length: nV + 1 }, (_, iv) => rwCurves[nV - iv][ei].clone());

    // (a) Slim Painted Side C-Pillar Face
    const nCSide = 3;
    const cSideRows = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      return Array.from({ length: nCSide + 1 }, (_, ij) => {
        const w = ij / nCSide;
        const p = cFrontChain[iv].clone().lerp(cCornerChain[iv], w);
        p.x += side * 0.004 * Math.sin(w * Math.PI) * Math.sin(v * Math.PI);
        return p;
      });
    });
    buildSideGrid(cSideRows, side, mats.bodyDouble, true);

    // (b) Slim Rear-Facing Painted Hatch Frame (seals cleanly to rear hatch glass!)
    const cBackRows = Array.from({ length: nV + 1 }, (_, iv) => [
      cCornerChain[iv].clone(),
      cCornerChain[iv].clone().lerp(cRearChain[iv], 0.5),
      cRearChain[iv].clone()
    ]);
    buildSideGrid(cBackRows, side, mats.bodyDouble, true);

    // Crisp 1980s Roof Drip-Rail & Flush Black Rubber Window Perimeter Gaskets
    const roofRailPts = roofCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.005, c[ei].y + 0.004, c[ei].z));
    buildTrimTube(roofRailPts, 0.011, mats.bodyUpper, false, 24);
    buildTrimTube(aFrontChain, 0.0075, mats.trim, false, 20);
    buildTrimTube(aRearChain, 0.0065, mats.trim, false, 18);
    buildTrimTube(cFrontChain, 0.0075, mats.trim, false, 18);
    buildTrimTube(cRearChain, 0.0075, mats.trim, false, 20);

    const beltSealPts = [
      beltAt(0.580, 0.930), beltAt(0.100, 0.930), beltAt(-0.440, 0.930),
      beltAt(-1.050, 0.930), beltAt(-1.640, 0.930)
    ].map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z));
    buildTrimTube(beltSealPts, 0.008, mats.trim, false, 28);
  });

  // -----------------------------------------------------------------------
  // D. AUTHENTIC RHD TOUGE INTERIOR (FUJIWARA PAPER CUP, TRD SEAT & HALF-CAGE!)
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.04, 1.98), mats.interiorDark, [0, 0.24, -0.40], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.26, 0.56, 0.04), mats.well, [0, 0.52, 0.59], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.18, 0.025, 0.72), mats.trim, [0, 0.75, -1.48], [0, 0, 0], false);

  // RHD 1985 AE86 Dashboard (-X driver side), Smiths 12,000 RPM tach pod & Italvolanti Wheel!
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.18, 0.30), mats.trim, [0, 0.71, 0.41], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.36, 0.10, 0.18), mats.trim, [-0.32, 0.83, 0.36], [0, 0, 0], false);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.015, 10, 18), mats.trim);
  sw.position.set(-0.32, 0.75, 0.12); sw.rotation.x = 0.22;
  chassisGroup.add(sw);
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.034, 0.034, 0.018, 12), mats.redAccent, [-0.32, 0.75, 0.125], [Math.PI / 2 + 0.22, 0, 0], false);

  // Iconic Fujiwara Paper Cup of Water + T50 5-Speed Shifter & Drift Handbrake!
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.030, 0.022, 0.078, 12), mats.cupWhite, [0.02, 0.72, 0.29], [0, 0, 0], false);
  makeStrut(new THREE.Vector3(-0.02, 0.38, 0.14), new THREE.Vector3(-0.02, 0.58, 0.12), 0.008, 0.011, mats.trim);

  // Driver TRD Bucket Seat (-X) & OEM Passenger Seat (+X)
  [-0.31, 0.31].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.26, -0.22);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.08, 0.44), mats.seatDark, [0, 0.05, 0.04], [0, 0, 0], false);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.62, 0.08), mats.seatDark, [0, 0.36, -0.17], [-0.20, 0, 0], false);
    chassisGroup.add(sg);
  });

  // Subtle Matte-Black 4-Point Rear Touge Half-Cage
  const hTL = new THREE.Vector3(-0.50, 1.21, -0.58), hTR = new THREE.Vector3(0.50, 1.21, -0.58);
  makeStrut(new THREE.Vector3(-0.54, 0.26, -0.56), hTL, 0.016, 0.016, mats.rollCage);
  makeStrut(new THREE.Vector3( 0.54, 0.26, -0.56), hTR, 0.016, 0.016, mats.rollCage);
  makeStrut(hTL, hTR, 0.016, 0.016, mats.rollCage);
  makeStrut(hTL, new THREE.Vector3(-0.42, 0.70, -1.36), 0.014, 0.014, mats.rollCage);
  makeStrut(hTR, new THREE.Vector3( 0.42, 0.70, -1.36), 0.014, 0.014, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. WORKING HINGED POP-UP HEADLIGHTS, CIBIE FOGS, MIRRORS & SPOILERS
  // -----------------------------------------------------------------------
  // 1. Zero-Clipping Hinged Koito 7x6" Pop-Up Headlights (Named for carFactory exclusion!)
  const popUpPivots = [];
  const popOpenRad = 0.52;

  function buildMatchedPopUpLid(side, xMid, yHinge) {
    const segS = 6, segZ = 6, padS = 0.005, padZ = 0.004, thick = 0.009;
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
          pos.push(p[0] - xMid, p[1] + yOff - yHinge, p[2] - popZBack);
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
    const pFIn = evalTopDeckPoint(popZFront, side * popSIn);
    const pFOut = evalTopDeckPoint(popZFront, side * popSOut);
    const bayW = Math.abs(pFOut[0] - pFIn[0]);

    const pivot = new THREE.Group();
    pivot.name = `PopUpHeadlight_${side > 0 ? 'Left' : 'Right'}`;
    pivot.position.set(pHinge[0], pHinge[1], popZBack);
    pivot.rotation.x = -popOpenRad * state.popUpCurrent;
    chassisGroup.add(pivot);
    popUpPivots.push(pivot);

    addMesh(pivot, buildMatchedPopUpLid(side, pHinge[0], pHinge[1]), mats.popUpLid);

    // Shallow Koito 7x6" headlamp housing verified strictly inside closed bay!
    const bW = bayW - 0.024, bH = 0.095, bD = 0.044;
    const bucket = new THREE.Group();
    bucket.position.set(0, -0.118, 0.228);
    bucket.rotation.x = popOpenRad;
    pivot.add(bucket);
    addMesh(bucket, new THREE.BoxGeometry(bW, bH, bD), mats.trim);
    addMesh(bucket, new THREE.BoxGeometry(bW - 0.018, bH - 0.018, 0.008), mats.koitoLens, [0, 0, bD * 0.5 + 0.003], [0, 0, 0], false);
  });

  // 2. Iconic Yellow CIBIE T353 Bumper-Mounted Touge Fog Lamps (Named for carFactory exclusion!)
  const cibieFogs = new THREE.Group();
  cibieFogs.name = 'CibieFogLights';
  cibieFogs.visible = state.fogsOn;
  chassisGroup.add(cibieFogs);
  [-0.24, 0.24].forEach((fx) => {
    const pF = getFrontFacePoint(fx / 0.78, 0.36);
    const lamp = new THREE.Group();
    lamp.position.set(fx, 0.365, pF[2] + 0.010);
    addMesh(lamp, new THREE.BoxGeometry(0.145, 0.086, 0.056), mats.trim, [0, 0, 0]);
    addMesh(lamp, new THREE.BoxGeometry(0.130, 0.072, 0.010), mats.cibieFog, [0, 0, 0.028], [0, 0, 0], false);
    cibieFogs.add(lamp);
  });

  // 3. Boxy 80s Black Wing Mirrors, Flush Door Handles & Zero-Clipping Mudflaps
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * (getSideX(0.45, 0.81) - 0.01), 0.825, 0.45);
    addMesh(mir, new THREE.BoxGeometry(0.09, 0.024, 0.048), mats.pandaBlack, [side * 0.035, 0, 0]);
    addMesh(mir, new THREE.BoxGeometry(0.115, 0.072, 0.056), mats.pandaBlack, [side * 0.105, 0.022, -0.008]);
    chassisGroup.add(mir);

    addMesh(chassisGroup, new THREE.BoxGeometry(0.020, 0.032, 0.11), mats.trim, [side * (getSideX(-0.28, 0.73) + 0.004), 0.73, -0.28]);

    [zFront - archHalfSpan - 0.015, zRear - archHalfSpan - 0.015].forEach((fz) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.19, 0.105, 0.010), mats.rubber, [side * 0.640, 0.145, fz], [0.05, 0, 0]);
    });
  });

  // 4. Selectable Contoured Rear Hatch Spoilers (Clean / OEM Black Lip / Sculpted TRD N2 Ducktail)
  function buildCurvedHatchSpoiler(name, liftH, overhangZ) {
    const grp = new THREE.Group();
    grp.name = name;
    grp.visible = false;
    const seg = 20, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const pF = evalTopDeckPoint(-1.90, s * 0.96);
      const pB = getRearFacePoint(s * 0.96, getBeltY(zRearCorner));
      const env = Math.cos(s * Math.PI * 0.42);
      const lift = liftH * (0.55 + 0.45 * env);
      pos.push(
        pF[0], pF[1] - 0.002, pF[2],
        pB[0], pB[1] + lift,  pB[2] - overhangZ,
        pB[0], pB[1] + lift - 0.022, pB[2] - overhangZ,
        pB[0], pB[1] - 0.010, pB[2]
      );
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
    }
    idx.push(0, 1, 2, 0, 2, 3);
    const end = seg * 4;
    idx.push(end, end + 2, end + 1, end, end + 3, end + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    addMesh(grp, g, mats.pandaBlack);
    chassisGroup.add(grp);
    return grp;
  }

  const wingOemLip = buildCurvedHatchSpoiler('Wing_OemBlackLip', 0.048, 0.045);
  const wingTrdDuck = buildCurvedHatchSpoiler('Wing_TrdDucktail', 0.118, 0.115);

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + RS WATANABES)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.020, 22), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.024;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.112, 0.048), mats.caliper);
    cal.position.set(isFront ? -0.104 : 0.104, 0.012, -0.020);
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
  // G. PUBLIC RIG API (Standard Reference v1 + Pop-Ups + Carbon Hood + Custom Paint)
  // -----------------------------------------------------------------------
  function rebuildSideTextures() {
    const nextL = tex.makeSideSheet(true, state.isFujiwara, state.upperHex);
    const nextR = tex.makeSideSheet(false, state.isFujiwara, state.upperHex);
    mats.bodySideL.map = nextL; mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = nextR; mats.bodySideR.needsUpdate = true;
    curSideL.dispose(); curSideR.dispose();
    curSideL = nextL; curSideR = nextR;
  }

  function applyCarbonHood() {
    mats.hoodCenter.map = state.carbonHood ? tex.carbonTex : null;
    mats.hoodCenter.color.set(state.carbonHood ? '#ffffff' : state.upperHex);
    mats.hoodCenter.roughness = state.carbonHood ? 0.30 : 0.20;
    mats.hoodCenter.needsUpdate = true;

    mats.popUpLid.map = state.carbonHood ? tex.carbonTex : null;
    mats.popUpLid.color.set(state.carbonHood ? '#ffffff' : state.upperHex);
    mats.popUpLid.roughness = state.carbonHood ? 0.30 : 0.20;
    mats.popUpLid.needsUpdate = true;
  }

  function updateLights() {
    const lit = state.headlights && state.popUpTarget > 0.1;
    mats.koitoLens.emissiveIntensity = lit ? 2.0 : 0.0;
    mats.cibieFog.emissiveIntensity = (state.headlights && state.fogsOn) ? 1.6 : 0.15;

    mats.bumperLampL.map = state.headlights ? tex.bumperLampL : tex.bumperLampLOff;
    mats.bumperLampR.map = state.headlights ? tex.bumperLampR : tex.bumperLampROff;
    mats.bumperLampL.emissiveIntensity = state.headlights ? 0.38 : 0.0;
    mats.bumperLampR.emissiveIntensity = state.headlights ? 0.38 : 0.0;
    mats.bumperLampL.needsUpdate = mats.bumperLampR.needsUpdate = true;

    mats.tailBand.map = state.brakes ? tex.tailBrake : state.headlights ? tex.tailLit : tex.tailOff;
    mats.tailBand.emissiveMap = mats.tailBand.map;
    mats.tailBand.emissiveIntensity = state.brakes ? 2.8 : state.headlights ? 0.88 : 0.04;
    mats.tailBand.needsUpdate = true;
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
    else if (mode === 'sleepy') { state.headlights = true; state.popUpTarget = 0.45; }
    else { state.headlights = false; state.popUpTarget = 0.0; }
    updateLights();
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor(hex) {
      state.upperHex = hex;
      mats.bodyUpper.color.set(hex);
      mats.bodyDouble.color.set(hex);
      applyCarbonHood();
      rebuildSideTextures();
    },
    setLivery(mode) {
      state.isFujiwara = mode === 'rally';
      rebuildSideTextures();
    },
    setCarbonHood(on) { state.carbonHood = on; applyCarbonHood(); },
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(style) {
      state.spoiler = style;
      wingOemLip.visible  = style === 'oem';
      wingTrdDuck.visible = style === 'trd';
    },
    setLightPod(on) { state.fogsOn = on; cibieFogs.visible = on; updateLights(); },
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
  return buildAE86Trueno();
}
