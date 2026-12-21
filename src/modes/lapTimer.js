/**
 * 3-Sector Anti-Cheat Closed-Circuit Lap Timing & Wrapped 2P Gap helper.
 * Tracks highestSectorPassed across [0, L/3), [L/3, 2L/3), [2L/3, L) so
 * reversing across the start/finish line can never trigger a false lap.
 */
export function createLapTracker(totalLength = 1) {
  return {
    totalLength: Math.max(1, totalLength),
    lapCount: 1,
    sector: 0,
    highestSectorPassed: 0,
    prevS: null,
    lapClockSec: 0,
    bestLapSec: null,
    sectorTimes: [0, 0, 0],
    lastLapSec: null,
  };
}

export function resetLapTracker(tracker, totalLength) {
  tracker.totalLength = Math.max(1, totalLength || tracker.totalLength);
  tracker.lapCount = 1;
  tracker.sector = 0;
  tracker.highestSectorPassed = 0;
  tracker.prevS = null;
  tracker.lapClockSec = 0;
  tracker.bestLapSec = null;
  tracker.sectorTimes = [0, 0, 0];
  tracker.lastLapSec = null;
}

export function updateLapTracker(tracker, sMeters, dt, running) {
  const L = Math.max(1, tracker.totalLength);
  const s = ((sMeters % L) + L) % L;
  const sector = Math.min(2, Math.floor((s / L) * 3));
  let completedLap = false;

  if (running) {
    tracker.lapClockSec += dt;
    // Sequential sector advancement prevents cutting backward across S/F
    if (sector === tracker.highestSectorPassed + 1) {
      tracker.sectorTimes[tracker.highestSectorPassed] = tracker.lapClockSec;
      tracker.highestSectorPassed = sector;
    }
    if (
      tracker.prevS != null
      && tracker.highestSectorPassed === 2
      && tracker.prevS > L * 0.66
      && s < L * 0.34
    ) {
      completedLap = true;
      tracker.lastLapSec = tracker.lapClockSec;
      if (tracker.bestLapSec == null || tracker.lapClockSec < tracker.bestLapSec) {
        tracker.bestLapSec = tracker.lapClockSec;
      }
      tracker.lapCount += 1;
      tracker.lapClockSec = 0;
      tracker.highestSectorPassed = 0;
      tracker.sectorTimes = [0, 0, 0];
    }
  }

  tracker.sector = sector;
  tracker.prevS = s;
  return {
    completedLap,
    sector,
    lapCount: tracker.lapCount,
    lapClockSec: tracker.lapClockSec,
    bestLapSec: tracker.bestLapSec,
    lastLapSec: tracker.lastLapSec,
    highestSectorPassed: tracker.highestSectorPassed,
  };
}

export function wrappedCircuitGap(leadS, chaseS, totalLength, isLoop) {
  let gap = leadS - chaseS;
  if (isLoop && totalLength > 0) {
    const half = totalLength * 0.5;
    if (gap > half) gap -= totalLength;
    if (gap < -half) gap += totalLength;
  }
  return gap;
}
