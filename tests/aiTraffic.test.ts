import { describe, expect, it } from 'vitest';
import {
  AI_TRAM_EMERGENCY_GAP_METERS,
  AiTrafficManager,
  TrackNetwork,
  TrafficSignalManager,
  computeAiCarTargetSpeed,
  computeAiTramSafeSpeed,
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
});
