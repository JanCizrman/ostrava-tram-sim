import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TRAM_CONFIG,
  TramAudioEngine,
  computeDopplerFrequencyHz,
  stepTramPhysics,
  stepTramSpeed,
  createInitialTramState,
} from '../src/core/index.ts';

describe('Phase 6 — Wheel slip, sanding, magnetic track brake, and crisis Web Audio', () => {
  it('triggers wheel slip in wet/snowy weather on J3/J4 and stops slip when sanding is active', () => {
    const baseState = {
      ...createInitialTramState(50),
      speed: 4.0,
      controller: 0.75,
    };

    const slipStep = stepTramSpeed(
      baseState.speed,
      {
        accelerate: false,
        brakeOrReverse: false,
        emergencyBrake: false,
        targetController: 0.85,
        weatherWetOrSnow: true,
        adhesionMultiplier: 0.75,
      },
      0.1,
      DEFAULT_TRAM_CONFIG,
      0.85,
      0,
      100,
      1.0
    );
    expect(slipStep.wheelSlipActive).toBe(true);
    expect(slipStep.sandingActive).toBe(false);

    const sandStep = stepTramSpeed(
      baseState.speed,
      {
        accelerate: false,
        brakeOrReverse: false,
        emergencyBrake: false,
        targetController: 0.85,
        weatherWetOrSnow: true,
        adhesionMultiplier: 0.75,
        sandingActive: true,
      },
      0.1,
      DEFAULT_TRAM_CONFIG,
      0.85,
      0,
      100,
      1.0
    );
    expect(sandStep.wheelSlipActive).toBe(false);
    expect(sandStep.sandingActive).toBe(true);
    expect(sandStep.sandLevel01).toBeLessThan(1.0);
    expect(sandStep.acceleration).toBeGreaterThan(slipStep.acceleration);
  });

  it('applies magnetic track brake with auto-sand and avoids comfort penalty when collision is imminent', () => {
    const startState = {
      ...createInitialTramState(50),
      speed: 12.0,
      comfort: 100,
      sandLevel01: 1.0,
    };

    const normalMag = stepTramPhysics(
      startState,
      {
        accelerate: false,
        brakeOrReverse: false,
        emergencyBrake: true,
        collisionImminentWithin25m: false,
      },
      0.1,
      1000
    );
    expect(normalMag.magneticBrakeActive).toBe(true);
    expect(normalMag.sandingActive).toBe(true);
    expect(normalMag.collisionAverted).toBe(false);
    expect(normalMag.comfort).toBeLessThan(100);
    expect(normalMag.speed).toBeLessThan(startState.speed);

    const avertedMag = stepTramPhysics(
      startState,
      {
        accelerate: false,
        brakeOrReverse: false,
        emergencyBrake: true,
        collisionImminentWithin25m: true,
      },
      0.1,
      1000
    );
    expect(avertedMag.magneticBrakeActive).toBe(true);
    expect(avertedMag.collisionAverted).toBe(true);
    expect(avertedMag.comfort).toBe(100);
  });

  it('computes Doppler frequency shifts and invokes Web Audio crisis cues safely in Node', () => {
    const approaching = computeDopplerFrequencyHz(660, 15);
    const receding = computeDopplerFrequencyHz(660, -15);
    expect(approaching).toBeGreaterThan(660);
    expect(receding).toBeLessThan(660);

    const audio = new TramAudioEngine();
    expect(() => {
      audio.playCollisionImpact();
      audio.playMagneticBrakeClamp();
      audio.playBlinkerTick(true);
      audio.playPantographSpark();
      audio.setSandHissActive(true);
      audio.setWheelSlipActive(true);
      audio.updateIzsSiren(25, 12, true);
      audio.dispose();
    }).not.toThrow();
  });
});
