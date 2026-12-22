import type { TramModelId } from './dispecer/types.ts';

export type TramAudioProfile = 'modern_igbt' | 'classic_t3';
export type AudioWeatherKind = 'clear' | 'rain' | 'snow';
export type AudioCameraView = 'cab' | 'external' | 'free';

export interface AudioMixInput {
  speedKmh: number;
  throttleBrake: number;
  vehicleProfile: TramAudioProfile;
  curvature: number;
  switchImpact: number;
  doorsOpen: boolean;
  weather: AudioWeatherKind;
  wipersActive: boolean;
  cameraView: AudioCameraView;
}

export interface AudioMixOutput {
  tractionGain: number;
  tractionBaseGain: number;
  tractionHarmonicGain: number;
  tractionGearNoiseGain: number;
  tractionFreq1Hz: number;
  tractionFreq2Hz: number;
  tractionFreq3Hz: number;
  tractionBandpassHz: number;
  tractionLowpassHz: number;
  tractionPulseHz: number;
  tractionRegenActive: boolean;
  rollingGain: number;
  rollingFilterHz: number;
  squealGain: number;
  squealFreqHz: number;
  switchImpactGain: number;
  rainGlassGain: number;
  wiperRubGain: number;
  windGain: number;
  environmentLowpassHz: number;
}

export const AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ = 1350;
export const AUDIO_ENV_LOWPASS_CAB_DOORS_OPEN_HZ = 5800;
export const AUDIO_ENV_LOWPASS_EXTERIOR_HZ = 7400;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return value < min ? min : value > max ? max : value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function resolveTramAudioProfile(modelId: TramModelId): TramAudioProfile {
  return modelId === 't3_solo' || modelId === 't3_pair' ? 'classic_t3' : 'modern_igbt';
}

export function createEmptyAudioMixOutput(): AudioMixOutput {
  return {
    tractionGain: 0,
    tractionBaseGain: 0,
    tractionHarmonicGain: 0,
    tractionGearNoiseGain: 0,
    tractionFreq1Hz: 68,
    tractionFreq2Hz: 136,
    tractionFreq3Hz: 204,
    tractionBandpassHz: 260,
    tractionLowpassHz: 900,
    tractionPulseHz: 0,
    tractionRegenActive: false,
    rollingGain: 0,
    rollingFilterHz: 95,
    squealGain: 0,
    squealFreqHz: 2250,
    switchImpactGain: 0,
    rainGlassGain: 0,
    wiperRubGain: 0,
    windGain: 0,
    environmentLowpassHz: AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ,
  };
}

/**
 * Pure zero-allocation audio mixing model (no `three`, `AudioContext`, or DOM).
 * Clamps extreme speeds (e.g. dev cheats 200 km/h / -150 km/h) so frequencies stay pleasant and finite.
 */
export function computeAudioMix(input: AudioMixInput, out?: AudioMixOutput): AudioMixOutput {
  const target = out ?? createEmptyAudioMixOutput();

  const absKmh = Math.abs(Number.isFinite(input.speedKmh) ? input.speedKmh : 0);
  const clampedKmh = Math.min(95, absKmh);
  const rawCtrl = clamp(input.throttleBrake, -1, 1);
  const effort = Math.abs(rawCtrl);
  const isBraking = rawCtrl < -0.04;
  const isPowered = effort >= 0.04;

  // 1. Realistic traction drive (soft low-mid start, rounded IGBT singing 10-38 km/h, fade under rolling >40 km/h)
  target.tractionRegenActive = isPowered && isBraking;
  if (!isPowered) {
    target.tractionGain = 0;
    target.tractionBaseGain = 0;
    target.tractionHarmonicGain = 0;
    target.tractionGearNoiseGain = 0;
    target.tractionPulseHz = 0;
    target.tractionFreq1Hz = input.vehicleProfile === 'classic_t3' ? 75 : 68;
    target.tractionFreq2Hz = target.tractionFreq1Hz * 2.0;
    target.tractionFreq3Hz = target.tractionFreq1Hz * 3.0;
    target.tractionBandpassHz = input.vehicleProfile === 'classic_t3' ? 220 : 280;
    target.tractionLowpassHz = input.vehicleProfile === 'classic_t3' ? 460 : 880;
  } else if (input.vehicleProfile === 'classic_t3') {
    const pitchMult = isBraking ? 0.88 : 1.0;
    const gainMult = isBraking ? 0.74 : 1.0;
    const highSpeedFade = 1 - 0.65 * smoothstep(38, 68, clampedKmh);
    const launchBase = clamp(absKmh / 8, 0.35, 1.0);
    const f1 = clamp((75 + clampedKmh * 2.4 + effort * 14) * pitchMult, 72, 235);
    const overall = clamp((0.025 + effort * 0.085) * launchBase * highSpeedFade * gainMult, 0, 0.11);

    target.tractionFreq1Hz = f1;
    target.tractionFreq2Hz = Math.min(480, f1 * 2.0);
    target.tractionFreq3Hz = Math.min(720, f1 * 3.0);
    target.tractionBandpassHz = clamp(210 + clampedKmh * 5.2, 180, 560);
    target.tractionLowpassHz = clamp(460 + clampedKmh * 6.5, 440, 820);
    target.tractionPulseHz = clamp(14 + clampedKmh * 0.55 + effort * 8, 14, 58);
    target.tractionGain = overall;
    target.tractionBaseGain = clamp(overall * 0.82, 0, 0.095);
    target.tractionHarmonicGain = clamp(overall * 0.22 * smoothstep(6, 20, clampedKmh), 0, 0.03);
    target.tractionGearNoiseGain = clamp(overall * 0.28, 0, 0.032);
  } else {
    // Modern IGBT asynchronous drive (Stadler Tango NF2 / VarioLF)
    const pitchMult = isBraking ? 0.86 : 1.0;
    const gainMult = isBraking ? 0.72 : 1.0;
    const launchPresence = clamp(absKmh / 10, 0.25, 1.0);
    // Suppressed harmonics below 10 km/h, smooth peak between 14-32 km/h, fading gently above 38 km/h
    const harmonicRise = smoothstep(5, 16, clampedKmh);
    const harmonicDip = 1 - 0.55 * smoothstep(34, 62, clampedKmh);
    const harmonicEnv = 0.04 + 0.82 * harmonicRise * harmonicDip;
    const highSpeedFade = 1 - 0.72 * smoothstep(36, 65, clampedKmh);

    const f1 = clamp((68 + clampedKmh * 4.1 + effort * 24) * pitchMult, 65, 360);
    const overall = clamp(
      (0.02 + effort * 0.095) * (0.45 + 0.55 * launchPresence) * highSpeedFade * gainMult,
      0,
      0.115
    );

    target.tractionFreq1Hz = f1;
    target.tractionFreq2Hz = Math.min(1450, f1 * 2.0);
    target.tractionFreq3Hz = Math.min(2150, f1 * 3.0);
    target.tractionBandpassHz = clamp(240 + clampedKmh * 16.5, 220, 1450);
    target.tractionLowpassHz = clamp(900 + clampedKmh * 28, 850, 2350);
    target.tractionPulseHz = 0;
    target.tractionGain = overall;
    target.tractionBaseGain = clamp(overall * (0.72 * launchPresence + 0.14), 0, 0.095);
    target.tractionHarmonicGain = clamp(overall * harmonicEnv * 0.68, 0, 0.072);
    target.tractionGearNoiseGain = clamp(overall * 0.30 * (0.65 + 0.35 * launchPresence), 0, 0.032);
  }

  // 2. Bogie rolling noise
  target.rollingGain =
    absKmh > 0.6
      ? clamp(0.008 + Math.pow(Math.min(1, clampedKmh / 68), 1.15) * 0.155, 0, 0.175)
      : 0;
  target.rollingFilterHz = clamp(95 + clampedKmh * 5.2, 95, 580);

  // 3. Curve flange squeal (strictly sharp curves >= 0.020 m^-1 & speed > 12 km/h)
  const absCurv = Math.abs(Number.isFinite(input.curvature) ? input.curvature : 0);
  if (absKmh > 12 && absCurv >= 0.02) {
    const sharpness = clamp((absCurv - 0.02) / 0.03, 0, 1);
    const speedScale = clamp((absKmh - 12) / 26, 0, 1);
    target.squealGain = clamp(sharpness * speedScale * 0.14, 0, 0.15);
    target.squealFreqHz = clamp(2250 + Math.min(650, clampedKmh * 8.5) + sharpness * 180, 2150, 3100);
  } else {
    target.squealGain = 0;
    target.squealFreqHz = 2250;
  }

  // 4. Switch impact clank scaling
  const clampedImpact = clamp(input.switchImpact, 0, 1);
  if (clampedImpact > 0 && absKmh >= 0.5) {
    target.switchImpactGain = clamp(clampedImpact * clamp(absKmh / 38, 0.18, 1) * 0.3, 0, 0.32);
  } else {
    target.switchImpactGain = 0;
  }

  // 5. Cab ambience: rain on windshield, wiper rubber rub, wind rush
  if (input.weather === 'rain') {
    target.rainGlassGain =
      input.cameraView === 'cab' ? (input.doorsOpen ? 0.095 : 0.11) : 0.065;
  } else {
    target.rainGlassGain = 0;
  }

  target.wiperRubGain =
    input.wipersActive && input.cameraView === 'cab'
      ? input.weather === 'clear'
        ? 0.042
        : 0.028
      : 0;

  const isClosedCab = input.cameraView === 'cab' && !input.doorsOpen;
  target.windGain = clamp(
    Math.pow(Math.min(1, clampedKmh / 85), 1.25) * (isClosedCab ? 0.032 : 0.082),
    0,
    0.088
  );

  // 6. Dynamic low-pass filter for interior vs open doors vs exterior camera
  if (input.cameraView === 'cab') {
    target.environmentLowpassHz = input.doorsOpen
      ? AUDIO_ENV_LOWPASS_CAB_DOORS_OPEN_HZ
      : AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ;
  } else {
    target.environmentLowpassHz = AUDIO_ENV_LOWPASS_EXTERIOR_HZ;
  }

  return target;
}
