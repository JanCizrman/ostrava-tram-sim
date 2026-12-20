import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import {
  AiTrafficManager,
  ChunkWorkScheduler,
  HERO_EXOTIC_AI_LIMIT,
  HERO_EXOTIC_MIN_SEPARATION_METERS,
  TrackNetwork,
  assignHeroExoticCars,
  autocompleteDevCommand,
  createDefaultCheatState,
  executeDevCommand,
  parseDevCommand,
  shouldLoadHeroExoticVehicle,
  type DevConsoleActions,
  type HeroAssignableCar,
} from '../src/core/index.ts';
import {
  createIncrementalChunkBuildJob,
  disposeChunkGroup,
} from '../src/render/chunkMeshBuilder.ts';
import { optimizeStaticModelByMaterial } from '../src/render/vehicleModels.ts';
import type { OsmChunk } from '../src/world/osmTypes.ts';

function makeDenseSyntheticChunk(cx = 0, cz = 0): OsmChunk {
  const ox = cx * 512;
  const oz = cz * 512;
  const buildings = Array.from({ length: 18 }, (_, i) => {
    const bx = ox + 50 + (i % 6) * 70;
    const bz = oz + 40 + Math.floor(i / 6) * 140;
    return {
      id: 2000 + i,
      points: [
        [bx, bz],
        [bx + 18, bz],
        [bx + 18, bz + 12],
        [bx, bz + 12],
      ] as [number, number][],
      heightMeters: 10 + (i % 5) * 4,
      levels: 4,
      buildingType: i % 3 === 0 ? 'apartments' : i % 3 === 1 ? 'commercial' : 'industrial',
    };
  });

  const roads = Array.from({ length: 6 }, (_, i) => ({
    id: 500 + i,
    highway: i % 2 === 0 ? 'secondary' : 'residential',
    name: `Ulice ${i}`,
    points: [
      [ox + 20, oz + 80 + i * 75],
      [ox + 490, oz + 80 + i * 75],
    ] as [number, number][],
  }));

  return {
    cx,
    cz,
    chunkSize: 512,
    tracks: [
      {
        id: 10,
        nodeIds: [1, 2],
        points: [
          [ox + 10, oz + 250],
          [ox + 500, oz + 250],
        ],
      },
      {
        id: 11,
        nodeIds: [3, 4],
        points: [
          [ox + 10, oz + 254],
          [ox + 500, oz + 254],
        ],
      },
    ],
    roads,
    stops: [
      {
        id: 90,
        name: 'Centrum',
        x: ox + 160,
        z: oz + 250,
      },
    ],
    buildings,
  };
}

function makeMockDevActions(): DevConsoleActions {
  return {
    getStops: () => ['Hlavní nádraží', 'Mírové náměstí'],
    teleportToStop: async (s) => String(s),
    setSpeedKmh: (kmh) => kmh,
    fillSand: () => {},
    setTimePreset: () => {},
    setTimeClock: () => {},
    setWeather: () => {},
    setTrafficEnabled: () => {},
    clearNearbyTraffic: () => ({ clearedTrams: 0, clearedCars: 0 }),
    spawnPorsche: (count) => ({ ok: true, message: `Spawned ${count}` }),
    clearPorscheClones: () => 'Cleared',
    releasePorsche: () => 'Released',
    getPorscheStatusLines: () => ['Porsche OK'],
    listEvents: () => ({ seed: 42, events: [] }),
    teleportToEvent: async () => null,
    getStatusLines: () => ['FPS: 75', 'Draw Calls: 240'],
  };
}

describe('Milestone 26.1: Micro-batched chunk builder & deadline budget', () => {
  it('passes deadlineMs in tickBuild and Infinity in completeBuildSynchronously', () => {
    const receivedDeadlines: (number | undefined)[] = [];
    let clock = 10;
    const scheduler = new ChunkWorkScheduler<string>({
      buildBudgetMs: 2.6,
      now: () => clock,
    });

    scheduler.enqueueBuild({
      key: '1_0',
      centerX: 768,
      centerZ: 256,
      step(deadlineMs?: number) {
        receivedDeadlines.push(deadlineMs);
        clock += 3.0;
        return receivedDeadlines.length >= 2;
      },
      finalize: () => 'done',
      cancel: () => {},
    });

    const tick1 = scheduler.tickBuild({ x: 0, z: 0, heading: 0, speedMs: 15 }, () => {}, 2.6);
    expect(tick1.stepsRun).toBe(1);
    expect(receivedDeadlines[0]).toBeCloseTo(12.6, 5);

    const syncDeadlines: (number | undefined)[] = [];
    scheduler.enqueueBuild({
      key: '2_0',
      centerX: 1280,
      centerZ: 256,
      step(deadlineMs?: number) {
        syncDeadlines.push(deadlineMs);
        return syncDeadlines.length >= 2;
      },
      finalize: () => 'sync',
      cancel: () => {},
    });

    const res = scheduler.completeBuildSynchronously('2_0');
    expect(res).toBe('sync');
    expect(syncDeadlines).toEqual([Infinity, Infinity]);
  });

  it('yields across many micro-steps when deadline expires and produces precomputed bounds', () => {
    const chunk = makeDenseSyntheticChunk(0, 0);
    let nowCalls = 0;
    // Simulate a tight clock that expires on almost every check
    const tightClock = () => (nowCalls++) * 5;

    const job = createIncrementalChunkBuildJob({
      key: '0_0',
      chunk,
      treesEnabled: true,
      buildingBatchSize: 24,
      now: tightClock,
    });

    let steps = 0;
    let done = false;
    while (!done && steps < 5000) {
      const deadline = tightClock() + 1;
      done = job.step(deadline);
      steps++;
    }

    expect(done).toBe(true);
    // Old monolithic builder had only ~7 steps; micro-batching splits roads, tracks, poles, buildings, trees, etc.
    expect(steps).toBeGreaterThan(20);

    const group = job.finalize();
    expect(group.children.length).toBeGreaterThan(0);

    // Every emitted mesh/InstancedMesh must already have boundingBox and boundingSphere computed
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        expect(mesh.geometry.boundingBox).not.toBeNull();
        expect(mesh.geometry.boundingSphere).not.toBeNull();
      }
    });

    disposeChunkGroup(group);
  });
});

describe('Milestone 26.1: 2x AI Porsche & spatial separation', () => {
  it('assigns up to 2 civilian AI Porsches on distinct roads with >= 220 m separation', () => {
    expect(HERO_EXOTIC_AI_LIMIT).toBe(2);
    expect(shouldLoadHeroExoticVehicle('low')).toBe(false);
    expect(shouldLoadHeroExoticVehicle('medium')).toBe(true);
    expect(shouldLoadHeroExoticVehicle('high')).toBe(true);

    const cars: HeroAssignableCar[] = [
      { id: 1, kind: 'van', isEmergency: true, x: 0, z: 0, roadId: 1, laneId: '1_1' },
      { id: 2, kind: 'bus', isEmergency: false, x: 500, z: 0, roadId: 2, laneId: '2_1' },
      { id: 3, kind: 'sedan', isEmergency: false, x: 0, z: 0, roadId: 10, laneId: '10_1', isHeroExotic: true },
      { id: 4, kind: 'hatchback', isEmergency: false, x: 20, z: 10, roadId: 10, laneId: '10_2' },
      { id: 5, kind: 'sedan', isEmergency: false, x: 40, z: 10, roadId: 11, laneId: '11_1' },
      { id: 6, kind: 'hatchback', isEmergency: false, x: 340, z: 0, roadId: 12, laneId: '12_1' },
    ];

    const ids = assignHeroExoticCars(cars, HERO_EXOTIC_AI_LIMIT, HERO_EXOTIC_MIN_SEPARATION_METERS);
    expect(ids).toEqual([3, 6]);
    expect(cars.filter((c) => c.isHeroExotic).length).toBe(2);
    expect(cars.find((c) => c.id === 1)?.isHeroExotic).toBeFalsy();
    expect(cars.find((c) => c.id === 2)?.isHeroExotic).toBeFalsy();

    // Extra hero flags get trimmed down to max 2
    cars[3].isHeroExotic = true;
    cars[4].isHeroExotic = true;
    const trimmed = assignHeroExoticCars(cars, 2, HERO_EXOTIC_MIN_SEPARATION_METERS);
    expect(trimmed.length).toBe(2);
    expect(cars.filter((c) => c.isHeroExotic).length).toBe(2);
  });

  it('AiTrafficManager maintains 2 spaced AI Porsches across spawn and road updates', () => {
    const network = TrackNetwork.fromRawTracks([
      {
        id: 1,
        nodeIds: [1, 2],
        points: [
          [-200, 0],
          [600, 0],
        ],
      },
    ]);
    const roads = Array.from({ length: 8 }, (_, i) => ({
      id: 100 + i,
      highway: 'secondary',
      name: `Třída ${i}`,
      points: [
        [-200 + i * 80, 40 + (i % 2) * 300],
        [100 + i * 80, 40 + (i % 2) * 300],
      ] as [number, number][],
    }));

    const mgr = new AiTrafficManager(network, roads, { x: 100, z: 100 }, {
      targetCarCount: 16,
      targetTramCount: 0,
    });
    const heroes = mgr.getCars().filter((c) => c.isHeroExotic);
    expect(heroes.length).toBe(2);
    expect(heroes[0].roadId).not.toBe(heroes[1].roadId);
    const sep = Math.hypot(heroes[0].x - heroes[1].x, heroes[0].z - heroes[1].z);
    expect(sep).toBeGreaterThanOrEqual(HERO_EXOTIC_MIN_SEPARATION_METERS);
  });
});

describe('Milestone 26.1: Porsche geometry merging & shared buffer safety', () => {
  it('merges static meshes sharing materials with mismatched attributes and protects shared buffers', () => {
    const root = new THREE.Group();
    root.name = 'hero-exotic-porsche-911-gt3-rs';

    const paintMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.08, clearcoat: 1 });

    // Mesh A: has tangent + uv1 + uv2
    const gA = new THREE.BoxGeometry(1, 1, 1);
    gA.setAttribute('uv1', new THREE.Float32BufferAttribute(new Float32Array(gA.attributes.position.count * 2), 2));
    gA.setAttribute('uv2', new THREE.Float32BufferAttribute(new Float32Array(gA.attributes.position.count * 2), 2));
    gA.setAttribute('tangent', new THREE.Float32BufferAttribute(new Float32Array(gA.attributes.position.count * 4), 4));
    const mA = new THREE.Mesh(gA, paintMat);
    mA.position.set(0, 0.5, 0);
    mA.castShadow = true;

    // Mesh B: only position/normal/uv, different material instance with identical properties
    const paintMatDup = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.6 });
    const gB = new THREE.BoxGeometry(1, 1, 1);
    const mB = new THREE.Mesh(gB, paintMatDup);
    mB.position.set(2, 0.5, 0);
    mB.scale.set(-1, 1, 1); // negative scale triggers winding flip safely

    // Mesh C: different material
    const gC = new THREE.BoxGeometry(0.8, 0.4, 0.8);
    const mC = new THREE.Mesh(gC, glassMat);
    mC.position.set(1, 1.2, 0);

    // Mesh D: multi-material safe fallback
    const gD = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    const mD = new THREE.Mesh(gD, [paintMat, glassMat]);
    mD.position.set(0, 0.1, 1);

    root.add(mA, mB, mC, mD);

    const opt = optimizeStaticModelByMaterial(root);
    expect(opt.rawMeshCount).toBe(4);
    // paintMat + paintMatDup merged (1) + glassMat (1) + multi-mat fallback (1) = 3
    expect(opt.meshCount).toBe(3);
    expect(opt.triangleCount).toBe(4 * 12);

    const disposeSpies: ReturnType<typeof vi.spyOn>[] = [];
    opt.group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        expect(mesh.castShadow).toBe(false);
        expect(mesh.receiveShadow).toBe(true);
        expect(mesh.geometry.userData.sharedGeometry).toBe(true);
        expect(mesh.geometry.boundingBox).not.toBeNull();
        expect(mesh.geometry.boundingSphere).not.toBeNull();
        disposeSpies.push(vi.spyOn(mesh.geometry, 'dispose'));
      }
    });

    // Shallow clone shares exact geometry and material references
    const clone1 = opt.group.clone(true);
    const clone2 = opt.group.clone(true);
    const firstMesh = opt.group.children[0] as THREE.Mesh;
    expect((clone1.children[0] as THREE.Mesh).geometry).toBe(firstMesh.geometry);
    expect((clone2.children[0] as THREE.Mesh).geometry).toBe(firstMesh.geometry);
    expect((clone1.children[0] as THREE.Mesh).material).toBe(firstMesh.material);

    // disposeChunkGroup must never dispose shared geometries
    disposeChunkGroup(clone1);
    for (const spy of disposeSpies) {
      expect(spy).not.toHaveBeenCalled();
    }
  });
});

describe('Milestone 26.1: devConsole stats alias', () => {
  it('treats stats identically to status and supports autocomplete and help listing', async () => {
    expect(parseDevCommand('stats')).toEqual({ kind: 'status' });
    expect(parseDevCommand('STATS')).toEqual({ kind: 'status' });
    expect(autocompleteDevCommand('stats', [])).toBe('stats');

    const stateA = createDefaultCheatState();
    const stateB = createDefaultCheatState();
    const actions = makeMockDevActions();
    const resStatus = await executeDevCommand('status', stateA, actions);
    const resStats = await executeDevCommand('stats', stateB, actions);
    expect(resStats).toEqual(resStatus);

    const help = await executeDevCommand('help', stateA, actions);
    expect(help.lines.some((line) => line.includes('stats'))).toBe(true);
  });
});
