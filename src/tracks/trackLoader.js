import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { disposeObject3D } from '../engine/dispose.js';
import { buildPacenotes, nextCornerFrom } from './pacenotes.js';
import {
  buildCedarsAndValley,
  buildConvexMirror,
  buildDrainageGutter,
  buildGuardrailModule,
  buildJapaneseSignSet,
  buildRetainingWall,
  buildSodiumStreetlamp,
  buildStartAreaLandmark,
  createTougePropMaterials,
} from './props/tougePackA.js';
import {
  buildChicaneBarriers,
  buildCrestFenceKit,
  buildMossyBoulders,
  buildNordicTrees,
  buildRallyTimingArch,
  buildSpectatorCluster,
  buildSpectatorTape,
  buildStageBoards,
  createWrcPropMaterials,
} from './props/wrcPackB.js';
import {
  buildAlpineSignSet,
  buildIceCliffGallery,
  buildMonteCarloGantry,
  buildNightFlareCluster,
  buildSnowAlpinePines,
  buildSnowbanksAndPoles,
  buildStoneParapetWall,
  buildTuriniRefugeChalet,
  createAlpinePropMaterials,
} from './props/alpinePackC.js';
import { alongRoadYaw, instanceProp, placeProp } from './props/instanceProp.js';

const SAMPLE_METERS = 3;
const GUTTER_WIDTH = 1.3;
const GUTTER_DROP = 0.095;
const GRID_SIZE = 12;

export function loadStage(stage) {
  const samples = sampleCenterline(stage);
  const totalLength = samples[samples.length - 1].s;
  const pacenotes = buildPacenotes(samples);
  const grid = buildGrid(samples);
  const group = new THREE.Group();
  group.name = stage.id || 'Stage';

  const surfaceMeshes = [buildTerrain(samples, stage), buildRoad(samples, stage)];
  const gutterMesh = buildGutter(samples, stage);
  if (gutterMesh) surfaceMeshes.push(gutterMesh);
  surfaceMeshes.push(buildLaneMarks(samples, stage));
  group.add(mergeSurfaceMeshes(surfaceMeshes));
  addBiomeProps(group, samples, stage);

  const start = samples[Math.min(2, samples.length - 1)];
  const startS = start.s;
  const spawns = {
    start: { x: start.x, z: start.z, yaw: start.heading },
    skidpad: { x: start.x, z: start.z, yaw: start.heading },
    touge: { x: start.x, z: start.z, yaw: start.heading },
    gravel: { x: start.x, z: start.z, yaw: start.heading },
    snow: { x: start.x, z: start.z, yaw: start.heading },
    ramp: { x: start.x, z: start.z, yaw: start.heading },
    slalom: { x: start.x, z: start.z, yaw: start.heading },
  };

  const finishLineS = stage.loop ? Math.max(1, totalLength - startS) : Math.max(1, totalLength - 6 - startS);

  function nearest(x, z) {
    return nearestSample(samples, grid, x, z);
  }

  function sampleHeight(x, z) {
    const hit = nearest(x, z);
    const roadHalf = stage.roadWidth * 0.5;
    const lat = hit.lateral;
    const bank = Math.tan(THREE.MathUtils.degToRad(hit.sample.bankDeg || 0));
    if (Math.abs(lat) <= roadHalf) return hit.sample.y + lat * bank;
    const gutterSide = hit.sample.gutterSide || 0;
    if (gutterSide !== 0) {
      const inner = gutterSide > 0 ? lat > roadHalf && lat <= roadHalf + GUTTER_WIDTH : lat < -roadHalf && lat >= -(roadHalf + GUTTER_WIDTH);
      if (inner) return hit.sample.y + Math.sign(lat) * roadHalf * bank - GUTTER_DROP;
    }
    const shoulder = Math.max(0, Math.abs(lat) - roadHalf);
    return hit.sample.y + Math.sign(lat || 1) * roadHalf * bank - Math.min(4.5, shoulder * 0.18);
  }

  function sampleSurface(x, z) {
    const hit = nearest(x, z);
    const roadHalf = stage.roadWidth * 0.5;
    const lat = hit.lateral;
    const gutterSide = hit.sample.gutterSide || 0;
    if (gutterSide !== 0) {
      const onLeft = gutterSide > 0 && lat > roadHalf - 0.05 && lat <= roadHalf + GUTTER_WIDTH;
      const onRight = gutterSide < 0 && lat < -roadHalf + 0.05 && lat >= -(roadHalf + GUTTER_WIDTH);
      if (onLeft || onRight) {
        const inward = lat >= 0 ? -1 : 1;
        return {
          surfaceId: 'gutter',
          gutterDirX: hit.sample.leftX * inward,
          gutterDirZ: hit.sample.leftZ * inward,
        };
      }
    }
    if (Math.abs(lat) <= roadHalf + 0.35) {
      return { surfaceId: hit.sample.surface || 'tarmac' };
    }
    return { surfaceId: stage.discipline === 'rally' ? 'gravel' : 'tarmac' };
  }

  function collideBounds(pos, vel) {
    const hit = nearest(pos.x, pos.z);
    const limit = stage.roadWidth * 0.5 + 1.15;
    if (Math.abs(hit.lateral) <= limit) return { hit: false, impulse: 0 };
    const side = Math.sign(hit.lateral) || 1;
    const targetLat = side * limit;
    const push = targetLat - hit.lateral;
    pos.x += hit.sample.leftX * push;
    pos.z += hit.sample.leftZ * push;
    const nx = hit.sample.leftX * side;
    const nz = hit.sample.leftZ * side;
    const vn = vel.x * nx + vel.z * nz;
    let impulse = 0;
    if (vn > 0) {
      vel.x -= 1.35 * vn * nx;
      vel.z -= 1.35 * vn * nz;
      vel.x *= 0.86;
      vel.z *= 0.86;
      impulse = Math.abs(vn);
    }
    return { hit: true, impulse };
  }

  function shiftNote(note) {
    if (!note) return note;
    return {
      ...note,
      sMeters: Math.max(0, note.sMeters - startS),
      turnInS: note.turnInS == null ? undefined : Math.max(0, note.turnInS - startS),
    };
  }

  function getProgress(pos) {
    const hit = nearest(pos.x, pos.z);
    const next = nextCornerFrom(pacenotes, hit.sample.s);
    const sMeters = Math.max(0, hit.sample.s - startS);
    return {
      sMeters,
      rawS: hit.sample.s,
      totalLength: finishLineS,
      progress01: finishLineS > 0 ? THREE.MathUtils.clamp(sMeters / finishLineS, 0, 1) : 0,
      lateralOffset: hit.lateral,
      headingYaw: hit.sample.heading,
      nextCorner: shiftNote(next),
    };
  }

  function dispose() {
    disposeObject3D(group, { disposeTextures: true });
  }

  return {
    group,
    samples,
    spawns,
    sampleHeight,
    sampleSurface,
    collideBounds,
    getProgress,
    guardrailDistance(x, z) {
      const hit = nearest(x, z);
      return Math.max(0, stage.roadWidth * 0.5 + 1.15 - Math.abs(hit.lateral));
    },
    pacenotes,
    finishLineS,
    totalLength,
    stage,
    dispose,
  };
}

function sampleCenterline(stage) {
  const pts = stage.points.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  const curve = new THREE.CatmullRomCurve3(pts, !!stage.loop, 'catmullrom', 0.35);
  const length = curve.getLength();
  const count = Math.max(8, Math.ceil(length / SAMPLE_METERS));
  const samples = [];
  for (let i = 0; i <= count; i++) {
    const u = stage.loop ? (i % count) / count : i / count;
    if (stage.loop && i === count) break;
    const p = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();
    const left = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), tangent);
    if (left.lengthSq() < 1e-6) left.set(1, 0, 0);
    left.normalize();
    const heading = Math.atan2(tangent.x, tangent.z);
    const src = nearestSource(stage.points, p);
    samples.push({
      x: p.x,
      y: p.y,
      z: p.z,
      s: u * length,
      heading,
      tangentX: tangent.x,
      tangentY: tangent.y,
      tangentZ: tangent.z,
      leftX: left.x,
      leftZ: left.z,
      bankDeg: src.bankDeg || 0,
      surface: src.surface || (stage.discipline === 'rally' ? 'gravel' : 'tarmac'),
      gutterSide: src.gutterSide || 0,
      curvature: 0,
      radius: Infinity,
    });
  }
  if (!stage.loop) samples[samples.length - 1].s = length;
  for (let i = 1; i < samples.length - 1; i++) {
    const prev = samples[i - 1];
    const next = samples[i + 1];
    let dHeading = next.heading - prev.heading;
    dHeading = Math.atan2(Math.sin(dHeading), Math.cos(dHeading));
    const ds = Math.max(0.5, next.s - prev.s);
    const curvature = dHeading / ds;
    samples[i].curvature = curvature;
    samples[i].radius = Math.abs(curvature) > 1e-4 ? 1 / Math.abs(curvature) : Infinity;
  }
  samples[0].curvature = samples[1].curvature;
  samples[0].radius = samples[1].radius;
  samples[samples.length - 1].curvature = samples[samples.length - 2].curvature;
  samples[samples.length - 1].radius = samples[samples.length - 2].radius;
  return samples;
}

function nearestSource(points, p) {
  let best = points[0];
  let bestD = Infinity;
  for (const point of points) {
    const d = (point.x - p.x) ** 2 + (point.z - p.z) ** 2;
    if (d < bestD) {
      bestD = d;
      best = point;
    }
  }
  return best;
}

function buildRoad(samples, stage) {
  const half = stage.roadWidth * 0.5;
  const positions = [];
  const colors = [];
  const normals = [];
  const indices = [];
  samples.forEach((sample, index) => {
    const bank = Math.tan(THREE.MathUtils.degToRad(sample.bankDeg || 0));
    const color = surfaceColor(sample.surface);
    pushEdge(positions, colors, normals, sample, half, bank, color);
    pushEdge(positions, colors, normals, sample, -half, bank, color);
    if (index < samples.length - 1) {
      const a = index * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  if (stage.loop) {
    const a = (samples.length - 1) * 2;
    indices.push(a, a + 1, 0, a + 1, 1, 0);
  }
  return meshFrom(positions, colors, normals, indices, 'StageRoad', 0.86);
}

function buildGutter(samples, stage) {
  const half = stage.roadWidth * 0.5;
  const positions = [];
  const colors = [];
  const normals = [];
  const indices = [];
  let vert = 0;
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    if (!a.gutterSide && !b.gutterSide) continue;
    const side = a.gutterSide || b.gutterSide;
    const inner = side > 0 ? half : -half;
    const outer = side > 0 ? half + GUTTER_WIDTH : -(half + GUTTER_WIDTH);
    const bank = Math.tan(THREE.MathUtils.degToRad(a.bankDeg || 0));
    const yA = a.y + inner * bank - GUTTER_DROP;
    const yB = b.y + inner * bank - GUTTER_DROP;
    const color = [0.42, 0.45, 0.48];
    positions.push(
      a.x + a.leftX * inner, yA, a.z + a.leftZ * inner,
      a.x + a.leftX * outer, yA, a.z + a.leftZ * outer,
      b.x + b.leftX * inner, yB, b.z + b.leftZ * inner,
      b.x + b.leftX * outer, yB, b.z + b.leftZ * outer,
    );
    for (let k = 0; k < 4; k++) {
      colors.push(...color);
      normals.push(0, 1, 0);
    }
    indices.push(vert, vert + 1, vert + 2, vert + 1, vert + 3, vert + 2);
    vert += 4;
  }
  if (!indices.length) return null;
  return meshFrom(positions, colors, normals, indices, 'StageGutter', 0.94);
}

function buildLaneMarks(samples, stage) {
  const positions = [];
  const colors = [];
  const normals = [];
  const indices = [];
  let vert = 0;
  const half = stage.roadWidth * 0.5;
  for (let i = 0; i < samples.length - 1; i += 2) {
    const a = samples[i];
    const b = samples[Math.min(samples.length - 1, i + 1)];
    const bank = Math.tan(THREE.MathUtils.degToRad(a.bankDeg || 0));
    [-half + 0.18, half - 0.18].forEach((lat) => {
      const y = 0.02;
      positions.push(
        a.x + a.leftX * lat, a.y + lat * bank + y, a.z + a.leftZ * lat,
        a.x + a.leftX * (lat + Math.sign(lat) * -0.12), a.y + lat * bank + y, a.z + a.leftZ * (lat + Math.sign(lat) * -0.12),
        b.x + b.leftX * lat, b.y + lat * bank + y, b.z + b.leftZ * lat,
        b.x + b.leftX * (lat + Math.sign(lat) * -0.12), b.y + lat * bank + y, b.z + b.leftZ * (lat + Math.sign(lat) * -0.12),
      );
      const white = stage.discipline === 'rally' ? [0.95, 0.95, 0.92] : [0.96, 0.97, 0.98];
      for (let k = 0; k < 4; k++) {
        colors.push(...white);
        normals.push(0, 1, 0);
      }
      indices.push(vert, vert + 1, vert + 2, vert + 1, vert + 3, vert + 2);
      vert += 4;
    });
    if (i % 6 === 0) {
      const lat = 0;
      positions.push(
        a.x + a.leftX * (lat - 0.06), a.y + yLift(a, lat), a.z + a.leftZ * (lat - 0.06),
        a.x + a.leftX * (lat + 0.06), a.y + yLift(a, lat), a.z + a.leftZ * (lat + 0.06),
        b.x + b.leftX * (lat - 0.06), b.y + yLift(b, lat), b.z + b.leftZ * (lat - 0.06),
        b.x + b.leftX * (lat + 0.06), b.y + yLift(b, lat), b.z + b.leftZ * (lat + 0.06),
      );
      const yellow = [0.98, 0.82, 0.18];
      for (let k = 0; k < 4; k++) {
        colors.push(...yellow);
        normals.push(0, 1, 0);
      }
      indices.push(vert, vert + 1, vert + 2, vert + 1, vert + 3, vert + 2);
      vert += 4;
    }
  }
  return meshFrom(positions, colors, normals, indices, 'StageMarks', 0.5);
}

function yLift(sample, lat) {
  const bank = Math.tan(THREE.MathUtils.degToRad(sample.bankDeg || 0));
  return sample.y + lat * bank + 0.025;
}

function buildTerrain(samples, stage) {
  const half = stage.roadWidth * 0.5;
  const positions = [];
  const colors = [];
  const normals = [];
  const indices = [];
  const grass = stage.biome === 'portugal_gravel'
    ? [0.45, 0.40, 0.28]
    : stage.biome === 'alpine_snow'
      ? [0.78, 0.84, 0.88]
      : [0.27, 0.40, 0.24];
  samples.forEach((sample, index) => {
    const bank = Math.tan(THREE.MathUtils.degToRad(sample.bankDeg || 0));
    [-1, 1].forEach((side) => {
      const edge = side * (half + 0.2);
      const far = side * (half + 16);
      positions.push(
        sample.x + sample.leftX * edge, sample.y + edge * bank - 0.04, sample.z + sample.leftZ * edge,
        sample.x + sample.leftX * far, sample.y + edge * bank - 2.4, sample.z + sample.leftZ * far,
      );
      colors.push(...grass, ...grass);
      normals.push(0, 1, 0, 0, 1, 0);
    });
    if (index < samples.length - 1) {
      const base = index * 4;
      indices.push(base, base + 1, base + 4, base + 1, base + 5, base + 4);
      indices.push(base + 2, base + 6, base + 3, base + 3, base + 6, base + 7);
    }
  });
  return meshFrom(positions, colors, normals, indices, 'StageTerrain', 0.96);
}

function addBiomeProps(group, samples, stage) {
  if (stage.biome === 'portugal_gravel') addPortugalProps(group, samples, stage);
  else if (stage.biome === 'alpine_snow') addAlpineProps(group, samples, stage);
  else addTougeProps(group, samples, stage);
  if (stage.id === 'irohazaka') addRetainingWalls(group, samples, stage);
}

function addAlpineProps(group, samples, stage) {
  const mats = createAlpinePropMaterials();
  group.userData.propMaterials = mats;
  const half = stage.roadWidth * 0.5;
  const pines = [];
  const walls = [];
  const banks = [];
  const signs = [];
  const flares = [];
  const cliffs = [];
  samples.forEach((sample, index) => {
    if (index % 4 === 0) {
      pines.push(poseAt(sample, half + 7.4, 0, sample.heading));
      pines.push(poseAt(sample, -(half + 7.8), 0, sample.heading + 0.4));
    }
    if (index % 2 === 0) walls.push(poseAt(sample, half + 1.15, 0, alongRoadYaw(sample.heading)));
    if (index % 6 === 0) banks.push(poseAt(sample, -(half + 1.5), 0, alongRoadYaw(sample.heading)));
    if (index % 16 === 0) signs.push(poseAt(sample, half + 2.4, 0, sample.heading));
    if (stage.defaultNight && index % 12 === 0) flares.push(poseAt(sample, -(half + 2.2), 0, sample.heading));
    if (index % 22 === 0) cliffs.push(poseAt(sample, half + 4.6, 0, alongRoadYaw(sample.heading)));
  });
  group.add(instanceProp(buildSnowAlpinePines(mats), pines, 'SnowAlpinePines'));
  group.add(instanceProp(buildStoneParapetWall(mats), walls, 'StoneParapet'));
  group.add(instanceProp(buildSnowbanksAndPoles(mats), banks, 'SnowbanksAndPoles'));
  group.add(instanceProp(buildAlpineSignSet(mats), signs, 'AlpineSigns'));
  if (flares.length) group.add(instanceProp(buildNightFlareCluster(mats), flares, 'NightFlares'));
  group.add(instanceProp(buildIceCliffGallery(mats), cliffs, 'IceCliffGallery'));
  const start = samples[0];
  const finish = samples[samples.length - 1];
  group.add(placeProp(buildTuriniRefugeChalet(mats), poseAt(start, -(half + 8.5), 0, start.heading)));
  group.add(placeProp(buildMonteCarloGantry(mats), poseAt(finish, 0, 0, finish.heading)));
}

function addRetainingWalls(group, samples, stage) {
  const mats = group.userData.propMaterials || createTougePropMaterials();
  group.userData.propMaterials = mats;
  const half = stage.roadWidth * 0.5;
  const walls = [];
  samples.forEach((sample, index) => {
    if (index % 2 !== 0) return;
    const side = sample.gutterSide ? -sample.gutterSide : -1;
    const gutterOuter = half + GUTTER_WIDTH;
    const wallHalfDepth = 1.6;
    walls.push(poseAt(sample, side * (gutterOuter + 1.4 + wallHalfDepth), 0, alongRoadYaw(sample.heading)));
  });
  group.add(instanceProp(buildRetainingWall(mats), walls, 'RetainingWalls'));
}

function addTougeProps(group, samples, stage) {
  const mats = createTougePropMaterials();
  group.userData.propMaterials = mats;
  const half = stage.roadWidth * 0.5;
  const rail = [];
  const gutters = [];
  const mirrors = [];
  const signs = [];
  const lamps = [];
  const trees = [];
  samples.forEach((sample, index) => {
    if (index % 2 === 0) {
      const side = sample.gutterSide ? -sample.gutterSide : 1;
      rail.push(poseAt(sample, side * (half + 1.05), 0, alongRoadYaw(sample.heading)));
    }
    if (sample.gutterSide && index % 2 === 0) {
      gutters.push(poseAt(sample, sample.gutterSide * (half + 0.56), -0.17, alongRoadYaw(sample.heading)));
    }
    if (sample.radius < 36 && index % 5 === 0) {
      const side = sample.gutterSide || 1;
      mirrors.push(poseAt(sample, side * (half + 1.6), 0, sample.heading));
      signs.push(poseAt(sample, -side * (half + 1.4), 0, sample.heading));
    }
    if (index % 10 === 0) lamps.push(poseAt(sample, half + 2.1, 0, sample.heading));
    if (index % 4 === 0) {
      trees.push(poseAt(sample, -(half + 7.5), 0, sample.heading + 0.4));
      trees.push(poseAt(sample, half + 8.2, 0, sample.heading - 0.2));
    }
  });
  group.add(instanceProp(buildGuardrailModule(mats, false), rail, 'Guardrails'));
  if (gutters.length) group.add(instanceProp(buildDrainageGutter(mats), gutters, 'DrainageGutters'));
  if (mirrors.length) group.add(instanceProp(buildConvexMirror(mats), mirrors, 'HairpinMirrors'));
  if (signs.length) group.add(instanceProp(buildJapaneseSignSet(mats), signs, 'TougeSigns'));
  group.add(instanceProp(buildSodiumStreetlamp(mats, true), lamps, 'Streetlamps'));
  group.add(instanceProp(buildCedarsAndValley(mats), trees, 'CedarsAndValley'));
  const start = samples[0];
  group.add(placeProp(buildStartAreaLandmark(mats), poseAt(start, half + 6.4, 0, start.heading)));
}

function addPortugalProps(group, samples, stage) {
  const mats = createWrcPropMaterials();
  group.userData.propMaterials = mats;
  const half = stage.roadWidth * 0.5;
  const pines = [];
  const rocks = [];
  const stakes = [];
  const boards = [];
  const barriers = [];
  const spectators = [];
  const fences = [];
  samples.forEach((sample, index) => {
    if (index % 5 === 0) {
      pines.push(poseAt(sample, half + 7.2, 0, sample.heading));
      pines.push(poseAt(sample, -(half + 7.8), 0, sample.heading + 0.5));
    }
    if (index % 7 === 0) rocks.push(poseAt(sample, (index % 2 ? 1 : -1) * (half + 2.4), 0, 0));
    if (index % 3 === 0) stakes.push(poseAt(sample, half + 1.5, 0, alongRoadYaw(sample.heading)));
    if (index % 18 === 0) boards.push(poseAt(sample, -(half + 2.2), 0, sample.heading));
    if (sample.radius < 40 && index % 6 === 0) barriers.push(poseAt(sample, (half + 1.8), 0, alongRoadYaw(sample.heading)));
    if (index % 20 === 0) spectators.push(poseAt(sample, -(half + 4.4), 0, sample.heading));
    if (index % 24 === 0) fences.push(poseAt(sample, half + 3.2, 0, alongRoadYaw(sample.heading)));
  });
  group.add(instanceProp(buildNordicTrees(mats), pines, 'NordicTrees'));
  group.add(instanceProp(buildMossyBoulders(mats), rocks, 'MossyBoulders'));
  group.add(instanceProp(buildSpectatorTape(mats), stakes, 'SpectatorTape'));
  group.add(instanceProp(buildStageBoards(mats), boards, 'StageBoards'));
  if (barriers.length) group.add(instanceProp(buildChicaneBarriers(mats), barriers, 'ChicaneBarriers'));
  group.add(instanceProp(buildSpectatorCluster(mats), spectators, 'Spectators'));
  group.add(instanceProp(buildCrestFenceKit(mats), fences, 'CrestFences'));
  const finish = samples[samples.length - 1];
  group.add(placeProp(buildRallyTimingArch(mats), poseAt(finish, 0, 0, finish.heading)));
}

function poseAt(sample, lat, y, yaw) {
  return {
    x: sample.x + sample.leftX * lat,
    y: sample.y + y,
    z: sample.z + sample.leftZ * lat,
    yaw,
  };
}

function pushEdge(positions, colors, normals, sample, lat, bank, color) {
  positions.push(sample.x + sample.leftX * lat, sample.y + lat * bank, sample.z + sample.leftZ * lat);
  colors.push(...color);
  normals.push(0, 1, 0);
}

function mergeSurfaceMeshes(meshes) {
  const geos = meshes.map((mesh) => {
    const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    if (!geo.getAttribute('uv')) {
      const count = geo.getAttribute('position').count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    mesh.geometry.dispose();
    return geo;
  });
  const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
  if (geos.length > 1) geos.forEach((geo) => geo.dispose());
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.02 });
  const mesh = new THREE.Mesh(merged || geos[0], material);
  mesh.name = 'StageSurface';
  mesh.receiveShadow = true;
  return mesh;
}

function meshFrom(positions, colors, normals, indices, name, roughness) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness: 0.02 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

function surfaceColor(surface) {
  if (surface === 'gravel') return [0.62, 0.46, 0.28];
  if (surface === 'snow') return [0.82, 0.88, 0.93];
  return [0.18, 0.20, 0.24];
}

function buildGrid(samples) {
  const grid = new Map();
  samples.forEach((sample, index) => {
    const key = cellKey(sample.x, sample.z);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(index);
  });
  return grid;
}

function nearestSample(samples, grid, x, z) {
  const cx = Math.floor(x / GRID_SIZE);
  const cz = Math.floor(z / GRID_SIZE);
  let best = 0;
  let bestD = Infinity;
  for (let ix = cx - 2; ix <= cx + 2; ix++) {
    for (let iz = cz - 2; iz <= cz + 2; iz++) {
      const bucket = grid.get(`${ix},${iz}`);
      if (!bucket) continue;
      for (const index of bucket) {
        const sample = samples[index];
        const d = (sample.x - x) ** 2 + (sample.z - z) ** 2;
        if (d < bestD) {
          bestD = d;
          best = index;
        }
      }
    }
  }
  if (bestD === Infinity) {
    samples.forEach((sample, index) => {
      const d = (sample.x - x) ** 2 + (sample.z - z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = index;
      }
    });
  }
  const sample = samples[best];
  const dx = x - sample.x;
  const dz = z - sample.z;
  const lateral = dx * sample.leftX + dz * sample.leftZ;
  return { sample, lateral, index: best };
}

function cellKey(x, z) {
  return `${Math.floor(x / GRID_SIZE)},${Math.floor(z / GRID_SIZE)}`;
}
