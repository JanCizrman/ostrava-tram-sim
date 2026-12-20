import { describe, expect, it, vi } from 'vitest';
import {
  AI_VEHICLE_SPECS,
  AiTrafficManager,
  BRAKE_LIGHT_DECEL_THRESHOLD,
  DEADLOCK_TIMEOUT_SEC,
  PedestrianSimulation,
  TrackNetwork,
  TrafficSignalManager,
  assignDriverProfile,
  autocompleteDevCommand,
  buildCrosswalksFromIntersections,
  classifyTurnDirection,
  computeCurvatureTargetSpeed,
  computeEffectiveTargetCarCount,
  computePedestrianYieldDistance,
  computeStopLineBrakingSpeed,
  createDefaultCheatState,
  evaluateDeadlockRelease,
  executeDevCommand,
  hasClearIntersectionExit,
  parseDevCommand,
  shouldStopForTrafficLight,
  shouldYieldForLeftTurn,
  smoothVehicleHeading,
  type ControlledIntersection,
  type DevConsoleActions,
  type RawTrackSegment,
} from '../src/core/index.ts';

function makeSimpleNetwork(): TrackNetwork {
  const rawTracks: RawTrackSegment[] = [
    {
      id: 1,
      nodeIds: [1, 2],
      points: [
        [200, -100],
        [200, 100],
      ],
    },
  ];
  return TrackNetwork.fromRawTracks(rawTracks);
}

function makeMockDevActions(overrides: Partial<DevConsoleActions> = {}): DevConsoleActions {
  return {
    getStops: () => ['Hlavní nádraží', 'Náměstí Republiky'],
    teleportToStop: vi.fn(async () => 'Náměstí Republiky'),
    setSpeedKmh: vi.fn(),
    fillSand: vi.fn(),
    setTimePreset: vi.fn(),
    setTimeClock: vi.fn(),
    setWeather: vi.fn(),
    setTrafficEnabled: vi.fn(),
    setTrafficDensity: vi.fn(),
    clearNearbyTraffic: vi.fn(() => ({ clearedTrams: 0, clearedCars: 0 })),
    spawnPorsche: vi.fn(() => ({ ok: true, message: 'ok' })),
    clearPorscheClones: vi.fn(() => 'cleared'),
    releasePorsche: vi.fn(() => 'released'),
    getPorscheStatusLines: () => ['ok'],
    listEvents: () => ({ seed: 1, events: [] }),
    teleportToEvent: vi.fn(async () => null),
    getStatusLines: () => ['ok'],
    ...overrides,
  };
}

describe('Milestone 27 — AI Traffic 2.0', () => {
  it('stops accurately before stop line on red/amber and turns brake lights on while decelerating', () => {
    expect(shouldStopForTrafficLight('red', 18, 12, 3.3)).toBe(true);
    expect(shouldStopForTrafficLight('red_amber', 15, 8, 3.3)).toBe(true);
    expect(shouldStopForTrafficLight('green', 15, 12, 3.3)).toBe(false);

    // Amber dilemma zone: far enough to stop safely -> stop
    expect(shouldStopForTrafficLight('amber', 28, 11, 3.5)).toBe(true);
    // Amber dilemma zone: already very close at speed -> clear intersection
    expect(shouldStopForTrafficLight('amber', 4, 12, 3.5)).toBe(false);

    expect(computeStopLineBrakingSpeed(1.0)).toBe(0);
    expect(computeStopLineBrakingSpeed(12.0)).toBeGreaterThan(0);

    // End-to-end simulation: car approaching red light stops before line & lights brake lights
    const network = makeSimpleNetwork();
    const ix: ControlledIntersection = {
      id: 'ix-red',
      name: 'Test Red',
      x: 0,
      z: 60,
      cycleDurationSec: 40,
      phaseOffsetSec: 0,
      tramDurationSec: 30,
      intergreenClearSec: 1,
      intergreenReadySec: 1,
      roadDurationSec: 6,
      amberDurationSec: 2,
      tramAspect: 'straight',
      roadAspect: 'red',
      tramApproaches: [],
      roadApproaches: [
        {
          signalId: 'sig-1',
          intersectionId: 'ix-red',
          roadId: 100,
          x: -1.65,
          z: 55,
          travelDirX: 0,
          travelDirZ: 1,
          heading: 0,
          poleX: -4.5,
          poleZ: 55,
        },
      ],
    };
    const signals = TrafficSignalManager.fromSpecs(network, [ix]);
    const ai = new AiTrafficManager(
      network,
      [
        {
          id: 100,
          highway: 'primary',
          oneway: 'yes',
          points: [
            [0, 0],
            [0, 140],
          ],
        },
      ],
      { x: 200, z: 0 },
      { targetCarCount: 1, targetTramCount: 0 }
    );
    const playerPose = network.computeArticulatedPose({
      edgeId: network.getEdges()[0].id,
      forward: 1,
      offsetOnEdge: 50,
      passedEdges: [],
    });

    const car = ai.getCars()[0];
    car.distanceAlongRoad = 25;
    car.speedMs = 11.5;
    car.x = -1.65;
    car.z = 25;
    car.heading = 0;

    let sawBrakingWhileMoving = false;
    for (let step = 0; step < 60; step++) {
      ai.step(0.1, playerPose, signals);
      if (car.speedMs > 1.0 && car.braking) {
        sawBrakingWhileMoving = true;
      }
    }

    expect(BRAKE_LIGHT_DECEL_THRESHOLD).toBeGreaterThan(0);
    expect(sawBrakingWhileMoving).toBe(true);
    expect(car.speedMs).toBeLessThan(0.2);
    expect(car.waitingRed).toBe(true);
    // Front bumper should not cross far beyond the stop line at z = 55
    const frontZ = car.z + AI_VEHICLE_SPECS[car.kind].length * 0.5;
    expect(frontZ).toBeLessThanOrEqual(55.5);
  });

  it('prevents gridlock at blocked intersection exits and track crossings', () => {
    const carLen = AI_VEHICLE_SPECS.sedan.length;
    expect(hasClearIntersectionExit(null, carLen, 3.0)).toBe(true);
    expect(hasClearIntersectionExit(carLen + 2.5, carLen, 3.0)).toBe(false);
    expect(hasClearIntersectionExit(carLen + 3.2, carLen, 3.0)).toBe(true);

    // Simulation: two-segment intersection where exit lane is blocked near start
    const network = makeSimpleNetwork();
    const signals = TrafficSignalManager.fromSpecs(network, []);
    const ai = new AiTrafficManager(
      network,
      [
        {
          id: 201,
          highway: 'primary',
          oneway: 'yes',
          points: [
            [0, 0],
            [0, 60],
          ],
        },
        {
          id: 202,
          highway: 'primary',
          oneway: 'yes',
          points: [
            [0, 62],
            [0, 140],
          ],
        },
      ],
      { x: 200, z: 0 },
      { targetCarCount: 2, targetTramCount: 0 }
    );
    const playerPose = network.computeArticulatedPose({
      edgeId: network.getEdges()[0].id,
      forward: 1,
      offsetOnEdge: 50,
      passedEdges: [],
    });

    const cars = ai.getCars();
    expect(cars.length).toBe(2);
    const approachCar = cars[0];
    const blockerCar = cars[1];
    approachCar.roadId = 201;
    approachCar.laneId = '201:1';
    approachCar.distanceAlongRoad = 50;
    approachCar.speedMs = 8.0;
    approachCar.x = -1.65;
    approachCar.z = 50;
    approachCar.heading = 0;

    blockerCar.roadId = 202;
    blockerCar.laneId = '202:1';
    blockerCar.distanceAlongRoad = 3.0; // too close to entry -> blocks exit
    blockerCar.speedMs = 0;
    blockerCar.x = -1.65;
    blockerCar.z = 65;
    blockerCar.heading = 0;

    // Keep blocker stationary by stepping briefly while holding it
    for (let i = 0; i < 20; i++) {
      blockerCar.distanceAlongRoad = 3.0;
      blockerCar.speedMs = 0;
      blockerCar.x = -1.65;
      blockerCar.z = 65;
      ai.step(0.1, playerPose, signals);
    }

    expect(approachCar.antiGridlockHold).toBe(true);
    expect(approachCar.laneId).toBe('201:1');
    expect(approachCar.speedMs).toBeLessThan(1.0);
  });

  it('classifies turn directions, activates blinkers, and yields left turns to oncoming cars and trams', () => {
    // Project convention: forward = (tx, tz), right = (-tz, tx)
    // Heading +Z (0, 1) -> right is (-1, 0), left is (1, 0)
    expect(classifyTurnDirection(0, 1, -1, 0)).toBe('right');
    expect(classifyTurnDirection(0, 1, 1, 0)).toBe('left');
    expect(classifyTurnDirection(0, 1, 0, 1)).toBe('none');

    expect(shouldYieldForLeftTurn('left', 8, 22, null)).toBe(true);
    expect(shouldYieldForLeftTurn('left', 8, null, 35)).toBe(true);
    expect(shouldYieldForLeftTurn('left', 8, 50, 60)).toBe(false);
    expect(shouldYieldForLeftTurn('right', 8, 10, 10)).toBe(false);

    // Simulation: left turn lane activates blinker 25–35 m before junction
    const network = makeSimpleNetwork();
    const signals = TrafficSignalManager.fromSpecs(network, []);
    const ai = new AiTrafficManager(
      network,
      [
        {
          id: 301,
          highway: 'primary',
          oneway: 'yes',
          points: [
            [0, 0],
            [0, 80],
          ],
        },
        {
          id: 302,
          highway: 'primary',
          oneway: 'yes',
          points: [
            [2, 82],
            [80, 82],
          ],
        },
      ],
      { x: 200, z: 0 },
      { targetCarCount: 1, targetTramCount: 0 }
    );
    const playerPose = network.computeArticulatedPose({
      edgeId: network.getEdges()[0].id,
      forward: 1,
      offsetOnEdge: 50,
      passedEdges: [],
    });

    const car = ai.getCars()[0];
    car.roadId = 301;
    car.laneId = '301:1';
    car.distanceAlongRoad = 52; // 28 m before end
    car.speedMs = 8.0;
    car.x = -1.65;
    car.z = 52;
    car.heading = 0;

    ai.step(0.05, playerPose, signals);
    expect(car.blinker).toBe('left');
  });

  it('slows smoothly before sharp 90° curves and smooths yaw without single-frame snaps', () => {
    const straightSpeed = computeCurvatureTargetSpeed(0.05, 10, 12.5);
    expect(straightSpeed).toBe(12.5);

    const sharpCornerSpeed = computeCurvatureTargetSpeed(Math.PI * 0.5, 4, 12.5);
    // Target ~15–25 km/h => ~4.17–6.95 m/s
    expect(sharpCornerSpeed).toBeGreaterThanOrEqual(4.2);
    expect(sharpCornerSpeed).toBeLessThanOrEqual(7.0);

    const approachSpeed = computeCurvatureTargetSpeed(Math.PI * 0.5, 25, 12.5);
    expect(approachSpeed).toBeGreaterThan(sharpCornerSpeed);
    expect(approachSpeed).toBeLessThanOrEqual(12.5);

    const nextHeading = smoothVehicleHeading(0, Math.PI * 0.5, 5.0, 2.65, 1 / 60);
    expect(nextHeading).toBeGreaterThan(0);
    expect(nextHeading).toBeLessThan(0.15);
  });

  it('yields to crossing pedestrians and breaks deadlocks after timeout without teleporting', () => {
    const pedDist = computePedestrianYieldDistance(0, 0, 0, 1, 0.88, 2.12, [
      { x: 0.4, z: 12, state: 'crossing_road' },
    ]);
    expect(pedDist).not.toBeNull();
    expect(pedDist!).toBeCloseTo(9.88, 1);

    // Waiting/boarded platform passengers should NOT trigger emergency braking
    expect(
      computePedestrianYieldDistance(0, 0, 0, 1, 0.88, 2.12, [
        { x: 0.4, z: 12, state: 'waiting' },
        { x: 0.4, z: 10, state: 'boarded' },
      ])
    ).toBeNull();

    // Crosswalk simulation spawns & moves pedestrians
    const network = makeSimpleNetwork();
    const ix: ControlledIntersection = {
      id: 'ix-cw',
      name: 'Crosswalk Test',
      x: 200,
      z: 0,
      cycleDurationSec: 40,
      phaseOffsetSec: 0,
      tramDurationSec: 20,
      intergreenClearSec: 1,
      intergreenReadySec: 1,
      roadDurationSec: 16,
      amberDurationSec: 2,
      tramAspect: 'straight',
      roadAspect: 'red',
      tramApproaches: [],
      roadApproaches: [
        {
          signalId: 'cw-sig-1',
          intersectionId: 'ix-cw',
          roadId: 10,
          x: 200,
          z: 0,
          travelDirX: 0,
          travelDirZ: 1,
          heading: 0,
          poleX: 196,
          poleZ: 0,
        },
      ],
    };
    const pedSim = new PedestrianSimulation();
    pedSim.registerPlatforms([]);
    pedSim.registerCrosswalks(buildCrosswalksFromIntersections([ix]));
    const playerPose = network.computeArticulatedPose({
      edgeId: network.getEdges()[0].id,
      forward: 1,
      offsetOnEdge: 90,
      passedEdges: [],
    });
    pedSim.step(0.1, {
      tramPos: playerPose.joint,
      tramNosePos: playerPose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose: playerPose,
      getRoadAspect: () => 'red',
    });
    expect(pedSim.getActiveAgents().length).toBeGreaterThan(0);

    // Deadlock breaker: lower car ID gets release after timeout when both are stuck
    expect(evaluateDeadlockRelease(1, DEADLOCK_TIMEOUT_SEC - 1, 2, 5.0)).toBe(false);
    expect(evaluateDeadlockRelease(1, DEADLOCK_TIMEOUT_SEC + 0.2, 2, 5.0)).toBe(true);
    expect(evaluateDeadlockRelease(2, DEADLOCK_TIMEOUT_SEC + 0.2, 1, 5.0)).toBe(false);
  });

  it('assigns deterministic driver profiles, scales day/night density, and handles traffic density dev command', async () => {
    expect(assignDriverProfile(10, 'sedan', true, false)).toBe('brisk');
    expect(assignDriverProfile(10, 'van', false, true)).toBe('brisk');
    const profA = assignDriverProfile(7, 'sedan');
    expect(profA).toBe(assignDriverProfile(7, 'sedan'));
    expect(['calm', 'normal', 'brisk']).toContain(profA);

    const pool = 28;
    const rushCount = computeEffectiveTargetCarCount(pool, 'rush', 'night');
    const dayAuto = computeEffectiveTargetCarCount(pool, 'auto', 'day');
    const duskAuto = computeEffectiveTargetCarCount(pool, 'auto', 'dusk');
    const nightAuto = computeEffectiveTargetCarCount(pool, 'auto', 'night');
    expect(rushCount).toBe(pool);
    expect(dayAuto).toBeGreaterThanOrEqual(Math.round(pool * 0.85));
    expect(duskAuto).toBeGreaterThanOrEqual(Math.round(pool * 0.58));
    expect(duskAuto).toBeLessThanOrEqual(Math.round(pool * 0.72));
    expect(nightAuto).toBeGreaterThanOrEqual(Math.round(pool * 0.28));
    expect(nightAuto).toBeLessThanOrEqual(Math.round(pool * 0.42));

    // Zero-alloc signal query fills reusable buffer
    const network = makeSimpleNetwork();
    const signals = TrafficSignalManager.fromSpecs(network, []);
    const buf: any[] = [{ stale: true }];
    expect(signals.fillRoadApproachesNear(0, 0, 100, buf)).toBe(0);
    expect(buf.length).toBe(0);

    // Dev console command, autocomplete, and reset
    expect(parseDevCommand('traffic density rush')).toEqual({
      kind: 'traffic_density',
      density: 'rush',
    });
    expect(parseDevCommand('traffic density invalid').kind).toBe('error');
    expect(autocompleteDevCommand('traffic d', [])).toBe('traffic density');
    expect(autocompleteDevCommand('traffic density n', [])).toBe('traffic density normal');

    const state = createDefaultCheatState();
    const actions = makeMockDevActions();
    const res = await executeDevCommand('traffic density low', state, actions);
    expect(res.ok).toBe(true);
    expect(state.trafficDensityMode).toBe('low');
    expect(actions.setTrafficDensity).toHaveBeenCalledWith('low');

    await executeDevCommand('reset', state, actions);
    expect(state.trafficDensityMode).toBe('auto');
    expect(actions.setTrafficDensity).toHaveBeenCalledWith('auto');
  });
});
