import { describe, expect, it } from 'vitest';
import {
  ATMOSPHERE_PRESETS,
  GRAPHICS_PRESETS,
  interpolateAtmosphereByClock,
} from '../src/core/index.ts';
import { PhotoModeState } from '../src/render/photoMode.ts';
import {
  SURFACE_LAYERS_ORDERED,
  Y_ROAD_ASPHALT,
  Y_ROAD_MARKINGS,
  Y_TRACK_BALLAST,
  Y_TRACK_CROSSING_PANEL,
  computeLayerMicroOffset,
} from '../src/render/surfaceLayers.ts';

describe('Milestone 17 — Surface Y-hierarchy, Bloom calibration & Photo Mode state', () => {
  it('enforces strictly increasing surface Y-layers with >= 0.008 m separation', () => {
    for (let i = 1; i < SURFACE_LAYERS_ORDERED.length; i++) {
      const prev = SURFACE_LAYERS_ORDERED[i - 1];
      const curr = SURFACE_LAYERS_ORDERED[i];
      expect(curr.y - prev.y).toBeGreaterThanOrEqual(0.008);
    }

    // Micro-offsets never cross into the next vertical layer
    for (let idx = 0; idx < 10; idx++) {
      expect(Y_ROAD_ASPHALT + computeLayerMicroOffset(idx, 4)).toBeLessThan(Y_ROAD_MARKINGS);
      expect(Y_TRACK_BALLAST + computeLayerMicroOffset(idx, 5)).toBeLessThan(
        Y_TRACK_CROSSING_PANEL
      );
    }
  });

  it('calibrates Bloom thresholds (>= 0.95) and strengths for day vs night without over-blooming white trams', () => {
    expect(ATMOSPHERE_PRESETS.day.bloomThreshold).toBeGreaterThanOrEqual(0.95);
    expect(ATMOSPHERE_PRESETS.day.bloomStrength).toBeGreaterThanOrEqual(0.18);
    expect(ATMOSPHERE_PRESETS.day.bloomStrength).toBeLessThanOrEqual(0.26);
    expect(ATMOSPHERE_PRESETS.day.exposure).toBeLessThanOrEqual(0.98);

    expect(ATMOSPHERE_PRESETS.winter.bloomThreshold).toBeGreaterThanOrEqual(0.95);
    expect(ATMOSPHERE_PRESETS.winter.bloomStrength).toBeGreaterThanOrEqual(0.18);
    expect(ATMOSPHERE_PRESETS.winter.bloomStrength).toBeLessThanOrEqual(0.26);

    expect(ATMOSPHERE_PRESETS.dusk.bloomStrength).toBeGreaterThanOrEqual(0.45);
    expect(ATMOSPHERE_PRESETS.dusk.bloomStrength).toBeLessThanOrEqual(0.65);
    expect(ATMOSPHERE_PRESETS.night.bloomStrength).toBeGreaterThanOrEqual(0.45);
    expect(ATMOSPHERE_PRESETS.night.bloomStrength).toBeLessThanOrEqual(0.65);

    expect(GRAPHICS_PRESETS.medium.bloomThreshold).toBeGreaterThanOrEqual(1.05);
    expect(GRAPHICS_PRESETS.medium.bloomStrength).toBeLessThanOrEqual(0.3);
    expect(GRAPHICS_PRESETS.high.bloomThreshold).toBeGreaterThanOrEqual(1.05);
    expect(GRAPHICS_PRESETS.high.bloomStrength).toBeLessThanOrEqual(0.3);

    const noon = interpolateAtmosphereByClock(0.1, 'clear');
    const midnight = interpolateAtmosphereByClock(0.65, 'clear');
    expect(noon.bloomStrength).toBeLessThan(midnight.bloomStrength);
  });

  it('supports PhotoModeState toggle, FOV clamping, and WASD/QE movement with ground clamping', () => {
    const pm = new PhotoModeState();
    expect(pm.active).toBe(false);

    pm.toggle({ x: 10, y: 2.5, z: -20, yaw: 0, pitch: 0, fov: 60 });
    expect(pm.active).toBe(true);
    expect(pm.fov).toBe(60);

    expect(pm.adjustFov(-100)).toBe(24);
    expect(pm.adjustFov(200)).toBe(95);

    pm.stepMove({ forward: 1, right: 0, up: -10 }, 0.1);
    expect(pm.position.y).toBeGreaterThanOrEqual(0.4);
    expect(pm.position.z).toBeLessThan(-20);

    pm.toggle();
    expect(pm.active).toBe(false);
  });
});
