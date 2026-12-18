/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { OsmChunk, OsmRoad, OsmTrack } from '../src/world/osmTypes.ts';
import { buildChunkGroup, disposeChunkGroup } from '../src/render/chunkMeshBuilder.ts';
import { computeStopPlatforms } from '../src/world/stopPlacement.ts';
import manifestJson from '../data/osm/manifest.json';

const osmChunkModules = import.meta.glob<{ default: OsmChunk }>(
  '../data/osm/chunks/chunk_*.json',
  { eager: true }
);

describe('100% continuous catenary wire and pole coverage', () => {
  it('generates overhead wires and poles even when tracks are supplied via allTracks instead of chunk.tracks', () => {
    const track: OsmTrack = {
      id: 501,
      nodeIds: [1, 2],
      points: [
        [60, 40],
        [60, 240],
      ],
    };
    const emptyTracksChunk: OsmChunk = {
      cx: 0,
      cz: 0,
      chunkSize: 512,
      tracks: [],
      stops: [],
      roads: [],
      buildings: [],
    };

    const group = buildChunkGroup('0_0', emptyTracksChunk, [track], [], false, []);
    const wiresMesh = group.getObjectByName('chunk-catenary-wires') as THREE.Mesh | undefined;
    const polesMesh = group.getObjectByName('chunk-catenary-poles') as
      | THREE.InstancedMesh
      | undefined;

    expect(wiresMesh).toBeDefined();
    expect(wiresMesh!.userData.isTrackOrRoad).toBe(true);
    expect(wiresMesh!.geometry.boundingBox).not.toBeNull();
    expect(wiresMesh!.geometry.boundingSphere).not.toBeNull();
    expect(wiresMesh!.geometry.getAttribute('position').count).toBeGreaterThan(0);

    // Contact wire sits around y = 4.525..4.553 m and messenger around y = 5.08..5.102 m
    const pos = wiresMesh!.geometry.getAttribute('position');
    let hasContactWireY = false;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y >= 4.52 && y <= 4.56) {
        hasContactWireY = true;
        break;
      }
    }
    expect(hasContactWireY).toBe(true);
    expect(polesMesh).toBeDefined();
    expect(polesMesh!.count).toBeGreaterThanOrEqual(5);

    disposeChunkGroup(group);
  });

  it('covers 100% of owned track segments on real Ostrava OSM corridor chunks with catenary wires', () => {
    const allChunks = Object.values(osmChunkModules).map((m) => m.default);
    const trackById = new Map<number, OsmTrack>();
    const roadById = new Map<number, OsmRoad>();
    for (const ch of allChunks) {
      for (const t of ch.tracks) trackById.set(t.id, t);
      for (const r of ch.roads) roadById.set(r.id, r);
    }
    const allTracks = Array.from(trackById.values());
    const allRoads = Array.from(roadById.values());
    const platforms = computeStopPlatforms(
      (manifestJson as { stopsSummary: { id: number; name: string; x: number; z: number }[] })
        .stopsSummary,
      allTracks
    );

    const filterNear = <T extends { points: readonly (readonly [number, number])[] }>(
      items: readonly T[],
      chunk: OsmChunk,
      margin = 200
    ): T[] => {
      const minX = chunk.cx * chunk.chunkSize - margin;
      const maxX = (chunk.cx + 1) * chunk.chunkSize + margin;
      const minZ = chunk.cz * chunk.chunkSize - margin;
      const maxZ = (chunk.cz + 1) * chunk.chunkSize + margin;
      return items.filter((item) => {
        let iMinX = Infinity;
        let iMaxX = -Infinity;
        let iMinZ = Infinity;
        let iMaxZ = -Infinity;
        for (const [px, pz] of item.points) {
          if (px < iMinX) iMinX = px;
          if (px > iMaxX) iMaxX = px;
          if (pz < iMinZ) iMinZ = pz;
          if (pz > iMaxZ) iMaxZ = pz;
        }
        return iMaxX >= minX && iMinX <= maxX && iMaxZ >= minZ && iMinZ <= maxZ;
      });
    };

    // Sample core corridor chunks around Náměstí Republiky / Hlavní nádraží (|cx| <= 1, |cz| <= 1)
    const coreChunks = allChunks.filter(
      (c) => Math.abs(c.cx) <= 1 && Math.abs(c.cz) <= 1 && c.tracks.length > 0
    );
    expect(coreChunks.length).toBeGreaterThan(0);

    for (const chunk of coreChunks) {
      const localTracks = filterNear(allTracks, chunk, 200);
      const localRoads = filterNear(allRoads, chunk, 200);
      const lightChunk: OsmChunk = { ...chunk, buildings: [] };
      const group = buildChunkGroup(
        `${chunk.cx}_${chunk.cz}`,
        lightChunk,
        localTracks,
        localRoads,
        false,
        platforms
      );
      const wiresMesh = group.getObjectByName('chunk-catenary-wires') as THREE.Mesh | undefined;
      const railsMesh = group.getObjectByName('chunk-rails') as THREE.Mesh | undefined;
      expect(railsMesh).toBeDefined();
      expect(wiresMesh, `Missing catenary wires in chunk ${chunk.cx}_${chunk.cz}`).toBeDefined();
      expect(wiresMesh!.userData.isTrackOrRoad).toBe(true);
      expect(wiresMesh!.geometry.boundingSphere).not.toBeNull();

      // Verify every contact-wire region covers the chunk's rail vertices (max gap <= 4 m)
      const wirePos = wiresMesh!.geometry.getAttribute('position');
      const railPos = railsMesh!.geometry.getAttribute('position');
      const wireSamples: [number, number][] = [];
      for (let i = 0; i < wirePos.count; i += 4) {
        wireSamples.push([wirePos.getX(i), wirePos.getZ(i)]);
      }
      for (let i = 0; i < railPos.count; i += 12) {
        const rx = railPos.getX(i);
        const rz = railPos.getZ(i);
        let minD2 = Infinity;
        for (const [wx, wz] of wireSamples) {
          const d2 = (rx - wx) * (rx - wx) + (rz - wz) * (rz - wz);
          if (d2 < minD2) minD2 = d2;
        }
        expect(minD2).toBeLessThanOrEqual(4.0 * 4.0);
      }

      disposeChunkGroup(group);
    }
  }, 15_000);
});
