import type { Vec2 } from './trackGraph.ts';
import type { NetworkTramPosition, TrackNetwork } from './trackNetwork.ts';

export interface SlowZoneSample {
  readonly x: number;
  readonly z: number;
  readonly heading: number;
}

export interface SlowZoneSegment {
  readonly id: string;
  readonly edgeId: number;
  readonly forward: 1 | -1;
  readonly startOffset: number;
  readonly endOffset: number;
  readonly lengthMeters: number;
  readonly limitKmh: number;
  readonly x: number;
  readonly z: number;
  readonly endX: number;
  readonly endZ: number;
  readonly heading: number;
  readonly endHeading: number;
  readonly samples: readonly SlowZoneSample[];
}

export interface SlowZoneEvaluation {
  readonly active: boolean;
  readonly limitKmh: number | null;
  readonly upcomingMeters: number | null;
  readonly zone: SlowZoneSegment | null;
}

export type TrackHazardKind = 'car_on_track' | 'pedestrian_crossing';
export type TrackHazardState = 'active' | 'clearing' | 'cleared' | 'hit';

export interface TrackHazard {
  readonly id: string;
  readonly kind: TrackHazardKind;
  state: TrackHazardState;
  readonly edgeId: number;
  readonly offsetOnEdge: number;
  readonly trackX: number;
  readonly trackZ: number;
  readonly heading: number;
  lateralOffset: number;
  targetLateralOffset: number;
  x: number;
  z: number;
  blinkerPhase: number;
}

export interface HazardStepResult {
  readonly warningActive: boolean;
  readonly nearestDistanceMeters: number | null;
  readonly nearestHazard: TrackHazard | null;
}

export interface HazardBellClearResult {
  readonly clearedCount: number;
  readonly bonusPoints: number;
}

export type ShiftEventKind =
  | 'slow_zone'
  | 'car_on_track'
  | 'pedestrian_crossing'
  | 'switch_fault';

export interface ShiftEventSummary {
  readonly id: string;
  readonly kind: ShiftEventKind;
  readonly distanceMeters: number;
  readonly edgeId: number;
  readonly x: number;
  readonly z: number;
  readonly nodeId?: number;
}

export interface ShiftEventsPlan {
  readonly seed: number;
  readonly totalRouteMeters: number;
  readonly slowZones: SlowZoneSegment[];
  readonly hazards: TrackHazard[];
  readonly scheduledSwitchFaultNodeIds: number[];
  readonly events: ShiftEventSummary[];
}

export interface DynamicShiftEventOptions {
  readonly seed: number;
  readonly roadCrossings?: readonly Vec2[];
  readonly minSpacingMeters?: number;
  readonly maxRouteMeters?: number;
}

/**
 * Deterministic Mulberry32 PRNG for reproducible shift events with `?seed=<number>`.
 */
export function createHazardSeededRng(seed: number): () => number {
  let state = (Math.trunc(seed) | 0) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateRandomShiftSeed(): number {
  return Math.floor(Math.random() * 900_000) + 100_000;
}

function makeSlowZoneSegmentOnEdge(
  network: TrackNetwork,
  edgeId: number,
  forward: 1 | -1,
  startOffset: number,
  lengthMeters: number,
  index: number
): SlowZoneSegment {
  const sSample = network.sampleEdge(edgeId, forward, startOffset);
  const eSample = network.sampleEdge(edgeId, forward, startOffset + lengthMeters);
  const sampleCount = Math.max(4, Math.ceil(lengthMeters / 4.0));
  const samples: SlowZoneSample[] = [];
  for (let si = 0; si <= sampleCount; si++) {
    const off = startOffset + (lengthMeters * si) / sampleCount;
    const pt = network.sampleEdge(edgeId, forward, off);
    samples.push({ x: pt.x, z: pt.z, heading: pt.heading });
  }
  return {
    id: `slow-${index + 1}-${edgeId}`,
    edgeId,
    forward,
    startOffset,
    endOffset: startOffset + lengthMeters,
    lengthMeters,
    limitKmh: 15,
    x: sSample.x,
    z: sSample.z,
    endX: eSample.x,
    endZ: eSample.z,
    heading: sSample.heading,
    endHeading: eSample.heading,
    samples,
  };
}

/**
 * Generates 2-4 seeded dynamic events distributed across the route length:
 * - `switch_fault` strictly at real track switches ahead
 * - `car_on_track` / `pedestrian_crossing` near road crossings (or clear straight segments as fallback)
 * - `slow_zone` (15 km/h) on track segments >= 90 m
 * Enforces minimum spacing (default 500 m, targeting 500-800+ m depending on route length).
 */
export function generateDynamicShiftEvents(
  network: TrackNetwork,
  startPos: NetworkTramPosition,
  options: DynamicShiftEventOptions
): ShiftEventsPlan {
  const seed = Math.trunc(options.seed);
  const rng = createHazardSeededRng(seed);
  const minSpacing = Math.max(500, options.minSpacingMeters ?? 500);
  const maxRouteMeters = Math.max(1200, options.maxRouteMeters ?? 5500);
  const roadCrossings = options.roadCrossings ?? [];

  interface WalkedEdge {
    readonly edgeId: number;
    readonly forward: 1 | -1;
    readonly startOffset: number;
    readonly endOffset: number;
    readonly length: number;
    readonly startDist: number;
  }

  interface SwitchCandidate {
    readonly nodeId: number;
    readonly edgeId: number;
    readonly distanceMeters: number;
    readonly x: number;
    readonly z: number;
  }

  interface PointCandidate {
    readonly edgeId: number;
    readonly forward: 1 | -1;
    readonly offsetOnEdge: number;
    readonly distanceMeters: number;
    readonly x: number;
    readonly z: number;
    readonly nearCrossing: boolean;
  }

  const walkedEdges: WalkedEdge[] = [];
  const switchByNodeId = new Map<number, { readonly nodeId: number }>();
  for (const sw of network.getSwitches()) {
    switchByNodeId.set(sw.nodeId, sw);
  }
  const switchCandidates: SwitchCandidate[] = [];
  const crossingCandidates: PointCandidate[] = [];
  const fallbackHazardCandidates: PointCandidate[] = [];

  const visitedDirected = new Set<string>();
  let curEdgeId = startPos.edgeId;
  let curForward = startPos.forward;
  let curOffset = startPos.offsetOnEdge;
  let totalRouteMeters = 0;
  let guard = 0;

  while (totalRouteMeters < maxRouteMeters && guard++ < 180) {
    const dirKey = `${curEdgeId}:${curForward}`;
    if (visitedDirected.has(dirKey)) break;
    visitedDirected.add(dirKey);

    const edge = network.getEdge(curEdgeId);
    if (!edge) break;
    const rem = Math.max(0, edge.length - curOffset);
    if (rem > 0.5) {
      walkedEdges.push({
        edgeId: edge.id,
        forward: curForward,
        startOffset: curOffset,
        endOffset: edge.length,
        length: edge.length,
        startDist: totalRouteMeters,
      });

      // Sample crossing/hazard candidates along this edge every ~35 m
      const step = 35;
      for (let off = curOffset + 12; off <= edge.length - 12; off += step) {
        const dist = totalRouteMeters + (off - curOffset);
        if (dist < 220) continue;
        const pt = network.sampleEdge(edge.id, curForward, off);
        const nearCrossing =
          roadCrossings.length > 0 &&
          roadCrossings.some((rc) => Math.hypot(rc.x - pt.x, rc.z - pt.z) <= 22);
        const cand: PointCandidate = {
          edgeId: edge.id,
          forward: curForward,
          offsetOnEdge: off,
          distanceMeters: dist,
          x: pt.x,
          z: pt.z,
          nearCrossing,
        };
        if (nearCrossing) {
          crossingCandidates.push(cand);
        } else if (edge.length >= 45) {
          fallbackHazardCandidates.push(cand);
        }
      }
    }

    totalRouteMeters += rem;

    // Check real switch at the exit node of this edge
    const exitNodeId = curForward === 1 ? edge.endNodeId : edge.startNodeId;
    if (totalRouteMeters >= 220 && switchByNodeId.has(exitNodeId)) {
      const endPt = network.sampleEdge(edge.id, curForward, edge.length);
      if (!switchCandidates.some((sc) => sc.nodeId === exitNodeId)) {
        switchCandidates.push({
          nodeId: exitNodeId,
          edgeId: edge.id,
          distanceMeters: totalRouteMeters,
          x: endPt.x,
          z: endPt.z,
        });
      }
    }

    const next = network.getNextDirectedEdge(curEdgeId, curForward);
    if (!next) break;
    curEdgeId = next.edgeId;
    curForward = next.forward;
    curOffset = 0;
  }

  const slowZones: SlowZoneSegment[] = [];
  const hazards: TrackHazard[] = [];
  const scheduledSwitchFaultNodeIds: number[] = [];
  const events: ShiftEventSummary[] = [];

  const minStart = 220;
  const maxEnd = Math.max(minStart, totalRouteMeters - 120);
  const usableSpan = maxEnd - minStart;

  if (usableSpan < 60 && walkedEdges.length === 0) {
    return {
      seed,
      totalRouteMeters,
      slowZones,
      hazards,
      scheduledSwitchFaultNodeIds,
      events,
    };
  }

  const desiredCount = 2 + Math.floor(rng() * 3); // 2..4
  const maxFittingBySpacing = Math.max(1, Math.floor(usableSpan / minSpacing) + 1);
  const targetCount = Math.max(1, Math.min(desiredCount, maxFittingBySpacing));

  const bandWidth = usableSpan / targetCount;
  const usedSlowEdges = new Set<number>();
  const usedSwitchNodes = new Set<number>();
  const usedDistances: number[] = [];

  const respectsSpacing = (d: number): boolean =>
    usedDistances.every((prev) => Math.abs(d - prev) >= minSpacing);

  const findSlowZoneAtTarget = (targetDist: number): SlowZoneSegment | null => {
    let best: { seg: SlowZoneSegment; dist: number; delta: number } | null = null;
    for (const we of walkedEdges) {
      if (we.length < 90 || usedSlowEdges.has(we.edgeId)) continue;
      const availLen = we.endOffset - we.startOffset;
      if (availLen < 80) continue;
      const zoneLen = Math.min(115, Math.max(80, Math.min(availLen - 12, we.length * 0.55)));
      const minOff = we.startDist === 0 ? we.startOffset + 140 : we.startOffset + 8;
      const maxOff = we.endOffset - zoneLen - 6;
      if (maxOff < minOff) continue;
      const desiredOff = we.startOffset + (targetDist - we.startDist);
      const startOff = Math.max(minOff, Math.min(maxOff, desiredOff));
      const zoneDist = we.startDist + (startOff - we.startOffset);
      if (zoneDist < minStart || !respectsSpacing(zoneDist)) continue;
      const delta = Math.abs(zoneDist - targetDist);
      if (!best || delta < best.delta) {
        best = {
          seg: makeSlowZoneSegmentOnEdge(network, we.edgeId, we.forward, startOff, zoneLen, slowZones.length),
          dist: zoneDist,
          delta,
        };
      }
    }
    return best ? best.seg : null;
  };

  const hazardPool = crossingCandidates.length > 0 ? crossingCandidates : fallbackHazardCandidates;

  const findHazardAtTarget = (targetDist: number): PointCandidate | null => {
    let best: PointCandidate | null = null;
    let bestDelta = Infinity;
    for (const c of hazardPool) {
      if (!respectsSpacing(c.distanceMeters)) continue;
      const delta = Math.abs(c.distanceMeters - targetDist);
      if (delta < bestDelta) {
        bestDelta = delta;
        best = c;
      }
    }
    return best;
  };

  const findSwitchAtTarget = (targetDist: number, maxWindow: number): SwitchCandidate | null => {
    let best: SwitchCandidate | null = null;
    let bestDelta = Infinity;
    for (const sc of switchCandidates) {
      if (usedSwitchNodes.has(sc.nodeId)) continue;
      if (!respectsSpacing(sc.distanceMeters)) continue;
      const delta = Math.abs(sc.distanceMeters - targetDist);
      if (delta <= maxWindow && delta < bestDelta) {
        bestDelta = delta;
        best = sc;
      }
    }
    return best;
  };

  for (let i = 0; i < targetCount; i++) {
    const bandLo = minStart + i * bandWidth;
    const bandHi = Math.min(maxEnd, bandLo + bandWidth);
    const targetDist = bandLo + (bandHi - bandLo) * (0.2 + rng() * 0.6);

    // Shuffle preference order deterministically per band so events feel varied
    const roll = rng();
    const order: ShiftEventKind[] =
      roll < 0.34
        ? ['slow_zone', 'car_on_track', 'switch_fault', 'pedestrian_crossing']
        : roll < 0.68
          ? ['car_on_track', 'pedestrian_crossing', 'slow_zone', 'switch_fault']
          : ['switch_fault', 'slow_zone', 'pedestrian_crossing', 'car_on_track'];

    let placed = false;
    for (const kind of order) {
      if (placed) break;
      if (kind === 'switch_fault') {
        const sw = findSwitchAtTarget(targetDist, Math.max(320, bandWidth * 0.65));
        if (sw) {
          usedSwitchNodes.add(sw.nodeId);
          usedDistances.push(sw.distanceMeters);
          scheduledSwitchFaultNodeIds.push(sw.nodeId);
          events.push({
            id: `evt-switch-${sw.nodeId}`,
            kind: 'switch_fault',
            distanceMeters: Math.round(sw.distanceMeters),
            edgeId: sw.edgeId,
            x: sw.x,
            z: sw.z,
            nodeId: sw.nodeId,
          });
          placed = true;
        }
      } else if (kind === 'slow_zone') {
        const seg = findSlowZoneAtTarget(targetDist);
        if (seg) {
          const we = walkedEdges.find((e) => e.edgeId === seg.edgeId);
          const dist = we ? we.startDist + (seg.startOffset - we.startOffset) : targetDist;
          usedSlowEdges.add(seg.edgeId);
          usedDistances.push(dist);
          slowZones.push(seg);
          events.push({
            id: seg.id,
            kind: 'slow_zone',
            distanceMeters: Math.round(dist),
            edgeId: seg.edgeId,
            x: seg.x,
            z: seg.z,
          });
          placed = true;
        }
      } else {
        const cand = findHazardAtTarget(targetDist);
        if (cand) {
          const sample = network.sampleEdge(cand.edgeId, cand.forward, cand.offsetOnEdge);
          const initialLat =
            kind === 'car_on_track' ? (rng() < 0.5 ? 1.1 : -1.1) : rng() < 0.5 ? -0.95 : 0.95;
          const hazard: TrackHazard = {
            id: `hazard-${hazards.length + 1}-${cand.edgeId}`,
            kind,
            state: 'active',
            edgeId: cand.edgeId,
            offsetOnEdge: cand.offsetOnEdge,
            trackX: sample.x,
            trackZ: sample.z,
            heading: sample.heading,
            lateralOffset: initialLat,
            targetLateralOffset: initialLat,
            x: sample.x,
            z: sample.z,
            blinkerPhase: hazards.length * 0.7,
          };
          updateHazardWorldPos(hazard);
          hazards.push(hazard);
          usedDistances.push(cand.distanceMeters);
          events.push({
            id: hazard.id,
            kind,
            distanceMeters: Math.round(cand.distanceMeters),
            edgeId: cand.edgeId,
            x: sample.x,
            z: sample.z,
          });
          placed = true;
        }
      }
    }
  }

  events.sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    seed,
    totalRouteMeters: Math.round(totalRouteMeters),
    slowZones,
    hazards,
    scheduledSwitchFaultNodeIds,
    events,
  };
}

function updateHazardWorldPos(h: TrackHazard): void {
  // Local +X in heading frame = (cos h, -sin h)
  const rightX = Math.cos(h.heading);
  const rightZ = -Math.sin(h.heading);
  h.x = h.trackX + rightX * h.lateralOffset;
  h.z = h.trackZ + rightZ * h.lateralOffset;
}

/**
 * Generates 1-2 track repair slow zones (80-120 m, 15 km/h) along the route ahead of spawn.
 */
export function generateSlowZonesForRoute(
  network: TrackNetwork,
  startPos: NetworkTramPosition,
  seed = 1
): SlowZoneSegment[] {
  const zones: SlowZoneSegment[] = [];
  const targetDistances = [420 + (Math.abs(seed) % 3) * 90, 1450 + (Math.abs(seed) % 4) * 110];
  let targetIdx = 0;

  let curEdgeId = startPos.edgeId;
  let curForward = startPos.forward;
  let curOffset = startPos.offsetOnEdge;
  let walked = 0;
  let guard = 0;
  const visitedEdges = new Set<number>();

  while (targetIdx < targetDistances.length && walked < 3600 && guard++ < 80) {
    const edge = network.getEdge(curEdgeId);
    if (!edge) break;
    const remOnEdge = Math.max(0, edge.length - curOffset);
    const targetDist = targetDistances[targetIdx];

    const distFromStartOnThisEdge = targetDist - walked;
    const candidateStart = curOffset + Math.max(0, distFromStartOnThisEdge);
    if (
      walked + remOnEdge >= targetDist &&
      targetDist >= 140 &&
      edge.length >= 90 &&
      !visitedEdges.has(edge.id)
    ) {
      const len = Math.min(115, Math.max(80, Math.min(edge.length - 16, edge.length * 0.55)));
      const startOffset = Math.max(
        curOffset === startPos.offsetOnEdge && walked === 0 ? startPos.offsetOnEdge + 140 : 8,
        Math.min(edge.length - len - 6, candidateStart)
      );
      if (startOffset + len <= edge.length - 4) {
        const sSample = network.sampleEdge(edge.id, curForward, startOffset);
        const eSample = network.sampleEdge(edge.id, curForward, startOffset + len);
        const sampleCount = Math.max(4, Math.ceil(len / 4.0));
        const samples: SlowZoneSample[] = [];
        for (let si = 0; si <= sampleCount; si++) {
          const off = startOffset + (len * si) / sampleCount;
          const pt = network.sampleEdge(edge.id, curForward, off);
          samples.push({ x: pt.x, z: pt.z, heading: pt.heading });
        }
        zones.push({
          id: `slow-${zones.length + 1}-${edge.id}`,
          edgeId: edge.id,
          forward: curForward,
          startOffset,
          endOffset: startOffset + len,
          lengthMeters: len,
          limitKmh: 15,
          x: sSample.x,
          z: sSample.z,
          endX: eSample.x,
          endZ: eSample.z,
          heading: sSample.heading,
          endHeading: eSample.heading,
          samples,
        });
        visitedEdges.add(edge.id);
        targetIdx++;
      }
    }

    if (targetIdx < targetDistances.length && walked + remOnEdge >= targetDistances[targetIdx]) {
      // Allow subsequent target on same long edge if needed, else advance
      targetIdx++;
    }

    walked += remOnEdge;
    const next = network.getNextDirectedEdge(curEdgeId, curForward);
    if (!next) break;
    curEdgeId = next.edgeId;
    curForward = next.forward;
    curOffset = 0;
  }

  return zones;
}

export function evaluateSlowZoneAtPosition(
  zones: readonly SlowZoneSegment[],
  pos: NetworkTramPosition,
  network: TrackNetwork
): SlowZoneEvaluation {
  if (zones.length === 0) {
    return { active: false, limitKmh: null, upcomingMeters: null, zone: null };
  }

  const tramSample = network.sampleFromPosition(pos, 0);
  const fwdX = Math.sin(tramSample.heading);
  const fwdZ = Math.cos(tramSample.heading);

  // Check if currently inside a slow zone (check edge/offset or spatial proximity along zone)
  for (const z of zones) {
    if (z.edgeId === pos.edgeId && z.forward === pos.forward) {
      if (pos.offsetOnEdge >= z.startOffset - 12 && pos.offsetOnEdge <= z.endOffset + 8) {
        return {
          active: true,
          limitKmh: z.limitKmh,
          upcomingMeters: null,
          zone: z,
        };
      }
    }
    const midX = (z.x + z.endX) * 0.5;
    const midZ = (z.z + z.endZ) * 0.5;
    const distMid = Math.hypot(tramSample.x - midX, tramSample.z - midZ);
    if (distMid <= z.lengthMeters * 0.5 + 8) {
      return {
        active: true,
        limitKmh: z.limitKmh,
        upcomingMeters: null,
        zone: z,
      };
    }
  }

  // Otherwise find nearest upcoming zone within 95 m ahead
  let bestDist = Infinity;
  let bestZone: SlowZoneSegment | null = null;
  for (const z of zones) {
    const dx = z.x - tramSample.x;
    const dz = z.z - tramSample.z;
    const along = dx * fwdX + dz * fwdZ;
    const lat = Math.abs(dx * -fwdZ + dz * fwdX);
    if (along > 0 && along <= 95 && lat <= 8 && along < bestDist) {
      bestDist = along;
      bestZone = z;
    }
  }

  if (bestZone) {
    return {
      active: false,
      limitKmh: bestZone.limitKmh,
      upcomingMeters: Math.round(bestDist),
      zone: bestZone,
    };
  }

  return { active: false, limitKmh: null, upcomingMeters: null, zone: null };
}

/**
 * Places 2-3 dynamic track hazards (encroaching car / pedestrian crossing) ahead along the route.
 */
export function generateTrackHazardsForRoute(
  network: TrackNetwork,
  startPos: NetworkTramPosition,
  slowZones: readonly SlowZoneSegment[],
  seed = 1
): TrackHazard[] {
  const hazards: TrackHazard[] = [];
  const targetDistances = [
    260 + (Math.abs(seed) % 3) * 45,
    880 + (Math.abs(seed) % 4) * 65,
    1850 + (Math.abs(seed) % 3) * 80,
  ];
  let idx = 0;
  let curEdgeId = startPos.edgeId;
  let curForward = startPos.forward;
  let curOffset = startPos.offsetOnEdge;
  let walked = 0;
  let guard = 0;

  while (idx < targetDistances.length && walked < 3600 && guard++ < 80) {
    const edge = network.getEdge(curEdgeId);
    if (!edge) break;
    const rem = Math.max(0, edge.length - curOffset);
    const targetDist = targetDistances[idx];

    const distFromStartOnThisEdge = targetDist - walked;
    const minStartOffset = walked === 0 ? curOffset + 180 : 12;
    if (walked + rem >= targetDist && targetDist >= 180 && edge.length >= 40) {
      const offsetOnEdge = Math.max(
        minStartOffset,
        Math.min(edge.length - 12, curOffset + Math.max(0, distFromStartOnThisEdge))
      );
      if (offsetOnEdge > edge.length - 12) {
        walked += rem;
        const next = network.getNextDirectedEdge(curEdgeId, curForward);
        if (!next) break;
        curEdgeId = next.edgeId;
        curForward = next.forward;
        curOffset = 0;
        continue;
      }
      const overlapsSlow = slowZones.some(
        (z) =>
          z.edgeId === edge.id &&
          offsetOnEdge >= z.startOffset - 35 &&
          offsetOnEdge <= z.endOffset + 35
      );
      if (!overlapsSlow) {
        const sample = network.sampleEdge(edge.id, curForward, offsetOnEdge);
        const kind: TrackHazardKind = idx % 2 === 0 ? 'car_on_track' : 'pedestrian_crossing';
        const initialLat = kind === 'car_on_track' ? (idx % 4 === 0 ? 1.1 : -1.1) : -0.95;
        const hazard: TrackHazard = {
          id: `hazard-${idx + 1}-${edge.id}`,
          kind,
          state: 'active',
          edgeId: edge.id,
          offsetOnEdge,
          trackX: sample.x,
          trackZ: sample.z,
          heading: sample.heading,
          lateralOffset: initialLat,
          targetLateralOffset: initialLat,
          x: sample.x,
          z: sample.z,
          blinkerPhase: idx * 0.7,
        };
        updateHazardWorldPos(hazard);
        hazards.push(hazard);
        idx++;
        continue;
      } else {
        idx++;
        continue;
      }
    }

    walked += rem;
    const next = network.getNextDirectedEdge(curEdgeId, curForward);
    if (!next) break;
    curEdgeId = next.edgeId;
    curForward = next.forward;
    curOffset = 0;
  }

  return hazards;
}

export function stepTrackHazards(
  hazards: TrackHazard[],
  playerFrontPos: Vec2,
  playerHeading: number,
  dt: number
): HazardStepResult {
  const clampedDt = Math.max(0, Math.min(0.15, dt));
  const fwdX = Math.sin(playerHeading);
  const fwdZ = Math.cos(playerHeading);

  let nearestDist = Infinity;
  let nearestHazard: TrackHazard | null = null;

  for (const h of hazards) {
    h.blinkerPhase += clampedDt * 3.2;
    if (h.state === 'clearing') {
      const moveSpeed = h.kind === 'car_on_track' ? 2.6 : 2.1;
      const diff = h.targetLateralOffset - h.lateralOffset;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), moveSpeed * clampedDt);
      h.lateralOffset += step;
      updateHazardWorldPos(h);
      if (Math.abs(h.targetLateralOffset - h.lateralOffset) < 0.06) {
        h.state = 'cleared';
      }
    }

    if (h.state === 'active') {
      const dx = h.trackX - playerFrontPos.x;
      const dz = h.trackZ - playerFrontPos.z;
      const along = dx * fwdX + dz * fwdZ;
      const lat = Math.abs(dx * -fwdZ + dz * fwdX);
      if (along >= -2 && along <= 68 && lat <= 4.5 && along < nearestDist) {
        nearestDist = along;
        nearestHazard = h;
      }
    }
  }

  return {
    warningActive: nearestHazard !== null,
    nearestDistanceMeters: nearestHazard ? Math.round(nearestDist) : null,
    nearestHazard,
  };
}

/**
 * Triggers clearing of active hazards ahead when the player slows down and rings the bell.
 */
export function notifyBellForHazards(
  hazards: TrackHazard[],
  playerFrontPos: Vec2,
  playerHeading: number,
  playerSpeedMs: number,
  maxRangeMeters = 58
): HazardBellClearResult {
  const speedKmh = Math.abs(playerSpeedMs) * 3.6;
  if (speedKmh > 38) {
    return { clearedCount: 0, bonusPoints: 0 };
  }

  const fwdX = Math.sin(playerHeading);
  const fwdZ = Math.cos(playerHeading);
  let clearedCount = 0;

  for (const h of hazards) {
    if (h.state !== 'active') continue;
    const dx = h.trackX - playerFrontPos.x;
    const dz = h.trackZ - playerFrontPos.z;
    const along = dx * fwdX + dz * fwdZ;
    const dist = Math.hypot(dx, dz);
    if ((along >= -3 && along <= maxRangeMeters) || dist <= 22) {
      h.state = 'clearing';
      h.targetLateralOffset = h.lateralOffset >= 0 ? 3.7 : -3.7;
      clearedCount++;
    }
  }

  return {
    clearedCount,
    bonusPoints: clearedCount * 25,
  };
}

export type OstravaLandmarkId =
  | 'dolni_vitkovice'
  | 'karolina_trojhali'
  | 'hlavni_nadrazi'
  | 'nova_radnice';

export interface LandmarkAnchor {
  readonly id: OstravaLandmarkId;
  readonly label: string;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly isSkyline?: boolean;
  readonly skylineCullDistance?: number;
}

const LANDMARK_WGS84: Record<
  OstravaLandmarkId,
  {
    readonly label: string;
    readonly lat: number;
    readonly lon: number;
    readonly yaw: number;
    readonly isSkyline: boolean;
    readonly skylineCullDistance?: number;
  }
> = {
  hlavni_nadrazi: {
    label: 'Hlavní nádraží Ostrava',
    lat: 49.85075,
    lon: 18.26714,
    yaw: Math.PI * 0.5,
    isSkyline: false,
  },
  nova_radnice: {
    label: 'Věž Nové radnice',
    lat: 49.84249,
    lon: 18.28731,
    yaw: 0.0,
    isSkyline: true,
    skylineCullDistance: 1500,
  },
  karolina_trojhali: {
    label: 'Forum Nová Karolina & Trojhalí',
    lat: 49.8306,
    lon: 18.2862,
    yaw: 0.12,
    isSkyline: false,
  },
  dolni_vitkovice: {
    label: 'Dolní Vítkovice & Bolt Tower',
    lat: 49.8195,
    lon: 18.2785,
    yaw: -0.25,
    isSkyline: true,
    skylineCullDistance: 1550,
  },
};

function projectLandmarkWgs84(lat: number, lon: number): { x: number; z: number } {
  const originLat = 49.8308;
  const originLon = 18.2848;
  const earthRadius = 6_378_137.0;
  const lat0Rad = (originLat * Math.PI) / 180;
  const dLatRad = ((lat - originLat) * Math.PI) / 180;
  const dLonRad = ((lon - originLon) * Math.PI) / 180;
  return {
    x: Math.round(earthRadius * dLonRad * Math.cos(lat0Rad) * 1000) / 1000,
    z: Math.round(-earthRadius * dLatRad * 1000) / 1000,
  };
}

/**
 * Resolves world positions for the 4 signature Ostrava landmarks via exact WGS84 -> XZ projection.
 */
export function resolveLandmarkAnchors(
  _stops: readonly { name: string; x: number; z: number }[] = []
): LandmarkAnchor[] {
  const ids: readonly OstravaLandmarkId[] = [
    'dolni_vitkovice',
    'karolina_trojhali',
    'hlavni_nadrazi',
    'nova_radnice',
  ];
  return ids.map((id) => {
    const cfg = LANDMARK_WGS84[id];
    const pos = projectLandmarkWgs84(cfg.lat, cfg.lon);
    return {
      id,
      label: cfg.label,
      x: pos.x,
      z: pos.z,
      yaw: cfg.yaw,
      isSkyline: cfg.isSkyline,
      skylineCullDistance: cfg.skylineCullDistance,
    };
  });
}
