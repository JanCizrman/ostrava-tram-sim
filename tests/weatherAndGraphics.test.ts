import { describe, expect, it } from 'vitest';
import {
  ATMOSPHERE_ORDER,
  ATMOSPHERE_PRESETS,
  DEFAULT_TRAM_CONFIG,
  GRAPHICS_PRESETS,
  GRAPHICS_PRESET_ORDER,
  getAtmospherePreset,
  getGraphicsPreset,
  interpolateAtmosphereByClock,
  nextAtmosphere,
  nextGraphicsPreset,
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

  it('provides GTX 1650 target High preset (2048px shadows, 90x90m frustum, bloom, SMAA)', () => {
    expect(GRAPHICS_PRESET_ORDER).toEqual(['medium', 'high', 'ultra']);
    expect(nextGraphicsPreset('medium')).toBe('high');
    expect(nextGraphicsPreset('ultra')).toBe('medium');

    const high = getGraphicsPreset('high');
    expect(high.shadowMapSize).toBe(2048);
    expect(high.shadowFrustumHalf * 2).toBe(90);
    expect(high.bloomEnabled).toBe(true);
    expect(high.smaaEnabled).toBe(true);

    const med = GRAPHICS_PRESETS.medium;
    expect(med.bloomEnabled).toBe(false);
    expect(med.shadowMapSize).toBe(1024);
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
