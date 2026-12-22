import {
  DpoAnnouncementPlayer,
  type AnnouncementPlayOptions,
} from './announcements.ts';
import {
  AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ,
  computeAudioMix,
  createEmptyAudioMixOutput,
  type AudioCameraView,
  type AudioMixInput,
  type AudioMixOutput,
  type AudioWeatherKind,
  type TramAudioProfile,
} from './audioMixModel.ts';
import { DispatchAudioManager } from './dispatchRadio.ts';

export interface TramAudioUpdateParams {
  readonly dt: number;
  readonly speedMs: number;
  readonly controller: number;
  readonly braking: boolean;
  readonly magneticBrake: boolean;
  readonly inSwitchZone: boolean;
  readonly curveRadiusMeters?: number;
  readonly cameraView?: AudioCameraView;
  readonly doorsOpen?: boolean;
  readonly weather?: AudioWeatherKind;
  readonly wipersActive?: boolean;
  readonly vehicleProfile?: TramAudioProfile;
  readonly switchImpact?: number;
}

export interface AudioTelemetrySnapshot {
  readonly audioProfile: TramAudioProfile;
  readonly muted: boolean;
  readonly unlocked: boolean;
  readonly environmentLowpassHz: number;
  readonly tractionGain: number;
  readonly rollingGain: number;
  readonly squealGain: number;
  readonly rainGlassGain: number;
}

export interface CityAmbientParams {
  readonly doorsOpen: boolean;
  readonly isOnFoot: boolean;
  readonly wetness: number;
  readonly speedMs: number;
}

export interface AnnouncementResult {
  readonly text: string;
  readonly gongPlayed: boolean;
  readonly spoken: boolean;
}

export const DOPPLER_EFFECTIVE_SOUND_SPEED_MS = 180;
export const DOPPLER_RATIO_MIN = 0.84;
export const DOPPLER_RATIO_MAX = 1.18;

const AUDIO_VOLUME_STORAGE_KEY = 'ostrava_tram_volume_v1';
const AUDIO_MUTE_STORAGE_KEY = 'ostrava_tram_muted_v1';

/**
 * Formats the DPO Ostrava stop announcement string.
 */
export function formatNextStopAnnouncement(stopName: string): string {
  const cleaned = stopName.trim();
  return cleaned ? `Příští zastávka: ${cleaned}` : 'Příští zastávka';
}

/**
 * Pure traction inverter frequency & gain calculation for Stadler Tango / thyristor trams.
 */
export function computeTractionFreqHz(
  speedMs: number,
  controller: number
): { readonly freqA: number; readonly freqB: number; readonly gain: number } {
  const absSpeed = Math.abs(speedMs);
  const effort = Math.abs(controller);
  const freqA = 165 + absSpeed * 42 + effort * 55;
  const freqB = freqA * 2.0;
  const activeDrive = absSpeed > 0.15 || effort > 0.05;
  const gain = activeDrive ? Math.min(0.16, 0.02 + effort * 0.1) : 0;
  return { freqA, freqB, gain };
}

/**
 * Pure curve flange squeal gain calculation based on curve radius and speed.
 */
export function computeCurveSquealGain(speedMs: number, curveRadiusMeters: number): number {
  const absSpeed = Math.abs(speedMs);
  if (!Number.isFinite(curveRadiusMeters) || curveRadiusMeters >= 48 || absSpeed < 1.8) {
    return 0;
  }
  const sharpness = Math.max(0, Math.min(1, (48 - curveRadiusMeters) / 28));
  const speedScale = Math.max(0, Math.min(1, (absSpeed - 1.8) / 6.5));
  return Math.min(0.22, sharpness * speedScale * 0.22);
}

/**
 * Computes exact radial velocity (m/s) of a moving sound source relative to a moving listener.
 * Positive values mean the source and listener are approaching; negative values mean receding.
 */
export function computeRadialVelocity(
  sourcePos: { readonly x: number; readonly z: number },
  sourceVel: { readonly x: number; readonly z: number },
  listenerPos: { readonly x: number; readonly z: number },
  listenerVel: { readonly x: number; readonly z: number } = { x: 0, z: 0 }
): number {
  const dx = listenerPos.x - sourcePos.x;
  const dz = listenerPos.z - sourcePos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) {
    return 0;
  }
  const relVx = sourceVel.x - listenerVel.x;
  const relVz = sourceVel.z - listenerVel.z;
  return (relVx * dx + relVz * dz) / (dist + 1e-4);
}

/**
 * Pure acoustic Doppler frequency ratio clamped safely to `[0.84, 1.18]`.
 */
export function computeDopplerRatio(
  radialVelocityMs: number,
  effectiveSoundSpeedMs = DOPPLER_EFFECTIVE_SOUND_SPEED_MS
): number {
  const cEff = Math.max(20, effectiveSoundSpeedMs);
  const clampedRadial = Math.max(-cEff * 0.45, Math.min(cEff * 0.45, radialVelocityMs));
  const raw = cEff / Math.max(1, cEff - clampedRadial);
  return Math.max(DOPPLER_RATIO_MIN, Math.min(DOPPLER_RATIO_MAX, raw));
}

/**
 * Pure acoustic Doppler frequency shift for approaching/receding IZS emergency sirens.
 */
export function computeDopplerFrequencyHz(baseFreqHz: number, radialVelocityMs: number): number {
  return baseFreqHz * computeDopplerRatio(radialVelocityMs);
}

interface GlobalAudioLike {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
  localStorage?: Storage;
  speechSynthesis?: SpeechSynthesis;
  SpeechSynthesisUtterance?: typeof SpeechSynthesisUtterance;
  setTimeout?: typeof setTimeout;
  clearTimeout?: typeof clearTimeout;
}

function getGlobalEnv(): GlobalAudioLike {
  return globalThis as unknown as GlobalAudioLike;
}

/**
 * Pure Web Audio API procedural sound synthesizer & DPO Ostrava stop announcement engine.
 * Safe in headless/Node environments (uses feature detection on `globalThis`, zero DOM imports).
 */
export class TramAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private exteriorBus: GainNode | null = null;
  private environmentLowpass: BiquadFilterNode | null = null;
  private masterVolume = 0.8;
  private muted = false;
  private audioProfile: TramAudioProfile = 'modern_igbt';
  private tractionOscA: OscillatorNode | null = null;
  private tractionOscB: OscillatorNode | null = null;
  private tractionOscC: OscillatorNode | null = null;
  private tractionBaseGainNode: GainNode | null = null;
  private tractionHarmonicGainNode: GainNode | null = null;
  private tractionGearNoiseGainNode: GainNode | null = null;
  private tractionGearNoiseFilter: BiquadFilterNode | null = null;
  private tractionBandpass: BiquadFilterNode | null = null;
  private tractionLowpass: BiquadFilterNode | null = null;
  private tractionPulseLfo: OscillatorNode | null = null;
  private tractionPulseDepth: GainNode | null = null;
  private tractionGain: GainNode | null = null;
  private lastTractionGainTarget = 0;
  private rumbleFilter: BiquadFilterNode | null = null;
  private rumbleGain: GainNode | null = null;
  private squealOsc: OscillatorNode | null = null;
  private squealNoiseFilter: BiquadFilterNode | null = null;
  private squealLfo: OscillatorNode | null = null;
  private squealGain: GainNode | null = null;
  private rainGlassGain: GainNode | null = null;
  private sandGain: GainNode | null = null;
  private magScrapeGain: GainNode | null = null;
  private magScrapeFilter: BiquadFilterNode | null = null;
  private magScrapeLfo: OscillatorNode | null = null;
  private sandGainTarget = 0;
  private magScrapeGainTarget = 0;
  private slipOsc: OscillatorNode | null = null;
  private slipGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private cityTrafficGain: GainNode | null = null;
  private cityWindGain: GainNode | null = null;
  private cityRainGain: GainNode | null = null;
  private readonly announcementPlayer = new DpoAnnouncementPlayer();
  private readonly dispatchRadio: DispatchAudioManager;
  private noiseBuffer: AudioBuffer | null = null;
  private wheelDistAccum = 0;
  private prevInSwitchZone = false;
  private lastEnvironmentLowpassHz = AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ;
  private vehiclePitchMultiplier = 1.0;
  private readonly mixInputScratch: AudioMixInput = {
    speedKmh: 0,
    throttleBrake: 0,
    vehicleProfile: 'modern_igbt',
    curvature: 0,
    switchImpact: 0,
    doorsOpen: false,
    weather: 'clear',
    wipersActive: false,
    cameraView: 'cab',
  };
  private readonly lastMix: AudioMixOutput = createEmptyAudioMixOutput();
  private lastAnnouncedStopKey = '';
  private speechTimerId: ReturnType<typeof setTimeout> | null = null;
  private announcementBusyUntilMs = 0;
  private pendingStopAnnouncement: {
    readonly stopName: string;
    readonly options: AnnouncementPlayOptions;
  } | null = null;
  private disposed = false;

  constructor() {
    this.dispatchRadio = new DispatchAudioManager({
      isAnnouncementBusy: () => this.isAnnouncementActive(),
      getAudioTarget: () =>
        this.ctx && this.masterGain ? { ctx: this.ctx, master: this.masterGain } : null,
    });
    const env = getGlobalEnv();
    try {
      const stored = env.localStorage?.getItem(AUDIO_VOLUME_STORAGE_KEY);
      if (stored !== null && stored !== undefined) {
        const parsed = Number(stored);
        if (Number.isFinite(parsed)) {
          this.masterVolume = Math.max(0, Math.min(1, parsed));
        }
      }
      const storedMute = env.localStorage?.getItem(AUDIO_MUTE_STORAGE_KEY);
      if (storedMute === '1') {
        this.muted = true;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  setVehiclePitchMultiplier(multiplier: number): void {
    this.vehiclePitchMultiplier = Math.max(0.5, Math.min(1.4, multiplier));
  }

  setTramAudioProfile(profile: TramAudioProfile): void {
    if (this.audioProfile === profile) return;
    this.audioProfile = profile;
    this.applyTractionWaveforms();
  }

  getTramAudioProfile(): TramAudioProfile {
    return this.audioProfile;
  }

  getAudioTelemetry(): AudioTelemetrySnapshot {
    return {
      audioProfile: this.audioProfile,
      muted: this.muted,
      unlocked: this.isUnlocked(),
      environmentLowpassHz: Math.round(this.lastEnvironmentLowpassHz),
      tractionGain: Math.round(this.lastMix.tractionGain * 1000) / 1000,
      rollingGain: Math.round(this.lastMix.rollingGain * 1000) / 1000,
      squealGain: Math.round(this.lastMix.squealGain * 1000) / 1000,
      rainGlassGain: Math.round(this.lastMix.rainGlassGain * 1000) / 1000,
    };
  }

  private applyTractionWaveforms(): void {
    if (!this.tractionOscA || !this.tractionOscB || !this.tractionOscC) return;
    try {
      // Rounded waveforms only (no harsh sawtooth/square synthesizer buzz)
      this.tractionOscA.type = 'triangle';
      this.tractionOscB.type = 'sine';
      this.tractionOscC.type = 'sine';
    } catch {
      // Ignore oscillator waveform errors on restricted implementations
    }
  }

  setMasterVolume(volume01: number): void {
    const clamped = Math.max(0, Math.min(1, volume01));
    this.masterVolume = clamped;
    this.syncMasterGain();
    try {
      getGlobalEnv().localStorage?.setItem(AUDIO_VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage access errors
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncMasterGain();
    if (muted) {
      this.cancelPendingSpeech();
      this.dispatchRadio.stopActive();
    }
    try {
      getGlobalEnv().localStorage?.setItem(AUDIO_MUTE_STORAGE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage access errors
    }
  }

  getDispatchRadio(): DispatchAudioManager {
    return this.dispatchRadio;
  }

  async preloadManifests(): Promise<void> {
    await Promise.allSettled([
      this.announcementPlayer.ensureManifest(),
      this.dispatchRadio.ensureManifest(),
    ]);
  }

  isAnnouncementActive(): boolean {
    if (this.announcementPlayer.isPlaying(this.ctx)) {
      return true;
    }
    if (Date.now() < this.announcementBusyUntilMs) {
      return true;
    }
    try {
      if (getGlobalEnv().speechSynthesis?.speaking) {
        return true;
      }
    } catch {
      // Ignore speechSynthesis access errors
    }
    return false;
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private syncMasterGain(): void {
    if (this.masterGain && this.ctx) {
      const target = this.muted ? 0 : 0.35 * this.masterVolume;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  private cancelPendingSpeech(): void {
    this.announcementPlayer.stopActive();
    this.announcementBusyUntilMs = 0;
    this.pendingStopAnnouncement = null;
    const env = getGlobalEnv();
    if (this.speechTimerId !== null && env.clearTimeout) {
      env.clearTimeout(this.speechTimerId);
      this.speechTimerId = null;
    }
    try {
      env.speechSynthesis?.cancel();
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }

  unlock(): void {
    if (this.disposed) {
      return;
    }
    const env = getGlobalEnv();
    try {
      if (!this.ctx) {
        const AudioCtxCtor = env.AudioContext || env.webkitAudioContext;
        if (!AudioCtxCtor) {
          return;
        }
        const ctx = new AudioCtxCtor();
        this.ctx = ctx;
        void this.announcementPlayer.ensureManifest();
        void this.dispatchRadio.ensureManifest();

        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : 0.35 * this.masterVolume;

        if (typeof ctx.createDynamicsCompressor === 'function') {
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 6;
          comp.attack.value = 0.004;
          comp.release.value = 0.14;
          master.connect(comp);
          comp.connect(ctx.destination);
        } else {
          master.connect(ctx.destination);
        }
        this.masterGain = master;

        const envLowpass = ctx.createBiquadFilter();
        envLowpass.type = 'lowpass';
        envLowpass.frequency.value = AUDIO_ENV_LOWPASS_CAB_CLOSED_HZ;
        envLowpass.Q.value = 0.7;

        const exteriorBus = ctx.createGain();
        exteriorBus.gain.value = 1;
        exteriorBus.connect(envLowpass);
        envLowpass.connect(master);

        this.environmentLowpass = envLowpass;
        this.exteriorBus = exteriorBus;

        this.noiseBuffer = this.createNoiseBuffer(ctx, 1.5);
        this.setupContinuousGraphs(ctx, master, exteriorBus);
      }

      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio errors in restricted/headless environments
    }
  }

  isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private setupContinuousGraphs(ctx: AudioContext, master: GainNode, exteriorBus: GainNode): void {
    // 1. Realistic traction drive (warm low-mid hum + rounded IGBT harmonics + filtered gearbox noise)
    const tractionBandpass = ctx.createBiquadFilter();
    tractionBandpass.type = 'bandpass';
    tractionBandpass.frequency.value = 320;
    tractionBandpass.Q.value = 1.35;

    const tractionLowpass = ctx.createBiquadFilter();
    tractionLowpass.type = 'lowpass';
    tractionLowpass.frequency.value = 1200;
    tractionLowpass.Q.value = 0.7;

    const tractionGain = ctx.createGain();
    tractionGain.gain.value = 0;

    const tractionBaseGainNode = ctx.createGain();
    tractionBaseGainNode.gain.value = 0;

    const tractionHarmonicGainNode = ctx.createGain();
    tractionHarmonicGainNode.gain.value = 0;

    const tractionGearNoiseGainNode = ctx.createGain();
    tractionGearNoiseGainNode.gain.value = 0;

    const oscA = ctx.createOscillator();
    oscA.type = 'triangle';
    oscA.frequency.value = 72;

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 144;

    const oscC = ctx.createOscillator();
    oscC.type = 'sine';
    oscC.frequency.value = 216;

    const oscCGain = ctx.createGain();
    oscCGain.gain.value = 0.36;

    const pulseLfo = ctx.createOscillator();
    pulseLfo.type = 'sine';
    pulseLfo.frequency.value = 18;
    const pulseDepth = ctx.createGain();
    pulseDepth.gain.value = 0;
    pulseLfo.connect(pulseDepth);
    pulseDepth.connect(tractionGain.gain);
    pulseLfo.start();

    oscA.connect(tractionBaseGainNode);
    tractionBaseGainNode.connect(tractionLowpass);

    oscB.connect(tractionBandpass);
    oscC.connect(oscCGain);
    oscCGain.connect(tractionBandpass);
    tractionBandpass.connect(tractionHarmonicGainNode);
    tractionHarmonicGainNode.connect(tractionLowpass);

    if (this.noiseBuffer) {
      const gearNoiseSrc = ctx.createBufferSource();
      gearNoiseSrc.buffer = this.noiseBuffer;
      gearNoiseSrc.loop = true;

      const gearNoiseFilter = ctx.createBiquadFilter();
      gearNoiseFilter.type = 'bandpass';
      gearNoiseFilter.frequency.value = 240;
      gearNoiseFilter.Q.value = 3.0;

      gearNoiseSrc.connect(gearNoiseFilter);
      gearNoiseFilter.connect(tractionGearNoiseGainNode);
      tractionGearNoiseGainNode.connect(tractionLowpass);
      gearNoiseSrc.start();
      this.tractionGearNoiseFilter = gearNoiseFilter;
    }

    // Route through exteriorBus so closed cab low-pass further softens inverter tones naturally
    tractionLowpass.connect(tractionGain);
    tractionGain.connect(exteriorBus);

    oscA.start();
    oscB.start();
    oscC.start();

    this.tractionOscA = oscA;
    this.tractionOscB = oscB;
    this.tractionOscC = oscC;
    this.tractionBaseGainNode = tractionBaseGainNode;
    this.tractionHarmonicGainNode = tractionHarmonicGainNode;
    this.tractionGearNoiseGainNode = tractionGearNoiseGainNode;
    this.tractionBandpass = tractionBandpass;
    this.tractionLowpass = tractionLowpass;
    this.tractionPulseLfo = pulseLfo;
    this.tractionPulseDepth = pulseDepth;
    this.tractionGain = tractionGain;
    this.applyTractionWaveforms();

    // 2. Continuous wheel rolling rumble (routed via dynamic exterior low-pass bus)
    if (this.noiseBuffer) {
      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = this.noiseBuffer;
      rumbleSrc.loop = true;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'bandpass';
      rumbleFilter.frequency.value = 140;
      rumbleFilter.Q.value = 0.85;

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0;

      rumbleSrc.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(exteriorBus);
      rumbleSrc.start();

      this.rumbleFilter = rumbleFilter;
      this.rumbleGain = rumbleGain;
    }

    // 3. Sharp curve flange squeal (muted metallic narrow bandpass noise + gentle sine accent)
    const squealGain = ctx.createGain();
    squealGain.gain.value = 0;

    const squealModGain = ctx.createGain();
    squealModGain.gain.value = 1;
    const squealLfo = ctx.createOscillator();
    squealLfo.type = 'sine';
    squealLfo.frequency.value = 6.5;
    const squealLfoDepth = ctx.createGain();
    squealLfoDepth.gain.value = 0.25;
    squealLfo.connect(squealLfoDepth);
    squealLfoDepth.connect(squealModGain.gain);
    squealLfo.start();

    const squealOsc = ctx.createOscillator();
    squealOsc.type = 'sine';
    squealOsc.frequency.value = 2480;
    const squealOscGain = ctx.createGain();
    squealOscGain.gain.value = 0.18;
    squealOsc.connect(squealOscGain);
    squealOscGain.connect(squealModGain);
    squealOsc.start();

    if (this.noiseBuffer) {
      const squealNoise = ctx.createBufferSource();
      squealNoise.buffer = this.noiseBuffer;
      squealNoise.loop = true;
      const squealFilter = ctx.createBiquadFilter();
      squealFilter.type = 'bandpass';
      squealFilter.frequency.value = 2480;
      squealFilter.Q.value = 14;
      squealNoise.connect(squealFilter);
      squealFilter.connect(squealModGain);
      squealNoise.start();
      this.squealNoiseFilter = squealFilter;
    }

    squealModGain.connect(squealGain);
    squealGain.connect(exteriorBus);

    this.squealOsc = squealOsc;
    this.squealLfo = squealLfo;
    this.squealGain = squealGain;

    // 4. Continuous pneumatic sand spray hiss loop (strictly high-frequency 2.6-6 kHz)
    if (this.noiseBuffer) {
      const sandSrc = ctx.createBufferSource();
      sandSrc.buffer = this.noiseBuffer;
      sandSrc.loop = true;

      const sandFilter = ctx.createBiquadFilter();
      sandFilter.type = 'highpass';
      sandFilter.frequency.value = 2600;

      const sandPeak = ctx.createBiquadFilter();
      sandPeak.type = 'peaking';
      sandPeak.frequency.value = 4200;
      sandPeak.Q.value = 1.4;
      sandPeak.gain.value = 4.5;

      const sandGain = ctx.createGain();
      sandGain.gain.value = 0;

      sandSrc.connect(sandFilter);
      sandFilter.connect(sandPeak);
      sandPeak.connect(sandGain);
      sandGain.connect(exteriorBus);
      sandSrc.start();
      this.sandGain = sandGain;
    }

    // 4b. Continuous electromagnetic rail-brake steel grind/screech (420-1380 Hz modulated resonance)
    if (this.noiseBuffer) {
      const magSrc = ctx.createBufferSource();
      magSrc.buffer = this.noiseBuffer;
      magSrc.loop = true;

      const magFilter = ctx.createBiquadFilter();
      magFilter.type = 'bandpass';
      magFilter.frequency.value = 680;
      magFilter.Q.value = 4.2;

      const magRes = ctx.createBiquadFilter();
      magRes.type = 'peaking';
      magRes.frequency.value = 880;
      magRes.Q.value = 5.0;
      magRes.gain.value = 6.0;

      const magLfo = ctx.createOscillator();
      magLfo.type = 'triangle';
      magLfo.frequency.value = 28;
      const magLfoGain = ctx.createGain();
      magLfoGain.gain.value = 140;
      magLfo.connect(magLfoGain);
      magLfoGain.connect(magFilter.frequency);
      magLfo.start();

      const magGain = ctx.createGain();
      magGain.gain.value = 0;

      magSrc.connect(magFilter);
      magFilter.connect(magRes);
      magRes.connect(magGain);
      magGain.connect(exteriorBus);
      magSrc.start();

      this.magScrapeFilter = magFilter;
      this.magScrapeGain = magGain;
      this.magScrapeLfo = magLfo;
    }

    // 5. Wheel slip chatter oscillator
    const slipOsc = ctx.createOscillator();
    slipOsc.type = 'sawtooth';
    slipOsc.frequency.value = 390;
    const slipFilter = ctx.createBiquadFilter();
    slipFilter.type = 'bandpass';
    slipFilter.frequency.value = 720;
    slipFilter.Q.value = 3.2;
    const slipGain = ctx.createGain();
    slipGain.gain.value = 0;
    slipOsc.connect(slipFilter);
    slipFilter.connect(slipGain);
    slipGain.connect(exteriorBus);
    slipOsc.start();
    this.slipOsc = slipOsc;
    this.slipGain = slipGain;

    // 6. Two-tone IZS siren oscillator (Doppler modulated)
    const sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'triangle';
    sirenOsc.frequency.value = 440;
    const sirenGain = ctx.createGain();
    sirenGain.gain.value = 0;
    sirenOsc.connect(sirenGain);
    sirenGain.connect(exteriorBus);
    sirenOsc.start();
    this.sirenOsc = sirenOsc;
    this.sirenGain = sirenGain;

    // 7. Subtle Ostrava urban ambient bed (distant traffic, breeze, rain) + cab windshield rain
    if (this.noiseBuffer) {
      const trafficSrc = ctx.createBufferSource();
      trafficSrc.buffer = this.noiseBuffer;
      trafficSrc.loop = true;
      const trafficFilter = ctx.createBiquadFilter();
      trafficFilter.type = 'lowpass';
      trafficFilter.frequency.value = 240;
      const trafficGain = ctx.createGain();
      trafficGain.gain.value = 0;
      trafficSrc.connect(trafficFilter);
      trafficFilter.connect(trafficGain);
      trafficGain.connect(exteriorBus);
      trafficSrc.start();
      this.cityTrafficGain = trafficGain;

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 520;
      windFilter.Q.value = 0.85;
      const windGain = ctx.createGain();
      windGain.gain.value = 0;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(exteriorBus);
      windSrc.start();
      this.cityWindGain = windGain;

      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.noiseBuffer;
      rainSrc.loop = true;
      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'highpass';
      rainFilter.frequency.value = 2400;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(exteriorBus);
      rainSrc.start();
      this.cityRainGain = rainGain;

      const rainGlassSrc = ctx.createBufferSource();
      rainGlassSrc.buffer = this.noiseBuffer;
      rainGlassSrc.loop = true;
      const rainGlassFilter = ctx.createBiquadFilter();
      rainGlassFilter.type = 'bandpass';
      rainGlassFilter.frequency.value = 1750;
      rainGlassFilter.Q.value = 0.75;
      const rainGlassGain = ctx.createGain();
      rainGlassGain.gain.value = 0;
      rainGlassSrc.connect(rainGlassFilter);
      rainGlassFilter.connect(rainGlassGain);
      rainGlassGain.connect(master);
      rainGlassSrc.start();
      this.rainGlassGain = rainGlassGain;
    }
  }

  /**
   * Classic Czech two-tone metallic tram bell (`Space` / `H`).
   */
  playBell(): void {
    if (this.disposed || this.muted) {
      return;
    }
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const strikeOffsets = [0, 0.16];
      const partials = [
        { freq: 1046, amp: 0.42, decay: 0.72 },
        { freq: 1568, amp: 0.34, decay: 0.58 },
        { freq: 2793, amp: 0.22, decay: 0.36 },
        { freq: 3840, amp: 0.12, decay: 0.22 },
      ];

      for (const offset of strikeOffsets) {
        const t0 = now + offset;
        for (const p of partials) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(p.amp, t0 + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.decay);
          osc.connect(gain);
          gain.connect(master);
          osc.start(t0);
          osc.stop(t0 + p.decay + 0.03);
        }
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Distant softer reply chime from an oncoming AI DPO tram returning the driver's greeting.
   */
  playAiTramReplyBell(): void {
    if (this.disposed || this.muted) {
      return;
    }
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) {
      return;
    }

    try {
      const now = ctx.currentTime;
      for (const offset of [0, 0.13]) {
        const t0 = now + offset;
        for (const p of [
          { freq: 1175, amp: 0.22, decay: 0.45 },
          { freq: 1760, amp: 0.16, decay: 0.34 },
        ]) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(p.amp, t0 + 0.006);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.decay);
          osc.connect(gain);
          gain.connect(master);
          osc.start(t0);
          osc.stop(t0 + p.decay + 0.02);
        }
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Crisp brief electric arc crackle when the pantograph sparks in rain or snow.
   */
  playPantographSpark(): void {
    if (this.disposed || this.muted) {
      return;
    }
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || !this.noiseBuffer) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(4200, now);
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(now);
      src.stop(now + 0.11);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Heavy metallic thud + crunch when a collision occurs.
   */
  playCollisionImpact(): void {
    if (this.disposed || this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    try {
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(115, now);
      thud.frequency.exponentialRampToValueAtTime(32, now + 0.35);
      thudGain.gain.setValueAtTime(0.65, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      thud.connect(thudGain);
      thudGain.connect(master);
      thud.start(now);
      thud.stop(now + 0.4);

      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1400, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.5, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        src.connect(filt);
        filt.connect(nGain);
        nGain.connect(master);
        src.start(now);
        src.stop(now + 0.46);
      }
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Deep electromagnetic thump/slam + crisp metallic rail-clamp click on magnetic track brake activation.
   */
  playMagneticBrakeClamp(): void {
    if (this.disposed || this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    try {
      const now = ctx.currentTime;
      // Low-frequency electromagnet slam onto rail head (115 Hz -> 62 Hz)
      const thumpOsc = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thumpOsc.type = 'triangle';
      thumpOsc.frequency.setValueAtTime(115, now);
      thumpOsc.frequency.exponentialRampToValueAtTime(62, now + 0.14);
      thumpGain.gain.setValueAtTime(0.42, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.17);
      thumpOsc.connect(thumpGain);
      thumpGain.connect(master);
      thumpOsc.start(now);
      thumpOsc.stop(now + 0.18);

      // Sharp metallic rail-shoe impact click (~900 Hz)
      const clickOsc = ctx.createOscillator();
      const clickFilter = ctx.createBiquadFilter();
      const clickGain = ctx.createGain();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(900, now);
      clickOsc.frequency.exponentialRampToValueAtTime(480, now + 0.07);
      clickFilter.type = 'bandpass';
      clickFilter.frequency.value = 920;
      clickFilter.Q.value = 2.4;
      clickGain.gain.setValueAtTime(0.24, now);
      clickGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.085);
      clickOsc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(master);
      clickOsc.start(now);
      clickOsc.stop(now + 0.09);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Crisp cab relay click-clack synchronized with tram turn indicators.
   */
  playBlinkerTick(highEdge = true): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== 'running') return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(highEdge ? 1480 : 1120, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.025);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch {
      // Ignore Web Audio errors
    }
  }

  setSandHissActive(active: boolean, reducedBackground = false): void {
    const target = !this.muted && active ? (reducedBackground ? 0.045 : 0.18) : 0;
    this.sandGainTarget = target;
    if (!this.ctx || !this.sandGain || this.ctx.state !== 'running') return;
    try {
      this.sandGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    } catch {
      // Ignore Web Audio errors
    }
  }

  setMagneticBrakeScrape(active: boolean, speedMs: number): void {
    const absSpeed = Math.abs(speedMs);
    const activeScraping = !this.muted && active && absSpeed > 0.15;
    const target = activeScraping ? Math.min(0.34, 0.14 + absSpeed * 0.018) : 0;
    this.magScrapeGainTarget = target;
    if (!this.ctx || !this.magScrapeGain || !this.magScrapeFilter || this.ctx.state !== 'running') {
      return;
    }
    try {
      const now = this.ctx.currentTime;
      if (activeScraping) {
        const centerHz = Math.min(1380, 420 + absSpeed * 65);
        this.magScrapeFilter.frequency.setTargetAtTime(centerHz, now, 0.04);
      }
      this.magScrapeGain.gain.setTargetAtTime(target, now, 0.04);
    } catch {
      // Ignore Web Audio errors
    }
  }

  getAudioChannelDebugState(): {
    sandHighpassHz: number;
    magBandpassMinHz: number;
    magBandpassMaxHz: number;
    sandGainTarget: number;
    magScrapeGainTarget: number;
  } {
    return {
      sandHighpassHz: 2600,
      magBandpassMinHz: 420,
      magBandpassMaxHz: 1380,
      sandGainTarget: this.sandGainTarget,
      magScrapeGainTarget: this.magScrapeGainTarget,
    };
  }

  setWheelSlipActive(active: boolean): void {
    if (!this.ctx || !this.slipGain || !this.slipOsc || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const target = !this.muted && active ? 0.14 : 0;
      if (active) {
        const wobble = 360 + Math.sin(now * 28) * 85;
        this.slipOsc.frequency.setTargetAtTime(wobble, now, 0.03);
      }
      this.slipGain.gain.setTargetAtTime(target, now, 0.04);
    } catch {
      // Ignore Web Audio errors
    }
  }

  updateIzsSiren(
    distanceMeters: number | null,
    radialVelocityMs: number,
    active: boolean,
    sirenStyle: 'ambulance' | 'police' = 'ambulance'
  ): void {
    if (!this.ctx || !this.sirenGain || !this.sirenOsc || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      if (!active || this.muted || distanceMeters === null || distanceMeters > 160) {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      // Authentic Czech two-tone siren (~0.55 s per tone)
      const toneHigh = Math.floor(now / 0.55) % 2 === 1;
      const baseHz =
        sirenStyle === 'police'
          ? toneHigh
            ? 880
            : 660
          : toneHigh
            ? 587.33
            : 440;
      const dopplerHz = computeDopplerFrequencyHz(baseHz, radialVelocityMs);
      const atten = Math.max(0, Math.min(1, 1 - distanceMeters / 160));
      this.sirenOsc.frequency.setTargetAtTime(dopplerHz, now, 0.08);
      this.sirenGain.gain.setTargetAtTime(atten * atten * 0.2, now, 0.08);
    } catch {
      // Ignore Web Audio errors
    }
  }

  updateCityAmbient(params: CityAmbientParams): void {
    if (this.disposed || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      if (this.muted) {
        this.cityTrafficGain?.gain.setTargetAtTime(0, now, 0.12);
        this.cityWindGain?.gain.setTargetAtTime(0, now, 0.12);
        this.cityRainGain?.gain.setTargetAtTime(0, now, 0.12);
        return;
      }
      const exposureMult = params.isOnFoot ? 2.4 : params.doorsOpen ? 1.8 : 0.55;
      const speedWind = Math.min(1.5, Math.abs(params.speedMs) * 0.06);
      const w = Math.max(0, Math.min(1, params.wetness));

      this.cityTrafficGain?.gain.setTargetAtTime(0.018 * exposureMult, now, 0.25);
      this.cityWindGain?.gain.setTargetAtTime((0.008 + speedWind * 0.01) * exposureMult, now, 0.25);
      this.cityRainGain?.gain.setTargetAtTime(w * 0.022 * exposureMult, now, 0.25);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Soft pneumatic/electric sliding door opening sound.
   */
  playDoorOpen(): void {
    if (this.disposed || this.muted) {
      return;
    }
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) {
      return;
    }

    try {
      const now = ctx.currentTime;
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900, now);
        filter.frequency.exponentialRampToValueAtTime(420, now + 0.42);
        filter.Q.setValueAtTime(1.4, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        src.start(now);
        src.stop(now + 0.48);
      }

      const latchOsc = ctx.createOscillator();
      const latchGain = ctx.createGain();
      latchOsc.type = 'triangle';
      latchOsc.frequency.setValueAtTime(320, now);
      latchOsc.frequency.exponentialRampToValueAtTime(120, now + 0.09);
      latchGain.gain.setValueAtTime(0.18, now);
      latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      latchOsc.connect(latchGain);
      latchGain.connect(master);
      latchOsc.start(now);
      latchOsc.stop(now + 0.12);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Intermittent dual-tone buzzer played when passenger doors start closing.
   */
  playDoorWarning(): void {
    if (this.disposed || this.muted) {
      return;
    }
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const pulseStarts = [0, 0.33, 0.66];
      const pulseDur = 0.2;

      for (const startOffset of pulseStarts) {
        const t0 = now + startOffset;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1050, t0);
        filter.Q.setValueAtTime(1.8, t0);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.24, t0 + 0.015);
        gain.gain.setValueAtTime(0.24, t0 + pulseDur - 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + pulseDur);

        const osc1 = ctx.createOscillator();
        osc1.type = 'square';
        osc1.frequency.setValueAtTime(780, t0);

        const osc2 = ctx.createOscillator();
        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(1170, t0);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(master);

        osc1.start(t0);
        osc2.start(t0);
        osc1.stop(t0 + pulseDur + 0.02);
        osc2.stop(t0 + pulseDur + 0.02);
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Plays DPO Ostrava two-tone chime (E5 -> C5) and announces the next stop using
   * natural human Czech .mp3 clips via tram PA EQ, with Web Speech API fallback.
   */
  announceNextStop(
    stopName: string,
    forceOrOptions: boolean | AnnouncementPlayOptions = false
  ): AnnouncementResult {
    const options: AnnouncementPlayOptions =
      typeof forceOrOptions === 'boolean' ? { force: forceOrOptions } : forceOrOptions;
    const force = Boolean(options.force);

    const text = formatNextStopAnnouncement(stopName);
    const key = stopName.trim().toLowerCase();
    if (!key || this.disposed || this.muted) {
      return { text, gongPlayed: false, spoken: false };
    }
    if (!force && key === this.lastAnnouncedStopKey) {
      return { text, gongPlayed: false, spoken: false };
    }
    if (this.dispatchRadio.isAudioPlaying()) {
      this.pendingStopAnnouncement = { stopName, options };
      return { text, gongPlayed: false, spoken: false };
    }
    this.pendingStopAnnouncement = null;
    this.lastAnnouncedStopKey = key;
    this.announcementBusyUntilMs = Date.now() + 4500;

    this.unlock();
    let gongPlayed = false;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (ctx && master) {
      try {
        const now = ctx.currentTime;
        const notes = [
          { freq: 659.25, start: 0, decay: 0.42 }, // E5
          { freq: 523.25, start: 0.24, decay: 0.56 }, // C5
        ];
        for (const n of notes) {
          const t0 = now + n.start;
          for (const harmonic of [1, 2]) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(n.freq * harmonic, t0);
            const amp = harmonic === 1 ? 0.28 : 0.08;
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.linearRampToValueAtTime(amp, t0 + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.decay);
            osc.connect(gain);
            gain.connect(master);
            osc.start(t0);
            osc.stop(t0 + n.decay + 0.03);
          }
        }
        gongPlayed = true;
      } catch {
        // Ignore gong scheduling errors
      }
    }

    const speakFallback = () => {
      const env = getGlobalEnv();
      try {
        const synth = env.speechSynthesis;
        const UtteranceCtor = env.SpeechSynthesisUtterance;
        if (!synth || !UtteranceCtor || this.disposed || this.muted) return;
        synth.cancel();
        const utter = new UtteranceCtor(text);
        utter.lang = 'cs-CZ';
        utter.rate = 0.96;
        utter.pitch = 1.0;
        utter.volume = Math.max(0, Math.min(1, this.masterVolume));
        const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        const czVoice = voices.find((v) => v.lang.toLowerCase().startsWith('cs'));
        if (czVoice) {
          utter.voice = czVoice;
        }
        synth.speak(utter);
      } catch {
        // Safe silent fallback
      }
    };

    if (ctx && master) {
      void this.announcementPlayer.playStopAnnouncement(
        ctx,
        master,
        stopName,
        options,
        0.48,
        speakFallback
      );
      return { text, gongPlayed, spoken: true };
    }

    let spoken = false;
    const env = getGlobalEnv();
    if (env.speechSynthesis && env.SpeechSynthesisUtterance) {
      if (env.setTimeout) {
        if (this.speechTimerId !== null && env.clearTimeout) {
          env.clearTimeout(this.speechTimerId);
        }
        this.speechTimerId = env.setTimeout(speakFallback, 480);
      } else {
        speakFallback();
      }
      spoken = true;
    }

    return { text, gongPlayed, spoken };
  }

  announceDoorsClosing(): void {
    if (this.disposed || this.muted || this.dispatchRadio.isAudioPlaying()) return;
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (ctx && master) {
      this.announcementBusyUntilMs = Math.max(this.announcementBusyUntilMs, Date.now() + 2500);
      void this.announcementPlayer.playPhraseClip(ctx, master, 'doors_closing', 0.05);
    }
  }

  resetAnnouncementHistory(): void {
    this.lastAnnouncedStopKey = '';
  }

  /**
   * Short soft cloth/mop swish sound when cleaning spills or headlights.
   */
  playCleaningSwish(): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || !this.noiseBuffer) return;

    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(1850, now + 0.16);
      filter.Q.setValueAtTime(1.6, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(now);
      src.stop(now + 0.24);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Metallic clank when throwing a frozen tram switch manually with a switch iron.
   */
  playSwitchClank(): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * Subtle mechanical cab switch click (switch throw, sander, wipers, cruise, reverser).
   */
  playCabSwitchClick(pitchHz = 1150): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(Math.max(300, Math.min(2600, pitchHz)), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(180, pitchHz * 0.45), now + 0.018);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.028);

      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(Math.max(900, Math.min(3400, pitchHz * 1.6)), now);
        filt.Q.setValueAtTime(3.0, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.linearRampToValueAtTime(0.055, now + 0.0015);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
        src.connect(filt);
        filt.connect(nGain);
        nGain.connect(master);
        src.start(now);
        src.stop(now + 0.022);
      }
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Soft rubber blade swish when windshield wipers reverse direction inside the cab.
   */
  playWiperSwish(direction: 1 | -1, gainScale = 1): void {
    if (this.disposed || this.muted) return;
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master || !this.noiseBuffer || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      const startHz = direction === 1 ? 620 : 880;
      const endHz = direction === 1 ? 940 : 540;
      filt.frequency.setValueAtTime(startHz, now);
      filt.frequency.linearRampToValueAtTime(endHz, now + 0.09);
      filt.Q.setValueAtTime(1.8, now);
      const gain = ctx.createGain();
      const peak = Math.max(0.005, Math.min(0.06, 0.032 * gainScale));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(master);
      src.start(now);
      src.stop(now + 0.11);
    } catch {
      // Ignore Web Audio errors
    }
  }

  private triggerWheelClack(metallicSwitch: boolean, speedMs: number, impactScale = 1): void {
    const ctx = this.ctx;
    const target = this.exteriorBus ?? this.masterGain;
    if (!ctx || !target) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const absSpeed = Math.abs(speedMs);
      const intensity = Math.min(1, Math.max(0.18, absSpeed / 14)) * Math.max(0.4, Math.min(1.25, impactScale));
      const spacing = Math.max(0.65, Math.min(1.35, 10 / Math.max(5, absSpeed)));
      // Double-axle "ta-dam" rhythmic bogie pass on switches, softer joint pair on rails
      const offsets = metallicSwitch
        ? [0, 0.085 * spacing, 0.24 * spacing, 0.325 * spacing]
        : [0, 0.11 * spacing];

      for (let i = 0; i < offsets.length; i++) {
        const t0 = now + offsets[i];
        const accent = metallicSwitch ? (i % 2 === 0 ? 1.0 : 0.78) : i === 0 ? 0.9 : 0.72;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = metallicSwitch ? 'triangle' : 'sine';
        const baseFreq = metallicSwitch ? 205 : 108;
        osc.frequency.setValueAtTime(baseFreq, t0);
        osc.frequency.exponentialRampToValueAtTime(48, t0 + 0.06);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime((metallicSwitch ? 0.28 : 0.18) * intensity * accent, t0 + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);

        osc.connect(gain);
        gain.connect(target);
        osc.start(t0);
        osc.stop(t0 + 0.09);

        if (metallicSwitch && this.noiseBuffer) {
          const nSrc = ctx.createBufferSource();
          nSrc.buffer = this.noiseBuffer;
          const nFilter = ctx.createBiquadFilter();
          nFilter.type = 'bandpass';
          nFilter.frequency.setValueAtTime(1450, t0);
          nFilter.Q.setValueAtTime(2.5, t0);
          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.0001, t0);
          nGain.gain.linearRampToValueAtTime(0.15 * intensity * accent, t0 + 0.004);
          nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
          nSrc.connect(nFilter);
          nFilter.connect(nGain);
          nGain.connect(target);
          nSrc.start(t0);
          nSrc.stop(t0 + 0.07);
        }
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  update(params: TramAudioUpdateParams): void {
    if (this.disposed) {
      return;
    }
    this.dispatchRadio.update(Date.now() / 1000);
    if (this.pendingStopAnnouncement && !this.dispatchRadio.isAudioPlaying()) {
      const pending = this.pendingStopAnnouncement;
      this.pendingStopAnnouncement = null;
      this.announceNextStop(pending.stopName, pending.options);
    }

    const activeProfile = params.vehicleProfile ?? this.audioProfile;
    if (activeProfile !== this.audioProfile) {
      this.setTramAudioProfile(activeProfile);
    }

    const r = params.curveRadiusMeters ?? Infinity;
    const enteringSwitch = params.inSwitchZone && !this.prevInSwitchZone;
    this.prevInSwitchZone = params.inSwitchZone;

    // Zero-allocation audio mix computation (also updates telemetry even before audio unlock)
    const mi = this.mixInputScratch;
    mi.speedKmh = params.speedMs * 3.6;
    mi.throttleBrake = params.controller;
    mi.vehicleProfile = activeProfile;
    mi.curvature = Number.isFinite(r) && Math.abs(r) > 1 ? 1 / r : 0;
    mi.switchImpact = params.switchImpact ?? (enteringSwitch ? 1 : 0);
    mi.doorsOpen = Boolean(params.doorsOpen);
    mi.weather = params.weather ?? 'clear';
    mi.wipersActive = Boolean(params.wipersActive);
    mi.cameraView = params.cameraView ?? 'cab';
    const mix = computeAudioMix(mi, this.lastMix);
    this.lastEnvironmentLowpassHz = mix.environmentLowpassHz;

    if (!this.ctx || this.ctx.state !== 'running') {
      return;
    }

    try {
      const now = this.ctx.currentTime;
      const absSpeed = Math.abs(params.speedMs);

      // 1. Dynamic interior/exterior low-pass filter
      if (this.environmentLowpass) {
        this.environmentLowpass.frequency.setTargetAtTime(mix.environmentLowpassHz, now, 0.14);
      }

      // 2. Realistic traction drive (warm low-mid hum + rounded IGBT harmonics + filtered gearbox noise)
      if (this.tractionOscA && this.tractionOscB && this.tractionOscC && this.tractionGain) {
        const pitchScale = activeProfile === 'classic_t3' ? 1.0 : this.vehiclePitchMultiplier;
        this.tractionOscA.frequency.setTargetAtTime(
          Math.min(480, mix.tractionFreq1Hz * pitchScale),
          now,
          0.09
        );
        this.tractionOscB.frequency.setTargetAtTime(
          Math.min(1500, mix.tractionFreq2Hz * pitchScale),
          now,
          0.09
        );
        this.tractionOscC.frequency.setTargetAtTime(
          Math.min(2200, mix.tractionFreq3Hz * pitchScale),
          now,
          0.09
        );
        if (this.tractionBandpass) {
          this.tractionBandpass.frequency.setTargetAtTime(mix.tractionBandpassHz, now, 0.1);
        }
        if (this.tractionLowpass) {
          this.tractionLowpass.frequency.setTargetAtTime(mix.tractionLowpassHz, now, 0.12);
        }
        if (this.tractionGearNoiseFilter) {
          const gearHz = Math.min(420, 160 + Math.min(95, absSpeed * 3.6) * 2.8);
          this.tractionGearNoiseFilter.frequency.setTargetAtTime(gearHz, now, 0.1);
        }

        const isActive = !this.muted && mix.tractionGain > 0;
        const targetGain = isActive ? Math.min(0.115, mix.tractionGain) : 0;
        const isRising = targetGain > this.lastTractionGainTarget;
        // Soft natural attack (~180 ms) and smooth coast release (~240 ms)
        const tau = isRising ? 0.18 : 0.24;
        this.lastTractionGainTarget = targetGain;

        this.tractionGain.gain.setTargetAtTime(isActive ? 1.0 : 0.0, now, tau);
        if (this.tractionBaseGainNode) {
          this.tractionBaseGainNode.gain.setTargetAtTime(
            isActive ? mix.tractionBaseGain : 0,
            now,
            tau
          );
        }
        if (this.tractionHarmonicGainNode) {
          this.tractionHarmonicGainNode.gain.setTargetAtTime(
            isActive ? mix.tractionHarmonicGain : 0,
            now,
            tau
          );
        }
        if (this.tractionGearNoiseGainNode) {
          this.tractionGearNoiseGainNode.gain.setTargetAtTime(
            isActive ? mix.tractionGearNoiseGain : 0,
            now,
            tau
          );
        }

        if (this.tractionPulseLfo && this.tractionPulseDepth) {
          const pulseDepth =
            isActive && mix.tractionPulseHz > 0 && targetGain > 0.005 ? 0.16 : 0;
          this.tractionPulseLfo.frequency.setTargetAtTime(
            Math.max(12, mix.tractionPulseHz || 16),
            now,
            0.09
          );
          this.tractionPulseDepth.gain.setTargetAtTime(pulseDepth, now, 0.12);
        }
      }

      // 3. Rolling noise floor + speed-linked filter
      if (this.rumbleGain) {
        this.rumbleGain.gain.setTargetAtTime(this.muted ? 0 : mix.rollingGain, now, 0.08);
      }
      if (this.rumbleFilter) {
        this.rumbleFilter.frequency.setTargetAtTime(mix.rollingFilterHz, now, 0.08);
      }

      // 4. Muted curve flange squeal (only sharp curves > 12 km/h)
      if (this.squealGain) {
        this.squealGain.gain.setTargetAtTime(this.muted ? 0 : mix.squealGain, now, 0.1);
      }
      if (this.squealOsc) {
        this.squealOsc.frequency.setTargetAtTime(mix.squealFreqHz, now, 0.08);
      }
      if (this.squealNoiseFilter) {
        this.squealNoiseFilter.frequency.setTargetAtTime(mix.squealFreqHz, now, 0.08);
      }

      // 5. Windshield rain layer
      if (this.rainGlassGain) {
        this.rainGlassGain.gain.setTargetAtTime(this.muted ? 0 : mix.rainGlassGain, now, 0.18);
      }

      // 6. Magnetic rail-brake scrape modulated by speed (stops when stationary)
      this.setMagneticBrakeScrape(params.magneticBrake, params.speedMs);

      // 7. Rail joint & double-axle switch clacking
      if (enteringSwitch && absSpeed > 0.6 && !this.muted) {
        this.triggerWheelClack(true, absSpeed, 1.05);
        this.wheelDistAccum = 0;
      } else if (absSpeed > 0.35 && params.dt > 0 && !this.muted) {
        this.wheelDistAccum += Math.min(30, absSpeed) * Math.min(0.1, params.dt);
        const intervalMeters = params.inSwitchZone ? 4.2 : 11.2;
        if (this.wheelDistAccum >= intervalMeters) {
          this.wheelDistAccum %= intervalMeters;
          this.triggerWheelClack(params.inSwitchZone, absSpeed, 1.0);
        }
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  dispose(): void {
    this.disposed = true;
    this.cancelPendingSpeech();
    this.announcementPlayer.dispose();
    this.dispatchRadio.dispose();
    try {
      this.tractionOscA?.stop();
      this.tractionOscB?.stop();
      this.tractionOscC?.stop();
      this.tractionPulseLfo?.stop();
      this.squealOsc?.stop();
      this.squealLfo?.stop();
      this.magScrapeLfo?.stop();
      this.slipOsc?.stop();
      this.sirenOsc?.stop();
      if (this.ctx) {
        void this.ctx.close().catch(() => {});
      }
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
  }
}
