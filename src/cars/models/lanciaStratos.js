import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'lancia_stratos_hf_1975',
  name: '1975 Lancia Stratos HF (Group 4)',
  chassis: 'Bertone Tipo 829 AR0 Mid-Engine Wedge',
  driver: 'Sandro Munari / Silvio Maiga #1',
  plate: 'TO L35847',
  engine: '2418cc Ferrari Dino 65° V6 DOHC',
  powerHp: 285,
  torqueNm: 280,
  weightKg: 960,
  drivetrain: 'MR (Transverse Mid-Engine RWD) + ZF LSD',
  dim: {
    length: 3.710,             // Ultra-compact exotic rally wedge!
    halfLength: 1.855,
    width: 1.850,              // Massive Group 4 wide rear fenders
    halfWidth: 0.925,
    height: 1.114,             // Razor-low 1.114m roof peak!
    wheelbase: 2.180,          // Ultra-short 2.18m wheelbase!
    zFront: 1.005,             // 850mm low wedge nose overhang
    zRear: -1.175,             // 680mm stubby truncated Kamm-tail overhang
    frontTrackHalf: 0.740,     // 230mm front tire -> outer 0.855m < 0.885m front flare!
    rearTrackHalf: 0.765,      // 295mm rear tire -> outer 0.912m < 0.925m rear flare!
    archRadius: 0.342,
    archCenterY: 0.312
  },
  colors: {
    alitaliaWhiteHex: '#f4f6f9',
    alitaliaGreenHex: '#007a3d',
    alitaliaRedHex: '#d91e2a',
    campagnoloGold: 0xdfb13b,
    alitaliaYellow: 0xfacc15,
    alitaliaRedRim: 0xd91e2a,
    darkTrim: 0x161920,
    rubber: 0x1e2126,
    caliperAlloy: 0x8e99a8,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (1975 ALITALIA #1 MONTE-CARLO)
// =========================================================================
function createStratosTextures() {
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

  const zFrontC = 1.790, zRearC = -1.840;
  const bodyLen = zFrontC - zRearC;

  // A. UN-MIRRORED LEFT (+X) & RIGHT (-X) SIDE BODY ALITALIA LIVERY SHEETS
  function makeSideLivery(isLeft, isRally) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.12) / 0.78, 0, 1)) * h;
      const poly = (pts, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        pts.forEach(([z, y], i) => {
          const px = zToX(z), py = yToY(y);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath(); ctx.fill();
      };

      if (!isRally) {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        // Crisp dark door shut-lines & iconic low Bertone side sill crease
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.30)'; ctx.lineWidth = 3;
        [0.54, -0.58].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
        return;
      }

      // Iconic 1975 Lancia Alitalia White, Emerald Green & Crimson Red Wedge Stripes!
      ctx.fillStyle = CAR_SPECS.colors.alitaliaWhiteHex;
      ctx.fillRect(0, 0, w, h);

      // Sweeping Emerald Green Alitalia Wedge rising along lower flank & wrapping rear wide haunch!
      poly([
        [1.79, 0.24], [1.79, 0.36], [0.58, 0.44], [-0.56, 0.56],
        [-1.38, 0.88], [-1.84, 0.88], [-1.84, 0.52], [-0.84, 0.38],
        [0.58, 0.26], [1.79, 0.16]
      ], CAR_SPECS.colors.alitaliaGreenHex);

      // Crisp Alitalia Red parallel wedge ribbon tucked cleanly along the upper green contour!
      poly([
        [1.79, 0.36], [1.79, 0.44], [0.58, 0.54], [-0.56, 0.68],
        [-1.18, 0.88], [-1.38, 0.88], [-0.56, 0.58], [0.58, 0.46]
      ], CAR_SPECS.colors.alitaliaRedHex);

      // Lower front nose green chin band
      poly([[1.79, 0.12], [1.79, 0.22], [1.22, 0.22], [1.22, 0.12]], CAR_SPECS.colors.alitaliaGreenHex);

      // Classic 1975 Rallye Monte-Carlo White/Red Door Number Plate "#1"
      const pw = 236, ph = 200;
      const px = zToX(-0.02) - pw * 0.5, py = yToY(0.75);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 5; ctx.strokeRect(px, py, pw, ph);
      ctx.fillStyle = '#d91e2a'; ctx.fillRect(px, py, pw, 42);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 20px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('RALLYE MONTE-CARLO', px + pw * 0.5, py + 21);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 128px Inter, sans-serif';
      ctx.fillText('1', px + pw * 0.5, py + 124);

      // Bold Italian "Alitalia" & "LANCIA" Side Typography (Always reads Left-to-Right!)
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 900 66px Inter, sans-serif';
      ctx.fillText('Alitalia', zToX(-1.38), yToY(0.68));
      ctx.fillStyle = '#111827';
      ctx.font = '900 38px Inter, sans-serif';
      ctx.fillText('LANCIA', zToX(-0.02), yToY(0.24));

      // Yellow PIRELLI & OLIO FIAT sponsor decals on front & rear flanks
      const spF = zToX(1.52);
      ctx.fillStyle = '#facc15'; ctx.fillRect(spF - 58, yToY(0.46), 116, 26);
      ctx.fillStyle = '#dc2626'; ctx.font = '900 19px Inter, sans-serif';
      ctx.fillText('PIRELLI', spF, yToY(0.46) + 14);

      const spR = zToX(-1.60);
      ctx.fillStyle = '#0b3c8c'; ctx.fillRect(spR - 58, yToY(0.36), 116, 28);
      ctx.fillStyle = '#facc15'; ctx.font = '900 18px Inter, sans-serif';
      ctx.fillText('OLIO FIAT', spR, yToY(0.36) + 15);

      // Door shut-lines
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)'; ctx.lineWidth = 3;
      [0.54, -0.58].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
    });
  }

  // B. WEDGE BONNET / FRONT CLAMSHELL ALITALIA LIVERY (1 - v UVs -> Upright from Front!)
  function makeHoodLivery(isRally) {
    return makeTex(1024, 1024, (ctx, w, h) => {
      if (!isRally) {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.24)'; ctx.lineWidth = 4;
        ctx.strokeRect(w * 0.08, h * 0.05, w * 0.84, h * 0.88);
        return;
      }

      ctx.fillStyle = CAR_SPECS.colors.alitaliaWhiteHex;
      ctx.fillRect(0, 0, w, h);

      // Iconic Alitalia Twin Green & Red V-Chevron Sweeping From Nose Tip Back Around Cowl!
      ctx.fillStyle = CAR_SPECS.colors.alitaliaGreenHex;
      ctx.beginPath();
      ctx.moveTo(w * 0.50, h * 0.96);
      ctx.lineTo(w * 0.10, h * 0.00);
      ctx.lineTo(w * 0.28, h * 0.00);
      ctx.lineTo(w * 0.50, h * 0.62);
      ctx.lineTo(w * 0.72, h * 0.00);
      ctx.lineTo(w * 0.90, h * 0.00);
      ctx.closePath(); ctx.fill();

      // Inner Crimson Red V-Chevron framing the white center triangle
      ctx.fillStyle = CAR_SPECS.colors.alitaliaRedHex;
      ctx.beginPath();
      ctx.moveTo(w * 0.50, h * 0.84);
      ctx.lineTo(w * 0.26, h * 0.00);
      ctx.lineTo(w * 0.34, h * 0.00);
      ctx.lineTo(w * 0.50, h * 0.56);
      ctx.lineTo(w * 0.66, h * 0.00);
      ctx.lineTo(w * 0.74, h * 0.00);
      ctx.closePath(); ctx.fill();

      // Monte-Carlo #1 Rally Plate & Upright "Alitalia" Nose Script
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.37, h * 0.14, w * 0.26, h * 0.24);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 6; ctx.strokeRect(w * 0.37, h * 0.14, w * 0.26, h * 0.24);
      ctx.fillStyle = '#d91e2a'; ctx.fillRect(w * 0.37, h * 0.14, w * 0.26, h * 0.05);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('MONTE-CARLO', w * 0.50, h * 0.165);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 132px Inter, sans-serif';
      ctx.fillText('1', w * 0.50, h * 0.285);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic 900 72px Inter, sans-serif';
      ctx.fillText('Alitalia', w * 0.50, h * 0.74);

      // Classic Blue Lancia Shield Emblem centered cleanly near nose tip
      ctx.fillStyle = '#0b3c8c';
      ctx.beginPath();
      ctx.moveTo(w * 0.455, h * 0.86); ctx.lineTo(w * 0.545, h * 0.86);
      ctx.lineTo(w * 0.535, h * 0.93); ctx.lineTo(w * 0.500, h * 0.96);
      ctx.lineTo(w * 0.465, h * 0.93); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; ctx.stroke();
    });
  }

  // C. ROOF LIVERY (Alitalia Green/Red Center Stripes + White Roof)
  function makeRoofLivery(isRally) {
    return makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = isRally ? CAR_SPECS.colors.alitaliaWhiteHex : '#ffffff';
      ctx.fillRect(0, 0, w, h);
      if (!isRally) return;
      ctx.fillStyle = CAR_SPECS.colors.alitaliaGreenHex;
      ctx.fillRect(w * 0.18, 0, w * 0.14, h);
      ctx.fillRect(w * 0.68, 0, w * 0.14, h);
      ctx.fillStyle = CAR_SPECS.colors.alitaliaRedHex;
      ctx.fillRect(w * 0.34, 0, w * 0.08, h);
      ctx.fillRect(w * 0.58, 0, w * 0.08, h);
    });
  }

  // D. HELICOPTER WINDSCREEN SUNSTRIP ("LANCIA · Alitalia" — Upright & Left-to-Right!)
  const sunstripRallyTex = makeTex(1024, 192, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.alitaliaGreenHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = CAR_SPECS.colors.alitaliaRedHex; ctx.fillRect(0, h - 22, w, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 92px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LANCIA   ·   Alitalia', w * 0.50, h * 0.44);
  });
  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // E. CARELLO HEADLIGHTS, ROUND TWIN TAILLIGHTS, MESH & TORINO PLATE ("TO L35847")
  const meshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#384150'; ctx.lineWidth = 3.5;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  }, true);

  const carelloLensTex = makeTex(256, 192, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
    g.addColorStop(0, '#fffef2'); g.addColorStop(0.55, '#eef5ff'); g.addColorStop(1, '#98aac2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let x = 10; x < w; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.40)' : 'rgba(15,23,42,0.14)';
      ctx.fillRect(x, 6, 3, h - 12);
    }
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // Iconic Stratos Round Dual-Ring Taillight (Outer Crimson Tail/Brake + Inner Amber Turn Center!)
  const makeRoundTailTex = (lit, brake) => makeTex(256, 256, (ctx, w, h) => {
    const cx = w * 0.5, cy = h * 0.5, r = w * 0.46;
    ctx.fillStyle = '#140507'; ctx.fillRect(0, 0, w, h);
    // Outer crimson brake/tail ring
    ctx.fillStyle = brake ? '#ff4444' : lit ? '#c8141e' : '#630c12';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    if (lit || brake) {
      const g = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 1.04);
      g.addColorStop(0, 'rgba(255, 100, 80, 0.20)');
      g.addColorStop(0.65, brake ? 'rgba(255, 130, 120, 0.96)' : 'rgba(255, 40, 40, 0.85)');
      g.addColorStop(1, 'rgba(180, 0, 0, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    // Concentric 70s Italian Fresnel rings
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3;
    [0.86, 0.72, 0.58].forEach((rf) => { ctx.beginPath(); ctx.arc(cx, cy, r * rf, 0, Math.PI * 2); ctx.stroke(); });
    // Center amber turn-signal bullseye!
    ctx.fillStyle = lit ? '#f59e0b' : '#9a5208';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 6; ctx.stroke();
  });

  // Authentic 1975 Black/White Italian Torino Rally Plate "TO L35847"
  const plateTex = makeTex(384, 192, (ctx, w, h) => {
    ctx.fillStyle = '#12151c'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 8; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#f97316'; ctx.font = '900 54px JetBrains Mono, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('TO', w * 0.24, h * 0.32);
    ctx.fillStyle = '#f8fafc'; ctx.font = '900 54px JetBrains Mono, monospace';
    ctx.fillText('L35', w * 0.66, h * 0.32);
    ctx.font = '900 72px JetBrains Mono, monospace';
    ctx.fillText('847', w * 0.50, h * 0.74);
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
    meshTex, carelloLensTex, plateTex,
    tailLit: makeRoundTailTex(true, false),
    tailBrake: makeRoundTailTex(true, true),
    tailOff: makeRoundTailTex(false, false)
  };
}

// =========================================================================
// 3. STAGGERED DEEP-DISH CAMPAGNOLO 5-SPOKE "COFFIN-SPOKE" WHEEL BUILDER
//    Front: 15x8" | Rear: Massive 15x12" Deep-Dish Group 4 Campagnolo!
// =========================================================================
function buildWheel(type, isRear, mats) {
  const isSnow = type === 'snow';
  const isAlitalia = type === 'gravel';
  const outerR = isSnow ? 0.316 : 0.312;
  const rimR   = 0.204;
  const width  = isSnow ? (isRear ? 0.195 : 0.175) : (isRear ? 0.292 : 0.228);
  // Iconic 1975 Alitalia mismatched wheel option: Bright Yellow front + Red rear!
  const rimMat = isAlitalia ? (isRear ? mats.alitaliaRedRim : mats.alitaliaYelRim) : mats.campagnoloGold;

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `CampagnoloWheel_${type}_${isRear ? 'Rear' : 'Front'}`;
  const hw = width / 2;
  const rLipInner = rimR - 0.016;
  const rHub = 0.062;
  // Massive iconic deep-dish setback on the wide 12" Group 4 rear wheels!
  const zSpokeFace = isRear ? hw * 0.16 : hw * 0.44;

  // 1. Hollow High-Sidewall 1970s Pirelli P7 Corsa / Snow Tire
  const tirePts = [
    new THREE.Vector2(rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(outerR - 0.026, -hw),
    new THREE.Vector2(outerR, -hw * 0.78),
    new THREE.Vector2(outerR,  hw * 0.78),
    new THREE.Vector2(outerR - 0.026,  hw),
    new THREE.Vector2(rimR - 0.004,  hw * 0.90)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true; tire.receiveShadow = true;
  wheelAssembly.add(tire);

  // 2. Stepped Deep-Dish Magnesium Campagnolo Rim Barrel (open center)
  const rimPts = [
    new THREE.Vector2(rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(rimR,         -hw * 0.88),
    new THREE.Vector2(rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,     hw * 0.92),
    new THREE.Vector2(rLipInner,     zSpokeFace + 0.018),
    new THREE.Vector2(rimR - 0.026,  zSpokeFace - 0.008),
    new THREE.Vector2(rimR - 0.026, -hw * 0.80),
    new THREE.Vector2(rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  // 3. Signature 5 Campagnolo "Coffin-Spokes" (flaring cleanly in the middle then tapering!)
  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.004;
  const spokeLen = spokeEnd - spokeStart, spokeMidX = (spokeStart + spokeEnd) * 0.5;
  const halfL = spokeLen * 0.5;
  const coffinShape = new THREE.Shape();
  coffinShape.moveTo(-halfL,        -0.022);
  coffinShape.lineTo(-halfL * 0.22, -0.036); // Iconic wider hexagonal "coffin" shoulder!
  coffinShape.lineTo( halfL,        -0.019);
  coffinShape.lineTo( halfL,         0.019);
  coffinShape.lineTo(-halfL * 0.22,  0.036);
  coffinShape.lineTo(-halfL,         0.022);
  coffinShape.closePath();

  const spokeGeo = new THREE.ExtrudeGeometry(coffinShape, {
    depth: 0.024, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2
  });
  spokeGeo.translate(0, 0, -0.012);

  for (let i = 0; i < 5; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / 5) * Math.PI * 2;
    const sp = new THREE.Mesh(spokeGeo, rimMat);
    sp.position.set(spokeMidX, 0, zSpokeFace);
    sp.rotation.y = 0.05;
    sp.castShadow = true;
    arm.add(sp);
    wheelAssembly.add(arm);
  }

  // 4. Deep-Set Magnesium Center Hub, Black Cap & 4 Classic Lancia Lug Bolts
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.008, 0.044, 20), rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zSpokeFace - 0.004;
  wheelAssembly.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 14), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zSpokeFace + 0.016;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0068, 0.0068, 0.018, 6); lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * 0.040, Math.sin(a) * 0.040, zSpokeFace + 0.017);
    wheelAssembly.add(lug);
  }

  // 5. Monte-Carlo Studded Snow Tread Lugs & Steel Ice Studs
  if (isSnow) {
    const lugBox = new THREE.BoxGeometry(0.011, 0.030, width * 0.84);
    const studBox = new THREE.BoxGeometry(0.009, 0.009, 0.009);
    for (let i = 0; i < 20; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / 20) * Math.PI * 2;
      const tl = new THREE.Mesh(lugBox, mats.rubber);
      tl.position.set(outerR, 0, 0); arm.add(tl);
      [-0.042, 0.042].forEach((sz) => {
        const st = new THREE.Mesh(studBox, mats.chrome);
        st.position.set(outerR + 0.006, 0, sz); arm.add(st);
      });
      wheelAssembly.add(arm);
    }
  }

  return { wheelAssembly, outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 1975 LANCIA STRATOS HF (GROUP 4) BUILDER
// =========================================================================
function buildLanciaStratos() {
  const state = {
    isRally: true,
    paintHex: '#f2b705',
    popUpTarget: 0.0,   // 0 = Closed Wedge, 0.48 = Half-Lift, 1.0 = Full UP
    popUpCurrent: 0.0,
    headlights: false,
    lightPod: true,
    roofWing: true,
    brakes: false
  };

  const tex = createStratosTextures();
  const root = new THREE.Group();
  root.name = 'Lancia_Stratos_HF_1975';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodySideL: new THREE.MeshPhysicalMaterial({ map: tex.sideLeftRally,  roughness: 0.20, metalness: 0.14, clearcoat: 0.96, clearcoatRoughness: 0.07 }),
    bodySideR: new THREE.MeshPhysicalMaterial({ map: tex.sideRightRally, roughness: 0.20, metalness: 0.14, clearcoat: 0.96, clearcoatRoughness: 0.07 }),
    hoodTop:   new THREE.MeshPhysicalMaterial({ map: tex.hoodRally,      roughness: 0.20, metalness: 0.14, clearcoat: 0.96, clearcoatRoughness: 0.07 }),
    roofTop:   new THREE.MeshPhysicalMaterial({ map: tex.roofRally,      roughness: 0.20, metalness: 0.14, clearcoat: 0.96, clearcoatRoughness: 0.07 }),
    bodySolid: new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9,         roughness: 0.20, metalness: 0.14, clearcoat: 0.96, clearcoatRoughness: 0.07 }),
    popUpLid:  new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9,         roughness: 0.20, metalness: 0.14, clearcoat: 0.96, clearcoatRoughness: 0.07 }),
    tailGreen: new THREE.MeshPhysicalMaterial({ color: 0x007a3d,         roughness: 0.22, metalness: 0.12, clearcoat: 0.92, clearcoatRoughness: 0.08 }),
    trim:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.16 }),
    trimDouble:new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.16, side: THREE.DoubleSide }),
    well:      new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    campagnoloGold: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.campagnoloGold, metalness: 0.68, roughness: 0.28 }),
    alitaliaYelRim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alitaliaYellow, metalness: 0.25, roughness: 0.26 }),
    alitaliaRedRim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alitaliaRedRim, metalness: 0.25, roughness: 0.26 }),
    alloy:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.86, roughness: 0.22 }),
    caliper:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperAlloy, metalness: 0.56, roughness: 0.36 }),
    chrome:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    redAccent: new THREE.MeshStandardMaterial({ color: 0xd91e2a, roughness: 0.38 }),
    amberLamp: new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xff8c00, emissiveIntensity: 0.35, roughness: 0.20 }),
    mesh:      new THREE.MeshStandardMaterial({ map: tex.meshTex, roughness: 0.58, metalness: 0.40, side: THREE.DoubleSide }),
    plate:     new THREE.MeshStandardMaterial({ map: tex.plateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    carelloLens: new THREE.MeshStandardMaterial({
      map: tex.carelloLensTex, color: 0xffffff, emissive: 0xfff3d4, emissiveIntensity: 0.0, roughness: 0.14
    }),
    podLens:   new THREE.MeshStandardMaterial({ color: 0xfffef4, emissive: 0xfff6dc, emissiveIntensity: 2.0, roughness: 0.10 }),
    tailDisc:  new THREE.MeshPhysicalMaterial({
      map: tex.tailLit, emissive: 0xff2222, emissiveMap: tex.tailLit, emissiveIntensity: 1.4, roughness: 0.10, clearcoat: 1.0
    }),
    glass:     new THREE.MeshPhysicalMaterial({
      color: 0x101c2a, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.46, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip:  new THREE.MeshStandardMaterial({ map: tex.sunstripRallyTex, roughness: 0.26 }),
    rollCage:  new THREE.MeshStandardMaterial({ color: 0x1f252e, metalness: 0.45, roughness: 0.36 }),
    seatDark:  new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.88 }),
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
  // A. MARCELLO GANDINI EXTREME WEDGE PARAMETRIC PROFILES (ZERO GAPS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -1.840;
  const zFrontCorner =  1.790;
  const sillY = 0.142;
  const archHalfSpan = 0.352;
  const archCircleR  = 0.342;
  const archBlendD   = 0.334;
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

  // Iconic Extreme Wedge Beltline: razor-low 42cm front nose rising steadily to high 85cm Kamm-tail!
  const beltPts = [
    [zRearCorner,  0.845],
    [-1.660,       0.858],
    [-1.180,       0.848], // High wide rear haunch over 15x12" Campagnolos
    [-0.680,       0.805],
    [-0.200,       0.730], // Low swooping cockpit door sill waist
    [ 0.560,       0.728], // Front cowl base of helicopter windshield
    [ 1.005,       0.708], // Front fender peak over front wheel
    [ 1.380,       0.605], // Steep dramatic Gandini wedge dive!
    [ 1.640,       0.495],
    [zFrontCorner, 0.425]  // Razor-sharp low wedge nose!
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
      return sillY + 0.036 * Math.pow(t, 1.4); // Sleek upward-tucked wedge chin
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.135 * Math.pow(t, 1.15); // High open Group 4 rear under-diffuser clearance!
    }
    return sillY;
  }

  // Dramatic Group 4 Widebody Rear Fenders (0.925m rear vs. 0.885m front vs. 0.818m tucked doors!)
  function getSideX(z, y) {
    let hw = 0.818;
    const dF = Math.abs(z - zFront);
    if (dF < 0.56) hw += 0.068 * Math.pow(Math.cos((dF / 0.56) * Math.PI * 0.5), 1.5);
    const dR = Math.abs(z - zRear);
    if (dR < 0.64) hw += 0.107 * Math.pow(Math.cos((dR / 0.64) * Math.PI * 0.5), 1.4);

    if (z > 1.38) {
      const t = THREE.MathUtils.clamp((z - 1.38) / (zFrontCorner - 1.38), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.720, Math.pow(t, 1.50));
    }
    if (z < -1.46) {
      const t = THREE.MathUtils.clamp((-1.46 - z) / (Math.abs(zRearCorner) - 1.46), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.875, Math.pow(t, 1.55));
    }

    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    const scale = hFrac < 0.22
      ? THREE.MathUtils.lerp(0.925, 0.996, hFrac / 0.22)
      : hFrac < 0.72
        ? THREE.MathUtils.lerp(0.996, 1.000, Math.sin(((hFrac - 0.22) / 0.50) * Math.PI * 0.5))
        : THREE.MathUtils.lerp(1.000, 0.945, Math.pow((hFrac - 0.72) / 0.28, 1.25));
    return hw * scale;
  }

  // Shared grids guaranteeing 0.000mm seam precision across Sides, Nose, Pop-Ups, Rear Louvers & Fascias!
  const sideYFracs = [0.00, 0.12, 0.26, 0.42, 0.56, 0.70, 0.84, 0.92, 1.00];
  const sFrontGrid = [-1.00, -0.90, -0.78, -0.66, -0.54, -0.42, -0.28, -0.14, 0.0, 0.14, 0.28, 0.42, 0.54, 0.66, 0.78, 0.90, 1.00];
  const sRearGrid  = [-1.00, -0.90, -0.78, -0.64, -0.48, -0.32, -0.16, 0.0, 0.16, 0.32, 0.48, 0.64, 0.78, 0.90, 1.00];

  const FRONT_TOP_CROWN = 0.012;
  const REAR_TOP_CROWN  = 0.018;

  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.072 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.30)), 0.75);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    // Razor-sharp protruding upper wedge nose overhanging the recessed lower radiator mouth!
    const zOverhang = THREE.MathUtils.lerp(-0.048, 0.022, Math.pow(vFrac, 0.85));
    const z = zFrontCorner + bow + zOverhang * edgeFade;
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.032 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.60)), 0.75);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    const z = zRearCorner - bow - 0.016 * vFrac * edgeFade; // Crisp Kamm-tail overhang!
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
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

    if (z >= 0.56) {
      const tF = THREE.MathUtils.clamp((z - 0.56) / (zFrontCorner - 0.56), 0, 1);
      const crown = THREE.MathUtils.lerp(0.018, FRONT_TOP_CROWN, tF);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 2.0);
    } else if (z <= -0.68) {
      const tR = THREE.MathUtils.clamp((-0.68 - z) / (Math.abs(zRearCorner) - 0.68), 0, 1);
      const crown = THREE.MathUtils.lerp(0.020, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 2.0);
    } else {
      y += 0.018 * edgeClamp;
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

  function buildCutoutTunnel(botPts, topPts, leftPts, rightPts, offsetVec, wallMat, backMat, uvScale = [1, 1]) {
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
        bUvs.push(u * uvScale[0], v * uvScale[1]);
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
  // B. WATERTIGHT WEDGE SIDE SKINS, FRONT CLAMSHELL W/ POP-UP BAYS, FRONT & KAMM-TAIL REAR
  // -----------------------------------------------------------------------
  const popZBack  = 1.240;
  const popZFront = 1.540;
  const popSIn    = 0.540;
  const popSOut   = 0.900;

  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.72, -1.66, -1.56, -0.78, -0.68, -0.42, -0.10, 0.25, 0.56,
    0.74, 1.005, 1.240, 1.380, 1.540, 1.660, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Group 4 Widebody Wedge Side Skins (Un-mirrored UVs!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - 0.12) / 0.78, 0, 1));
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

  // 2. Wedge Front Clamshell Hood WITH Real Open Pop-Up Bays + Louvered Mid-Engine V6 Rear Deck!
  (function buildClamshellAndRearEngineDeck() {
    const zHood = zStations.filter((z) => z >= 0.559);
    const nS = sFrontGrid.length, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.56) / (zFrontCorner - 0.56), 0, 1);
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
      const inPopZ = zMid > popZBack + 0.002 && zMid < popZFront - 0.002;
      const inRadZ = zMid > 0.75 && zMid < 1.05;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        if (inPopZ && absS > popSIn + 0.002 && absS < popSOut - 0.002) continue;
        if (inRadZ && absS < 0.419) continue; // Real recessed central front radiator exhaust grille!
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(idx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodTop);

    // Iconic Recessed Center Front Hood Radiator Exhaust Vent Grille!
    const zRad = zHood.filter((z) => z >= 0.739 && z <= 1.061);
    const sRad = sFrontGrid.filter((s) => Math.abs(s) <= 0.421);
    buildCutoutTunnel(
      sRad.map((s) => evalTopDeckPoint(zRad[0], s)),
      sRad.map((s) => evalTopDeckPoint(zRad[zRad.length - 1], s)),
      zRad.map((z) => evalTopDeckPoint(z, -0.42)),
      zRad.map((z) => evalTopDeckPoint(z,  0.42)),
      [0, -0.028, -0.012], mats.trimDouble, mats.mesh, [3.0, 1.4]
    );
    for (let k = 1; k <= 4; k++) {
      const zSl = THREE.MathUtils.lerp(zRad[0], zRad[zRad.length - 1], k / 5);
      const pL = evalTopDeckPoint(zSl, -0.42), pR = evalTopDeckPoint(zSl, 0.42);
      makeStrut(new THREE.Vector3(pL[0], pL[1] + 0.001, pL[2]), new THREE.Vector3(pR[0], pR[1] + 0.001, pR[2]), 0.006, 0.006, mats.trim);
    }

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

    // Rear Mid-Engine Clamshell Deck with Recessed Matte-Black Stepped Dino V6 Louver Bay!
    const zRearD = zStations.filter((z) => z <= -0.679);
    const nSR = sRearGrid.length, rPos = [], rIdx = [];
    for (let iz = 0; iz < zRearD.length; iz++) {
      for (let is = 0; is < nSR; is++) {
        const p = evalTopDeckPoint(zRearD[iz], sRearGrid[is]);
        rPos.push(p[0], p[1], p[2]);
      }
    }
    for (let iz = 0; iz < zRearD.length - 1; iz++) {
      const zMid = (zRearD[iz] + zRearD[iz + 1]) * 0.5;
      const isEngBay = zMid > -1.65 && zMid < -0.78;
      for (let is = 0; is < nSR - 1; is++) {
        const absS = Math.abs((sRearGrid[is] + sRearGrid[is + 1]) * 0.5);
        if (isEngBay && absS < 0.479) continue;
        const a = iz * nSR + is, b = a + 1, d = (iz + 1) * nSR + is, c = d + 1;
        rIdx.push(a, d, b, b, d, c);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rGeo.setIndex(rIdx); rGeo.computeVertexNormals();
    addMesh(chassisGroup, rGeo, mats.bodySolid);

    // Matte-black recessed Dino V6 rear engine bay + iconic 7 stepped horizontal louvers!
    const zEng = zRearD.filter((z) => z >= -1.661 && z <= -0.779);
    const sEng = sRearGrid.filter((s) => Math.abs(s) <= 0.481);
    buildCutoutTunnel(
      sEng.map((s) => evalTopDeckPoint(zEng[0], s)),
      sEng.map((s) => evalTopDeckPoint(zEng[zEng.length - 1], s)),
      zEng.map((z) => evalTopDeckPoint(z, -0.48)),
      zEng.map((z) => evalTopDeckPoint(z,  0.48)),
      [0, -0.055, 0], mats.trimDouble, mats.mesh, [3.0, 2.5]
    );
    for (let k = 0; k < 7; k++) {
      const zSl = THREE.MathUtils.lerp(-0.82, -1.60, k / 6);
      const pC = evalTopDeckPoint(zSl, 0);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.80, 0.016, 0.095), mats.trim, [0, pC[1] + 0.008, zSl], [0.22, 0, 0]);
    }

    // Door-top shoulder strips
    const zSh = zStations.filter((z) => z >= -0.681 && z <= 0.561);
    const sBand = [0.78, 0.88, 1.00];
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

  // 3. RAZOR-LOW FRONT WEDGE FASCIA WITH WIDE RECESSED GRILLE, BUMPERETTES & AMBER LAMPS
  (function buildFrontFasciaStratos() {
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
        // Wide low rectangular Stratos radiator mouth
        if (absS < 0.779 && fMid > 0.121 && fMid < 0.839) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.tailGreen);

    const sGr = sFrontGrid.filter((s) => Math.abs(s) <= 0.781);
    const yGr = yGrid.slice(1, 7);
    buildCutoutTunnel(
      sGr.map((s) => getFrontFacePoint(s, yGr[0])),
      sGr.map((s) => getFrontFacePoint(s, yGr[yGr.length - 1])),
      yGr.map((y) => getFrontFacePoint(-0.78, y)),
      yGr.map((y) => getFrontFacePoint( 0.78, y)),
      [0, 0, -0.075], mats.trimDouble, mats.mesh, [3.6, 1.0]
    );

    // Twin matte-black rubber bumperettes, flanking orange indicator lamps & Torino front plate!
    const yMid = (yGr[0] + yGr[yGr.length - 1]) * 0.5;
    [-0.44, 0.44].forEach((sB) => {
      const pB = getFrontFacePoint(sB, yMid);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.055, 0.18, 0.085), mats.trim, [pB[0], yMid, pB[2] + 0.015]);
    });
    [-0.64, 0.64].forEach((sL) => {
      const pL = getFrontFacePoint(sL, yMid);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.14, 0.068, 0.032), mats.amberLamp, [pL[0], yMid + 0.015, pL[2] - 0.015], [0, 0, 0], false);
    });
    const pPlF = getFrontFacePoint(0, yMid);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.115, 0.012), mats.plate, [0, yMid - 0.01, pPlF[2] + 0.018], [0, 0, 0], false);
  })();

  // 4. ICONIC TRUNCATED KAMM-TAIL REAR END: RECESSED MESH GRILLE, TWIN ROUND TAILLIGHTS,
  //    UPTURNED INTEGRATED DUCKTAIL LIP & TWIN ANSA EXHAUST PIPES!
  (function buildRearKammTail() {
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
        // Full-width recessed matte-black rear engine heat-extraction mesh grille!
        if (absS < 0.899 && fMid > 0.261 && fMid < 0.839) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.tailGreen);

    const sGr = sRearGrid.filter((s) => Math.abs(s) <= 0.901);
    const yGr = yGrid.slice(2, 7);
    buildCutoutTunnel(
      sGr.map((s) => getRearFacePoint(s, yGr[0])),
      sGr.map((s) => getRearFacePoint(s, yGr[yGr.length - 1])),
      yGr.map((y) => getRearFacePoint(-0.90, y)),
      yGr.map((y) => getRearFacePoint( 0.90, y)),
      [0, 0, +0.072], mats.trimDouble, mats.mesh, [4.5, 1.4]
    );

    // Twin Iconic Round Stratos Taillight Pods (recessed cleanly inside outer corners of Kamm-tail grille!)
    const yTL = (yGr[0] + yGr[yGr.length - 1]) * 0.5 + 0.015;
    [-0.72, 0.72].forEach((sTL) => {
      const pTL = getRearFacePoint(sTL, yTL);
      const pod = new THREE.Group();
      pod.position.set(pTL[0], yTL, pTL[2] + 0.015);
      chassisGroup.add(pod);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 10, 24), mats.trim);
      pod.add(bezel);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.055, 22), mats.trim);
      cup.rotation.x = Math.PI / 2; cup.position.z = 0.028; pod.add(cup);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.076, 24), mats.tailDisc);
      lens.rotation.y = Math.PI; lens.position.z = -0.004; pod.add(lens);
    });

    // Centered Italian Torino Rear Plate ("TO L35847") + Twin Chrome ANSA Rally Exhaust Pipes!
    const pPlR = getRearFacePoint(0, yTL - 0.02);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.28, 0.145, 0.012), mats.plate, [0, yTL - 0.02, pPlR[2] + 0.025], [0, Math.PI, 0], false);

    // Twin central-right ANSA chrome exhaust tips peeking below the high Kamm-tail!
    [-0.14, -0.26].forEach((ex) => {
      const pEx = getRearFacePoint(ex, yBot);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.30, 14), mats.chrome);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(pEx[0], 0.255, pEx[2] + 0.06);
      chassisGroup.add(pipe);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 12), mats.well);
      bore.rotation.x = Math.PI / 2; bore.position.set(pEx[0], 0.255, pEx[2] - 0.092);
      chassisGroup.add(bore);
    });
    // Exposed aluminum gearbox casing peeking authentically beneath the high open Kamm-tail!
    addMesh(chassisGroup, new THREE.BoxGeometry(0.46, 0.18, 0.34), mats.alloy, [0, 0.26, -1.62], [0, 0, 0], false);

    // Signature Upturned Integrated Stratos Kamm-Tail Ducktail Lip Spoiler!
    (function buildDucktailLip() {
      const seg = 18, pos = [], idx = [];
      for (let i = 0; i <= seg; i++) {
        const s = (i / seg) * 2 - 1;
        const pEdge = getRearFacePoint(s * 0.96, yTop);
        const env = Math.cos(s * Math.PI * 0.42);
        const lift = 0.072 * (0.45 + 0.55 * env);
        const back = -0.078 * (0.55 + 0.45 * env);
        pos.push(
          pEdge[0], pEdge[1] - 0.004, pEdge[2] + 0.10,
          pEdge[0], pEdge[1] + lift,  pEdge[2] + back,
          pEdge[0], pEdge[1] + lift - 0.022, pEdge[2] + back,
          pEdge[0], pEdge[1] - 0.018, pEdge[2] + 0.02
        );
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
      addMesh(chassisGroup, dg, mats.tailGreen);
    })();
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.435;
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
  // C. ICONIC WRAP-AROUND "HELICOPTER" PANORAMIC WINDSHIELD, LOW BUBBLE ROOF
  //    & FLYING MID-ENGINE BUTTRESS SAILS!
  // -----------------------------------------------------------------------
  const N_ARC = 28; // Semicircular panoramic wrap-around canopy stations (-135° to +135°!)
  function makeHelicopterArc(zCenter, rx, rz, yEdge, crownY) {
    const pts = [];
    for (let j = 0; j <= N_ARC; j++) {
      const u = j / N_ARC; // 0 = right side (-X), 0.5 = front center (+Z), 1 = left side (+X)
      const theta = THREE.MathUtils.lerp(-Math.PI * 0.62, Math.PI * 0.62, u);
      const x = Math.sin(theta) * rx;
      const z = zCenter + Math.cos(theta) * rz;
      const centerFactor = Math.max(0, Math.cos(theta));
      const y = yEdge + crownY * centerFactor;
      pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }

  const lerpArc = (a, b, t) => a.map((p, i) => p.clone().lerp(b[i], t));

  function loftArcCurves(curves, mat, castShadow = true) {
    const pos = [], uvs = [], idx = [], rows = curves.length;
    for (let i = 0; i < rows; i++) {
      const v = rows > 1 ? i / (rows - 1) : 0;
      for (let j = 0; j <= N_ARC; j++) {
        const p = curves[i][j];
        pos.push(p.x, p.y, p.z);
        uvs.push(j / N_ARC, v);
      }
    }
    const stride = N_ARC + 1;
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < N_ARC; j++) {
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

  // Base of wrap-around canopy seated cleanly into cowl (+0.60) and curving back along both doors (-0.18)!
  const canopyBotArc = makeHelicopterArc(-0.02, 0.725, 0.64, 0.724, 0.018);
  // Top of wrap-around canopy meeting the razor-low 1.114m helmet-bubble roof!
  const canopyTopArc = makeHelicopterArc(-0.18, 0.565, 0.42, 1.084, 0.028);

  const wsRows = Array.from({ length: 6 }, (_, i) => lerpArc(canopyBotArc, canopyTopArc, (i / 5) * 0.80));
  const wsSunMid = lerpArc(canopyBotArc, canopyTopArc, 0.90);
  loftArcCurves(wsRows, mats.glass, false);
  loftArcCurves([wsRows[wsRows.length - 1], wsSunMid, canopyTopArc], mats.sunstrip, true);

  // Matte-black wrap-around perimeter rubber weatherstrip & signature single sweeping center wiper!
  buildTrimTube(canopyBotArc, 0.009, mats.trim, false, 36);
  buildTrimTube(canopyTopArc, 0.009, mats.trim, false, 36);
  makeStrut(new THREE.Vector3(0, 0.748, 0.625), new THREE.Vector3(0.32, 0.945, 0.365), 0.006, 0.005, mats.trim);

  // Compact Low Helmet-Bubble Roof Panel (exact peak Y = 1.114m!)
  (function buildStratosRoof() {
    const rearEdge = Array.from({ length: N_ARC + 1 }, (_, j) => {
      const s = (j / N_ARC) * 2 - 1;
      return new THREE.Vector3(s * 0.545, 1.078 + 0.026 * (1 - s * s), -0.680 - 0.020 * (1 - s * s));
    });
    const midEdge = canopyTopArc.map((p, j) => p.clone().lerp(rearEdge[j], 0.5));
    midEdge.forEach((p) => { p.y += 0.010; });
    loftArcCurves([canopyTopArc, midEdge, rearEdge], mats.roofTop, true);

    // Recessed vertical rear cabin window between roof & mid-engine V6 bay!
    const rearBot = Array.from({ length: N_ARC + 1 }, (_, j) => {
      const s = (j / N_ARC) * 2 - 1;
      const p = evalTopDeckPoint(-0.74, s * 0.76);
      return new THREE.Vector3(p[0], p[1] - 0.006, p[2]);
    });
    loftArcCurves([rearEdge, rearBot], mats.glass, false);
    buildTrimTube(rearEdge, 0.009, mats.trim, false, 24);
  })();

  // Side Window Rear Triangles & Iconic Swept Stratos Flying Buttress Sails!
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_ARC : 0;
    const pCanBot = canopyBotArc[ei].clone();
    const pCanTop = canopyTopArc[ei].clone();
    const pRoofRear = new THREE.Vector3(side * 0.545, 1.078, -0.680);
    const pBeltMid = new THREE.Vector3(...evalTopDeckPoint(-0.56, side * 0.92));
    const pButtressTail = new THREE.Vector3(...evalTopDeckPoint(-1.42, side * 0.86));

    // Side door glass triangle behind wrap-around windshield
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      pCanBot.x, pCanBot.y, pCanBot.z,
      pBeltMid.x, pBeltMid.y - 0.008, pBeltMid.z,
      pRoofRear.x, pRoofRear.y, pRoofRear.z,
      pCanTop.x, pCanTop.y, pCanTop.z
    ], 3));
    gGeo.setIndex(side > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
    gGeo.computeVertexNormals();
    addMesh(chassisGroup, gGeo, mats.glass, [0, 0, 0], [0, 0, 0], false);

    // Sculpted Flying Mid-Engine Buttress Sail sweeping from rear roof down into rear fenders!
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      pBeltMid.x, pBeltMid.y - 0.006, pBeltMid.z,
      pButtressTail.x, pButtressTail.y - 0.006, pButtressTail.z,
      pRoofRear.x, pRoofRear.y, pRoofRear.z
    ], 3));
    bGeo.setIndex(side > 0 ? [0, 2, 1] : [0, 1, 2]);
    bGeo.computeVertexNormals();
    addMesh(chassisGroup, bGeo, mats.bodySolid);

    // Clean thick buttress ridge & B-pillar framing
    makeStrut(pRoofRear, pButtressTail, 0.028, 0.036, mats.bodySolid);
    makeStrut(pBeltMid, pRoofRear, 0.022, 0.024, mats.bodySolid);
    makeStrut(pCanTop, pRoofRear, 0.018, 0.018, mats.bodySolid);
    makeStrut(pCanBot, pCanTop, 0.014, 0.014, mats.trim);
    buildTrimTube([pCanBot, pBeltMid], 0.008, mats.trim, false, 12);
  });

  // -----------------------------------------------------------------------
  // D. COMPACT LHD GROUP 4 COCKPIT & FIA ROLL CAGE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.18, 0.04, 1.24), mats.interiorDark, [0, 0.22, -0.10], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.20, 0.18, 0.28), mats.trim, [0, 0.62, 0.34], [0, 0, 0], false);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.130, 0.015, 10, 18), mats.trim);
  sw.position.set(0.28, 0.68, 0.14); sw.rotation.x = 0.22;
  chassisGroup.add(sw);
  [-0.28, 0.28].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.24, -0.22);
    addMesh(sg, new THREE.BoxGeometry(0.36, 0.08, 0.42), mats.seatDark, [0, 0.05, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.36, 0.56, 0.08), mats.seatDark, [0, 0.34, -0.16], [-0.28, 0, 0]);
    chassisGroup.add(sg);
  });
  const mTL = new THREE.Vector3(-0.46, 1.04, -0.58), mTR = new THREE.Vector3(0.46, 1.04, -0.58);
  makeStrut(new THREE.Vector3(-0.52, 0.24, -0.54), mTL, 0.018, 0.018, mats.rollCage);
  makeStrut(new THREE.Vector3( 0.52, 0.24, -0.54), mTR, 0.018, 0.018, mats.rollCage);
  makeStrut(mTL, mTR, 0.018, 0.018, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. WORKING POP-UP HEADLIGHTS, ROOF WING, CARELLO RALLY POD & MUDFLAPS
  // -----------------------------------------------------------------------
  // 1. Articulated Zero-Clipping Pop-Up Headlights (Named for carFactory exclusion!)
  const popUpPivots = [];
  const popOpenRad = 0.56;

  function buildContouredPopUpLid(side, xMid, yHinge) {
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
    chassisGroup.add(pivot);
    popUpPivots.push(pivot);

    addMesh(pivot, buildContouredPopUpLid(side, pHinge[0], pHinge[1]), mats.popUpLid);

    // Shallow Carello headlamp housing verified strictly inside closed bay!
    const bW = bayW - 0.028, bH = 0.088, bD = 0.044;
    const bucket = new THREE.Group();
    bucket.position.set(0, -0.118, 0.215);
    bucket.rotation.x = popOpenRad;
    pivot.add(bucket);
    addMesh(bucket, new THREE.BoxGeometry(bW, bH, bD), mats.trim);
    addMesh(bucket, new THREE.BoxGeometry(bW - 0.018, bH - 0.018, 0.008), mats.carelloLens, [0, 0, bD * 0.5 + 0.003], [0, 0, 0], false);
  });

  // 2. Iconic Stratos Matte-Black Roof-Edge Wing Spoiler (Named for carFactory exclusion!)
  const roofWing = new THREE.Group();
  roofWing.name = 'Wing_RoofStratos';
  roofWing.position.set(0, 1.078, -0.68);
  addMesh(roofWing, new THREE.BoxGeometry(1.16, 0.036, 0.20), mats.trim, [0, 0.048, -0.05], [0.16, 0, 0]);
  [-0.56, 0.56].forEach((sx) => addMesh(roofWing, new THREE.BoxGeometry(0.036, 0.095, 0.22), mats.trim, [sx, 0.02, -0.04]));
  chassisGroup.add(roofWing);

  // 3. Iconic Group 4 4-Lamp Carello Nose Rally Light Pod (Named for carFactory exclusion!)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'LightPod_Stratos';
  lightPodGroup.visible = state.lightPod;
  chassisGroup.add(lightPodGroup);

  const podBase = evalTopDeckPoint(1.58, 0);
  addMesh(lightPodGroup, new THREE.BoxGeometry(0.92, 0.135, 0.22), mats.bodySolid, [0, podBase[1] + 0.048, 1.56], [0.24, 0, 0]);
  [-0.34, -0.115, 0.115, 0.34].forEach((px, idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(px, podBase[1] + 0.056, 1.675);
    lamp.rotation.y = idx === 0 ? -0.10 : idx === 3 ? 0.10 : 0;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.070, 0.09, 14), mats.trim);
    b.rotation.x = Math.PI / 2; lamp.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.020, 14), mats.podLens);
    l.rotation.x = Math.PI / 2; l.position.z = 0.044; lamp.add(l);
    lightPodGroup.add(lamp);
  });

  // 4. Aerodynamic Vitaloni Bullet Mirrors, Side Intakes & Zero-Clipping Red Group 4 Mudflaps
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * (getSideX(0.32, 0.72) - 0.01), 0.75, 0.32);
    addMesh(mir, new THREE.BoxGeometry(0.07, 0.022, 0.045), mats.trim, [side * 0.035, 0.015, 0]);
    const cap = addMesh(mir, new THREE.ConeGeometry(0.048, 0.11, 10), mats.trim, [side * 0.085, 0.035, 0.01], [Math.PI / 2, 0, 0]);
    chassisGroup.add(mir);

    // Recessed mid-engine side cooling air intake scoop ahead of wide rear wheel!
    const xScoop = side * (getSideX(-0.66, 0.56) + 0.008);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.024, 0.18, 0.24), mats.well, [xScoop, 0.54, -0.68], [0, 0, 0], false);

    // Zero-clipping red Group 4 rally mudflaps strictly behind front & rear arches!
    [zFront - archHalfSpan - 0.015, zRear - archHalfSpan - 0.015].forEach((fz, i) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(i === 1 ? 0.30 : 0.24, 0.145, 0.012), mats.redAccent, [side * (i === 1 ? 0.74 : 0.70), 0.16, fz], [0.06, 0, 0]);
    });
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (STAGGERED DEEP-DISH CAMPAGNOLOS)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.022, 22), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.025;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.120, 0.050), mats.caliper);
    cal.position.set(isFront ? -0.110 : 0.110, 0.012, -0.022);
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
    let curR = CAR_SPECS.dim.archCenterY;
    wheelRig.sideGroups.forEach((m, idx) => {
      while (m.children.length) {
        const old = m.children[0];
        old.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
        m.remove(old);
      }
      const res = buildWheel(type, wheelRig.isRearFlags[idx], mats);
      curR = res.outerR;
      m.add(res.wheelAssembly);
    });
    wheelRig.allPivots.forEach((p) => { p.position.y = curR; });
  }
  setTireSetup('tarmac');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 + Pop-Up Animation + Custom Paint)
  // -----------------------------------------------------------------------
  function updateLights() {
    const lit = state.headlights && state.popUpTarget > 0.1;
    mats.carelloLens.emissiveIntensity = lit ? 2.0 : 0.0;
    mats.podLens.emissiveIntensity = (state.headlights || state.lightPod) ? 2.0 : 0.0;
    mats.tailDisc.map = state.brakes ? tex.tailBrake : tex.tailLit;
    mats.tailDisc.emissiveMap = mats.tailDisc.map;
    mats.tailDisc.emissiveIntensity = state.brakes ? 2.9 : 1.35;
    mats.tailDisc.needsUpdate = true;
  }

  function updatePopUps(dt) {
    const diff = state.popUpTarget - state.popUpCurrent;
    if (Math.abs(diff) > 0.001) {
      state.popUpCurrent += diff * Math.min(1, dt * 7.5);
      popUpPivots.forEach((p) => { p.rotation.x = -popOpenRad * state.popUpCurrent; });
    }
  }

  function applyPaintAndLivery() {
    const isR = state.isRally;
    const tint = isR ? new THREE.Color(0xffffff) : new THREE.Color(state.paintHex);

    mats.bodySideL.map = isR ? tex.sideLeftRally : tex.sideLeftClean; mats.bodySideL.color.copy(tint); mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = isR ? tex.sideRightRally : tex.sideRightClean; mats.bodySideR.color.copy(tint); mats.bodySideR.needsUpdate = true;
    mats.hoodTop.map   = isR ? tex.hoodRally : tex.hoodClean; mats.hoodTop.color.copy(tint); mats.hoodTop.needsUpdate = true;
    mats.roofTop.map   = isR ? tex.roofRally : tex.roofClean; mats.roofTop.color.copy(tint); mats.roofTop.needsUpdate = true;
    mats.sunstrip.map  = isR ? tex.sunstripRallyTex : tex.sunstripCleanTex; mats.sunstrip.needsUpdate = true;

    mats.bodySolid.color.set(isR ? CAR_SPECS.colors.alitaliaWhiteHex : state.paintHex);
    mats.popUpLid.color.set(isR ? CAR_SPECS.colors.alitaliaWhiteHex : state.paintHex);
    mats.tailGreen.color.set(isR ? CAR_SPECS.colors.alitaliaGreenHex : state.paintHex);
  }

  function setHeadlightMode(mode) {
    if (mode === 'up') { state.headlights = true; state.popUpTarget = 1.0; }
    else if (mode === 'sleepy') { state.headlights = true; state.popUpTarget = 0.48; }
    else { state.headlights = false; state.popUpTarget = 0.0; }
    updateLights();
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
    setSpoiler(on) { state.roofWing = on !== false && on !== 'none'; roofWing.visible = state.roofWing; },
    setLightPod(on) { state.lightPod = on; lightPodGroup.visible = on; updateLights(); },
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
  return buildLanciaStratos();
}
