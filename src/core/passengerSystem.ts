import type { Vec2 } from './trackGraph.ts';
import type { ControlledIntersection, RoadLightAspect } from './trafficSignals.ts';
import type { TimeOfDay } from './lightingPresets.ts';
import type { ArticulatedPose } from './tramPhysics.ts';
import {
  TRAM_DOOR_SPREAD_HALF_M,
  getTramDoorLocalSpecs,
} from './articulatedKinematics.ts';

export type PedestrianDensityMode = 'auto' | 'low' | 'normal' | 'rush';
export type PedestrianWeatherKind = 'clear' | 'rain' | 'winter';
export type PedestrianAccessoryKind = 'none' | 'backpack' | 'shoulder_bag';

export type PassengerPhase =
  | 'waiting'
  | 'approaching_door'
  | 'boarding'
  | 'alighting'
  | 'leaving'
  | 'crossing';

export type PedestrianState =
  | 'waiting'
  | 'walking_to_door'
  | 'running_to_door'
  | 'boarding'
  | 'missed_stopped'
  | 'boarded'
  | 'alighting'
  | 'leaving'
  | 'crossing_wait'
  | 'crossing_road';

export interface CrosswalkInfo {
  readonly id: string;
  readonly intersectionId: string;
  readonly x: number;
  readonly z: number;
  readonly crossDirX: number;
  readonly crossDirZ: number;
  readonly halfWidth: number;
}

export interface PedestrianPlatformInfo {
  readonly stopId: number;
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly width: number;
  readonly length: number;
}

export interface TramDoorWorldPoint {
  readonly x: number;
  readonly z: number;
  readonly thresholdX: number;
  readonly thresholdZ: number;
  readonly interiorX: number;
  readonly interiorZ: number;
  readonly interiorY: number;
  readonly normalX: number;
  readonly normalZ: number;
  readonly inwardNormalX: number;
  readonly inwardNormalZ: number;
  readonly tangentX: number;
  readonly tangentZ: number;
  readonly doorWidth: number;
  readonly section: 'front' | 'rear';
  readonly localZ: number;
  readonly side: -1 | 1;
}

export interface PlatformObstacleRect {
  readonly minLx: number;
  readonly maxLx: number;
  readonly minLz: number;
  readonly maxLz: number;
}

export interface PedestrianAgent {
  readonly id: number;
  readonly stopId: number;
  readonly coatColor: number;
  readonly pantsColor: number;
  readonly skinColor: number;
  readonly hairColor: number;
  readonly beanieColor: number;
  readonly beanieRoll01: number;
  readonly shoeColor: number;
  readonly accessory: PedestrianAccessoryKind;
  readonly bagColor: number;
  readonly umbrellaRoll01: number;
  readonly umbrellaColor: number;
  readonly idleSeed: number;
  readonly heightMeters: number;
  readonly heightScale: number;
  readonly faceIndex: number; // 0..15 into shared 4x4 face atlas
  readonly hairStyle: 0 | 1 | 2; // 0 = short, 1 = bob/longer, 2 = beanie/cap
  readonly shoulderScale: number;
  readonly headWidthScale: number;
  readonly headHeightScale: number;
  readonly walkSpeedMs: number;
  state: PedestrianState;
  phase: PassengerPhase;
  x: number;
  z: number;
  yaw: number;
  walkPhase: number;
  opacity: number;
  delayRemainingSec: number;
  targetX: number;
  targetZ: number;
  leaveDistRemaining: number;
  currentSpeedMs: number;
  headYawOffset: number;
  boardingProgress01: number;
  tramFloorBlend01: number;
  viaX: number;
  viaZ: number;
  hasViaWaypoint: boolean;
  doorInteriorX: number;
  doorInteriorZ: number;
  doorStepOutX: number;
  doorStepOutZ: number;
  isRunner?: boolean;
}

export interface PedestrianStepInput {
  readonly tramPos: Vec2;
  readonly tramNosePos: Vec2;
  readonly tramSpeedMs: number;
  readonly doorsOpen: boolean;
  readonly activeStopId: number | null;
  readonly pose: ArticulatedPose;
  readonly tramModelId?: string;
  readonly getRoadAspect?: (intersectionId: string) => RoadLightAspect;
  readonly timeOfDay?: TimeOfDay;
  readonly weather?: PedestrianWeatherKind;
  readonly tramPassengerCount?: number;
  readonly densityMode?: PedestrianDensityMode;
}

export interface PedestrianStepResult {
  readonly boardedDelta: number;
  readonly runnerBoardedDelta: number;
  readonly alightedDelta: number;
  readonly activeCount: number;
}

export interface PedestrianStatsSnapshot {
  active: number;
  waiting: number;
  boarding: number;
  alighting: number;
  leaving: number;
  crossing: number;
  umbrellas: number;
  densityMode: PedestrianDensityMode;
  drawCalls: number;
}

export interface PedestrianPoseAngles {
  legSwingRad: number;
  leftArmPitchRad: number;
  rightArmPitchRad: number;
  bobY: number;
  torsoLeanX: number;
  torsoRollZ: number;
  headYawRad: number;
  bodyScale: number;
}

export const REFERENCE_PEDESTRIAN_HEIGHT_M = 1.74;
export const MIN_PEDESTRIAN_HEIGHT_M = 1.62;
export const MAX_PEDESTRIAN_HEIGHT_M = 1.86;
export const BOARDING_DURATION_SEC = 0.72;
export const UMBRELLA_RAIN_SHARE = 0.7;
export const PLATFORM_CORRIDOR_LX = -0.34;
export const PLATFORM_SHELTER_CLEARANCE_M = 0.35;

const ACTIVATE_RADIUS_M = 180;
const DEACTIVATE_RADIUS_M = 215;
const CROSSWALK_ACTIVATE_RADIUS_M = 145;
const CROSSWALK_DEACTIVATE_RADIUS_M = 175;
const MAX_CROSSWALK_PEDESTRIANS_DAY = 16;
const MAX_CROSSWALK_PEDESTRIANS_DUSK = 10;
const MAX_CROSSWALK_PEDESTRIANS_NIGHT = 4;
const APPROACH_TURN_RADIUS_M = 60;
const DOOR_STEP_OUT_EXTRA_M = 0.36;

// Realistic Central European urban coat/jacket palette (with occasional accents)
const COAT_PALETTE: readonly number[] = [
  0x1e3a5f, // navy
  0x2c3e50, // dark slate blue
  0x4b5563, // charcoal grey
  0x6b7280, // urban grey
  0x3f4f3c, // olive
  0x556042, // muted khaki-olive
  0xa89275, // beige / camel
  0x8c7355, // warm taupe
  0x6e2636, // burgundy
  0x1f2933, // near-black
  0x28363d, // dark petrol
  0x9a3412, // occasional rust accent
  0x1d4ed8, // occasional blue accent
  0x0f766e, // occasional teal accent
];

const PANTS_PALETTE: readonly number[] = [0x1e293b, 0x334155, 0x0f172a, 0x3f3f46, 0x3b4958, 0x4a463f];
const SKIN_PALETTE: readonly number[] = [0xf2cbb0, 0xe8bc9b, 0xddb08d, 0xf6d4be, 0xc99672];
const HAIR_PALETTE: readonly number[] = [0x231a15, 0x3b2a22, 0x5c3d2e, 0x7c5c3b, 0xa88a64, 0x6b7280];
const BEANIE_PALETTE: readonly number[] = [0x1e293b, 0x7f1d1d, 0x365314, 0x92400e, 0x374151, 0x1e3a5f, 0x52525b];
const SHOE_PALETTE: readonly number[] = [0x18181b, 0x27272a, 0x3f2e21, 0x44403c];
const BAG_PALETTE: readonly number[] = [0x1f2937, 0x374151, 0x4b5563, 0x5c4033, 0x1e3a5f, 0x3f4f3c, 0x6b2135];
const UMBRELLA_PALETTE: readonly number[] = [
  0x1e293b, // dark navy-black
  0x991b1b, // crimson
  0x1d4ed8, // royal blue
  0x0f766e, // teal
  0xb45309, // amber-ochre
  0x475569, // slate
  0x6d28d9, // muted plum
  0x15803d, // forest green
];

const HUB_STOP_KEYWORDS: readonly string[] = [
  'hlavní nádraží',
  'náměstí republiky',
  'nová karolina',
  'stodolní',
  'dolní vítkovice',
  'elektra',
  'mírové náměstí',
];

function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapAngleRad(a: number): number {
  let res = a;
  while (res > Math.PI) res -= Math.PI * 2;
  while (res < -Math.PI) res += Math.PI * 2;
  return res;
}

function isHubStop(stopName: string): boolean {
  const lower = stopName.toLowerCase();
  for (let i = 0; i < HUB_STOP_KEYWORDS.length; i++) {
    if (lower.includes(HUB_STOP_KEYWORDS[i])) return true;
  }
  return false;
}

export function buildCrosswalksFromIntersections(
  intersections: readonly ControlledIntersection[]
): CrosswalkInfo[] {
  const out: CrosswalkInfo[] = [];
  for (let i = 0; i < intersections.length; i++) {
    const ix = intersections[i];
    const limit = Math.min(2, ix.roadApproaches.length);
    for (let j = 0; j < limit; j++) {
      const app = ix.roadApproaches[j];
      const crossDirX = -app.travelDirZ;
      const crossDirZ = app.travelDirX;
      out.push({
        id: `${ix.id}-cw-${j}`,
        intersectionId: ix.id,
        x: app.x - app.travelDirX * 1.5,
        z: app.z - app.travelDirZ * 1.5,
        crossDirX,
        crossDirZ,
        halfWidth: 4.2,
      });
    }
  }
  return out;
}

function platformLocalToWorld(
  p: PedestrianPlatformInfo,
  lx: number,
  lz: number
): { x: number; z: number } {
  const c = Math.cos(p.angle);
  const s = Math.sin(p.angle);
  return {
    x: p.x + lx * c + lz * s,
    z: p.z - lx * s + lz * c,
  };
}

function worldToPlatformLocal(
  p: PedestrianPlatformInfo,
  wx: number,
  wz: number
): { lx: number; lz: number } {
  const dx = wx - p.x;
  const dz = wz - p.z;
  const c = Math.cos(p.angle);
  const s = Math.sin(p.angle);
  return {
    lx: dx * c - dz * s,
    lz: dx * s + dz * c,
  };
}

/**
 * Returns local-space no-go rectangles on a stop platform covering the glass
 * shelter, bench, totem pole, bin, and rear railing with safety clearance.
 * Coordinates match `chunkMeshBuilder.ts::emitStops()`.
 */
export function buildPlatformObstacleZones(plat: PedestrianPlatformInfo): PlatformObstacleRect[] {
  const halfW = plat.width * 0.5;
  const totemZ = Math.max(2.5, plat.length * 0.5 - 0.85);
  const railHalfLen = Math.max(1.5, (plat.length - 1.4) * 0.5);
  return [
    // Shelter glass (lx=0.72, lz in [-2.0..2.0]), posts (lz=+-1.9), bench (lx=0.42, lz in [-0.95..0.95])
    {
      minLx: 0.12,
      maxLx: halfW + PLATFORM_SHELTER_CLEARANCE_M,
      minLz: -2.0 - PLATFORM_SHELTER_CLEARANCE_M,
      maxLz: 2.0 + PLATFORM_SHELTER_CLEARANCE_M,
    },
    // Totem sign + timetable (lx=0.45, totemZ) and litter bin (lx=0.48, totemZ - 0.8)
    {
      minLx: 0.12,
      maxLx: halfW + PLATFORM_SHELTER_CLEARANCE_M,
      minLz: Math.max(1.8, totemZ - 0.8) - PLATFORM_SHELTER_CLEARANCE_M,
      maxLz: totemZ + 0.3 + PLATFORM_SHELTER_CLEARANCE_M,
    },
    // Rear safety railing (lx = halfW - 0.1)
    {
      minLx: halfW - 0.32,
      maxLx: halfW + 0.25,
      minLz: -railHalfLen,
      maxLz: railHalfLen,
    },
  ];
}

function pointInObstacleRect(lx: number, lz: number, r: PlatformObstacleRect): boolean {
  return lx >= r.minLx && lx <= r.maxLx && lz >= r.minLz && lz <= r.maxLz;
}

export function isPointInsidePlatformObstacles(
  plat: PedestrianPlatformInfo,
  worldX: number,
  worldZ: number
): boolean {
  const loc = worldToPlatformLocal(plat, worldX, worldZ);
  const zones = buildPlatformObstacleZones(plat);
  for (let i = 0; i < zones.length; i++) {
    if (pointInObstacleRect(loc.lx, loc.lz, zones[i])) return true;
  }
  return false;
}

function segmentIntersectsRect2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  r: PlatformObstacleRect
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dz = bz - az;
  const checks: readonly [number, number][] = [
    [-dx, ax - r.minLx],
    [dx, r.maxLx - ax],
    [-dz, az - r.minLz],
    [dz, r.maxLz - az],
  ];
  for (let i = 0; i < checks.length; i++) {
    const p = checks[i][0];
    const q = checks[i][1];
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

export function segmentIntersectsPlatformObstacles(
  plat: PedestrianPlatformInfo,
  ax: number,
  az: number,
  bx: number,
  bz: number
): boolean {
  const la = worldToPlatformLocal(plat, ax, az);
  const lb = worldToPlatformLocal(plat, bx, bz);
  const zones = buildPlatformObstacleZones(plat);
  for (let i = 0; i < zones.length; i++) {
    if (segmentIntersectsRect2D(la.lx, la.lz, lb.lx, lb.lz, zones[i])) return true;
  }
  return false;
}

export function computePlatformFacingDoors(
  pose: ArticulatedPose,
  platform: PedestrianPlatformInfo,
  modelId?: string
): { side: -1 | 1; doors: TramDoorWorldPoint[] } {
  const jh = pose.joint.heading;
  // In Three.js rotation.y = h, local +X maps to (cos h, -sin h)
  const posNormalX = Math.cos(jh);
  const posNormalZ = -Math.sin(jh);
  const toPlatX = platform.x - pose.joint.x;
  const toPlatZ = platform.z - pose.joint.z;
  const side: -1 | 1 = toPlatX * posNormalX + toPlatZ * posNormalZ >= 0 ? 1 : -1;

  const specs = getTramDoorLocalSpecs(modelId);
  const doors: TramDoorWorldPoint[] = [];
  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const sec = spec.section === 'front' ? pose.frontSection : pose.rearSection;
    const c = Math.cos(sec.heading);
    const s = Math.sin(sec.heading);
    const normalX = side * c;
    const normalZ = -side * s;
    const tangentX = s;
    const tangentZ = c;
    const tx = sec.x + side * spec.thresholdOffsetX * c + spec.localZ * s;
    const tz = sec.z - side * spec.thresholdOffsetX * s + spec.localZ * c;
    const ix = sec.x + side * spec.interiorOffsetX * c + spec.localZ * s;
    const iz = sec.z - side * spec.interiorOffsetX * s + spec.localZ * c;
    doors.push({
      x: tx,
      z: tz,
      thresholdX: tx,
      thresholdZ: tz,
      interiorX: ix,
      interiorZ: iz,
      interiorY: spec.floorY,
      normalX,
      normalZ,
      inwardNormalX: -normalX,
      inwardNormalZ: -normalZ,
      tangentX,
      tangentZ,
      doorWidth: spec.doorWidth,
      section: spec.section,
      localZ: spec.localZ,
      side,
    });
  }
  return { side, doors };
}

export function shouldAgentHoldUmbrella(
  agent: Pick<PedestrianAgent, 'umbrellaRoll01' | 'state'>,
  weather: PedestrianWeatherKind
): boolean {
  if (weather !== 'rain') return false;
  if (agent.state === 'boarded') return false;
  return agent.umbrellaRoll01 < UMBRELLA_RAIN_SHARE;
}

export function shouldAgentWearBeanie(
  agent: Pick<PedestrianAgent, 'beanieRoll01'>,
  weather: PedestrianWeatherKind
): boolean {
  return weather === 'winter' ? agent.beanieRoll01 < 0.72 : agent.beanieRoll01 < 0.16;
}

export function computeTargetStopPassengerCount(
  stopId: number,
  stopName: string,
  timeOfDay: TimeOfDay = 'day',
  densityMode: PedestrianDensityMode = 'auto'
): number {
  const hash = Math.abs(stopId) * 7;
  const hubBoost = isHubStop(stopName) ? 2 : 0;

  if (densityMode === 'low') {
    return 1 + (hash % 3); // 1..3
  }
  if (densityMode === 'normal') {
    return Math.min(9, 3 + (hash % 6) + (hubBoost > 0 ? 1 : 0)); // 3..9
  }
  if (densityMode === 'rush') {
    return Math.min(16, 8 + (hash % 7) + hubBoost); // 8..16
  }

  // 'auto' — dynamic by time of day
  if (timeOfDay === 'night') {
    return Math.abs(stopId * 3 + stopName.length) % 4; // 0..3
  }
  if (timeOfDay === 'dusk') {
    return Math.min(7, 2 + (hash % 5) + (hubBoost > 0 ? 1 : 0)); // 2..7
  }
  // day: 3..12 (matches existing tests)
  return Math.min(12, Math.max(3, 3 + (hash % 10) + (hubBoost > 0 ? 1 : 0)));
}

export function computeTargetAlightCount(
  stopId: number,
  tramPassengerCount?: number,
  stopName = '',
  timeOfDay: TimeOfDay = 'day',
  densityMode: PedestrianDensityMode = 'auto'
): number {
  const base = 2 + (Math.abs(stopId) * 3) % 5; // 2..6
  if (tramPassengerCount === undefined) {
    return base;
  }
  const safeCount = Math.max(0, Math.round(tramPassengerCount));
  if (safeCount === 0) return 0;
  const hubBoost = isHubStop(stopName) ? 2 : 0;
  const timeMult =
    densityMode === 'rush'
      ? 1.25
      : densityMode === 'low'
        ? 0.55
        : timeOfDay === 'night'
          ? 0.45
          : timeOfDay === 'dusk'
            ? 0.75
            : 1.0;
  const target = Math.round((base + hubBoost) * timeMult);
  return Math.max(0, Math.min(safeCount, Math.max(1, target)));
}

export function computeMaxCrosswalkPedestrians(
  timeOfDay: TimeOfDay = 'day',
  densityMode: PedestrianDensityMode = 'auto'
): number {
  if (densityMode === 'low') return 4;
  if (densityMode === 'normal') return 12;
  if (densityMode === 'rush') return 20;
  if (timeOfDay === 'night') return MAX_CROSSWALK_PEDESTRIANS_NIGHT;
  if (timeOfDay === 'dusk') return MAX_CROSSWALK_PEDESTRIANS_DUSK;
  return MAX_CROSSWALK_PEDESTRIANS_DAY;
}

export function stateToPassengerPhase(state: PedestrianState): PassengerPhase {
  switch (state) {
    case 'waiting':
    case 'missed_stopped':
      return 'waiting';
    case 'walking_to_door':
    case 'running_to_door':
      return 'approaching_door';
    case 'boarding':
    case 'boarded':
      return 'boarding';
    case 'alighting':
      return 'alighting';
    case 'leaving':
      return 'leaving';
    case 'crossing_wait':
    case 'crossing_road':
      return 'crossing';
  }
}

export function createEmptyPoseAngles(): PedestrianPoseAngles {
  return {
    legSwingRad: 0,
    leftArmPitchRad: 0,
    rightArmPitchRad: 0,
    bobY: 0,
    torsoLeanX: 0,
    torsoRollZ: 0,
    headYawRad: 0,
    bodyScale: 1,
  };
}

/**
 * Computes zero-allocation articulated pose angles driven by actual movement speed (`currentSpeedMs`).
 */
export function computePedestrianPoseAngles(
  agent: Pick<
    PedestrianAgent,
    'state' | 'currentSpeedMs' | 'walkPhase' | 'idleSeed' | 'headYawOffset' | 'boardingProgress01'
  >,
  nowSec: number,
  hasUmbrella: boolean,
  out: PedestrianPoseAngles
): PedestrianPoseAngles {
  const speed = Math.max(0, agent.currentSpeedMs);
  const isMoving = speed > 0.08;
  const speedNorm = Math.min(1.4, speed / 1.55);
  const isRunning = agent.state === 'running_to_door' && isMoving;

  if (isMoving) {
    const legAmp = Math.min(0.95, 0.56 * speedNorm * (isRunning ? 1.12 : 1.0));
    const swing = Math.sin(agent.walkPhase) * legAmp;
    out.legSwingRad = swing;
    out.leftArmPitchRad = -swing * 0.78;
    out.rightArmPitchRad = hasUmbrella
      ? -1.16 + Math.sin(agent.walkPhase) * 0.045
      : swing * 0.78;
    out.bobY = Math.abs(Math.cos(agent.walkPhase)) * (isRunning ? 0.052 : 0.032 * Math.min(1.15, speedNorm));
    out.torsoLeanX = isRunning ? 0.2 : Math.min(0.06, speed * 0.025);
    out.torsoRollZ = Math.sin(agent.walkPhase) * 0.022;
  } else {
    // Subtle idle weight shift instead of frozen statues
    const idleOsc = Math.sin(nowSec * 1.45 + agent.idleSeed);
    out.legSwingRad = 0;
    out.leftArmPitchRad = idleOsc * 0.03;
    out.rightArmPitchRad = hasUmbrella ? -1.18 + idleOsc * 0.02 : -idleOsc * 0.03;
    out.bobY = Math.sin(nowSec * 1.85 + agent.idleSeed) * 0.007;
    out.torsoLeanX = 0;
    out.torsoRollZ = Math.sin(nowSec * 0.9 + agent.idleSeed) * 0.018;
  }

  out.headYawRad = agent.headYawOffset;
  // Milestone 29.1: always keep full natural body scale (never shrink under the tram)
  out.bodyScale = 1.0;
  return out;
}

function buildAgentAppearance(
  id: number,
  rng: () => number
): Pick<
  PedestrianAgent,
  | 'coatColor'
  | 'pantsColor'
  | 'skinColor'
  | 'hairColor'
  | 'beanieColor'
  | 'beanieRoll01'
  | 'shoeColor'
  | 'accessory'
  | 'bagColor'
  | 'umbrellaRoll01'
  | 'umbrellaColor'
  | 'idleSeed'
  | 'heightMeters'
  | 'heightScale'
  | 'faceIndex'
  | 'hairStyle'
  | 'shoulderScale'
  | 'headWidthScale'
  | 'headHeightScale'
> {
  const heightMeters =
    MIN_PEDESTRIAN_HEIGHT_M + rng() * (MAX_PEDESTRIAN_HEIGHT_M - MIN_PEDESTRIAN_HEIGHT_M);
  const accRoll = rng();
  const accessory: PedestrianAccessoryKind =
    accRoll < 0.27 ? 'backpack' : accRoll < 0.45 ? 'shoulder_bag' : 'none';
  const styleRoll = rng();
  const hairStyle: 0 | 1 | 2 = styleRoll < 0.5 ? 0 : styleRoll < 0.84 ? 1 : 2;
  return {
    coatColor: COAT_PALETTE[Math.floor(rng() * COAT_PALETTE.length)],
    pantsColor: PANTS_PALETTE[Math.floor(rng() * PANTS_PALETTE.length)],
    skinColor: SKIN_PALETTE[Math.floor(rng() * SKIN_PALETTE.length)],
    hairColor: HAIR_PALETTE[Math.floor(rng() * HAIR_PALETTE.length)],
    beanieColor: BEANIE_PALETTE[Math.floor(rng() * BEANIE_PALETTE.length)],
    beanieRoll01: rng(),
    shoeColor: SHOE_PALETTE[Math.floor(rng() * SHOE_PALETTE.length)],
    accessory,
    bagColor: BAG_PALETTE[Math.floor(rng() * BAG_PALETTE.length)],
    umbrellaRoll01: ((id * 0.61803398875) % 1 + rng() * 0.35) % 1,
    umbrellaColor: UMBRELLA_PALETTE[Math.floor(rng() * UMBRELLA_PALETTE.length)],
    idleSeed: rng() * Math.PI * 2,
    heightMeters,
    heightScale: heightMeters / REFERENCE_PEDESTRIAN_HEIGHT_M,
    faceIndex: (id * 7 + Math.floor(rng() * 16)) % 16,
    hairStyle,
    shoulderScale: 0.91 + rng() * 0.18,
    headWidthScale: 0.93 + rng() * 0.14,
    headHeightScale: 0.94 + rng() * 0.12,
  };
}

interface AlightSchedule {
  stopId: number;
  remaining: number;
  cooldownSec: number;
  doorCursor: number;
}

interface CrosswalkAgentMeta {
  crosswalk: CrosswalkInfo;
  side: -1 | 1;
}

export class PassengerSystem {
  private readonly platforms = new Map<number, PedestrianPlatformInfo>();
  private readonly activeStops = new Set<number>();
  private readonly servicedVisitStops = new Set<number>();
  private crosswalks: CrosswalkInfo[] = [];
  private readonly activeCrosswalkIds = new Set<string>();
  private readonly crosswalkMetaByAgentId = new Map<number, CrosswalkAgentMeta>();
  private activeCrosswalkPedCount = 0;
  private agents: PedestrianAgent[] = [];
  private readonly survivorsScratch: PedestrianAgent[] = [];
  private nextAgentId = 1;
  private alightSchedule: AlightSchedule | null = null;
  private densityMode: PedestrianDensityMode = 'auto';
  private lastWeather: PedestrianWeatherKind = 'clear';
  private lastDensityKey = 'day|auto';
  private readonly statsScratch: PedestrianStatsSnapshot = {
    active: 0,
    waiting: 0,
    boarding: 0,
    alighting: 0,
    leaving: 0,
    crossing: 0,
    umbrellas: 0,
    densityMode: 'auto',
    drawCalls: 0,
  };

  registerPlatforms(platforms: readonly PedestrianPlatformInfo[]): void {
    this.platforms.clear();
    this.activeStops.clear();
    this.servicedVisitStops.clear();
    this.activeCrosswalkIds.clear();
    this.crosswalkMetaByAgentId.clear();
    this.activeCrosswalkPedCount = 0;
    this.agents = [];
    this.alightSchedule = null;
    for (const p of platforms) {
      this.platforms.set(p.stopId, p);
    }
  }

  registerCrosswalks(crosswalks: readonly CrosswalkInfo[]): void {
    this.crosswalks = [...crosswalks];
    this.activeCrosswalkIds.clear();
    this.crosswalkMetaByAgentId.clear();
    this.activeCrosswalkPedCount = 0;
    this.agents = this.agents.filter((a) => a.stopId >= 0);
  }

  setDensityMode(mode: PedestrianDensityMode): void {
    this.densityMode = mode;
    this.statsScratch.densityMode = mode;
  }

  getDensityMode(): PedestrianDensityMode {
    return this.densityMode;
  }

  getActiveAgents(): readonly PedestrianAgent[] {
    return this.agents;
  }

  getStatsSnapshot(drawCalls = 0, visibleUmbrellasOverride?: number): PedestrianStatsSnapshot {
    let waiting = 0;
    let boarding = 0;
    let alighting = 0;
    let leaving = 0;
    let crossing = 0;
    let umbrellas = 0;
    const weather = this.lastWeather;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      switch (a.phase) {
        case 'waiting':
          waiting++;
          break;
        case 'approaching_door':
        case 'boarding':
          boarding++;
          break;
        case 'alighting':
          alighting++;
          break;
        case 'leaving':
          leaving++;
          break;
        case 'crossing':
          crossing++;
          break;
      }
      if (shouldAgentHoldUmbrella(a, weather)) {
        umbrellas++;
      }
    }
    this.statsScratch.active = this.agents.length;
    this.statsScratch.waiting = waiting;
    this.statsScratch.boarding = boarding;
    this.statsScratch.alighting = alighting;
    this.statsScratch.leaving = leaving;
    this.statsScratch.crossing = crossing;
    this.statsScratch.umbrellas =
      visibleUmbrellasOverride !== undefined ? visibleUmbrellasOverride : umbrellas;
    this.statsScratch.densityMode = this.densityMode;
    this.statsScratch.drawCalls = drawCalls;
    return this.statsScratch;
  }

  private removeAgentsByStopInPlace(stopId: number): void {
    let write = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (a.stopId !== stopId) {
        this.agents[write++] = a;
      }
    }
    this.agents.length = write;
  }

  private countWaitingAtStop(stopId: number): number {
    let count = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (a.stopId === stopId && a.state === 'waiting') count++;
    }
    return count;
  }

  private trimWaitingAtStop(stopId: number, excess: number): void {
    let remaining = excess;
    let write = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (remaining > 0 && a.stopId === stopId && a.state === 'waiting') {
        remaining--;
        continue;
      }
      this.agents[write++] = a;
    }
    this.agents.length = write;
  }

  step(dt: number, input: PedestrianStepInput): PedestrianStepResult {
    const clampedDt = Math.max(0, Math.min(0.25, dt));
    const timeOfDay: TimeOfDay = input.timeOfDay ?? 'day';
    const weather: PedestrianWeatherKind = input.weather ?? 'clear';
    const effectiveDensity: PedestrianDensityMode = input.densityMode ?? this.densityMode;
    this.lastWeather = weather;
    const densityKey = `${timeOfDay}|${effectiveDensity}`;
    const densityChanged = densityKey !== this.lastDensityKey;
    if (densityChanged) {
      this.lastDensityKey = densityKey;
    }

    let boardedDelta = 0;
    let runnerBoardedDelta = 0;
    let alightedDelta = 0;

    // 1. Activate nearby platforms (<= 180m) & deactivate far ones (> 215m)
    for (const plat of this.platforms.values()) {
      const dist = Math.hypot(plat.x - input.tramPos.x, plat.z - input.tramPos.z);
      if (dist <= ACTIVATE_RADIUS_M && !this.activeStops.has(plat.stopId)) {
        this.activeStops.add(plat.stopId);
        const target = computeTargetStopPassengerCount(
          plat.stopId,
          plat.name,
          timeOfDay,
          effectiveDensity
        );
        this.spawnWaitingCrowd(plat, target, 0);
      } else if (dist > DEACTIVATE_RADIUS_M && this.activeStops.has(plat.stopId)) {
        this.activeStops.delete(plat.stopId);
        this.removeAgentsByStopInPlace(plat.stopId);
      } else if (
        densityChanged &&
        this.activeStops.has(plat.stopId) &&
        !(input.doorsOpen && input.activeStopId === plat.stopId)
      ) {
        const target = computeTargetStopPassengerCount(
          plat.stopId,
          plat.name,
          timeOfDay,
          effectiveDensity
        );
        const currentWaiting = this.countWaitingAtStop(plat.stopId);
        if (currentWaiting < target) {
          this.spawnWaitingCrowd(plat, target - currentWaiting, currentWaiting);
        } else if (currentWaiting > target) {
          this.trimWaitingAtStop(plat.stopId, currentWaiting - target);
        }
      }
      if (dist > 45 && this.servicedVisitStops.has(plat.stopId)) {
        this.servicedVisitStops.delete(plat.stopId);
      }
    }

    // 1b. Activate / deactivate nearby crosswalks (zero-alloc scan)
    const maxCrosswalkPeds = computeMaxCrosswalkPedestrians(timeOfDay, effectiveDensity);
    for (let i = 0; i < this.crosswalks.length; i++) {
      const cw = this.crosswalks[i];
      const dist = Math.hypot(cw.x - input.tramPos.x, cw.z - input.tramPos.z);
      if (
        dist <= CROSSWALK_ACTIVATE_RADIUS_M &&
        !this.activeCrosswalkIds.has(cw.id) &&
        this.activeCrosswalkPedCount < maxCrosswalkPeds
      ) {
        this.activeCrosswalkIds.add(cw.id);
        this.spawnCrosswalkPedestrians(cw, i, maxCrosswalkPeds);
      } else if (dist > CROSSWALK_DEACTIVATE_RADIUS_M && this.activeCrosswalkIds.has(cw.id)) {
        this.activeCrosswalkIds.delete(cw.id);
        let write = 0;
        for (let j = 0; j < this.agents.length; j++) {
          const ag = this.agents[j];
          const meta = this.crosswalkMetaByAgentId.get(ag.id);
          if (meta && meta.crosswalk.id === cw.id) {
            this.crosswalkMetaByAgentId.delete(ag.id);
            this.activeCrosswalkPedCount = Math.max(0, this.activeCrosswalkPedCount - 1);
            continue;
          }
          this.agents[write++] = ag;
        }
        this.agents.length = write;
      }
    }

    const canBoardOrAlight =
      input.doorsOpen &&
      Math.abs(input.tramSpeedMs) < 0.35 &&
      input.activeStopId !== null &&
      this.platforms.has(input.activeStopId);

    // 2. Schedule alighting & boarding once when doors open at an unvisited stop
    if (canBoardOrAlight && input.activeStopId !== null) {
      const activePlat = this.platforms.get(input.activeStopId)!;
      if (!this.servicedVisitStops.has(activePlat.stopId)) {
        this.servicedVisitStops.add(activePlat.stopId);
        const alightCount = computeTargetAlightCount(
          activePlat.stopId,
          input.tramPassengerCount,
          activePlat.name,
          timeOfDay,
          effectiveDensity
        );
        this.alightSchedule = {
          stopId: activePlat.stopId,
          remaining: alightCount,
          cooldownSec: 0.25,
          doorCursor: 0,
        };
        this.assignWaitingToDoors(activePlat, input.pose, input.tramModelId);
        this.spawnRunningPassengers(activePlat, input.pose, input.tramModelId);
      }
    }

    // 3. Safety abort if doors closed or tram is moving
    if (!canBoardOrAlight) {
      this.alightSchedule = null;
      for (let i = 0; i < this.agents.length; i++) {
        const a = this.agents[i];
        if (a.state === 'walking_to_door' || a.state === 'boarding') {
          a.state = 'waiting';
          a.phase = 'waiting';
          a.delayRemainingSec = 0;
          a.boardingProgress01 = 0;
          a.tramFloorBlend01 = 0;
          a.hasViaWaypoint = false;
          a.currentSpeedMs = 0;
          const plat = this.platforms.get(a.stopId);
          if (plat) {
            const loc = worldToPlatformLocal(plat, a.x, a.z);
            const clampedLx = Math.max(-plat.width * 0.5 + 0.42, Math.min(0.06, loc.lx));
            const clamped = platformLocalToWorld(plat, clampedLx, loc.lz);
            a.x = clamped.x;
            a.z = clamped.z;
            a.yaw = Math.atan2(-Math.cos(plat.angle), Math.sin(plat.angle));
          }
        } else if (a.state === 'running_to_door') {
          // Stop safely clear of tram body when driver closes doors early
          a.state = 'missed_stopped';
          a.phase = 'waiting';
          a.delayRemainingSec = 1.6;
          a.tramFloorBlend01 = 0;
          a.hasViaWaypoint = false;
          a.currentSpeedMs = 0;
          const plat = this.platforms.get(a.stopId);
          if (plat) {
            const loc = worldToPlatformLocal(plat, a.x, a.z);
            const safeLx = Math.max(-plat.width * 0.5 + 0.48, Math.min(0.06, loc.lx));
            const safePt = platformLocalToWorld(plat, safeLx, loc.lz);
            a.x = safePt.x;
            a.z = safePt.z;
          }
          a.yaw = Math.atan2(a.targetX - a.x, a.targetZ - a.z);
        }
      }
    } else if (this.alightSchedule && this.alightSchedule.remaining > 0) {
      const plat = this.platforms.get(this.alightSchedule.stopId);
      if (plat) {
        this.alightSchedule.cooldownSec -= clampedDt;
        if (this.alightSchedule.cooldownSec <= 0) {
          const { doors } = computePlatformFacingDoors(input.pose, plat, input.tramModelId);
          const door = doors[this.alightSchedule.doorCursor % doors.length];
          this.alightSchedule.doorCursor += 1;
          this.alightSchedule.remaining -= 1;
          this.alightSchedule.cooldownSec = 0.32 + (this.alightSchedule.doorCursor % 3) * 0.1;
          this.spawnAlightingAgent(plat, door);
          alightedDelta += 1;
        }
      }
    }

    // 4. Advance all pedestrian agents (reusing survivorsScratch)
    const survivors = this.survivorsScratch;
    survivors.length = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (a.state === 'crossing_wait' || a.state === 'crossing_road') {
        const meta = this.crosswalkMetaByAgentId.get(a.id);
        if (!meta) continue;
        const cw = meta.crosswalk;
        if (a.state === 'crossing_wait') {
          a.currentSpeedMs = 0;
          a.delayRemainingSec = Math.max(0, a.delayRemainingSec - clampedDt);
          const roadAspect = input.getRoadAspect
            ? input.getRoadAspect(cw.intersectionId)
            : 'red';
          const tramNear = Math.hypot(input.tramPos.x - cw.x, input.tramPos.z - cw.z) <= 28;
          if (
            a.delayRemainingSec <= 0 &&
            (roadAspect === 'red' || (!tramNear && !input.getRoadAspect))
          ) {
            const destSide: -1 | 1 = meta.side === 1 ? -1 : 1;
            meta.side = destSide;
            a.targetX = cw.x + cw.crossDirX * cw.halfWidth * destSide;
            a.targetZ = cw.z + cw.crossDirZ * cw.halfWidth * destSide;
            a.state = 'crossing_road';
            a.phase = 'crossing';
            a.yaw = Math.atan2(a.targetX - a.x, a.targetZ - a.z);
          }
          a.headYawOffset = Math.sin(a.idleSeed + a.delayRemainingSec * 0.7) * 0.18;
          survivors.push(a);
          continue;
        }
        // crossing_road
        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        if (dist <= Math.max(0.25, stepDist)) {
          a.x = a.targetX;
          a.z = a.targetZ;
          a.state = 'crossing_wait';
          a.phase = 'crossing';
          a.currentSpeedMs = 0;
          a.delayRemainingSec = 5.0 + (a.id % 6);
          a.yaw = Math.atan2(cw.x - a.x, cw.z - a.z);
        } else {
          a.x += (dx / dist) * stepDist;
          a.z += (dz / dist) * stepDist;
          a.yaw = Math.atan2(dx, dz);
          a.currentSpeedMs = a.walkSpeedMs;
          a.walkPhase += clampedDt * (a.walkSpeedMs * 6.0);
          a.headYawOffset = 0;
        }
        survivors.push(a);
        continue;
      }

      const plat = this.platforms.get(a.stopId);
      if (!plat) continue;

      if (a.state === 'waiting') {
        a.currentSpeedMs = 0;
        a.phase = 'waiting';
        const distToNose = Math.hypot(input.tramNosePos.x - a.x, input.tramNosePos.z - a.z);
        if (distToNose <= APPROACH_TURN_RADIUS_M) {
          const desiredYaw = Math.atan2(input.tramNosePos.x - a.x, input.tramNosePos.z - a.z);
          const diff = wrapAngleRad(desiredYaw - a.yaw);
          // Turn head smoothly toward approaching tram, gently follow with torso
          a.headYawOffset = Math.max(-0.55, Math.min(0.55, diff));
          const bodyTurn = Math.max(-clampedDt * 2.2, Math.min(clampedDt * 2.2, diff));
          a.yaw = wrapAngleRad(a.yaw + bodyTurn * 0.65);
        } else {
          a.headYawOffset *= Math.max(0, 1 - clampedDt * 3.0);
        }
        survivors.push(a);
        continue;
      }

      if (a.state === 'missed_stopped') {
        a.currentSpeedMs = 0;
        a.phase = 'waiting';
        a.delayRemainingSec -= clampedDt;
        if (a.delayRemainingSec <= 0) {
          a.state = 'leaving';
          a.phase = 'leaving';
          const loc = worldToPlatformLocal(plat, a.x, a.z);
          const sign = a.id % 2 === 0 ? 1 : -1;
          const viaPt = platformLocalToWorld(plat, PLATFORM_CORRIDOR_LX, loc.lz);
          const exitPt = platformLocalToWorld(
            plat,
            PLATFORM_CORRIDOR_LX,
            sign * (plat.length * 0.5 + 2.4)
          );
          a.viaX = viaPt.x;
          a.viaZ = viaPt.z;
          a.hasViaWaypoint = Math.abs(loc.lx - PLATFORM_CORRIDOR_LX) > 0.18;
          a.targetX = exitPt.x;
          a.targetZ = exitPt.z;
        }
        survivors.push(a);
        continue;
      }

      if (a.state === 'boarding') {
        a.phase = 'boarding';
        const boardSpeed = Math.max(1.35, a.walkSpeedMs);
        a.currentSpeedMs = boardSpeed;
        a.walkPhase += clampedDt * (boardSpeed * 5.6);
        const dx = a.doorInteriorX - a.x;
        const dz = a.doorInteriorZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepIn = boardSpeed * clampedDt;
        // Blend feet smoothly from platform surface up to tram interior floor (never below platform)
        const totalInDist = Math.max(0.5, Math.hypot(a.doorInteriorX - a.targetX, a.doorInteriorZ - a.targetZ));
        if (dist <= Math.max(0.12, stepIn)) {
          a.x = a.doorInteriorX;
          a.z = a.doorInteriorZ;
          a.tramFloorBlend01 = 1.0;
          a.boardingProgress01 = 1.0;
          a.state = 'boarded';
          a.currentSpeedMs = 0;
          if (a.isRunner) {
            runnerBoardedDelta += 1;
          } else {
            boardedDelta += 1;
          }
          continue;
        }
        a.x += (dx / dist) * stepIn;
        a.z += (dz / dist) * stepIn;
        a.yaw = Math.atan2(dx, dz);
        const progress = Math.max(0, Math.min(1, 1 - (dist - stepIn) / totalInDist));
        a.boardingProgress01 = progress;
        a.tramFloorBlend01 = Math.max(a.tramFloorBlend01, progress);
        survivors.push(a);
        continue;
      }

      if (a.state === 'walking_to_door' || a.state === 'running_to_door') {
        a.phase = 'approaching_door';
        a.tramFloorBlend01 = 0;
        if (a.delayRemainingSec > 0) {
          a.currentSpeedMs = 0;
          a.delayRemainingSec = Math.max(0, a.delayRemainingSec - clampedDt);
          survivors.push(a);
          continue;
        }
        const goalX = a.hasViaWaypoint ? a.viaX : a.targetX;
        const goalZ = a.hasViaWaypoint ? a.viaZ : a.targetZ;
        const dx = goalX - a.x;
        const dz = goalZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        if (dist <= Math.max(0.22, stepDist)) {
          a.x = goalX;
          a.z = goalZ;
          if (a.hasViaWaypoint) {
            a.hasViaWaypoint = false;
            survivors.push(a);
            continue;
          }
          a.state = 'boarding';
          a.phase = 'boarding';
          a.boardingProgress01 = 0;
          a.tramFloorBlend01 = 0;
          a.currentSpeedMs = Math.max(1.35, a.walkSpeedMs);
          a.yaw = Math.atan2(a.doorInteriorX - a.x, a.doorInteriorZ - a.z);
          a.headYawOffset = 0;
          survivors.push(a);
          continue;
        }
        a.x += (dx / dist) * stepDist;
        a.z += (dz / dist) * stepDist;
        a.yaw = Math.atan2(dx, dz);
        a.headYawOffset = 0;
        a.currentSpeedMs = a.walkSpeedMs;
        a.walkPhase += clampedDt * (a.state === 'running_to_door' ? 13.5 : a.walkSpeedMs * 5.8);
        survivors.push(a);
        continue;
      }

      if (a.state === 'alighting') {
        a.phase = 'alighting';
        const dx = a.doorStepOutX - a.x;
        const dz = a.doorStepOutZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        const totalOutDist = Math.max(
          0.5,
          Math.hypot(a.doorStepOutX - a.doorInteriorX, a.doorStepOutZ - a.doorInteriorZ)
        );
        if (dist <= Math.max(0.18, stepDist)) {
          a.x = a.doorStepOutX;
          a.z = a.doorStepOutZ;
          a.tramFloorBlend01 = 0;
          a.state = 'leaving';
          a.phase = 'leaving';
          const loc = worldToPlatformLocal(plat, a.x, a.z);
          const signZ = (a.id % 2 === 0 ? 1 : -1) * (plat.length * 0.5 + 1.8);
          const viaPt = platformLocalToWorld(plat, PLATFORM_CORRIDOR_LX, loc.lz);
          const exitPt = platformLocalToWorld(plat, PLATFORM_CORRIDOR_LX, signZ);
          a.viaX = viaPt.x;
          a.viaZ = viaPt.z;
          a.hasViaWaypoint = Math.abs(loc.lx - PLATFORM_CORRIDOR_LX) > 0.16;
          a.targetX = exitPt.x;
          a.targetZ = exitPt.z;
          a.leaveDistRemaining = Math.hypot(exitPt.x - a.x, exitPt.z - a.z);
          survivors.push(a);
          continue;
        }
        a.x += (dx / dist) * stepDist;
        a.z += (dz / dist) * stepDist;
        a.yaw = Math.atan2(dx, dz);
        a.headYawOffset = 0;
        a.currentSpeedMs = a.walkSpeedMs;
        a.walkPhase += clampedDt * (a.walkSpeedMs * 5.8);
        // Smoothly step down from tram floor (1.0) to platform surface (0.0)
        a.tramFloorBlend01 = Math.max(0, Math.min(1, (dist - stepDist) / totalOutDist));
        survivors.push(a);
        continue;
      }

      if (a.state === 'leaving') {
        a.phase = 'leaving';
        a.tramFloorBlend01 = 0;
        const goalX = a.hasViaWaypoint ? a.viaX : a.targetX;
        const goalZ = a.hasViaWaypoint ? a.viaZ : a.targetZ;
        const dx = goalX - a.x;
        const dz = goalZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        if (dist <= Math.max(0.25, stepDist)) {
          if (a.hasViaWaypoint) {
            a.x = a.viaX;
            a.z = a.viaZ;
            a.hasViaWaypoint = false;
            survivors.push(a);
          }
          continue;
        }
        a.x += (dx / dist) * stepDist;
        a.z += (dz / dist) * stepDist;
        a.yaw = Math.atan2(dx, dz);
        a.headYawOffset = 0;
        a.currentSpeedMs = a.walkSpeedMs;
        a.walkPhase += clampedDt * (a.walkSpeedMs * 5.6);
        a.opacity = Math.max(0, Math.min(1, dist / 2.4));
        survivors.push(a);
      }
    }

    // Swap contents in place without allocating a new array each frame
    this.agents.length = survivors.length;
    for (let i = 0; i < survivors.length; i++) {
      this.agents[i] = survivors[i];
    }
    return {
      boardedDelta,
      runnerBoardedDelta,
      alightedDelta,
      activeCount: this.agents.length,
    };
  }

  private spawnCrosswalkPedestrians(cw: CrosswalkInfo, idx: number, maxTotal: number): void {
    const count = idx % 3 === 0 ? 2 : 1;
    const rng = seededRandom((idx + 1) * 9187 + cw.id.length * 131);
    for (let k = 0; k < count; k++) {
      if (this.activeCrosswalkPedCount >= maxTotal) break;
      const side: -1 | 1 = (idx + k) % 2 === 0 ? 1 : -1;
      const offsetAlong = (k === 0 ? 0 : 0.75) * (side === 1 ? 1 : -1);
      const startX = cw.x + cw.crossDirX * cw.halfWidth * side - cw.crossDirZ * offsetAlong * 0.4;
      const startZ = cw.z + cw.crossDirZ * cw.halfWidth * side + cw.crossDirX * offsetAlong * 0.4;
      const id = this.nextAgentId++;
      const app = buildAgentAppearance(id, rng);
      this.agents.push({
        id,
        stopId: -1000 - idx,
        ...app,
        walkSpeedMs: 1.25 + rng() * 0.3,
        state: 'crossing_wait',
        phase: 'crossing',
        x: startX,
        z: startZ,
        yaw: Math.atan2(cw.x - startX, cw.z - startZ),
        walkPhase: rng() * Math.PI * 2,
        opacity: 1,
        delayRemainingSec: 2.0 + rng() * 3.0,
        targetX: startX,
        targetZ: startZ,
        leaveDistRemaining: 0,
        currentSpeedMs: 0,
        headYawOffset: 0,
        boardingProgress01: 0,
        tramFloorBlend01: 0,
        viaX: startX,
        viaZ: startZ,
        hasViaWaypoint: false,
        doorInteriorX: startX,
        doorInteriorZ: startZ,
        doorStepOutX: startX,
        doorStepOutZ: startZ,
      });
      this.crosswalkMetaByAgentId.set(id, { crosswalk: cw, side });
      this.activeCrosswalkPedCount++;
    }
  }

  private spawnWaitingCrowd(
    plat: PedestrianPlatformInfo,
    count: number,
    seedOffset: number
  ): void {
    if (count <= 0) return;
    const rng = seededRandom(plat.stopId * 2654435761 + seedOffset * 97);
    const trackFacingYaw = Math.atan2(-Math.cos(plat.angle), Math.sin(plat.angle));
    const maxZ = Math.max(2.5, plat.length * 0.4);
    const obstacles = buildPlatformObstacleZones(plat);

    for (let i = 0; i < count; i++) {
      const id = this.nextAgentId++;
      const t = count > 1 ? i / (count - 1) - 0.5 : 0;
      let lz = t * maxZ * 1.8 + (rng() - 0.5) * 0.9;
      lz = Math.max(-maxZ, Math.min(maxZ, lz));
      // Strictly stay inside the open corridor between yellow safety line (-0.84) and shelter front (+0.12)
      let lx = -0.5 + rng() * 0.52;
      for (let o = 0; o < obstacles.length; o++) {
        if (pointInObstacleRect(lx, lz, obstacles[o])) {
          lx = PLATFORM_CORRIDOR_LX;
          break;
        }
      }
      const world = platformLocalToWorld(plat, lx, lz);
      const app = buildAgentAppearance(id, rng);

      this.agents.push({
        id,
        stopId: plat.stopId,
        ...app,
        walkSpeedMs: 1.48 + rng() * 0.24,
        state: 'waiting',
        phase: 'waiting',
        x: world.x,
        z: world.z,
        yaw: trackFacingYaw + (rng() - 0.5) * 0.3,
        walkPhase: rng() * Math.PI * 2,
        opacity: 1,
        delayRemainingSec: 0,
        targetX: world.x,
        targetZ: world.z,
        leaveDistRemaining: 0,
        currentSpeedMs: 0,
        headYawOffset: 0,
        boardingProgress01: 0,
        tramFloorBlend01: 0,
        viaX: world.x,
        viaZ: world.z,
        hasViaWaypoint: false,
        doorInteriorX: world.x,
        doorInteriorZ: world.z,
        doorStepOutX: world.x,
        doorStepOutZ: world.z,
      });
    }
  }

  private assignWaitingToDoors(
    plat: PedestrianPlatformInfo,
    pose: ArticulatedPose,
    modelId?: string
  ): void {
    const { doors } = computePlatformFacingDoors(pose, plat, modelId);
    let idx = 0;
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i];
      if (a.stopId !== plat.stopId || a.state !== 'waiting') continue;
      // Pick closest actual door across both tram sections
      let bestDoor = doors[0];
      let bestDistSq = Infinity;
      for (let dIdx = 0; dIdx < doors.length; dIdx++) {
        const d = doors[dIdx];
        const dSq = (d.thresholdX - a.x) ** 2 + (d.thresholdZ - a.z) ** 2;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestDoor = d;
        }
      }
      // Small spread within the real clear door opening (never hits body panels)
      const spread = (((idx % 3) - 1) * 0.2) * (TRAM_DOOR_SPREAD_HALF_M / 0.25);
      const tx = bestDoor.thresholdX + bestDoor.tangentX * spread;
      const tz = bestDoor.thresholdZ + bestDoor.tangentZ * spread;
      const ix = bestDoor.interiorX + bestDoor.tangentX * spread;
      const iz = bestDoor.interiorZ + bestDoor.tangentZ * spread;
      const doorLoc = worldToPlatformLocal(plat, tx, tz);
      const agentLoc = worldToPlatformLocal(plat, a.x, a.z);
      const needsVia = Math.abs(doorLoc.lz - agentLoc.lz) > 0.65;
      const viaWorld = platformLocalToWorld(plat, PLATFORM_CORRIDOR_LX, doorLoc.lz);

      a.state = 'walking_to_door';
      a.phase = 'approaching_door';
      a.targetX = tx;
      a.targetZ = tz;
      a.doorInteriorX = ix;
      a.doorInteriorZ = iz;
      a.doorStepOutX = tx;
      a.doorStepOutZ = tz;
      a.viaX = viaWorld.x;
      a.viaZ = viaWorld.z;
      a.hasViaWaypoint = needsVia;
      a.delayRemainingSec = 0.2 + (idx % 5) * 0.16;
      a.boardingProgress01 = 0;
      a.tramFloorBlend01 = 0;
      idx += 1;
    }
  }

  private spawnRunningPassengers(
    plat: PedestrianPlatformInfo,
    pose: ArticulatedPose,
    modelId?: string
  ): void {
    const { doors } = computePlatformFacingDoors(pose, plat, modelId);
    if (doors.length === 0) return;

    const rng = seededRandom(plat.stopId * 9187 + this.nextAgentId);
    const runnerCount = 1 + (Math.abs(plat.stopId) % 2); // 1 or 2 running passengers

    for (let r = 0; r < runnerCount; r++) {
      const id = this.nextAgentId++;
      const signZ = r === 0 ? 1 : -1;
      // Spawn cleanly at the open ends of the platform inside the clear walking corridor
      const startLx = PLATFORM_CORRIDOR_LX;
      const startLz = signZ * (plat.length * 0.5 + 1.8 + rng() * 1.4);
      const startWorld = platformLocalToWorld(plat, startLx, startLz);

      let bestDoor = doors[0];
      let bestDistSq = Infinity;
      for (let dIdx = 0; dIdx < doors.length; dIdx++) {
        const d = doors[dIdx];
        const dSq = (d.thresholdX - startWorld.x) ** 2 + (d.thresholdZ - startWorld.z) ** 2;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestDoor = d;
        }
      }
      const spread = (r === 0 ? 0.12 : -0.12);
      const tx = bestDoor.thresholdX + bestDoor.tangentX * spread;
      const tz = bestDoor.thresholdZ + bestDoor.tangentZ * spread;
      const ix = bestDoor.interiorX + bestDoor.tangentX * spread;
      const iz = bestDoor.interiorZ + bestDoor.tangentZ * spread;
      const doorLoc = worldToPlatformLocal(plat, tx, tz);
      const viaWorld = platformLocalToWorld(plat, PLATFORM_CORRIDOR_LX, doorLoc.lz);
      const app = buildAgentAppearance(id, rng);

      this.agents.push({
        id,
        stopId: plat.stopId,
        ...app,
        walkSpeedMs: 3.15 + rng() * 0.45,
        state: 'running_to_door',
        phase: 'approaching_door',
        x: startWorld.x,
        z: startWorld.z,
        yaw: Math.atan2(viaWorld.x - startWorld.x, viaWorld.z - startWorld.z),
        walkPhase: rng() * Math.PI * 2,
        opacity: 1,
        delayRemainingSec: 0.15 + r * 0.35,
        targetX: tx,
        targetZ: tz,
        leaveDistRemaining: 0,
        currentSpeedMs: 0,
        headYawOffset: 0,
        boardingProgress01: 0,
        tramFloorBlend01: 0,
        viaX: viaWorld.x,
        viaZ: viaWorld.z,
        hasViaWaypoint: true,
        doorInteriorX: ix,
        doorInteriorZ: iz,
        doorStepOutX: tx,
        doorStepOutZ: tz,
        isRunner: true,
      });
    }
  }

  private spawnAlightingAgent(plat: PedestrianPlatformInfo, door: TramDoorWorldPoint): void {
    const id = this.nextAgentId++;
    const rng = seededRandom(id * 1103515245);
    const spread = ((id % 3) - 1) * 0.18;
    const startX = door.interiorX + door.tangentX * spread;
    const startZ = door.interiorZ + door.tangentZ * spread;
    const stepOutX = door.thresholdX + door.normalX * DOOR_STEP_OUT_EXTRA_M + door.tangentX * spread;
    const stepOutZ = door.thresholdZ + door.normalZ * DOOR_STEP_OUT_EXTRA_M + door.tangentZ * spread;
    const app = buildAgentAppearance(id, rng);

    this.agents.push({
      id,
      stopId: plat.stopId,
      ...app,
      walkSpeedMs: 1.52 + rng() * 0.2,
      state: 'alighting',
      phase: 'alighting',
      x: startX,
      z: startZ,
      yaw: Math.atan2(door.normalX, door.normalZ),
      walkPhase: 0,
      opacity: 1,
      delayRemainingSec: 0,
      targetX: stepOutX,
      targetZ: stepOutZ,
      leaveDistRemaining: 0,
      currentSpeedMs: 1.52,
      headYawOffset: 0,
      boardingProgress01: 0,
      tramFloorBlend01: 1.0,
      viaX: stepOutX,
      viaZ: stepOutZ,
      hasViaWaypoint: false,
      doorInteriorX: startX,
      doorInteriorZ: startZ,
      doorStepOutX: stepOutX,
      doorStepOutZ: stepOutZ,
    });
  }
}

export { PassengerSystem as PedestrianSimulation };
