export interface OsmTrack {
  readonly id: number;
  readonly nodeIds: readonly number[];
  readonly points: readonly (readonly [number, number])[];
  readonly name?: string;
  readonly oneway?: string;
}

export interface OsmStop {
  readonly id: number;
  readonly name: string;
  readonly x: number;
  readonly z: number;
}

export interface OsmRoad {
  readonly id: number;
  readonly highway: string;
  readonly points: readonly (readonly [number, number])[];
  readonly name: string;
  readonly oneway?: 'yes' | '-1' | 'no' | boolean;
}

export interface OsmBuilding {
  readonly id: number;
  readonly points: readonly (readonly [number, number])[];
  readonly heightMeters: number;
  readonly buildingType: string;
}

export interface OsmChunk {
  readonly cx: number;
  readonly cz: number;
  readonly chunkSize: number;
  readonly tracks: readonly OsmTrack[];
  readonly stops: readonly OsmStop[];
  readonly roads: readonly OsmRoad[];
  readonly buildings: readonly OsmBuilding[];
}

export interface ManifestChunkEntry {
  readonly cx: number;
  readonly cz: number;
  readonly file: string;
  readonly tracks: number;
  readonly stops: number;
  readonly roads: number;
  readonly buildings: number;
}

export interface OsmManifest {
  readonly origin: {
    readonly name: string;
    readonly lat: number;
    readonly lon: number;
  };
  readonly scope: string;
  readonly bbox: readonly number[];
  readonly chunkSizeMeters: number;
  readonly chunkCount: number;
  readonly connectivity: {
    readonly trackSegments: number;
    readonly uniqueNodes: number;
    readonly connectedComponents: number;
    readonly switchNodes: number;
    readonly deadEndNodes: number;
  };
  readonly stopsSummary: readonly OsmStop[];
  readonly chunks: readonly ManifestChunkEntry[];
}

export interface OsmNetworkIndex {
  readonly tracks: readonly OsmTrack[];
  readonly stops: readonly OsmStop[];
  readonly crossingRoads: readonly OsmRoad[];
}
