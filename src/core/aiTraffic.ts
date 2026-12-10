import type { Vec2 } from './trackGraph.ts';
import type { NetworkTramPosition, TrackNetwork } from './trackNetwork.ts';
import type { ArticulatedPose } from './tramPhysics.ts';
import type { RoadLike, RoadSignalApproach, TrafficSignalManager } from './trafficSignals.ts';

export type AiCarKind = 'sedan' | 'hatchback' | 'van' | 'bus';

export interface AiCarState {
  id: number;
  roadId: number;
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
}

export interface AiTramState {
  id: number;
  lineNumber: string;
  destination: string;
  position: NetworkTramPosition;
  speedMs: number;
  maxSpeedMs: number;
  pose: ArticulatedPose;
  waitTimerSec: number;
  braking: boolean;
}

export interface AiCarSpeedQuery {
  readonly maxSpeedMs: number;
  readonly distanceToRedLightMeters: number | null;
  readonly distanceToTramMeters: number | null;
  readonly distanceToLeadCarMeters: number | null;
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

/**
 * Pure braking/speed target calculation for AI road vehicles.
 */
export function computeAiCarTargetSpeed(query: AiCarSpeedQuery): number {
  let target = query.maxSpeedMs;

  if (query.distanceToTramMeters !== null && query.distanceToTramMeters <= 25) {
    if (query.distanceToTramMeters <= 12) {
      return 0;
    }
    target = Math.min(target, Math.max(0, (query.distanceToTramMeters - 12) * 0.55));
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

interface DrivableRoad {
  readonly id: number;
  readonly highway: string;
  readonly points: readonly Vec2[];
  readonly cumulativeLengths: readonly number[];
  readonly totalLength: number;
  readonly midX: number;
  readonly midZ: number;
}

function buildDrivableRoads(roads: readonly RoadLike[]): DrivableRoad[] {
  const out: DrivableRoad[] = [];
  const seenIds = new Set<number>();

  for (const r of roads) {
    if (seenIds.has(r.id) || !DRIVABLE_HIGHWAYS.has(r.highway) || r.points.length < 2) {
      continue;
    }
    seenIds.add(r.id);

    const pts: Vec2[] = [];
    const cum: number[] = [0];
    let total = 0;
    for (let i = 0; i < r.points.length; i++) {
      const p = { x: r.points[i][0], z: r.points[i][1] };
      if (i > 0) {
        const d = Math.hypot(p.x - pts[pts.length - 1].x, p.z - pts[pts.length - 1].z);
        if (d < 0.25) continue;
        total += d;
        cum.push(total);
      }
      pts.push(p);
    }

    if (pts.length < 2 || total < 42) {
      continue;
    }
    const mid = pts[Math.floor(pts.length / 2)];
    out.push({
      id: r.id,
      highway: r.highway,
      points: pts,
      cumulativeLengths: cum,
      totalLength: total,
      midX: mid.x,
      midZ: mid.z,
    });
  }

  return out;
}

function sampleRoad(
  road: DrivableRoad,
  distance: number,
  direction: 1 | -1
): { x: number; z: number; tx: number; tz: number; heading: number } {
  const clamped = Math.max(0, Math.min(road.totalLength, distance));
  const cum = road.cumulativeLengths;
  let lo = 0;
  let hi = cum.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= clamped) lo = mid;
    else hi = mid - 1;
  }

  const a = road.points[lo];
  const b = road.points[lo + 1];
  const segLen = cum[lo + 1] - cum[lo];
  const t = segLen > 1e-5 ? (clamped - cum[lo]) / segLen : 0;
  const cx = a.x + (b.x - a.x) * t;
  const cz = a.z + (b.z - a.z) * t;

  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  const tx = (dx / len) * direction;
  const tz = (dz / len) * direction;
  const rightX = -tz;
  const rightZ = tx;

  return {
    x: cx + rightX * RIGHT_LANE_OFFSET_METERS,
    z: cz + rightZ * RIGHT_LANE_OFFSET_METERS,
    tx,
    tz,
    heading: Math.atan2(tx, tz),
  };
}

export class AiTrafficManager {
  private readonly network: TrackNetwork;
  private drivableRoads: DrivableRoad[] = [];
  private readonly roadsById = new Map<number, DrivableRoad>();
  private readonly cars: AiCarState[] = [];
  private readonly trams: AiTramState[] = [];
  private readonly targetCarCount: number;

  constructor(
    network: TrackNetwork,
    initialRoads: readonly RoadLike[],
    playerFocus: Vec2,
    options: { targetCarCount?: number; targetTramCount?: number } = {}
  ) {
    this.network = network;
    this.targetCarCount = options.targetCarCount ?? 26;
    const targetTramCount = options.targetTramCount ?? 4;

    this.setActiveRoads(initialRoads, playerFocus);
    this.spawnInitialTrams(playerFocus, targetTramCount);
  }

  setActiveRoads(roads: readonly RoadLike[], playerFocus: Vec2): void {
    this.drivableRoads = buildDrivableRoads(roads);
    this.roadsById.clear();
    for (const r of this.drivableRoads) {
      this.roadsById.set(r.id, r);
    }

    if (this.cars.length === 0 && this.drivableRoads.length > 0) {
      this.spawnInitialCars(playerFocus);
    }
  }

  getCars(): readonly AiCarState[] {
    return this.cars;
  }

  getTrams(): readonly AiTramState[] {
    return this.trams;
  }

  private spawnInitialCars(focus: Vec2): void {
    const candidates = [...this.drivableRoads].sort(
      (a, b) =>
        Math.hypot(a.midX - focus.x, a.midZ - focus.z) -
        Math.hypot(b.midX - focus.x, b.midZ - focus.z)
    );
    const pool = candidates.filter((r) => Math.hypot(r.midX - focus.x, r.midZ - focus.z) < 620);
    const usable = pool.length > 0 ? pool : candidates;
    if (usable.length === 0) return;

    const kinds: AiCarKind[] = ['sedan', 'hatchback', 'sedan', 'van', 'bus', 'hatchback'];
    for (let i = 0; i < this.targetCarCount; i++) {
      const road = usable[(i * 3) % usable.length];
      const dist = ((i * 29) % Math.max(10, Math.floor(road.totalLength - 16))) + 8;
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const sample = sampleRoad(road, dist, dir);
      const kind = kinds[i % kinds.length];
      const maxSpeedMs =
        road.highway === 'primary' || road.highway === 'secondary' ? 12.5 : 9.8;

      this.cars.push({
        id: i + 1,
        roadId: road.id,
        kind,
        colorHex: CAR_COLORS[i % CAR_COLORS.length],
        direction: dir,
        distanceAlongRoad: dist,
        speedMs: maxSpeedMs * 0.65,
        maxSpeedMs: kind === 'bus' ? Math.min(maxSpeedMs, 10.5) : maxSpeedMs,
        x: sample.x,
        z: sample.z,
        heading: sample.heading,
        braking: false,
      });
    }
  }

  private spawnInitialTrams(playerFocus: Vec2, count: number): void {
    const edges = this.network.getEdges().filter((e) => e.length >= 65);
    if (edges.length === 0) return;

    const lineSpecs = [
      { lineNumber: '1', destination: 'Výškovice' },
      { lineNumber: '2', destination: 'Hlavní nádraží' },
      { lineNumber: '4', destination: 'Martinov' },
      { lineNumber: '8', destination: 'Poruba, Vřesinská' },
      { lineNumber: '12', destination: 'Dubina' },
    ];

    // Spread AI trams across distinct edges far enough from player & from each other
    const sortedEdges = [...edges].sort((a, b) => b.length - a.length);
    const placedCenters: Vec2[] = [playerFocus];

    for (const edge of sortedEdges) {
      if (this.trams.length >= count) break;
      const offset = edge.length * 0.5;
      const forward: 1 | -1 = this.trams.length % 2 === 0 ? 1 : -1;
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
        lineNumber: spec.lineNumber,
        destination: spec.destination,
        position: pos,
        speedMs: 6.5,
        maxSpeedMs: 11.8, // ~42.5 km/h
        pose: this.network.computeArticulatedPose(pos),
        waitTimerSec: 0,
        braking: false,
      });
    }
  }

  private relocateCarNearPlayer(car: AiCarState, playerPos: Vec2, seed: number): void {
    const candidates = this.drivableRoads.filter((r) => {
      const d = Math.hypot(r.midX - playerPos.x, r.midZ - playerPos.z);
      return d >= 110 && d <= 480;
    });
    if (candidates.length === 0) return;

    const road = candidates[Math.abs(seed) % candidates.length];
    car.roadId = road.id;
    car.direction = seed % 2 === 0 ? 1 : -1;
    car.distanceAlongRoad = car.direction === 1 ? 6 : Math.max(6, road.totalLength - 6);
    car.speedMs = 6.0;
    const sample = sampleRoad(road, car.distanceAlongRoad, car.direction);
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

    const allTramsForCarCheck: { x: number; z: number; frontX: number; frontZ: number }[] = [
      {
        x: playerPose.joint.x,
        z: playerPose.joint.z,
        frontX: playerPose.frontSection.x,
        frontZ: playerPose.frontSection.z,
      },
      ...this.trams.map((t) => ({
        x: t.pose.joint.x,
        z: t.pose.joint.z,
        frontX: t.pose.frontSection.x,
        frontZ: t.pose.frontSection.z,
      })),
    ];

    // 1. Step AI Trams
    for (let i = 0; i < this.trams.length; i++) {
      const tram = this.trams[i];
      if (tram.waitTimerSec > 0) {
        tram.waitTimerSec = Math.max(0, tram.waitTimerSec - clampedDt);
        tram.speedMs = 0;
        tram.braking = true;
        if (tram.waitTimerSec === 0) {
          const edge = this.network.getEdge(tram.position.edgeId);
          if (edge) {
            const newForward: 1 | -1 = tram.position.forward === 1 ? -1 : 1;
            tram.position = {
              edgeId: edge.id,
              forward: newForward,
              offsetOnEdge: Math.max(1, edge.length - tram.position.offsetOnEdge),
              passedEdges: [],
            };
            tram.pose = this.network.computeArticulatedPose(tram.position);
          }
        }
        continue;
      }

      // Upcoming red signal
      const signal = signalManager.findUpcomingTramSignal(tram.position, this.network, 48);
      const stopSigDist = signal && signal.aspect === 'stop' ? signal.distanceMeters : null;

      // Nearest tram ahead in front cone
      const fwdX = Math.sin(tram.pose.frontSection.heading);
      const fwdZ = Math.cos(tram.pose.frontSection.heading);
      let obstacleDist: number | null = null;
      const checkObstacle = (ox: number, oz: number): void => {
        const dx = ox - tram.pose.joint.x;
        const dz = oz - tram.pose.joint.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        if (along > 0 && along < 62 && lat < 4.5) {
          obstacleDist = obstacleDist === null ? along : Math.min(obstacleDist, along);
        }
      };

      checkObstacle(playerPose.joint.x, playerPose.joint.z);
      checkObstacle(playerPose.frontSection.x, playerPose.frontSection.z);
      checkObstacle(playerPose.rearSection.x, playerPose.rearSection.z);
      for (let j = 0; j < this.trams.length; j++) {
        if (i === j) continue;
        checkObstacle(this.trams[j].pose.joint.x, this.trams[j].pose.joint.z);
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

      if (nearDeadEnd) {
        targetSpeed = Math.min(targetSpeed, Math.max(0, (distToEdgeEnd - 13) * 0.6));
      }

      const accel = targetSpeed > tram.speedMs ? 1.15 : -2.6;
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
      tram.pose = this.network.computeArticulatedPose(tram.position);
    }

    // 2. Step AI Cars
    const nearbyRoadSignals: RoadSignalApproach[] = signalManager.getRoadApproachesNear(
      playerPose.joint.x,
      playerPose.joint.z,
      650
    );

    for (let i = 0; i < this.cars.length; i++) {
      const car = this.cars[i];
      let road = this.roadsById.get(car.roadId);
      if (
        !road ||
        Math.hypot(car.x - playerPose.joint.x, car.z - playerPose.joint.z) > 680
      ) {
        this.relocateCarNearPlayer(car, playerPose.joint, i * 17 + Math.floor(car.x));
        road = this.roadsById.get(car.roadId);
        if (!road) continue;
      }

      const sample = sampleRoad(road, car.distanceAlongRoad, car.direction);
      const fwdX = sample.tx;
      const fwdZ = sample.tz;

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
        if (along >= 0 && along <= 30 && lat <= 4.8) {
          redLightDist = redLightDist === null ? along : Math.min(redLightDist, along);
        }
      }

      // Tram crossing ahead
      let tramDist: number | null = null;
      for (const t of allTramsForCarCheck) {
        for (const pt of [
          { x: t.x, z: t.z },
          { x: t.frontX, z: t.frontZ },
        ]) {
          const dx = pt.x - car.x;
          const dz = pt.z - car.z;
          const along = dx * fwdX + dz * fwdZ;
          const lat = Math.abs(dx * -fwdZ + dz * fwdX);
          if (along >= -2 && along <= 26 && lat <= 4.2) {
            const clampedAlong = Math.max(0, along);
            tramDist = tramDist === null ? clampedAlong : Math.min(tramDist, clampedAlong);
          }
        }
      }

      // Lead car ahead
      let leadCarDist: number | null = null;
      for (let j = 0; j < this.cars.length; j++) {
        if (i === j) continue;
        const other = this.cars[j];
        const dx = other.x - car.x;
        const dz = other.z - car.z;
        const along = dx * fwdX + dz * fwdZ;
        const lat = Math.abs(dx * -fwdZ + dz * fwdX);
        if (along > 0 && along <= 20 && lat <= 2.3) {
          leadCarDist = leadCarDist === null ? along : Math.min(leadCarDist, along);
        }
      }

      const targetSpeed = computeAiCarTargetSpeed({
        maxSpeedMs: car.maxSpeedMs,
        distanceToRedLightMeters: redLightDist,
        distanceToTramMeters: tramDist,
        distanceToLeadCarMeters: leadCarDist,
      });

      if (targetSpeed > car.speedMs) {
        car.speedMs = Math.min(targetSpeed, car.speedMs + 2.6 * clampedDt);
        car.braking = false;
      } else {
        car.speedMs = Math.max(targetSpeed, car.speedMs - 5.8 * clampedDt);
        car.braking = car.speedMs > targetSpeed + 0.15 || targetSpeed === 0;
      }

      car.distanceAlongRoad += car.direction * car.speedMs * clampedDt;
      if (car.distanceAlongRoad >= road.totalLength - 4) {
        car.distanceAlongRoad = road.totalLength - 4;
        car.direction = -1;
        car.speedMs *= 0.4;
      } else if (car.distanceAlongRoad <= 4) {
        car.distanceAlongRoad = 4;
        car.direction = 1;
        car.speedMs *= 0.4;
      }

      const nextSample = sampleRoad(road, car.distanceAlongRoad, car.direction);
      car.x = nextSample.x;
      car.z = nextSample.z;
      car.heading = nextSample.heading;
    }
  }

  private advanceNetworkTram(
    pos: NetworkTramPosition,
    deltaMeters: number
  ): { position: NetworkTramPosition; hitDeadEnd: boolean } {
    if (deltaMeters <= 0) {
      return { position: pos, hitDeadEnd: false };
    }
    let edgeId = pos.edgeId;
    let forward = pos.forward;
    let rem = pos.offsetOnEdge + deltaMeters;
    const history = [...pos.passedEdges];

    let edge = this.network.getEdge(edgeId);
    if (!edge) {
      return { position: pos, hitDeadEnd: true };
    }

    let guard = 0;
    while (rem > edge.length && guard++ < 16) {
      const next = this.network.getNextDirectedEdge(edgeId, forward);
      if (!next) {
        return {
          position: {
            edgeId,
            forward,
            offsetOnEdge: Math.max(0, edge.length - 12.5),
            passedEdges: history.slice(-6),
          },
          hitDeadEnd: true,
        };
      }
      history.push({ edgeId, forward });
      rem -= edge.length;
      edgeId = next.edgeId;
      forward = next.forward;
      edge = this.network.getEdge(edgeId)!;
    }

    return {
      position: {
        edgeId,
        forward,
        offsetOnEdge: Math.min(edge.length, rem),
        passedEdges: history.slice(-6),
      },
      hitDeadEnd: false,
    };
  }
}
