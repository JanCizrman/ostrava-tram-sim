import { describe, expect, it } from 'vitest';
import { TrackPath } from '../src/core/trackGraph.ts';
import {
  DEFAULT_TRAM_CONFIG,
  computeArticulatedPose,
  createInitialTramState,
  stepTramPhysics,
} from '../src/core/tramPhysics.ts';

describe('tramPhysics', () => {
  it('accelerates with W, decelerates with S, and stops fast with emergency brake', () => {
    let state = createInitialTramState(50);
    const trackLen = 400;

    for (let i = 0; i < 60; i++) {
      state = stepTramPhysics(
        state,
        { accelerate: true, brakeOrReverse: false, emergencyBrake: false },
        1 / 60,
        trackLen
      );
    }
    expect(state.speed).toBeGreaterThan(0.8);
    expect(state.distance).toBeGreaterThan(50);
    expect(state.speed).toBeLessThanOrEqual(DEFAULT_TRAM_CONFIG.maxForwardSpeed);

    const peakSpeed = state.speed;
    state = stepTramPhysics(
      state,
      { accelerate: false, brakeOrReverse: true, emergencyBrake: false },
      0.1,
      trackLen
    );
    expect(state.speed).toBeLessThan(peakSpeed);
    expect(state.braking).toBe(true);

    // Emergency brake stops completely within 1s from ~1 m/s
    for (let i = 0; i < 20; i++) {
      state = stepTramPhysics(
        state,
        { accelerate: false, brakeOrReverse: false, emergencyBrake: true },
        0.05,
        trackLen
      );
    }
    expect(state.speed).toBe(0);
  });

  it('reverses gently from standstill and clamps safely at track boundaries', () => {
    let state = createInitialTramState(16);
    for (let i = 0; i < 40; i++) {
      state = stepTramPhysics(
        state,
        { accelerate: false, brakeOrReverse: true, emergencyBrake: false },
        0.1,
        200
      );
    }
    expect(state.distance).toBe(DEFAULT_TRAM_CONFIG.trackEndMargin);
    expect(state.speed).toBe(0);
  });

  it('computes articulated front, rear, and joint poses along TrackPath', () => {
    const path = new TrackPath(
      [
        { x: 0, z: 0 },
        { x: 0, z: 100 },
        { x: 100, z: 100 },
      ],
      1.0
    );
    const pose = computeArticulatedPose(path, 50);
    expect(pose.frontSection.z).toBeGreaterThan(pose.joint.z);
    expect(pose.rearSection.z).toBeLessThan(pose.joint.z);
    expect(pose.cabEye.z).toBeGreaterThan(pose.frontSection.z);
  });

  it('prevents acceleration while passenger doors are open', () => {
    let state = createInitialTramState(50);
    for (let i = 0; i < 30; i++) {
      state = stepTramPhysics(
        state,
        { accelerate: true, brakeOrReverse: false, emergencyBrake: false, doorsOpen: true },
        0.1,
        300
      );
    }
    expect(state.speed).toBe(0);
    expect(state.distance).toBe(50);
  });
});
