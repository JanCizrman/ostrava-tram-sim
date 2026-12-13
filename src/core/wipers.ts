export type WiperMode = 'off' | 'interval' | 'fast';

export interface WiperState {
  mode: WiperMode;
  phase01: number;
  dir: 1 | -1;
  pauseSec: number;
}

export interface WiperStepResult {
  readonly angle01: number;
  readonly sweepCompleted: boolean;
}

const INTERVAL_HALF_SWEEP_SEC = 0.6; // full up-and-down cycle = 1.2 s
const INTERVAL_PAUSE_SEC = 2.6;
const FAST_HALF_SWEEP_SEC = 0.375; // full up-and-down cycle = 0.75 s

export function nextWiperMode(mode: WiperMode): WiperMode {
  if (mode === 'off') return 'interval';
  if (mode === 'interval') return 'fast';
  return 'off';
}

export function formatWiperModeLabel(mode: WiperMode): string {
  switch (mode) {
    case 'interval':
      return 'Cyklovač';
    case 'fast':
      return 'Rychle';
    case 'off':
    default:
      return 'Vypnuto';
  }
}

export function createWiperState(mode: WiperMode = 'off'): WiperState {
  return {
    mode,
    phase01: 0,
    dir: 1,
    pauseSec: 0,
  };
}

/**
 * Advances windshield wiper state by `dt` seconds.
 * Mutates `state` in-place to avoid per-frame allocations.
 */
export function stepWipers(state: WiperState, dt: number): WiperStepResult {
  const clampedDt = Math.max(0, Math.min(0.25, dt));
  let sweepCompleted = false;

  if (state.mode === 'off') {
    state.pauseSec = 0;
    if (state.phase01 > 0) {
      state.phase01 = Math.max(0, state.phase01 - clampedDt / INTERVAL_HALF_SWEEP_SEC);
      state.dir = -1;
      if (state.phase01 === 0) {
        state.dir = 1;
        sweepCompleted = true;
      }
    } else {
      state.dir = 1;
    }
    return { angle01: state.phase01, sweepCompleted };
  }

  if (state.mode === 'interval' && state.pauseSec > 0) {
    state.pauseSec = Math.max(0, state.pauseSec - clampedDt);
    return { angle01: state.phase01, sweepCompleted: false };
  }

  const halfPeriod = state.mode === 'fast' ? FAST_HALF_SWEEP_SEC : INTERVAL_HALF_SWEEP_SEC;
  const delta = clampedDt / halfPeriod;

  if (state.dir === 1) {
    state.phase01 += delta;
    if (state.phase01 >= 1) {
      const overshoot = state.phase01 - 1;
      state.phase01 = Math.max(0, 1 - overshoot);
      state.dir = -1;
    }
  } else {
    state.phase01 -= delta;
    if (state.phase01 <= 1e-7) {
      const overshoot = Math.max(0, -state.phase01);
      sweepCompleted = true;
      if (state.mode === 'interval') {
        state.phase01 = 0;
        state.dir = 1;
        state.pauseSec = INTERVAL_PAUSE_SEC;
      } else {
        state.phase01 = Math.min(1, overshoot);
        state.dir = 1;
      }
    }
  }

  return { angle01: state.phase01, sweepCompleted };
}

/**
 * Updates windshield droplet coverage [0..1] based on precipitation and wiper sweeps.
 */
export function stepGlassDrops(
  coverage01: number,
  precipitation: 'none' | 'rain' | 'snow',
  sweepCompleted: boolean,
  dt: number
): number {
  const clampedDt = Math.max(0, Math.min(0.25, dt));
  let next = Math.max(0, Math.min(1, coverage01));

  if (precipitation === 'rain') {
    next += 0.18 * clampedDt;
  } else if (precipitation === 'snow') {
    next += 0.10 * clampedDt;
  } else {
    next -= 0.05 * clampedDt;
  }

  if (sweepCompleted) {
    next *= 0.12;
  }

  return Math.max(0, Math.min(1, next));
}
