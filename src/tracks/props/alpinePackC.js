import * as THREE from 'three';

function createAlpinePropMaterials() {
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

  let seed = 1607; // Col de Turini elevation in meters!
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // 1. Weathered European Alpes-Maritimes Stone Parapet Masonry
  const stoneMasonryTex = makeTex(512, 256, (ctx, w, h) => {
    // Dark mortar base
    ctx.fillStyle = '#3b4048';
    ctx.fillRect(0, 0, w, h);
    const rows = 5;
    const rowH = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -(r % 2) * 34;
      while (x < w + 60) {
        const bw = 54 + Math.floor(rand() * 44);
        const shade = 112 + Math.floor(rand() * 42);
        const warm = Math.floor(rand() * 14);
        ctx.fillStyle = `rgb(${shade + warm}, ${shade + Math.floor(warm * 0.6)}, ${shade})`;
        ctx.fillRect(x + 3, r * rowH + 3, bw - 6, rowH - 6);
        // Subtle chisel highlight on top edge of stone block
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(x + 4, r * rowH + 4, bw - 8, 5);
        // Subtle alpine moss/frost pocket in crevices
        if (rand() > 0.68) {
          ctx.fillStyle = rand() > 0.5 ? 'rgba(226, 238, 252, 0.35)' : 'rgba(72, 92, 68, 0.34)';
          ctx.fillRect(x + 5, r * rowH + rowH - 12, bw - 14, 7);
        }
        x += bw;
      }
    }
    // Snow-frost dusting near top of parapet
    const topSnow = ctx.createLinearGradient(0, 0, 0, h * 0.28);
    topSnow.addColorStop(0.0, 'rgba(241, 247, 255, 0.65)');
    topSnow.addColorStop(1.0, 'rgba(241, 247, 255, 0.0)');
    ctx.fillStyle = topSnow;
    ctx.fillRect(0, 0, w, h * 0.28);
  }, true);

  // 2. French Alpine Orange/White Snow-Depth Marker Pole (Jalon de déneigement)
  const snowPoleTex = makeTex(64, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, 0, w, h);
    // Reflective white alpine measurement bands near top
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 40, w, 52);
    ctx.fillRect(0, 148, w, 52);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, 24);
  });

  // 3. Authentic French Alpine Mountain Signage Set (x4)
  // (a) Iconic Col de Turini 1607m Summit Pass Plaque
  const colTuriniSignTex = makeTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 12; ctx.strokeRect(8, 8, w - 16, h - 16);
    // French departmental road D2566 yellow badge at top
    ctx.fillStyle = '#facc15'; ctx.fillRect(w * 0.36, 22, w * 0.28, 44);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 4; ctx.strokeRect(w * 0.36, 22, w * 0.28, 44);
    ctx.fillStyle = '#111827';
    ctx.font = '900 28px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('D 2566', w * 0.5, 45);
    ctx.font = '900 54px Inter, sans-serif';
    ctx.fillText('COL DE TURINI', w * 0.5, 134);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = '800 38px JetBrains Mono, monospace';
    ctx.fillText('ALT. 1607 m', w * 0.5, 202);
  });

  // (b) Red-Bordered European Snow / Black Ice Hazard Triangle
  const iceHazardTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 14); ctx.lineTo(w - 14, h - 20); ctx.lineTo(14, h - 20);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc'; ctx.fill();
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.stroke();
    // Crisp snowflake / black-ice icon in center
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    const cx = w * 0.5, cy = h * 0.64;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 44, cy - Math.sin(a) * 44);
      ctx.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      ctx.stroke();
    }
  });

  // (c) Blue & White French Hairpin Curve Chevron Board (Balise J4)
  const frenchChevronTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.08); ctx.lineTo(w * 0.50, h * 0.08);
    ctx.lineTo(w * 0.86, h * 0.50); ctx.lineTo(w * 0.50, h * 0.92);
    ctx.lineTo(w * 0.16, h * 0.92); ctx.lineTo(w * 0.50, h * 0.50);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  });

  // (d) Blue Round Mandatory Snow Chains / Studded Tires Sign (B26)
  const chainsSignTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 108, 0, Math.PI * 2); ctx.stroke();
    // Tire silhouette + snow chain cross-links
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 54, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 7;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(a) * 34, h / 2 + Math.sin(a) * 34);
      ctx.lineTo(w / 2 + Math.cos(a) * 72, h / 2 + Math.sin(a) * 72);
      ctx.stroke();
    }
  });

  // 4. Radial Crimson Flare Glow & Soft Warm Window Glow
  const flareGlowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.00, 'rgba(255, 240, 230, 1.0)');
    g.addColorStop(0.22, 'rgba(255, 62, 56, 0.85)');
    g.addColorStop(0.55, 'rgba(220, 20, 40, 0.28)');
    g.addColorStop(1.00, 'rgba(180, 10, 20, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  const warmPoolTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0.00, 'rgba(255, 224, 150, 0.92)');
    g.addColorStop(0.45, 'rgba(245, 158, 66, 0.34)');
    g.addColorStop(1.00, 'rgba(245, 130, 40, 0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  // 5. ACM Rallye Monte-Carlo Overhead Gantry Banner
  const acmBannerTex = makeTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, w, h);
    // Classic Monaco red/white diamond lozenge pattern at left & right flanks
    const dW = 36, dH = 44;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#b91c1c';
        ctx.fillRect(c * dW, r * dH, dW, dH);
        ctx.fillRect(w - (c + 1) * dW, r * dH, dW, dH);
      }
    }
    // Crisp gold Monaco crest accent lines
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(144, 0, w - 288, 16);
    ctx.fillRect(144, h - 16, w - 288, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RALLYE MONTE-CARLO', w * 0.5, h * 0.41);
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 34px JetBrains Mono, monospace';
    ctx.fillText('COL DE TURINI · SS15 · 1607m', w * 0.5, h * 0.74);
  });

  const acmPillarTex = makeTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, 72); ctx.fillRect(0, h - 72, w, 72);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5); ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 54px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ACM  MONACO', 0, 0);
    ctx.restore();
  });

  // 6. Chalet Illuminated Multi-Pane Window Texture
  const chaletWindowTex = makeTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffdfa0');
    g.addColorStop(1, '#f59e0b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // Dark timber mullions
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(0, 0, w, 16); ctx.fillRect(0, h - 16, w, 16);
    ctx.fillRect(0, 0, 16, h); ctx.fillRect(w - 16, 0, 16, h);
    ctx.fillRect(w * 0.46, 0, w * 0.08, h);
    ctx.fillRect(0, h * 0.46, w, h * 0.08);
  });

  const refugeSignTex = makeTex(512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#3b2416'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'italic 800 38px Inter, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('AUBERGE DU TURINI', w * 0.5, h * 0.54);
  });

  // 7. Mixed Alpine Wet Tarmac & Packed Snow-Patch Road Texture (for Turini Diorama!)
  const turiniRoadTex = makeTex(512, 512, (ctx, w, h) => {
    // Dark glistening alpine tarmac core
    ctx.fillStyle = '#252c36';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const v = 30 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},0.42)`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 3, 2 + rand() * 3);
    }
    // Packed snow & slush encroaching from both road shoulders!
    const leftSnow = ctx.createLinearGradient(0, 0, w * 0.30, 0);
    leftSnow.addColorStop(0.0, 'rgba(232, 241, 252, 0.96)');
    leftSnow.addColorStop(0.55, 'rgba(218, 232, 246, 0.62)');
    leftSnow.addColorStop(1.0, 'rgba(200, 218, 236, 0.0)');
    ctx.fillStyle = leftSnow; ctx.fillRect(0, 0, w * 0.30, h);

    const rightSnow = ctx.createLinearGradient(w * 0.70, 0, w, 0);
    rightSnow.addColorStop(0.0, 'rgba(200, 218, 236, 0.0)');
    rightSnow.addColorStop(0.45, 'rgba(218, 232, 246, 0.62)');
    rightSnow.addColorStop(1.0, 'rgba(232, 241, 252, 0.96)');
    ctx.fillStyle = rightSnow; ctx.fillRect(w * 0.70, 0, w * 0.30, h);

    // Drifted icy white snow tongue patches crossing the wet asphalt!
    for (let i = 0; i < 18; i++) {
      const sx = w * (0.12 + rand() * 0.76);
      const sy = rand() * h;
      const rx = 28 + rand() * 58, ry = 18 + rand() * 44;
      const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, rx);
      sg.addColorStop(0, 'rgba(236, 244, 255, 0.72)');
      sg.addColorStop(1, 'rgba(220, 234, 248, 0.0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, rand() * Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    // Faint dashed white French mountain centerline peeking through slush
    ctx.fillStyle = 'rgba(241, 245, 249, 0.55)';
    for (let y = 16; y < h; y += 96) ctx.fillRect(w * 0.488, y, w * 0.024, 48);
  }, true);
  turiniRoadTex.repeat.set(1, 3);

  // 8. Soft Circular Snowflake Particle Sprite
  const snowFlakeTex = makeTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.6, 'rgba(226,240,255,0.45)');
    g.addColorStop(1, 'rgba(226,240,255,0.0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });

  return {
    bark: new THREE.MeshStandardMaterial({ color: 0x3f2f23, roughness: 0.95 }),
    alpineGreen: new THREE.MeshStandardMaterial({ color: 0x1a3829, roughness: 0.88, flatShading: true }),
    alpineDark: new THREE.MeshStandardMaterial({ color: 0x142b21, roughness: 0.90, flatShading: true }),
    snow: new THREE.MeshStandardMaterial({ color: 0xe6eff9, roughness: 0.72, metalness: 0.04, flatShading: true }),
    snowSmooth: new THREE.MeshStandardMaterial({ color: 0xecf4fc, roughness: 0.65, metalness: 0.05 }),
    iceCrystal: new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.14, metalness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.78 }),
    stoneMasonry: new THREE.MeshStandardMaterial({ map: stoneMasonryTex, roughness: 0.92, metalness: 0.04 }),
    stoneCap: new THREE.MeshStandardMaterial({ color: 0x9ca4ae, roughness: 0.86, flatShading: true }),
    cliffRock: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }),
    snowPole: new THREE.MeshStandardMaterial({ map: snowPoleTex, roughness: 0.42 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.62, roughness: 0.40 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x262f3c, metalness: 0.58, roughness: 0.48 }),
    signTurini: new THREE.MeshStandardMaterial({ map: colTuriniSignTex, roughness: 0.36 }),
    signIce: new THREE.MeshStandardMaterial({ map: iceHazardTex, transparent: true, alphaTest: 0.25, roughness: 0.36, side: THREE.DoubleSide }),
    signChevron: new THREE.MeshStandardMaterial({ map: frenchChevronTex, emissive: 0x1e3a8a, emissiveMap: frenchChevronTex, emissiveIntensity: 0.28, roughness: 0.38 }),
    signChains: new THREE.MeshStandardMaterial({ map: chainsSignTex, transparent: true, alphaTest: 0.25, roughness: 0.36, side: THREE.DoubleSide }),
    flareCore: new THREE.MeshBasicMaterial({ color: 0xffd0c8 }),
    flareTube: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 }),
    flareHalo: new THREE.MeshBasicMaterial({
      map: flareGlowTex, color: 0xff2a36, transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    }),
    flarePool: new THREE.MeshBasicMaterial({
      map: flareGlowTex, color: 0xff2430, transparent: true, opacity: 0.52,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    warmPool: new THREE.MeshBasicMaterial({
      map: warmPoolTex, color: 0xffb347, transparent: true, opacity: 0.38,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
    }),
    chaletPlaster: new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.90 }),
    chaletTimber: new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.88 }),
    chaletShutter: new THREE.MeshStandardMaterial({ color: 0x8f1d24, roughness: 0.72 }),
    chaletWindow: new THREE.MeshStandardMaterial({ map: chaletWindowTex, emissive: 0xffb84d, emissiveMap: chaletWindowTex, emissiveIntensity: 1.15, roughness: 0.25 }),
    refugeSign: new THREE.MeshStandardMaterial({ map: refugeSignTex, emissive: 0xffcf70, emissiveMap: refugeSignTex, emissiveIntensity: 0.35, roughness: 0.40 }),
    acmBanner: new THREE.MeshStandardMaterial({ map: acmBannerTex, emissive: 0x551212, emissiveMap: acmBannerTex, emissiveIntensity: 0.32, roughness: 0.36 }),
    acmPillar: new THREE.MeshStandardMaterial({ map: acmPillarTex, roughness: 0.42 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xe6be9e, roughness: 0.82, flatShading: true }),
    pants: new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.90, flatShading: true }),
    parkaColors: [0xdc2626, 0x1d4ed8, 0xf59e0b, 0x0f766e, 0xe2e8f0].map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.82, flatShading: true })
    ),
    turiniRoad: new THREE.MeshStandardMaterial({ map: turiniRoadTex, roughness: 0.58, metalness: 0.12 }),
    snowFlakeTex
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
// 2. MODULAR MONTE CARLO ALPINE BUILDERS (1.0u = 1.0m, Y = 0 GROUND PIVOT)
// =========================================================================

// PROP 1: Snow-Dusted Alpine Pines & Winter Larch Trio (<= 96 tris per tree!)
function buildSnowAlpinePines(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_SnowAlpinePinesTrio';

  const makeSnowPine = (hScale, rScale, greenMat) => {
    const t = new THREE.Group();
    addM(t, new THREE.CylinderGeometry(0.16 * rScale, 0.30 * rScale, 2.2 * hScale, 6), mats.bark, [0, 1.1 * hScale, 0]);
    // 3 conifer tiers, each crowned with a crisp layered snow-cap cone!
    [
      { y: 3.2, r: 2.05, h: 3.2 },
      { y: 5.2, r: 1.55, h: 2.9 },
      { y: 7.0, r: 1.02, h: 2.5 }
    ].forEach(({ y, r, h }) => {
      addM(t, new THREE.ConeGeometry(r * rScale, h * hScale, 7), greenMat, [0, y * hScale, 0]);
      addM(t, new THREE.ConeGeometry(r * rScale * 0.90, h * hScale * 0.62, 7), mats.snow, [0, (y + h * 0.22) * hScale, 0]);
    });
    return t;
  };

  const p1 = makeSnowPine(1.08, 1.00, mats.alpineGreen); p1.position.set(-3.1, 0, 0.2); grp.add(p1);
  const p2 = makeSnowPine(0.84, 0.92, mats.alpineDark);  p2.position.set( 0.0, 0, -0.5); grp.add(p2);

  // Variant C: Gnarled High-Altitude Winter Larch with Frost-Dusted Bare Limbs
  const larch = new THREE.Group();
  larch.position.set(3.0, 0, 0.3);
  addM(larch, new THREE.CylinderGeometry(0.10, 0.24, 5.2, 6), mats.bark, [0, 2.6, 0], [0.04, 0, -0.05]);
  [
    { p: [-0.62, 3.2, 0.15], r: [0.1, 0, 0.72], len: 1.7 },
    { p: [ 0.58, 3.8, -0.1], r: [-0.1, 0, -0.68], len: 1.5 },
    { p: [-0.45, 4.4, -0.2], r: [-0.2, 0, 0.58], len: 1.2 },
    { p: [ 0.42, 4.9, 0.15], r: [0.2, 0, -0.52], len: 1.0 }
  ].forEach((b) => {
    addM(larch, new THREE.CylinderGeometry(0.035, 0.075, b.len, 5), mats.bark, b.p, b.r);
    addM(larch, new THREE.BoxGeometry(0.07, b.len * 0.78, 0.06), mats.snow, [b.p[0], b.p[1] + 0.06, b.p[2]], b.r, false);
  });
  grp.add(larch);

  return grp;
}

// PROP 2: Old European Stone Parapet Bridge Wall & Roadside Stone Bollards (6.0m)
function buildStoneParapetWall(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_EuropeanStoneParapet_6m';

  // Main weathered stone masonry wall (6.0m wide x 0.92m high x 0.56m thick)
  addM(grp, new THREE.BoxGeometry(6.0, 0.86, 0.54), mats.stoneMasonry, [0, 0.43, 0]);
  // Heavy bevelled granite coping capstones + thick pillowed snow cap on top
  addM(grp, new THREE.BoxGeometry(6.06, 0.12, 0.62), mats.stoneCap, [0, 0.90, 0]);
  addM(grp, new THREE.BoxGeometry(5.96, 0.09, 0.52), mats.snow, [0, 0.99, 0]);

  // 3 stone reinforcing pilasters + dark arched rainwater drainage scuppers at base
  [-2.85, 0.0, 2.85].forEach((px) => {
    addM(grp, new THREE.BoxGeometry(0.48, 0.98, 0.64), mats.stoneMasonry, [px, 0.49, 0]);
    addM(grp, new THREE.BoxGeometry(0.54, 0.10, 0.68), mats.snow, [px, 1.02, 0]);
  });
  [-1.45, 1.45].forEach((sx) => {
    addM(grp, new THREE.BoxGeometry(0.32, 0.22, 0.58), mats.darkSteel, [sx, 0.11, 0], [0, 0, 0], false);
  });

  // Pair of classic French Alpine stone cliffside bollards (bornes) standing beside wall end
  [3.65, 4.45].forEach((bx, idx) => {
    addM(grp, new THREE.CylinderGeometry(0.14, 0.18, 0.72, 6), mats.stoneCap, [bx, 0.36, 0.05]);
    addM(grp, new THREE.SphereGeometry(0.14, 8, 6), mats.snow, [bx, 0.73, 0.05], [0, 0, 0], false);
    // Subtle red reflective band around stone bollard
    if (idx === 0) addM(grp, new THREE.CylinderGeometry(0.156, 0.162, 0.08, 6), mats.flareTube, [bx, 0.56, 0.05], [0, 0, 0], false);
  });

  return grp;
}

// PROP 3: Sculpted Roadside Snowbanks & Orange Snow-Depth Marker Poles (6.0m)
function buildSnowbanksAndPoles(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_SnowbanksAndMarkerPoles_6m';

  // Sculpted low-poly plowed snowbank drift running 6.0m along X
  const geo = new THREE.CylinderGeometry(0.55, 1.18, 6.0, 7, 6);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    // Flatten base at Y = 0 and sculpt asymmetric wind-carved snow ridge!
    const yClamped = Math.max(0, (vy + 0.55) * 0.72);
    const ripple = Math.sin(vx * 1.15 + vz * 1.8) * 0.11;
    pos.setXYZ(i, vx, Math.max(0, yClamped + (yClamped > 0.05 ? ripple : 0)), vz * 0.92);
  }
  geo.computeVertexNormals();
  addM(grp, geo, mats.snow, [0, 0.0, 0]);

  // 3 Tall Orange/White Alpine Snow-Depth Marker Poles (2.45m tall) planted cleanly in the snowbank!
  [-2.35, 0.0, 2.35].forEach((px, idx) => {
    const tilt = idx === 1 ? 0.04 : -0.03;
    addM(grp, new THREE.CylinderGeometry(0.036, 0.042, 2.45, 8), mats.snowPole, [px, 1.225, 0.15], [tilt, 0, 0]);
    addM(grp, new THREE.CylinderGeometry(0.044, 0.044, 0.05, 8), mats.darkSteel, [px, 2.45, 0.15 + tilt * 1.2], [tilt, 0, 0]);
  });

  return grp;
}

// PROP 4: French Alpine Mountain Signage Set (Col de Turini, Ice Warning, Blue Chevron, Chains)
function buildAlpineSignSet(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_FrenchAlpineSignage_x4';

  // 1. Col de Turini 1607m Summit Pass Board (x = -1.95)
  const pass = new THREE.Group();
  pass.position.set(-1.95, 0, 0);
  [-0.42, 0.42].forEach((px) => addM(pass, new THREE.CylinderGeometry(0.034, 0.038, 2.15, 7), mats.steel, [px, 1.075, -0.04]));
  addM(pass, new THREE.BoxGeometry(1.18, 0.62, 0.040), [mats.steel, mats.steel, mats.steel, mats.steel, mats.signTurini, mats.steel], [0, 1.92, 0]);
  addM(pass, new THREE.BoxGeometry(1.18, 0.055, 0.070), mats.snow, [0, 2.25, 0]);
  grp.add(pass);

  // 2. Red-Bordered Snow / Black-Ice Warning Triangle (x = -0.52)
  const ice = new THREE.Group();
  ice.position.set(-0.52, 0, 0);
  addM(ice, new THREE.CylinderGeometry(0.034, 0.038, 2.25, 7), mats.steel, [0, 1.125, -0.04]);
  addM(ice, new THREE.PlaneGeometry(0.84, 0.84), mats.signIce, [0, 2.15, 0.01], [0, 0, 0], false);
  grp.add(ice);

  // 3. Blue & White French Hairpin Curve Chevron (Balise J4, x = +0.62)
  const chev = new THREE.Group();
  chev.position.set(0.62, 0, 0);
  addM(chev, new THREE.CylinderGeometry(0.036, 0.040, 1.72, 7), mats.steel, [0, 0.86, -0.04]);
  addM(chev, new THREE.BoxGeometry(0.76, 0.72, 0.042), [mats.steel, mats.steel, mats.steel, mats.steel, mats.signChevron, mats.steel], [0, 1.54, 0]);
  addM(chev, new THREE.BoxGeometry(0.76, 0.05, 0.065), mats.snow, [0, 1.92, 0]);
  grp.add(chev);

  // 4. Mandatory Snow Chains / Studded Tires Round Sign (B26, x = +1.72)
  const chains = new THREE.Group();
  chains.position.set(1.72, 0, 0);
  addM(chains, new THREE.CylinderGeometry(0.034, 0.038, 2.30, 7), mats.steel, [0, 1.15, -0.04]);
  addM(chains, new THREE.PlaneGeometry(0.76, 0.76), mats.signChains, [0, 2.18, 0.01], [0, 0, 0], false);
  grp.add(chains);

  return grp;
}

// PROP 5: Night Stage Roadside Magnesium Flares, Brazier & Winter Spectator Cluster
function buildNightFlareCluster(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_NightFlaresAndSpectators';

  // Helper: Winter-clad Monte Carlo fan figure (heavy parka + knitted beanie)
  const makeWinterFan = (parkaMat, holdFlare = false) => {
    const p = new THREE.Group();
    addM(p, new THREE.CylinderGeometry(0.075, 0.06, 0.78, 5), mats.pants, [-0.10, 0.39, 0]);
    addM(p, new THREE.CylinderGeometry(0.075, 0.06, 0.78, 5), mats.pants, [ 0.10, 0.39, 0]);
    addM(p, new THREE.CylinderGeometry(0.20, 0.18, 0.66, 6), parkaMat, [0, 1.08, 0]);
    addM(p, new THREE.DodecahedronGeometry(0.135, 0), mats.skin, [0, 1.55, 0]);
    addM(p, new THREE.SphereGeometry(0.145, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.6), parkaMat, [0, 1.60, 0]);
    // Arms
    addM(p, new THREE.CylinderGeometry(0.05, 0.045, 0.50, 5), parkaMat, [-0.25, 1.10, 0.05], [0.2, 0, 0.18]);
    addM(p, new THREE.CylinderGeometry(0.05, 0.045, 0.52, 5), parkaMat, [ 0.25, holdFlare ? 1.46 : 1.12, 0.08], [holdFlare ? -0.55 : 0.2, 0, holdFlare ? -0.35 : -0.18]);
    if (holdFlare) {
      addM(p, new THREE.CylinderGeometry(0.024, 0.024, 0.30, 8), mats.flareTube, [0.42, 1.78, 0.24], [0.15, 0, -0.20]);
      addM(p, new THREE.SphereGeometry(0.055, 8, 6), mats.flareCore, [0.45, 1.94, 0.26], [0, 0, 0], false);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), mats.flareHalo);
      halo.position.set(0.45, 1.96, 0.26);
      halo.userData.isFlareBillboard = true;
      halo.userData.phase = 1.4;
      p.add(halo);
    }
    return p;
  };

  // Ground-Planted Burning Red Magnesium Roadside Flares (Left & Right)
  [-1.75, 1.75].forEach((fx, idx) => {
    const fl = new THREE.Group();
    fl.position.set(fx, 0, 0.65);
    addM(fl, new THREE.CylinderGeometry(0.026, 0.028, 0.34, 8), mats.flareTube, [0, 0.17, 0], [0.14, 0, idx === 0 ? 0.16 : -0.16]);
    addM(fl, new THREE.SphereGeometry(0.062, 8, 6), mats.flareCore, [idx === 0 ? -0.03 : 0.03, 0.35, 0.03], [0, 0, 0], false);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), mats.flareHalo);
    halo.position.set(0, 0.55, 0.04);
    halo.userData.isFlareBillboard = true;
    halo.userData.phase = idx * 2.1;
    fl.add(halo);

    const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), mats.flarePool);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.03, 0);
    pool.userData.isNightGlow = true;
    fl.add(pool);
    grp.add(fl);
  });

  // Glowing Roadside Steel Fire Drum (warming spectators in sub-zero Turini night!)
  addM(grp, new THREE.CylinderGeometry(0.30, 0.30, 0.88, 10), mats.darkSteel, [0.0, 0.44, -0.35]);
  addM(grp, new THREE.DodecahedronGeometry(0.24, 0), mats.flareCore, [0.0, 0.88, -0.35], [0, 0, 0], false);
  const fireHalo = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), mats.flareHalo);
  fireHalo.position.set(0.0, 1.05, -0.35);
  fireHalo.userData.isFlareBillboard = true;
  fireHalo.userData.phase = 3.2;
  grp.add(fireHalo);

  // 3 Bundled-Up Spectators (1 waving a crimson flare overhead!)
  const s1 = makeWinterFan(mats.parkaColors[0], true);  s1.position.set(-0.92, 0, -0.10); s1.rotation.y =  0.22; grp.add(s1);
  const s2 = makeWinterFan(mats.parkaColors[1], false); s2.position.set( 0.82, 0, -0.25); s2.rotation.y = -0.30; grp.add(s2);
  const s3 = makeWinterFan(mats.parkaColors[2], false); s3.position.set( 1.25, 0, -0.82); s3.rotation.y = -0.52; grp.add(s3);

  return grp;
}

// PROP 6: Alpine Limestone Cliff Overhang, Stone Gallery Rib & Hanging Icicles (6.0m)
function buildIceCliffGallery(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_AlpineIceCliffArch_6m';

  // Faceted limestone cliff block with vertex-colored snow shelves
  const makeCliffChunk = (w, h, d, seedOff) => {
    const box = new THREE.BoxGeometry(w, h, d, 4, 4, 3);
    const g = box.index ? box.toNonIndexed() : box.clone();
    box.dispose();
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
      const n = Math.sin(vx * 1.4 + seedOff) * Math.cos(vy * 1.6 - seedOff) * Math.sin(vz * 1.8);
      pos.setXYZ(i, vx + n * 0.22, vy + n * 0.14, vz + (vy > 0.2 ? n * 0.28 : n * 0.08));
    }
    g.computeVertexNormals();
    const nrm = g.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const cDark = new THREE.Color(0x3a414c), cLight = new THREE.Color(0x636c7a), cSnow = new THREE.Color(0xe6effa), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const ny = nrm.getY(i);
      tmp.copy(cDark).lerp(cLight, THREE.MathUtils.clamp((ny + 0.6) * 0.75, 0, 1));
      if (ny > 0.45) tmp.lerp(cSnow, THREE.MathUtils.smoothstep(ny, 0.45, 0.85) * 0.92);
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  };

  // Massive sloped alpine rock buttress + overhanging rock gallery roof slab
  addM(grp, makeCliffChunk(6.0, 4.4, 2.2, 1.3), mats.cliffRock, [0, 2.2, -0.95]);
  addM(grp, makeCliffChunk(5.8, 0.95, 1.85, 4.1), mats.cliffRock, [0, 4.35, 0.15]);

  // Iconic weathered French stone gallery support piers framing road edge
  [-2.65, 2.65].forEach((px) => {
    addM(grp, new THREE.BoxGeometry(0.68, 4.2, 0.78), mats.stoneMasonry, [px, 2.1, 0.55]);
  });
  // Arched stone lintel spanning the 2 piers
  addM(grp, new THREE.BoxGeometry(6.0, 0.58, 0.82), mats.stoneMasonry, [0, 4.10, 0.55]);

  // Translucent Hanging Alpine Icicles along the rock overhang!
  for (let i = 0; i < 11; i++) {
    const ix = -2.2 + i * 0.44;
    const len = 0.34 + ((i * 37) % 5) * 0.13;
    const icicle = addM(grp, new THREE.ConeGeometry(0.052, len, 5), mats.iceCrystal, [ix, 3.82 - len * 0.5, 0.92], [Math.PI, 0, 0], false);
    icicle.receiveShadow = false;
  }

  return grp;
}

// PROP 7: Col de Turini Alpine Stone Refuge / Chalet (Landmark Building!)
function buildTuriniRefugeChalet(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_TuriniSummitRefuge';

  // Heavy stone foundation plinth + warm stucco/timber upper alpine walls
  addM(grp, new THREE.BoxGeometry(7.2, 1.65, 5.2), mats.stoneMasonry, [0, 0.825, 0]);
  addM(grp, new THREE.BoxGeometry(7.0, 2.45, 5.0), mats.chaletPlaster, [0, 2.85, 0]);
  // Timber corner quoins & eaves beams
  [[-3.48, -2.48], [3.48, -2.48], [-3.48, 2.48], [3.48, 2.48]].forEach(([cx, cz]) => {
    addM(grp, new THREE.BoxGeometry(0.24, 2.50, 0.24), mats.chaletTimber, [cx, 2.85, cz]);
  });

  // Steep pitched snow-laden Alpine gable roof (extruded triangle profile along X)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.15, 0.0);
  roofShape.lineTo( 0.0,  2.25);
  roofShape.lineTo( 3.15, 0.0);
  roofShape.lineTo( 2.80, -0.24);
  roofShape.lineTo( 0.0,  1.88);
  roofShape.lineTo(-2.80, -0.24);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 8.1, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-4.05, 4.02, 0);
  addM(grp, roofGeo, mats.chaletTimber);

  // Thick bright white snow blanket sitting cleanly on both pitched roof slopes
  [-1, 1].forEach((side) => {
    addM(grp, new THREE.BoxGeometry(8.16, 0.22, 3.82), mats.snowSmooth, [0, 5.22, side * 1.54], [side * 0.62, 0, 0]);
  });

  // Stone gable filler walls + stone chimney stack
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.5, 0); gableShape.lineTo(0, 1.9); gableShape.lineTo(2.5, 0); gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 6.96, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-3.48, 4.05, 0);
  addM(grp, gableGeo, mats.chaletPlaster);

  addM(grp, new THREE.BoxGeometry(0.86, 1.85, 0.86), mats.stoneMasonry, [-2.1, 5.95, -0.8]);
  addM(grp, new THREE.BoxGeometry(0.96, 0.14, 0.96), mats.snow, [-2.1, 6.92, -0.8]);

  // Warm Glowing Windows + Traditional Red Alpine Wooden Shutters (Front +Z facade)
  [-2.05, 0.0, 2.05].forEach((wx) => {
    // Upper floor glowing windows
    addM(grp, new THREE.PlaneGeometry(0.96, 1.12), mats.chaletWindow, [wx, 2.95, 2.52], [0, 0, 0], false);
    addM(grp, new THREE.BoxGeometry(0.36, 1.14, 0.06), mats.chaletShutter, [wx - 0.68, 2.95, 2.53]);
    addM(grp, new THREE.BoxGeometry(0.36, 1.14, 0.06), mats.chaletShutter, [wx + 0.68, 2.95, 2.53]);
    addM(grp, new THREE.BoxGeometry(1.12, 0.12, 0.24), mats.snow, [wx, 2.36, 2.58]);
  });

  // Ground-floor wooden entry door + flanking glowing tavern windows + "AUBERGE DU TURINI" sign
  addM(grp, new THREE.BoxGeometry(1.15, 1.50, 0.10), mats.chaletTimber, [0, 0.75, 2.68]);
  [-2.05, 2.05].forEach((wx) => {
    addM(grp, new THREE.PlaneGeometry(1.10, 0.92), mats.chaletWindow, [wx, 0.98, 2.72], [0, 0, 0], false);
  });
  addM(grp, new THREE.BoxGeometry(3.55, 0.62, 0.08), [mats.chaletTimber, mats.chaletTimber, mats.chaletTimber, mats.chaletTimber, mats.refugeSign, mats.chaletTimber], [0, 1.98, 2.66]);

  // Warm golden light spill pool cast onto snow outside the refuge!
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 5.4), mats.warmPool);
  spill.rotation.x = -Math.PI / 2;
  spill.position.set(0, 0.03, 4.6);
  spill.userData.isNightGlow = true;
  grp.add(spill);

  return grp;
}

// PROP 8: ACM Rallye Monte-Carlo Start / Summit Gantry (10.2m Span + Halogen Floods)
function buildMonteCarloGantry(mats) {
  const grp = new THREE.Group();
  grp.name = 'Prop_ACMMonteCarloGantry_10_2m';

  const halfSpan = 5.05;
  const archH = 5.15;

  // Twin red/white Monaco side pylons + snow-dusted steel ballast feet
  [-halfSpan, halfSpan].forEach((px) => {
    addM(grp, new THREE.BoxGeometry(1.30, 0.34, 1.38), mats.darkSteel, [px, 0.17, 0]);
    addM(grp, new THREE.BoxGeometry(1.32, 0.10, 1.40), mats.snow, [px, 0.38, 0]);
    addM(grp, new THREE.BoxGeometry(0.88, archH, 0.88), mats.acmPillar, [px, archH * 0.5 + 0.18, 0]);
  });

  // Overhead steel truss + double-sided crimson/gold RALLYE MONTE-CARLO banner
  addM(grp, new THREE.BoxGeometry(halfSpan * 2 + 0.88, 1.44, 0.78), [
    mats.acmPillar, mats.acmPillar, mats.acmPillar, mats.acmPillar,
    mats.acmBanner, mats.acmBanner
  ], [0, archH + 0.25, 0]);
  // Thick snow drift sitting cleanly on top of the overhead gantry banner!
  addM(grp, new THREE.BoxGeometry(halfSpan * 2 + 0.84, 0.14, 0.76), mats.snowSmooth, [0, archH + 1.04, 0]);

  // Twin overhead stage halogen floodlights illuminating the road start line
  [-2.4, 2.4].forEach((lx) => {
    addM(grp, new THREE.BoxGeometry(0.42, 0.22, 0.26), mats.darkSteel, [lx, archH - 0.55, 0.32], [0.45, 0, 0]);
    addM(grp, new THREE.PlaneGeometry(0.36, 0.16), mats.flareCore, [lx, archH - 0.62, 0.42], [0.45, 0, 0], false);
  });

  return grp;
}

export { createAlpinePropMaterials };
export { buildSnowAlpinePines };
export { buildStoneParapetWall };
export { buildSnowbanksAndPoles };
export { buildAlpineSignSet };
export { buildNightFlareCluster };
export { buildIceCliffGallery };
export { buildTuriniRefugeChalet };
export { buildMonteCarloGantry };
