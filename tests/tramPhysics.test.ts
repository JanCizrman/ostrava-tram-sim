import { describe, expect, it } from 'vitest';
import { TrackPath } from '../src/core/trackGraph.ts';
import {
  CONTROLLER_NOTCHES,
  DEFAULT_TRAM_CONFIG,
  computeArticulatedPose,
  createInitialTramState,
  getControllerNotchSpec,
  stepControllerNotch,
  stepTramPhysics,
  stepTramSpeed,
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

  it('models mass inertia, service braking distance, and shorter magnetic emergency braking distance', () => {
    // 1. Empty tram accelerates faster than heavily loaded tram (140 passengers)
    let emptyTram = createInitialTramState(50, 0);
    let loadedTram = createInitialTramState(50, 140);
    for (let i = 0; i < 40; i++) {
      emptyTram = stepTramPhysics(
        emptyTram,
        { accelerate: true, brakeOrReverse: false, emergencyBrake: false, passengerCount: 0 },
        0.1,
        1000
      );
      loadedTram = stepTramPhysics(
        loadedTram,
        { accelerate: true, brakeOrReverse: false, emergencyBrake: false, passengerCount: 140 },
        0.1,
        1000
      );
    }
    expect(emptyTram.speed).toBeGreaterThan(loadedTram.speed);
    expect(emptyTram.controller).toBeCloseTo(1.0, 2);

    // 2. From 50 km/h (13.89 m/s), magnetic track brake stops significantly shorter than service brake
    let serviceState = { ...createInitialTramState(50, 28), speed: 13.89 };
    let magneticState = { ...createInitialTramState(50, 28), speed: 13.89 };
    for (let i = 0; i < 200; i++) {
      if (serviceState.speed > 0) {
        serviceState = stepTramPhysics(
          serviceState,
          { accelerate: false, brakeOrReverse: true, emergencyBrake: false },
          0.05,
          1000
        );
      }
      if (magneticState.speed > 0) {
        magneticState = stepTramPhysics(
          magneticState,
          { accelerate: false, brakeOrReverse: false, emergencyBrake: true },
          0.05,
          1000
        );
      }
    }
    const serviceDist = serviceState.distance - 50;
    const magneticDist = magneticState.distance - 50;
    expect(serviceState.speed).toBe(0);
    expect(magneticState.speed).toBe(0);
    expect(magneticDist).toBeGreaterThan(18);
    expect(serviceDist).toBeGreaterThan(magneticDist * 1.4);
  });

  it('penalizes passenger comfort when exceeding the 15 km/h switch/curve limit', () => {
    let fastSwitch = { ...createInitialTramState(50, 28), speed: 10.0 }; // 36 km/h in 15 km/h zone
    let safeSwitch = { ...createInitialTramState(50, 28), speed: 3.8 }; // 13.7 km/h in 15 km/h zone

    for (let i = 0; i < 20; i++) {
      fastSwitch = stepTramPhysics(
        fastSwitch,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          speedLimitKmh: 15,
          inSwitchOrCurveZone: true,
        },
        0.1,
        1000
      );
      safeSwitch = stepTramPhysics(
        safeSwitch,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          speedLimitKmh: 15,
          inSwitchOrCurveZone: true,
        },
        0.1,
        1000
      );
    }

    expect(fastSwitch.overspeed).toBe(true);
    expect(fastSwitch.comfort).toBeLessThan(90);
    expect(safeSwitch.overspeed).toBe(false);
    expect(safeSwitch.comfort).toBe(100);
  });

  it('steps through discrete controller notches, jumps to 0% coast, holds traction, and brakes to 0 without reversing', () => {
    expect(CONTROLLER_NOTCHES).toHaveLength(9);
    let notch = 0;
    notch = stepControllerNotch(notch, 'step_up'); // J1 (+20%)
    expect(notch).toBe(1);
    expect(getControllerNotchSpec(notch).displayLabel).toBe('J1 • +20 %');

    notch = stepControllerNotch(notch, 'step_up'); // J2 (+50%)
    notch = stepControllerNotch(notch, 'step_up'); // J3 (+75%)
    notch = stepControllerNotch(notch, 'step_up'); // J4 (+100%)
    notch = stepControllerNotch(notch, 'step_up'); // clamped at J4
    expect(notch).toBe(4);
    expect(getControllerNotchSpec(notch).value).toBe(1.0);

    notch = stepControllerNotch(notch, 'coast_neutral');
    expect(notch).toBe(0);
    expect(getControllerNotchSpec(notch).value).toBe(0);

    notch = stepControllerNotch(notch, 'step_down'); // B1 (-20%)
    notch = stepControllerNotch(notch, 'step_down'); // B2 (-50%)
    expect(notch).toBe(-2);
    expect(getControllerNotchSpec(notch).displayLabel).toBe('B2 • -50 %');

    // Hold J1 (+20%) stably over 2 seconds: controller remains at +0.20 and comfort stays >= 99%
    let state = createInitialTramState(50, 28);
    for (let i = 0; i < 40; i++) {
      state = stepTramPhysics(
        state,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          targetController: getControllerNotchSpec(1).value,
        },
        0.05,
        1000
      );
    }
    expect(state.controller).toBeCloseTo(0.2, 3);
    expect(state.speed).toBeGreaterThan(0.3);
    expect(state.comfort).toBeGreaterThanOrEqual(99);

    // Apply B2 (-50%) from forward speed until standstill: stops cleanly at 0 without reversing
    for (let i = 0; i < 80; i++) {
      state = stepTramPhysics(
        state,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          targetController: getControllerNotchSpec(-2).value,
        },
        0.05,
        1000
      );
    }
    expect(state.speed).toBe(0);
    expect(state.controller).toBeCloseTo(-0.5, 3);

    // With allowReverse: true from standstill, B2 (-50%) reverses smoothly without exceeding maxReverseSpeed
    for (let i = 0; i < 40; i++) {
      state = stepTramPhysics(
        state,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          targetController: getControllerNotchSpec(-2).value,
          allowReverse: true,
        },
        0.05,
        1000
      );
    }
    expect(state.speed).toBeLessThan(-0.5);
    expect(state.speed).toBeGreaterThanOrEqual(-DEFAULT_TRAM_CONFIG.maxReverseSpeed);
  });

  it('guards against dt=0 NaN and smoothly decelerates when reversing with allowReverse=false', () => {
    const zeroStep = stepTramSpeed(
      5.0,
      { accelerate: false, brakeOrReverse: false, emergencyBrake: false },
      0,
      DEFAULT_TRAM_CONFIG
    );
    expect(Number.isFinite(zeroStep.speed)).toBe(true);
    expect(Number.isFinite(zeroStep.acceleration)).toBe(true);
    expect(Number.isFinite(zeroStep.jerk)).toBe(true);

    // Reversing at -4.0 m/s with negative notch and allowReverse=false decelerates smoothly instead of instant 0
    const smoothStop = stepTramSpeed(
      -4.0,
      {
        accelerate: false,
        brakeOrReverse: false,
        emergencyBrake: false,
        targetController: -0.5,
        allowReverse: false,
      },
      0.05,
      DEFAULT_TRAM_CONFIG,
      -0.5
    );
    expect(smoothStop.speed).toBeGreaterThan(-4.0);
    expect(smoothStop.speed).toBeLessThan(-3.5);
  });
});
