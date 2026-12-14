import { describe, expect, it } from 'vitest';
import {
  AiTrafficManager,
  DEFAULT_KEY_BINDINGS,
  TrackNetwork,
  TrafficSignalManager,
  TramAudioEngine,
  buildTramSectionObbs,
  createInitialNetworkTramState,
  detectTramCollisions,
  isEmergencyBrakeKey,
  shouldShowCollisionAvertedHint,
  type RawTrackSegment,
} from '../src/core/index.ts';
import { isTransverseRoadCrossing } from '../src/render/chunkMeshBuilder.ts';
import {
  SAND_DECAL_WIDTH,
  SAND_DECAL_Y,
  SAND_NOZZLE_Y,
  SAND_PARTICLE_MAX_SIZE,
  SAND_PARTICLE_MIN_SIZE,
} from '../src/render/sandParticles.ts';
import {
  Y_RAIL_TOP,
  Y_SLEEPERS,
  Y_TRACK_BALLAST,
  Y_TRACK_CROSSING_PANEL,
} from '../src/render/surfaceLayers.ts';
import type { OsmRoad } from '../src/world/osmTypes.ts';

function buildYJunctionTracks(): RawTrackSegment[] {
  return [
    {
      id: 1,
      nodeIds: [10, 20, 30],
      points: [
        [0, 0],
        [0, -40],
        [0, -80],
      ],
    },
    {
      id: 2,
      nodeIds: [30, 40, 50],
      points: [
        [0, -80],
        [0, -130],
        [0, -180],
      ],
    },
    {
      id: 3,
      nodeIds: [30, 60, 70],
      points: [
        [0, -80],
        [-14, -125],
        [-38, -170],
      ],
    },
  ];
}

function buildStraightCorridorTracks(): RawTrackSegment[] {
  return [
    {
      id: 100,
      nodeIds: [1, 2, 3, 4, 5, 6],
      points: [
        [0, 0],
        [0, -100],
        [0, -200],
        [0, -300],
        [0, -400],
        [0, -500],
      ],
    },
  ];
}

describe('Hotfix M17.5 — 8 surgical bug-fix regressions', () => {
  it('never maps ShiftLeft or ShiftRight to emergency magnetic brake (Space only)', () => {
    expect(DEFAULT_KEY_BINDINGS.emergencyBrake).toBe('Space');
    expect(Object.values(DEFAULT_KEY_BINDINGS)).not.toContain('ShiftLeft');
    expect(Object.values(DEFAULT_KEY_BINDINGS)).not.toContain('ShiftRight');

    expect(isEmergencyBrakeKey('Space', DEFAULT_KEY_BINDINGS)).toBe(true);
    expect(isEmergencyBrakeKey('ShiftLeft', DEFAULT_KEY_BINDINGS)).toBe(false);
    expect(isEmergencyBrakeKey('ShiftRight', DEFAULT_KEY_BINDINGS)).toBe(false);
    expect(isEmergencyBrakeKey('', DEFAULT_KEY_BINDINGS)).toBe(false);
  });

  it('re-branches onto newly toggled switch after reversing back across the switch', () => {
    const network = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const sw = network.getSwitches()[0];
    expect(sw).toBeDefined();
    expect(sw.branches.length).toBeGreaterThanOrEqual(2);
    const straightBranchId = sw.branches[0].edgeId;
    const divergeBranchId = sw.branches[1].edgeId;

    let state = {
      ...createInitialNetworkTramState(
        network.commitAheadPath({
          edgeId: sw.stemEdgeId,
          forward: sw.stemForward,
          offsetOnEdge: 35,
          passedEdges: [],
        })
      ),
      speed: 7,
      throttle: 1,
      controller: 1,
    };

    // 1. Drive forward past switch onto initial straight branch
    for (let i = 0; i < 200; i++) {
      state = network.stepTram(
        state,
        { accelerate: true, brakeOrReverse: false, emergencyBrake: false },
        0.1
      );
      if (state.position.edgeId === straightBranchId && state.position.offsetOnEdge >= 22) {
        break;
      }
    }
    expect(state.position.edgeId).toBe(straightBranchId);
    expect(state.position.offsetOnEdge).toBeGreaterThanOrEqual(20);

    // 2. Stop and reverse back across switch onto stem, >= 18 m before switch
    let pos = state.position;
    let prevPose = network.computeArticulatedPose(pos, null);
    for (let i = 0; i < 80; i++) {
      pos = network.advanceAlongPath(pos, -0.8);
      const pose = network.computeArticulatedPose(pos, prevPose);
      expect(Number.isFinite(pose.joint.x)).toBe(true);
      expect(Number.isFinite(pose.joint.z)).toBe(true);
      const stepDist = Math.hypot(pose.joint.x - prevPose.joint.x, pose.joint.z - prevPose.joint.z);
      expect(stepDist).toBeLessThan(1.2);
      prevPose = pose;
      if (pos.edgeId === sw.stemEdgeId && pos.offsetOnEdge <= 55) {
        break;
      }
    }
    expect(pos.edgeId).toBe(sw.stemEdgeId);
    expect(pos.offsetOnEdge).toBeLessThanOrEqual(58);

    // 3. Upcoming switch is unlocked & toggleable again via G
    const upcoming = network.findUpcomingSwitch(pos);
    expect(upcoming).not.toBeNull();
    expect(upcoming!.locked).toBe(false);

    const toggleRes = network.toggleNextSwitch(pos);
    expect(toggleRes.switched).toBe(true);
    pos = network.commitAheadPath(pos);

    // 4. Drive forward again and assert tram takes the diverging branch
    state = { ...state, position: pos, speed: 7, throttle: 1, controller: 1, braking: false };
    for (let i = 0; i < 200; i++) {
      state = network.stepTram(
        state,
        { accelerate: true, brakeOrReverse: false, emergencyBrake: false },
        0.1
      );
      const pose = network.computeArticulatedPose(state.position, prevPose);
      expect(Number.isFinite(pose.frontSection.x)).toBe(true);
      prevPose = pose;
      if (state.position.edgeId === divergeBranchId && state.position.offsetOnEdge >= 18) {
        break;
      }
    }
    expect(state.position.edgeId).toBe(divergeBranchId);
    expect(state.position.offsetOnEdge).toBeGreaterThanOrEqual(15);
  });

  it('clears overlapping AI trams on recovery, brakes AI trams behind player, and prevents averted hint on collision', () => {
    const network = TrackNetwork.fromRawTracks(buildStraightCorridorTracks());
    const mainEdgeId = network.getEdges()[0].id;
    const playerPos = { edgeId: mainEdgeId, forward: 1 as const, offsetOnEdge: 400, passedEdges: [] };
    const playerPose = network.computeArticulatedPose(playerPos, null);

    const manager = new AiTrafficManager(network, [], playerPose.joint, {
      targetCarCount: 0,
      targetTramCount: 1,
    });
    const trams = manager.getTrams() as unknown as Array<{
      id: number;
      position: typeof playerPos;
      speedMs: number;
      pose: typeof playerPose;
      braking: boolean;
    }>;
    expect(trams.length).toBe(1);

    // Force AI tram directly into collision overlap with player
    trams[0].position = { edgeId: mainEdgeId, forward: 1, offsetOnEdge: 402, passedEdges: [] };
    trams[0].speedMs = 8.0;
    trams[0].pose = network.computeArticulatedPose(trams[0].position, null);

    const tramObbs = buildTramSectionObbs(playerPose, 'stadler_nova');
    const firstHit = detectTramCollisions(tramObbs, [], manager.getTrams(), [], false);
    expect(firstHit?.kind).toBe('ai_tram');

    // Contradictory averted-accident hint must stay false when a collision happened
    expect(
      shouldShowCollisionAvertedHint({
        candidate: true,
        alreadyShown: false,
        collided: true,
        speedMs: 0,
      })
    ).toBe(false);

    // Recovery pushes nearby AI tram >= 45 m away and stops it
    const cleared = manager.clearNearbyTrafficForRecovery(playerPose.joint, 35, 55);
    expect(cleared.clearedTrams).toBe(1);
    const distAfterClear = Math.hypot(
      trams[0].pose.joint.x - playerPose.joint.x,
      trams[0].pose.joint.z - playerPose.joint.z
    );
    expect(distAfterClear).toBeGreaterThanOrEqual(45);
    expect(trams[0].speedMs).toBe(0);

    // After 3 s immunity ends, a new overlap triggers collision cleanly again
    trams[0].position = { edgeId: mainEdgeId, forward: 1, offsetOnEdge: 398, passedEdges: [] };
    trams[0].pose = network.computeArticulatedPose(trams[0].position, null);
    const secondHit = detectTramCollisions(tramObbs, [], manager.getTrams(), [], false);
    expect(secondHit?.kind).toBe('ai_tram');

    // AI tram approaching 28 m behind stationary player brakes down cleanly
    trams[0].position = { edgeId: mainEdgeId, forward: 1, offsetOnEdge: 370, passedEdges: [] };
    trams[0].speedMs = 9.0;
    trams[0].pose = network.computeArticulatedPose(trams[0].position, null);
    const signals = TrafficSignalManager.fromNetworkAndRoads(network, [], []);
    for (let i = 0; i < 20; i++) {
      manager.step(0.1, playerPose, signals);
    }
    expect(trams[0].speedMs).toBeLessThan(9.0);
    expect(trams[0].braking).toBe(true);
  });

  it('separates magnetic rail-brake scrape from sand hiss and places rail sand above Y_RAIL_TOP', () => {
    const audio = new TramAudioEngine();
    const cfgBefore = audio.getAudioChannelDebugState();
    expect(cfgBefore.sandHighpassHz).toBeGreaterThan(cfgBefore.magBandpassMaxHz);

    audio.setMagneticBrakeScrape(true, 10);
    expect(audio.getAudioChannelDebugState().magScrapeGainTarget).toBeGreaterThan(0.1);

    audio.setMagneticBrakeScrape(true, 0);
    expect(audio.getAudioChannelDebugState().magScrapeGainTarget).toBe(0);

    audio.setSandHissActive(true, false);
    const fullSand = audio.getAudioChannelDebugState().sandGainTarget;
    audio.setSandHissActive(true, true);
    const bgSand = audio.getAudioChannelDebugState().sandGainTarget;
    expect(fullSand).toBeGreaterThan(bgSand);
    expect(bgSand).toBeGreaterThan(0);
    audio.dispose();

    expect(SAND_DECAL_Y).toBeGreaterThan(Y_RAIL_TOP);
    expect(SAND_NOZZLE_Y).toBeGreaterThan(SAND_DECAL_Y);
    expect(SAND_DECAL_WIDTH).toBeGreaterThanOrEqual(0.14);
    expect(SAND_PARTICLE_MIN_SIZE).toBeGreaterThanOrEqual(0.14);
    expect(SAND_PARTICLE_MAX_SIZE).toBeLessThanOrEqual(0.24);
  });

  it('orders surface layers cleanly and restricts crossing panels to transverse road crossings', () => {
    expect(Y_TRACK_CROSSING_PANEL).toBeCloseTo(0.072, 4);
    expect(Y_TRACK_BALLAST).toBeLessThan(Y_TRACK_CROSSING_PANEL);
    expect(Y_TRACK_CROSSING_PANEL).toBeLessThan(Y_SLEEPERS);
    expect(Y_SLEEPERS).toBeLessThan(Y_RAIL_TOP);

    const parallelRoad: OsmRoad = {
      id: 1,
      highway: 'secondary',
      name: 'Parallel',
      points: [
        [3.2, 0],
        [3.2, -120],
      ],
    };
    const crossingRoad: OsmRoad = {
      id: 2,
      highway: 'secondary',
      name: 'Crossing',
      points: [
        [-25, -50],
        [25, -50],
      ],
    };

    // Track runs along (0, 0) -> (0, -100): dir (0, -1)
    expect(isTransverseRoadCrossing(0, -25, 0, -1, [parallelRoad], 0.25)).toBe(false);
    expect(isTransverseRoadCrossing(0, -50, 0, -1, [parallelRoad, crossingRoad], 0.25)).toBe(true);
    expect(isTransverseRoadCrossing(0, -56, 0, -1, [crossingRoad], 0.25)).toBe(false);
  });
});
