/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  DPO_LINES,
  LIGHTING_PRESETS,
  ShiftTimetable,
  TrackNetwork,
  formatHeadlightLabel,
  nextHeadlightMode,
  nextTimeOfDay,
  resolveDpoLineShift,
  worldToMinimapPixel,
} from '../src/core/index.ts';
import type { OsmNetworkIndex } from '../src/world/osmTypes.ts';
import networkJson from '../data/osm/network.json';

describe('Milestone 7 — DPO lines, minimap projection, and day/night lighting', () => {
  it('resolves all 4 DPO lines (1, 2, 4, 8) in both directions on the Ostrava network', () => {
    const netIdx = networkJson as unknown as OsmNetworkIndex;
    const network = TrackNetwork.fromRawTracks(netIdx.tracks);

    expect(DPO_LINES.map((l) => l.id)).toEqual(['1', '2', '4', '8']);

    for (const line of DPO_LINES) {
      for (const dir of ['forward', 'reverse'] as const) {
        const shift = resolveDpoLineShift(line.id, dir, network, netIdx.stops);
        expect(shift.lineNumber).toBe(line.number);
        expect(shift.resolvedStops.length).toBeGreaterThanOrEqual(4);
        expect(shift.orderedRouteStops.length).toBe(shift.resolvedStops.length);

        const edge = network.getEdge(shift.spawnPosition.edgeId);
        expect(edge).toBeDefined();
        expect(shift.spawnPosition.offsetOnEdge).toBeGreaterThanOrEqual(0);
        expect(shift.spawnPosition.offsetOnEdge).toBeLessThanOrEqual(edge!.length);

        const pose = network.computeArticulatedPose(shift.spawnPosition);
        expect(Number.isFinite(pose.joint.x)).toBe(true);
        expect(Number.isFinite(pose.joint.z)).toBe(true);

        const tt = new ShiftTimetable({ lineLabel: shift.lineLabel });
        tt.resetShift(shift.lineLabel, shift.orderedRouteStops);
        const snap = tt.step(0.1, pose.joint, 0, shift.orderedRouteStops, false, 100);
        expect(snap.lineLabel).toContain(`Linka ${line.number}`);
      }
    }
  });

  it('cycles day/dusk/night and headlight modes with physically consistent lighting presets', () => {
    expect(nextTimeOfDay('day')).toBe('dusk');
    expect(nextTimeOfDay('dusk')).toBe('night');
    expect(nextTimeOfDay('night')).toBe('day');

    expect(nextHeadlightMode('low')).toBe('high');
    expect(nextHeadlightMode('high')).toBe('off');
    expect(nextHeadlightMode('off')).toBe('low');
    expect(formatHeadlightLabel('high')).toBe('Dálková');

    expect(LIGHTING_PRESETS.day.sunIntensity).toBeGreaterThan(LIGHTING_PRESETS.dusk.sunIntensity);
    expect(LIGHTING_PRESETS.dusk.sunIntensity).toBeGreaterThan(LIGHTING_PRESETS.night.sunIntensity);

    expect(LIGHTING_PRESETS.night.nightFactor).toBeGreaterThan(LIGHTING_PRESETS.dusk.nightFactor);
    expect(LIGHTING_PRESETS.dusk.nightFactor).toBeGreaterThan(LIGHTING_PRESETS.day.nightFactor);
  });

  it('projects world coordinates accurately onto the 2D minimap canvas', () => {
    const size = 240;
    const range = 300;
    // Center maps exactly to (120, 120)
    const center = worldToMinimapPixel(50, -80, 50, -80, 0, range, size, true);
    expect(center.px).toBeCloseTo(120, 5);
    expect(center.py).toBeCloseTo(120, 5);
    expect(center.inBounds).toBe(true);

    // Facing North (heading = Math.PI -> fwd = (0, -1), right = (+1, 0)):
    // Point 150m North (dz = -150) should appear directly above center (py < 120)
    const ahead = worldToMinimapPixel(0, -150, 0, 0, Math.PI, range, size, true);
    expect(ahead.px).toBeCloseTo(120, 4);
    expect(ahead.py).toBeCloseTo(60, 4);

    // Point 150m East (dx = +150) should appear to the right of center (px > 120)
    const right = worldToMinimapPixel(150, 0, 0, 0, Math.PI, range, size, true);
    expect(right.px).toBeCloseTo(180, 4);
    expect(right.py).toBeCloseTo(120, 4);
  });
});
