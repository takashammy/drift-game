import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'mitsubishi_lancer_evo_vi_1999_cp9a',
  name: '1999 Mitsubishi Lancer Evolution VI',
  chassis: 'CP9A Group A Widebody Saloon',
  driver: 'Tommi Mäkinen / Risto Mannisenmäki #1',
  plate: 'S2 TMR',
  engine: '4G63T 1997cc DOHC Inline-4 Turbo',
  powerHp: 300,
  torqueNm: 510,
  weightKg: 1230,
  drivetrain: 'Full-Time AWD + Active Center Diff',
  dim: {
    length: 4.350,
    halfLength: 2.175,
    width: 1.770,              // Authentic widebody CP9A blister fenders
    halfWidth: 0.885,
    height: 1.415,             // Gravel-spec roof peak
    wheelbase: 2.510,
    zFront: 1.215,             // 960mm front overhang
    zRear: -1.295,             // 880mm rear overhang
    frontTrackHalf: 0.742,     // Outer tire edge 0.852m < 0.885m blister flare (zero poke!)
    rearTrackHalf: 0.740,
    archRadius: 0.358,
    archCenterY: 0.326
  },
  colors: {
    passionRedHex: '#c8102e',
    passionRed: 0xc8102e,
    ralliartWhiteHex: '#f4f6f9',
    ozWhite: 0xf1f5f9,
    darkTrim: 0x161a21,
    rubber: 0x1e2126,
    caliperRed: 0xdc2626,
    alloy: 0xdce3ec,
    exhaustSteel: 0x94a3b8
  }
};

// =========================================================================
// 2. HIGH-DETAIL PROCEDURAL CANVAS TEXTURES (1999 MÄKINEN #1 & 2000 TME)
// =========================================================================
function createEvoVITextures() {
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

  const zFrontC = 2.065, zRearC = -2.075;
  const bodyLen = zFrontC - zRearC;

  function drawMitsubishiDiamonds(ctx, cx, cy, scale = 1.0, color = '#c8102e') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    [0, 120, 240].forEach((deg) => {
      ctx.save();
      ctx.rotate((deg * Math.PI) / 180);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-14, -24); ctx.lineTo(0, -48); ctx.lineTo(14, -24);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // A. UN-MIRRORED LEFT (+X) & RIGHT (-X) SIDE BODY LIVERY SHEETS
  function makeSideLivery(isLeft, mode) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.16) / 0.78, 0, 1)) * h;
      const poly = (pts, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        pts.forEach(([z, y], i) => {
          const px = zToX(z), py = yToY(y);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath(); ctx.fill();
      };

      ctx.fillStyle = mode === 'clean' ? '#ffffff' : CAR_SPECS.colors.passionRedHex;
      ctx.fillRect(0, 0, w, h);

      // Crisp 4-door saloon shut lines & lower Evo VI side-skirt shadow crease
      ctx.strokeStyle = mode === 'clean' ? 'rgba(15, 23, 42, 0.28)' : 'rgba(28, 6, 10, 0.44)';
      ctx.lineWidth = 3;
      [0.72, -0.10, -0.90].forEach((zL) => {
        ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(w * 0.22, h * 0.85, w * 0.56, h * 0.024);

      if (mode === 'clean') return;

      if (mode === 'tme') {
        // Iconic 2000 Tommi Mäkinen Edition (TME) Factory White/Silver/Black Speed Stripes!
        poly([[1.50, 0.58], [0.82, 0.64], [-1.85, 0.68], [-1.85, 0.58], [0.82, 0.55]], '#f8fafc');
        poly([[1.42, 0.54], [0.82, 0.56], [-1.85, 0.59], [-1.85, 0.52], [0.82, 0.50]], '#94a3b8');
        poly([[1.28, 0.50], [0.82, 0.51], [-1.85, 0.53], [-1.85, 0.47], [0.82, 0.46]], '#111827');
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 32px Inter, sans-serif';
        ctx.fillText('RALLIART', zToX(-1.46), yToY(0.75));
        ctx.font = '800 22px Inter, sans-serif';
        ctx.fillText('EVOLUTION VI  ·  T. MÄKINEN EDITION', zToX(-0.08), yToY(0.36));
        ctx.restore();
        return;
      }

      // 1999 Rally New Zealand #1 (S2 TMR) Official Ralliart Works Livery!
      poly([[1.48, 0.72], [0.76, 0.80], [-1.06, 0.80], [-1.06, 0.70], [0.76, 0.71]], '#0f172a');
      poly([[1.48, 0.70], [0.76, 0.71], [-1.06, 0.70], [-1.06, 0.63], [0.76, 0.65]], '#f8fafc');

      // Rear quarter black RALLIART graphic block
      const rxA = zToX(-1.06), rxB = zToX(-1.90);
      const rxMin = Math.min(rxA, rxB), rxW = Math.abs(rxB - rxA);
      const ryTop = yToY(0.84), ryH = yToY(0.62) - ryTop;
      ctx.fillStyle = '#0f172a'; ctx.fillRect(rxMin, ryTop, rxW, ryH);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 58px Inter, sans-serif';
      ctx.fillText('RALLI', rxMin + rxW * 0.28, ryTop + ryH * 0.52);
      ctx.fillStyle = '#f97316'; ctx.fillRect(rxMin + rxW * 0.55, ryTop + 14, rxW * 0.045, ryH - 28);
      ctx.fillStyle = '#c8102e'; ctx.fillRect(rxMin + rxW * 0.605, ryTop + 14, rxW * 0.045, ryH - 28);
      ctx.fillStyle = '#ffffff'; ctx.fillText('ART', rxMin + rxW * 0.81, ryTop + ryH * 0.52);

      // White rear bumper corner wrap matching TOMMI rear bumper!
      const bxA = zToX(-1.74), bxB = zToX(zRearC);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(Math.min(bxA, bxB), yToY(0.55), Math.abs(bxB - bxA), yToY(0.32) - yToY(0.55));

      // Front door white WRC number panel (#1 Rally New Zealand)
      const pw = 248, ph = 260;
      const px = zToX(0.30) - pw * 0.5, py = yToY(0.76);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4; ctx.strokeRect(px, py, pw, ph);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 24px Inter, sans-serif';
      ctx.fillText('RALLY NEW ZEALAND', px + pw * 0.5, py + 30);
      ctx.font = '900 162px Inter, sans-serif';
      ctx.fillText('1', px + pw * 0.5, py + 158);

      // Contingency sponsor stack (OMP / ÖHLINS / NGK / Sabelt / PIAA / MICHELIN)
      ctx.fillStyle = '#ffffff'; ctx.font = '800 24px Inter, sans-serif';
      const spFrontX = zToX(0.68);
      ctx.fillText('OMP', spFrontX, yToY(0.54));
      ctx.fillText('ÖHLINS', spFrontX, yToY(0.45));
      ctx.fillText('NGK', spFrontX, yToY(0.36));
      const spRearX = zToX(-0.22);
      ctx.fillText('Sabelt', spRearX, yToY(0.50));
      ctx.fillText('PIAA', spRearX, yToY(0.38));

      const mfX = zToX(1.74);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(mfX - 54, yToY(0.50), 108, 30);
      ctx.fillStyle = '#facc15'; ctx.font = '900 19px Inter, sans-serif';
      ctx.fillText('MICHELIN', mfX, yToY(0.50) + 16);
    });
  }

  // B. BONNET / HOOD LIVERY (1 - v UVs -> Canvas TOP = cowl, BOTTOM = front nose, upright from front!)
  function makeHoodLivery(mode) {
    return makeTex(1024, 1024, (ctx, w, h) => {
      ctx.fillStyle = mode === 'clean' ? '#ffffff' : CAR_SPECS.colors.passionRedHex;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = mode === 'clean' ? 'rgba(15, 23, 42, 0.22)' : 'rgba(30, 8, 12, 0.36)';
      ctx.lineWidth = 4; ctx.strokeRect(w * 0.12, h * 0.04, w * 0.76, h * 0.92);
      if (mode !== 'rally') return;

      // Iconic 1999 S2 TMR White Front Hood Mask framing the nose & central louvers!
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.94); ctx.lineTo(w * 0.84, h * 0.94);
      ctx.lineTo(w * 0.89, h * 0.72); ctx.lineTo(w * 0.84, h * 0.44);
      ctx.lineTo(w * 0.68, h * 0.44); ctx.lineTo(w * 0.66, h * 0.72);
      ctx.lineTo(w * 0.34, h * 0.72); ctx.lineTo(w * 0.32, h * 0.44);
      ctx.lineTo(w * 0.16, h * 0.44); ctx.lineTo(w * 0.11, h * 0.72);
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.94); ctx.lineTo(w * 0.11, h * 0.72); ctx.lineTo(w * 0.16, h * 0.44);
      ctx.moveTo(w * 0.84, h * 0.94); ctx.lineTo(w * 0.89, h * 0.72); ctx.lineTo(w * 0.84, h * 0.44);
      ctx.stroke();

      // Bold "TOMMI" across front white nose mask (reads UPRIGHT & Left-to-Right from front!)
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 112px Inter, sans-serif';
      ctx.lineWidth = 8; ctx.strokeStyle = '#94a3b8'; ctx.strokeText('TOMMI', w * 0.50, h * 0.83);
      ctx.fillStyle = '#0f172a'; ctx.fillText('TOMMI', w * 0.50, h * 0.83);
    });
  }

  // C. ROOF LIVERY (Championship #1 Panel in Rally mode!)
  function makeRoofLivery(mode) {
    return makeTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = mode === 'clean' ? '#ffffff' : CAR_SPECS.colors.passionRedHex;
      ctx.fillRect(0, 0, w, h);
      if (mode !== 'rally') return;
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(w * 0.22, h * 0.22, w * 0.56, h * 0.52);
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6; ctx.strokeRect(w * 0.22, h * 0.22, w * 0.56, h * 0.52);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 186px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('1', w * 0.50, h * 0.50);
    });
  }

  // D. WINDSCREEN SUNSTRIP ("MITSUBISHI" + Twin Diamond Boxes — Upright & L-to-R!)
  const sunstripRallyTex = makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.passionRedHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(62, 30, 120, 120); ctx.fillRect(w - 182, 30, 120, 120);
    drawMitsubishiDiamonds(ctx, 122, 122, 1.25, '#c8102e');
    drawMitsubishiDiamonds(ctx, w - 122, 122, 1.25, '#c8102e');
    ctx.fillStyle = '#ffffff'; ctx.font = '900 94px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MITSUBISHI', w * 0.50, h * 0.44);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, h - 14, w, 10);
  });
  const sunstripCleanTex = makeTex(512, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#1a2738');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // E. GRILLE, INTERCOOLER, CRYSTAL HEADLIGHTS, RALLIART FOGS, CP9A TAILLIGHTS & TOMMI BUMPER
  const grilleTex = makeTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0a0d12'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#36404e'; ctx.lineWidth = 2.8;
    for (let x = -h; x < w + h; x += 16) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    // Floating bold red Mitsubishi 3-Diamond center emblem!
    ctx.fillStyle = '#12161e'; ctx.fillRect(w * 0.43, h * 0.16, w * 0.14, h * 0.68);
    drawMitsubishiDiamonds(ctx, w * 0.50, h * 0.72, 1.15, '#ef2323');
  });

  const intercoolerTex = makeTex(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#11161e'; ctx.fillRect(0, 0, w, h);
    for (let y = 10; y < h - 10; y += 11) {
      const g = ctx.createLinearGradient(0, y, 0, y + 7);
      g.addColorStop(0, '#d8e2ee'); g.addColorStop(0.5, '#8f9cac'); g.addColorStop(1, '#4c5866');
      ctx.fillStyle = g; ctx.fillRect(34, y, w - 68, 6.5);
    }
    drawMitsubishiDiamonds(ctx, w * 0.50, h * 0.68, 1.45, 'rgba(200, 16, 46, 0.62)');
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.56)'; ctx.lineWidth = 2.2;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    ctx.fillStyle = '#687382'; ctx.fillRect(0, 10, 34, h - 20); ctx.fillRect(w - 34, 10, 34, h - 20);
    const sh = ctx.createLinearGradient(0, 0, 0, 42);
    sh.addColorStop(0, 'rgba(0,0,0,0.78)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, w, 42);
  });

  const meshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#384150'; ctx.lineWidth = 3.2;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  }, true);

  // Authentic 1999 CP9A Crystal Clear Dual-Optic Headlights + Outer Amber Corner Lamp
  const makeHeadlightTex = (isLeft, lit) => makeTex(512, 224, (ctx, w, h) => {
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#18202c'); bg.addColorStop(0.5, '#64748b'); bg.addColorStop(1, '#1a222d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Twin crystal chrome reflector bowls (inner high-beam + outer main beam)
    [[w * 0.25, 58], [w * 0.56, 70]].forEach(([cx, r]) => {
      const g = ctx.createRadialGradient(cx, h * 0.50, 8, cx, h * 0.50, r);
      g.addColorStop(0, lit ? '#ffffff' : '#dce5f0');
      g.addColorStop(0.55, lit ? '#fff4d4' : '#8e9eb2');
      g.addColorStop(1, '#26303d');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, h * 0.50, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.stroke();
    });
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(w * 0.40, h * 0.12, 6, h * 0.76);
    // Outboard amber corner turn signal
    ctx.fillStyle = lit ? '#f59e0b' : '#b45309';
    ctx.fillRect(w * 0.78, h * 0.10, w * 0.18, h * 0.80);
    ctx.strokeStyle = '#0d1118'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.restore();
  });

  const fogCoverRallyTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = CAR_SPECS.colors.passionRedHex; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827'; ctx.fillRect(0, h * 0.39, w, h * 0.22);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 900 38px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RALLIART', w * 0.50, h * 0.51);
  });

  // Iconic 1999 CP9A Angled Trapezoidal Taillight Cluster (alpha-masked sharp slant!)
  const makeTaillightTex = (isLeft, lit, brake) => makeTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (!isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    const traceTrap = () => {
      ctx.beginPath();
      ctx.moveTo(w * 0.04, h * 0.94);  // Inner-bottom corner
      ctx.lineTo(w * 0.96, h * 0.94);  // Outer-bottom corner
      ctx.lineTo(w * 0.74, h * 0.06);  // Outer-top corner (slants cleanly inward toward C-pillar!)
      ctx.lineTo(w * 0.30, h * 0.06);  // Inner-top corner
      ctx.closePath();
    };
    traceTrap(); ctx.clip();

    // Upper Amber Turn Signal (0..36%)
    ctx.fillStyle = lit ? '#ea8c10' : '#9a5408';
    ctx.fillRect(0, 0, w, h * 0.36);
    // Mid Band: Inner Red + Outer Clear White Reverse Lamp (36..58%)
    ctx.fillStyle = brake ? '#ff3a3a' : lit ? '#c8161e' : '#6e1014';
    ctx.fillRect(0, h * 0.38, w * 0.48, h * 0.22);
    ctx.fillStyle = '#dce5ef';
    ctx.fillRect(w * 0.50, h * 0.38, w * 0.50, h * 0.22);
    // Lower Wide Crimson Tail/Brake Block (60..96%)
    ctx.fillStyle = brake ? '#ff4040' : lit ? '#d41a22' : '#701014';
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Classic horizontal 90s optical ribs
    for (let y = 12; y < h - 10; y += 14) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)'; ctx.fillRect(0, y, w, 3);
    }
    ctx.restore();

    ctx.save();
    if (!isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.strokeStyle = '#0c0f15'; ctx.lineWidth = 10; traceTrap(); ctx.stroke();
    ctx.restore();
  });

  const rearBumperTommiTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827'; ctx.fillRect(0, h * 0.64, w, h * 0.10);
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 132px Inter, sans-serif'; ctx.fillText('TOMMI', w * 0.50, h * 0.40);
    ctx.font = 'italic 900 32px Inter, sans-serif';
    ctx.fillText('RALLIART', w * 0.11, h * 0.34); ctx.fillText('RALLIART', w * 0.89, h * 0.34);
  });

  const makePlateTex = (bg) => makeTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 86px JetBrains Mono, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('S2 TMR', w * 0.50, h * 0.54);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
  });

  const michelinTex = makeTex(512, 112, (ctx, w, h) => {
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#facc15'; ctx.font = 'italic 900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MICHELIN', w * 0.50, h * 0.54);
  });

  return {
    sides: {
      rally: { L: makeSideLivery(true, 'rally'), R: makeSideLivery(false, 'rally') },
      tme:   { L: makeSideLivery(true, 'tme'),   R: makeSideLivery(false, 'tme') },
      clean: { L: makeSideLivery(true, 'clean'), R: makeSideLivery(false, 'clean') }
    },
    hoods: { rally: makeHoodLivery('rally'), tme: makeHoodLivery('tme'), clean: makeHoodLivery('clean') },
    roofs: { rally: makeRoofLivery('rally'), tme: makeRoofLivery('tme'), clean: makeRoofLivery('clean') },
    sunstripRallyTex, sunstripCleanTex,
    grilleTex, intercoolerTex, meshTex, fogCoverRallyTex, rearBumperTommiTex, michelinTex,
    frontPlateTex: makePlateTex('#f8fafc'),
    rearPlateTex: makePlateTex('#facc15'),
    headLeftLit: makeHeadlightTex(true, true),
    headRightLit: makeHeadlightTex(false, true),
    headLeftOff: makeHeadlightTex(true, false),
    headRightOff: makeHeadlightTex(false, false),
    tailLeftLit: makeTaillightTex(true, true, false),
    tailRightLit: makeTaillightTex(false, true, false),
    tailLeftBrake: makeTaillightTex(true, true, true),
    tailRightBrake: makeTaillightTex(false, true, true),
    tailLeftOff: makeTaillightTex(true, false, false),
    tailRightOff: makeTaillightTex(false, false, false)
  };
}

// =========================================================================
// 3. SYMMETRICAL WHITE OZ RACING RALLY WHEEL BUILDER (GRAVEL / TARMAC / SNOW)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    gravel: { outerR: 0.326, rimR: 0.206, width: 0.216, spokes: 5,  spokeW: 0.056, tread: 20, studs: false },
    tarmac: { outerR: 0.324, rimR: 0.240, width: 0.232, spokes: 10, spokeW: 0.024, tread: 0,  studs: false },
    snow:   { outerR: 0.328, rimR: 0.212, width: 0.172, spokes: 5,  spokeW: 0.046, tread: 22, studs: true }
  }[type] || { outerR: 0.326, rimR: 0.206, width: 0.216, spokes: 5, spokeW: 0.056, tread: 20, studs: false };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `OZWheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.062;
  const zSpokeFace = hw * 0.64;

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
    new THREE.Vector2(rLipInner,         hw * 0.68),
    new THREE.Vector2(cfg.rimR - 0.022,  hw * 0.56),
    new THREE.Vector2(cfg.rimR - 0.022, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, mats.ozWhite);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  const spokeStart = rHub - 0.006, spokeEnd = rLipInner + 0.006;
  const spokeLen = spokeEnd - spokeStart, spokeMid = (spokeStart + spokeEnd) * 0.5;
  const halfL = spokeLen * 0.5;
  const spShape = new THREE.Shape();
  spShape.moveTo(-halfL, -cfg.spokeW * 0.52); spShape.lineTo( halfL, -cfg.spokeW * 0.36);
  spShape.lineTo( halfL,  cfg.spokeW * 0.36); spShape.lineTo(-halfL,  cfg.spokeW * 0.52);
  spShape.closePath();
  const spGeo = new THREE.ExtrudeGeometry(spShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.0035, bevelSize: 0.0025, bevelSegments: 2 });
  spGeo.translate(0, 0, -0.011);

  for (let i = 0; i < cfg.spokes; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / cfg.spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spGeo, mats.ozWhite);
    sp.position.set(spokeMid, 0, zSpokeFace); sp.rotation.y = -0.04;
    sp.castShadow = true; arm.add(sp);
    wheelAssembly.add(arm);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.006, 0.044, 20), mats.ozWhite);
  hub.rotation.x = Math.PI / 2; hub.position.z = zSpokeFace - 0.006;
  wheelAssembly.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 16), mats.caliper);
  cap.rotation.x = Math.PI / 2; cap.position.z = zSpokeFace + 0.015;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0068, 0.0068, 0.018, 6); lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.alloy);
    lug.position.set(Math.cos(a) * 0.042, Math.sin(a) * 0.042, zSpokeFace + 0.016);
    wheelAssembly.add(lug);
  }

  if (cfg.tread > 0) {
    const lugBox = new THREE.BoxGeometry(0.012, 0.032, cfg.width * 0.84);
    const studBox = new THREE.BoxGeometry(0.009, 0.009, 0.009);
    for (let i = 0; i < cfg.tread; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / cfg.tread) * Math.PI * 2;
      const tl = new THREE.Mesh(lugBox, mats.rubber);
      tl.position.set(cfg.outerR, 0, 0); arm.add(tl);
      if (cfg.studs) {
        [-0.040, 0.040].forEach((sz) => {
          const st = new THREE.Mesh(studBox, mats.chrome);
          st.position.set(cfg.outerR + 0.006, 0, sz); arm.add(st);
        });
      }
      wheelAssembly.add(arm);
    }
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 1999 MITSUBISHI LANCER EVO VI (CP9A) BUILDER v2
// =========================================================================
function buildEvoVI() {
  const state = {
    livery: 'rally',
    paintHex: CAR_SPECS.colors.passionRedHex,
    wingStyle: 'biplane',
    lightPod: false,
    headlights: true,
    brakes: false
  };

  const tex = createEvoVITextures();
  const root = new THREE.Group();
  root.name = 'Mitsubishi_Lancer_EvoVI_CP9A_v2';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodySideL: new THREE.MeshPhysicalMaterial({ map: tex.sides.rally.L, roughness: 0.20, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    bodySideR: new THREE.MeshPhysicalMaterial({ map: tex.sides.rally.R, roughness: 0.20, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    hoodTop:   new THREE.MeshPhysicalMaterial({ map: tex.hoods.rally,   roughness: 0.20, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    roofTop:   new THREE.MeshPhysicalMaterial({ map: tex.roofs.rally,   roughness: 0.20, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    bodySolid: new THREE.MeshPhysicalMaterial({ color: CAR_SPECS.colors.passionRed, roughness: 0.20, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.06 }),
    bodyDouble:new THREE.MeshPhysicalMaterial({ color: CAR_SPECS.colors.passionRed, roughness: 0.20, metalness: 0.26, clearcoat: 1.0, clearcoatRoughness: 0.06, side: THREE.DoubleSide }),
    ralliartWhite: new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9, roughness: 0.22, metalness: 0.14, clearcoat: 0.90 }),
    fogCover:  new THREE.MeshStandardMaterial({ map: tex.fogCoverRallyTex, roughness: 0.28, metalness: 0.20 }),
    rearBumperBand: new THREE.MeshStandardMaterial({ map: tex.rearBumperTommiTex, roughness: 0.26, metalness: 0.12 }),
    trim:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.14 }),
    trimDouble:new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.14, side: THREE.DoubleSide }),
    well:      new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    ozWhite:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.ozWhite, metalness: 0.18, roughness: 0.24 }),
    alloy:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.88, roughness: 0.22 }),
    exhaustSteel: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.exhaustSteel, metalness: 0.86, roughness: 0.26 }),
    caliper:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperRed, metalness: 0.34, roughness: 0.32 }),
    chrome:    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.12 }),
    grille:    new THREE.MeshStandardMaterial({ map: tex.grilleTex, roughness: 0.48, metalness: 0.36, side: THREE.DoubleSide }),
    intercooler: new THREE.MeshStandardMaterial({ map: tex.intercoolerTex, roughness: 0.36, metalness: 0.78, side: THREE.DoubleSide }),
    mesh:      new THREE.MeshStandardMaterial({ map: tex.meshTex, roughness: 0.58, metalness: 0.40, side: THREE.DoubleSide }),
    frontPlate:new THREE.MeshStandardMaterial({ map: tex.frontPlateTex, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    rearPlate: new THREE.MeshStandardMaterial({ map: tex.rearPlateTex,  roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -3 }),
    michelin:  new THREE.MeshStandardMaterial({ map: tex.michelinTex,   roughness: 0.36, polygonOffset: true, polygonOffsetFactor: -3 }),
    headLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.headLeftLit, emissive: 0xfff3d4, emissiveMap: tex.headLeftLit, emissiveIntensity: 0.92,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    headRight: new THREE.MeshPhysicalMaterial({
      map: tex.headRightLit, emissive: 0xfff3d4, emissiveMap: tex.headRightLit, emissiveIntensity: 0.92,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    podLens:   new THREE.MeshStandardMaterial({ color: 0xfffef4, emissive: 0xfff6dc, emissiveIntensity: 2.2, roughness: 0.10 }),
    tailLeft:  new THREE.MeshPhysicalMaterial({
      map: tex.tailLeftLit, transparent: true, alphaTest: 0.15,
      emissive: 0xff2020, emissiveMap: tex.tailLeftLit, emissiveIntensity: 0.88,
      roughness: 0.10, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    tailRight: new THREE.MeshPhysicalMaterial({
      map: tex.tailRightLit, transparent: true, alphaTest: 0.15,
      emissive: 0xff2020, emissiveMap: tex.tailRightLit, emissiveIntensity: 0.88,
      roughness: 0.10, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    glass:     new THREE.MeshPhysicalMaterial({
      color: 0x101d2e, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
    }),
    sunstrip:  new THREE.MeshStandardMaterial({ map: tex.sunstripRallyTex, roughness: 0.26 }),
    rollCage:  new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.42, roughness: 0.34 }),
    seatDark:  new THREE.MeshStandardMaterial({ color: 0x1d222b, roughness: 0.88 }),
    harness:   new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.56 }),
    interiorDark: new THREE.MeshStandardMaterial({ color: 0x1b212c, roughness: 0.86 })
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
  // A. CURVY SEALED 1999 CP9A EVO VI PARAMETRIC PROFILES (ZERO-GAP SEAMS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -2.075;
  const zFrontCorner =  2.065;
  const sillY = 0.185;
  const archHalfSpan = 0.368;
  const archCircleR  = 0.358;
  const archBlendD   = 0.350;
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

  // Authentic CP9A Evo VI Wedge Beltline: compact high boot (-1.58..-2.075), sloping forward nose!
  const beltPts = [
    [zRearCorner,  0.912],
    [-1.840,       0.924],
    [-1.580,       0.932], // Compact high CP9A boot cowl
    [-0.450,       0.900],
    [ 0.300,       0.880],
    [ 0.840,       0.870], // Windscreen cowl
    [ 1.215,       0.842], // Over front axle
    [ 1.620,       0.794],
    [ 1.900,       0.748],
    [zFrontCorner, 0.720]  // Sleek low aggressive CP9A nose brow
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
      return sillY - 0.012 * t; // Low bulldog front bumper chin
    }
    if (z < zRear - archHalfSpan) {
      const t = THREE.MathUtils.clamp(((zRear - archHalfSpan) - z) / (Math.abs(zRearCorner) - Math.abs(zRear - archHalfSpan)), 0, 1);
      return sillY + 0.044 * Math.pow(t, 1.3);
    }
    return sillY;
  }

  // Muscular Widebody CP9A Evo VI Blister Fenders (0.885m over axles, tucked 0.838m doors -> zero poke!)
  function getSideX(z, y) {
    let hw = 0.838;
    const dF = Math.abs(z - zFront);
    if (dF < 0.58) hw += 0.047 * Math.pow(Math.cos((dF / 0.58) * Math.PI * 0.5), 1.55);
    const dR = Math.abs(z - zRear);
    if (dR < 0.56) hw += 0.047 * Math.pow(Math.cos((dR / 0.56) * Math.PI * 0.5), 1.55);

    if (z > 1.56) {
      const t = THREE.MathUtils.clamp((z - 1.56) / (zFrontCorner - 1.56), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.790, Math.pow(t, 1.50));
    }
    if (z < -1.56) {
      const t = THREE.MathUtils.clamp((-1.56 - z) / (Math.abs(zRearCorner) - 1.56), 0, 1);
      hw = THREE.MathUtils.lerp(hw, 0.785, Math.pow(t, 1.50));
    }

    const yTop = getBeltY(z);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.05, yTop - sillY), 0, 1);
    const scale = hFrac < 0.20
      ? THREE.MathUtils.lerp(0.930, 0.996, Math.sin((hFrac / 0.20) * Math.PI * 0.5))
      : hFrac < 0.68
        ? THREE.MathUtils.lerp(0.996, 1.000, Math.sin(((hFrac - 0.20) / 0.48) * Math.PI * 0.5))
        : THREE.MathUtils.lerp(1.000, 0.932, Math.pow((hFrac - 0.68) / 0.32, 1.30));
    return hw * scale;
  }

  // Shared grids guaranteeing 0.000mm seams across Side Skins, Bonnet, Boot, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.10, 0.22, 0.36, 0.50, 0.60, 0.68, 0.76, 0.85, 0.94, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.82, -0.70, -0.58, -0.46, -0.34, -0.22, 0.0, 0.22, 0.34, 0.46, 0.58, 0.70, 0.82, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.92, -0.82, -0.66, -0.50, -0.32, -0.24, -0.12, 0.0, 0.12, 0.24, 0.32, 0.50, 0.66, 0.82, 0.92, 1.00];

  const FRONT_TOP_CROWN = 0.024;
  const REAR_TOP_CROWN  = 0.022;

  // Aggressive Curved Bulldog Evo VI Front Bumper & Raked Grille/Headlight Face!
  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.108 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.30)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);

    let zProf = 0;
    if (vFrac < 0.66) {
      zProf = 0.028 * Math.sin((vFrac / 0.66) * Math.PI * 0.86) + 0.016;
    } else {
      zProf = THREE.MathUtils.lerp(0.014, -0.028, (vFrac - 0.66) / 0.34);
    }
    const z = zFrontCorner + bow + zProf * edgeFade;
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 2.0);
    return [x, y, z];
  }

  // Curvy Rounded CP9A Rear Bumper & Upright Angled-Taillight Tail Panel!
  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.095 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.40)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    let zProf = 0;
    if (vFrac < 0.54) {
      zProf = -0.026 * Math.sin((vFrac / 0.54) * Math.PI * 0.88) - 0.010;
    } else {
      zProf = THREE.MathUtils.lerp(-0.006, 0.022, (vFrac - 0.54) / 0.46);
    }
    const z = zRearCorner - bow + zProf * edgeFade;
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

    if (z >= 0.84) {
      const tF = THREE.MathUtils.clamp((z - 0.84) / (zFrontCorner - 0.84), 0, 1);
      const crown = THREE.MathUtils.lerp(0.030, FRONT_TOP_CROWN, tF) + 0.016 * Math.sin(tF * Math.PI);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 1.90);
    } else if (z <= -1.58) {
      const tR = THREE.MathUtils.clamp((-1.58 - z) / (Math.abs(zRearCorner) - 1.58), 0, 1);
      const crown = THREE.MathUtils.lerp(0.028, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const rearBow = getRearFacePoint(s, getBeltY(zRearCorner))[2] - zRearCorner;
      zOut = z + rearBow * Math.pow(tR, 1.85);
    } else {
      y += 0.028 * edgeClamp;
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
  // B. WATERTIGHT WIDEBODY SIDE SKINS, LOUVERED BONNET, FRONT & REAR FASCIA
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.96, -1.84, -1.72, -1.58, -0.90, -0.45, -0.10, 0.30, 0.72, 0.84,
    1.04, 1.215, 1.44, 1.62, 1.80, 1.94, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Widebody CP9A Side Skins (Un-mirrored UVs!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - 0.16) / 0.78, 0, 1));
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

  // 2. Bonnet WITH Real 3D Cut-Out Central Louver Extractor & Asymmetric Side Intake!
  (function buildBonnetAndTopDecks() {
    const zHood = zStations.filter((z) => z >= 0.839);
    const nS = sFrontGrid.length, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.84) / (zFrontCorner - 0.84), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1], p[2]);
        uvs.push((s + 1) * 0.5, 1 - v); // Upright from front!
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const isVentZ = zMid > 1.442 && zMid < 1.798;
      for (let is = 0; is < nS - 1; is++) {
        const sMid = (sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5;
        // (1) Main Central Evo VI Heat-Extractor Louver Vent: |s| < 0.34, z in (1.44..1.80)
        if (isVentZ && Math.abs(sMid) < 0.339) continue;
        // (2) Asymmetric Secondary Cam-Belt/Turbo Intake Vent (-X right side ONLY): s in (-0.70..-0.46)
        if (isVentZ && sMid < -0.461 && sMid > -0.699) continue;
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(idx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodTop);

    // (a) Main Central Recessed Evo VI Heat Extractor + 4 Angled Brushed-Aluminum Louver Blades!
    const zV = zHood.filter((z) => z >= 1.439 && z <= 1.801);
    const sCen = sFrontGrid.filter((s) => Math.abs(s) <= 0.341);
    buildCutoutTunnel(
      sCen.map((s) => evalTopDeckPoint(zV[0], s)),
      sCen.map((s) => evalTopDeckPoint(zV[zV.length - 1], s)),
      zV.map((z) => evalTopDeckPoint(z, -0.34)),
      zV.map((z) => evalTopDeckPoint(z,  0.34)),
      [0, -0.028, -0.010], mats.trimDouble, mats.mesh, [3.2, 1.8]
    );
    for (let k = 1; k <= 4; k++) {
      const zSl = THREE.MathUtils.lerp(1.44, 1.80, k / 5);
      const pL = evalTopDeckPoint(zSl, -0.33), pR = evalTopDeckPoint(zSl, 0.33);
      makeStrut(new THREE.Vector3(pL[0], pL[1] - 0.004, pL[2]), new THREE.Vector3(pR[0], pR[1] - 0.004, pR[2]), 0.009, 0.009, mats.alloy);
    }
    const pMidB = evalTopDeckPoint(1.44, 0), pMidF = evalTopDeckPoint(1.80, 0);
    makeStrut(new THREE.Vector3(0, pMidB[1] - 0.003, pMidB[2]), new THREE.Vector3(0, pMidF[1] - 0.003, pMidF[2]), 0.008, 0.008, mats.trim);

    // (b) Asymmetric Secondary Right-Side (-X) Evo VI Bonnet Intake Vent
    const sSec = sFrontGrid.filter((s) => s >= -0.701 && s <= -0.459);
    buildCutoutTunnel(
      sSec.map((s) => evalTopDeckPoint(zV[0], s)),
      sSec.map((s) => evalTopDeckPoint(zV[zV.length - 1], s)),
      zV.map((z) => evalTopDeckPoint(z, -0.70)),
      zV.map((z) => evalTopDeckPoint(z, -0.46)),
      [0, -0.022, -0.008], mats.trimDouble, mats.mesh, [1.5, 1.8]
    );

    // Quick-release chrome rally hood pins near front corners
    [-0.58, 0.58].forEach((sx) => {
      const pPin = evalTopDeckPoint(1.94, sx);
      addMesh(chassisGroup, new THREE.CylinderGeometry(0.015, 0.016, 0.006, 12), mats.alloy, [pPin[0], pPin[1] + 0.004, pPin[2]], [0.12, 0, 0], false);
    });

    // Compact High Rear Boot Deck & Side Shoulder Strips
    const zRearD = zStations.filter((z) => z <= -1.579);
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

    const zSh = zStations.filter((z) => z >= -1.581 && z <= 0.841);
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
      addMesh(chassisGroup, sg, mats.bodySolid);
    });
  })();

  // 3. AGGRESSIVE BULLDOG EVO VI FRONT FASCIA: RECESSED INVERTED-TRAPEZOID GRILLE,
  //    CRYSTAL HEADLIGHTS, DEEP INTERCOOLER, ASYMMETRIC DUCTS & ROUND RALLIART FOGS!
  (function buildFrontFasciaEvoVI() {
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
        // (1) Giant Center Intercooler Mouth: |s| < 0.46, f in (0.10..0.60)
        if (absS < 0.459 && fMid > 0.101 && fMid < 0.599) continue;
        // (2) Asymmetric Right-Side (-X) Oil-Cooler Duct: s in (-0.70..-0.58), f in (0.10..0.60)
        if (sMid > -0.699 && sMid < -0.581 && fMid > 0.101 && fMid < 0.599) continue;
        // (3) Left-Side (+X) Compact Brake-Cooling Slot: s in (0.58..0.70), f in (0.22..0.50)
        if (sMid > 0.581 && sMid < 0.699 && fMid > 0.221 && fMid < 0.499) continue;
        // (4) Inverted-Trapezoid Upper Grille: |s| < 0.34, f in (0.68..0.94)
        if (absS < 0.339 && fMid > 0.681 && fMid < 0.939) continue;
        // (5) Sleek Wide Crystal Headlights: |s| in (0.34..0.92), f in (0.68..0.94)
        if (absS > 0.341 && absS < 0.919 && fMid > 0.681 && fMid < 0.939) continue;

        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // (a) Deep 72mm Recessed Central Intercooler Mouth + Aluminum Skidplate Sump Guard + Red Tow Eye
    const sIC = sFrontGrid.filter((s) => Math.abs(s) <= 0.461);
    const yIC = yGrid.slice(1, 6); // fracs 0.10..0.60
    buildCutoutTunnel(
      sIC.map((s) => getFrontFacePoint(s, yIC[0])),
      sIC.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
      yIC.map((y) => getFrontFacePoint(-0.46, y)),
      yIC.map((y) => getFrontFacePoint( 0.46, y)),
      [0, 0, -0.072], mats.bodyDouble, mats.intercooler, [1, 1], false
    );
    addMesh(chassisGroup, new THREE.BoxGeometry(0.90, 0.024, 0.56), mats.alloy, [0, 0.175, 1.88], [-0.13, 0, 0]);
    const pTow = getFrontFacePoint(0.34, yIC[0] + 0.02);
    const tow = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 16), mats.caliper);
    tow.rotation.x = Math.PI / 2; tow.position.set(pTow[0], pTow[1], pTow[2] + 0.014);
    chassisGroup.add(tow);

    // (b) Asymmetric Oil-Cooler Duct (-X) & Brake-Cooling Duct (+X)
    const sOil = sFrontGrid.filter((s) => s >= -0.701 && s <= -0.579);
    buildCutoutTunnel(
      sOil.map((s) => getFrontFacePoint(s, yIC[0])),
      sOil.map((s) => getFrontFacePoint(s, yIC[yIC.length - 1])),
      yIC.map((y) => getFrontFacePoint(-0.70, y)),
      yIC.map((y) => getFrontFacePoint(-0.58, y)),
      [0, 0, -0.056], mats.trimDouble, mats.mesh, [1.2, 2.0], false
    );
    const sBrk = sFrontGrid.filter((s) => s >= 0.579 && s <= 0.701);
    const yBrk = yGrid.slice(2, 5); // fracs 0.22..0.50
    buildCutoutTunnel(
      sBrk.map((s) => getFrontFacePoint(s, yBrk[0])),
      sBrk.map((s) => getFrontFacePoint(s, yBrk[yBrk.length - 1])),
      yBrk.map((y) => getFrontFacePoint(0.58, y)),
      yBrk.map((y) => getFrontFacePoint(0.70, y)),
      [0, 0, -0.048], mats.trimDouble, mats.mesh, [1.2, 1.2], false
    );

    // (c) Recessed Upper Grille w/ Floating 3-Diamond Mitsubishi Emblem + Crystal Headlights
    const yUp = yGrid.slice(6, 10); // fracs 0.68..0.94
    const sGr = sFrontGrid.filter((s) => Math.abs(s) <= 0.341);
    buildCutoutTunnel(
      sGr.map((s) => getFrontFacePoint(s, yUp[0])),
      sGr.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
      yUp.map((y) => getFrontFacePoint(-0.34, y)),
      yUp.map((y) => getFrontFacePoint( 0.34, y)),
      [0, 0, -0.046], mats.trimDouble, mats.grille, [1, 1], false
    );

    [-1, 1].forEach((side) => {
      const sHL = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.339 && s <= 0.921) : (s <= -0.339 && s >= -0.921)));
      buildCutoutTunnel(
        sHL.map((s) => getFrontFacePoint(s, yUp[0])),
        sHL.map((s) => getFrontFacePoint(s, yUp[yUp.length - 1])),
        yUp.map((y) => getFrontFacePoint(sHL[0], y)),
        yUp.map((y) => getFrontFacePoint(sHL[sHL.length - 1], y)),
        [0, 0, -0.020], mats.trimDouble, side > 0 ? mats.headLeft : mats.headRight, [1, 1], false
      );

      // Signature Evo VI Large Outboard Round RALLIART Fog Lamp Pods on Curved Bumper Cheeks!
      const pFog = getFrontFacePoint(side * 0.80, 0.365);
      const fog = new THREE.Group();
      fog.position.set(pFog[0], 0.365, pFog[2] + 0.005);
      fog.rotation.y = side * 0.16;
      const house = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.104, 0.030, 22), mats.bodySolid);
      house.rotation.x = Math.PI / 2; fog.add(house);
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.090, 0.022, 22), mats.trim);
      bezel.rotation.x = Math.PI / 2; bezel.position.z = 0.008; fog.add(bezel);
      const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.080, 0.014, 22), mats.fogCover);
      cover.rotation.x = Math.PI / 2; cover.position.z = 0.016; fog.add(cover);
      chassisGroup.add(fog);
    });

    // Centered "S2 TMR" Front Plate on upper bumper bar + Chin Splitter Lip
    const pPlF = getFrontFacePoint(0, yGrid[6]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.32, 0.076, 0.010), mats.frontPlate, [0, yGrid[6] - 0.012, pPlF[2] + 0.012], [0, 0, 0], false);

    const chinPts = sFrontGrid.map((s) => {
      const p = getFrontFacePoint(s, yBot);
      return new THREE.Vector3(p[0] * 1.01, p[1] + 0.006, p[2] + 0.018);
    });
    buildTrimTube(chinPts, 0.015, mats.bodySolid, false, 28);
  })();

  // 4. CURVY CP9A REAR END: ANGLED TRAPEZOIDAL TAILLIGHTS, WHITE "TOMMI" BUMPER & TITANIUM EXHAUST
  let tommiRearOverlay = null;
  (function buildRearFasciaEvoVI() {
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
        if (absS < 0.239 && fMid > 0.599 && fMid < 0.849) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // Recessed Rear Plate Pocket + Yellow "S2 TMR" Plate + MICHELIN Boot Badge
    const sPl = sRearGrid.filter((s) => Math.abs(s) <= 0.241);
    const yPl = yGrid.slice(5, 9); // fracs 0.60..0.85
    buildCutoutTunnel(
      sPl.map((s) => getRearFacePoint(s, yPl[0])),
      sPl.map((s) => getRearFacePoint(s, yPl[yPl.length - 1])),
      yPl.map((y) => getRearFacePoint(-0.24, y)),
      yPl.map((y) => getRearFacePoint( 0.24, y)),
      [0, 0, +0.042], mats.bodyDouble, mats.bodyDouble, [1, 1], true
    );
    const yPlMid = (yPl[0] + yPl[yPl.length - 1]) * 0.5;
    const pRPl = getRearFacePoint(0, yPlMid);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.36, 0.092, 0.010), mats.rearPlate, [0, yPlMid - 0.015, pRPl[2] + 0.032], [0, Math.PI, 0], false);
    const pMich = getRearFacePoint(0, yGrid[9]);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.32, 0.056, 0.008), mats.michelin, [0, yGrid[9] - 0.012, pMich[2] - 0.008], [0, Math.PI, 0], false);

    // Iconic White "TOMMI / RALLIART" Rear Bumper Overlay (visible in Rally mode!)
    const bPos = [], bUvs = [], bIdx = [];
    const sBand = sRearGrid.filter((s) => Math.abs(s) <= 0.921);
    const yBand = [yGrid[1], yGrid[4]]; // fracs 0.10..0.50
    for (let iy = 0; iy <= 1; iy++) {
      for (let ix = 0; ix < sBand.length; ix++) {
        const p = getRearFacePoint(sBand[ix], yBand[iy]);
        bPos.push(p[0], p[1], p[2] - 0.008);
        bUvs.push(1 - ix / (sBand.length - 1), iy);
      }
    }
    for (let ix = 0; ix < sBand.length - 1; ix++) {
      const a = ix, b = ix + 1, d = sBand.length + ix, c = d + 1;
      bIdx.push(a, d, b, b, d, c);
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
    bGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUvs, 2));
    bGeo.setIndex(bIdx); bGeo.computeVertexNormals();
    tommiRearOverlay = addMesh(chassisGroup, bGeo, mats.rearBumperBand, [0, 0, 0], [0, 0, 0], false);

    // Iconic CP9A Angled Trapezoidal Taillights hugging the curved rear panel!
    const yTL = [yGrid[5], yGrid[9]]; // fracs 0.60..0.85
    [-1, 1].forEach((side) => {
      const sTL = sRearGrid.filter((s) => (side > 0 ? (s >= 0.319 && s <= 0.921) : (s <= -0.319 && s >= -0.921)));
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

    // Tucked Brushed-Titanium Rally Exhaust Cannon w/ Dark Inner Bore (+X Left Side!)
    const pEx = getRearFacePoint(0.60, yBot + 0.02);
    const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.24, 18), mats.exhaustSteel);
    exPipe.rotation.x = Math.PI / 2; exPipe.position.set(pEx[0], 0.252, pEx[2] + 0.095);
    chassisGroup.add(exPipe);
    const exBore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), mats.well);
    exBore.rotation.x = Math.PI / 2; exBore.position.set(pEx[0], 0.252, pEx[2] - 0.022);
    chassisGroup.add(exBore);
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.460;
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
  // C. ARCHED 1999 CP9A 4-DOOR SALOON GREENHOUSE, SUNSTRIP & ROOF VENT
  // -----------------------------------------------------------------------
  const N_LAT = 22;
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
    const z = 0.840 + 0.042 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.905);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  const wsTopCurve = makeRoofCrossCurve(0.180, 0.592, 1.352, 0.046, 0.036);
  const roofCurves = [];
  const nRoofSegs = 6;
  for (let i = 0; i <= nRoofSegs; i++) {
    const t = i / nRoofSegs, arch = Math.sin(t * Math.PI);
    roofCurves.push(makeRoofCrossCurve(
      THREE.MathUtils.lerp(0.180, -0.960, t),
      THREE.MathUtils.lerp(0.592, 0.580, t) + 0.010 * arch,
      THREE.MathUtils.lerp(1.352, 1.344, t) + 0.016 * arch,
      0.046 + 0.005 * arch,
      THREE.MathUtils.lerp(0.036, -0.024, t)
    ));
  }
  const rwTopCurve = roofCurves[nRoofSegs];

  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.580 - 0.022 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.875);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  function evalWsRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    c.forEach((pt) => { pt.y += 0.010 * Math.sin(t * Math.PI); pt.z += 0.012 * Math.sin(t * Math.PI); });
    return c;
  }
  const wsCurves = Array.from({ length: 6 }, (_, i) => evalWsRow((i / 5) * 0.78));
  const wsSunMid = evalWsRow(0.89);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWsRow(0.028);
  const rwCurves = Array.from({ length: 6 }, (_, i) => {
    const t = i / 5, c = lerpCurve(rwTopCurve, rearDeckCurve, t);
    c.forEach((pt) => { pt.y += 0.008 * Math.sin(t * Math.PI); });
    return c;
  });

  // flipU = false maps u=0 to -X (viewer's left from front) -> "MITSUBISHI" reads upright & L-to-R!
  loftCurves(wsCurves, mats.glass, false, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true, false);
  loftCurves(roofCurves, mats.roofTop, true, false);
  loftCurves(rwCurves, mats.glass, false, false);

  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 30);
  buildTrimTube(wsTopCurve, 0.008, mats.trim, false, 30);
  buildTrimTube(rwTopCurve, 0.008, mats.trim, false, 30);
  buildTrimTube(rwCurves[rwCurves.length - 1].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 30);

  // Twin LHD Windscreen Wipers, Red Ralliart Roof Scoop & Centered WRC Whip Antenna
  [-0.24, 0.24].forEach((wx) => {
    makeStrut(new THREE.Vector3(wx, 0.904, 0.850), new THREE.Vector3(wx + 0.36, 0.992, 0.720), 0.005, 0.005, mats.trim);
  });
  addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.042, 0.24), mats.bodySolid, [0, 1.414, -0.04]);
  addMesh(chassisGroup, new THREE.BoxGeometry(0.18, 0.024, 0.026), mats.well, [0, 1.412, 0.080], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.CylinderGeometry(0.003, 0.005, 0.44, 6), mats.trim, [0, 1.61, -0.38], [-0.14, 0, 0], false);

  // Side 4-Door Saloon Windows, Matte-Black B-Pillar & Swept CP9A C-Pillar Sails
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = 0.905) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };

    const topPts = [...wsAllCurves.map((c) => c[ei].clone()), ...roofCurves.slice(1, 6).map((c) => c[ei].clone())];
    const nU = topPts.length;
    const cFrontTop = roofCurves[5][ei].clone();
    const cFrontBot = beltAt(-1.120, 0.905);
    const nV = 5;
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV, p = cFrontBot.clone().lerp(cFrontTop, v);
      p.z -= 0.018 * Math.sin(v * Math.PI); return p;
    });

    const botPts = topPts.map((pt, iu) => {
      if (iu === 0) return pt.clone();
      if (iu === nU - 1) return cFrontBot.clone();
      return beltAt(THREE.MathUtils.lerp(topPts[0].z, cFrontBot.z, iu / (nU - 1)), 0.905);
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

    // Matte-black B-pillar & rear-door quarter glass divider
    makeStrut(beltAt(-0.18, 0.905), roofCurves[2][ei].clone(), 0.016, 0.015, mats.trim);
    makeStrut(beltAt(-0.90, 0.905), roofCurves[5][ei].clone().lerp(roofCurves[4][ei], 0.35), 0.010, 0.010, mats.trim);

    // Solid Painted CP9A C-Pillar Sail stitched bit-for-bit to rear window side edge
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse();
    const nJ = 4, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        const p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
        p.x += side * Math.sin(w * Math.PI) * Math.sin(v * Math.PI) * 0.014;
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

    const fullCant = [
      ...wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)),
      ...roofCurves.slice(1).map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z))
    ];
    buildTrimTube(fullCant, 0.020, mats.bodySolid, false, 32);
    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.008, mats.trim, false, 24);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z)), 0.008, mats.trim, false, 28);
  });

  // -----------------------------------------------------------------------
  // D. STRIPPED LHD WORKS RALLIART COCKPIT & SILVER FIA ROLL CAGE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.04, 2.08), mats.interiorDark, [0, 0.25, -0.26], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.34, 0.58, 0.04), mats.well, [0, 0.54, 0.84], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.19, 0.30), mats.trim, [0, 0.74, 0.64], [0, 0, 0], false);

  // LHD Works Ralliart Steering Wheel (+X left side!), sequential shifter & hydraulic handbrake!
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.016, 10, 18), mats.trim);
  sw.position.set(0.32, 0.78, 0.32); sw.rotation.x = 0.22;
  chassisGroup.add(sw);
  makeStrut(new THREE.Vector3(-0.02, 0.36, 0.30), new THREE.Vector3(-0.02, 0.68, 0.24), 0.009, 0.011, mats.alloy);

  [-0.32, 0.32].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.28, -0.04);
    addMesh(sg, new THREE.BoxGeometry(0.40, 0.09, 0.44), mats.seatDark, [0, 0.06, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.40, 0.66, 0.09), mats.seatDark, [0, 0.39, -0.17], [-0.20, 0, 0]);
    [-0.08, 0.08].forEach((hx) => makeStrut(new THREE.Vector3(hx, 0.54, -0.14), new THREE.Vector3(hx, 0.38, -0.25), 0.015, 0.015, mats.harness, sg));
    chassisGroup.add(sg);
  });

  // Weld-in White/Silver Ralliart FIA Roll Cage with Rear X-Brace
  const mTL = new THREE.Vector3(-0.52, 1.31, -0.36), mTR = new THREE.Vector3(0.52, 1.31, -0.36);
  const rSL = new THREE.Vector3(-0.42, 0.70, -1.28), rSR = new THREE.Vector3(0.42, 0.70, -1.28);
  makeStrut(new THREE.Vector3(-0.56, 0.28, -0.32), mTL, 0.019, 0.019, mats.rollCage);
  makeStrut(new THREE.Vector3( 0.56, 0.28, -0.32), mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, rSL, 0.017, 0.017, mats.rollCage);
  makeStrut(mTR, rSR, 0.017, 0.017, mats.rollCage);
  makeStrut(mTL, rSR, 0.015, 0.015, mats.rollCage);
  makeStrut(mTR, rSL, 0.015, 0.015, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. EXTERIOR AERO: MIRRORS, HANDLES, RED MUDFLAPS, 3 WINGS & LIGHT POD
  // -----------------------------------------------------------------------
  [-1, 1].forEach((side) => {
    const mir = new THREE.Group();
    mir.position.set(side * (getSideX(0.66, 0.87) - 0.01), 0.87, 0.66);
    addMesh(mir, new THREE.BoxGeometry(0.10, 0.026, 0.050), mats.bodySolid, [side * 0.045, 0.01, 0]);
    const cap = addMesh(mir, new THREE.SphereGeometry(0.055, 14, 10), mats.bodySolid, [side * 0.105, 0.024, -0.008]);
    cap.scale.set(1.26, 0.72, 0.88);
    chassisGroup.add(mir);

    [0.08, -0.64].forEach((hz) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.020, 0.030, 0.115), mats.trim, [side * (getSideX(hz, 0.75) + 0.004), 0.75, hz]);
    });

    // Bold Red Ralliart Zero-Clipping Rally Mudflaps strictly behind arches!
    [zFront - archHalfSpan - 0.016, zRear - archHalfSpan - 0.016].forEach((fz) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.24, 0.150, 0.012), mats.caliper, [side * 0.70, 0.160, fz], [0.05, 0, 0]);
    });
  });

  // 1. Iconic 1999 Evo VI Arched Bi-Plane Rear Wing (Named for carFactory exclusion!)
  const wingBiplane = new THREE.Group();
  wingBiplane.name = 'Wing_Biplane';
  wingBiplane.position.set(0, 0.922, -1.94);

  const epShape = new THREE.Shape();
  epShape.moveTo(-0.12, 0.0); epShape.lineTo( 0.26, 0.0);
  epShape.lineTo( 0.02, 0.275); epShape.lineTo(-0.14, 0.275);
  epShape.closePath();
  const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.016, 0, 0);

  [-0.635, 0.635].forEach((wx) => {
    addMesh(wingBiplane, epGeo, mats.bodySolid, [wx, 0, 0]);
    addMesh(wingBiplane, new THREE.BoxGeometry(0.038, 0.068, 0.068), mats.ralliartWhite, [wx, 0.165, -0.04], [0, 0, 0], false);
  });

  // Signature Evo VI Arched Lower Deck Wing Plane
  (function buildArchedLowerBlade() {
    const seg = 16, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1, x = s * 0.635;
      const archY = 0.055 + 0.052 * Math.cos(s * Math.PI * 0.5);
      pos.push(x, archY + 0.024, 0.14, x, archY + 0.032, -0.04, x, archY, -0.04, x, archY - 0.006, 0.14);
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4, b = (i + 1) * 4;
      idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 3, b + 3, a, b + 3, b, a);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    addMesh(wingBiplane, g, mats.bodySolid);
  })();

  const upperPlaneMat = mats.ralliartWhite;
  const upperPlaneMesh = addMesh(wingBiplane, new THREE.BoxGeometry(1.26, 0.024, 0.155), upperPlaneMat, [0, 0.252, -0.060], [0.14, 0, 0]);
  addMesh(wingBiplane, new THREE.BoxGeometry(1.26, 0.012, 0.020), mats.bodySolid, [0, 0.264, -0.135]);
  chassisGroup.add(wingBiplane);

  // 2. Group A Single-Plane Wing & Stealth Boot Lip
  const wingLow = new THREE.Group();
  wingLow.name = 'Wing_GrpASingle';
  wingLow.position.set(0, 0.922, -1.94);
  wingLow.visible = false;
  [-0.635, 0.635].forEach((wx) => { const ep = addMesh(wingLow, epGeo, mats.bodySolid, [wx, 0, 0]); ep.scale.set(1, 0.72, 1); });
  addMesh(wingLow, new THREE.BoxGeometry(1.26, 0.032, 0.18), mats.bodySolid, [0, 0.185, -0.045], [0.10, 0, 0]);
  addMesh(wingLow, new THREE.BoxGeometry(0.050, 0.18, 0.14), mats.bodySolid, [0, 0.090, -0.02]);
  chassisGroup.add(wingLow);

  const wingLip = new THREE.Group();
  wingLip.name = 'Wing_StealthLip';
  wingLip.position.set(0, 0.920, -2.03);
  wingLip.visible = false;
  addMesh(wingLip, new THREE.BoxGeometry(1.38, 0.034, 0.12), mats.bodySolid, [0, 0.016, -0.02], [0.14, 0, 0]);
  chassisGroup.add(wingLip);

  // 3. Removable 4-Lamp Ralliart Night-Stage Rally Light Pod (Named for carFactory exclusion!)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'LightPod_Ralliart';
  const podY = evalTopDeckPoint(1.86, 0)[1] + 0.010;
  lightPodGroup.position.set(0, podY, 1.86);
  lightPodGroup.visible = state.lightPod;
  chassisGroup.add(lightPodGroup);

  addMesh(lightPodGroup, new THREE.BoxGeometry(0.98, 0.14, 0.24), mats.ralliartWhite, [0, 0.042, -0.03], [0.12, 0, 0]);
  [-0.36, -0.122, 0.122, 0.36].forEach((px, idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(px, 0.050, 0.09);
    lamp.rotation.y = idx === 0 ? -0.12 : idx === 3 ? 0.12 : 0;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.10, 14), mats.trim);
    b.rotation.x = Math.PI / 2; lamp.add(b);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.022, 14), mats.podLens);
    l.rotation.x = Math.PI / 2; l.position.z = 0.048; lamp.add(l);
    lightPodGroup.add(lamp);
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BREMBO BRAKES + OZ)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.162, 0.022, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.025;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.130, 0.054), mats.caliper);
    cal.position.set(isFront ? -0.120 : 0.120, 0.015, -0.022);
    sg.add(cal);

    const mount = new THREE.Group();
    sg.add(mount);
    root.add(piv);
    if (isFront) wheelRig.steerPivots.push(piv);
    wheelRig.allPivots.push(piv);
    wheelRig.sideGroups.push(mount);
  });

  function setTireSetup(type = 'gravel') {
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
  setTireSetup('gravel');

  // -----------------------------------------------------------------------
  // G. PUBLIC RIG API (Standard Reference v1 + Multi-Livery + Custom Paint)
  // -----------------------------------------------------------------------
  function updateLights() {
    mats.headLeft.map  = state.headlights ? tex.headLeftLit  : tex.headLeftOff;
    mats.headRight.map = state.headlights ? tex.headRightLit : tex.headRightOff;
    mats.headLeft.emissiveMap  = mats.headLeft.map;
    mats.headRight.emissiveMap = mats.headRight.map;
    mats.headLeft.emissiveIntensity  = state.headlights ? 0.92 : 0.0;
    mats.headRight.emissiveIntensity = state.headlights ? 0.92 : 0.0;
    mats.podLens.emissiveIntensity   = state.headlights ? 2.2 : 0.0;
    mats.headLeft.needsUpdate = mats.headRight.needsUpdate = true;

    mats.tailLeft.map  = state.brakes ? tex.tailLeftBrake  : state.headlights ? tex.tailLeftLit  : tex.tailLeftOff;
    mats.tailRight.map = state.brakes ? tex.tailRightBrake : state.headlights ? tex.tailRightLit : tex.tailRightOff;
    mats.tailLeft.emissiveMap  = mats.tailLeft.map;
    mats.tailRight.emissiveMap = mats.tailRight.map;
    const tInt = state.brakes ? 2.8 : state.headlights ? 0.88 : 0.04;
    mats.tailLeft.emissiveIntensity  = tInt;
    mats.tailRight.emissiveIntensity = tInt;
    mats.tailLeft.needsUpdate = mats.tailRight.needsUpdate = true;
  }

  function applyPaintAndLivery() {
    const key = tex.sides[state.livery] ? state.livery : 'rally';
    const isClean = key === 'clean';
    const isRally = key === 'rally';
    const tint = isClean ? new THREE.Color(state.paintHex) : new THREE.Color(0xffffff);

    mats.bodySideL.map = tex.sides[key].L; mats.bodySideL.color.copy(tint); mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = tex.sides[key].R; mats.bodySideR.color.copy(tint); mats.bodySideR.needsUpdate = true;
    mats.hoodTop.map   = tex.hoods[key];   mats.hoodTop.color.copy(tint);   mats.hoodTop.needsUpdate = true;
    mats.roofTop.map   = tex.roofs[key];   mats.roofTop.color.copy(tint);   mats.roofTop.needsUpdate = true;
    mats.sunstrip.map  = isRally ? tex.sunstripRallyTex : tex.sunstripCleanTex; mats.sunstrip.needsUpdate = true;

    const solidHex = isClean ? state.paintHex : CAR_SPECS.colors.passionRedHex;
    mats.bodySolid.color.set(solidHex);
    mats.bodyDouble.color.set(solidHex);

    mats.fogCover.map = isRally ? tex.fogCoverRallyTex : null;
    mats.fogCover.color.set(isRally ? '#ffffff' : solidHex);
    mats.fogCover.needsUpdate = true;

    if (tommiRearOverlay) tommiRearOverlay.visible = isRally;
    upperPlaneMesh.material = isRally ? mats.ralliartWhite : mats.bodySolid;
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor(hex) {
      state.paintHex = hex;
      state.livery = 'clean';
      applyPaintAndLivery();
    },
    setLivery(mode) {
      state.livery = mode;
      applyPaintAndLivery();
    },
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler(style) {
      state.wingStyle = style;
      wingBiplane.visible = style === 'biplane';
      wingLow.visible     = style === 'low';
      wingLip.visible     = style === 'lip';
    },
    setLightPod(on) { state.lightPod = on; lightPodGroup.visible = on; },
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
  const rig = buildEvoVI();
  const overlay = rig.chassisGroup.children.find((child) => (
    child.isMesh && child.material?.map && child.material.roughness === 0.26 && child.material.metalness === 0.12
  ));
  if (overlay) {
    const group = new THREE.Group();
    group.name = 'TommiRearOverlay';
    overlay.name = 'TommiRearOverlay';
    overlay.parent.add(group);
    group.add(overlay);
  }
  return rig;
}
