/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  TrackNetwork,
  articulationAngle,
  wrapAngle,
  type ArticulatedPose,
  type NetworkTramPosition,
  type RawTrackSegment,
} from '../src/core/index.ts';

const networkModules = import.meta.glob<{ default: { tracks: RawTrackSegment[] } }>(
  '../data/osm/network.json',
  { eager: true }
);
const loadedNetwork = Object.values(networkModules)[0]?.default;
const RAD_TO_DEG = 180 / Math.PI;

describe('Real Ostrava DPO network kinematics continuity', () => {
  it.skipIf(!loadedNetwork?.tracks?.length)(
    'has valid directed continuity and zero >15° yaw jumps or >35° folds across every edge',
    () => {
      const net = TrackNetwork.fromRawTracks(loadedNetwork!.tracks);
      expect(net.validateDirectedContinuity()).toEqual([]);

      let bad = 0;
      for (const edge of net.getEdges()) {
        for (const forward of [1, -1] as const) {
          let pos: NetworkTramPosition = net.commitAheadPath({
            edgeId: edge.id,
            forward,
            offsetOnEdge: edge.length / 2,
            passedEdges: [],
          });
          let prev: ArticulatedPose = net.computeArticulatedPose(pos, null);
          let travelled = 0;
          for (let step = 0; step < 300; step++) {
            pos = net.advanceAlongPath(pos, 0.5);
            travelled += 0.5;
            const pose = net.computeArticulatedPose(pos, prev);
            const dF = Math.abs(wrapAngle(pose.frontSection.heading - prev.frontSection.heading)) * RAD_TO_DEG;
            const dR = Math.abs(wrapAngle(pose.rearSection.heading - prev.rearSection.heading)) * RAD_TO_DEG;
            const art = Math.abs(articulationAngle(pose)) * RAD_TO_DEG;
            if (travelled > 13 && (dF > 15 || dR > 15 || art > 35 + 1e-4)) {
              bad++;
              break;
            }
            prev = pose;
          }
        }
      }
      expect(bad).toBe(0);
    }
  );
});
