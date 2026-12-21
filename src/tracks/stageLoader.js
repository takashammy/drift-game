/**
 * Lazy dynamic import() track loader with monotonic load-token guard
 * so rapid track switching never races and each stage lives in its own Vite chunk.
 */
const STAGE_IMPORTERS = {
  proving: () => import('./provingGround.js').then((m) => m.createProvingGround()),
  haruna_downhill: () => import('./harunaFull.js').then((m) => m.buildHighCraftHarunaStage()),
  fafe_gravel: () => import('./fafeFull.js').then((m) => m.buildFafeStage()),
  col_de_turini: () => import('./turiniFull.js').then((m) => m.buildTuriniStage()),
  irohazaka: () => import('./irohazakaFull.js').then((m) => m.buildIrohazakaStage()),
  ouninpohja: () => import('./ouninpohjaFull.js').then((m) => m.buildOuninpohjaStage()),
  pikesPeak: () => import('./pikesPeakFull.js').then((m) => m.buildPikesPeakStage()),
  hakone: () => import('./hakoneFull.js').then((m) => m.buildHakoneStage()),
  gunsai: () => import('./gunsaiFull.js').then((m) => m.buildGunsaiStage()),
};

let loadToken = 0;

export function listStageIds() {
  return Object.keys(STAGE_IMPORTERS);
}

export function hasStageId(id) {
  return id === 'gpx_import' || Object.prototype.hasOwnProperty.call(STAGE_IMPORTERS, id);
}

export function nextStageLoadToken() {
  loadToken += 1;
  return loadToken;
}

export function isLatestStageLoadToken(token) {
  return token === loadToken;
}

export async function loadStageById(trackId, customGpxDef = null) {
  const token = nextStageLoadToken();
  let track;
  if (trackId === 'gpx_import') {
    if (!customGpxDef) throw new Error('No GPX stage loaded');
    const mod = await import('./harunaFull.js');
    track = mod.buildHighCraftHarunaStage(customGpxDef);
  } else {
    const loader = STAGE_IMPORTERS[trackId];
    if (!loader) throw new Error(`Unknown trackId: ${trackId}`);
    track = await loader();
  }
  return { track, token, stale: token !== loadToken };
}

export async function parseGpxXmlLazy(xmlText, fileName) {
  const mod = await import('./harunaFull.js');
  return mod.parseGpxXml(xmlText, fileName);
}
