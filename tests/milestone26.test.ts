import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import {
  AiTrafficManager,
  ChunkWorkScheduler,
  FrameProfiler,
  TANGO_NF2_GEOMETRY,
  TrackNetwork,
  bogieOffsetsFromJoint,
  computeChunkPriorityScore,
  solveArticulatedPose,
  type ChunkFocusPose,
  type IncrementalBuildJob,
} from '../src/core/index.ts';
import {
  createIncrementalChunkBuildJob,
  createIncrementalChunkDisposeJob,
  disposeChunkGroup,
  getChunkPrewarmMaterialSpecs,
} from '../src/render/chunkMeshBuilder.ts';
import { WorldChunkManager } from '../src/world/chunkManager.ts';
import type { OsmChunk, OsmManifest } from '../src/world/osmTypes.ts';

function makeSyntheticChunk(cx = 0, cz = 0, buildingCount = 6): OsmChunk {
  const buildings = Array.from({ length: buildingCount }, (_, i) => {
    const bx = cx * 512 + 80 + (i % 5) * 70;
    const bz = cz * 512 + 80 + Math.floor(i / 5) * 70;
    return {
      id: 1000 + i,
      points: [
        [bx, bz],
        [bx + 18, bz],
        [bx + 18, bz + 12],
        [bx, bz + 12],
      ] as [number, number][],
      heightMeters: 12 + (i % 4) * 3,
      levels: 4,
      buildingType: i % 2 === 0 ? 'apartments' : 'commercial',
    };
  });

  return {
    cx,
    cz,
    chunkSize: 512,
    tracks: [
      {
        id: 1,
        nodeIds: [10, 11],
        points: [
          [cx * 512 + 20, cz * 512 + 250],
          [cx * 512 + 490, cz * 512 + 250],
        ],
      },
    ],
    roads: [
      {
        id: 2,
        points: [
          [cx * 512 + 20, cz * 512 + 200],
          [cx * 512 + 490, cz * 512 + 200],
        ],
        highway: 'secondary',
        name: 'Testovací třída',
      },
    ],
    stops: [
      {
        id: 3,
        name: 'Testovací zastávka',
        x: cx * 512 + 160,
        z: cz * 512 + 250,
      },
    ],
    buildings,
  };
}

describe('Milestone 26: FrameProfiler', () => {
  it('computes rolling avg, fps, max 3s, p95, phase peaks, and hitch expiry without growing arrays', () => {
    const profiler = new FrameProfiler(180, 33, 10_000);

    // 100 frames at 16 ms
    for (let i = 0; i < 100; i++) {
      profiler.recordFrame(i * 16, 16, 0.5, 0.1, 0.8, 3.2, 2, 1);
    }
    let snap = profiler.getSnapshot(1600);
    expect(snap.avgFrameMs).toBeCloseTo(16, 3);
    expect(snap.fps).toBeCloseTo(62.5, 1);
    expect(snap.maxFrameMs3s).toBeCloseTo(16, 3);
    expect(snap.p95FrameMs3s).toBeCloseTo(16, 3);
    expect(snap.hitches10s).toBe(0);
    expect(snap.chunkQueue).toEqual({ build: 2, dispose: 1 });

    // Record 2 hitches at t=2000 and t=11000
    profiler.recordFrame(2000, 50, 2.4, 1.2, 1.5, 4.5, 4, 2);
    profiler.recordFrame(11000, 42, 1.1, 0.4, 0.9, 3.5, 0, 0);

    snap = profiler.getSnapshot(11500);
    expect(snap.hitches10s).toBe(2);
    expect(snap.maxFrameMs3s).toBeCloseTo(50, 2);
    expect(snap.peakChunkBuildMs).toBeCloseTo(2.4, 2);
    expect(snap.peakChunkDisposeMs).toBeCloseTo(1.2, 2);
    expect(snap.peakAiMs).toBeCloseTo(1.5, 2);
    expect(snap.peakRenderMs).toBeCloseTo(4.5, 2);
    expect(snap.chunkQueue).toEqual({ build: 0, dispose: 0 });

    // At t=12500, the hitch from t=2000 expires (>10_000 ms ago)
    snap = profiler.getSnapshot(12500);
    expect(snap.hitches10s).toBe(1);

    // Wrap ring buffer beyond 180 frames with steady 10 ms frames
    for (let i = 0; i < 185; i++) {
      profiler.recordFrame(13000 + i * 10, 10, 0.1, 0.05, 0.2, 2.0, 0, 0);
    }
    snap = profiler.getSnapshot(15000);
    expect(snap.avgFrameMs).toBeCloseTo(10, 2);
    expect(snap.maxFrameMs3s).toBeCloseTo(10, 2);
    expect(snap.p95FrameMs3s).toBeCloseTo(10, 2);
    expect(snap.peakChunkBuildMs).toBeCloseTo(0.1, 2);

    profiler.reset();
    snap = profiler.getSnapshot(15000);
    expect(snap.fps).toBe(0);
    expect(snap.hitches10s).toBe(0);
    expect(snap.chunkQueue).toEqual({ build: 0, dispose: 0 });
  });
});

describe('Milestone 26: ChunkWorkScheduler & priority ordering', () => {
  it('ranks immediate chunk #1 and biases ahead chunk for both forward and reverse travel', () => {
    const fwdFocus: ChunkFocusPose = { x: 256, z: 256, heading: 0, speedMs: 18 };
    // Heading 0 => +Z forward
    const scoreUnder = computeChunkPriorityScore(256, 256, fwdFocus, 512);
    const scoreAhead = computeChunkPriorityScore(256, 768, fwdFocus, 512);
    const scoreBehind = computeChunkPriorityScore(256, -256, fwdFocus, 512);
    expect(scoreUnder).toBe(-1_000_000);
    expect(scoreAhead).toBeLessThan(scoreBehind);

    // Reverse travel (speedMs < -0.5) => -Z becomes ahead
    const revFocus: ChunkFocusPose = { x: 256, z: 256, heading: 0, speedMs: -15 };
    const revAhead = computeChunkPriorityScore(256, -256, revFocus, 512);
    const revBehind = computeChunkPriorityScore(256, 768, revFocus, 512);
    expect(revAhead).toBeLessThan(revBehind);
  });

  it('respects build/dispose budgets, cancels pruned jobs, and preserves FIFO dispose jobs', () => {
    let clockMs = 0;
    const scheduler = new ChunkWorkScheduler<string>({
      buildBudgetMs: 2.6,
      disposeBudgetMs: 1.5,
      chunkSize: 512,
      now: () => clockMs,
    });

    const makeJob = (
      key: string,
      cx: number,
      cz: number,
      steps: number,
      stepCostMs: number
    ): IncrementalBuildJob<string> & { cancelled: number; executed: number } => {
      let remaining = steps;
      const job = {
        key,
        centerX: (cx + 0.5) * 512,
        centerZ: (cz + 0.5) * 512,
        cancelled: 0,
        executed: 0,
        step() {
          clockMs += stepCostMs;
          job.executed++;
          remaining--;
          return remaining <= 0;
        },
        finalize() {
          return key;
        },
        cancel() {
          job.cancelled++;
        },
      };
      return job;
    };

    const farBehind = makeJob('0_-2', 0, -2, 3, 1.0);
    const ahead = makeJob('0_1', 0, 1, 3, 1.5);
    const farAway = makeJob('5_5', 5, 5, 2, 1.0);

    scheduler.enqueueBuild(farBehind);
    scheduler.enqueueBuild(ahead);
    scheduler.enqueueBuild(farAway);

    // Prune farAway
    const pruned = scheduler.pruneBuildsOutside((k) => k !== '5_5');
    expect(pruned).toBe(1);
    expect(farAway.cancelled).toBe(1);
    expect(scheduler.getQueueCounts().build).toBe(2);

    const completed: string[] = [];
    const focus: ChunkFocusPose = { x: 256, z: 256, heading: 0, speedMs: 15 };
    const tick1 = scheduler.tickBuild(focus, (k) => completed.push(k), 2.6);
    // Step 1 takes 1.5 ms (<2.6), Step 2 takes 1.5 ms (total 3.0 >= 2.6) -> stops after 2 steps
    expect(tick1.stepsRun).toBe(2);
    expect(ahead.executed).toBe(2);
    expect(farBehind.executed).toBe(0);
    expect(completed).toEqual([]);

    // Next tick finishes `ahead` and runs 1 step on `farBehind`
    const tick2 = scheduler.tickBuild(focus, (k) => completed.push(k), 2.6);
    expect(tick2.completedCount).toBe(1);
    expect(completed).toEqual(['0_1']);
    expect(scheduler.completeBuildSynchronously('0_-2')).toBe('0_-2');
    expect(scheduler.getQueueCounts().build).toBe(0);

    // Enqueue a dispose job for '0_1', then re-enqueue build for '0_1' -> dispose MUST remain queued
    let disposeSteps = 0;
    scheduler.enqueueDispose({
      key: '0_1',
      step() {
        clockMs += 1.0;
        disposeSteps++;
        return disposeSteps >= 3;
      },
    });
    scheduler.enqueueBuild(makeJob('0_1', 0, 1, 1, 0.5));
    expect(scheduler.getQueueCounts()).toEqual({ build: 1, dispose: 1 });

    // Dispose budget is 1.5 ms -> runs 2 steps (2.0 ms >= 1.5) and stops before completing
    const dTick1 = scheduler.tickDispose(1.5);
    expect(dTick1.stepsRun).toBe(2);
    expect(dTick1.completedCount).toBe(0);
    expect(scheduler.getQueueCounts().dispose).toBe(1);

    const dTick2 = scheduler.tickDispose(1.5);
    expect(dTick2.completedCount).toBe(1);
    expect(scheduler.getQueueCounts().dispose).toBe(0);

    scheduler.cancelAllBuilds();
    expect(scheduler.getQueueCounts().build).toBe(0);
  });
});

describe('Milestone 26: Incremental chunk builder & shared resource protection', () => {
  it('builds a synthetic chunk over multiple steps and protects shared geometries and materials on dispose/cancel', () => {
    const chunk = makeSyntheticChunk(0, 0, 6);
    const job = createIncrementalChunkBuildJob({
      key: '0_0',
      chunk,
      treesEnabled: true,
      buildingBatchSize: 2,
    });

    let steps = 0;
    let done = false;
    while (!done && steps < 40) {
      done = job.step();
      steps++;
    }
    expect(done).toBe(true);
    expect(steps).toBeGreaterThan(5);

    const group = job.finalize();
    const names = group.children.map((c) => c.name);
    expect(names.some((n) => n.startsWith('chunk-roads'))).toBe(true);
    expect(names.some((n) => n.startsWith('chunk-rails'))).toBe(true);
    expect(names.some((n) => n.startsWith('chunk-buildings-'))).toBe(true);

    // Attach a mock shared geometry + material + local disposable geometry
    const sharedGeom = new THREE.BoxGeometry(1, 1, 1);
    sharedGeom.userData.sharedGeometry = true;
    const sharedDisposeSpy = vi.spyOn(sharedGeom, 'dispose');

    const sharedMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const sharedMatDisposeSpy = vi.spyOn(sharedMat, 'dispose');

    const localGeom = new THREE.BoxGeometry(1, 1, 1);
    const localDisposeSpy = vi.spyOn(localGeom, 'dispose');

    const sharedMesh = new THREE.Mesh(sharedGeom, sharedMat);
    const localMesh = new THREE.Mesh(localGeom, sharedMat);
    group.add(sharedMesh, localMesh);

    const disposeJob = createIncrementalChunkDisposeJob('0_0', group, 3);
    let dDone = false;
    let dSteps = 0;
    while (!dDone && dSteps < 40) {
      dDone = disposeJob.step();
      dSteps++;
    }
    expect(dDone).toBe(true);
    expect(sharedDisposeSpy).not.toHaveBeenCalled();
    expect(sharedMatDisposeSpy).not.toHaveBeenCalled();
    expect(localDisposeSpy).toHaveBeenCalledTimes(1);

    // Verify cancel() also protects shared geometries/materials
    const cancelGroup = new THREE.Group();
    const sharedGeom2 = new THREE.BoxGeometry(1, 1, 1);
    sharedGeom2.userData.sharedGeometry = true;
    const s2Spy = vi.spyOn(sharedGeom2, 'dispose');
    const localGeom2 = new THREE.BoxGeometry(1, 1, 1);
    const l2Spy = vi.spyOn(localGeom2, 'dispose');
    const m2 = new THREE.MeshStandardMaterial();
    const m2Spy = vi.spyOn(m2, 'dispose');
    cancelGroup.add(new THREE.Mesh(sharedGeom2, m2), new THREE.Mesh(localGeom2, m2));
    disposeChunkGroup(cancelGroup);
    expect(s2Spy).not.toHaveBeenCalled();
    expect(m2Spy).not.toHaveBeenCalled();
    expect(l2Spy).toHaveBeenCalledTimes(1);

    // Verify prewarm specs include facade materials with needsBuildingMeta
    const prewarmSpecs = getChunkPrewarmMaterialSpecs();
    expect(prewarmSpecs.length).toBeGreaterThanOrEqual(15);
    expect(prewarmSpecs.filter((s) => s.needsBuildingMeta).length).toBe(4);
  });

  it('WorldChunkManager discards stale inflight chunks when player teleports away', async () => {
    const manifest: OsmManifest = {
      origin: { name: 'Ostrava', lat: 49.8308, lon: 18.2848 },
      scope: 'test',
      bbox: [49.8, 18.2, 49.9, 18.4],
      chunkSizeMeters: 512,
      chunkCount: 2,
      connectivity: {
        trackSegments: 2,
        uniqueNodes: 4,
        connectedComponents: 2,
        switchNodes: 0,
        deadEndNodes: 4,
      },
      stopsSummary: [],
      chunks: [
        { cx: 0, cz: 0, file: 'chunks/chunk_0_0.json', tracks: 1, stops: 1, roads: 1, buildings: 1 },
        { cx: 10, cz: 10, file: 'chunks/chunk_10_10.json', tracks: 1, stops: 1, roads: 1, buildings: 1 },
      ],
    };

    const resolvers = new Map<string, (val: Response) => void>();
    const fetcher = vi.fn((url: string) => {
      if (url.endsWith('manifest.json')) {
        return Promise.resolve(new Response(JSON.stringify(manifest), { status: 200 }));
      }
      return new Promise<Response>((resolve) => {
        resolvers.set(url, resolve);
      });
    });

    const loadedKeys: string[] = [];
    const manager = new WorldChunkManager('./data/osm', {
      onChunkLoaded: (key) => loadedKeys.push(key),
    }, { fetcher, loadRadius: 0, unloadRadius: 1 });
    await manager.init();

    // Start loading chunk 0_0
    const pOld = manager.updatePosition(100, 100, { awaitCenterOnly: true });
    // Before 0_0 finishes downloading, teleport far away to 10_10
    const pNew = manager.updatePosition(10 * 512 + 100, 10 * 512 + 100, { awaitCenterOnly: true });

    // Resolve new chunk first, then stale old chunk
    resolvers.get('./data/osm/chunks/chunk_10_10.json')?.(
      new Response(JSON.stringify(makeSyntheticChunk(10, 10, 1)), { status: 200 })
    );
    resolvers.get('./data/osm/chunks/chunk_0_0.json')?.(
      new Response(JSON.stringify(makeSyntheticChunk(0, 0, 1)), { status: 200 })
    );

    await Promise.all([pOld, pNew]);
    expect(loadedKeys).toEqual(['10_10']);
    expect(manager.hasLoadedChunk('10_10')).toBe(true);
    expect(manager.hasLoadedChunk('0_0')).toBe(false);
  });
});

describe('Milestone 26: Hot-path math & kinematics regressions', () => {
  it('computes identical articulated poses and cached bogie offsets', () => {
    const offsetsA = bogieOffsetsFromJoint(TANGO_NF2_GEOMETRY);
    const offsetsB = bogieOffsetsFromJoint(TANGO_NF2_GEOMETRY);
    expect(offsetsA).toBe(offsetsB);
    expect(offsetsA).toHaveLength(4);

    const pose = solveArticulatedPose(
      {
        front1: { x: 0, z: 12 },
        rear1: { x: 0, z: 4 },
        front2: { x: 0, z: -4 },
        rear2: { x: 0, z: -12 },
      },
      null,
      TANGO_NF2_GEOMETRY
    );
    expect(pose.frontSection.x).toBeCloseTo(0, 5);
    expect(pose.frontSection.z).toBeCloseTo(8, 5);
    expect(pose.rearSection.z).toBeCloseTo(-8, 5);
    expect(pose.joint.z).toBeCloseTo(0, 5);
    expect(pose.frontSection.heading).toBeCloseTo(0, 5);
  });

  it('AiTrafficManager spatial index handles negative coordinates cleanly across repeated steps', () => {
    const net = TrackNetwork.fromRawTracks([
      {
        id: 1,
        nodeIds: [1, 2],
        points: [
          [-200, -100],
          [200, -100],
        ],
      },
    ]);
    const ai = new AiTrafficManager(
      net,
      [
        {
          id: 99,
          highway: 'secondary',
          points: [
            [-50, -150],
            [-50, -50],
          ],
        },
      ],
      { x: -50, z: -100 },
      { targetCarCount: 2, targetTramCount: 0 }
    );
    const pose = solveArticulatedPose(
      {
        front1: { x: -40, z: -100 },
        rear1: { x: -48, z: -100 },
        front2: { x: -56, z: -100 },
        rear2: { x: -64, z: -100 },
      },
      null
    );
    const fakeSignals = {
      getRoadApproachesNear: () => [],
      getRoadAspectForIntersection: () => 'green' as const,
    };
    ai.step(0.016, pose, fakeSignals as never);
    ai.step(0.016, pose, fakeSignals as never);
    expect(ai.getCars().length).toBeGreaterThan(0);
    for (const car of ai.getCars()) {
      expect(Number.isFinite(car.x)).toBe(true);
      expect(Number.isFinite(car.z)).toBe(true);
    }
  });
});
