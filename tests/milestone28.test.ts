import { describe, expect, it, vi } from 'vitest';
import {
  AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ,
  AUDIO_ENV_LOWPASS_CAB_DOORS_OPEN_HZ,
  AUDIO_ENV_LOWPASS_EXTERIOR_HZ,
  CAB_DISPLAY_MIN_INTERVAL_MS,
  CAB_SWAY_MAX_BOUNCE_M,
  CAB_SWAY_MAX_PITCH_RAD,
  CAB_SWAY_MAX_ROLL_RAD,
  autocompleteDevCommand,
  buildCabDisplaySnapshot,
  commitCabDisplaySignature,
  computeAudioMix,
  computeCabBacklightFactor,
  computeLeverPitchRad,
  createCabDisplayThrottleState,
  createCabSwayState,
  createDefaultCheatState,
  createEmptyAudioMixOutput,
  createWiperState,
  executeDevCommand,
  nextCabWiperMode,
  parseDevCommand,
  resolveEffectiveWiperMode,
  resolveTramAudioProfile,
  shouldRedrawCabDisplay,
  stepCabSway,
  stepWipers,
  type DevConsoleActions,
  type WiperMode,
} from '../src/core/index.ts';

function makeMockDevActions(overrides: Partial<DevConsoleActions> = {}): DevConsoleActions {
  return {
    getStops: () => ['Hlavní nádraží', 'Náměstí Republiky'],
    teleportToStop: vi.fn(async () => 'Hlavní nádraží'),
    setSpeedKmh: vi.fn(() => 0),
    fillSand: vi.fn(),
    setTimePreset: vi.fn(),
    setTimeClock: vi.fn(),
    setWeather: vi.fn(),
    setTrafficEnabled: vi.fn(),
    setTrafficDensity: vi.fn(),
    clearNearbyTraffic: vi.fn(() => ({ clearedTrams: 0, clearedCars: 0 })),
    spawnPorsche: vi.fn(() => ({ ok: true, message: 'ok' })),
    clearPorscheClones: vi.fn(() => 'cleared'),
    releasePorsche: vi.fn(() => 'released'),
    getPorscheStatusLines: vi.fn(() => []),
    listEvents: vi.fn(() => ({ seed: 1, events: [] })),
    teleportToEvent: vi.fn(async () => null),
    setWiperMode: vi.fn(),
    getWiperMode: vi.fn((): WiperMode => 'auto'),
    setCabSwayEnabled: vi.fn(),
    getCabSwayEnabled: vi.fn(() => true),
    getStatusLines: vi.fn(() => []),
    ...overrides,
  };
}

describe('Milestone 28 — audioMixModel', () => {
  it('distinguishes modern IGBT whine from classic T3 pulsing thyristor drive', () => {
    expect(resolveTramAudioProfile('stadler_nova')).toBe('modern_igbt');
    expect(resolveTramAudioProfile('vario_lf')).toBe('modern_igbt');
    expect(resolveTramAudioProfile('t3_solo')).toBe('classic_t3');
    expect(resolveTramAudioProfile('t3_pair')).toBe('classic_t3');

    const igbt = computeAudioMix({
      speedKmh: 42,
      throttleBrake: 0.75,
      vehicleProfile: 'modern_igbt',
      curvature: 0,
      switchImpact: 0,
      doorsOpen: false,
      weather: 'clear',
      wipersActive: false,
      cameraView: 'cab',
    });
    const t3 = computeAudioMix({
      speedKmh: 42,
      throttleBrake: 0.75,
      vehicleProfile: 'classic_t3',
      curvature: 0,
      switchImpact: 0,
      doorsOpen: false,
      weather: 'clear',
      wipersActive: false,
      cameraView: 'cab',
    });

    expect(igbt.tractionFreq1Hz).toBeGreaterThan(t3.tractionFreq1Hz);
    expect(igbt.tractionPulseHz).toBe(0);
    expect(t3.tractionPulseHz).toBeGreaterThan(14);
    expect(t3.tractionLowpassHz).toBeLessThanOrEqual(850);
    expect(igbt.tractionLowpassHz).toBeLessThanOrEqual(2400);
    expect(igbt.tractionGain).toBeGreaterThan(0);
    expect(t3.tractionGain).toBeGreaterThan(0);
  });

  it('models soft IGBT launch (0-10 km/h), mid-speed peak (10-38 km/h), fade >40 km/h, coast silence, and regen', () => {
    const base = {
      vehicleProfile: 'modern_igbt' as const,
      curvature: 0,
      switchImpact: 0,
      doorsOpen: false,
      weather: 'clear' as const,
      wipersActive: false,
      cameraView: 'cab' as const,
    };

    const launch5 = computeAudioMix({ ...base, speedKmh: 5, throttleBrake: 0.7 });
    const mid24 = computeAudioMix({ ...base, speedKmh: 24, throttleBrake: 0.7 });
    const fast60 = computeAudioMix({ ...base, speedKmh: 60, throttleBrake: 0.7 });
    const coast = computeAudioMix({ ...base, speedKmh: 24, throttleBrake: 0 });
    const regen = computeAudioMix({ ...base, speedKmh: 24, throttleBrake: -0.7 });

    // Soft start: warm low-mid base present, harmonics suppressed relative to mid-speed
    expect(launch5.tractionFreq1Hz).toBeGreaterThanOrEqual(65);
    expect(launch5.tractionFreq1Hz).toBeLessThanOrEqual(180);
    expect(launch5.tractionBaseGain).toBeGreaterThan(0);
    expect(launch5.tractionHarmonicGain).toBeLessThan(mid24.tractionHarmonicGain * 0.45);

    // Mid-speed peak & high-speed fade beneath rolling noise
    expect(mid24.tractionHarmonicGain).toBeGreaterThan(fast60.tractionHarmonicGain);
    expect(fast60.tractionGain).toBeLessThan(mid24.tractionGain);
    expect(fast60.tractionGain).toBeLessThan(fast60.rollingGain);

    // Clean coast silence
    expect(coast.tractionGain).toBe(0);
    expect(coast.tractionBaseGain).toBe(0);
    expect(coast.tractionHarmonicGain).toBe(0);
    expect(coast.tractionGearNoiseGain).toBe(0);

    // Regen braking: slightly deeper pitch and quieter gain than traction drive
    expect(regen.tractionRegenActive).toBe(true);
    expect(regen.tractionFreq1Hz).toBeLessThan(mid24.tractionFreq1Hz);
    expect(regen.tractionGain).toBeLessThan(mid24.tractionGain);
  });

  it('scales rolling noise monotonically with speed', () => {
    const out = createEmptyAudioMixOutput();
    const speeds = [0, 10, 30, 60];
    const gains: number[] = [];
    const freqs: number[] = [];

    for (const speedKmh of speeds) {
      computeAudioMix(
        {
          speedKmh,
          throttleBrake: 0,
          vehicleProfile: 'modern_igbt',
          curvature: 0,
          switchImpact: 0,
          doorsOpen: false,
          weather: 'clear',
          wipersActive: false,
          cameraView: 'cab',
        },
        out
      );
      gains.push(out.rollingGain);
      freqs.push(out.rollingFilterHz);
    }

    expect(gains[0]).toBe(0);
    for (let i = 1; i < gains.length; i++) {
      expect(gains[i]).toBeGreaterThan(gains[i - 1]);
      expect(freqs[i]).toBeGreaterThan(freqs[i - 1]);
    }
  });

  it('triggers flange squeal only in sharp curves above 12 km/h', () => {
    const base = {
      throttleBrake: 0.2,
      vehicleProfile: 'modern_igbt' as const,
      switchImpact: 0,
      doorsOpen: false,
      weather: 'clear' as const,
      wipersActive: false,
      cameraView: 'cab' as const,
    };

    const straight = computeAudioMix({ ...base, speedKmh: 45, curvature: 0.002 });
    const slowSharp = computeAudioMix({ ...base, speedKmh: 10, curvature: 0.045 });
    const fastSharp = computeAudioMix({ ...base, speedKmh: 30, curvature: 0.045 });

    expect(straight.squealGain).toBe(0);
    expect(slowSharp.squealGain).toBe(0);
    expect(fastSharp.squealGain).toBeGreaterThan(0.05);
    expect(fastSharp.squealGain).toBeLessThanOrEqual(0.15);
  });

  it('applies dynamic low-pass filtering for closed cab, open doors, and exterior camera', () => {
    const base = {
      speedKmh: 25,
      throttleBrake: 0.1,
      vehicleProfile: 'modern_igbt' as const,
      curvature: 0,
      switchImpact: 0,
      weather: 'rain' as const,
      wipersActive: true,
    };

    const cabClosed = computeAudioMix({ ...base, doorsOpen: false, cameraView: 'cab' });
    const cabDoorsOpen = computeAudioMix({ ...base, doorsOpen: true, cameraView: 'cab' });
    const ext = computeAudioMix({ ...base, doorsOpen: false, cameraView: 'external' });
    const free = computeAudioMix({ ...base, doorsOpen: false, cameraView: 'free' });

    expect(cabClosed.environmentLowpassHz).toBe(AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ);
    expect(cabClosed.environmentLowpassHz).toBeGreaterThanOrEqual(1100);
    expect(cabClosed.environmentLowpassHz).toBeLessThanOrEqual(1600);
    expect(cabDoorsOpen.environmentLowpassHz).toBe(AUDIO_ENV_LOWPASS_CAB_DOORS_OPEN_HZ);
    expect(cabDoorsOpen.environmentLowpassHz).toBeGreaterThanOrEqual(5000);
    expect(ext.environmentLowpassHz).toBe(AUDIO_ENV_LOWPASS_EXTERIOR_HZ);
    expect(free.environmentLowpassHz).toBe(AUDIO_ENV_LOWPASS_EXTERIOR_HZ);
    expect(cabClosed.rainGlassGain).toBeGreaterThan(ext.rainGlassGain);
    expect(cabClosed.wiperRubGain).toBeGreaterThan(0);
    expect(ext.wiperRubGain).toBe(0);
  });

  it('safely clamps extreme speeds (200 km/h forward and -150 km/h reverse)', () => {
    const fwd200 = computeAudioMix({
      speedKmh: 200,
      throttleBrake: 1,
      vehicleProfile: 'modern_igbt',
      curvature: 0.08,
      switchImpact: 1,
      doorsOpen: false,
      weather: 'rain',
      wipersActive: true,
      cameraView: 'cab',
    });
    const rev150 = computeAudioMix({
      speedKmh: -150,
      throttleBrake: -1,
      vehicleProfile: 'modern_igbt',
      curvature: -0.08,
      switchImpact: 1,
      doorsOpen: false,
      weather: 'rain',
      wipersActive: true,
      cameraView: 'cab',
    });

    for (const mix of [fwd200, rev150]) {
      expect(Number.isFinite(mix.tractionFreq1Hz)).toBe(true);
      expect(mix.tractionFreq3Hz).toBeLessThanOrEqual(2400);
      expect(mix.tractionLowpassHz).toBeLessThanOrEqual(2400);
      expect(mix.squealFreqHz).toBeLessThanOrEqual(3100);
      expect(mix.rollingGain).toBeLessThanOrEqual(0.175);
      expect(mix.switchImpactGain).toBeLessThanOrEqual(0.32);
      expect(mix.windGain).toBeLessThanOrEqual(0.088);
    }
    expect(fwd200.tractionFreq1Hz).toBe(rev150.tractionFreq1Hz);
    expect(fwd200.rollingGain).toBe(rev150.rollingGain);
  });
});

describe('Milestone 28 — Cab 2.0 dynamics, wipers, and display throttle', () => {
  it('computes lever pitch across traction, coast, service brake, and emergency brake', () => {
    expect(computeLeverPitchRad({ controller: 0, notchIndex: 0 })).toBe(0);
    expect(computeLeverPitchRad({ controller: 1, notchIndex: 4 })).toBeGreaterThan(0.45);
    expect(computeLeverPitchRad({ controller: -1, notchIndex: -4 })).toBeLessThan(-0.4);
    expect(
      computeLeverPitchRad({ controller: 0.5, notchIndex: 2, emergencyBrake: true })
    ).toBe(-0.68);
  });

  it('cycles cab wiper modes auto -> on -> off -> auto and honors precipitation in auto mode', () => {
    expect(nextCabWiperMode('auto')).toBe('on');
    expect(nextCabWiperMode('on')).toBe('off');
    expect(nextCabWiperMode('off')).toBe('auto');

    expect(resolveEffectiveWiperMode('auto', 'none')).toBe('off');
    expect(resolveEffectiveWiperMode('auto', 'rain')).toBe('fast');
    expect(resolveEffectiveWiperMode('auto', 'snow')).toBe('interval');
    expect(resolveEffectiveWiperMode('off', 'rain')).toBe('off');
    expect(resolveEffectiveWiperMode('on', 'none')).toBe('fast');

    const clearAuto = createWiperState('auto');
    const clearStep = stepWipers(clearAuto, 0.1, 'none');
    expect(clearStep.isMoving).toBe(false);
    expect(clearStep.angle01).toBe(0);

    const rainAuto = createWiperState('auto');
    let maxAngle = 0;
    let sawDirChange = false;
    for (let i = 0; i < 40; i++) {
      const r = stepWipers(rainAuto, 0.03, 'rain');
      maxAngle = Math.max(maxAngle, r.angle01);
      if (r.directionChanged) sawDirChange = true;
    }
    expect(maxAngle).toBeGreaterThan(0.85);
    expect(sawDirChange).toBe(true);
  });

  it('clamps cab sway safely at extreme speeds and damps back to zero when disabled', () => {
    const state = createCabSwayState();
    for (let i = 0; i < 60; i++) {
      stepCabSway(state, {
        dt: 0.016,
        speedMs: 200 / 3.6,
        accelMs2: 9,
        lateralCurvature: 0.09,
        articulationDiffRad: 0.5,
        inSwitchZone: true,
        switchImpactPulse: 1,
        enabled: true,
      });
      expect(Math.abs(state.pitchRad)).toBeLessThanOrEqual(CAB_SWAY_MAX_PITCH_RAD + 1e-9);
      expect(Math.abs(state.rollRad)).toBeLessThanOrEqual(CAB_SWAY_MAX_ROLL_RAD + 1e-9);
      expect(Math.abs(state.bounceY)).toBeLessThanOrEqual(CAB_SWAY_MAX_BOUNCE_M + 1e-9);
    }

    for (let i = 0; i < 90; i++) {
      stepCabSway(state, {
        dt: 0.016,
        speedMs: -150 / 3.6,
        accelMs2: -8,
        lateralCurvature: -0.09,
        articulationDiffRad: -0.4,
        inSwitchZone: false,
        enabled: false,
      });
    }
    expect(Math.abs(state.pitchRad)).toBeLessThan(0.001);
    expect(Math.abs(state.rollRad)).toBeLessThan(0.001);
    expect(Math.abs(state.bounceY)).toBeLessThan(0.001);
  });

  it('throttles 3D cab display redraws to <= ~4.5 Hz, skips unchanged data, and skips outside cab', () => {
    const throttle = createCabDisplayThrottleState();

    // Outside cab view: never redraw
    expect(shouldRedrawCabDisplay(throttle, 1000, false, 'sig1')).toBe(false);
    expect(throttle.redrawCount).toBe(0);

    // First draw in cab view
    expect(shouldRedrawCabDisplay(throttle, 1000, true, 'sig1')).toBe(true);
    expect(throttle.redrawCount).toBe(1);

    // Too soon (within 220ms) even with changed signature
    expect(shouldRedrawCabDisplay(throttle, 1000 + CAB_DISPLAY_MIN_INTERVAL_MS - 10, true, 'sig2')).toBe(
      false
    );
    expect(throttle.redrawCount).toBe(1);

    // After interval, same signature -> skipped
    expect(shouldRedrawCabDisplay(throttle, 1300, true, 'sig1')).toBe(false);
    expect(throttle.redrawCount).toBe(1);

    // After interval, changed signature -> redraws
    expect(commitCabDisplaySignature(throttle, 1300, 'sig2')).toBe(true);
    expect(throttle.redrawCount).toBe(2);

    // Smooth night backlight factor
    expect(computeCabBacklightFactor(0.05)).toBe(0);
    expect(computeCabBacklightFactor(0.45)).toBeGreaterThan(0);
    expect(computeCabBacklightFactor(0.45)).toBeLessThan(1);
    expect(computeCabBacklightFactor(0.9)).toBe(1);
  });

  it('builds a single shared cab display snapshot so left and center displays match exactly', () => {
    const fwd = buildCabDisplaySnapshot({
      speedKmh: 34.49,
      limitKmh: 50,
      notchIndex: 2,
      controller: 0.5,
      doorsOpen: false,
      magneticBrakeActive: false,
      sandingActive: false,
      sandLevel01: 0.84,
      wiperModeLabel: 'Automaticky',
      upcomingStops: ['Stodolní', 'Náměstí Republiky', 'Karolina', 'Dolní Vítkovice'],
    });
    expect(fwd.displayKmh).toBe(34);
    expect(fwd.isReverse).toBe(false);
    expect(fwd.sandPercent).toBe(84);
    expect(fwd.upcomingStops).toEqual(['Stodolní', 'Náměstí Republiky', 'Karolina']);

    const rev = buildCabDisplaySnapshot({
      speedKmh: -18.7,
      limitKmh: 30,
      notchIndex: -2,
      controller: -0.5,
      doorsOpen: false,
      magneticBrakeActive: false,
      sandingActive: true,
      sandLevel01: 0.42,
      wiperModeLabel: 'Zapnuto',
      upcomingStops: ['Hlavní nádraží'],
    });
    expect(rev.displayKmh).toBe(19);
    expect(rev.isReverse).toBe(true);
  });
});

describe('Milestone 28 — devConsole wipers and cabsway commands', () => {
  it('parses, autocompletes, executes, and resets wipers and cabsway without flagging cheat', async () => {
    expect(parseDevCommand('wipers')).toEqual({ kind: 'wipers', mode: 'query' });
    expect(parseDevCommand('wipers auto')).toEqual({ kind: 'wipers', mode: 'auto' });
    expect(parseDevCommand('wipers on')).toEqual({ kind: 'wipers', mode: 'on' });
    expect(parseDevCommand('wipers off')).toEqual({ kind: 'wipers', mode: 'off' });
    expect(parseDevCommand('wipers invalid').kind).toBe('error');

    expect(parseDevCommand('cabsway')).toEqual({ kind: 'cabsway', mode: 'toggle' });
    expect(parseDevCommand('cabsway on')).toEqual({ kind: 'cabsway', mode: 'on' });
    expect(parseDevCommand('cabsway off')).toEqual({ kind: 'cabsway', mode: 'off' });
    expect(parseDevCommand('cabsway nope').kind).toBe('error');

    expect(autocompleteDevCommand('wip', [])).toBe('wipers');
    expect(autocompleteDevCommand('wipers ', [])).toBe('wipers auto');
    expect(autocompleteDevCommand('wipers o', [])).toBe('wipers on');
    expect(autocompleteDevCommand('cabsw', [])).toBe('cabsway');
    expect(autocompleteDevCommand('cabsway of', [])).toBe('cabsway off');

    const state = createDefaultCheatState();
    const actions = makeMockDevActions();

    const r1 = await executeDevCommand('wipers on', state, actions);
    expect(r1.ok).toBe(true);
    expect(actions.setWiperMode).toHaveBeenCalledWith('on');

    const r2 = await executeDevCommand('cabsway off', state, actions);
    expect(r2.ok).toBe(true);
    expect(actions.setCabSwayEnabled).toHaveBeenCalledWith(false);
    expect(state.cheatedThisShift).toBe(false);

    const r3 = await executeDevCommand('reset', state, actions);
    expect(r3.ok).toBe(true);
    expect(actions.setWiperMode).toHaveBeenCalledWith('auto');
    expect(actions.setCabSwayEnabled).toHaveBeenCalledWith(true);
  });
});
