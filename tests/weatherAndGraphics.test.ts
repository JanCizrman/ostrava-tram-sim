import { describe, expect, it } from 'vitest';
import {
  ATMOSPHERE_ORDER,
  ATMOSPHERE_PRESETS,
  DEFAULT_GRAPHICS_PRESET_ID,
  DEFAULT_TRAM_CONFIG,
  GRAPHICS_PRESETS,
  GRAPHICS_PRESET_ORDER,
  GRAPHICS_STORAGE_KEY,
  computeSnappedShadowTarget,
  getAtmospherePreset,
  getGraphicsPreset,
  interpolateAtmosphereByClock,
  loadGraphicsPresetPreference,
  nextAtmosphere,
  nextGraphicsPreset,
  normalizeGraphicsPresetId,
  resolveBloomParameters,
  saveGraphicsPresetPreference,
  stepTramSpeed,
} from '../src/core/index.ts';

describe('Milestone 12 — Weather adhesion physics & PC graphics presets', () => {
  it('defines all 5 atmosphere presets with realistic rain/winter rail adhesion', () => {
    expect(ATMOSPHERE_ORDER).toEqual(['day', 'dusk', 'night', 'rain', 'winter']);
    expect(nextAtmosphere('day')).toBe('dusk');
    expect(nextAtmosphere('winter')).toBe('day');

    const rain = getAtmospherePreset('rain');
    const winter = getAtmospherePreset('winter');
    const dry = getAtmospherePreset('day');

    expect(rain.isSlippery).toBe(true);
    expect(rain.wipersActive).toBe(true);
    expect(rain.precipitation).toBe('rain');
    expect(rain.brakingAdhesion).toBeLessThan(dry.brakingAdhesion);

    expect(winter.isSlippery).toBe(true);
    expect(winter.wipersActive).toBe(true);
    expect(winter.precipitation).toBe('snow');
    expect(winter.snowCover).toBe(1.0);
    expect(winter.brakingAdhesion).toBeLessThan(dry.brakingAdhesion);

    expect(ATMOSPHERE_PRESETS.night.nightFactor).toBe(1.0);
  });

  it('increases braking distance on wet/icy rails compared to dry rails', () => {
    const simulateBrakeDistance = (adhesionMultiplier: number): number => {
      let speed = 14.0; // 50.4 km/h
      let accel = 0;
      let comfort = 100;
      let dist = 0;
      for (let i = 0; i < 200; i++) {
        const res = stepTramSpeed(
          speed,
          {
            accelerate: false,
            brakeOrReverse: false,
            emergencyBrake: false,
            targetController: -0.75,
            adhesionMultiplier,
          },
          0.1,
          DEFAULT_TRAM_CONFIG,
          -0.75,
          accel,
          comfort
        );
        speed = res.speed;
        accel = res.acceleration;
        comfort = res.comfort;
        dist += speed * 0.1;
        if (speed <= 0.01) break;
      }
      return dist;
    };

    const dryDist = simulateBrakeDistance(getAtmospherePreset('day').brakingAdhesion);
    const rainDist = simulateBrakeDistance(getAtmospherePreset('rain').brakingAdhesion);
    const winterDist = simulateBrakeDistance(getAtmospherePreset('winter').brakingAdhesion);

    expect(rainDist).toBeGreaterThan(dryDist * 1.25);
    expect(winterDist).toBeGreaterThan(dryDist * 1.15);
  });

  it('provides Low / Medium (RTX 3050 default) / High profiles with localStorage persistence and fallback', () => {
    expect(DEFAULT_GRAPHICS_PRESET_ID).toBe('medium');
    expect(GRAPHICS_PRESET_ORDER).toEqual(['low', 'medium', 'high']);
    expect(nextGraphicsPreset('low')).toBe('medium');
    expect(nextGraphicsPreset('medium')).toBe('high');
    expect(nextGraphicsPreset('high')).toBe('low');

    const low = getGraphicsPreset('low');
    expect(low.shortLabel).toBe('Nízká');
    expect(low.pixelRatioCap).toBe(1.0);
    expect(low.shadowsEnabled).toBe(false);
    expect(low.bloomEnabled).toBe(false);
    expect(low.maxAnisotropy).toBeLessThanOrEqual(4);
    expect(low.chunkVisibilityDistance).toBeLessThan(GRAPHICS_PRESETS.medium.chunkVisibilityDistance);

    const med = getGraphicsPreset('medium');
    expect(med.shortLabel).toBe('Střední');
    expect(med.label).toContain('Střední');
    expect(med.pixelRatioCap).toBe(1.5);
    expect(med.shadowsEnabled).toBe(true);
    expect(med.shadowMapSize).toBe(2048);
    expect(med.bloomEnabled).toBe(true);
    expect(med.maxAnisotropy).toBe(8);

    const high = getGraphicsPreset('high');
    expect(high.shortLabel).toBe('Vysoká');
    expect(high.pixelRatioCap).toBe(2.0);
    expect(high.shadowsEnabled).toBe(true);
    expect(high.shadowMapSize).toBe(4096);
    expect(high.shadowFrustumHalf).toBeGreaterThan(med.shadowFrustumHalf);
    expect(high.maxAnisotropy).toBe(16);
    expect(high.fogDensityMultiplier).toBeLessThan(med.fogDensityMultiplier);

    // Normalization & migration fallback
    expect(normalizeGraphicsPresetId('ultra')).toBe('high');
    expect(normalizeGraphicsPresetId('unknown')).toBe('medium');
    expect(normalizeGraphicsPresetId(null)).toBe('medium');

    // Persistence roundtrip + throwing storage fallback
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    expect(loadGraphicsPresetPreference(storage)).toBe('medium');
    expect(saveGraphicsPresetPreference(storage, 'high')).toBe(true);
    expect(mem.get(GRAPHICS_STORAGE_KEY)).toBe('high');
    expect(loadGraphicsPresetPreference(storage)).toBe('high');

    const badStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(loadGraphicsPresetPreference(badStorage)).toBe('medium');
    expect(saveGraphicsPresetPreference(badStorage, 'low')).toBe(false);
  });

  it('snaps shadow target onto exact texel grid increments in light-view space', () => {
    const sunOffset: readonly [number, number, number] = [120, 185, 95];
    const half = 42;
    const mapSize = 2048;
    const texelSize = (2 * half) / mapSize;

    const a = computeSnappedShadowTarget(12.34, -45.67, sunOffset, half, mapSize);
    const b = computeSnappedShadowTarget(12.341, -45.669, sunOffset, half, mapSize);

    const len = Math.hypot(...sunOffset);
    const dx = sunOffset[0] / len;
    const dy = sunOffset[1] / len;
    const dz = sunOffset[2] / len;
    let rx = dz;
    let rz = -dx;
    const rLen = Math.hypot(rx, rz);
    rx /= rLen;
    rz /= rLen;
    const ux = dy * rz;
    const uz = -dy * rx;

    // Small sub-texel motion stays locked to the exact same snapped light-view (right, up) texel
    expect((b.x - a.x) * rx + (b.z - a.z) * rz).toBeCloseTo(0, 10);
    expect((b.x - a.x) * ux + (b.y - a.y) * (dz * rx - dx * rz) + (b.z - a.z) * uz).toBeCloseTo(
      0,
      10
    );

    // Moving across several texels changes target by integer multiples of texelSize along light right/up
    const c = computeSnappedShadowTarget(18.9, -39.2, sunOffset, half, mapSize);
    const deltaRight = (c.x - a.x) * rx + (c.z - a.z) * rz;
    const texelSteps = deltaRight / texelSize;
    expect(Math.abs(texelSteps - Math.round(texelSteps))).toBeLessThan(1e-5);

    // Bloom parameter resolution keeps threshold >= 1.05 and disables on low
    const lowBloom = resolveBloomParameters(GRAPHICS_PRESETS.low, 0.2, 1.1);
    expect(lowBloom.strength).toBe(0);
    const medDayBloom = resolveBloomParameters(
      GRAPHICS_PRESETS.medium,
      ATMOSPHERE_PRESETS.day.bloomStrength,
      ATMOSPHERE_PRESETS.day.bloomThreshold
    );
    expect(medDayBloom.threshold).toBeGreaterThanOrEqual(1.05);
    expect(medDayBloom.strength).toBeGreaterThanOrEqual(0.14);
    expect(medDayBloom.strength).toBeLessThanOrEqual(0.3);
  });

  it('interpolates atmosphere smoothly along dynamic 24h clock while preserving rain/winter weather', () => {
    const midday = interpolateAtmosphereByClock(0.1, 'clear');
    expect(midday.nightFactor).toBe(0);
    expect(midday.wetness).toBe(0);

    const dusk = interpolateAtmosphereByClock(0.42, 'clear');
    expect(dusk.nightFactor).toBeGreaterThan(0.5);
    expect(dusk.nightFactor).toBeLessThan(0.85);

    const nightRain = interpolateAtmosphereByClock(0.65, 'rain');
    expect(nightRain.nightFactor).toBe(1.0);
    expect(nightRain.wetness).toBeGreaterThan(0.8);
    expect(nightRain.isSlippery).toBe(true);
    expect(nightRain.precipitation).toBe('rain');

    const duskWinter = interpolateAtmosphereByClock(0.42, 'winter');
    expect(duskWinter.snowCover).toBe(1.0);
    expect(duskWinter.precipitation).toBe('snow');
  });
});
