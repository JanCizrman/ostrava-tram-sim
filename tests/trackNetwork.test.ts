/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  TrackNetwork,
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
    const startState: NetworkTramState = {
      position: {
        edgeId: stemEdge.id,
        forward: switches[0].stemForward,
        offsetOnEdge: 25,
        passedEdges: [],
      },
      speed: 0,
      throttle: 0,
      braking: false,
      emergencyBrake: false,
    };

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
      position: {
        edgeId: swStraight.stemEdgeId,
        forward: swStraight.stemForward,
        offsetOnEdge: 30,
        passedEdges: [],
      },
      speed: 8,
      throttle: 1,
      braking: false,
      emergencyBrake: false,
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
      position: {
        edgeId: swLeft.stemEdgeId,
        forward: swLeft.stemForward,
        offsetOnEdge: 30,
        passedEdges: [],
      },
      speed: 8,
      throttle: 1,
      braking: false,
      emergencyBrake: false,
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
      position: {
        edgeId: sw.stemEdgeId,
        forward: sw.stemForward,
        offsetOnEdge: 74,
        passedEdges: [],
      },
      speed: 4,
      throttle: 0,
      braking: false,
      emergencyBrake: false,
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
});
