/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import type { OsmChunk, OsmRoad, OsmStop, OsmTrack } from '../src/world/osmTypes.ts';
import {
  CATENARY_POLE_SPACING,
  MIN_PLATFORM_TRACK_CLEARANCE,
  MIN_POLE_TRACK_CLEARANCE,
  POLE_ROAD_MARGIN,
  computeCatenaryPoles,
  computeStopPlatforms,
  distanceSegmentToAabb2D,
  isPointInRoadIntersection,
  minDistancePointToTracks,
  minDistanceRectToTracks,
  minRoadClearance,
} from '../src/world/stopPlacement.ts';
import { appendBoxRibbon } from '../src/render/chunkMeshBuilder.ts';

const osmChunkModules = import.meta.glob<{ default: OsmChunk }>(
  '../data/osm/chunks/chunk_*.json',
  { eager: true }
);

describe('stopPlacement and mesh geometry', () => {
  it('computes exact segment-to-AABB distances for intersecting and offset tracks', () => {
    // Track centerline right through the center of a 2x20m AABB -> distance 0
    expect(distanceSegmentToAabb2D(0, -15, 0, 15, 1.0, 10.0)).toBe(0);
    // Parallel track 2.45m away from AABB center (halfWidth = 1.0) -> clearance 1.45m
    expect(distanceSegmentToAabb2D(-2.45, -20, -2.45, 20, 1.0, 10.0)).toBeCloseTo(1.45, 5);
  });

  it('offsets platforms outward from single and double tracks with safe clearance', () => {
    const doubleTracks: OsmTrack[] = [
      {
        id: 1,
        nodeIds: [1, 2],
        points: [
          [0, -50],
          [0, 50],
        ],
      },
      {
        id: 2,
        nodeIds: [3, 4],
        points: [
          [3.4, -50],
          [3.4, 50],
        ],
      },
    ];

    const stops: OsmStop[] = [
      { id: 101, name: 'Test Zastávka A', x: 0, z: 0 },
      { id: 102, name: 'Test Zastávka B', x: 3.4, z: 0 },
    ];

    const platforms = computeStopPlatforms(stops, doubleTracks);
    expect(platforms).toHaveLength(2);

    const pA = platforms.find((p) => p.stopId === 101)!;
    const pB = platforms.find((p) => p.stopId === 102)!;

    // Platform A must go outward (-X, negative side), Platform B outward (+X, > 3.4)
    expect(pA.x).toBeLessThan(-2.0);
    expect(pB.x).toBeGreaterThan(5.4);

    for (const p of platforms) {
      expect(p.offsetFromTrack).toBeGreaterThanOrEqual(2.3);
      expect(p.offsetFromTrack).toBeLessThanOrEqual(3.0);
      const clearance = minDistanceRectToTracks(p.x, p.z, p.angle, p.width, p.length, doubleTracks);
      expect(clearance).toBeGreaterThanOrEqual(MIN_PLATFORM_TRACK_CLEARANCE);
    }
  });

  it('places catenary poles safely clear of parallel tracks', () => {
    const tracks: OsmTrack[] = [
      {
        id: 1,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, CATENARY_POLE_SPACING * 3],
        ],
      },
      {
        id: 2,
        nodeIds: [3, 4],
        points: [
          [3.4, 0],
          [3.4, CATENARY_POLE_SPACING * 3],
        ],
      },
    ];

    const poles = computeCatenaryPoles(tracks, tracks);
    expect(poles.length).toBeGreaterThan(0);
    for (const pole of poles) {
      expect(minDistancePointToTracks(pole.x, pole.z, tracks)).toBeGreaterThanOrEqual(
        MIN_POLE_TRACK_CLEARANCE
      );
    }
  });

  it('builds upward-facing CCW triangles on appendBoxRibbon top faces', () => {
    const pos: number[] = [];
    const norm: number[] = [];
    appendBoxRibbon(pos, norm, {
      points: [
        [0, 0],
        [0, 10],
      ],
      halfWidth: 2,
      bottomY: 0,
      topY: 0.05,
    });

    // First triangle (top face) vertices 0,1,2
    const ax = pos[0], ay = pos[1], az = pos[2];
    const bx = pos[3], by = pos[4], bz = pos[5];
    const cx = pos[6], cy = pos[7], cz = pos[8];
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    const crossY = uz * vx - ux * vz;
    expect(crossY).toBeGreaterThan(0);
    expect(norm[1]).toBe(1);
    expect(uy).toBe(0);
    expect(vy).toBe(0);
  });

  it('keeps every generated Ostrava OSM platform strictly clear of all track segments', () => {
    const chunks = Object.values(osmChunkModules).map((mod) => mod.default ?? (mod as unknown as OsmChunk));
    expect(chunks.length).toBeGreaterThan(10);

    const allTracks: OsmTrack[] = [];
    for (const chunk of chunks) {
      allTracks.push(...chunk.tracks);
    }
    expect(allTracks.length).toBeGreaterThan(50);

    let totalPlatforms = 0;
    for (const chunk of chunks) {
      if (chunk.stops.length === 0) {
        continue;
      }
      const platforms = computeStopPlatforms(chunk.stops, allTracks);
      totalPlatforms += platforms.length;

      for (const p of platforms) {
        const clearance = minDistanceRectToTracks(
          p.x,
          p.z,
          p.angle,
          p.width,
          p.length,
          allTracks
        );
        expect(clearance, `Platform "${p.name}" (stop ${p.stopId}) intrudes into track clearance`).toBeGreaterThanOrEqual(
          MIN_PLATFORM_TRACK_CLEARANCE
        );
      }
    }

    expect(totalPlatforms).toBeGreaterThanOrEqual(30);
  });

  it('shifts catenary poles off adjacent vehicle roads onto the sidewalk', () => {
    const tracks: OsmTrack[] = [
      {
        id: 10,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 120],
        ],
      },
    ];
    // Primary road (halfWidth = 4.2m) flanking both sides at x = +4.0 and x = -4.0
    const roads: OsmRoad[] = [
      {
        id: 20,
        highway: 'primary',
        name: 'Test Primary',
        points: [
          [4.0, -20],
          [4.0, 140],
        ],
      },
      {
        id: 21,
        highway: 'secondary',
        name: 'Test Secondary',
        points: [
          [-3.2, -20],
          [-3.2, 140],
        ],
      },
    ];

    const poles = computeCatenaryPoles(tracks, tracks, roads);
    expect(poles.length).toBeGreaterThan(0);
    for (const pole of poles) {
      expect(minDistancePointToTracks(pole.x, pole.z, tracks)).toBeGreaterThanOrEqual(
        MIN_POLE_TRACK_CLEARANCE
      );
      expect(minRoadClearance(pole.x, pole.z, roads)).toBeGreaterThanOrEqual(POLE_ROAD_MARGIN);
    }
  });

  it('omits catenary poles inside wide multi-road intersections', () => {
    const tracks: OsmTrack[] = [
      {
        id: 30,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 24],
        ],
      },
    ];
    // Wide crossing primary roads covering both sides at z = 10
    const roads: OsmRoad[] = [
      {
        id: 40,
        highway: 'primary',
        name: 'Cross A',
        points: [
          [-30, 10],
          [30, 10],
        ],
      },
      {
        id: 41,
        highway: 'primary',
        name: 'Cross B',
        points: [
          [0, -20],
          [0, 40],
        ],
      },
      {
        id: 42,
        highway: 'primary',
        name: 'Cross C',
        points: [
          [-30, 4],
          [30, 16],
        ],
      },
    ];

    const poles = computeCatenaryPoles(tracks, tracks, roads);
    for (const pole of poles) {
      expect(minRoadClearance(pole.x, pole.z, roads)).toBeGreaterThanOrEqual(POLE_ROAD_MARGIN);
      expect(isPointInRoadIntersection(pole.x, pole.z, roads, 1.2)).toBe(false);
    }
  });

  it('places zero catenary poles inside Ostrava OSM vehicle roads', () => {
    const chunks = Object.values(osmChunkModules).map(
      (mod) => mod.default ?? (mod as unknown as OsmChunk)
    );
    const allTracks: OsmTrack[] = [];
    const roadById = new Map<number, OsmRoad>();

    for (const chunk of chunks) {
      allTracks.push(...chunk.tracks);
      for (const road of chunk.roads) {
        roadById.set(road.id, road);
      }
    }
    const allRoads = Array.from(roadById.values());

    let totalPoles = 0;
    for (const chunk of chunks) {
      if (chunk.tracks.length === 0) {
        continue;
      }
      const minX = chunk.cx * chunk.chunkSize - 120;
      const maxX = (chunk.cx + 1) * chunk.chunkSize + 120;
      const minZ = chunk.cz * chunk.chunkSize - 120;
      const maxZ = (chunk.cz + 1) * chunk.chunkSize + 120;
      const localTracks = allTracks.filter((tr) =>
        tr.points.some(([px, pz]) => px >= minX && px <= maxX && pz >= minZ && pz <= maxZ)
      );
      const localRoads = allRoads.filter((rd) =>
        rd.points.some(([px, pz]) => px >= minX && px <= maxX && pz >= minZ && pz <= maxZ)
      );
      const poles = computeCatenaryPoles(chunk.tracks, localTracks, localRoads);
      totalPoles += poles.length;

      for (const pole of poles) {
        expect(minDistancePointToTracks(pole.x, pole.z, localTracks)).toBeGreaterThanOrEqual(
          MIN_POLE_TRACK_CLEARANCE
        );
        expect(
          minRoadClearance(pole.x, pole.z, localRoads),
          `Pole at (${pole.x.toFixed(1)}, ${pole.z.toFixed(1)}) intrudes into road`
        ).toBeGreaterThanOrEqual(POLE_ROAD_MARGIN);
      }
    }

    expect(totalPoles).toBeGreaterThan(50);
  });
});
