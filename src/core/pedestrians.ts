import type { Vec2 } from './trackGraph.ts';
import type { ControlledIntersection, RoadLightAspect } from './trafficSignals.ts';
import type { ArticulatedPose } from './tramPhysics.ts';

export type PedestrianState =
  | 'waiting'
  | 'walking_to_door'
  | 'running_to_door'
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
  readonly normalX: number;
  readonly normalZ: number;
  readonly side: -1 | 1;
}

export interface PedestrianAgent {
  readonly id: number;
  readonly stopId: number;
  readonly coatColor: number;
  readonly pantsColor: number;
  readonly heightScale: number;
  readonly walkSpeedMs: number;
  state: PedestrianState;
  x: number;
  z: number;
  yaw: number;
  walkPhase: number;
  opacity: number;
  delayRemainingSec: number;
  targetX: number;
  targetZ: number;
  leaveDistRemaining: number;
  isRunner?: boolean;
}

export interface PedestrianStepInput {
  readonly tramPos: Vec2;
  readonly tramNosePos: Vec2;
  readonly tramSpeedMs: number;
  readonly doorsOpen: boolean;
  readonly activeStopId: number | null;
  readonly pose: ArticulatedPose;
  readonly getRoadAspect?: (intersectionId: string) => RoadLightAspect;
}

export interface PedestrianStepResult {
  readonly boardedDelta: number;
  readonly runnerBoardedDelta: number;
  readonly alightedDelta: number;
  readonly activeCount: number;
}

const ACTIVATE_RADIUS_M = 180;
const DEACTIVATE_RADIUS_M = 215;
const CROSSWALK_ACTIVATE_RADIUS_M = 145;
const CROSSWALK_DEACTIVATE_RADIUS_M = 175;
const MAX_CROSSWALK_PEDESTRIANS = 16;
const APPROACH_TURN_RADIUS_M = 45;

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
const DOOR_LOCAL_Z: readonly number[] = [-2.4, 2.2];
const DOOR_THRESHOLD_OFFSET_X = 1.26;
const COAT_PALETTE: readonly number[] = [
  0x2563eb, 0xdc2626, 0x059669, 0xd97706, 0x475569, 0x7c3aed, 0x0891b2, 0xbe123c,
];
const PANTS_PALETTE: readonly number[] = [0x1e293b, 0x334155, 0x0f172a, 0x3f3f46];

function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

export function computePlatformFacingDoors(
  pose: ArticulatedPose,
  platform: PedestrianPlatformInfo
): { side: -1 | 1; doors: TramDoorWorldPoint[] } {
  const jh = pose.joint.heading;
  // In Three.js rotation.y = h, local +X maps to (cos h, -sin h)
  const posNormalX = Math.cos(jh);
  const posNormalZ = -Math.sin(jh);
  const toPlatX = platform.x - pose.joint.x;
  const toPlatZ = platform.z - pose.joint.z;
  const side: -1 | 1 = toPlatX * posNormalX + toPlatZ * posNormalZ >= 0 ? 1 : -1;

  const sections = [pose.frontSection, pose.rearSection];
  const doors: TramDoorWorldPoint[] = [];
  for (const sec of sections) {
    const c = Math.cos(sec.heading);
    const s = Math.sin(sec.heading);
    const lx = side * DOOR_THRESHOLD_OFFSET_X;
    for (const lz of DOOR_LOCAL_Z) {
      doors.push({
        x: sec.x + lx * c + lz * s,
        z: sec.z - lx * s + lz * c,
        normalX: side * c,
        normalZ: -side * s,
        side,
      });
    }
  }
  return { side, doors };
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

export class PedestrianSimulation {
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

  getActiveAgents(): readonly PedestrianAgent[] {
    return this.agents;
  }

  step(dt: number, input: PedestrianStepInput): PedestrianStepResult {
    const clampedDt = Math.max(0, Math.min(0.25, dt));
    let boardedDelta = 0;
    let runnerBoardedDelta = 0;
    let alightedDelta = 0;

    // 1. Activate nearby platforms (<= 180m) & deactivate far ones (> 215m)
    for (const plat of this.platforms.values()) {
      const dist = Math.hypot(plat.x - input.tramPos.x, plat.z - input.tramPos.z);
      if (dist <= ACTIVATE_RADIUS_M && !this.activeStops.has(plat.stopId)) {
        this.activeStops.add(plat.stopId);
        this.spawnWaitingCrowd(plat);
      } else if (dist > DEACTIVATE_RADIUS_M && this.activeStops.has(plat.stopId)) {
        this.activeStops.delete(plat.stopId);
        this.agents = this.agents.filter((a) => a.stopId !== plat.stopId);
      }
      if (dist > 45 && this.servicedVisitStops.has(plat.stopId)) {
        this.servicedVisitStops.delete(plat.stopId);
      }
    }

    // 1b. Activate / deactivate nearby crosswalks (zero-alloc scan)
    for (let i = 0; i < this.crosswalks.length; i++) {
      const cw = this.crosswalks[i];
      const dist = Math.hypot(cw.x - input.tramPos.x, cw.z - input.tramPos.z);
      if (
        dist <= CROSSWALK_ACTIVATE_RADIUS_M &&
        !this.activeCrosswalkIds.has(cw.id) &&
        this.activeCrosswalkPedCount < MAX_CROSSWALK_PEDESTRIANS
      ) {
        this.activeCrosswalkIds.add(cw.id);
        this.spawnCrosswalkPedestrians(cw, i);
      } else if (dist > CROSSWALK_DEACTIVATE_RADIUS_M && this.activeCrosswalkIds.has(cw.id)) {
        this.activeCrosswalkIds.delete(cw.id);
        for (let j = this.agents.length - 1; j >= 0; j--) {
          const ag = this.agents[j];
          const meta = this.crosswalkMetaByAgentId.get(ag.id);
          if (meta && meta.crosswalk.id === cw.id) {
            this.crosswalkMetaByAgentId.delete(ag.id);
            this.agents.splice(j, 1);
            this.activeCrosswalkPedCount = Math.max(0, this.activeCrosswalkPedCount - 1);
          }
        }
      }
    }

    const canBoardOrAlight =
      input.doorsOpen &&
      Math.abs(input.tramSpeedMs) < 0.35 &&
      input.activeStopId !== null &&
      this.platforms.has(input.activeStopId);

    // 2. Schedule alighting & running passengers once when doors open at an unvisited stop
    if (canBoardOrAlight && input.activeStopId !== null) {
      const activePlat = this.platforms.get(input.activeStopId)!;
      if (!this.servicedVisitStops.has(activePlat.stopId)) {
        this.servicedVisitStops.add(activePlat.stopId);
        const alightCount = 2 + (Math.abs(activePlat.stopId) * 3) % 5; // 2..6 passengers
        this.alightSchedule = {
          stopId: activePlat.stopId,
          remaining: alightCount,
          cooldownSec: 0.25,
          doorCursor: 0,
        };
        this.assignWaitingToDoors(activePlat, input.pose);
        this.spawnRunningPassengers(activePlat, input.pose);
      }
    }

    // 3. Safety abort if doors closed or tram is moving
    if (!canBoardOrAlight) {
      this.alightSchedule = null;
      for (const a of this.agents) {
        if (a.state === 'walking_to_door') {
          a.state = 'waiting';
          a.delayRemainingSec = 0;
          const plat = this.platforms.get(a.stopId);
          if (plat) {
            const loc = worldToPlatformLocal(plat, a.x, a.z);
            const clampedLx = Math.max(-plat.width * 0.5 + 0.36, loc.lx);
            const clamped = platformLocalToWorld(plat, clampedLx, loc.lz);
            a.x = clamped.x;
            a.z = clamped.z;
            a.yaw = Math.atan2(-Math.cos(plat.angle), Math.sin(plat.angle));
          }
        } else if (a.state === 'running_to_door') {
          // Stop safely clear of tram body when driver closes doors early
          a.state = 'missed_stopped';
          a.delayRemainingSec = 1.6;
          const plat = this.platforms.get(a.stopId);
          if (plat) {
            const loc = worldToPlatformLocal(plat, a.x, a.z);
            const safeLx = Math.max(-plat.width * 0.5 + 0.48, loc.lx);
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
          const { doors } = computePlatformFacingDoors(input.pose, plat);
          const door = doors[this.alightSchedule.doorCursor % doors.length];
          this.alightSchedule.doorCursor += 1;
          this.alightSchedule.remaining -= 1;
          this.alightSchedule.cooldownSec = 0.35 + (this.alightSchedule.doorCursor % 3) * 0.1;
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
          a.delayRemainingSec = Math.max(0, a.delayRemainingSec - clampedDt);
          const roadAspect = input.getRoadAspect
            ? input.getRoadAspect(cw.intersectionId)
            : 'red';
          const tramNear =
            Math.hypot(input.tramPos.x - cw.x, input.tramPos.z - cw.z) <= 28;
          if (
            a.delayRemainingSec <= 0 &&
            (roadAspect === 'red' || (!tramNear && !input.getRoadAspect))
          ) {
            const destSide: -1 | 1 = meta.side === 1 ? -1 : 1;
            meta.side = destSide;
            a.targetX = cw.x + cw.crossDirX * cw.halfWidth * destSide;
            a.targetZ = cw.z + cw.crossDirZ * cw.halfWidth * destSide;
            a.state = 'crossing_road';
            a.yaw = Math.atan2(a.targetX - a.x, a.targetZ - a.z);
          }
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
          a.delayRemainingSec = 5.0 + (a.id % 6);
          a.yaw = Math.atan2(cw.x - a.x, cw.z - a.z);
        } else {
          a.x += (dx / dist) * stepDist;
          a.z += (dz / dist) * stepDist;
          a.yaw = Math.atan2(dx, dz);
          a.walkPhase += clampedDt * 8.2;
        }
        survivors.push(a);
        continue;
      }

      const plat = this.platforms.get(a.stopId);
      if (!plat) continue;

      if (a.state === 'waiting') {
        const distToNose = Math.hypot(input.tramNosePos.x - a.x, input.tramNosePos.z - a.z);
        if (distToNose <= APPROACH_TURN_RADIUS_M) {
          a.yaw = Math.atan2(input.tramNosePos.x - a.x, input.tramNosePos.z - a.z);
        }
        survivors.push(a);
        continue;
      }

      if (a.state === 'missed_stopped') {
        a.delayRemainingSec -= clampedDt;
        if (a.delayRemainingSec <= 0) {
          a.state = 'leaving';
          const exitPt = platformLocalToWorld(plat, plat.width * 0.5 + 2.4, (a.id % 2 === 0 ? 1 : -1) * (plat.length * 0.45));
          a.targetX = exitPt.x;
          a.targetZ = exitPt.z;
        }
        survivors.push(a);
        continue;
      }

      if (a.state === 'walking_to_door' || a.state === 'running_to_door') {
        if (a.delayRemainingSec > 0) {
          a.delayRemainingSec = Math.max(0, a.delayRemainingSec - clampedDt);
          survivors.push(a);
          continue;
        }
        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        if (dist <= Math.max(0.42, stepDist)) {
          a.state = 'boarded';
          if (a.isRunner) {
            runnerBoardedDelta += 1;
          } else {
            boardedDelta += 1;
          }
          continue;
        }
        a.x += (dx / dist) * stepDist;
        a.z += (dz / dist) * stepDist;
        a.yaw = Math.atan2(dx, dz);
        a.walkPhase += clampedDt * (a.state === 'running_to_door' ? 14.0 : 8.5);
        survivors.push(a);
        continue;
      }

      if (a.state === 'alighting') {
        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        if (dist <= Math.max(0.25, stepDist)) {
          a.x = a.targetX;
          a.z = a.targetZ;
          a.state = 'leaving';
          const signZ = (a.id % 2 === 0 ? 1 : -1) * (plat.length * 0.42);
          const exitPt = platformLocalToWorld(plat, plat.width * 0.5 + 1.8, signZ);
          a.targetX = exitPt.x;
          a.targetZ = exitPt.z;
          a.leaveDistRemaining = Math.hypot(exitPt.x - a.x, exitPt.z - a.z);
          survivors.push(a);
          continue;
        }
        a.x += (dx / dist) * stepDist;
        a.z += (dz / dist) * stepDist;
        a.yaw = Math.atan2(dx, dz);
        a.walkPhase += clampedDt * 8.5;
        survivors.push(a);
        continue;
      }

      if (a.state === 'leaving') {
        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        const stepDist = a.walkSpeedMs * clampedDt;
        if (dist <= Math.max(0.25, stepDist)) {
          continue;
        }
        a.x += (dx / dist) * stepDist;
        a.z += (dz / dist) * stepDist;
        a.yaw = Math.atan2(dx, dz);
        a.walkPhase += clampedDt * 8.0;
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

  private spawnCrosswalkPedestrians(cw: CrosswalkInfo, idx: number): void {
    const count = idx % 3 === 0 ? 2 : 1;
    const rng = seededRandom((idx + 1) * 9187 + cw.id.length * 131);
    for (let k = 0; k < count; k++) {
      if (this.activeCrosswalkPedCount >= MAX_CROSSWALK_PEDESTRIANS) break;
      const side: -1 | 1 = (idx + k) % 2 === 0 ? 1 : -1;
      const offsetAlong = (k === 0 ? 0 : 0.75) * (side === 1 ? 1 : -1);
      const startX = cw.x + cw.crossDirX * cw.halfWidth * side - cw.crossDirZ * offsetAlong * 0.4;
      const startZ = cw.z + cw.crossDirZ * cw.halfWidth * side + cw.crossDirX * offsetAlong * 0.4;
      const id = this.nextAgentId++;
      this.agents.push({
        id,
        stopId: -1000 - idx,
        coatColor: COAT_PALETTE[Math.floor(rng() * COAT_PALETTE.length)],
        pantsColor: PANTS_PALETTE[Math.floor(rng() * PANTS_PALETTE.length)],
        heightScale: 0.94 + rng() * 0.12,
        walkSpeedMs: 1.25 + rng() * 0.3,
        state: 'crossing_wait',
        x: startX,
        z: startZ,
        yaw: Math.atan2(cw.x - startX, cw.z - startZ),
        walkPhase: rng() * Math.PI * 2,
        opacity: 1,
        delayRemainingSec: 2.0 + rng() * 3.0,
        targetX: startX,
        targetZ: startZ,
        leaveDistRemaining: 0,
      });
      this.crosswalkMetaByAgentId.set(id, { crosswalk: cw, side });
      this.activeCrosswalkPedCount++;
    }
  }

  private spawnWaitingCrowd(plat: PedestrianPlatformInfo): void {
    const rng = seededRandom(plat.stopId * 2654435761);
    const count = 3 + (Math.abs(plat.stopId) * 7) % 10; // 3..12 waiting passengers
    const trackFacingYaw = Math.atan2(-Math.cos(plat.angle), Math.sin(plat.angle));
    const maxZ = Math.max(2.5, plat.length * 0.4);

    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) - 0.5 : 0;
      let lz = t * maxZ * 1.8 + (rng() - 0.5) * 0.9;
      lz = Math.max(-maxZ, Math.min(maxZ, lz));
      // Keep clear of shelter back glass (+0.72) & yellow safety rim (-0.84)
      const lx = Math.abs(lz) < 2.2 ? -0.35 + rng() * 0.45 : -0.35 + rng() * 0.72;
      const world = platformLocalToWorld(plat, lx, lz);

      this.agents.push({
        id: this.nextAgentId++,
        stopId: plat.stopId,
        coatColor: COAT_PALETTE[Math.floor(rng() * COAT_PALETTE.length)],
        pantsColor: PANTS_PALETTE[Math.floor(rng() * PANTS_PALETTE.length)],
        heightScale: 0.93 + rng() * 0.14,
        walkSpeedMs: 1.38 + rng() * 0.28,
        state: 'waiting',
        x: world.x,
        z: world.z,
        yaw: trackFacingYaw + (rng() - 0.5) * 0.35,
        walkPhase: rng() * Math.PI * 2,
        opacity: 1,
        delayRemainingSec: 0,
        targetX: world.x,
        targetZ: world.z,
        leaveDistRemaining: 0,
      });
    }
  }

  private assignWaitingToDoors(plat: PedestrianPlatformInfo, pose: ArticulatedPose): void {
    const { doors } = computePlatformFacingDoors(pose, plat);
    let idx = 0;
    for (const a of this.agents) {
      if (a.stopId !== plat.stopId || a.state !== 'waiting') continue;
      // Pick closest open door
      let bestDoor = doors[0];
      let bestDistSq = Infinity;
      for (const d of doors) {
        const dSq = (d.x - a.x) ** 2 + (d.z - a.z) ** 2;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestDoor = d;
        }
      }
      a.state = 'walking_to_door';
      a.targetX = bestDoor.x;
      a.targetZ = bestDoor.z;
      a.delayRemainingSec = (idx % 6) * 0.18;
      idx += 1;
    }
  }

  private spawnRunningPassengers(plat: PedestrianPlatformInfo, pose: ArticulatedPose): void {
    const { doors } = computePlatformFacingDoors(pose, plat);
    if (doors.length === 0) return;

    const rng = seededRandom(plat.stopId * 9187 + this.nextAgentId);
    const runnerCount = 1 + (Math.abs(plat.stopId) % 2); // 1 or 2 running passengers

    for (let r = 0; r < runnerCount; r++) {
      const id = this.nextAgentId++;
      const signZ = r === 0 ? 1 : -1;
      const startLx = plat.width * 0.5 + 2.8 + rng() * 2.2;
      const startLz = signZ * (plat.length * 0.5 + 2.5 + rng() * 2.0);
      const startWorld = platformLocalToWorld(plat, startLx, startLz);

      let bestDoor = doors[0];
      let bestDistSq = Infinity;
      for (const d of doors) {
        const dSq = (d.x - startWorld.x) ** 2 + (d.z - startWorld.z) ** 2;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestDoor = d;
        }
      }

      this.agents.push({
        id,
        stopId: plat.stopId,
        coatColor: COAT_PALETTE[Math.floor(rng() * COAT_PALETTE.length)],
        pantsColor: PANTS_PALETTE[Math.floor(rng() * PANTS_PALETTE.length)],
        heightScale: 0.94 + rng() * 0.12,
        walkSpeedMs: 3.15 + rng() * 0.45,
        state: 'running_to_door',
        x: startWorld.x,
        z: startWorld.z,
        yaw: Math.atan2(bestDoor.x - startWorld.x, bestDoor.z - startWorld.z),
        walkPhase: rng() * Math.PI * 2,
        opacity: 1,
        delayRemainingSec: 0.15 + r * 0.35,
        targetX: bestDoor.x,
        targetZ: bestDoor.z,
        leaveDistRemaining: 0,
        isRunner: true,
      });
    }
  }

  private spawnAlightingAgent(plat: PedestrianPlatformInfo, door: TramDoorWorldPoint): void {
    const id = this.nextAgentId++;
    const rng = seededRandom(id * 1103515245);
    const stepOutX = door.x + door.normalX * 1.15;
    const stepOutZ = door.z + door.normalZ * 1.15;

    this.agents.push({
      id,
      stopId: plat.stopId,
      coatColor: COAT_PALETTE[Math.floor(rng() * COAT_PALETTE.length)],
      pantsColor: PANTS_PALETTE[Math.floor(rng() * PANTS_PALETTE.length)],
      heightScale: 0.94 + rng() * 0.13,
      walkSpeedMs: 1.42 + rng() * 0.25,
      state: 'alighting',
      x: door.x,
      z: door.z,
      yaw: Math.atan2(door.normalX, door.normalZ),
      walkPhase: 0,
      opacity: 1,
      delayRemainingSec: 0,
      targetX: stepOutX,
      targetZ: stepOutZ,
      leaveDistRemaining: 0,
    });
  }
}
