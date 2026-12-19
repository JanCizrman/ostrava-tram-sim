import type { StopPoint, Vec2 } from './trackGraph.ts';
import type { NetworkTramPosition, TrackNetwork } from './trackNetwork.ts';
import type { ArticulatedPose } from './tramPhysics.ts';
import type { RoadLike, RoadSignalApproach, TrafficSignalManager } from './trafficSignals.ts';
import { assignSingleHeroExoticCar } from './vehicleModelsMath.ts';

export type AiCarKind = 'sedan' | 'hatchback' | 'van' | 'bus';
export type AiTramModelId = 't3_solo' | 'vario_lf' | 'stadler_nova';
export type AiBlinkerState = 'none' | 'left' | 'right';
export type EmergencyVehicleKind = 'ambulance' | 'police';

export interface AiVehicleDimensions {
  readonly width: number;
  readonly height: number;
  readonly length: number;
}

export const AI_VEHICLE_SPECS: Record<AiCarKind, AiVehicleDimensions> = {
  sedan: { width: 1.76, height: 0.72, length: 4.25 },
  hatchback: { width: 1.74, height: 0.72, length: 4.05 },
  van: { width: 1.88, height: 1.65, length: 4.95 },
  bus: { width: 2.42, height: 2.55, length: 10.6 },
};

export const MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS = 1.9;
export const MIN_CROSSING_STOP_BUFFER_METERS = 3.5;

export interface AiCarState {
  id: number;
  roadId: number;
  laneId: string;
  kind: AiCarKind;
  colorHex: number;
  direction: 1 | -1;
  distanceAlongRoad: number;
  speedMs: number;
  maxSpeedMs: number;
  x: number;
  z: number;
  heading: number;
  braking: boolean;
  blinker?: AiBlinkerState;
  isEmergency?: boolean;
  emergencyKind?: EmergencyVehicleKind | null;
  sirenPhase?: number;
  isHeroExotic?: boolean;
}

export interface AiTramState {
  id: number;
  modelId: AiTramModelId;
  lineNumber: string;
  destination: string;
  position: NetworkTramPosition;
  speedMs: number;
  maxSpeedMs: number;
  pose: ArticulatedPose;
  waitTimerSec: number;
  stopDwellTimerSec: number;
  lastServicedStopId: number | null;
  bellReplyDelaySec: number;
  bellReplyReady: boolean;
  highBeamFlashSec: number;
  braking: boolean;
}

export function computeSideMirrorAutoState(
  speedKmh: number,
  nearStop: boolean,
  doorsOpen: boolean,
  currentlyVisible: boolean,
  manualOverride: boolean | null
): { readonly visible: boolean; readonly nextManualOverride: boolean | null } {
  const autoDeploy = (speedKmh < 10 && nearStop) || doorsOpen;
  const autoRetract = !doorsOpen && speedKmh > 12;

  if (manualOverride !== null) {
    // Clear manual override once vehicle returns to clear cruise/stop boundary transitions
    if (manualOverride && autoRetract && !currentlyVisible) {
      return { visible: false, nextManualOverride: null };
    }
    return { visible: manualOverride, nextManualOverride: manualOverride };
  }

  if (autoDeploy) {
    return { visible: true, nextManualOverride: null };
  }
  if (autoRetract) {
    return { visible: false, nextManualOverride: null };
  }
  return { visible: currentlyVisible, nextManualOverride: null };
}

export interface AiCarSpeedQuery {
  readonly maxSpeedMs: number;
  readonly distanceToRedLightMeters: number | null;
  readonly distanceToTramMeters: number | null;
  readonly distanceToLeadCarMeters: number | null;
  readonly distanceToTrackCrossingMeters?: number | null;
}

export interface AiTramSpeedQuery {
  readonly maxSpeedMs: number;
  readonly speedLimitMs: number;
  readonly distanceToStopSignalMeters: number | null;
  readonly distanceToObstacleTramMeters: number | null;
}

export const AI_TRAM_EMERGENCY_GAP_METERS = 28;
export const AI_TRAM_SAFE_HEADWAY_METERS = 52;
export const AI_CAR_SAFE_FOLLOW_METERS = 8.0;

const DRIVABLE_HIGHWAYS = new Set([
  'primary',
  'secondary',
  'tertiary',
  'residential',
  'unclassified',
]);

const CAR_COLORS = [0xe2e8f0, 0x334155, 0x1d4ed8, 0xb91c1c, 0x0f766e, 0xca8a04, 0x475569];
const RIGHT_LANE_OFFSET_METERS = 1.65;
const MIN_RIGHT_LANE_OFFSET_METERS = 0.85;
const MIN_LANE_LENGTH_METERS = 16;
const PARALLEL_ALIGN_COS_THRESHOLD = 0.80;
const TRACK_GRID_CELL_SIZE = 32;

export function getAllowedRoadDirections(road: Pick<RoadLike, 'oneway'>): readonly (1 | -1)[] {
  if (road.oneway === 'yes' || road.oneway === true) {
    return [1];
  }
  if (road.oneway === '-1') {
    return [-1];
  }
  return [1, -1];
}

function getRoadHalfWidthLocal(highway: string): number {
  switch (highway) {
    case 'primary':
      return 4.2;
    case 'secondary':
      return 3.5;
    case 'tertiary':
      return 3.0;
    default:
      return 2.6;
  }
}

/**
 * Intelligent Driver Model (IDM) longitudinal acceleration for smooth car-following
 * and realistic red-light queues without vehicle overlap.
 */
export function computeIdmAcceleration(
  vMs: number,
  desiredSpeedMs: number,
  gapMeters: number,
  deltaVMs: number,
  params: {
    readonly maxAccel?: number;
    readonly comfortableDecel?: number;
    readonly minGapMeters?: number;
    readonly headwaySec?: number;
  } = {}
): number {
  const aMax = params.maxAccel ?? 2.3;
  const b = params.comfortableDecel ?? 3.2;
  const s0 = params.minGapMeters ?? 3.0;
  const T = params.headwaySec ?? 1.45;
  const v0 = Math.max(0.5, desiredSpeedMs);
  const v = Math.max(0, vMs);
  const s = Math.max(0.25, gapMeters);

  const sStar = s0 + Math.max(0, v * T + (v * deltaVMs) / (2 * Math.sqrt(aMax * b)));
  const freeTerm = 1 - Math.pow(v / v0, 4);
  const intTerm = Math.pow(sStar / s, 2);
  return Math.max(-6.5, Math.min(aMax, aMax * (freeTerm - intTerm)));
}

export interface IzsTrackerState {
  activeCarId: number | null;
  wasYieldingClose: boolean;
  lastDistanceMeters: number | null;
  readonly resolvedCarIds: Set<number>;
}

export function createIzsTrackerState(): IzsTrackerState {
  return {
    activeCarId: null,
    wasYieldingClose: false,
    lastDistanceMeters: null,
    resolvedCarIds: new Set<number>(),
  };
}

export interface PlayerIzsEvaluation {
  readonly warningActive: boolean;
  readonly emergencyCar: AiCarState | null;
  readonly distanceMeters: number | null;
  readonly radialVelocityMs: number;
  readonly bonusAwarded: boolean;
  readonly violationTriggered: boolean;
  readonly stationaryBlockingTrack: boolean;
}

export function evaluatePlayerIzsInteraction(
  playerPos: Vec2,
  playerSpeedMs: number,
  cars: readonly AiCarState[],
  tracker: IzsTrackerState,
  playerVel: Vec2 = { x: 0, z: 0 },
  playerHeading?: number
): PlayerIzsEvaluation {
  let nearest: AiCarState | null = null;
  let nearestDist = Infinity;
  for (const c of cars) {
    if (!c.isEmergency) continue;
    const d = Math.hypot(c.x - playerPos.x, c.z - playerPos.z);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = c;
    }
  }

  if (!nearest || nearestDist > 160) {
    let bonusAwarded = false;
    if (
      tracker.activeCarId !== null &&
      tracker.wasYieldingClose &&
      !tracker.resolvedCarIds.has(tracker.activeCarId)
    ) {
      tracker.resolvedCarIds.add(tracker.activeCarId);
      bonusAwarded = true;
    }
    tracker.activeCarId = null;
    tracker.wasYieldingClose = false;
    tracker.lastDistanceMeters = null;
    return {
      warningActive: false,
      emergencyCar: null,
      distanceMeters: null,
      radialVelocityMs: 0,
      bonusAwarded,
      violationTriggered: false,
      stationaryBlockingTrack: false,
    };
  }

  if (tracker.activeCarId !== nearest.id) {
    tracker.activeCarId = nearest.id;
    tracker.wasYieldingClose = false;
    tracker.lastDistanceMeters = nearestDist;
  }

  const dx = playerPos.x - nearest.x;
  const dz = playerPos.z - nearest.z;
  const len = Math.hypot(dx, dz);
  const dirToPlayerX = len > 1e-4 ? dx / len : 0;
  const dirToPlayerZ = len > 1e-4 ? dz / len : 0;
  const carSin = Math.sin(nearest.heading);
  const carCos = Math.cos(nearest.heading);
  const carVx = carSin * nearest.speedMs;
  const carVz = carCos * nearest.speedMs;
  // Positive radialVelocityMs = IZS approaching listener -> higher pitch
  const radialVelocityMs =
    len > 1e-4 ? (carVx - playerVel.x) * dirToPlayerX + (carVz - playerVel.z) * dirToPlayerZ : 0;

  const playerKmh = Math.abs(playerSpeedMs) * 3.6;
  const izsKmh = Math.abs(nearest.speedMs) * 3.6;
  let bonusAwarded = false;
  let violationTriggered = false;
  let stationaryBlockingTrack = false;
  let warningActive = false;

  // Determine tram forward vector (from explicit heading or non-trivial velocity)
  const velMag = Math.hypot(playerVel.x, playerVel.z);
  const fwdKnown = playerHeading !== undefined || velMag > 0.1;
  const fwdX = playerHeading !== undefined ? Math.sin(playerHeading) : velMag > 0.1 ? playerVel.x / velMag : 0;
  const fwdZ = playerHeading !== undefined ? Math.cos(playerHeading) : velMag > 0.1 ? playerVel.z / velMag : 1;

  // Position of IZS relative to tram in tram's local forward/right axes
  const relIzsX = nearest.x - playerPos.x;
  const relIzsZ = nearest.z - playerPos.z;
  const along = relIzsX * fwdX + relIzsZ * fwdZ;
  const lateral = Math.abs(relIzsX * -fwdZ + relIzsZ * fwdX);

  const isResolved = tracker.resolvedCarIds.has(nearest.id);

  if (izsKmh < 1.0) {
    // Stationary IZS: never penalize failure to yield.
    // Only warn (cautious pass) if it physically encroaches on the track gauge ahead.
    const isBlockingProfile = fwdKnown
      ? along >= -6 && along <= 42 && lateral <= 2.35
      : nearestDist <= 3.0;
    stationaryBlockingTrack = isBlockingProfile;
    warningActive = isBlockingProfile;
  } else if (izsKmh <= 5.0) {
    // Transition speed (creeping / stopping): caution only, no yield violation.
    warningActive = nearestDist <= 45 && !isResolved;
  } else {
    // Actively moving IZS (> 5 km/h) with lights/siren.
    warningActive = nearestDist <= 65 && !isResolved;

    // Check whether tram is genuinely crossing IZS path or forcing it to brake.
    const izsTowardTram = carSin * dirToPlayerX + carCos * dirToPlayerZ > 0.25;
    let closeTrajectoryCrossing = false;
    if (nearestDist <= 28) {
      const steps = 6;
      const horizonSec = 2.5;
      for (let s = 1; s <= steps; s++) {
        const t = (horizonSec * s) / steps;
        const ptx = playerPos.x + playerVel.x * t;
        const ptz = playerPos.z + playerVel.z * t;
        const itx = nearest.x + carVx * t;
        const itz = nearest.z + carVz * t;
        if (Math.hypot(ptx - itx, ptz - itz) <= 4.0) {
          closeTrajectoryCrossing = true;
          break;
        }
      }
    }
    const crossingOrForcingBrake = izsTowardTram || closeTrajectoryCrossing || Boolean(nearest.braking);

    if (nearestDist <= 42 && playerKmh <= 20) {
      tracker.wasYieldingClose = true;
    } else if (
      nearestDist <= 12 &&
      playerKmh > 25 &&
      crossingOrForcingBrake &&
      !isResolved
    ) {
      tracker.resolvedCarIds.add(nearest.id);
      violationTriggered = true;
    }

    if (
      nearestDist >= 52 &&
      tracker.wasYieldingClose &&
      !isResolved
    ) {
      tracker.resolvedCarIds.add(nearest.id);
      bonusAwarded = true;
    }

    warningActive = nearestDist <= 65 && !tracker.resolvedCarIds.has(nearest.id);
  }

  tracker.lastDistanceMeters = nearestDist;

  return {
    warningActive,
    emergencyCar: nearest,
    distanceMeters: nearestDist,
    radialVelocityMs,
    bonusAwarded,
    violationTriggered,
    stationaryBlockingTrack,
  };
}

/**
 * Pure braking/speed target calculation for AI road vehicles.
 */
export function computeAiCarTargetSpeed(query: AiCarSpeedQuery): number {
  let target = query.maxSpeedMs;

  if (query.distanceToTramMeters !== null && query.distanceToTramMeters <= 28) {
    if (query.distanceToTramMeters <= 13) {
      return 0;
    }
    target = Math.min(target, Math.max(0, (query.distanceToTramMeters - 13) * 0.55));
  }

  if (
    query.distanceToTrackCrossingMeters !== undefined &&
    query.distanceToTrackCrossingMeters !== null &&
    query.distanceToTrackCrossingMeters <= 18
  ) {
    if (query.distanceToTrackCrossingMeters <= MIN_CROSSING_STOP_BUFFER_METERS) {
      return 0;
    }
    target = Math.min(
      target,
      Math.max(0, (query.distanceToTrackCrossingMeters - MIN_CROSSING_STOP_BUFFER_METERS) * 0.65)
    );
  }

  if (query.distanceToRedLightMeters !== null && query.distanceToRedLightMeters <= 28) {
    if (query.distanceToRedLightMeters <= 3.5) {
      return 0;
    }
    target = Math.min(target, Math.max(0, (query.distanceToRedLightMeters - 3.5) * 0.45));
  }

  if (query.distanceToLeadCarMeters !== null && query.distanceToLeadCarMeters <= 18) {
    if (query.distanceToLeadCarMeters <= AI_CAR_SAFE_FOLLOW_METERS) {
      return 0;
    }
    target = Math.min(
      target,
      Math.max(0, (query.distanceToLeadCarMeters - AI_CAR_SAFE_FOLLOW_METERS) * 1.15)
    );
  }

  return Math.max(0, target);
}

/**
 * Pure braking/speed target calculation for AI DPO trams.
 */
export function computeAiTramSafeSpeed(query: AiTramSpeedQuery): number {
  let target = Math.min(query.maxSpeedMs, query.speedLimitMs);

  if (query.distanceToObstacleTramMeters !== null) {
    if (query.distanceToObstacleTramMeters <= AI_TRAM_EMERGENCY_GAP_METERS) {
      return 0;
    }
    if (query.distanceToObstacleTramMeters <= AI_TRAM_SAFE_HEADWAY_METERS) {
      const ratio =
        (query.distanceToObstacleTramMeters - AI_TRAM_EMERGENCY_GAP_METERS) /
        (AI_TRAM_SAFE_HEADWAY_METERS - AI_TRAM_EMERGENCY_GAP_METERS);
      target = Math.min(target, ratio * 8.5);
    }
  }

  if (query.distanceToStopSignalMeters !== null) {
    if (query.distanceToStopSignalMeters <= 5.0) {
      return 0;
    }
    if (query.distanceToStopSignalMeters <= 40) {
      const ratio = (query.distanceToStopSignalMeters - 5.0) / 35.0;
      target = Math.min(target, ratio * 9.0);
    }
  }

  return Math.max(0, target);
}

export interface DrivableLane {
  readonly laneId: string;
  readonly roadId: number;
  readonly highway: string;
  readonly direction: 1 | -1;
  readonly points: readonly Vec2[];
  readonly cumulativeLengths: readonly number[];
  readonly totalLength: number;
  readonly midX: number;
  readonly midZ: number;
  readonly minParallelTrackCenterDist: number;
  readonly allowsWideVehicles: boolean;
}

interface IndexedTrackSeg {
  readonly id: number;
  readonly ax: number;
  readonly az: number;
  readonly bx: number;
  readonly bz: number;
  readonly tx: number;
  readonly tz: number;
}

class TrackSpatialIndex {
  private readonly cells = new Map<string, IndexedTrackSeg[]>();

  constructor(network: TrackNetwork) {
    let segId = 0;
    for (const edge of network.getEdges()) {
      const pts = edge.points;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 1e-4) continue;
        const seg: IndexedTrackSeg = {
          id: segId++,
          ax: a.x,
          az: a.z,
          bx: b.x,
          bz: b.z,
          tx: dx / len,
          tz: dz / len,
        };
        const minCx = Math.floor(Math.min(a.x, b.x) / TRACK_GRID_CELL_SIZE);
        const maxCx = Math.floor(Math.max(a.x, b.x) / TRACK_GRID_CELL_SIZE);
        const minCz = Math.floor(Math.min(a.z, b.z) / TRACK_GRID_CELL_SIZE);
        const maxCz = Math.floor(Math.max(a.z, b.z) / TRACK_GRID_CELL_SIZE);
        for (let cx = minCx; cx <= maxCx; cx++) {
          for (let cz = minCz; cz <= maxCz; cz++) {
            const key = `${cx}:${cz}`;
            const list = this.cells.get(key);
            if (list) list.push(seg);
            else this.cells.set(key, [seg]);
          }
        }
      }
    }
  }

  queryParallelClearance(
    px: number,
    pz: number,
    roadTx: number,
    roadTz: number,
    radius = 9
  ): { minDist: number; nearestTrackX: number; nearestTrackZ: number } {
    const minCx = Math.floor((px - radius) / TRACK_GRID_CELL_SIZE);
    const maxCx = Math.floor((px + radius) / TRACK_GRID_CELL_SIZE);
    const minCz = Math.floor((pz - radius) / TRACK_GRID_CELL_SIZE);
    const maxCz = Math.floor((pz + radius) / TRACK_GRID_CELL_SIZE);

    let minDist = Infinity;
    let nearestTrackX = px;
    let nearestTrackZ = pz;
    const visited = new Set<number>();

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.cells.get(`${cx}:${cz}`);
        if (!list) continue;
        for (const seg of list) {
          if (visited.has(seg.id)) continue;
          visited.add(seg.id);

          const align = Math.abs(roadTx * seg.tx + roadTz * seg.tz);
          if (align < PARALLEL_ALIGN_COS_THRESHOLD) continue;

          const abx = seg.bx - seg.ax;
          const abz = seg.bz - seg.az;
          const lenSq = abx * abx + abz * abz;
          const t = Math.max(
            0,
            Math.min(1, ((px - seg.ax) * abx + (pz - seg.az) * abz) / lenSq)
          );
          const qx = seg.ax + abx * t;
          const qz = seg.az + abz * t;
          const dist = Math.hypot(px - qx, pz - qz);
          if (dist < minDist) {
            minDist = dist;
            nearestTrackX = qx;
            nearestTrackZ = qz;
          }
        }
      }
    }

    return { minDist, nearestTrackX, nearestTrackZ };
  }

  minTrackDistance(px: number, pz: number, radius = 3.0): number {
    const minCx = Math.floor((px - radius) / TRACK_GRID_CELL_SIZE);
    const maxCx = Math.floor((px + radius) / TRACK_GRID_CELL_SIZE);
    const minCz = Math.floor((pz - radius) / TRACK_GRID_CELL_SIZE);
    const maxCz = Math.floor((pz + radius) / TRACK_GRID_CELL_SIZE);
    let minDist = Infinity;
    const visited = new Set<number>();

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.cells.get(`${cx}:${cz}`);
        if (!list) continue;
        for (const seg of list) {
          if (visited.has(seg.id)) continue;
          visited.add(seg.id);
          const abx = seg.bx - seg.ax;
          const abz = seg.bz - seg.az;
          const lenSq = abx * abx + abz * abz;
          if (lenSq < 1e-8) continue;
          const t = Math.max(
            0,
            Math.min(1, ((px - seg.ax) * abx + (pz - seg.az) * abz) / lenSq)
          );
          const qx = seg.ax + abx * t;
          const qz = seg.az + abz * t;
          const dist = Math.hypot(px - qx, pz - qz);
          if (dist < minDist) minDist = dist;
        }
      }
    }
    return minDist;
  }
}

export function computeMinParallelTrackEdgeClearance(
  lane: DrivableLane,
  kind: AiCarKind
): number {
  if (!Number.isFinite(lane.minParallelTrackCenterDist)) {
    return Infinity;
  }
  return lane.minParallelTrackCenterDist - AI_VEHICLE_SPECS[kind].width * 0.5;
}

export function buildDrivableLanes(
  roads: readonly RoadLike[],
  trackIndex: TrackSpatialIndex
): DrivableLane[] {
  const out: DrivableLane[] = [];
  const seenIds = new Set<number>();

  const minCarCenterDist =
    MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS + AI_VEHICLE_SPECS.sedan.width * 0.5; // 2.78 m
  const minBusCenterDist =
    MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS + AI_VEHICLE_SPECS.bus.width * 0.5; // 3.11 m
  const targetWideCenterDist = minBusCenterDist + 0.09; // 3.20 m

  for (const r of roads) {
    if (seenIds.has(r.id) || !DRIVABLE_HIGHWAYS.has(r.highway) || r.points.length < 2) {
      continue;
    }
    seenIds.add(r.id);

    const rawPts: Vec2[] = [];
    const rawCum: number[] = [0];
    let rawTotal = 0;
    for (let i = 0; i < r.points.length; i++) {
      const p = { x: r.points[i][0], z: r.points[i][1] };
      if (i > 0) {
        const d = Math.hypot(p.x - rawPts[rawPts.length - 1].x, p.z - rawPts[rawPts.length - 1].z);
        if (d < 0.25) continue;
        rawTotal += d;
        rawCum.push(rawTotal);
      }
      rawPts.push(p);
    }

    if (rawPts.length < 2 || rawTotal < MIN_LANE_LENGTH_METERS) {
      continue;
    }

    const halfRoadW = getRoadHalfWidthLocal(r.highway);
    const maxCenterOffset = halfRoadW + 1.8;

    for (const direction of getAllowedRoadDirections(r)) {
      const orderedPts = direction === 1 ? rawPts : [...rawPts].reverse();
      const orderedCum: number[] = [0];
      for (let i = 1; i < orderedPts.length; i++) {
        orderedCum.push(
          orderedCum[i - 1] +
            Math.hypot(orderedPts[i].x - orderedPts[i - 1].x, orderedPts[i].z - orderedPts[i - 1].z)
        );
      }
      const totalLen = orderedCum[orderedCum.length - 1];

      // Resample every ~8 m and shift lane outward if parallel to tramway (strictly right-hand)
      const sampleCount = Math.max(2, Math.ceil(totalLen / 8) + 1);
      interface LaneSample {
        x: number;
        z: number;
        trackDist: number;
      }
      const laneSamples: LaneSample[] = [];
      let segIdx = 0;

      for (let s = 0; s < sampleCount; s++) {
        const dist = (s / (sampleCount - 1)) * totalLen;
        while (segIdx < orderedCum.length - 2 && orderedCum[segIdx + 1] < dist) {
          segIdx++;
        }
        const a = orderedPts[segIdx];
        const b = orderedPts[segIdx + 1];
        const segLen = orderedCum[segIdx + 1] - orderedCum[segIdx];
        const t = segLen > 1e-5 ? (dist - orderedCum[segIdx]) / segLen : 0;
        const cx = a.x + (b.x - a.x) * t;
        const cz = a.z + (b.z - a.z) * t;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz) || 1;
        const tx = dx / len;
        const tz = dz / len;
        // Right-hand perpendicular in Three.js XZ right-handed coordinates: cross(T, UP) = (-tz, 0, tx)
        const rightX = -tz;
        const rightZ = tx;

        let chosenX = cx + rightX * RIGHT_LANE_OFFSET_METERS;
        let chosenZ = cz + rightZ * RIGHT_LANE_OFFSET_METERS;
        const baseCheck = trackIndex.queryParallelClearance(chosenX, chosenZ, tx, tz);
        let chosenTrackDist = baseCheck.minDist;

        if (chosenTrackDist < targetWideCenterDist) {
          let bestX = chosenX;
          let bestZ = chosenZ;
          let bestDist = chosenTrackDist;

          const extraSteps = [0.4, 0.8, 1.2, 1.6, 2.0, 2.5, 3.0, -0.4, -0.75];
          for (const extra of extraSteps) {
            const totalOffset = RIGHT_LANE_OFFSET_METERS + extra;
            if (totalOffset < MIN_RIGHT_LANE_OFFSET_METERS || totalOffset > maxCenterOffset) {
              continue;
            }
            const candX = cx + rightX * totalOffset;
            const candZ = cz + rightZ * totalOffset;
            const res = trackIndex.queryParallelClearance(candX, candZ, tx, tz);
            if (res.minDist > bestDist + 0.05) {
              bestDist = res.minDist;
              bestX = candX;
              bestZ = candZ;
              if (bestDist >= targetWideCenterDist) {
                break;
              }
            }
          }
          chosenX = bestX;
          chosenZ = bestZ;
          chosenTrackDist = bestDist;
        }

        laneSamples.push({
          x: chosenX,
          z: chosenZ,
          trackDist: chosenTrackDist,
        });
      }

      // Extract longest contiguous sub-run where every sample satisfies minCarCenterDist
      let bestStart = -1;
      let bestEnd = -1;
      let curStart = -1;
      for (let i = 0; i < laneSamples.length; i++) {
        if (laneSamples[i].trackDist >= minCarCenterDist) {
          if (curStart === -1) curStart = i;
          if (i - curStart > bestEnd - bestStart) {
            bestStart = curStart;
            bestEnd = i;
          }
        } else {
          curStart = -1;
        }
      }

      if (bestStart === -1 || bestEnd - bestStart < 1) {
        continue;
      }

      const finalPts: Vec2[] = [];
      const finalCum: number[] = [0];
      let finalTotal = 0;
      let minParallelTrackCenterDist = Infinity;

      for (let i = bestStart; i <= bestEnd; i++) {
        const sp = laneSamples[i];
        if (sp.trackDist < minParallelTrackCenterDist) {
          minParallelTrackCenterDist = sp.trackDist;
        }
        if (finalPts.length > 0) {
          const d = Math.hypot(
            sp.x - finalPts[finalPts.length - 1].x,
            sp.z - finalPts[finalPts.length - 1].z
          );
          if (d < 0.25) continue;
          finalTotal += d;
          finalCum.push(finalTotal);
        }
        finalPts.push({ x: sp.x, z: sp.z });
      }

      if (finalPts.length < 2 || finalTotal < MIN_LANE_LENGTH_METERS) {
        continue;
      }

      const mid = finalPts[Math.floor(finalPts.length / 2)];
      out.push({
        laneId: `${r.id}:${direction}`,
        roadId: r.id,
        highway: r.highway,
        direction,
        points: finalPts,
        cumulativeLengths: finalCum,
        totalLength: finalTotal,
        midX: mid.x,
        midZ: mid.z,
        minParallelTrackCenterDist,
        allowsWideVehicles: minParallelTrackCenterDist >= minBusCenterDist,
      });
    }
  }

  return out;
}

export function buildLaneTransitions(lanes: readonly DrivableLane[]): Map<string, string[]> {
  const transitions = new Map<string, string[]>();
  const endpoints = lanes.map((lane) => {
    const pts = lane.points;
    const s0 = pts[0];
    const s1 = pts[1];
    const sLen = Math.hypot(s1.x - s0.x, s1.z - s0.z) || 1;
    const e0 = pts[pts.length - 2];
    const e1 = pts[pts.length - 1];
    const eLen = Math.hypot(e1.x - e0.x, e1.z - e0.z) || 1;
    return {
      lane,
      startX: s0.x,
      startZ: s0.z,
      startTx: (s1.x - s0.x) / sLen,
      startTz: (s1.z - s0.z) / sLen,
      endX: e1.x,
      endZ: e1.z,
      endTx: (e1.x - e0.x) / eLen,
      endTz: (e1.z - e0.z) / eLen,
    };
  });

  for (const a of endpoints) {
    const candidates: { laneId: string; dot: number; dist: number }[] = [];
    for (const b of endpoints) {
      // Strictly forbid 180-degree U-turn onto opposite lane of the same road
      if (b.lane.roadId === a.lane.roadId) continue;

      const dx = b.startX - a.endX;
      const dz = b.startZ - a.endZ;
      const dist = Math.hypot(dx, dz);
      if (dist > 18.0) continue;

      const dot = a.endTx * b.startTx + a.endTz * b.startTz;
      if (dot <= -0.35) continue;

      // Allow small negative longitudinal offset inside intersection boxes due to right-lane shift
      const alongEnd = dx * a.endTx + dz * a.endTz;
      if (alongEnd < -4.5) continue;

      candidates.push({ laneId: b.lane.laneId, dot, dist });
    }

    if (candidates.length > 0) {
      candidates.sort((u, v) => {
        if (Math.abs(v.dot - u.dot) > 0.12) {
          return v.dot - u.dot;
        }
        return u.dist - v.dist;
      });
      transitions.set(
        a.lane.laneId,
        candidates.map((c) => c.laneId)
      );
    }
  }

  return transitions;
}

function sampleLane(
  lane: DrivableLane,
  distance: number
): { x: number; z: number; tx: number; tz: number; heading: number } {
  const clamped = Math.max(0, Math.min(lane.totalLength, distance));
  const cum = lane.cumulativeLengths;
  let lo = 0;
  let hi = cum.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= clamped) lo = mid;
    else hi = mid - 1;
  }

  const a = lane.points[lo];
  const b = lane.points[lo + 1];
  const segLen = cum[lo + 1] - cum[lo];
  const t = segLen > 1e-5 ? (clamped - cum[lo]) / segLen : 0;
  const x = a.x + (b.x - a.x) * t;
  const z = a.z + (b.z - a.z) * t;

  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  const tx = dx / len;
  const tz = dz / len;

  return {
    x,
    z,
    tx,
    tz,
    heading: Math.atan2(tx, tz),
  };
}

export class AiTrafficManager {
  private readonly network: TrackNetwork;
  private readonly trackIndex: TrackSpatialIndex;
  private drivableLanes: DrivableLane[] = [];
  private readonly lanesById = new Map<string, DrivableLane>();
  private laneTransitions = new Map<string, string[]>();
  private readonly cars: AiCarState[] = [];
  private readonly trams: AiTramState[] = [];
  private stops: readonly StopPoint[] = [];
  private readonly targetCarCount: number;
  private nextCarId = 1;

  constructor(
    network: TrackNetwork,
    initialRoads: readonly RoadLike[],
    playerFocus: Vec2,
    options: { targetCarCount?: number; targetTramCount?: number; stops?: readonly StopPoint[] } = {}
  ) {
    this.network = network;
    this.trackIndex = new TrackSpatialIndex(network);
    this.targetCarCount = options.targetCarCount ?? 26;
    this.stops = options.stops ?? [];
    const targetTramCount = options.targetTramCount ?? 4;

    this.setActiveRoads(initialRoads, playerFocus);
    this.spawnInitialTrams(playerFocus, targetTramCount);
  }

  setStops(stops: readonly StopPoint[]): void {
    this.stops = stops;
  }

  notifyPlayerBell(playerPos: Vec2, maxRadiusMeters = 35): number {
    let triggered = 0;
    for (const tram of this.trams) {
      const dist = Math.hypot(
        tram.pose.frontSection.x - playerPos.x,
        tram.pose.frontSection.z - playerPos.z
      );
      if (dist <= maxRadiusMeters && tram.bellReplyDelaySec <= 0 && !tram.bellReplyReady) {
        tram.bellReplyDelaySec = 0.3 + ((tram.id * 17) % 5) * 0.1; // 0.3..0.7 s
        tram.highBeamFlashSec = 0.65;
        triggered++;
      }
    }
    return triggered;
  }

  consumeAiTramBellReplies(): AiTramState[] {
    const replies: AiTramState[] = [];
    for (const tram of this.trams) {
      if (tram.bellReplyReady) {
        tram.bellReplyReady = false;
        replies.push(tram);
      }
    }
    return replies;
  }

  setActiveRoads(roads: readonly RoadLike[], playerFocus: Vec2): void {
    this.drivableLanes = buildDrivableLanes(roads, this.trackIndex);
    this.lanesById.clear();
    for (const lane of this.drivableLanes) {
      this.lanesById.set(lane.laneId, lane);
    }
    this.laneTransitions = buildLaneTransitions(this.drivableLanes);

    if (this.cars.length === 0 && this.drivableLanes.length > 0) {
      this.spawnInitialCars(playerFocus);
    }
  }

  getDrivableLanes(): readonly DrivableLane[] {
    return this.drivableLanes;
  }

  getCars(): readonly AiCarState[] {
    return this.cars;
  }

  getTrams(): readonly AiTramState[] {
    return this.trams;
  }

  private pickKindForLane(preferred: AiCarKind, lane: DrivableLane): AiCarKind {
    if (!lane.allowsWideVehicles && (preferred === 'bus' || preferred === 'van')) {
      return 'sedan';
    }
    return preferred;
  }

  private spawnInitialCars(focus: Vec2): void {
    const candidates = [...this.drivableLanes].sort(
      (a, b) =>
        Math.hypot(a.midX - focus.x, a.midZ - focus.z) -
        Math.hypot(b.midX - focus.x, b.midZ - focus.z)
    );
    const pool = candidates.filter((r) => Math.hypot(r.midX - focus.x, r.midZ - focus.z) < 620);
    const usable = pool.length > 0 ? pool : candidates;
    if (usable.length === 0) return;

    const kinds: AiCarKind[] = ['sedan', 'hatchback', 'sedan', 'van', 'bus', 'hatchback'];
    const longUsable = usable.filter((l) => l.totalLength >= 32);
    const spawnLanes = longUsable.length > 0 ? longUsable : usable;
    for (let i = 0; i < this.targetCarCount; i++) {
      const lane = spawnLanes[(i * 3) % spawnLanes.length];
      const maxOffset = Math.max(4, lane.totalLength - 6);
      const dist = Math.min(maxOffset, ((i * 29) % Math.max(4, Math.floor(maxOffset - 2))) + 2);
      const sample = sampleLane(lane, dist);
      const isAmbulance = i === 0 && this.targetCarCount >= 6;
      const isPolice = i === 1 && this.targetCarCount >= 8;
      const isEmergency = isAmbulance || isPolice;
      const emergencyKind: EmergencyVehicleKind | null = isAmbulance
        ? 'ambulance'
        : isPolice
          ? 'police'
          : null;
      const kind = isAmbulance
        ? lane.allowsWideVehicles
          ? 'van'
          : 'sedan'
        : isPolice
          ? 'sedan'
          : this.pickKindForLane(kinds[i % kinds.length], lane);
      const maxSpeedMs = isEmergency
        ? 14.8
        : lane.highway === 'primary' || lane.highway === 'secondary'
          ? 12.5
          : 9.8;

      this.cars.push({
        id: this.nextCarId++,
        roadId: lane.roadId,
        laneId: lane.laneId,
        kind,
        colorHex: isAmbulance ? 0xfacc15 : isPolice ? 0xcbd5e1 : CAR_COLORS[i % CAR_COLORS.length],
        direction: lane.direction,
        distanceAlongRoad: dist,
        speedMs: maxSpeedMs * 0.65,
        maxSpeedMs: kind === 'bus' && !isEmergency ? Math.min(maxSpeedMs, 10.5) : maxSpeedMs,
        x: sample.x,
        z: sample.z,
        heading: sample.heading,
        braking: false,
        blinker: 'none',
        isEmergency,
        emergencyKind,
        sirenPhase: 0,
      });
    }
    assignSingleHeroExoticCar(this.cars);
  }

  clearCarFromAccident(carId: number, playerPos: Vec2): void {
    const car = this.cars.find((c) => c.id === carId);
    if (car) {
      this.relocateCarNearPlayer(car, playerPos, car.id * 37 + 19);
    }
  }

  /**
   * Relocates any AI tram or car within `radiusMeters` of `playerPos` to >= 45 m away
   * so post-crash / post-derailment recovery never leaves overlapping trams inside each other.
   */
  clearNearbyTrafficForRecovery(
    playerPos: Vec2,
    radiusMeters = 35,
    pushDistanceMeters = 55
  ): { clearedTrams: number; clearedCars: number } {
    let clearedTrams = 0;
    let clearedCars = 0;

    const minDistToPlayer = (pose: ArticulatedPose): number =>
      Math.min(
        Math.hypot(pose.joint.x - playerPos.x, pose.joint.z - playerPos.z),
        Math.hypot(pose.frontSection.x - playerPos.x, pose.frontSection.z - playerPos.z),
        Math.hypot(pose.rearSection.x - playerPos.x, pose.rearSection.z - playerPos.z)
      );

    const edges = this.network.getEdges().filter((e) => e.length >= 40);

    for (const tram of this.trams) {
      if (minDistToPlayer(tram.pose) > radiusMeters) {
        continue;
      }
      clearedTrams++;
      tram.speedMs = 0;
      tram.braking = true;
      tram.stopDwellTimerSec = 2.0;
      tram.waitTimerSec = 0;

      const fwdPos = this.network.advanceAlongPath(tram.position, pushDistanceMeters);
      const fwdPose = this.network.computeArticulatedPose(fwdPos, null);
      if (minDistToPlayer(fwdPose) >= 45) {
        tram.position = fwdPos;
        tram.pose = fwdPose;
        continue;
      }

      const backPos = this.network.advanceAlongPath(tram.position, -pushDistanceMeters);
      const backPose = this.network.computeArticulatedPose(backPos, null);
      if (minDistToPlayer(backPose) >= 45) {
        tram.position = backPos;
        tram.pose = backPose;
        continue;
      }

      // Fallback: move to a safe distant track edge >= 55 m from player
      let moved = false;
      for (const edge of edges) {
        const offset = edge.length * 0.5;
        const forward: 1 | -1 = edge.oneway ? 1 : tram.id % 2 === 0 ? 1 : -1;
        const candPos: NetworkTramPosition = {
          edgeId: edge.id,
          forward,
          offsetOnEdge: offset,
          passedEdges: [],
          aheadEdges: [],
        };
        const candPose = this.network.computeArticulatedPose(candPos, null);
        if (minDistToPlayer(candPose) >= 55) {
          tram.position = candPos;
          tram.pose = candPose;
          moved = true;
          break;
        }
      }
      if (!moved) {
        tram.position = fwdPos;
        tram.pose = fwdPose;
      }
    }

    for (const car of this.cars) {
      if (Math.hypot(car.x - playerPos.x, car.z - playerPos.z) <= radiusMeters) {
        this.relocateCarNearPlayer(car, playerPos, car.id * 41 + 29);
        clearedCars++;
      }
    }

    return { clearedTrams, clearedCars };
  }

  private spawnInitialTrams(playerFocus: Vec2, count: number): void {
    const edges = this.network.getEdges().filter((e) => e.length >= 65);
    if (edges.length === 0) return;

    const lineSpecs: readonly { lineNumber: string; destination: string; modelId: AiTramModelId }[] = [
      { lineNumber: '1', destination: 'Výškovice', modelId: 'stadler_nova' },
      { lineNumber: '2', destination: 'Hlavní nádraží', modelId: 't3_solo' },
      { lineNumber: '4', destination: 'Martinov', modelId: 'vario_lf' },
      { lineNumber: '8', destination: 'Poruba, Vřesinská', modelId: 'stadler_nova' },
      { lineNumber: '11', destination: 'Zábřeh', modelId: 't3_solo' },
      { lineNumber: '12', destination: 'Dubina', modelId: 'vario_lf' },
    ];

    // Spread AI trams across distinct edges far enough from player & from each other
    const sortedEdges = [...edges].sort((a, b) => b.length - a.length);
    const placedCenters: Vec2[] = [playerFocus];

    for (const edge of sortedEdges) {
      if (this.trams.length >= count) break;
      const offset = edge.length * 0.5;
      const forward: 1 | -1 = edge.oneway ? 1 : this.trams.length % 2 === 0 ? 1 : -1;
      const pos: NetworkTramPosition = {
        edgeId: edge.id,
        forward,
        offsetOnEdge: offset,
        passedEdges: [],
      };
      const sample = this.network.sampleEdge(edge.id, forward, offset);
      const tooClose = placedCenters.some(
        (c) => Math.hypot(c.x - sample.x, c.z - sample.z) < 85
      );
      if (tooClose) continue;

      placedCenters.push({ x: sample.x, z: sample.z });
      const spec = lineSpecs[this.trams.length % lineSpecs.length];
      this.trams.push({
        id: this.trams.length + 1,
        modelId: spec.modelId,
        lineNumber: spec.lineNumber,
        destination: spec.destination,
        position: pos,
        speedMs: 6.5,
        maxSpeedMs: spec.modelId === 't3_solo' ? 10.8 : 11.8,
        pose: this.network.computeArticulatedPose(pos),
        waitTimerSec: 0,
        stopDwellTimerSec: 0,
        lastServicedStopId: null,
        bellReplyDelaySec: 0,
        bellReplyReady: false,
        highBeamFlashSec: 0,
        braking: false,
      });
    }
  }

  private findOffCameraEntryLane(
    playerPos: Vec2,
    isWide: boolean,
    excludeLaneId: string | null,
    seed: number,
    minClearanceAtStart = 18
  ): DrivableLane | null {
    const candidates = this.drivableLanes.filter((lane) => {
      if (excludeLaneId && lane.laneId === excludeLaneId) return false;
      if (isWide && !lane.allowsWideVehicles) return false;
      if (lane.totalLength < 16) return false;
      const start = lane.points[0];
      const d = Math.hypot(start.x - playerPos.x, start.z - playerPos.z);
      if (d < 95 || d > 480) return false;
      const blockedAtStart = this.cars.some(
        (other) => other.laneId === lane.laneId && other.distanceAlongRoad < minClearanceAtStart
      );
      return !blockedAtStart;
    });
    if (candidates.length === 0) return null;
    return candidates[Math.abs(seed) % candidates.length];
  }

  private tryRespawnCarOffCamera(car: AiCarState, playerPos: Vec2, seed: number): boolean {
    const isWide = car.kind === 'bus' || car.kind === 'van';
    const lane = this.findOffCameraEntryLane(playerPos, isWide, car.laneId, seed, 18);
    if (!lane) return false;
    car.roadId = lane.roadId;
    car.laneId = lane.laneId;
    car.direction = lane.direction;
    car.distanceAlongRoad = 2;
    car.speedMs = car.maxSpeedMs * 0.5;
    const sample = sampleLane(lane, car.distanceAlongRoad);
    car.x = sample.x;
    car.z = sample.z;
    car.heading = sample.heading;
    return true;
  }

  private relocateCarNearPlayer(car: AiCarState, playerPos: Vec2, seed: number): void {
    const isWide = car.kind === 'bus' || car.kind === 'van';
    const candidates = this.drivableLanes.filter((lane) => {
      if (isWide && !lane.allowsWideVehicles) return false;
      const d = Math.hypot(lane.midX - playerPos.x, lane.midZ - playerPos.z);
      return d >= 110 && d <= 480;
    });
    const fallback =
      candidates.length > 0
        ? candidates
        : this.drivableLanes.filter((lane) => !isWide || lane.allowsWideVehicles);
    if (fallback.length === 0) return;

    const lane = fallback[Math.abs(seed) % fallback.length];
    car.roadId = lane.roadId;
    car.laneId = lane.laneId;
    car.direction = lane.direction;
    car.distanceAlongRoad = Math.min(2, lane.totalLength * 0.15);
    car.speedMs = 6.0;
    const sample = sampleLane(lane, car.distanceAlongRoad);
    car.x = sample.x;
    car.z = sample.z;
    car.heading = sample.heading;
  }

  step(
    dt: number,
    playerPose: ArticulatedPose,
    signalManager: TrafficSignalManager
  ): void {
    const clampedDt = Math.max(0, Math.min(0.15, dt));
    if (clampedDt <= 0) return;

    const tramCheckPoints = (pose: ArticulatedPose): Vec2[] => {
      const fSin = Math.sin(pose.frontSection.heading);
      const fCos = Math.cos(pose.frontSection.heading);
      const rSin = Math.sin(pose.rearSection.heading);
      const rCos = Math.cos(pose.rearSection.heading);
      return [
        { x: pose.frontSection.x + fSin * 5.2, z: pose.frontSection.z + fCos * 5.2 },
        { x: pose.frontSection.x, z: pose.frontSection.z },
        { x: pose.joint.x, z: pose.joint.z },
        { x: pose.rearSection.x, z: pose.rearSection.z },
        { x: pose.rearSection.x - rSin * 5.2, z: pose.rearSection.z - rCos * 5.2 },
      ];
    };

    const allTramHullPoints: Vec2[] = [
      ...tramCheckPoints(playerPose),
      ...this.trams.flatMap((t) => tramCheckPoints(t.pose)),
    ];

    // 1. Step AI Trams
    for (let i = 0; i < this.trams.length; i++) {
      const tram = this.trams[i];

      if (tram.highBeamFlashSec > 0) {
        tram.highBeamFlashSec = Math.max(0, tram.highBeamFlashSec - clampedDt);
      }
      if (tram.bellReplyDelaySec > 0) {
        tram.bellReplyDelaySec = Math.max(0, tram.bellReplyDelaySec - clampedDt);
        if (tram.bellReplyDelaySec === 0) {
          tram.bellReplyReady = true;
        }
      }

      if (tram.stopDwellTimerSec > 0) {
        tram.stopDwellTimerSec = Math.max(0, tram.stopDwellTimerSec - clampedDt);
        tram.speedMs = 0;
        tram.braking = true;
        continue;
      }

      if (tram.waitTimerSec > 0) {
        tram.waitTimerSec = Math.max(0, tram.waitTimerSec - clampedDt);
        tram.speedMs = 0;
        tram.braking = true;
        if (tram.waitTimerSec === 0) {
          const edge = this.network.getEdge(tram.position.edgeId);
          if (edge) {
            const newForward: 1 | -1 = tram.position.forward === 1 ? -1 : 1;
            tram.position = this.network.commitAheadPath({
              edgeId: edge.id,
              forward: newForward,
              offsetOnEdge: Math.max(1, edge.length - tram.position.offsetOnEdge),
              passedEdges: [],
              aheadEdges: [],
            });
            tram.pose = this.network.computeArticulatedPose(tram.position, null);
          }
        }
        continue;
      }

      // Upcoming red signal
      const signal = signalManager.findUpcomingTramSignal(tram.position, this.network, 48);
      const stopSigDist = signal && signal.aspect === 'stop' ? signal.distanceMeters : null;

      // Nearest tram ahead (check player bumpers via both ahead track path & front-nose cone, plus other AI trams)
      const fwdX = Math.sin(tram.pose.frontSection.heading);
      const fwdZ = Math.cos(tram.pose.frontSection.heading);
      const noseX = tram.pose.frontSection.x + fwdX * 5.4;
      const noseZ = tram.pose.frontSection.z + fwdZ * 5.4;
      const playerPts = tramCheckPoints(playerPose);
      let obstacleDist: number | null = null;
      let playerGapDist: number | null = null;

      // 1. Track-network ahead path check against player tram (accurate on curves & switches)
      for (let d = 12; d <= 44; d += 3) {
        const sample = this.network.sampleFromPosition(tram.position, d, false);
        for (let pIdx = 0; pIdx < playerPts.length; pIdx++) {
          const pp = playerPts[pIdx];
          const dist = Math.hypot(pp.x - sample.x, pp.z - sample.z);
          if (dist < 2.4) {
            const pHead =
              pIdx <= 1
                ? playerPose.frontSection.heading
                : pIdx >= 3
                  ? playerPose.rearSection.heading
                  : playerPose.joint.heading;
            const dot = sample.tangentX * Math.sin(pHead) + sample.tangentZ * Math.cos(pHead);
            const lat = Math.abs((pp.x - sample.x) * -sample.tangentZ + (pp.z - sample.z) * sample.tangentX);
            if (dot < -0.35 && lat > 2.0) {
              continue;
            }
            const gap = Math.max(0, d - 12 - 2.0);
            playerGapDist = playerGapDist === null ? gap : Math.min(playerGapDist, gap);
          }
        }
      }

      // 2. Forward cone check from front nose against player bumpers & other AI trams
      const checkPlayerCone = (ox: number, oz: number, otherHeading: number): void => {
        const dx = ox - noseX;
        const dz = oz - noseZ;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        const dot = fwdX * Math.sin(otherHeading) + fwdZ * Math.cos(otherHeading);
        if (dot < -0.35 && lat > 1.8) {
          return;
        }
        if (along >= -2.5 && along <= 34 && lat <= 2.6) {
          const gap = Math.max(0, along - 2.0);
          playerGapDist = playerGapDist === null ? gap : Math.min(playerGapDist, gap);
        }
      };

      for (let pIdx = 0; pIdx < playerPts.length; pIdx++) {
        const pHead =
          pIdx <= 1
            ? playerPose.frontSection.heading
            : pIdx >= 3
              ? playerPose.rearSection.heading
              : playerPose.joint.heading;
        checkPlayerCone(playerPts[pIdx].x, playerPts[pIdx].z, pHead);
      }

      const checkOtherAiTram = (ox: number, oz: number, otherHeading?: number): void => {
        const dx = ox - tram.pose.joint.x;
        const dz = oz - tram.pose.joint.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        if (otherHeading !== undefined) {
          const dot = fwdX * Math.sin(otherHeading) + fwdZ * Math.cos(otherHeading);
          if (dot < -0.3 && lat > 1.8) {
            return;
          }
        }
        if (along > 0 && along < 62 && lat < 4.5) {
          obstacleDist = obstacleDist === null ? along : Math.min(obstacleDist, along);
        }
      };

      for (let j = 0; j < this.trams.length; j++) {
        if (i === j) continue;
        checkOtherAiTram(
          this.trams[j].pose.joint.x,
          this.trams[j].pose.joint.z,
          this.trams[j].pose.frontSection.heading
        );
      }

      const limitInfo = this.network.getSpeedLimitAtPosition(tram.position);
      const limitMs = limitInfo.limitKmh / 3.6;

      // Check dead-end distance ahead
      const edge = this.network.getEdge(tram.position.edgeId);
      const nextEdge = edge
        ? this.network.getNextDirectedEdge(tram.position.edgeId, tram.position.forward)
        : null;
      const distToEdgeEnd = edge ? edge.length - tram.position.offsetOnEdge : 0;
      const nearDeadEnd = !nextEdge && distToEdgeEnd < 20;

      let targetSpeed = computeAiTramSafeSpeed({
        maxSpeedMs: tram.maxSpeedMs,
        speedLimitMs: limitMs,
        distanceToStopSignalMeters: stopSigDist,
        distanceToObstacleTramMeters: obstacleDist,
      });

      let hardBrakeForPlayer = false;
      if (playerGapDist !== null && playerGapDist <= 30) {
        if (playerGapDist <= 9.5) {
          targetSpeed = 0;
          hardBrakeForPlayer = true;
        } else {
          const safeApproach = ((playerGapDist - 8.5) / 21.5) * tram.maxSpeedMs;
          targetSpeed = Math.min(targetSpeed, Math.max(0, safeApproach));
        }
      }

      if (nearDeadEnd) {
        targetSpeed = Math.min(targetSpeed, Math.max(0, (distToEdgeEnd - 13) * 0.6));
      }

      // Stop dwell check at DPO stops
      let upcomingStopDist: number | null = null;
      let upcomingStopId: number | null = null;
      if (this.stops.length > 0) {
        for (const s of this.stops) {
          if (s.id === tram.lastServicedStopId) continue;
          const dx = s.x - tram.pose.frontSection.x;
          const dz = s.z - tram.pose.frontSection.z;
          const along = dx * fwdX + dz * fwdZ;
          const lat = Math.abs(dx * -fwdZ + dz * fwdX);
          if (along >= 0 && along <= 36 && lat <= 5.5) {
            if (upcomingStopDist === null || along < upcomingStopDist) {
              upcomingStopDist = along;
              upcomingStopId = s.id;
            }
          }
        }
      }
      if (upcomingStopDist !== null) {
        if (upcomingStopDist <= 4.5 && tram.speedMs <= 1.2 && upcomingStopId !== null) {
          tram.speedMs = 0;
          tram.braking = true;
          tram.stopDwellTimerSec = 5.5;
          tram.lastServicedStopId = upcomingStopId;
          continue;
        }
        targetSpeed = Math.min(targetSpeed, Math.max(0.8, (upcomingStopDist - 3.5) * 0.35));
      }

      const accel = targetSpeed > tram.speedMs ? 1.15 : hardBrakeForPlayer ? -3.4 : -2.6;
      if (targetSpeed > tram.speedMs) {
        tram.speedMs = Math.min(targetSpeed, tram.speedMs + accel * clampedDt);
        tram.braking = false;
      } else {
        tram.speedMs = Math.max(targetSpeed, tram.speedMs + accel * clampedDt);
        tram.braking = tram.speedMs > targetSpeed + 0.1;
      }

      if (nearDeadEnd && distToEdgeEnd <= 14.0 && tram.speedMs < 0.25) {
        tram.speedMs = 0;
        tram.waitTimerSec = 3.8;
        continue;
      }

      const moved = this.advanceNetworkTram(tram.position, tram.speedMs * clampedDt);
      if (moved.hitDeadEnd) {
        tram.speedMs = 0;
        tram.waitTimerSec = 3.8;
      }
      tram.position = moved.position;
      tram.pose = this.network.computeArticulatedPose(tram.position, tram.pose);
    }

    // 2. Step AI Cars
    const nearbyRoadSignals: RoadSignalApproach[] = signalManager.getRoadApproachesNear(
      playerPose.joint.x,
      playerPose.joint.z,
      650
    );

    const despawnCarIds = new Set<number>();

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      let lane = this.lanesById.get(car.laneId);
      if (
        !lane ||
        Math.hypot(car.x - playerPose.joint.x, car.z - playerPose.joint.z) > 680
      ) {
        this.relocateCarNearPlayer(car, playerPose.joint, i * 17 + Math.floor(car.x));
        lane = this.lanesById.get(car.laneId);
        if (!lane) continue;
      }

      const sample = sampleLane(lane, car.distanceAlongRoad);
      const fwdX = sample.tx;
      const fwdZ = sample.tz;
      const carHalfW = AI_VEHICLE_SPECS[car.kind].width * 0.5;

      // Red traffic light ahead
      let redLightDist: number | null = null;
      for (const sig of nearbyRoadSignals) {
        const aspect = signalManager.getRoadAspectForIntersection(sig.intersectionId);
        if (aspect !== 'red' && aspect !== 'amber') continue;
        const dirDot = fwdX * sig.travelDirX + fwdZ * sig.travelDirZ;
        if (dirDot < 0.55) continue;
        const dx = sig.x - car.x;
        const dz = sig.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        if (along >= 0 && along <= 30 && lat <= 5.2) {
          redLightDist = redLightDist === null ? along : Math.min(redLightDist, along);
        }
      }

      // Tram clearance / crossing ahead (checks full 24 m articulated tram hull + >= 3.5 m track axis buffer)
      let tramDist: number | null = null;
      let crossingDist: number | null = null;
      const carHalfL = AI_VEHICLE_SPECS[car.kind].length * 0.5;
      const tramLatMargin = MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS + carHalfW + 0.35;
      for (const pt of allTramHullPoints) {
        const dx = pt.x - car.x;
        const dz = pt.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        if (along >= -3 && along <= 30 && lat <= tramLatMargin) {
          const clampedAlong = Math.max(0, along);
          tramDist = tramDist === null ? clampedAlong : Math.min(tramDist, clampedAlong);
        }
      }
      for (let probe = carHalfL; probe <= carHalfL + 17; probe += 1.5) {
        const px = car.x + fwdX * probe;
        const pz = car.z + fwdZ * probe;
        if (this.trackIndex.minTrackDistance(px, pz, 1.55) <= 1.55) {
          const tramNearCrossing = allTramHullPoints.some(
            (pt) => (pt.x - px) ** 2 + (pt.z - pz) ** 2 <= 34 * 34
          );
          if (tramNearCrossing) {
            crossingDist = Math.max(0, probe - carHalfL);
            break;
          }
        }
      }

      // Lead car ahead + IDM gap/relative speed
      let leadCarDist: number | null = null;
      let leadCarSpeedMs = car.maxSpeedMs;
      let leadCarHalfLen = 2.1;
      for (let j = 0; j < this.cars.length; j++) {
        if (i === j) continue;
        const other = this.cars[j];
        const dx = other.x - car.x;
        const dz = other.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        if (along > 0 && along <= 26 && lat <= 2.3) {
          if (leadCarDist === null || along < leadCarDist) {
            leadCarDist = along;
            leadCarSpeedMs = other.speedMs;
            leadCarHalfLen = AI_VEHICLE_SPECS[other.kind].length * 0.5;
          }
        }
      }

      // Non-emergency cars yield when an IZS vehicle approaches nearby
      let yieldForIzs = false;
      if (!car.isEmergency) {
        for (const other of this.cars) {
          if (!other.isEmergency) continue;
          const d = Math.hypot(other.x - car.x, other.z - car.z);
          if (d <= 26) {
            yieldForIzs = true;
            break;
          }
        }
      }

      // Approaching lane end / turn -> activate directional blinker
      car.blinker =
        car.distanceAlongRoad >= lane.totalLength - 32
          ? lane.direction === 1
            ? 'right'
            : 'left'
          : 'none';
      if (car.isEmergency) {
        car.sirenPhase = ((car.sirenPhase ?? 0) + clampedDt * 2.8) % 1000;
      }

      const targetSpeed = yieldForIzs
        ? 0
        : computeAiCarTargetSpeed({
            maxSpeedMs: car.maxSpeedMs,
            distanceToRedLightMeters: car.isEmergency && redLightDist !== null && redLightDist > 6 ? null : redLightDist,
            distanceToTramMeters: tramDist,
            distanceToLeadCarMeters: leadCarDist,
            distanceToTrackCrossingMeters: crossingDist,
          });

      if (leadCarDist !== null && !yieldForIzs) {
        const netGap = Math.max(
          0.3,
          leadCarDist - AI_VEHICLE_SPECS[car.kind].length * 0.5 - leadCarHalfLen
        );
        const idmAccel = computeIdmAcceleration(
          car.speedMs,
          targetSpeed,
          netGap,
          car.speedMs - leadCarSpeedMs
        );
        car.speedMs = Math.max(0, Math.min(targetSpeed, car.speedMs + idmAccel * clampedDt));
        car.braking = idmAccel < -0.65 || car.speedMs === 0;
      } else if (targetSpeed > car.speedMs) {
        car.speedMs = Math.min(targetSpeed, car.speedMs + 2.6 * clampedDt);
        car.braking = false;
      } else {
        car.speedMs = Math.max(targetSpeed, car.speedMs - 5.8 * clampedDt);
        car.braking = car.speedMs > targetSpeed + 0.15 || targetSpeed === 0;
      }

      car.distanceAlongRoad += car.speedMs * clampedDt;
      if (car.distanceAlongRoad >= lane.totalLength - 2.0) {
        const isWide = car.kind === 'bus' || car.kind === 'van';
        const nextIds = this.laneTransitions.get(lane.laneId) ?? [];
        let nextLane: DrivableLane | undefined;
        for (const nextId of nextIds) {
          const cand = this.lanesById.get(nextId);
          if (!cand) continue;
          if (isWide && !cand.allowsWideVehicles) continue;
          const occupiedStart = this.cars.some(
            (other) =>
              other.id !== car.id &&
              other.laneId === cand.laneId &&
              other.distanceAlongRoad < 12
          );
          if (!occupiedStart) {
            nextLane = cand;
            break;
          }
        }

        if (nextLane) {
          const prevEndSample = sampleLane(lane, lane.totalLength);
          const nextStartSample = sampleLane(nextLane, 0.5);
          const turnDot =
            prevEndSample.tx * nextStartSample.tx + prevEndSample.tz * nextStartSample.tz;
          lane = nextLane;
          car.roadId = nextLane.roadId;
          car.laneId = nextLane.laneId;
          car.direction = nextLane.direction;
          car.distanceAlongRoad = 0.5;
          if (turnDot < 0.7) {
            car.speedMs = Math.min(car.speedMs, 6.5);
          }
        } else {
          const respawned = this.tryRespawnCarOffCamera(
            car,
            playerPose.joint,
            car.id * 31 + Math.floor(car.x + car.z)
          );
          if (!respawned) {
            despawnCarIds.add(car.id);
          }
          continue;
        }
      }

      const nextSample = sampleLane(lane, car.distanceAlongRoad);
      car.x = nextSample.x;
      car.z = nextSample.z;
      car.heading = nextSample.heading;
    }

    if (despawnCarIds.size > 0) {
      for (let i = this.cars.length - 1; i >= 0; i--) {
        if (despawnCarIds.has(this.cars[i].id)) {
          this.cars.splice(i, 1);
        }
      }
    }

    // Refill despawned slots on valid off-camera entry lanes (up to 2 per step)
    if (this.cars.length < this.targetCarCount && this.drivableLanes.length > 0) {
      const kinds: AiCarKind[] = ['sedan', 'hatchback', 'sedan', 'van', 'bus', 'hatchback'];
      let spawned = 0;
      while (this.cars.length < this.targetCarCount && spawned < 2) {
        const seed = this.nextCarId * 23 + spawned * 13;
        const preferredKind = kinds[this.nextCarId % kinds.length];
        const entryLane = this.findOffCameraEntryLane(
          playerPose.joint,
          preferredKind === 'bus' || preferredKind === 'van',
          null,
          seed,
          22
        );
        if (!entryLane) break;
        const kind = this.pickKindForLane(preferredKind, entryLane);
        const maxSpeedMs =
          entryLane.highway === 'primary' || entryLane.highway === 'secondary' ? 12.5 : 9.8;
        const sample = sampleLane(entryLane, 2);
        this.cars.push({
          id: this.nextCarId++,
          roadId: entryLane.roadId,
          laneId: entryLane.laneId,
          kind,
          colorHex: CAR_COLORS[this.nextCarId % CAR_COLORS.length],
          direction: entryLane.direction,
          distanceAlongRoad: 2,
          speedMs: maxSpeedMs * 0.55,
          maxSpeedMs: kind === 'bus' ? Math.min(maxSpeedMs, 10.5) : maxSpeedMs,
          x: sample.x,
          z: sample.z,
          heading: sample.heading,
          braking: false,
          blinker: 'none',
          isEmergency: false,
          emergencyKind: null,
          sirenPhase: 0,
        });
        spawned++;
      }
      assignSingleHeroExoticCar(this.cars);
    }
  }

  private advanceNetworkTram(
    pos: NetworkTramPosition,
    deltaMeters: number
  ): { position: NetworkTramPosition; hitDeadEnd: boolean } {
    if (deltaMeters <= 0) {
      return { position: pos, hitDeadEnd: false };
    }
    const nextPos = this.network.advanceAlongPath(pos, deltaMeters);
    const edge = this.network.getEdge(nextPos.edgeId);
    if (!edge) {
      return { position: nextPos, hitDeadEnd: true };
    }
    const hasAhead =
      (nextPos.aheadEdges && nextPos.aheadEdges.length > 0) ||
      this.network.getNextDirectedEdge(nextPos.edgeId, nextPos.forward) !== null;
    if (!hasAhead && nextPos.offsetOnEdge >= edge.length - 1e-6) {
      return {
        position: {
          ...nextPos,
          offsetOnEdge: Math.max(0, edge.length - 0.5),
          aheadEdges: [],
        },
        hitDeadEnd: true,
      };
    }
    return { position: nextPos, hitDeadEnd: false };
  }
}
