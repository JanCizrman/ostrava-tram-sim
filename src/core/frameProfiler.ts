export interface ChunkQueueCounts {
  readonly build: number;
  readonly dispose: number;
}

export interface FrameProfilerSnapshot {
  readonly fps: number;
  readonly avgFrameMs: number;
  readonly maxFrameMs3s: number;
  readonly p95FrameMs3s: number;
  readonly hitches10s: number;
  readonly chunkBuildMs: number;
  readonly chunkDisposeMs: number;
  readonly aiMs: number;
  readonly renderMs: number;
  readonly peakChunkBuildMs: number;
  readonly peakChunkDisposeMs: number;
  readonly peakAiMs: number;
  readonly peakRenderMs: number;
  readonly chunkQueue: ChunkQueueCounts;
}

interface MutableChunkQueueCounts {
  build: number;
  dispose: number;
}

interface MutableFrameProfilerSnapshot {
  fps: number;
  avgFrameMs: number;
  maxFrameMs3s: number;
  p95FrameMs3s: number;
  hitches10s: number;
  chunkBuildMs: number;
  chunkDisposeMs: number;
  aiMs: number;
  renderMs: number;
  peakChunkBuildMs: number;
  peakChunkDisposeMs: number;
  peakAiMs: number;
  peakRenderMs: number;
  chunkQueue: MutableChunkQueueCounts;
}

const CIURA_GAPS = [57, 23, 10, 4, 1] as const;
const HITCH_RING_CAPACITY = 512;

function sanitizeMs(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

function sanitizeCount(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

/**
 * In-place, zero-allocation Shell sort on arr[0..len-1] using Ciura gaps.
 */
function sortFloat32Prefix(arr: Float32Array, len: number): void {
  for (let g = 0; g < CIURA_GAPS.length; g++) {
    const gap = CIURA_GAPS[g];
    if (gap >= len) continue;
    for (let i = gap; i < len; i++) {
      const temp = arr[i];
      let j = i;
      while (j >= gap && arr[j - gap] > temp) {
        arr[j] = arr[j - gap];
        j -= gap;
      }
      arr[j] = temp;
    }
  }
}

/**
 * Zero-allocation rolling frame-time profiler using fixed typed-array ring buffers.
 * Tracks average FPS / frame time, 3s Max & P95, 10s hitch count (>33 ms),
 * per-phase CPU timings (current & 3s peak), and active chunk queue counts.
 */
export class FrameProfiler {
  private readonly windowSize: number;
  private readonly hitchThresholdMs: number;
  private readonly hitchWindowMs: number;

  private readonly frameTimes: Float32Array;
  private readonly sortedScratch: Float32Array;
  private readonly chunkBuildTimes: Float32Array;
  private readonly chunkDisposeTimes: Float32Array;
  private readonly aiTimes: Float32Array;
  private readonly renderTimes: Float32Array;

  private readonly hitchTimestamps: Float64Array;
  private hitchHead = 0;
  private hitchTail = 0;
  private hitchCount = 0;

  private writeIdx = 0;
  private count = 0;
  private lastNowMs = 0;
  private lastChunkBuildMs = 0;
  private lastChunkDisposeMs = 0;
  private lastAiMs = 0;
  private lastRenderMs = 0;
  private lastBuildQueued = 0;
  private lastDisposeQueued = 0;

  private readonly snapshotView: MutableFrameProfilerSnapshot = {
    fps: 0,
    avgFrameMs: 0,
    maxFrameMs3s: 0,
    p95FrameMs3s: 0,
    hitches10s: 0,
    chunkBuildMs: 0,
    chunkDisposeMs: 0,
    aiMs: 0,
    renderMs: 0,
    peakChunkBuildMs: 0,
    peakChunkDisposeMs: 0,
    peakAiMs: 0,
    peakRenderMs: 0,
    chunkQueue: {
      build: 0,
      dispose: 0,
    },
  };

  constructor(windowSize = 180, hitchThresholdMs = 33, hitchWindowMs = 10_000) {
    this.windowSize = Math.max(1, Math.floor(windowSize));
    this.hitchThresholdMs = hitchThresholdMs > 0 ? hitchThresholdMs : 33;
    this.hitchWindowMs = hitchWindowMs > 0 ? hitchWindowMs : 10_000;

    this.frameTimes = new Float32Array(this.windowSize);
    this.sortedScratch = new Float32Array(this.windowSize);
    this.chunkBuildTimes = new Float32Array(this.windowSize);
    this.chunkDisposeTimes = new Float32Array(this.windowSize);
    this.aiTimes = new Float32Array(this.windowSize);
    this.renderTimes = new Float32Array(this.windowSize);
    this.hitchTimestamps = new Float64Array(HITCH_RING_CAPACITY);
  }

  private evictExpiredHitches(nowMs: number): void {
    while (this.hitchCount > 0 && nowMs - this.hitchTimestamps[this.hitchHead] > this.hitchWindowMs) {
      this.hitchHead = (this.hitchHead + 1) % HITCH_RING_CAPACITY;
      this.hitchCount--;
    }
  }

  recordFrame(
    nowMs: number,
    frameMs: number,
    chunkBuildMs: number,
    chunkDisposeMs: number,
    aiMs: number,
    renderMs: number,
    buildQueued: number,
    disposeQueued: number
  ): void {
    const safeNow = Number.isFinite(nowMs) ? nowMs : this.lastNowMs;
    const safeFrameMs = sanitizeMs(frameMs);
    const safeBuildMs = sanitizeMs(chunkBuildMs);
    const safeDisposeMs = sanitizeMs(chunkDisposeMs);
    const safeAiMs = sanitizeMs(aiMs);
    const safeRenderMs = sanitizeMs(renderMs);

    const idx = this.writeIdx;
    this.frameTimes[idx] = safeFrameMs;
    this.chunkBuildTimes[idx] = safeBuildMs;
    this.chunkDisposeTimes[idx] = safeDisposeMs;
    this.aiTimes[idx] = safeAiMs;
    this.renderTimes[idx] = safeRenderMs;

    this.writeIdx = (idx + 1) % this.windowSize;
    if (this.count < this.windowSize) {
      this.count++;
    }

    this.lastNowMs = safeNow;
    this.lastChunkBuildMs = safeBuildMs;
    this.lastChunkDisposeMs = safeDisposeMs;
    this.lastAiMs = safeAiMs;
    this.lastRenderMs = safeRenderMs;
    this.lastBuildQueued = sanitizeCount(buildQueued);
    this.lastDisposeQueued = sanitizeCount(disposeQueued);

    this.evictExpiredHitches(safeNow);
    if (safeFrameMs > this.hitchThresholdMs) {
      if (this.hitchCount === HITCH_RING_CAPACITY) {
        this.hitchHead = (this.hitchHead + 1) % HITCH_RING_CAPACITY;
        this.hitchCount--;
      }
      this.hitchTimestamps[this.hitchTail] = safeNow;
      this.hitchTail = (this.hitchTail + 1) % HITCH_RING_CAPACITY;
      this.hitchCount++;
    }
  }

  /**
   * Updates and returns a reused snapshot view (zero allocation).
   * Intended for 60Hz HUD polling; do not store references across calls.
   */
  updateSnapshotView(nowMs?: number): Readonly<FrameProfilerSnapshot> {
    const view = this.snapshotView;
    const checkNow = nowMs !== undefined && Number.isFinite(nowMs) ? nowMs : this.lastNowMs;
    this.evictExpiredHitches(checkNow);

    const n = this.count;
    if (n === 0) {
      view.fps = 0;
      view.avgFrameMs = 0;
      view.maxFrameMs3s = 0;
      view.p95FrameMs3s = 0;
      view.hitches10s = 0;
      view.chunkBuildMs = 0;
      view.chunkDisposeMs = 0;
      view.aiMs = 0;
      view.renderMs = 0;
      view.peakChunkBuildMs = 0;
      view.peakChunkDisposeMs = 0;
      view.peakAiMs = 0;
      view.peakRenderMs = 0;
      view.chunkQueue.build = this.lastBuildQueued;
      view.chunkQueue.dispose = this.lastDisposeQueued;
      return view;
    }

    let sumFrame = 0;
    let maxFrame = 0;
    let peakBuild = 0;
    let peakDispose = 0;
    let peakAi = 0;
    let peakRender = 0;

    for (let i = 0; i < n; i++) {
      const f = this.frameTimes[i];
      sumFrame += f;
      if (f > maxFrame) maxFrame = f;
      this.sortedScratch[i] = f;

      const cb = this.chunkBuildTimes[i];
      if (cb > peakBuild) peakBuild = cb;
      const cd = this.chunkDisposeTimes[i];
      if (cd > peakDispose) peakDispose = cd;
      const ai = this.aiTimes[i];
      if (ai > peakAi) peakAi = ai;
      const r = this.renderTimes[i];
      if (r > peakRender) peakRender = r;
    }

    sortFloat32Prefix(this.sortedScratch, n);
    const p95Idx = Math.min(n - 1, Math.max(0, Math.ceil(n * 0.95) - 1));
    const avgFrameMs = sumFrame / n;

    view.avgFrameMs = avgFrameMs;
    view.fps = avgFrameMs > 0.001 ? 1000 / avgFrameMs : 0;
    view.maxFrameMs3s = maxFrame;
    view.p95FrameMs3s = this.sortedScratch[p95Idx];
    view.hitches10s = this.hitchCount;
    view.chunkBuildMs = this.lastChunkBuildMs;
    view.chunkDisposeMs = this.lastChunkDisposeMs;
    view.aiMs = this.lastAiMs;
    view.renderMs = this.lastRenderMs;
    view.peakChunkBuildMs = peakBuild;
    view.peakChunkDisposeMs = peakDispose;
    view.peakAiMs = peakAi;
    view.peakRenderMs = peakRender;
    view.chunkQueue.build = this.lastBuildQueued;
    view.chunkQueue.dispose = this.lastDisposeQueued;
    return view;
  }

  /**
   * Returns a shallow-cloned plain snapshot safe to serialize or retain across frames.
   */
  getSnapshot(nowMs?: number): FrameProfilerSnapshot {
    const view = this.updateSnapshotView(nowMs);
    return {
      fps: view.fps,
      avgFrameMs: view.avgFrameMs,
      maxFrameMs3s: view.maxFrameMs3s,
      p95FrameMs3s: view.p95FrameMs3s,
      hitches10s: view.hitches10s,
      chunkBuildMs: view.chunkBuildMs,
      chunkDisposeMs: view.chunkDisposeMs,
      aiMs: view.aiMs,
      renderMs: view.renderMs,
      peakChunkBuildMs: view.peakChunkBuildMs,
      peakChunkDisposeMs: view.peakChunkDisposeMs,
      peakAiMs: view.peakAiMs,
      peakRenderMs: view.peakRenderMs,
      chunkQueue: {
        build: view.chunkQueue.build,
        dispose: view.chunkQueue.dispose,
      },
    };
  }

  reset(): void {
    this.frameTimes.fill(0);
    this.sortedScratch.fill(0);
    this.chunkBuildTimes.fill(0);
    this.chunkDisposeTimes.fill(0);
    this.aiTimes.fill(0);
    this.renderTimes.fill(0);
    this.hitchTimestamps.fill(0);

    this.hitchHead = 0;
    this.hitchTail = 0;
    this.hitchCount = 0;
    this.writeIdx = 0;
    this.count = 0;
    this.lastNowMs = 0;
    this.lastChunkBuildMs = 0;
    this.lastChunkDisposeMs = 0;
    this.lastAiMs = 0;
    this.lastRenderMs = 0;
    this.lastBuildQueued = 0;
    this.lastDisposeQueued = 0;
    this.updateSnapshotView(0);
  }
}
