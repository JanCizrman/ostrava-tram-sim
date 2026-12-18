import { describe, expect, it } from 'vitest';
import {
  AI_TRAM_EMERGENCY_GAP_METERS,
  AI_VEHICLE_SPECS,
  AiTrafficManager,
  MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS,
  TrackNetwork,
  TrafficSignalManager,
  computeAiCarTargetSpeed,
  computeAiTramSafeSpeed,
  computeMinParallelTrackEdgeClearance,
  computeSideMirrorAutoState,
  getAllowedRoadDirections,
  type AiTramState,
  type ControlledIntersection,
  type NetworkTramPosition,
  type RawTrackSegment,
} from '../src/core/index.ts';

describe('AI traffic collision brake and safe headway', () => {
  it('brakes AI cars for red lights, trams on tracks, and lead cars', () => {
    // Free road
    expect(
      computeAiCarTargetSpeed({
        maxSpeedMs: 12,
        distanceToRedLightMeters: null,
        distanceToTramMeters: null,
        distanceToLeadCarMeters: null,
      })
    ).toBe(12);

    // Stops at red light stop line
    expect(
      computeAiCarTargetSpeed({
        maxSpeedMs: 12,
        distanceToRedLightMeters: 3.0,
        distanceToTramMeters: null,
        distanceToLeadCarMeters: null,
      })
    ).toBe(0);

    // Stops for tram crossing tracks
    expect(
      computeAiCarTargetSpeed({
        maxSpeedMs: 12,
        distanceToRedLightMeters: null,
        distanceToTramMeters: 10.5,
        distanceToLeadCarMeters: null,
      })
    ).toBe(0);

    // Stops behind lead vehicle within safe gap
    expect(
      computeAiCarTargetSpeed({
        maxSpeedMs: 12,
        distanceToRedLightMeters: null,
        distanceToTramMeters: null,
        distanceToLeadCarMeters: 7.5,
      })
    ).toBe(0);
  });

  it('brakes AI DPO trams for obstacle trams and stop signals', () => {
    expect(
      computeAiTramSafeSpeed({
        maxSpeedMs: 12,
        speedLimitMs: 13.8,
        distanceToStopSignalMeters: null,
        distanceToObstacleTramMeters: AI_TRAM_EMERGENCY_GAP_METERS - 1,
      })
    ).toBe(0);

    const headwaySpeed = computeAiTramSafeSpeed({
      maxSpeedMs: 12,
      speedLimitMs: 13.8,
      distanceToStopSignalMeters: null,
      distanceToObstacleTramMeters: 38,
    });
    expect(headwaySpeed).toBeGreaterThan(0);
    expect(headwaySpeed).toBeLessThan(6);

    expect(
      computeAiTramSafeSpeed({
        maxSpeedMs: 12,
        speedLimitMs: 13.8,
        distanceToStopSignalMeters: 4.5,
        distanceToObstacleTramMeters: null,
      })
    ).toBe(0);
  });

  it('decelerates an AI tram cleanly before a stationary player tram on the same track', () => {
    const rawTracks: RawTrackSegment[] = [
      {
        id: 10,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 400],
        ],
      },
    ];
    const network = TrackNetwork.fromRawTracks(rawTracks);
    const edge = network.getEdges()[0];

    const playerPos: NetworkTramPosition = {
      edgeId: edge.id,
      forward: 1,
      offsetOnEdge: 320,
      passedEdges: [],
    };
    const playerPose = network.computeArticulatedPose(playerPos);

    const emptySignals = TrafficSignalManager.fromSpecs(network, [] as ControlledIntersection[]);
    const ai = new AiTrafficManager(
      network,
      [
        {
          id: 501,
          highway: 'primary',
          points: [
            [-50, 150],
            [50, 150],
          ],
        },
      ],
      playerPose.joint,
      { targetCarCount: 2, targetTramCount: 1 }
    );

    const trams = ai.getTrams();
    expect(trams.length).toBe(1);
    const aiTram = trams[0] as AiTramState;
    // Place AI tram 48m behind the stationary player tram moving toward it
    aiTram.position = {
      edgeId: edge.id,
      forward: 1,
      offsetOnEdge: 272,
      passedEdges: [],
    };
    aiTram.speedMs = 10;
    aiTram.pose = network.computeArticulatedPose(aiTram.position);

    for (let i = 0; i < 60; i++) {
      ai.step(0.1, playerPose, emptySignals);
    }

    const gap = Math.hypot(
      aiTram.pose.joint.x - playerPose.joint.x,
      aiTram.pose.joint.z - playerPose.joint.z
    );
    expect(gap).toBeGreaterThanOrEqual(25);
    expect(aiTram.speedMs).toBeLessThan(0.5);
  });

  it('enforces realistic AI vehicle dimensions and >= 1.9 m track edge clearance on parallel streets', () => {
    expect(AI_VEHICLE_SPECS.sedan.width).toBeLessThanOrEqual(1.8);
    expect(AI_VEHICLE_SPECS.hatchback.width).toBeLessThanOrEqual(1.8);
    expect(AI_VEHICLE_SPECS.bus.width).toBeLessThanOrEqual(2.45);

    const network = TrackNetwork.fromRawTracks([
      {
        id: 20,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 220],
        ],
      },
    ]);

    // Road centerline at x = +1.3 m parallel to track at x = 0:
    // Forward (+Z) right lane at x = -0.35 m is shifted outward away from track,
    // while reverse (-Z) right lane at x = +2.95 m allows sedans (edge clearance 2.07 >= 1.9 m)
    // or shifts to >= 3.11 m for buses.
    const ai = new AiTrafficManager(
      network,
      [
        {
          id: 700,
          highway: 'residential',
          points: [
            [1.3, 10],
            [1.3, 210],
          ],
        },
      ],
      { x: 0, z: 100 },
      { targetCarCount: 18, targetTramCount: 0 }
    );

    const lanes = ai.getDrivableLanes();
    expect(lanes.length).toBeGreaterThan(0);
    for (const lane of lanes) {
      expect(computeMinParallelTrackEdgeClearance(lane, 'sedan')).toBeGreaterThanOrEqual(
        MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS - 1e-6
      );
    }

    // No spawned vehicle may violate the 1.9 m edge clearance on its assigned lane
    for (const car of ai.getCars()) {
      const lane = lanes.find((l) => l.laneId === car.laneId)!;
      expect(lane).toBeDefined();
      expect(computeMinParallelTrackEdgeClearance(lane, car.kind)).toBeGreaterThanOrEqual(
        MIN_TRACK_AXIS_TO_VEHICLE_EDGE_METERS - 1e-6
      );
      if (!lane.allowsWideVehicles) {
        expect(car.kind).not.toBe('bus');
        expect(car.kind).not.toBe('van');
      }
    }
  });

  it('triggers AI tram bell reply & high-beam flash within 35 m and stops at DPO stations', () => {
    const network = TrackNetwork.fromRawTracks([
      {
        id: 30,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 350],
        ],
      },
    ]);
    const edge = network.getEdges()[0];
    const emptySignals = TrafficSignalManager.fromSpecs(network, [] as ControlledIntersection[]);
    const stops = [{ id: 101, name: 'Stodolní', x: 0, z: 190 }];

    const ai = new AiTrafficManager(network, [], { x: 0, z: 320 }, {
      targetCarCount: 0,
      targetTramCount: 1,
      stops,
    });
    const tram = ai.getTrams()[0] as AiTramState;
    tram.position = { edgeId: edge.id, forward: 1, offsetOnEdge: 170, passedEdges: [] };
    tram.speedMs = 6.0;
    tram.pose = network.computeArticulatedPose(tram.position);

    // Player on adjacent track 20m away rings bell -> schedules 0.3..0.7s reply & headlight flash
    const playerPose = {
      frontSection: { x: 3.5, z: 190, heading: Math.PI },
      rearSection: { x: 3.5, z: 201, heading: Math.PI },
      joint: { x: 3.5, z: 195.5, heading: Math.PI },
      cabEye: { x: 3.5, z: 185, heading: Math.PI },
    };
    const alerted = ai.notifyPlayerBell(playerPose.frontSection, 35);
    expect(alerted).toBe(1);
    expect(tram.highBeamFlashSec).toBeGreaterThan(0.5);

    let repliesCount = 0;
    for (let i = 0; i < 110; i++) {
      ai.step(0.05, playerPose, emptySignals);
      repliesCount += ai.consumeAiTramBellReplies().length;
    }
    expect(repliesCount).toBe(1);
    // Tram should have reached & dwelled at Stodolní (z = 190)
    expect(tram.lastServicedStopId).toBe(101);
  });

  it('auto-deploys and retracts side mirror cleanly by speed, stop proximity, and doors', () => {
    // Near stop under 10 km/h -> auto deploy
    expect(computeSideMirrorAutoState(6, true, false, false, null).visible).toBe(true);
    // Doors open anywhere -> auto deploy
    expect(computeSideMirrorAutoState(0, false, true, false, null).visible).toBe(true);
    // Closed doors and speed > 12 km/h -> auto retract
    expect(computeSideMirrorAutoState(15, false, false, true, null).visible).toBe(false);
    // Manual override respected
    expect(computeSideMirrorAutoState(25, false, false, true, true).visible).toBe(true);
  });

  it('enforces oneway OSM tags and strict right-hand lane offset even near parallel tracks', () => {
    expect(getAllowedRoadDirections({ oneway: 'yes' })).toEqual([1]);
    expect(getAllowedRoadDirections({ oneway: '-1' })).toEqual([-1]);
    expect(getAllowedRoadDirections({})).toEqual([1, -1]);

    const network = TrackNetwork.fromRawTracks([
      {
        id: 100,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 140],
        ],
      },
    ]);

    const ai = new AiTrafficManager(
      network,
      [
        {
          id: 801,
          highway: 'primary',
          oneway: 'yes',
          points: [
            [1.2, 0],
            [1.2, 140],
          ],
        },
        {
          id: 802,
          highway: 'secondary',
          oneway: '-1',
          points: [
            [30, 0],
            [30, 140],
          ],
        },
      ],
      { x: 15, z: 70 },
      { targetCarCount: 8, targetTramCount: 0 }
    );

    const lanes = ai.getDrivableLanes();
    const lanes801 = lanes.filter((l) => l.roadId === 801);
    const lanes802 = lanes.filter((l) => l.roadId === 802);
    expect(lanes801.every((l) => l.direction === 1)).toBe(true);
    expect(lanes802.every((l) => l.direction === -1)).toBe(true);

    // For road 801 (direction +1, travel along +Z: tx=0, tz=1), right vector is (-1, 0) -> x < 1.2
    // Wait: for +Z travel, right = (-tz, tx) = (-1, 0), so lane x must be strictly < 1.2 - 0.85 = 0.35!
    for (const lane of lanes801) {
      for (const pt of lane.points) {
        expect(1.2 - pt.x).toBeGreaterThanOrEqual(0.84);
      }
    }
    // For road 802 (direction -1, travel along -Z: tx=0, tz=-1), right = (-tz, tx) = (+1, 0) -> x >= 30 + 0.85
    for (const lane of lanes802) {
      for (const pt of lane.points) {
        expect(pt.x - 30).toBeGreaterThanOrEqual(0.84);
      }
    }
  });

  it('transitions smoothly across connected road segments and never performs a 180-degree U-turn at dead ends', () => {
    const network = TrackNetwork.fromRawTracks([
      {
        id: 200,
        nodeIds: [1, 2],
        points: [
          [-200, 0],
          [-200, 50],
        ],
      },
    ]);
    const emptySignals = TrafficSignalManager.fromSpecs(network, [] as ControlledIntersection[]);

    // Connected L-junction: Road 10 (North -> South-to-North) meets Road 11 (West -> East)
    const aiConnected = new AiTrafficManager(
      network,
      [
        {
          id: 10,
          highway: 'secondary',
          oneway: 'yes',
          points: [
            [0, 0],
            [0, 80],
          ],
        },
        {
          id: 11,
          highway: 'secondary',
          oneway: 'yes',
          points: [
            [0, 80],
            [80, 80],
          ],
        },
      ],
      { x: 0, z: 40 },
      { targetCarCount: 1, targetTramCount: 0 }
    );
    const connectedCar = aiConnected.getCars()[0];
    // Position car near end of Road 10
    connectedCar.roadId = 10;
    connectedCar.laneId = '10:1';
    connectedCar.direction = 1;
    connectedCar.distanceAlongRoad = 76;
    connectedCar.speedMs = 10;

    const farPlayer = {
      frontSection: { x: -200, z: 0, heading: 0 },
      rearSection: { x: -200, z: 10, heading: 0 },
      joint: { x: -200, z: 5, heading: 0 },
      cabEye: { x: -200, z: 0, heading: 0 },
    };
    for (let i = 0; i < 30; i++) {
      aiConnected.step(0.05, farPlayer, emptySignals);
    }
    expect(connectedCar.roadId).toBe(11);
    expect(connectedCar.laneId).toBe('11:1');

    // Isolated two-way dead-end road near player (< 95 m): car must NOT U-turn onto opposite lane
    const aiDeadEnd = new AiTrafficManager(
      network,
      [
        {
          id: 20,
          highway: 'residential',
          points: [
            [0, 0],
            [0, 70],
          ],
        },
      ],
      { x: 0, z: 35 },
      { targetCarCount: 1, targetTramCount: 0 }
    );
    const deadEndCar = aiDeadEnd.getCars()[0];
    deadEndCar.roadId = 20;
    deadEndCar.laneId = '20:1';
    deadEndCar.direction = 1;
    deadEndCar.distanceAlongRoad = 66;
    deadEndCar.speedMs = 10;

    const closePlayer = {
      frontSection: { x: 0, z: 35, heading: 0 },
      rearSection: { x: 0, z: 45, heading: 0 },
      joint: { x: 0, z: 40, heading: 0 },
      cabEye: { x: 0, z: 35, heading: 0 },
    };
    for (let i = 0; i < 30; i++) {
      aiDeadEnd.step(0.05, closePlayer, emptySignals);
    }
    // Either despawned (0 cars) or never flipped onto 20:-1
    expect(aiDeadEnd.getCars().every((c) => c.laneId !== '20:-1')).toBe(true);
  });
});
