import type {
  OsmChunk,
  OsmManifest,
  OsmNetworkIndex,
  OsmRoad,
  OsmStop,
  OsmTrack,
} from './osmTypes.ts';

export type JsonFetcher = (url: string) => Promise<Response>;

export interface ChunkCoords {
  readonly cx: number;
  readonly cz: number;
}

export interface ChunkWindowDiff {
  readonly toLoad: string[];
  readonly toUnload: string[];
}

export function getChunkKey(cx: number, cz: number): string {
  return `${cx}_${cz}`;
}

export function worldToChunkCoords(x: number, z: number, chunkSize: number): ChunkCoords {
  return {
    cx: Math.floor(x / chunkSize),
    cz: Math.floor(z / chunkSize),
  };
}

/**
 * Computes which chunks should be loaded/unloaded around (centerCx, centerCz)
 * using loadRadius & unloadRadius hysteresis to prevent thrashing on chunk borders.
 */
export function computeChunkWindowDiff(
  centerCx: number,
  centerCz: number,
  availableKeys: ReadonlySet<string>,
  loadedKeys: ReadonlySet<string>,
  loadRadius = 2,
  unloadRadius = 3
): ChunkWindowDiff {
  const toLoad: { key: string; distSq: number }[] = [];
  for (let dx = -loadRadius; dx <= loadRadius; dx++) {
    for (let dz = -loadRadius; dz <= loadRadius; dz++) {
      const cx = centerCx + dx;
      const cz = centerCz + dz;
      const key = getChunkKey(cx, cz);
      if (availableKeys.has(key) && !loadedKeys.has(key)) {
        toLoad.push({ key, distSq: dx * dx + dz * dz });
      }
    }
  }
  toLoad.sort((a, b) => a.distSq - b.distSq);

  const toUnload: string[] = [];
  for (const key of loadedKeys) {
    const [cxStr, czStr] = key.split('_');
    const cx = Number(cxStr);
    const cz = Number(czStr);
    if (Math.abs(cx - centerCx) > unloadRadius || Math.abs(cz - centerCz) > unloadRadius) {
      toUnload.push(key);
    }
  }

  return {
    toLoad: toLoad.map((item) => item.key),
    toUnload,
  };
}

export interface WorldChunkCallbacks {
  readonly onChunkLoaded?: (key: string, chunk: OsmChunk) => void;
  readonly onChunkUnloaded?: (key: string) => void;
}

/**
 * Dynamic tile/chunk streamer for the Ostrava DPO map.
 */
export class WorldChunkManager {
  private readonly baseUrl: string;
  private readonly fetcher: JsonFetcher;
  private readonly callbacks: WorldChunkCallbacks;
  private readonly loadRadius: number;
  private readonly unloadRadius: number;

  private manifest: OsmManifest | null = null;
  private networkIndex: OsmNetworkIndex | null | undefined = undefined;
  private readonly chunkMeta = new Map<string, string>();
  private readonly loadedChunks = new Map<string, OsmChunk>();
  private readonly inflight = new Map<string, Promise<OsmChunk | null>>();
  private lastCenterKey = '';
  private unloadedCount = 0;

  constructor(
    baseUrl = './data/osm',
    callbacks: WorldChunkCallbacks = {},
    options: { fetcher?: JsonFetcher; loadRadius?: number; unloadRadius?: number } = {}
  ) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.fetcher = options.fetcher ?? ((url) => fetch(url));
    this.callbacks = callbacks;
    this.loadRadius = options.loadRadius ?? 2;
    this.unloadRadius = options.unloadRadius ?? 3;
  }

  async init(): Promise<OsmManifest> {
    const res = await this.fetcher(`${this.baseUrl}/manifest.json`);
    if (!res.ok) {
      throw new Error(`Failed to load OSM manifest: HTTP ${res.status}`);
    }
    const manifest = (await res.json()) as OsmManifest;
    this.manifest = manifest;
    this.chunkMeta.clear();
    for (const entry of manifest.chunks) {
      this.chunkMeta.set(getChunkKey(entry.cx, entry.cz), entry.file);
    }
    return manifest;
  }

  getManifest(): OsmManifest {
    if (!this.manifest) {
      throw new Error('WorldChunkManager has not been initialized yet.');
    }
    return this.manifest;
  }

  getLoadedChunks(): OsmChunk[] {
    return Array.from(this.loadedChunks.values());
  }

  getLoadedCount(): number {
    return this.loadedChunks.size;
  }

  getUnloadedCount(): number {
    return this.unloadedCount;
  }

  getLoadedRoads(): OsmRoad[] {
    const byId = new Map<number, OsmRoad>();
    for (const chunk of this.loadedChunks.values()) {
      for (const road of chunk.roads) {
        byId.set(road.id, road);
      }
    }
    return Array.from(byId.values());
  }

  /**
   * Loads pre-indexed network.json (1 HTTP request) if present; returns null if unavailable
   * so chunk-by-chunk fallback continues to work seamlessly.
   */
  async loadNetworkIndex(): Promise<OsmNetworkIndex | null> {
    if (this.networkIndex !== undefined) {
      return this.networkIndex;
    }
    try {
      const res = await this.fetcher(`${this.baseUrl}/network.json`);
      if (!res.ok) {
        this.networkIndex = null;
        return null;
      }
      const data = (await res.json()) as OsmNetworkIndex;
      if (data && Array.isArray(data.tracks) && Array.isArray(data.stops)) {
        this.networkIndex = data;
        return data;
      }
      this.networkIndex = null;
      return null;
    } catch {
      this.networkIndex = null;
      return null;
    }
  }

  /**
   * Reads chunks that contain tram tracks (`entry.tracks > 0`) to assemble the drivable
   * route graph without mounting distant building/road 3D meshes into the scene.
   */
  async loadAllTrackSegments(): Promise<OsmTrack[]> {
    const idx = await this.loadNetworkIndex();
    if (idx && idx.tracks.length > 0) {
      return [...idx.tracks];
    }
    const manifest = this.getManifest();
    const trackEntries = manifest.chunks.filter((c) => c.tracks > 0);
    const tracks: OsmTrack[] = [];
    await Promise.all(
      trackEntries.map(async (entry) => {
        const res = await this.fetcher(`${this.baseUrl}/${entry.file}`);
        if (!res.ok) {
          return;
        }
        const chunk = (await res.json()) as OsmChunk;
        tracks.push(...chunk.tracks);
      })
    );
    return tracks;
  }

  /**
   * Reads roads from all track-bearing chunks and their immediate 1-chunk neighbors
   * so catenary pole placement has complete cross-chunk road geometry.
   */
  async loadRoadsNearTracks(): Promise<OsmRoad[]> {
    const idx = await this.loadNetworkIndex();
    if (idx && Array.isArray(idx.crossingRoads) && idx.crossingRoads.length > 0) {
      return [...idx.crossingRoads];
    }
    const manifest = this.getManifest();
    const trackEntries = manifest.chunks.filter((c) => c.tracks > 0);
    const targetEntries = manifest.chunks.filter((entry) =>
      trackEntries.some(
        (tc) => Math.abs(entry.cx - tc.cx) <= 1 && Math.abs(entry.cz - tc.cz) <= 1
      )
    );
    const roadsById = new Map<number, OsmRoad>();
    await Promise.all(
      targetEntries.map(async (entry) => {
        const key = getChunkKey(entry.cx, entry.cz);
        const cached = this.loadedChunks.get(key);
        if (cached) {
          for (const road of cached.roads) {
            roadsById.set(road.id, road);
          }
          return;
        }
        const res = await this.fetcher(`${this.baseUrl}/${entry.file}`);
        if (!res.ok) {
          return;
        }
        const chunk = (await res.json()) as OsmChunk;
        for (const road of chunk.roads) {
          roadsById.set(road.id, road);
        }
      })
    );
    return Array.from(roadsById.values());
  }

  /**
   * Loads all named tram platform stops across chunks containing stops.
   */
  async loadAllStops(): Promise<OsmStop[]> {
    const idx = await this.loadNetworkIndex();
    if (idx && idx.stops.length > 0) {
      return [...idx.stops];
    }
    const manifest = this.getManifest();
    const stopEntries = manifest.chunks.filter((c) => c.stops > 0);
    const stopsById = new Map<number, OsmStop>();
    await Promise.all(
      stopEntries.map(async (entry) => {
        const key = getChunkKey(entry.cx, entry.cz);
        const cached = this.loadedChunks.get(key);
        if (cached) {
          for (const stop of cached.stops) {
            if (stop.name.trim()) {
              stopsById.set(stop.id, stop);
            }
          }
          return;
        }
        const res = await this.fetcher(`${this.baseUrl}/${entry.file}`);
        if (!res.ok) {
          return;
        }
        const chunk = (await res.json()) as OsmChunk;
        for (const stop of chunk.stops) {
          if (stop.name.trim()) {
            stopsById.set(stop.id, stop);
          }
        }
      })
    );
    return Array.from(stopsById.values());
  }

  /**
   * Loads all chunks within `radius` around (0, 0) (or all chunks if small MVP)
   * so the continuous route extraction has the full corridor ready.
   */
  async loadInitialCorridorChunks(radius = 3): Promise<OsmChunk[]> {
    const manifest = this.getManifest();
    const targets: string[] = [];
    for (const entry of manifest.chunks) {
      if (Math.abs(entry.cx) <= radius && Math.abs(entry.cz) <= radius) {
        targets.push(getChunkKey(entry.cx, entry.cz));
      }
    }
    await Promise.all(targets.map((key) => this.loadChunkByKey(key)));
    return this.getLoadedChunks();
  }

  hasLoadedChunk(key: string): boolean {
    return this.loadedChunks.has(key);
  }

  getLoadedChunk(key: string): OsmChunk | undefined {
    return this.loadedChunks.get(key);
  }

  getChunkSizeMeters(): number {
    return this.manifest?.chunkSizeMeters ?? 512;
  }

  async updatePosition(
    x: number,
    z: number,
    options?: { awaitCenterOnly?: boolean }
  ): Promise<void> {
    const manifest = this.getManifest();
    const { cx, cz } = worldToChunkCoords(x, z, manifest.chunkSizeMeters);
    const centerKey = getChunkKey(cx, cz);
    if (centerKey === this.lastCenterKey && this.loadedChunks.size > 0) {
      return;
    }
    this.lastCenterKey = centerKey;

    const availableKeys = new Set(this.chunkMeta.keys());
    const loadedKeys = new Set(this.loadedChunks.keys());
    const diff = computeChunkWindowDiff(
      cx,
      cz,
      availableKeys,
      loadedKeys,
      this.loadRadius,
      this.unloadRadius
    );

    for (const key of diff.toUnload) {
      this.loadedChunks.delete(key);
      this.unloadedCount++;
      this.callbacks.onChunkUnloaded?.(key);
    }

    const loadPromises = diff.toLoad.map((key) => this.loadChunkByKey(key));
    if (options?.awaitCenterOnly) {
      const centerIndex = diff.toLoad.indexOf(centerKey);
      if (centerIndex >= 0) {
        await loadPromises[centerIndex];
      } else {
        const pendingCenter = this.inflight.get(centerKey);
        if (pendingCenter) {
          await pendingCenter;
        }
      }
      // Keep surrounding loads detached so they stream in asynchronously
      void Promise.allSettled(loadPromises);
      return;
    }

    await Promise.all(loadPromises);
  }

  private async loadChunkByKey(key: string): Promise<OsmChunk | null> {
    const existing = this.loadedChunks.get(key);
    if (existing) {
      return existing;
    }
    const pending = this.inflight.get(key);
    if (pending) {
      return pending;
    }

    const relFile = this.chunkMeta.get(key);
    if (!relFile) {
      return null;
    }

    const task = (async () => {
      try {
        const res = await this.fetcher(`${this.baseUrl}/${relFile}`);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading ${relFile}`);
        }
        const chunk = (await res.json()) as OsmChunk;

        // Race-condition guard: if player sped away or teleported while JSON was in flight,
        // discard stale chunk instead of polluting loadedChunks or scheduling a dead build.
        if (this.lastCenterKey) {
          const [centerCxStr, centerCzStr] = this.lastCenterKey.split('_');
          const centerCx = Number(centerCxStr);
          const centerCz = Number(centerCzStr);
          if (
            Number.isFinite(centerCx) &&
            Number.isFinite(centerCz) &&
            (Math.abs(chunk.cx - centerCx) > this.unloadRadius ||
              Math.abs(chunk.cz - centerCz) > this.unloadRadius)
          ) {
            return null;
          }
        }

        this.loadedChunks.set(key, chunk);
        this.callbacks.onChunkLoaded?.(key, chunk);
        return chunk;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, task);
    return task;
  }
}
