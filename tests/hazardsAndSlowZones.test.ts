import { describe, expect, it } from 'vitest';
import {
  TrackNetwork,
  createInitialNetworkTramState,
  evaluateSlowZoneAtPosition,
  generateSlowZonesForRoute,
  generateTrackHazardsForRoute,
  notifyBellForHazards,
  resolveLandmarkAnchors,
  stepTrackHazards,
  type NetworkTramPosition,
  type RawTrackSegment,
} from '../src/core/index.ts';

function buildStraightCorridorNetwork(lengthMeters = 1200): TrackNetwork {
  const pts: [number, number][] = [];
  for (let z = 0; z <= lengthMeters; z += 50) {
    pts.push([0, z]);
  }
  const seg: RawTrackSegment = {
    id: 100,
    nodeIds: [1, 2],
    points: pts,
  };
  return TrackNetwork.fromRawTracks([seg]);
}

describe('Phase 3 — Slow zones (15 km/h), track hazards, and Ostrava landmarks', () => {
  it('generates 80-120 m slow zones and enforces 15 km/h speed limit inside zone', () => {
    const net = buildStraightCorridorNetwork(1400);
    const edge = net.getEdges()[0];
    const startPos: NetworkTramPosition = {
      edgeId: edge.id,
      forward: 1,
      offsetOnEdge: 20,
      passedEdges: [],
    };

    const zones = generateSlowZonesForRoute(net, startPos, 1);
    expect(zones.length).toBeGreaterThanOrEqual(1);
    const z0 = zones[0];
    expect(z0.limitKmh).toBe(15);
    expect(z0.lengthMeters).toBeGreaterThanOrEqual(80);
    expect(z0.lengthMeters).toBeLessThanOrEqual(120);

    // Evaluate inside slow zone
    const insidePos: NetworkTramPosition = {
      edgeId: z0.edgeId,
      forward: z0.forward,
      offsetOnEdge: (z0.startOffset + z0.endOffset) * 0.5,
      passedEdges: [],
    };
    const evalInside = evaluateSlowZoneAtPosition(zones, insidePos, net);
    expect(evalInside.active).toBe(true);
    expect(evalInside.limitKmh).toBe(15);

    // Step tram inside slow zone at 25 km/h -> 15 km/h limit applies immediately;
    // after 2.0 s grace window passes, overspeed triggers cleanly
    let nextState = {
      ...createInitialNetworkTramState(insidePos, 10),
      speed: 25 / 3.6,
    };
    for (let i = 0; i < 22; i++) {
      nextState = net.stepTram(
        nextState,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          targetController: 0.2,
          maxSpeedLimitKmh: evalInside.limitKmh!,
        },
        0.1
      );
    }
    expect(nextState.speedLimitKmh).toBe(15);
    expect(nextState.overspeed).toBe(true);
  });

  it('clears dynamic car/pedestrian track hazards when driver slows down and rings bell', () => {
    const net = buildStraightCorridorNetwork(2400);
    const edge = net.getEdges()[0];
    const startPos: NetworkTramPosition = {
      edgeId: edge.id,
      forward: 1,
      offsetOnEdge: 20,
      passedEdges: [],
    };
    const zones = generateSlowZonesForRoute(net, startPos, 2);
    const hazards = generateTrackHazardsForRoute(net, startPos, zones, 2);
    expect(hazards.length).toBeGreaterThanOrEqual(2);

    const h = hazards[0];
    const approachPos = { x: h.trackX, z: h.trackZ - 25 };

    // Too fast (> 38 km/h) -> bell does NOT clear hazard yet
    const tooFast = notifyBellForHazards(hazards, approachPos, 0, 48 / 3.6);
    expect(tooFast.clearedCount).toBe(0);
    expect(h.state).toBe('active');

    // Slowed down (< 38 km/h) + bell -> clears hazard & awards +25 bonus
    const slowed = notifyBellForHazards(hazards, approachPos, 0, 22 / 3.6);
    expect(slowed.clearedCount).toBe(1);
    expect(slowed.bonusPoints).toBe(25);
    expect(h.state).toBe('clearing');

    for (let i = 0; i < 40; i++) {
      stepTrackHazards(hazards, approachPos, 0, 0.1);
    }
    expect(h.state).toBe('cleared');
    expect(Math.abs(h.lateralOffset)).toBeGreaterThanOrEqual(3.5);
  });

  it('resolves all 4 signature Ostrava landmark anchors beside real stop coordinates', () => {
    const anchors = resolveLandmarkAnchors([
      { name: 'Dolní Vítkovice', x: 200, z: 1200 },
      { name: 'Karolina', x: 350, z: 250 },
      { name: 'Hlavní nádraží', x: -240, z: -1500 },
      { name: 'Elektra', x: 110, z: -260 },
    ]);
    expect(anchors.length).toBe(4);
    expect(anchors.map((a) => a.id)).toEqual([
      'dolni_vitkovice',
      'karolina_trojhali',
      'hlavni_nadrazi',
      'centrum_elektra',
    ]);
    // Ensure landmarks sit offset away from track centerlines (not overlapping stop at x=0)
    expect(Math.hypot(anchors[0].x - 200, anchors[0].z - 1200)).toBeGreaterThan(40);
    expect(Math.hypot(anchors[2].x - -240, anchors[2].z - -1500)).toBeGreaterThan(40);
  });
});
