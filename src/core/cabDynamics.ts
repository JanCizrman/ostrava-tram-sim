export const CAB_SWAY_MAX_PITCH_RAD = 0.026;
export const CAB_SWAY_MAX_ROLL_RAD = 0.022;
export const CAB_SWAY_MAX_BOUNCE_M = 0.024;
export const CAB_DISPLAY_MIN_INTERVAL_MS = 220;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return value < min ? min : value > max ? max : value;
}

/**
 * Smoothly maps traction/brake controller position to 3D lever pitch angle (rad).
 * Forward/traction = positive pitch, braking = negative pitch, emergency = -0.68 rad.
 */
export function computeLeverPitchRad(params: {
  controller: number;
  notchIndex?: number;
  emergencyBrake?: boolean;
}): number {
  if (params.emergencyBrake) {
    return -0.68;
  }
  const raw =
    params.notchIndex !== undefined
      ? clamp(params.notchIndex / 4, -1, 1)
      : clamp(params.controller, -1, 1);
  if (raw >= 0) {
    return raw * 0.52;
  }
  return raw * 0.5;
}

/**
 * Smooth night backlight factor [0..1] for cab switches, strips and dashboard accents.
 */
export function computeCabBacklightFactor(nightFactor: number): number {
  const n = clamp(nightFactor, 0, 1);
  if (n <= 0.18) return 0;
  if (n >= 0.72) return 1;
  const t = (n - 0.18) / (0.72 - 0.18);
  return t * t * (3 - 2 * t);
}

export interface CabSwayState {
  pitchRad: number;
  rollRad: number;
  bounceY: number;
  railDistMeters: number;
  switchJoltVel: number;
  switchJoltOffset: number;
  wasInSwitchZone: boolean;
}

export interface CabSwayInput {
  readonly dt: number;
  readonly speedMs: number;
  readonly accelMs2: number;
  readonly lateralCurvature: number;
  readonly articulationDiffRad: number;
  readonly inSwitchZone: boolean;
  readonly switchImpactPulse?: number;
  readonly enabled: boolean;
}

export interface CabSwayOutput {
  readonly pitchRad: number;
  readonly rollRad: number;
  readonly bounceY: number;
}

export function createCabSwayState(): CabSwayState {
  return {
    pitchRad: 0,
    rollRad: 0,
    bounceY: 0,
    railDistMeters: 0,
    switchJoltVel: 0,
    switchJoltOffset: 0,
    wasInSwitchZone: false,
  };
}

/**
 * Zero-allocation cab head-bob / sway step.
 * Mutates `state` in place and returns it to avoid 60Hz GC allocations.
 */
export function stepCabSway(state: CabSwayState, input: CabSwayInput): CabSwayOutput {
  const dt = Math.max(0, Math.min(0.1, Number.isFinite(input.dt) ? input.dt : 0));

  if (!input.enabled) {
    const dampOff = Math.min(1, dt * 10);
    state.pitchRad += (0 - state.pitchRad) * dampOff;
    state.rollRad += (0 - state.rollRad) * dampOff;
    state.bounceY += (0 - state.bounceY) * dampOff;
    state.switchJoltVel *= Math.max(0, 1 - dt * 12);
    state.switchJoltOffset *= Math.max(0, 1 - dt * 12);
    state.wasInSwitchZone = input.inSwitchZone;
    return state;
  }

  const absSpeed = Math.abs(Number.isFinite(input.speedMs) ? input.speedMs : 0);
  const clampedAccel = clamp(input.accelMs2, -4.5, 4.5);
  const targetPitch = clamp(
    -clampedAccel * 0.0085,
    -CAB_SWAY_MAX_PITCH_RAD,
    CAB_SWAY_MAX_PITCH_RAD
  );

  const effectiveSpeed = Math.min(22, absSpeed);
  const clampedCurv = clamp(input.lateralCurvature, -0.06, 0.06);
  const latAccel = effectiveSpeed * effectiveSpeed * clampedCurv;
  const artDiff = clamp(input.articulationDiffRad, -0.45, 0.45);
  const targetRoll = clamp(
    latAccel * 0.006 + artDiff * 0.065,
    -CAB_SWAY_MAX_ROLL_RAD,
    CAB_SWAY_MAX_ROLL_RAD
  );

  state.railDistMeters += Math.min(25, absSpeed) * dt;
  const speedScale = Math.min(1, absSpeed / 8);
  const jointPulse =
    absSpeed > 0.5
      ? Math.sin((state.railDistMeters / 11.2) * Math.PI * 2) * 0.0045 * speedScale
      : 0;

  const enteringSwitch = input.inSwitchZone && !state.wasInSwitchZone && absSpeed > 0.6;
  const pulseInput = Math.max(0, Math.min(1, input.switchImpactPulse ?? 0));
  if (enteringSwitch || pulseInput > 0.01) {
    const strength = Math.max(enteringSwitch ? Math.min(1, absSpeed / 10) * 0.85 : 0, pulseInput);
    state.switchJoltVel = clamp(state.switchJoltVel + strength * 0.24, -0.32, 0.32);
  }
  state.wasInSwitchZone = input.inSwitchZone;

  // Damped spring impulse for switch crossing bump
  const springAccel = -140 * state.switchJoltOffset - 16 * state.switchJoltVel;
  state.switchJoltVel += springAccel * dt;
  state.switchJoltOffset = clamp(
    state.switchJoltOffset + state.switchJoltVel * dt,
    -CAB_SWAY_MAX_BOUNCE_M,
    CAB_SWAY_MAX_BOUNCE_M
  );

  const switchContinuous =
    input.inSwitchZone && absSpeed > 0.6
      ? Math.sin(state.railDistMeters * 5.2) * 0.0065 * Math.min(1, absSpeed / 12)
      : 0;

  const targetBounce = clamp(
    jointPulse + switchContinuous + state.switchJoltOffset,
    -CAB_SWAY_MAX_BOUNCE_M,
    CAB_SWAY_MAX_BOUNCE_M
  );

  const damp = Math.min(1, dt * 8.5);
  state.pitchRad = clamp(
    state.pitchRad + (targetPitch - state.pitchRad) * damp,
    -CAB_SWAY_MAX_PITCH_RAD,
    CAB_SWAY_MAX_PITCH_RAD
  );
  state.rollRad = clamp(
    state.rollRad + (targetRoll - state.rollRad) * damp,
    -CAB_SWAY_MAX_ROLL_RAD,
    CAB_SWAY_MAX_ROLL_RAD
  );
  state.bounceY = clamp(
    state.bounceY + (targetBounce - state.bounceY) * damp,
    -CAB_SWAY_MAX_BOUNCE_M,
    CAB_SWAY_MAX_BOUNCE_M
  );

  return state;
}

export interface CabDisplayThrottleState {
  lastDrawMs: number;
  lastSignature: string;
  hasDrawn: boolean;
  redrawCount: number;
}

export function createCabDisplayThrottleState(): CabDisplayThrottleState {
  return {
    lastDrawMs: -Infinity,
    lastSignature: '',
    hasDrawn: false,
    redrawCount: 0,
  };
}

/**
 * First cheap gate (zero string allocations): skip completely outside cab view
 * or before the minimum redraw interval (`220 ms`, max ~4.5 Hz).
 */
export function isCabDisplayIntervalDue(
  state: CabDisplayThrottleState,
  nowMs: number,
  isCabView: boolean,
  force = false
): boolean {
  if (!isCabView && !force) return false;
  if (!force && state.hasDrawn && nowMs - state.lastDrawMs < CAB_DISPLAY_MIN_INTERVAL_MS) {
    return false;
  }
  return true;
}

/**
 * Second gate: only trigger `CanvasTexture` upload when the data signature actually changed.
 */
export function commitCabDisplaySignature(
  state: CabDisplayThrottleState,
  nowMs: number,
  signature: string,
  force = false
): boolean {
  if (!force && state.hasDrawn && signature === state.lastSignature) {
    return false;
  }
  state.lastSignature = signature;
  state.lastDrawMs = nowMs;
  state.hasDrawn = true;
  state.redrawCount += 1;
  return true;
}

export function shouldRedrawCabDisplay(
  state: CabDisplayThrottleState,
  nowMs: number,
  isCabView: boolean,
  signature: string,
  force = false
): boolean {
  if (!isCabDisplayIntervalDue(state, nowMs, isCabView, force)) {
    return false;
  }
  return commitCabDisplaySignature(state, nowMs, signature, force);
}

export interface CabDisplaySnapshot {
  readonly displayKmh: number;
  readonly isReverse: boolean;
  readonly limitKmh: number;
  readonly overspeed: boolean;
  readonly overspeedSeverity: 'none' | 'warning' | 'danger';
  readonly notchIndex: number;
  readonly controllerPct: number;
  readonly doorsOpen: boolean;
  readonly magneticBrakeActive: boolean;
  readonly sandingActive: boolean;
  readonly sandPercent: number;
  readonly wiperModeLabel: string;
  readonly upcomingStops: readonly string[];
}

/**
 * Resolves the single authoritative effective speed limit (km/h) shared between
 * the 2D HUD, overspeed check, and all 3D cab displays.
 */
export function resolveEffectiveSpeedLimitKmh(params: {
  trackSpeedLimitKmh: number;
  slowZoneLimitKmh?: number | null;
  localLimitKmh?: number | null;
}): number {
  let effective = Infinity;
  const candidates = [params.trackSpeedLimitKmh, params.slowZoneLimitKmh, params.localLimitKmh];
  for (let i = 0; i < candidates.length; i++) {
    const val = candidates[i];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0 && val < effective) {
      effective = val;
    }
  }
  return effective < Infinity ? effective : 50;
}

/**
 * Computes a single shared display snapshot so left, center, and right cab displays
 * always render the exact same integer speed (`displayKmh`), effective speed limit,
 * and overspeed state in lockstep with the 2D HUD.
 */
export function buildCabDisplaySnapshot(params: {
  speedKmh: number;
  limitKmh: number;
  slowZoneLimitKmh?: number | null;
  localLimitKmh?: number | null;
  overspeed?: boolean;
  notchIndex: number;
  controller: number;
  doorsOpen: boolean;
  magneticBrakeActive: boolean;
  sandingActive: boolean;
  sandLevel01: number;
  wiperModeLabel: string;
  upcomingStops: readonly string[];
}): CabDisplaySnapshot {
  const safeSpeed = Number.isFinite(params.speedKmh) ? params.speedKmh : 0;
  const effectiveLimit = resolveEffectiveSpeedLimitKmh({
    trackSpeedLimitKmh: params.limitKmh,
    slowZoneLimitKmh: params.slowZoneLimitKmh,
    localLimitKmh: params.localLimitKmh,
  });
  const absSpeed = Math.abs(safeSpeed);
  const overspeed = Boolean(params.overspeed) || absSpeed > effectiveLimit + 1.0;
  const overspeedSeverity: 'none' | 'warning' | 'danger' =
    absSpeed > effectiveLimit + 5.0 ? 'danger' : overspeed ? 'warning' : 'none';
  const safeSand = clamp(params.sandLevel01, 0, 1);
  return {
    displayKmh: Math.round(absSpeed),
    isReverse: safeSpeed < -0.5,
    limitKmh: Math.round(Math.max(0, effectiveLimit)),
    overspeed,
    overspeedSeverity,
    notchIndex: params.notchIndex,
    controllerPct: Math.round(clamp(params.controller, -1, 1) * 100),
    doorsOpen: Boolean(params.doorsOpen),
    magneticBrakeActive: Boolean(params.magneticBrakeActive),
    sandingActive: Boolean(params.sandingActive),
    sandPercent: Math.round(safeSand * 100),
    wiperModeLabel: params.wiperModeLabel,
    upcomingStops: params.upcomingStops.slice(0, 3),
  };
}
