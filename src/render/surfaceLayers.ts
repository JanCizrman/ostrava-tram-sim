/**
 * Strict deterministic vertical Y-hierarchy (in meters) for ground, roads,
 * markings, sidewalks, track ballast, BKP crossing panels, sleepers, rails,
 * and stop platforms to completely eliminate Z-fighting.
 */

export const Y_GROUND_BASE = 0.0;
export const Y_ROAD_ASPHALT = 0.025;
export const Y_ROAD_MARKINGS = 0.036;
export const Y_SIDEWALK = 0.05;
export const Y_TRACK_BALLAST = 0.062;
export const Y_TRACK_CROSSING_PANEL = 0.072;
export const Y_SLEEPERS = 0.09;
export const Y_RAIL_TOP = 0.15;
export const Y_PLATFORM_TOP = 0.28;

export const Y_OVERLAP_MICRO_STEP = 0.002;

export const RENDER_ORDER_SKY = -100;
export const RENDER_ORDER_GROUND = -60;
export const RENDER_ORDER_SIDEWALK = -50;
export const RENDER_ORDER_ROAD_ASPHALT = -40;
export const RENDER_ORDER_ROAD_MARKINGS = -30;
export const RENDER_ORDER_TRACK_BALLAST = -20;
export const RENDER_ORDER_CROSSING_PANEL = -15;
export const RENDER_ORDER_WORKZONE_GRAVEL = -10;

export const SURFACE_RENDER_ORDER = {
  SKY: RENDER_ORDER_SKY,
  GROUND: RENDER_ORDER_GROUND,
  SIDEWALK: RENDER_ORDER_SIDEWALK,
  ROAD_ASPHALT: RENDER_ORDER_ROAD_ASPHALT,
  ROAD_MARKINGS: RENDER_ORDER_ROAD_MARKINGS,
  TRACK_BALLAST: RENDER_ORDER_TRACK_BALLAST,
  CROSSING_PANEL: RENDER_ORDER_CROSSING_PANEL,
  WORKZONE_GRAVEL: RENDER_ORDER_WORKZONE_GRAVEL,
} as const;

export const GROUND_PLANE_SIZE = 3200;
export const GROUND_TILE_STEP_M = 16;

export function snapGroundCoordinate(coord: number, step = GROUND_TILE_STEP_M): number {
  return Math.round(coord / step) * step;
}

export const CAMERA_NEAR_CAB = 0.15;
export const CAMERA_NEAR_EXTERIOR = 0.35;
export const CAMERA_FAR = 1000;

export interface SurfaceLayerEntry {
  readonly name: string;
  readonly y: number;
}

export const SURFACE_LAYERS_ORDERED: readonly SurfaceLayerEntry[] = [
  { name: 'ground_base', y: Y_GROUND_BASE },
  { name: 'road_asphalt', y: Y_ROAD_ASPHALT },
  { name: 'road_markings', y: Y_ROAD_MARKINGS },
  { name: 'sidewalk', y: Y_SIDEWALK },
  { name: 'track_ballast', y: Y_TRACK_BALLAST },
  { name: 'track_crossing_panel', y: Y_TRACK_CROSSING_PANEL },
  { name: 'sleepers', y: Y_SLEEPERS },
  { name: 'rail_top', y: Y_RAIL_TOP },
  { name: 'platform_top', y: Y_PLATFORM_TOP },
];

/**
 * Deterministic sub-millimeter/millimeter offset so overlapping coplanar
 * strips at intersections or switches never share the exact same Y plane.
 */
export function computeLayerMicroOffset(index: number, maxSteps = 5): number {
  if (maxSteps <= 1) return 0;
  return (Math.abs(Math.trunc(index)) % maxSteps) * Y_OVERLAP_MICRO_STEP;
}
