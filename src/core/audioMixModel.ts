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
  tractionFreq1Hz: number;
  tractionFreq2Hz: number;
  tractionFreq3Hz: number;
  tractionBandpassHz: number;
  tractionPulseHz: number;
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

export function resolveTramAudioProfile(modelId: TramModelId): TramAudioProfile {
  return modelId === 't3_solo' || modelId === 't3_pair' ? 'classic_t3' : 'modern_igbt';
}

export function createEmptyAudioMixOutput(): AudioMixOutput {
  return {
    tractionGain: 0,
    tractionFreq1Hz: 150,
    tractionFreq2Hz: 300,
    tractionFreq3Hz: 450,
    tractionBandpassHz: 360,
    tractionPulseHz: 0,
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
  const effort = Math.min(1, Math.abs(clamp(input.throttleBrake, -1, 1)));
  const activeDrive = absKmh > 0.5 || effort > 0.05;

  // 1. Traction drive profile (modern IGBT whine vs classic T3 thyristor/accelerator rumble)
  if (input.vehicleProfile === 'classic_t3') {
    const f1 = clamp(62 + clampedKmh * 3.4 + effort * 24, 58, 410);
    target.tractionFreq1Hz = f1;
    target.tractionFreq2Hz = Math.min(840, f1 * 2.02);
    target.tractionFreq3Hz = Math.min(1260, f1 * 3.04);
    target.tractionBandpassHz = clamp(240 + clampedKmh * 7.5, 220, 1100);
    target.tractionPulseHz = activeDrive ? clamp(16 + clampedKmh * 0.72 + effort * 12, 14, 92) : 0;
    target.tractionGain = activeDrive
      ? clamp(0.02 + effort * 0.11 + Math.min(0.04, clampedKmh * 0.0006), 0, 0.17)
      : 0;
  } else {
    const f1 = clamp(150 + clampedKmh * 10.5 + effort * 65, 140, 1280);
    target.tractionFreq1Hz = f1;
    target.tractionFreq2Hz = Math.min(2300, f1 * 1.98);
    target.tractionFreq3Hz = Math.min(3100, f1 * 2.95);
    target.tractionBandpassHz = clamp(360 + clampedKmh * 18, 320, 2400);
    target.tractionPulseHz = 0;
    target.tractionGain = activeDrive
      ? clamp(0.015 + effort * 0.095 + Math.min(0.045, clampedKmh * 0.0007), 0, 0.16)
      : 0;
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
