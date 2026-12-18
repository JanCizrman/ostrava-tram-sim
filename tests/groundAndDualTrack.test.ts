import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  buildChunkGroup,
  buildTrackDeduplicationKey,
  deduplicateTracks,
  disposeChunkGroup,
} from '../src/render/chunkMeshBuilder.ts';
import {
  GROUND_PLANE_SIZE,
  GROUND_TILE_STEP_M,
  SURFACE_RENDER_ORDER,
  snapGroundCoordinate,
} from '../src/render/surfaceLayers.ts';
import type { OsmChunk, OsmRoad, OsmTrack } from '../src/world/osmTypes.ts';

describe('Milestone 17.6 — Negative Painter Order, Single Global Ground & Dual-Track Ballast/Sleepers/BKP', () => {
  it('enforces strict negative SURFACE_RENDER_ORDER and 16 m snapped global ground coordinates', () => {
    expect(SURFACE_RENDER_ORDER.SKY).toBe(-100);
    expect(SURFACE_RENDER_ORDER.GROUND).toBe(-60);
    expect(SURFACE_RENDER_ORDER.SIDEWALK).toBe(-50);
    expect(SURFACE_RENDER_ORDER.ROAD_ASPHALT).toBe(-40);
    expect(SURFACE_RENDER_ORDER.ROAD_MARKINGS).toBe(-30);
    expect(SURFACE_RENDER_ORDER.TRACK_BALLAST).toBe(-20);
    expect(SURFACE_RENDER_ORDER.CROSSING_PANEL).toBe(-15);
    expect(SURFACE_RENDER_ORDER.WORKZONE_GRAVEL).toBe(-10);

    const ordered = [
      SURFACE_RENDER_ORDER.SKY,
      SURFACE_RENDER_ORDER.GROUND,
      SURFACE_RENDER_ORDER.SIDEWALK,
      SURFACE_RENDER_ORDER.ROAD_ASPHALT,
      SURFACE_RENDER_ORDER.ROAD_MARKINGS,
      SURFACE_RENDER_ORDER.TRACK_BALLAST,
      SURFACE_RENDER_ORDER.CROSSING_PANEL,
      SURFACE_RENDER_ORDER.WORKZONE_GRAVEL,
      0,
    ];
    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i - 1]).toBeLessThan(ordered[i]);
    }

    expect(GROUND_PLANE_SIZE).toBe(3200);
    expect(GROUND_TILE_STEP_M).toBe(16);
    expect(snapGroundCoordinate(0)).toBe(0);
    expect(snapGroundCoordinate(7.9)).toBe(0);
    expect(snapGroundCoordinate(8.1)).toBe(16);
    expect(snapGroundCoordinate(-470.5)).toBe(-464);
    expect(snapGroundCoordinate(-2008.2)).toBe(-2016);
  });

  it('never collapses two parallel tracks (3.2 m spacing) in deduplicateTracks even with identical id', () => {
    const leftTrack: OsmTrack = {
      id: 1278130799,
      nodeIds: [1, 2, 3],
      points: [
        [100.0, 50.0],
        [100.0, 150.0],
        [100.0, 250.0],
      ],
    };
    const rightTrack: OsmTrack = {
      id: 1278130799,
      nodeIds: [4, 5, 6],
      points: [
        [103.2, 50.0],
        [103.2, 150.0],
        [103.2, 250.0],
      ],
    };

    expect(buildTrackDeduplicationKey(leftTrack)).not.toBe(
      buildTrackDeduplicationKey(rightTrack)
    );

    const deduped = deduplicateTracks([leftTrack], [leftTrack, rightTrack]);
    expect(deduped).toHaveLength(2);
  });

  it('generates ballast, sleepers, BKP crossing panels and rails for BOTH parallel tracks, uses negative Painter Order without per-chunk ground', () => {
    const leftTrack: OsmTrack = {
      id: 101,
      nodeIds: [1, 2],
      points: [
        [100.0, 40.0],
        [100.0, 220.0],
      ],
    };
    const rightTrack: OsmTrack = {
      id: 102,
      nodeIds: [3, 4],
      points: [
        [103.2, 220.0],
        [103.2, 40.0],
      ],
    };
    const crossingRoad: OsmRoad = {
      id: 501,
      highway: 'primary',
      name: 'Myslbekova Test',
      points: [
        [60.0, 130.0],
        [140.0, 130.0],
      ],
    };
    const chunk: OsmChunk = {
      cx: 0,
      cz: 0,
      chunkSize: 512,
      tracks: [leftTrack, rightTrack],
      stops: [],
      roads: [crossingRoad],
      buildings: [],
    };

    const group = buildChunkGroup('0_0', chunk, [leftTrack, rightTrack], [crossingRoad], false, []);

    const meshesByName = new Map<string, THREE.Mesh>();
    const allNames: string[] = [];
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
        allNames.push(obj.name);
        meshesByName.set(obj.name, obj);
      }
    });

    // Single global ground invariant: no per-chunk grass or ground tiles
    for (const name of allNames) {
      expect(name.toLowerCase()).not.toContain('ground');
      expect(name.toLowerCase()).not.toContain('grass');
    }

    // Verify exact negative renderOrder and flat material properties
    const expectedFlatLayers: readonly [string, number][] = [
      ['chunk-sidewalks', SURFACE_RENDER_ORDER.SIDEWALK],
      ['chunk-roads', SURFACE_RENDER_ORDER.ROAD_ASPHALT],
      ['chunk-road-markings', SURFACE_RENDER_ORDER.ROAD_MARKINGS],
      ['chunk-ballast', SURFACE_RENDER_ORDER.TRACK_BALLAST],
      ['chunk-crossing-panels', SURFACE_RENDER_ORDER.CROSSING_PANEL],
    ];
    for (const [name, expectedOrder] of expectedFlatLayers) {
      const mesh = meshesByName.get(name);
      expect(mesh, `Missing flat surface mesh ${name}`).toBeDefined();
      expect(mesh!.renderOrder).toBe(expectedOrder);
      const mat = mesh!.material as THREE.Material;
      expect(mat.depthTest).toBe(false);
      expect(mat.depthWrite).toBe(false);
      expect(mat.transparent).toBe(false);
      expect(mat.side).toBe(THREE.DoubleSide);
    }

    // Verify 3D track meshes keep renderOrder = 0 and depthTest/depthWrite = true
    const railsMesh = meshesByName.get('chunk-rails');
    const sleepersMesh = meshesByName.get('chunk-sleepers') as THREE.InstancedMesh | undefined;
    expect(railsMesh).toBeDefined();
    expect(sleepersMesh).toBeDefined();
    for (const mesh3d of [railsMesh!, sleepersMesh!]) {
      expect(mesh3d.renderOrder).toBe(0);
      const mat = mesh3d.material as THREE.Material;
      expect(mat.depthTest).toBe(true);
      expect(mat.depthWrite).toBe(true);
    }

    // Verify BOTH parallel tracks (x = 100.0 and x = 103.2) received rails, ballast, crossing panels, and sleepers
    const hasVerticesNearX = (mesh: THREE.Mesh, targetX: number, tolerance = 0.5): boolean => {
      const pos = mesh.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        if (Math.abs(pos.getX(i) - targetX) <= tolerance) {
          return true;
        }
      }
      return false;
    };

    const ballastMesh = meshesByName.get('chunk-ballast')!;
    const panelMesh = meshesByName.get('chunk-crossing-panels')!;
    expect(hasVerticesNearX(railsMesh!, 100.0 - 0.7175, 0.15)).toBe(true);
    expect(hasVerticesNearX(railsMesh!, 100.0 + 0.7175, 0.15)).toBe(true);
    expect(hasVerticesNearX(railsMesh!, 103.2 - 0.7175, 0.15)).toBe(true);
    expect(hasVerticesNearX(railsMesh!, 103.2 + 0.7175, 0.15)).toBe(true);
    expect(hasVerticesNearX(ballastMesh, 100.0 - 1.25, 0.15)).toBe(true);
    expect(hasVerticesNearX(ballastMesh, 100.0 + 1.25, 0.15)).toBe(true);
    expect(hasVerticesNearX(ballastMesh, 103.2 - 1.25, 0.15)).toBe(true);
    expect(hasVerticesNearX(ballastMesh, 103.2 + 1.25, 0.15)).toBe(true);
    expect(hasVerticesNearX(panelMesh, 100.0 - 1.05, 0.15)).toBe(true);
    expect(hasVerticesNearX(panelMesh, 100.0 + 1.05, 0.15)).toBe(true);
    expect(hasVerticesNearX(panelMesh, 103.2 - 1.05, 0.15)).toBe(true);
    expect(hasVerticesNearX(panelMesh, 103.2 + 1.05, 0.15)).toBe(true);

    let leftSleepers = 0;
    let rightSleepers = 0;
    const mat4 = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    for (let i = 0; i < sleepersMesh!.count; i++) {
      sleepersMesh!.getMatrixAt(i, mat4);
      pos.setFromMatrixPosition(mat4);
      if (Math.abs(pos.x - 100.0) < 0.2) leftSleepers++;
      if (Math.abs(pos.x - 103.2) < 0.2) rightSleepers++;
    }
    expect(leftSleepers).toBeGreaterThan(50);
    expect(rightSleepers).toBeGreaterThan(50);

    disposeChunkGroup(group);
  });

  it('bridges narrow median gaps on divided-road crossings without gravel strips', () => {
    const track: OsmTrack = {
      id: 20,
      nodeIds: [1, 2],
      points: [
        [80, 20],
        [80, 140],
      ],
    };
    // Two parallel carriageways of a divided road (secondary halfW = 3.5 m) at z = 76 and z = 85.5
    // Gap between edges: (85.5 - 3.5) - (76 + 3.5) = 2.5 m <= 4.0 m -> must bridge cleanly!
    const roadA: OsmRoad = {
      id: 301,
      highway: 'secondary',
      name: 'Rozdělená A',
      points: [
        [20, 76],
        [140, 76],
      ],
    };
    const roadB: OsmRoad = {
      id: 302,
      highway: 'secondary',
      name: 'Rozdělená B',
      points: [
        [20, 85.5],
        [140, 85.5],
      ],
    };
    const chunk: OsmChunk = {
      cx: 0,
      cz: 0,
      chunkSize: 512,
      tracks: [track],
      stops: [],
      roads: [roadA, roadB],
      buildings: [],
    };
    const group = buildChunkGroup('0_0', chunk, [track], [roadA, roadB], false, []);
    const sleepersMesh = group.getObjectByName('chunk-sleepers') as THREE.InstancedMesh | undefined;
    expect(sleepersMesh).toBeDefined();
    const mat4 = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    for (let i = 0; i < sleepersMesh!.count; i++) {
      sleepersMesh!.getMatrixAt(i, mat4);
      pos.setFromMatrixPosition(mat4);
      // No sleepers (and thus no gravel) inside the bridged crossing span z = 73..88.5
      expect(pos.z >= 73 && pos.z <= 88.5).toBe(false);
    }
    disposeChunkGroup(group);
  });
});
