import type { LandmarkAnchor, OstravaLandmarkId } from '../core/hazards.ts';
import type { OsmRoad, OsmTrack } from './osmTypes.ts';
import {
  distancePointToSegment2D,
  distanceSegmentToAabb2D,
  getRoadHalfWidth,
  isVehicleRoad,
  type PlacedPlatform,
} from './stopPlacement.ts';

export const LANDMARK_TRACK_CLEARANCE_M = 10.0;
export const LANDMARK_PLATFORM_CLEARANCE_M = 6.0;
export const LANDMARK_ROAD_CLEARANCE_M = 5.0;

export const BUILDING_TRACK_CLEARANCE_M = 4.2;
export const BUILDING_ROAD_CLEARANCE_M = 1.4;
export const BUILDING_PLATFORM_CLEARANCE_M = 1.8;

export interface OrientedRect2D {
  readonly cx: number;
  readonly cz: number;
  readonly halfWidth: number;
  readonly halfDepth: number;
  readonly yaw: number;
}

export interface CorridorClearanceMargins {
  readonly track?: number;
  readonly platform?: number;
  readonly road?: number;
}

export interface CorridorClearanceResult {
  readonly clear: boolean;
  readonly minTrackDist: number;
  readonly minRoadDist: number;
  readonly minPlatformDist: number;
  readonly nearestTrackPoint: { readonly x: number; readonly z: number } | null;
}

export interface ClearLandmarkPlacement {
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly shiftedMeters: number;
  readonly clearance: CorridorClearanceResult;
}

/**
 * Maximal outer 2D footprints (halfWidth x halfDepth in meters) for the 4 Ostrava landmarks.
 * Shared between corridor clearance checks and landmark 3D geometry bounds.
 */
export const LANDMARK_FOOTPRINTS: Record<
  OstravaLandmarkId,
  { readonly halfWidth: number; readonly halfDepth: number }
> = {
  dolni_vitkovice: { halfWidth: 32, halfDepth: 24 },
  karolina_trojhali: { halfWidth: 34, halfDepth: 24 },
  hlavni_nadrazi: { halfWidth: 28, halfDepth: 22 },
  nova_radnice: { halfWidth: 26, halfDepth: 18 },
};

/**
 * Exact 2D distance from line segment AB to an oriented rectangle in the XZ plane.
 * OBB convention matches Three.js rotation.y = yaw (local X -> (cos, -sin), local Z -> (sin, cos)).
 */
export function distanceSegmentToObb2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  obb: OrientedRect2D
): number {
  const cosY = Math.cos(obb.yaw);
  const sinY = Math.sin(obb.yaw);

  const dax = ax - obb.cx;
  const daz = az - obb.cz;
  const dbx = bx - obb.cx;
  const dbz = bz - obb.cz;

  // Inverse of Three.js Y-rotation: localX = dx*cos - dz*sin, localZ = dx*sin + dz*cos
  const lax = dax * cosY - daz * sinY;
  const laz = dax * sinY + daz * cosY;
  const lbx = dbx * cosY - dbz * sinY;
  const lbz = dbx * sinY + dbz * cosY;

  return distanceSegmentToAabb2D(lax, laz, lbx, lbz, obb.halfWidth, obb.halfDepth);
}

function getObbCorners(obb: OrientedRect2D): readonly (readonly [number, number])[] {
  const cosY = Math.cos(obb.yaw);
  const sinY = Math.sin(obb.yaw);
  const ux = cosY;
  const uz = -sinY;
  const vx = sinY;
  const vz = cosY;
  const hw = obb.halfWidth;
  const hd = obb.halfDepth;

  return [
    [obb.cx - ux * hw - vx * hd, obb.cz - uz * hw - vz * hd],
    [obb.cx + ux * hw - vx * hd, obb.cz + uz * hw - vz * hd],
    [obb.cx + ux * hw + vx * hd, obb.cz + uz * hw + vz * hd],
    [obb.cx - ux * hw + vx * hd, obb.cz - uz * hw + vz * hd],
  ];
}

function pointInObb2D(px: number, pz: number, obb: OrientedRect2D): boolean {
  const cosY = Math.cos(obb.yaw);
  const sinY = Math.sin(obb.yaw);
  const dx = px - obb.cx;
  const dz = pz - obb.cz;
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;
  return Math.abs(lx) <= obb.halfWidth && Math.abs(lz) <= obb.halfDepth;
}

/**
 * Exact 2D distance between two oriented rectangles in the XZ plane (0 if intersecting).
 */
export function distanceObbToObb2D(a: OrientedRect2D, b: OrientedRect2D): number {
  const rA = Math.hypot(a.halfWidth, a.halfDepth);
  const rB = Math.hypot(b.halfWidth, b.halfDepth);
  const centerDist = Math.hypot(a.cx - b.cx, a.cz - b.cz);
  if (centerDist > rA + rB + 2) {
    return centerDist - rA - rB;
  }

  const cornersA = getObbCorners(a);
  const cornersB = getObbCorners(b);

  for (const [cx, cz] of cornersA) {
    if (pointInObb2D(cx, cz, b)) return 0;
  }
  for (const [cx, cz] of cornersB) {
    if (pointInObb2D(cx, cz, a)) return 0;
  }

  let minDist = Infinity;
  for (let i = 0; i < 4; i++) {
    const [ax, az] = cornersA[i];
    const [bx, bz] = cornersA[(i + 1) % 4];
    const d = distanceSegmentToObb2D(ax, az, bx, bz, b);
    if (d < minDist) {
      minDist = d;
      if (minDist === 0) return 0;
    }
  }
  for (let i = 0; i < 4; i++) {
    const [ax, az] = cornersB[i];
    const [bx, bz] = cornersB[(i + 1) % 4];
    const d = distanceSegmentToObb2D(ax, az, bx, bz, a);
    if (d < minDist) {
      minDist = d;
      if (minDist === 0) return 0;
    }
  }

  return minDist;
}

/**
 * Checks whether a 2D oriented footprint maintains mandatory clearance from all
 * tram tracks, stop platforms, and vehicle roads.
 */
export function isFootprintClearOfCorridors(
  footprint: OrientedRect2D,
  tracks: readonly OsmTrack[],
  roads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  margins: CorridorClearanceMargins = {}
): CorridorClearanceResult {
  const trackMargin = margins.track ?? LANDMARK_TRACK_CLEARANCE_M;
  const platformMargin = margins.platform ?? LANDMARK_PLATFORM_CLEARANCE_M;
  const roadMargin = margins.road ?? LANDMARK_ROAD_CLEARANCE_M;

  const broadPad = Math.hypot(footprint.halfWidth, footprint.halfDepth) + Math.max(trackMargin, roadMargin, 15);
  let minTrackDist = Infinity;
  let nearestTrackPoint: { x: number; z: number } | null = null;

  for (const track of tracks) {
    const pts = track.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < footprint.cx - broadPad ||
        Math.min(ax, bx) > footprint.cx + broadPad ||
        Math.max(az, bz) < footprint.cz - broadPad ||
        Math.min(az, bz) > footprint.cz + broadPad
      ) {
        continue;
      }
      const d = distanceSegmentToObb2D(ax, az, bx, bz, footprint);
      if (d < minTrackDist) {
        minTrackDist = d;
        const abx = bx - ax;
        const abz = bz - az;
        const lenSq = abx * abx + abz * abz;
        const t =
          lenSq > 1e-8
            ? Math.max(0, Math.min(1, ((footprint.cx - ax) * abx + (footprint.cz - az) * abz) / lenSq))
            : 0;
        nearestTrackPoint = { x: ax + abx * t, z: az + abz * t };
      }
    }
  }

  let minPlatformDist = Infinity;
  for (const plat of platforms) {
    const platObb: OrientedRect2D = {
      cx: plat.x,
      cz: plat.z,
      halfWidth: plat.width * 0.5,
      halfDepth: plat.length * 0.5,
      yaw: plat.angle,
    };
    const d = distanceObbToObb2D(footprint, platObb);
    if (d < minPlatformDist) {
      minPlatformDist = d;
    }
  }

  let minRoadDist = Infinity;
  for (const road of roads) {
    if (!isVehicleRoad(road) || road.points.length < 2) continue;
    const roadHalf = getRoadHalfWidth(road.highway);
    const pts = road.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < footprint.cx - broadPad - roadHalf ||
        Math.min(ax, bx) > footprint.cx + broadPad + roadHalf ||
        Math.max(az, bz) < footprint.cz - broadPad - roadHalf ||
        Math.min(az, bz) > footprint.cz + broadPad + roadHalf
      ) {
        continue;
      }
      const edgeDist = distanceSegmentToObb2D(ax, az, bx, bz, footprint) - roadHalf;
      if (edgeDist < minRoadDist) {
        minRoadDist = edgeDist;
      }
    }
  }

  const clear =
    minTrackDist >= trackMargin &&
    minPlatformDist >= platformMargin &&
    minRoadDist >= roadMargin;

  return {
    clear,
    minTrackDist,
    minRoadDist,
    minPlatformDist,
    nearestTrackPoint,
  };
}

/**
 * Deterministically finds a safe placement for a landmark near its anchor,
 * shifting perpendicular to the nearest track or in a spiral up to `maxSearchRadius`.
 * Returns `null` if no conflict-free plot exists within range.
 */
export function findClearLandmarkPlacement(
  anchor: LandmarkAnchor,
  footprintDims: { readonly halfWidth: number; readonly halfDepth: number },
  tracks: readonly OsmTrack[],
  roads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  maxSearchRadius = 90
): ClearLandmarkPlacement | null {
  // Pre-filter tracks/roads/platforms within maxSearchRadius + landmark radius + 30m for speed
  const filterPad = maxSearchRadius + Math.hypot(footprintDims.halfWidth, footprintDims.halfDepth) + 35;
  const nearTracks = tracks.filter((tr) =>
    tr.points.some(
      ([x, z]) => Math.abs(x - anchor.x) <= filterPad && Math.abs(z - anchor.z) <= filterPad
    )
  );
  const nearRoads = roads.filter(
    (r) =>
      isVehicleRoad(r) &&
      r.points.some(
        ([x, z]) => Math.abs(x - anchor.x) <= filterPad && Math.abs(z - anchor.z) <= filterPad
      )
  );
  const nearPlatforms = platforms.filter(
    (p) => Math.abs(p.x - anchor.x) <= filterPad && Math.abs(p.z - anchor.z) <= filterPad
  );

  const testCandidate = (
    cx: number,
    cz: number,
    yaw: number
  ): ClearLandmarkPlacement | null => {
    const res = isFootprintClearOfCorridors(
      {
        cx,
        cz,
        halfWidth: footprintDims.halfWidth,
        halfDepth: footprintDims.halfDepth,
        yaw,
      },
      nearTracks,
      nearRoads,
      nearPlatforms
    );
    if (!res.clear) return null;
    return {
      x: cx,
      z: cz,
      yaw,
      shiftedMeters: Math.hypot(cx - anchor.x, cz - anchor.z),
      clearance: res,
    };
  };

  // 1. Default position
  const initialRes = isFootprintClearOfCorridors(
    {
      cx: anchor.x,
      cz: anchor.z,
      halfWidth: footprintDims.halfWidth,
      halfDepth: footprintDims.halfDepth,
      yaw: anchor.yaw,
    },
    nearTracks,
    nearRoads,
    nearPlatforms
  );
  if (initialRes.clear) {
    return {
      x: anchor.x,
      z: anchor.z,
      yaw: anchor.yaw,
      shiftedMeters: 0,
      clearance: initialRes,
    };
  }

  // 2. Perpendicular shifts away from nearest track axis
  if (initialRes.nearestTrackPoint) {
    const dx = anchor.x - initialRes.nearestTrackPoint.x;
    const dz = anchor.z - initialRes.nearestTrackPoint.z;
    const len = Math.hypot(dx, dz);
    if (len > 1e-4) {
      const ux = dx / len;
      const uz = dz / len;
      const shiftDistances = [12, 18, 26, 36, 48, 62, 76, 90];
      for (const s of shiftDistances) {
        if (s > maxSearchRadius) break;
        const candPos = testCandidate(anchor.x + ux * s, anchor.z + uz * s, anchor.yaw);
        if (candPos) return candPos;
      }
      for (const s of shiftDistances) {
        if (s > maxSearchRadius) break;
        const candNeg = testCandidate(anchor.x - ux * s, anchor.z - uz * s, anchor.yaw);
        if (candNeg) return candNeg;
      }
    }
  }

  // 3. Deterministic outward spiral scan up to maxSearchRadius
  let best: ClearLandmarkPlacement | null = null;
  const angleSteps = 20;
  for (let r = 8; r <= maxSearchRadius; r += 6) {
    for (let k = 0; k < angleSteps; k++) {
      const theta = (k / angleSteps) * Math.PI * 2;
      const cx = anchor.x + Math.cos(theta) * r;
      const cz = anchor.z + Math.sin(theta) * r;
      const cand = testCandidate(cx, cz, anchor.yaw);
      if (cand && (!best || cand.shiftedMeters < best.shiftedMeters)) {
        best = cand;
      }
    }
    if (best) {
      return best;
    }
  }

  return null;
}

function pointInPolygon2D(
  px: number,
  pz: number,
  polygon: readonly (readonly [number, number])[]
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i];
    const [xj, zj] = polygon[j];
    const intersect =
      zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function segmentsIntersect2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  cx: number,
  cz: number,
  dx: number,
  dz: number
): boolean {
  const cross = (p1x: number, p1z: number, p2x: number, p2z: number, p3x: number, p3z: number) =>
    (p2x - p1x) * (p3z - p1z) - (p2z - p1z) * (p3x - p1x);
  const d1 = cross(cx, cz, dx, dz, ax, az);
  const d2 = cross(cx, cz, dx, dz, bx, bz);
  const d3 = cross(ax, az, bx, bz, cx, cz);
  const d4 = cross(ax, az, bx, bz, dx, dz);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return true;
  }
  return false;
}

function distanceSegmentToPolygon2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  polygon: readonly (readonly [number, number])[]
): number {
  if (pointInPolygon2D(ax, az, polygon) || pointInPolygon2D(bx, bz, polygon)) {
    return 0;
  }
  const midX = (ax + bx) * 0.5;
  const midZ = (az + bz) * 0.5;
  if (pointInPolygon2D(midX, midZ, polygon)) {
    return 0;
  }

  let minDist = Infinity;
  for (let i = 0; i < polygon.length; i++) {
    const [px, pz] = polygon[i];
    const [qx, qz] = polygon[(i + 1) % polygon.length];
    if (segmentsIntersect2D(ax, az, bx, bz, px, pz, qx, qz)) {
      return 0;
    }
    minDist = Math.min(
      minDist,
      distancePointToSegment2D(px, pz, ax, az, bx, bz),
      distancePointToSegment2D(ax, az, px, pz, qx, qz),
      distancePointToSegment2D(bx, bz, px, pz, qx, qz)
    );
  }
  return minDist;
}

/**
 * Checks whether an OSM building polygon is strictly outside the track envelope,
 * vehicle road carriageways, stop platforms, and placed landmark footprints.
 */
export function isBuildingPolygonClearOfCorridors(
  polygon: readonly (readonly [number, number])[],
  tracks: readonly OsmTrack[],
  roads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  landmarkFootprints: readonly OrientedRect2D[] = []
): boolean {
  if (polygon.length < 3) return false;

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of polygon) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  // 1. Landmarks (suppress any generic OSM building overlapping or inside a landmark OBB)
  for (const lm of landmarkFootprints) {
    const r = Math.hypot(lm.halfWidth, lm.halfDepth) + 2;
    if (maxX < lm.cx - r || minX > lm.cx + r || maxZ < lm.cz - r || minZ > lm.cz + r) {
      continue;
    }
    let sumX = 0;
    let sumZ = 0;
    for (let i = 0; i < polygon.length; i++) {
      const [ax, az] = polygon[i];
      const [bx, bz] = polygon[(i + 1) % polygon.length];
      sumX += ax;
      sumZ += az;
      if (pointInObb2D(ax, az, lm)) {
        return false;
      }
      if (distanceSegmentToObb2D(ax, az, bx, bz, lm) < 1.5) {
        return false;
      }
    }
    const centroidX = sumX / polygon.length;
    const centroidZ = sumZ / polygon.length;
    if (pointInObb2D(centroidX, centroidZ, lm) || pointInPolygon2D(lm.cx, lm.cz, polygon)) {
      return false;
    }
  }

  // 2. Tram tracks (mandatory envelope clearance)
  for (const tr of tracks) {
    const pts = tr.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < minX - BUILDING_TRACK_CLEARANCE_M ||
        Math.min(ax, bx) > maxX + BUILDING_TRACK_CLEARANCE_M ||
        Math.max(az, bz) < minZ - BUILDING_TRACK_CLEARANCE_M ||
        Math.min(az, bz) > maxZ + BUILDING_TRACK_CLEARANCE_M
      ) {
        continue;
      }
      if (distanceSegmentToPolygon2D(ax, az, bx, bz, polygon) < BUILDING_TRACK_CLEARANCE_M) {
        return false;
      }
    }
  }

  // 3. Stop platforms
  for (const plat of platforms) {
    const platObb: OrientedRect2D = {
      cx: plat.x,
      cz: plat.z,
      halfWidth: plat.width * 0.5 + BUILDING_PLATFORM_CLEARANCE_M,
      halfDepth: plat.length * 0.5 + BUILDING_PLATFORM_CLEARANCE_M,
      yaw: plat.angle,
    };
    const r = Math.hypot(platObb.halfWidth, platObb.halfDepth);
    if (maxX < plat.x - r || minX > plat.x + r || maxZ < plat.z - r || minZ > plat.z + r) {
      continue;
    }
    if (pointInPolygon2D(plat.x, plat.z, polygon)) {
      return false;
    }
    for (let i = 0; i < polygon.length; i++) {
      const [ax, az] = polygon[i];
      const [bx, bz] = polygon[(i + 1) % polygon.length];
      if (distanceSegmentToObb2D(ax, az, bx, bz, platObb) === 0) {
        return false;
      }
    }
  }

  // 4. Vehicle roads
  for (const road of roads) {
    if (!isVehicleRoad(road) || road.points.length < 2) continue;
    const reqDist = getRoadHalfWidth(road.highway) + BUILDING_ROAD_CLEARANCE_M;
    const pts = road.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < minX - reqDist ||
        Math.min(ax, bx) > maxX + reqDist ||
        Math.max(az, bz) < minZ - reqDist ||
        Math.min(az, bz) > maxZ + reqDist
      ) {
        continue;
      }
      if (distanceSegmentToPolygon2D(ax, az, bx, bz, polygon) < reqDist) {
        return false;
      }
    }
  }

  return true;
}
