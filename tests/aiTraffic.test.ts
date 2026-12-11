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
});
