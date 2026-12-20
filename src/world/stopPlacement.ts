import type { OsmRoad, OsmStop, OsmTrack } from './osmTypes.ts';

export const TRAM_HALF_WIDTH = 1.23;
export const MIN_PLATFORM_TRACK_CLEARANCE = 1.35;
export const PLATFORM_WIDTH = 2.0;
export const DEFAULT_PLATFORM_OFFSET = 2.45;
export const MIN_POLE_TRACK_CLEARANCE = 1.75;
export const CATENARY_POLE_SPACING = 28;
export const CATENARY_POLE_OFFSET = 2.65;
export const POLE_ROAD_MARGIN = 0.35;
export const POLE_CURB_TARGET = 0.55;
export const MAX_POLE_ARM_REACH = 11.5;

export function getRoadHalfWidth(highway: string): number {
  switch (highway) {
    case 'primary':
      return 4.2;
    case 'secondary':
      return 3.5;
    case 'tertiary':
      return 3.0;
    case 'pedestrian':
      return 2.2;
    default:
      return 2.6;
  }
}

export function isVehicleRoad(road: OsmRoad): boolean {
  return road.highway !== 'pedestrian';
}

interface PolylineClosestPoint {
  readonly dist: number;
  readonly closestX: number;
  readonly closestZ: number;
  readonly tangentX: number;
  readonly tangentZ: number;
}

function closestPointOnPolyline2D(
  px: number,
  pz: number,
  points: readonly (readonly [number, number])[]
): PolylineClosestPoint | null {
  if (points.length < 2) {
    return null;
  }
  let bestDistSq = Infinity;
  let bestX = points[0][0];
  let bestZ = points[0][1];
  let bestTx = 0;
  let bestTz = -1;

  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    let t = 0;
    let tx = 0;
    let tz = -1;
    if (lenSq > 1e-10) {
      t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
      const len = Math.sqrt(lenSq);
      tx = abx / len;
      tz = abz / len;
    }
    const qx = ax + abx * t;
    const qz = az + abz * t;
    const dx = px - qx;
    const dz = pz - qz;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = qx;
      bestZ = qz;
      bestTx = tx;
      bestTz = tz;
    }
  }

  return {
    dist: Math.sqrt(bestDistSq),
    closestX: bestX,
    closestZ: bestZ,
    tangentX: bestTx,
    tangentZ: bestTz,
  };
}

interface IndexedRoad {
  readonly road: OsmRoad;
  readonly halfWidth: number;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

function indexVehicleRoads(roads: readonly OsmRoad[]): IndexedRoad[] {
  const indexed: IndexedRoad[] = [];
  for (const road of roads) {
    if (!isVehicleRoad(road) || road.points.length < 2) {
      continue;
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const [x, z] of road.points) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    indexed.push({
      road,
      halfWidth: getRoadHalfWidth(road.highway),
      minX,
      maxX,
      minZ,
      maxZ,
    });
  }
  return indexed;
}

function minRoadClearanceIndexed(x: number, z: number, roads: readonly IndexedRoad[]): number {
  let minClearance = Infinity;
  for (const item of roads) {
    const pad = item.halfWidth + 10;
    if (x < item.minX - pad || x > item.maxX + pad || z < item.minZ - pad || z > item.maxZ + pad) {
      continue;
    }
    const closest = closestPointOnPolyline2D(x, z, item.road.points);
    if (!closest) {
      continue;
    }
    const clearance = closest.dist - item.halfWidth;
    if (clearance < minClearance) {
      minClearance = clearance;
    }
  }
  return minClearance;
}

function isPointInRoadIntersectionIndexed(
  x: number,
  z: number,
  roads: readonly IndexedRoad[],
  margin = 2.0
): boolean {
  const matched: { tx: number; tz: number }[] = [];
  for (const item of roads) {
    const pad = item.halfWidth + margin;
    if (x < item.minX - pad || x > item.maxX + pad || z < item.minZ - pad || z > item.maxZ + pad) {
      continue;
    }
    const closest = closestPointOnPolyline2D(x, z, item.road.points);
    if (!closest) {
      continue;
    }
    if (closest.dist <= pad) {
      for (const prev of matched) {
        const dot = Math.abs(prev.tx * closest.tangentX + prev.tz * closest.tangentZ);
        if (dot < 0.82) {
          return true;
        }
      }
      matched.push({ tx: closest.tangentX, tz: closest.tangentZ });
    }
  }
  return false;
}

/**
 * Returns minimum signed distance from `(x, z)` to any vehicle road's asphalt edge.
 * Negative values mean the point is inside the road carriageway.
 */
export function minRoadClearance(
  x: number,
  z: number,
  roads: readonly OsmRoad[]
): number {
  let minClearance = Infinity;
  for (const road of roads) {
    if (!isVehicleRoad(road)) {
      continue;
    }
    const closest = closestPointOnPolyline2D(x, z, road.points);
    if (!closest) {
      continue;
    }
    const clearance = closest.dist - getRoadHalfWidth(road.highway);
    if (clearance < minClearance) {
      minClearance = clearance;
    }
  }
  return minClearance;
}

/**
 * Detects whether `(x, z)` lies inside an intersection of 2 or more crossing vehicle roads.
 */
export function isPointInRoadIntersection(
  x: number,
  z: number,
  roads: readonly OsmRoad[],
  margin = 2.0
): boolean {
  const matched: { tx: number; tz: number }[] = [];
  for (const road of roads) {
    if (!isVehicleRoad(road)) {
      continue;
    }
    const closest = closestPointOnPolyline2D(x, z, road.points);
    if (!closest) {
      continue;
    }
    if (closest.dist <= getRoadHalfWidth(road.highway) + margin) {
      for (const prev of matched) {
        const dot = Math.abs(prev.tx * closest.tangentX + prev.tz * closest.tangentZ);
        if (dot < 0.82) {
          return true;
        }
      }
      matched.push({ tx: closest.tangentX, tz: closest.tangentZ });
    }
  }
  return false;
}

export interface PlacedPlatform {
  readonly stopId: number;
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly width: number;
  readonly length: number;
  readonly offsetFromTrack: number;
  readonly minTrackClearance: number;
}

export interface PlacedCatenaryPole {
  readonly x: number;
  readonly z: number;
  readonly angle: number;
  readonly armLength: number;
}

export function distancePointToSegment2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-10) {
    return Math.hypot(px - ax, pz - az);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
}

function distancePointToAabb2D(px: number, pz: number, halfW: number, halfL: number): number {
  const dx = Math.max(Math.abs(px) - halfW, 0);
  const dz = Math.max(Math.abs(pz) - halfL, 0);
  return Math.hypot(dx, dz);
}

function segmentIntersectsAabb2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  halfW: number,
  halfL: number
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dz = bz - az;

  const clip = (p: number, q: number): boolean => {
    if (Math.abs(p) < 1e-12) {
      return q >= 0;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };

  if (
    clip(-dx, ax + halfW) &&
    clip(dx, halfW - ax) &&
    clip(-dz, az + halfL) &&
    clip(dz, halfL - az)
  ) {
    return t0 <= t1;
  }
  return false;
}

export function distanceSegmentToAabb2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  halfW: number,
  halfL: number
): number {
  if (segmentIntersectsAabb2D(ax, az, bx, bz, halfW, halfL)) {
    return 0;
  }

  let minDist = Math.min(
    distancePointToAabb2D(ax, az, halfW, halfL),
    distancePointToAabb2D(bx, bz, halfW, halfL)
  );

  minDist = Math.min(
    minDist,
    distancePointToSegment2D(-halfW, -halfL, ax, az, bx, bz),
    distancePointToSegment2D(halfW, -halfL, ax, az, bx, bz),
    distancePointToSegment2D(-halfW, halfL, ax, az, bx, bz),
    distancePointToSegment2D(halfW, halfL, ax, az, bx, bz)
  );

  return minDist;
}

export function minDistanceRectToTracks(
  cx: number,
  cz: number,
  angle: number,
  width: number,
  length: number,
  tracks: readonly OsmTrack[]
): number {
  const halfW = width * 0.5;
  const halfL = length * 0.5;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const broadRadius = Math.hypot(halfW, halfL) + 15;
  let minDist = Infinity;

  for (const track of tracks) {
    const pts = track.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const minX = Math.min(ax, bx);
      const maxX = Math.max(ax, bx);
      const minZ = Math.min(az, bz);
      const maxZ = Math.max(az, bz);
      if (
        cx + broadRadius < minX ||
        cx - broadRadius > maxX ||
        cz + broadRadius < minZ ||
        cz - broadRadius > maxZ
      ) {
        continue;
      }

      const dax = ax - cx;
      const daz = az - cz;
      const dbx = bx - cx;
      const dbz = bz - cz;

      const lax = dax * cosA - daz * sinA;
      const laz = dax * sinA + daz * cosA;
      const lbx = dbx * cosA - dbz * sinA;
      const lbz = dbx * sinA + dbz * cosA;

      const d = distanceSegmentToAabb2D(lax, laz, lbx, lbz, halfW, halfL);
      if (d < minDist) {
        minDist = d;
        if (minDist === 0) {
          return 0;
        }
      }
    }
  }

  return minDist;
}

export function minDistancePointToTracks(
  px: number,
  pz: number,
  tracks: readonly OsmTrack[]
): number {
  let minDist = Infinity;
  for (const track of tracks) {
    const pts = track.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const d = distancePointToSegment2D(px, pz, ax, az, bx, bz);
      if (d < minDist) {
        minDist = d;
      }
    }
  }
  return minDist;
}

interface ClosestTrackPoint {
  readonly qx: number;
  readonly qz: number;
  readonly tx: number;
  readonly tz: number;
  readonly distance: number;
}

function findClosestTrackPoint(
  x: number,
  z: number,
  tracks: readonly OsmTrack[]
): ClosestTrackPoint | null {
  let bestDistSq = Infinity;
  let bestQx = x;
  let bestQz = z;
  let bestTx = 0;
  let bestTz = 1;

  for (const track of tracks) {
    const pts = track.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const abx = bx - ax;
      const abz = bz - az;
      const lenSq = abx * abx + abz * abz;
      if (lenSq < 1e-6) {
        continue;
      }
      const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / lenSq));
      const px = ax + abx * t;
      const pz = az + abz * t;
      const dSq = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        const len = Math.sqrt(lenSq);
        bestQx = px;
        bestQz = pz;
        bestTx = abx / len;
        bestTz = abz / len;
      }
    }
  }

  if (!Number.isFinite(bestDistSq)) {
    return null;
  }

  return {
    qx: bestQx,
    qz: bestQz,
    tx: bestTx,
    tz: bestTz,
    distance: Math.sqrt(bestDistSq),
  };
}

function overlapsExistingPlatform(
  cx: number,
  cz: number,
  angle: number,
  width: number,
  length: number,
  placed: readonly PlacedPlatform[]
): boolean {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  for (const other of placed) {
    const dx = other.x - cx;
    const dz = other.z - cz;
    const dist = Math.hypot(dx, dz);
    if (dist < 3.5) {
      return true;
    }
    const lx = dx * cosA - dz * sinA;
    const lz = dx * sinA + dz * cosA;
    if (
      Math.abs(lx) < (width + other.width) * 0.5 + 0.6 &&
      Math.abs(lz) < (length + other.length) * 0.5 + 1.0
    ) {
      return true;
    }
  }

  return false;
}

export function computeStopPlatforms(
  stops: readonly OsmStop[],
  allTracks: readonly OsmTrack[]
): PlacedPlatform[] {
  const placed: PlacedPlatform[] = [];
  const candidateLengths = [28, 25, 22, 16, 12];
  const candidateOffsets = [DEFAULT_PLATFORM_OFFSET, 2.55, 2.35, 2.75, 3.0];

  for (const stop of stops) {
    const name = stop.name.trim();
    if (!name) {
      continue;
    }

    const closest = findClosestTrackPoint(stop.x, stop.z, allTracks);
    if (!closest || closest.distance > 25) {
      continue;
    }

    const { qx, qz, tx, tz, distance: dStop } = closest;
    const sideA = { nx: tz, nz: -tx, angle: Math.atan2(tx, tz) };
    const sideB = { nx: -tz, nz: tx, angle: Math.atan2(-tx, -tz) };

    let preferred = sideA;
    let other = sideB;

    if (dStop >= 0.8) {
      const dotA = (stop.x - qx) * sideA.nx + (stop.z - qz) * sideA.nz;
      if (dotA < 0) {
        preferred = sideB;
        other = sideA;
      }
    } else {
      const probeDistA = minDistancePointToTracks(
        qx + sideA.nx * 3.5,
        qz + sideA.nz * 3.5,
        allTracks
      );
      const probeDistB = minDistancePointToTracks(
        qx + sideB.nx * 3.5,
        qz + sideB.nz * 3.5,
        allTracks
      );
      if (probeDistB > probeDistA) {
        preferred = sideB;
        other = sideA;
      }
    }

    let chosen: PlacedPlatform | null = null;

    for (const length of candidateLengths) {
      for (const offset of candidateOffsets) {
        const candPref = {
          x: qx + preferred.nx * offset,
          z: qz + preferred.nz * offset,
          angle: preferred.angle,
        };
        const candOther = {
          x: qx + other.nx * offset,
          z: qz + other.nz * offset,
          angle: other.angle,
        };

        const prefClearance = minDistanceRectToTracks(
          candPref.x,
          candPref.z,
          candPref.angle,
          PLATFORM_WIDTH,
          length,
          allTracks
        );
        const otherClearance = minDistanceRectToTracks(
          candOther.x,
          candOther.z,
          candOther.angle,
          PLATFORM_WIDTH,
          length,
          allTracks
        );

        const ordered =
          prefClearance >= MIN_PLATFORM_TRACK_CLEARANCE &&
          otherClearance <= prefClearance + 0.35
            ? [
                { ...candPref, clearance: prefClearance },
                { ...candOther, clearance: otherClearance },
              ]
            : prefClearance >= otherClearance
              ? [
                  { ...candPref, clearance: prefClearance },
                  { ...candOther, clearance: otherClearance },
                ]
              : [
                  { ...candOther, clearance: otherClearance },
                  { ...candPref, clearance: prefClearance },
                ];

        for (const cand of ordered) {
          if (cand.clearance < MIN_PLATFORM_TRACK_CLEARANCE) {
            continue;
          }
          if (
            overlapsExistingPlatform(
              cand.x,
              cand.z,
              cand.angle,
              PLATFORM_WIDTH,
              length,
              placed
            )
          ) {
            continue;
          }
          chosen = {
            stopId: stop.id,
            name,
            x: cand.x,
            z: cand.z,
            angle: cand.angle,
            width: PLATFORM_WIDTH,
            length,
            offsetFromTrack: offset,
            minTrackClearance: cand.clearance,
          };
          break;
        }

        if (chosen) {
          break;
        }
      }
      if (chosen) {
        break;
      }
    }

    if (chosen) {
      placed.push(chosen);
    }
  }

  return placed;
}

export function isPoleClearOfPlatforms(
  poleX: number,
  poleZ: number,
  platforms: readonly PlacedPlatform[],
  extraWidth = 0.85,
  extraLength = 1.4
): boolean {
  for (const plat of platforms) {
    const halfW = plat.width * 0.5 + extraWidth;
    const halfL = plat.length * 0.5 + extraLength;
    const broadR = Math.hypot(halfW, halfL) + 1;
    const dx = poleX - plat.x;
    const dz = poleZ - plat.z;
    if (Math.abs(dx) > broadR || Math.abs(dz) > broadR) {
      continue;
    }
    const cosA = Math.cos(plat.angle);
    const sinA = Math.sin(plat.angle);
    const lx = dx * cosA - dz * sinA;
    const lz = dx * sinA + dz * cosA;
    if (Math.abs(lx) <= halfW && Math.abs(lz) <= halfL) {
      return false;
    }
  }
  return true;
}

export interface IncrementalCatenaryPolesState {
  readonly chunkTracks: readonly OsmTrack[];
  readonly nearTracks: readonly OsmTrack[];
  readonly nearRoads: readonly IndexedRoad[];
  readonly nearPlatforms: readonly PlacedPlatform[];
  readonly poles: PlacedCatenaryPole[];
  nextTrackIdx: number;
}

function defaultStopPlacementNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function createIncrementalCatenaryPolesState(
  chunkTracks: readonly OsmTrack[],
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[] = [],
  platforms: readonly PlacedPlatform[] = []
): IncrementalCatenaryPolesState {
  const indexedRoads = indexVehicleRoads(allRoads);

  // Pre-filter tracks to bounding box of chunkTracks + 25m for fast point-to-track clearance
  let minTx = Infinity;
  let maxTx = -Infinity;
  let minTz = Infinity;
  let maxTz = -Infinity;
  for (const tr of chunkTracks) {
    for (const [x, z] of tr.points) {
      if (x < minTx) minTx = x;
      if (x > maxTx) maxTx = x;
      if (z < minTz) minTz = z;
      if (z > maxTz) maxTz = z;
    }
  }
  const hasBounds = Number.isFinite(minTx);
  const nearTracks = hasBounds
    ? allTracks.filter((tr) =>
        tr.points.some(
          ([x, z]) => x >= minTx - 25 && x <= maxTx + 25 && z >= minTz - 25 && z <= maxTz + 25
        )
      )
    : [];
  const nearRoads = hasBounds
    ? indexedRoads.filter(
        (r) =>
          r.maxX >= minTx - 30 &&
          r.minX <= maxTx + 30 &&
          r.maxZ >= minTz - 30 &&
          r.minZ <= maxTz + 30
      )
    : [];
  const nearPlatforms = hasBounds
    ? platforms.filter(
        (p) =>
          p.x >= minTx - 40 &&
          p.x <= maxTx + 40 &&
          p.z >= minTz - 40 &&
          p.z <= maxTz + 40
      )
    : [];

  return {
    chunkTracks,
    nearTracks,
    nearRoads,
    nearPlatforms,
    poles: [],
    nextTrackIdx: 0,
  };
}

export function stepCatenaryPoles(
  state: IncrementalCatenaryPolesState,
  deadlineMs = Infinity,
  now: () => number = defaultStopPlacementNow
): boolean {
  const { chunkTracks, nearTracks, nearRoads, nearPlatforms, poles } = state;
  if (state.nextTrackIdx >= chunkTracks.length) {
    return true;
  }
  const candidateOffsets = [CATENARY_POLE_OFFSET, 2.95, 3.85, 4.65];

  const isValidPolePosition = (
    poleX: number,
    poleZ: number,
    trackX: number,
    trackZ: number,
    localRoads: readonly IndexedRoad[]
  ): { valid: boolean; trackClearance: number; distFromTrack: number } => {
    const distFromTrack = Math.hypot(poleX - trackX, poleZ - trackZ);
    if (distFromTrack > MAX_POLE_ARM_REACH) {
      return { valid: false, trackClearance: -1, distFromTrack };
    }
    const tooCloseToPole = poles.some(
      (other) => Math.hypot(other.x - poleX, other.z - poleZ) < 14
    );
    if (tooCloseToPole) {
      return { valid: false, trackClearance: -1, distFromTrack };
    }
    if (!isPoleClearOfPlatforms(poleX, poleZ, nearPlatforms)) {
      return { valid: false, trackClearance: -1, distFromTrack };
    }
    const trackClearance = minDistancePointToTracks(poleX, poleZ, nearTracks);
    if (trackClearance < MIN_POLE_TRACK_CLEARANCE) {
      return { valid: false, trackClearance, distFromTrack };
    }
    if (localRoads.length > 0) {
      if (minRoadClearanceIndexed(poleX, poleZ, localRoads) < POLE_ROAD_MARGIN) {
        return { valid: false, trackClearance, distFromTrack };
      }
      if (isPointInRoadIntersectionIndexed(poleX, poleZ, localRoads, 1.2)) {
        return { valid: false, trackClearance, distFromTrack };
      }
    }
    return { valid: true, trackClearance, distFromTrack };
  };

  let processed = 0;
  while (state.nextTrackIdx < chunkTracks.length) {
    const track = chunkTracks[state.nextTrackIdx++];
    processed++;
    const pts = track.points;
    if (pts.length < 2) {
      if (processed >= 1 && Number.isFinite(deadlineMs) && now() >= deadlineMs) {
        return state.nextTrackIdx >= chunkTracks.length;
      }
      continue;
    }

    const cumDist: number[] = [0];
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      cumDist.push(cumDist[i] + d);
    }
    const trackLen = cumDist[cumDist.length - 1];
    if (trackLen < 4) {
      if (processed >= 1 && Number.isFinite(deadlineMs) && now() >= deadlineMs) {
        return state.nextTrackIdx >= chunkTracks.length;
      }
      continue;
    }

    const tryFindPoleAtArc = (sampleDist: number): PlacedCatenaryPole | null => {
      let sIdx = 0;
      while (sIdx < cumDist.length - 2 && cumDist[sIdx + 1] < sampleDist) {
        sIdx++;
      }
      const segStart = cumDist[sIdx];
      const segEnd = cumDist[sIdx + 1];
      const segLen = segEnd - segStart;
      if (segLen <= 1e-4) {
        return null;
      }
      const t = (sampleDist - segStart) / segLen;
      const [ax, az] = pts[sIdx];
      const [bx, bz] = pts[sIdx + 1];
      const px = ax + (bx - ax) * t;
      const pz = az + (bz - az) * t;
      const tx = (bx - ax) / segLen;
      const tz = (bz - az) / segLen;

      const sideA = { nx: tz, nz: -tx };
      const sideB = { nx: -tz, nz: tx };

      let bestPole: PlacedCatenaryPole | null = null;
      let bestDistFromTrack = Infinity;
      let bestTrackClearance = -1;

      const localRoads = nearRoads.filter(
        (r) =>
          px >= r.minX - r.halfWidth - 15 &&
          px <= r.maxX + r.halfWidth + 15 &&
          pz >= r.minZ - r.halfWidth - 15 &&
          pz <= r.maxZ + r.halfWidth + 15
      );

      const considerCandidate = (candX: number, candZ: number): boolean => {
        const check = isValidPolePosition(candX, candZ, px, pz, localRoads);
        if (!check.valid) {
          return false;
        }
        const better =
          check.distFromTrack < bestDistFromTrack - 0.15 ||
          (Math.abs(check.distFromTrack - bestDistFromTrack) <= 0.15 &&
            check.trackClearance > bestTrackClearance);
        if (better) {
          bestDistFromTrack = check.distFromTrack;
          bestTrackClearance = check.trackClearance;
          const toTrackX = px - candX;
          const toTrackZ = pz - candZ;
          bestPole = {
            x: candX,
            z: candZ,
            angle: Math.atan2(-toTrackZ, toTrackX),
            armLength: Math.hypot(toTrackX, toTrackZ) + 0.35,
          };
          return true;
        }
        return false;
      };

      for (const side of [sideA, sideB]) {
        let sideHasDefault = false;
        for (const offset of candidateOffsets) {
          const poleX = px + side.nx * offset;
          const poleZ = pz + side.nz * offset;
          if (considerCandidate(poleX, poleZ) && bestDistFromTrack <= 3.1) {
            sideHasDefault = true;
            break;
          }
        }

        // If default positions on this side fall on a road or platform, attempt perpendicular shift
        if (!sideHasDefault) {
          if (localRoads.length > 0) {
            const probeX = px + side.nx * CATENARY_POLE_OFFSET;
            const probeZ = pz + side.nz * CATENARY_POLE_OFFSET;

            // Find the most intruding road near the probe point
            let worstRoad: { item: IndexedRoad; closest: PolylineClosestPoint; clearance: number } | null =
              null;
            for (const item of localRoads) {
              const closest = closestPointOnPolyline2D(probeX, probeZ, item.road.points);
              if (!closest) {
                continue;
              }
              const clearance = closest.dist - item.halfWidth;
              if (!worstRoad || clearance < worstRoad.clearance) {
                worstRoad = { item, closest, clearance };
              }
            }

            if (worstRoad && worstRoad.clearance < POLE_ROAD_MARGIN) {
              const halfW = worstRoad.item.halfWidth;
              const c = worstRoad.closest;
              const dx = probeX - c.closestX;
              const dz = probeZ - c.closestZ;
              const len = Math.hypot(dx, dz);
              const outNx = len > 1e-4 ? dx / len : -c.tangentZ;
              const outNz = len > 1e-4 ? dz / len : c.tangentX;

              for (const curbMargin of [POLE_CURB_TARGET, 1.05]) {
                const shiftDist = halfW + curbMargin;
                considerCandidate(c.closestX + outNx * shiftDist, c.closestZ + outNz * shiftDist);
                considerCandidate(c.closestX - outNx * shiftDist, c.closestZ - outNz * shiftDist);
              }
            }
          }

          // Scan outward along track normal (e.g. behind platform back edge) up to MAX_POLE_ARM_REACH
          for (let ext = 3.5; ext <= MAX_POLE_ARM_REACH; ext += 0.75) {
            considerCandidate(px + side.nx * ext, pz + side.nz * ext);
          }
        }
      }

      return bestPole;
    };

    let nextSample = Math.min(10, trackLen * 0.5);

    while (nextSample <= trackLen - 2) {
      let bestPole = tryFindPoleAtArc(nextSample);
      if (!bestPole) {
        for (const shift of [-6, 6, -11, 11]) {
          const altDist = Math.max(2, Math.min(trackLen - 2, nextSample + shift));
          bestPole = tryFindPoleAtArc(altDist);
          if (bestPole) break;
        }
      }
      if (bestPole) {
        poles.push(bestPole);
      }
      nextSample += CATENARY_POLE_SPACING;
    }

    if (processed >= 1 && Number.isFinite(deadlineMs) && now() >= deadlineMs) {
      break;
    }
  }

  return state.nextTrackIdx >= chunkTracks.length;
}

export function computeCatenaryPoles(
  chunkTracks: readonly OsmTrack[],
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[] = [],
  platforms: readonly PlacedPlatform[] = []
): PlacedCatenaryPole[] {
  const state = createIncrementalCatenaryPolesState(chunkTracks, allTracks, allRoads, platforms);
  stepCatenaryPoles(state, Infinity);
  return state.poles;
}
