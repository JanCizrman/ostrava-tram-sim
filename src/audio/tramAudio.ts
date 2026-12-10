export interface TramAudioUpdateParams {
  readonly dt: number;
  readonly speedMs: number;
  readonly controller: number;
  readonly braking: boolean;
  readonly magneticBrake: boolean;
  readonly inSwitchZone: boolean;
}

const AUDIO_VOLUME_STORAGE_KEY = 'ostrava_tram_volume_v1';

/**
 * Pure Web Audio API procedural sound synthesizer for DPO Ostrava Stadler Tango NF2.
 * Uses zero external audio files and activates lazily on the first user gesture.
 */
export class TramAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterVolume = 0.8;
  private tractionOscA: OscillatorNode | null = null;
  private tractionOscB: OscillatorNode | null = null;
  private tractionGain: GainNode | null = null;
  private rumbleGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private wheelDistAccum = 0;
  private disposed = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage?.getItem(AUDIO_VOLUME_STORAGE_KEY);
        if (stored !== null) {
          const parsed = Number(stored);
          if (Number.isFinite(parsed)) {
            this.masterVolume = Math.max(0, Math.min(1, parsed));
          }
        }
      } catch {
        // Ignore storage access errors
      }
    }
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  setMasterVolume(volume01: number): void {
    const clamped = Math.max(0, Math.min(1, volume01));
    this.masterVolume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.35 * clamped, this.ctx.currentTime, 0.03);
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage?.setItem(AUDIO_VOLUME_STORAGE_KEY, String(clamped));
      } catch {
        // Ignore storage access errors
      }
    }
  }

  unlock(): void {
    if (this.disposed || typeof window === 'undefined') {
      return;
    }
    try {
      if (!this.ctx) {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxCtor) {
          return;
        }
        const ctx = new AudioCtxCtor();
        this.ctx = ctx;

        const master = ctx.createGain();
        master.gain.value = 0.35 * this.masterVolume;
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
    // 1. IGBT traction inverter whine (two harmonics softly lowpass-filtered)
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
  }

  /**
   * Classic Czech two-tone metallic tram bell (`H`).
   */
  playBell(): void {
    if (this.disposed) {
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
   * Intermittent dual-tone buzzer played when passenger doors start closing.
   */
  playDoorWarning(): void {
    if (this.disposed) {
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
      const effort = Math.abs(params.controller);

      // Inverter tone modulated by speed + effort
      if (this.tractionOscA && this.tractionOscB && this.tractionGain) {
        const baseFreq = 165 + absSpeed * 42 + effort * 55;
        this.tractionOscA.frequency.setTargetAtTime(baseFreq, now, 0.06);
        this.tractionOscB.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.06);

        const activeDrive = absSpeed > 0.15 || effort > 0.05;
        const targetGain = activeDrive
          ? Math.min(0.16, 0.02 + effort * 0.1 + (params.braking ? 0.03 : 0))
          : 0;
        this.tractionGain.gain.setTargetAtTime(targetGain, now, 0.08);
      }

      // Rolling noise floor
      if (this.rumbleGain) {
        const rumbleTarget = absSpeed > 0.2 ? Math.min(0.14, absSpeed * 0.011) : 0;
        this.rumbleGain.gain.setTargetAtTime(rumbleTarget, now, 0.08);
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
    try {
      this.tractionOscA?.stop();
      this.tractionOscB?.stop();
      if (this.ctx) {
        void this.ctx.close().catch(() => {});
      }
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
  }
}
