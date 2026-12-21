import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RENDER_CONFIG } from '../config/constants.js';
import { disposeObject3D } from '../engine/dispose.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mergeGroupByMaterial } from '../cars/carFactory.js';

function createGarageTextures() {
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

  let seed = 6020;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1A. WRC Factory Service Bay Polished Epoxy Floor (baked safety stripes, bay grid & tire-scuff patina)
  const wrcFloorTex = makeTex(2048, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#303744';
    ctx.fillRect(0, 0, w, h);

    // Subtle concrete/epoxy tile grid (14m x 12m mapped cleanly)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= w; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    // Subtle speckled epoxy flake micro-grain
    for (let i = 0; i < 14000; i++) {
      const v = 38 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},0.28)`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }

    // Crisp motorsport service bay perimeter yellow/black safety border
    const pad = 160;
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 14;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Diagonal hazard stripes at the front bay shutter entrance (top of UV = -Z shutter)
    ctx.save();
    ctx.beginPath(); ctx.rect(w * 0.24, pad - 24, w * 0.52, 42); ctx.clip();
    ctx.fillStyle = '#eab308'; ctx.fillRect(w * 0.24, pad - 24, w * 0.52, 42);
    ctx.fillStyle = '#111827';
    for (let x = w * 0.20; x < w * 0.80; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, pad - 24); ctx.lineTo(x + 22, pad - 24);
      ctx.lineTo(x + 6, pad + 18); ctx.lineTo(x - 16, pad + 18);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Crisp stenciled "SERVICE BAY 01 // 1995-2020 WRC" floor markings
    ctx.fillStyle = 'rgba(226, 232, 240, 0.32)';
    ctx.font = '900 54px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WRC SERVICE BAY 01  ·  TELEMETRY ALIGNED', w * 0.5, h - 88);

    // Recessed steel drainage grates painted crisply along left/right channels
    [w * 0.16, w * 0.84].forEach((gx) => {
      ctx.fillStyle = '#141923';
      ctx.fillRect(gx - 22, h * 0.22, 44, h * 0.56);
      ctx.fillStyle = '#475569';
      for (let gy = h * 0.23; gy < h * 0.77; gy += 16) ctx.fillRect(gx - 18, gy, 36, 7);
    });
  });

  // 1B. Midnight Touge Gunma Tuning Shop Concrete Floor (oil-sheen concrete + green/white workshop markings)
  const tougeFloorTex = makeTex(2048, 2048, (ctx, w, h) => {
    ctx.fillStyle = '#23282c';
    ctx.fillRect(0, 0, w, h);

    // Weathered poured-concrete expansion joints & oil-mottled workshop patina
    for (let i = 0; i < 16000; i++) {
      const v = 26 + Math.floor(rand() * 28);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 1},0.34)`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
    ctx.strokeStyle = 'rgba(10, 14, 18, 0.52)';
    ctx.lineWidth = 4;
    for (let i = 0; i <= w; i += 256) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    // Subtle green-painted Japanese mechanic shop work-zone border!
    const pad = 170;
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.lineWidth = 14;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Stenciled Japanese shop markings
    ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
    ctx.font = '900 58px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('群馬 峠チューニング整備  ·  PIT 86', w * 0.5, h - 88);

    // Oil-stained steel floor drains
    [w * 0.16, w * 0.84].forEach((gx) => {
      ctx.fillStyle = '#0e1116';
      ctx.fillRect(gx - 22, h * 0.22, 44, h * 0.56);
      ctx.fillStyle = '#3f4752';
      for (let gy = h * 0.23; gy < h * 0.77; gy += 16) ctx.fillRect(gx - 18, gy, 36, 7);
    });
  });

  // 2. Brushed Dark-Steel Circular Turntable Top Deck (with degree compass & wheel alignment tracks!)
  const turntableTex = makeTex(1024, 1024, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2, R = w * 0.49;
    const g = ctx.createRadialGradient(cx, cy, 24, cx, cy, R);
    g.addColorStop(0.0, '#2a323e');
    g.addColorStop(0.72, '#1f2631');
    g.addColorStop(0.95, '#161b24');
    g.addColorStop(1.0, '#0f141c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial brushed-metal sheen rings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 2;
    for (let r = 40; r < R; r += 26) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    // Precision degree tick marks around outer perimeter (every 5° / 30°)
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const isMajor = deg % 30 === 0;
      const r0 = isMajor ? R - 46 : R - 26;
      const r1 = R - 10;
      ctx.strokeStyle = isMajor ? 'rgba(56, 189, 248, 0.75)' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = isMajor ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
    // Subtle front/rear alignment crosshairs & twin tire tread plates
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 195, cy - 335, 92, 670);
    ctx.strokeRect(cx + 103, cy - 335, 92, 670);
    // Forward arrow (+Z) on plinth
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 390); ctx.lineTo(cx - 28, cy + 350); ctx.lineTo(cx + 28, cy + 350);
    ctx.closePath(); ctx.fill();
  });

  // 3. Corrugated Steel Roller Shutter Door Texture
  const shutterTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) {
      const g = ctx.createLinearGradient(0, y, 0, y + 24);
      g.addColorStop(0.0, '#64748b');
      g.addColorStop(0.45, '#475569');
      g.addColorStop(0.85, '#2b3441');
      g.addColorStop(1.0, '#1e2530');
      ctx.fillStyle = g; ctx.fillRect(0, y, w, 24);
    }
    // Subtle hazard stripe along bottom shutter lip
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(0, h - 22, w, 22);
  });

  // 4. Switchable Back Wall Motorsport Banners (WRC Service Park vs. Gunma Touge Shop!)
  const wrcWallBannerTex = makeTex(1024, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0b1c38'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, 14); ctx.fillRect(0, h - 14, w, 14);
    // Subtle motorsport diagonal speed bars
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath(); ctx.moveTo(w * 0.72, 14); ctx.lineTo(w * 0.80, 14); ctx.lineTo(w * 0.72, h - 14); ctx.lineTo(w * 0.64, h - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.moveTo(w * 0.82, 14); ctx.lineTo(w * 0.90, 14); ctx.lineTo(w * 0.82, h - 14); ctx.lineTo(w * 0.74, h - 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 84px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('RALLY & TOUGE', 58, h * 0.38);
    ctx.fillStyle = '#fde047';
    ctx.font = '800 36px JetBrains Mono, monospace';
    ctx.fillText('FACTORY MOTORSPORT GARAGE  ·  WRC / GT / FR', 62, h * 0.74);
  });

  const tougeWallBannerTex = makeTex(1024, 320, (ctx, w, h) => {
    ctx.fillStyle = '#14161c'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    // Classic bold Japanese Akina / Gunma Tuning Shop typography
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 94px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('秋名スピード工房 · 群馬', w * 0.5, h * 0.40);
    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 34px JetBrains Mono, monospace';
    ctx.fillText('AKINA TOUGE TUNING WORKS  ·  24H NIGHT SERVICE', w * 0.5, h * 0.78);
  });

  // 5. Live Animated ECU / Dyno Telemetry Diagnostic Screen (updated in animate loop!)
  const dynoCanvas = document.createElement('canvas');
  dynoCanvas.width = 512; dynoCanvas.height = 320;
  const dynoTex = new THREE.CanvasTexture(dynoCanvas);
  dynoTex.colorSpace = THREE.SRGBColorSpace;

  function redrawDynoScreen(phase, isTouge) {
    const ctx = dynoCanvas.getContext('2d');
    const w = 512, h = 320;
    ctx.fillStyle = '#07101c'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)'; ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x, h - 36); ctx.stroke(); }
    for (let y = 42; y < h - 36; y += 32) { ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(w - 24, y); ctx.stroke(); }

    ctx.fillStyle = isTouge ? '#f59e0b' : '#38bdf8';
    ctx.font = '800 20px JetBrains Mono, monospace';
    ctx.fillText(isTouge ? 'ECU MAP // TOUGE DRIFT SPEC' : 'ECU DYNO // WRC STAGE SPEC', 24, 28);

    // Animated Power & Torque curves
    const drawCurve = (col, amp, shift) => {
      ctx.strokeStyle = col; ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const px = 28 + u * (w - 56);
        const curve = Math.sin(u * Math.PI * 0.88 + shift) * amp + Math.sin(phase * 2.2 + u * 5) * 4;
        const py = (h - 50) - Math.max(0.08, curve) * 195;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    drawCurve('#ef4444', 0.92, -0.15); // Power PS
    drawCurve('#38bdf8', 0.72,  0.35); // Torque Nm

    // Live scanning RPM cursor line
    const scanU = (Math.sin(phase * 0.9) * 0.5 + 0.5);
    const sx = 28 + scanU * (w - 56);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx, 44); ctx.lineTo(sx, h - 40); ctx.stroke();
    const rpm = Math.round(2200 + scanU * 6000);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '700 18px JetBrains Mono, monospace';
    ctx.fillText(`RPM: ${rpm}   BOOST: ${(0.6 + scanU * 1.15).toFixed(2)} BAR   AFR: 11.8`, 24, h - 12);
    dynoTex.needsUpdate = true;
  }
  redrawDynoScreen(0, false);

  // 6. Glowing Japanese Touge Vending Machine (shown in Midnight Touge Shop mode!)
  const vendingTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, w, 74);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BOSS COFFEE', w / 2, 38);
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(14, 86, w - 28, 224);
    const palette = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#0ea5e9', '#111827', '#f59e0b'];
    for (let r = 0; r < 3; r++) {
      const ry = 102 + r * 68;
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(18, ry + 50, w - 36, 8);
      for (let c = 0; c < 7; c++) {
        ctx.fillStyle = palette[(r * 7 + c) % palette.length];
        ctx.fillRect(24 + c * 30, ry + 10, 20, 38);
      }
    }
    ctx.fillStyle = '#2563eb'; ctx.fillRect(18, 324, w * 0.50, 18);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(w * 0.54, 324, w * 0.38, 18);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(24, 424, w - 48, 66);
  });

  // 7. Retro Japanese Gas Station Fuel Pump Face (outside bay door in Touge theme!)
  const fuelPumpTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e11d48'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(16, 22, w - 32, 92);
    ctx.fillStyle = '#0f172a'; ctx.font = '900 34px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HIGH OCT', w / 2, 54);
    ctx.fillStyle = '#dc2626'; ctx.font = '800 22px JetBrains Mono, monospace'; ctx.fillText('100 RON · 群馬', w / 2, 92);
    // Glowing digital yen/liter readout
    ctx.fillStyle = '#090f18'; ctx.fillRect(22, 134, w - 44, 128);
    ctx.fillStyle = '#fbbf24'; ctx.font = '800 36px JetBrains Mono, monospace';
    ctx.fillText('¥ 4,860', w / 2, 178);
    ctx.fillStyle = '#38bdf8'; ctx.font = '700 26px JetBrains Mono, monospace';
    ctx.fillText('32.40 L', w / 2, 228);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 290, w, 36);
  });

  // 8. Soft Radial Floor Glow Pool
  const glowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.0, 'rgba(255, 226, 165, 0.95)');
    g.addColorStop(0.4, 'rgba(245, 165, 65, 0.38)');
    g.addColorStop(1.0, 'rgba(245, 140, 40, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    wrcFloorTex, tougeFloorTex, turntableTex, shutterTex,
    wrcWallBannerTex, tougeWallBannerTex, dynoTex, redrawDynoScreen,
    vendingTex, fuelPumpTex, glowTex
  };
}

const addM = (parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], cast = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
};

// =========================================================================
// 2. MODULAR INTERACTIVE 3D GARAGE BAY BUILDER: buildGarageBay()
//    Strict 1.0u = 1.0m scale · Drop-in compatible with src/garage/garageScene.js
// =========================================================================
function buildGarageBay() {
  const tex = createGarageTextures();
  const group = new THREE.Group();
  group.name = 'GarageBay_Root';

  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: tex.wrcFloorTex, roughness: 0.34, metalness: 0.14 }),
    apron: new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.88, metalness: 0.04 }),
    turntableTop: new THREE.MeshStandardMaterial({ map: tex.turntableTex, roughness: 0.28, metalness: 0.38 }),
    turntableTrim: new THREE.MeshStandardMaterial({ color: 0x161c26, roughness: 0.42, metalness: 0.65 }),
    plinthLed: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    wallConcrete: new THREE.MeshStandardMaterial({ color: 0x38414e, roughness: 0.86, metalness: 0.06 }),
    wallLower: new THREE.MeshStandardMaterial({ color: 0x222934, roughness: 0.72, metalness: 0.12 }),
    wallStripe: new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.42 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x1e2530, metalness: 0.65, roughness: 0.42 }),
    steelLight: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.76, roughness: 0.28 }),
    shutter: new THREE.MeshStandardMaterial({ map: tex.shutterTex, roughness: 0.52, metalness: 0.55 }),
    wallBanner: new THREE.MeshStandardMaterial({ map: tex.wrcWallBannerTex, emissive: 0x1e293b, emissiveMap: tex.wrcWallBannerTex, emissiveIntensity: 0.28, roughness: 0.40 }),
    ledStrip: new THREE.MeshBasicMaterial({ color: 0xf8fcff }),
    chestRed: new THREE.MeshPhysicalMaterial({ color: 0xc8102e, roughness: 0.24, metalness: 0.32, clearcoat: 0.8 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.94, roughness: 0.14 }),
    liftBlue: new THREE.MeshStandardMaterial({ color: 0x0b4f8c, metalness: 0.40, roughness: 0.42 }),
    tireRubber: new THREE.MeshStandardMaterial({ color: 0x1e2126, roughness: 0.88 }),
    rimGold: new THREE.MeshStandardMaterial({ color: 0xdfb13b, metalness: 0.72, roughness: 0.28 }),
    rimWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.22, roughness: 0.26 }),
    rimBronze: new THREE.MeshStandardMaterial({ color: 0x785a35, metalness: 0.65, roughness: 0.32 }),
    dynoScreen: new THREE.MeshBasicMaterial({ map: tex.dynoTex }),
    oilDrumBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.42, roughness: 0.42 }),
    oilDrumAmber: new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.42, roughness: 0.42 }),
    vendingFace: new THREE.MeshStandardMaterial({ map: tex.vendingTex, emissive: 0xffffff, emissiveMap: tex.vendingTex, emissiveIntensity: 0.92, roughness: 0.25 }),
    fuelPumpFace: new THREE.MeshStandardMaterial({ map: tex.fuelPumpTex, emissive: 0xffd580, emissiveMap: tex.fuelPumpTex, emissiveIntensity: 0.65, roughness: 0.28 }),
    warmGlow: new THREE.MeshBasicMaterial({
      map: tex.glowTex, color: 0xffb347, transparent: true, opacity: 0.44,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  };

  // -----------------------------------------------------------------------
  // A. GARAGE SHELL (14m wide x 12m deep x 4.8m tall — OPEN FRONT (+Z) FOR CAMERA!)
  // -----------------------------------------------------------------------
  const BAY_W = 14.0, BAY_D = 12.0, BAY_H = 4.8;

  // Main Epoxy Workshop Floor (Top strictly at Y = 0.000)
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(BAY_W, BAY_D), mats.floor);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0.0;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Exterior Service Park / Gas Station Forecourt Apron (Dropped to Y = -0.025 -> ZERO floor Z-fighting!)
  const apronMesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 48), mats.apron);
  apronMesh.rotation.x = -Math.PI / 2;
  apronMesh.position.set(0, -0.025, -18);
  apronMesh.receiveShadow = true;
  group.add(apronMesh);

  // Left Wall (-X = -7.0), Right Wall (+X = +7.0) & Split Rear Wall (-Z = -6.0 framing the 5.2m Roller Shutter!)
  const makeWallPanel = (w, h, d, pos) => addM(group, new THREE.BoxGeometry(w, h, d), mats.wallConcrete, pos, [0, 0, 0], false);
  makeWallPanel(0.28, BAY_H, BAY_D, [-BAY_W / 2 - 0.14, BAY_H / 2, 0]);
  makeWallPanel(0.28, BAY_H, BAY_D, [ BAY_W / 2 + 0.14, BAY_H / 2, 0]);
  // Rear wall flanking the 5.4m-wide roll-up shutter bay opening (-2.7..+2.7, height 3.4m)
  makeWallPanel(4.3, BAY_H, 0.28, [-4.85, BAY_H / 2, -BAY_D / 2 - 0.14]);
  makeWallPanel(4.3, BAY_H, 0.28, [ 4.85, BAY_H / 2, -BAY_D / 2 - 0.14]);
  makeWallPanel(5.4, 1.4,   0.28, [ 0.00, 4.10,      -BAY_D / 2 - 0.14]);

  // Dark wainscoting dado band + crisp horizontal motorsport accent stripe along interior walls
  [-1, 1].forEach((side) => {
    const wx = side * (BAY_W / 2 - 0.015);
    addM(group, new THREE.BoxGeometry(0.03, 1.25, BAY_D - 0.1), mats.wallLower, [wx, 0.625, 0], [0, 0, 0], false);
    addM(group, new THREE.BoxGeometry(0.04, 0.09, BAY_D - 0.1), mats.wallStripe, [wx, 1.28, 0], [0, 0, 0], false);
  });
  [-4.85, 4.85].forEach((rx) => {
    addM(group, new THREE.BoxGeometry(4.25, 1.25, 0.03), mats.wallLower, [rx, 0.625, -BAY_D / 2 + 0.015], [0, 0, 0], false);
    addM(group, new THREE.BoxGeometry(4.25, 0.09, 0.04), mats.wallStripe, [rx, 1.28, -BAY_D / 2 + 0.015], [0, 0, 0], false);
  });

  // Structural Steel Portal-Frame Columns & Roof Trusses
  [-5.6, -1.9, 1.9, 5.6].forEach((cz) => {
    [-BAY_W / 2 + 0.12, BAY_W / 2 - 0.12].forEach((cx) => {
      addM(group, new THREE.BoxGeometry(0.24, BAY_H, 0.24), mats.steelDark, [cx, BAY_H / 2, cz]);
    });
    addM(group, new THREE.BoxGeometry(BAY_W, 0.22, 0.20), mats.steelDark, [0, BAY_H - 0.11, cz], [0, 0, 0], false);
  });
  // Ceiling deck panel
  addM(group, new THREE.BoxGeometry(BAY_W + 0.4, 0.12, BAY_D + 0.4), mats.wallLower, [0, BAY_H + 0.06, 0], [0, 0, 0], false);

  // Animated Corrugated Steel Roller Shutter Bay Door (slides up into header drum at Y=3.55!)
  const shutterDrum = addM(group, new THREE.CylinderGeometry(0.26, 0.26, 5.55, 14), mats.steelDark, [0, 3.58, -BAY_D / 2 + 0.24], [0, 0, Math.PI / 2], false);
  const shutterDoor = new THREE.Mesh(new THREE.BoxGeometry(5.36, 3.40, 0.08), mats.shutter);
  shutterDoor.position.set(0, 1.70, -BAY_D / 2 - 0.04);
  shutterDoor.castShadow = true;
  shutterDoor.receiveShadow = true;
  group.add(shutterDoor);

  // Switchable Large Illuminated Motorsport Wall Banner on Left Wall (-X)
  const bannerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.85, 6.2), [
    mats.wallBanner, mats.steelDark, mats.steelDark, mats.steelDark, mats.steelDark, mats.steelDark
  ]);
  bannerMesh.position.set(-BAY_W / 2 + 0.06, 2.75, -0.5);
  group.add(bannerMesh);

  // -----------------------------------------------------------------------
  // B. MOTORIZED CIRCULAR CAR TURNTABLE PLINTH (Ø 5.4m, ZERO Z-FIGHTING!)
  // -----------------------------------------------------------------------
  const turntableBase = new THREE.Group();
  turntableBase.name = 'TurntableBase';
  group.add(turntableBase);

  // Chamfered fixed outer collar ring (Y = 0.002..0.036)
  addM(turntableBase, new THREE.CylinderGeometry(2.84, 2.96, 0.034, 48), mats.turntableTrim, [0, 0.019, 0], [0, 0, 0], false);
  // Glowing recessed LED perimeter accent ring!
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(2.74, 0.018, 8, 64), mats.plinthLed);
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = 0.042;
  turntableBase.add(ledRing);

  // Rotating Platter Group (Top flush at Y = 0.055 -> carMount attaches right here!)
  const turntable = new THREE.Group();
  turntable.name = 'GarageTurntable';
  group.add(turntable);

  const platter = new THREE.Mesh(
    new THREE.CylinderGeometry(2.70, 2.72, 0.050, 48),
    [mats.turntableTrim, mats.turntableTop, mats.turntableTrim]
  );
  platter.position.y = 0.030; // Top face = 0.055m!
  platter.receiveShadow = true;
  turntable.add(platter);

  // Public Drop-In Car Mount Hook (any Standard Reference v1 car placed here sits dead flush!)
  const carMount = new THREE.Group();
  carMount.name = 'CarMount_Y0';
  carMount.position.y = 0.055;
  turntable.add(carMount);

  // -----------------------------------------------------------------------
  // C. SUSPENDED OVERHEAD LED SOFTBOX & STRIP LIGHT RIG (Y = 4.15m)
  // -----------------------------------------------------------------------
  const lightRig = new THREE.Group();
  lightRig.position.y = 4.18;
  group.add(lightRig);

  // Suspended rectangular aluminum motorsport softbox frame directly above turntable
  const rigW = 5.4, rigD = 7.2;
  [
    [rigW, 0.09, 0.14, [0, 0, -rigD / 2]],
    [rigW, 0.09, 0.14, [0, 0,  rigD / 2]],
    [0.14, 0.09, rigD, [-rigW / 2, 0, 0]],
    [0.14, 0.09, rigD, [ rigW / 2, 0, 0]],
    [rigW, 0.07, 0.12, [0, 0, -1.2]],
    [rigW, 0.07, 0.12, [0, 0,  1.2]]
  ].forEach(([w, h, d, pos]) => {
    addM(lightRig, new THREE.BoxGeometry(w, h, d), mats.steelDark, pos, [0, 0, 0], false);
    addM(lightRig, new THREE.BoxGeometry(w * 0.96, 0.025, d * 0.72), mats.ledStrip, [pos[0], -0.048, pos[2]], [0, 0, 0], false);
  });
  // Thin steel suspension cables up to ceiling trusses
  [[-rigW / 2, -rigD / 2], [rigW / 2, -rigD / 2], [-rigW / 2, rigD / 2], [rigW / 2, rigD / 2]].forEach(([sx, sz]) => {
    addM(lightRig, new THREE.CylinderGeometry(0.012, 0.012, 0.65, 6), mats.steelLight, [sx, 0.32, sz], [0, 0, 0], false);
  });

  // -----------------------------------------------------------------------
  // D. WORKSHOP EQUIPMENT PROPS (ROLLING TOOL CHEST, TIRE RACK, DYNO CART, LIFT)
  // -----------------------------------------------------------------------

  // 1. Rolling Red Motorsport Tool Chest + Workbench Top (Left-Rear corner: x = -5.6, z = -3.8)
  (function buildToolChest() {
    const tc = new THREE.Group();
    tc.position.set(-5.65, 0, -3.55);
    tc.rotation.y = Math.PI * 0.42;
    group.add(tc);

    // 4 Heavy-duty caster wheels
    [[-0.78, -0.26], [0.78, -0.26], [-0.78, 0.26], [0.78, 0.26]].forEach(([cx, cz]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.045, 12), mats.tireRubber);
      wh.rotation.x = Math.PI / 2; wh.position.set(cx, 0.065, cz); tc.add(wh);
    });
    // Gloss crimson steel cabinet body + brushed stainless workbench top
    addM(tc, new THREE.BoxGeometry(1.76, 0.94, 0.66), mats.chestRed, [0, 0.59, 0]);
    addM(tc, new THREE.BoxGeometry(1.80, 0.045, 0.70), mats.steelLight, [0, 1.08, 0]);
    // Push handle on side
    addM(tc, new THREE.CylinderGeometry(0.016, 0.016, 0.56, 8), mats.chrome, [0.95, 0.96, 0], [Math.PI / 2, 0, 0]);
    // 6 Crisp chrome drawer pulls (left narrow stack + right wide stack)
    [0.24, 0.42, 0.60, 0.78, 0.93].forEach((dy) => {
      addM(tc, new THREE.BoxGeometry(0.68, 0.028, 0.032), mats.chrome, [-0.44, dy, 0.34], [0, 0, 0], false);
      addM(tc, new THREE.BoxGeometry(0.76, 0.028, 0.032), mats.chrome, [ 0.42, dy, 0.34], [0, 0, 0], false);
    });
    // Upper tool chest hutch + impact wrench & socket tray on top
    addM(tc, new THREE.BoxGeometry(0.86, 0.44, 0.42), mats.chestRed, [-0.40, 1.32, -0.10]);
    [1.18, 1.30, 1.42].forEach((dy) => addM(tc, new THREE.BoxGeometry(0.74, 0.022, 0.026), mats.chrome, [-0.40, dy, 0.12], [0, 0, 0], false));
    // Heavy bench vise bolted to right corner
    addM(tc, new THREE.BoxGeometry(0.22, 0.16, 0.28), mats.liftBlue, [0.62, 1.18, 0.14]);
    addM(tc, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), mats.chrome, [0.62, 1.18, 0.30], [0, 0, Math.PI / 2]);
  })();

  // 2. Live Telemetry & ECU Dyno Diagnostic Cart (Left-Front corner: x = -5.2, z = +1.8)
  (function buildDynoCart() {
    const cart = new THREE.Group();
    cart.position.set(-5.15, 0, 2.05);
    cart.rotation.y = Math.PI * 0.62;
    group.add(cart);

    addM(cart, new THREE.BoxGeometry(0.82, 0.06, 0.62), mats.steelDark, [0, 0.12, 0]);
    addM(cart, new THREE.BoxGeometry(0.82, 0.05, 0.62), mats.steelDark, [0, 0.96, 0]);
    [[-0.36, -0.26], [0.36, -0.26], [-0.36, 0.26], [0.36, 0.26]].forEach(([px, pz]) => {
      addM(cart, new THREE.CylinderGeometry(0.022, 0.022, 0.92, 6), mats.steelLight, [px, 0.54, pz]);
      addM(cart, new THREE.CylinderGeometry(0.05, 0.05, 0.035, 10), mats.tireRubber, [px, 0.05, pz], [Math.PI / 2, 0, 0]);
    });
    // Tall monitor stand + live glowing ECU telemetry screen!
    addM(cart, new THREE.CylinderGeometry(0.028, 0.032, 0.62, 8), mats.steelDark, [0, 1.26, -0.18]);
    addM(cart, new THREE.BoxGeometry(0.86, 0.54, 0.05), mats.steelDark, [0, 1.56, -0.14], [-0.08, 0, 0]);
    addM(cart, new THREE.PlaneGeometry(0.78, 0.47), mats.dynoScreen, [0, 1.56, -0.11], [-0.08, 0, 0], false);
    // Diagnostic rugged keyboard deck
    addM(cart, new THREE.BoxGeometry(0.54, 0.035, 0.28), mats.turntableTrim, [0, 1.00, 0.08], [0.06, 0, 0]);
  })();

  // 3. Heavy-Duty 2-Tier Rally & Touge Wheel/Tire Storage Rack (Right wall: x = +5.9, z = -1.2)
  (function buildRallyTireRack() {
    const rack = new THREE.Group();
    rack.position.set(5.95, 0, -1.0);
    rack.rotation.y = -Math.PI / 2;
    group.add(rack);

    const rW = 3.6;
    // Blue/steel upright frames & horizontal tire cradle rails
    [-rW / 2, 0, rW / 2].forEach((px) => {
      [-0.32, 0.32].forEach((pz) => {
        addM(rack, new THREE.BoxGeometry(0.07, 2.25, 0.07), mats.liftBlue, [px, 1.125, pz]);
      });
      [0.35, 1.18, 2.15].forEach((py) => {
        addM(rack, new THREE.BoxGeometry(0.05, 0.06, 0.68), mats.steelLight, [px, py, 0]);
      });
    });
    [0.35, 1.18, 2.15].forEach((py) => {
      [-0.24, 0.24].forEach((pz) => addM(rack, new THREE.BoxGeometry(rW + 0.06, 0.06, 0.06), mats.steelLight, [0, py, pz]));
    });

    // 10 Stacked Motorsport Wheels & Tires (Speedline Gold, OZ White, TE37 Bronze!)
    const tireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.23, 18);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.245, 16);
    rimGeo.rotateZ(Math.PI / 2);

    const rows = [
      { y: 0.66, rimMat: mats.rimGold,   count: 5 },
      { y: 1.49, rimMat: mats.rimWhite,  count: 5 },
      { y: 2.46, rimMat: mats.rimBronze, count: 4 }
    ];
    rows.forEach(({ y, rimMat, count }) => {
      for (let i = 0; i < count; i++) {
        const tx = -1.45 + i * (count === 4 ? 0.94 : 0.72);
        addM(rack, tireGeo, mats.tireRubber, [tx, y, 0]);
        addM(rack, rimGeo, rimMat, [tx, y, 0], [0, 0, 0], false);
      }
    });
  })();

  // 4. Twin 2-Post Hydraulic Car Lift Columns Flanking Rear Sides + Oil Drums & Air Compressor
  [-3.85, 3.85].forEach((lx) => {
    const post = new THREE.Group();
    post.position.set(lx, 0, -4.65);
    addM(post, new THREE.BoxGeometry(0.42, 0.05, 0.56), mats.steelDark, [0, 0.025, 0]);
    addM(post, new THREE.BoxGeometry(0.26, 3.65, 0.32), mats.liftBlue, [0, 1.84, 0]);
    addM(post, new THREE.BoxGeometry(0.30, 0.42, 0.38), mats.steelDark, [0, 0.45, 0]);
    // Folded yellow-tipped hydraulic lift swing arms tucked safely beside posts
    addM(post, new THREE.BoxGeometry(0.95, 0.08, 0.11), mats.steelLight, [-Math.sign(lx) * 0.45, 0.24, 0.22], [0, Math.sign(lx) * 0.45, 0]);
    group.add(post);
  });

  // Motorsport Oil Drums & Twin-Cylinder Air Compressor (Right-Front corner: x = +5.8, z = +3.2)
  const drumGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16);
  addM(group, drumGeo, mats.oilDrumBlue,  [5.9, 0.44, 2.8]);
  addM(group, drumGeo, mats.oilDrumAmber, [5.9, 0.44, 3.55]);
  // Red Air Compressor Tank
  const compTank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.95, 16), mats.chestRed);
  compTank.rotation.x = Math.PI / 2; compTank.position.set(5.85, 0.32, 4.45); compTank.castShadow = true;
  group.add(compTank);
  addM(group, new THREE.BoxGeometry(0.28, 0.28, 0.34), mats.steelDark, [5.85, 0.62, 4.45]);

  // -----------------------------------------------------------------------
  // E. THEME-SPECIFIC SCENERY & BACKDROPS (WRC SERVICE PARK vs. TOUGE SHOP)
  // -----------------------------------------------------------------------

  // 1. WRC Exterior Service Park Backdrop (visible through open bay shutter!)
  const wrcExteriorGroup = new THREE.Group();
  group.add(wrcExteriorGroup);
  // Service Park Pop-Up Team Canopy Tent & Pine Trees outside the roller door
  const extTent = new THREE.Group();
  extTent.position.set(-4.8, -0.02, -12.5);
  extTent.rotation.y = 0.25;
  [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].forEach(([px, pz]) => {
    addM(extTent, new THREE.CylinderGeometry(0.04, 0.04, 2.5, 6), mats.steelLight, [px, 1.25, pz]);
  });
  const tentRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.1, 4), mats.liftBlue);
  tentRoof.position.y = 3.0; tentRoof.rotation.y = Math.PI / 4; extTent.add(tentRoof);
  wrcExteriorGroup.add(extTent);

  // Distant Alpine/Nordic Pine Silhouette Line outside Service Bay
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x22442c, roughness: 0.9, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x453222, roughness: 0.95 });
  [[-11, -18, 1.3], [-7, -21, 1.6], [2, -22, 1.4], [8, -19, 1.7], [13, -17, 1.2]].forEach(([tx, tz, sc]) => {
    addM(wrcExteriorGroup, new THREE.CylinderGeometry(0.2 * sc, 0.32 * sc, 2.8 * sc, 6), trunkMat, [tx, 1.4 * sc, tz], [0, 0, 0], false);
    addM(wrcExteriorGroup, new THREE.ConeGeometry(2.2 * sc, 6.8 * sc, 7), pineMat, [tx, 5.4 * sc, tz], [0, 0, 0], false);
  });

  // 2. Midnight Touge Gas Station / Gunma Tuning Shop Props & Exterior Canopy!
  const tougePropsGroup = new THREE.Group();
  tougePropsGroup.visible = false;
  group.add(tougePropsGroup);

  // Glowing Japanese Boss Coffee Vending Machine tucked right inside bay beside shutter!
  const vm = new THREE.Group();
  vm.position.set(4.55, 0, -5.25);
  addM(vm, new THREE.BoxGeometry(1.18, 2.04, 0.82), mats.steelLight, [0, 1.02, 0]);
  addM(vm, new THREE.PlaneGeometry(1.10, 1.96), mats.vendingFace, [0, 1.02, 0.42], [0, 0, 0], false);
  const vmGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), mats.warmGlow);
  vmGlow.rotation.x = -Math.PI / 2; vmGlow.position.set(0, 0.015, 1.25);
  tougePropsGroup.add(vm, vmGlow);

  // Illuminated Retro Japanese Gas Station Forecourt Island outside the open bay door!
  const gasIsland = new THREE.Group();
  gasIsland.position.set(0.4, -0.02, -13.5);
  tougePropsGroup.add(gasIsland);
  // Canopy pillars + overhead glowing neon fascia
  [-4.2, 4.2].forEach((px) => addM(gasIsland, new THREE.BoxGeometry(0.48, 4.6, 0.48), mats.steelLight, [px, 2.3, 0]));
  addM(gasIsland, new THREE.BoxGeometry(11.4, 0.85, 4.6), mats.chestRed, [0, 4.95, 0]);
  addM(gasIsland, new THREE.BoxGeometry(11.5, 0.16, 4.68), mats.ledStrip, [0, 4.58, 0], [0, 0, 0], false);
  // Concrete island curb + Twin Glowing Retro High-Octane Fuel Pumps
  addM(gasIsland, new THREE.BoxGeometry(6.8, 0.18, 1.4), mats.steelDark, [0, 0.09, 0]);
  [-1.8, 1.8].forEach((fx) => {
    addM(gasIsland, new THREE.BoxGeometry(0.84, 1.78, 0.56), mats.chestRed, [fx, 1.06, 0]);
    addM(gasIsland, new THREE.PlaneGeometry(0.76, 1.66), mats.fuelPumpFace, [fx, 1.06, 0.29], [0, 0, 0], false);
  });
  const canopyGlow = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mats.warmGlow);
  canopyGlow.rotation.x = -Math.PI / 2; canopyGlow.position.set(0, 0.04, 0);
  gasIsland.add(canopyGlow);

  // -----------------------------------------------------------------------
  // F. PUBLIC GARAGE BAY API (Matches Phase 6 Garage Contract!)
  // -----------------------------------------------------------------------
  let activeTheme = 'wrc';
  let shutterOpenTarget = 1.0; // 1.0 = OPEN, 0.0 = CLOSED
  let shutterOpenCurrent = 1.0;
  let spinEnabled = true;
  let spinSpeed = 0.22;
  let dynoPhase = 0;

  // Apply initial open shutter position
  shutterDoor.position.y = 1.70 + shutterOpenCurrent * 3.10;
  shutterDoor.scale.y = Math.max(0.08, 1.0 - shutterOpenCurrent * 0.90);

  function setTheme(theme) {
    activeTheme = theme;
    const isTouge = theme === 'touge';

    mats.floor.map = isTouge ? tex.tougeFloorTex : tex.wrcFloorTex;
    mats.floor.roughness = isTouge ? 0.44 : 0.32;
    mats.floor.needsUpdate = true;

    mats.wallBanner.map = isTouge ? tex.tougeWallBannerTex : tex.wrcWallBannerTex;
    mats.wallBanner.emissiveMap = mats.wallBanner.map;
    mats.wallBanner.emissiveIntensity = isTouge ? 0.62 : 0.28;
    mats.wallBanner.needsUpdate = true;

    mats.wallStripe.color.setHex(isTouge ? 0xf59e0b : 0x0ea5e9);
    mats.plinthLed.color.setHex(isTouge ? 0xf59e0b : 0x38bdf8);
    mats.ledStrip.color.setHex(isTouge ? 0xffe4b5 : 0xf8fcff);
    mats.wallConcrete.color.setHex(isTouge ? 0x262c34 : 0x3e4856);
    mats.wallLower.color.setHex(isTouge ? 0x181d24 : 0x242c38);

    wrcExteriorGroup.visible = !isTouge;
    tougePropsGroup.visible = isTouge;
  }

  function update(dt) {
    // Smooth turntable spin
    if (spinEnabled) turntable.rotation.y += spinSpeed * dt;

    // Smooth motorized roller shutter animation
    const diff = shutterOpenTarget - shutterOpenCurrent;
    if (Math.abs(diff) > 0.002) {
      shutterOpenCurrent += diff * Math.min(1, dt * 4.2);
      const openScale = Math.max(0.08, 1.0 - shutterOpenCurrent * 0.91);
      shutterDoor.scale.y = openScale;
      shutterDoor.position.y = 3.40 - (3.40 * openScale) * 0.5;
      shutterDrum.rotation.x += diff * 0.25;
    }

    // Refresh animated ECU dyno screen at ~15 Hz
    dynoPhase += dt;
    if (Math.floor(dynoPhase * 15) !== Math.floor((dynoPhase - dt) * 15)) {
      tex.redrawDynoScreen(dynoPhase, activeTheme === 'touge');
    }
  }

  return {
    group,
    turntable,
    carMount,
    setTheme,
    setSpinEnabled(on) { spinEnabled = on; },
    setSpinSpeed(v) { spinSpeed = v; },
    resetRotation() { turntable.rotation.y = 0; },
    setShutterOpen(open) { shutterOpenTarget = open ? 1.0 : 0.0; },
    update
  };
}

function nameGarageParts(bay) {
  bay.group.traverse((obj) => {
    if (obj.isMesh && obj.material === bay.group) return;
  });
  const drum = bay.group.children.find((obj) => obj.isMesh && obj.geometry?.type === 'CylinderGeometry' && Math.abs(obj.position.y - 3.58) < 0.01);
  const door = bay.group.children.find((obj) => obj.isMesh && obj.geometry?.type === 'BoxGeometry' && Math.abs((obj.geometry.parameters?.width || 0) - 5.36) < 0.01);
  if (drum) drum.name = 'shutterDrum';
  if (door) door.name = 'shutterDoor';
  bay.group.children.forEach((child) => {
    if (!child.isGroup || child.name) return;
    if (child.children.some((g) => g.position?.z < -10)) child.name = 'wrcExteriorGroup';
    else if (child.visible === false) child.name = 'tougePropsGroup';
  });
  bay.group.traverse((obj) => {
    if (obj.isMesh && obj.material?.map?.image?.width === 512 && obj.material.map.image.height === 320) obj.name = 'ecuDynoScreen';
  });
}

function mergeGarageStatic(bay) {
  const skip = [];
  bay.group.traverse((obj) => {
    if (['GarageTurntable', 'TurntableBase', 'shutterDoor', 'shutterDrum', 'wrcExteriorGroup', 'tougePropsGroup', 'ecuDynoScreen', 'CarMount_Y0'].includes(obj.name)) {
      skip.push(obj);
    }
  });
  const parents = skip.map((obj) => obj.parent);
  skip.forEach((obj) => obj.parent?.remove(obj));
  mergeGroupByMaterial(bay.group);
  skip.forEach((obj, i) => parents[i]?.add(obj));
  const exterior = bay.group.getObjectByName('wrcExteriorGroup');
  const touge = bay.group.getObjectByName('tougePropsGroup');
  if (exterior) mergeGroupByMaterial(exterior);
  if (touge) mergeGroupByMaterial(touge);
  mergeGroupByMaterial(bay.turntable);
  collapseUnmappedGarage(bay.group);
  mergeBasicGarage(bay.group);
}

function mergeBasicGarage(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map();
  root.traverse((obj) => {
    if (!obj.isMesh || obj.name === 'ecuDynoScreen' || !obj.material?.isMeshBasicMaterial || Array.isArray(obj.material)) return;
    const key = obj.material.uuid;
    if (!buckets.has(key)) buckets.set(key, { mat: obj.material, geos: [], meshes: [] });
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (!geo.getAttribute('uv')) {
      const count = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    geo.applyMatrix4(obj.matrixWorld);
    buckets.get(key).geos.push(geo);
    buckets.get(key).meshes.push(obj);
  });
  buckets.forEach(({ mat, geos, meshes }) => {
    if (geos.length < 2) {
      geos.forEach((geo) => geo.dispose());
      return;
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((geo) => geo.dispose());
    if (!merged) return;
    meshes.forEach((mesh) => {
      mesh.parent?.remove(mesh);
      mesh.geometry?.dispose();
    });
    const mesh = new THREE.Mesh(merged, mat);
    mesh.name = 'garageMergedBasic';
    root.add(mesh);
  });
}

function collapseUnmappedGarage(root) {
  root.updateMatrixWorld(true);
  const themeHex = new Set([0x3e4856, 0x242c38, 0x0ea5e9, 0x38bdf8, 0xf8fcff]);
  const geos = [];
  const doomed = [];
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || Array.isArray(obj.material)) return;
    if (['ecuDynoScreen', 'shutterDoor', 'shutterDrum', 'garageCar'].includes(obj.name)) return;
    const mat = obj.material;
    if (!mat?.isMeshStandardMaterial || mat.map || mat.transparent) return;
    if (themeHex.has(mat.color.getHex())) return;
    let parent = obj.parent;
    while (parent) {
      if (parent.name === 'GarageTurntable' || parent.name === 'CarMount_Y0') return;
      parent = parent.parent;
    }
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const count = geo.getAttribute('position').count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      colors[i * 3] = mat.color.r;
      colors[i * 3 + 1] = mat.color.g;
      colors[i * 3 + 2] = mat.color.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    if (!geo.getAttribute('uv')) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    Object.keys(geo.attributes).forEach((name) => {
      if (!['position', 'normal', 'uv', 'color'].includes(name)) geo.deleteAttribute(name);
    });
    geo.applyMatrix4(obj.matrixWorld);
    geos.push(geo);
    doomed.push(obj);
  });
  if (geos.length < 2) {
    geos.forEach((geo) => geo.dispose());
    return;
  }
  const merged = mergeGeometries(geos, false);
  geos.forEach((geo) => geo.dispose());
  if (!merged) return;
  doomed.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry?.dispose();
  });
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.48, metalness: 0.22 });
  const mesh = new THREE.Mesh(merged, material);
  mesh.name = 'garageVertexStatic';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
}

export function createGarageScene(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b283b);
  scene.fog = new THREE.FogExp2(0x1b283b, 0.012);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(40, RENDER_CONFIG.width / RENDER_CONFIG.height, 0.25, 180);
  camera.position.set(4.65, 2.15, 5.45);

  const hemi = new THREE.HemisphereLight(0xe4f1ff, 0x263042, 1.15);
  const spot = new THREE.SpotLight(0xfffcf5, 62, 22, Math.PI * 0.42, 0.55, 1.2);
  spot.position.set(0.8, 4.15, 1.2);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0004;
  spot.shadow.normalBias = 0.02;
  const key = new THREE.DirectionalLight(0xeef6ff, 1.35);
  key.position.set(5.5, 4.5, 6.5);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.9);
  rim.position.set(-5.5, 3.2, -7.5);
  scene.add(hemi, spot, spot.target, key, rim);

  const bay = buildGarageBay();
  nameGarageParts(bay);
  mergeGarageStatic(bay);
  scene.add(bay.group);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.target.set(0, 0.85, -0.35);
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minDistance = 2.6;
  controls.maxDistance = 14.5;
  controls.enabled = false;

  let theme = 'wrc';
  let spinWanted = true;
  let dragging = false;
  controls.addEventListener('start', () => {
    dragging = true;
    bay.setSpinEnabled(false);
  });
  controls.addEventListener('end', () => {
    dragging = false;
    bay.setSpinEnabled(spinWanted);
  });

  function setTheme(next) {
    theme = next === 'touge' || next === 'midnight' ? 'touge' : 'wrc';
    bay.setTheme(theme);
    const touge = theme === 'touge';
    const bg = touge ? 0x090d18 : 0x1b283b;
    scene.background.setHex(bg);
    scene.fog.color.setHex(bg);
    scene.fog.density = touge ? 0.022 : 0.012;
    hemi.color.setHex(touge ? 0xffd7a8 : 0xe4f1ff);
    hemi.intensity = touge ? 0.72 : 1.15;
    spot.color.setHex(touge ? 0xffdca8 : 0xfffcf5);
    spot.intensity = touge ? 52 : 62;
    key.color.setHex(touge ? 0xffb366 : 0xeef6ff);
    key.intensity = touge ? 1.05 : 1.35;
    rim.color.setHex(touge ? 0xf59e0b : 0x38bdf8);
    rim.intensity = touge ? 1.25 : 0.9;
    scene.environmentIntensity = touge ? 0.58 : 0.9;
  }
  setTheme('wrc');

  function setCar(root) {
    const previous = bay.carMount.getObjectByName('garageCar');
    if (previous) bay.carMount.remove(previous);
    if (!root) return;
    root.name = 'garageCar';
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    bay.carMount.add(root);
  }

  function update(dt) {
    bay.update(dt);
    controls.update();
  }

  function bayDrawEstimate() {
    let draws = 0;
    scene.traverse((obj) => {
      if (!obj.isMesh || obj.name === 'garageCar') return;
      let node = obj;
      while (node) {
        if (!node.visible) return;
        node = node.parent;
      }
      if (obj.parent?.name === 'garageCar') return;
      draws += 1;
    });
    return draws;
  }

  return {
    scene,
    camera,
    controls,
    carMount: bay.carMount,
    setTheme,
    setMood: setTheme,
    getMood: () => theme,
    setShutterOpen: (open) => bay.setShutterOpen(open),
    setSpinEnabled: (on) => {
      spinWanted = !!on;
      if (!dragging) bay.setSpinEnabled(spinWanted);
    },
    getSpinEnabled: () => spinWanted,
    setCar,
    setActive: (on) => { controls.enabled = on; },
    update,
    bayDrawEstimate,
    dispose() {
      disposeObject3D(scene, { disposeTextures: true });
      scene.environment?.dispose?.();
    },
  };
}

export function disposeCarRig(rig) {
  if (!rig?.root) return;
  disposeObject3D(rig.root, { disposeTextures: true });
}
