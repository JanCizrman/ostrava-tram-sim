export interface Vec2 {
  readonly x: number;
  readonly z: number;
}

export interface RawTrackSegment {
  readonly id: number;
  readonly nodeIds: readonly number[];
  readonly points: readonly (readonly [number, number])[];
  readonly name?: string;
  readonly oneway?: string;
}

export interface TrackSample {
  readonly x: number;
  readonly z: number;
  readonly tangentX: number;
  readonly tangentZ: number;
  readonly heading: number;
  readonly distance: number;
}

export interface StopPoint {
  readonly id: number;
  readonly name: string;
  readonly x: number;
  readonly z: number;
}

export interface NearestStopInfo {
  readonly name: string;
  readonly distanceMeters: number;
}

export interface StopAnnouncement {
  readonly currentStopName: string | null;
  readonly nextStopName: string | null;
  readonly nextStopDistanceMeters: number | null;
  readonly atStop: boolean;
  readonly announcementText: string;
}

interface OrientedSegment {
  readonly id: number;
  readonly points: Vec2[];
  readonly startNodeId: number | null;
  readonly endNodeId: number | null;
  readonly startDir: Vec2;
  readonly endDir: Vec2;
  readonly length: number;
}

function distSq(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
}

function normalizeVec(dx: number, dz: number): Vec2 {
  const len = Math.hypot(dx, dz);
  if (len < 1e-6) {
    return { x: 0, z: -1 };
  }
  return { x: dx / len, z: dz / len };
}

function computePolylineLength(points: readonly Vec2[]): number {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
  }
  return len;
}

function toOrientedSegment(raw: RawTrackSegment): OrientedSegment | null {
  if (raw.points.length < 2) {
    return null;
  }
  const pts: Vec2[] = [];
  for (const [x, z] of raw.points) {
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(x - prev.x, z - prev.z) >= 0.05) {
      pts.push({ x, z });
    }
  }
  if (pts.length < 2) {
    return null;
  }
  const length = computePolylineLength(pts);
  if (length < 0.5) {
    return null;
  }
  const startNodeId = raw.nodeIds.length > 0 ? raw.nodeIds[0] : null;
  const endNodeId = raw.nodeIds.length > 0 ? raw.nodeIds[raw.nodeIds.length - 1] : null;
  return {
    id: raw.id,
    points: pts,
    startNodeId,
    endNodeId,
    startDir: normalizeVec(pts[1].x - pts[0].x, pts[1].z - pts[0].z),
    endDir: normalizeVec(
      pts[pts.length - 1].x - pts[pts.length - 2].x,
      pts[pts.length - 1].z - pts[pts.length - 2].z
    ),
    length,
  };
}

function reverseSegment(seg: OrientedSegment): OrientedSegment {
  const reversed = [...seg.points].reverse();
  return {
    id: seg.id,
    points: reversed,
    startNodeId: seg.endNodeId,
    endNodeId: seg.startNodeId,
    startDir: { x: -seg.endDir.x, z: -seg.endDir.z },
    endDir: { x: -seg.startDir.x, z: -seg.startDir.z },
    length: seg.length,
  };
}

function segmentsConnect(
  tipPoint: Vec2,
  tipNodeId: number | null,
  candidateStart: Vec2,
  candidateNodeId: number | null
): boolean {
  if (tipNodeId !== null && candidateNodeId !== null && tipNodeId === candidateNodeId) {
    return true;
  }
  return distSq(tipPoint, candidateStart) <= 0.36; // 0.6 m tolerance
}

/**
 * Extracts a continuous drivable route from raw OSM track segments,
 * anchored around `origin` (defaults to Náměstí Republiky { x: 0, z: 0 }).
 */
export function extractContinuousRoute(
  tracks: readonly RawTrackSegment[],
  origin: Vec2 = { x: 0, z: 0 }
): Vec2[] {
  const segments: OrientedSegment[] = [];
  const seenIds = new Set<number>();

  for (const raw of tracks) {
    if (seenIds.has(raw.id)) {
      continue;
    }
    seenIds.add(raw.id);
    const seg = toOrientedSegment(raw);
    if (seg) {
      segments.push(seg);
    }
  }

  if (segments.length === 0) {
    return [];
  }

  // Pick segment closest to origin with meaningful length (>= 5 m if available)
  let bestIdx = 0;
  let bestScore = Infinity;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    let minD = Infinity;
    for (const p of seg.points) {
      const d = distSq(p, origin);
      if (d < minD) {
        minD = d;
      }
    }
    const penalty = seg.length < 5 ? 10000 : 0;
    const score = minD + penalty;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  const used = new Set<number>([segments[bestIdx].id]);
  const routePoints: Vec2[] = [...segments[bestIdx].points];
  let headNodeId = segments[bestIdx].endNodeId;
  let tailNodeId = segments[bestIdx].startNodeId;

  const extendTip = (forward: boolean): boolean => {
    const tip = forward ? routePoints[routePoints.length - 1] : routePoints[0];
    const prev = forward ? routePoints[routePoints.length - 2] : routePoints[1];
    const tipDir = forward
      ? normalizeVec(tip.x - prev.x, tip.z - prev.z)
      : normalizeVec(prev.x - tip.x, prev.z - tip.z);
    const tipNodeId = forward ? headNodeId : tailNodeId;

    let chosen: OrientedSegment | null = null;
    let bestDot = 0.25; // Avoid sharp turnarounds or U-turns on parallel tracks

    for (const seg of segments) {
      if (used.has(seg.id)) {
        continue;
      }
      const candidates = [seg, reverseSegment(seg)];
      for (const cand of candidates) {
        const entryPoint = forward ? cand.points[0] : cand.points[cand.points.length - 1];
        const entryNodeId = forward ? cand.startNodeId : cand.endNodeId;
        if (!segmentsConnect(tip, tipNodeId, entryPoint, entryNodeId)) {
          continue;
        }
        const candDir = forward ? cand.startDir : cand.endDir;
        const dot = tipDir.x * candDir.x + tipDir.z * candDir.z;
        if (dot > bestDot) {
          bestDot = dot;
          chosen = cand;
        }
      }
    }

    if (!chosen) {
      return false;
    }

    used.add(chosen.id);
    if (forward) {
      for (let i = 1; i < chosen.points.length; i++) {
        routePoints.push(chosen.points[i]);
      }
      headNodeId = chosen.endNodeId;
    } else {
      const prefix = chosen.points.slice(0, chosen.points.length - 1);
      routePoints.unshift(...prefix);
      tailNodeId = chosen.startNodeId;
    }
    return true;
  };

  for (let step = 0; step < 600; step++) {
    const fwd = extendTip(true);
    const bwd = extendTip(false);
    if (!fwd && !bwd) {
      break;
    }
  }

  // Filter ultra-close consecutive points
  const cleaned: Vec2[] = [];
  for (const p of routePoints) {
    const last = cleaned[cleaned.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.z - last.z) >= 0.15) {
      cleaned.push(p);
    }
  }
  return cleaned;
}

/**
 * Centripetal Catmull-Rom (alpha = 0.5, Barry-Goldman form). Unlike the uniform variant it
 * never forms cusps or self-intersecting loops when neighbouring OSM segments have very
 * different lengths (e.g. a 4 m segment followed by a 170 m one), which previously produced
 * hairpin reversals inside track edges and made articulated trams flip by 180°.
 */
function centripetalCatmullRom(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, u: number): Vec2 {
  const knot = (a: Vec2, b: Vec2): number => Math.max(1e-4, Math.sqrt(Math.hypot(b.x - a.x, b.z - a.z)));
  const t0 = 0;
  const t1 = t0 + knot(p0, p1);
  const t2 = t1 + knot(p1, p2);
  const t3 = t2 + knot(p2, p3);
  const t = t1 + (t2 - t1) * u;
  const lerp = (a: Vec2, b: Vec2, ta: number, tb: number): Vec2 => {
    const w = (t - ta) / (tb - ta);
    return { x: a.x + (b.x - a.x) * w, z: a.z + (b.z - a.z) * w };
  };
  const a1 = lerp(p0, p1, t0, t1);
  const a2 = lerp(p1, p2, t1, t2);
  const a3 = lerp(p2, p3, t2, t3);
  const b1 = lerp(a1, a2, t0, t2);
  const b2 = lerp(a2, a3, t1, t3);
  return lerp(b1, b2, t1, t2);
}

export function buildSmoothSplinePoints(rawPoints: readonly Vec2[], stepMeters = 1.5): Vec2[] {
  if (rawPoints.length <= 2) {
    return [...rawPoints];
  }
  const n = rawPoints.length;
  const result: Vec2[] = [rawPoints[0]];
  for (let i = 0; i < n - 1; i++) {
    const p1 = rawPoints[i];
    const p2 = rawPoints[i + 1];
    // Reflected phantom end points keep end tangents aligned with the first/last segment.
    const p0 = i > 0 ? rawPoints[i - 1] : { x: 2 * p1.x - p2.x, z: 2 * p1.z - p2.z };
    const p3 = i + 2 < n ? rawPoints[i + 2] : { x: 2 * p2.x - p1.x, z: 2 * p2.z - p1.z };
    const segLen = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    const subdivisions = Math.max(1, Math.min(20, Math.ceil(segLen / stepMeters)));
    for (let s = 1; s <= subdivisions; s++) {
      const t = s / subdivisions;
      const c = s === subdivisions ? p2 : centripetalCatmullRom(p0, p1, p2, p3, t);
      const x = c.x;
      const z = c.z;
      const last = result[result.length - 1];
      if (Math.hypot(x - last.x, z - last.z) >= 0.1) {
        result.push({ x, z });
      }
    }
  }
  return result;
}

/**
 * Arc-length parameterized spline track path for deterministic tram motion.
 */
export class TrackPath {
  readonly points: readonly Vec2[];
  readonly totalLength: number;
  private readonly cumulativeLengths: readonly number[];

  constructor(rawPoints: readonly Vec2[], smoothStepMeters = 1.5) {
    const filtered: Vec2[] = [];
    for (const p of rawPoints) {
      const last = filtered[filtered.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.z - last.z) >= 0.1) {
        filtered.push({ x: p.x, z: p.z });
      }
    }
    if (filtered.length < 2) {
      throw new Error('TrackPath requires at least 2 distinct points.');
    }

    const smoothed = smoothStepMeters > 0 ? buildSmoothSplinePoints(filtered, smoothStepMeters) : filtered;
    this.points = smoothed;

    const lengths: number[] = [0];
    let acc = 0;
    for (let i = 1; i < smoothed.length; i++) {
      acc += Math.hypot(smoothed[i].x - smoothed[i - 1].x, smoothed[i].z - smoothed[i - 1].z);
      lengths.push(acc);
    }
    this.cumulativeLengths = lengths;
    this.totalLength = acc;
  }

  sampleAtDistance(distance: number): TrackSample {
    const clamped = Math.max(0, Math.min(this.totalLength, distance));
    const lengths = this.cumulativeLengths;

    // Binary search for segment index i such that lengths[i] <= clamped <= lengths[i + 1]
    let lo = 0;
    let hi = lengths.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lengths[mid] <= clamped) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }

    const a = this.points[lo];
    const b = this.points[lo + 1];
    const segLen = lengths[lo + 1] - lengths[lo];
    const t = segLen > 1e-6 ? (clamped - lengths[lo]) / segLen : 0;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    const dir = normalizeVec(b.x - a.x, b.z - a.z);

    return {
      x,
      z,
      tangentX: dir.x,
      tangentZ: dir.z,
      heading: Math.atan2(dir.x, dir.z),
      distance: clamped,
    };
  }

  findClosestDistance(x: number, z: number): number {
    let bestDistSq = Infinity;
    let bestArc = 0;
    for (let i = 0; i < this.points.length - 1; i++) {
      const a = this.points[i];
      const b = this.points[i + 1];
      const abx = b.x - a.x;
      const abz = b.z - a.z;
      const abLenSq = abx * abx + abz * abz;
      let t = 0;
      if (abLenSq > 1e-8) {
        t = ((x - a.x) * abx + (z - a.z) * abz) / abLenSq;
        t = Math.max(0, Math.min(1, t));
      }
      const px = a.x + abx * t;
      const pz = a.z + abz * t;
      const dSq = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        const segLen = this.cumulativeLengths[i + 1] - this.cumulativeLengths[i];
        bestArc = this.cumulativeLengths[i] + segLen * t;
      }
    }
    return bestArc;
  }
}

export function findNearestStop(
  x: number,
  z: number,
  stops: readonly StopPoint[]
): NearestStopInfo | null {
  let bestName = '';
  let bestDistSq = Infinity;
  for (const stop of stops) {
    const trimmed = stop.name.trim();
    if (!trimmed) {
      continue;
    }
    const dx = stop.x - x;
    const dz = stop.z - z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestName = trimmed;
    }
  }
  if (!bestName) {
    return null;
  }
  return {
    name: bestName,
    distanceMeters: Math.round(Math.sqrt(bestDistSq)),
  };
}

interface ProjectedRouteStop {
  readonly name: string;
  readonly arc: number;
  readonly lateralDist: number;
}

export function computeStopAnnouncement(
  path: TrackPath,
  currentDistance: number,
  speed: number,
  stops: readonly StopPoint[],
  doorsOpen: boolean
): StopAnnouncement {
  const projected: ProjectedRouteStop[] = [];
  for (const stop of stops) {
    const trimmed = stop.name.trim();
    if (!trimmed) {
      continue;
    }
    const arc = path.findClosestDistance(stop.x, stop.z);
    const sample = path.sampleAtDistance(arc);
    const lateralDist = Math.hypot(stop.x - sample.x, stop.z - sample.z);
    if (lateralDist > 35) {
      continue;
    }
    const existingIdx = projected.findIndex(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase() && Math.abs(p.arc - arc) < 50
    );
    if (existingIdx >= 0) {
      if (lateralDist < projected[existingIdx].lateralDist) {
        projected[existingIdx] = { name: trimmed, arc, lateralDist };
      }
    } else {
      projected.push({ name: trimmed, arc, lateralDist });
    }
  }

  projected.sort((a, b) => a.arc - b.arc);

  const dir = speed < -0.15 ? -1 : 1;

  let closestStop: ProjectedRouteStop | null = null;
  let closestArcDelta = Infinity;
  for (const p of projected) {
    const delta = Math.abs(p.arc - currentDistance);
    if (delta < closestArcDelta) {
      closestArcDelta = delta;
      closestStop = p;
    }
  }

  const atStop = closestStop !== null && closestArcDelta <= 22;
  const currentStopName = atStop && closestStop ? closestStop.name : null;

  const findAhead = (direction: number, excludeName: string | null): ProjectedRouteStop | null => {
    let best: ProjectedRouteStop | null = null;
    let bestDelta = Infinity;
    for (const p of projected) {
      if (excludeName && p.name.toLowerCase() === excludeName.toLowerCase()) {
        continue;
      }
      const signed = (p.arc - currentDistance) * direction;
      if (signed > 2 && signed < bestDelta) {
        bestDelta = signed;
        best = p;
      }
    }
    return best;
  };

  let nextStop = findAhead(dir, currentStopName);
  if (!nextStop && projected.length > 0) {
    nextStop = findAhead(-dir, currentStopName);
  }

  if (!nextStop && !atStop && projected.length === 0) {
    const pos = path.sampleAtDistance(currentDistance);
    const nearest = findNearestStop(pos.x, pos.z, stops);
    if (nearest) {
      return {
        currentStopName: null,
        nextStopName: nearest.name,
        nextStopDistanceMeters: nearest.distanceMeters,
        atStop: false,
        announcementText: `Příští zastávka: ${nearest.name} (${nearest.distanceMeters} m)`,
      };
    }
    return {
      currentStopName: null,
      nextStopName: null,
      nextStopDistanceMeters: null,
      atStop: false,
      announcementText: 'Trasa DPO Ostrava',
    };
  }

  const nextStopName = nextStop ? nextStop.name : null;
  const nextStopDistanceMeters = nextStop ? Math.round(Math.abs(nextStop.arc - currentDistance)) : null;

  let announcementText: string;
  if (atStop && currentStopName) {
    if (doorsOpen) {
      announcementText = `Zastávka ${currentStopName} — nástup a výstup`;
    } else if (nextStopName) {
      announcementText = `Zastávka ${currentStopName} • Příští: ${nextStopName}`;
    } else {
      announcementText = `Zastávka ${currentStopName}`;
    }
  } else if (nextStopName && nextStopDistanceMeters !== null) {
    announcementText = `Příští zastávka: ${nextStopName} (${nextStopDistanceMeters} m)`;
  } else {
    announcementText = 'Trasa DPO Ostrava';
  }

  return {
    currentStopName,
    nextStopName,
    nextStopDistanceMeters,
    atStop,
    announcementText,
  };
}
