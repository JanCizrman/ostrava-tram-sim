/**
 * Two-bogie kinematics for an articulated two-section tram (Stadler Tango NF2 "nOVA").
 *
 * Pure TypeScript (no three/DOM). The track layer supplies the four bogie points that were
 * obtained by walking a fixed wheelbase backwards (`s - offset`) along the tram's committed /
 * travelled path. This module turns them into section poses, the bellows pose and the cab eye,
 * and applies hard safety limits so a car body can never fold into the other one or spin
 * around between two frames.
 */
import type { Vec2 } from './trackGraph.ts';
import type { ArticulatedPose, Pose2D } from './tramPhysics.ts';

export interface ArticulatedTramGeometry {
  /** Body length of one section [m]. */
  readonly sectionLength: number;
  /** Distance of each bogie from its section centre [m]. */
  readonly bogieHalfSpacing: number;
  /** Gap between section end faces, bridged by the bellows [m]. */
  readonly jointGap: number;
  /** Driver eye position ahead of the front section centre [m]. */
  readonly cabEyeAheadOfCentre: number;
  /** Hard articulation limit between the two sections [rad]. */
  readonly maxArticulationRad: number;
  /** Tightest radius the yaw rate guard tolerates [m]. */
  readonly minGuardRadius: number;
}

export const TANGO_NF2_GEOMETRY: ArticulatedTramGeometry = {
  sectionLength: 10.8,
  bogieHalfSpacing: 3.1,
  jointGap: 1.6,
  cabEyeAheadOfCentre: 5.1,
  maxArticulationRad: (35 * Math.PI) / 180,
  minGuardRadius: 8,
};

/** Shared physical body & doorway dimensions matching StadlerTangoNF2 (used by all tram profiles). */
export const TRAM_BODY_HALF_WIDTH_M = 1.23; // 2.46 m wide
export const TRAM_INTERIOR_FLOOR_Y = 0.59;
export const TRAM_DOOR_LOCAL_Z: readonly number[] = [-2.4, 2.2];
export const TRAM_DOOR_CLEAR_WIDTH_M = 1.3;
export const TRAM_DOOR_SPREAD_HALF_M = 0.25;
export const TRAM_DOOR_THRESHOLD_OFFSET_X = 1.48;
export const TRAM_DOOR_INTERIOR_OFFSET_X = 0.35;

export interface TramDoorLocalSpec {
  readonly section: 'front' | 'rear';
  readonly localZ: number;
  readonly doorWidth: number;
  readonly thresholdOffsetX: number;
  readonly interiorOffsetX: number;
  readonly floorY: number;
}

const SHARED_TRAM_DOOR_LOCAL_SPECS: readonly TramDoorLocalSpec[] = [
  {
    section: 'front',
    localZ: TRAM_DOOR_LOCAL_Z[0],
    doorWidth: TRAM_DOOR_CLEAR_WIDTH_M,
    thresholdOffsetX: TRAM_DOOR_THRESHOLD_OFFSET_X,
    interiorOffsetX: TRAM_DOOR_INTERIOR_OFFSET_X,
    floorY: TRAM_INTERIOR_FLOOR_Y,
  },
  {
    section: 'front',
    localZ: TRAM_DOOR_LOCAL_Z[1],
    doorWidth: TRAM_DOOR_CLEAR_WIDTH_M,
    thresholdOffsetX: TRAM_DOOR_THRESHOLD_OFFSET_X,
    interiorOffsetX: TRAM_DOOR_INTERIOR_OFFSET_X,
    floorY: TRAM_INTERIOR_FLOOR_Y,
  },
  {
    section: 'rear',
    localZ: TRAM_DOOR_LOCAL_Z[0],
    doorWidth: TRAM_DOOR_CLEAR_WIDTH_M,
    thresholdOffsetX: TRAM_DOOR_THRESHOLD_OFFSET_X,
    interiorOffsetX: TRAM_DOOR_INTERIOR_OFFSET_X,
    floorY: TRAM_INTERIOR_FLOOR_Y,
  },
  {
    section: 'rear',
    localZ: TRAM_DOOR_LOCAL_Z[1],
    doorWidth: TRAM_DOOR_CLEAR_WIDTH_M,
    thresholdOffsetX: TRAM_DOOR_THRESHOLD_OFFSET_X,
    interiorOffsetX: TRAM_DOOR_INTERIOR_OFFSET_X,
    floorY: TRAM_INTERIOR_FLOOR_Y,
  },
];

/**
 * Returns the exact local doorway definitions for the given tram model ID.
 * All current profiles (`stadler_nova`, `vario_lf`, `t3_solo`, `t3_pair`) share
 * the `StadlerTangoNF2` articulated body shell and doorway geometry.
 */
export function getTramDoorLocalSpecs(_modelId?: string): readonly TramDoorLocalSpec[] {
  return SHARED_TRAM_DOOR_LOCAL_SPECS;
}

/** Distance between section centres measured along the track. */
export function sectionCentreSpacing(g: ArticulatedTramGeometry = TANGO_NF2_GEOMETRY): number {
  return g.sectionLength + g.jointGap;
}

const DEFAULT_BOGIE_OFFSETS: readonly number[] = (() => {
  const c = sectionCentreSpacing(TANGO_NF2_GEOMETRY) / 2;
  return [
    c + TANGO_NF2_GEOMETRY.bogieHalfSpacing,
    c - TANGO_NF2_GEOMETRY.bogieHalfSpacing,
    -c + TANGO_NF2_GEOMETRY.bogieHalfSpacing,
    -c - TANGO_NF2_GEOMETRY.bogieHalfSpacing,
  ];
})();

/**
 * Bogie offsets measured from the joint (articulation) point along the path, front to rear:
 * [front bogie car 1, rear bogie car 1, front bogie car 2, rear bogie car 2].
 * They are equal to `head - k * wheelbase` where head is the leading bogie.
 */
export function bogieOffsetsFromJoint(g: ArticulatedTramGeometry = TANGO_NF2_GEOMETRY): readonly number[] {
  if (g === TANGO_NF2_GEOMETRY) {
    return DEFAULT_BOGIE_OFFSETS;
  }
  const c = sectionCentreSpacing(g) / 2;
  return [c + g.bogieHalfSpacing, c - g.bogieHalfSpacing, -c + g.bogieHalfSpacing, -c - g.bogieHalfSpacing];
}

export interface BogiePoints {
  readonly front1: Vec2;
  readonly rear1: Vec2;
  readonly front2: Vec2;
  readonly rear2: Vec2;
}

export function wrapAngle(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** Returns `next` shifted by multiples of 2π so that it is within ±π of `prev`. */
export function unwrapAngle(prev: number, next: number): number {
  return prev + wrapAngle(next - prev);
}

function headingOf(from: Vec2, to: Vec2, fallback: number): number {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  return Math.hypot(dx, dz) > 1e-4 ? Math.atan2(dx, dz) : fallback;
}

/** Teleports / reversals beyond this per-frame displacement reset the continuity guard. */
const GUARD_RESET_DISTANCE_M = 6;
const GUARD_SLACK_RAD = 0.02;

/**
 * Builds the articulated pose from four bogie points.
 *
 * - Section centre = midpoint of its two bogies, yaw = atan2(front - rear), unwrapped against
 *   the previous frame so the value never jumps at ±π.
 * - Yaw continuity guard: per frame a section may rotate at most `moved / minGuardRadius`
 *   (+ small slack), so a corrupted sample cannot spin a body around.
 * - Articulation clamp: |yaw1 - yaw2| <= maxArticulationRad; when clamped the rear section is
 *   re-hung from the joint so the bodies never interpenetrate.
 * - Bellows sits between the rear face of car 1 and the front face of car 2, aligned with
 *   their connecting line.
 */
export function solveArticulatedPose(
  bogies: BogiePoints,
  prev: ArticulatedPose | null,
  g: ArticulatedTramGeometry = TANGO_NF2_GEOMETRY
): ArticulatedPose {
  const c1x = (bogies.front1.x + bogies.rear1.x) / 2;
  const c1z = (bogies.front1.z + bogies.rear1.z) / 2;
  let c2x = (bogies.front2.x + bogies.rear2.x) / 2;
  let c2z = (bogies.front2.z + bogies.rear2.z) / 2;

  let yaw1 = headingOf(bogies.rear1, bogies.front1, prev?.frontSection.heading ?? 0);
  let yaw2 = headingOf(bogies.rear2, bogies.front2, prev?.rearSection.heading ?? yaw1);

  if (prev) {
    yaw1 = unwrapAngle(prev.frontSection.heading, yaw1);
    yaw2 = unwrapAngle(prev.rearSection.heading, yaw2);
    const moved1 = Math.hypot(c1x - prev.frontSection.x, c1z - prev.frontSection.z);
    const moved2 = Math.hypot(c2x - prev.rearSection.x, c2z - prev.rearSection.z);
    if (moved1 < GUARD_RESET_DISTANCE_M && moved2 < GUARD_RESET_DISTANCE_M) {
      const lim1 = moved1 / g.minGuardRadius + GUARD_SLACK_RAD;
      const lim2 = moved2 / g.minGuardRadius + GUARD_SLACK_RAD;
      yaw1 = prev.frontSection.heading + Math.max(-lim1, Math.min(lim1, yaw1 - prev.frontSection.heading));
      yaw2 = prev.rearSection.heading + Math.max(-lim2, Math.min(lim2, yaw2 - prev.rearSection.heading));
    }
  } else {
    yaw2 = unwrapAngle(yaw1, yaw2);
  }

  const half = g.sectionLength / 2;
  const gapHalf = g.jointGap / 2;
  const dir1x = Math.sin(yaw1);
  const dir1z = Math.cos(yaw1);

  // Hard articulation limit
  const art = wrapAngle(yaw1 - yaw2);
  if (Math.abs(art) > g.maxArticulationRad) {
    yaw2 = yaw1 - Math.sign(art) * g.maxArticulationRad;
    const hingeX = c1x - dir1x * (half + gapHalf);
    const hingeZ = c1z - dir1z * (half + gapHalf);
    c2x = hingeX - Math.sin(yaw2) * (half + gapHalf);
    c2z = hingeZ - Math.cos(yaw2) * (half + gapHalf);
  }
  const dir2x = Math.sin(yaw2);
  const dir2z = Math.cos(yaw2);

  // Bellows between rear face of car 1 and front face of car 2
  const rearFace1x = c1x - dir1x * half;
  const rearFace1z = c1z - dir1z * half;
  const frontFace2x = c2x + dir2x * half;
  const frontFace2z = c2z + dir2z * half;
  const meanYaw = yaw1 - wrapAngle(yaw1 - yaw2) / 2;
  let jointYaw = meanYaw;
  const fx = rearFace1x - frontFace2x;
  const fz = rearFace1z - frontFace2z;
  if (Math.hypot(fx, fz) > 0.3) {
    const link = Math.atan2(fx, fz);
    if (Math.abs(wrapAngle(link - meanYaw)) < g.maxArticulationRad) {
      jointYaw = meanYaw + wrapAngle(link - meanYaw);
    }
  }

  const frontSection: Pose2D = { x: c1x, z: c1z, heading: yaw1 };
  const rearSection: Pose2D = { x: c2x, z: c2z, heading: yaw2 };
  return {
    frontSection,
    rearSection,
    joint: {
      x: (rearFace1x + frontFace2x) / 2,
      z: (rearFace1z + frontFace2z) / 2,
      heading: jointYaw,
    },
    cabEye: {
      x: c1x + dir1x * g.cabEyeAheadOfCentre,
      z: c1z + dir1z * g.cabEyeAheadOfCentre,
      heading: yaw1,
    },
  };
}

/** Signed articulation angle between the two sections [rad]. */
export function articulationAngle(pose: ArticulatedPose): number {
  return wrapAngle(pose.frontSection.heading - pose.rearSection.heading);
}
