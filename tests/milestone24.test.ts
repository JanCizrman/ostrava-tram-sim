import { describe, expect, it } from 'vitest';
import {
  createIzsTrackerState,
  evaluatePlayerIzsInteraction,
  type AiCarState,
} from '../src/core/aiTraffic.ts';
import {
  generateDynamicShiftEvents,
  createHazardSeededRng,
} from '../src/core/hazards.ts';
import { TrackNetwork } from '../src/core/trackNetwork.ts';
import {
  assignSingleHeroExoticCar,
  selectCivilianVariantForCar,
  selectParkedVariantsForChunk,
  shouldLoadHeroExoticVehicle,
} from '../src/core/vehicleModelsMath.ts';
import { parseQaSeedParam } from '../src/render/qaApi.ts';

function makeIzsCar(overrides: Partial<AiCarState> = {}): AiCarState {
  return {
    id: 1,
    roadId: 10,
    laneId: '10:1',
    kind: 'van',
    colorHex: 0xfacc15,
    direction: 1,
    distanceAlongRoad: 10,
    speedMs: 0,
    maxSpeedMs: 14.8,
    x: 6,
    z: 5,
    heading: 0,
    braking: false,
    blinker: 'none',
    isEmergency: true,
    emergencyKind: 'ambulance',
    sirenPhase: 0.2,
    ...overrides,
  };
}

function makeLongRouteNetworkWithSwitch() {
  const mainPoints: [number, number][] = [];
  const mainNodeIds: number[] = [];
  for (let i = 0; i <= 320; i++) {
    mainPoints.push([0, i * 10]); // 3200 m straight north/south along +Z
    mainNodeIds.push(1000 + i);
  }
  const branchPoints: [number, number][] = [
    [0, 1100],
    [15, 1125],
    [45, 1170],
    [80, 1230],
  ];
  const branchNodeIds = [1110, 2001, 2002, 2003]; // shares nodeId 1110 at z=1100
  return TrackNetwork.fromRawTracks([
    { id: 1, nodeIds: mainNodeIds, points: mainPoints },
    { id: 2, nodeIds: branchNodeIds, points: branchPoints },
  ]);
}

describe('Milestone 24: IZS stationary & moving interaction', () => {
  it('awards 0 penalty and no warning when passing a stationary IZS at the roadside', () => {
    const tracker = createIzsTrackerState();
    const car = makeIzsCar({ x: 6.5, z: 12, speedMs: 0 });
    const res = evaluatePlayerIzsInteraction(
      { x: 0, z: 8 },
      10, // 36 km/h
      [car],
      tracker,
      { x: 0, z: 10 },
      0 // heading along +Z
    );
    expect(res.violationTriggered).toBe(false);
    expect(res.stationaryBlockingTrack).toBe(false);
    expect(res.warningActive).toBe(false);
  });

  it('does not trigger yield violation when stationary IZS encroaches on track profile (warns instead)', () => {
    const tracker = createIzsTrackerState();
    const car = makeIzsCar({ x: 1.4, z: 22, speedMs: 0.1 }); // 0.36 km/h < 1 km/h
    const res = evaluatePlayerIzsInteraction(
      { x: 0, z: 10 },
      8, // 28.8 km/h
      [car],
      tracker,
      { x: 0, z: 8 },
      0
    );
    expect(res.violationTriggered).toBe(false);
    expect(res.stationaryBlockingTrack).toBe(true);
    expect(res.warningActive).toBe(true);
  });

  it('penalizes only when actively moving IZS (> 5 km/h) crosses tram path and tram > 25 km/h', () => {
    const tracker = createIzsTrackerState();
    const car = makeIzsCar({
      x: -7,
      z: 10,
      speedMs: 8, // 28.8 km/h > 5 km/h
      heading: Math.PI * 0.5, // driving +X straight toward tram at x=0
      braking: false,
    });
    const res = evaluatePlayerIzsInteraction(
      { x: 0, z: 10 },
      9, // 32.4 km/h > 25 km/h
      [car],
      tracker,
      { x: 0, z: 9 },
      0
    );
    expect(res.violationTriggered).toBe(true);
    expect(res.stationaryBlockingTrack).toBe(false);
  });
});

describe('Milestone 24: Seeded dynamic shift events & ?seed= param', () => {
  it('generates deterministic identical plans for the same seed and differs for another seed', () => {
    const network = makeLongRouteNetworkWithSwitch();
    const edge = network.getEdges()[0];
    const startPos = { edgeId: edge.id, forward: 1 as const, offsetOnEdge: 10, passedEdges: [] };
    const roadCrossings = [
      { x: 0, z: 600 },
      { x: 0, z: 1450 },
      { x: 0, z: 2250 },
      { x: 0, z: 2750 },
    ];

    const planA1 = generateDynamicShiftEvents(network, startPos, {
      seed: 12345,
      roadCrossings,
    });
    const planA2 = generateDynamicShiftEvents(network, startPos, {
      seed: 12345,
      roadCrossings,
    });
    const planB = generateDynamicShiftEvents(network, startPos, {
      seed: 98765,
      roadCrossings,
    });

    expect(planA1.events).toEqual(planA2.events);
    expect(planA1.events.length).toBeGreaterThanOrEqual(2);
    expect(planA1.events.length).toBeLessThanOrEqual(4);
    expect(planB.events.length).toBeGreaterThanOrEqual(2);
    expect(planB.events.length).toBeLessThanOrEqual(4);

    // Different seeds should produce different event layouts or kinds
    expect(JSON.stringify(planA1.events)).not.toBe(JSON.stringify(planB.events));
  });

  it('enforces >= 500 m spacing and puts switch_fault only on real switches', () => {
    const network = makeLongRouteNetworkWithSwitch();
    const edge = network.getEdges()[0];
    const startPos = { edgeId: edge.id, forward: 1 as const, offsetOnEdge: 10, passedEdges: [] };
    const realSwitchNodeIds = new Set(network.getSwitches().map((s) => s.nodeId));
    const roadCrossings = [
      { x: 0, z: 500 },
      { x: 0, z: 1200 },
      { x: 0, z: 1900 },
      { x: 0, z: 2600 },
    ];

    for (let seed = 1; seed <= 20; seed++) {
      const plan = generateDynamicShiftEvents(network, startPos, {
        seed,
        roadCrossings,
        minSpacingMeters: 500,
      });
      for (let i = 1; i < plan.events.length; i++) {
        expect(plan.events[i].distanceMeters - plan.events[i - 1].distanceMeters).toBeGreaterThanOrEqual(495);
      }
      for (const nodeId of plan.scheduledSwitchFaultNodeIds) {
        expect(realSwitchNodeIds.has(nodeId)).toBe(true);
      }
    }

    const r1 = createHazardSeededRng(42);
    const r2 = createHazardSeededRng(42);
    expect(r1()).toBe(r2());
  });

  it('parses ?seed= URL parameter cleanly', () => {
    expect(parseQaSeedParam('?qa=1&seed=12345')).toBe(12345);
    expect(parseQaSeedParam('?seed=-7')).toBe(-7);
    expect(parseQaSeedParam('?seed=abc')).toBeNull();
    expect(parseQaSeedParam('?qa=1')).toBeNull();
  });
});

describe('Milestone 24: Custom vehicle selection & hero exotic invariants', () => {
  it('selects custom civilian variants deterministically and falls back when custom list is empty', () => {
    const avail = ['sedan', 'wagon', 'hatchback', 'compact', 'suv', 'minivan', 'coupe'];
    const v1 = selectCivilianVariantForCar('sedan', 42, avail);
    const v2 = selectCivilianVariantForCar('sedan', 42, avail);
    expect(v1).toBe(v2);
    expect(avail).toContain(v1);

    // Fallback when no custom variants exist
    expect(selectCivilianVariantForCar('hatchback', 7, [])).toBe('hatchback');
    expect(selectCivilianVariantForCar('van', 7, [])).toBe('van');
  });

  it('limits parked chunk variants to at most 2 diverse prototypes with fallback', () => {
    const avail = ['sedan', 'wagon', 'hatchback', 'compact', 'suv', 'minivan', 'coupe'];
    const picked = selectParkedVariantsForChunk(1, -2, avail);
    expect(picked.length).toBe(2);
    expect(picked[0]).not.toBe(picked[1]);
    expect(selectParkedVariantsForChunk(0, 0, [])).toEqual(['sedan']);
  });

  it('disables hero exotic vehicle on low preset and guarantees at most 1 non-emergency non-bus car', () => {
    expect(shouldLoadHeroExoticVehicle('low')).toBe(false);
    expect(shouldLoadHeroExoticVehicle('medium')).toBe(true);
    expect(shouldLoadHeroExoticVehicle('high')).toBe(true);

    const cars = [
      { id: 1, kind: 'van', isEmergency: true, isHeroExotic: true },
      { id: 2, kind: 'bus', isEmergency: false, isHeroExotic: true },
      { id: 3, kind: 'sedan', isEmergency: false, isHeroExotic: true },
      { id: 4, kind: 'hatchback', isEmergency: false, isHeroExotic: true },
    ];
    const assignedId = assignSingleHeroExoticCar(cars);
    expect(assignedId).toBe(3);
    const heroes = cars.filter((c) => c.isHeroExotic);
    expect(heroes.length).toBe(1);
    expect(heroes[0].id).toBe(3);
  });
});
