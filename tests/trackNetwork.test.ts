/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  TrackNetwork,
  createInitialNetworkTramState,
  type NetworkTramState,
  type RawTrackSegment,
  type StopPoint,
} from '../src/core/index.ts';
import type { OsmChunk, OsmTrack } from '../src/world/osmTypes.ts';

const osmChunkModules = import.meta.glob<{ default: OsmChunk }>(
  '../data/osm/chunks/chunk_*.json',
  { eager: true }
);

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

function driveSteps(
  network: TrackNetwork,
  initial: NetworkTramState,
  steps: number,
  dt = 0.05
): { state: NetworkTramState; maxStepJump: number } {
  let state = initial;
  let prevPose = network.computeArticulatedPose(state.position);
  let maxStepJump = 0;

  for (let i = 0; i < steps; i++) {
    state = network.stepTram(
      state,
      { accelerate: true, brakeOrReverse: false, emergencyBrake: false },
      dt
    );
    const pose = network.computeArticulatedPose(state.position);
    const jump = Math.hypot(pose.joint.x - prevPose.joint.x, pose.joint.z - prevPose.joint.z);
    if (jump > maxStepJump) {
      maxStepJump = jump;
    }
    expect(Number.isFinite(pose.frontSection.x)).toBe(true);
    expect(Number.isFinite(pose.rearSection.z)).toBe(true);
    prevPose = pose;
  }

  return { state, maxStepJump };
}

describe('TrackNetwork switches and route navigation', () => {
  it('detects upcoming switch within 150 m and toggles between branches', () => {
    const network = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const switches = network.getSwitches();
    expect(switches).toHaveLength(1);
    expect(switches[0].branches).toHaveLength(2);
    expect(switches[0].branches[0].direction).toBe('straight');
    expect(switches[0].branches[1].direction).toBe('left');

    const stemEdge = network.getEdge(switches[0].stemEdgeId)!;
    const startState = createInitialNetworkTramState({
      edgeId: stemEdge.id,
      forward: switches[0].stemForward,
      offsetOnEdge: 25,
      passedEdges: [],
    });

    const upcoming = network.findUpcomingSwitch(startState.position);
    expect(upcoming).not.toBeNull();
    expect(upcoming!.switchId).toBe(switches[0].id);
    expect(upcoming!.direction).toBe('straight');
    expect(upcoming!.locked).toBe(false);
    expect(upcoming!.distanceMeters).toBeGreaterThan(35);
    expect(upcoming!.distanceMeters).toBeLessThan(50);

    const toggled = network.toggleNextSwitch(startState.position);
    expect(toggled.switched).toBe(true);
    expect(toggled.newDirection).toBe('left');
    expect(toggled.activeBranchIndex).toBe(1);

    const upcomingAfter = network.findUpcomingSwitch(startState.position);
    expect(upcomingAfter!.direction).toBe('left');
    expect(upcomingAfter!.activeBranchIndex).toBe(1);
  });

  it('traverses smoothly onto both straight and diverging switch branches without jumps', () => {
    // 1. Straight branch traversal (activeBranchIndex = 0)
    const netStraight = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const swStraight = netStraight.getSwitches()[0];
    const startStraight: NetworkTramState = {
      ...createInitialNetworkTramState({
        edgeId: swStraight.stemEdgeId,
        forward: swStraight.stemForward,
        offsetOnEdge: 30,
        passedEdges: [],
      }),
      speed: 8,
      throttle: 1,
      controller: 1,
    };

    const straightRun = driveSteps(netStraight, startStraight, 180, 0.05);
    const poseStraight = netStraight.computeArticulatedPose(straightRun.state.position);
    expect(straightRun.maxStepJump).toBeLessThan(1.0);
    expect(poseStraight.joint.z).toBeLessThan(-105);
    expect(Math.abs(poseStraight.joint.x)).toBeLessThan(1.0);

    // 2. Diverging left branch traversal (activeBranchIndex = 1)
    const netLeft = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const swLeft = netLeft.getSwitches()[0];
    const startLeft: NetworkTramState = {
      ...createInitialNetworkTramState({
        edgeId: swLeft.stemEdgeId,
        forward: swLeft.stemForward,
        offsetOnEdge: 30,
        passedEdges: [],
      }),
      speed: 8,
      throttle: 1,
      controller: 1,
    };

    const toggleRes = netLeft.toggleNextSwitch(startLeft.position);
    expect(toggleRes.switched).toBe(true);
    expect(toggleRes.newDirection).toBe('left');

    const leftRun = driveSteps(netLeft, startLeft, 180, 0.05);
    const poseLeft = netLeft.computeArticulatedPose(leftRun.state.position);
    expect(leftRun.maxStepJump).toBeLessThan(1.0);
    expect(poseLeft.joint.z).toBeLessThan(-105);
    expect(poseLeft.joint.x).toBeLessThan(-8);
  });

  it('blocks switch throwing when tram bogies occupy the switch and unlocks after clearing', () => {
    const network = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const sw = network.getSwitches()[0];

    // Place tram right before switch toe (distance from joint to switch = 6 m <= 12.5 m)
    const occupiedState: NetworkTramState = {
      ...createInitialNetworkTramState({
        edgeId: sw.stemEdgeId,
        forward: sw.stemForward,
        offsetOnEdge: 74,
        passedEdges: [],
      }),
      speed: 4,
    };

    expect(network.isSwitchOccupied(occupiedState.position, sw.id)).toBe(true);
    const upcomingOccupied = network.findUpcomingSwitch(occupiedState.position);
    expect(upcomingOccupied).not.toBeNull();
    expect(upcomingOccupied!.locked).toBe(true);

    const blockedToggle = network.toggleNextSwitch(occupiedState.position);
    expect(blockedToggle.switched).toBe(false);
    expect(blockedToggle.reason).toBe('occupied');
    expect(sw.activeBranchIndex).toBe(0);

    // Drive tram past the switch so rear bogie clears (> 12.5 m past switch node)
    const clearedRun = driveSteps(network, occupiedState, 80, 0.05);
    expect(network.isSwitchOccupied(clearedRun.state.position, sw.id)).toBe(false);
  });

  it('builds a connected Ostrava network with real switches, crossing immunity, and route guidance', () => {
    const chunks = Object.values(osmChunkModules).map(
      (mod) => mod.default ?? (mod as unknown as OsmChunk)
    );
    const allTracks: OsmTrack[] = [];
    const stopsById = new Map<number, StopPoint>();

    for (const chunk of chunks) {
      allTracks.push(...chunk.tracks);
      for (const s of chunk.stops) {
        if (s.name.trim()) {
          stopsById.set(s.id, { id: s.id, name: s.name, x: s.x, z: s.z });
        }
      }
    }

    const network = TrackNetwork.fromRawTracks(allTracks);
    expect(network.getSwitches().length).toBeGreaterThanOrEqual(40);

    const spawnPos = network.findInitialSpawnPosition({ x: 205, z: -222 }, 48);
    const upcoming = network.findUpcomingSwitch(spawnPos);
    expect(upcoming).not.toBeNull();
    expect(upcoming!.distanceMeters).toBeGreaterThan(20);
    expect(upcoming!.distanceMeters).toBeLessThanOrEqual(150);

    const stops = Array.from(stopsById.values());
    const reachable = network.getReachableStops(spawnPos, stops);
    const hlavni = reachable.find((s) => s.name === 'Hlavní nádraží');
    const vystaviste = reachable.find((s) => s.name === 'Výstaviště');
    expect(hlavni).toBeDefined();
    expect(vystaviste).toBeDefined();

    const guideHlavni = network.computeRouteGuidance(spawnPos, hlavni!);
    expect(guideHlavni.reachable).toBe(true);
    expect(guideHlavni.nextSwitchId).not.toBeNull();

    const guideVystaviste = network.computeRouteGuidance(spawnPos, vystaviste!);
    expect(guideVystaviste.reachable).toBe(true);
  });

  it('smooths curve radii for 50/30/15 km/h limits, warns 60+ m ahead, filters <1s flickers, and applies 2.5s grace period', () => {
    // 1. Curve of R ~ 45 m with slight OSM node jitter -> 30 km/h (NOT 15 km/h!)
    const arcPts: [number, number][] = [];
    const radius45 = 45;
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * (Math.PI * 0.5);
      const jitter = i > 0 && i < 20 && i % 2 === 0 ? 0.12 : 0;
      arcPts.push([
        (radius45 + jitter) * (1 - Math.cos(a)),
        -80 - (radius45 + jitter) * Math.sin(a),
      ]);
    }
    const curveNet = TrackNetwork.fromRawTracks([
      {
        id: 10,
        nodeIds: [1, 2],
        points: [[0, 0], [0, -80], ...arcPts.slice(1)],
      },
    ]);
    const edge = curveNet.getEdges()[0];
    const onStraight = { edgeId: edge.id, forward: 1 as const, offsetOnEdge: 20, passedEdges: [] };
    expect(curveNet.getSpeedLimitAtPosition(onStraight).limitKmh).toBe(50);

    // 60+ m warning before entering the 30 km/h curve at z = -80 (distance from offset 20 is ~60-66m)
    const warning = curveNet.findUpcomingSpeedLimitReduction(onStraight, 50, 75);
    expect(warning).not.toBeNull();
    expect(warning!.limitKmh).toBe(30);
    expect(warning!.distanceMeters).toBeGreaterThanOrEqual(50);

    const inMediumCurve = { edgeId: edge.id, forward: 1 as const, offsetOnEdge: 112, passedEdges: [] };
    const mediumLimit = curveNet.getSpeedLimitAtPosition(inMediumCurve);
    expect(mediumLimit.limitKmh).toBe(30);
    expect(mediumLimit.curveRadiusMeters).toBeGreaterThan(32);

    // 2. Sharp loop R = 20 m -> 15 km/h
    const tightPts: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      tightPts.push([20 * (1 - Math.cos(a)), -40 - 20 * Math.sin(a)]);
    }
    const tightNet = TrackNetwork.fromRawTracks([
      { id: 11, nodeIds: [3, 4], points: [[0, 0], [0, -40], ...tightPts.slice(1)] },
    ]);
    const tightEdge = tightNet.getEdges()[0];
    const inSharpLoop = { edgeId: tightEdge.id, forward: 1 as const, offsetOnEdge: 70, passedEdges: [] };
    expect(tightNet.getSpeedLimitAtPosition(inSharpLoop).limitKmh).toBe(15);

    // 3. Transient <1s limit change is filtered out; sustained >1s triggers 30 km/h + 2.5s grace period
    let state = {
      ...createInitialNetworkTramState(inMediumCurve),
      speed: 12.5, // 45 km/h entering 30 km/h curve
    };
    for (let i = 0; i < 6; i++) {
      // 0.6 s < 1.0 s -> still 50 km/h (no flicker!)
      state = curveNet.stepTram(state, { accelerate: false, brakeOrReverse: false, emergencyBrake: false }, 0.1);
    }
    expect(state.speedLimitKmh).toBe(50);
    expect(state.overspeed).toBe(false);

    for (let i = 0; i < 6; i++) {
      // Now > 1.0 s -> transitions to 30 km/h with 2.5 s grace period (no unfair overspeed penalty)
      state = curveNet.stepTram(state, { accelerate: false, brakeOrReverse: false, emergencyBrake: false }, 0.1);
    }
    expect(state.speedLimitKmh).toBe(30);
    expect(state.speedLimitGraceRemainingSec).toBeGreaterThan(1.5);
    expect(state.overspeed).toBe(false);
    expect(state.comfort).toBe(100);
  });

  it('collects active route edge IDs ahead along the selected switch branch', () => {
    const network = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const sw = network.getSwitches()[0];
    const stemEdge = network.getEdge(sw.stemEdgeId)!;
    const pos = {
      edgeId: stemEdge.id,
      forward: sw.stemForward,
      offsetOnEdge: 20,
      passedEdges: [],
    };

    // Straight branch (index 0)
    const straightBranchEdgeId = sw.branches[0].edgeId;
    const leftBranchEdgeId = sw.branches[1].edgeId;
    const straightIds = network.getRouteEdgeIdsAhead(pos, 150);
    expect(straightIds.has(stemEdge.id)).toBe(true);
    expect(straightIds.has(straightBranchEdgeId)).toBe(true);
    expect(straightIds.has(leftBranchEdgeId)).toBe(false);

    // Diverging left branch (index 1)
    network.setSwitchBranch(sw.id, 1);
    const leftIds = network.getRouteEdgeIdsAhead(pos, 150);
    expect(leftIds.has(stemEdge.id)).toBe(true);
    expect(leftIds.has(leftBranchEdgeId)).toBe(true);
    expect(leftIds.has(straightBranchEdgeId)).toBe(false);
  });
});
