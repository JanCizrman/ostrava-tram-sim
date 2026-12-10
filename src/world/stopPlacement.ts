import type { OsmStop, OsmTrack } from './osmTypes.ts';

export const TRAM_HALF_WIDTH = 1.23;
export const MIN_PLATFORM_TRACK_CLEARANCE = 1.35;
export const PLATFORM_WIDTH = 2.0;
export const DEFAULT_PLATFORM_OFFSET = 2.45;
export const MIN_POLE_TRACK_CLEARANCE = 1.75;
export const CATENARY_POLE_SPACING = 28;
export const CATENARY_POLE_OFFSET = 2.65;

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
  const candidateLengths = [22, 16, 12];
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

export function computeCatenaryPoles(
  chunkTracks: readonly OsmTrack[],
  allTracks: readonly OsmTrack[]
): PlacedCatenaryPole[] {
  const poles: PlacedCatenaryPole[] = [];
  const candidateOffsets = [CATENARY_POLE_OFFSET, 2.95];

  for (const track of chunkTracks) {
    const pts = track.points;
    if (pts.length < 2) {
      continue;
    }

    const cumDist: number[] = [0];
    for (let i = 0; i < pts.length - 1; i++) {
      const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      cumDist.push(cumDist[i] + d);
    }
    const trackLen = cumDist[cumDist.length - 1];
    if (trackLen < 4) {
      continue;
    }

    let nextSample = Math.min(10, trackLen * 0.5);
    let segIdx = 0;

    while (nextSample <= trackLen - 2) {
      while (segIdx < cumDist.length - 2 && cumDist[segIdx + 1] < nextSample) {
        segIdx++;
      }
      const segStart = cumDist[segIdx];
      const segEnd = cumDist[segIdx + 1];
      const segLen = segEnd - segStart;
      if (segLen > 1e-4) {
        const t = (nextSample - segStart) / segLen;
        const [ax, az] = pts[segIdx];
        const [bx, bz] = pts[segIdx + 1];
        const px = ax + (bx - ax) * t;
        const pz = az + (bz - az) * t;
        const tx = (bx - ax) / segLen;
        const tz = (bz - az) / segLen;

        const sideA = { nx: tz, nz: -tx };
        const sideB = { nx: -tz, nz: tx };

        let bestPole: PlacedCatenaryPole | null = null;
        let bestClearance = -1;

        for (const offset of candidateOffsets) {
          for (const side of [sideA, sideB]) {
            const poleX = px + side.nx * offset;
            const poleZ = pz + side.nz * offset;
            const tooCloseToPole = poles.some(
              (other) => Math.hypot(other.x - poleX, other.z - poleZ) < 14
            );
            if (tooCloseToPole) {
              continue;
            }
            const clearance = minDistancePointToTracks(poleX, poleZ, allTracks);
            if (clearance >= MIN_POLE_TRACK_CLEARANCE && clearance > bestClearance) {
              bestClearance = clearance;
              const toTrackX = px - poleX;
              const toTrackZ = pz - poleZ;
              bestPole = {
                x: poleX,
                z: poleZ,
                angle: Math.atan2(-toTrackZ, toTrackX),
                armLength: Math.hypot(toTrackX, toTrackZ) + 0.35,
              };
            }
          }
          if (bestPole) {
            break;
          }
        }

        if (bestPole) {
          poles.push(bestPole);
        }
      }
      nextSample += CATENARY_POLE_SPACING;
    }
  }

  return poles;
}
