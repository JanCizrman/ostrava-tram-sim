import type { TimeOfDay } from './lightingPresets.ts';
import type { StopPoint, Vec2 } from './trackGraph.ts';
import type { NetworkTramPosition, TrackNetwork } from './trackNetwork.ts';
import type { ArticulatedPose } from './tramPhysics.ts';
import type {
  RoadLightAspect,
  RoadLike,
  RoadSignalApproach,
  TrafficSignalManager,
} from './trafficSignals.ts';
import {
  HERO_EXOTIC_AI_LIMIT,
  HERO_EXOTIC_MIN_SEPARATION_METERS,
  assignHeroExoticCars,
} from './vehicleModelsMath.ts';

export type AiCarKind = 'sedan' | 'hatchback' | 'van' | 'bus';
export type AiTramModelId = 't3_solo' | 'vario_lf' | 'stadler_nova';
export type AiBlinkerState = 'none' | 'left' | 'right';
export type EmergencyVehicleKind = 'ambulance' | 'police';
export type DriverProfile = 'calm' | 'normal' | 'brisk';
export type TrafficDensityMode = 'auto' | 'low' | 'normal' | 'rush';

export interface DriverProfileSpec {
  readonly speedFactor: number;
  readonly headwaySec: number;
  readonly minGapMeters: number;
  readonly maxAccel: number;
  readonly comfortableDecel: number;
  readonly reactionDelaySec: number;
}

export const DRIVER_PROFILE_SPECS: Record<DriverProfile, DriverProfileSpec> = {
  calm: {
    speedFactor: 0.89,
    headwaySec: 1.75,
    minGapMeters: 3.6,
    maxAccel: 1.9,
    comfortableDecel: 2.9,
    reactionDelaySec: 0.55,
  },
  normal: {
    speedFactor: 1.0,
    headwaySec: 1.45,
    minGapMeters: 3.0,
    maxAccel: 2.3,
    comfortableDecel: 3.3,
    reactionDelaySec: 0.3,
  },
  brisk: {
    speedFactor: 1.07,
    headwaySec: 1.22,
    minGapMeters: 2.6,
    maxAccel: 2.75,
    comfortableDecel: 3.8,
    reactionDelaySec: 0.14,
  },
};

export interface CrossingPedestrianLike {
  readonly x: number;
  readonly z: number;
  readonly state?: string;
  readonly active?: boolean;
}

export interface AiTrafficStatsSnapshot {
  readonly activeAI: number;
  readonly targetAI: number;
  readonly densityMode: TrafficDensityMode;
  readonly waitingRed: number;
  readonly antiGridlockHolds: number;
  readonly yieldingPedestrians: number;
}

export const BRAKE_LIGHT_DECEL_THRESHOLD = 0.65;
export const STOP_LINE_MARGIN_METERS = 1.1;
export const ANTI_GRIDLOCK_RESERVE_METERS = 3.0;
export const DEADLOCK_TIMEOUT_SEC = 8.5;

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
  driverProfile?: DriverProfile;
  plannedNextLaneId?: string | null;
  postTurnBlinker?: AiBlinkerState;
  postTurnBlinkerDistMeters?: number;
  stuckTimerSec?: number;
  deadlockBypassTimerSec?: number;
  greenReactionTimerSec?: number;
  bellYieldTimerSec?: number;
  waitingRed?: boolean;
  antiGridlockHold?: boolean;
  yieldingPedestrian?: boolean;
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

const EMPTY_LANE_IDS: readonly string[] = [];

export function assignDriverProfile(
  carId: number,
  kind: AiCarKind,
  isHeroExotic = false,
  isEmergency = false
): DriverProfile {
  if (isHeroExotic || isEmergency) {
    return 'brisk';
  }
  const bucket = Math.abs(carId * 37 + 11) % 4;
  if (kind === 'bus') {
    return bucket === 0 ? 'normal' : 'calm';
  }
  if (bucket === 0) return 'calm';
  if (bucket === 3) return 'brisk';
  return 'normal';
}

export function shouldStopForTrafficLight(
  aspect: RoadLightAspect,
  distToStopLineMeters: number,
  speedMs: number,
  comfortableDecel = 3.6
): boolean {
  if (distToStopLineMeters < -0.4 || distToStopLineMeters > 38) {
    return false;
  }
  if (aspect === 'red' || aspect === 'red_amber') {
    return true;
  }
  if (aspect === 'amber') {
    const v = Math.max(0, speedMs);
    const decel = Math.max(1.5, comfortableDecel);
    const stoppingDist = (v * v) / (2 * decel) + v * 0.35;
    return distToStopLineMeters >= stoppingDist * 0.85;
  }
  return false;
}

export function computeStopLineBrakingSpeed(
  distToStopLineMeters: number,
  comfortableDecel = 3.3,
  marginMeters = STOP_LINE_MARGIN_METERS
): number {
  const effectiveDist = distToStopLineMeters - marginMeters;
  if (effectiveDist <= 0.15) {
    return 0;
  }
  const decel = Math.max(1.5, comfortableDecel);
  return Math.sqrt(Math.max(0, 2 * decel * effectiveDist));
}

export function hasClearIntersectionExit(
  exitOccupancyMeters: number | null,
  vehicleLengthMeters: number,
  reserveMeters = ANTI_GRIDLOCK_RESERVE_METERS
): boolean {
  if (exitOccupancyMeters === null) {
    return true;
  }
  return exitOccupancyMeters >= vehicleLengthMeters + reserveMeters;
}

/**
 * Classifies turn direction using project coordinate convention where
 * forward = (tx, tz) and right = (-tz, tx).
 */
export function classifyTurnDirection(
  endTx: number,
  endTz: number,
  nextTx: number,
  nextTz: number
): AiBlinkerState {
  const forwardDot = endTx * nextTx + endTz * nextTz;
  const rightDot = -endTz * nextTx + endTx * nextTz;
  if (Math.abs(rightDot) >= 0.28 || forwardDot < 0.94) {
    return rightDot > 0 ? 'right' : 'left';
  }
  return 'none';
}

export function shouldYieldForLeftTurn(
  turnDir: AiBlinkerState,
  distToTurnMeters: number,
  oncomingCarDistMeters: number | null,
  oncomingTramDistMeters: number | null
): boolean {
  if (turnDir !== 'left' || distToTurnMeters > 12) {
    return false;
  }
  if (oncomingTramDistMeters !== null && oncomingTramDistMeters <= 45) {
    return true;
  }
  if (oncomingCarDistMeters !== null && oncomingCarDistMeters <= 36) {
    return true;
  }
  return false;
}

export function computeCurvatureTargetSpeed(
  turnAngleRad: number,
  distanceToCurveMeters: number,
  maxSpeedMs: number
): number {
  const absAngle = Math.abs(turnAngleRad);
  if (absAngle < 0.18) {
    return maxSpeedMs;
  }
  let curveSpeed: number;
  if (absAngle >= 1.35) {
    curveSpeed = 4.8; // ~17.3 km/h for sharp 80–90° turns
  } else if (absAngle >= 0.85) {
    const t = (absAngle - 0.85) / (1.35 - 0.85);
    curveSpeed = 7.0 + (4.8 - 7.0) * t;
  } else if (absAngle >= 0.45) {
    const t = (absAngle - 0.45) / (0.85 - 0.45);
    curveSpeed = 9.8 + (7.0 - 9.8) * t;
  } else {
    const t = (absAngle - 0.18) / (0.45 - 0.18);
    curveSpeed = maxSpeedMs + (Math.min(maxSpeedMs, 9.8) - maxSpeedMs) * t;
  }
  const approachDist = Math.max(0, distanceToCurveMeters - 3.0);
  const approachSpeed = Math.sqrt(curveSpeed * curveSpeed + 2 * 2.2 * approachDist);
  return Math.min(maxSpeedMs, Math.max(curveSpeed, approachSpeed));
}

function wrapAngleRad(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function smoothVehicleHeading(
  currentHeading: number,
  targetHeading: number,
  speedMs: number,
  wheelbaseMeters: number,
  dt: number
): number {
  const clampedDt = Math.max(0, Math.min(0.25, dt));
  if (clampedDt <= 0) {
    return currentHeading;
  }
  const delta = wrapAngleRad(targetHeading - currentHeading);
  if (Math.abs(delta) < 1e-4) {
    return targetHeading;
  }
  const maxYawRate = Math.max(
    0.85,
    (Math.max(1.2, speedMs) / Math.max(2.0, wheelbaseMeters)) * 1.45
  );
  const maxStep = maxYawRate * clampedDt;
  const smoothFactor = 1 - Math.exp(-clampedDt * (4.5 + Math.max(0, speedMs) * 0.45));
  let step = delta * smoothFactor;
  if (step > maxStep) step = maxStep;
  else if (step < -maxStep) step = -maxStep;
  return wrapAngleRad(currentHeading + step);
}

export function computePedestrianYieldDistance(
  carX: number,
  carZ: number,
  fwdX: number,
  fwdZ: number,
  carHalfW: number,
  carHalfL: number,
  pedestrians: readonly CrossingPedestrianLike[]
): number | null {
  const latThreshold = carHalfW + 1.8;
  const rightX = -fwdZ;
  const rightZ = fwdX;
  let bestDist: number | null = null;
  for (let i = 0; i < pedestrians.length; i++) {
    const ped = pedestrians[i];
    if (ped.active === false) continue;
    const st = ped.state;
    if (st !== undefined) {
      if (
        st === 'boarded' ||
        st === 'waiting' ||
        st === 'crossing_wait' ||
        st === 'missed_stopped' ||
        st === 'boarding'
      ) {
        continue;
      }
    }
    const dx = ped.x - carX;
    const dz = ped.z - carZ;
    const alongFromFront = dx * fwdX + dz * fwdZ - carHalfL;
    if (alongFromFront < -0.5 || alongFromFront > 24) continue;
    const lat = Math.abs(dx * rightX + dz * rightZ);
    if (lat <= latThreshold) {
      const clamped = Math.max(0, alongFromFront);
      if (bestDist === null || clamped < bestDist) {
        bestDist = clamped;
      }
    }
  }
  return bestDist;
}

export function evaluateDeadlockRelease(
  carId: number,
  stuckTimerSec: number,
  blockingCarId: number | null,
  blockingCarStuckSec: number,
  timeoutSec = DEADLOCK_TIMEOUT_SEC
): boolean {
  if (stuckTimerSec < timeoutSec) {
    return false;
  }
  if (blockingCarId !== null) {
    return blockingCarStuckSec >= 4.0 && carId < blockingCarId;
  }
  return stuckTimerSec >= timeoutSec + 1.0;
}

export function computeEffectiveTargetCarCount(
  poolSize: number,
  densityMode: TrafficDensityMode,
  timeOfDay: TimeOfDay,
  dayProgress01?: number | null
): number {
  if (poolSize <= 0) return 0;
  let factor: number;
  if (densityMode === 'rush') {
    factor = 1.0;
  } else if (densityMode === 'normal') {
    factor = 0.78;
  } else if (densityMode === 'low') {
    factor = 0.35;
  } else if (dayProgress01 !== undefined && dayProgress01 !== null && Number.isFinite(dayProgress01)) {
    const hour = (((dayProgress01 * 24 + 12) % 24) + 24) % 24;
    if ((hour >= 7 && hour < 9.5) || (hour >= 15 && hour < 18)) {
      factor = 0.98;
    } else if (hour >= 9.5 && hour < 15) {
      factor = 0.89;
    } else if ((hour >= 5.5 && hour < 7) || (hour >= 18 && hour < 21.5)) {
      factor = 0.65;
    } else {
      factor = 0.36;
    }
  } else if (timeOfDay === 'day') {
    factor = 0.93;
  } else if (timeOfDay === 'dusk') {
    factor = 0.65;
  } else {
    factor = 0.36;
  }
  const minCount = Math.min(poolSize, 4);
  return Math.max(minCount, Math.min(poolSize, Math.round(poolSize * factor)));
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

function packCellKey(cx: number, cz: number): number {
  return ((cx + 32768) << 16) | ((cz + 32768) & 0xffff);
}

class TrackSpatialIndex {
  private readonly cells = new Map<number, IndexedTrackSeg[]>();
  private visitedStamp: Int32Array;
  private queryStamp = 0;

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
            const key = packCellKey(cx, cz);
            const list = this.cells.get(key);
            if (list) list.push(seg);
            else this.cells.set(key, [seg]);
          }
        }
      }
    }
    this.visitedStamp = new Int32Array(Math.max(1, segId));
  }

  private nextStamp(): number {
    this.queryStamp++;
    if (this.queryStamp >= 0x7fffffff) {
      this.visitedStamp.fill(0);
      this.queryStamp = 1;
    }
    return this.queryStamp;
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
    const stamp = this.nextStamp();
    const visited = this.visitedStamp;

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.cells.get(packCellKey(cx, cz));
        if (!list) continue;
        for (let s = 0; s < list.length; s++) {
          const seg = list[s];
          if (visited[seg.id] === stamp) continue;
          visited[seg.id] = stamp;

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
    const stamp = this.nextStamp();
    const visited = this.visitedStamp;

    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const list = this.cells.get(packCellKey(cx, cz));
        if (!list) continue;
        for (let s = 0; s < list.length; s++) {
          const seg = list[s];
          if (visited[seg.id] === stamp) continue;
          visited[seg.id] = stamp;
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

interface LaneSampleMutable {
  x: number;
  z: number;
  tx: number;
  tz: number;
  heading: number;
}

function sampleLaneInto(lane: DrivableLane, distance: number, out: LaneSampleMutable): LaneSampleMutable {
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

  out.x = x;
  out.z = z;
  out.tx = tx;
  out.tz = tz;
  out.heading = Math.atan2(tx, tz);
  return out;
}

function sampleLane(
  lane: DrivableLane,
  distance: number
): { x: number; z: number; tx: number; tz: number; heading: number } {
  const out: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  return sampleLaneInto(lane, distance, out);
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
  private readonly basePoolCarCount: number;
  private effectiveTargetCarCount: number;
  private densityMode: TrafficDensityMode = 'auto';
  private currentTimeOfDay: TimeOfDay = 'day';
  private currentDayProgress01: number | null = null;
  private nextCarId = 1;

  // Reusable hot-path scratch buffers (zero per-frame allocations in step())
  private readonly playerHullScratch: { x: number; z: number }[] = [
    { x: 0, z: 0 },
    { x: 0, z: 0 },
    { x: 0, z: 0 },
    { x: 0, z: 0 },
    { x: 0, z: 0 },
  ];
  private readonly allTramHullScratch: { x: number; z: number }[] = [];
  private allTramHullCount = 0;
  private readonly despawnCarIdsScratch = new Set<number>();
  private readonly nearbyRoadSignalsScratch: RoadSignalApproach[] = [];
  private readonly candidateLanesScratch: DrivableLane[] = [];
  private readonly wellSeparatedLanesScratch: DrivableLane[] = [];
  private readonly otherHeroScratch: AiCarState[] = [];
  private readonly bellRepliesScratch: AiTramState[] = [];
  private readonly laneSampleScratch: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  private readonly prevEndSampleScratch: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  private readonly nextStartSampleScratch: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  private readonly lookaheadSampleAScratch: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  private readonly lookaheadSampleBScratch: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  private readonly lookaheadSampleCScratch: LaneSampleMutable = { x: 0, z: 0, tx: 0, tz: 0, heading: 0 };
  private readonly trafficStatsScratch = {
    activeAI: 0,
    targetAI: 0,
    densityMode: 'auto' as TrafficDensityMode,
    waitingRed: 0,
    antiGridlockHolds: 0,
    yieldingPedestrians: 0,
  };
  private readonly spawnKindsScratch: readonly AiCarKind[] = [
    'sedan',
    'hatchback',
    'sedan',
    'van',
    'bus',
    'hatchback',
  ];

  private fillTramCheckPoints(pose: ArticulatedPose, out: { x: number; z: number }[], offset: number): void {
    const fSin = Math.sin(pose.frontSection.heading);
    const fCos = Math.cos(pose.frontSection.heading);
    const rSin = Math.sin(pose.rearSection.heading);
    const rCos = Math.cos(pose.rearSection.heading);
    while (out.length < offset + 5) {
      out.push({ x: 0, z: 0 });
    }
    out[offset].x = pose.frontSection.x + fSin * 5.2;
    out[offset].z = pose.frontSection.z + fCos * 5.2;
    out[offset + 1].x = pose.frontSection.x;
    out[offset + 1].z = pose.frontSection.z;
    out[offset + 2].x = pose.joint.x;
    out[offset + 2].z = pose.joint.z;
    out[offset + 3].x = pose.rearSection.x;
    out[offset + 3].z = pose.rearSection.z;
    out[offset + 4].x = pose.rearSection.x - rSin * 5.2;
    out[offset + 4].z = pose.rearSection.z - rCos * 5.2;
  }

  constructor(
    network: TrackNetwork,
    initialRoads: readonly RoadLike[],
    playerFocus: Vec2,
    options: { targetCarCount?: number; targetTramCount?: number; stops?: readonly StopPoint[] } = {}
  ) {
    this.network = network;
    this.trackIndex = new TrackSpatialIndex(network);
    this.targetCarCount = options.targetCarCount ?? 26;
    this.basePoolCarCount = this.targetCarCount;
    this.effectiveTargetCarCount = this.targetCarCount;
    this.trafficStatsScratch.targetAI = this.effectiveTargetCarCount;
    this.stops = options.stops ?? [];
    const targetTramCount = options.targetTramCount ?? 4;

    this.setActiveRoads(initialRoads, playerFocus);
    this.spawnInitialTrams(playerFocus, targetTramCount);
  }

  private recomputeEffectiveTargetCarCount(): void {
    this.effectiveTargetCarCount = computeEffectiveTargetCarCount(
      this.basePoolCarCount,
      this.densityMode,
      this.currentTimeOfDay,
      this.currentDayProgress01
    );
    this.trafficStatsScratch.targetAI = this.effectiveTargetCarCount;
    this.trafficStatsScratch.densityMode = this.densityMode;
  }

  setDensityMode(mode: TrafficDensityMode): void {
    this.densityMode = mode;
    this.recomputeEffectiveTargetCarCount();
  }

  getDensityMode(): TrafficDensityMode {
    return this.densityMode;
  }

  setTimeContext(timeOfDay: TimeOfDay, dayProgress01: number | null = null): void {
    this.currentTimeOfDay = timeOfDay;
    this.currentDayProgress01 = dayProgress01;
    this.recomputeEffectiveTargetCarCount();
  }

  getTrafficStats(): AiTrafficStatsSnapshot {
    this.trafficStatsScratch.activeAI = this.cars.length;
    this.trafficStatsScratch.targetAI = this.effectiveTargetCarCount;
    this.trafficStatsScratch.densityMode = this.densityMode;
    return this.trafficStatsScratch;
  }

  setStops(stops: readonly StopPoint[]): void {
    this.stops = stops;
  }

  notifyPlayerBell(playerPos: Vec2, maxRadiusMeters = 35, playerHeading?: number): number {
    let triggered = 0;
    for (let i = 0; i < this.trams.length; i++) {
      const tram = this.trams[i];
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
    const carRadius = Math.min(maxRadiusMeters, 28);
    const carRadiusSq = carRadius * carRadius;
    const hasHeading = playerHeading !== undefined && Number.isFinite(playerHeading);
    const fSin = hasHeading ? Math.sin(playerHeading) : 0;
    const fCos = hasHeading ? Math.cos(playerHeading) : 0;
    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      if (car.isEmergency) continue;
      const dx = car.x - playerPos.x;
      const dz = car.z - playerPos.z;
      if (dx * dx + dz * dz > carRadiusSq) continue;
      if (hasHeading) {
        const along = dx * fSin + dz * fCos;
        if (along < -8) continue;
      }
      car.bellYieldTimerSec = 2.8;
    }
    return triggered;
  }

  consumeAiTramBellReplies(): AiTramState[] {
    const replies = this.bellRepliesScratch;
    replies.length = 0;
    for (let i = 0; i < this.trams.length; i++) {
      const tram = this.trams[i];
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

      const carId = this.nextCarId++;
      this.cars.push({
        id: carId,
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
        driverProfile: assignDriverProfile(carId, kind, false, isEmergency),
        plannedNextLaneId: null,
        postTurnBlinker: 'none',
        postTurnBlinkerDistMeters: 0,
        stuckTimerSec: 0,
        deadlockBypassTimerSec: 0,
        greenReactionTimerSec: 0,
        bellYieldTimerSec: 0,
        waitingRed: false,
        antiGridlockHold: false,
        yieldingPedestrian: false,
      });
    }
    assignHeroExoticCars(this.cars, HERO_EXOTIC_AI_LIMIT, HERO_EXOTIC_MIN_SEPARATION_METERS);
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      if (c.isHeroExotic) {
        c.driverProfile = assignDriverProfile(c.id, c.kind, true, Boolean(c.isEmergency));
      }
    }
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
    minClearanceAtStart = 18,
    separationFromCars?: readonly AiCarState[]
  ): DrivableLane | null {
    const candidates = this.candidateLanesScratch;
    candidates.length = 0;
    for (let i = 0; i < this.drivableLanes.length; i++) {
      const lane = this.drivableLanes[i];
      if (excludeLaneId && lane.laneId === excludeLaneId) continue;
      if (isWide && !lane.allowsWideVehicles) continue;
      if (lane.totalLength < 16) continue;
      const start = lane.points[0];
      const d = Math.hypot(start.x - playerPos.x, start.z - playerPos.z);
      if (d < 95 || d > 480) continue;
      let blockedAtStart = false;
      for (let j = 0; j < this.cars.length; j++) {
        const other = this.cars[j];
        if (other.laneId === lane.laneId && other.distanceAlongRoad < minClearanceAtStart) {
          blockedAtStart = true;
          break;
        }
      }
      if (!blockedAtStart) {
        candidates.push(lane);
      }
    }
    if (candidates.length === 0) return null;

    if (separationFromCars && separationFromCars.length > 0) {
      const wellSeparated = this.wellSeparatedLanesScratch;
      wellSeparated.length = 0;
      for (let i = 0; i < candidates.length; i++) {
        const lane = candidates[i];
        const start = lane.points[0];
        let ok = true;
        for (let j = 0; j < separationFromCars.length; j++) {
          const other = separationFromCars[j];
          if (
            other.roadId === lane.roadId ||
            Math.hypot(start.x - other.x, start.z - other.z) < HERO_EXOTIC_MIN_SEPARATION_METERS
          ) {
            ok = false;
            break;
          }
        }
        if (ok) wellSeparated.push(lane);
      }
      if (wellSeparated.length > 0) {
        return wellSeparated[Math.abs(seed) % wellSeparated.length];
      }
      // Fallback: pick the candidate farthest from other hero cars
      let farthest = candidates[0];
      let bestMinDist = -1;
      for (let i = 0; i < candidates.length; i++) {
        const lane = candidates[i];
        const start = lane.points[0];
        let minDist = Infinity;
        for (let j = 0; j < separationFromCars.length; j++) {
          const other = separationFromCars[j];
          const dist = Math.hypot(start.x - other.x, start.z - other.z);
          if (dist < minDist) minDist = dist;
        }
        if (minDist > bestMinDist) {
          bestMinDist = minDist;
          farthest = lane;
        }
      }
      return farthest;
    }

    return candidates[Math.abs(seed) % candidates.length];
  }

  private getOtherHeroCars(excludeCarId: number): AiCarState[] {
    const out = this.otherHeroScratch;
    out.length = 0;
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      if (c.isHeroExotic && c.id !== excludeCarId) {
        out.push(c);
      }
    }
    return out;
  }

  private tryRespawnCarOffCamera(car: AiCarState, playerPos: Vec2, seed: number): boolean {
    const isWide = car.kind === 'bus' || car.kind === 'van';
    const otherHeroes = car.isHeroExotic ? this.getOtherHeroCars(car.id) : undefined;
    const lane = this.findOffCameraEntryLane(playerPos, isWide, car.laneId, seed, 18, otherHeroes);
    if (!lane) return false;
    car.roadId = lane.roadId;
    car.laneId = lane.laneId;
    car.direction = lane.direction;
    car.distanceAlongRoad = 2;
    car.speedMs = car.maxSpeedMs * 0.5;
    car.plannedNextLaneId = null;
    car.postTurnBlinker = 'none';
    car.postTurnBlinkerDistMeters = 0;
    car.stuckTimerSec = 0;
    car.deadlockBypassTimerSec = 0;
    car.greenReactionTimerSec = 0;
    car.bellYieldTimerSec = 0;
    const sample = sampleLaneInto(lane, car.distanceAlongRoad, this.laneSampleScratch);
    car.x = sample.x;
    car.z = sample.z;
    car.heading = sample.heading;
    return true;
  }

  private relocateCarNearPlayer(car: AiCarState, playerPos: Vec2, seed: number): void {
    const isWide = car.kind === 'bus' || car.kind === 'van';
    const candidates = this.candidateLanesScratch;
    candidates.length = 0;
    for (let i = 0; i < this.drivableLanes.length; i++) {
      const lane = this.drivableLanes[i];
      if (isWide && !lane.allowsWideVehicles) continue;
      const d = Math.hypot(lane.midX - playerPos.x, lane.midZ - playerPos.z);
      if (d >= 110 && d <= 480) {
        candidates.push(lane);
      }
    }
    if (candidates.length === 0) {
      for (let i = 0; i < this.drivableLanes.length; i++) {
        const lane = this.drivableLanes[i];
        if (!isWide || lane.allowsWideVehicles) {
          candidates.push(lane);
        }
      }
    }
    if (candidates.length === 0) return;

    let lane: DrivableLane;
    if (car.isHeroExotic) {
      const otherHeroes = this.getOtherHeroCars(car.id);
      if (otherHeroes.length > 0) {
        const separated = this.wellSeparatedLanesScratch;
        separated.length = 0;
        for (let i = 0; i < candidates.length; i++) {
          const cand = candidates[i];
          let ok = true;
          for (let j = 0; j < otherHeroes.length; j++) {
            const other = otherHeroes[j];
            if (
              other.roadId === cand.roadId ||
              Math.hypot(cand.midX - other.x, cand.midZ - other.z) < HERO_EXOTIC_MIN_SEPARATION_METERS
            ) {
              ok = false;
              break;
            }
          }
          if (ok) separated.push(cand);
        }
        if (separated.length > 0) {
          lane = separated[Math.abs(seed) % separated.length];
        } else {
          lane = candidates[0];
          let bestMinDist = -1;
          for (let i = 0; i < candidates.length; i++) {
            const cand = candidates[i];
            let minDist = Infinity;
            for (let j = 0; j < otherHeroes.length; j++) {
              const other = otherHeroes[j];
              const dist = Math.hypot(cand.midX - other.x, cand.midZ - other.z);
              if (dist < minDist) minDist = dist;
            }
            if (minDist > bestMinDist) {
              bestMinDist = minDist;
              lane = cand;
            }
          }
        }
      } else {
        lane = candidates[Math.abs(seed) % candidates.length];
      }
    } else {
      lane = candidates[Math.abs(seed) % candidates.length];
    }

    car.roadId = lane.roadId;
    car.laneId = lane.laneId;
    car.direction = lane.direction;
    car.distanceAlongRoad = Math.min(2, lane.totalLength * 0.15);
    car.speedMs = 6.0;
    car.plannedNextLaneId = null;
    car.postTurnBlinker = 'none';
    car.postTurnBlinkerDistMeters = 0;
    car.stuckTimerSec = 0;
    car.deadlockBypassTimerSec = 0;
    car.greenReactionTimerSec = 0;
    car.bellYieldTimerSec = 0;
    const sample = sampleLaneInto(lane, car.distanceAlongRoad, this.laneSampleScratch);
    car.x = sample.x;
    car.z = sample.z;
    car.heading = sample.heading;
  }

  private pickNextLaneForCar(car: AiCarState, lane: DrivableLane): DrivableLane | null {
    const nextIds = this.laneTransitions.get(lane.laneId) ?? EMPTY_LANE_IDS;
    if (nextIds.length === 0) {
      return null;
    }
    const isWide = car.kind === 'bus' || car.kind === 'van';
    // Prefer already planned lane if still valid
    if (car.plannedNextLaneId) {
      for (let i = 0; i < nextIds.length; i++) {
        if (nextIds[i] === car.plannedNextLaneId) {
          const existing = this.lanesById.get(car.plannedNextLaneId);
          if (existing && (!isWide || existing.allowsWideVehicles)) {
            return existing;
          }
          break;
        }
      }
    }
    // Deterministic selection across valid continuations
    const startIdx = Math.abs(car.id * 7 + lane.roadId) % nextIds.length;
    for (let k = 0; k < nextIds.length; k++) {
      const candId = nextIds[(startIdx + k) % nextIds.length];
      const cand = this.lanesById.get(candId);
      if (!cand) continue;
      if (isWide && !cand.allowsWideVehicles) continue;
      return cand;
    }
    return null;
  }

  step(
    dt: number,
    playerPose: ArticulatedPose,
    signalManager: TrafficSignalManager,
    pedestrians?: readonly CrossingPedestrianLike[]
  ): void {
    const clampedDt = Math.max(0, Math.min(0.15, dt));
    if (clampedDt <= 0) return;

    this.fillTramCheckPoints(playerPose, this.playerHullScratch, 0);
    const playerPts = this.playerHullScratch;
    let hullOffset = 0;
    this.fillTramCheckPoints(playerPose, this.allTramHullScratch, hullOffset);
    hullOffset += 5;
    for (let t = 0; t < this.trams.length; t++) {
      this.fillTramCheckPoints(this.trams[t].pose, this.allTramHullScratch, hullOffset);
      hullOffset += 5;
    }
    this.allTramHullCount = hullOffset;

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

    // 2. Step AI Cars (zero-allocation hot path)
    const nearbyRoadSignals = this.nearbyRoadSignalsScratch;
    if (typeof signalManager.fillRoadApproachesNear === 'function') {
      signalManager.fillRoadApproachesNear(
        playerPose.joint.x,
        playerPose.joint.z,
        650,
        nearbyRoadSignals
      );
    } else {
      nearbyRoadSignals.length = 0;
      const fetched = signalManager.getRoadApproachesNear(
        playerPose.joint.x,
        playerPose.joint.z,
        650
      );
      for (let s = 0; s < fetched.length; s++) {
        nearbyRoadSignals.push(fetched[s]);
      }
    }

    const despawnCarIds = this.despawnCarIdsScratch;
    despawnCarIds.clear();

    let waitingRedCount = 0;
    let antiGridlockHoldCount = 0;
    let yieldingPedestrianCount = 0;
    let densityRetiredThisStep = 0;

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      const distToPlayer = Math.hypot(car.x - playerPose.joint.x, car.z - playerPose.joint.z);

      // Smooth off-camera density retirement when scaling down (e.g. night/low)
      if (
        this.cars.length - despawnCarIds.size > this.effectiveTargetCarCount &&
        densityRetiredThisStep < 3 &&
        !car.isHeroExotic &&
        !car.isEmergency &&
        distToPlayer > 220
      ) {
        despawnCarIds.add(car.id);
        densityRetiredThisStep++;
        continue;
      }

      let lane = this.lanesById.get(car.laneId);
      if (!lane || distToPlayer > 680) {
        this.relocateCarNearPlayer(car, playerPose.joint, i * 17 + Math.floor(car.x));
        lane = this.lanesById.get(car.laneId);
        if (!lane) continue;
      }

      const profileKey: DriverProfile =
        car.driverProfile ??
        assignDriverProfile(car.id, car.kind, Boolean(car.isHeroExotic), Boolean(car.isEmergency));
      car.driverProfile = profileKey;
      const profile = DRIVER_PROFILE_SPECS[profileKey];
      const effectiveMaxSpeedMs = car.isEmergency
        ? car.maxSpeedMs
        : Math.max(4.5, car.maxSpeedMs * profile.speedFactor);

      const sample = sampleLaneInto(lane, car.distanceAlongRoad, this.laneSampleScratch);
      const fwdX = sample.tx;
      const fwdZ = sample.tz;
      const rightX = -fwdZ;
      const rightZ = fwdX;
      const carSpec = AI_VEHICLE_SPECS[car.kind];
      const carHalfW = carSpec.width * 0.5;
      const carHalfL = carSpec.length * 0.5;
      const distToLaneEnd = Math.max(0, lane.totalLength - car.distanceAlongRoad);

      // Planned next lane & turn classification (cached per car near intersection)
      let plannedNextLane: DrivableLane | null = null;
      let plannedTurn: AiBlinkerState = 'none';
      if (distToLaneEnd <= 40) {
        plannedNextLane = this.pickNextLaneForCar(car, lane);
        car.plannedNextLaneId = plannedNextLane ? plannedNextLane.laneId : null;
        if (plannedNextLane) {
          const prevEnd = sampleLaneInto(lane, lane.totalLength, this.prevEndSampleScratch);
          const nextStart = sampleLaneInto(plannedNextLane, 0.5, this.nextStartSampleScratch);
          plannedTurn = classifyTurnDirection(prevEnd.tx, prevEnd.tz, nextStart.tx, nextStart.tz);
        }
      } else {
        car.plannedNextLaneId = null;
      }

      // Curvature look-ahead (~8–34 m ahead, spanning into plannedNextLane)
      let curvatureTargetSpeedMs = effectiveMaxSpeedMs;
      let maxLookAngle = 0;
      let minLookDist = 34;
      const sampleA = this.lookaheadSampleAScratch;
      const sampleB = this.lookaheadSampleBScratch;
      const sampleC = this.lookaheadSampleCScratch;
      let prevTx = fwdX;
      let prevTz = fwdZ;
      const laSteps0 = 8;
      const laSteps1 = 16;
      const laSteps2 = 24;
      const laSteps3 = 34;
      for (let sIdx = 0; sIdx < 4; sIdx++) {
        const ahead = sIdx === 0 ? laSteps0 : sIdx === 1 ? laSteps1 : sIdx === 2 ? laSteps2 : laSteps3;
        const targetDist = car.distanceAlongRoad + ahead;
        let laSample: LaneSampleMutable;
        if (targetDist <= lane.totalLength) {
          laSample = sampleLaneInto(lane, targetDist, sIdx % 2 === 0 ? sampleA : sampleB);
        } else if (plannedNextLane) {
          const overflow = targetDist - lane.totalLength;
          laSample = sampleLaneInto(
            plannedNextLane,
            Math.min(plannedNextLane.totalLength, overflow),
            sampleC
          );
        } else {
          break;
        }
        const dot = Math.max(-1, Math.min(1, prevTx * laSample.tx + prevTz * laSample.tz));
        const stepAngle = Math.acos(dot);
        if (stepAngle > maxLookAngle) {
          maxLookAngle = stepAngle;
          minLookDist = ahead;
        }
        prevTx = laSample.tx;
        prevTz = laSample.tz;
      }
      // Also account for total turn angle across the full look-ahead horizon
      const totalDot = Math.max(
        -1,
        Math.min(1, fwdX * prevTx + fwdZ * prevTz)
      );
      const totalTurnAngle = Math.acos(totalDot);
      if (totalTurnAngle > maxLookAngle) {
        maxLookAngle = totalTurnAngle;
        minLookDist = Math.min(minLookDist, Math.max(2, distToLaneEnd));
      }
      if (maxLookAngle >= 0.18) {
        curvatureTargetSpeedMs = computeCurvatureTargetSpeed(
          maxLookAngle,
          minLookDist,
          effectiveMaxSpeedMs
        );
      }

      // 1. Stop-line traffic light check (red / red_amber / dilemma-zone amber)
      let redLightDist: number | null = null;
      let waitingRed = false;
      for (let s = 0; s < nearbyRoadSignals.length; s++) {
        const sig = nearbyRoadSignals[s];
        const aspect = signalManager.getRoadAspectForIntersection(sig.intersectionId);
        if (aspect === 'green') continue;
        const dirDot = fwdX * sig.travelDirX + fwdZ * sig.travelDirZ;
        if (dirDot < 0.55) continue;
        const dx = sig.x - car.x;
        const dz = sig.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * rightX + dz * rightZ);
        if (along >= 0 && along <= 38 && lat <= 5.2) {
          const distToStopLine = along - carHalfL;
          if (
            !car.isEmergency &&
            shouldStopForTrafficLight(aspect, distToStopLine, car.speedMs, profile.comfortableDecel)
          ) {
            redLightDist =
              redLightDist === null ? Math.max(0, distToStopLine) : Math.min(redLightDist, Math.max(0, distToStopLine));
          }
        }
      }

      // 2. Tram clearance & rail crossing check (full 24 m articulated tram hull)
      let tramDist: number | null = null;
      let crossingDist: number | null = null;
      let crossingTramBlocked = false;
      const tramLatMargin = MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS + carHalfW + 0.35;
      for (let h = 0; h < this.allTramHullCount; h++) {
        const pt = this.allTramHullScratch[h];
        const dx = pt.x - car.x;
        const dz = pt.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * rightX + dz * rightZ);
        if (along >= -3 && along <= 30 && lat <= tramLatMargin) {
          const clampedAlong = Math.max(0, along);
          tramDist = tramDist === null ? clampedAlong : Math.min(tramDist, clampedAlong);
        }
      }

      let crossingProbeDist: number | null = null;
      for (let probe = carHalfL; probe <= carHalfL + 17; probe += 1.5) {
        const px = car.x + fwdX * probe;
        const pz = car.z + fwdZ * probe;
        if (this.trackIndex.minTrackDistance(px, pz, 1.55) <= 1.55) {
          crossingProbeDist = probe;
          let tramNearCrossing = false;
          for (let h = 0; h < this.allTramHullCount; h++) {
            const pt = this.allTramHullScratch[h];
            if ((pt.x - px) ** 2 + (pt.z - pz) ** 2 <= 42 * 42) {
              tramNearCrossing = true;
              break;
            }
          }
          if (tramNearCrossing) {
            crossingDist = Math.max(0, probe - carHalfL);
            crossingTramBlocked = true;
            break;
          }
        }
      }

      // 3. Lead car ahead + oncoming cars for left-turn yield + lane-exit occupancy
      let leadCarDist: number | null = null;
      let leadCarSpeedMs = effectiveMaxSpeedMs;
      let leadCarHalfLen = 2.1;
      let leadCarId: number | null = null;
      let leadCarStuckSec = 0;
      let oncomingCarDist: number | null = null;
      let minDistOnNextLane: number | null = null;
      const checkNextLane = distToLaneEnd <= 14 && plannedNextLane !== null;
      const checkOncoming = plannedTurn === 'left' && distToLaneEnd <= 14;
      const nextLaneId = plannedNextLane ? plannedNextLane.laneId : null;

      for (let j = 0; j < this.cars.length; j++) {
        if (i === j) continue;
        const other = this.cars[j];
        const dx = other.x - car.x;
        const dz = other.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * rightX + dz * rightZ);
        if (along > 0 && along <= 26 && lat <= 2.3) {
          if (leadCarDist === null || along < leadCarDist) {
            leadCarDist = along;
            leadCarSpeedMs = other.speedMs;
            leadCarHalfLen = AI_VEHICLE_SPECS[other.kind].length * 0.5;
            leadCarId = other.id;
            leadCarStuckSec = other.stuckTimerSec ?? 0;
          }
        }
        if (checkNextLane && other.laneId === nextLaneId) {
          if (minDistOnNextLane === null || other.distanceAlongRoad < minDistOnNextLane) {
            minDistOnNextLane = other.distanceAlongRoad;
          }
        }
        if (checkOncoming && along > 0 && along <= 36 && lat <= 7.5) {
          const otherSin = Math.sin(other.heading);
          const otherCos = Math.cos(other.heading);
          if (fwdX * otherSin + fwdZ * otherCos < -0.55) {
            if (oncomingCarDist === null || along < oncomingCarDist) {
              oncomingCarDist = along;
            }
          }
        }
      }

      // 4. Deadlock bypass timer update
      let deadlockBypass = Math.max(0, (car.deadlockBypassTimerSec ?? 0) - clampedDt);
      car.deadlockBypassTimerSec = deadlockBypass;

      // 5. Anti-gridlock: do not enter intersection or rail crossing if exit is blocked
      let antiGridlockHold = false;
      const onRailsNow = this.trackIndex.minTrackDistance(car.x, car.z, 2.4) <= 2.4;
      if (deadlockBypass <= 0 && !onRailsNow) {
        if (checkNextLane && plannedNextLane) {
          if (!hasClearIntersectionExit(minDistOnNextLane, carSpec.length, ANTI_GRIDLOCK_RESERVE_METERS)) {
            antiGridlockHold = true;
          }
        }
        if (!antiGridlockHold && crossingProbeDist !== null && crossingDist === null) {
          // Find where lane clears the tracks beyond crossingProbeDist
          let exitProbe = crossingProbeDist + 3.0;
          while (exitProbe <= crossingProbeDist + 16) {
            const ex = car.x + fwdX * exitProbe;
            const ez = car.z + fwdZ * exitProbe;
            if (this.trackIndex.minTrackDistance(ex, ez, 2.0) > 2.0) {
              break;
            }
            exitProbe += 1.5;
          }
          const exitStartX = car.x + fwdX * exitProbe;
          const exitStartZ = car.z + fwdZ * exitProbe;
          const neededClearance = carSpec.length + ANTI_GRIDLOCK_RESERVE_METERS;
          for (let j = 0; j < this.cars.length; j++) {
            if (i === j) continue;
            const other = this.cars[j];
            const odx = other.x - exitStartX;
            const odz = other.z - exitStartZ;
            const oAlong = odx * fwdX + odz * fwdZ;
            const oLat = Math.abs(odx * rightX + odz * rightZ);
            if (oAlong >= -1.5 && oAlong <= neededClearance && oLat <= 2.35 && other.speedMs < 2.0) {
              antiGridlockHold = true;
              crossingDist = Math.max(0, crossingProbeDist - carHalfL);
              break;
            }
          }
        }
      }

      // 6. Left-turn yielding to oncoming cars & trams
      let leftTurnYield = false;
      if (checkOncoming && deadlockBypass <= 0 && !onRailsNow) {
        let oncomingTramDist: number | null = null;
        const endPt = sampleLaneInto(lane, lane.totalLength, this.prevEndSampleScratch);
        for (let h = 0; h < this.allTramHullCount; h++) {
          const pt = this.allTramHullScratch[h];
          const td = Math.hypot(pt.x - endPt.x, pt.z - endPt.z);
          if (oncomingTramDist === null || td < oncomingTramDist) {
            oncomingTramDist = td;
          }
        }
        leftTurnYield = shouldYieldForLeftTurn(
          plannedTurn,
          distToLaneEnd,
          oncomingCarDist,
          oncomingTramDist
        );
      }

      // 7. Pedestrian yielding (crosswalk / active crossing pedestrians)
      let pedDist: number | null = null;
      let yieldingPedestrian = false;
      if (pedestrians && pedestrians.length > 0 && !onRailsNow) {
        pedDist = computePedestrianYieldDistance(
          car.x,
          car.z,
          fwdX,
          fwdZ,
          carHalfW,
          carHalfL,
          pedestrians
        );
        if (pedDist !== null) {
          yieldingPedestrian = true;
        }
      }

      // 8. Bell yield & IZS yield (cars sitting directly on tram rails clear rails first)
      let bellYieldTimer = Math.max(0, (car.bellYieldTimerSec ?? 0) - clampedDt);
      car.bellYieldTimerSec = bellYieldTimer;
      let yieldForIzs = false;
      if (!car.isEmergency && !onRailsNow) {
        if (bellYieldTimer > 0) {
          yieldForIzs = true;
        } else {
          for (let j = 0; j < this.cars.length; j++) {
            const other = this.cars[j];
            if (!other.isEmergency) continue;
            const d = Math.hypot(other.x - car.x, other.z - car.z);
            if (d <= 28) {
              yieldForIzs = true;
              break;
            }
          }
        }
      }

      // 9. Turn blinkers (~32 m before actual turn, smoothly cleared after aligning in target lane)
      let postDist = car.postTurnBlinkerDistMeters ?? 0;
      if (postDist > 0) {
        const headingDiff = Math.abs(wrapAngleRad(sample.heading - car.heading));
        if (postDist <= 2 && headingDiff < 0.08) {
          car.postTurnBlinker = 'none';
          car.postTurnBlinkerDistMeters = 0;
          postDist = 0;
        }
      }
      if (distToLaneEnd <= 32 && plannedTurn !== 'none') {
        car.blinker = plannedTurn;
      } else if (postDist > 0 && car.postTurnBlinker && car.postTurnBlinker !== 'none') {
        car.blinker = car.postTurnBlinker;
      } else {
        car.blinker = 'none';
      }

      if (car.isEmergency) {
        car.sirenPhase = ((car.sirenPhase ?? 0) + clampedDt * 2.8) % 1000;
      }

      // 10. Combine speed constraints
      let targetSpeed = effectiveMaxSpeedMs;
      targetSpeed = Math.min(targetSpeed, curvatureTargetSpeedMs);

      if (redLightDist !== null) {
        const redSpd = computeStopLineBrakingSpeed(
          redLightDist,
          profile.comfortableDecel,
          STOP_LINE_MARGIN_METERS
        );
        targetSpeed = Math.min(targetSpeed, redSpd);
        waitingRed = true;
      }

      if (pedDist !== null) {
        const pedSpd = computeStopLineBrakingSpeed(pedDist, profile.comfortableDecel + 0.8, 2.8);
        targetSpeed = Math.min(targetSpeed, pedSpd);
      }

      const baseSafetySpeed = computeAiCarTargetSpeed({
        maxSpeedMs: effectiveMaxSpeedMs,
        distanceToRedLightMeters: null,
        distanceToTramMeters: tramDist,
        distanceToLeadCarMeters: leadCarDist,
        distanceToTrackCrossingMeters: crossingDist,
      });
      targetSpeed = Math.min(targetSpeed, baseSafetySpeed);

      if (antiGridlockHold) {
        const holdDist = crossingDist !== null ? crossingDist : distToLaneEnd;
        const holdSpd = computeStopLineBrakingSpeed(
          holdDist,
          profile.comfortableDecel,
          crossingDist !== null ? MIN_CROSSING_STOP_BUFFER_METERS : 1.5
        );
        targetSpeed = Math.min(targetSpeed, holdSpd);
      }

      if (leftTurnYield) {
        const yieldSpd = computeStopLineBrakingSpeed(distToLaneEnd, profile.comfortableDecel, 1.0);
        targetSpeed = Math.min(targetSpeed, yieldSpd);
      }

      if (yieldForIzs) {
        targetSpeed = 0;
      }

      if (deadlockBypass > 0) {
        // Gentle creep while resolving deadlock (still respects trams & pedestrians!)
        targetSpeed = Math.min(targetSpeed, 3.2);
      }

      // Green-light reaction wave (per-driver stagger instead of simultaneous launch)
      const transitionedFromRed = Boolean(car.waitingRed) && !waitingRed;
      let greenTimer = Math.max(0, (car.greenReactionTimerSec ?? 0) - clampedDt);
      if (
        !car.isEmergency &&
        transitionedFromRed &&
        !antiGridlockHold &&
        !yieldingPedestrian &&
        !yieldForIzs &&
        !leftTurnYield &&
        car.speedMs < 0.35
      ) {
        greenTimer = profile.reactionDelaySec + (car.id % 4) * 0.08;
      }
      if (waitingRed || tramDist !== null && tramDist <= 14) {
        greenTimer = 0;
      }
      car.greenReactionTimerSec = greenTimer;
      if (greenTimer > 0 && !car.isEmergency && !onRailsNow) {
        targetSpeed = 0;
      }

      // Longitudinal integration with driver-profile IDM
      const prevSpeed = car.speedMs;
      let nextSpeed: number;
      if (leadCarDist !== null && !yieldForIzs && !yieldingPedestrian && !waitingRed && !antiGridlockHold && !leftTurnYield) {
        const netGap = Math.max(0.3, leadCarDist - carHalfL - leadCarHalfLen);
        const idmAccel = computeIdmAcceleration(
          car.speedMs,
          targetSpeed,
          netGap,
          car.speedMs - leadCarSpeedMs,
          {
            maxAccel: profile.maxAccel,
            comfortableDecel: profile.comfortableDecel,
            minGapMeters: profile.minGapMeters,
            headwaySec: profile.headwaySec,
          }
        );
        nextSpeed = Math.max(0, Math.min(targetSpeed, car.speedMs + idmAccel * clampedDt));
      } else if (targetSpeed > car.speedMs) {
        nextSpeed = Math.min(targetSpeed, car.speedMs + profile.maxAccel * 1.1 * clampedDt);
      } else {
        const decelRate = yieldingPedestrian ? 6.2 : Math.max(4.2, profile.comfortableDecel + 1.8);
        nextSpeed = Math.max(targetSpeed, car.speedMs - decelRate * clampedDt);
      }

      car.speedMs = nextSpeed;
      const appliedAccel = clampedDt > 1e-4 ? (nextSpeed - prevSpeed) / clampedDt : 0;
      const tramBlocked = tramDist !== null && tramDist <= 14;
      const leadBlocked = leadCarDist !== null && leadCarDist <= AI_CAR_SAFE_FOLLOW_METERS + 1.0;
      car.braking =
        appliedAccel <= -BRAKE_LIGHT_DECEL_THRESHOLD ||
        (nextSpeed <= 0.15 &&
          (waitingRed ||
            antiGridlockHold ||
            yieldingPedestrian ||
            yieldForIzs ||
            leadBlocked ||
            tramBlocked ||
            crossingTramBlocked ||
            leftTurnYield));

      // 11. Deadlock tracker (outside red light, tram, pedestrian, and IZS holds)
      const isHeldForConflict = antiGridlockHold || leftTurnYield || leadBlocked;
      if (
        nextSpeed < 0.25 &&
        !waitingRed &&
        !tramBlocked &&
        !crossingTramBlocked &&
        !yieldingPedestrian &&
        !yieldForIzs &&
        isHeldForConflict &&
        deadlockBypass <= 0
      ) {
        const nextStuck = (car.stuckTimerSec ?? 0) + clampedDt;
        car.stuckTimerSec = nextStuck;
        if (
          evaluateDeadlockRelease(
            car.id,
            nextStuck,
            leadCarId,
            leadCarStuckSec,
            DEADLOCK_TIMEOUT_SEC
          )
        ) {
          car.deadlockBypassTimerSec = 3.5;
          car.stuckTimerSec = 0;
        }
      } else if (nextSpeed >= 0.6 || waitingRed || tramBlocked || crossingTramBlocked || yieldingPedestrian) {
        car.stuckTimerSec = 0;
      }

      car.waitingRed = waitingRed;
      car.antiGridlockHold = antiGridlockHold;
      car.yieldingPedestrian = yieldingPedestrian;
      if (waitingRed) waitingRedCount++;
      if (antiGridlockHold) antiGridlockHoldCount++;
      if (yieldingPedestrian) yieldingPedestrianCount++;

      const movedDist = car.speedMs * clampedDt;
      car.distanceAlongRoad += movedDist;
      if (car.postTurnBlinkerDistMeters && car.postTurnBlinkerDistMeters > 0) {
        car.postTurnBlinkerDistMeters = Math.max(0, car.postTurnBlinkerDistMeters - movedDist);
      }

      if (car.distanceAlongRoad >= lane.totalLength - 2.0) {
        const isWide = car.kind === 'bus' || car.kind === 'van';
        const nextIds = this.laneTransitions.get(lane.laneId) ?? EMPTY_LANE_IDS;
        let nextLane: DrivableLane | undefined;
        if (plannedNextLane) {
          let occupiedStart = false;
          for (let j = 0; j < this.cars.length; j++) {
            const other = this.cars[j];
            if (
              other.id !== car.id &&
              other.laneId === plannedNextLane.laneId &&
              other.distanceAlongRoad < 12
            ) {
              occupiedStart = true;
              break;
            }
          }
          if (!occupiedStart || deadlockBypass > 0) {
            nextLane = plannedNextLane;
          }
        }
        if (!nextLane) {
          for (let k = 0; k < nextIds.length; k++) {
            const cand = this.lanesById.get(nextIds[k]);
            if (!cand) continue;
            if (isWide && !cand.allowsWideVehicles) continue;
            let occupiedStart = false;
            for (let j = 0; j < this.cars.length; j++) {
              const other = this.cars[j];
              if (
                other.id !== car.id &&
                other.laneId === cand.laneId &&
                other.distanceAlongRoad < 12
              ) {
                occupiedStart = true;
                break;
              }
            }
            if (!occupiedStart) {
              nextLane = cand;
              break;
            }
          }
        }

        if (nextLane) {
          const prevEndSample = sampleLaneInto(lane, lane.totalLength, this.prevEndSampleScratch);
          const nextStartSample = sampleLaneInto(nextLane, 0.5, this.nextStartSampleScratch);
          const turnDot =
            prevEndSample.tx * nextStartSample.tx + prevEndSample.tz * nextStartSample.tz;
          const actualTurn = classifyTurnDirection(
            prevEndSample.tx,
            prevEndSample.tz,
            nextStartSample.tx,
            nextStartSample.tz
          );
          lane = nextLane;
          car.roadId = nextLane.roadId;
          car.laneId = nextLane.laneId;
          car.direction = nextLane.direction;
          car.distanceAlongRoad = 0.5;
          car.plannedNextLaneId = null;
          if (actualTurn !== 'none') {
            car.postTurnBlinker = actualTurn;
            car.postTurnBlinkerDistMeters = 10;
            car.blinker = actualTurn;
          } else {
            car.postTurnBlinker = 'none';
            car.postTurnBlinkerDistMeters = 0;
          }
          if (turnDot < 0.7) {
            car.speedMs = Math.min(car.speedMs, 5.2);
          }
        } else {
          if (
            this.cars.length - despawnCarIds.size > this.effectiveTargetCarCount &&
            !car.isHeroExotic &&
            !car.isEmergency
          ) {
            despawnCarIds.add(car.id);
          } else {
            const respawned = this.tryRespawnCarOffCamera(
              car,
              playerPose.joint,
              car.id * 31 + Math.floor(car.x + car.z)
            );
            if (!respawned) {
              despawnCarIds.add(car.id);
            }
          }
          continue;
        }
      }

      const nextSample = sampleLaneInto(lane, car.distanceAlongRoad, this.laneSampleScratch);
      car.x = nextSample.x;
      car.z = nextSample.z;
      car.heading = smoothVehicleHeading(
        car.heading,
        nextSample.heading,
        car.speedMs,
        car.kind === 'bus' ? 5.6 : 2.65,
        clampedDt
      );
    }

    if (despawnCarIds.size > 0) {
      for (let i = this.cars.length - 1; i >= 0; i--) {
        if (despawnCarIds.has(this.cars[i].id)) {
          this.cars.splice(i, 1);
        }
      }
      assignHeroExoticCars(this.cars, HERO_EXOTIC_AI_LIMIT, HERO_EXOTIC_MIN_SEPARATION_METERS);
      for (let i = 0; i < this.cars.length; i++) {
        if (this.cars[i].isHeroExotic) {
          this.cars[i].driverProfile = 'brisk';
        }
      }
    }

    // Refill despawned slots on valid off-camera entry lanes (up to 2 per step)
    if (this.cars.length < this.effectiveTargetCarCount && this.drivableLanes.length > 0) {
      const kinds = this.spawnKindsScratch;
      let spawned = 0;
      while (this.cars.length < this.effectiveTargetCarCount && spawned < 2) {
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
        const sample = sampleLaneInto(entryLane, 2, this.laneSampleScratch);
        const newCarId = this.nextCarId++;
        this.cars.push({
          id: newCarId,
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
          driverProfile: assignDriverProfile(newCarId, kind, false, false),
          plannedNextLaneId: null,
          postTurnBlinker: 'none',
          postTurnBlinkerDistMeters: 0,
          stuckTimerSec: 0,
          deadlockBypassTimerSec: 0,
          greenReactionTimerSec: 0,
          bellYieldTimerSec: 0,
          waitingRed: false,
          antiGridlockHold: false,
          yieldingPedestrian: false,
        });
        spawned++;
      }
      assignHeroExoticCars(this.cars, HERO_EXOTIC_AI_LIMIT, HERO_EXOTIC_MIN_SEPARATION_METERS);
      for (let i = 0; i < this.cars.length; i++) {
        if (this.cars[i].isHeroExotic) {
          this.cars[i].driverProfile = 'brisk';
        }
      }
    }

    this.trafficStatsScratch.activeAI = this.cars.length;
    this.trafficStatsScratch.targetAI = this.effectiveTargetCarCount;
    this.trafficStatsScratch.densityMode = this.densityMode;
    this.trafficStatsScratch.waitingRed = waitingRedCount;
    this.trafficStatsScratch.antiGridlockHolds = antiGridlockHoldCount;
    this.trafficStatsScratch.yieldingPedestrians = yieldingPedestrianCount;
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
