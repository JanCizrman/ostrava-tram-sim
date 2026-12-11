import type { StopPoint } from './trackGraph.ts';
import type { NetworkTramPosition, TrackNetwork } from './trackNetwork.ts';

export const DEFAULT_TRAM_TOTAL_LENGTH_M = 23.2;
export const DEFAULT_NOSE_MARGIN_M = 1.25;
export const DOOR_OFFSETS_FROM_JOINT: readonly number[] = [-8.6, -4.0, 3.8, 8.4];
const DOOR_HALF_WIDTH_M = 0.65;

export interface PlatformGeometryLike {
  readonly stopId: number;
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly length: number;
}

export interface PlatformSpawnResult {
  readonly spawnS: number;
  readonly frontNoseS: number;
  readonly rearTailS: number;
  readonly platformStartS: number;
  readonly platformEndS: number;
  readonly allDoorsInside: boolean;
  readonly frontClearanceMeters: number;
}

/**
 * Computes longitudinal spawn coordinate `spawnS` (joint center) so the tram front nose stops
 * 1.0-1.5 m before the forward end of the platform (`platformEndS`) and all doors fit inside
 * the platform bounds without overhanging into a downstream intersection.
 */
export function computePlatformSpawnS(
  platformCenterS: number,
  platformLength: number,
  tramTotalLength = DEFAULT_TRAM_TOTAL_LENGTH_M,
  noseMarginMeters = DEFAULT_NOSE_MARGIN_M,
  doorOffsets: readonly number[] = DOOR_OFFSETS_FROM_JOINT
): PlatformSpawnResult {
  const safePlatLen = Math.max(8, platformLength);
  const safeTramLen = Math.max(8, tramTotalLength);
  const safeMargin = Math.max(1.0, Math.min(2.0, noseMarginMeters));

  const platformHalf = safePlatLen * 0.5;
  const platformStartS = platformCenterS - platformHalf;
  const platformEndS = platformCenterS + platformHalf;
  const tramHalf = safeTramLen * 0.5;

  const idealSpawnS = platformEndS - safeMargin - tramHalf;
  const maxSpawnS = platformEndS - Math.min(safeMargin, 1.0) - tramHalf;
  const slack = Math.max(0, (safePlatLen - safeTramLen) * 0.5);
  const minSpawnS = platformStartS + Math.min(0.5, slack) + tramHalf;

  const spawnS =
    minSpawnS <= maxSpawnS
      ? Math.max(minSpawnS, Math.min(maxSpawnS, idealSpawnS))
      : Math.min(maxSpawnS, platformCenterS);

  const frontNoseS = spawnS + tramHalf;
  const rearTailS = spawnS - tramHalf;
  const scale = safeTramLen / DEFAULT_TRAM_TOTAL_LENGTH_M;

  let allDoorsInside = true;
  for (const rawOffset of doorOffsets) {
    const doorCenter = spawnS + rawOffset * scale;
    if (
      doorCenter - DOOR_HALF_WIDTH_M < platformStartS - 0.05 ||
      doorCenter + DOOR_HALF_WIDTH_M > platformEndS + 0.05
    ) {
      allDoorsInside = false;
      break;
    }
  }

  return {
    spawnS,
    frontNoseS,
    rearTailS,
    platformStartS,
    platformEndS,
    allDoorsInside,
    frontClearanceMeters: platformEndS - frontNoseS,
  };
}

function findClosestOffsetOnEdge(
  network: TrackNetwork,
  edgeId: number,
  edgeLength: number,
  forward: 1 | -1,
  targetX: number,
  targetZ: number
): { offset: number; dist: number } {
  const step = Math.max(0.8, Math.min(2.0, edgeLength / 8));
  let bestOffset = edgeLength * 0.5;
  let bestDistSq = Infinity;

  for (let s = 0; s <= edgeLength; s += step) {
    const sample = network.sampleEdge(edgeId, forward, s);
    const dSq = (sample.x - targetX) ** 2 + (sample.z - targetZ) ** 2;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestOffset = s;
    }
  }

  let win = step;
  for (let iter = 0; iter < 5; iter++) {
    const lo = Math.max(0, bestOffset - win);
    const hi = Math.min(edgeLength, bestOffset + win);
    const mid1 = lo + (hi - lo) * 0.333;
    const mid2 = lo + (hi - lo) * 0.667;
    for (const cand of [lo, mid1, bestOffset, mid2, hi]) {
      const sample = network.sampleEdge(edgeId, forward, cand);
      const dSq = (sample.x - targetX) ** 2 + (sample.z - targetZ) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestOffset = cand;
      }
    }
    win *= 0.45;
  }

  return { offset: bestOffset, dist: Math.sqrt(bestDistSq) };
}

export interface PlatformSpawnCandidate {
  readonly stop: StopPoint;
  readonly platform: PlatformGeometryLike | null;
}

/**
 * Evaluates one or more origin stop/platform pairs (useful at multi-platform terminal loops)
 * and picks the spawn position aligned alongside the platform pointing toward `nextStop`.
 */
export function findPlatformAlignedSpawnForCandidates(
  network: TrackNetwork,
  originCandidates: readonly PlatformSpawnCandidate[],
  nextStop: StopPoint | null,
  tramTotalLength = DEFAULT_TRAM_TOTAL_LENGTH_M,
  noseMarginMeters = DEFAULT_NOSE_MARGIN_M
): NetworkTramPosition {
  if (originCandidates.length === 0) {
    return network.findInitialSpawnPosition();
  }

  const edges = network.getEdges();
  let bestScore = Infinity;
  let bestPos: NetworkTramPosition | null = null;

  for (const cand of originCandidates) {
    const originStop = cand.stop;
    const platform = cand.platform;
    const targetX = platform ? platform.x : originStop.x;
    const targetZ = platform ? platform.z : originStop.z;
    const platformLength = platform ? platform.length : 26;

    const desiredDx = nextStop ? nextStop.x - originStop.x : 0;
    const desiredDz = nextStop ? nextStop.z - originStop.z : -1;
    const desiredLen = Math.hypot(desiredDx, desiredDz) || 1;
    const ux = desiredDx / desiredLen;
    const uz = desiredDz / desiredLen;

    const spawnCalc = computePlatformSpawnS(0, platformLength, tramTotalLength, noseMarginMeters);
    const deltaS = spawnCalc.spawnS;

    const localCandidates: {
      pos: NetworkTramPosition;
      lateralDist: number;
      alignDot: number;
      hasNext: boolean;
      backRoom: number;
      forwardRoom: number;
    }[] = [];

    for (const edge of edges) {
      if (edge.length < 6) continue;
      for (const forward of [1, -1] as const) {
        if (edge.oneway && forward === -1) continue;
        const closest = findClosestOffsetOnEdge(
          network,
          edge.id,
          edge.length,
          forward,
          targetX,
          targetZ
        );
        if (closest.dist > 45) continue;

        const centerPos: NetworkTramPosition = {
          edgeId: edge.id,
          forward,
          offsetOnEdge: closest.offset,
          passedEdges: [],
        };
        const alignedPos = network.advanceAlongPath(centerPos, deltaS);
        const alignedSample = network.sampleFromPosition(alignedPos, 0);
        const centerSample = network.sampleEdge(edge.id, forward, closest.offset);
        const alignDot = centerSample.tangentX * ux + centerSample.tangentZ * uz;
        const hasNext = network.getNextDirectedEdge(alignedPos.edgeId, alignedPos.forward) !== null;
        const backRoom = network.distanceToDeadEndBackward(alignedPos, 20);

        const aheadSample = network.sampleFromPosition(alignedPos, tramTotalLength * 0.5 + 8);
        const forwardRoom = Math.hypot(
          aheadSample.x - alignedSample.x,
          aheadSample.z - alignedSample.z
        );

        localCandidates.push({
          pos: alignedPos,
          lateralDist: closest.dist,
          alignDot,
          hasNext,
          backRoom,
          forwardRoom,
        });
      }
    }

    const near = localCandidates.filter((c) => c.lateralDist <= 10);
    const pool = near.length > 0 ? near : localCandidates;

    for (const c of pool) {
      const lateralPenalty = Math.abs(c.lateralDist - (platform ? 2.45 : 0)) * 2.5;
      const directionPenalty = (1 - c.alignDot) * 35;
      const deadEndBackPenalty = c.backRoom < 12 ? 90 : 0;
      const deadEndFwdPenalty = !c.hasNext && c.forwardRoom < 8 ? 140 : 0;
      const noPlatformPenalty = platform ? 0 : 12;
      const score =
        lateralPenalty +
        directionPenalty +
        deadEndBackPenalty +
        deadEndFwdPenalty +
        noPlatformPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestPos = c.pos;
      }
    }
  }

  return (
    bestPos ??
    network.findInitialSpawnPosition(
      { x: originCandidates[0].stop.x, z: originCandidates[0].stop.z },
      48
    )
  );
}

/**
 * Places the tram along the track adjacent to a single origin stop/platform.
 */
export function findPlatformAlignedSpawn(
  network: TrackNetwork,
  originStop: StopPoint,
  nextStop: StopPoint | null,
  platform: PlatformGeometryLike | null,
  tramTotalLength = DEFAULT_TRAM_TOTAL_LENGTH_M,
  noseMarginMeters = DEFAULT_NOSE_MARGIN_M
): NetworkTramPosition {
  return findPlatformAlignedSpawnForCandidates(
    network,
    [{ stop: originStop, platform }],
    nextStop,
    tramTotalLength,
    noseMarginMeters
  );
}
