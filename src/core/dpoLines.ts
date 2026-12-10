import type { StopPoint } from './trackGraph.ts';
import type { NetworkTramPosition, RouteStopDistance, TrackNetwork } from './trackNetwork.ts';

export type DpoLineDirection = 'forward' | 'reverse';

export interface DpoLineDefinition {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly badgeColor: string;
  readonly forwardDestination: string;
  readonly reverseDestination: string;
  readonly stopNames: readonly string[];
}

export interface ResolvedDpoShift {
  readonly lineId: string;
  readonly lineNumber: string;
  readonly direction: DpoLineDirection;
  readonly originName: string;
  readonly destinationName: string;
  readonly lineLabel: string;
  readonly buseDestination: string;
  readonly badgeColor: string;
  readonly resolvedStops: readonly StopPoint[];
  readonly orderedRouteStops: readonly RouteStopDistance[];
  readonly spawnPosition: NetworkTramPosition;
  readonly targetStop: StopPoint | null;
}

export const DPO_LINES: readonly DpoLineDefinition[] = [
  {
    id: '1',
    number: '1',
    name: 'Linka 1: Hlavní nádraží ↔ Dubina',
    badgeColor: '#e11d48',
    forwardDestination: 'Dubina',
    reverseDestination: 'Hlavní nádraží',
    stopNames: [
      'Hlavní nádraží',
      'Křižíkova',
      'Stodolní',
      'Elektra',
      'Karolina',
      'Náměstí Republiky',
      'Důl Jeremenko',
      'Mírové náměstí',
      'Nádraží Vítkovice',
      'Zábřeh',
      'Dubina',
    ],
  },
  {
    id: '2',
    number: '2',
    name: 'Linka 2: Hlavní nádraží ↔ Výškovice',
    badgeColor: '#0284c7',
    forwardDestination: 'Výškovice',
    reverseDestination: 'Hlavní nádraží',
    stopNames: [
      'Hlavní nádraží',
      'Křižíkova',
      'Stodolní',
      'Elektra',
      'Karolina',
      'Výstaviště',
      'Dolní Vítkovice',
      'Mírové náměstí',
      'Zábřeh',
      'Nové Výškovice',
      'Výškovice',
    ],
  },
  {
    id: '4',
    number: '4',
    name: 'Linka 4: Martinov ↔ Nová huť jižní brána',
    badgeColor: '#16a34a',
    forwardDestination: 'Nová huť jižní brána',
    reverseDestination: 'Martinov',
    stopNames: [
      'Martinov',
      'Třebovická',
      'Svinov,mosty',
      'Hulváky',
      'Mariánské náměstí',
      'Krajský úřad',
      'Náměstí Republiky',
      'Karolina',
      'Výstaviště',
      'Dolní Vítkovice',
      'Nová Huť hlavní brána 1',
    ],
  },
  {
    id: '8',
    number: '8',
    name: 'Linka 8: Hlavní nádraží ↔ Poruba, Vřesinská',
    badgeColor: '#d97706',
    forwardDestination: 'Poruba, Vřesinská',
    reverseDestination: 'Hlavní nádraží',
    stopNames: [
      'Hlavní nádraží',
      'Stodolní',
      'Elektra',
      'Náměstí Republiky',
      'Krajský úřad',
      'Mariánské náměstí',
      'Hulváky',
      'Svinov,mosty',
      'Třebovice,OC',
      'Poruba,vozovna',
      'Vřesinská',
    ],
  },
];

function normalizeStopName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchStopByName(targetName: string, stops: readonly StopPoint[]): StopPoint | null {
  const normTarget = normalizeStopName(targetName);
  if (!normTarget) return null;

  let exact: StopPoint | null = null;
  let partial: StopPoint | null = null;
  for (const s of stops) {
    const normStop = normalizeStopName(s.name);
    if (normStop === normTarget) {
      exact = s;
      break;
    }
    if (!partial && (normStop.includes(normTarget) || normTarget.includes(normStop))) {
      partial = s;
    }
  }
  return exact ?? partial;
}

export function getDpoLineById(lineId: string): DpoLineDefinition {
  return DPO_LINES.find((l) => l.id === lineId) ?? DPO_LINES[1]; // Default Linka 2
}

/**
 * Resolves a DPO line + direction against the live Ostrava TrackNetwork and OSM stops,
 * picking the best starting track edge pointing toward the second stop on the line.
 */
export function resolveDpoLineShift(
  lineId: string,
  direction: DpoLineDirection,
  network: TrackNetwork,
  stops: readonly StopPoint[]
): ResolvedDpoShift {
  const def = getDpoLineById(lineId);
  const rawNames = direction === 'forward' ? def.stopNames : [...def.stopNames].reverse();

  const resolvedStops: StopPoint[] = [];
  const seenNames = new Set<string>();
  for (const candidate of rawNames) {
    const matched = matchStopByName(candidate, stops);
    if (matched) {
      const key = normalizeStopName(matched.name);
      if (!seenNames.has(key)) {
        seenNames.add(key);
        resolvedStops.push(matched);
      }
    }
  }

  const originStop = resolvedStops[0] ?? stops[0] ?? null;
  const nextStop = resolvedStops[1] ?? null;
  const destinationName =
    direction === 'forward' ? def.forwardDestination : def.reverseDestination;
  const originName =
    direction === 'forward' ? def.reverseDestination : def.forwardDestination;

  // Find best spawn edge near originStop (or fallback to network default)
  let spawnPosition: NetworkTramPosition;
  if (originStop) {
    const edges = network.getEdges();
    let bestScore = Infinity;
    let bestPos: NetworkTramPosition | null = null;

    const desiredDx = nextStop ? nextStop.x - originStop.x : 0;
    const desiredDz = nextStop ? nextStop.z - originStop.z : -1;
    const desiredLen = Math.hypot(desiredDx, desiredDz) || 1;
    const ux = desiredDx / desiredLen;
    const uz = desiredDz / desiredLen;

    for (const edge of edges) {
      if (edge.length < 18) continue;
      for (const forward of [1, -1] as const) {
        if (edge.oneway && forward === -1) continue;
        // Sample start, mid, end of edge for distance to originStop
        for (const frac of [0.25, 0.5, 0.75]) {
          const offset = Math.max(12, Math.min(edge.length - 12, edge.length * frac));
          const sample = network.sampleEdge(edge.id, forward, offset);
          const dist = Math.hypot(sample.x - originStop.x, sample.z - originStop.z);
          if (dist > 140) continue;

          const alignDot = sample.tangentX * ux + sample.tangentZ * uz;
          const hasNext = network.getNextDirectedEdge(edge.id, forward) !== null;
          const penalty = (hasNext ? 0 : 120) + (1 - alignDot) * 25;
          const score = dist + penalty;
          if (score < bestScore) {
            bestScore = score;
            bestPos = {
              edgeId: edge.id,
              forward,
              offsetOnEdge: offset,
              passedEdges: [],
            };
          }
        }
      }
    }

    spawnPosition =
      bestPos ?? network.findInitialSpawnPosition({ x: originStop.x, z: originStop.z }, 48);
  } else {
    spawnPosition = network.findInitialSpawnPosition();
  }

  // Build ordered RouteStopDistance along the line
  const orderedRouteStops: RouteStopDistance[] = [];
  let accumDist = 0;
  for (let i = 0; i < resolvedStops.length; i++) {
    const s = resolvedStops[i];
    if (i > 0) {
      const prev = resolvedStops[i - 1];
      accumDist += Math.hypot(s.x - prev.x, s.z - prev.z);
    }
    orderedRouteStops.push({
      stop: s,
      distanceMeters: accumDist,
      lateralMeters: 0,
    });
  }

  const targetStop = resolvedStops[resolvedStops.length - 1] ?? null;

  return {
    lineId: def.id,
    lineNumber: def.number,
    direction,
    originName,
    destinationName,
    lineLabel: `Linka ${def.number} • ${destinationName}`,
    buseDestination: destinationName,
    badgeColor: def.badgeColor,
    resolvedStops,
    orderedRouteStops,
    spawnPosition,
    targetStop,
  };
}
