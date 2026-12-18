import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { getAtmospherePreset } from '../src/core/lightingPresets.ts';
import {
  appendBuildingArchitecture,
  applyBuildingMicroInset,
  classifyBuildingStyle,
  createBuildingStyleBuffers,
  pickBuildingColor,
  pickRoofColor,
  polygonSignedArea,
} from '../src/render/buildingGeometry.ts';
import { applyBuildingFacadeShader } from '../src/render/buildingFacadeShader.ts';
import { buildChunkGroup, disposeChunkGroup } from '../src/render/chunkMeshBuilder.ts';
import {
  createShrubGeometry,
  createTreeCrownGeometry,
  createTreeTrunkGeometry,
} from '../src/render/vegetationGeometry.ts';
import type { OsmBuilding, OsmChunk } from '../src/world/osmTypes.ts';

function hasOnlyFiniteValues(attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): boolean {
  const arr = attr.array as ArrayLike<number>;
  for (let i = 0; i < arr.length; i++) {
    if (!Number.isFinite(arr[i])) return false;
  }
  return true;
}

describe('Milník 18B-3: Ostravské budovy, střechy, denní okna a organické stromy', () => {
  it('classifies all 4 Ostrava styles with non-overexposed albedo & roof palette', () => {
    const historic: OsmBuilding = {
      id: 101,
      heightMeters: 12,
      buildingType: 'residential',
      points: [
        [20, 20],
        [40, 20],
        [40, 32],
        [20, 32],
      ],
    };
    const panelak: OsmBuilding = {
      id: 202,
      heightMeters: 24,
      buildingType: 'apartments',
      points: [
        [60, 20],
        [95, 20],
        [95, 32],
        [60, 32],
      ],
    };
    const modern: OsmBuilding = {
      id: 303,
      heightMeters: 18,
      buildingType: 'office',
      points: [
        [110, 20],
        [135, 20],
        [135, 40],
        [110, 40],
      ],
    };
    const industrial: OsmBuilding = {
      id: 404,
      heightMeters: 10,
      buildingType: 'industrial',
      points: [
        [150, 20],
        [185, 20],
        [185, 42],
        [150, 42],
      ],
    };

    expect(classifyBuildingStyle(historic)).toBe('historic');
    expect(classifyBuildingStyle(panelak)).toBe('panelak');
    expect(classifyBuildingStyle(modern)).toBe('modern');
    expect(classifyBuildingStyle(industrial)).toBe('industrial');

    for (const [b, s] of [
      [historic, 'historic'],
      [panelak, 'panelak'],
      [modern, 'modern'],
      [industrial, 'industrial'],
    ] as const) {
      const col = pickBuildingColor(b, s);
      const roof = pickRoofColor(b, s);
      // Avoid blown-out near-white albedos in daytime ACES tone mapping
      expect(Math.max(col.r, col.g, col.b)).toBeLessThan(0.82);
      expect(Math.max(roof.r, roof.g, roof.b)).toBeLessThan(0.65);
    }
  });

  it('builds pitched roofs with chimneys on historic quads and attics + penthouses on panelaks', () => {
    const historicRect: OsmBuilding = {
      id: 11,
      heightMeters: 11,
      buildingType: 'residential',
      points: [
        [30, 30],
        [48, 30],
        [48, 42],
        [30, 42],
      ],
    };
    const hWall = createBuildingStyleBuffers();
    const hRoof = createBuildingStyleBuffers();
    const hasPitched = appendBuildingArchitecture(
      historicRect.points,
      polygonSignedArea(historicRect.points),
      'historic',
      historicRect.heightMeters,
      hWall,
      hRoof,
      pickBuildingColor(historicRect, 'historic'),
      pickRoofColor(historicRect, 'historic'),
      0.42
    );
    expect(hasPitched).toBe(true);
    expect(hRoof.pos.length).toBeGreaterThan(18);
    // Micro-inset separates coplanar footprints with different building IDs
    const insetA = applyBuildingMicroInset(
      historicRect.points,
      polygonSignedArea(historicRect.points),
      1001,
      12
    );
    const insetB = applyBuildingMicroInset(
      historicRect.points,
      polygonSignedArea(historicRect.points),
      1002,
      20
    );
    expect(Math.abs(insetA[0][0] - insetB[0][0])).toBeGreaterThan(0.002);
    // Ridge rises above the 11m wall height
    let maxRoofY = -Infinity;
    for (let i = 1; i < hRoof.pos.length; i += 3) {
      if (hRoof.pos[i] > maxRoofY) maxRoofY = hRoof.pos[i];
    }
    expect(maxRoofY).toBeGreaterThan(12.2);

    const panelakRect: OsmBuilding = {
      id: 22,
      heightMeters: 22,
      buildingType: 'apartments',
      points: [
        [70, 30],
        [100, 30],
        [100, 44],
        [70, 44],
      ],
    };
    const pWall = createBuildingStyleBuffers();
    const pRoof = createBuildingStyleBuffers();
    const panelPitched = appendBuildingArchitecture(
      panelakRect.points,
      polygonSignedArea(panelakRect.points),
      'panelak',
      panelakRect.heightMeters,
      pWall,
      pRoof,
      pickBuildingColor(panelakRect, 'panelak'),
      pickRoofColor(panelakRect, 'panelak'),
      0.75
    );
    expect(panelPitched).toBe(false);
    // Attic parapet + rooftop elevator machine room rise above 22m
    let maxPanelRoofY = -Infinity;
    for (let i = 1; i < pRoof.pos.length; i += 3) {
      if (pRoof.pos[i] > maxPanelRoofY) maxPanelRoofY = pRoof.pos[i];
    }
    expect(maxPanelRoofY).toBeGreaterThan(23.5);
  });

  it('attaches facade shader hooks and balanced daytime exposure without breaking presets', () => {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true });
    const nightUniform = { value: 0 };
    applyBuildingFacadeShader(mat, 'historic', nightUniform);
    expect(typeof mat.onBeforeCompile).toBe('function');
    expect(mat.customProgramCacheKey()).toContain('historic');
    mat.dispose();

    const day = getAtmospherePreset('day');
    expect(day.exposure).toBeLessThanOrEqual(0.9);
    expect(day.sunIntensity).toBeLessThanOrEqual(2.5);
  });

  it('builds merged chunk buildings with aBuildingMeta and multi-archetype instanced trees/shrubs clear of tracks & landmarks', () => {
    const chunk: OsmChunk = {
      cx: 0,
      cz: 0,
      chunkSize: 512,
      tracks: [
        {
          id: 1,
          nodeIds: [1, 2],
          points: [
            [40, 200],
            [420, 200],
          ],
        },
      ],
      stops: [],
      roads: [
        {
          id: 10,
          highway: 'secondary',
          name: 'Nádražní',
          points: [
            [40, 220],
            [440, 220],
          ],
        },
      ],
      buildings: [
        {
          id: 101,
          heightMeters: 12,
          buildingType: 'residential',
          points: [
            [80, 120],
            [102, 120],
            [102, 134],
            [80, 134],
          ],
        },
        {
          id: 202,
          heightMeters: 22,
          buildingType: 'apartments',
          points: [
            [140, 110],
            [176, 110],
            [176, 126],
            [140, 126],
          ],
        },
      ],
    };

    const landmarkFootprints = [
      { cx: 280, cz: 300, halfWidth: 25, halfDepth: 18, yaw: 0 },
    ];

    const grp = buildChunkGroup(
      '0_0',
      chunk,
      chunk.tracks,
      chunk.roads,
      true,
      [],
      landmarkFootprints
    );

    const historicMesh = grp.getObjectByName('chunk-buildings-historic') as THREE.Mesh | undefined;
    const panelakMesh = grp.getObjectByName('chunk-buildings-panelak') as THREE.Mesh | undefined;
    const roofsMesh = grp.getObjectByName('chunk-buildings-roofs') as THREE.Mesh | undefined;

    expect(historicMesh).toBeDefined();
    expect(panelakMesh).toBeDefined();
    expect(roofsMesh).toBeDefined();

    for (const m of [historicMesh!, panelakMesh!, roofsMesh!]) {
      const pos = m.geometry.getAttribute('position');
      expect(pos.count).toBeGreaterThan(0);
      expect(hasOnlyFiniteValues(pos)).toBe(true);
    }
    expect(historicMesh!.geometry.getAttribute('aBuildingMeta')).toBeDefined();
    expect(panelakMesh!.geometry.getAttribute('aBuildingMeta')).toBeDefined();

    // Multi-archetype instanced vegetation present and clear of track/landmark
    const broadCrowns = grp.getObjectByName('chunk-tree-crowns-broad') as THREE.InstancedMesh | undefined;
    const tallCrowns = grp.getObjectByName('chunk-tree-crowns-tall') as THREE.InstancedMesh | undefined;
    const shrubs = grp.getObjectByName('chunk-shrubs') as THREE.InstancedMesh | undefined;
    expect((broadCrowns?.count ?? 0) + (tallCrowns?.count ?? 0)).toBeGreaterThan(15);
    expect(shrubs?.count ?? 0).toBeGreaterThan(0);

    const mat = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    for (const inst of [broadCrowns, tallCrowns, shrubs]) {
      if (!inst) continue;
      for (let i = 0; i < inst.count; i++) {
        inst.getMatrixAt(i, mat);
        pos.setFromMatrixPosition(mat);
        // Never on the track at z=200
        if (pos.x >= 40 && pos.x <= 420) {
          expect(Math.abs(pos.z - 200)).toBeGreaterThanOrEqual(4.1);
        }
        // Never inside the landmark footprint (280 +/- 25, 300 +/- 18)
        const insideLandmark =
          Math.abs(pos.x - 280) < 25 && Math.abs(pos.z - 300) < 18;
        expect(insideLandmark).toBe(false);
      }
    }

    // Organic tree/shrub geometry helpers build valid non-empty meshes
    const gTrunk = createTreeTrunkGeometry('broadleaf');
    const gCrown = createTreeCrownGeometry('columnar');
    const gShrub = createShrubGeometry();
    expect(gTrunk.getAttribute('position').count).toBeGreaterThan(40);
    expect(gCrown.getAttribute('position').count).toBeGreaterThan(60);
    expect(gShrub.getAttribute('position').count).toBeGreaterThan(30);
    gTrunk.dispose();
    gCrown.dispose();
    gShrub.dispose();

    disposeChunkGroup(grp);
  });
});
