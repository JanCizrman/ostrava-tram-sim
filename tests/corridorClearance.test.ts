/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { resolveLandmarkAnchors } from '../src/core/index.ts';
import {
  LANDMARK_FOOTPRINTS,
  LANDMARK_PLATFORM_CLEARANCE_M,
  LANDMARK_ROAD_CLEARANCE_M,
  LANDMARK_TRACK_CLEARANCE_M,
  findClearLandmarkPlacement,
  isBuildingPolygonClearOfCorridors,
  isFootprintClearOfCorridors,
} from '../src/world/corridorClearance.ts';
import type { OsmNetworkIndex } from '../src/world/osmTypes.ts';
import {
  computeCatenaryPoles,
  computeStopPlatforms,
  isPoleClearOfPlatforms,
} from '../src/world/stopPlacement.ts';
import networkJson from '../data/osm/network.json';

describe('Milestone 17 — Corridor clearance for landmarks, buildings, and catenary poles', () => {
  const netIdx = networkJson as unknown as OsmNetworkIndex;
  const platforms = computeStopPlatforms(netIdx.stops, netIdx.tracks);

  it('ensures zero Ostrava landmarks encroach on real OSM tracks, platforms, or roads', () => {
    const anchors = resolveLandmarkAnchors(netIdx.stops);
    expect(anchors.length).toBe(4);

    let placedCount = 0;
    for (const anchor of anchors) {
      const dims = LANDMARK_FOOTPRINTS[anchor.id];
      const placement = findClearLandmarkPlacement(
        anchor,
        dims,
        netIdx.tracks,
        netIdx.crossingRoads,
        platforms,
        90
      );
      if (!placement) {
        continue;
      }
      placedCount++;
      const verify = isFootprintClearOfCorridors(
        {
          cx: placement.x,
          cz: placement.z,
          halfWidth: dims.halfWidth,
          halfDepth: dims.halfDepth,
          yaw: placement.yaw,
        },
        netIdx.tracks,
        netIdx.crossingRoads,
        platforms
      );
      expect(verify.clear).toBe(true);
      expect(verify.minTrackDist).toBeGreaterThanOrEqual(LANDMARK_TRACK_CLEARANCE_M);
      expect(verify.minPlatformDist).toBeGreaterThanOrEqual(LANDMARK_PLATFORM_CLEARANCE_M);
      expect(verify.minRoadDist).toBeGreaterThanOrEqual(LANDMARK_ROAD_CLEARANCE_M);
    }

    expect(placedCount).toBeGreaterThanOrEqual(2);
  });

  it('never places catenary poles inside stop platforms or shelters', () => {
    const sampleTracks = netIdx.tracks.slice(0, 120);
    const poles = computeCatenaryPoles(
      sampleTracks,
      netIdx.tracks,
      netIdx.crossingRoads,
      platforms
    );
    expect(poles.length).toBeGreaterThan(20);
    for (const pole of poles) {
      expect(isPoleClearOfPlatforms(pole.x, pole.z, platforms)).toBe(true);
    }
  });

  it('rejects building polygons overlapping tracks, roads, or platforms and accepts clear plots', () => {
    const track = [{ id: 1, nodeIds: [1, 2], points: [[0, -50], [0, 50]] as const }];
    const road = [{ id: 2, name: 'Test Road', highway: 'secondary', points: [[20, -50], [20, 50]] as const }];

    // Building straddling the tram track -> rejected
    const onTrackPoly = [
      [-5, -5],
      [5, -5],
      [5, 5],
      [-5, 5],
    ] as const;
    expect(isBuildingPolygonClearOfCorridors(onTrackPoly, track, road, [])).toBe(false);

    // Building straddling the vehicle road -> rejected
    const onRoadPoly = [
      [16, -4],
      [24, -4],
      [24, 4],
      [16, 4],
    ] as const;
    expect(isBuildingPolygonClearOfCorridors(onRoadPoly, track, road, [])).toBe(false);

    // Building on a clear setback plot -> accepted
    const clearPoly = [
      [35, -10],
      [48, -10],
      [48, 10],
      [35, 10],
    ] as const;
    expect(isBuildingPolygonClearOfCorridors(clearPoly, track, road, [])).toBe(true);
  });
});
