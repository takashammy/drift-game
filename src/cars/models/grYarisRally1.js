import * as THREE from 'three';

export const CAR_SPECS = {
  id: 'toyota_gr_yaris_rally1_2024',
  name: '2024 Toyota GR Yaris Rally1 Hybrid',
  chassis: 'Rally1 Spaceframe Widebody 3-Door Hatch',
  driver: 'Kalle Rovanperä / Jonne Halttunen #69',
  plate: 'A 7448',
  engine: '1.6L GI4B 3-Cyl Turbo + 100kW Hybrid MGU',
  powerHp: 515,
  torqueNm: 510,
  weightKg: 1260,
  drivetrain: 'Full-Time Mechanical Rally1 AWD',
  dim: {
    length: 4.120,
    halfLength: 2.060,
    width: 1.875,
    halfWidth: 0.9375,
    height: 1.395,
    wheelbase: 2.560,
    zFront: 1.260,             // Compact Rally1 supermini front overhang & pug nose
    zRear: -1.300,
    frontTrackHalf: 0.786,     // Outer tire edge 0.907m < 0.9375m box fender (zero poke!)
    rearTrackHalf: 0.786,
    archRadius: 0.366,
    archCenterY: 0.338
  },
  colors: {
    defaultPaintHex: '#191c22',
    gunmetalRim: 0x3f4652,
    whiteRim: 0xf1f5f9,
    gravelRim: 0x525a66,
    darkTrim: 0x15181e,
    rubber: 0x1c1f24,
    caliperAlloy: 0x9aa4b2,
    alloy: 0xdce3ec
  }
};

// =========================================================================
// 2. PHOTO-MATCHED PROCEDURAL TEXTURES (UN-MIRRORED DOORS & UPRIGHT HOOD)
// =========================================================================
function createRally1Textures() {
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

  const zFrontC = 1.810, zRearC = -1.880;
  const bodyLen = zFrontC - zRearC;

  // A. SIDE BODY LIVERIES (Dedicated Left & Right Sheets — Always Reads Left-to-Right!)
  function makeSideLivery(mode, isLeft) {
    return makeTex(2048, 512, (ctx, w, h) => {
      const zToX = (z) => {
        const uR = THREE.MathUtils.clamp((z - zRearC) / bodyLen, 0, 1);
        return (isLeft ? 1 - uR : uR) * w;
      };
      const yToY = (y) => (1 - THREE.MathUtils.clamp((y - 0.14) / 0.88, 0, 1)) * h;
      const drawPoly = (pts, col) => {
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
        [0.80, -0.44].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
        return;
      }

      if (mode === 'dmgmori') {
        // 2023 DMG MORI WRT (Asymmetric Rear Box-Fenders: Left (+X) Red, Right (-X) Gloss Black)
        ctx.fillStyle = '#f4f6f9';
        ctx.fillRect(0, 0, w, h);

        // Black front widebody fender + front corner
        drawPoly([[1.02, 0.14], [1.81, 0.14], [1.81, 0.78], [0.80, 0.88], [0.90, 0.56]], '#14171d');
        // Crisp red upper door stripe running from mirror back to side pod
        drawPoly([[-0.46, 0.84], [0.74, 0.80], [0.74, 0.72], [-0.46, 0.76]], '#e01e1e');
        // Bold diagonal Black lower door wedge + TGR Red slash behind door
        drawPoly([[0.74, 0.14], [0.74, 0.36], [-0.14, 0.28], [-0.30, 0.14]], '#14171d');
        drawPoly([[-0.16, 0.14], [-0.46, 0.14], [-0.72, 0.42], [-0.40, 0.42]], '#e01e1e');

        const rearCornerCol = isLeft ? '#e01e1e' : '#14171d';
        drawPoly([[-1.88, 0.14], [-1.46, 0.14], [-1.34, 0.68], [-1.88, 0.72]], rearCornerCol);
        if (!isLeft) {
          drawPoly([[-1.88, 0.58], [-1.14, 0.68], [-0.92, 0.98], [-1.88, 0.98]], '#14171d');
        } else {
          drawPoly([[-1.88, 0.68], [-1.56, 0.78], [-1.46, 0.96], [-1.88, 0.96]], '#e01e1e');
        }

        // Iconic "HY | WRC" Door Number Plate Box
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const boxW = 248, boxH = 104;
        const bx = zToX(0.30) - boxW * 0.5, by = yToY(0.67);
        ctx.fillStyle = '#e01e1e'; ctx.fillRect(bx, by, boxW * 0.36, boxH);
        ctx.fillStyle = '#14171d'; ctx.fillRect(bx + boxW * 0.36, by, boxW * 0.64, boxH);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, boxW, boxH);
        ctx.fillStyle = '#ffffff'; ctx.font = '900 44px Inter, sans-serif';
        ctx.fillText('HY', bx + boxW * 0.18, by + boxH * 0.42);
        ctx.font = 'italic 900 44px Inter, sans-serif';
        ctx.fillText('WRC', bx + boxW * 0.68, by + boxH * 0.42);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '700 13px Inter, sans-serif';
        ctx.fillText('FIA WORLD RALLY CHAMPIONSHIP', bx + boxW * 0.50, by + boxH * 0.82);

        ctx.fillStyle = '#14171d'; ctx.font = 'italic 800 22px Inter, sans-serif';
        ctx.fillText('GR  TOYOTA GAZOO Racing', zToX(0.30), by + boxH + 22);

        // Signature Teal "DMG" (left) + Red "MORI" (right) in canvas X so BOTH doors read "DMG MORI"!
        const dmgCenterX = zToX(-0.48);
        ctx.font = '900 72px Inter, sans-serif';
        ctx.fillStyle = '#0d7a72';
        ctx.fillText('DMG', dmgCenterX - 102, yToY(0.41));
        ctx.fillStyle = '#e01e1e';
        ctx.fillText('MORI', dmgCenterX + 106, yToY(0.41));

        // Smaller authentic sponsors
        ctx.fillStyle = '#111827'; ctx.font = '800 24px Inter, sans-serif';
        ctx.fillText('PIAA', zToX(0.84), yToY(0.75));
        ctx.fillText('ENDLESS', zToX(-1.22), yToY(0.64));
        ctx.fillStyle = '#f8fafc'; ctx.font = '800 22px Inter, sans-serif';
        ctx.fillText('JTB', zToX(-1.68), yToY(0.56));
        ctx.fillText('OMP', zToX(1.62), yToY(0.46));
        ctx.fillStyle = '#facc15'; ctx.fillRect(zToX(1.62) - 36, yToY(0.57), 72, 20);
        ctx.fillStyle = '#dc2626'; ctx.font = '900 15px Inter, sans-serif';
        ctx.fillText('PIRELLI', zToX(1.62), yToY(0.57) + 10);
        ctx.restore();
      } else if (mode === 'redwhite') {
        // 2025 Red/White/Black TGR GR Livery — Jet-Black door field so BOTH White 'G' & Red 'R' pop sharply!
        ctx.fillStyle = '#f2f4f7'; ctx.fillRect(0, 0, w, h);
        // Upper red shoulder sweep strictly above the door logo band
        drawPoly([[-1.88, 0.98], [-0.42, 0.98], [0.84, 0.80], [0.94, 0.72], [-0.52, 0.80], [-1.34, 0.84]], '#e01e1e');
        // Deep Jet-Black lower-mid flank & door panel framing the massive White 'G' and Red 'R'
        drawPoly([[-1.88, 0.14], [1.05, 0.14], [0.92, 0.68], [0.22, 0.78], [-0.62, 0.80], [-1.32, 0.80], [-1.88, 0.76]], '#12151b');
        // Crisp white rear shoulder flash above rear arch
        drawPoly([[-1.88, 0.74], [-1.52, 0.88], [-0.94, 0.90], [-0.72, 0.78], [-1.30, 0.72], [-1.62, 0.74]], '#f2f4f7');
        // Red front bumper lower cheek accent
        drawPoly([[1.48, 0.16], [1.81, 0.16], [1.81, 0.58], [1.52, 0.60]], '#e01e1e');

        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        // Always place 'G' LEFT and 'R' RIGHT in canvas X so BOTH left & right doors read "GR"!
        const grCenterX = zToX(-0.34);
        ctx.font = 'italic 900 260px Inter, sans-serif';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 22; ctx.strokeStyle = '#12151b';
        ctx.strokeText('G', grCenterX - 144, yToY(0.49));
        ctx.fillStyle = '#f8fafc';
        ctx.fillText('G', grCenterX - 144, yToY(0.49));

        ctx.font = 'italic 900 290px Inter, sans-serif';
        ctx.lineWidth = 26; ctx.strokeStyle = '#12151b';
        ctx.strokeText('R', grCenterX + 132, yToY(0.48));
        ctx.fillStyle = '#ef2323';
        ctx.fillText('R', grCenterX + 132, yToY(0.48));

        const spX = zToX(0.44);
        ctx.fillStyle = '#f8fafc'; ctx.font = '800 50px Inter, sans-serif'; ctx.fillText('CCi', spX, yToY(0.39));
        ctx.font = '800 26px Inter, sans-serif'; ctx.fillText('[FIT-EASY]', spX, yToY(0.26));
        ctx.fillStyle = '#111827'; ctx.font = '800 24px Inter, sans-serif'; ctx.fillText('TAMADIC', zToX(0.88), yToY(0.81));
        ctx.restore();
      } else if (mode === 'black') {
        // 2024 Stealth Matte-Black TGR-WRT
        ctx.fillStyle = '#191c22'; ctx.fillRect(0, 0, w, h);
        drawPoly([[-1.88, 0.78], [-0.92, 0.96], [-0.62, 0.88], [-1.48, 0.70]], '#dc2626');
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const grCenterX = zToX(-0.34);
        ctx.font = 'italic 900 260px Inter, sans-serif';
        ctx.fillStyle = '#f8fafc'; ctx.fillText('G', grCenterX - 144, yToY(0.50));
        ctx.fillStyle = '#ef2323'; ctx.fillText('R', grCenterX + 132, yToY(0.50));
        const spX = zToX(0.44);
        ctx.fillStyle = '#f8fafc'; ctx.font = '800 50px Inter, sans-serif'; ctx.fillText('CCi', spX, yToY(0.40));
        ctx.font = '800 26px Inter, sans-serif'; ctx.fillText('[FIT-EASY]', spX, yToY(0.26));
        ctx.font = '800 24px Inter, sans-serif'; ctx.fillText('Panasonic', zToX(0.92), yToY(0.75));
        ctx.restore();
      } else if (mode === 'silver') {
        // 2025 Finland Silver #69
        ctx.fillStyle = '#b4bcc7'; ctx.fillRect(0, 0, w, h);
        drawPoly([[-1.88, 0.72], [-1.26, 0.88], [-0.80, 0.72], [-1.48, 0.44]], '#181c24');
        ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const grCenterX = zToX(-0.34);
        ctx.lineJoin = 'round';
        ctx.font = 'italic 900 256px Inter, sans-serif';
        ctx.fillStyle = '#181c24'; ctx.fillText('G', grCenterX - 144, yToY(0.50));
        ctx.lineWidth = 14; ctx.strokeStyle = '#181c24';
        ctx.strokeText('R', grCenterX + 132, yToY(0.49));
        ctx.fillStyle = '#ef2323'; ctx.fillText('R', grCenterX + 132, yToY(0.49));

        const px = zToX(0.36) - 115, py = yToY(0.69);
        ctx.fillStyle = '#0f2d6e'; ctx.fillRect(px, py, 230, 84);
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4; ctx.strokeRect(px, py, 230, 84);
        ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 900 44px Inter, sans-serif'; ctx.fillText('secto', px + 84, py + 42);
        ctx.fillStyle = '#facc15'; ctx.font = '900 56px Inter, sans-serif'; ctx.fillText('69', px + 186, py + 44);
        ctx.fillStyle = '#111827'; ctx.font = '800 48px Inter, sans-serif'; ctx.fillText('CCi', zToX(0.38), yToY(0.36));
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(8, 12, 18, 0.45)'; ctx.lineWidth = 3;
      [0.80, -0.44].forEach((zL) => { ctx.beginPath(); ctx.moveTo(zToX(zL), 0); ctx.lineTo(zToX(zL), h * 0.94); ctx.stroke(); });
    });
  }

  // B. PHOTO-MATCHED REAR FASCIA LIVERY (Asymmetric Red/White/Black + PIRELLI + GR GAZOO Tailgate!)
  //    u = 0 is viewer's LEFT (+X), u = 1 is viewer's RIGHT (-X); v = 0 bottom -> v = 1 top
  function makeRearFasciaLivery(mode) {
    return makeTex(1024, 512, (ctx, w, h) => {
      if (mode === 'clean') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); return; }
      if (mode === 'black') {
        ctx.fillStyle = '#191c22'; ctx.fillRect(0, 0, w, h);
      } else if (mode === 'silver') {
        ctx.fillStyle = '#b4bcc7'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#181c24'; ctx.fillRect(0, h * 0.48, w * 0.24, h * 0.52); ctx.fillRect(w * 0.76, h * 0.48, w * 0.24, h * 0.52);
      } else {
        // Official Photo 1797660525146.jpg: Bold Red Left Box-Fender, White Center Tailgate, Gloss-Black Right Box-Fender!
        ctx.fillStyle = '#f4f6f9'; ctx.fillRect(0, 0, w, h);
        // Left (+X) Red rear fender & diagonal tailgate slash
        ctx.fillStyle = '#e01e1e';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.34, 0); ctx.lineTo(w * 0.30, h * 0.58);
        ctx.lineTo(w * 0.20, h); ctx.lineTo(0, h);
        ctx.closePath(); ctx.fill();
        // Right (-X) Gloss-Black rear fender
        ctx.fillStyle = '#14171d';
        ctx.beginPath();
        ctx.moveTo(w * 0.73, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h);
        ctx.lineTo(w * 0.76, h); ctx.lineTo(w * 0.74, h * 0.55);
        ctx.closePath(); ctx.fill();
        // Yellow PIRELLI stickers on both wide rear box-fenders!
        [w * 0.105, w * 0.895].forEach((px) => {
          ctx.fillStyle = '#facc15'; ctx.fillRect(px - 44, h * 0.58, 88, 30);
          ctx.fillStyle = '#dc2626'; ctx.font = '900 20px Inter, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('PIRELLI', px, h * 0.58 + 16);
        });
      }

      // Center Tailgate "GR TOYOTA GAZOO Racing" & Twin Chrome Hood/Trunk Pins
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const isDark = mode === 'black';
      ctx.fillStyle = '#e01e1e'; ctx.fillRect(w * 0.325, h * 0.46, 48, 28);
      ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 22px Inter, sans-serif';
      ctx.fillText('GR', w * 0.349, h * 0.46 + 15);
      ctx.fillStyle = isDark ? '#f8fafc' : '#14171d';
      ctx.font = 'italic 800 26px Inter, sans-serif';
      ctx.fillText('TOYOTA GAZOO Racing', w * 0.535, h * 0.46 + 15);
      // Twin stainless rear tailgate quick-release latch pins
      [w * 0.275, w * 0.725].forEach((lx) => {
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(lx, h * 0.28, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 3; ctx.stroke();
      });
      ctx.restore();
    });
  }

  // C. HOOD LIVERIES (Drawn Upright & Left-to-Right Matching Fixed 1-v Hood UVs!)
  //    Canvas TOP (y=0) = Windscreen Cowl; Canvas BOTTOM (y=h) = Front Nose!
  //    Canvas LEFT (x=0) = Viewer's Left (-X); Canvas RIGHT (x=w) = Viewer's Right (+X)!
  function makeTopLivery(mode) {
    return makeTex(1024, 1024, (ctx, w, h) => {
      if (mode === 'clean') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); return; }
      const isBlk = mode === 'black', isSil = mode === 'silver', isDMG = mode === 'dmgmori';
      ctx.fillStyle = isBlk ? '#191c22' : isSil ? '#b4bcc7' : '#f4f6f9';
      ctx.fillRect(0, 0, w, h);

      if (isDMG) {
        ctx.fillStyle = '#14171d';
        ctx.fillRect(0, 0, w * 0.21, h); ctx.fillRect(w * 0.79, 0, w * 0.21, h);
        ctx.fillStyle = '#e01e1e';
        ctx.fillRect(w * 0.21, h * 0.30, w * 0.58, h * 0.25);
      }

      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (isDMG) {
        ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 84px Inter, sans-serif';
        ctx.fillText('DENSO', w * 0.50, h * 0.43);
        ctx.font = '900 72px Inter, sans-serif';
        ctx.fillStyle = '#0d7a72'; ctx.fillText('DMG', w * 0.39, h * 0.67);
        ctx.fillStyle = '#e01e1e'; ctx.fillText('MORI', w * 0.62, h * 0.67);
      } else {
        ctx.font = 'italic 900 220px Inter, sans-serif';
        ctx.fillStyle = isBlk ? '#f8fafc' : '#15181e'; ctx.fillText('G', w * 0.40, h * 0.33);
        ctx.fillStyle = '#e01e1e'; ctx.fillText('R', w * 0.60, h * 0.33);
        ctx.fillStyle = '#e01e1e'; ctx.font = 'italic 900 86px Inter, sans-serif';
        ctx.fillText('DENSO', w * 0.50, h * 0.60);
        ctx.fillStyle = isBlk ? '#f8fafc' : '#111827'; ctx.font = '800 54px Inter, sans-serif';
        ctx.fillText('[FIT-EASY]', w * 0.50, h * 0.77);
      }
      ctx.restore();

      // Vertical "Panasonic" text along widebody front fender shoulders
      ctx.save();
      ctx.fillStyle = isDMG || isBlk ? '#f8fafc' : '#1d4ed8';
      ctx.font = '900 38px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      [w * 0.095, w * 0.905].forEach((fx) => {
        ctx.save(); ctx.translate(fx, h * 0.62); ctx.rotate(fx < w * 0.5 ? Math.PI / 2 : -Math.PI / 2);
        ctx.fillText('Panasonic', 0, 0);
        ctx.restore();
      });
      ctx.restore();
    });
  }

  // D. CARBON WEAVE, WIRE MESH, HEADLIGHTS, ARCHED GR YARIS TAILLIGHT GARNISH & WING PANASONIC
  const carbonTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#181c23'; ctx.fillRect(0, 0, w, h);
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

  const radiatorMeshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#090c11'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    for (let y = 0; y < h; y += 14) ctx.fillRect(0, y, w, 4);
    ctx.strokeStyle = '#36404f'; ctx.lineWidth = 3.2;
    for (let x = -h; x < w + h; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
  }, true);

  // Transparent stainless steel wire mesh protecting the twin rear hybrid cooling fans!
  const fanWireMeshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.52)'; ctx.lineWidth = 2.6;
    for (let x = 0; x <= w; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }, true);
  fanWireMeshTex.repeat.set(4, 1.4);

  const hexMeshTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0b0e14'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9ca8b8'; ctx.lineWidth = 6;
    const r = 24, dx = r * 1.5, dy = r * Math.sqrt(3);
    for (let col = -1; col < w / dx + 2; col++) {
      for (let row = -1; row < h / dy + 2; row++) {
        const cx = col * dx, cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.stroke();
      }
    }
  }, true);

  // Arched Gloss-Black GR Yaris Rear Taillight Garnish + Centered Toyota Oval + "GR YARIS" Badge + Hook LEDs
  const makeTailGarnishTex = (lit, brake) => makeTex(1024, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Gloss-black arched upper rear garnish band spanning full tailgate width
    ctx.fillStyle = '#0c0f15';
    ctx.beginPath();
    ctx.moveTo(w * 0.02, h * 0.16);
    ctx.quadraticCurveTo(w * 0.50, h * 0.04, w * 0.98, h * 0.16);
    ctx.lineTo(w * 0.98, h * 0.72);
    ctx.quadraticCurveTo(w * 0.84, h * 0.96, w * 0.72, h * 0.88);
    ctx.quadraticCurveTo(w * 0.50, h * 0.44, w * 0.28, h * 0.88);
    ctx.quadraticCurveTo(w * 0.16, h * 0.96, w * 0.02, h * 0.72);
    ctx.closePath(); ctx.fill();

    // Centered Chrome Toyota Oval Emblem
    const cx = w * 0.50, cy = h * 0.36;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(cx, cy, 40, 26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(cx, cy, 13, 24, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - 6, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();

    // Right-side "GR YARIS" badge on black garnish (viewer's right = 0.72w)
    ctx.fillStyle = '#e01e1e'; ctx.fillRect(w * 0.67, h * 0.34, 34, 22);
    ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 18px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GR', w * 0.687, h * 0.34 + 12);
    ctx.font = 'italic 800 22px Inter, sans-serif';
    ctx.fillText('YARIS', w * 0.752, h * 0.34 + 12);

    // Left & Right Hook-Shaped Crimson LED Tail Clusters
    const ledCol = brake ? '#ff8a8a' : lit ? '#ff2a2a' : '#881313';
    [false, true].forEach((isRight) => {
      ctx.save();
      if (isRight) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      if (lit || brake) {
        const g = ctx.createRadialGradient(w * 0.11, h * 0.56, 8, w * 0.11, h * 0.56, 98);
        g.addColorStop(0, brake ? 'rgba(255, 80, 80, 0.95)' : 'rgba(255, 32, 32, 0.65)');
        g.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w * 0.32, h);
      }
      // Outer red curved C-hook LED signature
      ctx.strokeStyle = ledCol; ctx.lineWidth = 18; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.04, h * 0.28);
      ctx.lineTo(w * 0.04, h * 0.68);
      ctx.quadraticCurveTo(w * 0.11, h * 0.88, w * 0.24, h * 0.76);
      ctx.stroke();
      // Inner clear reverse/turn lamp bar
      ctx.fillStyle = '#d8e2ee';
      ctx.fillRect(w * 0.08, h * 0.36, w * 0.10, h * 0.18);
      ctx.restore();
    });
  });

  // Swept-Back Angular GR Yaris LED Headlights
  const makeHeadlightTex = (isLeft, lit) => makeTex(512, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (isLeft) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.74);
    ctx.quadraticCurveTo(w * 0.32, h * 0.26, w * 0.96, h * 0.10);
    ctx.lineTo(w * 0.88, h * 0.72);
    ctx.quadraticCurveTo(w * 0.44, h * 0.94, w * 0.04, h * 0.74);
    ctx.closePath(); ctx.clip();

    ctx.fillStyle = '#111620'; ctx.fillRect(0, 0, w, h);
    // Twin crisp white LED daytime running blades
    ctx.strokeStyle = lit ? '#ffffff' : '#cbd5e1'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w * 0.12, h * 0.70); ctx.lineTo(w * 0.84, h * 0.44); ctx.stroke();
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(w * 0.22, h * 0.56); ctx.lineTo(w * 0.76, h * 0.24); ctx.stroke();
    // Central projector lens
    const g = ctx.createRadialGradient(w * 0.46, h * 0.52, 4, w * 0.46, h * 0.52, 42);
    g.addColorStop(0, lit ? '#ffffff' : '#94a3b8'); g.addColorStop(1, '#1e293b');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w * 0.46, h * 0.52, 36, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });

  // Continuous Inverted-U Wing Rear Banner ("Panasonic" on woven carbon!)
  const wingPanasonicTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#171b22'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 20) {
      for (let x = 0; x < w; x += 20) {
        if (((x / 20 + y / 20) % 2) === 0) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, 18, 18); }
      }
    }
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 132px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Panasonic', w * 0.5, h * 0.52);
  });

  const wingEndplateTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#181c23'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 44px Inter, sans-serif'; ctx.fillText('SWS', w * 0.5, h * 0.34);
    ctx.font = 'italic 900 48px Inter, sans-serif'; ctx.fillText('Stilo', w * 0.5, h * 0.72);
  });

  const sunstripTex = makeTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = '#14171d'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e01e1e'; ctx.fillRect(w * 0.14, h * 0.14, 52, 34);
    ctx.fillStyle = '#ffffff'; ctx.font = 'italic 900 26px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GR', w * 0.14 + 26, h * 0.14 + 18);
    ctx.font = 'italic 900 42px Inter, sans-serif';
    ctx.fillText('TOYOTA GAZOO Racing', w * 0.54, h * 0.29);
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 900 58px Inter, sans-serif';
    ctx.fillText('AsahiKASEI', w * 0.50, h * 0.78);
  });

  const sidePodDecalTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f4f6f9'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f2547'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 62px Inter, sans-serif'; ctx.fillText('KINTO', w * 0.52, h * 0.36);
    ctx.fillStyle = '#1e293b'; ctx.font = '800 44px Inter, sans-serif';
    ctx.fillText('TAMADIC', w * 0.52, h * 0.72);
  });

  const crewWindowTex = makeTex(256, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'italic 800 28px Inter, sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText('K. Rovanperä', w * 0.78, h * 0.34);
    ctx.fillText('J. Halttunen', w * 0.78, h * 0.68);
    // Crisp Finnish flags beside crew names
    [h * 0.24, h * 0.58].forEach((fy) => {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(w * 0.81, fy, 40, 24);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(w * 0.81, fy + 9, 40, 6); ctx.fillRect(w * 0.81 + 12, fy, 7, 24);
    });
  });

  const tireSidewallTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1c1f24'; ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 14;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx, cy, 212, a, a + 0.32); ctx.stroke();
    }
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 212, 0.75, 1.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 212, 3.90, 4.50); ctx.stroke();
  });

  return {
    sides: {
      dmgmori:  { L: makeSideLivery('dmgmori',  true), R: makeSideLivery('dmgmori',  false) },
      redwhite: { L: makeSideLivery('redwhite', true), R: makeSideLivery('redwhite', false) },
      black:    { L: makeSideLivery('black',    true), R: makeSideLivery('black',    false) },
      silver:   { L: makeSideLivery('silver',   true), R: makeSideLivery('silver',   false) },
      clean:    { L: makeSideLivery('clean',    true), R: makeSideLivery('clean',    false) }
    },
    rears: {
      dmgmori:  makeRearFasciaLivery('dmgmori'),
      redwhite: makeRearFasciaLivery('redwhite'),
      black:    makeRearFasciaLivery('black'),
      silver:   makeRearFasciaLivery('silver'),
      clean:    makeRearFasciaLivery('clean')
    },
    tops: {
      dmgmori:  makeTopLivery('dmgmori'),
      redwhite: makeTopLivery('redwhite'),
      black:    makeTopLivery('black'),
      silver:   makeTopLivery('silver'),
      clean:    makeTopLivery('clean')
    },
    carbonTex, radiatorMeshTex, fanWireMeshTex, hexMeshTex,
    tailGarnishLit: makeTailGarnishTex(true, false),
    tailGarnishBrake: makeTailGarnishTex(true, true),
    tailGarnishOff: makeTailGarnishTex(false, false),
    headLeftLit: makeHeadlightTex(true, true),
    headRightLit: makeHeadlightTex(false, true),
    headLeftOff: makeHeadlightTex(true, false),
    headRightOff: makeHeadlightTex(false, false),
    wingPanasonicTex, wingEndplateTex, sunstripTex,
    sidePodDecalTex, crewWindowTex, tireSidewallTex
  };
}

// =========================================================================
// 3. OZ RACING RALLY1 WHEEL BUILDER (18" 15-Spoke Tarmac / White / 15" 10-Hole)
//    Strict local Z-axis orientation (+Z = outward, open-center LatheGeometry)
// =========================================================================
function buildWheel(type, mats) {
  const cfg = {
    tarmac: { outerR: 0.338, rimR: 0.244, width: 0.242, isGravel: false, rimMat: mats.gunmetalRim },
    snow:   { outerR: 0.338, rimR: 0.244, width: 0.236, isGravel: false, rimMat: mats.whiteRim },
    gravel: { outerR: 0.340, rimR: 0.208, width: 0.228, isGravel: true,  rimMat: mats.gravelRim }
  }[type] || { outerR: 0.338, rimR: 0.244, width: 0.242, isGravel: false, rimMat: mats.gunmetalRim };

  const wheelAssembly = new THREE.Group();
  wheelAssembly.name = `OZRally1Wheel_${type}`;
  const hw = cfg.width / 2;
  const rLipInner = cfg.rimR - 0.015;
  const rHub = 0.068;
  const zSpokeFace = hw * 0.66;

  // 1. Hollow Tire Barrel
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

  // Subtle orange/white motorsport tire sidewall graphics ring
  const swRing = new THREE.Mesh(new THREE.RingGeometry(cfg.rimR + 0.016, cfg.outerR - 0.024, 32), mats.tireSidewall);
  swRing.position.z = hw + 0.001;
  wheelAssembly.add(swRing);

  // 2. Open-Center OZ Rim Barrel
  const rimPts = [
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88),
    new THREE.Vector2(cfg.rimR,         -hw * 0.88),
    new THREE.Vector2(cfg.rimR,          hw * 0.88),
    new THREE.Vector2(rLipInner,         hw * 0.92),
    new THREE.Vector2(rLipInner,         hw * 0.70),
    new THREE.Vector2(cfg.rimR - 0.022,  hw * 0.56),
    new THREE.Vector2(cfg.rimR - 0.022, -hw * 0.80),
    new THREE.Vector2(cfg.rimR - 0.010, -hw * 0.88)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPts, 32);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, cfg.rimMat);
  rim.castShadow = true;
  wheelAssembly.add(rim);

  // 3. Spokes: 15-Spoke OZ Superturismo Tarmac vs. Heavy-Duty 10-Hole OZ Gravel Disc
  if (!cfg.isGravel) {
    const spokeLen = rLipInner - rHub + 0.014;
    const spokeMidX = (rHub + rLipInner) * 0.5;
    const spGeo = new THREE.BoxGeometry(spokeLen, 0.016, 0.018);
    for (let i = 0; i < 15; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / 15) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, cfg.rimMat);
      sp.position.set(spokeMidX, 0, zSpokeFace);
      sp.rotation.y = -0.05;
      sp.castShadow = true;
      arm.add(sp);
      wheelAssembly.add(arm);
    }
  } else {
    // 15" Reinforced Gravel Disc with 10 circular cooling pockets
    const discShape = new THREE.Shape();
    discShape.absarc(0, 0, rLipInner + 0.004, 0, Math.PI * 2, false);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(a) * 0.132, Math.sin(a) * 0.132, 0.024, 0, Math.PI * 2, true);
      discShape.holes.push(hole);
    }
    const discGeo = new THREE.ExtrudeGeometry(discShape, { depth: 0.020, bevelEnabled: false });
    discGeo.translate(0, 0, zSpokeFace - 0.010);
    const discMesh = new THREE.Mesh(discGeo, cfg.rimMat);
    discMesh.castShadow = true;
    wheelAssembly.add(discMesh);
  }

  // 4. Center Hub, Cap & 5 Rally Lug Studs
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rHub, rHub + 0.008, 0.040, 20), cfg.rimMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = zSpokeFace - 0.004;
  wheelAssembly.add(hub);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 16), mats.trim);
  cap.rotation.x = Math.PI / 2; cap.position.z = zSpokeFace + 0.015;
  wheelAssembly.add(cap);

  const lugGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.018, 6);
  lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lug = new THREE.Mesh(lugGeo, mats.redAccent);
    lug.position.set(Math.cos(a) * 0.044, Math.sin(a) * 0.044, zSpokeFace + 0.016);
    wheelAssembly.add(lug);
  }

  return { wheelAssembly, outerR: cfg.outerR };
}

// =========================================================================
// 4. SEALED SEAMLESS 2024 TOYOTA GR YARIS RALLY1 HYBRID BUILDER
// =========================================================================
function buildGRYarisRally1() {
  const state = {
    livery: 'dmgmori',
    paintHex: '#191c22',
    sideAero: 'pod',
    spoiler: true,
    lightPod: false,
    headlights: true,
    brakes: false
  };

  const tex = createRally1Textures();
  const root = new THREE.Group();
  root.name = 'Toyota_GR_Yaris_Rally1_Hybrid';
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const mats = {
    bodySideL: new THREE.MeshPhysicalMaterial({ map: tex.sides.dmgmori.L, roughness: 0.24, metalness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.10 }),
    bodySideR: new THREE.MeshPhysicalMaterial({ map: tex.sides.dmgmori.R, roughness: 0.24, metalness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.10 }),
    bodyRear:  new THREE.MeshPhysicalMaterial({ map: tex.rears.dmgmori,   roughness: 0.24, metalness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.10 }),
    hoodTop:   new THREE.MeshPhysicalMaterial({ map: tex.tops.dmgmori,    roughness: 0.24, metalness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.10 }),
    roofPanel: new THREE.MeshPhysicalMaterial({ color: 0xe6ecf4, roughness: 0.24, metalness: 0.28, clearcoat: 0.9 }),
    bodySolid: new THREE.MeshPhysicalMaterial({ color: 0x161920, roughness: 0.28, metalness: 0.16, clearcoat: 0.75 }),
    sidePodMat:new THREE.MeshPhysicalMaterial({ map: tex.sidePodDecalTex, roughness: 0.26, clearcoat: 0.8 }),
    carbon:    new THREE.MeshPhysicalMaterial({ map: tex.carbonTex, roughness: 0.34, metalness: 0.24, clearcoat: 0.65 }),
    carbonDouble: new THREE.MeshPhysicalMaterial({ map: tex.carbonTex, roughness: 0.34, metalness: 0.24, side: THREE.DoubleSide }),
    trim:      new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.18 }),
    trimDouble:new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.darkTrim, roughness: 0.66, metalness: 0.18, side: THREE.DoubleSide }),
    well:      new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.94, metalness: 0.04, side: THREE.DoubleSide }),
    rubber:    new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.rubber, roughness: 0.86 }),
    tireSidewall: new THREE.MeshStandardMaterial({ map: tex.tireSidewallTex, roughness: 0.84, polygonOffset: true, polygonOffsetFactor: -2 }),
    gunmetalRim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.gunmetalRim, metalness: 0.68, roughness: 0.28 }),
    whiteRim:  new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.whiteRim, metalness: 0.18, roughness: 0.24 }),
    gravelRim: new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.gravelRim, metalness: 0.56, roughness: 0.34 }),
    alloy:     new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.alloy, metalness: 0.86, roughness: 0.24 }),
    caliper:   new THREE.MeshStandardMaterial({ color: CAR_SPECS.colors.caliperAlloy, metalness: 0.62, roughness: 0.34 }),
    redAccent: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.25 }),
    titanium:  new THREE.MeshStandardMaterial({ color: 0x7c8796, metalness: 0.88, roughness: 0.26 }),
    radiator:  new THREE.MeshStandardMaterial({ map: tex.radiatorMeshTex, roughness: 0.58, metalness: 0.42, side: THREE.DoubleSide }),
    fanMesh:   new THREE.MeshStandardMaterial({ map: tex.fanWireMeshTex, transparent: true, roughness: 0.40, metalness: 0.80, side: THREE.DoubleSide }),
    hexMesh:   new THREE.MeshStandardMaterial({ map: tex.hexMeshTex, roughness: 0.52, metalness: 0.46, side: THREE.DoubleSide }),
    tailGarnish: new THREE.MeshPhysicalMaterial({
      map: tex.tailGarnishLit, transparent: true, alphaTest: 0.12,
      emissive: 0xff2222, emissiveMap: tex.tailGarnishLit, emissiveIntensity: 0.72,
      roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide
    }),
    headLeft: new THREE.MeshPhysicalMaterial({
      map: tex.headLeftLit, transparent: true, alphaTest: 0.12,
      emissive: 0xeef6ff, emissiveMap: tex.headLeftLit, emissiveIntensity: 0.82,
      roughness: 0.08, clearcoat: 1.0, polygonOffset: true, polygonOffsetFactor: -2
    }),
    headRight: new THREE.MeshPhysicalMaterial({
      map: tex.headRightLit, transparent: true, alphaTest: 0.12,
      emissive: 0xeef6ff, emissiveMap: tex.headRightLit, emissiveIntensity: 0.82,
      roughness: 0.08, clearcoat: 1.0, polygonOffset: true, polygonOffsetFactor: -2
    }),
    wingPanasonic: new THREE.MeshPhysicalMaterial({ map: tex.wingPanasonicTex, roughness: 0.32, metalness: 0.20, clearcoat: 0.55 }),
    wingEndplate:  new THREE.MeshPhysicalMaterial({ map: tex.wingEndplateTex, roughness: 0.34, metalness: 0.22, clearcoat: 0.50 }),
    sunstrip:  new THREE.MeshStandardMaterial({ map: tex.sunstripTex, roughness: 0.26 }),
    crewGlass: new THREE.MeshStandardMaterial({ map: tex.crewWindowTex, transparent: true, depthWrite: false, roughness: 0.20, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x101c2a, roughness: 0.04, metalness: 0.10, clearcoat: 1.0,
      transparent: true, opacity: 0.50, depthWrite: false, side: THREE.DoubleSide
    }),
    podLed: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8e6, emissiveIntensity: 2.2, roughness: 0.10 }),
    rollCage: new THREE.MeshStandardMaterial({ color: 0xdbe3ec, metalness: 0.45, roughness: 0.32 }),
    seatDark: new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.88 }),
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
  // A. COMPACT AGGRESSIVE GR YARIS RALLY1 PARAMETRIC PROFILES (ZERO GAPS!)
  // -----------------------------------------------------------------------
  const { zFront, zRear, archCenterY } = CAR_SPECS.dim;
  const zRearCorner  = -1.880;
  const zFrontCorner =  1.810;
  const sillY = 0.145;
  const archHalfSpan = 0.376;
  const archCircleR  = 0.366;
  const archBlendD   = 0.358;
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

  // Compact GR Yaris Beltline with Steeper Aggressive Curved Front Nose Dive!
  const beltPts = [
    [zRearCorner,  0.955],
    [-1.740,       0.985],
    [-1.440,       1.000],
    [-0.900,       0.985],
    [-0.440,       0.932],
    [ 0.140,       0.878],
    [ 0.800,       0.865], // Windscreen cowl
    [ 1.160,       0.835], // Muscular front fender crest
    [ 1.440,       0.768], // Steep aggressive convex dive
    [ 1.660,       0.672],
    [zFrontCorner, 0.568]  // Pugnacious compact Rally1 nose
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
      return sillY + 0.072 * Math.pow(t, 1.35);
    }
    return sillY;
  }

  // Stepped Hourglass Rally1 Box-Fenders (Full 1.875m lower hips stepping cleanly above the 0.704m arch crown!)
  function getSideX(z, y) {
    // 1. Lower Box-Fender Half-Width (y <= 0.71m):
    const fFlare = THREE.MathUtils.smoothstep(z, 0.78, 0.92) * (1 - THREE.MathUtils.smoothstep(z, 1.64, 1.81));
    const rFlare = 1 - THREE.MathUtils.smoothstep(z, -0.82, -0.56);
    let lowerHW = 0.810 + 0.1275 * Math.max(fFlare, rFlare);
    if (z > 1.66) lowerHW = THREE.MathUtils.lerp(lowerHW, 0.795, THREE.MathUtils.clamp((z - 1.66) / (zFrontCorner - 1.66), 0, 1));
    if (z < -1.78) lowerHW -= 0.014 * Math.pow(THREE.MathUtils.clamp((-1.78 - z) / (Math.abs(zRearCorner) - 1.78), 0, 1), 1.6);

    // 2. Upper Hatchback / Beltline Half-Width (y >= 0.79m):
    let upperHW = 0.775;
    if (z > 1.24) upperHW = THREE.MathUtils.lerp(upperHW, 0.710, Math.pow(THREE.MathUtils.clamp((z - 1.24) / (zFrontCorner - 1.24), 0, 1), 1.30));
    if (z < -0.58) upperHW = THREE.MathUtils.lerp(upperHW, 0.660, Math.pow(THREE.MathUtils.clamp((-0.58 - z) / (Math.abs(zRearCorner) - 0.58), 0, 1), 1.25));

    const yTop = getBeltY(z);
    const stepT = THREE.MathUtils.smoothstep(y, 0.71, 0.79);
    const baseX = THREE.MathUtils.lerp(lowerHW, upperHW, stepT);
    const hFrac = THREE.MathUtils.clamp((y - sillY) / Math.max(0.06, yTop - sillY), 0, 1);
    const bottomTuck = hFrac < 0.10 ? THREE.MathUtils.lerp(0.958, 1.0, hFrac / 0.10) : 1.0;
    return baseX * bottomTuck;
  }

  // Shared grids guaranteeing 0.000mm seam precision across Sides, Hood, Roof, Front & Rear Fascias!
  const sideYFracs = [0.00, 0.10, 0.20, 0.34, 0.46, 0.54, 0.62, 0.72, 0.82, 0.91, 1.00];
  const sFrontGrid = [-1.00, -0.92, -0.82, -0.70, -0.58, -0.44, -0.32, -0.18, 0.0, 0.18, 0.32, 0.44, 0.58, 0.70, 0.82, 0.92, 1.00];
  const sRearGrid  = [-1.00, -0.90, -0.78, -0.64, -0.52, -0.38, -0.20, 0.0, 0.20, 0.38, 0.52, 0.64, 0.78, 0.90, 1.00];

  const FRONT_TOP_CROWN = 0.026;
  const REAR_TOP_CROWN  = 0.020;

  function getFrontFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zFrontCorner);
    const yTopEdge = getBeltY(zFrontCorner);
    const hw = getSideX(zFrontCorner, yBase);
    const x = s * hw;
    const bow = 0.115 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.20)), 0.70);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    const zSlope = (0.022 * Math.sin(vFrac * Math.PI * 0.85) - 0.048 * Math.pow(vFrac, 2.0)) * edgeFade;
    const z = zFrontCorner + bow + zSlope;
    const y = yBase + FRONT_TOP_CROWN * edgeFade * Math.pow(vFrac, 1.8);
    return [x, y, z];
  }

  function getRearFacePoint(s, yBase) {
    const absS = Math.abs(s);
    const edgeFade = Math.max(0, 1 - absS * absS);
    const yBotEdge = getBottomY(zRearCorner);
    const yTopEdge = getBeltY(zRearCorner);
    const hw = getSideX(zRearCorner, yBase);
    const x = s * hw;
    const bow = 0.072 * Math.pow(Math.max(0, 1 - Math.pow(absS, 2.40)), 0.72);
    const vFrac = THREE.MathUtils.clamp((yBase - yBotEdge) / Math.max(0.05, yTopEdge - yBotEdge), 0, 1);
    const zSlope = (-0.018 * Math.sin(vFrac * Math.PI * 0.75) + 0.028 * Math.pow(vFrac, 1.9)) * edgeFade;
    const z = zRearCorner - bow + zSlope;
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

    if (z >= 0.80) {
      const tF = THREE.MathUtils.clamp((z - 0.80) / (zFrontCorner - 0.80), 0, 1);
      // Aggressive convex GR Yaris hood curvature diving cleanly into the pug nose
      const crown = THREE.MathUtils.lerp(0.028, FRONT_TOP_CROWN, tF) + 0.036 * Math.sin(tF * Math.PI);
      y += crown * edgeClamp;
      const frontBow = getFrontFacePoint(s, getBeltY(zFrontCorner))[2] - zFrontCorner;
      zOut = z + frontBow * Math.pow(tF, 1.85);
    } else if (z <= -1.62) {
      const tR = THREE.MathUtils.clamp((-1.62 - z) / (Math.abs(zRearCorner) - 1.62), 0, 1);
      const crown = THREE.MathUtils.lerp(0.022, REAR_TOP_CROWN, tR);
      y += crown * edgeClamp;
      const pRear = getRearFacePoint(s, getBeltY(zRearCorner));
      zOut = z + (pRear[2] - zRearCorner) * Math.pow(tR, 1.85);
    } else {
      y += 0.022 * edgeClamp;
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
  // B. WATERTIGHT WIDEBODY SIDE SKINS, CURVED HOOD, FRONT & REAR FASCIA
  // -----------------------------------------------------------------------
  const zStations = [];
  const pushUniqueZ = (z) => { if (!zStations.some((v) => Math.abs(v - z) < 0.002)) zStations.push(z); };
  [
    zRearCorner, -1.78, -1.70, -1.62, -0.82, -0.70, -0.56, -0.44, -0.20, 0.14, 0.48, 0.78, 0.80,
    0.92, 1.10, 1.24, 1.44, 1.60, 1.71, zFrontCorner
  ].forEach(pushUniqueZ);
  [zRear, zFront].forEach((zAx) => getArchZList(zAx).forEach(pushUniqueZ));
  zStations.sort((a, b) => a - b);

  // 1. Left (+X) & Right (-X) Stepped Box-Fender Side Body Skins (Dedicated un-mirrored UVs!)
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
        uvs.push(u, THREE.MathUtils.clamp((y - 0.14) / 0.88, 0, 1));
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

  // 2. Curved Bonnet + Outer-Rear Slatted Carbon Hood Vents + Rear Shelf & Shoulders
  (function buildHoodAndTopDecks() {
    const zHood = zStations.filter((z) => z >= 0.799);
    const nS = sFrontGrid.length, pos = [], uvs = [], idx = [];
    for (let iz = 0; iz < zHood.length; iz++) {
      const z = zHood[iz];
      const v = THREE.MathUtils.clamp((z - 0.80) / (zFrontCorner - 0.80), 0, 1);
      for (let is = 0; is < nS; is++) {
        const s = sFrontGrid[is];
        const p = evalTopDeckPoint(z, s);
        pos.push(p[0], p[1], p[2]);
        // 1 - v maps cowl (v=0) to canvas TOP (y=0) & nose (v=1) to canvas BOTTOM (y=h) -> upright from front!
        uvs.push((s + 1) * 0.5, 1 - v);
      }
    }
    for (let iz = 0; iz < zHood.length - 1; iz++) {
      const zMid = (zHood[iz] + zHood[iz + 1]) * 0.5;
      const isVentZ = zMid > 0.922 && zMid < 1.238;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sFrontGrid[is] + sFrontGrid[is + 1]) * 0.5);
        if (isVentZ && absS > 0.581 && absS < 0.919) continue;
        const a = iz * nS + is, b = a + 1, d = (iz + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    hGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    hGeo.setIndex(idx); hGeo.computeVertexNormals();
    addMesh(chassisGroup, hGeo, mats.hoodTop);

    const zV = zHood.filter((z) => z >= 0.919 && z <= 1.241);
    [-1, 1].forEach((side) => {
      const sV = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.579 && s <= 0.921) : (s <= -0.579 && s >= -0.921)));
      buildCutoutTunnel(
        sV.map((s) => evalTopDeckPoint(0.92, s)),
        sV.map((s) => evalTopDeckPoint(1.24, s)),
        zV.map((z) => evalTopDeckPoint(z, sV[0])),
        zV.map((z) => evalTopDeckPoint(z, sV[sV.length - 1])),
        [0, -0.026, -0.008], mats.carbonDouble, mats.trimDouble, [1, 1]
      );
      for (let k = 1; k <= 5; k++) {
        const sSl = THREE.MathUtils.lerp(sV[0], sV[sV.length - 1], k / 6);
        const pB = evalTopDeckPoint(0.92, sSl), pF = evalTopDeckPoint(1.24, sSl);
        makeStrut(new THREE.Vector3(pB[0], pB[1] + 0.003, pB[2]), new THREE.Vector3(pF[0], pF[1] + 0.003, pF[2]), 0.008, 0.008, mats.carbon);
      }
    });

    // Short Rear Hatch Shelf & Side Shoulder Decks
    const zRearD = zStations.filter((z) => z <= -1.619);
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

    const zSh = zStations.filter((z) => z >= -1.621 && z <= 0.801);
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
      addMesh(chassisGroup, sg, mats.bodySolid);
    });
  })();

  // 3. AGGRESSIVE GR YARIS FRONT BUMPER, HUGE RECTANGULAR GR MOUTH & SWEPT HEADLIGHTS
  (function buildFrontFasciaGR() {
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
        // Massive trademark rectangular GR Yaris radiator grille mouth
        if (absS < 0.579 && fMid > 0.101 && fMid < 0.719) continue;
        // Outboard brake-cooling bumper vents
        if (absS > 0.701 && absS < 0.919 && fMid > 0.101 && fMid < 0.539) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodySolid);

    // Recessed Central GR Radiator Mouth + Red Recovery Tow Loop
    const sGR = sFrontGrid.filter((s) => Math.abs(s) <= 0.581);
    const yGR = yGrid.slice(1, 8);
    buildCutoutTunnel(
      sGR.map((s) => getFrontFacePoint(s, yGR[0])),
      sGR.map((s) => getFrontFacePoint(s, yGR[yGR.length - 1])),
      yGR.map((y) => getFrontFacePoint(-0.58, y)),
      yGR.map((y) => getFrontFacePoint( 0.58, y)),
      [0, 0, -0.072], mats.carbonDouble, mats.radiator, [3.2, 1.5]
    );
    const pTow = getFrontFacePoint(-0.34, yGR[1]);
    const tow = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 16), mats.redAccent);
    tow.rotation.x = Math.PI / 2; tow.position.set(pTow[0], pTow[1], pTow[2] + 0.014);
    chassisGroup.add(tow);

    // Outboard Recessed Carbon Brake Ducts
    const yOD = yGrid.slice(1, 6);
    [-1, 1].forEach((side) => {
      const sOD = sFrontGrid.filter((s) => (side > 0 ? (s >= 0.699 && s <= 0.921) : (s <= -0.699 && s >= -0.921)));
      buildCutoutTunnel(
        sOD.map((s) => getFrontFacePoint(s, yOD[0])),
        sOD.map((s) => getFrontFacePoint(s, yOD[yOD.length - 1])),
        yOD.map((y) => getFrontFacePoint(sOD[0], y)),
        yOD.map((y) => getFrontFacePoint(sOD[sOD.length - 1], y)),
        [0, 0, -0.056], mats.carbonDouble, mats.radiator, [1.5, 1.2]
      );
    });

    // Slim Curved Upper Toyota Emblem Brow + Chrome Oval Badge
    const pEmb = getFrontFacePoint(0, yGrid[8]);
    const embRing = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 8, 20), mats.alloy);
    embRing.scale.set(1.25, 0.85, 1.0);
    embRing.position.set(0, pEmb[1] + 0.010, pEmb[2] + 0.010);
    chassisGroup.add(embRing);

    // Swept-Back Angular GR Yaris Headlights on aggressively curved hood corners
    [-1, 1].forEach((side) => {
      const segZ = 8, segS = 8, hPos = [], hUvs = [], hIdx = [];
      const sIn = side * 0.40, sOut = side * 0.96;
      for (let iz = 0; iz <= segZ; iz++) {
        const v = iz / segZ, z = THREE.MathUtils.lerp(1.48, zFrontCorner, v);
        for (let is = 0; is <= segS; is++) {
          const u = is / segS, s = THREE.MathUtils.lerp(sIn, sOut, u);
          const p = evalTopDeckPoint(z, s);
          hPos.push(p[0], p[1] + 0.006, p[2] + 0.005);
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

  // 4. STEPPED HOURGLASS REAR END, RECESSED TWIN LIVE-SPINNING COOLING FANS,
  //    ARCHED GLOSS-BLACK TAILLIGHT GARNISH & RIGHT-OFFSET EXHAUST DIFFUSER!
  const coolingFans = [];
  (function buildRearFasciaRally1() {
    const yBot = getBottomY(zRearCorner), yTop = getBeltY(zRearCorner);
    const yGrid = sideYFracs.map((f) => THREE.MathUtils.lerp(yBot, yTop, f));
    const nS = sRearGrid.length, nY = yGrid.length;
    const pos = [], uvs = [], idx = [];

    for (let iy = 0; iy < nY; iy++) {
      const v = iy / (nY - 1);
      for (let is = 0; is < nS; is++) {
        const p = getRearFacePoint(sRearGrid[is], yGrid[iy]);
        pos.push(p[0], p[1], p[2]);
        // Flip U so canvas LEFT (x=0) = +X (viewer's LEFT from behind), RIGHT = -X (viewer's RIGHT)
        uvs.push(1 - is / (nS - 1), v);
      }
    }
    for (let iy = 0; iy < nY - 1; iy++) {
      const fMid = (sideYFracs[iy] + sideYFracs[iy + 1]) * 0.5;
      for (let is = 0; is < nS - 1; is++) {
        const absS = Math.abs((sRearGrid[is] + sRearGrid[is + 1]) * 0.5);
        // Cut open the real 3D recessed trapezoidal Twin-Fan Hybrid Cooling Bay!
        if (absS < 0.519 && fMid > 0.201 && fMid < 0.459) continue;
        const a = iy * nS + is, b = a + 1, d = (iy + 1) * nS + is, c = d + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(chassisGroup, geo, mats.bodyRear);

    // (a) Real 3D Recessed Twin-Fan Hybrid Cooling Bay + 2 Spinning 7-Blade Circular Fans!
    const sFan = sRearGrid.filter((s) => Math.abs(s) <= 0.521);
    const yFan = yGrid.slice(2, 5); // fracs 0.20..0.46
    const fanBot = sFan.map((s) => getRearFacePoint(s, yFan[0]));
    const fanTop = sFan.map((s) => getRearFacePoint(s, yFan[yFan.length - 1]));
    const fanLft = yFan.map((y) => getRearFacePoint(-0.52, y));
    const fanRgt = yFan.map((y) => getRearFacePoint( 0.52, y));
    buildCutoutTunnel(fanBot, fanTop, fanLft, fanRgt, [0, 0, +0.125], mats.carbonDouble, mats.well, [1, 1]);

    const yFanCenter = (yFan[0] + yFan[yFan.length - 1]) * 0.5;
    const zFanPlane = getRearFacePoint(0, yFanCenter)[2] + 0.088;

    [-0.215, 0.215].forEach((fx, fi) => {
      // Circular fan shroud ring
      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 24), mats.trim);
      shroud.position.set(fx, yFanCenter, zFanPlane);
      chassisGroup.add(shroud);

      // Spinning 7-blade circular cooling fan rotor (named for carFactory exclusion!)
      const rotor = new THREE.Group();
      rotor.name = `CoolingFan_${fi}`;
      rotor.position.set(fx, yFanCenter, zFanPlane + 0.008);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.022, 12), mats.alloy);
      hub.rotation.x = Math.PI / 2;
      rotor.add(hub);
      const bladeGeo = new THREE.BoxGeometry(0.085, 0.024, 0.006);
      for (let b = 0; b < 7; b++) {
        const arm = new THREE.Group();
        arm.rotation.z = (b / 7) * Math.PI * 2;
        const bl = new THREE.Mesh(bladeGeo, mats.alloy);
        bl.position.x = 0.056; bl.rotation.x = 0.36;
        arm.add(bl); rotor.add(arm);
      }
      chassisGroup.add(rotor);
      coolingFans.push(rotor);
    });

    // Translucent stainless steel wire mesh screen spanning across the recessed cooling bay mouth
    const mPos = [], mUvs = [], mIdx = [];
    for (let iy = 0; iy <= 1; iy++) {
      const pts = iy === 0 ? fanBot : fanTop;
      for (let ix = 0; ix < pts.length; ix++) {
        mPos.push(pts[ix][0], pts[ix][1], pts[ix][2] + 0.018);
        mUvs.push(ix / (pts.length - 1), iy);
      }
    }
    for (let ix = 0; ix < sFan.length - 1; ix++) {
      const a = ix, b = ix + 1, d = sFan.length + ix, c = d + 1;
      mIdx.push(a, d, b, b, d, c);
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.Float32BufferAttribute(mPos, 3));
    mGeo.setAttribute('uv', new THREE.Float32BufferAttribute(mUvs, 2));
    mGeo.setIndex(mIdx); mGeo.computeVertexNormals();
    addMesh(chassisGroup, mGeo, mats.fanMesh, [0, 0, 0], [0, 0, 0], false);

    // (b) Arched Gloss-Black "TOYOTA / GR YARIS" Rear Taillight Garnish Band
    const tPos = [], tUvs = [], tIdx = [];
    const yTG = [yGrid[7], yGrid[9]]; // fracs 0.72..0.91
    for (let iy = 0; iy <= 1; iy++) {
      for (let is = 0; is < nS; is++) {
        const p = getRearFacePoint(sRearGrid[is], yTG[iy]);
        tPos.push(p[0], p[1], p[2] - 0.010);
        tUvs.push(1 - is / (nS - 1), iy);
      }
    }
    for (let is = 0; is < nS - 1; is++) {
      const a = is, b = is + 1, d = nS + is, c = d + 1;
      tIdx.push(a, d, b, b, d, c);
    }
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
    tGeo.setAttribute('uv', new THREE.Float32BufferAttribute(tUvs, 2));
    tGeo.setIndex(tIdx); tGeo.computeVertexNormals();
    addMesh(chassisGroup, tGeo, mats.tailGarnish, [0, 0, 0], [0, 0, 0], false);

    // (c) Lower Matte-Black Rear Diffuser Valance, Vertical Strakes & RIGHT-OFFSET (-X) Titanium Exhaust!
    const pDiffC = getRearFacePoint(0, yGrid[1]);
    addMesh(chassisGroup, new THREE.BoxGeometry(1.42, 0.145, 0.08), mats.trim, [0, yGrid[1] - 0.008, pDiffC[2] + 0.036]);
    [-0.58, -0.34, -0.11, 0.11, 0.34, 0.58].forEach((fx) => {
      const pF = getRearFacePoint(fx / 0.90, yGrid[1]);
      addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.135, 0.18), mats.trim, [fx, yGrid[1] - 0.012, pF[2] + 0.075], [-0.14, 0, 0]);
    });

    // Right-offset (-X) single large Rally1 titanium exhaust cannon (matches 1797660525146.jpg!)
    const pEx = getRearFacePoint(-0.46, yGrid[1] + 0.010);
    const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.054, 0.24, 18), mats.titanium);
    exPipe.rotation.x = Math.PI / 2; exPipe.position.set(pEx[0], yGrid[1] + 0.010, pEx[2] + 0.085);
    chassisGroup.add(exPipe);
    const exBore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.03, 16), mats.well);
    exBore.rotation.x = Math.PI / 2; exBore.position.set(pEx[0], yGrid[1] + 0.010, pEx[2] - 0.030);
    chassisGroup.add(exBore);

    // Angled Rally1 Underbody Rear Diffuser Skid Tunnels peeking beneath rear axle
    [-0.38, 0.38].forEach((sx) => {
      addMesh(chassisGroup, new THREE.BoxGeometry(0.42, 0.028, 0.48), mats.trim, [sx, 0.21, -1.62], [0.16, 0, Math.sign(sx) * 0.10], false);
    });
  })();

  // 5. Sealed Underbody Trays, Curved Bumper Under-Caps & Circular Wheelhouses
  const wellInnerX = 0.465;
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
        tPos.push(xIn, y, z, side * (getSideX(z, y) - 0.003), y - 0.002, z);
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
  // C. ARCHED GR YARIS BUBBLE-COUPE GREENHOUSE, ROOF SCOOP & CREW WINDOWS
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
    const z = 0.800 + 0.055 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.905);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  // Compact Supermini Arched Roofline peaking at 1.395m above driver
  const roofStationDefs = [
    { z:  0.18, hw: 0.558, y: 1.312, cr: 0.042, bow:  0.048 },
    { z: -0.06, hw: 0.570, y: 1.350, cr: 0.045, bow:  0.030 },
    { z: -0.34, hw: 0.562, y: 1.348, cr: 0.044, bow:  0.014 },
    { z: -0.64, hw: 0.544, y: 1.326, cr: 0.038, bow:  0.000 },
    { z: -0.94, hw: 0.518, y: 1.288, cr: 0.034, bow: -0.014 },
    { z: -1.22, hw: 0.488, y: 1.242, cr: 0.028, bow: -0.022 }
  ];
  const roofCurves = roofStationDefs.map((r) => makeRoofCrossCurve(r.z, r.hw, r.y, r.cr, r.bow));
  const wsTopCurve = roofCurves[0];
  const rwTopCurve = roofCurves[roofCurves.length - 1];

  const rearDeckCurve = Array.from({ length: N_LAT + 1 }, (_, j) => {
    const s = (j / N_LAT) * 2 - 1;
    const z = -1.620 - 0.028 * (1 - s * s);
    const p = evalTopDeckPoint(z, s * 0.855);
    return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
  });

  function evalWindscreenRow(t) {
    const c = lerpCurve(cowlCurve, wsTopCurve, t);
    const bowY = 0.010 * Math.sin(t * Math.PI), bowZ = 0.012 * Math.sin(t * Math.PI);
    c.forEach((pt) => { pt.y += bowY; pt.z += bowZ; });
    return c;
  }
  const wsCurves = Array.from({ length: 6 }, (_, i) => evalWindscreenRow((i / 5) * 0.78));
  const wsSunMid = evalWindscreenRow(0.89);
  const wsAllCurves = [...wsCurves, wsSunMid, wsTopCurve];
  const cowlSealRow = evalWindscreenRow(0.028);

  const rwCurves = Array.from({ length: 6 }, (_, i) => {
    const t = i / 5;
    const c = lerpCurve(rwTopCurve, rearDeckCurve, t);
    c.forEach((pt) => { pt.y += 0.008 * Math.sin(t * Math.PI); });
    return c;
  });

  // flipU = false maps u=0 to -X (viewer's left from front) -> AsahiKASEI reads left-to-right!
  loftCurves(wsCurves, mats.glass, false, false);
  loftCurves([wsCurves[wsCurves.length - 1], wsSunMid, wsTopCurve], mats.sunstrip, true, false);
  loftCurves(roofCurves, mats.roofPanel, true, false);
  loftCurves(rwCurves, mats.glass, false, false);

  buildTrimTube(cowlSealRow, 0.008, mats.trim, false, 28);
  buildTrimTube(wsTopCurve, 0.008, mats.trim, false, 28);
  buildTrimTube(rwTopCurve, 0.008, mats.trim, false, 28);
  buildTrimTube(rwCurves[rwCurves.length - 1].map((p) => new THREE.Vector3(p.x, p.y + 0.010, p.z)), 0.008, mats.trim, false, 28);

  // Wide Rally1 Front-Mounted Roof Ventilation Air Scoop + Twin Roof Antennas
  const roofScoop = new THREE.Group();
  roofScoop.position.set(0, 1.392, 0.02);
  addMesh(roofScoop, new THREE.BoxGeometry(0.46, 0.068, 0.36), mats.roofPanel, [0, 0.016, 0], [0.06, 0, 0]);
  addMesh(roofScoop, new THREE.BoxGeometry(0.40, 0.044, 0.032), mats.well, [0, 0.014, 0.172], [0.06, 0, 0], false);
  chassisGroup.add(roofScoop);
  [-0.08, 0.08].forEach((ax, i) => {
    addMesh(chassisGroup, new THREE.CylinderGeometry(0.003, 0.005, i === 0 ? 0.36 : 0.24, 6), mats.trim, [ax, 1.48, -0.78 - i * 0.12], [-0.18, 0, 0], false);
  });

  // Side Teardrop Door Windows, Crew Quarter Glass & Broad Painted GR Yaris C-Pillars
  [-1, 1].forEach((side) => {
    const ei = side > 0 ? N_LAT : 0;
    const beltAt = (z, sFrac = 0.905) => {
      const p = evalTopDeckPoint(z, side * sFrac);
      return new THREE.Vector3(p[0], p[1] - 0.010, p[2]);
    };

    const topPts = [...wsAllCurves.map((c) => c[ei].clone()), ...roofCurves.slice(1, 5).map((c) => c[ei].clone())];
    const nU = topPts.length;
    const cFrontTop = roofCurves[4][ei].clone();
    const cFrontBot = beltAt(-1.020, 0.905);
    const nV = 5;
    const cFrontChain = Array.from({ length: nV + 1 }, (_, iv) => {
      const v = iv / nV;
      const p = cFrontBot.clone().lerp(cFrontTop, v);
      p.z -= 0.022 * Math.sin(v * Math.PI);
      return p;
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

    // Matte-black B-pillar divider + crew names on rear quarter glass
    makeStrut(beltAt(-0.46, 0.905), roofCurves[2][ei].clone(), 0.016, 0.015, mats.trim);
    const pCrew = beltAt(-0.74, 0.905).lerp(roofCurves[3][ei], 0.52);
    addMesh(chassisGroup, new THREE.PlaneGeometry(0.36, 0.18), mats.crewGlass, [pCrew.x + side * 0.008, pCrew.y, pCrew.z], [0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0], false);

    // Broad Solid Painted GR Yaris C-Pillar Sail stitched bit-for-bit to rear glass
    const cRearChain = rwCurves.map((row) => row[ei].clone()).reverse();
    const nJ = 4, cs = nJ + 1, cPos = [], cIdx = [];
    for (let iv = 0; iv <= nV; iv++) {
      const v = iv / nV;
      for (let ij = 0; ij <= nJ; ij++) {
        const w = ij / nJ;
        const p = cFrontChain[iv].clone().lerp(cRearChain[iv], w);
        p.x += side * Math.sin(w * Math.PI) * Math.sin(v * Math.PI) * 0.018;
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

    buildTrimTube(wsAllCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)), 0.020, mats.roofPanel, false, 20);
    buildTrimTube(roofCurves.map((c) => new THREE.Vector3(c[ei].x + side * 0.008, c[ei].y + 0.008, c[ei].z)), 0.020, mats.roofPanel, false, 20);
    buildTrimTube([cowlSealRow[ei].clone(), ...wsAllCurves.slice(1).map((c) => c[ei].clone())], 0.008, mats.trim, false, 20);
    buildTrimTube(botPts.map((p) => new THREE.Vector3(p.x, p.y + 0.012, p.z)), 0.008, mats.trim, false, 24);
  });

  // -----------------------------------------------------------------------
  // D. SPACEFRAME RALLY1 COCKPIT & FULL FIA ROLL CAGE
  // -----------------------------------------------------------------------
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.04, 1.72), mats.interiorDark, [0, 0.24, -0.22], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.30, 0.56, 0.04), mats.well, [0, 0.54, 0.78], [0, 0, 0], false);
  addMesh(chassisGroup, new THREE.BoxGeometry(1.24, 0.20, 0.30), mats.trim, [0, 0.75, 0.56], [0, 0, 0], false);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.015, 10, 18), mats.trim);
  sw.position.set(0.30, 0.80, 0.24); sw.rotation.x = 0.20;
  chassisGroup.add(sw);
  [-0.30, 0.30].forEach((sx) => {
    const sg = new THREE.Group(); sg.position.set(sx, 0.28, -0.18);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.09, 0.44), mats.seatDark, [0, 0.06, 0.04]);
    addMesh(sg, new THREE.BoxGeometry(0.38, 0.68, 0.09), mats.seatDark, [0, 0.40, -0.16], [-0.18, 0, 0]);
    chassisGroup.add(sg);
  });
  const mTL = new THREE.Vector3(-0.48, 1.28, -0.42), mTR = new THREE.Vector3(0.48, 1.28, -0.42);
  makeStrut(new THREE.Vector3(-0.54, 0.28, -0.40), mTL, 0.019, 0.019, mats.rollCage);
  makeStrut(new THREE.Vector3( 0.54, 0.28, -0.40), mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, mTR, 0.019, 0.019, mats.rollCage);
  makeStrut(mTL, new THREE.Vector3(-0.40, 0.72, -1.26), 0.017, 0.017, mats.rollCage);
  makeStrut(mTR, new THREE.Vector3( 0.40, 0.72, -1.26), 0.017, 0.017, mats.rollCage);
  makeStrut(mTL, new THREE.Vector3( 0.40, 0.72, -1.26), 0.015, 0.015, mats.rollCage);

  // -----------------------------------------------------------------------
  // E. RALLY1 AERO: FRONT SPLITTER, 3D SIDE PODS / HEX VENTS, PANASONIC LOOP WING & LED POD
  // -----------------------------------------------------------------------
  // 1. Protruding Full-Width Carbon Front Splitter (Compact, Crisp Lip!)
  (function buildFrontSplitter() {
    const seg = 24, pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * 2 - 1;
      const pN = getFrontFacePoint(s, getBottomY(zFrontCorner));
      const x = Math.sign(s) * Math.max(Math.abs(pN[0]) * 1.04, Math.abs(s) * 0.930);
      const zF = pN[2] + 0.105 * (1 - 0.14 * s * s);
      const zB = Math.max(zFront + archHalfSpan + 0.015, pN[2] - 0.22);
      pos.push(x, 0.115, zB, x, 0.115, zF, x, 0.156, zF, x, 0.178, zB);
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
  })();

  // 2. Toggleable Side Hybrid Cooling Aero (2023 3D Sculpted KINTO/TAMADIC Pods vs. 2024-25 Flush Hex Vents)
  const sidePodGroup = new THREE.Group();
  sidePodGroup.name = 'SideAero_3DPods';
  chassisGroup.add(sidePodGroup);

  const sideHexGroup = new THREE.Group();
  sideHexGroup.name = 'SideAero_FlushHex';
  sideHexGroup.visible = false;
  chassisGroup.add(sideHexGroup);

  [-1, 1].forEach((side) => {
    // (A) 2023 Sculpted 3D KINTO / TAMADIC Side Hybrid Intake Pod
    const pod = new THREE.Group();
    const xPodBase = getSideX(-0.72, 0.78);
    pod.position.set(side * (xPodBase + 0.036), 0.785, -0.74);
    addMesh(pod, new THREE.BoxGeometry(0.115, 0.24, 0.44), [
      side > 0 ? mats.sidePodMat : mats.well,
      side > 0 ? mats.well : mats.sidePodMat,
      mats.roofPanel, mats.roofPanel, mats.well, mats.roofPanel
    ], [0, 0, 0], [0.06, side * -0.08, 0]);
    addMesh(pod, new THREE.BoxGeometry(0.095, 0.20, 0.020), mats.radiator, [0, 0.005, 0.215], [0.06, 0, 0], false);
    sidePodGroup.add(pod);

    // (B) 2024–2025 Flush Upper Rear-Shoulder Hexagonal Hybrid Mesh Vent
    const hexShape = new THREE.Shape();
    hexShape.moveTo(-0.22, -0.06);
    hexShape.lineTo( 0.16, -0.09);
    hexShape.lineTo( 0.24,  0.04);
    hexShape.lineTo( 0.08,  0.12);
    hexShape.lineTo(-0.18,  0.08);
    hexShape.closePath();
    const hexGeo = new THREE.ShapeGeometry(hexShape);
    hexGeo.rotateY(side > 0 ? Math.PI / 2 : -Math.PI / 2);
    const hx = getSideX(-0.92, 0.84);
    addMesh(sideHexGroup, hexGeo, mats.hexMesh, [side * (hx + 0.012), 0.84, -0.92], [0, 0, 0], false);

    // (C) Front Wheelhouse Extraction Gap, Carbon Side Skirts, Door Handle, Upright Rally Mirrors & Mudflaps
    const xFrontOut = getSideX(1.00, 0.44), xDoorFront = getSideX(0.74, 0.44);
    const fVentW = Math.max(0.11, xFrontOut - xDoorFront);
    addMesh(chassisGroup, new THREE.BoxGeometry(fVentW, 0.46, 0.030), mats.well, [side * (xDoorFront + fVentW * 0.46), 0.44, 0.87], [0, 0, 0], false);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.145, 0.032, 1.80), mats.carbon, [side * (xDoorFront + 0.062), sillY + 0.014, -0.02]);

    const xHdl = getSideX(-0.34, 0.78);
    addMesh(chassisGroup, new THREE.BoxGeometry(0.022, 0.028, 0.125), mats.roofPanel, [side * (xHdl + 0.008), 0.78, -0.34]);

    // Upright Aero Rally1 Mirrors
    const mir = new THREE.Group();
    const xMir = getSideX(0.68, 0.88);
    mir.position.set(side * xMir, 0.88, 0.68);
    addMesh(mir, new THREE.BoxGeometry(0.11, 0.024, 0.046), mats.carbon, [side * 0.055, 0.01, 0]);
    addMesh(mir, new THREE.BoxGeometry(0.085, 0.145, 0.062), mats.carbon, [side * 0.115, 0.04, -0.01]);
    chassisGroup.add(mir);

    // Rally1 Rear Mudflaps behind rear wheels (strictly clear of arches & floor!)
    addMesh(chassisGroup, new THREE.BoxGeometry(0.28, 0.145, 0.012), mats.rubber, [side * 0.76, 0.155, zRear - archHalfSpan - 0.016], [0.06, 0, 0]);
  });

  // 3. ICONIC CONTINUOUS INVERTED-U "PANASONIC" CARBON LOOP REAR WING + LOWER TRAY
  const wingRally1 = new THREE.Group();
  wingRally1.name = 'Wing_Rally1_PanasonicLoop';
  wingRally1.position.z = 0.08;
  chassisGroup.add(wingRally1);

  // Lower Full-Width Ducktail Wing Tray + 5 Vertical Vortex Strakes
  addMesh(wingRally1, new THREE.BoxGeometry(1.48, 0.042, 0.34), mats.carbon, [0, 1.075, -1.94], [0.08, 0, 0]);
  [-0.58, -0.29, 0.0, 0.29, 0.58].forEach((sx) => {
    addMesh(wingRally1, new THREE.BoxGeometry(0.018, 0.095, 0.26), mats.carbon, [sx, 1.032, -1.92]);
  });
  // Twin inner angled carbon mounting struts rising from hatch into upper wing
  [-0.24, 0.24].forEach((sx) => {
    addMesh(wingRally1, new THREE.BoxGeometry(0.026, 0.36, 0.24), mats.carbon, [sx, 1.24, -1.86], [-0.24, 0, 0]);
  });

  // Continuous Rounded Inverted-U Carbon Upper Loop ("Panasonic" facing rearward!)
  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.76, 1.07, -1.95),
    new THREE.Vector3(-0.78, 1.38, -2.01),
    new THREE.Vector3(-0.62, 1.49, -2.05),
    new THREE.Vector3( 0.00, 1.50, -2.06),
    new THREE.Vector3( 0.62, 1.49, -2.05),
    new THREE.Vector3( 0.78, 1.38, -2.01),
    new THREE.Vector3( 0.76, 1.07, -1.95)
  ]);
  addMesh(wingRally1, new THREE.TubeGeometry(loopCurve, 32, 0.064, 10, false), mats.carbon);
  // Wide flat upper wing airfoil chord + crisp "Panasonic" rear banner plate
  addMesh(wingRally1, new THREE.BoxGeometry(1.36, 0.036, 0.28), mats.carbon, [0, 1.50, -1.96], [0.10, 0, 0]);
  addMesh(wingRally1, new THREE.BoxGeometry(1.32, 0.155, 0.020), [
    mats.carbon, mats.carbon, mats.carbon, mats.carbon, mats.carbon, mats.wingPanasonic
  ], [0, 1.495, -2.115], [0.06, 0, 0]);

  // Swept Side Wing Endplates ("SWS / Stilo") anchoring the continuous loop cleanly onto the hatch sides
  const epShape = new THREE.Shape();
  epShape.moveTo(-0.34, 1.05);
  epShape.lineTo( 0.16, 1.05);
  epShape.lineTo( 0.36, 1.28);
  epShape.lineTo( 0.18, 1.52);
  epShape.lineTo(-0.34, 1.52);
  epShape.closePath();
  const epGeo = new THREE.ExtrudeGeometry(epShape, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  epGeo.rotateY(-Math.PI / 2); epGeo.translate(0.011, 0, 0);
  [-0.765, 0.765].forEach((ex) => {
    addMesh(wingRally1, epGeo, mats.carbon, [ex, 0, -1.82]);
    addMesh(wingRally1, new THREE.PlaneGeometry(0.32, 0.34), mats.wingEndplate, [ex + Math.sign(ex) * 0.018, 1.29, -1.92], [0, ex > 0 ? Math.PI / 2 : -Math.PI / 2, 0], false);
  });

  // 4. Removable Modern Carbon Rally1 4-Cluster LED Night Pod (named for carFactory exclusion!)
  const lightPodGroup = new THREE.Group();
  lightPodGroup.name = 'LightPod_Rally1';
  lightPodGroup.position.set(0, 0.655, 1.66);
  lightPodGroup.visible = state.lightPod;
  chassisGroup.add(lightPodGroup);
  addMesh(lightPodGroup, new THREE.BoxGeometry(0.96, 0.095, 0.22), mats.carbon, [0, 0.035, -0.02], [0.28, 0, 0]);
  [-0.35, -0.12, 0.12, 0.35].forEach((px) => {
    addMesh(lightPodGroup, new THREE.BoxGeometry(0.18, 0.068, 0.032), mats.podLed, [px, 0.032, 0.095], [0, 0, 0], false);
  });

  // -----------------------------------------------------------------------
  // F. 4-WHEEL STEERING & SUSPENSION RIG (NON-SPINNING BRAKES + OZ RALLY1)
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

    const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.024, 24), mats.alloy);
    rotor.rotation.x = Math.PI / 2; rotor.position.z = -0.026;
    sg.add(rotor);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.145, 0.056), mats.caliper);
    cal.position.set(isFront ? -0.124 : 0.124, 0.015, -0.022);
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
  // G. PUBLIC RIG API (Standard Reference v1 + Pack #8 Rally1 Contract)
  // -----------------------------------------------------------------------
  function updateLights() {
    mats.headLeft.map  = state.headlights ? tex.headLeftLit  : tex.headLeftOff;
    mats.headRight.map = state.headlights ? tex.headRightLit : tex.headRightOff;
    mats.headLeft.emissiveMap  = mats.headLeft.map;
    mats.headRight.emissiveMap = mats.headRight.map;
    mats.headLeft.emissiveIntensity  = state.headlights ? 0.85 : 0.0;
    mats.headRight.emissiveIntensity = state.headlights ? 0.85 : 0.0;
    mats.headLeft.needsUpdate = mats.headRight.needsUpdate = true;

    mats.tailGarnish.map = state.brakes ? tex.tailGarnishBrake : state.headlights ? tex.tailGarnishLit : tex.tailGarnishOff;
    mats.tailGarnish.emissiveMap = mats.tailGarnish.map;
    mats.tailGarnish.emissiveIntensity = state.brakes ? 2.6 : state.headlights ? 0.72 : 0.04;
    mats.tailGarnish.needsUpdate = true;

    mats.podLed.emissiveIntensity = state.headlights ? 2.2 : 0.0;
  }

  function setSideAero(kind) {
    state.sideAero = kind === 'hex' ? 'hex' : 'pod';
    sidePodGroup.visible = state.sideAero === 'pod';
    sideHexGroup.visible = state.sideAero === 'hex';
  }

  function setLivery(mode) {
    const key = mode === 'rally' ? 'dmgmori' : (tex.sides[mode] ? mode : 'dmgmori');
    state.livery = key;
    const isClean = key === 'clean';
    const tint = isClean ? new THREE.Color(state.paintHex) : new THREE.Color(0xffffff);

    mats.bodySideL.map = tex.sides[key].L; mats.bodySideL.color.copy(tint); mats.bodySideL.needsUpdate = true;
    mats.bodySideR.map = tex.sides[key].R; mats.bodySideR.color.copy(tint); mats.bodySideR.needsUpdate = true;
    mats.bodyRear.map  = tex.rears[key];   mats.bodyRear.color.copy(tint);  mats.bodyRear.needsUpdate = true;
    mats.hoodTop.map   = tex.tops[key];    mats.hoodTop.color.copy(tint);   mats.hoodTop.needsUpdate = true;

    const isMatte = key === 'black';
    const rough = isMatte ? 0.56 : 0.24;
    const cc    = isMatte ? 0.22 : 0.85;
    [mats.bodySideL, mats.bodySideR, mats.bodyRear, mats.hoodTop].forEach((m) => { m.roughness = rough; m.clearcoat = cc; });

    const solidHex = isClean ? state.paintHex : (key === 'black' ? '#191c22' : key === 'silver' ? '#b4bcc7' : '#161920');
    mats.bodySolid.color.set(solidHex);
    mats.roofPanel.color.set(isClean ? state.paintHex : (key === 'silver' ? '#b4bcc7' : '#e6ecf4'));

    // Auto-match era side hybrid aero (2023 DMG MORI = 3D Pods; 2024–25 = Flush Hex Vents)
    if (!isClean) setSideAero(key === 'dmgmori' ? 'pod' : 'hex');
  }

  function setBodyColor(hex) {
    state.paintHex = hex;
    setLivery('clean');
  }

  function setSpoiler(val) {
    state.spoiler = val !== false && val !== 'none';
    wingRally1.visible = state.spoiler;
  }

  function updateCoolingFans(dt) {
    const step = dt * 16.0;
    for (let i = 0; i < coolingFans.length; i++) {
      coolingFans[i].rotation.z += (i === 0 ? step : -step);
    }
  }

  updateLights();

  return {
    root, chassisGroup, wheelRig,
    setBodyColor,
    setLivery,
    setSideAero,
    setTireSetup,
    setRideHeight(y) { chassisGroup.position.y = y; },
    setSteerAngle(deg) { const r = THREE.MathUtils.degToRad(deg); wheelRig.steerPivots.forEach((p) => { p.rotation.y = r; }); },
    setSpoiler,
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
    },
    updateCoolingFans
  };
}

export function buildCar() {
  return buildGRYarisRally1();
}
