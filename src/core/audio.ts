export interface TramAudioUpdateParams {
  readonly dt: number;
  readonly speedMs: number;
  readonly controller: number;
  readonly braking: boolean;
  readonly magneticBrake: boolean;
  readonly inSwitchZone: boolean;
  readonly curveRadiusMeters?: number;
}

export interface AnnouncementResult {
  readonly text: string;
  readonly gongPlayed: boolean;
  readonly spoken: boolean;
}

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
 * Pure acoustic Doppler frequency shift for approaching/receding IZS emergency sirens.
 */
export function computeDopplerFrequencyHz(baseFreqHz: number, radialVelocityMs: number): number {
  const speedOfSound = 343;
  const clampedRadial = Math.max(-55, Math.min(55, radialVelocityMs));
  // Positive radialVelocityMs = approaching -> higher pitch
  return baseFreqHz * (speedOfSound / (speedOfSound - clampedRadial));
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
  private masterVolume = 0.8;
  private muted = false;
  private tractionOscA: OscillatorNode | null = null;
  private tractionOscB: OscillatorNode | null = null;
  private tractionGain: GainNode | null = null;
  private rumbleGain: GainNode | null = null;
  private squealOsc: OscillatorNode | null = null;
  private squealGain: GainNode | null = null;
  private sandGain: GainNode | null = null;
  private slipOsc: OscillatorNode | null = null;
  private slipGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private wheelDistAccum = 0;
  private vehiclePitchMultiplier = 1.0;
  private lastAnnouncedStopKey = '';
  private speechTimerId: ReturnType<typeof setTimeout> | null = null;
  private disposed = false;

  constructor() {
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
    }
    try {
      getGlobalEnv().localStorage?.setItem(AUDIO_MUTE_STORAGE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage access errors
    }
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

        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : 0.35 * this.masterVolume;
        master.connect(ctx.destination);
        this.masterGain = master;

        this.noiseBuffer = this.createNoiseBuffer(ctx, 1.5);
        this.setupContinuousGraphs(ctx, master);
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

  private setupContinuousGraphs(ctx: AudioContext, master: GainNode): void {
    // 1. IGBT traction inverter whine
    const tractionFilter = ctx.createBiquadFilter();
    tractionFilter.type = 'lowpass';
    tractionFilter.frequency.value = 1600;

    const tractionGain = ctx.createGain();
    tractionGain.gain.value = 0;

    const oscA = ctx.createOscillator();
    oscA.type = 'triangle';
    oscA.frequency.value = 180;

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 360;

    const oscBGain = ctx.createGain();
    oscBGain.gain.value = 0.45;

    oscA.connect(tractionFilter);
    oscB.connect(oscBGain);
    oscBGain.connect(tractionFilter);
    tractionFilter.connect(tractionGain);
    tractionGain.connect(master);

    oscA.start();
    oscB.start();

    this.tractionOscA = oscA;
    this.tractionOscB = oscB;
    this.tractionGain = tractionGain;

    // 2. Continuous wheel rolling rumble
    if (this.noiseBuffer) {
      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = this.noiseBuffer;
      rumbleSrc.loop = true;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'bandpass';
      rumbleFilter.frequency.value = 140;
      rumbleFilter.Q.value = 0.9;

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0;

      rumbleSrc.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(master);
      rumbleSrc.start();

      this.rumbleGain = rumbleGain;
    }

    // 3. Sharp curve flange squeal
    const squealFilter = ctx.createBiquadFilter();
    squealFilter.type = 'bandpass';
    squealFilter.frequency.value = 2850;
    squealFilter.Q.value = 6.5;

    const squealGain = ctx.createGain();
    squealGain.gain.value = 0;

    const squealOsc = ctx.createOscillator();
    squealOsc.type = 'sawtooth';
    squealOsc.frequency.value = 2850;

    squealOsc.connect(squealFilter);
    squealFilter.connect(squealGain);
    squealGain.connect(master);
    squealOsc.start();

    this.squealOsc = squealOsc;
    this.squealGain = squealGain;

    // 4. Continuous sand hiss loop
    if (this.noiseBuffer) {
      const sandSrc = ctx.createBufferSource();
      sandSrc.buffer = this.noiseBuffer;
      sandSrc.loop = true;

      const sandFilter = ctx.createBiquadFilter();
      sandFilter.type = 'highpass';
      sandFilter.frequency.value = 1800;

      const sandGain = ctx.createGain();
      sandGain.gain.value = 0;

      sandSrc.connect(sandFilter);
      sandFilter.connect(sandGain);
      sandGain.connect(master);
      sandSrc.start();
      this.sandGain = sandGain;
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
    slipGain.connect(master);
    slipOsc.start();
    this.slipOsc = slipOsc;
    this.slipGain = slipGain;

    // 6. Two-tone IZS siren oscillator (Doppler modulated)
    const sirenOsc = ctx.createOscillator();
    sirenOsc.type = 'triangle';
    sirenOsc.frequency.value = 660;
    const sirenGain = ctx.createGain();
    sirenGain.gain.value = 0;
    sirenOsc.connect(sirenGain);
    sirenGain.connect(master);
    sirenOsc.start();
    this.sirenOsc = sirenOsc;
    this.sirenGain = sirenGain;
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
   * Sharp electromagnetic metallic rail-clamp clank on magnetic track brake activation.
   */
  playMagneticBrakeClamp(): void {
    if (this.disposed || this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    try {
      const now = ctx.currentTime;
      for (const freq of [140, 520, 1280]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.14);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.15);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.16);
      }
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

  setSandHissActive(active: boolean): void {
    if (!this.ctx || !this.sandGain || this.ctx.state !== 'running') return;
    try {
      const target = !this.muted && active ? 0.16 : 0;
      this.sandGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    } catch {
      // Ignore Web Audio errors
    }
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
    active: boolean
  ): void {
    if (!this.ctx || !this.sirenGain || !this.sirenOsc || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      if (!active || this.muted || distanceMeters === null || distanceMeters > 90) {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const baseHz = Math.floor(now * 2.2) % 2 === 0 ? 660 : 880;
      const dopplerHz = computeDopplerFrequencyHz(baseHz, radialVelocityMs);
      const atten = Math.max(0, Math.min(1, 1 - distanceMeters / 90));
      this.sirenOsc.frequency.setTargetAtTime(dopplerHz, now, 0.03);
      this.sirenGain.gain.setTargetAtTime(atten * atten * 0.22, now, 0.06);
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
   * Plays DPO Ostrava two-tone chime (E5 -> C5) and announces the next stop via Czech speechSynthesis.
   */
  announceNextStop(stopName: string, force = false): AnnouncementResult {
    const text = formatNextStopAnnouncement(stopName);
    const key = stopName.trim().toLowerCase();
    if (!key || this.disposed || this.muted) {
      return { text, gongPlayed: false, spoken: false };
    }
    if (!force && key === this.lastAnnouncedStopKey) {
      return { text, gongPlayed: false, spoken: false };
    }
    this.lastAnnouncedStopKey = key;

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

    let spoken = false;
    const env = getGlobalEnv();
    try {
      const synth = env.speechSynthesis;
      const UtteranceCtor = env.SpeechSynthesisUtterance;
      if (synth && UtteranceCtor) {
        const speakFn = () => {
          if (this.disposed || this.muted) return;
          try {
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
            // Safe silent fallback if speech synthesis is blocked or missing
          }
        };

        if (env.setTimeout) {
          if (this.speechTimerId !== null && env.clearTimeout) {
            env.clearTimeout(this.speechTimerId);
          }
          this.speechTimerId = env.setTimeout(speakFn, 480);
        } else {
          speakFn();
        }
        spoken = true;
      }
    } catch {
      // Safe fallback when speechSynthesis is absent
    }

    return { text, gongPlayed, spoken };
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

  private triggerWheelClack(metallicSwitch: boolean, speedMs: number): void {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) {
      return;
    }

    try {
      const now = ctx.currentTime;
      const intensity = Math.min(1, Math.max(0.18, Math.abs(speedMs) / 14));
      const offsets = metallicSwitch ? [0, 0.09, 0.22] : [0, 0.11];

      for (const offset of offsets) {
        const t0 = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = metallicSwitch ? 'triangle' : 'sine';
        const baseFreq = metallicSwitch ? 210 : 108;
        osc.frequency.setValueAtTime(baseFreq, t0);
        osc.frequency.exponentialRampToValueAtTime(48, t0 + 0.06);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime((metallicSwitch ? 0.3 : 0.2) * intensity, t0 + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);

        osc.connect(gain);
        gain.connect(master);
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
          nGain.gain.linearRampToValueAtTime(0.16 * intensity, t0 + 0.004);
          nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
          nSrc.connect(nFilter);
          nFilter.connect(nGain);
          nGain.connect(master);
          nSrc.start(t0);
          nSrc.stop(t0 + 0.07);
        }
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  update(params: TramAudioUpdateParams): void {
    if (this.disposed || !this.ctx || this.ctx.state !== 'running') {
      return;
    }

    try {
      const now = this.ctx.currentTime;
      const absSpeed = Math.abs(params.speedMs);

      // Inverter tone modulated by speed + effort + vehicle profile pitch
      if (this.tractionOscA && this.tractionOscB && this.tractionGain) {
        const tSpec = computeTractionFreqHz(params.speedMs, params.controller);
        this.tractionOscA.frequency.setTargetAtTime(
          tSpec.freqA * this.vehiclePitchMultiplier,
          now,
          0.06
        );
        this.tractionOscB.frequency.setTargetAtTime(
          tSpec.freqB * this.vehiclePitchMultiplier,
          now,
          0.06
        );
        const targetGain =
          tSpec.gain > 0 ? Math.min(0.16, tSpec.gain + (params.braking ? 0.03 : 0)) : 0;
        this.tractionGain.gain.setTargetAtTime(targetGain, now, 0.08);
      }

      // Rolling noise floor
      if (this.rumbleGain) {
        const rumbleTarget = absSpeed > 0.2 ? Math.min(0.14, absSpeed * 0.011) : 0;
        this.rumbleGain.gain.setTargetAtTime(rumbleTarget, now, 0.08);
      }

      // Sharp curve flange squeal
      if (this.squealOsc && this.squealGain) {
        const r = params.curveRadiusMeters ?? Infinity;
        const squealTarget = computeCurveSquealGain(params.speedMs, r);
        this.squealOsc.frequency.setTargetAtTime(2700 + Math.min(600, absSpeed * 40), now, 0.08);
        this.squealGain.gain.setTargetAtTime(squealTarget, now, 0.08);
      }

      // Rail joint & switch clacking
      if (absSpeed > 0.35 && params.dt > 0) {
        this.wheelDistAccum += absSpeed * Math.min(0.1, params.dt);
        const intervalMeters = params.inSwitchZone ? 4.2 : 12.5;
        if (this.wheelDistAccum >= intervalMeters) {
          this.wheelDistAccum %= intervalMeters;
          this.triggerWheelClack(params.inSwitchZone, absSpeed);
        }
      }
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  dispose(): void {
    this.disposed = true;
    this.cancelPendingSpeech();
    try {
      this.tractionOscA?.stop();
      this.tractionOscB?.stop();
      this.squealOsc?.stop();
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
