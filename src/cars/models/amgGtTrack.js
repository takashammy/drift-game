import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'mercedes_amg_gt_track_series_2022',
  name: '2022 Mercedes-AMG GT Track Series',
  chassis: 'C190 Customer Racing Carbon Coupe (1 of 55)',
  driver: 'AMG Affalterbach 55th Anniversary #55',
  plate: 'AMG GT 55',
  engine: 'M178 LS2 3982cc Flat-Plane Biturbo V8',
  powerHp: 734,
  torqueNm: 850,
  weightKg: 1400,
  drivetrain: 'FMR (Front-Mid Engine RWD) + Hewland 6-Spd Sequential',
  dim: {
    length: 4.660,             // Full tip-to-tip incl. protruding carbon splitter & rear wing
    halfLength: 2.330,
    width: 2.024,              // Ultra-wide muscular Black Series / Track Series carbon fenders!
    halfWidth: 1.012,
    height: 1.268,             // Razor-low cab-rearward GT coupe roofline
    wheelbase: 2.630,
    zFront: 1.320,             // Dramatic long front hood + short rear overhang!
    zRear: -1.310,
    frontTrackHalf: 0.840,     // 12x18" racing slick (outer 0.98m < 1.012m fender = zero poke!)
    rearTrackHalf: 0.848,      // 13x18" racing slick (outer 0.996m < 1.012m haunch = zero poke!)
    archRadius: 0.362,
    archCenterY: 0.340
  },
  colors: {
    silverMagnoHex: '#b8c0ca',
    anthraciteHex: '#252a32',
    amgRedHex: '#c8102e',
    petronasTealHex: '#00d2be',
    magmaBeamHex: '#f97316',
    satinBlackRim: 0x1e2229,
    forgedGoldRim: 0xc29e52,
    titaniumRim: 0xa6b0be,
    darkTrim: 0x15181e,
    rubber: 0x1d2025,
    caliperYellow: 0xeab308,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (TRACK SERIES #55, PANAMERICANA, CARBON)
// =========================================================================
function createAmgTrackTextures() {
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

  const zFrontC = 2.075, zRearC = -1.995;
  const bodyLen = zFrontC - zRearC;

  // Helper: crisp diagonal AMG 5-stripe logo mark
  function drawAmgSlashes(ctx, x, y, h, col) {
    ctx.fillStyle = col;
    for (let i = 0; i < 5; i++) {
      const wBar = 4 + i * 2.5;
      const x0 = x + i * 14;
      ctx.beginPath();
      ctx.moveTo(x0, y + h); ctx.lineTo(x0 + wBar, y + h);
      ctx.lineTo(x0 + wBar + h * 0.48, y); ctx.lineTo(x0 + h * 0.48, y);
      ctx.closePath(); ctx.fill();
    }
  }

  // A. UN-MIRRORED LEFT (+X) & RIGHT (-X) SIDE BODY LIVERY SHEETS
  function makeSideLivery(mode, isLeft) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.12) / 0.80, 0, 1)) * h;
      const poly = (pts, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        pts.forEach(([z, y], i) => {
          const px = zToX(z), py = yToY(y);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath(); ctx.fill();
      };

      if (mode === 'clean') {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)'; ctx.lineWidth = 3;
        [0.42, -0.78].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
        return;
      }

      const isTrack55 = mode === 'track55';
      const isPetronas = mode === 'petronas';
      const baseCol   = isTrack55 ? CAR_SPECS.colors.silverMagnoHex : isPetronas ? '#1c2129' : CAR_SPECS.colors.magmaBeamHex;
      const darkCol   = isTrack55 ? '#262c36' : isPetronas ? '#10141a' : '#181c22';
      const accentCol = isTrack55 ? CAR_SPECS.colors.amgRedHex : isPetronas ? CAR_SPECS.colors.petronasTealHex : '#14171d';

      ctx.fillStyle = baseCol; ctx.fillRect(0, 0, w, h);

      // Iconic Affalterbach Track Series Anthracite Lower Flank Wedge sweeping up across rear haunch!
      poly([
        [zFrontC, 0.12], [zFrontC, 0.28], [0.70, 0.36], [-0.40, 0.44],
        [-1.32, 0.70], [zRearC, 0.74], [zRearC, 0.12]
      ], darkCol);

      // Razor-sharp Crimson Red (or Petronas Teal) geometric speed slash separating upper & lower flanks!
      poly([
        [0.72, 0.36], [-0.42, 0.44], [-1.34, 0.70], [-1.52, 0.73],
        [-1.52, 0.66], [-0.42, 0.39], [0.72, 0.32]
      ], accentCol);
      // Secondary crisp front-fender extractor slash
      poly([[0.82, 0.44], [0.58, 0.42], [0.48, 0.70], [0.64, 0.72]], darkCol);
      poly([[0.64, 0.72], [0.69, 0.72], [0.85, 0.44], [0.80, 0.44]], accentCol);

      // Bold "55" Anniversary Heritage Number & "AMG" Door Typography (Reads Left-to-Right on BOTH sides!)
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const doorCX = zToX(-0.18);
      ctx.fillStyle = isPetronas ? '#f8fafc' : '#111827';
      ctx.font = 'italic 900 132px Inter, sans-serif';
      ctx.fillText('55', doorCX, yToY(0.64));

      ctx.fillStyle = isTrack55 ? '#f8fafc' : isPetronas ? CAR_SPECS.colors.petronasTealHex : '#f8fafc';
      ctx.font = 'italic 900 44px Inter, sans-serif';
      ctx.fillText('TRACK SERIES', doorCX, yToY(0.26));

      // Rear fender "AMG" badge lettering
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 900 54px Inter, sans-serif';
      ctx.fillText('AMG', zToX(-1.56), yToY(0.46));

      // Front bumper cheek MICHELIN / BILSTEIN sponsor tags
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText('BILSTEIN', zToX(1.74), yToY(0.24));
      ctx.restore();

      // Clean door shut lines
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.42)'; ctx.lineWidth = 3;
      [0.42, -0.78].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
    });
  }

  // B. LONG V8 BONNET LIVERY (1 - v UVs -> Canvas TOP = cowl, BOTTOM = front nose, upright from front!)
  function makeHoodLivery(mode) {
    return makeTex(1024, 1024, (ctx, w, h) => {
      if (mode === 'clean') {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)'; ctx.lineWidth = 4;
        ctx.strokeRect(w * 0.14, h * 0.04, w * 0.72, h * 0.90);
        return;
      }
      const isTrack55 = mode === 'track55';
      const isPetronas = mode === 'petronas';
      const baseCol   = isTrack55 ? CAR_SPECS.colors.silverMagnoHex : isPetronas ? '#1c2129' : CAR_SPECS.colors.magmaBeamHex;
      const darkCol   = isTrack55 ? '#262c36' : '#12161d';
      const accentCol = isTrack55 ? CAR_SPECS.colors.amgRedHex : isPetronas ? CAR_SPECS.colors.petronasTealHex : '#14171d';

      ctx.fillStyle = baseCol; ctx.fillRect(0, 0, w, h);

      // Sculpted Anthracite & Red Center Motorsport Hood Wedge framing the giant central carbon V8 vent!
      ctx.fillStyle = darkCol;
      ctx.beginPath();
      ctx.moveTo(w * 0.24, 0); ctx.lineTo(w * 0.76, 0);
      ctx.lineTo(w * 0.66, h * 0.90); ctx.lineTo(w * 0.34, h * 0.90);
      ctx.closePath(); ctx.fill();

      // Flanking Crimson / Teal Accent Pinstripes running along hood powerdomes!
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.moveTo(w * 0.215, 0); ctx.lineTo(w * 0.24, 0); ctx.lineTo(w * 0.34, h * 0.90); ctx.lineTo(w * 0.315, h * 0.90);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.785, 0); ctx.lineTo(w * 0.76, 0); ctx.lineTo(w * 0.66, h * 0.90); ctx.lineTo(w * 0.685, h * 0.90);
      ctx.closePath(); ctx.fill();

      // Iconic first-ever Affalterbach AMG Crest integrated right above the Panamericana nose!
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 900 44px Inter, sans-serif';
      ctx.fillText('AMG', w * 0.50, h * 0.84);
      // Circular Affalterbach badge crest near nose tip
      ctx.fillStyle = '#181c23';
      ctx.beginPath(); ctx.arc(w * 0.50, h * 0.945, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = accentCol;
      ctx.beginPath(); ctx.arc(w * 0.50, h * 0.945, 11, 0, Math.PI * 2); ctx.fill();
    });
  }

  // C. CARBON WEAVE, FIA ROOF HATCH, PANAMERICANA GRILLE, LED HEADLIGHTS & C190 TAILLIGHTS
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

  // Carbon Roof with Authentic FIA Safety Extrication Roof Hatch Outline!
  const roofHatchTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#181c24'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        if (((x / 16 + y / 16) % 2) === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, 14, 14); }
      }
    }
    // Bright red/yellow FIA roof rescue extrication hatch perimeter!
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 8;
    ctx.strokeRect(w * 0.24, h * 0.18, w * 0.52, h * 0.62);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(w * 0.44, h * 0.14, w * 0.12, 22);
  });

  // Signature Wide AMG GT3 / Track Series Panamericana Grille (15 Vertical Slats + Chrome 3-Pointed Star!)
  const panamericanaTex = makeTex(1024, 320, (ctx, w, h) => {
    ctx.fillStyle = '#07090e'; ctx.fillRect(0, 0, w, h);
    // Subtle horizontal aluminum radiator fins behind vertical slats
    for (let y = 18; y < h - 18; y += 14) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)'; ctx.fillRect(24, y, w - 48, 4);
    }
    // 15 Iconic Vertical Panamericana Dark-Chrome / Satin-Silver Bars!
    const bars = 15;
    for (let i = 0; i < bars; i++) {
      const bx = w * (0.07 + (i / (bars - 1)) * 0.86);
      const g = ctx.createLinearGradient(bx - 7, 0, bx + 7, 0);
      g.addColorStop(0.0, '#1e242e'); g.addColorStop(0.45, '#9ca6b5'); g.addColorStop(1.0, '#181d25');
      ctx.fillStyle = g;
      ctx.fillRect(bx - 7, 12, 14, h - 24);
    }
    // Centered Large Chrome Mercedes-Benz 3-Pointed Star Ring!
    const cx = w * 0.50, cy = h * 0.50, r = 96;
    ctx.fillStyle = '#0b0e14'; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    // 3 sharp star spokes at -90°, +30°, +150°
    ctx.fillStyle = '#f1f5f9';
    [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6].forEach((ang) => {
      const tipX = cx + Math.cos(ang) * (r - 4), tipY = cy + Math.sin(ang) * (r - 4);
      const s1X = cx + Math.cos(ang + 0.55) * 18, s1Y = cy + Math.sin(ang + 0.55) * 18;
      const s2X = cx + Math.cos(ang - 0.55) * 18, s2Y = cy + Math.sin(ang - 0.55) * 18;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(s1X, s1Y); ctx.lineTo(tipX, tipY); ctx.lineTo(s2X, s2Y); ctx.closePath(); ctx.fill();
    });
    const topSh = ctx.createLinearGradient(0, 0, 0, 56);
    topSh.addColorStop(0, 'rgba(0,0,0,0.78)'); topSh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topSh; ctx.fillRect(0, 0, w, 56);
  });

  const meshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#080b10'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#36404f'; ctx.lineWidth = 3.2;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  }, true);

  // Swept Mercedes-AMG C190 Facelift LED Headlights with Signature Boomerang DRL Hook!
  const makeHeadlightTex = (isLeft, lit) => makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.78);
    ctx.quadraticCurveTo(w * 0.34, h * 0.14, w * 0.96, h * 0.08);
    ctx.quadraticCurveTo(w * 0.92, h * 0.66, w * 0.68, h * 0.88);
    ctx.quadraticCurveTo(w * 0.32, h * 0.96, w * 0.04, h * 0.78);
    ctx.closePath(); ctx.clip();

    ctx.fillStyle = '#0e131b'; ctx.fillRect(0, 0, w, h);
    // Triple LED motorsport projector optics
    [w * 0.34, w * 0.56, w * 0.74].forEach((px, idx) => {
      const py = h * (0.62 - idx * 0.10);
      const g = ctx.createRadialGradient(px, py, 4, px, py, 32);
      g.addColorStop(0, lit ? '#ffffff' : '#94a3b8'); g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 26, 0, Math.PI * 2); ctx.fill();
    });
    // Iconic C190 angular boomerang LED DRL eyebrow sweeping along upper/outer rim!
    ctx.strokeStyle = lit ? '#ffffff' : '#cbd5e1'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.10, h * 0.72);
    ctx.quadraticCurveTo(w * 0.36, h * 0.24, w * 0.88, h * 0.18);
    ctx.lineTo(w * 0.74, h * 0.74);
    ctx.stroke();
    ctx.restore();
  });

  // Signature Ultra-Slim Horizontal C190 AMG GT Smoked LED Taillights
  const makeTailTex = (isLeft, lit, brake) => makeTex(512, 128, (ctx, w, h) => {
    ctx.save();
    if (!isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.fillStyle = '#0e1118'; ctx.fillRect(0, 0, w, h);
    if (lit || brake) {
      const g = ctx.createLinearGradient(0, h * 0.18, 0, h * 0.82);
      g.addColorStop(0, 'rgba(255,30,30,0)');
      g.addColorStop(0.5, brake ? 'rgba(255,100,100,0.98)' : 'rgba(255,32,32,0.88)');
      g.addColorStop(1, 'rgba(255,30,30,0)');
      ctx.fillStyle = g; ctx.fillRect(10, h * 0.14, w - 20, h * 0.72);
    }
    // Crisp crimson horizontal light blade + lower dynamic LED pips
    ctx.fillStyle = brake ? '#ffb8b8' : lit ? '#ff3333' : '#7f1d1d';
    ctx.fillRect(18, h * 0.36, w - 36, h * 0.22);
    ctx.fillStyle = brake ? '#ff7070' : lit ? '#dc2626' : '#581212';
    for (let x = 32; x < w - 40; x += 48) ctx.fillRect(x, h * 0.66, 28, h * 0.16);
    ctx.strokeStyle = '#0a0d12'; ctx.lineWidth = 10; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.restore();
  });

  // Rear Mercedes Star Emblem Badge + Windscreen "MERCEDES-AMG" Sunstrip
  const rearStarTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5, r = 98;
    ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f1f5f9';
    [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6].forEach((ang) => {
      const tipX = cx + Math.cos(ang) * (r - 4), tipY = cy + Math.sin(ang) * (r - 4);
      const s1X = cx + Math.cos(ang + 0.55) * 18, s1Y = cy + Math.sin(ang + 0.55) * 18;
      const s2X = cx + Math.cos(ang - 0.55) * 18, s2Y = cy + Math.sin(ang - 0.55) * 18;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(s1X, s1Y); ctx.lineTo(tipX, tipY); ctx.lineTo(s2X, s2Y); ctx.closePath(); ctx.fill();
    });
  });

  const sunstripTex = makeTex(1024, 192, (ctx, w, h) => {
    ctx.fillStyle = '#12151c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c8102e'; ctx.fillRect(0, h - 18, w, 14);
    drawAmgSlashes(ctx, 130, 52, 66, '#c8102e');
    ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 900 72px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MERCEDES-AMG', w * 0.56, h * 0.46);
  });

  const wingAmgTex = makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = '#161a22'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 18) {
      for (let x = 0; x < w; x += 18) {
        if (((x / 18 + y / 18) % 2) === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, 16, 16); }
      }
    }
    ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 900 120px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('AMG', w * 0.50, h * 0.52);
  });

  const slickSidewallTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1d2025'; ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, 208, 0.3, 1.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 208, 3.45, 4.25); ctx.stroke();
  });

  return {
    sides: {
      track55:  { L: makeSideLivery('track55',  true), R: makeSideLivery('track55',  false) },
      petronas: { L: makeSideLivery('petronas', true), R: makeSideLivery('petronas', false) },
      magma:    { L: makeSideLivery('magma',    true), R: makeSideLivery('magma',    false) },
      clean:    { L: makeSideLivery('clean',    true), R: makeSideLivery('clean',    false) }
    },
    hoods: {
      track55:  makeHoodLivery('track55'),
      petronas: makeHoodLivery('petronas'),
      magma:    makeHoodLivery('magma'),
      clean:    makeHoodLivery('clean')
    },
    carbonTex, roofHatchTex, panamericanaTex, meshTex, rearStarTex, sunstripTex, wingAmgTex, slickSidewallTex,
    headLeftLit: makeHeadlightTex(true, true),
    headRightLit: makeHeadlightTex(false, true),
    headLeftOff: makeHeadlightTex(true, false),
    headRightOff: makeHeadlightTex(false, false),
    tailLeftLit: makeTailTex(true, true, false),
    tailRightLit: makeTailTex(false, true, false),
    tailLeftBrake: makeTailTex(true, true, true),
    tailRightBrake: makeTailTex(false, true, true),
    tailLeftOff: makeTailTex(true, false, false),
    tailRightOff: makeTailTex(false, false, false)
  };
}

// =========================================================================
// 3. STAGGERED 18" MILLED & FORGED 10-SPOKE (5-SPLIT-Y) RACING WHEEL BUILDER
//    Front: 12x18" | Rear: 13x18" Deep-Concave Motorsport Center-Lock!
// =========================================================================
function buildWheel(type, isRear, mats) {
  const rimMat = type === 'gravel' ? mats.forgedGoldRim : type === 'snow' ? mats.titaniumRim : mats.satinBlackRim;
  const outerR = CAR_SPECS.dim.archCenterY;
  const rimR   = 0.242; // 18" motorsport wheel with meaty GT3 slick sidewall!
  const width  = isRear ? 0.305 : 0.275;
  const hw = width / 2;
  const rLipInner = rimR - 0.015;
  const rHub = 0.064;
  const zLipFace = hw * 0.86;
  const zHubFace = isRear ? hw * 0.34 : hw * 0.50;

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `AMGTrackWheel_${type}_${isRear ? 'Rear' : 'Front'}`;

  // 1. Hollow Racing Slick Tire Barrel
  const tirePts = [
    new THREE.Vector2(rimR - 0.004, -hw * 0.90),
    new THREE.Vector2(outerR - 0.022, -hw),
    new THREE.Vector2(outerR, -hw * 0.80),
    new THREE.Vector2(outerR,  hw * 0.80),
    new THREE.Vector2(outerR - 0.022,  hw),
    new THREE.Vector2(rimR - 0.004,  hw * 0.90)
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true; tire.receiveShadow = true;
  wheelAssembly.add(tire);

  // Subtle yellow Michelin racing slick sidewall stencil ring
  const swRing = new THREE.Mesh(new THREE.RingGeometry(rimR + 0.012, outerR - 0.016, 32), mats.slickSidewall);
  swRing.position.z = hw - 0.003;
  wheelAssembly.add(swRing);

  // 2. Open-Center Forged Rim Barrel
  const rimPts = [
    new THREE.Vector2(rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(rimR,         -hw * 0.88),
    new THREE.Vector2(rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,     hw * 0.92),
    new THREE.Vector2(rLipInner,     hw * 0.72),
    new THREE.Vector2(rimR - 0.024,  hw * 0.56),
    new THREE.Vector2(rimR - 0.024, -hw * 0.80),
    new THREE.Vector2(rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  // 3. 10 Milled Concave Forged Spokes (5 Split-V Pairs)
  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart, spokeMidX = (spokeStart + spokeEnd) * 0.5;
  const spokeTiltY = -Math.atan2(zLipFace - zHubFace, spokeLen) * 0.80;

  const spShape = new THREE.Shape();
  const halfL = spokeLen * 0.5;
  spShape.moveTo(-halfL, -0.013); spShape.lineTo( halfL, -0.009);
  spShape.lineTo( halfL,  0.009); spShape.lineTo(-halfL,  0.013);
  spShape.closePath();
  const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2 });
  spGeo.translate(0, 0, -0.009);

  for (let i = 0; i < 5; i++) {
    const baseA = (i / 5) * Math.PI * 2;
    [-0.19, 0.19].forEach((off) => {
      const arm = new THREE.Group();
      arm.rotation.z = baseA + off;
      const sp = new THREE.Mesh(spGeo, rimMat);
      sp.position.set(spokeMidX, 0, (zHubFace + zLipFace) * 0.5 - 0.006);
      sp.rotation.y = spokeTiltY; sp.castShadow = true;
      arm.add(sp); wheelAssembly.add(arm);
    });
  }

  // 4. Motorsport Center-Lock Hub & Red Anodized Center-Lock Nut!
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.008, 0.044, 20), rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zHubFace - 0.004;
  wheelAssembly.add(hub);
  const lockNut = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.026, 6), mats.amgRed);
  lockNut.rotation.x = Math.PI / 2; lockNut.position.z = zHubFace + 0.020;
  wheelAssembly.add(lockNut);

  return { wheelAssembly, outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 2022 MERCEDES-AMG GT TRACK SERIES BUILDER
// =========================================================================
function buildAmgGtTrackSeries() {
  const state = {
    livery: 'track55',
    paintHex: CAR_SPECS.colors.silverMagnoHex,
    wingStyle: 'track',
    canards: true,
    headlights: true,
    brakes: false
  };

  const tex = createAmgTrackTextures();
  const root = new THREE.Group();
  root.name = 'Mercedes_AMG_GT_TrackSeries_2022';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodySideL: new THREE.MeshPhysicalMaterial({ map: tex.sides.track55.L, roughness: 0.30, metalness: 0.40, clearcoat: 0.64, clearcoatRoughness: 0.18 }),
    bodySideR: new THREE.MeshPhysicalMaterial({ map: tex.sides.track55.R, roughness: 0.30, metalness: 0.40, clearcoat: 0.64, clearcoatRoughness: 0.18 }),
    hoodTop:   new THREE.MeshPhysicalMaterial({ map: tex.hoods.track55,   roughness: 0.30, metalness: 0.40, clearcoat: 0.64, clearcoatRoughness: 0.18 }),
    bodySolid: new THREE.MeshPhysicalMaterial({ color: 0xb8c0ca,          roughness: 0.30, metalness: 0.40, clearcoat: 0.64, clearcoatRoughness: 0.18 }),
    bodyRear:  new THREE.MeshPhysicalMaterial({ color: 0x262c36,          roughness: 0.34, metalness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.20 }),
    amgRed:    new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.34, metalness: 0.24 }),
    carbon:    new THREE.MeshPhysicalMaterial({ map: tex.carbonTex, roughness: 0.28, metalness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.10 }),
    carbonDouble: new THREE.MeshPhysicalMaterial({ map: tex.carbonTex, roughness: 0.28, metalness: 0.24, side: THREE.DoubleSide }),
    roofCarbon:new THREE.MeshPhysicalMaterial({ map: tex.roofHatchTex, roughness: 0.28, metalness: 0.22, clearcoat: 0.85 }),
    trim:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.62, metalness: 0.18 }),
    trimDouble:new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.62, metalness: 0.18, side: THREE.DoubleSide }),
    well:      new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    slickSidewall: new THREE.MeshStandardMaterial({ map: tex.slickSidewallTex, roughness: 0.86 }),
    satinBlackRim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.satinBlackRim, metalness: 0.48, roughness: 0.34 }),
    forgedGoldRim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.forgedGoldRim, metalness: 0.72, roughness: 0.28 }),
    titaniumRim:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.titaniumRim,   metalness: 0.78, roughness: 0.24 }),
    alloy:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.88, roughness: 0.22 }),
    caliper:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperYellow, metalness: 0.36, roughness: 0.28 }),
    exhaustTi: new THREE.MeshStandardMaterial({ color: 0x262c36, metalness: 0.92, roughness: 0.22 }),
    chrome:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    panamericana: new THREE.MeshStandardMaterial({ map: tex.panamericanaTex, roughness: 0.32, metalness: 0.62, side: THREE.DoubleSide }),
    mesh:      new THREE.MeshStandardMaterial({ map: tex.meshTex, roughness: 0.56, metalness: 0.42, side: THREE.DoubleSide }),
    headLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.headLeftLit, transparent: true, alphaTest: 0.12,
      emissive: 0xeef6ff, emissiveMap: tex.headLeftLit, emissiveIntensity: 0.85,
      roughness: 0.08, clearcoat: 1.0, polygonOffset: true, polygonOffsetFactor: -2
    }),
    headRight: new THREE.MeshPhysicalMaterial({
      map: tex.headRightLit, transparent: true, alphaTest: 0.12,
      emissive: 0xeef6ff, emissiveMap: tex.headRightLit, emissiveIntensity: 0.85,
      roughness: 0.08, clearcoat: 1.0, polygonOffset: true, polygonOffsetFactor: -2
    }),
    tailLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.tailLeftLit, emissive: 0xff2222, emissiveMap: tex.tailLeftLit, emissiveIntensity: 1.45,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    tailRight: new THREE.MeshPhysicalMaterial({
      map: tex.tailRightLit, emissive: 0xff2222, emissiveMap: tex.tailRightLit, emissiveIntensity: 1.45,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    rearStar:  new THREE.MeshStandardMaterial({ map: tex.rearStarTex, transparent: true, alphaTest: 0.15, metalness: 0.92, roughness: 0.16, polygonOffset: true, polygonOffsetFactor: -3 }),
    wingAmg:   new THREE.MeshPhysicalMaterial({ map: tex.wingAmgTex, roughness: 0.28, metalness: 0.22, clearcoat: 0.80 }),
    sunstrip:  new THREE.MeshStandardMaterial({ map: tex.sunstripTex, roughness: 0.24 }),
    glass:     new THREE.MeshPhysicalMaterial({
      color: 0x0e1826, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.54, depthWrite: false, side: THREE.DoubleSide
    }),
    rollCage:  new THREE.MeshStandardMaterial({ color: 0x3b424d, metalness: 0.55, roughness: 0.34 }),
    seatDark:  new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.88 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.88 }),
    dduScreen: new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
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
  // A. AUTHENTIC CURVY C190 AMG GT TRACK SERIES "SENSUAL PURITY" PROFILES
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -1.995;
  const zFrontCorner =  2.075;
  const sillY = 0.118;
  const archHalfSpan = 0.372;
  const archCircleR  = 0.362;
  const archBlendD   = 0.354;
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

  // Flowing C190 Long-Hood Beltline: gracefully arched front fender crown, pinched waist,
  // voluptuous curved rear haunches sloping organically down into the rounded boat-tail rump!
  const beltPts = [
    [zRearCorner,  0.792], // Low, rounded sloping C190 tail corner
    [-1.780,       0.848],
    [-1.460,       0.892],
    [-1.160,       0.898], // High voluptuous rear haunch crest over 13x18" rear slicks
    [-0.640,       0.858],
    [-0.100,       0.836], // Low sleek door waist
    [ 0.260,       0.834], // Set-back windscreen cowl
    [ 0.860,       0.822],
    [ 1.280,       0.806], // Rounded front fender barrel crest over front axle
    [ 1.620,       0.738],
    [ 1.880,       0.632],
    [zFrontCorner, 0.526]  // Smoothly diving Panamericana shark-nose corner!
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
      return sillY + 0.010 * t;
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.078 * Math.pow(t, 1.25);
    }
    return sillY;
  }

  // Sensual Coke-Bottle Widebody C190 Fenders:
  // Pinched 0.878m door waist swelling organically to 1.012m front / 1.022m rear haunches,
  // tapering smoothly into a rounded boat-tail nose & rump with a barrel-curved flank roll!
  function getSideX(z, y) {
    let hw = 0.878;
    const dF = Math.abs(z - zFront);
    if (dF < 0.78) hw += 0.134 * Math.pow(Math.cos((dF / 0.78) * Math.PI * 0.5), 1.65);
    const dR = Math.abs(z - zRear);
    if (dR < 0.88) hw += 0.144 * Math.pow(Math.cos((dR / 0.88) * Math.PI * 0.5), 1.65);

    // Smooth elliptical plan-view taper into curved Panamericana nose & rounded C190 tail!
    if (z > 1.44) {
      const t = THREE.MathUtils.clamp((z - 1.44) / (zFrontCorner - 1.44), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.768, Math.pow(t, 1.62));
    }
    if (z < -1.36) {
      const t = THREE.MathUtils.clamp((-1.36 - z) / (Math.abs(zRearCorner) - 1.36), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.778, Math.pow(t, 1.58));
    }

    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    // Barrel-chested Mercedes "Sensual Purity" flank cross-section (generous lower tuck + lush upper shoulder roll!)
    const scale = hFrac < 0.24
      ? THREE.MathUtils.lerp(0.892, 0.994, Math.sin((hFrac / 0.24) * Math.PI * 0.5))
      : hFrac < 0.58
        ? THREE.MathUtils.lerp(0.994, 1.000, Math.sin(((hFrac - 0.24) / 0.34) * Math.PI * 0.5))
        : THREE.MathUtils.lerp(1.000, 0.872, Math.pow((hFrac - 0.58) / 0.42, 1.38));

    // Subtle sculpted Mercedes door-lower cove undercut between axles
    let cove = 0;
    if (z > -0.78 && z < 0.66 && hFrac > 0.14 && hFrac < 0.56) {
      const zW = Math.sin(((z + 0.78) / 1.44) * Math.PI);
      const yW = Math.sin(((hFrac - 0.14) / 0.42) * Math.PI);
      cove = 0.024 * zW * yW * yW;
    }
    return hw * scale - cove;
  }

  // Higher-density shared grids guaranteeing 0.000mm seams & silky specular curves across the entire car!
  const sideYFracs = [0.00, 0.07, 0.16, 0.26, 0.36, 0.46, 0.56, 0.66, 0.75, 0.83, 0.90, 0.96, 1.00];
  const sFrontGrid = [-1.00, -0.94, -0.90, -0.82, -0.70, -0.58, -0.44, -0.32, -0.16, 0.0, 0.16, 0.32, 0.44, 0.58, 0.70, 0.82, 0.90, 0.94, 1.00];
  const sRearGrid  = [-1.00, -0.94, -0.90, -0.78, -0.64, -0.48, -0.32, -0.28, -0.14, 0.0, 0.14, 0.28, 0.32, 0.48, 0.64, 0.78, 0.90, 0.94, 1.00];

  const FRONT_TOP_CROWN = 0.056;
  const REAR_TOP_CROWN  = 0.058;

  // Sweeping Curved Shark-Nose Panamericana Front Profile (deep 235mm elliptical bow + convex vertical wrap!)
  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.235 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.02)), 0.66);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    // Sculpted forward-leaning AMG GT3 shark nose rounding smoothly back into the curved hood!
    const sharkLean = (0.044 * Math.sin(vFrac * Math.PI * 0.78) - 0.022 * Math.pow(vFrac, 2.6)) * edgeFade;
    const z = zFrontCorner + bow + sharkLean;
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 1.75);
    return [x, y, z];
  }

  // Voluptuous Rounded C190 Boat-Tail Rear Rump (deep 215mm elliptical bow + sensual barrel belly!)
  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.215 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.08)), 0.68);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    // Rounded convex bumper belly rolling gracefully inward at the upper deck crest!
    const zProf = (-0.052 * Math.sin(vFrac * Math.PI * 0.90) + 0.036 * Math.pow(vFrac, 2.4)) * edgeFade;
    const z = zRearCorner - bow + zProf;
    const y = yBase + REAR_TOP_CROWN * edgeFade * Math.pow(vFrac, 1.85);
    return [x, y, z];
  }

  // Unified Top Deck Evaluator (Sculpted Curvy C190 Long Hood + Rounded Rear Haunches, 0.000mm edge clamp!)
  function evalTopDeckPoint(z, s) {
    const absS = Math.abs(s), s2 = s * s;
    const edgeClamp = Math.max(0, 1 - s2);
    const yEdge = getBeltY(z);
    const hwEdge = getSideX(z, yEdge);
    const x = s * hwEdge;
    let y = yEdge;
    let zOut = z;

    if (z >= 0.26) {
      const tF = THREE.MathUtils.clamp((z - 0.26) / (zFrontCorner - 0.26), 0, 1);
      const zFade = Math.sin(Math.pow(tF, 0.82) * Math.PI);
      // Lush arched hood dome + pronounced twin powerdomes + curved Mercedes front fender barrels!
      let dy = THREE.MathUtils.lerp(0.044, FRONT_TOP_CROWN, tF) * edgeClamp;
      dy += 0.026 * zFade * edgeClamp * Math.exp(-Math.pow((absS - 0.28) / 0.19, 2));
      dy += 0.054 * zFade * Math.pow(edgeClamp, 0.58) * Math.exp(-Math.pow((absS - 0.74) / 0.24, 2));
      y += dy;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 1.90);
    } else if (z <= -1.46) {
      const tR = THREE.MathUtils.clamp((-1.46 - z) / (Math.abs(zRearCorner) - 1.46), 0, 1);
      const zFadeR = Math.sin(tR * Math.PI);
      // Rounded rear haunch crown flowing into the curved C190 rump
      let dy = THREE.MathUtils.lerp(0.046, REAR_TOP_CROWN, tR) * edgeClamp;
      dy += 0.022 * zFadeR * Math.pow(edgeClamp, 0.65) * Math.exp(-Math.pow((absS - 0.68) / 0.24, 2));
      y += dy;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.80);
    } else {
      y += 0.044 * edgeClamp;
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

  function buildCutoutTunnel(botPts, topPts, leftPts, rightPts, offsetVec, wallMat, backMat, uvScale = [1, 1], flipBackUV = false, skipBot = false) {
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
    addWall(topPts); addWall(leftPts); addWall(rightPts);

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
  // B. WATERTIGHT SIDE SKINS, LONG V8 BONNET W/ CUT-OUT VENTS, FRONT & REAR
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.91, -1.82, -1.72, -1.60, -1.46, -0.84, -0.62, -0.34, -0.04, 0.26, 0.56, 0.86,
    1.02, 1.18, 1.32, 1.48, 1.62, 1.74, 1.86, 1.97, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Muscular Widebody C190 Side Skins (Un-mirrored UVs!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - 0.12) / 0.80, 0, 1));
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

  // 2. Ultra-Long V8 Hood WITH Real 3D Cut-Out Central Carbon Air-Outlet & Fender Top Louvers!
  (function buildLongV8HoodAndDecks() {
    const zHood = zStations.filter((z) => z >= 0.259);
    const nS = sFrontGrid.length, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.26) / (zFrontCorner - 0.26), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1], p[2]);
        uvs.push((s + 1) * 0.5, 1 - v); // Upright from front!
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const isCenOutlet = zMid > 0.862 && zMid < 1.618;
      const isFenderLouv = zMid > 1.182 && zMid < 1.618;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        if (isCenOutlet && absS < 0.319) continue; // Massive Black Series / Track Series central V8 extractor!
        if (isFenderLouv && absS > 0.701 && absS < 0.899) continue; // Slatted carbon GT3 front fender louvers!
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(idx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodTop);

    // (a) Giant Recessed Central Exposed-Carbon V8 Hood Air-Outlet Duct + Twin Aero Splitters!
    const zCen = zHood.filter((z) => z >= 0.859 && z <= 1.621);
    const sCen = sFrontGrid.filter((s) => Math.abs(s) <= 0.321);
    buildCutoutTunnel(
      sCen.map((s) => evalTopDeckPoint(zCen[0], s)),
      sCen.map((s) => evalTopDeckPoint(zCen[zCen.length - 1], s)),
      zCen.map((z) => evalTopDeckPoint(z, -0.32)),
      zCen.map((z) => evalTopDeckPoint(z,  0.32)),
      [0, -0.048, -0.020], mats.carbonDouble, mats.mesh, [3.2, 2.4]
    );
    // Center carbon spine + angled carbon heat-extraction vane blades
    const pCB = evalTopDeckPoint(0.86, 0), pCF = evalTopDeckPoint(1.62, 0);
    makeStrut(new THREE.Vector3(0, pCB[1] - 0.01, pCB[2]), new THREE.Vector3(0, pCF[1] - 0.01, pCF[2]), 0.016, 0.014, mats.carbon);
    [1.04, 1.24, 1.44].forEach((zv) => {
      const pL = evalTopDeckPoint(zv, -0.32), pR = evalTopDeckPoint(zv, 0.32);
      makeStrut(new THREE.Vector3(pL[0], pL[1] - 0.012, pL[2]), new THREE.Vector3(pR[0], pR[1] - 0.012, pR[2]), 0.010, 0.010, mats.carbon);
    });

    // (b) Slatted Carbon GT3 Front Fender Top Pressure-Relief Louvers (4 Blades Each Side!)
    const zFL = zHood.filter((z) => z >= 1.179 && z <= 1.621);
    [-1, 1].forEach((side) => {
      const sFL = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.699 && s <= 0.901) : (s <= -0.699 && s >= -0.901)));
      buildCutoutTunnel(
        sFL.map((s) => evalTopDeckPoint(zFL[0], s)),
        sFL.map((s) => evalTopDeckPoint(zFL[zFL.length - 1], s)),
        zFL.map((z) => evalTopDeckPoint(z, sFL[0])),
        zFL.map((z) => evalTopDeckPoint(z, sFL[sFL.length - 1])),
        [0, -0.032, 0], mats.carbonDouble, mats.well, [1, 1]
      );
      for (let k = 1; k <= 4; k++) {
        const zv = THREE.MathUtils.lerp(1.18, 1.62, k / 5);
        const pA = evalTopDeckPoint(zv, sFL[0]), pB = evalTopDeckPoint(zv, sFL[sFL.length - 1]);
        makeStrut(new THREE.Vector3(pA[0], pA[1] + 0.002, pA[2]), new THREE.Vector3(pB[0], pB[1] + 0.002, pB[2]), 0.008, 0.008, mats.carbon);
      }
    });

    // Rear Trunk Deck & Side Shoulder Decks
    const zRearD = zStations.filter((z) => z <= -1.459);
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

    const zSh = zStations.filter((z) => z >= -1.461 && z <= 0.261);
    const sBand = [0.64, 0.76, 0.88, 1.00];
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

  // 3. SHARK-NOSE WIDE PANAMERICANA GRILLE, CARBON BRAKE DUCTS & SWEPT C190 LED HEADLIGHTS
  (function buildFrontFasciaPanamericana() {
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
        // Massive Wide Black Series / GT3 Panamericana Grille Mouth!
        if (absS < 0.579 && fMid > 0.071 && fMid < 0.749) continue;
        // Outboard Front Air-Curtain & Brake Cooling Intakes
        if (absS > 0.699 && absS < 0.901 && fMid > 0.071 && fMid < 0.659) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // (a) Wide Recessed Panamericana Grille + Centered 3-Pointed Star + Red Tow Strap
    const sPan = sFrontGrid.filter((s) => Math.abs(s) <= 0.581);
    const yPan = yGrid.slice(1, 9); // fracs 0.07..0.75
    buildCutoutTunnel(
      sPan.map((s) => getFrontFacePoint(s, yPan[0])),
      sPan.map((s) => getFrontFacePoint(s, yPan[yPan.length - 1])),
      yPan.map((y) => getFrontFacePoint(-0.58, y)),
      yPan.map((y) => getFrontFacePoint( 0.58, y)),
      [0, 0, -0.088], mats.carbonDouble, mats.panamericana, [1, 1], true
    );
    const pTow = getFrontFacePoint(-0.34, yPan[1]);
    const tow = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 8, 16), mats.amgRed);
    tow.rotation.x = Math.PI / 2; tow.position.set(pTow[0], pTow[1], pTow[2] + 0.015);
    chassisGroup.add(tow);

    // (b) Outboard Carbon Brake-Cooling Air-Curtain Ducts
    const yOD = yGrid.slice(1, 8); // fracs 0.07..0.66
    [-1, 1].forEach((side) => {
      const sOD = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.699 && s <= 0.901) : (s <= -0.699 && s >= -0.901)));
      buildCutoutTunnel(
        sOD.map((s) => getFrontFacePoint(s, yOD[0])),
        sOD.map((s) => getFrontFacePoint(s, yOD[yOD.length - 1])),
        yOD.map((y) => getFrontFacePoint(sOD[0], y)),
        yOD.map((y) => getFrontFacePoint(sOD[sOD.length - 1], y)),
        [0, 0, -0.068], mats.carbonDouble, mats.mesh, [1.8, 1.5], true
      );
    });

    // (c) Sleek Swept-Back Mercedes-AMG C190 LED Headlights on Curved Front Fender Shoulders
    [-1, 1].forEach((side) => {
      const segZ = 10, segS = 10, hPos = [], hUvs = [], hIdx = [];
      const sIn = side * 0.44, sOut = side * 0.96;
      for (let iz = 0; iz <= segZ; iz++) {
        const v = iz / segZ, z = THREE.MathUtils.lerp(1.58, zFrontCorner, v);
        for (let is = 0; is <= segS; is++) {
          const u = is / segS, s = THREE.MathUtils.lerp(sIn, sOut, u);
          const p = evalTopDeckPoint(z, s);
          hPos.push(p[0], p[1] + 0.007, p[2] + 0.005);
          hUvs.push(side > 0 ? 1 - u : u, v);
        }
      }
      const st = segS + 1;
      for (let iz = 0; iz < segZ; iz++) {
        for (let is = 0; is < segS; is++) {
          const a = iz * st + is, b = a + 1, d = (iz + 1) * st + is, c = d + 1;
          if (side > 0) hIdx.push(a, d, b, b, d, c); else hIdx.push(a, b, d, b, c, d);
        }
      }
      const hGeo = new THREE.BufferGeometry();
      hGeo.setAttribute('position', new THREE.Float32BufferAttribute(hPos, 3));
      hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(hUvs, 2));
      hGeo.setIndex(hIdx); hGeo.computeVertexNormals();
      addMesh(chassisGroup, hGeo, side > 0 ? mats.headLeft : mats.headRight, [0, 0, 0], [0, 0, 0], false);
    });
  })();

  // 4. CURVED C190 REAR FASCIA, SLIM LED TAILLIGHTS, 6-STRAKE CARBON VENTURI DIFFUSER & QUAD EXHAUSTS!
  (function buildRearFasciaAmgGT() {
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
        // Cut open massive Full-Width Carbon Venturi Rear Diffuser Bay!
        if (absS < 0.779 && fMid < 0.359) continue;
        // Outboard Vertical Rear Wheel-Arch Air-Extraction Vents!
        if (absS > 0.781 && absS < 0.899 && fMid > 0.261 && fMid < 0.659) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyRear);

    // (a) Zero-Glitching 6-Strake Exposed-Carbon Venturi Rear Diffuser + Quad Matte-Titanium Exhausts!
    const sDiff = sRearGrid.filter((s) => Math.abs(s) <= 0.781);
    const yDiff = yGrid.slice(0, 5); // fracs 0.00..0.36
    const dBot = sDiff.map((s) => getRearFacePoint(s, yDiff[0]));
    const dTop = sDiff.map((s) => getRearFacePoint(s, yDiff[yDiff.length - 1]));
    const dLft = yDiff.map((y) => getRearFacePoint(-0.78, y));
    const dRgt = yDiff.map((y) => getRearFacePoint( 0.78, y));
    buildCutoutTunnel(dBot, dTop, dLft, dRgt, [0, 0, +0.185], mats.carbonDouble, mats.carbonDouble, [2, 1], false, true);

    // 6 bold vertical carbon Venturi diffuser strakes contoured to the curved rear tail + red FIA rain light!
    [-0.64, -0.34, -0.14, 0.14, 0.34, 0.64].forEach((sStr) => {
      const pB = getRearFacePoint(sStr, yDiff[0]);
      const pT = getRearFacePoint(sStr, yDiff[yDiff.length - 1]);
      const strH = (pT[1] - pB[1]) * 0.92;
      addMesh(chassisGroup, new THREE.BoxGeometry(0.022, strH, 0.22), mats.carbon, [pB[0], pB[1] + strH * 0.5, pB[2] + 0.09], [-0.14, 0, 0]);
    });
    const yRain = THREE.MathUtils.lerp(yDiff[2], yDiff[3], 0.5);
    const pRain = getRearFacePoint(0, yRain);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.068, 0.088, 0.022), mats.amgRed, [0, yRain, pRain[2] + 0.025], [0, 0, 0], false);

    // Quad Round Matte-Black Titanium Exhaust Pipes (Twin Pair Each Side following curved rear face!)
    const yEx = THREE.MathUtils.lerp(yDiff[2], yDiff[3], 0.35);
    [-0.56, -0.44, 0.44, 0.56].forEach((sEx) => {
      const pEx = getRearFacePoint(sEx, yEx);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.19, 18), mats.exhaustTi);
      pipe.rotation.x = Math.PI / 2; pipe.position.set(pEx[0], yEx, pEx[2] + 0.062);
      chassisGroup.add(pipe);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), mats.well);
      bore.rotation.x = Math.PI / 2; bore.position.set(pEx[0], yEx, pEx[2] - 0.030);
      chassisGroup.add(bore);
    });

    // Outboard Rear Wheelhouse Extraction Vents
    const yRV = yGrid.slice(3, 8); // fracs 0.26..0.66
    [-1, 1].forEach((side) => {
      const sRV = sRearGrid.filter((s) => (side > 0 ? (s >= 0.779 && s <= 0.901) : (s <= -0.779 && s >= -0.901)));
      buildCutoutTunnel(
        sRV.map((s) => getRearFacePoint(s, yRV[0])),
        sRV.map((s) => getRearFacePoint(s, yRV[yRV.length - 1])),
        yRV.map((y) => getRearFacePoint(sRV[0], y)),
        yRV.map((y) => getRearFacePoint(sRV[sRV.length - 1], y)),
        [0, 0, +0.068], mats.carbonDouble, mats.mesh, [1.2, 2.0]
      );
    });

    // (b) Ultra-Slim Curved Wrap-Around C190 LED Taillights + Centered Chrome 3-Pointed Star!
    const yTL = [yGrid[8], yGrid[9]]; // fracs 0.75..0.83
    [-1, 1].forEach((side) => {
      const sTL = sRearGrid.filter((s) => (side > 0 ? (s >= 0.279 && s <= 0.941) : (s <= -0.279 && s >= -0.941)));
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

    const yStar = (yTL[0] + yTL[1]) * 0.5;
    const pStar = getRearFacePoint(0, yStar);
    addMesh(chassisGroup, new THREE.PlaneGeometry(0.115, 0.115), mats.rearStar, [0, yStar + 0.008, pStar[2] - 0.012], [0, Math.PI, 0], false);
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.480;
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

  // Seal curved front & rear elliptical bumper overhangs underneath so there are zero gaps!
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
  // C. SENSUAL TEARDROP C190 FASTBACK GREENHOUSE & FIA ROOF HATCH
  // -----------------------------------------------------------------------
  const N_LAT = 28;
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

  // Deeply curved wrap-around set-back windshield starting at z = +0.26m!
  const cowlCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = 0.250 + 0.088 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.88);
    return new THREE.Vector3(p[0], p[1] - 0.014, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(-0.370, 0.548, 1.202, 0.056, 0.072);
  const roofCurves = [];
  const nRoofSegs = 8;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(-0.370, -1.040, t),
      THREE.MathUtils.lerp(0.548, 0.478, t) + 0.014 * arch,
      THREE.MathUtils.lerp(1.202, 1.168, t) + 0.024 * arch,
      0.056 + 0.008 * arch,
      THREE.MathUtils.lerp(0.072, -0.044, t)
    ));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  // Lush sweeping fastback rear hatch glass flowing organically into the curved C190 rump!
  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.720 - 0.068 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.56);
    return new THREE.Vector3(p[0], p[1] - 0.012, p[2]);
  });

  function evalWsRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    c.forEach((pt) => { pt.y += 0.016 * Math.sin(t * Math.PI); pt.z += 0.020 * Math.sin(t * Math.PI); });
    return c;
  }
  const wsCurves = Array.from({ length: 7 }, (_, i) => evalWsRow((i / 6) * 0.82));
  const wsSunMid = evalWsRow(0.91);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWsRow(0.03);
  const rwCurves = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const c = lerpCurve(rwTopCurve, rearDeckCurve, t);
    c.forEach((pt) => { pt.y += 0.026 * Math.sin(t * Math.PI); pt.z -= 0.012 * Math.sin(t * Math.PI); });
    return c;
  });

  // flipU = false maps u=0 to -X (viewer's left from front) -> "MERCEDES-AMG" reads upright & left-to-right!
  loftCurves(wsCurves, mats.glass, false, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true, false);
  loftCurves(roofCurves, mats.roofCarbon, true, false);
  loftCurves(rwCurves, mats.glass, false, false);

  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 36);
  buildTrimTube(wsTopCurve, 0.008, mats.trim, false, 36);
  buildTrimTube(rwTopCurve, 0.008, mats.trim, false, 36);
  buildTrimTube(rwCurves[rwCurves.length - 1].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 36);

  // Silky Teardrop C190 Side Windows & Voluptuous Curved Fastback C-Pillar Sails!
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = 0.88) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };

    const topPts = [...wsAllCurves.map((c) => c[ei].clone()), ...roofCurves.slice(1, nRoofSegs).map((c) => c[ei].clone())];
    const nU = topPts.length;
    const cFrontTop = roofCurves[nRoofSegs - 1][ei].clone();
    const cFrontBot = beltAt(-1.120, 0.86);
    const nV = 8;
    const rearTipBezier = new THREE.CubicBezierCurve3(
      cFrontBot,
      new THREE.Vector3(cFrontBot.x + side * 0.016, cFrontBot.y + 0.090, cFrontBot.z - 0.048),
      new THREE.Vector3(cFrontTop.x + side * 0.018, cFrontTop.y - 0.085, cFrontTop.z - 0.056),
      cFrontTop
    );
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => rearTipBezier.getPoint(iv / nV));
    const botPts = topPts.map((pt, iu) => {
      if (iu === 0) return pt.clone();
      if (iu === nU - 1) return cFrontBot.clone();
      return beltAt(THREE.MathUtils.lerp(topPts[0].z, cFrontBot.z, iu / (nU - 1)), 0.88);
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

    makeStrut(beltAt(-0.78, 0.88), roofCurves[4][ei].clone(), 0.013, 0.012, mats.trim);

    // Broad Sculpted Curved C190 Fastback C-Pillar Sail stitched cleanly to rear glass!
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse();
    const nJ = 6, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        const p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
        const swell = Math.sin(w * Math.PI) * Math.sin(v * Math.PI);
        p.x += side * swell * 0.028;
        p.y += swell * 0.014;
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
    addMesh(chassisGroup, cpGeo, mats.bodySolid);

    // Continuous flowing A-pillar + roof cant-rail spline (zero corner kink!)
    const fullCantPts = [
      ...wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)),
      ...roofCurves.slice(1).map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z))
    ];
    buildTrimTube(fullCantPts, 0.020, mats.bodySolid, false, 36);
    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.008, mats.trim, false, 28);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z)), 0.008, mats.trim, false, 32);
    buildTrimTube(cFrontChain, 0.008, mats.trim, false, 20);
  });

  // -----------------------------------------------------------------------
  // D. LHD CARBON TRACK SERIES COCKPIT, BOSCH DDU CLUSTER & FIA ROLL CAGE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.18, 0.04, 1.62), mats.interiorDark, [0, 0.20, -0.58], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.22, 1.54), mats.carbon, [0, 0.31, -0.54], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.22, 0.54, 0.04), mats.well, [0, 0.48, 0.24], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.20, 0.18, 0.30), mats.carbon, [0, 0.68, 0.04], [0, 0, 0], false);

  // Bosch DDU 11 digital motorsport display & GT3 steering yoke (LHD driver at +0.30)
  addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.11, 0.04), mats.trim, [0.30, 0.80, -0.02], [-0.14, 0, 0], false);
  addMesh(chassisGroup, new THREE.PlaneGeometry(0.20, 0.08), mats.dduScreen, [0.30, 0.80, -0.042], [-0.14, Math.PI, 0], false);
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 10), mats.trim);
  steerCol.rotation.x = Math.PI / 2 + 0.16; steerCol.position.set(0.30, 0.72, -0.14);
  chassisGroup.add(steerCol);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.130, 0.015, 10, 18), mats.trim);
  steerWheel.position.set(0.30, 0.74, -0.25); steerWheel.rotation.x = 0.20;
  chassisGroup.add(steerWheel);

  // High-sided carbon safety cell bucket seat (driver +X) & ballast/electronics box (-X)
  const seatGrp = new THREE.Group();
  seatGrp.position.set(0.30, 0.23, -0.62);
  addMesh(seatGrp, new THREE.BoxGeometry(0.38, 0.08, 0.44), mats.seatDark, [0, 0.05, 0.04], [0, 0, 0], false);
  addMesh(seatGrp, new THREE.BoxGeometry(0.38, 0.66, 0.08), mats.seatDark, [0, 0.38, -0.16], [-0.22, 0, 0], false);
  addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.44, 0.16), mats.carbon, [-0.18, 0.38, -0.10], [-0.22, 0, 0], false);
  addMesh(seatGrp, new THREE.BoxGeometry(0.07, 0.44, 0.16), mats.carbon, [ 0.18, 0.38, -0.10], [-0.22, 0, 0], false);
  chassisGroup.add(seatGrp);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.34, 0.18, 0.40), mats.carbon, [-0.30, 0.31, -0.58], [0, 0, 0], false);

  // High-strength steel FIA motorsport roll cage tucked cleanly inside fastback roof
  const mTL = new THREE.Vector3(-0.43, 1.13, -0.94), mTR = new THREE.Vector3(0.43, 1.13, -0.94);
  const mBL = new THREE.Vector3(-0.50, 0.22, -0.92), mBR = new THREE.Vector3(0.50, 0.22, -0.92);
  const rSL = new THREE.Vector3(-0.38, 0.64, -1.52), rSR = new THREE.Vector3(0.38, 0.64, -1.52);
  makeStrut(mBL, mTL, 0.018, 0.018, mats.rollCage);
  makeStrut(mBR, mTR, 0.018, 0.018, mats.rollCage);
  makeStrut(mTL, mTR, 0.018, 0.018, mats.rollCage);
  makeStrut(mTL, rSL, 0.016, 0.016, mats.rollCage);
  makeStrut(mTR, rSR, 0.016, 0.016, mats.rollCage);
  makeStrut(mTL, rSR, 0.014, 0.014, mats.rollCage);
  makeStrut(mTR, rSL, 0.014, 0.014, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. TRACK SERIES CURVED CARBON AERO: SPLITTER, CANARDS, SKIRTS & CAMBERED WING!
  // -----------------------------------------------------------------------
  // 1. Sweeping Exposed-Carbon Track Series Front Splitter Hugging the Deep Rounded Nose!
  (function buildTrackSeriesFrontSplitter() {
    const seg = 32, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const pN = getFrontFacePoint(s, getBottomY(zFrontCorner));
      const x = pN[0] * 1.042;
      const zF = pN[2] + 0.138 * (1 - 0.12 * s * s);
      const zB = Math.max(zFront + archHalfSpan + 0.015, pN[2] - 0.30);
      pos.push(x, 0.095, zB, x, 0.095, zF, x, 0.130, zF, x, 0.158, zB);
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
    addMesh(chassisGroup, g, mats.carbon);

    // Crisp Crimson Red Front Splitter Lip Pinstripe!
    const stripPts = [];
    for (let i = 0; i <= 24; i++) {
      const s = (i / 24) * 2 - 1;
      const pN = getFrontFacePoint(s, getBottomY(zFrontCorner));
      stripPts.push(new THREE.Vector3(pN[0] * 1.044, 0.112, pN[2] + 0.141 * (1 - 0.12 * s * s)));
    }
    buildTrimTube(stripPts, 0.0065, mats.amgRed, false, 32);
  })();

  // 2. Toggleable Curved Carbon Front Bumper Dive-Plane Canards & Splitter Flics (Named for carFactory!)
  const frontCanardsGroup = new THREE.Group();
  frontCanardsGroup.name = 'FrontCanards_Aero';
  frontCanardsGroup.visible = state.canards;
  chassisGroup.add(frontCanardsGroup);

  [-1, 1].forEach((side) => {
    // Sculpted curved carbon front splitter endplate flics hugging the rounded nose corner
    const flicShape = new THREE.Shape();
    flicShape.moveTo(-0.14, 0.00);
    flicShape.lineTo( 0.14, 0.00);
    flicShape.quadraticCurveTo(0.11, 0.14, -0.04, 0.21);
    flicShape.lineTo(-0.14, 0.19);
    flicShape.closePath();
    const flicGeo = new THREE.ExtrudeGeometry(flicShape, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
    flicGeo.rotateY(-Math.PI / 2); flicGeo.translate(0.008, 0, 0);
    const pCorner = getFrontFacePoint(side * 0.94, 0.12);
    addMesh(frontCanardsGroup, flicGeo, mats.carbon, [pCorner[0] + side * 0.042, 0.10, pCorner[2] - 0.01], [0, -side * 0.20, 0]);

    // Dual swept curved carbon dive-plane canards contoured cleanly along each rounded bumper cheek!
    [0.27, 0.39].forEach((cy, idx) => {
      const sA = side * 0.80, sB = side * 0.96;
      const pA = getFrontFacePoint(sA, cy), pB = getFrontFacePoint(sB, cy + 0.035);
      const pMid = [(pA[0] + pB[0]) * 0.5, (pA[1] + pB[1]) * 0.5, (pA[2] + pB[2]) * 0.5];
      const canPts = [
        new THREE.Vector3(pA[0] + side * 0.025, pA[1], pA[2] + 0.025),
        new THREE.Vector3(pMid[0] + side * 0.068, pMid[1] + 0.012, pMid[2] + 0.020),
        new THREE.Vector3(pB[0] + side * (0.075 - idx * 0.012), pB[1] + 0.030, pB[2] - 0.035)
      ];
      const cCurve = new THREE.CatmullRomCurve3(canPts);
      const cMesh = addMesh(frontCanardsGroup, new THREE.TubeGeometry(cCurve, 12, 0.014, 6, false), mats.carbon);
      cMesh.scale.set(1.0, 0.42, 1.0);
    });
  });

  // 3. Coke-Bottle Contour-Following Carbon Side Skirt Blades & Sculpted Carbon Mirrors
  [-1, 1].forEach((side) => {
    const zSkList = [-0.90, -0.72, -0.46, -0.18, 0.12, 0.42, 0.68, 0.90];
    const skPos = [], skIdx = [];
    for (let i = 0; i < zSkList.length; i++) {
      const z = zSkList[i];
      const xIn = side * (getSideX(z, sillY) - 0.03);
      const xOut = side * (getSideX(z, sillY) + 0.072);
      skPos.push(xIn, sillY - 0.006, z, xOut, sillY - 0.006, z, xOut, sillY + 0.018, z, xIn, sillY + 0.024, z);
    }
    for (let i = 0; i < zSkList.length - 1; i++) {
      const a = i * 4, b = (i + 1) * 4;
      if (side > 0) {
        skIdx.push(a, a + 1, b, b, a + 1, b + 1, a + 1, a + 2, b + 1, b + 1, a + 2, b + 2, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3);
      } else {
        skIdx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
      }
    }
    const skGeo = new THREE.BufferGeometry();
    skGeo.setAttribute('position', new THREE.Float32BufferAttribute(skPos, 3));
    skGeo.setIndex(skIdx); skGeo.computeVertexNormals();
    addMesh(chassisGroup, skGeo, mats.carbon);

    // Curved upright rear side-skirt aero fin ahead of wide rear wheel
    const xFin = side * (getSideX(-0.86, sillY) + 0.068);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.018, 0.17, 0.22), mats.carbon, [xFin, sillY + 0.09, -0.84], [0, side * 0.10, 0]);

    // Sleek sculpted carbon wing mirrors
    const mir = new THREE.Group();
    const xMir = side * getSideX(0.08, 0.83);
    mir.position.set(xMir - side * 0.01, 0.83, 0.08);
    addMesh(mir, new THREE.BoxGeometry(0.10, 0.022, 0.042), mats.carbon, [side * 0.05, 0.02, 0], [0, 0, side * 0.24]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.058, 16, 12), mats.carbon, [side * 0.108, 0.042, -0.012]);
    cap.scale.set(1.32, 0.66, 0.88);
    chassisGroup.add(mir);
  });

  // 4. SCULPTED CURVED-AIRFOIL TRACK SERIES / BLACK SERIES BI-PLANE CARBON REAR WING!
  const wingTrackSeries = new THREE.Group();
  wingTrackSeries.name = 'Wing_TrackSeries';
  wingTrackSeries.position.set(0, 0.848, -1.94);
  chassisGroup.add(wingTrackSeries);

  // Tall Swept Curved Carbon Pylon Uprights rising smoothly from the rounded rear deck
  const pylonShape = new THREE.Shape();
  pylonShape.moveTo(-0.08, -0.03);
  pylonShape.lineTo( 0.24, -0.03);
  pylonShape.quadraticCurveTo(0.16, 0.16, 0.10, 0.37);
  pylonShape.lineTo(-0.08, 0.37);
  pylonShape.quadraticCurveTo(-0.10, 0.16, -0.08, -0.03);
  pylonShape.closePath();
  const pylonGeo = new THREE.ExtrudeGeometry(pylonShape, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  pylonGeo.rotateY(-Math.PI / 2); pylonGeo.translate(0.012, 0, 0);
  [-0.54, 0.54].forEach((px) => addMesh(wingTrackSeries, pylonGeo, mats.carbon, [px, 0, 0]));

  // Curved Cambered 3D Airfoil Blade Helper (sweeps gently back in plan view with a subtle center arch!)
  function buildCurvedWingBlade(parent, halfSpan, chord, thick, yBase, zBase, archY, zSweep, pitchRad, topMat, botMat) {
    const seg = 24, pos = [], uvs = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, s = u * 2 - 1, arch = 1 - s * s;
      const x = s * halfSpan;
      const yc = yBase + archY * arch;
      const zc = zBase - zSweep * arch;
      const dyPitch = Math.sin(pitchRad) * chord * 0.5;
      const zF = zc + chord * 0.5, zB = zc - chord * 0.5;
      // 4 airfoil perimeter vertices: topFront, topBack, botBack, botFront
      pos.push(
        x, yc - dyPitch + thick * 0.65, zF,
        x, yc + dyPitch + thick * 0.35, zB,
        x, yc + dyPitch - thick * 0.35, zB,
        x, yc - dyPitch - thick * 0.65, zF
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
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return addMesh(parent, g, topMat);
  }

  // Lower Secondary Mid-Deck Curved Carbon Airfoil (Signature Black Series / Track Series feature!)
  buildCurvedWingBlade(wingTrackSeries, 0.72, 0.16, 0.022, 0.152, 0.04, 0.020, 0.036, 0.08, mats.carbon, mats.carbon);
  // Towering Sculpted Upper Curved Carbon Main Wing Plane w/ Centered "AMG" Graphics!
  buildCurvedWingBlade(wingTrackSeries, 0.89, 0.31, 0.032, 0.365, -0.05, 0.024, 0.056, 0.14, mats.wingAmg, mats.carbon);

  // Sculpted Curved Carbon Wing Endplates w/ Red Track Series Accent Trim!
  const epShape = new THREE.Shape();
  epShape.moveTo(-0.22, 0.24);
  epShape.quadraticCurveTo(0.02, 0.24, 0.14, 0.29);
  epShape.quadraticCurveTo(0.18, 0.37, 0.15, 0.43);
  epShape.lineTo(-0.24, 0.44);
  epShape.quadraticCurveTo(-0.26, 0.34, -0.22, 0.24);
  epShape.closePath();
  const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.009, 0, 0);
  [-0.895, 0.895].forEach((ex) => {
    addMesh(wingTrackSeries, epGeo, mats.carbon, [ex, 0, 0]);
    addMesh(wingTrackSeries, new THREE.BoxGeometry(0.022, 0.016, 0.36), mats.amgRed, [ex, 0.436, -0.04], [0, 0, 0], false);
  });

  // Optional GT3 Single Swan-Neck Curved Wing
  const wingGT3Swan = new THREE.Group();
  wingGT3Swan.name = 'Wing_GT3Swan';
  wingGT3Swan.position.set(0, 0.848, -1.96);
  wingGT3Swan.visible = false;
  [-0.42, 0.42].forEach((px) => {
    addMesh(wingGT3Swan, pylonGeo, mats.carbon, [px, 0, 0.02]);
  });
  buildCurvedWingBlade(wingGT3Swan, 0.92, 0.34, 0.034, 0.382, -0.08, 0.026, 0.060, 0.15, mats.wingAmg, mats.carbon);
  [-0.925, 0.925].forEach((ex) => addMesh(wingGT3Swan, epGeo, mats.carbon, [ex, 0.02, -0.04]));
  chassisGroup.add(wingGT3Swan);

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (390mm STEEL DISCS + 18" FORGED WHEELS)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.192, 0.192, 0.026, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.026;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.090, 0.162, 0.058), mats.caliper);
    cal.position.set(isFront ? -0.138 : 0.138, 0.015, -0.022);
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
    mats.headLeft.map  = state.headlights ? tex.headLeftLit  : tex.headLeftOff;
    mats.headRight.map = state.headlights ? tex.headRightLit : tex.headRightOff;
    mats.headLeft.emissiveMap  = mats.headLeft.map;
    mats.headRight.emissiveMap = mats.headRight.map;
    mats.headLeft.emissiveIntensity  = state.headlights ? 0.85 : 0.0;
    mats.headRight.emissiveIntensity = state.headlights ? 0.85 : 0.0;
    mats.headLeft.needsUpdate = mats.headRight.needsUpdate = true;

    mats.tailLeft.map  = state.brakes ? tex.tailLeftBrake  : state.headlights ? tex.tailLeftLit  : tex.tailLeftOff;
    mats.tailRight.map = state.brakes ? tex.tailRightBrake : state.headlights ? tex.tailRightLit : tex.tailRightOff;
    mats.tailLeft.emissiveMap  = mats.tailLeft.map;
    mats.tailRight.emissiveMap = mats.tailRight.map;
    const tInt = state.brakes ? 2.8 : state.headlights ? 1.45 : 0.04;
    mats.tailLeft.emissiveIntensity  = tInt;
    mats.tailRight.emissiveIntensity = tInt;
    mats.tailLeft.needsUpdate = mats.tailRight.needsUpdate = true;
  }

  function setLivery(mode) {
    const key = mode === 'rally' ? 'track55' : (tex.sides[mode] ? mode : 'track55');
    state.livery = key;
    const isClean = key === 'clean';
    const tint = isClean ? new THREE.Color(state.paintHex) : new THREE.Color(0xffffff);

    mats.bodySideL.map = tex.sides[key].L; mats.bodySideL.color.copy(tint); mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = tex.sides[key].R; mats.bodySideR.color.copy(tint); mats.bodySideR.needsUpdate = true;
    mats.hoodTop.map   = tex.hoods[key];   mats.hoodTop.color.copy(tint);   mats.hoodTop.needsUpdate = true;

    const isSatin = key === 'track55' || key === 'petronas';
    const rgh = isSatin ? 0.36 : 0.18;
    const cc  = isSatin ? 0.55 : 0.96;
    [mats.bodySideL, mats.bodySideR, mats.hoodTop, mats.bodySolid].forEach((m) => { m.roughness = rgh; m.clearcoat = cc; });

    const solidHex = isClean ? state.paintHex : (key === 'track55' ? CAR_SPECS.colors.silverMagnoHex : key === 'petronas' ? '#1c2129' : CAR_SPECS.colors.magmaBeamHex);
    const rearHex  = isClean ? state.paintHex : (key === 'petronas' ? '#10141a' : '#262c36');
    const accHex   = key === 'petronas' ? CAR_SPECS.colors.petronasTealHex : CAR_SPECS.colors.amgRedHex;
    mats.bodySolid.color.set(solidHex);
    mats.bodyRear.color.set(rearHex);
    mats.amgRed.color.set(accHex);
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor(hex) {
      state.paintHex = hex;
      setLivery('clean');
    },
    setLivery,
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(style) {
      state.wingStyle = style;
      wingTrackSeries.visible = style === 'track';
      wingGT3Swan.visible     = style === 'gt3';
    },
    setLightPod(on) { state.canards = on; frontCanardsGroup.visible = on; },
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
  return buildAmgGtTrackSeries();
}
