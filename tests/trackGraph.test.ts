import { describe, expect, it } from 'vitest';
import {
  TrackPath,
  computeStopAnnouncement,
  extractContinuousRoute,
  findNearestStop,
  type RawTrackSegment,
  type StopPoint,
} from '../src/core/trackGraph.ts';

describe('trackGraph', () => {
  it('extracts a continuous route across connected OSM segments near origin', () => {
    const segments: RawTrackSegment[] = [
      {
        id: 1,
        nodeIds: [10, 11],
        points: [
          [0, -40],
          [0, 0],
        ],
      },
      {
        id: 2,
        nodeIds: [11, 12],
        points: [
          [0, 0],
          [10, 40],
        ],
      },
      {
        // Reversed orientation in OSM way, should stitch smoothly
        id: 3,
        nodeIds: [13, 12],
        points: [
          [20, 80],
          [10, 40],
        ],
      },
      {
        // Sharp turn / branch (> 90 deg) should not cause a U-turn
        id: 4,
        nodeIds: [11, 14],
        points: [
          [0, 0],
          [2, -35],
        ],
      },
    ];

    const route = extractContinuousRoute(segments, { x: 0, z: 0 });
    expect(route.length).toBeGreaterThanOrEqual(4);
    const path = new TrackPath(route, 2.0);
    expect(path.totalLength).toBeGreaterThan(115);

    const closest = path.findClosestDistance(0, 0);
    const sample = path.sampleAtDistance(closest);
    expect(Math.hypot(sample.x, sample.z)).toBeLessThan(1.0);
  });

  it('samples arc-length positions and tangents accurately', () => {
    const path = new TrackPath(
      [
        { x: 0, z: 0 },
        { x: 0, z: 100 },
      ],
      0
    );
    expect(path.totalLength).toBeCloseTo(100, 3);
    const mid = path.sampleAtDistance(50);
    expect(mid.x).toBeCloseTo(0, 3);
    expect(mid.z).toBeCloseTo(50, 3);
    expect(mid.tangentX).toBeCloseTo(0, 3);
    expect(mid.tangentZ).toBeCloseTo(1, 3);
    expect(mid.heading).toBeCloseTo(0, 3);
  });

  it('finds the nearest named Ostrava stop', () => {
    const stops: StopPoint[] = [
      { id: 1, name: '', x: 0, z: 0 },
      { id: 2, name: 'Náměstí Republiky', x: 12, z: -5 },
      { id: 3, name: 'Karolina', x: 150, z: 120 },
    ];
    const nearest = findNearestStop(10, -2, stops);
    expect(nearest).toEqual({
      name: 'Náměstí Republiky',
      distanceMeters: 4,
    });
  });

  it('computes Czech next-stop announcements along the route', () => {
    const path = new TrackPath(
      [
        { x: 0, z: 0 },
        { x: 0, z: 300 },
      ],
      0
    );
    const stops: StopPoint[] = [
      { id: 1, name: 'Náměstí Republiky', x: 2.5, z: 40 },
      { id: 2, name: 'Karolina', x: 2.5, z: 220 },
    ];

    const approaching = computeStopAnnouncement(path, 100, 8, stops, false);
    expect(approaching.atStop).toBe(false);
    expect(approaching.nextStopName).toBe('Karolina');
    expect(approaching.nextStopDistanceMeters).toBe(120);
    expect(approaching.announcementText).toContain('Příští zastávka: Karolina');

    const atStopClosed = computeStopAnnouncement(path, 42, 0, stops, false);
    expect(atStopClosed.atStop).toBe(true);
    expect(atStopClosed.currentStopName).toBe('Náměstí Republiky');
    expect(atStopClosed.announcementText).toContain('Příští: Karolina');

    const atStopOpen = computeStopAnnouncement(path, 42, 0, stops, true);
    expect(atStopOpen.atStop).toBe(true);
    expect(atStopOpen.announcementText).toContain('nástup a výstup');
  });
});
