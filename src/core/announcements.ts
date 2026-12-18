export type DpoPhraseId =
  | 'next_stop'
  | 'request_stop'
  | 'doors_closing'
  | 'terminus'
  | 'transfer';

export interface AnnouncementManifest {
  readonly version: number;
  readonly voice: string;
  readonly rate?: string;
  readonly phrases: Readonly<Record<string, string>>;
  readonly stops: Readonly<Record<string, string>>;
  readonly stopDisplayNames?: Readonly<Record<string, string>>;
}

export interface AnnouncementPlayOptions {
  readonly force?: boolean;
  readonly isTerminus?: boolean;
  readonly isRequestStop?: boolean;
  readonly hasTransfer?: boolean;
}

export const DEFAULT_ANNOUNCEMENTS_BASE_URL = './assets/audio/announcements/';

/**
 * Normalizes any Czech/OSM stop name into a deterministic ASCII filename slug.
 * Matches `tools/generate_dpo_announcements.py` (`normalize_stop_slug`).
 */
export function normalizeStopSlug(name: string): string {
  const nfd = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const slug = nfd
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug || 'zastavka';
}

function joinBaseUrl(baseUrl: string, fileName: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${fileName}`;
}

export function resolvePhraseClipPath(
  manifest: AnnouncementManifest | null,
  phraseId: DpoPhraseId,
  baseUrl = DEFAULT_ANNOUNCEMENTS_BASE_URL
): string | null {
  if (!manifest) return null;
  const file = manifest.phrases?.[phraseId];
  return file ? joinBaseUrl(baseUrl, file) : null;
}

export function resolveStopClipPath(
  manifest: AnnouncementManifest | null,
  stopName: string,
  baseUrl = DEFAULT_ANNOUNCEMENTS_BASE_URL
): string | null {
  if (!manifest) return null;
  const slug = normalizeStopSlug(stopName);
  const file = manifest.stops?.[slug];
  return file ? joinBaseUrl(baseUrl, file) : null;
}

/**
 * Builds the ordered list of .mp3 clip URLs for a DPO stop announcement.
 * Returns empty array if any core clip (phrase or stop) is missing so the caller can fall back.
 */
export function buildAnnouncementSequence(
  manifest: AnnouncementManifest | null,
  stopName: string,
  options: AnnouncementPlayOptions = {},
  baseUrl = DEFAULT_ANNOUNCEMENTS_BASE_URL
): string[] {
  const nextStopClip = resolvePhraseClipPath(manifest, 'next_stop', baseUrl);
  const stopClip = resolveStopClipPath(manifest, stopName, baseUrl);
  if (!nextStopClip || !stopClip) {
    return [];
  }

  const clips: string[] = [nextStopClip, stopClip];
  if (options.isRequestStop) {
    const req = resolvePhraseClipPath(manifest, 'request_stop', baseUrl);
    if (req) clips.push(req);
  }
  if (options.hasTransfer) {
    const tr = resolvePhraseClipPath(manifest, 'transfer', baseUrl);
    if (tr) clips.push(tr);
  }
  if (options.isTerminus) {
    const term = resolvePhraseClipPath(manifest, 'terminus', baseUrl);
    if (term) clips.push(term);
  }
  return clips;
}

interface GlobalFetchLike {
  fetch?: typeof fetch;
}

/**
 * Loads, decodes, caches, and plays DPO Ostrava .mp3 announcement clips
 * through an authentic tram PA speaker bandpass + dynamics compressor bus.
 */
export class DpoAnnouncementPlayer {
  private readonly baseUrl: string;
  private manifest: AnnouncementManifest | null = null;
  private manifestPromise: Promise<AnnouncementManifest | null> | null = null;
  private readonly bufferCache = new Map<string, AudioBuffer>();
  private readonly inflightDecodes = new Map<string, Promise<AudioBuffer | null>>();
  private activeSources: AudioBufferSourceNode[] = [];
  private activeEndAudioTime = 0;
  private paInputNode: AudioNode | null = null;
  private paOwnerCtx: AudioContext | null = null;
  private playSeqId = 0;
  private disposed = false;

  constructor(baseUrl = DEFAULT_ANNOUNCEMENTS_BASE_URL) {
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  }

  getManifest(): AnnouncementManifest | null {
    return this.manifest;
  }

  async ensureManifest(): Promise<AnnouncementManifest | null> {
    if (this.manifest) return this.manifest;
    if (this.manifestPromise) return this.manifestPromise;

    const env = globalThis as unknown as GlobalFetchLike;
    const fetchFn = env.fetch;
    if (typeof fetchFn !== 'function') {
      return null;
    }

    this.manifestPromise = (async () => {
      try {
        const res = await fetchFn(joinBaseUrl(this.baseUrl, 'manifest.json'));
        if (!res.ok) return null;
        const data = (await res.json()) as AnnouncementManifest;
        if (!data || !data.phrases || !data.stops) return null;
        this.manifest = data;
        return data;
      } catch {
        return null;
      } finally {
        this.manifestPromise = null;
      }
    })();

    return this.manifestPromise;
  }

  private getOrCreatePaBus(ctx: AudioContext, master: GainNode): AudioNode {
    if (this.paInputNode && this.paOwnerCtx === ctx) {
      return this.paInputNode;
    }
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 320;
    hp.Q.value = 0.7;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3600;
    lp.Q.value = 0.7;

    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 1800;
    presence.gain.value = 2.5;
    presence.Q.value = 1.1;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    comp.attack.value = 0.008;
    comp.release.value = 0.16;

    const busGain = ctx.createGain();
    busGain.gain.value = 1.3;

    hp.connect(lp);
    lp.connect(presence);
    presence.connect(comp);
    comp.connect(busGain);
    busGain.connect(master);

    this.paInputNode = hp;
    this.paOwnerCtx = ctx;
    return hp;
  }

  private async loadClipBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const inflight = this.inflightDecodes.get(url);
    if (inflight) return inflight;

    const env = globalThis as unknown as GlobalFetchLike;
    const fetchFn = env.fetch;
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

  stopActive(): void {
    this.playSeqId++;
    this.activeEndAudioTime = 0;
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    }
    this.activeSources = [];
  }

  isPlaying(ctx: AudioContext | null): boolean {
    return ctx !== null && this.activeSources.length > 0 && ctx.currentTime < this.activeEndAudioTime;
  }

  async playStopAnnouncement(
    ctx: AudioContext,
    master: GainNode,
    stopName: string,
    options: AnnouncementPlayOptions,
    startDelaySec: number,
    onFallback: () => void
  ): Promise<boolean> {
    if (this.disposed) return false;
    const seqId = ++this.playSeqId;
    const startWallClock = ctx.currentTime;

    const manifest = await this.ensureManifest();
    if (this.disposed || seqId !== this.playSeqId) return false;

    const clipUrls = buildAnnouncementSequence(manifest, stopName, options, this.baseUrl);
    if (clipUrls.length === 0) {
      onFallback();
      return false;
    }

    const buffers = await Promise.all(clipUrls.map((url) => this.loadClipBuffer(ctx, url)));
    if (this.disposed || seqId !== this.playSeqId) return false;

    if (buffers.some((b) => b === null)) {
      onFallback();
      return false;
    }

    return this.scheduleBuffers(ctx, master, buffers as AudioBuffer[], startWallClock, startDelaySec);
  }

  async playPhraseClip(
    ctx: AudioContext,
    master: GainNode,
    phraseId: DpoPhraseId,
    startDelaySec = 0.05,
    onFallback?: () => void
  ): Promise<boolean> {
    if (this.disposed) return false;
    const seqId = ++this.playSeqId;
    const startWallClock = ctx.currentTime;

    const manifest = await this.ensureManifest();
    if (this.disposed || seqId !== this.playSeqId) return false;

    const url = resolvePhraseClipPath(manifest, phraseId, this.baseUrl);
    if (!url) {
      onFallback?.();
      return false;
    }
    const buf = await this.loadClipBuffer(ctx, url);
    if (this.disposed || seqId !== this.playSeqId) return false;
    if (!buf) {
      onFallback?.();
      return false;
    }
    return this.scheduleBuffers(ctx, master, [buf], startWallClock, startDelaySec);
  }

  private scheduleBuffers(
    ctx: AudioContext,
    master: GainNode,
    buffers: readonly AudioBuffer[],
    originAudioTime: number,
    startDelaySec: number
  ): boolean {
    try {
      for (const src of this.activeSources) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Ignore
        }
      }
      this.activeSources = [];

      const bus = this.getOrCreatePaBus(ctx, master);
      let cursor = Math.max(ctx.currentTime + 0.02, originAudioTime + startDelaySec);
      const created: AudioBufferSourceNode[] = [];

      for (const buf of buffers) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(bus);
        src.start(cursor);
        cursor += buf.duration + 0.09;
        created.push(src);
      }

      this.activeSources = created;
      this.activeEndAudioTime = cursor;
      return true;
    } catch {
      return false;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.stopActive();
    this.bufferCache.clear();
    this.inflightDecodes.clear();
    this.paInputNode = null;
    this.paOwnerCtx = null;
  }
}
