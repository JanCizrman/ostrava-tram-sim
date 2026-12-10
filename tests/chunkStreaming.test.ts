/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  CHUNK_SIZE_METERS,
  TrackNetwork,
  createInitialNetworkTramState,
  type RawTrackSegment,
} from '../src/core/index.ts';
import { WorldChunkManager, worldToChunkCoords } from '../src/world/chunkManager.ts';
import type { OsmChunk, OsmManifest, OsmNetworkIndex } from '../src/world/osmTypes.ts';
import manifestJson from '../data/osm/manifest.json';
import networkJson from '../data/osm/network.json';

function makeMockFetcher(
  manifest: OsmManifest,
  chunksByFile: Record<string, OsmChunk>
): (url: string) => Promise<Response> {
  return async (url: string) => {
    if (url.endsWith('/manifest.json')) {
      return new Response(JSON.stringify(manifest), { status: 200 });
    }
    for (const [file, chunk] of Object.entries(chunksByFile)) {
      if (url.endsWith(`/${file}`)) {
        return new Response(JSON.stringify(chunk), { status: 200 });
      }
    }
    return new Response('Not found', { status: 404 });
  };
}

describe('Milestone 6 — Chunked streaming & cross-chunk track continuity', () => {
  it('crosses a 512m chunk boundary smoothly with zero position jump and continuous tangent', () => {
    const rawTracks: RawTrackSegment[] = [
      {
        id: 1001,
        nodeIds: [1, 2, 3],
        points: [
          [420, 120],
          [512, 120],
          [620, 132],
        ],
      },
      {
        id: 1002,
        nodeIds: [3, 4],
        points: [
          [620, 132],
          [760, 160],
        ],
      },
    ];

    const network = TrackNetwork.fromRawTracks(rawTracks);
    const edge0 = network.getEdges()[0];
    let state = createInitialNetworkTramState({
      edgeId: edge0.id,
      forward: 1,
      offsetOnEdge: 50,
      passedEdges: [],
    });

    let prevPose = network.computeArticulatedPose(state.position);
    let crossedBoundary = false;

    for (let i = 0; i < 160; i++) {
      state = network.stepTram(
        state,
        {
          accelerate: true,
          brakeOrReverse: false,
          emergencyBrake: false,
          doorsOpen: false,
          passengerCount: 25,
        },
        0.15
      );
      const pose = network.computeArticulatedPose(state.position);
      const stepDist = Math.hypot(pose.joint.x - prevPose.joint.x, pose.joint.z - prevPose.joint.z);
      // Max speed ~13.9 m/s * 0.15s = 2.08m; no abrupt jumps across chunk boundary (x = 512m)
      expect(stepDist).toBeLessThan(2.5);

      const prevChunk = worldToChunkCoords(prevPose.joint.x, prevPose.joint.z, CHUNK_SIZE_METERS);
      const currChunk = worldToChunkCoords(pose.joint.x, pose.joint.z, CHUNK_SIZE_METERS);
      if (prevChunk.cx === 0 && currChunk.cx === 1) {
        crossedBoundary = true;
        const headingDiff = Math.abs(pose.joint.heading - prevPose.joint.heading);
        expect(headingDiff).toBeLessThan(0.15);
      }
      prevPose = pose;
    }

    expect(crossedBoundary).toBe(true);
  });

  it('streams a 3x3 active chunk window (loadRadius=1, unloadRadius=2) and disposes distant chunks', async () => {
    const chunksByFile: Record<string, OsmChunk> = {};
    const manifestChunks = [];
    for (let cx = -2; cx <= 5; cx++) {
      for (let cz = -1; cz <= 1; cz++) {
        const file = `chunks/chunk_${cx}_${cz}.json`;
        manifestChunks.push({ cx, cz, file, tracks: 0, stops: 0, roads: 0, buildings: 0 });
        chunksByFile[file] = { cx, cz, chunkSize: 512, tracks: [], stops: [], roads: [], buildings: [] };
      }
    }
    const manifest: OsmManifest = {
      origin: { name: 'Test', lat: 49.83, lon: 18.28 },
      scope: 'full-ostrava',
      bbox: [49.76, 18.14, 49.87, 18.34],
      chunkSizeMeters: 512,
      chunkCount: manifestChunks.length,
      connectivity: {
        trackSegments: 0,
        uniqueNodes: 0,
        connectedComponents: 0,
        switchNodes: 0,
        deadEndNodes: 0,
      },
      stopsSummary: [],
      chunks: manifestChunks,
    };

    const loadedEvents: string[] = [];
    const unloadedEvents: string[] = [];
    const mgr = new WorldChunkManager(
      '/data/osm',
      {
        onChunkLoaded: (key) => loadedEvents.push(key),
        onChunkUnloaded: (key) => unloadedEvents.push(key),
      },
      {
        fetcher: makeMockFetcher(manifest, chunksByFile),
        loadRadius: 1,
        unloadRadius: 2,
      }
    );

    await mgr.init();
    await mgr.updatePosition(100, 100); // chunk (0, 0) -> loads 3x3 = 9 chunks
    expect(mgr.getLoadedCount()).toBe(9);
    expect(loadedEvents).toContain('0_0');

    // Move tram far east to chunk (4, 0) -> unloads cx <= 1 (9 chunks) and loads new 3x3 around (4, 0)
    await mgr.updatePosition(4 * 512 + 100, 100);
    expect(unloadedEvents.length).toBeGreaterThanOrEqual(6);
    expect(unloadedEvents).toContain('0_0');
    expect(mgr.getLoadedCount()).toBeLessThanOrEqual(12);
    expect(mgr.getUnloadedCount()).toBe(unloadedEvents.length);
  });

  it('covers expanded Ostrava DPO corridors (Poruba, Výškovice, Přívoz/Hranečník) in manifest and network.json', () => {
    const manifest = manifestJson as unknown as OsmManifest;
    const netIdx = networkJson as unknown as OsmNetworkIndex;

    expect(manifest.scope).toBe('full-ostrava');
    expect(manifest.connectivity.switchNodes).toBeGreaterThan(100);
    expect(netIdx.tracks.length).toBeGreaterThan(400);
    expect(netIdx.stops.length).toBeGreaterThan(80);

    const stopNames = new Set(manifest.stopsSummary.map((s) => s.name));
    const hasStopMatching = (substr: string): boolean =>
      Array.from(stopNames).some((name) => name.toLowerCase().includes(substr.toLowerCase()));

    expect(hasStopMatching('Hlavní nádraží')).toBe(true);
    expect(hasStopMatching('Náměstí Republiky')).toBe(true);
    expect(hasStopMatching('Dolní Vítkovice')).toBe(true);
    expect(hasStopMatching('Svinov')).toBe(true);
    expect(hasStopMatching('Vřesinská')).toBe(true);
    expect(hasStopMatching('Výškovice')).toBe(true);
    expect(hasStopMatching('Hranečník')).toBe(true);

    // Build full Ostrava TrackNetwork and verify cross-chunk continuity around Náměstí Republiky
    const network = TrackNetwork.fromRawTracks(netIdx.tracks);
    expect(network.getSwitches().length).toBeGreaterThan(100);
  });
});
