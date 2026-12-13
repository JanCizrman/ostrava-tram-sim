import { normalizeAngleRad } from './derailmentPhysics.ts';
import type { Obb2D } from './collision.ts';
import type { ArticulatedPose, Pose2D } from './tramPhysics.ts';

export interface TramDoorSpec {
  readonly id: string;
  readonly v: number;
  readonly side: 1 | -1;
  readonly halfWidth: number;
}

export interface TramWalkLayout {
  readonly aisleMinV: number;
  readonly aisleMaxV: number;
  readonly aisleHalfWidth: number;
  readonly vestibuleHalfWidth: number;
  readonly bodyHalfWidth: number;
  readonly floorY: number;
  readonly eyeHeight: number;
  readonly cabDoorV: number;
  readonly outsideRadius: number;
  readonly doors: readonly TramDoorSpec[];
}

/**
 * Matches `TRAM_INTERIOR_LAYOUT` in `src/render/tramInterior.ts`.
 * `u > 0` = local `+X` = left side in travel direction; `u < 0` = right/curb side.
 */
export const DEFAULT_TRAM_WALK_LAYOUT: TramWalkLayout = {
  aisleMinV: -10.8,
  aisleMaxV: 9.55,
  aisleHalfWidth: 0.45,
  vestibuleHalfWidth: 1.05,
  bodyHalfWidth: 1.23,
  floorY: 0.6,
  eyeHeight: 1.65,
  cabDoorV: 9.8,
  outsideRadius: 35,
  doors: [
    { id: 'front_fwd_r', v: 8.4, side: -1, halfWidth: 0.65 },
    { id: 'front_fwd_l', v: 8.4, side: 1, halfWidth: 0.65 },
    { id: 'front_aft_r', v: 3.8, side: -1, halfWidth: 0.65 },
    { id: 'front_aft_l', v: 3.8, side: 1, halfWidth: 0.65 },
    { id: 'rear_fwd_r', v: -4.0, side: -1, halfWidth: 0.65 },
    { id: 'rear_fwd_l', v: -4.0, side: 1, halfWidth: 0.65 },
    { id: 'rear_aft_r', v: -8.6, side: -1, halfWidth: 0.65 },
    { id: 'rear_aft_l', v: -8.6, side: 1, halfWidth: 0.65 },
  ],
};

export type PlayerMode = 'cab' | 'onFoot';
export type PlayerLocation = 'inside' | 'outside';

export interface PlayerTransition {
  readonly kind: 'stepOut' | 'stepIn';
  readonly t: number;
  readonly door: string;
}

export interface PlayerState {
  readonly mode: PlayerMode;
  readonly location: PlayerLocation;
  readonly v: number;
  readonly u: number;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly walkPhase: number;
  readonly speed: number;
  readonly transition: PlayerTransition | null;
}

export interface PlayerInput {
  readonly forward: number;
  readonly right: number;
  readonly sprint: boolean;
  readonly lookDX: number;
  readonly lookDY: number;
}

export interface PlayerStepContext {
  readonly layout: TramWalkLayout;
  readonly pose: ArticulatedPose;
  readonly doorsOpen: boolean;
  readonly tramObbs: readonly Obb2D[];
}

const STEP_OUT_DURATION_SEC = 0.6;
const STEP_IN_DURATION_SEC = 0.5;
const PLAYER_OUTSIDE_RADIUS_PAD = 0.34;

/**
 * Converts tram-local coordinates `(v, u)` into 2D world `(x, z)` coordinates.
 * `v` runs longitudinally from the articulated joint (`v > 0` toward front cab,
 * `v < 0` toward rear section). `u` runs along local `+X` (`u > 0` = left side
 * when facing forward, `u < 0` = right/curb side).
 */
export function tramLocalToWorld(
  pose: ArticulatedPose,
  v: number,
  u: number
): { readonly x: number; readonly z: number; readonly heading: number } {
  let base: Pose2D;
  let localV: number;

  if (v >= 0.8) {
    base = pose.frontSection;
    localV = v - 6.2;
  } else if (v <= -0.8) {
    base = pose.rearSection;
    localV = v + 6.2;
  } else {
    base = pose.joint;
    localV = v;
  }

  const fwdX = Math.sin(base.heading);
  const fwdZ = Math.cos(base.heading);
  const leftX = Math.cos(base.heading);
  const leftZ = -Math.sin(base.heading);

  return {
    x: base.x + fwdX * localV + leftX * u,
    z: base.z + fwdZ * localV + leftZ * u,
    heading: base.heading,
  };
}

/**
 * Inverse of `tramLocalToWorld` for projecting a world `(x, z)` point back into `(v, u)`.
 */
export function worldToTramLocal(
  pose: ArticulatedPose,
  x: number,
  z: number
): { readonly v: number; readonly u: number } {
  const f = pose.frontSection;
  const fh = f.heading;
  const dvFront = (x - f.x) * Math.sin(fh) + (z - f.z) * Math.cos(fh);
  if (dvFront >= -5.4) {
    return {
      v: 6.2 + dvFront,
      u: (x - f.x) * Math.cos(fh) - (z - f.z) * Math.sin(fh),
    };
  }

  const r = pose.rearSection;
  const rh = r.heading;
  const dvRear = (x - r.x) * Math.sin(rh) + (z - r.z) * Math.cos(rh);
  if (dvRear <= 5.4) {
    return {
      v: -6.2 + dvRear,
      u: (x - r.x) * Math.cos(rh) - (z - r.z) * Math.sin(rh),
    };
  }

  const j = pose.joint;
  const jh = j.heading;
  return {
    v: (x - j.x) * Math.sin(jh) + (z - j.z) * Math.cos(jh),
    u: (x - j.x) * Math.cos(jh) - (z - j.z) * Math.sin(jh),
  };
}

export function createCabPlayerState(): PlayerState {
  return {
    mode: 'cab',
    location: 'inside',
    v: 10.6,
    u: 0,
    x: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    walkPhase: 0,
    speed: 0,
    transition: null,
  };
}

export function canLeaveCab(
  speedMs: number,
  ctx: { readonly derailmentActive: boolean; readonly modalOpen: boolean }
): { readonly ok: boolean; readonly reason: string } {
  if (ctx.derailmentActive) {
    return { ok: false, reason: 'Během vykolejení nelze vystoupit' };
  }
  if (ctx.modalOpen) {
    return { ok: false, reason: 'Nejprve zavři aktivní hlášení' };
  }
  if (Math.abs(speedMs) * 3.6 >= 0.3) {
    return { ok: false, reason: 'Zastav tramvaj (< 0,3 km/h) pro opuštění kabiny' };
  }
  return { ok: true, reason: '' };
}

export function leaveCab(state: PlayerState, layout: TramWalkLayout = DEFAULT_TRAM_WALK_LAYOUT): PlayerState {
  if (state.mode === 'onFoot') return state;
  return {
    mode: 'onFoot',
    location: 'inside',
    v: layout.cabDoorV - 0.7,
    u: 0,
    x: 0,
    z: 0,
    yaw: Math.PI,
    pitch: 0,
    walkPhase: 0,
    speed: 0,
    transition: null,
  };
}

export function returnToCab(_state: PlayerState): PlayerState {
  return createCabPlayerState();
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function findDoorAtV(v: number, side: 1 | -1, layout: TramWalkLayout): TramDoorSpec | null {
  for (const door of layout.doors) {
    if (door.side === side && Math.abs(v - door.v) <= door.halfWidth) {
      return door;
    }
  }
  return null;
}

function hasAnyDoorAtV(v: number, layout: TramWalkLayout): boolean {
  for (const door of layout.doors) {
    if (Math.abs(v - door.v) <= door.halfWidth) {
      return true;
    }
  }
  return false;
}

function pushOutOfTramObbs(
  x: number,
  z: number,
  obbs: readonly Obb2D[]
): { readonly x: number; readonly z: number } {
  let px = x;
  let pz = z;
  for (const obb of obbs) {
    const dx = px - obb.cx;
    const dz = pz - obb.cz;
    const fx = Math.sin(obb.heading);
    const fz = Math.cos(obb.heading);
    const lx = Math.cos(obb.heading);
    const lz = -Math.sin(obb.heading);

    const localV = dx * fx + dz * fz;
    const localU = dx * lx + dz * lz;
    const hw = obb.halfWidth + PLAYER_OUTSIDE_RADIUS_PAD;
    const hl = obb.halfLength + PLAYER_OUTSIDE_RADIUS_PAD;

    if (Math.abs(localU) < hw && Math.abs(localV) < hl) {
      const penU = hw - Math.abs(localU);
      const penV = hl - Math.abs(localV);
      if (penU <= penV) {
        const signU = localU >= 0 ? 1 : -1;
        const deltaU = signU * hw - localU;
        px += lx * deltaU;
        pz += lz * deltaU;
      } else {
        const signV = localV >= 0 ? 1 : -1;
        const deltaV = signV * hl - localV;
        px += fx * deltaV;
        pz += fz * deltaV;
      }
    }
  }
  return { x: px, z: pz };
}

export function findNearestDoor(
  state: PlayerState,
  pose: ArticulatedPose,
  layout: TramWalkLayout,
  maxDist: number
): TramDoorSpec | null {
  let best: TramDoorSpec | null = null;
  let bestDist = maxDist;

  if (state.location === 'inside') {
    for (const door of layout.doors) {
      const dist = Math.hypot(state.v - door.v, state.u - door.side * layout.vestibuleHalfWidth);
      if (dist <= bestDist) {
        bestDist = dist;
        best = door;
      }
    }
    return best;
  }

  for (const door of layout.doors) {
    const w = tramLocalToWorld(pose, door.v, door.side * (layout.bodyHalfWidth + 0.45));
    const dist = Math.hypot(state.x - w.x, state.z - w.z);
    if (dist <= bestDist) {
      bestDist = dist;
      best = door;
    }
  }
  return best;
}

export function distanceToTram(state: PlayerState, pose: ArticulatedPose): number {
  if (state.mode === 'cab' || state.location === 'inside') {
    return 0;
  }
  return Math.hypot(state.x - pose.joint.x, state.z - pose.joint.z);
}

export function playerWorldPosition(
  state: PlayerState,
  pose: ArticulatedPose,
  layout: TramWalkLayout = DEFAULT_TRAM_WALK_LAYOUT
): { readonly x: number; readonly y: number; readonly z: number; readonly yawWorld: number } {
  if (state.transition) {
    const door = layout.doors.find((d) => d.id === state.transition!.door);
    if (door) {
      const t = clamp(state.transition.t, 0, 1);
      const inner = tramLocalToWorld(pose, door.v, door.side * layout.vestibuleHalfWidth);
      const outer = tramLocalToWorld(pose, door.v, door.side * (layout.bodyHalfWidth + 0.9));
      if (state.transition.kind === 'stepOut') {
        return {
          x: inner.x + (outer.x - inner.x) * t,
          y: layout.floorY * (1 - t),
          z: inner.z + (outer.z - inner.z) * t,
          yawWorld: normalizeAngleRad(inner.heading + state.yaw),
        };
      }
      return {
        x: outer.x + (inner.x - outer.x) * t,
        y: layout.floorY * t,
        z: outer.z + (inner.z - outer.z) * t,
        yawWorld: state.yaw,
      };
    }
  }

  if (state.location === 'inside') {
    const w = tramLocalToWorld(pose, state.v, state.u);
    return {
      x: w.x,
      y: layout.floorY,
      z: w.z,
      yawWorld: normalizeAngleRad(w.heading + state.yaw),
    };
  }

  return {
    x: state.x,
    y: 0,
    z: state.z,
    yawWorld: state.yaw,
  };
}

export function stepPlayer(
  state: PlayerState,
  input: PlayerInput,
  dt: number,
  ctx: PlayerStepContext
): PlayerState {
  if (state.mode !== 'onFoot') return state;
  const clampedDt = clamp(dt, 0, 0.1);
  const { layout, pose, doorsOpen, tramObbs } = ctx;

  const yaw = normalizeAngleRad(state.yaw - input.lookDX);
  const pitch = clamp(state.pitch - input.lookDY, -1.2, 1.2);

  // Handle active door step-out / step-in transition
  if (state.transition) {
    const door = layout.doors.find((d) => d.id === state.transition!.door);
    if (!door) {
      return { ...state, yaw, pitch, transition: null, speed: 0 };
    }
    const dur =
      state.transition.kind === 'stepOut' ? STEP_OUT_DURATION_SEC : STEP_IN_DURATION_SEC;
    const nextT = state.transition.t + clampedDt / dur;
    const walkPhase = state.walkPhase + clampedDt * 8;

    if (nextT >= 1) {
      if (state.transition.kind === 'stepOut') {
        const outWorld = tramLocalToWorld(pose, door.v, door.side * (layout.bodyHalfWidth + 0.9));
        return {
          mode: 'onFoot',
          location: 'outside',
          v: door.v,
          u: door.side * (layout.bodyHalfWidth + 0.9),
          x: outWorld.x,
          z: outWorld.z,
          yaw: normalizeAngleRad(outWorld.heading + yaw),
          pitch,
          walkPhase,
          speed: 0,
          transition: null,
        };
      }
      const inWorld = tramLocalToWorld(pose, door.v, door.side * 0.72);
      return {
        mode: 'onFoot',
        location: 'inside',
        v: door.v,
        u: door.side * 0.72,
        x: inWorld.x,
        z: inWorld.z,
        yaw: normalizeAngleRad(yaw - inWorld.heading),
        pitch,
        walkPhase,
        speed: 0,
        transition: null,
      };
    }

    return {
      ...state,
      yaw,
      pitch,
      walkPhase,
      speed: 1.4,
      transition: { ...state.transition, t: nextT },
    };
  }

  // Movement input normalization
  const rawLen = Math.hypot(input.forward, input.right);
  const fwdIn = rawLen > 1 ? input.forward / rawLen : input.forward;
  const rightIn = rawLen > 1 ? input.right / rawLen : input.right;
  const moving = rawLen > 0.05;

  if (state.location === 'inside') {
    const moveSpeed = moving ? (input.sprint ? 2.4 : 1.6) : 0;
    const fwdV = Math.cos(yaw);
    const fwdU = Math.sin(yaw);
    const rightV = Math.sin(yaw);
    const rightU = -Math.cos(yaw);

    const dv = (fwdV * fwdIn + rightV * rightIn) * moveSpeed * clampedDt;
    const du = (fwdU * fwdIn + rightU * rightIn) * moveSpeed * clampedDt;

    const nextV = clamp(state.v + dv, layout.aisleMinV, layout.aisleMaxV);
    const rawNextU = state.u + du;

    const inDoorZone = hasAnyDoorAtV(nextV, layout);
    const maxLat = inDoorZone ? layout.vestibuleHalfWidth : layout.aisleHalfWidth;

    if (doorsOpen && inDoorZone && Math.abs(rawNextU) > layout.vestibuleHalfWidth - 0.05) {
      const side: 1 | -1 = rawNextU >= 0 ? 1 : -1;
      const door = findDoorAtV(nextV, side, layout);
      if (door) {
        return {
          ...state,
          yaw,
          pitch,
          v: door.v,
          u: side * layout.vestibuleHalfWidth,
          speed: moveSpeed,
          walkPhase: state.walkPhase + moveSpeed * clampedDt * 5.2,
          transition: { kind: 'stepOut', t: 0, door: door.id },
        };
      }
    }

    const nextU = clamp(rawNextU, -maxLat, maxLat);
    const world = tramLocalToWorld(pose, nextV, nextU);

    return {
      ...state,
      v: nextV,
      u: nextU,
      x: world.x,
      z: world.z,
      yaw,
      pitch,
      speed: moveSpeed,
      walkPhase: moving ? state.walkPhase + moveSpeed * clampedDt * 5.2 : state.walkPhase,
      transition: null,
    };
  }

  // Outside movement in world coordinates
  const moveSpeed = moving ? (input.sprint ? 3.4 : 1.8) : 0;
  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  const rightX = -Math.cos(yaw);
  const rightZ = Math.sin(yaw);

  const moveX = (fwdX * fwdIn + rightX * rightIn) * moveSpeed * clampedDt;
  const moveZ = (fwdZ * fwdIn + rightZ * rightIn) * moveSpeed * clampedDt;

  // Check if stepping back inside through an open door
  if (doorsOpen && moving) {
    const nearDoor = findNearestDoor(state, pose, layout, 0.85);
    if (nearDoor) {
      const threshold = tramLocalToWorld(pose, nearDoor.v, nearDoor.side * layout.bodyHalfWidth);
      const toDoorX = threshold.x - state.x;
      const toDoorZ = threshold.z - state.z;
      const toDoorLen = Math.hypot(toDoorX, toDoorZ) || 1;
      const moveLen = Math.hypot(moveX, moveZ) || 1;
      const dot = (toDoorX / toDoorLen) * (moveX / moveLen) + (toDoorZ / toDoorLen) * (moveZ / moveLen);
      if (dot > 0.25) {
        return {
          ...state,
          yaw,
          pitch,
          speed: moveSpeed,
          walkPhase: state.walkPhase + moveSpeed * clampedDt * 5.2,
          transition: { kind: 'stepIn', t: 0, door: nearDoor.id },
        };
      }
    }
  }

  let nextX = state.x + moveX;
  let nextZ = state.z + moveZ;

  // Push out of tram body OBBs
  const pushed = pushOutOfTramObbs(nextX, nextZ, tramObbs);
  nextX = pushed.x;
  nextZ = pushed.z;

  // Clamp within outsideRadius around tram joint
  const relX = nextX - pose.joint.x;
  const relZ = nextZ - pose.joint.z;
  const dist = Math.hypot(relX, relZ);
  if (dist > layout.outsideRadius && dist > 1e-5) {
    const scale = layout.outsideRadius / dist;
    nextX = pose.joint.x + relX * scale;
    nextZ = pose.joint.z + relZ * scale;
  }

  return {
    ...state,
    x: nextX,
    z: nextZ,
    yaw,
    pitch,
    speed: moveSpeed,
    walkPhase: moving ? state.walkPhase + moveSpeed * clampedDt * 5.2 : state.walkPhase,
    transition: null,
  };
}
