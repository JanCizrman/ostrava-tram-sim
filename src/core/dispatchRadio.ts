export type DispatchCategory =
  | 'shift_start'
  | 'switch_fault'
  | 'slow_zone'
  | 'slip_weather'
  | 'obstacle_traffic'
  | 'medical_emergency'
  | 'derailment_accident'
  | 'schedule_feedback';

export type DispatchPriority = 'critical' | 'high' | 'normal';

export type ScheduleFeedbackKind = 'delay' | 'early' | 'praise';

export type ObstacleTrafficVariant = 'vehicle' | 'congestion' | 'izs';

export type DerailmentAccidentVariant = 'accident' | 'derailment' | 'general';

export interface DispatchManifestEntry {
  readonly id: string;
  readonly category: DispatchCategory;
  readonly text: string;
  readonly file: string;
  readonly durationSec: number;
}

export interface DispatchRadioState {
  readonly active: boolean;
  readonly entryId: string | null;
  readonly category: DispatchCategory | null;
  readonly text: string;
  readonly priority: DispatchPriority;
  readonly remainingSec: number;
  readonly totalSec: number;
}

export interface DispatchAudioTarget {
  readonly ctx: AudioContext;
  readonly master: GainNode;
}

export interface DispatchTriggerOptions {
  readonly bypassCooldown?: boolean;
  readonly entryId?: string;
}

export interface DispatchAudioManagerOptions {
  readonly manifestUrl?: string;
  readonly initialManifest?: readonly DispatchManifestEntry[];
  readonly cooldownsSec?: Readonly<Partial<Record<DispatchCategory, number>>>;
  readonly clockSec?: () => number;
  readonly isAnnouncementBusy?: () => boolean;
  readonly getAudioTarget?: () => DispatchAudioTarget | null;
  readonly onPlaybackStart?: (entry: DispatchManifestEntry) => void;
}

export const DEFAULT_DISPATCH_MANIFEST_URL = './assets/audio/dispatch/manifest.json';
export const DISPATCH_VOLUME_STORAGE_KEY = 'ostrava_tram_dispatch_volume_v1';
export const DISPATCH_ENABLED_STORAGE_KEY = 'ostrava_tram_dispatch_enabled_v1';
export const DISPATCH_SUBTITLE_TAIL_SEC = 1.0;

export const DEFAULT_DISPATCH_COOLDOWNS_SEC: Readonly<Record<DispatchCategory, number>> = {
  derailment_accident: 15,
  medical_emergency: 20,
  shift_start: 10,
  switch_fault: 45,
  obstacle_traffic: 50,
  slow_zone: 60,
  slip_weather: 75,
  schedule_feedback: 90,
};

const PRIORITY_RANK: Readonly<Record<DispatchPriority, number>> = {
  critical: 3,
  high: 2,
  normal: 1,
};

const MAX_QUEUE_LENGTH = 4;

interface QueuedDispatch {
  readonly entry: DispatchManifestEntry;
  readonly priority: DispatchPriority;
  readonly enqueuedSeq: number;
  readonly bypassCooldown: boolean;
}

interface GlobalDispatchEnv {
  fetch?: typeof fetch;
  localStorage?: Storage;
}

function getGlobalEnv(): GlobalDispatchEnv {
  return globalThis as unknown as GlobalDispatchEnv;
}

/**
 * Normalizes a manifest `file` path (e.g. `"assets/audio/dispatch/shift_start_l1.wav"`)
 * into a relative `./...` URL that works identically in Vite dev and Electron `file://` / `app://`.
 * Never duplicates `"assets/audio/dispatch/"` and never returns a root-absolute `/assets/...` path.
 */
export function resolveDispatchAssetUrl(file: string): string {
  const trimmed = file.trim().replace(/^(\.\/+|\/+)+/, '');
  if (!trimmed) {
    return './';
  }
  return `./${trimmed}`;
}

/**
 * Maps the active DPO line number to the corresponding `shift_start` manifest ID.
 */
export function selectShiftStartEntryId(lineNumber: string | number | null | undefined): string {
  const normalized = lineNumber === null || lineNumber === undefined ? '' : String(lineNumber).trim();
  if (normalized === '1') return 'shift_start_l1';
  if (normalized === '2') return 'shift_start_l2';
  if (normalized === '8') return 'shift_start_l8';
  return 'shift_start_generic';
}

/**
 * Maps schedule feedback kind to the corresponding manifest entry IDs.
 */
export function selectScheduleFeedbackEntryIds(kind: ScheduleFeedbackKind): readonly string[] {
  if (kind === 'delay') return ['schedule_feedback_01'];
  if (kind === 'early') return ['schedule_feedback_02', 'schedule_feedback_03'];
  return ['schedule_feedback_04'];
}

export function getDispatchPriority(category: DispatchCategory): DispatchPriority {
  if (category === 'derailment_accident' || category === 'medical_emergency') {
    return 'critical';
  }
  if (
    category === 'switch_fault' ||
    category === 'obstacle_traffic' ||
    category === 'shift_start'
  ) {
    return 'high';
  }
  return 'normal';
}

function isValidManifestEntry(raw: unknown): raw is DispatchManifestEntry {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.category === 'string' &&
    typeof obj.text === 'string' &&
    typeof obj.file === 'string' &&
    typeof obj.durationSec === 'number' &&
    Number.isFinite(obj.durationSec) &&
    obj.durationSec > 0
  );
}

/**
 * Manages DPO Ostrava dispatch radio manifest loading, Web Audio playback,
 * priority queueing, cooldown throttling, and non-overlap with stop announcements.
 * Pure TypeScript without `three` or DOM imports.
 */
export class DispatchAudioManager {
  private readonly manifestUrl: string;
  private readonly cooldownsSec: Readonly<Record<DispatchCategory, number>>;
  private readonly clockSec: () => number;
  private readonly isAnnouncementBusy: () => boolean;
  private readonly getAudioTarget: () => DispatchAudioTarget | null;
  private readonly onPlaybackStart?: (entry: DispatchManifestEntry) => void;

  private manifest: DispatchManifestEntry[] | null = null;
  private manifestById = new Map<string, DispatchManifestEntry>();
  private manifestByCategory = new Map<DispatchCategory, DispatchManifestEntry[]>();
  private manifestPromise: Promise<readonly DispatchManifestEntry[] | null> | null = null;

  private readonly bufferCache = new Map<string, AudioBuffer>();
  private readonly inflightDecodes = new Map<string, Promise<AudioBuffer | null>>();

  private busInputNode: AudioNode | null = null;
  private busGainNode: GainNode | null = null;
  private busOwnerCtx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;

  private volume = 0.9;
  private enabled = true;
  private disposed = false;

  private playSeqId = 0;
  private enqueueSeq = 0;
  private queue: QueuedDispatch[] = [];
  private activeEntry: DispatchManifestEntry | null = null;
  private activePriority: DispatchPriority = 'normal';
  private activeAudioEndSec = 0;
  private activeSubtitleEndSec = 0;

  private readonly lastPlayedByCategory = new Map<DispatchCategory, number>();
  private readonly lastEntryIdByCategory = new Map<DispatchCategory, string>();

  constructor(options: DispatchAudioManagerOptions = {}) {
    this.manifestUrl = options.manifestUrl ?? DEFAULT_DISPATCH_MANIFEST_URL;
    this.cooldownsSec = {
      ...DEFAULT_DISPATCH_COOLDOWNS_SEC,
      ...(options.cooldownsSec ?? {}),
    };
    this.clockSec = options.clockSec ?? (() => Date.now() / 1000);
    this.isAnnouncementBusy = options.isAnnouncementBusy ?? (() => false);
    this.getAudioTarget = options.getAudioTarget ?? (() => null);
    this.onPlaybackStart = options.onPlaybackStart;

    const env = getGlobalEnv();
    try {
      const storedVol = env.localStorage?.getItem(DISPATCH_VOLUME_STORAGE_KEY);
      if (storedVol !== null && storedVol !== undefined) {
        const parsed = Number(storedVol);
        if (Number.isFinite(parsed)) {
          this.volume = Math.max(0, Math.min(1, parsed));
        }
      }
      const storedEnabled = env.localStorage?.getItem(DISPATCH_ENABLED_STORAGE_KEY);
      if (storedEnabled === '0') {
        this.enabled = false;
      }
    } catch {
      // Ignore storage access errors
    }

    if (options.initialManifest) {
      this.setManifestData(options.initialManifest);
    }
  }

  private setManifestData(entries: readonly DispatchManifestEntry[]): void {
    const valid = entries.filter(isValidManifestEntry);
    this.manifest = [...valid];
    this.manifestById.clear();
    this.manifestByCategory.clear();
    for (const entry of valid) {
      this.manifestById.set(entry.id, entry);
      const list = this.manifestByCategory.get(entry.category) ?? [];
      list.push(entry);
      this.manifestByCategory.set(entry.category, list);
    }
  }

  getManifest(): readonly DispatchManifestEntry[] | null {
    return this.manifest;
  }

  async ensureManifest(): Promise<readonly DispatchManifestEntry[] | null> {
    if (this.manifest) return this.manifest;
    if (this.manifestPromise) return this.manifestPromise;

    const fetchFn = getGlobalEnv().fetch;
    if (typeof fetchFn !== 'function') {
      return null;
    }

    this.manifestPromise = (async () => {
      try {
        const res = await fetchFn(this.manifestUrl);
        if (!res.ok) return null;
        const data = (await res.json()) as unknown;
        if (!Array.isArray(data)) return null;
        this.setManifestData(data as DispatchManifestEntry[]);
        return this.manifest;
      } catch {
        return null;
      } finally {
        this.manifestPromise = null;
      }
    })();

    return this.manifestPromise;
  }

  getVolume(): number {
    return this.volume;
  }

  setVolume(volume01: number): void {
    const clamped = Math.max(0, Math.min(1, volume01));
    this.volume = clamped;
    this.syncBusGain();
    try {
      getGlobalEnv().localStorage?.setItem(DISPATCH_VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage access errors
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.syncBusGain();
    if (!enabled) {
      this.stopActive();
      this.queue = [];
    }
    try {
      getGlobalEnv().localStorage?.setItem(DISPATCH_ENABLED_STORAGE_KEY, enabled ? '1' : '0');
    } catch {
      // Ignore storage access errors
    }
  }

  private syncBusGain(): void {
    if (this.busGainNode && this.busOwnerCtx) {
      const target = this.enabled ? 1.45 * this.volume : 0;
      try {
        this.busGainNode.gain.setTargetAtTime(target, this.busOwnerCtx.currentTime, 0.02);
      } catch {
        this.busGainNode.gain.value = target;
      }
    }
  }

  private getOrCreateRadioBus(ctx: AudioContext, master: GainNode): AudioNode {
    if (this.busInputNode && this.busOwnerCtx === ctx) {
      return this.busInputNode;
    }

    const busGain = ctx.createGain();
    busGain.gain.value = this.enabled ? 1.45 * this.volume : 0;
    busGain.connect(master);

    let inputNode: AudioNode = busGain;
    try {
      if (typeof ctx.createBiquadFilter === 'function' && typeof ctx.createDynamicsCompressor === 'function') {
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 280;
        hp.Q.value = 0.7;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 4200;
        lp.Q.value = 0.7;

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -20;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.008;
        comp.release.value = 0.14;

        hp.connect(lp);
        lp.connect(comp);
        comp.connect(busGain);
        inputNode = hp;
      }
    } catch {
      inputNode = busGain;
    }

    this.busInputNode = inputNode;
    this.busGainNode = busGain;
    this.busOwnerCtx = ctx;
    return inputNode;
  }

  private async loadClipBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const inflight = this.inflightDecodes.get(url);
    if (inflight) return inflight;

    const fetchFn = getGlobalEnv().fetch;
    if (typeof fetchFn !== 'function') return null;

    const promise = (async () => {
      try {
        const res = await fetchFn(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        if (this.disposed) return null;
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        this.bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.inflightDecodes.delete(url);
      }
    })();

    this.inflightDecodes.set(url, promise);
    return promise;
  }

  private stopActiveSourceOnly(): void {
    this.playSeqId++;
    if (this.activeSource) {
      try {
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.activeSource = null;
    }
  }

  stopActive(): void {
    this.stopActiveSourceOnly();
    this.activeEntry = null;
    this.activeAudioEndSec = 0;
    this.activeSubtitleEndSec = 0;
  }

  resetForShift(): void {
    this.stopActive();
    this.queue = [];
    this.lastPlayedByCategory.clear();
  }

  isAudioPlaying(nowSec = this.clockSec()): boolean {
    return this.activeEntry !== null && nowSec < this.activeAudioEndSec;
  }

  getPendingCount(): number {
    return this.queue.length;
  }

  getState(nowSec = this.clockSec()): DispatchRadioState {
    if (!this.activeEntry || nowSec >= this.activeSubtitleEndSec) {
      return {
        active: false,
        entryId: null,
        category: null,
        text: '',
        priority: 'normal',
        remainingSec: 0,
        totalSec: 0,
      };
    }
    const totalSec = this.activeEntry.durationSec + DISPATCH_SUBTITLE_TAIL_SEC;
    return {
      active: true,
      entryId: this.activeEntry.id,
      category: this.activeEntry.category,
      text: this.activeEntry.text,
      priority: this.activePriority,
      remainingSec: Math.max(0, this.activeSubtitleEndSec - nowSec),
      totalSec,
    };
  }

  update(nowSec = this.clockSec()): void {
    if (this.disposed) return;

    if (this.activeEntry && nowSec >= this.activeSubtitleEndSec) {
      this.activeEntry = null;
      this.activeAudioEndSec = 0;
      this.activeSubtitleEndSec = 0;
    }

    if (this.queue.length === 0) return;
    if (this.isAudioPlaying(nowSec)) return;
    if (this.isAnnouncementBusy()) return;

    while (this.queue.length > 0) {
      const next = this.queue.shift()!;
      if (!next.bypassCooldown && !this.isCategoryReady(next.entry.category, nowSec)) {
        continue;
      }
      this.startEntry(next.entry, nowSec);
      break;
    }
  }

  private isCategoryReady(category: DispatchCategory, nowSec: number): boolean {
    if (this.activeEntry && this.activeEntry.category === category && nowSec < this.activeAudioEndSec) {
      return false;
    }
    const lastSec = this.lastPlayedByCategory.get(category);
    if (lastSec === undefined) return true;
    const cooldown = this.cooldownsSec[category] ?? 45;
    return nowSec - lastSec >= cooldown;
  }

  private selectEntryForCategory(
    category: DispatchCategory,
    preferredIds?: readonly string[]
  ): DispatchManifestEntry | null {
    if (!this.manifest) return null;

    if (preferredIds && preferredIds.length > 0) {
      const candidates = preferredIds
        .map((id) => this.manifestById.get(id))
        .filter((e): e is DispatchManifestEntry => Boolean(e));
      if (candidates.length > 0) {
        return this.pickNonRepeating(category, candidates);
      }
    }

    const categoryEntries = this.manifestByCategory.get(category);
    if (!categoryEntries || categoryEntries.length === 0) return null;
    return this.pickNonRepeating(category, categoryEntries);
  }

  private pickNonRepeating(
    category: DispatchCategory,
    candidates: readonly DispatchManifestEntry[]
  ): DispatchManifestEntry {
    if (candidates.length === 1) return candidates[0];
    const lastId = this.lastEntryIdByCategory.get(category);
    const lastIdx = lastId ? candidates.findIndex((c) => c.id === lastId) : -1;
    const nextIdx = lastIdx >= 0 ? (lastIdx + 1) % candidates.length : 0;
    return candidates[nextIdx];
  }

  private enqueueOrPlay(
    category: DispatchCategory,
    preferredIds?: readonly string[],
    options: DispatchTriggerOptions = {}
  ): boolean {
    if (this.disposed || !this.enabled) return false;

    const nowSec = this.clockSec();
    const bypassCooldown = Boolean(options.bypassCooldown);

    if (!this.manifest) {
      void this.ensureManifest().then((loaded) => {
        if (loaded && !this.disposed && this.enabled) {
          this.enqueueOrPlay(category, preferredIds, options);
        }
      });
      return false;
    }

    const entry = options.entryId
      ? this.manifestById.get(options.entryId) ?? this.selectEntryForCategory(category, preferredIds)
      : this.selectEntryForCategory(category, preferredIds);
    if (!entry) return false;

    if (!bypassCooldown && !this.isCategoryReady(entry.category, nowSec)) {
      return false;
    }

    const priority = getDispatchPriority(entry.category);
    const audioPlaying = this.isAudioPlaying(nowSec);
    const announcementBusy = this.isAnnouncementBusy();

    // Critical events preempt non-critical active dispatch unless a stop announcement is actively playing.
    if (!announcementBusy && (!audioPlaying || (priority === 'critical' && this.activePriority !== 'critical'))) {
      if (audioPlaying) {
        this.stopActiveSourceOnly();
      }
      this.startEntry(entry, nowSec);
      return true;
    }

    // Deduplicate same category in the queue (keep latest / highest priority)
    const existingIdx = this.queue.findIndex((item) => item.entry.category === entry.category);
    if (existingIdx >= 0) {
      this.queue.splice(existingIdx, 1);
    }

    this.queue.push({
      entry,
      priority,
      enqueuedSeq: ++this.enqueueSeq,
      bypassCooldown,
    });

    this.queue.sort((a, b) => {
      const rankDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      if (rankDiff !== 0) return rankDiff;
      return a.enqueuedSeq - b.enqueuedSeq;
    });

    if (this.queue.length > MAX_QUEUE_LENGTH) {
      this.queue.length = MAX_QUEUE_LENGTH;
    }

    return true;
  }

  private startEntry(entry: DispatchManifestEntry, nowSec: number): void {
    this.stopActiveSourceOnly();
    const seqId = this.playSeqId;

    this.activeEntry = entry;
    this.activePriority = getDispatchPriority(entry.category);
    this.activeAudioEndSec = nowSec + entry.durationSec;
    this.activeSubtitleEndSec = nowSec + entry.durationSec + DISPATCH_SUBTITLE_TAIL_SEC;
    this.lastPlayedByCategory.set(entry.category, nowSec);
    this.lastEntryIdByCategory.set(entry.category, entry.id);

    this.onPlaybackStart?.(entry);

    const target = this.getAudioTarget();
    if (!target) return;

    const url = resolveDispatchAssetUrl(entry.file);
    void this.loadClipBuffer(target.ctx, url).then((buffer) => {
      if (this.disposed || !this.enabled || !buffer || seqId !== this.playSeqId) {
        return;
      }
      const currentTarget = this.getAudioTarget();
      if (!currentTarget) return;
      try {
        const bus = this.getOrCreateRadioBus(currentTarget.ctx, currentTarget.master);
        const src = currentTarget.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(bus);
        src.start(currentTarget.ctx.currentTime + 0.01);
        this.activeSource = src;
      } catch {
        // Ignore Web Audio scheduling errors
      }
    });
  }

  triggerShiftStart(
    lineNumber: string | number | null | undefined,
    options: DispatchTriggerOptions = {}
  ): boolean {
    const entryId = selectShiftStartEntryId(lineNumber);
    return this.enqueueOrPlay('shift_start', [entryId], {
      ...options,
      entryId,
      bypassCooldown: options.bypassCooldown ?? true,
    });
  }

  triggerSwitchFault(options: DispatchTriggerOptions = {}): boolean {
    return this.enqueueOrPlay('switch_fault', undefined, options);
  }

  triggerSlowZone(options: DispatchTriggerOptions = {}): boolean {
    return this.enqueueOrPlay('slow_zone', undefined, options);
  }

  triggerSlipWeather(options: DispatchTriggerOptions = {}): boolean {
    return this.enqueueOrPlay('slip_weather', undefined, options);
  }

  triggerObstacleTraffic(
    variant?: ObstacleTrafficVariant,
    options: DispatchTriggerOptions = {}
  ): boolean {
    const preferred =
      variant === 'vehicle'
        ? ['obstacle_traffic_01']
        : variant === 'congestion'
          ? ['obstacle_traffic_02']
          : variant === 'izs'
            ? ['obstacle_traffic_03']
            : undefined;
    return this.enqueueOrPlay('obstacle_traffic', preferred, options);
  }

  triggerMedicalEmergency(options: DispatchTriggerOptions = {}): boolean {
    return this.enqueueOrPlay('medical_emergency', undefined, options);
  }

  triggerDerailmentAccident(
    variant?: DerailmentAccidentVariant,
    options: DispatchTriggerOptions = {}
  ): boolean {
    const preferred =
      variant === 'accident'
        ? ['derailment_accident_01']
        : variant === 'derailment'
          ? ['derailment_accident_02']
          : variant === 'general'
            ? ['derailment_accident_03']
            : undefined;
    return this.enqueueOrPlay('derailment_accident', preferred, options);
  }

  triggerScheduleFeedback(
    kind: ScheduleFeedbackKind,
    options: DispatchTriggerOptions = {}
  ): boolean {
    const preferred = selectScheduleFeedbackEntryIds(kind);
    return this.enqueueOrPlay('schedule_feedback', preferred, options);
  }

  triggerRadioCheck(lineNumber?: string | number | null): boolean {
    return this.triggerShiftStart(lineNumber, { bypassCooldown: true });
  }

  dispose(): void {
    this.disposed = true;
    this.stopActive();
    this.queue = [];
    this.bufferCache.clear();
    this.inflightDecodes.clear();
    this.busInputNode = null;
    this.busGainNode = null;
    this.busOwnerCtx = null;
  }
}
