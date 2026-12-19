import * as THREE from 'three';

function createWrcPropMaterials() {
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

  let seed = 1995;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1. Nordic Silver Birch Bark (papery off-white with dark horizontal lenticel bands)
  const birchBarkTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ece9e2';
    ctx.fillRect(0, 0, w, h);
    // Subtle vertical warm grey paper grain
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = `rgba(180, 174, 162, ${0.12 + rand() * 0.16})`;
      ctx.fillRect(x, 0, 3, h);
    }
    // Horizontal dark charcoal lenticel striations
    for (let i = 0; i < 95; i++) {
      const y = rand() * h;
      const x = rand() * w;
      const lw = 18 + rand() * 54;
      const lh = 2 + rand() * 5;
      ctx.fillStyle = rand() > 0.35 ? '#26272b' : '#57534e';
      ctx.fillRect(x, y, lw, lh);
    }
    // Dark fissured rough bark near root collar (bottom 22%)
    const baseGrad = ctx.createLinearGradient(0, h * 0.76, 0, h);
    baseGrad.addColorStop(0.0, 'rgba(38, 35, 32, 0.0)');
    baseGrad.addColorStop(1.0, 'rgba(34, 30, 26, 0.92)');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
  }, true);

  // 2. High-Visibility Red & White WRC Spectator Hazard Tape
  const wrcTapeTex = makeTex(512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dc2626';
    for (let x = -h; x < w + h; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 32, 0);
      ctx.lineTo(x + 12, h); ctx.lineTo(x - 20, h);
      ctx.closePath(); ctx.fill();
    }
    // Subtle crisp WRC caution band lettering
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.font = '900 18px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RALLY SAFETY ZONE  ·  NO SPECTATORS', w * 0.5, h * 0.52);
  }, true);
  wrcTapeTex.repeat.set(3, 1);

  // 3. Woven Golden Straw Hay Bale with Twin Sisal Baling Twines
  const strawTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d4a64a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const x = rand() * w, y = rand() * h;
      const len = 10 + rand() * 30;
      const ang = (rand() - 0.5) * 0.45;
      const tones = ['#e4be67', '#c28f34', '#9e7023', '#edd182', '#b0802a'];
      ctx.strokeStyle = tones[Math.floor(rand() * tones.length)];
      ctx.lineWidth = 1.4 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    // Twin taut baling twine straps wrapped cleanly around bale
    [w * 0.25, w * 0.75].forEach((tx) => {
      ctx.fillStyle = 'rgba(20, 14, 8, 0.42)';
      ctx.fillRect(tx - 6, 0, 12, h);
      ctx.fillStyle = '#785a32';
      ctx.fillRect(tx - 3, 0, 6, h);
    });
  });

  // 4. Rally Start / Finish Overhead Timing Arch Banner
  const archBannerTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0f2547';
    ctx.fillRect(0, 0, w, h);
    // Checkered motorsport ends
    const sq = 32;
    for (let r = 0; r < h / sq; r++) {
      for (let c = 0; c < 4; c++) {
        const isW = (r + c) % 2 === 0;
        ctx.fillStyle = isW ? '#f8fafc' : '#0f172a';
        ctx.fillRect(c * sq, r * sq, sq, sq);
        ctx.fillRect(w - (c + 1) * sq, r * sq, sq, sq);
      }
    }
    // Bold FIA Rally Orange/Yellow accent stripes
    ctx.fillStyle = '#f97316';
    ctx.fillRect(128, 0, w - 256, 22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(128, h - 22, w - 256, 22);
    // Crisp bold typography
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 76px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WRC  ·  FAFE  SS14', w * 0.5, h * 0.43);
    ctx.fillStyle = '#fde047';
    ctx.font = '800 34px JetBrains Mono, monospace';
    ctx.fillText('FLYING FINISH  ·  TIMING CONTROL', w * 0.5, h * 0.76);
  });

  const archPillarTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0f2547';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, 0, w, 96);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, h - 96, w, 96);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 56px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RALLY WRC', 0, 0);
    ctx.restore();
  });

  // 5. Authentic FIA Stage Boards (100m, 50m, Flying Finish, STOP Control)
  const makeCountdownBoard = (distLabel, bars) => makeTex(256, 384, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 84px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(distLabel, w * 0.5, 90);
    // Diagonal red rally distance countdown bars
    ctx.fillStyle = '#dc2626';
    for (let i = 0; i < bars; i++) {
      const y0 = 175 + i * 70;
      ctx.beginPath();
      ctx.moveTo(26, y0 + 28); ctx.lineTo(w - 26, y0 - 12);
      ctx.lineTo(w - 26, y0 + 20); ctx.lineTo(26, y0 + 60);
      ctx.closePath(); ctx.fill();
    }
  });

  const flyingFinishBoardTex = makeTex(256, 256, (ctx, w, h) => {
    // FIA Official Red-Background Checkered Flying Finish Board!
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    const cx = 42, cy = 42, sq = 34;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#0f172a';
        ctx.fillRect(cx + c * sq, cy + r * sq, sq, sq);
      }
    }
  });

  const stopControlBoardTex = makeTex(256, 256, (ctx, w, h) => {
    // FIA Official Red STOP Time Control Board
    ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 74px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('STOP', w * 0.5, h * 0.44);
    ctx.font = '800 28px JetBrains Mono, monospace';
    ctx.fillText('TIME CONTROL', w * 0.5, h * 0.74);
  });

  // 6. Rally Trackside Sponsor Fence Mesh & Fafe Crest Jump Sign
  const sponsorFenceTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0b3c8c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 900 72px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PIRELLI   ·   SPEEDLINE   ·   WRC', w * 0.5, h * 0.52);
    // Subtle woven mesh grommets & grid overlay
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  });

  const crestSignTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    // Bold Jump / Crest icon silhouette
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(28, 188);
    ctx.quadraticCurveTo(128, 80, 228, 188);
    ctx.lineTo(228, 206); ctx.lineTo(28, 206);
    ctx.closePath(); ctx.fill();
    ctx.font = '900 44px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JUMP', w * 0.5, 76);
  });

  // 7. Warm Portuguese Ochre Gravel Stage Road Texture (for WRC Diorama!)
  const gravelRoadTex = makeTex(512, 512, (ctx, w, h) => {
    // Grassy dusty verges flanking rich terracotta-ochre Fafe gravel
    ctx.fillStyle = '#4e6337';
    ctx.fillRect(0, 0, w, h);
    const roadGrad = ctx.createLinearGradient(0, 0, w, 0);
    roadGrad.addColorStop(0.00, '#5a6b3e');
    roadGrad.addColorStop(0.08, '#9b7449');
    roadGrad.addColorStop(0.16, '#b88852');
    roadGrad.addColorStop(0.50, '#c4945c');
    roadGrad.addColorStop(0.84, '#b88852');
    roadGrad.addColorStop(0.92, '#9b7449');
    roadGrad.addColorStop(1.00, '#5a6b3e');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, 0, w, h);

    // Twin swept darker gravel wheel ruts!
    [0.34, 0.66].forEach((u) => {
      const g = ctx.createLinearGradient(w * (u - 0.10), 0, w * (u + 0.10), 0);
      g.addColorStop(0.0, 'rgba(92, 60, 32, 0.0)');
      g.addColorStop(0.5, 'rgba(84, 52, 26, 0.42)');
      g.addColorStop(1.0, 'rgba(92, 60, 32, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(w * (u - 0.10), 0, w * 0.20, h);
    });

    // Scattered gravel pebbles & dust grain
    for (let i = 0; i < 9000; i++) {
      const x = rand() * w, y = rand() * h;
      const v = rand();
      ctx.fillStyle = v > 0.6 ? 'rgba(235, 206, 162, 0.42)' : v > 0.25 ? 'rgba(110, 74, 42, 0.38)' : 'rgba(65, 48, 32, 0.45)';
      ctx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
    }
  }, true);
  gravelRoadTex.repeat.set(1, 3);

  return {
    woodBark: new THREE.MeshStandardMaterial({ color: 0x4b3625, roughness: 0.95 }),
    woodStake: new THREE.MeshStandardMaterial({ color: 0x8a6441, roughness: 0.90 }),
    birchBark: new THREE.MeshStandardMaterial({ map: birchBarkTex, roughness: 0.86 }),
    pineDark: new THREE.MeshStandardMaterial({ color: 0x204229, roughness: 0.88, flatShading: true }),
    pineMid: new THREE.MeshStandardMaterial({ color: 0x2c5734, roughness: 0.88, flatShading: true }),
    birchLeaf: new THREE.MeshStandardMaterial({ color: 0x678f3e, roughness: 0.84, flatShading: true }),
    birchGold: new THREE.MeshStandardMaterial({ color: 0xb39634, roughness: 0.84, flatShading: true }),
    mossyBoulder: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }),
    dirtBank: new THREE.MeshStandardMaterial({ color: 0x8b6540, roughness: 0.96, flatShading: true }),
    wrcTape: new THREE.MeshStandardMaterial({ map: wrcTapeTex, roughness: 0.45, side: THREE.DoubleSide }),
    strawBale: new THREE.MeshStandardMaterial({ map: strawTex, roughness: 0.94 }),
    tireRed: new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.76 }),
    tireWhite: new THREE.MeshStandardMaterial({ color: 0xe8edf3, roughness: 0.72 }),
    tireBlack: new THREE.MeshStandardMaterial({ color: 0x202328, roughness: 0.88 }),
    archBanner: new THREE.MeshStandardMaterial({ map: archBannerTex, roughness: 0.40 }),
    archPillar: new THREE.MeshStandardMaterial({ map: archPillarTex, roughness: 0.44 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.65, roughness: 0.38 }),
    board100: new THREE.MeshStandardMaterial({ map: makeCountdownBoard('100', 2), roughness: 0.38 }),
    board50: new THREE.MeshStandardMaterial({ map: makeCountdownBoard('50', 1), roughness: 0.38 }),
    boardFinish: new THREE.MeshStandardMaterial({ map: flyingFinishBoardTex, roughness: 0.38 }),
    boardStop: new THREE.MeshStandardMaterial({ map: stopControlBoardTex, roughness: 0.38 }),
    sponsorFence: new THREE.MeshStandardMaterial({ map: sponsorFenceTex, roughness: 0.55, side: THREE.DoubleSide }),
    crestSign: new THREE.MeshStandardMaterial({ map: crestSignTex, roughness: 0.38 }),
    tentBlue: new THREE.MeshStandardMaterial({ color: 0x0b3c8c, roughness: 0.68, side: THREE.DoubleSide }),
    tentRed: new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.68, side: THREE.DoubleSide }),
    tentWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72, side: THREE.DoubleSide }),
    marshalVest: new THREE.MeshStandardMaterial({ color: 0xff6b00, emissive: 0x551e00, emissiveIntensity: 0.35, roughness: 0.55 }),
    flagYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55, side: THREE.DoubleSide }),
    skin: new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.82, flatShading: true }),
    pants: new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.90, flatShading: true }),
    jacketColors: [0xef4444, 0x2563eb, 0xf59e0b, 0x10b981, 0xf8fafc, 0x7c3aed].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78, flatShading: true })
    ),
    gravelRoad: new THREE.MeshStandardMaterial({ map: gravelRoadTex, roughness: 0.94, metalness: 0.02 })
  };
}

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
// 2. MODULAR WRC PROP BUILDERS (1.0u = 1.0m, Y = 0 GROUND PIVOT)
// =========================================================================

// PROP 1: Nordic Pine & Silver Birch Trees (3 Low-Poly Variants <= 80 tris each!)
function buildNordicTrees(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_NordicPineAndBirchTrio';

  // Variant A: Tall Nordic Spruce / Pine (left x = -3.0)
  const pineTall = new THREE.Group();
  pineTall.position.set(-3.0, 0, 0.2);
  addM(pineTall, new THREE.CylinderGeometry(0.16, 0.30, 2.6, 6), mats.woodBark, [0, 1.3, 0]);
  addM(pineTall, new THREE.ConeGeometry(1.95, 3.8, 7), mats.pineDark, [0, 3.8, 0]);
  addM(pineTall, new THREE.ConeGeometry(1.48, 3.4, 7), mats.pineMid,  [0, 5.9, 0]);
  addM(pineTall, new THREE.ConeGeometry(0.92, 2.8, 7), mats.pineDark, [0, 7.8, 0]);
  grp.add(pineTall);

  // Variant B: Compact Bushy Finland Spruce (center x = 0.0)
  const pineMid = new THREE.Group();
  pineMid.position.set(0.0, 0, -0.5);
  addM(pineMid, new THREE.CylinderGeometry(0.15, 0.26, 2.0, 6), mats.woodBark, [0, 1.0, 0]);
  addM(pineMid, new THREE.ConeGeometry(1.75, 3.2, 7), mats.pineMid,  [0, 2.9, 0]);
  addM(pineMid, new THREE.ConeGeometry(1.25, 2.9, 7), mats.pineDark, [0, 4.7, 0]);
  addM(pineMid, new THREE.ConeGeometry(0.75, 2.2, 7), mats.pineMid,  [0, 6.2, 0]);
  grp.add(pineMid);

  // Variant C: Iconic Nordic Silver Birch (right x = +3.0, white papery trunk + faceted canopy clusters)
  const birch = new THREE.Group();
  birch.position.set(3.0, 0, 0.3);
  addM(birch, new THREE.CylinderGeometry(0.10, 0.20, 4.6, 7), mats.birchBark, [0, 2.3, 0], [0.03, 0, -0.04]);
  addM(birch, new THREE.CylinderGeometry(0.05, 0.09, 1.9, 5), mats.birchBark, [0.42, 4.1, 0.1], [0.05, 0, -0.45]);
  addM(birch, new THREE.DodecahedronGeometry(1.45, 0), mats.birchLeaf, [-0.15, 5.2, 0.0], [0.2, 0.4, 0]);
  addM(birch, new THREE.DodecahedronGeometry(1.15, 0), mats.birchGold, [ 0.78, 4.7, 0.18], [0.1, 1.1, 0.2]);
  addM(birch, new THREE.DodecahedronGeometry(1.05, 0), mats.birchLeaf, [-0.65, 4.3, -0.35], [0.4, 0.2, 0.1]);
  grp.add(birch);

  return grp;
}

// PROP 2: Mossy Granite Boulders & Dirt Embankment Rocks (3 Faceted Variants, <= 40 tris each!)
function buildMossyBoulders(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_MossyBouldersAndBerm';

  const makeRock = (radius, sx, sy, sz, seedOff) => {
    const dodeca = new THREE.DodecahedronGeometry(radius, 0);
    const geo = dodeca.index ? dodeca.toNonIndexed() : dodeca.clone();
    dodeca.dispose();
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    // Deterministic faceted granite perturbation
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = Math.sin(v.x * 4.7 + seedOff) * Math.cos(v.y * 5.3 - seedOff) * Math.sin(v.z * 3.9 + seedOff);
      const sc = 1.0 + n * 0.22;
      pos.setXYZ(i, v.x * sx * sc, v.y * sy * sc, v.z * sz * sc);
    }
    geo.computeVertexNormals();
    // Vertex colors: cool Nordic granite grey + mossy olive cap on upward-facing facets!
    const nrm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const cRock = new THREE.Color(0x6d7278);
    const cDark = new THREE.Color(0x4a4f55);
    const cMoss = new THREE.Color(0x4b6b32);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const ny = nrm.getY(i);
      tmp.copy(cDark).lerp(cRock, THREE.MathUtils.clamp((ny + 0.6) * 0.8, 0, 1));
      if (ny > 0.42) tmp.lerp(cMoss, THREE.MathUtils.smoothstep(ny, 0.42, 0.85) * 0.82);
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  };

  // Dirt roadside embankment mound cradling 3 faceted granite boulders
  const moundGeo = new THREE.CylinderGeometry(1.4, 2.6, 0.55, 8);
  moundGeo.scale(1.45, 1.0, 0.85);
  addM(grp, moundGeo, mats.dirtBank, [0, 0.24, -0.15]);

  addM(grp, makeRock(1.10, 1.25, 0.82, 0.95, 1.2), mats.mossyBoulder, [-1.45, 0.62,  0.10], [0.1, 0.4, 0.0]);
  addM(grp, makeRock(0.78, 1.10, 0.92, 1.15, 3.7), mats.mossyBoulder, [ 0.35, 0.65, -0.20], [0.2, 1.6, 0.1]);
  addM(grp, makeRock(0.56, 1.35, 0.68, 0.90, 6.4), mats.mossyBoulder, [ 1.65, 0.42,  0.22], [0.0, 2.4, -0.1]);

  return grp;
}

// PROP 3: WRC Spectator Tape & Wooden Stakes (6.0m Modular High-Vis Ribbon Span)
function buildSpectatorTape(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_WRCSpectatorTape_6m';

  // 3 angled rough-sawn wooden stakes (-3m, 0m, +3m)
  [-3.0, 0.0, 3.0].forEach((sx, idx) => {
    const tilt = idx === 1 ? 0.04 : -0.05;
    addM(grp, new THREE.BoxGeometry(0.068, 1.28, 0.068), mats.woodStake, [sx, 0.64, 0], [tilt, idx * 0.2, 0]);
    // Painted red safety cap at top of stake
    addM(grp, new THREE.BoxGeometry(0.072, 0.14, 0.072), mats.tireRed, [sx, 1.21, tilt * 0.55], [tilt, idx * 0.2, 0], false);
  });

  // Catenary-sagged high-visibility red/white WRC ribbon between stakes
  const makeTapeSpan = (x0, x1, yH, sag) => {
    const segs = 12;
    const geo = new THREE.PlaneGeometry(x1 - x0, 0.088, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const u = (lx + (x1 - x0) * 0.5) / (x1 - x0);
      const dy = -sag * 4 * u * (1 - u);
      const dz = Math.sin(u * Math.PI) * 0.035; // gentle wind belly!
      pos.setY(i, pos.getY(i) + dy);
      pos.setZ(i, pos.getZ(i) + dz);
    }
    geo.computeVertexNormals();
    const m = addM(grp, geo, mats.wrcTape, [(x0 + x1) * 0.5, yH, 0.04], [0, 0, 0], false);
    m.userData.isWindRibbon = true;
    return m;
  };

  makeTapeSpan(-3.0, 0.0, 1.04, 0.14);
  makeTapeSpan( 0.0, 3.0, 1.04, 0.16);
  // Lower secondary tape strand for high-risk spectator zone
  makeTapeSpan(-3.0, 0.0, 0.58, 0.10);
  makeTapeSpan( 0.0, 3.0, 0.58, 0.11);

  return grp;
}

// PROP 4: FIA Rally Stage Countdown & Control Boards (100m, 50m, Flying Finish, STOP)
function buildStageBoards(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_FIAStageBoards_x4';

  const specs = [
    { x: -2.10, w: 0.62, h: 0.90, mat: mats.board100 },
    { x: -0.70, w: 0.62, h: 0.90, mat: mats.board50 },
    { x:  0.75, w: 0.76, h: 0.76, mat: mats.boardFinish },
    { x:  2.15, w: 0.76, h: 0.76, mat: mats.boardStop }
  ];

  specs.forEach(({ x, w, h, mat }) => {
    const sub = new THREE.Group();
    sub.position.set(x, 0, 0);
    // Twin wooden A-frame rally stake legs
    [-w * 0.34, w * 0.34].forEach((px) => {
      addM(sub, new THREE.BoxGeometry(0.055, 1.65, 0.055), mats.woodStake, [px, 0.825, -0.04]);
    });
    addM(sub, new THREE.BoxGeometry(w, h, 0.036), [mats.steel, mats.steel, mats.steel, mats.steel, mat, mats.steel], [0, 1.32, 0.0]);
    grp.add(sub);
  });

  return grp;
}

// PROP 5: Straw Hay Bales & Bolted Red/White Tire-Stack Chicane Barrier
function buildChicaneBarriers(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_HayBalesAndTireStacks';

  // Stacked Twine-Bound Straw Hay Bales (left side x = -1.35)
  const baleGeo = new THREE.BoxGeometry(1.18, 0.54, 0.68);
  addM(grp, baleGeo, mats.strawBale, [-1.95, 0.27,  0.05], [0,  0.04, 0]);
  addM(grp, baleGeo, mats.strawBale, [-0.72, 0.27, -0.04], [0, -0.03, 0]);
  addM(grp, baleGeo, mats.strawBale, [-1.32, 0.81,  0.00], [0,  0.02, 0]);

  // Bolted Motorsport Red/White Painted Tire-Stack Chicane Wall (right side x = +1.35)
  const tireGeo = new THREE.TorusGeometry(0.31, 0.115, 10, 18);
  tireGeo.rotateX(Math.PI / 2);
  const cols = [0.65, 1.38, 2.11];
  cols.forEach((cx, ci) => {
    for (let row = 0; row < 4; row++) {
      const mat = (ci + row) % 2 === 0 ? mats.tireRed : mats.tireWhite;
      const jitterX = ((row * 7 + ci * 3) % 3 - 1) * 0.015;
      addM(grp, tireGeo, mat, [cx + jitterX, 0.115 + row * 0.225, (ci % 2) * 0.04]);
    }
  });

  return grp;
}

// PROP 6: Stylized "Art of Rally" Low-Poly Spectator & Marshal Cluster + Rally Tent
function buildSpectatorCluster(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_SpectatorsMarshalAndTent';

  // Helper: ultra-lean (~46 tris) stylized rally spectator / marshal figure
  const makePerson = (jacketMat, isMarshal = false, armWave = false) => {
    const p = new THREE.Group();
    // Tapered legs
    addM(p, new THREE.CylinderGeometry(0.07, 0.055, 0.78, 5), mats.pants, [-0.10, 0.39, 0]);
    addM(p, new THREE.CylinderGeometry(0.07, 0.055, 0.78, 5), mats.pants, [ 0.10, 0.39, 0]);
    // Stylized faceted windbreaker torso
    addM(p, new THREE.CylinderGeometry(0.18, 0.15, 0.62, 6), jacketMat, [0, 1.07, 0]);
    // Head + sporty cap/beanie
    addM(p, new THREE.DodecahedronGeometry(0.135, 0), mats.skin, [0, 1.54, 0]);
    addM(p, new THREE.ConeGeometry(0.145, 0.12, 6), isMarshal ? mats.marshalVest : jacketMat, [0, 1.66, 0]);
    // Arms (raised cheering / waving marshal flag!)
    addM(p, new THREE.CylinderGeometry(0.045, 0.04, 0.48, 5), jacketMat, [-0.24, armWave ? 1.36 : 1.05, 0.04], [armWave ? -0.4 : 0.1, 0, armWave ? 0.55 : 0.15]);
    addM(p, new THREE.CylinderGeometry(0.045, 0.04, 0.48, 5), jacketMat, [ 0.24, isMarshal ? 1.34 : 1.05, 0.08], [isMarshal ? -0.75 : 0.1, 0, isMarshal ? -0.35 : -0.15]);

    if (isMarshal) {
      // Marshal warning flag pole + waving yellow rally flag
      addM(p, new THREE.CylinderGeometry(0.015, 0.015, 0.92, 5), mats.woodStake, [0.42, 1.68, 0.24], [0.25, 0, -0.25]);
      const flag = addM(p, new THREE.PlaneGeometry(0.56, 0.38, 4, 1), mats.flagYellow, [0.72, 1.94, 0.32], [0, 0.15, -0.12], false);
      flag.userData.isWindRibbon = true;
    }
    return p;
  };

  // Pitched 3m x 3m Rally Service / Spectator Pop-Up Canopy Tent (back center)
  const tent = new THREE.Group();
  tent.position.set(-0.85, 0, -0.85);
  [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([px, pz]) => {
    addM(tent, new THREE.CylinderGeometry(0.032, 0.035, 2.25, 6), mats.steel, [px, 1.125, pz]);
  });
  // Peaked 4-sided canopy roof + valance skirt
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.18, 0.92, 4), mats.tentBlue);
  roof.position.y = 2.66; roof.rotation.y = Math.PI / 4; roof.castShadow = true;
  tent.add(roof);
  addM(tent, new THREE.BoxGeometry(2.96, 0.26, 2.96), mats.tentWhite, [0, 2.16, 0]);
  // Rear wind wall
  addM(tent, new THREE.PlaneGeometry(2.82, 2.05), mats.tentRed, [0, 1.05, -1.40], [0, 0, 0], false);
  grp.add(tent);

  // 4 Stylized Low-Poly Spectators + 1 Hi-Vis Stage Marshal with Flag
  const p1 = makePerson(mats.jacketColors[0], false, true);  p1.position.set(-2.15, 0,  1.25); p1.rotation.y =  0.22; grp.add(p1);
  const p2 = makePerson(mats.jacketColors[1], false, false); p2.position.set(-1.35, 0,  1.45); p2.rotation.y =  0.08; grp.add(p2);
  const p3 = makePerson(mats.jacketColors[2], false, false); p3.position.set(-0.45, 0,  1.32); p3.rotation.y = -0.14; grp.add(p3);
  const p4 = makePerson(mats.jacketColors[4], false, true);  p4.position.set( 0.55, 0,  1.50); p4.rotation.y = -0.20; grp.add(p4);
  const marshal = makePerson(mats.marshalVest, true, false); marshal.position.set( 2.05, 0,  1.10); marshal.rotation.y = -0.35; grp.add(marshal);

  return grp;
}

// PROP 7: Fafe Crest Jump Marker & Trackside Sponsor Fence Barrier (4.5m Modular)
function buildCrestFenceKit(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_CrestJumpFence_4_5m';

  // Steel barricade frame posts + taut rally sponsor mesh banner
  [-2.1, 0.0, 2.1].forEach((px) => {
    addM(grp, new THREE.CylinderGeometry(0.032, 0.036, 1.18, 6), mats.steel, [px, 0.59, 0]);
    addM(grp, new THREE.BoxGeometry(0.06, 0.04, 0.52), mats.steel, [px, 0.02, 0]);
  });
  addM(grp, new THREE.CylinderGeometry(0.024, 0.024, 4.24, 6), mats.steel, [0, 1.15, 0], [0, 0, Math.PI / 2]);
  addM(grp, new THREE.PlaneGeometry(4.15, 0.92), mats.sponsorFence, [0, 0.64, 0.03], [0, 0, 0], false);

  // Iconic Yellow Diamond "JUMP" Crest Warning Sign standing beside barrier (+X)
  const sign = new THREE.Group();
  sign.position.set(2.85, 0, 0.15);
  addM(sign, new THREE.CylinderGeometry(0.036, 0.040, 2.35, 7), mats.steel, [0, 1.175, -0.04]);
  addM(sign, new THREE.BoxGeometry(0.74, 0.74, 0.038), mats.crestSign, [0, 2.18, 0.0], [0, 0, Math.PI / 4]);
  grp.add(sign);

  return grp;
}

// PROP 8: WRC Start / Flying-Finish Timing Arch (10.5m Full Stage Span + Photocell Beams)
function buildRallyTimingArch(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_WRCTimingArch_10_5m';

  const halfSpan = 5.15; // Clears an 8.6m gravel rally stage + shoulders with generous safety margin!
  const archH = 5.20;

  // Twin chunky inflatable/branded side pylons + weighted steel ballast bases
  [-halfSpan, halfSpan].forEach((px) => {
    addM(grp, new THREE.BoxGeometry(1.35, 0.34, 1.45), mats.steel, [px, 0.17, 0]);
    addM(grp, new THREE.BoxGeometry(0.95, archH, 0.95), mats.archPillar, [px, archH * 0.5 + 0.18, 0]);
    // FIA electronic timing photocell tripod bolted right inside arch base!
    const innerX = px - Math.sign(px) * 0.72;
    addM(grp, new THREE.CylinderGeometry(0.028, 0.038, 0.95, 6), mats.steel, [innerX, 0.475, 0]);
    addM(grp, new THREE.BoxGeometry(0.14, 0.16, 0.16), mats.tireRed, [innerX, 0.96, 0]);
  });

  // Angled corner gussets joining pillars smoothly into overhead banner truss
  [-1, 1].forEach((side) => {
    addM(grp, new THREE.BoxGeometry(1.15, 0.85, 0.92), mats.archPillar, [side * (halfSpan - 0.55), archH - 0.25, 0], [0, 0, -side * 0.45]);
  });

  // Overhead double-sided WRC Timing Banner Span
  addM(grp, new THREE.BoxGeometry(halfSpan * 2 + 0.95, 1.48, 0.82), [
    mats.archPillar, mats.archPillar, mats.archPillar, mats.archPillar,
    mats.archBanner, mats.archBanner
  ], [0, archH + 0.32, 0]);

  // Subtle overhead LED timing clock readout pod mounted center-front
  addM(grp, new THREE.BoxGeometry(1.85, 0.44, 0.14), mats.tireBlack, [0, archH - 0.52, 0.44]);
  addM(grp, new THREE.PlaneGeometry(1.68, 0.30), mats.flagYellow, [0, archH - 0.52, 0.52], [0, 0, 0], false);

  return grp;
}

export { createWrcPropMaterials };
export { buildNordicTrees };
export { buildMossyBoulders };
export { buildSpectatorTape };
export { buildStageBoards };
export { buildChicaneBarriers };
export { buildSpectatorCluster };
export { buildCrestFenceKit };
export { buildRallyTimingArch };
