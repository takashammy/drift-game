const CELL_SIZE = 22;

function normalizeSample(s) {
  const x = s.pos ? s.pos.x : (s.x || 0);
  const y = s.pos ? s.pos.y : (s.y || 0);
  const z = s.pos ? s.pos.z : (s.z || 0);
  const lx = s.left ? s.left.x : (s.leftX ?? 1);
  const lz = s.left ? s.left.z : (s.leftZ ?? 0);
  const tx = s.tan ? s.tan.x : (s.tangentX ?? 0);
  const ty = s.tan ? s.tangentY : 0;
  const tz = s.tan ? s.tan.z : (s.tangentZ ?? 1);
  const bankRad = s.bankRad != null ? s.bankRad : ((s.bankDeg || 0) * Math.PI) / 180;
  return {
    x,
    y,
    z,
    lx,
    lz,
    tx,
    ty: ty ?? 0,
    tz,
    s: s.s || 0,
    yaw: s.yaw != null ? s.yaw : (s.heading || Math.atan2(tx, tz)),
    bankRad,
    halfWidth: s.halfWidth ?? null,
    curbL: s.curbL ?? 0,
    curbR: s.curbR ?? 0,
    runoffL: s.runoffL ?? 0,
    runoffR: s.runoffR ?? 0,
    runoffSurfL: s.runoffSurfL ?? null,
    runoffSurfR: s.runoffSurfR ?? null,
    surface: s.surface || null,
    gutterSide: s.gutterSide || 0,
  };
}

/**
 * Creates an O(1) spatial-hash continuous spline runtime supporting both
 * closed circuits (loop: true) and point-to-point stages (loop: false).
 */
export function createSplineRuntime(rawSamples, options = {}) {
  const loop = !!options.loop;
  const defaultHalfWidth = options.roadHalfWidth ?? 4.0;
  const wallExtra = options.wallExtra ?? 1.2;
  const crownHeight = options.crownHeight ?? 0.045;
  const gutterWidth = options.gutterWidth ?? 1.3;
  const gutterDrop = options.gutterDrop ?? 0.095;
  const curbHeight = options.curbHeight ?? 0.062;
  const fallbackSurface = options.fallbackSurface || 'tarmac';
  const runoffFallback = options.runoffFallback || (fallbackSurface === 'gravel' ? 'gravel' : 'grass');

  const pts = rawSamples.map(normalizeSample);
  const count = pts.length;
  const segCount = loop ? count : Math.max(0, count - 1);
  const totalLength = options.totalLength || (count ? pts[count - 1].s : 1);

  // Precompute unit 2D bisector tangents at every vertex so adjacent segment
  // divider planes match identically (C0-continuous height & s on tight hairpins).
  const vtxTx = new Float64Array(count);
  const vtxTz = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    let bx = 0;
    let bz = 0;
    if (count >= 2) {
      if (i > 0 || loop) {
        const prev = pts[(i - 1 + count) % count];
        const cur = pts[i];
        const dx = cur.x - prev.x;
        const dz = cur.z - prev.z;
        const len = Math.hypot(dx, dz);
        if (len > 1e-6) { bx += dx / len; bz += dz / len; }
      }
      if (i < count - 1 || loop) {
        const cur = pts[i];
        const next = pts[(i + 1) % count];
        const dx = next.x - cur.x;
        const dz = next.z - cur.z;
        const len = Math.hypot(dx, dz);
        if (len > 1e-6) { bx += dx / len; bz += dz / len; }
      }
    }
    const bLen = Math.hypot(bx, bz);
    if (bLen > 1e-6) {
      vtxTx[i] = bx / bLen;
      vtxTz[i] = bz / bLen;
    } else {
      const fLen = Math.hypot(pts[i].tx, pts[i].tz) || 1;
      vtxTx[i] = pts[i].tx / fLen;
      vtxTz[i] = pts[i].tz / fLen;
    }
  }

  // Build O(1) 2D spatial hash grid of segment midpoints/endpoints
  const grid = new Map();
  function insert(segIdx, x, z) {
    const k = `${Math.floor(x / CELL_SIZE)},${Math.floor(z / CELL_SIZE)}`;
    let bucket = grid.get(k);
    if (!bucket) {
      bucket = [];
      grid.set(k, bucket);
    }
    if (!bucket.includes(segIdx)) bucket.push(segIdx);
  }
  for (let i = 0; i < segCount; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % count];
    insert(i, a.x, a.z);
    insert(i, b.x, b.z);
    insert(i, (a.x + b.x) * 0.5, (a.z + b.z) * 0.5);
  }

  function projectSegment(segIdx, x, z) {
    const a = pts[segIdx];
    const b = pts[(segIdx + 1) % count];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const abLenSq = abx * abx + abz * abz;
    let t = abLenSq > 1e-6 ? ((x - a.x) * abx + (z - a.z) * abz) / abLenSq : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const px = a.x + abx * t;
    const pz = a.z + abz * t;
    const dx = x - px;
    const dz = z - pz;
    return { segIdx, t, px, pz, dx, dz, distSq: dx * dx + dz * dz };
  }

  function projectOntoSpline(x, z) {
    if (count < 2) {
      const p = pts[0] || { x: 0, y: 0, z: 0, lx: 1, lz: 0, tx: 0, ty: 0, tz: 1, s: 0, yaw: 0, bankRad: 0, gutterSide: 0 };
      return {
        segIdx: 0,
        t: 0,
        s: 0,
        x: p.x,
        y: p.y,
        z: p.z,
        lx: p.lx,
        lz: p.lz,
        tx: p.tx,
        ty: p.ty,
        tz: p.tz,
        yaw: p.yaw,
        bankRad: p.bankRad,
        halfWidth: p.halfWidth ?? defaultHalfWidth,
        curbL: p.curbL,
        curbR: p.curbR,
        runoffL: p.runoffL,
        runoffR: p.runoffR,
        runoffSurfL: p.runoffSurfL,
        runoffSurfR: p.runoffSurfR,
        surface: p.surface || fallbackSurface,
        gutterSide: p.gutterSide,
        lateral: (x - p.x) * p.lx + (z - p.z) * p.lz,
        dist: Math.hypot(x - p.x, z - p.z),
        slopeDs: 0,
      };
    }

    const cx = Math.floor(x / CELL_SIZE);
    const cz = Math.floor(z / CELL_SIZE);
    let best = null;
    for (let ix = cx - 1; ix <= cx + 1; ix++) {
      for (let iz = cz - 1; iz <= cz + 1; iz++) {
        const bucket = grid.get(`${ix},${iz}`);
        if (!bucket) continue;
        for (let k = 0; k < bucket.length; k++) {
          const cand = projectSegment(bucket[k], x, z);
          if (!best || cand.distSq < best.distSq) best = cand;
        }
      }
    }
    if (!best) {
      // Wider ring fallback if far off-corridor
      for (let ix = cx - 3; ix <= cx + 3; ix++) {
        for (let iz = cz - 3; iz <= cz + 3; iz++) {
          const bucket = grid.get(`${ix},${iz}`);
          if (!bucket) continue;
          for (let k = 0; k < bucket.length; k++) {
            const cand = projectSegment(bucket[k], x, z);
            if (!best || cand.distSq < best.distSq) best = cand;
          }
        }
      }
    }
    if (!best) {
      for (let i = 0; i < segCount; i++) {
        const cand = projectSegment(i, x, z);
        if (!best || cand.distSq < best.distSq) best = cand;
      }
    }

    // Refine inside-hairpin projection using shared vertex bisector planes so
    // adjacent segments hand off smoothly at t=1 <-> t=0 with zero height steps.
    let segIdx = best.segIdx;
    let t = best.t;
    let px = best.px;
    let pz = best.pz;
    let dx = best.dx;
    let dz = best.dz;
    let distSq = best.distSq;
    let bestWedgeDist = Infinity;
    for (let off = -2; off <= 2; off++) {
      let candIdx = segIdx + off;
      if (loop) {
        candIdx = ((candIdx % segCount) + segCount) % segCount;
      } else if (candIdx < 0 || candIdx >= segCount) {
        continue;
      }
      const nextIdx = (candIdx + 1) % count;
      const a = pts[candIdx];
      const b = pts[nextIdx];
      const dA = (x - a.x) * vtxTx[candIdx] + (z - a.z) * vtxTz[candIdx];
      const dB = (x - b.x) * vtxTx[nextIdx] + (z - b.z) * vtxTz[nextIdx];
      if (dA >= -1e-6 && dB <= 1e-6 && (dA - dB) > 1e-5) {
        const wt = Math.max(0, Math.min(1, dA / (dA - dB)));
        const wpx = a.x + (b.x - a.x) * wt;
        const wpz = a.z + (b.z - a.z) * wt;
        const wdx = x - wpx;
        const wdz = z - wpz;
        const wDistSq = wdx * wdx + wdz * wdz;
        if (wDistSq < bestWedgeDist && wDistSq <= best.distSq + 6.25) {
          bestWedgeDist = wDistSq;
          segIdx = candIdx;
          t = wt;
          px = wpx;
          pz = wpz;
          dx = wdx;
          dz = wdz;
          distSq = wDistSq;
        }
      }
    }

    const a = pts[segIdx];
    const b = pts[(segIdx + 1) % count];

    let lx = a.lx + (b.lx - a.lx) * t;
    let lz = a.lz + (b.lz - a.lz) * t;
    const lLen = Math.hypot(lx, lz) || 1;
    lx /= lLen;
    lz /= lLen;

    let tx = a.tx + (b.tx - a.tx) * t;
    let ty = a.ty + (b.ty - a.ty) * t;
    let tz = a.tz + (b.tz - a.tz) * t;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    const y = a.y + (b.y - a.y) * t;
    const bankRad = a.bankRad + (b.bankRad - a.bankRad) * t;
    const segLen = Math.max(0.05, Math.hypot(b.x - a.x, b.z - a.z));
    const slopeDs = (b.y - a.y) / segLen;

    let sVal = a.s + (b.s - a.s) * t;
    if (loop && b.s < a.s) {
      // Seamless wrap across segment [N-1 -> 0]
      const wrapLen = Math.max(segLen, totalLength - a.s);
      sVal = (a.s + wrapLen * t) % totalLength;
    }
    if (loop && sVal >= totalLength - 1e-4) sVal = 0;

    const dyaw = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
    const yaw = a.yaw + dyaw * t;
    const halfWidth = (a.halfWidth ?? defaultHalfWidth) + ((b.halfWidth ?? defaultHalfWidth) - (a.halfWidth ?? defaultHalfWidth)) * t;
    const lateral = dx * lx + dz * lz;

    return {
      segIdx,
      t,
      s: sVal,
      x: px,
      y,
      z: pz,
      lx,
      lz,
      tx,
      ty,
      tz,
      yaw,
      bankRad,
      halfWidth,
      curbL: Math.max(a.curbL, b.curbL),
      curbR: Math.max(a.curbR, b.curbR),
      runoffL: a.runoffL + (b.runoffL - a.runoffL) * t,
      runoffR: a.runoffR + (b.runoffR - a.runoffR) * t,
      runoffSurfL: t < 0.5 ? a.runoffSurfL : b.runoffSurfL,
      runoffSurfR: t < 0.5 ? a.runoffSurfR : b.runoffSurfR,
      surface: (t < 0.5 ? a.surface : b.surface) || fallbackSurface,
      gutterSide: t < 0.5 ? a.gutterSide : b.gutterSide,
      lateral,
      dist: Math.sqrt(distSq),
      slopeDs,
    };
  }

  function sampleHeightAndNormal(x, z) {
    const p = projectOntoSpline(x, z);
    const hw = p.halfWidth;
    const lat = p.lateral;
    const absLat = Math.abs(lat);
    const bankSlope = Math.sin(p.bankRad);
    let y = p.y + lat * bankSlope;
    let dLat = bankSlope;

    if (absLat <= hw) {
      // Subtle smooth parabolic road crown
      const u = lat / Math.max(0.5, hw);
      y += crownHeight * (1 - u * u);
      dLat += (-2 * crownHeight * u) / Math.max(0.5, hw);
    } else if (lat > hw && p.curbL > 0 && lat <= hw + p.curbL) {
      // Raised serrated FIA apex curb (left)
      y += curbHeight * (1 - 0.15 * Math.sin(p.s * 3.8));
    } else if (lat < -hw && p.curbR > 0 && -lat <= hw + p.curbR) {
      // Raised serrated FIA apex curb (right)
      y += curbHeight * (1 - 0.15 * Math.sin(p.s * 3.8));
    } else if (p.gutterSide !== 0) {
      const inGutter = (p.gutterSide > 0 && lat > hw && lat <= hw + gutterWidth)
        || (p.gutterSide < 0 && lat < -hw && lat >= -(hw + gutterWidth));
      if (inGutter) y -= gutterDrop;
    }

    // Build exact surface normal from longitudinal slope (slopeDs along tx,tz) and lateral slope (dLat along lx,lz)
    const dhx = p.tx * p.slopeDs + p.lx * dLat;
    const dhz = p.tz * p.slopeDs + p.lz * dLat;
    const inv = 1 / Math.hypot(-dhx, 1, -dhz);
    return {
      y,
      nx: -dhx * inv,
      ny: inv,
      nz: -dhz * inv,
      velYAlongVelocity(vx, vz) {
        return vx * dhx + vz * dhz;
      },
      proj: p,
    };
  }

  function sampleSurface(x, z) {
    const p = projectOntoSpline(x, z);
    const hw = p.halfWidth;
    const lat = p.lateral;
    const absLat = Math.abs(lat);

  if (p.gutterSide !== 0) {
      const onLeft = p.gutterSide > 0 && lat > hw - 0.35 && lat <= hw + gutterWidth;
      const onRight = p.gutterSide < 0 && lat < -hw + 0.35 && lat >= -(hw + gutterWidth);
      if (onLeft || onRight) {
        const inward = lat >= 0 ? -1 : 1;
        return {
          surfaceId: 'gutter',
          gutterSide: p.gutterSide,
          gutterDirX: p.lx * inward,
          gutterDirZ: p.lz * inward,
        };
      }
    }

    if (absLat <= hw) return { surfaceId: p.surface || fallbackSurface };
    if (lat > hw && p.curbL > 0 && lat <= hw + p.curbL) return { surfaceId: 'curb' };
    if (lat < -hw && p.curbR > 0 && -lat <= hw + p.curbR) return { surfaceId: 'curb' };
    if (lat > hw && p.runoffSurfL) return { surfaceId: p.runoffSurfL };
    if (lat < -hw && p.runoffSurfR) return { surfaceId: p.runoffSurfR };
    return { surfaceId: runoffFallback };
  }

  function sampleBarrier(wx, wz) {
    const p = projectOntoSpline(wx, wz);
    const hw = p.halfWidth;
    const sideExtra = p.lateral >= 0 ? (p.runoffL || wallExtra) : (p.runoffR || wallExtra);
    const limit = hw + Math.max(wallExtra, sideExtra);
    const absLat = Math.abs(p.lateral);
    if (absLat <= limit) return { penetration: 0, nx: 0, nz: 0 };
    const side = Math.sign(p.lateral) || 1;
    // Inward normal points from outer barrier back toward road centerline
    return {
      penetration: absLat - limit,
      nx: -p.lx * side,
      nz: -p.lz * side,
    };
  }

  return {
    projectOntoSpline,
    sampleHeightAndNormal,
    sampleHeight: (x, z) => sampleHeightAndNormal(x, z).y,
    sampleSurface,
    sampleBarrier,
    totalLength,
    loop,
  };
}

/**
 * Attaches continuous segment projection, height+normal sampling, and 4-corner
 * OBB barrier probing to an existing built stage without altering its 3D geometry.
 */
export function attachSplineRuntime(built, options = {}) {
  if (!built?.samples?.length) return built;
  const runtime = createSplineRuntime(built.samples, {
    loop: options.loop ?? built.loop,
    roadHalfWidth: options.roadHalfWidth ?? built.stage?.roadHalfWidth ?? 4.0,
    wallExtra: options.wallExtra ?? 1.2,
    fallbackSurface: options.fallbackSurface ?? 'tarmac',
    runoffFallback: options.runoffFallback,
    totalLength: built.totalLength,
  });
  built.splineRuntime = runtime;
  built.projectOntoSpline = runtime.projectOntoSpline;
  built.sampleHeightAndNormal = runtime.sampleHeightAndNormal;
  built.sampleBarrier = runtime.sampleBarrier;
  // Keep legacy sampleHeight/collideBounds smoothly backed by the continuous runtime
  if (!options.keepCustomHeight) {
    built.sampleHeight = runtime.sampleHeight;
  }
  return built;
}
