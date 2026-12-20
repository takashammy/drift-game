import * as THREE from 'three';

function createTougePropMaterials() {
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

  let seed = 8601;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1. Yellow/Black Hazard Pole Stripes (for Convex Hairpin Mirror)
  const hazardPoleTex = makeTex(128, 512, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    for (let y = -w; y < h + w; y += 72) {
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(w, y + 36);
      ctx.lineTo(w, y + 72); ctx.lineTo(0, y + 36);
      ctx.closePath(); ctx.fill();
    }
  }, true);

  // 2. Concrete U-Channel Drainage Gutter + Cast-Iron Storm Grate
  const gutterConcreteTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6f7782';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) {
      const v = 86 + Math.floor(rand() * 44);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 4},0.35)`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
    // Subtle mossy damp waterline stains inside bottom of drainage trench
    const stain = ctx.createLinearGradient(0, 0, w, 0);
    stain.addColorStop(0.0, 'rgba(30, 38, 28, 0.45)');
    stain.addColorStop(0.5, 'rgba(22, 26, 22, 0.58)');
    stain.addColorStop(1.0, 'rgba(30, 38, 28, 0.35)');
    ctx.fillStyle = stain;
    ctx.fillRect(0, 0, w, h);
    // Expansion slab joints every 1m
    ctx.strokeStyle = 'rgba(15, 20, 26, 0.72)';
    ctx.lineWidth = 4;
    for (let y = 0; y < h; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, true);

  const stormGrateTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#181d24';
    ctx.fillRect(0, 0, w, h);
    // Heavy cast-iron grate frame & parallel drainage bars
    ctx.fillStyle = '#5a6472';
    ctx.fillRect(0, 0, w, 18); ctx.fillRect(0, h - 18, w, 18);
    ctx.fillRect(0, 0, 16, h); ctx.fillRect(w - 16, 0, 16, h);
    for (let y = 32; y < h - 20; y += 26) {
      ctx.fillStyle = '#6d7785';
      ctx.fillRect(16, y, w - 32, 11);
      ctx.fillStyle = '#333b45';
      ctx.fillRect(16, y + 11, w - 32, 4);
    }
    // Center longitudinal spine bar
    ctx.fillStyle = '#7c8696';
    ctx.fillRect(w * 0.46, 16, w * 0.08, h - 32);
  });

  // 3. Japanese Mountain Signage Set (4 Authentic Signs!)
  const chevronSignTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.10); ctx.lineTo(w * 0.52, h * 0.10);
    ctx.lineTo(w * 0.86, h * 0.50); ctx.lineTo(w * 0.52, h * 0.90);
    ctx.lineTo(w * 0.18, h * 0.90); ctx.lineTo(w * 0.50, h * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // Yellow Diamond Hairpin Warning Sign (つづら折りあり)
  const hairpinDiamondTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    // Rotated 45° icon inside diamond square (mesh will be rotated 45°)
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 4);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-26, 70);
    ctx.lineTo(-26, 26);
    ctx.lineTo(28, -4);
    ctx.lineTo(-22, -34);
    ctx.lineTo(18, -68);
    ctx.stroke();
    // Arrowhead
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(34, -84); ctx.lineTo(2, -78); ctx.lineTo(26, -50);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  });

  // Red-Ringed Japanese 40 km/h Speed Limit Sign
  const speed40Tex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 102, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.font = '900 112px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('40', w / 2, h / 2 + 6);
  });

  // Japanese "減速 / 急カーブ" Mountain Warning Sub-Board
  const mountainWarnTex = makeTex(256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(20, 22, w - 40, 88);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('減 速', w / 2, 68);
    ctx.fillStyle = '#111827';
    ctx.font = '900 42px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillText('急カーブ', w / 2, 178);
    ctx.fillText('落石注意', w / 2, 248);
    ctx.font = '800 30px Inter, sans-serif';
    ctx.fillText('HAIRPIN AHEAD', w / 2, 326);
  });

  // Mirror Sub-Plaque "注意"
  const mirrorSubTex = makeTex(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#111827';
    ctx.font = '900 50px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('注  意', w / 2, h / 2 + 2);
  });

  // 4. Japanese Concrete Waffle/Crib Retaining Wall (法面保護工) + Mossy Rock Fill
  const cribWallTex = makeTex(512, 512, (ctx, w, h) => {
    // Dark damp mossy basalt rock behind concrete lattice
    ctx.fillStyle = '#2d352e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) {
      const g = 34 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgb(${g},${g + 8},${g - 2})`;
      ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 5, 4 + rand() * 5);
    }
    // Iconic reinforced-concrete grid lattice beams
    ctx.strokeStyle = '#7e868f';
    ctx.lineWidth = 34;
    const step = 128;
    for (let i = 0; i <= w; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    // Inner dark shadow bevel inside each concrete pocket
    ctx.strokeStyle = 'rgba(12, 16, 20, 0.65)';
    ctx.lineWidth = 8;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.strokeRect(x + 21, y + 21, step - 42, step - 42);
      }
    }
    // Subtle moss drip streaks down concrete beams
    ctx.fillStyle = 'rgba(28, 48, 28, 0.34)';
    for (let i = 0; i < 40; i++) {
      ctx.fillRect(rand() * w, rand() * h, 10 + rand() * 14, 34 + rand() * 68);
    }
  }, true);

  // Rockslide Steel Catch-Fence Wire Netting (Alpha-Masked!)
  const rockNetTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.78)';
    ctx.lineWidth = 4;
    const step = 28;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
    }
    // Horizontal tension steel cables
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.92)';
    ctx.lineWidth = 5;
    [0.12, 0.50, 0.88].forEach((fy) => {
      ctx.beginPath(); ctx.moveTo(0, h * fy); ctx.lineTo(w, h * fy); ctx.stroke();
    });
  }, true);

  // 5. Glowing Japanese Vending Machines (Hot Coffee & Cold Drinks)
  const makeVendingTex = (headerHex, brandText, accentCol) => makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e5e9f0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = headerHex;
    ctx.fillRect(0, 0, w, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(brandText, w / 2, 38);
    // Illuminated drink showcase window
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(14, 86, w - 28, 226);
    const palette = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#0ea5e9', '#111827', '#f59e0b'];
    for (let r = 0; r < 3; r++) {
      const ry = 102 + r * 68;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(18, ry + 50, w - 36, 8);
      for (let c = 0; c < 7; c++) {
        ctx.fillStyle = palette[(r * 7 + c) % palette.length];
        ctx.fillRect(24 + c * 30, ry + 10, 20, 38);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(26 + c * 30, ry + 18, 16, 6);
      }
    }
    // Cold (blue) & Hot (red) push-button strips
    ctx.fillStyle = '#2563eb'; ctx.fillRect(18, 324, w * 0.50, 18);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(w * 0.54, 324, w * 0.38, 18);
    // Coin mech + lit bill slot
    ctx.fillStyle = '#334155'; ctx.fillRect(w - 64, 356, 44, 58);
    ctx.fillStyle = accentCol; ctx.fillRect(w - 54, 364, 24, 10);
    // Lower pickup chute
    ctx.fillStyle = '#1e293b'; ctx.fillRect(24, 424, w - 48, 66);
  });

  // 6. Soft Radial Sodium Glow Pool & Halo Texture
  const glowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.00, 'rgba(255, 228, 160, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 174, 62, 0.58)');
    g.addColorStop(0.65, 'rgba(245, 128, 28, 0.16)');
    g.addColorStop(1.00, 'rgba(245, 120, 20, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // 7. Distant Valley City Skyline Billboard Strip (ultra-cheap 2-tri backdrop!)
  const valleyCityTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Warm distant urban haze gradient rising from valley floor
    const haze = ctx.createLinearGradient(0, h, 0, h * 0.12);
    haze.addColorStop(0.0, 'rgba(255, 168, 68, 0.42)');
    haze.addColorStop(0.4, 'rgba(245, 140, 56, 0.14)');
    haze.addColorStop(1.0, 'rgba(15, 23, 42, 0.0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);

    // Twinkling road grids & scattered city lights
    const cols = ['#ffcf70', '#ffaa3b', '#fff4d4', '#93c5fd', '#fb923c', '#f87171'];
    for (let i = 0; i < 950; i++) {
      const x = rand() * w;
      const y = h * (0.28 + Math.pow(rand(), 0.72) * 0.70);
      const r = 1.0 + rand() * 2.6;
      ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
      ctx.globalAlpha = 0.35 + rand() * 0.65;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // Crisp distant highway light ribbons
    ctx.globalAlpha = 0.85;
    for (let r = 0; r < 3; r++) {
      const baseY = h * (0.58 + r * 0.14);
      for (let x = 20; x < w - 20; x += 22) {
        ctx.fillStyle = r === 1 ? '#fde68a' : '#ffaa3b';
        ctx.beginPath();
        ctx.arc(x, baseY + Math.sin(x * 0.012 + r) * 14, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1.0;
  });

  // 8. Asphalt Diorama Strip Texture
  const asphaltTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#242931'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const v = 24 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.48)`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
    ctx.fillStyle = 'rgba(235, 240, 248, 0.78)';
    ctx.fillRect(w * 0.04, 0, w * 0.02, h);
    ctx.fillRect(w * 0.94, 0, w * 0.02, h);
    ctx.fillStyle = 'rgba(245, 178, 28, 0.92)';
    ctx.fillRect(w * 0.486, 0, w * 0.028, h);
  }, true);

  return {
    galvSteel: new THREE.MeshStandardMaterial({ color: 0xc2ccd6, metalness: 0.74, roughness: 0.34 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x363f4b, metalness: 0.56, roughness: 0.48 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0x89919b, roughness: 0.88, metalness: 0.05 }),
    gutterConcrete: new THREE.MeshStandardMaterial({ map: gutterConcreteTex, roughness: 0.88, metalness: 0.06 }),
    stormGrate: new THREE.MeshStandardMaterial({ map: stormGrateTex, roughness: 0.58, metalness: 0.62 }),
    hazardPole: new THREE.MeshStandardMaterial({ map: hazardPoleTex, roughness: 0.45, metalness: 0.25 }),
    orangeHood: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.14 }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.06 }),
    mirrorSub: new THREE.MeshStandardMaterial({ map: mirrorSubTex, roughness: 0.35 }),
    reflectorRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2222, emissiveIntensity: 1.8, roughness: 0.2 }),
    reflectorWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xffffff, emissiveIntensity: 1.4, roughness: 0.2 }),
    sodiumBulb: new THREE.MeshBasicMaterial({ color: 0xffd57e }),
    sodiumHalo: new THREE.MeshBasicMaterial({
      map: glowTex, color: 0xffb347, transparent: true, opacity: 0.72,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }),
    sodiumPool: new THREE.MeshBasicMaterial({
      map: glowTex, color: 0xffaa3b, transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    chevronSign: new THREE.MeshStandardMaterial({ map: chevronSignTex, emissive: 0x7a5c08, emissiveMap: chevronSignTex, emissiveIntensity: 0.42, roughness: 0.38 }),
    hairpinSign: new THREE.MeshStandardMaterial({ map: hairpinDiamondTex, emissive: 0x6e4b06, emissiveMap: hairpinDiamondTex, emissiveIntensity: 0.38, roughness: 0.38 }),
    speed40Sign: new THREE.MeshStandardMaterial({ map: speed40Tex, transparent: true, alphaTest: 0.2, emissive: 0x444444, emissiveMap: speed40Tex, emissiveIntensity: 0.28, roughness: 0.35 }),
    warnSign: new THREE.MeshStandardMaterial({ map: mountainWarnTex, emissive: 0x6e5408, emissiveMap: mountainWarnTex, emissiveIntensity: 0.35, roughness: 0.40 }),
    cribWall: new THREE.MeshStandardMaterial({ map: cribWallTex, roughness: 0.92, metalness: 0.04 }),
    rockNet: new THREE.MeshStandardMaterial({ map: rockNetTex, transparent: true, alphaTest: 0.15, roughness: 0.55, metalness: 0.65, side: THREE.DoubleSide }),
    vendingRed: new THREE.MeshStandardMaterial({ map: makeVendingTex('#b91c1c', 'HOT COFFEE', '#ef4444'), emissive: 0xffffff, emissiveMap: makeVendingTex('#b91c1c', 'HOT COFFEE', '#ef4444'), emissiveIntensity: 0.95, roughness: 0.25 }),
    vendingBlue: new THREE.MeshStandardMaterial({ map: makeVendingTex('#1d4ed8', 'COLD DRINK', '#38bdf8'), emissive: 0xffffff, emissiveMap: makeVendingTex('#1d4ed8', 'COLD DRINK', '#38bdf8'), emissiveIntensity: 0.95, roughness: 0.25 }),
    woodTimber: new THREE.MeshStandardMaterial({ color: 0x6e4f35, roughness: 0.88, metalness: 0.04 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x3f2d20, roughness: 0.96 }),
    cedar1: new THREE.MeshStandardMaterial({ color: 0x1a3824, roughness: 0.88, flatShading: true }),
    cedar2: new THREE.MeshStandardMaterial({ color: 0x24472e, roughness: 0.88, flatShading: true }),
    cedar3: new THREE.MeshStandardMaterial({ color: 0x1a3531, roughness: 0.88, flatShading: true }),
    valleyBillboard: new THREE.MeshBasicMaterial({
      map: valleyCityTex, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }),
    asphalt: new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.80, metalness: 0.06 })
  };
}

// Helper: count triangles inside any THREE.Object3D
function countTris(obj) {
  let t = 0;
  obj.traverse((o) => {
    if (o.isMesh && o.geometry) {
      const g = o.geometry;
      t += g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
    }
  });
  return Math.round(t);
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
// 2. MODULAR PROP BUILDERS (1.0u = 1.0m, Y = 0 GROUND PIVOT, +Z FRONT)
// =========================================================================

// PROP 1: Galvanized W-Beam Guardrail (4.0m modular segment + end flare + posts + delineators)
function buildGuardrailModule(mats, includeEndTerminal = true) {
  const grp = new THREE.Group();
  grp.name = 'Prop_WBeamGuardrail_4m';

  // True extruded 3D corrugated W-beam rail running along X (-2.0m to +2.0m)
  const wShape = new THREE.Shape();
  wShape.moveTo(0.00, 0.44);
  wShape.lineTo(0.075, 0.50);
  wShape.lineTo(0.015, 0.595);
  wShape.lineTo(0.075, 0.69);
  wShape.lineTo(0.00, 0.75);
  wShape.lineTo(-0.022, 0.75);
  wShape.lineTo(0.050, 0.69);
  wShape.lineTo(-0.008, 0.595);
  wShape.lineTo(0.050, 0.50);
  wShape.lineTo(-0.022, 0.44);
  wShape.closePath();

  const beamGeo = new THREE.ExtrudeGeometry(wShape, { depth: 4.0, bevelEnabled: false });
  beamGeo.rotateY(Math.PI / 2);
  beamGeo.translate(-2.0, 0, 0);
  addM(grp, beamGeo, mats.galvSteel);

  // Steel posts & spacer blockouts every 2.0m (-1.85m, 0m, +1.85m)
  [-1.85, 0.0, 1.85].forEach((px, idx) => {
    addM(grp, new THREE.CylinderGeometry(0.055, 0.058, 0.84, 8), mats.darkSteel, [px, 0.42, -0.10]);
    addM(grp, new THREE.BoxGeometry(0.09, 0.24, 0.08), mats.darkSteel, [px, 0.595, -0.04]);
    // Retro-reflective red/white delineator stud mounted on top of alternating posts
    if (idx !== 1) {
      addM(grp, new THREE.CylinderGeometry(0.028, 0.028, 0.14, 8), mats.darkSteel, [px, 0.90, -0.10]);
      addM(grp, new THREE.BoxGeometry(0.085, 0.095, 0.045), idx === 0 ? mats.reflectorRed : mats.reflectorWhite, [px, 0.95, -0.07], [0, 0, 0], false);
    }
  });

  // Classic Japanese rounded fishtail end terminal cap on +X end
  if (includeEndTerminal) {
    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.31, 12, 1, false, 0, Math.PI), mats.galvSteel);
    endCap.position.set(2.0, 0.595, -0.075);
    endCap.rotation.y = Math.PI * 0.5;
    endCap.castShadow = true;
    grp.add(endCap);
  }
  return grp;
}

// PROP 2: Orange Convex Hairpin Mirror (hazard-striped pole + orange hood + reflective dome)
function buildConvexMirror(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_OrangeConvexMirror';

  // Concrete foundation collar + yellow/black striped tubular steel pole (3.55m tall)
  addM(grp, new THREE.CylinderGeometry(0.14, 0.18, 0.24, 10), mats.concrete, [0, 0.12, 0]);
  addM(grp, new THREE.CylinderGeometry(0.052, 0.058, 3.50, 10), mats.hazardPole, [0, 1.85, 0]);
  addM(grp, new THREE.CylinderGeometry(0.062, 0.062, 0.05, 10), mats.darkSteel, [0, 3.60, 0]);

  // Horizontal clamp bracket + yellow "注意" sub-plaque
  addM(grp, new THREE.BoxGeometry(0.10, 0.09, 0.24), mats.darkSteel, [0, 3.12, 0.12]);
  addM(grp, new THREE.BoxGeometry(0.54, 0.21, 0.024), mats.mirrorSub, [0, 2.38, 0.07]);

  // Orange circular housing + overhanging rain hood + convex chrome-glass dome
  const head = new THREE.Group();
  head.position.set(0, 3.12, 0.22);
  head.rotation.x = 0.09; // Tilted slightly downward toward approaching drivers!
  grp.add(head);

  const backDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.10, 20), mats.orangeHood);
  backDisc.rotation.x = Math.PI / 2;
  backDisc.castShadow = true;
  head.add(backDisc);

  const orangeRim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.036, 10, 24), mats.orangeHood);
  orangeRim.position.z = 0.04;
  head.add(orangeRim);

  // Curved orange rain visor hood arching cleanly over the top 160°
  const hoodGeo = new THREE.CylinderGeometry(0.485, 0.485, 0.22, 18, 1, true, -Math.PI * 0.44, Math.PI * 0.88);
  hoodGeo.rotateZ(Math.PI / 2);
  hoodGeo.rotateY(Math.PI / 2);
  const hood = new THREE.Mesh(hoodGeo, mats.orangeHood);
  hood.position.set(0, 0, 0.11);
  hood.material = mats.orangeHood.clone();
  hood.material.side = THREE.DoubleSide;
  head.add(hood);

  // True convex reflective dome mirror face
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.64, 20, 14, 0, Math.PI * 2, 0, 0.72), mats.mirrorGlass);
  dome.rotation.x = Math.PI / 2;
  dome.position.z = -0.44;
  head.add(dome);

  return grp;
}

// PROP 3: Concrete Roadside Drainage Gutter (4.0m U-Channel + Storm Grate + Lid Blocks)
function buildDrainageGutter(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_ConcreteDrainageGutter_4m';

  // Extruded 3D U-channel concrete trench (1.15m wide inner channel, 0.16m deep walls, 4.0m long along X)
  const uShape = new THREE.Shape();
  uShape.moveTo(-0.74, 0.00);
  uShape.lineTo( 0.74, 0.00);
  uShape.lineTo( 0.74, 0.26); // Outer mountain-side curb wall
  uShape.lineTo( 0.56, 0.26);
  uShape.lineTo( 0.56, 0.08); // Trench floor
  uShape.lineTo(-0.56, 0.08);
  uShape.lineTo(-0.56, 0.19); // Road-edge concrete lip (drop-in edge for Gutter-Hook!)
  uShape.lineTo(-0.74, 0.19);
  uShape.closePath();

  const uGeo = new THREE.ExtrudeGeometry(uShape, { depth: 4.0, bevelEnabled: false });
  uGeo.rotateY(Math.PI / 2);
  uGeo.translate(-2.0, 0, 0);
  addM(grp, uGeo, mats.gutterConcrete);

  // Flush cast-iron storm grate seated across the right half (x = +0.8..+1.8m)
  addM(grp, new THREE.BoxGeometry(1.10, 0.036, 1.10), mats.stormGrate, [1.20, 0.178, 0.0], [0, 0, 0], false);

  // Two removable concrete slab lids on the far left (-1.70m..-0.90m) showing open gutter-hook trench in center!
  [-1.70, -1.16].forEach((lx) => {
    addM(grp, new THREE.BoxGeometry(0.50, 0.042, 1.12), mats.concrete, [lx, 0.180, 0.0]);
  });

  return grp;
}

// PROP 4: Sodium-Vapor Mountain Streetlamp (Curved pole + cobra head + warm amber glow & road pool)
function buildSodiumStreetlamp(mats, includePool = true) {
  const grp = new THREE.Group();
  grp.name = 'Prop_SodiumStreetlamp';

  // Concrete base + tapered steel mast (7.6m tall)
  addM(grp, new THREE.CylinderGeometry(0.18, 0.22, 0.32, 8), mats.concrete, [0, 0.16, 0]);
  addM(grp, new THREE.CylinderGeometry(0.075, 0.125, 6.2, 8), mats.darkSteel, [0, 3.25, 0]);

  // Swept curved steel cantilever arm reaching +2.3m out over the asphalt lane (+Z)
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 6.25, 0.0),
    new THREE.Vector3(0, 7.15, 0.45),
    new THREE.Vector3(0, 7.65, 1.40),
    new THREE.Vector3(0, 7.75, 2.35)
  ]);
  addM(grp, new THREE.TubeGeometry(armCurve, 12, 0.058, 7, false), mats.darkSteel);

  // Cobra-head aluminum luminaire housing + glowing amber sodium diffuser lens
  addM(grp, new THREE.BoxGeometry(0.38, 0.15, 0.78), mats.galvSteel, [0, 7.75, 2.48], [-0.08, 0, 0]);
  const bulb = addM(grp, new THREE.BoxGeometry(0.30, 0.05, 0.62), mats.sodiumBulb, [0, 7.66, 2.50], [-0.08, 0, 0], false);
  bulb.userData.isEmissiveLamp = true;

  // Soft volumetric night halo around luminaire
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), mats.sodiumHalo);
  halo.position.set(0, 7.52, 2.50);
  halo.userData.isNightGlow = true;
  halo.userData.billboard = true;
  grp.add(halo);

  // Zero-cost ground light-pool decal cast beneath the lamp
  if (includePool) {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 11.0), mats.sodiumPool);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.025, 2.50);
    pool.userData.isNightGlow = true;
    grp.add(pool);
  }

  return grp;
}

// PROP 5: Japanese Mountain Signage Set (Chevron + Diamond Hairpin + 40 km/h + 減速 Warning)
function buildJapaneseSignSet(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_JapaneseSignageSet';

  // 1. Yellow/Black Corner Chevron Arrow Board (x = -1.65)
  const chev = new THREE.Group();
  chev.position.set(-1.65, 0, 0);
  addM(chev, new THREE.CylinderGeometry(0.036, 0.042, 1.75, 8), mats.darkSteel, [0, 0.875, -0.04]);
  addM(chev, new THREE.BoxGeometry(0.86, 0.68, 0.045), mats.chevronSign, [0, 1.56, 0.0]);
  grp.add(chev);

  // 2. Yellow Diamond Hairpin Warning Sign (x = -0.55)
  const diam = new THREE.Group();
  diam.position.set(-0.55, 0, 0);
  addM(diam, new THREE.CylinderGeometry(0.036, 0.042, 2.55, 8), mats.darkSteel, [0, 1.275, -0.04]);
  addM(diam, new THREE.BoxGeometry(0.68, 0.68, 0.036), mats.hairpinSign, [0, 2.48, 0.0], [0, 0, Math.PI / 4]);
  grp.add(diam);

  // 3. Red-Rimmed 40 km/h Speed Limit Sign (x = +0.55)
  const spd = new THREE.Group();
  spd.position.set(0.55, 0, 0);
  addM(spd, new THREE.CylinderGeometry(0.036, 0.042, 2.55, 8), mats.darkSteel, [0, 1.275, -0.04]);
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.032, 20), [mats.darkSteel, mats.speed40Sign, mats.darkSteel]);
  disk.rotation.x = Math.PI / 2;
  disk.rotation.y = Math.PI / 2;
  disk.position.set(0, 2.48, 0.0);
  disk.castShadow = true;
  spd.add(disk);
  grp.add(spd);

  // 4. "減速 / 急カーブ / 落石注意" Mountain Warning Board (x = +1.65)
  const warn = new THREE.Group();
  warn.position.set(1.65, 0, 0);
  [-0.24, 0.24].forEach((px) => addM(warn, new THREE.CylinderGeometry(0.032, 0.036, 2.15, 8), mats.darkSteel, [px, 1.075, -0.04]));
  addM(warn, new THREE.BoxGeometry(0.74, 1.12, 0.042), mats.warnSign, [0, 1.68, 0.0]);
  grp.add(warn);

  return grp;
}

// PROP 6: Cliffside Concrete Waffle Retaining Wall & Steel Rockslide Catch Fence (6.0m module)
function buildRetainingWall(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_CliffRetainingWall_6m';

  // Sloped reinforced-concrete waffle/crib wall (6.0m wide x 3.8m high, pitched back at 18°)
  const wallShape = new THREE.Shape();
  wallShape.moveTo(0.0, 0.0);
  wallShape.lineTo(1.85, 0.0);
  wallShape.lineTo(1.85, 3.8);
  wallShape.lineTo(1.15, 3.8);
  wallShape.closePath();

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 6.0, bevelEnabled: false });
  wallGeo.rotateY(-Math.PI / 2);
  wallGeo.translate(3.0, 0, 0.60);
  addM(grp, wallGeo, mats.cribWall);

  // Concrete top coping ledge beam
  addM(grp, new THREE.BoxGeometry(6.04, 0.24, 0.85), mats.concrete, [0, 3.82, -0.82]);

  // Galvanized steel H-beam rockslide fence posts & alpha-masked steel catch netting on crest
  [-2.8, -0.95, 0.95, 2.8].forEach((px) => {
    addM(grp, new THREE.BoxGeometry(0.11, 2.05, 0.11), mats.darkSteel, [px, 4.88, -0.58], [0.12, 0, 0]);
    // Rear diagonal tension strut
    addM(grp, new THREE.CylinderGeometry(0.035, 0.035, 1.85, 6), mats.darkSteel, [px, 4.55, -1.08], [0.55, 0, 0]);
  });

  const netMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.65, 1.85), mats.rockNet);
  netMesh.position.set(0, 4.88, -0.51);
  netMesh.rotation.x = 0.12;
  grp.add(netMesh);

  return grp;
}

// PROP 7: Touge Start-Area Landmark (Water Tower + Twin Glowing Vending Machines + Corrugated Shelter)
function buildStartAreaLandmark(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_TougeStartLandmark';

  // Concrete service apron pad
  addM(grp, new THREE.BoxGeometry(9.6, 0.14, 5.6), mats.concrete, [0, 0.07, 0]);

  // 1. Iconic Mt. Haruna / Yaseone Elevated Concrete Water Tower (Left side x = -2.2)
  const tower = new THREE.Group();
  tower.position.set(-2.2, 0.14, -0.4);
  grp.add(tower);

  addM(tower, new THREE.CylinderGeometry(1.75, 2.05, 0.9, 8), mats.concrete, [0, 0.45, 0]);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    addM(tower, new THREE.CylinderGeometry(0.18, 0.25, 5.4, 8), mats.concrete, [Math.cos(a) * 1.1, 3.2, Math.sin(a) * 1.1]);
  }
  // Mid-height cross-bracing collar + center riser pipe
  addM(tower, new THREE.CylinderGeometry(0.26, 0.30, 5.6, 10), mats.darkSteel, [0, 3.2, 0]);
  addM(tower, new THREE.TorusGeometry(1.12, 0.09, 6, 16), mats.concrete, [0, 3.3, 0], [Math.PI / 2, 0, 0]);
  // Elevated cylindrical tank + conical steel cap + red aviation warning beacon
  addM(tower, new THREE.CylinderGeometry(1.95, 1.95, 2.85, 18), mats.concrete, [0, 7.15, 0]);
  addM(tower, new THREE.ConeGeometry(2.10, 0.95, 18), mats.darkSteel, [0, 9.05, 0]);
  addM(tower, new THREE.SphereGeometry(0.14, 10, 8), mats.reflectorRed, [0, 9.60, 0], [0, 0, 0], false);

  // 2. Roadside Corrugated Tin Shelter + Twin Glowing Japanese Vending Machines (Right side x = +2.3)
  const shelter = new THREE.Group();
  shelter.position.set(2.3, 0.14, 0.3);
  grp.add(shelter);

  // Steel shelter frame & sloped roof
  addM(shelter, new THREE.BoxGeometry(3.8, 0.14, 2.35), mats.darkSteel, [0, 2.72, 0.15], [0.10, 0, 0]);
  [[-1.75, -0.82], [1.75, -0.82], [-1.75, 0.95], [1.75, 0.95]].forEach(([px, pz]) => {
    addM(shelter, new THREE.BoxGeometry(0.11, 2.68, 0.11), mats.darkSteel, [px, 1.34, pz]);
  });
  // Timber back privacy wall behind machines
  addM(shelter, new THREE.BoxGeometry(3.55, 2.45, 0.08), mats.woodTimber, [0, 1.28, -0.80]);

  // Twin glowing vending machines (Hot Coffee & Cold Drink)
  [{ x: -0.78, mat: mats.vendingRed }, { x: 0.78, mat: mats.vendingBlue }].forEach(({ x, mat }) => {
    addM(shelter, new THREE.BoxGeometry(1.26, 2.02, 0.86), mats.galvSteel, [x, 1.01, -0.18]);
    const face = addM(shelter, new THREE.PlaneGeometry(1.18, 1.94), mat, [x, 1.01, 0.26], [0, 0, 0], false);
    face.userData.isVendingFace = true;
  });

  // Soft warm glow pool spilled onto asphalt in front of glowing vending machines
  const vmPool = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.4), mats.sodiumPool);
  vmPool.rotation.x = -Math.PI / 2;
  vmPool.position.set(0, 0.04, 1.55);
  vmPool.userData.isNightGlow = true;
  shelter.add(vmPool);

  return grp;
}

// PROP 8: Layered Sugi Cedar Trio (3 Low-Poly Variants <= 90 tris each) & Distant Valley Skyline Strip
function buildCedarsAndValley(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_SugiCedarsAndValley';

  const makeCedar = (hScale, rScale, foliageMat) => {
    const t = new THREE.Group();
    addM(t, new THREE.CylinderGeometry(0.18 * rScale, 0.34 * rScale, 2.8 * hScale, 6), mats.bark, [0, 1.4 * hScale, 0]);
    addM(t, new THREE.ConeGeometry(2.1 * rScale, 4.0 * hScale, 7), foliageMat, [0, 4.0 * hScale, 0]);
    addM(t, new THREE.ConeGeometry(1.6 * rScale, 3.6 * hScale, 7), foliageMat, [0, 6.2 * hScale, 0]);
    addM(t, new THREE.ConeGeometry(1.0 * rScale, 3.0 * hScale, 7), foliageMat, [0, 8.2 * hScale, 0]);
    return t;
  };

  const t1 = makeCedar(0.85, 0.90, mats.cedar1); t1.position.set(-3.2, 0, 0.4); grp.add(t1);
  const t2 = makeCedar(1.15, 1.05, mats.cedar2); t2.position.set( 0.0, 0, -0.5); grp.add(t2);
  const t3 = makeCedar(1.00, 0.92, mats.cedar3); t3.position.set( 3.1, 0, 0.6); grp.add(t3);

  // Curved Distant Valley City Lights Backdrop Strip (just 16 tris = ultra-cheap!)
  const segs = 8;
  const arcGeo = new THREE.CylinderGeometry(7.2, 7.2, 2.8, segs, 1, true, Math.PI * 0.72, Math.PI * 0.56);
  const valleyMesh = new THREE.Mesh(arcGeo, mats.valleyBillboard);
  valleyMesh.position.set(0, 1.5, 2.8);
  valleyMesh.userData.isNightGlow = true;
  grp.add(valleyMesh);

  return grp;
}

export { createTougePropMaterials };
export { buildGuardrailModule };
export { buildConvexMirror };
export { buildDrainageGutter };
export { buildSodiumStreetlamp };
export { buildJapaneseSignSet };
export { buildRetainingWall };
export { buildStartAreaLandmark };
export { buildCedarsAndValley };
