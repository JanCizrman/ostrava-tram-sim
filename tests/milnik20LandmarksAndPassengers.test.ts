/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  INTERIOR_CEILING_Y,
  INTERIOR_FLOOR_Y,
  INTERIOR_HALF_WIDTH,
  INTERIOR_MIN_SLOT_SPACING_M,
  OSTRAVA_ORIGIN,
  buildInteriorPassengerSlots,
  computeVisibleInteriorPassengerCount,
  resolveLandmarkAnchors,
  splitVisibleSlotsBySection,
  wgs84ToLocal,
} from '../src/core/index.ts';
import {
  LANDMARK_FOOTPRINTS,
  LANDMARK_PLATFORM_CLEARANCE_M,
  LANDMARK_ROAD_CLEARANCE_M,
  LANDMARK_TRACK_CLEARANCE_M,
  findClearLandmarkPlacement,
  isBuildingPolygonClearOfCorridors,
  isFootprintClearOfCorridors,
} from '../src/world/corridorClearance.ts';
import type { OsmChunk, OsmNetworkIndex } from '../src/world/osmTypes.ts';
import { computeStopPlatforms } from '../src/world/stopPlacement.ts';
import networkJson from '../data/osm/network.json';
import chunkHln from '../data/osm/chunks/chunk_-3_-5.json';
import chunkRadnice from '../data/osm/chunks/chunk_0_-3.json';
import chunkKarolina from '../data/osm/chunks/chunk_0_0.json';
import chunkDov from '../data/osm/chunks/chunk_-1_2.json';

describe('Milestone 20 — Ostrava landmarks projection, suppression & interior passengers', () => {
  const netIdx = networkJson as unknown as OsmNetworkIndex;
  const platforms = computeStopPlatforms(netIdx.stops, netIdx.tracks);
  const chunks = [
    chunkHln as unknown as OsmChunk,
    chunkRadnice as unknown as OsmChunk,
    chunkKarolina as unknown as OsmChunk,
    chunkDov as unknown as OsmChunk,
  ];
  const combinedRoads = [
    ...netIdx.crossingRoads,
    ...chunks.flatMap((c) => c.roads),
  ];

  it('projects OSTRAVA_ORIGIN to (0, 0) and places all 4 landmarks clear of tracks and roads', () => {
    const origin = wgs84ToLocal(OSTRAVA_ORIGIN.lat, OSTRAVA_ORIGIN.lon);
    expect(origin.x).toBe(0);
    expect(origin.z).toBe(0);

    const anchors = resolveLandmarkAnchors(netIdx.stops);
    expect(anchors).toHaveLength(4);

    for (const anchor of anchors) {
      const dims = LANDMARK_FOOTPRINTS[anchor.id];
      const placement = findClearLandmarkPlacement(
        anchor,
        dims,
        netIdx.tracks,
        combinedRoads,
        platforms,
        90
      );
      expect(placement, `Expected valid placement for ${anchor.id}`).not.toBeNull();
      expect(placement!.shiftedMeters, `Excessive shift for ${anchor.id}`).toBeLessThanOrEqual(80);

      const check = isFootprintClearOfCorridors(
        {
          cx: placement!.x,
          cz: placement!.z,
          halfWidth: dims.halfWidth,
          halfDepth: dims.halfDepth,
          yaw: placement!.yaw,
        },
        netIdx.tracks,
        combinedRoads,
        platforms
      );
      expect(check.clear).toBe(true);
      expect(check.minTrackDist).toBeGreaterThanOrEqual(LANDMARK_TRACK_CLEARANCE_M);
      expect(check.minPlatformDist).toBeGreaterThanOrEqual(LANDMARK_PLATFORM_CLEARANCE_M);
      expect(check.minRoadDist).toBeGreaterThanOrEqual(LANDMARK_ROAD_CLEARANCE_M);
    }
  });

  it('suppresses generic OSM building polygons overlapping any placed landmark footprint', () => {
    const anchors = resolveLandmarkAnchors(netIdx.stops);
    const footprints = anchors.map((anchor) => {
      const dims = LANDMARK_FOOTPRINTS[anchor.id];
      const placement = findClearLandmarkPlacement(
        anchor,
        dims,
        netIdx.tracks,
        combinedRoads,
        platforms,
        90
      )!;
      return {
        id: anchor.id,
        obb: {
          cx: placement.x,
          cz: placement.z,
          halfWidth: dims.halfWidth,
          halfDepth: dims.halfDepth,
          yaw: placement.yaw,
        },
      };
    });

    for (const fp of footprints) {
      const syntheticBuilding: readonly [number, number][] = [
        [fp.obb.cx - 8, fp.obb.cz - 8],
        [fp.obb.cx + 8, fp.obb.cz - 8],
        [fp.obb.cx + 8, fp.obb.cz + 8],
        [fp.obb.cx - 8, fp.obb.cz + 8],
      ];
      const allowed = isBuildingPolygonClearOfCorridors(
        syntheticBuilding,
        [],
        [],
        [],
        [fp.obb]
      );
      expect(allowed, `Expected OSM building inside ${fp.id} to be suppressed`).toBe(false);
    }
  });

  it('keeps skyline landmarks configured with extended cull distance', () => {
    const anchors = resolveLandmarkAnchors(netIdx.stops);
    const radnice = anchors.find((a) => a.id === 'nova_radnice');
    const dov = anchors.find((a) => a.id === 'dolni_vitkovice');
    expect(radnice?.isSkyline).toBe(true);
    expect(radnice?.skylineCullDistance).toBeGreaterThanOrEqual(1450);
    expect(dov?.isSkyline).toBe(true);
    expect(dov?.skylineCullDistance).toBeGreaterThanOrEqual(1450);
  });

  it('builds non-overlapping interior passenger slots inside both tram sections outside joint and cab', () => {
    const slots = buildInteriorPassengerSlots();
    expect(slots.length).toBeGreaterThanOrEqual(36);
    const seated = slots.filter((s) => s.seated);
    const standing = slots.filter((s) => !s.seated);
    expect(seated.length).toBeGreaterThanOrEqual(20);
    expect(standing.length).toBeGreaterThanOrEqual(12);

    for (const s of slots) {
      expect(Math.abs(s.x)).toBeLessThan(INTERIOR_HALF_WIDTH);
      expect(s.y).toBeGreaterThanOrEqual(INTERIOR_FLOOR_Y);
      expect(s.y).toBeLessThan(INTERIOR_CEILING_Y);
      if (s.section === 'front') {
        expect(s.z).toBeLessThan(3.3);
        expect(s.z).toBeGreaterThan(-4.5);
      } else {
        expect(s.z).toBeLessThan(4.5);
        expect(s.z).toBeGreaterThan(-4.5);
      }
      if (!s.seated) {
        // Keep central walking aisle |x| < 0.45 unobstructed
        expect(Math.abs(s.x)).toBeGreaterThanOrEqual(0.48);
      }
    }

    for (const sec of ['front', 'rear'] as const) {
      const secSlots = slots.filter((s) => s.section === sec);
      for (let i = 0; i < secSlots.length; i++) {
        for (let j = i + 1; j < secSlots.length; j++) {
          const d = Math.hypot(secSlots[i].x - secSlots[j].x, secSlots[i].z - secSlots[j].z);
          expect(d, `Slots ${i} and ${j} in ${sec} overlap`).toBeGreaterThanOrEqual(
            INTERIOR_MIN_SLOT_SPACING_M
          );
        }
      }
    }
  });

  it('maps boarding and alighting passenger counts 1:1 to visible slots and releases slots on exit', () => {
    const slots = buildInteriorPassengerSlots();
    expect(computeVisibleInteriorPassengerCount(0, 210, slots.length)).toBe(0);
    expect(computeVisibleInteriorPassengerCount(12, 210, slots.length)).toBe(12);
    expect(computeVisibleInteriorPassengerCount(28, 210, slots.length)).toBe(28);
    expect(computeVisibleInteriorPassengerCount(180, 210, slots.length)).toBe(slots.length);

    const boarded = splitVisibleSlotsBySection(
      slots,
      computeVisibleInteriorPassengerCount(18, 210, slots.length)
    );
    expect(boarded.front.length + boarded.rear.length).toBe(18);
    expect(boarded.front.some((s) => !s.seated) || boarded.rear.some((s) => !s.seated)).toBe(true);

    const alighted = splitVisibleSlotsBySection(
      slots,
      computeVisibleInteriorPassengerCount(7, 210, slots.length)
    );
    expect(alighted.front.length + alighted.rear.length).toBe(7);
  });
});
