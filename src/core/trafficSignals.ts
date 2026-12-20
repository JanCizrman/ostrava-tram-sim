import type { StopPoint, Vec2 } from './trackGraph.ts';
import type { NetworkTramPosition, SwitchNode, TrackNetwork } from './trackNetwork.ts';

export type TramSignalAspect = 'stop' | 'straight' | 'left' | 'right';
export type RoadLightAspect = 'red' | 'red_amber' | 'green' | 'amber';

export interface RoadLike {
  readonly id: number;
  readonly highway: string;
  readonly points: readonly (readonly [number, number])[];
  readonly name?: string;
  readonly oneway?: 'yes' | '-1' | 'no' | boolean;
}

export interface TramCockyDots {
  readonly topLeft: boolean;
  readonly topCenter: boolean;
  readonly topRight: boolean;
  readonly bottomCenter: boolean;
}

export interface TramSignalApproach {
  readonly signalId: string;
  readonly intersectionId: string;
  readonly intersectionName: string;
  readonly edgeId: number;
  readonly forward: 1 | -1;
  readonly stopLineOffset: number;
  readonly crossingOffsetMeters?: number;
  readonly x: number;
  readonly z: number;
  readonly heading: number;
  readonly forwardX: number;
  readonly forwardZ: number;
  readonly poleX: number;
  readonly poleZ: number;
  readonly headX?: number;
  readonly headZ?: number;
}

export interface RoadSignalApproach {
  readonly signalId: string;
  readonly intersectionId: string;
  readonly roadId: number;
  readonly x: number;
  readonly z: number;
  readonly travelDirX: number;
  readonly travelDirZ: number;
  readonly heading: number;
  readonly poleX: number;
  readonly poleZ: number;
}

export interface ControlledIntersection {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly cycleDurationSec: number;
  readonly phaseOffsetSec: number;
  readonly tramDurationSec: number;
  readonly intergreenClearSec: number;
  readonly intergreenReadySec: number;
  readonly roadDurationSec: number;
  readonly amberDurationSec: number;
  tramAspect: TramSignalAspect;
  roadAspect: RoadLightAspect;
  readonly tramApproaches: TramSignalApproach[];
  readonly roadApproaches: RoadSignalApproach[];
}

export interface UpcomingTramSignal {
  readonly signalId: string;
  readonly intersectionId: string;
  readonly intersectionName: string;
  readonly distanceMeters: number;
  readonly aspect: TramSignalAspect;
  readonly dots: TramCockyDots;
}

export interface SignalViolationEvent {
  readonly signalId: string;
  readonly intersectionName: string;
  readonly pointsPenalty: number;
  readonly reason: string;
}

const VEHICLE_HIGHWAYS = new Set([
  'primary',
  'secondary',
  'tertiary',
  'residential',
  'unclassified',
]);

const HIGHWAY_PRIORITY: Record<string, number> = {
  primary: 5,
  secondary: 4,
  tertiary: 3,
  unclassified: 2,
  residential: 1,
};

const STOP_LINE_SETBACK_METERS = 12.5;
const PLATFORM_HALF_LENGTH_METERS = 11.0;
const STOP_ZONE_BACK_CLEARANCE_METERS = 24.0;
const STOP_LINE_MIN_AHEAD_OF_PLATFORM_METERS = 9.0;
const TRAM_POLE_RIGHT_OFFSET = 2.45;
const ROAD_POLE_RIGHT_OFFSET = 3.6;
export const MIN_SIGNAL_TRACK_CLEARANCE = 1.85;
export const MIN_SIGNAL_ROAD_CLEARANCE = 0.50;
const VIOLATION_COOLDOWN_SEC = 15;
const VIOLATION_POINTS_PENALTY = 25;
export const RED_LIGHT_OVERRUN_TOLERANCE_METERS = 6.5;
export const RED_LIGHT_MIN_VIOLATION_SPEED_MS = 5.0 / 3.6;

const NON_VEHICLE_SIGNAL_HIGHWAYS = new Set([
  'footway',
  'path',
  'cycleway',
  'pedestrian',
  'steps',
  'track',
  'corridor',
]);

export function isSignalVehicleRoad(road: RoadLike): boolean {
  return !NON_VEHICLE_SIGNAL_HIGHWAYS.has(road.highway) && road.points.length >= 2;
}

export function getSignalRoadHalfWidth(highway: string): number {
  switch (highway) {
    case 'primary':
    case 'trunk':
      return 4.2;
    case 'secondary':
      return 3.5;
    case 'tertiary':
      return 3.0;
    case 'living_street':
      return 2.4;
    case 'service':
      return 2.2;
    default:
      return 2.6;
  }
}

interface IndexedSignalRoad {
  readonly road: RoadLike;
  readonly halfWidth: number;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

interface IndexedSignalEdge {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly points: readonly Vec2[];
}

function pointToSegmentDist2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-8) {
    return Math.hypot(px - ax, pz - az);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
}

/**
 * Maps Czech tram signal aspect ("čočky") to the 4 white LED dot positions:
 * 3 top dots (left, center, right) + 1 bottom center dot.
 */
export function getCockyDots(aspect: TramSignalAspect): TramCockyDots {
  switch (aspect) {
    case 'straight':
      return { topLeft: false, topCenter: true, topRight: false, bottomCenter: true };
    case 'left':
      return { topLeft: true, topCenter: false, topRight: false, bottomCenter: true };
    case 'right':
      return { topLeft: false, topCenter: false, topRight: true, bottomCenter: true };
    case 'stop':
    default:
      return { topLeft: true, topCenter: false, topRight: true, bottomCenter: false };
  }
}

export function formatTramSignalLabel(aspect: TramSignalAspect): string {
  switch (aspect) {
    case 'straight':
      return 'Jízda přímo';
    case 'left':
      return 'Jízda vlevo';
    case 'right':
      return 'Jízda vpravo';
    case 'stop':
    default:
      return 'Stůj';
  }
}

interface RawCrossing {
  x: number;
  z: number;
  edgeId: number;
  edgeArc: number;
  roadId: number;
  roadName: string;
  highway: string;
  priority: number;
  roadSegIndex: number;
}

function segmentIntersection2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  dx: number,
  dz: number
): { x: number; z: number; t: number; u: number } | null {
  const abx = bx - ax;
  const abz = bz - az;
  const cdx = dx - cx;
  const cdz = dz - cz;
  const denom = abx * cdz - abz * cdx;
  if (Math.abs(denom) < 1e-6) {
    return null;
  }
  const acx = cx - ax;
  const acz = cz - az;
  const t = (acx * cdz - acz * cdx) / denom;
  const u = (acx * abz - acz * abx) / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      x: ax + abx * t,
      z: az + abz * t,
      t,
      u,
    };
  }
  return null;
}

function computeIntersectionCycleState(
  simTimeSec: number,
  ix: ControlledIntersection,
  preferredTramAspect: TramSignalAspect
): { tramAspect: TramSignalAspect; roadAspect: RoadLightAspect } {
  const t =
    (((simTimeSec + ix.phaseOffsetSec) % ix.cycleDurationSec) + ix.cycleDurationSec) %
    ix.cycleDurationSec;

  const t1 = ix.tramDurationSec;
  const t2 = t1 + ix.intergreenClearSec;
  const t3 = t2 + ix.intergreenReadySec;
  const t4 = t3 + ix.roadDurationSec;

  if (t < t1) {
    return {
      tramAspect: preferredTramAspect === 'stop' ? 'straight' : preferredTramAspect,
      roadAspect: 'red',
    };
  }
  if (t < t2) {
    return { tramAspect: 'stop', roadAspect: 'red' };
  }
  if (t < t3) {
    return { tramAspect: 'stop', roadAspect: 'red_amber' };
  }
  if (t < t4) {
    return { tramAspect: 'stop', roadAspect: 'green' };
  }
  return { tramAspect: 'stop', roadAspect: 'amber' };
}

export class TrafficSignalManager {
  private readonly network: TrackNetwork;
  private readonly intersections: ControlledIntersection[];
  private readonly tramApproachesByEdge = new Map<string, TramSignalApproach[]>();
  private readonly tramApproachesById = new Map<string, TramSignalApproach>();
  private readonly intersectionsById = new Map<string, ControlledIntersection>();
  private readonly lastViolationBySignal = new Map<string, number>();
  private readonly legalGreenEntries = new Set<string>();
  private simTimeSec = 0;

  private constructor(network: TrackNetwork, intersections: ControlledIntersection[]) {
    this.network = network;
    this.intersections = intersections;

    for (const ix of intersections) {
      this.intersectionsById.set(ix.id, ix);
      for (const app of ix.tramApproaches) {
        this.tramApproachesById.set(app.signalId, app);
        const key = `${app.edgeId}:${app.forward}`;
        const list = this.tramApproachesByEdge.get(key);
        if (list) {
          list.push(app);
        } else {
          this.tramApproachesByEdge.set(key, [app]);
        }
      }
    }
    this.step(0);
  }

  static fromNetworkAndRoads(
    network: TrackNetwork,
    roads: readonly RoadLike[],
    stops: readonly StopPoint[] = []
  ): TrafficSignalManager {
    const edges = network.getEdges();
    const vehicleRoads = roads.filter(
      (r) => VEHICLE_HIGHWAYS.has(r.highway) && r.points.length >= 2
    );
    const crossings: RawCrossing[] = [];

    for (const edge of edges) {
      // Bounding box of edge for fast rejection
      let minEx = Infinity;
      let maxEx = -Infinity;
      let minEz = Infinity;
      let maxEz = -Infinity;
      for (const p of edge.points) {
        if (p.x < minEx) minEx = p.x;
        if (p.x > maxEx) maxEx = p.x;
        if (p.z < minEz) minEz = p.z;
        if (p.z > maxEz) maxEz = p.z;
      }

      for (const road of vehicleRoads) {
        let minRx = Infinity;
        let maxRx = -Infinity;
        let minRz = Infinity;
        let maxRz = -Infinity;
        for (const [rx, rz] of road.points) {
          if (rx < minRx) minRx = rx;
          if (rx > maxRx) maxRx = rx;
          if (rz < minRz) minRz = rz;
          if (rz > maxRz) maxRz = rz;
        }
        if (maxEx < minRx || minEx > maxRx || maxEz < minRz || minEz > maxRz) {
          continue;
        }

        for (let ei = 0; ei < edge.points.length - 1; ei++) {
          const ea = edge.points[ei];
          const eb = edge.points[ei + 1];
          const edgeStartArc = edge.cumulativeLengths[ei];
          const edgeSegLen = edge.cumulativeLengths[ei + 1] - edgeStartArc;

          for (let ri = 0; ri < road.points.length - 1; ri++) {
            const [rax, raz] = road.points[ri];
            const [rbx, rbz] = road.points[ri + 1];
            const hit = segmentIntersection2D(ea.x, ea.z, eb.x, eb.z, rax, raz, rbx, rbz);
            if (!hit) {
              continue;
            }
            // Reject nearly parallel overlaps (shared tramway/street alignment)
            const edx = eb.x - ea.x;
            const edz = eb.z - ea.z;
            const rdx = rbx - rax;
            const rdz = rbz - raz;
            const elen = Math.hypot(edx, edz);
            const rlen = Math.hypot(rdx, rdz);
            if (elen < 1e-4 || rlen < 1e-4) {
              continue;
            }
            const dot = Math.abs((edx * rdx + edz * rdz) / (elen * rlen));
            if (dot > 0.92) {
              continue;
            }

            crossings.push({
              x: hit.x,
              z: hit.z,
              edgeId: edge.id,
              edgeArc: edgeStartArc + edgeSegLen * hit.t,
              roadId: road.id,
              roadName: (road.name ?? '').trim(),
              highway: road.highway,
              priority: HIGHWAY_PRIORITY[road.highway] ?? 1,
              roadSegIndex: ri,
            });
          }
        }
      }
    }

    // Cluster nearby crossings into single intersections, prioritizing major roads
    crossings.sort((a, b) => b.priority - a.priority || a.edgeId - b.edgeId);

    const clusters: {
      x: number;
      z: number;
      priority: number;
      items: RawCrossing[];
    }[] = [];

    for (const cr of crossings) {
      let assigned = false;
      for (const cl of clusters) {
        if (Math.hypot(cr.x - cl.x, cr.z - cl.z) <= 38) {
          cl.items.push(cr);
          const n = cl.items.length;
          cl.x = cl.items.reduce((s, i) => s + i.x, 0) / n;
          cl.z = cl.items.reduce((s, i) => s + i.z, 0) / n;
          cl.priority = Math.max(cl.priority, cr.priority);
          assigned = true;
          break;
        }
      }
      if (!assigned) {
        clusters.push({
          x: cr.x,
          z: cr.z,
          priority: cr.priority,
          items: [cr],
        });
      }
    }

    // Enforce >= 78m spacing between controlled intersections; prioritize arterial roads
    clusters.sort((a, b) => b.priority - a.priority || b.items.length - a.items.length);
    const selectedClusters: typeof clusters = [];
    for (const cl of clusters) {
      // Skip minor residential crossings if too close to another signal or if single tiny lane
      const nearOrigin = Math.hypot(cl.x, cl.z) < 700;
      if (cl.priority < 2 && cl.items.length < 2 && !nearOrigin) {
        continue;
      }
      if (selectedClusters.some((s) => Math.hypot(s.x - cl.x, s.z - cl.z) < 78)) {
        continue;
      }
      selectedClusters.push(cl);
    }

    const roadById = new Map<number, RoadLike>();
    for (const r of vehicleRoads) {
      roadById.set(r.id, r);
    }

    const indexedClearanceRoads: IndexedSignalRoad[] = [];
    for (const r of roads) {
      if (!isSignalVehicleRoad(r)) continue;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const [rx, rz] of r.points) {
        if (rx < minX) minX = rx;
        if (rx > maxX) maxX = rx;
        if (rz < minZ) minZ = rz;
        if (rz > maxZ) maxZ = rz;
      }
      indexedClearanceRoads.push({
        road: r,
        halfWidth: getSignalRoadHalfWidth(r.highway),
        minX,
        maxX,
        minZ,
        maxZ,
      });
    }

    const indexedEdges: IndexedSignalEdge[] = edges.map((edge) => {
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const p of edge.points) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.z < minZ) minZ = p.z;
        if (p.z > maxZ) maxZ = p.z;
      }
      return { minX, maxX, minZ, maxZ, points: edge.points };
    });

    const minDistanceToNetworkTracks = (px: number, pz: number): number => {
      let minD = Infinity;
      for (const ie of indexedEdges) {
        if (
          px < ie.minX - 6 ||
          px > ie.maxX + 6 ||
          pz < ie.minZ - 6 ||
          pz > ie.maxZ + 6
        ) {
          continue;
        }
        const pts = ie.points;
        for (let i = 0; i < pts.length - 1; i++) {
          const d = pointToSegmentDist2D(px, pz, pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z);
          if (d < minD) minD = d;
        }
      }
      return minD;
    };

    const minClearanceToVehicleRoads = (px: number, pz: number): number => {
      let minClearance = Infinity;
      for (const ir of indexedClearanceRoads) {
        const pad = ir.halfWidth + 4;
        if (
          px < ir.minX - pad ||
          px > ir.maxX + pad ||
          pz < ir.minZ - pad ||
          pz > ir.maxZ + pad
        ) {
          continue;
        }
        const pts = ir.road.points;
        for (let i = 0; i < pts.length - 1; i++) {
          const d = pointToSegmentDist2D(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
          const clearance = d - ir.halfWidth;
          if (clearance < minClearance) minClearance = clearance;
        }
      }
      return minClearance;
    };

    const isPointInsideCrossingRoads = (
      px: number,
      pz: number,
      dirX: number,
      dirZ: number,
      crossingRoadIds: Set<number>
    ): boolean => {
      for (const ir of indexedClearanceRoads) {
        if (!crossingRoadIds.has(ir.road.id)) continue;
        const maxDist = ir.halfWidth + 0.5;
        if (
          px < ir.minX - maxDist ||
          px > ir.maxX + maxDist ||
          pz < ir.minZ - maxDist ||
          pz > ir.maxZ + maxDist
        ) {
          continue;
        }
        const pts = ir.road.points;
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, az] = pts[i];
          const [bx, bz] = pts[i + 1];
          const d = pointToSegmentDist2D(px, pz, ax, az, bx, bz);
          if (d <= maxDist) {
            const rdx = bx - ax;
            const rdz = bz - az;
            const rlen = Math.hypot(rdx, rdz) || 1;
            const cosA = Math.abs((dirX * rdx + dirZ * rdz) / rlen);
            if (cosA < 0.8) {
              return true;
            }
          }
        }
      }
      return false;
    };

    // Precompute stop arc offsets along each track edge so signal stop lines
    // never sit inside a passenger stop zone / platform.
    const stopsByEdgeId = new Map<number, number[]>();
    if (stops.length > 0) {
      for (const edge of edges) {
        const arcs: number[] = [];
        for (const stop of stops) {
          let bestDistSq = 14 * 14;
          let bestArc = -1;
          for (let i = 0; i < edge.points.length - 1; i++) {
            const a = edge.points[i];
            const b = edge.points[i + 1];
            const abx = b.x - a.x;
            const abz = b.z - a.z;
            const lenSq = abx * abx + abz * abz;
            if (lenSq < 1e-6) continue;
            const t = Math.max(0, Math.min(1, ((stop.x - a.x) * abx + (stop.z - a.z) * abz) / lenSq));
            const px = a.x + abx * t;
            const pz = a.z + abz * t;
            const dSq = (stop.x - px) * (stop.x - px) + (stop.z - pz) * (stop.z - pz);
            if (dSq <= bestDistSq) {
              bestDistSq = dSq;
              const segLen = edge.cumulativeLengths[i + 1] - edge.cumulativeLengths[i];
              bestArc = edge.cumulativeLengths[i] + segLen * t;
            }
          }
          if (bestArc >= 0) {
            arcs.push(bestArc);
          }
        }
        if (arcs.length > 0) {
          stopsByEdgeId.set(edge.id, arcs);
        }
      }
    }

    const intersections: ControlledIntersection[] = [];
    selectedClusters.forEach((cl, idx) => {
      const id = `ix-${idx + 1}`;
      // Name after best named road or nearest stop
      const namedRoad = cl.items.find((i) => i.roadName.length > 0)?.roadName;
      let name = namedRoad ?? '';
      if (!name && stops.length > 0) {
        let bestStopDist = 140;
        for (const s of stops) {
          const d = Math.hypot(s.x - cl.x, s.z - cl.z);
          if (d < bestStopDist) {
            bestStopDist = d;
            name = `Křižovatka ${s.name}`;
          }
        }
      }
      if (!name) {
        name = `Křižovatka #${idx + 1}`;
      }

      const tramApproaches: TramSignalApproach[] = [];
      const seenTramKey = new Set<string>();
      const crossingRoadIds = new Set(cl.items.map((it) => it.roadId));
      for (const item of cl.items) {
        const edge = network.getEdge(item.edgeId);
        if (!edge) continue;
        const edgeStopArcs = stopsByEdgeId.get(edge.id) ?? [];
        const directions: (1 | -1)[] = edge.oneway ? [1] : [1, -1];
        for (const forward of directions) {
          const offsetFromStart = forward === 1 ? item.edgeArc : edge.length - item.edgeArc;
          let stopLineOffset = offsetFromStart - STOP_LINE_SETBACK_METERS;
          for (const stopArcRaw of edgeStopArcs) {
            const stopOffset = forward === 1 ? stopArcRaw : edge.length - stopArcRaw;
            const safeMinAfterStop =
              stopOffset + PLATFORM_HALF_LENGTH_METERS + STOP_LINE_MIN_AHEAD_OF_PLATFORM_METERS;
            if (
              stopLineOffset >= stopOffset - STOP_ZONE_BACK_CLEARANCE_METERS &&
              stopLineOffset < safeMinAfterStop
            ) {
              if (safeMinAfterStop <= offsetFromStart - 4.5) {
                stopLineOffset = safeMinAfterStop;
              } else {
                stopLineOffset = Math.min(
                  stopLineOffset,
                  stopOffset - PLATFORM_HALF_LENGTH_METERS - 3.0
                );
              }
            }
          }

          // Condition 1: Step stopLineOffset backward if it still sits inside a crossing roadway
          for (let backTry = 0; backTry <= 9; backTry++) {
            if (stopLineOffset < 4) break;
            const probe = network.sampleEdge(edge.id, forward, stopLineOffset);
            if (
              !isPointInsideCrossingRoads(
                probe.x,
                probe.z,
                probe.tangentX,
                probe.tangentZ,
                crossingRoadIds
              )
            ) {
              break;
            }
            stopLineOffset -= 2.0;
          }

          if (stopLineOffset < 4 || stopLineOffset > offsetFromStart - 4.5 || stopLineOffset > edge.length - 4) {
            continue;
          }
          const approachKey = `${edge.id}:${forward}`;
          if (seenTramKey.has(approachKey)) continue;

          // Condition 2: Find collision-free pole placement outside all tracks & all roads
          const sample = network.sampleEdge(edge.id, forward, stopLineOffset);
          let chosenPoleX: number | null = null;
          let chosenPoleZ: number | null = null;
          let chosenHeadX: number | null = null;
          let chosenHeadZ: number | null = null;

          const searchOrder: readonly { backShift: number; sideSign: 1 | -1; offsets: readonly number[] }[] = [
            { backShift: 0, sideSign: 1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2, 7.2] },
            { backShift: 2.5, sideSign: 1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 5.0, sideSign: 1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 7.5, sideSign: 1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 10.0, sideSign: 1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 0, sideSign: -1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 2.5, sideSign: -1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 5.0, sideSign: -1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
            { backShift: 7.5, sideSign: -1, offsets: [TRAM_POLE_RIGHT_OFFSET, 3.0, 3.6, 4.4, 5.2, 6.2] },
          ];

          for (const step of searchOrder) {
            const poleArc = stopLineOffset - step.backShift;
            if (poleArc < 2) continue;
            const poleSample =
              step.backShift === 0 ? sample : network.sampleEdge(edge.id, forward, poleArc);
            const rightX = -poleSample.tangentZ;
            const rightZ = poleSample.tangentX;

            for (const latOffset of step.offsets) {
              const candX = poleSample.x + rightX * step.sideSign * latOffset;
              const candZ = poleSample.z + rightZ * step.sideSign * latOffset;
              if (minDistanceToNetworkTracks(candX, candZ) < MIN_SIGNAL_TRACK_CLEARANCE) {
                continue;
              }
              if (minClearanceToVehicleRoads(candX, candZ) < MIN_SIGNAL_ROAD_CLEARANCE) {
                continue;
              }
              chosenPoleX = candX;
              chosenPoleZ = candZ;
              if (latOffset > 3.2) {
                // Mount head on cantilever arm closer to track while pole stands safely outside
                chosenHeadX = poleSample.x + rightX * step.sideSign * 2.25;
                chosenHeadZ = poleSample.z + rightZ * step.sideSign * 2.25;
              } else {
                chosenHeadX = candX;
                chosenHeadZ = candZ;
              }
              break;
            }
            if (chosenPoleX !== null) break;
          }

          if (chosenPoleX === null || chosenPoleZ === null) {
            continue;
          }

          seenTramKey.add(approachKey);
          tramApproaches.push({
            signalId: `${id}-tr-${edge.id}-${forward === 1 ? 'f' : 'r'}`,
            intersectionId: id,
            intersectionName: name,
            edgeId: edge.id,
            forward,
            stopLineOffset,
            crossingOffsetMeters: Math.max(4, offsetFromStart - stopLineOffset),
            x: sample.x,
            z: sample.z,
            heading: sample.heading,
            forwardX: sample.tangentX,
            forwardZ: sample.tangentZ,
            poleX: chosenPoleX,
            poleZ: chosenPoleZ,
            headX: chosenHeadX ?? chosenPoleX,
            headZ: chosenHeadZ ?? chosenPoleZ,
          });
        }
      }

      const roadApproaches: RoadSignalApproach[] = [];
      const seenRoadId = new Set<number>();
      for (const item of cl.items) {
        if (seenRoadId.has(item.roadId)) continue;
        const road = roadById.get(item.roadId);
        if (!road) continue;
        seenRoadId.add(item.roadId);

        const a = road.points[item.roadSegIndex];
        const b = road.points[item.roadSegIndex + 1];
        const dx = b[0] - a[0];
        const dz = b[1] - a[1];
        const len = Math.hypot(dx, dz);
        if (len < 1e-4) continue;
        const ux = dx / len;
        const uz = dz / len;

        // Place road signal poles in both directions (~13m before crossing) with track/road clearance
        for (const sign of [1, -1] as const) {
          const tx = ux * sign;
          const tz = uz * sign;
          const rightX = -tz;
          const rightZ = tx;
          const sx = item.x - tx * 13.0;
          const sz = item.z - tz * 13.0;

          let poleX: number | null = null;
          let poleZ: number | null = null;
          for (const backExtra of [0, 2.5, 5.0, 7.5]) {
            const bx = sx - tx * backExtra;
            const bz = sz - tz * backExtra;
            for (const latOffset of [ROAD_POLE_RIGHT_OFFSET, 4.3, 5.1, 6.0]) {
              const candX = bx + rightX * latOffset;
              const candZ = bz + rightZ * latOffset;
              if (minDistanceToNetworkTracks(candX, candZ) < MIN_SIGNAL_TRACK_CLEARANCE) {
                continue;
              }
              if (minClearanceToVehicleRoads(candX, candZ) < 0.45) {
                continue;
              }
              poleX = candX;
              poleZ = candZ;
              break;
            }
            if (poleX !== null) break;
          }

          if (poleX === null || poleZ === null) {
            continue;
          }

          roadApproaches.push({
            signalId: `${id}-rd-${road.id}-${sign === 1 ? 'p' : 'm'}`,
            intersectionId: id,
            roadId: road.id,
            x: sx,
            z: sz,
            travelDirX: tx,
            travelDirZ: tz,
            heading: Math.atan2(tx, tz),
            poleX,
            poleZ,
          });
        }
      }

      if (tramApproaches.length > 0 && roadApproaches.length > 0) {
        const cycleDurationSec = 38 + (idx % 3) * 2;
        intersections.push({
          id,
          name,
          x: cl.x,
          z: cl.z,
          cycleDurationSec,
          phaseOffsetSec: (idx * 7.5) % cycleDurationSec,
          tramDurationSec: 17,
          intergreenClearSec: 1.5,
          intergreenReadySec: 1.5,
          roadDurationSec: cycleDurationSec - 22,
          amberDurationSec: 2.0,
          tramAspect: 'straight',
          roadAspect: 'red',
          tramApproaches,
          roadApproaches,
        });
      }
    });

    return new TrafficSignalManager(network, intersections);
  }

  /**
   * Builds a deterministic synthetic intersection directly from an explicit specification
   * (handy for unit tests).
   */
  static fromSpecs(
    network: TrackNetwork,
    intersections: ControlledIntersection[]
  ): TrafficSignalManager {
    return new TrafficSignalManager(network, intersections);
  }

  getSimTimeSec(): number {
    return this.simTimeSec;
  }

  getIntersections(): readonly ControlledIntersection[] {
    return this.intersections;
  }

  fillRoadApproachesNear(
    x: number,
    z: number,
    radiusMeters: number,
    out: RoadSignalApproach[]
  ): number {
    out.length = 0;
    const rSq = radiusMeters * radiusMeters;
    const outerRadius = radiusMeters + 45;
    const outerRSq = outerRadius * outerRadius;
    for (let i = 0; i < this.intersections.length; i++) {
      const ix = this.intersections[i];
      const dx = ix.x - x;
      const dz = ix.z - z;
      if (dx * dx + dz * dz > outerRSq) {
        continue;
      }
      const apps = ix.roadApproaches;
      for (let j = 0; j < apps.length; j++) {
        const app = apps[j];
        const adx = app.x - x;
        const adz = app.z - z;
        if (adx * adx + adz * adz <= rSq) {
          out.push(app);
        }
      }
    }
    return out.length;
  }

  getRoadApproachesNear(x: number, z: number, radiusMeters: number): RoadSignalApproach[] {
    const out: RoadSignalApproach[] = [];
    this.fillRoadApproachesNear(x, z, radiusMeters, out);
    return out;
  }

  getRoadAspectForIntersection(intersectionId: string): RoadLightAspect {
    return this.intersectionsById.get(intersectionId)?.roadAspect ?? 'red';
  }

  private resolvePreferredTramAspect(ix: ControlledIntersection, switches: readonly SwitchNode[]): TramSignalAspect {
    if (switches.length === 0 || ix.tramApproaches.length === 0) {
      return 'straight';
    }
    for (const app of ix.tramApproaches) {
      for (const sw of switches) {
        const d = Math.hypot(sw.x - app.x, sw.z - app.z);
        if (d <= 45) {
          const active = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];
          if (active) {
            return active.direction;
          }
        }
      }
    }
    return 'straight';
  }

  step(dt: number, switches: readonly SwitchNode[] = this.network.getSwitches()): void {
    const clampedDt = Math.max(0, Math.min(0.25, dt));
    this.simTimeSec += clampedDt;

    for (const ix of this.intersections) {
      const preferred = this.resolvePreferredTramAspect(ix, switches);
      const state = computeIntersectionCycleState(this.simTimeSec, ix, preferred);
      ix.tramAspect = state.tramAspect;
      ix.roadAspect = state.roadAspect;
    }
  }

  findUpcomingTramSignal(
    pos: NetworkTramPosition,
    network: TrackNetwork = this.network,
    maxDistanceMeters = 180
  ): UpcomingTramSignal | null {
    const startEdge = network.getEdge(pos.edgeId);
    if (!startEdge) {
      return null;
    }

    let curEdgeId = pos.edgeId;
    let curForward = pos.forward;
    let baseOffset = pos.offsetOnEdge;
    let traveled = 0;
    let guard = 0;

    while (traveled <= maxDistanceMeters + 15 && guard++ < 48) {
      const key = `${curEdgeId}:${curForward}`;
      const list = this.tramApproachesByEdge.get(key);
      if (list) {
        let bestApp: TramSignalApproach | null = null;
        let bestDist = Infinity;
        for (const app of list) {
          const d = traveled + (app.stopLineOffset - baseOffset);
          if (d >= -2 && d <= maxDistanceMeters && d < bestDist) {
            bestDist = d;
            bestApp = app;
          }
        }
        if (bestApp) {
          const ix = this.intersectionsById.get(bestApp.intersectionId);
          const aspect = ix?.tramAspect ?? 'straight';
          return {
            signalId: bestApp.signalId,
            intersectionId: bestApp.intersectionId,
            intersectionName: bestApp.intersectionName,
            distanceMeters: Math.max(0, Math.round(bestDist)),
            aspect,
            dots: getCockyDots(aspect),
          };
        }
      }

      const edge = network.getEdge(curEdgeId);
      if (!edge) break;
      traveled += edge.length - baseOffset;
      baseOffset = 0;
      const next = network.getNextDirectedEdge(curEdgeId, curForward);
      if (!next) break;
      curEdgeId = next.edgeId;
      curForward = next.forward;
    }

    return null;
  }

  /**
   * Checks whether the tram nose overran a stop line on a 'stop' aspect during this step.
   * Minor creep or braking up to 6.5 m past the stop line (or below 5 km/h) is tolerated
   * unless the tram actually enters the crossing box.
   */
  checkRedLightViolation(
    prevNose: Vec2,
    currNose: Vec2,
    speedMs: number,
    simTimeSec = this.simTimeSec
  ): SignalViolationEvent | null {
    const moveX = currNose.x - prevNose.x;
    const moveZ = currNose.z - prevNose.z;
    const moved = moveX * moveX + moveZ * moveZ >= 1e-6;

    for (const ix of this.intersections) {
      const dxIx = currNose.x - ix.x;
      const dzIx = currNose.z - ix.z;
      const nearIx = dxIx * dxIx + dzIx * dzIx <= 45 * 45;
      if (!nearIx) {
        for (const app of ix.tramApproaches) {
          this.legalGreenEntries.delete(app.signalId);
        }
        continue;
      }

      for (const app of ix.tramApproaches) {
        const currDot =
          (currNose.x - app.x) * app.forwardX + (currNose.z - app.z) * app.forwardZ;
        const lateral = Math.abs(
          (currNose.x - app.x) * -app.forwardZ + (currNose.z - app.z) * app.forwardX
        );

        if (currDot < -1.0 || currDot > 26 || lateral > 8.0) {
          this.legalGreenEntries.delete(app.signalId);
          continue;
        }

        if (ix.tramAspect !== 'stop') {
          if (currDot >= -0.5 && currDot <= 24 && lateral <= 4.0) {
            this.legalGreenEntries.add(app.signalId);
          }
          continue;
        }

        if (this.legalGreenEntries.has(app.signalId) || !moved) {
          continue;
        }

        const prevDot =
          (prevNose.x - app.x) * app.forwardX + (prevNose.z - app.z) * app.forwardZ;

        if (currDot > prevDot + 1e-4 && lateral <= 3.8 && currDot <= 24) {
          const deepOverrun =
            currDot >= RED_LIGHT_OVERRUN_TOLERANCE_METERS &&
            speedMs > RED_LIGHT_MIN_VIOLATION_SPEED_MS;
          const crossingOffset = app.crossingOffsetMeters ?? 12.5;
          const enteredIntersection =
            (Math.hypot(dxIx, dzIx) <= 4.5 || currDot >= Math.max(10.5, crossingOffset - 1.5)) &&
            speedMs > 0.6;

          if (deepOverrun || enteredIntersection) {
            const lastTime = this.lastViolationBySignal.get(app.signalId) ?? -Infinity;
            if (simTimeSec - lastTime >= VIOLATION_COOLDOWN_SEC) {
              this.lastViolationBySignal.set(app.signalId, simTimeSec);
              return {
                signalId: app.signalId,
                intersectionName: ix.name,
                pointsPenalty: VIOLATION_POINTS_PENALTY,
                reason: `Průjezd na „Stůj“ (${ix.name})`,
              };
            }
          }
        }
      }
    }

    return null;
  }
}
