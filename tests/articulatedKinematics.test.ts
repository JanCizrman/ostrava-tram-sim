import { describe, expect, it } from 'vitest';
import {
  TrackNetwork,
  articulationAngle,
  bogieOffsetsFromJoint,
  buildSmoothSplinePoints,
  solveArticulatedPose,
  wrapAngle,
  type ArticulatedPose,
  type NetworkTramPosition,
  type RawTrackSegment,
} from '../src/core/index.ts';

const RAD_TO_DEG = 180 / Math.PI;
const MAX_STEP_YAW_DEG = 15;
const MAX_ARTICULATION_DEG = 35 + 1e-4;

function driveAndAssertSmooth(
  network: TrackNetwork,
  startPos: NetworkTramPosition,
  totalMeters: number,
  stepMeters = 0.5
): { finalPos: NetworkTramPosition; poses: ArticulatedPose[] } {
  let pos = network.commitAheadPath(startPos);
  let prevPose: ArticulatedPose | null = network.computeArticulatedPose(pos, null);
  const poses: ArticulatedPose[] = [prevPose];
  const steps = Math.round(totalMeters / stepMeters);

  for (let i = 0; i < steps; i++) {
    pos = network.advanceAlongPath(pos, stepMeters);
    const pose = network.computeArticulatedPose(pos, prevPose);

    const dFrontDeg = Math.abs(wrapAngle(pose.frontSection.heading - prevPose.frontSection.heading)) * RAD_TO_DEG;
    const dRearDeg = Math.abs(wrapAngle(pose.rearSection.heading - prevPose.rearSection.heading)) * RAD_TO_DEG;
    const artDeg = Math.abs(articulationAngle(pose)) * RAD_TO_DEG;

    expect(dFrontDeg, `step ${i} front yaw jump`).toBeLessThan(MAX_STEP_YAW_DEG);
    expect(dRearDeg, `step ${i} rear yaw jump`).toBeLessThan(MAX_STEP_YAW_DEG);
    expect(artDeg, `step ${i} articulation angle`).toBeLessThanOrEqual(MAX_ARTICULATION_DEG);

    poses.push(pose);
    prevPose = pose;
  }

  return { finalPos: pos, poses };
}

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

describe('Articulated two-bogie tram kinematics', () => {
  it('traverses two opposite-oriented OSM ways joined end-to-end without flipping', () => {
    const rawTracks: RawTrackSegment[] = [
      {
        id: 100,
        nodeIds: [1, 2, 3],
        points: [
          [0, 0],
          [0, 50],
          [0, 100],
        ],
      },
      {
        // Reversed OSM orientation: ends at shared node 3 = [0, 100]
        id: 101,
        nodeIds: [5, 4, 3],
        points: [
          [60, 160],
          [30, 140],
          [0, 100],
        ],
      },
    ];
    const network = TrackNetwork.fromRawTracks(rawTracks);
    expect(network.validateDirectedContinuity()).toEqual([]);

    const edgeA = network.getEdges().find((e) => e.osmWayId === 100)!;
    const { poses } = driveAndAssertSmooth(
      network,
      { edgeId: edgeA.id, forward: 1, offsetOnEdge: 5, passedEdges: [] },
      155,
      0.5
    );
    const last = poses[poses.length - 1];
    expect(last.frontSection.x).toBeGreaterThan(25);
    expect(last.frontSection.z).toBeGreaterThan(130);
  });

  it('navigates a sharp R=20 m 90-degree curve smoothly within yaw & articulation limits', () => {
    const pts: [number, number][] = [
      [0, 0],
      [0, 40],
    ];
    const r = 20;
    const n = 20;
    for (let i = 1; i <= n; i++) {
      const a = (i / n) * (Math.PI / 2);
      pts.push([r * (1 - Math.cos(a)), 40 + r * Math.sin(a)]);
    }
    pts.push([r + 40, 40 + r]);
    const nodeIds = pts.map((_, idx) => idx + 1);

    const network = TrackNetwork.fromRawTracks([{ id: 200, nodeIds, points: pts }]);
    expect(network.validateDirectedContinuity()).toEqual([]);

    const edge = network.getEdges()[0];
    const { poses } = driveAndAssertSmooth(
      network,
      { edgeId: edge.id, forward: 1, offsetOnEdge: 15, passedEdges: [] },
      85,
      0.5
    );
    const last = poses[poses.length - 1];
    expect(last.frontSection.x).toBeGreaterThan(25);
  });

  it('traverses both Y-switch branches cleanly and keeps committed front bogie stable if switch is thrown underneath', () => {
    for (const branchIndex of [0, 1]) {
      const network = TrackNetwork.fromRawTracks(buildYJunctionTracks());
      expect(network.validateDirectedContinuity()).toEqual([]);
      const sw = network.getSwitches()[0];
      network.setSwitchBranch(sw.id, branchIndex);

      const { poses } = driveAndAssertSmooth(
        network,
        {
          edgeId: sw.stemEdgeId,
          forward: sw.stemForward,
          offsetOnEdge: 15,
          passedEdges: [],
        },
        140,
        0.5
      );
      const last = poses[poses.length - 1];
      if (branchIndex === 0) {
        expect(Math.abs(last.frontSection.x)).toBeLessThan(1.0);
      } else {
        expect(last.frontSection.x).toBeLessThan(-10);
      }
    }

    // Committed path test: place joint 5 m before switch node (front bogie is beyond switch)
    const network = TrackNetwork.fromRawTracks(buildYJunctionTracks());
    const sw = network.getSwitches()[0];
    const stemEdge = network.getEdge(sw.stemEdgeId)!;
    const committedPos = network.commitAheadPath({
      edgeId: sw.stemEdgeId,
      forward: sw.stemForward,
      offsetOnEdge: stemEdge.length - 5,
      passedEdges: [],
    });
    const poseBefore = network.computeArticulatedPose(committedPos, null);

    // Force-throw switch without passing tramPos
    network.setSwitchBranch(sw.id, 1);
    const poseAfter = network.computeArticulatedPose(committedPos, poseBefore);

    expect(Math.abs(poseAfter.frontSection.x - poseBefore.frontSection.x)).toBeLessThan(1e-6);
    expect(Math.abs(poseAfter.frontSection.z - poseBefore.frontSection.z)).toBeLessThan(1e-6);
    expect(Math.abs(poseAfter.frontSection.heading - poseBefore.frontSection.heading)).toBeLessThan(1e-6);
  });

  it('prevents centripetal Catmull-Rom cusps on non-uniform OSM segment lengths', () => {
    const smoothed = buildSmoothSplinePoints([
      { x: 0, z: 0 },
      { x: 0, z: 4 },
      { x: 1, z: 8 },
      { x: 60, z: 170 },
    ]);
    for (let i = 1; i < smoothed.length - 1; i++) {
      const a = Math.atan2(smoothed[i].x - smoothed[i - 1].x, smoothed[i].z - smoothed[i - 1].z);
      const b = Math.atan2(smoothed[i + 1].x - smoothed[i].x, smoothed[i + 1].z - smoothed[i].z);
      const turnDeg = Math.abs(wrapAngle(b - a)) * RAD_TO_DEG;
      expect(turnDeg, `segment ${i} turn angle`).toBeLessThan(45);
    }
  });

  it('clamps articulation to 35° and unwraps headings across ±π without jumping', () => {
    expect(bogieOffsetsFromJoint()).toEqual([9.3, 3.1, -3.1, -9.3]);

    // 60° fold between car 1 (heading 0) and car 2 (heading 60°)
    const rad60 = (60 * Math.PI) / 180;
    const folded = solveArticulatedPose(
      {
        front1: { x: 0, z: 9.3 },
        rear1: { x: 0, z: 3.1 },
        front2: { x: -3.1 * Math.sin(rad60), z: -3.1 * Math.cos(rad60) },
        rear2: { x: -9.3 * Math.sin(rad60), z: -9.3 * Math.cos(rad60) },
      },
      null
    );
    expect(Math.abs(articulationAngle(folded)) * RAD_TO_DEG).toBeLessThanOrEqual(35 + 1e-4);

    // Unwrapping across ±π: previous heading near +179°, new near -179°
    const almostPi = (179 * Math.PI) / 180;
    const prevPose = solveArticulatedPose(
      {
        front1: { x: 9.3 * Math.sin(almostPi), z: 9.3 * Math.cos(almostPi) },
        rear1: { x: 3.1 * Math.sin(almostPi), z: 3.1 * Math.cos(almostPi) },
        front2: { x: -3.1 * Math.sin(almostPi), z: -3.1 * Math.cos(almostPi) },
        rear2: { x: -9.3 * Math.sin(almostPi), z: -9.3 * Math.cos(almostPi) },
      },
      null
    );

    const pastMinusPi = (-179 * Math.PI) / 180;
    const nextPose = solveArticulatedPose(
      {
        front1: { x: 9.3 * Math.sin(pastMinusPi), z: 9.3 * Math.cos(pastMinusPi) },
        rear1: { x: 3.1 * Math.sin(pastMinusPi), z: 3.1 * Math.cos(pastMinusPi) },
        front2: { x: -3.1 * Math.sin(pastMinusPi), z: -3.1 * Math.cos(pastMinusPi) },
        rear2: { x: -9.3 * Math.sin(pastMinusPi), z: -9.3 * Math.cos(pastMinusPi) },
      },
      prevPose
    );

    // Unwrapped heading should stay continuous near +π (+181°) rather than jumping by -358°
    const rawDiff = Math.abs(nextPose.frontSection.heading - prevPose.frontSection.heading) * RAD_TO_DEG;
    expect(rawDiff).toBeLessThan(5);
  });
});
