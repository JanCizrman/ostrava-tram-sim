/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  ShiftTimetable,
  TrackNetwork,
  TrafficSignalManager,
  getCockyDots,
  type ControlledIntersection,
  type RawTrackSegment,
} from '../src/core/index.ts';
import type { OsmChunk, OsmManifest, OsmRoad } from '../src/world/osmTypes.ts';
import manifestJson from '../data/osm/manifest.json';

const osmChunkModules = import.meta.glob<{ default: OsmChunk }>(
  '../data/osm/chunks/chunk_*.json',
  { eager: true }
);

describe('Czech tram signals (čočky) and synchronized intersections', () => {
  it('maps 4 white dots accurately for stop, straight, left, and right aspects', () => {
    expect(getCockyDots('stop')).toEqual({
      topLeft: true,
      topCenter: false,
      topRight: true,
      bottomCenter: false,
    });
    expect(getCockyDots('straight')).toEqual({
      topLeft: false,
      topCenter: true,
      topRight: false,
      bottomCenter: true,
    });
    expect(getCockyDots('left')).toEqual({
      topLeft: true,
      topCenter: false,
      topRight: false,
      bottomCenter: true,
    });
    expect(getCockyDots('right')).toEqual({
      topLeft: false,
      topCenter: false,
      topRight: true,
      bottomCenter: true,
    });
  });

  it('never grants tram and road green simultaneously and penalizes red-light violations', () => {
    const rawTracks: RawTrackSegment[] = [
      {
        id: 1,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 140],
        ],
      },
    ];
    const network = TrackNetwork.fromRawTracks(rawTracks);
    const roads = [
      {
        id: 101,
        highway: 'primary',
        name: '28. října',
        points: [
          [-60, 80],
          [60, 80],
        ] as [number, number][],
      },
    ];

    const mgr = TrafficSignalManager.fromNetworkAndRoads(network, roads);
    const intersections = mgr.getIntersections();
    expect(intersections.length).toBe(1);

    // Sweep a full 80s signal cycle and verify mutual exclusion
    let sawTramGo = false;
    let sawRoadGreen = false;
    for (let t = 0; t < 80; t += 0.5) {
      mgr.step(0.5);
      const ix = mgr.getIntersections()[0];
      if (ix.tramAspect !== 'stop') {
        sawTramGo = true;
        expect(ix.roadAspect).toBe('red');
      }
      if (ix.roadAspect !== 'red') {
        sawRoadGreen = true;
        expect(ix.tramAspect).toBe('stop');
      }
    }
    expect(sawTramGo).toBe(true);
    expect(sawRoadGreen).toBe(true);

    // Synthetic intersection locked on 'stop' at t=25s to verify red-light penalty
    const spec: ControlledIntersection = {
      id: 'ix-test',
      name: 'Náměstí Republiky',
      x: 0,
      z: 80,
      cycleDurationSec: 40,
      phaseOffsetSec: 20, // starts in road green phase -> tram 'stop'
      tramDurationSec: 15,
      intergreenClearSec: 2,
      intergreenReadySec: 2,
      roadDurationSec: 19,
      amberDurationSec: 2,
      tramAspect: 'stop',
      roadAspect: 'green',
      tramApproaches: [
        {
          signalId: 'sig-1',
          intersectionId: 'ix-test',
          intersectionName: 'Náměstí Republiky',
          edgeId: network.getEdges()[0].id,
          forward: 1,
          stopLineOffset: 67.5,
          x: 0,
          z: 67.5,
          heading: 0,
          forwardX: 0,
          forwardZ: 1,
          poleX: -2.45,
          poleZ: 67.5,
        },
      ],
      roadApproaches: [],
    };

    const redMgr = TrafficSignalManager.fromSpecs(network, [spec]);
    redMgr.step(0.1);
    expect(redMgr.getIntersections()[0].tramAspect).toBe('stop');

    // Tolerance: minor creep up to 5m past stop line (z: 67.5 -> 72.5) or slow roll < 5 km/h does NOT trigger penalty
    expect(redMgr.checkRedLightViolation({ x: 0, z: 66.5 }, { x: 0, z: 72.5 }, 4.0)).toBeNull();
    expect(redMgr.checkRedLightViolation({ x: 0, z: 72.5 }, { x: 0, z: 74.2 }, 1.1)).toBeNull();

    // Deep overrun (>= 6.5 m past stop line) above 5 km/h triggers violation
    const timetable = new ShiftTimetable({ lineLabel: 'Linka 2' });
    const violation = redMgr.checkRedLightViolation({ x: 0, z: 73.2 }, { x: 0, z: 74.6 }, 8.0);
    expect(violation).not.toBeNull();
    expect(violation?.pointsPenalty).toBe(25);

    timetable.recordViolation(violation!.pointsPenalty, violation!.reason);
    const snap = timetable.step(0.1, { x: 0, z: 74.6 }, 8.0, [], false, 100);
    expect(snap.driverScore).toBe(75);
    expect(snap.violationsCount).toBe(1);
    expect(snap.lastViolationText).toContain('Náměstí Republiky');

    // Cooldown prevents double trigger on same signal immediately
    expect(redMgr.checkRedLightViolation({ x: 0, z: 74.6 }, { x: 0, z: 76.0 }, 8.0)).toBeNull();
  });

  it('shifts signal stop line safely past stop platforms (min 8-10 m ahead)', () => {
    const rawTracks: RawTrackSegment[] = [
      {
        id: 1,
        nodeIds: [1, 2],
        points: [
          [0, 0],
          [0, 180],
        ],
      },
    ];
    const network = TrackNetwork.fromRawTracks(rawTracks);
    const roads = [
      {
        id: 201,
        highway: 'primary',
        name: 'Křižovatka Test',
        points: [
          [-50, 90],
          [50, 90],
        ] as [number, number][],
      },
    ];
    // Stop at z = 75 -> platform ends at z = 86; raw stop line at 90 - 12.5 = 77.5 lies inside stop zone
    const mgr = TrafficSignalManager.fromNetworkAndRoads(network, roads, [
      { id: 1, name: 'Testovací zastávka', x: 0, z: 75 },
    ]);
    const forwardApp = mgr
      .getIntersections()[0]
      .tramApproaches.find((a) => a.forward === 1)!;
    expect(forwardApp.stopLineOffset).toBeGreaterThanOrEqual(75 + 11 + 8);
  });

  it('detects controlled intersections on the Ostrava OSM map', () => {
    const manifest = manifestJson as unknown as OsmManifest;
    const tracks: RawTrackSegment[] = [];
    const roads: OsmRoad[] = [];
    for (const mod of Object.values(osmChunkModules)) {
      const chunk = mod.default;
      if (chunk.tracks.length === 0) continue;
      tracks.push(...chunk.tracks);
      roads.push(...chunk.roads);
    }
    const network = TrackNetwork.fromRawTracks(tracks);
    const mgr = TrafficSignalManager.fromNetworkAndRoads(network, roads, manifest.stopsSummary);
    expect(mgr.getIntersections().length).toBeGreaterThan(3);
  });
});
