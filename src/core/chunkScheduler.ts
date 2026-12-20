import type { ChunkQueueCounts } from './frameProfiler.ts';

export interface ChunkFocusPose {
  x: number;
  z: number;
  heading: number;
  speedMs: number;
}

export interface IncrementalBuildJob<TResult> {
  readonly key: string;
  readonly centerX: number;
  readonly centerZ: number;
  step(deadlineMs?: number): boolean;
  finalize(): TResult;
  cancel(): void;
}

export interface IncrementalDisposeJob {
  readonly key: string;
  step(): boolean;
}

export interface SchedulerTickResult {
  readonly elapsedMs: number;
  readonly stepsRun: number;
  readonly completedCount: number;
}

export interface ChunkWorkSchedulerOptions {
  readonly buildBudgetMs?: number;
  readonly disposeBudgetMs?: number;
  readonly chunkSize?: number;
  readonly now?: () => number;
}

function defaultNowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/**
 * Computes a chunk build priority score (lower score = processed first).
 * - Immediate chunk under the tram always returns -1_000_000.
 * - Ahead chunks along current travel direction (forward or reverse) are prioritized
 *   using velocity-based lookahead and a directional dot-product bias.
 */
export function computeChunkPriorityScore(
  chunkCenterX: number,
  chunkCenterZ: number,
  focus: ChunkFocusPose,
  chunkSize = 512
): number {
  const half = chunkSize * 0.5;
  if (Math.abs(chunkCenterX - focus.x) <= half && Math.abs(chunkCenterZ - focus.z) <= half) {
    return -1_000_000;
  }

  const moveSign = focus.speedMs < -0.5 ? -1 : 1;
  const dirX = Math.sin(focus.heading) * moveSign;
  const dirZ = Math.cos(focus.heading) * moveSign;

  const lookaheadM = Math.min(chunkSize * 1.25, Math.max(0, Math.abs(focus.speedMs) * 4.0));
  const focusX = focus.x + dirX * lookaheadM;
  const focusZ = focus.z + dirZ * lookaheadM;

  const relX = chunkCenterX - focus.x;
  const relZ = chunkCenterZ - focus.z;
  const dist = Math.hypot(relX, relZ);
  const dot = dist > 1e-3 ? (relX * dirX + relZ * dirZ) / dist : 1;

  return Math.hypot(chunkCenterX - focusX, chunkCenterZ - focusZ) + (1 - dot) * (chunkSize * 0.35);
}

/**
 * Pure TypeScript time-sliced scheduler for incremental chunk building and disposal.
 * Guarantees forward progress (at least 1 step when non-empty) while respecting
 * per-frame CPU budgets. Already-enqueued dispose jobs are FIFO and never cancelled
 * by re-enqueueing the same chunk key for build, preventing leaked partial groups.
 */
export class ChunkWorkScheduler<TResult> {
  private readonly buildBudgetMs: number;
  private readonly disposeBudgetMs: number;
  private readonly chunkSize: number;
  private readonly now: () => number;

  private readonly buildJobs = new Map<string, IncrementalBuildJob<TResult>>();
  private readonly disposeQueue: IncrementalDisposeJob[] = [];

  private readonly buildTickScratch = {
    elapsedMs: 0,
    stepsRun: 0,
    completedCount: 0,
  };
  private readonly disposeTickScratch = {
    elapsedMs: 0,
    stepsRun: 0,
    completedCount: 0,
  };
  private readonly queueCountsScratch = {
    build: 0,
    dispose: 0,
  };

  constructor(options: ChunkWorkSchedulerOptions = {}) {
    this.buildBudgetMs = options.buildBudgetMs ?? 2.6;
    this.disposeBudgetMs = options.disposeBudgetMs ?? 1.5;
    this.chunkSize = options.chunkSize ?? 512;
    this.now = options.now ?? defaultNowMs;
  }

  enqueueBuild(job: IncrementalBuildJob<TResult>): void {
    const existing = this.buildJobs.get(job.key);
    if (existing) {
      existing.cancel();
    }
    this.buildJobs.set(job.key, job);
  }

  cancelBuild(key: string): boolean {
    const job = this.buildJobs.get(key);
    if (!job) {
      return false;
    }
    this.buildJobs.delete(key);
    job.cancel();
    return true;
  }

  cancelAllBuilds(): number {
    const cancelled = this.buildJobs.size;
    if (cancelled === 0) {
      return 0;
    }
    for (const job of this.buildJobs.values()) {
      job.cancel();
    }
    this.buildJobs.clear();
    return cancelled;
  }

  pruneBuildsOutside(shouldKeep: (key: string) => boolean): number {
    let removed = 0;
    for (const [key, job] of this.buildJobs.entries()) {
      if (!shouldKeep(key)) {
        this.buildJobs.delete(key);
        job.cancel();
        removed++;
      }
    }
    return removed;
  }

  hasPendingBuild(key: string): boolean {
    return this.buildJobs.has(key);
  }

  completeBuildSynchronously(key: string): TResult | null {
    const job = this.buildJobs.get(key);
    if (!job) {
      return null;
    }
    this.buildJobs.delete(key);
    let done = false;
    while (!done) {
      done = job.step(Infinity);
    }
    return job.finalize();
  }

  enqueueDispose(job: IncrementalDisposeJob): void {
    this.disposeQueue.push(job);
  }

  drainDisposeSynchronously(): void {
    while (this.disposeQueue.length > 0) {
      const job = this.disposeQueue[0];
      if (job.step()) {
        this.disposeQueue.shift();
      }
    }
  }

  private pickHighestPriorityJob(focus: ChunkFocusPose): IncrementalBuildJob<TResult> | null {
    let bestJob: IncrementalBuildJob<TResult> | null = null;
    let bestScore = Infinity;
    for (const job of this.buildJobs.values()) {
      const score = computeChunkPriorityScore(job.centerX, job.centerZ, focus, this.chunkSize);
      if (score < bestScore) {
        bestScore = score;
        bestJob = job;
      }
    }
    return bestJob;
  }

  tickBuild(
    focus: ChunkFocusPose,
    onComplete: (key: string, result: TResult) => void,
    budgetMs = this.buildBudgetMs
  ): Readonly<SchedulerTickResult> {
    const out = this.buildTickScratch;
    out.stepsRun = 0;
    out.completedCount = 0;

    if (this.buildJobs.size === 0) {
      out.elapsedMs = 0;
      return out;
    }

    const startMs = this.now();
    const deadlineMs = startMs + budgetMs;
    while (this.buildJobs.size > 0) {
      const job = this.pickHighestPriorityJob(focus);
      if (!job) break;

      const done = job.step(deadlineMs);
      out.stepsRun++;
      if (done) {
        this.buildJobs.delete(job.key);
        const result = job.finalize();
        onComplete(job.key, result);
        out.completedCount++;
      }

      if (this.now() >= deadlineMs) {
        break;
      }
    }

    out.elapsedMs = Math.max(0, this.now() - startMs);
    return out;
  }

  tickDispose(budgetMs = this.disposeBudgetMs): Readonly<SchedulerTickResult> {
    const out = this.disposeTickScratch;
    out.stepsRun = 0;
    out.completedCount = 0;

    if (this.disposeQueue.length === 0) {
      out.elapsedMs = 0;
      return out;
    }

    const startMs = this.now();
    while (this.disposeQueue.length > 0) {
      const job = this.disposeQueue[0];
      const done = job.step();
      out.stepsRun++;
      if (done) {
        this.disposeQueue.shift();
        out.completedCount++;
      }

      if (this.now() - startMs >= budgetMs) {
        break;
      }
    }

    out.elapsedMs = Math.max(0, this.now() - startMs);
    return out;
  }

  getQueueCounts(): Readonly<ChunkQueueCounts> {
    this.queueCountsScratch.build = this.buildJobs.size;
    this.queueCountsScratch.dispose = this.disposeQueue.length;
    return this.queueCountsScratch;
  }
}
