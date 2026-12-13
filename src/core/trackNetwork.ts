import {
  TrackPath,
  buildSmoothSplinePoints,
  computeStopAnnouncement as computePathStopAnnouncement,
  type RawTrackSegment,
  type StopAnnouncement,
  type StopPoint,
  type TrackSample,
  type Vec2,
} from './trackGraph.ts';
import {
  DEFAULT_PASSENGER_COUNT,
  DEFAULT_TRAM_CONFIG,
  stepTramSpeed,
  type ArticulatedPose,
  type TramConfig,
  type TramControls,
} from './tramPhysics.ts';
import { bogieOffsetsFromJoint, solveArticulatedPose } from './articulatedKinematics.ts';
export type SwitchDirection = 'straight' | 'left' | 'right';

export const TRAM_OCCUPANCY_HALF_LENGTH = 12.5;
export const SWITCH_DETECT_RANGE_METERS = 150;
const FRONT_NOSE_OFFSET = 11.6;
const MAX_PASSED_HISTORY_METERS = 120;
/**
 * Path ahead of the joint that is committed (frozen) for the tram body. Kept just below
 * TRAM_OCCUPANCY_HALF_LENGTH so that any switch inside the committed range is already
 * reported as locked and cannot be thrown under the front bogie.
 */
const COMMIT_AHEAD_METERS = 12;

export interface TrackEdge {
  readonly id: number;
  readonly osmWayId: number;
  readonly oneway: boolean;
  readonly startNodeId: number;
  readonly endNodeId: number;
  readonly points: readonly Vec2[];
  readonly cumulativeLengths: readonly number[];
  readonly length: number;
  readonly dirFromStart: Vec2;
  readonly dirFromEnd: Vec2;
  readonly lookaheadDirFromStart: Vec2;
  readonly lookaheadDirFromEnd: Vec2;
}

export interface SwitchBranch {
  readonly edgeId: number;
  readonly forward: 1 | -1;
  readonly direction: SwitchDirection;
  readonly turnAngleRad: number;
  readonly outTangent: Vec2;
  readonly bladePoints: readonly Vec2[];
}

export interface SwitchNode {
  readonly id: string;
  readonly nodeId: number;
  readonly x: number;
  readonly z: number;
  readonly stemEdgeId: number;
  readonly stemForward: 1 | -1;
  readonly stemTravelDir: Vec2;
  readonly branches: readonly SwitchBranch[];
  activeBranchIndex: number;
}

export interface DirectedEdgeRef {
  readonly edgeId: number;
  readonly forward: 1 | -1;
}

export interface NetworkTramPosition {
  readonly edgeId: number;
  readonly forward: 1 | -1;
  readonly offsetOnEdge: number;
  /** Travelled directed edges behind the current edge (oldest first). */
  readonly passedEdges: readonly DirectedEdgeRef[];
  /**
   * Directed edges ahead of the current edge that the tram body is already committed to
   * (nearest first). Followed before consulting live switch state, so the front bogie can
   * never jump to another branch when a switch is thrown underneath it.
   */
  readonly aheadEdges?: readonly DirectedEdgeRef[];
}

export interface SpeedLimitInfo {
  readonly limitKmh: number;
  readonly reason: 'normal' | 'switch' | 'curve';
  readonly curveRadiusMeters: number;
  readonly inSwitchZone: boolean;
}

export interface UpcomingSpeedLimitInfo {
  readonly limitKmh: number;
  readonly distanceMeters: number;
  readonly reason: 'switch' | 'curve';
}

export interface NetworkTramState {
  readonly position: NetworkTramPosition;
  readonly speed: number;
  readonly throttle: number;
  readonly controller: number;
  readonly acceleration: number;
  readonly jerk: number;
  readonly passengerCount: number;
  readonly comfort: number;
  readonly speedLimitKmh: number;
  readonly pendingSpeedLimitKmh: number;
  readonly pendingSpeedLimitDurationSec: number;
  readonly speedLimitGraceRemainingSec: number;
  readonly upcomingSpeedLimit: UpcomingSpeedLimitInfo | null;
  readonly overspeed: boolean;
  readonly inSwitchOrCurveZone: boolean;
  readonly magneticBrakeActive: boolean;
  readonly braking: boolean;
  readonly emergencyBrake: boolean;
  readonly wheelSlipActive?: boolean;
  readonly sandLevel01?: number;
  readonly sandingActive?: boolean;
  readonly collisionAverted?: boolean;
}

export interface RouteStopDistance {
  readonly stop: StopPoint;
  readonly distanceMeters: number;
  readonly lateralMeters: number;
}

export function createInitialNetworkTramState(
  position: NetworkTramPosition,
  passengerCount = DEFAULT_PASSENGER_COUNT
): NetworkTramState {
  return {
    position,
    speed: 0,
    throttle: 0,
    controller: 0,
    acceleration: 0,
    jerk: 0,
    passengerCount,
    comfort: 100,
    speedLimitKmh: DEFAULT_TRAM_CONFIG.standardSpeedLimitKmh,
    pendingSpeedLimitKmh: DEFAULT_TRAM_CONFIG.standardSpeedLimitKmh,
    pendingSpeedLimitDurationSec: 0,
    speedLimitGraceRemainingSec: 0,
    upcomingSpeedLimit: null,
    overspeed: false,
    inSwitchOrCurveZone: false,
    magneticBrakeActive: false,
    braking: false,
    emergencyBrake: false,
    wheelSlipActive: false,
    sandLevel01: 1.0,
    sandingActive: false,
    collisionAverted: false,
  };
}

export interface UpcomingSwitchInfo {
  readonly switchId: string;
  readonly distanceMeters: number;
  readonly direction: SwitchDirection;
  readonly activeBranchIndex: number;
  readonly branchCount: number;
  readonly locked: boolean;
}

export interface SwitchToggleResult {
  readonly switched: boolean;
  readonly switchId: string | null;
  readonly reason: 'switched' | 'occupied' | 'none_ahead';
  readonly newDirection?: SwitchDirection;
  readonly activeBranchIndex?: number;
}

export interface RouteGuidance {
  readonly targetStopName: string;
  readonly reachable: boolean;
  readonly arrived: boolean;
  readonly totalDistanceMeters: number | null;
  readonly nextSwitchId: string | null;
  readonly nextSwitchDistanceMeters: number | null;
  readonly requiredBranchIndex: number | null;
  readonly requiredDirection: SwitchDirection | null;
  readonly alreadyAligned: boolean;
  readonly instructionText: string;
}

interface IncidentHalfEdge {
  readonly edgeId: number;
  readonly forward: 1 | -1;
  readonly osmWayId: number;
  readonly outDir: Vec2;
  readonly lookaheadDir: Vec2;
}

interface DirectedTransition {
  readonly switchId?: string;
  readonly candidates: readonly DirectedEdgeRef[];
}

function normalizeVec(dx: number, dz: number): Vec2 {
  const len = Math.hypot(dx, dz);
  if (len < 1e-6) {
    return { x: 0, z: -1 };
  }
  return { x: dx / len, z: dz / len };
}

function directedKey(edgeId: number, forward: 1 | -1): string {
  return `${edgeId}:${forward}`;
}

export function formatSwitchDirectionLabel(direction: SwitchDirection): string {
  switch (direction) {
    case 'left':
      return 'VLEVO';
    case 'right':
      return 'VPRAVO';
    default:
      return 'PŘÍMO';
  }
}

export function formatSwitchDirectionArrow(direction: SwitchDirection): string {
  switch (direction) {
    case 'left':
      return '↖';
    case 'right':
      return '↗';
    default:
      return '↑';
  }
}

function samplePolylinePointAtArc(
  points: readonly Vec2[],
  cumLengths: readonly number[],
  distance: number
): Vec2 {
  const total = cumLengths[cumLengths.length - 1];
  const clamped = Math.max(0, Math.min(total, distance));
  let lo = 0;
  let hi = cumLengths.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cumLengths[mid] <= clamped) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  const a = points[lo];
  const b = points[lo + 1];
  const segLen = cumLengths[lo + 1] - cumLengths[lo];
  const t = segLen > 1e-6 ? (clamped - cumLengths[lo]) / segLen : 0;
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

function distancePointToPolyline2D(px: number, pz: number, points: readonly Vec2[]): number {
  let minDistSq = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    let t = 0;
    if (lenSq > 1e-8) {
      t = Math.max(0, Math.min(1, ((px - a.x) * abx + (pz - a.z) * abz) / lenSq));
    }
    const qx = a.x + abx * t;
    const qz = a.z + abz * t;
    const dSq = (px - qx) * (px - qx) + (pz - qz) * (pz - qz);
    if (dSq < minDistSq) {
      minDistSq = dSq;
    }
  }
  return Math.sqrt(minDistSq);
}

/**
 * Oriented track network supporting switches, locking under bogies,
 * smooth spline traversal, and shortest-path route guidance.
 */
export class TrackNetwork {
  private readonly edgesById = new Map<number, TrackEdge>();
  private readonly allEdges: TrackEdge[] = [];
  private readonly incidentByNode = new Map<number, IncidentHalfEdge[]>();
  private readonly transitions = new Map<string, DirectedTransition>();
  private readonly switchesById = new Map<string, SwitchNode>();
  private readonly allSwitches: SwitchNode[] = [];
  private readonly switchByStem = new Map<string, SwitchNode>();

  private constructor(
    edges: TrackEdge[],
    incidentByNode: Map<number, IncidentHalfEdge[]>,
    transitions: Map<string, DirectedTransition>,
    switches: SwitchNode[]
  ) {
    this.allEdges = edges;
    for (const edge of edges) {
      this.edgesById.set(edge.id, edge);
    }
    this.incidentByNode = incidentByNode;
    this.transitions = transitions;
    this.allSwitches = switches;
    for (const sw of switches) {
      this.switchesById.set(sw.id, sw);
      this.switchByStem.set(directedKey(sw.stemEdgeId, sw.stemForward), sw);
    }
  }

  static fromRawTracks(rawTracks: readonly RawTrackSegment[]): TrackNetwork {
    const dedupedTracks: { id: number; oneway: boolean; nodeIds: number[]; points: Vec2[] }[] = [];
    const seenTrackIds = new Set<number>();
    let syntheticNodeSeq = -1;
    const syntheticPoints: { id: number; x: number; z: number }[] = [];

    const getOrCreateSyntheticNode = (x: number, z: number): number => {
      for (const existing of syntheticPoints) {
        if (Math.hypot(existing.x - x, existing.z - z) <= 0.35) {
          return existing.id;
        }
      }
      const id = syntheticNodeSeq--;
      syntheticPoints.push({ id, x, z });
      return id;
    };

    for (const raw of rawTracks) {
      if (seenTrackIds.has(raw.id) || raw.points.length < 2) {
        continue;
      }
      seenTrackIds.add(raw.id);

      const pts: Vec2[] = [];
      const nids: number[] = [];
      const hasValidNodeIds = raw.nodeIds.length === raw.points.length;

      for (let i = 0; i < raw.points.length; i++) {
        const [x, z] = raw.points[i];
        const prev = pts[pts.length - 1];
        if (prev && Math.hypot(x - prev.x, z - prev.z) < 0.05 && i < raw.points.length - 1) {
          continue;
        }
        pts.push({ x, z });
        nids.push(hasValidNodeIds ? raw.nodeIds[i] : getOrCreateSyntheticNode(x, z));
      }

      if (pts.length >= 2) {
        dedupedTracks.push({
          id: raw.id,
          oneway: raw.oneway === 'yes',
          nodeIds: nids,
          points: pts,
        });
      }
    }

    // Count occurrences of each nodeId across all ways to locate split nodes
    const nodeTrackCount = new Map<number, number>();
    const nodeTotalOccurrences = new Map<number, number>();
    const splitNodes = new Set<number>();

    for (const track of dedupedTracks) {
      const seenInWay = new Set<number>();
      splitNodes.add(track.nodeIds[0]);
      splitNodes.add(track.nodeIds[track.nodeIds.length - 1]);
      for (const nid of track.nodeIds) {
        nodeTotalOccurrences.set(nid, (nodeTotalOccurrences.get(nid) ?? 0) + 1);
        if (!seenInWay.has(nid)) {
          seenInWay.add(nid);
          nodeTrackCount.set(nid, (nodeTrackCount.get(nid) ?? 0) + 1);
        } else {
          // Self-intersecting loop
          splitNodes.add(nid);
        }
      }
    }

    for (const [nid, count] of nodeTrackCount.entries()) {
      if (count > 1) {
        splitNodes.add(nid);
      }
    }

    // Snap endpoint-only nodes that are within 0.35 m of another node (helps synthetic fixtures)
    const nodeCoordMap = new Map<number, Vec2>();
    for (const track of dedupedTracks) {
      for (let i = 0; i < track.nodeIds.length; i++) {
        if (!nodeCoordMap.has(track.nodeIds[i])) {
          nodeCoordMap.set(track.nodeIds[i], track.points[i]);
        }
      }
    }
    const remapNode = new Map<number, number>();
    const allNids = Array.from(nodeCoordMap.keys());
    for (const track of dedupedTracks) {
      for (const endIdx of [0, track.nodeIds.length - 1]) {
        const nid = track.nodeIds[endIdx];
        if ((nodeTotalOccurrences.get(nid) ?? 0) > 1 || remapNode.has(nid)) {
          continue;
        }
        const pt = track.points[endIdx];
        for (const candNid of allNids) {
          if (candNid === nid) {
            continue;
          }
          const candPt = nodeCoordMap.get(candNid)!;
          if (Math.hypot(candPt.x - pt.x, candPt.z - pt.z) <= 0.35) {
            remapNode.set(nid, candNid);
            splitNodes.add(candNid);
            break;
          }
        }
      }
    }
    if (remapNode.size > 0) {
      for (const track of dedupedTracks) {
        for (let i = 0; i < track.nodeIds.length; i++) {
          const mapped = remapNode.get(track.nodeIds[i]);
          if (mapped !== undefined) {
            track.nodeIds[i] = mapped;
          }
        }
      }
    }

    // Split tracks into TrackEdges between splitNodes
    const edges: TrackEdge[] = [];
    let nextEdgeId = 0;

    for (const track of dedupedTracks) {
      let startIdx = 0;
      for (let i = 1; i < track.nodeIds.length; i++) {
        const isLast = i === track.nodeIds.length - 1;
        if (!splitNodes.has(track.nodeIds[i]) && !isLast) {
          continue;
        }
        const subPts = track.points.slice(startIdx, i + 1);
        let rawLen = 0;
        for (let k = 1; k < subPts.length; k++) {
          rawLen += Math.hypot(subPts[k].x - subPts[k - 1].x, subPts[k].z - subPts[k - 1].z);
        }
        if (rawLen >= 0.25) {
          const smoothed = buildSmoothSplinePoints(subPts, 1.5);
          const cumLengths: number[] = [0];
          let acc = 0;
          for (let k = 1; k < smoothed.length; k++) {
            acc += Math.hypot(smoothed[k].x - smoothed[k - 1].x, smoothed[k].z - smoothed[k - 1].z);
            cumLengths.push(acc);
          }
          if (acc >= 0.25 && smoothed.length >= 2) {
            const pFirst = smoothed[0];
            const pLast = smoothed[smoothed.length - 1];

            // Use a 3.5 m chord from endpoints for entry/exit tangents to stay immune to
            // non-uniform Catmull-Rom overshoot on tiny final segments.
            const chordDist = Math.min(3.5, acc);
            const chordStartPt = samplePolylinePointAtArc(smoothed, cumLengths, chordDist);
            const chordEndPt = samplePolylinePointAtArc(
              smoothed,
              cumLengths,
              Math.max(0, acc - chordDist)
            );

            const lookDist = Math.min(18, acc);
            const lookStartPt = samplePolylinePointAtArc(smoothed, cumLengths, lookDist);
            const lookEndPt = samplePolylinePointAtArc(smoothed, cumLengths, Math.max(0, acc - lookDist));

            edges.push({
              id: nextEdgeId++,
              osmWayId: track.id,
              oneway: track.oneway,
              startNodeId: track.nodeIds[startIdx],
              endNodeId: track.nodeIds[i],
              points: smoothed,
              cumulativeLengths: cumLengths,
              length: acc,
              dirFromStart: normalizeVec(chordStartPt.x - pFirst.x, chordStartPt.z - pFirst.z),
              dirFromEnd: normalizeVec(chordEndPt.x - pLast.x, chordEndPt.z - pLast.z),
              lookaheadDirFromStart: normalizeVec(lookStartPt.x - pFirst.x, lookStartPt.z - pFirst.z),
              lookaheadDirFromEnd: normalizeVec(lookEndPt.x - pLast.x, lookEndPt.z - pLast.z),
            });
          }
        }
        startIdx = i;
      }
    }

    // Build incident half-edges per node
    const incidentByNode = new Map<number, IncidentHalfEdge[]>();
    const pushIncident = (nodeId: number, he: IncidentHalfEdge): void => {
      const list = incidentByNode.get(nodeId);
      if (list) {
        list.push(he);
      } else {
        incidentByNode.set(nodeId, [he]);
      }
    };

    for (const edge of edges) {
      pushIncident(edge.startNodeId, {
        edgeId: edge.id,
        forward: 1,
        osmWayId: edge.osmWayId,
        outDir: edge.dirFromStart,
        lookaheadDir: edge.lookaheadDirFromStart,
      });
      pushIncident(edge.endNodeId, {
        edgeId: edge.id,
        forward: -1,
        osmWayId: edge.osmWayId,
        outDir: edge.dirFromEnd,
        lookaheadDir: edge.lookaheadDirFromEnd,
      });
    }

    // Build directed transitions and SwitchNodes
    const transitions = new Map<string, DirectedTransition>();
    const switches: SwitchNode[] = [];

    for (const edge of edges) {
      for (const forward of [1, -1] as const) {
        const exitNodeId = forward === 1 ? edge.endNodeId : edge.startNodeId;
        const exitPoint =
          forward === 1 ? edge.points[edge.points.length - 1] : edge.points[0];
        const outFromExitIntoEdge = forward === 1 ? edge.dirFromEnd : edge.dirFromStart;
        const inTravelDir: Vec2 = {
          x: -outFromExitIntoEdge.x,
          z: -outFromExitIntoEdge.z,
        };

        const incident = incidentByNode.get(exitNodeId) ?? [];
        const key = directedKey(edge.id, forward);

        // Diamond crossing (4 incident half-edges): keep straight-through pairing only
        if (incident.length === 4) {
          const sameWay = incident.find(
            (he) =>
              he.edgeId !== edge.id &&
              he.osmWayId === edge.osmWayId &&
              inTravelDir.x * he.outDir.x + inTravelDir.z * he.outDir.z > 0.5
          );
          if (sameWay) {
            transitions.set(key, {
              candidates: [{ edgeId: sameWay.edgeId, forward: sameWay.forward }],
            });
            continue;
          }
          let bestCross: IncidentHalfEdge | null = null;
          let bestDot = 0.7;
          for (const he of incident) {
            if (he.edgeId === edge.id) {
              continue;
            }
            const d = inTravelDir.x * he.outDir.x + inTravelDir.z * he.outDir.z;
            if (d > bestDot) {
              bestDot = d;
              bestCross = he;
            }
          }
          if (bestCross) {
            transitions.set(key, {
              candidates: [{ edgeId: bestCross.edgeId, forward: bestCross.forward }],
            });
            continue;
          }
        }

        const forwardCands = incident.filter(
          (he) =>
            he.edgeId !== edge.id &&
            inTravelDir.x * he.outDir.x + inTravelDir.z * he.outDir.z > 0.55
        );

        if (forwardCands.length === 0) {
          transitions.set(key, { candidates: [] });
          continue;
        }

        if (forwardCands.length === 1) {
          transitions.set(key, {
            candidates: [{ edgeId: forwardCands[0].edgeId, forward: forwardCands[0].forward }],
          });
          continue;
        }

        // Facing switch with >= 2 outgoing branches
        const edgesLookup = new Map<number, TrackEdge>();
        for (const e of edges) {
          edgesLookup.set(e.id, e);
        }

        const scored = forwardCands.map((cand) => {
          const cross = inTravelDir.x * cand.lookaheadDir.z - inTravelDir.z * cand.lookaheadDir.x;
          const dot = inTravelDir.x * cand.lookaheadDir.x + inTravelDir.z * cand.lookaheadDir.z;
          const turnAngleRad = Math.atan2(cross, dot);
          const candEdge = edgesLookup.get(cand.edgeId)!;
          const bladePoints = extractBladePoints(candEdge, cand.forward, 4.5);
          return {
            cand,
            turnAngleRad,
            bladePoints,
          };
        });

        scored.sort((a, b) => Math.abs(a.turnAngleRad) - Math.abs(b.turnAngleRad));

        const deg0 = Math.abs((scored[0].turnAngleRad * 180) / Math.PI);
        const deg1 = Math.abs((scored[1].turnAngleRad * 180) / Math.PI);
        const branch0IsStraight = deg0 <= 12 || (deg0 <= 18 && deg1 - deg0 >= 4);

        const branches: SwitchBranch[] = scored.map((item, idx) => {
          let direction: SwitchDirection;
          if (idx === 0) {
            direction = branch0IsStraight
              ? 'straight'
              : item.turnAngleRad < 0
                ? 'left'
                : 'right';
          } else {
            const rel = item.turnAngleRad - scored[0].turnAngleRad;
            direction = rel < 0 ? 'left' : 'right';
          }
          return {
            edgeId: item.cand.edgeId,
            forward: item.cand.forward,
            direction,
            turnAngleRad: item.turnAngleRad,
            outTangent: item.cand.outDir,
            bladePoints: item.bladePoints,
          };
        });

        const switchId = `sw-${exitNodeId}-${edge.id}`;
        const switchNode: SwitchNode = {
          id: switchId,
          nodeId: exitNodeId,
          x: exitPoint.x,
          z: exitPoint.z,
          stemEdgeId: edge.id,
          stemForward: forward,
          stemTravelDir: inTravelDir,
          branches,
          activeBranchIndex: 0,
        };
        switches.push(switchNode);
        transitions.set(key, {
          switchId,
          candidates: branches.map((b) => ({ edgeId: b.edgeId, forward: b.forward })),
        });
      }
    }

    // Defensive check: ensure every transition candidate enters through the matching node
    const edgesByIdTmp = new Map<number, TrackEdge>();
    for (const e of edges) {
      edgesByIdTmp.set(e.id, e);
    }
    for (const edge of edges) {
      for (const forward of [1, -1] as const) {
        const exitNodeId = forward === 1 ? edge.endNodeId : edge.startNodeId;
        const key = directedKey(edge.id, forward);
        const trans = transitions.get(key);
        if (!trans) continue;
        let updated: DirectedEdgeRef[] | null = null;
        for (let i = 0; i < trans.candidates.length; i++) {
          const cand = trans.candidates[i];
          const nextEdge = edgesByIdTmp.get(cand.edgeId);
          if (!nextEdge) continue;
          const entryNode = cand.forward === 1 ? nextEdge.startNodeId : nextEdge.endNodeId;
          if (entryNode !== exitNodeId) {
            const oppNode = cand.forward === 1 ? nextEdge.endNodeId : nextEdge.startNodeId;
            if (oppNode === exitNodeId) {
              updated ??= [...trans.candidates];
              updated[i] = {
                edgeId: cand.edgeId,
                forward: (cand.forward === 1 ? -1 : 1) as 1 | -1,
              };
            }
          }
        }
        if (updated) {
          transitions.set(key, { ...trans, candidates: updated });
        }
      }
    }

    return new TrackNetwork(edges, incidentByNode, transitions, switches);
  }

  getEdges(): readonly TrackEdge[] {
    return this.allEdges;
  }

  getEdge(edgeId: number): TrackEdge | undefined {
    return this.edgesById.get(edgeId);
  }

  getSwitches(): readonly SwitchNode[] {
    return this.allSwitches;
  }

  getSwitch(switchId: string): SwitchNode | undefined {
    return this.switchesById.get(switchId);
  }

  getNextDirectedEdge(
    edgeId: number,
    forward: 1 | -1
  ): { readonly edgeId: number; readonly forward: 1 | -1; readonly switchNode?: SwitchNode } | null {
    const key = directedKey(edgeId, forward);
    const sw = this.switchByStem.get(key);
    if (sw) {
      const branch = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];
      return {
        edgeId: branch.edgeId,
        forward: branch.forward,
        switchNode: sw,
      };
    }
    const trans = this.transitions.get(key);
    if (!trans || trans.candidates.length === 0) {
      return null;
    }
    return trans.candidates[0];
  }

  sampleEdge(edgeId: number, forward: 1 | -1, offsetOnEdge: number): TrackSample {
    const edge = this.edgesById.get(edgeId);
    if (!edge) {
      throw new Error(`Unknown track edge ${edgeId}`);
    }
    const clampedOffset = Math.max(0, Math.min(edge.length, offsetOnEdge));
    const arc = forward === 1 ? clampedOffset : edge.length - clampedOffset;
    const lengths = edge.cumulativeLengths;

    let lo = 0;
    let hi = lengths.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lengths[mid] <= arc) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }

    const a = edge.points[lo];
    const b = edge.points[lo + 1];
    const segLen = lengths[lo + 1] - lengths[lo];
    const t = segLen > 1e-6 ? (arc - lengths[lo]) / segLen : 0;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    const rawDir = normalizeVec(b.x - a.x, b.z - a.z);
    const dir = forward === 1 ? rawDir : { x: -rawDir.x, z: -rawDir.z };

    return {
      x,
      z,
      tangentX: dir.x,
      tangentZ: dir.z,
      heading: Math.atan2(dir.x, dir.z),
      distance: clampedOffset,
    };
  }

  private findBackwardEdge(edgeId: number, forward: 1 | -1): DirectedEdgeRef | null {
    const edge = this.edgesById.get(edgeId);
    if (!edge) {
      return null;
    }
    const entryNodeId = forward === 1 ? edge.startNodeId : edge.endNodeId;
    const desiredTravelDir: Vec2 = forward === 1 ? edge.dirFromStart : edge.dirFromEnd;
    const incident = this.incidentByNode.get(entryNodeId) ?? [];

    let best: DirectedEdgeRef | null = null;
    let bestDot = 0.5;
    for (const he of incident) {
      if (he.edgeId === edgeId) {
        continue;
      }
      // Outgoing direction of `he` from entryNodeId points backward relative to travel;
      // arriving direction of reversed `he` at entryNodeId is `-he.outDir`.
      const arriveDirX = -he.outDir.x;
      const arriveDirZ = -he.outDir.z;
      const d = desiredTravelDir.x * arriveDirX + desiredTravelDir.z * arriveDirZ;
      if (d > bestDot) {
        bestDot = d;
        best = {
          edgeId: he.edgeId,
          forward: (he.forward === 1 ? -1 : 1) as 1 | -1,
        };
      }
    }
    return best;
  }

  private peekNext(
    pos: NetworkTramPosition,
    aheadIdx: number,
    curEdgeId: number,
    curForward: 1 | -1
  ): DirectedEdgeRef | null {
    if (pos.aheadEdges && aheadIdx < pos.aheadEdges.length) {
      return pos.aheadEdges[aheadIdx];
    }
    const next = this.getNextDirectedEdge(curEdgeId, curForward);
    return next ? { edgeId: next.edgeId, forward: next.forward } : null;
  }

  sampleFromPosition(
    pos: NetworkTramPosition,
    deltaMeters: number,
    extrapolate = false
  ): TrackSample {
    let curEdgeId = pos.edgeId;
    let curForward = pos.forward;
    let curEdge = this.edgesById.get(curEdgeId);
    if (!curEdge) {
      throw new Error(`Unknown track edge ${curEdgeId}`);
    }

    if (deltaMeters >= 0) {
      let rem = pos.offsetOnEdge + deltaMeters;
      let aheadIdx = 0;
      let guard = 0;
      while (rem > curEdge.length && guard++ < 64) {
        const next = this.peekNext(pos, aheadIdx++, curEdgeId, curForward);
        if (!next) {
          if (extrapolate) {
            const overflow = rem - curEdge.length;
            const endSample = this.sampleEdge(curEdgeId, curForward, curEdge.length);
            return {
              ...endSample,
              x: endSample.x + endSample.tangentX * overflow,
              z: endSample.z + endSample.tangentZ * overflow,
              distance: endSample.distance + overflow,
            };
          }
          rem = curEdge.length;
          break;
        }
        rem -= curEdge.length;
        curEdgeId = next.edgeId;
        curForward = next.forward;
        curEdge = this.edgesById.get(curEdgeId)!;
      }
      return this.sampleEdge(curEdgeId, curForward, rem);
    }

    let remBack = -deltaMeters;
    if (pos.offsetOnEdge >= remBack) {
      return this.sampleEdge(curEdgeId, curForward, pos.offsetOnEdge - remBack);
    }

    remBack -= pos.offsetOnEdge;
    let historyIdx = pos.passedEdges.length - 1;
    let guard = 0;
    while (remBack > 0 && guard++ < 64) {
      let prev: DirectedEdgeRef | null = null;
      if (historyIdx >= 0) {
        prev = pos.passedEdges[historyIdx];
        historyIdx--;
      } else {
        prev = this.findBackwardEdge(curEdgeId, curForward);
      }
      if (!prev) {
        if (extrapolate) {
          const startSample = this.sampleEdge(curEdgeId, curForward, 0);
          return {
            ...startSample,
            x: startSample.x - startSample.tangentX * remBack,
            z: startSample.z - startSample.tangentZ * remBack,
            distance: -remBack,
          };
        }
        return this.sampleEdge(curEdgeId, curForward, 0);
      }
      const prevEdge = this.edgesById.get(prev.edgeId)!;
      curEdgeId = prev.edgeId;
      curForward = prev.forward;
      curEdge = prevEdge;
      if (remBack <= curEdge.length) {
        return this.sampleEdge(curEdgeId, curForward, curEdge.length - remBack);
      }
      remBack -= curEdge.length;
    }

    if (extrapolate && remBack > 0) {
      const startSample = this.sampleEdge(curEdgeId, curForward, 0);
      return {
        ...startSample,
        x: startSample.x - startSample.tangentX * remBack,
        z: startSample.z - startSample.tangentZ * remBack,
        distance: -remBack,
      };
    }
    return this.sampleEdge(curEdgeId, curForward, 0);
  }

  computeArticulatedPose(
    pos: NetworkTramPosition,
    prevPose: ArticulatedPose | null = null
  ): ArticulatedPose {
    const [oFront1, oRear1, oFront2, oRear2] = bogieOffsetsFromJoint();
    const sF1 = this.sampleFromPosition(pos, oFront1, true);
    const sR1 = this.sampleFromPosition(pos, oRear1, true);
    const sF2 = this.sampleFromPosition(pos, oFront2, true);
    const sR2 = this.sampleFromPosition(pos, oRear2, true);
    return solveArticulatedPose(
      {
        front1: { x: sF1.x, z: sF1.z },
        rear1: { x: sR1.x, z: sR1.z },
        front2: { x: sF2.x, z: sF2.z },
        rear2: { x: sR2.x, z: sR2.z },
      },
      prevPose
    );
  }

  validateDirectedContinuity(): string[] {
    const issues: string[] = [];
    for (const edge of this.allEdges) {
      for (const forward of [1, -1] as const) {
        const exitNodeId = forward === 1 ? edge.endNodeId : edge.startNodeId;
        const next = this.getNextDirectedEdge(edge.id, forward);
        if (next) {
          const nextEdge = this.edgesById.get(next.edgeId);
          if (!nextEdge) {
            issues.push(`Edge ${edge.id}/${forward} -> missing edge ${next.edgeId}`);
          } else {
            const entryNodeId = next.forward === 1 ? nextEdge.startNodeId : nextEdge.endNodeId;
            if (entryNodeId !== exitNodeId) {
              issues.push(
                `Edge ${edge.id}/${forward} exit node ${exitNodeId} != ${next.edgeId}/${next.forward} entry node ${entryNodeId}`
              );
            }
            const exitS = this.sampleEdge(edge.id, forward, edge.length);
            const entryS = this.sampleEdge(next.edgeId, next.forward, 0);
            const dot = exitS.tangentX * entryS.tangentX + exitS.tangentZ * entryS.tangentZ;
            if (dot <= 0) {
              issues.push(
                `Edge ${edge.id}/${forward} -> ${next.edgeId}/${next.forward} tangent reversal (dot=${dot.toFixed(3)})`
              );
            }
          }
        }
      }
    }

    for (const sw of this.allSwitches) {
      const stemEdge = this.edgesById.get(sw.stemEdgeId);
      if (!stemEdge) {
        issues.push(`Switch ${sw.id} references missing stem edge ${sw.stemEdgeId}`);
        continue;
      }
      const exitS = this.sampleEdge(sw.stemEdgeId, sw.stemForward, stemEdge.length);
      for (const branch of sw.branches) {
        const nextEdge = this.edgesById.get(branch.edgeId);
        if (!nextEdge) {
          issues.push(`Switch ${sw.id} branch references missing edge ${branch.edgeId}`);
          continue;
        }
        const entryNodeId = branch.forward === 1 ? nextEdge.startNodeId : nextEdge.endNodeId;
        if (entryNodeId !== sw.nodeId) {
          issues.push(
            `Switch ${sw.id} node ${sw.nodeId} != branch ${branch.edgeId}/${branch.forward} entry node ${entryNodeId}`
          );
        }
        const entryS = this.sampleEdge(branch.edgeId, branch.forward, 0);
        const dot = exitS.tangentX * entryS.tangentX + exitS.tangentZ * entryS.tangentZ;
        if (dot <= 0) {
          issues.push(
            `Switch ${sw.id} branch ${branch.edgeId}/${branch.forward} tangent reversal (dot=${dot.toFixed(3)})`
          );
        }
      }
    }

    return issues;
  }

  getRouteEdgeIdsAhead(pos: NetworkTramPosition, maxMeters = 400): Set<number> {
    const ids = new Set<number>();
    const startEdge = this.edgesById.get(pos.edgeId);
    if (!startEdge) {
      return ids;
    }
    ids.add(pos.edgeId);
    let curEdgeId = pos.edgeId;
    let curForward = pos.forward;
    let covered = Math.max(0, startEdge.length - pos.offsetOnEdge);
    let aheadIdx = 0;
    let guard = 0;
    while (covered < maxMeters && guard++ < 128) {
      const next = this.peekNext(pos, aheadIdx++, curEdgeId, curForward);
      if (!next) {
        break;
      }
      ids.add(next.edgeId);
      const nextEdge = this.edgesById.get(next.edgeId);
      if (!nextEdge) {
        break;
      }
      covered += nextEdge.length;
      curEdgeId = next.edgeId;
      curForward = next.forward;
    }
    return ids;
  }

  isSwitchOccupied(pos: NetworkTramPosition, switchId: string): boolean {
    const sw = this.switchesById.get(switchId);
    if (!sw) {
      return false;
    }

    // 1. Check forward span [0, TRAM_OCCUPANCY_HALF_LENGTH] from center joint
    const curEdge = this.edgesById.get(pos.edgeId);
    if (!curEdge) {
      return false;
    }
    let fEdgeId = pos.edgeId;
    let fForward = pos.forward;
    let distToExit = curEdge.length - pos.offsetOnEdge;
    let guard = 0;

    while (distToExit <= TRAM_OCCUPANCY_HALF_LENGTH && guard++ < 16) {
      if (fEdgeId === sw.stemEdgeId && fForward === sw.stemForward) {
        return true;
      }
      const next = this.getNextDirectedEdge(fEdgeId, fForward);
      if (!next) {
        break;
      }
      fEdgeId = next.edgeId;
      fForward = next.forward;
      const nextEdge = this.edgesById.get(fEdgeId)!;
      distToExit += nextEdge.length;
    }

    // 2. Check backward span [0, TRAM_OCCUPANCY_HALF_LENGTH] behind center joint
    let bEdgeId = pos.edgeId;
    let bForward = pos.forward;
    let distToEntry = pos.offsetOnEdge;
    let histIdx = pos.passedEdges.length - 1;
    guard = 0;

    while (distToEntry <= TRAM_OCCUPANCY_HALF_LENGTH && guard++ < 16) {
      const prev: DirectedEdgeRef | null =
        histIdx >= 0 ? pos.passedEdges[histIdx--] : this.findBackwardEdge(bEdgeId, bForward);
      if (!prev) {
        break;
      }
      if (prev.edgeId === sw.stemEdgeId && prev.forward === sw.stemForward) {
        return true;
      }
      bEdgeId = prev.edgeId;
      bForward = prev.forward;
      const prevEdge = this.edgesById.get(bEdgeId)!;
      distToEntry += prevEdge.length;
    }

    return false;
  }

  findUpcomingSwitch(
    pos: NetworkTramPosition,
    maxDistanceMeters = SWITCH_DETECT_RANGE_METERS
  ): UpcomingSwitchInfo | null {
    // First check if the tram is already straddling a switch
    for (const sw of this.allSwitches) {
      if (this.isSwitchOccupied(pos, sw.id)) {
        const branch = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];
        return {
          switchId: sw.id,
          distanceMeters: 0,
          direction: branch.direction,
          activeBranchIndex: sw.activeBranchIndex,
          branchCount: sw.branches.length,
          locked: true,
        };
      }
    }

    const startEdge = this.edgesById.get(pos.edgeId);
    if (!startEdge) {
      return null;
    }

    let curEdgeId = pos.edgeId;
    let curForward = pos.forward;
    let distFromJoint = startEdge.length - pos.offsetOnEdge;
    let guard = 0;
    const maxJointSearch = maxDistanceMeters + FRONT_NOSE_OFFSET;

    while (distFromJoint <= maxJointSearch && guard++ < 64) {
      const sw = this.switchByStem.get(directedKey(curEdgeId, curForward));
      if (sw) {
        const branch = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];
        const noseDist = Math.max(0, Math.round(distFromJoint - FRONT_NOSE_OFFSET));
        return {
          switchId: sw.id,
          distanceMeters: noseDist,
          direction: branch.direction,
          activeBranchIndex: sw.activeBranchIndex,
          branchCount: sw.branches.length,
          locked: distFromJoint <= TRAM_OCCUPANCY_HALF_LENGTH,
        };
      }
      const next = this.getNextDirectedEdge(curEdgeId, curForward);
      if (!next) {
        break;
      }
      curEdgeId = next.edgeId;
      curForward = next.forward;
      const nextEdge = this.edgesById.get(curEdgeId)!;
      distFromJoint += nextEdge.length;
    }

    return null;
  }

  setSwitchBranch(
    switchId: string,
    branchIndex: number,
    tramPos?: NetworkTramPosition
  ): SwitchToggleResult {
    const sw = this.switchesById.get(switchId);
    if (!sw) {
      return { switched: false, switchId: null, reason: 'none_ahead' };
    }
    if (tramPos && this.isSwitchOccupied(tramPos, switchId)) {
      return { switched: false, switchId, reason: 'occupied' };
    }
    const len = sw.branches.length;
    const nextIdx = ((branchIndex % len) + len) % len;
    sw.activeBranchIndex = nextIdx;
    return {
      switched: true,
      switchId,
      reason: 'switched',
      newDirection: sw.branches[nextIdx].direction,
      activeBranchIndex: nextIdx,
    };
  }

  toggleNextSwitch(
    pos: NetworkTramPosition,
    maxDistanceMeters = SWITCH_DETECT_RANGE_METERS
  ): SwitchToggleResult {
    const upcoming = this.findUpcomingSwitch(pos, maxDistanceMeters);
    if (!upcoming) {
      return { switched: false, switchId: null, reason: 'none_ahead' };
    }
    if (upcoming.locked) {
      return { switched: false, switchId: upcoming.switchId, reason: 'occupied' };
    }
    return this.setSwitchBranch(upcoming.switchId, upcoming.activeBranchIndex + 1, pos);
  }

  private distanceToDeadEndForward(pos: NetworkTramPosition, limit: number): number {
    const startEdge = this.edgesById.get(pos.edgeId);
    if (!startEdge) {
      return 0;
    }
    let total = startEdge.length - pos.offsetOnEdge;
    let curEdgeId = pos.edgeId;
    let curForward = pos.forward;
    let guard = 0;

    while (total < limit && guard++ < 32) {
      const next = this.getNextDirectedEdge(curEdgeId, curForward);
      if (!next) {
        return total;
      }
      curEdgeId = next.edgeId;
      curForward = next.forward;
      total += this.edgesById.get(curEdgeId)!.length;
    }
    return Infinity;
  }

  distanceToDeadEndBackward(pos: NetworkTramPosition, limit: number): number {
    let total = pos.offsetOnEdge;
    let curEdgeId = pos.edgeId;
    let curForward = pos.forward;
    let histIdx = pos.passedEdges.length - 1;
    let guard = 0;

    while (total < limit && guard++ < 32) {
      const prev: DirectedEdgeRef | null =
        histIdx >= 0 ? pos.passedEdges[histIdx--] : this.findBackwardEdge(curEdgeId, curForward);
      if (!prev) {
        return total;
      }
      curEdgeId = prev.edgeId;
      curForward = prev.forward;
      total += this.edgesById.get(curEdgeId)!.length;
    }
    return Infinity;
  }

  commitAheadPath(pos: NetworkTramPosition): NetworkTramPosition {
    const curEdge = this.edgesById.get(pos.edgeId);
    if (!curEdge) {
      return pos;
    }
    let covered = Math.max(0, curEdge.length - pos.offsetOnEdge);
    let lastEdgeId = pos.edgeId;
    let lastForward = pos.forward;
    const keptAhead: DirectedEdgeRef[] = [];

    for (const ref of pos.aheadEdges ?? []) {
      // Only keep ahead edges still physically occupied by the tram front (< COMMIT_AHEAD_METERS);
      // once the tram reverses clear of a switch, stale branch history drops so live switch toggles take effect.
      if (covered >= COMMIT_AHEAD_METERS) {
        break;
      }
      const e = this.edgesById.get(ref.edgeId);
      if (!e) {
        break;
      }
      keptAhead.push({ edgeId: ref.edgeId, forward: ref.forward });
      lastEdgeId = ref.edgeId;
      lastForward = ref.forward;
      covered += e.length;
    }

    let guard = 0;
    while (covered < COMMIT_AHEAD_METERS && guard++ < 32) {
      const next = this.getNextDirectedEdge(lastEdgeId, lastForward);
      if (!next) {
        break;
      }
      const nextEdge = this.edgesById.get(next.edgeId);
      if (!nextEdge) {
        break;
      }
      keptAhead.push({ edgeId: next.edgeId, forward: next.forward });
      lastEdgeId = next.edgeId;
      lastForward = next.forward;
      covered += nextEdge.length;
    }

    return {
      edgeId: pos.edgeId,
      forward: pos.forward,
      offsetOnEdge: pos.offsetOnEdge,
      passedEdges: pos.passedEdges,
      aheadEdges: keptAhead,
    };
  }

  advanceAlongPath(pos: NetworkTramPosition, delta: number): NetworkTramPosition {
    let edgeId = pos.edgeId;
    let forward = pos.forward;
    let offset = pos.offsetOnEdge;
    const history = [...pos.passedEdges];
    const ahead = [...(pos.aheadEdges ?? [])];

    const trimHistory = (): void => {
      let total = 0;
      let keepFrom = history.length;
      for (let i = history.length - 1; i >= 0; i--) {
        const len = this.edgesById.get(history[i].edgeId)?.length ?? 0;
        total += len;
        keepFrom = i;
        if (total >= MAX_PASSED_HISTORY_METERS) {
          break;
        }
      }
      if (keepFrom > 0) {
        history.splice(0, keepFrom);
      }
    };

    if (delta >= 0) {
      let rem = offset + delta;
      let edge = this.edgesById.get(edgeId)!;
      let guard = 0;
      while (rem > edge.length && guard++ < 32) {
        const next =
          ahead.length > 0 ? ahead.shift()! : this.getNextDirectedEdge(edgeId, forward);
        if (!next) {
          rem = edge.length;
          break;
        }
        history.push({ edgeId, forward });
        rem -= edge.length;
        edgeId = next.edgeId;
        forward = next.forward;
        edge = this.edgesById.get(edgeId)!;
      }
      trimHistory();
      return this.commitAheadPath({
        edgeId,
        forward,
        offsetOnEdge: Math.max(0, Math.min(edge.length, rem)),
        passedEdges: history,
        aheadEdges: ahead,
      });
    }

    let remBack = -delta;
    if (offset >= remBack) {
      return this.commitAheadPath({
        edgeId,
        forward,
        offsetOnEdge: offset - remBack,
        passedEdges: history,
        aheadEdges: ahead,
      });
    }

    remBack -= offset;
    let guard = 0;
    while (remBack > 0 && guard++ < 32) {
      const prev =
        history.length > 0 ? history.pop()! : this.findBackwardEdge(edgeId, forward);
      if (!prev) {
        return this.commitAheadPath({
          edgeId,
          forward,
          offsetOnEdge: 0,
          passedEdges: history,
          aheadEdges: ahead,
        });
      }
      ahead.unshift({ edgeId, forward });
      const prevEdge = this.edgesById.get(prev.edgeId)!;
      edgeId = prev.edgeId;
      forward = prev.forward;
      if (remBack <= prevEdge.length) {
        return this.commitAheadPath({
          edgeId,
          forward,
          offsetOnEdge: prevEdge.length - remBack,
          passedEdges: history,
          aheadEdges: ahead,
        });
      }
      remBack -= prevEdge.length;
    }

    return this.commitAheadPath({
      edgeId,
      forward,
      offsetOnEdge: 0,
      passedEdges: history,
      aheadEdges: ahead,
    });
  }

  private advancePosition(pos: NetworkTramPosition, delta: number): NetworkTramPosition {
    return this.advanceAlongPath(pos, delta);
  }

  computeCurveRadiusMeters(pos: NetworkTramPosition): number {
    // Smoothed Menger curvature over a sliding window of ~28 m chords (halfChord = 14 m)
    // to eliminate raw OSM node angle spikes in normal curves.
    const halfChord = 14;
    const windowCenters = [-5, 0, 5];
    let kappaSum = 0;
    let kappaCount = 0;

    for (const c of windowCenters) {
      const a = this.sampleFromPosition(pos, c - halfChord);
      const b = this.sampleFromPosition(pos, c);
      const dPt = this.sampleFromPosition(pos, c + halfChord);

      const ab = Math.hypot(b.x - a.x, b.z - a.z);
      const bc = Math.hypot(dPt.x - b.x, dPt.z - b.z);
      const ac = Math.hypot(dPt.x - a.x, dPt.z - a.z);
      if (ab < 6 || bc < 6 || ac < 8) {
        continue;
      }

      const doubleArea = Math.abs((b.x - a.x) * (dPt.z - a.z) - (b.z - a.z) * (dPt.x - a.x));
      const kappa = (2 * doubleArea) / (ab * bc * ac);
      kappaSum += kappa;
      kappaCount++;
    }

    if (kappaCount === 0) {
      return Infinity;
    }
    const avgKappa = kappaSum / kappaCount;
    return avgKappa > 1e-5 ? 1 / avgKappa : Infinity;
  }

  getSpeedLimitAtPosition(
    pos: NetworkTramPosition,
    overrides: Partial<TramConfig> = {},
    activeLimitKmh?: number
  ): SpeedLimitInfo {
    const cfg: TramConfig = { ...DEFAULT_TRAM_CONFIG, ...overrides };
    const curveRadiusMeters = this.computeCurveRadiusMeters(pos);
    const upcoming = this.findUpcomingSwitch(pos, 28);

    if (upcoming && (upcoming.locked || upcoming.distanceMeters <= 6)) {
      return {
        limitKmh: cfg.switchCurveSpeedLimitKmh,
        reason: 'switch',
        curveRadiusMeters,
        inSwitchZone: true,
      };
    }

    const sharpEnter = cfg.sharpCurveRadiusMeters;
    const sharpExit = sharpEnter + 4;
    const mediumEnter = cfg.mediumCurveRadiusMeters;
    const mediumExit = mediumEnter + 6;

    const isSharpCurve =
      activeLimitKmh === cfg.switchCurveSpeedLimitKmh
        ? curveRadiusMeters <= sharpExit
        : curveRadiusMeters < sharpEnter;

    if (isSharpCurve) {
      return {
        limitKmh: cfg.switchCurveSpeedLimitKmh,
        reason: 'curve',
        curveRadiusMeters,
        inSwitchZone: false,
      };
    }

    const isMediumCurve =
      activeLimitKmh === cfg.mediumCurveSpeedLimitKmh
        ? curveRadiusMeters <= mediumExit
        : curveRadiusMeters < mediumEnter;

    if (isMediumCurve) {
      return {
        limitKmh: cfg.mediumCurveSpeedLimitKmh,
        reason: 'curve',
        curveRadiusMeters,
        inSwitchZone: false,
      };
    }

    return {
      limitKmh: cfg.standardSpeedLimitKmh,
      reason: 'normal',
      curveRadiusMeters,
      inSwitchZone: false,
    };
  }

  findUpcomingSpeedLimitReduction(
    pos: NetworkTramPosition,
    currentLimitKmh: number,
    lookaheadMeters = 75,
    overrides: Partial<TramConfig> = {}
  ): UpcomingSpeedLimitInfo | null {
    const cfg: TramConfig = { ...DEFAULT_TRAM_CONFIG, ...overrides };
    let best: UpcomingSpeedLimitInfo | null = null;

    if (currentLimitKmh > cfg.switchCurveSpeedLimitKmh) {
      const sw = this.findUpcomingSwitch(pos, lookaheadMeters);
      if (sw && !sw.locked && sw.distanceMeters > 6) {
        best = {
          limitKmh: cfg.switchCurveSpeedLimitKmh,
          distanceMeters: Math.max(1, Math.round(sw.distanceMeters - 5)),
          reason: 'switch',
        };
      }
    }

    const stepMeters = 6;
    for (let d = stepMeters; d <= lookaheadMeters; d += stepMeters) {
      const probePos = this.advancePosition(pos, d);
      const info = this.getSpeedLimitAtPosition(probePos, overrides);
      if (info.limitKmh < currentLimitKmh) {
        const candidate: UpcomingSpeedLimitInfo = {
          limitKmh: info.limitKmh,
          distanceMeters: Math.round(d),
          reason: info.reason === 'switch' ? 'switch' : 'curve',
        };
        if (!best || candidate.distanceMeters < best.distanceMeters) {
          best = candidate;
        }
        break;
      }
    }

    return best;
  }

  stepTram(
    state: NetworkTramState,
    controls: TramControls,
    dt: number,
    overrides: Partial<TramConfig> = {}
  ): NetworkTramState {
    const cfg: TramConfig = { ...DEFAULT_TRAM_CONFIG, ...overrides };
    const clampedDt = Math.max(0, Math.min(0.1, dt));
    if (clampedDt === 0) {
      return state;
    }

    const rawInfo = this.getSpeedLimitAtPosition(state.position, overrides, state.speedLimitKmh);
    let effectiveLimitKmh = state.speedLimitKmh;
    let pendingSpeedLimitKmh = rawInfo.limitKmh;
    let pendingSpeedLimitDurationSec = 0;
    let speedLimitGraceRemainingSec = Math.max(0, state.speedLimitGraceRemainingSec - clampedDt);

    if (controls.speedLimitKmh !== undefined) {
      effectiveLimitKmh = controls.speedLimitKmh;
      pendingSpeedLimitKmh = controls.speedLimitKmh;
      pendingSpeedLimitDurationSec = 0;
    } else if (rawInfo.limitKmh !== state.speedLimitKmh) {
      const nextDuration =
        state.pendingSpeedLimitKmh === rawInfo.limitKmh
          ? state.pendingSpeedLimitDurationSec + clampedDt
          : clampedDt;
      const requiredSec = rawInfo.inSwitchZone
        ? 0.15
        : rawInfo.limitKmh < state.speedLimitKmh
          ? 1.0
          : 0.6;

      if (nextDuration >= requiredSec) {
        if (rawInfo.limitKmh < state.speedLimitKmh) {
          speedLimitGraceRemainingSec = 2.5;
        }
        effectiveLimitKmh = rawInfo.limitKmh;
        pendingSpeedLimitKmh = rawInfo.limitKmh;
        pendingSpeedLimitDurationSec = 0;
      } else {
        pendingSpeedLimitKmh = rawInfo.limitKmh;
        pendingSpeedLimitDurationSec = nextDuration;
      }
    }

    const effectiveLimitCap = controls.maxSpeedLimitKmh;
    if (effectiveLimitCap !== undefined && effectiveLimitCap < effectiveLimitKmh) {
      if (effectiveLimitCap < state.speedLimitKmh) {
        speedLimitGraceRemainingSec = Math.max(speedLimitGraceRemainingSec, 2.0);
      }
      effectiveLimitKmh = effectiveLimitCap;
    }

    const inSwitchOrCurveZone =
      controls.inSwitchOrCurveZone ??
      (effectiveLimitKmh < cfg.standardSpeedLimitKmh || rawInfo.inSwitchZone);
    const suppressOverspeedPenalty =
      controls.suppressOverspeedPenalty ?? speedLimitGraceRemainingSec > 0;

    const motion = stepTramSpeed(
      state.speed,
      {
        ...controls,
        passengerCount: controls.passengerCount ?? state.passengerCount,
        speedLimitKmh: effectiveLimitKmh,
        inSwitchOrCurveZone,
        suppressOverspeedPenalty,
      },
      clampedDt,
      cfg,
      state.controller,
      state.acceleration,
      state.comfort,
      state.sandLevel01 ?? 1.0
    );
    let speed = motion.speed;
    let delta = speed * clampedDt;

    if (delta > 0) {
      const room = this.distanceToDeadEndForward(state.position, cfg.trackEndMargin + delta + 1);
      if (room < Infinity) {
        const maxMove = Math.max(0, room - cfg.trackEndMargin);
        if (delta >= maxMove) {
          delta = maxMove;
          speed = 0;
        }
      }
    } else if (delta < 0) {
      const backRoom = this.distanceToDeadEndBackward(
        state.position,
        cfg.trackEndMargin - delta + 1
      );
      if (backRoom < Infinity) {
        const maxBack = Math.max(0, backRoom - cfg.trackEndMargin);
        if (-delta >= maxBack) {
          delta = -maxBack;
          speed = 0;
        }
      }
    }

    const nextPosition = this.advancePosition(state.position, delta);
    const upcomingSpeedLimit = this.findUpcomingSpeedLimitReduction(
      nextPosition,
      effectiveLimitKmh,
      75,
      overrides
    );

    return {
      position: nextPosition,
      speed,
      throttle: motion.throttle,
      controller: motion.controller,
      acceleration: motion.acceleration,
      jerk: motion.jerk,
      passengerCount: motion.passengerCount,
      comfort: motion.comfort,
      speedLimitKmh: motion.speedLimitKmh,
      pendingSpeedLimitKmh,
      pendingSpeedLimitDurationSec,
      speedLimitGraceRemainingSec,
      upcomingSpeedLimit,
      overspeed: motion.overspeed,
      inSwitchOrCurveZone,
      magneticBrakeActive: motion.magneticBrakeActive,
      braking: motion.braking,
      emergencyBrake: motion.emergencyBrake,
      wheelSlipActive: motion.wheelSlipActive,
      sandLevel01: motion.sandLevel01,
      sandingActive: motion.sandingActive,
      collisionAverted: motion.collisionAverted,
    };
  }

  /**
   * Finds a spawn position approaching a real facing switch near `preferredPoint`
   * so the switch is `targetSwitchDistanceMeters` ahead of the tram's nose.
   */
  findInitialSpawnPosition(
    preferredPoint: Vec2 = { x: 205, z: -222 },
    targetSwitchDistanceMeters = 48
  ): NetworkTramPosition {
    if (this.allEdges.length === 0) {
      throw new Error('TrackNetwork has no drivable edges.');
    }

    let bestApproach: { pos: NetworkTramPosition; score: number } | null = null;
    for (const sw of this.allSwitches) {
      const distToPref = Math.hypot(sw.x - preferredPoint.x, sw.z - preferredPoint.z);
      if (distToPref > 350) {
        continue;
      }
      const stemEdge = this.edgesById.get(sw.stemEdgeId);
      if (!stemEdge) {
        continue;
      }
      // Prefer forward travel along oneway tracks when choosing initial spawn
      if (stemEdge.oneway && sw.stemForward === -1) {
        continue;
      }
      // Desired distance from center joint to switch = targetSwitchDistance + FRONT_NOSE_OFFSET
      const desiredJointDist = targetSwitchDistanceMeters + FRONT_NOSE_OFFSET;
      const startPos: NetworkTramPosition = {
        edgeId: sw.stemEdgeId,
        forward: sw.stemForward,
        offsetOnEdge: stemEdge.length,
        passedEdges: [],
      };
      const backed = this.advancePosition(startPos, -desiredJointDist);
      const backRoom = this.distanceToDeadEndBackward(backed, 20);
      if (backRoom < 14) {
        continue;
      }
      const sample = this.sampleFromPosition(backed, 0);
      const prefDist = Math.hypot(sample.x - preferredPoint.x, sample.z - preferredPoint.z);
      if (!bestApproach || prefDist < bestApproach.score) {
        bestApproach = { pos: backed, score: prefDist };
      }
    }

    if (bestApproach) {
      return bestApproach.pos;
    }

    // Fallback: closest edge to preferredPoint
    let bestEdge = this.allEdges[0];
    let bestDist = Infinity;
    let bestOffset = 0;
    for (const edge of this.allEdges) {
      const d = distancePointToPolyline2D(preferredPoint.x, preferredPoint.z, edge.points);
      if (d < bestDist) {
        bestDist = d;
        bestEdge = edge;
        bestOffset = edge.length * 0.5;
      }
    }

    return {
      edgeId: bestEdge.id,
      forward: 1,
      offsetOnEdge: bestOffset,
      passedEdges: [],
    };
  }

  private getDirectedOutgoingOptions(edgeId: number, forward: 1 | -1): DirectedEdgeRef[] {
    const key = directedKey(edgeId, forward);
    const sw = this.switchByStem.get(key);
    if (sw) {
      return sw.branches.map((b) => ({ edgeId: b.edgeId, forward: b.forward }));
    }
    const trans = this.transitions.get(key);
    return trans ? [...trans.candidates] : [];
  }

  getReachableStops(
    pos: NetworkTramPosition,
    stops: readonly StopPoint[],
    maxStopSnapMeters = 35
  ): StopPoint[] {
    const distByDirected = new Map<string, number>();
    const startKey = directedKey(pos.edgeId, pos.forward);
    const startEdge = this.edgesById.get(pos.edgeId);
    if (!startEdge) {
      return [];
    }

    const queue: { edgeId: number; forward: 1 | -1; dist: number }[] = [
      { edgeId: pos.edgeId, forward: pos.forward, dist: 0 },
    ];
    distByDirected.set(startKey, 0);

    let head = 0;
    while (head < queue.length) {
      const cur = queue[head++];
      const curEdge = this.edgesById.get(cur.edgeId)!;
      const exitDist =
        cur.dist +
        (cur.edgeId === pos.edgeId && cur.forward === pos.forward
          ? Math.max(0, curEdge.length - pos.offsetOnEdge)
          : curEdge.length);

      for (const next of this.getDirectedOutgoingOptions(cur.edgeId, cur.forward)) {
        const nKey = directedKey(next.edgeId, next.forward);
        if (!distByDirected.has(nKey)) {
          distByDirected.set(nKey, exitDist);
          queue.push({ edgeId: next.edgeId, forward: next.forward, dist: exitDist });
        }
      }
    }

    const matchedByName = new Map<string, { stop: StopPoint; routeDist: number; lateral: number }>();
    for (const stop of stops) {
      const trimmed = stop.name.trim();
      if (!trimmed) {
        continue;
      }
      let bestLateral = Infinity;
      let bestRouteDist = Infinity;

      for (const item of queue) {
        const edge = this.edgesById.get(item.edgeId)!;
        const lateral = distancePointToPolyline2D(stop.x, stop.z, edge.points);
        if (lateral <= maxStopSnapMeters && (lateral < bestLateral || item.dist < bestRouteDist)) {
          if (lateral < bestLateral - 2 || item.dist < bestRouteDist) {
            bestLateral = lateral;
            bestRouteDist = item.dist;
          }
        }
      }

      if (bestLateral <= maxStopSnapMeters) {
        const normName = trimmed.toLowerCase();
        const prev = matchedByName.get(normName);
        if (!prev || bestRouteDist < prev.routeDist) {
          matchedByName.set(normName, {
            stop: { id: stop.id, name: trimmed, x: stop.x, z: stop.z },
            routeDist: bestRouteDist,
            lateral: bestLateral,
          });
        }
      }
    }

    return Array.from(matchedByName.values())
      .sort((a, b) => a.routeDist - b.routeDist)
      .map((entry) => entry.stop);
  }

  computeRouteGuidance(
    pos: NetworkTramPosition,
    targetStop: StopPoint,
    maxStopSnapMeters = 35
  ): RouteGuidance {
    const tramSample = this.sampleFromPosition(pos, 0);
    const directDist = Math.hypot(targetStop.x - tramSample.x, targetStop.z - tramSample.z);
    if (directDist <= 28) {
      return {
        targetStopName: targetStop.name,
        reachable: true,
        arrived: true,
        totalDistanceMeters: Math.round(directDist),
        nextSwitchId: null,
        nextSwitchDistanceMeters: null,
        requiredBranchIndex: null,
        requiredDirection: null,
        alreadyAligned: true,
        instructionText: `Cíl dosažen: ${targetStop.name}`,
      };
    }

    // Dijkstra from current directed edge across ALL switch branches
    const dist = new Map<string, number>();
    const prevMap = new Map<string, string>();
    const stateEdge = new Map<string, DirectedEdgeRef>();
    const visited = new Set<string>();

    const startKey = directedKey(pos.edgeId, pos.forward);
    dist.set(startKey, 0);
    stateEdge.set(startKey, { edgeId: pos.edgeId, forward: pos.forward });

    const pq: { key: string; cost: number }[] = [{ key: startKey, cost: 0 }];
    let goalKey: string | null = null;
    let goalCost = Infinity;

    while (pq.length > 0) {
      pq.sort((a, b) => a.cost - b.cost);
      const { key: curKey, cost: curCost } = pq.shift()!;
      if (visited.has(curKey)) {
        continue;
      }
      visited.add(curKey);

      const ref = stateEdge.get(curKey)!;
      const edge = this.edgesById.get(ref.edgeId)!;

      // Check if targetStop lies along this edge (ahead of current position if startKey)
      const lateral = distancePointToPolyline2D(targetStop.x, targetStop.z, edge.points);
      if (lateral <= maxStopSnapMeters) {
        const stopArc = this.findOffsetAlongDirectedEdge(edge, ref.forward, targetStop.x, targetStop.z);
        const canReachOnEdge =
          curKey !== startKey || stopArc >= pos.offsetOnEdge - 5;
        if (canReachOnEdge) {
          const totalDist =
            curKey === startKey
              ? Math.max(0, stopArc - pos.offsetOnEdge)
              : curCost + stopArc;
          if (totalDist < goalCost) {
            goalCost = totalDist;
            goalKey = curKey;
          }
          break;
        }
      }

      const stepCost =
        curKey === startKey ? Math.max(0, edge.length - pos.offsetOnEdge) : edge.length;
      const exitCost = curCost + stepCost;

      for (const next of this.getDirectedOutgoingOptions(ref.edgeId, ref.forward)) {
        const nKey = directedKey(next.edgeId, next.forward);
        if (visited.has(nKey)) {
          continue;
        }
        const prevBest = dist.get(nKey) ?? Infinity;
        if (exitCost < prevBest) {
          dist.set(nKey, exitCost);
          prevMap.set(nKey, curKey);
          stateEdge.set(nKey, next);
          pq.push({ key: nKey, cost: exitCost });
        }
      }
    }

    if (!goalKey) {
      return {
        targetStopName: targetStop.name,
        reachable: false,
        arrived: false,
        totalDistanceMeters: null,
        nextSwitchId: null,
        nextSwitchDistanceMeters: null,
        requiredBranchIndex: null,
        requiredDirection: null,
        alreadyAligned: false,
        instructionText: `Cíl ${targetStop.name} není z této větve dostupný`,
      };
    }

    // Reconstruct path from startKey to goalKey
    const pathRefs: DirectedEdgeRef[] = [];
    let trace: string | undefined = goalKey;
    while (trace) {
      pathRefs.push(stateEdge.get(trace)!);
      trace = prevMap.get(trace);
    }
    pathRefs.reverse();

    // Find first facing switch along the planned path
    let distFromJoint = this.edgesById.get(pos.edgeId)!.length - pos.offsetOnEdge;
    for (let i = 0; i < pathRefs.length - 1; i++) {
      const cur = pathRefs[i];
      const nxt = pathRefs[i + 1];
      const sw = this.switchByStem.get(directedKey(cur.edgeId, cur.forward));
      if (sw) {
        const reqIdx = sw.branches.findIndex(
          (b) => b.edgeId === nxt.edgeId && b.forward === nxt.forward
        );
        if (reqIdx >= 0) {
          const reqDir = sw.branches[reqIdx].direction;
          const aligned = sw.activeBranchIndex === reqIdx;
          const swDist = Math.max(0, Math.round(distFromJoint - FRONT_NOSE_OFFSET));
          const arrow = formatSwitchDirectionArrow(reqDir);
          const label = formatSwitchDirectionLabel(reqDir);
          return {
            targetStopName: targetStop.name,
            reachable: true,
            arrived: false,
            totalDistanceMeters: Math.round(goalCost),
            nextSwitchId: sw.id,
            nextSwitchDistanceMeters: swDist,
            requiredBranchIndex: reqIdx,
            requiredDirection: reqDir,
            alreadyAligned: aligned,
            instructionText: aligned
              ? `Cíl ${targetStop.name} (${Math.round(goalCost)} m): výhybka správně (${arrow} ${label})`
              : `Cíl ${targetStop.name}: přehoďte výhybku (${swDist} m) na ${arrow} ${label} [G]`,
          };
        }
      }
      distFromJoint += this.edgesById.get(nxt.edgeId)!.length;
    }

    return {
      targetStopName: targetStop.name,
      reachable: true,
      arrived: false,
      totalDistanceMeters: Math.round(goalCost),
      nextSwitchId: null,
      nextSwitchDistanceMeters: null,
      requiredBranchIndex: null,
      requiredDirection: null,
      alreadyAligned: true,
      instructionText: `Cíl ${targetStop.name}: pokračujte přímo (${Math.round(goalCost)} m)`,
    };
  }

  private findOffsetAlongDirectedEdge(
    edge: TrackEdge,
    forward: 1 | -1,
    x: number,
    z: number
  ): number {
    let bestDistSq = Infinity;
    let bestArcFromStart = 0;
    for (let i = 0; i < edge.points.length - 1; i++) {
      const a = edge.points[i];
      const b = edge.points[i + 1];
      const abx = b.x - a.x;
      const abz = b.z - a.z;
      const lenSq = abx * abx + abz * abz;
      let t = 0;
      if (lenSq > 1e-8) {
        t = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / lenSq));
      }
      const qx = a.x + abx * t;
      const qz = a.z + abz * t;
      const dSq = (x - qx) * (x - qx) + (z - qz) * (z - qz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        const segLen = edge.cumulativeLengths[i + 1] - edge.cumulativeLengths[i];
        bestArcFromStart = edge.cumulativeLengths[i] + segLen * t;
      }
    }
    return forward === 1 ? bestArcFromStart : edge.length - bestArcFromStart;
  }

  computeStopAnnouncement(
    pos: NetworkTramPosition,
    speed: number,
    stops: readonly StopPoint[],
    doorsOpen: boolean
  ): StopAnnouncement {
    const sampleStep = 4;
    const backSpan = 80;
    const forwardSpan = 1500;
    const pts: Vec2[] = [];

    for (let d = -backSpan; d <= forwardSpan; d += sampleStep) {
      const s = this.sampleFromPosition(pos, d);
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(s.x - last.x, s.z - last.z) >= 0.2) {
        pts.push({ x: s.x, z: s.z });
      }
    }

    if (pts.length < 2) {
      return {
        currentStopName: null,
        nextStopName: null,
        nextStopDistanceMeters: null,
        atStop: false,
        announcementText: 'Trasa DPO Ostrava',
      };
    }

    const localPath = new TrackPath(pts, 0);
    const centerSample = this.sampleFromPosition(pos, 0);
    const currentArc = localPath.findClosestDistance(centerSample.x, centerSample.z);
    return computePathStopAnnouncement(localPath, currentArc, speed, stops, doorsOpen);
  }

  getOrderedActiveRouteStops(
    pos: NetworkTramPosition,
    stops: readonly StopPoint[],
    maxLookaheadMeters = 3500
  ): RouteStopDistance[] {
    const sampleStep = 5;
    const backSpan = 30;
    const pts: Vec2[] = [];

    for (let d = -backSpan; d <= maxLookaheadMeters; d += sampleStep) {
      const s = this.sampleFromPosition(pos, d);
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(s.x - last.x, s.z - last.z) >= 0.25) {
        pts.push({ x: s.x, z: s.z });
      }
    }

    if (pts.length < 2) {
      return [];
    }

    const localPath = new TrackPath(pts, 0);
    const centerSample = this.sampleFromPosition(pos, 0);
    const currentArc = localPath.findClosestDistance(centerSample.x, centerSample.z);

    const matched: RouteStopDistance[] = [];
    for (const stop of stops) {
      const trimmed = stop.name.trim();
      if (!trimmed) {
        continue;
      }
      const arc = localPath.findClosestDistance(stop.x, stop.z);
      const projected = localPath.sampleAtDistance(arc);
      const lateral = Math.hypot(stop.x - projected.x, stop.z - projected.z);
      if (lateral > 26) {
        continue;
      }
      const delta = arc - currentArc;
      if (delta < -22) {
        continue;
      }
      const existingIdx = matched.findIndex(
        (m) =>
          m.stop.name.toLowerCase() === trimmed.toLowerCase() &&
          Math.abs(m.distanceMeters - delta) < 70
      );
      const entry: RouteStopDistance = {
        stop: { id: stop.id, name: trimmed, x: stop.x, z: stop.z },
        distanceMeters: delta,
        lateralMeters: lateral,
      };
      if (existingIdx >= 0) {
        if (lateral < matched[existingIdx].lateralMeters) {
          matched[existingIdx] = entry;
        }
      } else {
        matched.push(entry);
      }
    }

    matched.sort((a, b) => a.distanceMeters - b.distanceMeters);
    return matched;
  }
}

function extractBladePoints(edge: TrackEdge, forward: 1 | -1, maxMeters: number): Vec2[] {
  const out: Vec2[] = [];
  const total = edge.length;
  const limit = Math.min(maxMeters, total);
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const d = (limit * i) / steps;
    const arc = forward === 1 ? d : total - d;
    out.push(samplePolylinePointAtArc(edge.points, edge.cumulativeLengths, arc));
  }
  return out;
}
