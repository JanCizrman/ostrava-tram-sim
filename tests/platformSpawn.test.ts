/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  DPO_LINES,
  TRAM_DRIVE_PROFILES,
  TrackNetwork,
  computePlatformSpawnS,
  resolveDpoLineShift,
} from '../src/core/index.ts';
import { computeStopPlatforms } from '../src/world/stopPlacement.ts';
import type { OsmNetworkIndex } from '../src/world/osmTypes.ts';
import networkJson from '../data/osm/network.json';

describe('Milestone 12 — Platform-aligned tram spawn (spawnS)', () => {
  it('aligns front nose 1.0-1.5 m before platform end with all doors inside platform bounds', () => {
    const resNova = computePlatformSpawnS(100, 28, TRAM_DRIVE_PROFILES.stadler_nova.totalLengthMeters, 1.25);
    expect(resNova.frontClearanceMeters).toBeGreaterThanOrEqual(1.0);
    expect(resNova.frontClearanceMeters).toBeLessThanOrEqual(1.5);
    expect(resNova.frontNoseS).toBeLessThan(resNova.platformEndS);
    expect(resNova.rearTailS).toBeGreaterThanOrEqual(resNova.platformStartS);
    expect(resNova.allDoorsInside).toBe(true);

    const resT3Pair = computePlatformSpawnS(100, 28, TRAM_DRIVE_PROFILES.t3_pair.totalLengthMeters, 1.25);
    expect(resT3Pair.frontClearanceMeters).toBeGreaterThanOrEqual(1.0);
    expect(resT3Pair.frontClearanceMeters).toBeLessThanOrEqual(1.5);
    expect(resT3Pair.allDoorsInside).toBe(true);

    const resShortPlat = computePlatformSpawnS(0, 22, 23.2, 1.25);
    expect(resShortPlat.frontNoseS).toBeLessThan(resShortPlat.platformEndS);
    expect(resShortPlat.frontClearanceMeters).toBeGreaterThanOrEqual(1.0);
  });

  it('spawns every DPO line alongside its starting platform with stop immediately servicable', () => {
    const netIdx = networkJson as unknown as OsmNetworkIndex;
    const network = TrackNetwork.fromRawTracks(netIdx.tracks);
    const platforms = computeStopPlatforms(netIdx.stops, netIdx.tracks);

    for (const line of DPO_LINES) {
      const shift = resolveDpoLineShift(
        line.id,
        'forward',
        network,
        netIdx.stops,
        platforms,
        TRAM_DRIVE_PROFILES.stadler_nova.totalLengthMeters
      );
      const pose = network.computeArticulatedPose(shift.spawnPosition);
      const originStop = shift.resolvedStops[0];
      expect(originStop).toBeDefined();

      // Tram center must be alongside its starting platform (well within 24m stop zone)
      const distToOrigin = Math.hypot(pose.joint.x - originStop.x, pose.joint.z - originStop.z);
      expect(distToOrigin, `Line ${line.id} spawned ${distToOrigin.toFixed(1)}m from ${originStop.name}`).toBeLessThan(20);

      // Must have backward & forward room without hitting a dead end on spawn
      const backRoom = network.distanceToDeadEndBackward(shift.spawnPosition, 20);
      expect(backRoom).toBeGreaterThanOrEqual(10);

      const ordered = network.getOrderedActiveRouteStops(shift.spawnPosition, netIdx.stops, 4500);
      expect(ordered.length).toBeGreaterThan(0);
    }
  });
});
