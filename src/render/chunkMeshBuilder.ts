import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { worldToChunkCoords } from '../world/chunkManager.ts';
import {
  isBuildingPolygonClearOfCorridors,
  type OrientedRect2D,
} from '../world/corridorClearance.ts';
import type { OsmBuilding, OsmChunk, OsmRoad, OsmTrack } from '../world/osmTypes.ts';
import {
  computeCatenaryPoles,
  computeStopPlatforms,
  distancePointToSegment2D,
  getRoadHalfWidth,
  isPoleClearOfPlatforms,
  isVehicleRoad,
  minDistancePointToTracks,
  minRoadClearance,
  type PlacedCatenaryPole,
  type PlacedPlatform,
} from '../world/stopPlacement.ts';
import {
  computeLayerMicroOffset,
  SURFACE_RENDER_ORDER,
  Y_PLATFORM_TOP,
  Y_RAIL_TOP,
  Y_ROAD_ASPHALT,
  Y_ROAD_MARKINGS,
  Y_SIDEWALK,
  Y_SLEEPERS,
  Y_TRACK_BALLAST,
  Y_TRACK_CROSSING_PANEL,
} from './surfaceLayers.ts';
import {
  cloneTextureWithRepeat,
  loadCachedPbrTextureSet,
  setPbrTexturesAnisotropy,
} from './pbrTextures.ts';
import {
  applyBuildingFacadeShader,
  type BuildingFacadeStyle,
} from './buildingFacadeShader.ts';
import {
  appendBuildingArchitecture,
  applyBuildingMicroInset,
  classifyBuildingStyle,
  computeBuildingMicroInset,
  createBuildingStyleBuffers,
  pickBuildingColor,
  pickRoofColor,
  polygonSignedArea,
  type BuildingStyleBuffers,
} from './buildingGeometry.ts';
import { selectParkedVariantsForChunk } from '../core/vehicleModelsMath.ts';
import { getSharedTextureLibrary } from './textures.ts';
import { getCachedVehicleModelLibrary, type NormalizedVehicleModel } from './vehicleModels.ts';
import {
  applyTreeCrownShader,
  createShrubGeometry,
  createTreeCrownGeometry,
  createTreeTrunkGeometry,
} from './vegetationGeometry.ts';
import { distanceSegmentToObb2D } from '../world/corridorClearance.ts';

const TRACK_GAUGE = 1.435;
const HALF_GAUGE = TRACK_GAUGE * 0.5;
const SLEEPER_SPACING = 0.68;

const texLib = getSharedTextureLibrary();
const facadeNightUniform = { value: 0.0 };

const customParkedMaterialsCache = new Map<
  string,
  { body: THREE.MeshPhysicalMaterial; trim: THREE.MeshStandardMaterial }
>();

function getCustomParkedMaterials(
  variantName: string,
  model: NormalizedVehicleModel
): { body: THREE.MeshPhysicalMaterial; trim: THREE.MeshStandardMaterial } {
  const existing = customParkedMaterialsCache.get(variantName);
  if (existing) return existing;
  const created = {
    body: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: model.bodyTexture ?? null,
      roughness: 0.3,
      metalness: 0.2,
      clearcoat: 0.5,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.1,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: model.trimTexture ?? null,
      roughness: 0.72,
      metalness: 0.15,
      envMapIntensity: 0.65,
    }),
  };
  customParkedMaterialsCache.set(variantName, created);
  return created;
}

// Shared materials per renderer lifetime so chunk unload never breaks other chunks
const sharedMaterials = {
  ballast: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texLib.ballast.map,
    normalMap: texLib.ballast.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: texLib.ballast.roughnessMap,
    roughness: 0.94,
    metalness: 0.04,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    side: THREE.DoubleSide,
  }),
  crossingPanel: new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    map: texLib.crossingPanel.map,
    normalMap: texLib.crossingPanel.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: texLib.crossingPanel.roughnessMap,
    roughness: 0.9,
    metalness: 0.04,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    side: THREE.DoubleSide,
  }),
  rail: new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    map: texLib.rail.map,
    roughnessMap: texLib.rail.roughnessMap,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.35,
  }),
  sleeper: new THREE.MeshStandardMaterial({
    color: 0x7c7870,
    roughness: 0.88,
    metalness: 0.06,
  }),
  roadAsphalt: new THREE.MeshStandardMaterial({
    color: 0xd0d5dd,
    map: texLib.asphalt.map,
    normalMap: texLib.asphalt.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: texLib.asphalt.roughnessMap,
    roughness: 0.88,
    metalness: 0.05,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    side: THREE.DoubleSide,
  }),
  roadSidewalk: new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    map: texLib.sidewalk.map,
    normalMap: texLib.sidewalk.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: texLib.sidewalk.roughnessMap,
    roughness: 0.9,
    metalness: 0.02,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    side: THREE.DoubleSide,
  }),
  roadPedestrian: new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: texLib.sidewalk.map,
    normalMap: texLib.sidewalk.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: texLib.sidewalk.roughnessMap,
    roughness: 0.88,
    metalness: 0.03,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    side: THREE.DoubleSide,
  }),
  laneMarking: new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.78,
    metalness: 0.02,
    depthTest: false,
    depthWrite: false,
    transparent: false,
    side: THREE.DoubleSide,
  }),
  buildingWalls: new THREE.MeshStandardMaterial({
    color: 0xe8e2da,
    vertexColors: true,
    map: texLib.facadeHistoric.map,
    normalMap: texLib.facadeHistoric.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: texLib.facadeHistoric.roughnessMap,
    roughness: 0.86,
    metalness: 0.06,
    emissive: 0xffe4a0,
    emissiveMap: texLib.facadeHistoric.emissiveMap ?? null,
    emissiveIntensity: 0.0,
  }),
  buildingPanelak: new THREE.MeshStandardMaterial({
    color: 0xe0e2e6,
    vertexColors: true,
    map: texLib.facadePanelak.map,
    normalMap: texLib.facadePanelak.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: texLib.facadePanelak.roughnessMap,
    roughness: 0.88,
    metalness: 0.05,
    emissive: 0xffe4a0,
    emissiveMap: texLib.facadePanelak.emissiveMap ?? null,
    emissiveIntensity: 0.0,
  }),
  buildingModern: new THREE.MeshPhysicalMaterial({
    color: 0xe8ecf0,
    vertexColors: true,
    map: texLib.facadeModern.map,
    normalMap: texLib.facadeModern.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: texLib.facadeModern.roughnessMap,
    roughness: 0.56,
    metalness: 0.16,
    clearcoat: 0.22,
    emissive: 0xffe4a0,
    emissiveMap: texLib.facadeModern.emissiveMap ?? null,
    emissiveIntensity: 0.0,
  }),
  buildingIndustrial: new THREE.MeshStandardMaterial({
    color: 0xe8dcd6,
    vertexColors: true,
    map: texLib.facadeIndustrial.map,
    normalMap: texLib.facadeIndustrial.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: texLib.facadeIndustrial.roughnessMap,
    roughness: 0.88,
    metalness: 0.1,
    emissive: 0xffe4a0,
    emissiveMap: texLib.facadeIndustrial.emissiveMap ?? null,
    emissiveIntensity: 0.0,
  }),
  totemSign: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texLib.dpoTotemSign,
    roughness: 0.4,
    metalness: 0.25,
  }),
  totemTimetable: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texLib.dpoTimetable,
    roughness: 0.5,
  }),
  furnitureMetal: new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.5,
    metalness: 0.65,
  }),
  furnitureWood: new THREE.MeshStandardMaterial({
    color: 0x854d0e,
    roughness: 0.78,
    metalness: 0.05,
  }),
  buildingRoofs: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    map: texLib.buildingRoof.map,
    normalMap: texLib.buildingRoof.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: texLib.buildingRoof.roughnessMap,
    roughness: 0.88,
    metalness: 0.05,
  }),
  platform: new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    map: texLib.platformTile.map,
    normalMap: texLib.platformTile.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: texLib.platformTile.roughnessMap,
    roughness: 0.84,
    metalness: 0.05,
  }),
  platformEdge: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texLib.platformYellow.map,
    normalMap: texLib.platformYellow.normalMap,
    roughnessMap: texLib.platformYellow.roughnessMap,
    roughness: 0.68,
    metalness: 0.06,
  }),
  shelterAccent: new THREE.MeshStandardMaterial({
    color: 0x0099b8,
    roughness: 0.35,
    metalness: 0.45,
  }),
  shelterGlass: new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.45,
    emissive: 0xfef3c7,
    emissiveIntensity: 0.0,
  }),
  catenaryPole: new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.48,
    metalness: 0.6,
  }),
  catenaryWire: new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    roughness: 0.72,
    metalness: 0.42,
    side: THREE.DoubleSide,
  }),
  streetLampBulb: new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde047,
    emissiveIntensity: 0.15,
    roughness: 0.22,
  }),
  streetLampPool: new THREE.MeshBasicMaterial({
    color: 0xffd27d,
    map: texLib.contactShadow,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
  treeTrunk: new THREE.MeshStandardMaterial({
    color: 0x624938,
    map: texLib.treeBark.map,
    normalMap: texLib.treeBark.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: texLib.treeBark.roughnessMap,
    roughness: 0.94,
    metalness: 0.02,
  }),
  treeCrown: new THREE.MeshStandardMaterial({
    color: 0x5c8a47,
    map: texLib.treeFoliage.map,
    normalMap: texLib.treeFoliage.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: texLib.treeFoliage.roughnessMap,
    roughness: 0.88,
    metalness: 0.02,
  }),
  parkedCarBody: new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.34,
    metalness: 0.25,
    clearcoat: 0.65,
    envMapIntensity: 1.2,
  }),
  parkedCarGlass: new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.16,
    metalness: 0.45,
  }),
  parkedCarTrim: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.16,
  }),
  pedSignalGreen: new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x22c55e,
    emissiveIntensity: 1.15,
    roughness: 0.35,
  }),
};

applyBuildingFacadeShader(sharedMaterials.buildingWalls, 'historic', facadeNightUniform);
applyBuildingFacadeShader(sharedMaterials.buildingPanelak, 'panelak', facadeNightUniform);
applyBuildingFacadeShader(sharedMaterials.buildingModern, 'modern', facadeNightUniform);
applyBuildingFacadeShader(sharedMaterials.buildingIndustrial, 'industrial', facadeNightUniform);
applyTreeCrownShader(sharedMaterials.treeCrown);

export function setChunkNightFactor(factor: number): void {
  setChunkAtmosphere(factor, 0, 0);
}

let realPbrInitialized = false;

/**
 * Loads shared 1K CC0 PBR texture sets once and applies them to shared chunk materials.
 * Falls back silently to procedural CanvasTextures if unavailable.
 */
export async function initRealPbrMaterials(maxAnisotropy = 8): Promise<void> {
  setPbrTexturesAnisotropy(maxAnisotropy);
  if (realPbrInitialized) {
    return;
  }
  realPbrInitialized = true;

  const [asphalt, ballast, pavement, plaster, brick, grass] = await Promise.all([
    loadCachedPbrTextureSet('asphalt'),
    loadCachedPbrTextureSet('ballast'),
    loadCachedPbrTextureSet('pavement'),
    loadCachedPbrTextureSet('plaster'),
    loadCachedPbrTextureSet('brick'),
    loadCachedPbrTextureSet('grass'),
  ]);

  if (grass) {
    // 3200m ground plane / 800 = 4m tile, exact divisor of 16m ground snap step
    grass.map.repeat.set(800, 800);
    grass.normalMap.repeat.set(800, 800);
    grass.roughnessMap.repeat.set(800, 800);
  }

  if (asphalt) {
    asphalt.map.repeat.set(1.5, 1.0);
    asphalt.normalMap.repeat.set(1.5, 1.0);
    asphalt.roughnessMap.repeat.set(1.5, 1.0);
    sharedMaterials.roadAsphalt.map = asphalt.map;
    sharedMaterials.roadAsphalt.normalMap = asphalt.normalMap;
    sharedMaterials.roadAsphalt.normalScale.set(0.85, 0.85);
    sharedMaterials.roadAsphalt.roughnessMap = asphalt.roughnessMap;
    sharedMaterials.roadAsphalt.color.setHex(0xe2e6ec);
    sharedMaterials.roadAsphalt.needsUpdate = true;
  }

  if (ballast) {
    ballast.map.repeat.set(1.2, 1.2);
    ballast.normalMap.repeat.set(1.2, 1.2);
    ballast.roughnessMap.repeat.set(1.2, 1.2);
    sharedMaterials.ballast.map = ballast.map;
    sharedMaterials.ballast.normalMap = ballast.normalMap;
    sharedMaterials.ballast.normalScale.set(0.75, 0.75);
    sharedMaterials.ballast.roughnessMap = ballast.roughnessMap;
    sharedMaterials.ballast.needsUpdate = true;
  }

  if (pavement) {
    pavement.map.repeat.set(1.6, 1.6);
    pavement.normalMap.repeat.set(1.6, 1.6);
    pavement.roughnessMap.repeat.set(1.6, 1.6);
    sharedMaterials.roadSidewalk.map = pavement.map;
    sharedMaterials.roadSidewalk.normalMap = pavement.normalMap;
    sharedMaterials.roadSidewalk.normalScale.set(0.7, 0.7);
    sharedMaterials.roadSidewalk.roughnessMap = pavement.roughnessMap;
    sharedMaterials.roadSidewalk.needsUpdate = true;

    sharedMaterials.roadPedestrian.map = pavement.map;
    sharedMaterials.roadPedestrian.normalMap = pavement.normalMap;
    sharedMaterials.roadPedestrian.normalScale.set(0.7, 0.7);
    sharedMaterials.roadPedestrian.roughnessMap = pavement.roughnessMap;
    sharedMaterials.roadPedestrian.needsUpdate = true;

    sharedMaterials.platform.map = cloneTextureWithRepeat(pavement.map, 1.2, 10.0);
    sharedMaterials.platform.normalMap = cloneTextureWithRepeat(pavement.normalMap, 1.2, 10.0);
    sharedMaterials.platform.normalScale.set(0.7, 0.7);
    sharedMaterials.platform.roughnessMap = cloneTextureWithRepeat(pavement.roughnessMap, 1.2, 10.0);
    sharedMaterials.platform.needsUpdate = true;
  }

  if (plaster) {
    plaster.map.repeat.set(2.0, 2.0);
    plaster.normalMap.repeat.set(2.0, 2.0);
    plaster.roughnessMap.repeat.set(2.0, 2.0);
    sharedMaterials.buildingWalls.map = plaster.map;
    sharedMaterials.buildingWalls.normalMap = plaster.normalMap;
    sharedMaterials.buildingWalls.normalScale.set(0.65, 0.65);
    sharedMaterials.buildingWalls.roughnessMap = plaster.roughnessMap;
    sharedMaterials.buildingWalls.color.setHex(0xe8e2da);
    sharedMaterials.buildingWalls.needsUpdate = true;

    sharedMaterials.buildingPanelak.map = plaster.map;
    sharedMaterials.buildingPanelak.normalMap = plaster.normalMap;
    sharedMaterials.buildingPanelak.normalScale.set(0.5, 0.5);
    sharedMaterials.buildingPanelak.roughnessMap = plaster.roughnessMap;
    sharedMaterials.buildingPanelak.color.setHex(0xe0e2e6);
    sharedMaterials.buildingPanelak.needsUpdate = true;
  }

  if (brick) {
    brick.map.repeat.set(3.0, 3.0);
    brick.normalMap.repeat.set(3.0, 3.0);
    brick.roughnessMap.repeat.set(3.0, 3.0);
    sharedMaterials.buildingIndustrial.map = brick.map;
    sharedMaterials.buildingIndustrial.normalMap = brick.normalMap;
    sharedMaterials.buildingIndustrial.normalScale.set(0.85, 0.85);
    sharedMaterials.buildingIndustrial.roughnessMap = brick.roughnessMap;
    sharedMaterials.buildingIndustrial.color.setHex(0xe8dcd6);
    sharedMaterials.buildingIndustrial.needsUpdate = true;
  }
}

export function setChunkAtmosphere(
  nightFactor: number,
  wetness = 0,
  snowCover = 0
): void {
  const n = Math.max(0, Math.min(1, nightFactor));
  const w = Math.max(0, Math.min(1, wetness));
  const s = Math.max(0, Math.min(1, snowCover));

  facadeNightUniform.value = n;
  sharedMaterials.streetLampBulb.emissiveIntensity = 0.1 + n * 2.9;
  sharedMaterials.streetLampPool.opacity = n * 0.24;
  sharedMaterials.shelterGlass.emissiveIntensity = n * 0.72;
  sharedMaterials.buildingWalls.emissiveIntensity = n * 1.35;
  sharedMaterials.buildingPanelak.emissiveIntensity = n * 1.35;
  sharedMaterials.buildingModern.emissiveIntensity = n * 1.35;
  sharedMaterials.buildingIndustrial.emissiveIntensity = n * 1.25;
  sharedMaterials.pedSignalGreen.emissiveIntensity = 0.8 + n * 1.2;

  // Wetness makes asphalt, sidewalks, and platforms reflect sky and street lights subtly
  sharedMaterials.roadAsphalt.roughness = 0.88 - w * 0.66;
  sharedMaterials.roadAsphalt.metalness = 0.04 + w * 0.1;
  sharedMaterials.roadAsphalt.envMapIntensity = 1.0 + w * 0.95;
  sharedMaterials.roadSidewalk.roughness = 0.9 - w * 0.58;
  sharedMaterials.roadSidewalk.envMapIntensity = 1.0 + w * 0.75;
  sharedMaterials.roadPedestrian.roughness = 0.88 - w * 0.56;
  sharedMaterials.roadPedestrian.envMapIntensity = 1.0 + w * 0.7;
  sharedMaterials.platform.roughness = 0.84 - w * 0.52;
  sharedMaterials.platform.envMapIntensity = 1.0 + w * 0.65;

  // Winter snow cover on roofs, ballast, sidewalks, and tree crowns
  sharedMaterials.buildingRoofs.map = s > 0.5 ? texLib.snowRoof.map : texLib.buildingRoof.map;
  sharedMaterials.buildingRoofs.roughness = s > 0.5 ? 0.72 : 0.88;
  sharedMaterials.buildingRoofs.needsUpdate = true;

  sharedMaterials.ballast.color.setHex(s > 0.5 ? 0xdbe5ef : 0xffffff);
  sharedMaterials.roadSidewalk.color.setHex(s > 0.5 ? 0xf1f5f9 : 0xe5e7eb);
  sharedMaterials.platform.color.setHex(s > 0.5 ? 0xf1f5f9 : 0xe5e7eb);
  sharedMaterials.treeCrown.color.setHex(s > 0.5 ? 0xd0dde8 : 0x5c8a47);
}

export interface RibbonSpec {
  readonly points: readonly (readonly [number, number])[];
  readonly halfWidth: number;
  readonly bottomY: number;
  readonly topY: number;
  readonly offsetLateral?: number;
  readonly includeBottom?: boolean;
  readonly includeSides?: boolean;
  readonly uvScaleU?: number;
  readonly uvScaleV?: number;
}

export function appendBoxRibbon(
  positions: number[],
  normals: number[],
  spec: RibbonSpec,
  uvs?: number[]
): void {
  const {
    points,
    halfWidth,
    bottomY,
    topY,
    offsetLateral = 0,
    includeBottom = false,
    includeSides = true,
    uvScaleU = 1 / (Math.max(0.1, halfWidth * 2)),
    uvScaleV = 0.25,
  } = spec;

  let accumV = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) {
      continue;
    }
    // Right-hand perpendicular in XZ plane: T x N = -Y, so N x T = +Y
    const nx = -dz / len;
    const nz = dx / len;

    const cxA = ax + nx * offsetLateral;
    const czA = az + nz * offsetLateral;
    const cxB = bx + nx * offsetLateral;
    const czB = bz + nz * offsetLateral;

    const alx = cxA - nx * halfWidth;
    const alz = czA - nz * halfWidth;
    const arx = cxA + nx * halfWidth;
    const arz = czA + nz * halfWidth;

    const blx = cxB - nx * halfWidth;
    const blz = czB - nz * halfWidth;
    const brx = cxB + nx * halfWidth;
    const brz = czB + nz * halfWidth;

    const v0 = accumV * uvScaleV;
    const v1 = (accumV + len) * uvScaleV;
    const uL = 0;
    const uR = halfWidth * 2 * uvScaleU;
    accumV += len;

    const pushTri = (
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      x3: number,
      y3: number,
      z3: number,
      unx: number,
      uny: number,
      unz: number,
      uv1x: number,
      uv1y: number,
      uv2x: number,
      uv2y: number,
      uv3x: number,
      uv3y: number
    ) => {
      positions.push(x1, y1, z1, x2, y2, z2, x3, y3, z3);
      normals.push(unx, uny, unz, unx, uny, unz, unx, uny, unz);
      if (uvs) {
        uvs.push(uv1x, uv1y, uv2x, uv2y, uv3x, uv3y);
      }
    };

    // Top face (+Y, CCW viewed from above)
    pushTri(alx, topY, alz, brx, topY, brz, blx, topY, blz, 0, 1, 0, uL, v0, uR, v1, uL, v1);
    pushTri(alx, topY, alz, arx, topY, arz, brx, topY, brz, 0, 1, 0, uL, v0, uR, v0, uR, v1);

    if (includeBottom) {
      pushTri(alx, bottomY, alz, blx, bottomY, blz, brx, bottomY, brz, 0, -1, 0, uL, v0, uL, v1, uR, v1);
      pushTri(alx, bottomY, alz, brx, bottomY, brz, arx, bottomY, arz, 0, -1, 0, uL, v0, uR, v1, uR, v0);
    }

    if (includeSides) {
      // Left side (-N)
      pushTri(alx, bottomY, alz, blx, topY, blz, blx, bottomY, blz, -nx, 0, -nz, 0, v0, 0.15, v1, 0, v1);
      pushTri(alx, bottomY, alz, alx, topY, alz, blx, topY, blz, -nx, 0, -nz, 0, v0, 0.15, v0, 0.15, v1);

      // Right side (+N)
      pushTri(arx, bottomY, arz, brx, bottomY, brz, brx, topY, brz, nx, 0, nz, 0, v0, 0, v1, 0.15, v1);
      pushTri(arx, bottomY, arz, brx, topY, brz, arx, topY, arz, nx, 0, nz, 0, v0, 0.15, v1, 0.15, v0);
    }
  }
}

function appendFlatDisc(
  positions: number[],
  normals: number[],
  cx: number,
  cz: number,
  radius: number,
  y: number,
  segments = 10,
  uvs?: number[],
  uvScale = 0.25
): void {
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const x0 = cx + Math.cos(a0) * radius;
    const z0 = cz + Math.sin(a0) * radius;
    const x1 = cx + Math.cos(a1) * radius;
    const z1 = cz + Math.sin(a1) * radius;
    // CCW from +Y: (center, p1, p0)
    positions.push(cx, y, cz, x1, y, z1, x0, y, z0);
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    if (uvs) {
      uvs.push(
        0.5,
        0.5,
        0.5 + Math.cos(a1) * radius * uvScale,
        0.5 + Math.sin(a1) * radius * uvScale,
        0.5 + Math.cos(a0) * radius * uvScale,
        0.5 + Math.sin(a0) * radius * uvScale
      );
    }
  }
}

function makeGeometryFromBuffers(
  positions: number[],
  normals: number[],
  uvs?: number[]
): THREE.BufferGeometry | null {
  if (positions.length === 0) {
    return null;
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  if (uvs && uvs.length === (positions.length / 3) * 2) {
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  }
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  if (geom.boundingSphere) {
    geom.boundingSphere.radius += 16;
  }
  return geom;
}

function finalizeInstancedMesh(
  inst: THREE.InstancedMesh,
  frustumCulled = true,
  expandSphereRadius = 16
): void {
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingBox();
  inst.computeBoundingSphere();
  if (inst.boundingSphere && expandSphereRadius > 0) {
    inst.boundingSphere.radius += expandSphereRadius;
  }
  inst.frustumCulled = frustumCulled;
}

function pointBelongsToChunk(x: number, z: number, chunk: OsmChunk): boolean {
  const cc = worldToChunkCoords(x, z, chunk.chunkSize);
  return cc.cx === chunk.cx && cc.cz === chunk.cz;
}

function extractOwnedPolylines(
  points: readonly (readonly [number, number])[],
  chunk: OsmChunk
): (readonly [number, number])[][] {
  const runs: (readonly [number, number])[][] = [];
  let current: (readonly [number, number])[] | null = null;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const midX = (a[0] + b[0]) * 0.5;
    const midZ = (a[1] + b[1]) * 0.5;
    if (pointBelongsToChunk(midX, midZ, chunk)) {
      if (!current) {
        current = [a, b];
      } else {
        current.push(b);
      }
    } else if (current) {
      runs.push(current);
      current = null;
    }
  }
  if (current) {
    runs.push(current);
  }
  return runs;
}

function isPointOnVehicleRoad(
  x: number,
  z: number,
  roads: readonly OsmRoad[],
  extraMargin = 0.9,
  excludeRoadId?: number
): boolean {
  for (const r of roads) {
    if (!isVehicleRoad(r) || (excludeRoadId !== undefined && r.id === excludeRoadId)) {
      continue;
    }
    const maxDist = getRoadHalfWidth(r.highway) + extraMargin;
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < x - maxDist ||
        Math.min(ax, bx) > x + maxDist ||
        Math.max(az, bz) < z - maxDist ||
        Math.min(az, bz) > z + maxDist
      ) {
        continue;
      }
      if (distancePointToSegment2D(x, z, ax, az, bx, bz) <= maxDist) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Returns true ONLY when a vehicle road actually crosses the track transversely
 * (angle >= ~44 deg) within road half-width + 0.25 m (total road width + 0.5 m).
 * Parallel street-running roads running alongside tracks return false so giant
 * crossing slabs are never emitted along the track.
 */
export function isTransverseRoadCrossing(
  x: number,
  z: number,
  trackDirX: number,
  trackDirZ: number,
  roads: readonly OsmRoad[],
  extraHalfMargin = 0.25
): boolean {
  const tLen = Math.hypot(trackDirX, trackDirZ);
  if (tLen < 1e-6) return false;
  const tx = trackDirX / tLen;
  const tz = trackDirZ / tLen;

  for (const r of roads) {
    if (!isVehicleRoad(r)) {
      continue;
    }
    const maxDist = getRoadHalfWidth(r.highway) + extraHalfMargin;
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < x - maxDist ||
        Math.min(ax, bx) > x + maxDist ||
        Math.max(az, bz) < z - maxDist ||
        Math.min(az, bz) > z + maxDist
      ) {
        continue;
      }
      if (distancePointToSegment2D(x, z, ax, az, bx, bz) <= maxDist) {
        const rdx = bx - ax;
        const rdz = bz - az;
        const rLen = Math.hypot(rdx, rdz);
        if (rLen < 1e-6) continue;
        const cosAngle = Math.abs(tx * (rdx / rLen) + tz * (rdz / rLen));
        if (cosAngle < 0.72) {
          return true;
        }
      }
    }
  }
  return false;
}

function getMinDistanceToPrimaryTrack(
  x: number,
  z: number,
  currentTrackId: number,
  tracks: readonly OsmTrack[],
  searchRadius = 1.7
): number {
  let minD = Infinity;
  for (const other of tracks) {
    if (other.id === currentTrackId || other.id > currentTrackId) {
      continue;
    }
    const pts = other.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < x - searchRadius ||
        Math.min(ax, bx) > x + searchRadius ||
        Math.max(az, bz) < z - searchRadius ||
        Math.min(az, bz) > z + searchRadius
      ) {
        continue;
      }
      const d = distancePointToSegment2D(x, z, ax, az, bx, bz);
      if (d < minD) minD = d;
    }
  }
  return minD;
}

export function buildTrackDeduplicationKey(track: OsmTrack): string {
  const q = (v: number): number => Math.round(v * 4); // 0.25 m resolution distinguishes parallel tracks (~3.2 m apart)
  const pts = track.points;
  if (pts.length === 0) {
    return `${track.id}:empty`;
  }
  const start = pts[0];
  const mid = pts[Math.floor(pts.length * 0.5)];
  const end = pts[pts.length - 1];
  return `${track.id}:${q(start[0])},${q(start[1])}:${q(mid[0])},${q(mid[1])}:${q(end[0])},${q(end[1])}`;
}

export function deduplicateTracks(
  chunkTracks: readonly OsmTrack[],
  allTracks: readonly OsmTrack[]
): OsmTrack[] {
  const byKey = new Map<string, OsmTrack>();
  for (const t of chunkTracks) byKey.set(buildTrackDeduplicationKey(t), t);
  for (const t of allTracks) byKey.set(buildTrackDeduplicationKey(t), t);
  return Array.from(byKey.values());
}

function computeSignedBallastOffset(trackId: number): number {
  const bucket = Math.abs(Math.imul(trackId, 2654435761)) % 9;
  return (bucket - 4) * 0.001; // +/- 0.004 m around Y_TRACK_BALLAST (0.058..0.066)
}

function buildTrackMeshes(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  group: THREE.Group
): void {
  const tracks = deduplicateTracks(chunk.tracks, allTracks);
  if (tracks.length === 0) {
    return;
  }

  const vehicleRoads = allRoads.filter((r) => isVehicleRoad(r) && r.points.length >= 2);
  const ballastPos: number[] = [];
  const ballastNorm: number[] = [];
  const ballastUv: number[] = [];
  const panelPos: number[] = [];
  const panelNorm: number[] = [];
  const panelUv: number[] = [];
  const railPos: number[] = [];
  const railNorm: number[] = [];
  const railUv: number[] = [];
  const sleeperTransforms: { x: number; z: number; angle: number }[] = [];

  for (let trackIdx = 0; trackIdx < tracks.length; trackIdx++) {
    const track = tracks[trackIdx];
    const ownedRuns = extractOwnedPolylines(track.points, chunk);
    if (ownedRuns.length === 0) continue;
    const ballastTopY = Y_TRACK_BALLAST + computeSignedBallastOffset(track.id ?? trackIdx);

    for (const run of ownedRuns) {
      appendBoxRibbon(
        railPos,
        railNorm,
        {
          points: run,
          halfWidth: 0.036,
          bottomY: Y_SLEEPERS,
          topY: Y_RAIL_TOP,
          offsetLateral: -HALF_GAUGE,
          uvScaleU: 1 / 0.072,
          uvScaleV: 0.5,
        },
        railUv
      );
      appendBoxRibbon(
        railPos,
        railNorm,
        {
          points: run,
          halfWidth: 0.036,
          bottomY: Y_SLEEPERS,
          topY: Y_RAIL_TOP,
          offsetLateral: HALF_GAUGE,
          uvScaleU: 1 / 0.072,
          uvScaleV: 0.5,
        },
        railUv
      );

      interface TrackSubStep {
        sx0: number;
        sz0: number;
        sx1: number;
        sz1: number;
        subLen: number;
        angle: number;
        mx: number;
        mz: number;
        isCrossing: boolean;
      }
      const runSteps: TrackSubStep[] = [];

      for (let i = 0; i < run.length - 1; i++) {
        const [ax, az] = run[i];
        const [bx, bz] = run[i + 1];
        const dx = bx - ax;
        const dz = bz - az;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.05) continue;

        const subSteps = Math.max(1, Math.ceil(segLen / 1.5));
        const angle = Math.atan2(dx, dz);

        for (let step = 0; step < subSteps; step++) {
          const t0 = step / subSteps;
          const t1 = (step + 1) / subSteps;
          const sx0 = ax + dx * t0;
          const sz0 = az + dz * t0;
          const sx1 = ax + dx * t1;
          const sz1 = az + dz * t1;
          const mx = (sx0 + sx1) * 0.5;
          const mz = (sz0 + sz1) * 0.5;
          const subLen = segLen / subSteps;
          runSteps.push({
            sx0,
            sz0,
            sx1,
            sz1,
            subLen,
            angle,
            mx,
            mz,
            isCrossing: isTransverseRoadCrossing(mx, mz, dx, dz, vehicleRoads, 0.5),
          });
        }
      }

      // Morphological closing: bridge narrow gravel gaps (<= 4.0 m) between divided-road crossing slabs
      let idx = 0;
      while (idx < runSteps.length) {
        if (!runSteps[idx].isCrossing) {
          const gapStart = idx;
          let gapLen = 0;
          while (idx < runSteps.length && !runSteps[idx].isCrossing) {
            gapLen += runSteps[idx].subLen;
            idx++;
          }
          const hasCrossingBefore = gapStart > 0 && runSteps[gapStart - 1].isCrossing;
          const hasCrossingAfter = idx < runSteps.length && runSteps[idx].isCrossing;
          if (hasCrossingBefore && hasCrossingAfter && gapLen <= 4.0) {
            for (let k = gapStart; k < idx; k++) {
              runSteps[k].isCrossing = true;
            }
          }
        } else {
          idx++;
        }
      }

      for (const st of runSteps) {
        if (st.isCrossing) {
          appendBoxRibbon(
            panelPos,
            panelNorm,
            {
              points: [
                [st.sx0, st.sz0],
                [st.sx1, st.sz1],
              ],
              halfWidth: 1.15,
              bottomY: Y_ROAD_ASPHALT,
              topY: Y_TRACK_CROSSING_PANEL,
              includeSides: false,
              uvScaleU: 0.45,
              uvScaleV: 0.45,
            },
            panelUv
          );
        } else {
          const otherDist = getMinDistanceToPrimaryTrack(st.mx, st.mz, track.id, tracks, 1.7);
          const ballastHalfW = otherDist < 1.65 ? Math.max(0.85, otherDist * 0.55) : 1.25;
          appendBoxRibbon(
            ballastPos,
            ballastNorm,
            {
              points: [
                [st.sx0, st.sz0],
                [st.sx1, st.sz1],
              ],
              halfWidth: ballastHalfW,
              bottomY: 0.0,
              topY: ballastTopY,
              includeSides: false,
              uvScaleU: 0.38,
              uvScaleV: 0.35,
            },
            ballastUv
          );

          if (otherDist >= 0.45) {
            const sleeperCount = Math.max(1, Math.floor(st.subLen / SLEEPER_SPACING));
            for (let s = 0; s < sleeperCount; s++) {
              const frac = (s + 0.5) / sleeperCount;
              sleeperTransforms.push({
                x: st.sx0 + (st.sx1 - st.sx0) * frac,
                z: st.sz0 + (st.sz1 - st.sz0) * frac,
                angle: st.angle,
              });
            }
          }
        }
      }
    }
  }

  const ballastGeom = makeGeometryFromBuffers(ballastPos, ballastNorm, ballastUv);
  if (ballastGeom) {
    const mesh = new THREE.Mesh(ballastGeom, sharedMaterials.ballast);
    mesh.renderOrder = SURFACE_RENDER_ORDER.TRACK_BALLAST;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.isTrackOrRoad = true;
    mesh.name = 'chunk-ballast';
    group.add(mesh);
  }

  const panelGeom = makeGeometryFromBuffers(panelPos, panelNorm, panelUv);
  if (panelGeom) {
    const mesh = new THREE.Mesh(panelGeom, sharedMaterials.crossingPanel);
    mesh.renderOrder = SURFACE_RENDER_ORDER.CROSSING_PANEL;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.isTrackOrRoad = true;
    mesh.name = 'chunk-crossing-panels';
    group.add(mesh);
  }

  const railGeom = makeGeometryFromBuffers(railPos, railNorm, railUv);
  if (railGeom) {
    const mesh = new THREE.Mesh(railGeom, sharedMaterials.rail);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.isTrackOrRoad = true;
    mesh.name = 'chunk-rails';
    group.add(mesh);
  }

  if (sleeperTransforms.length > 0) {
    const sleeperGeom = new THREE.BoxGeometry(2.05, 0.036, 0.22);
    const instanced = new THREE.InstancedMesh(
      sleeperGeom,
      sharedMaterials.sleeper,
      sleeperTransforms.length
    );
    instanced.receiveShadow = true;
    instanced.name = 'chunk-sleepers';
    instanced.userData.trackDetail = true;
    instanced.userData.isTrackOrRoad = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperTransforms.length; i++) {
      const tr = sleeperTransforms[i];
      dummy.position.set(tr.x, Y_SLEEPERS - 0.018, tr.z);
      dummy.rotation.set(0, tr.angle, 0);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    finalizeInstancedMesh(instanced, false, 32);
    group.add(instanced);
  }
}

function buildCatenaryMeshes(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  group: THREE.Group
): void {
  const tracks = deduplicateTracks(chunk.tracks, allTracks);
  if (tracks.length === 0) {
    return;
  }

  const wirePos: number[] = [];
  const wireNorm: number[] = [];
  const chunkMinX = chunk.cx * chunk.chunkSize - 25;
  const chunkMaxX = (chunk.cx + 1) * chunk.chunkSize + 25;
  const chunkMinZ = chunk.cz * chunk.chunkSize - 25;
  const chunkMaxZ = (chunk.cz + 1) * chunk.chunkSize + 25;
  const poleTracks: OsmTrack[] = [];

  for (const track of tracks) {
    const ownedRuns = extractOwnedPolylines(track.points, chunk);
    if (ownedRuns.length > 0) {
      for (const run of ownedRuns) {
        // Realistic thin overhead contact wire (aligned at y=4.54m) & messenger cable
        appendBoxRibbon(wirePos, wireNorm, {
          points: run,
          halfWidth: 0.014,
          bottomY: 4.525,
          topY: 4.553,
          includeBottom: true,
        });
        appendBoxRibbon(wirePos, wireNorm, {
          points: run,
          halfWidth: 0.011,
          bottomY: 5.08,
          topY: 5.102,
          includeBottom: true,
        });
      }
    }
    if (
      track.points.some(
        ([px, pz]) => px >= chunkMinX && px <= chunkMaxX && pz >= chunkMinZ && pz <= chunkMaxZ
      )
    ) {
      poleTracks.push(track);
    }
  }

  const wireGeom = makeGeometryFromBuffers(wirePos, wireNorm);
  if (wireGeom) {
    wireGeom.computeBoundingBox();
    wireGeom.computeBoundingSphere();
    if (wireGeom.boundingSphere) {
      wireGeom.boundingSphere.radius += 24;
    }
    const mesh = new THREE.Mesh(wireGeom, sharedMaterials.catenaryWire);
    mesh.name = 'chunk-catenary-wires';
    mesh.userData.isTrackOrRoad = true;
    group.add(mesh);
  }

  if (poleTracks.length === 0) {
    return;
  }

  const poles: PlacedCatenaryPole[] = computeCatenaryPoles(
    poleTracks,
    allTracks,
    allRoads,
    platforms
  ).filter((p) => pointBelongsToChunk(p.x, p.z, chunk));

  if (poles.length === 0) {
    return;
  }

  const mastGeom = new THREE.CylinderGeometry(0.085, 0.11, 5.7, 8);
  const mastInst = new THREE.InstancedMesh(mastGeom, sharedMaterials.catenaryPole, poles.length);
  mastInst.castShadow = true;
  mastInst.name = 'chunk-catenary-poles';
  mastInst.userData.midDetail = true;

  const armGeom = new THREE.BoxGeometry(1, 0.06, 0.06);
  const armInst = new THREE.InstancedMesh(armGeom, sharedMaterials.catenaryPole, poles.length);
  armInst.name = 'chunk-catenary-arms';
  armInst.userData.midDetail = true;

  const strutGeom = new THREE.BoxGeometry(1, 0.04, 0.04);
  const strutInst = new THREE.InstancedMesh(strutGeom, sharedMaterials.catenaryPole, poles.length);
  strutInst.name = 'chunk-catenary-struts';
  strutInst.userData.midDetail = true;

  const dummy = new THREE.Object3D();
  const strutEuler = new THREE.Euler();

  for (let i = 0; i < poles.length; i++) {
    const pole = poles[i];
    const dirX = Math.cos(pole.angle);
    const dirZ = -Math.sin(pole.angle);

    dummy.position.set(pole.x, 2.65, pole.z);
    dummy.rotation.set(0, pole.angle, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mastInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(
      pole.x + dirX * (pole.armLength * 0.5),
      4.55,
      pole.z + dirZ * (pole.armLength * 0.5)
    );
    dummy.rotation.set(0, pole.angle, 0);
    dummy.scale.set(pole.armLength, 1, 1);
    dummy.updateMatrix();
    armInst.setMatrixAt(i, dummy.matrix);

    const span = Math.max(0.5, pole.armLength - 0.2);
    const drop = -0.7;
    const strutLen = Math.hypot(span, drop);
    const tiltAngle = Math.atan2(drop, span);
    dummy.position.set(
      pole.x + dirX * (span * 0.5),
      5.25 + drop * 0.5,
      pole.z + dirZ * (span * 0.5)
    );
    strutEuler.set(0, pole.angle, tiltAngle, 'YXZ');
    dummy.quaternion.setFromEuler(strutEuler);
    dummy.scale.set(strutLen, 1, 1);
    dummy.updateMatrix();
    strutInst.setMatrixAt(i, dummy.matrix);
  }

  finalizeInstancedMesh(mastInst, true, 24);
  finalizeInstancedMesh(armInst, true, 24);
  finalizeInstancedMesh(strutInst, true, 24);

  group.add(mastInst, armInst, strutInst);
}

function appendDashedCenterline(
  positions: number[],
  normals: number[],
  points: readonly (readonly [number, number])[]
): void {
  const dashLen = 4.0;
  const gapLen = 5.0;
  const period = dashLen + gapLen;
  let accum = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const segLen = Math.hypot(bx - ax, bz - az);
    if (segLen < 0.2) {
      continue;
    }

    let s = 0;
    while (s < segLen) {
      const phase = (accum + s) % period;
      if (phase < dashLen) {
        const stepEnd = Math.min(segLen, s + (dashLen - phase));
        if (stepEnd - s >= 0.4) {
          const t0 = s / segLen;
          const t1 = stepEnd / segLen;
          appendBoxRibbon(positions, normals, {
            points: [
              [ax + (bx - ax) * t0, az + (bz - az) * t0],
              [ax + (bx - ax) * t1, az + (bz - az) * t1],
            ],
            halfWidth: 0.08,
            bottomY: Y_ROAD_ASPHALT + 0.008,
            topY: Y_ROAD_MARKINGS,
            includeSides: false,
          });
        }
        s = stepEnd + gapLen;
      } else {
        s += period - phase;
      }
    }
    accum += segLen;
  }
}

function deduplicateRoads(chunkRoads: readonly OsmRoad[], allRoads: readonly OsmRoad[]): OsmRoad[] {
  const byId = new Map<number, OsmRoad>();
  for (const r of chunkRoads) byId.set(r.id, r);
  for (const r of allRoads) byId.set(r.id, r);
  return Array.from(byId.values());
}

function appendSharpBendDiscs(
  positions: number[],
  normals: number[],
  points: readonly (readonly [number, number])[],
  chunk: OsmChunk,
  radius: number,
  topY: number,
  segments: number,
  uvs: number[],
  uvScale: number
): void {
  // Never emit round stump caps at endpoints (i === 0 or i === length - 1);
  // only fill sharp interior bends (> ~20 deg) inside this chunk.
  for (let i = 1; i < points.length - 1; i++) {
    const [px, pz] = points[i];
    if (!pointBelongsToChunk(px, pz, chunk)) continue;
    const [ax, az] = points[i - 1];
    const [bx, bz] = points[i + 1];
    const v1x = px - ax;
    const v1z = pz - az;
    const v2x = bx - px;
    const v2z = bz - pz;
    const l1 = Math.hypot(v1x, v1z);
    const l2 = Math.hypot(v2x, v2z);
    if (l1 < 0.25 || l2 < 0.25) continue;
    const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
    if (dot < 0.9995) {
      appendFlatDisc(positions, normals, px, pz, radius, topY - 0.0005, segments, uvs, uvScale);
    }
  }
}

function buildRoadMesh(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  group: THREE.Group
): void {
  const roadsToProcess = deduplicateRoads(chunk.roads, allRoads);
  if (roadsToProcess.length === 0) {
    return;
  }
  const knownGlobalRoadIds = new Set(allRoads.map((r) => r.id));
  const vehicleRoads = allRoads.filter((r) => isVehicleRoad(r) && r.points.length >= 2);
  const asphaltPos: number[] = [];
  const asphaltNorm: number[] = [];
  const asphaltUv: number[] = [];
  const sidewalkPos: number[] = [];
  const sidewalkNorm: number[] = [];
  const sidewalkUv: number[] = [];
  const pedestrianPos: number[] = [];
  const pedestrianNorm: number[] = [];
  const pedestrianUv: number[] = [];
  const markingPos: number[] = [];
  const markingNorm: number[] = [];

  const isSidewalkPointBlocked = (px: number, pz: number, sourceRoadId: number): boolean => {
    if (isPointOnVehicleRoad(px, pz, vehicleRoads, 0.45, sourceRoadId)) {
      return true;
    }
    if (minDistancePointToTracks(px, pz, allTracks) < 2.6) {
      return true;
    }
    if (!isPoleClearOfPlatforms(px, pz, platforms, 0.5, 0.5)) {
      return true;
    }
    return false;
  };

  for (let roadIdx = 0; roadIdx < roadsToProcess.length; roadIdx++) {
    const road = roadsToProcess[roadIdx];
    const halfWidth = getRoadHalfWidth(road.highway);
    const ownedRuns = knownGlobalRoadIds.has(road.id)
      ? extractOwnedPolylines(road.points, chunk)
      : road.points.length >= 2
        ? [road.points]
        : [];
    if (ownedRuns.length === 0) continue;
    const asphaltTopY = Y_ROAD_ASPHALT + computeLayerMicroOffset(road.id ?? roadIdx, 5);

    if (road.highway === 'pedestrian') {
      for (const run of ownedRuns) {
        appendBoxRibbon(
          pedestrianPos,
          pedestrianNorm,
          {
            points: run,
            halfWidth,
            bottomY: 0.0,
            topY: Y_SIDEWALK,
            includeSides: false,
            uvScaleU: 0.45,
            uvScaleV: 0.45,
          },
          pedestrianUv
        );
      }
      appendSharpBendDiscs(pedestrianPos, pedestrianNorm, road.points, chunk, halfWidth, Y_SIDEWALK, 8, pedestrianUv, 0.45);
    } else {
      for (const run of ownedRuns) {
        appendBoxRibbon(
          asphaltPos,
          asphaltNorm,
          {
            points: run,
            halfWidth,
            bottomY: 0.0,
            topY: asphaltTopY,
            includeSides: false,
            uvScaleU: 1 / (halfWidth * 2),
            uvScaleV: 0.14,
          },
          asphaltUv
        );

        // Emit separate left/right sidewalk ribbons clipped cleanly against intersections, tracks, and platforms
        const swOffset = halfWidth + 0.675;
        for (let i = 0; i < run.length - 1; i++) {
          const [ax, az] = run[i];
          const [bx, bz] = run[i + 1];
          const dx = bx - ax;
          const dz = bz - az;
          const segLen = Math.hypot(dx, dz);
          if (segLen < 0.2) continue;

          const nx = -dz / segLen;
          const nz = dx / segLen;
          const subSteps = Math.max(1, Math.ceil(segLen / 3.5));

          for (const side of [-1, 1] as const) {
            for (let step = 0; step < subSteps; step++) {
              const t0 = step / subSteps;
              const t1 = (step + 1) / subSteps;
              const sx0 = ax + dx * t0;
              const sz0 = az + dz * t0;
              const sx1 = ax + dx * t1;
              const sz1 = az + dz * t1;

              const ox0 = sx0 + nx * swOffset * side;
              const oz0 = sz0 + nz * swOffset * side;
              const ox1 = sx1 + nx * swOffset * side;
              const oz1 = sz1 + nz * swOffset * side;
              const omx = (ox0 + ox1) * 0.5;
              const omz = (oz0 + oz1) * 0.5;

              if (
                isSidewalkPointBlocked(ox0, oz0, road.id) ||
                isSidewalkPointBlocked(omx, omz, road.id) ||
                isSidewalkPointBlocked(ox1, oz1, road.id)
              ) {
                continue;
              }

              appendBoxRibbon(
                sidewalkPos,
                sidewalkNorm,
                {
                  points: [
                    [sx0, sz0],
                    [sx1, sz1],
                  ],
                  halfWidth: 0.675,
                  offsetLateral: swOffset * side,
                  bottomY: 0.0,
                  topY: Y_SIDEWALK,
                  includeSides: false,
                  uvScaleU: 0.45,
                  uvScaleV: 0.45,
                },
                sidewalkUv
              );
            }
          }
        }

        if (road.highway === 'primary' || road.highway === 'secondary') {
          appendDashedCenterline(markingPos, markingNorm, run);
        }
      }

      appendSharpBendDiscs(asphaltPos, asphaltNorm, road.points, chunk, halfWidth, asphaltTopY, 10, asphaltUv, 0.14);
    }
  }

  const addLayer = (
    pos: number[],
    norm: number[],
    mat: THREE.Material,
    name: string,
    renderOrder: number,
    uvs?: number[],
    midDetail = false
  ): void => {
    const geom = makeGeometryFromBuffers(pos, norm, uvs);
    if (geom) {
      const mesh = new THREE.Mesh(geom, mat);
      mesh.renderOrder = renderOrder;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.userData.isTrackOrRoad = true;
      if (midDetail) {
        mesh.userData.midDetail = true;
      }
      mesh.name = name;
      group.add(mesh);
    }
  };

  addLayer(sidewalkPos, sidewalkNorm, sharedMaterials.roadSidewalk, 'chunk-sidewalks', SURFACE_RENDER_ORDER.SIDEWALK, sidewalkUv, true);
  addLayer(pedestrianPos, pedestrianNorm, sharedMaterials.roadPedestrian, 'chunk-pedestrian', SURFACE_RENDER_ORDER.SIDEWALK, pedestrianUv, true);
  addLayer(asphaltPos, asphaltNorm, sharedMaterials.roadAsphalt, 'chunk-roads', SURFACE_RENDER_ORDER.ROAD_ASPHALT, asphaltUv, false);
  addLayer(markingPos, markingNorm, sharedMaterials.laneMarking, 'chunk-road-markings', SURFACE_RENDER_ORDER.ROAD_MARKINGS, undefined, true);
}

function buildBuildingsMesh(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  landmarkFootprints: readonly OrientedRect2D[],
  group: THREE.Group
): void {
  if (chunk.buildings.length === 0) {
    return;
  }

  const wallBuffers: Record<BuildingFacadeStyle, BuildingStyleBuffers> = {
    historic: createBuildingStyleBuffers(),
    panelak: createBuildingStyleBuffers(),
    modern: createBuildingStyleBuffers(),
    industrial: createBuildingStyleBuffers(),
  };
  const roofBuf = createBuildingStyleBuffers();
  const acceptedFootprints: {
    cx: number;
    cz: number;
    area: number;
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    inset: number;
  }[] = [];

  // Process taller buildings first so exact duplicate OSM footprints keep the taller structure
  const sortedBuildings = [...chunk.buildings].sort((a, b) => b.heightMeters - a.heightMeters);

  for (const b of sortedBuildings) {
    if (b.points.length < 3) {
      continue;
    }
    const rawRing =
      b.points.length > 3 &&
      Math.hypot(
        b.points[0][0] - b.points[b.points.length - 1][0],
        b.points[0][1] - b.points[b.points.length - 1][1]
      ) < 0.05
        ? b.points.slice(0, -1)
        : b.points;

    const rawSignedArea = polygonSignedArea(rawRing);
    if (rawRing.length < 3 || Math.abs(rawSignedArea) < 4) {
      continue;
    }

    let centX = 0;
    let centZ = 0;
    for (const [px, pz] of rawRing) {
      centX += px;
      centZ += pz;
    }
    centX /= rawRing.length;
    centZ /= rawRing.length;
    if (!pointBelongsToChunk(centX, centZ, chunk)) {
      continue;
    }

    if (!isBuildingPolygonClearOfCorridors(rawRing, allTracks, allRoads, platforms, landmarkFootprints)) {
      continue;
    }

    const buildingHeight = Math.max(3.6, b.heightMeters);
    const absArea = Math.abs(rawSignedArea);
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const [px, pz] of rawRing) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }

    // Deduplicate identical/near-identical OSM footprints and guarantee >= 1.4 cm separation on touching walls
    let isExactDuplicate = false;
    let inset = computeBuildingMicroInset(b.id, buildingHeight);
    const nearbyInsets: number[] = [];
    for (const other of acceptedFootprints) {
      if (
        maxX < other.minX - 0.5 ||
        minX > other.maxX + 0.5 ||
        maxZ < other.minZ - 0.5 ||
        minZ > other.maxZ + 0.5
      ) {
        continue;
      }
      const distC = Math.hypot(centX - other.cx, centZ - other.cz);
      const areaRatio = Math.min(absArea, other.area) / Math.max(absArea, other.area);
      if (distC < 1.2 && areaRatio > 0.85) {
        isExactDuplicate = true;
        break;
      }
      nearbyInsets.push(other.inset);
    }
    if (isExactDuplicate) {
      continue;
    }
    for (let attempt = 0; attempt < 8; attempt++) {
      if (!nearbyInsets.some((ni) => Math.abs(ni - inset) < 0.014)) {
        break;
      }
      inset = 0.015 + ((inset - 0.015 + 0.023) % 0.145);
    }
    acceptedFootprints.push({
      cx: centX,
      cz: centZ,
      area: absArea,
      minX,
      maxX,
      minZ,
      maxZ,
      inset,
    });

    const ring = applyBuildingMicroInset(rawRing, rawSignedArea, b.id, buildingHeight, inset);
    const signedArea = polygonSignedArea(ring);
    if (ring.length < 3 || Math.abs(signedArea) < 4) {
      continue;
    }

    const shape = new THREE.Shape();
    shape.moveTo(ring[0][0], -ring[0][1]);
    for (let i = 1; i < ring.length; i++) {
      shape.lineTo(ring[i][0], -ring[i][1]);
    }
    shape.closePath();

    const style = classifyBuildingStyle(b);
    const seed = (((b.id * 2654435761) >>> 0) % 10000) / 10000;
    const variant = b.id % 2;
    const baseCol = pickBuildingColor(b, style);
    const roofColVal = pickRoofColor(b, style);
    const targetWall = wallBuffers[style];

    const hasPitchedRoof = appendBuildingArchitecture(
      ring,
      signedArea,
      style,
      buildingHeight,
      targetWall,
      roofBuf,
      baseCol,
      roofColVal,
      seed
    );

    const extrudeDepth = buildingHeight + 0.6;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: false,
      steps: 1,
    });
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, -0.6, 0);

    const nonIdx = geom.index ? geom.toNonIndexed() : geom;
    const posAttr = nonIdx.getAttribute('position');
    const normAttr = nonIdx.getAttribute('normal');
    if (posAttr && normAttr) {
      for (let i = 0; i + 2 < posAttr.count; i += 3) {
        const nyAvg = (normAttr.getY(i) + normAttr.getY(i + 1) + normAttr.getY(i + 2)) / 3;
        // Skip invisible underground bottom caps
        if (nyAvg < -0.7) {
          continue;
        }
        // Skip flat top cap when replaced by a pitched/hipped roof
        if (nyAvg > 0.7 && hasPitchedRoof) {
          continue;
        }

        for (let k = 0; k < 3; k++) {
          const idx = i + k;
          const px = posAttr.getX(idx);
          const py = posAttr.getY(idx);
          const pz = posAttr.getZ(idx);
          const nx = normAttr.getX(idx);
          const ny = normAttr.getY(idx);
          const nz = normAttr.getZ(idx);

          if (ny > 0.7) {
            roofBuf.pos.push(px, py, pz);
            roofBuf.norm.push(nx, ny, nz);
            roofBuf.col.push(roofColVal.r, roofColVal.g, roofColVal.b);
            roofBuf.uv.push(px * 0.12, pz * 0.12);
            roofBuf.meta.push(0, seed, variant);
          } else {
            targetWall.pos.push(px, py, pz);
            targetWall.norm.push(nx, ny, nz);
            // True metric facade UVs: 1 tile = 12 m wide x 12.8 m tall
            const horiz = Math.abs(nx) > Math.abs(nz) ? pz : px;
            targetWall.uv.push(horiz / 12.0, Math.max(0, py) / 12.8);
            targetWall.meta.push(buildingHeight, seed, variant);

            const hFactor = Math.max(0, Math.min(1, py / buildingHeight));
            const plinthAo = py < 1.5 ? 0.74 + 0.26 * Math.max(0, py / 1.5) : 1.0;
            const ao = (0.86 + 0.16 * hFactor) * plinthAo;
            const dirShade = 0.90 + 0.10 * (nx * 0.6 + nz * 0.8);
            const shade = ao * dirShade;
            targetWall.col.push(
              Math.min(1, baseCol.r * shade),
              Math.min(1, baseCol.g * shade),
              Math.min(1, baseCol.b * shade)
            );
          }
        }
      }
    }
    geom.dispose();
    if (nonIdx !== geom) {
      nonIdx.dispose();
    }
  }

  const styleMaterialMap: Record<BuildingFacadeStyle, THREE.Material> = {
    historic: sharedMaterials.buildingWalls,
    panelak: sharedMaterials.buildingPanelak,
    modern: sharedMaterials.buildingModern,
    industrial: sharedMaterials.buildingIndustrial,
  };

  for (const style of ['historic', 'panelak', 'modern', 'industrial'] as const) {
    const buf = wallBuffers[style];
    if (buf.pos.length === 0) continue;
    const mergedWalls = new THREE.BufferGeometry();
    mergedWalls.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
    mergedWalls.setAttribute('normal', new THREE.Float32BufferAttribute(buf.norm, 3));
    mergedWalls.setAttribute('color', new THREE.Float32BufferAttribute(buf.col, 3));
    mergedWalls.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
    mergedWalls.setAttribute('aBuildingMeta', new THREE.Float32BufferAttribute(buf.meta, 3));
    mergedWalls.computeBoundingBox();
    mergedWalls.computeBoundingSphere();

    const mesh = new THREE.Mesh(mergedWalls, styleMaterialMap[style]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = `chunk-buildings-${style}`;
    group.add(mesh);
  }

  if (roofBuf.pos.length > 0) {
    const mergedRoofs = new THREE.BufferGeometry();
    mergedRoofs.setAttribute('position', new THREE.Float32BufferAttribute(roofBuf.pos, 3));
    mergedRoofs.setAttribute('normal', new THREE.Float32BufferAttribute(roofBuf.norm, 3));
    mergedRoofs.setAttribute('color', new THREE.Float32BufferAttribute(roofBuf.col, 3));
    mergedRoofs.setAttribute('uv', new THREE.Float32BufferAttribute(roofBuf.uv, 2));
    mergedRoofs.computeBoundingBox();
    mergedRoofs.computeBoundingSphere();

    const mesh = new THREE.Mesh(mergedRoofs, sharedMaterials.buildingRoofs);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'chunk-buildings-roofs';
    mesh.userData.midDetail = true;
    group.add(mesh);
  }
}

function buildStopMeshes(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  group: THREE.Group
): PlacedPlatform[] {
  const ownedStops = chunk.stops.filter((s) => pointBelongsToChunk(s.x, s.z, chunk));
  const platforms: PlacedPlatform[] = computeStopPlatforms(ownedStops, allTracks);
  if (platforms.length === 0) {
    return platforms;
  }

  const n = platforms.length;
  const platHeight = 0.3;
  const platInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, platHeight, 1),
    sharedMaterials.platform,
    n
  );
  platInst.receiveShadow = true;
  platInst.name = 'chunk-stop-platforms';

  const edgeInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.02, 1),
    sharedMaterials.platformEdge,
    n
  );
  edgeInst.receiveShadow = true;
  edgeInst.name = 'chunk-stop-edges';

  const roofInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.25, 0.1, 4.2),
    sharedMaterials.shelterAccent,
    n
  );
  roofInst.castShadow = true;
  roofInst.receiveShadow = true;
  roofInst.name = 'chunk-stop-shelter-roofs';

  const glassInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.07, 2.25, 4.0),
    sharedMaterials.shelterGlass,
    n
  );
  glassInst.name = 'chunk-stop-shelter-glass';

  const shelterPostInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.08, 2.5, 0.08),
    sharedMaterials.catenaryPole,
    n * 2
  );
  shelterPostInst.castShadow = true;
  shelterPostInst.name = 'chunk-stop-shelter-posts';
  shelterPostInst.userData.nearDetail = true;

  const totemPostInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 2.95, 0.14),
    sharedMaterials.shelterAccent,
    n
  );
  totemPostInst.castShadow = true;
  totemPostInst.name = 'chunk-stop-totem-posts';

  const totemSignInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.62, 0.52),
    sharedMaterials.totemSign,
    n
  );
  totemSignInst.castShadow = true;
  totemSignInst.name = 'chunk-stop-totem-signs';

  const totemTimetableInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.15, 0.48, 0.34),
    sharedMaterials.totemTimetable,
    n
  );
  totemTimetableInst.name = 'chunk-stop-totem-timetables';
  totemTimetableInst.userData.nearDetail = true;

  // Urban furniture anchored cleanly at Y_PLATFORM_TOP: rear safety railings, benches, trash bins
  const railBar = new THREE.BoxGeometry(0.05, 0.06, 1);
  railBar.translate(0, 0.92, 0);
  const railPostA = new THREE.BoxGeometry(0.05, 0.95, 0.05);
  railPostA.translate(0, 0.475, -0.45);
  const railPostB = new THREE.BoxGeometry(0.05, 0.95, 0.05);
  railPostB.translate(0, 0.475, 0.45);
  const railingGeom = mergeGeometries([railBar, railPostA, railPostB], false) ?? railBar;
  railBar.dispose();
  railPostA.dispose();
  railPostB.dispose();
  const railingInst = new THREE.InstancedMesh(railingGeom, sharedMaterials.furnitureMetal, n);
  railingInst.castShadow = true;
  railingInst.name = 'chunk-stop-railings';
  railingInst.userData.nearDetail = true;

  const benchSeat = new THREE.BoxGeometry(0.42, 0.07, 1.55);
  benchSeat.translate(0, 0.44, 0);
  const benchLegA = new THREE.BoxGeometry(0.38, 0.44, 0.08);
  benchLegA.translate(0, 0.22, -0.62);
  const benchLegB = new THREE.BoxGeometry(0.38, 0.44, 0.08);
  benchLegB.translate(0, 0.22, 0.62);
  const benchGeom = mergeGeometries([benchSeat, benchLegA, benchLegB], false) ?? benchSeat;
  benchSeat.dispose();
  benchLegA.dispose();
  benchLegB.dispose();
  const benchInst = new THREE.InstancedMesh(benchGeom, sharedMaterials.furnitureWood, n);
  benchInst.castShadow = true;
  benchInst.name = 'chunk-stop-benches';
  benchInst.userData.nearDetail = true;

  const binInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.68, 8),
    sharedMaterials.furnitureMetal,
    n
  );
  binInst.castShadow = true;
  binInst.name = 'chunk-stop-bins';
  binInst.userData.nearDetail = true;

  const parentMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const euler = new THREE.Euler();

  for (let i = 0; i < n; i++) {
    const p = platforms[i];
    euler.set(0, p.angle, 0);
    quat.setFromEuler(euler);
    pos.set(p.x, 0, p.z);
    scale.set(1, 1, 1);
    parentMat.compose(pos, quat, scale);

    // 1. Platform slab (top exactly at Y_PLATFORM_TOP = 0.28, base slightly below 0)
    localMat.compose(
      new THREE.Vector3(0, Y_PLATFORM_TOP - 0.15, 0),
      new THREE.Quaternion(),
      new THREE.Vector3(p.width, 1, p.length)
    );
    platInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    // 2. Yellow safety rim
    localMat.compose(
      new THREE.Vector3(-p.width * 0.5 + 0.16, Y_PLATFORM_TOP + 0.006, 0),
      new THREE.Quaternion(),
      new THREE.Vector3(1, 1, Math.max(1, p.length - 0.2))
    );
    edgeInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    // 3. Shelter roof
    localMat.compose(new THREE.Vector3(0.18, 2.55, 0), new THREE.Quaternion(), scale);
    roofInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    // 4. Shelter glass
    localMat.compose(new THREE.Vector3(0.72, 1.4, 0), new THREE.Quaternion(), scale);
    glassInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    // 5. Shelter posts (2x)
    for (let j = 0; j < 2; j++) {
      const pz = j === 0 ? -1.9 : 1.9;
      localMat.compose(new THREE.Vector3(0.72, 1.35, pz), new THREE.Quaternion(), scale);
      shelterPostInst.setMatrixAt(i * 2 + j, parentMat.clone().multiply(localMat));
    }

    // 6-8. Stop totem post + DPO sign plate + timetable case near front end of platform
    const totemZ = Math.max(2.5, p.length * 0.5 - 0.85);
    localMat.compose(new THREE.Vector3(0.45, 1.48, totemZ), new THREE.Quaternion(), scale);
    totemPostInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    localMat.compose(new THREE.Vector3(0.45, 2.65, totemZ), new THREE.Quaternion(), scale);
    totemSignInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    localMat.compose(new THREE.Vector3(0.45, 1.45, totemZ), new THREE.Quaternion(), scale);
    totemTimetableInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    // 9-11. Platform rear safety railing, bench inside shelter, and trash bin anchored on Y_PLATFORM_TOP
    localMat.compose(
      new THREE.Vector3(p.width * 0.5 - 0.1, Y_PLATFORM_TOP, 0),
      new THREE.Quaternion(),
      new THREE.Vector3(1, 1, Math.max(3, p.length - 1.4))
    );
    railingInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    localMat.compose(new THREE.Vector3(0.42, Y_PLATFORM_TOP, 0), new THREE.Quaternion(), scale);
    benchInst.setMatrixAt(i, parentMat.clone().multiply(localMat));

    localMat.compose(
      new THREE.Vector3(0.48, Y_PLATFORM_TOP + 0.34, Math.max(1.8, totemZ - 0.8)),
      new THREE.Quaternion(),
      scale
    );
    binInst.setMatrixAt(i, parentMat.clone().multiply(localMat));
  }

  for (const inst of [
    platInst,
    edgeInst,
    roofInst,
    glassInst,
    shelterPostInst,
    totemPostInst,
    totemSignInst,
    totemTimetableInst,
    railingInst,
    benchInst,
    binInst,
  ]) {
    if (!inst.userData.nearDetail) {
      inst.userData.midDetail = true;
    }
    finalizeInstancedMesh(inst, true, 16);
    group.add(inst);
  }

  return platforms;
}

function isInsideAnyBuilding(
  x: number,
  z: number,
  buildings: readonly OsmBuilding[],
  margin = 1.5
): boolean {
  for (const b of buildings) {
    const pts = b.points;
    if (pts.length < 3) continue;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const [px, pz] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }
    if (x >= minX - margin && x <= maxX + margin && z >= minZ - margin && z <= maxZ + margin) {
      return true;
    }
  }
  return false;
}

function isNearAnyLandmark(
  x: number,
  z: number,
  landmarkFootprints: readonly OrientedRect2D[],
  margin = 2.0
): boolean {
  for (const rect of landmarkFootprints) {
    if (distanceSegmentToObb2D(x, z, x, z, rect) < margin) {
      return true;
    }
  }
  return false;
}

function buildTreeMeshes(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  landmarkFootprints: readonly OrientedRect2D[],
  group: THREE.Group,
  treesEnabled: boolean
): void {
  if (!treesEnabled) {
    return;
  }

  interface TreeInstance {
    x: number;
    z: number;
    scale: number;
    tint: number;
    archetype: 'broadleaf' | 'columnar';
  }
  interface ShrubInstance {
    x: number;
    z: number;
    scale: number;
    tint: number;
  }

  const trees: TreeInstance[] = [];
  const shrubs: ShrubInstance[] = [];
  const maxTreesPerChunk = 210;
  const maxShrubsPerChunk = 170;

  const canPlaceVegetation = (
    px: number,
    pz: number,
    minTrackDist: number,
    minRoadDist: number,
    buildingMargin: number,
    minTreeSpacing: number
  ): boolean => {
    if (!pointBelongsToChunk(px, pz, chunk)) return false;
    if (minDistancePointToTracks(px, pz, allTracks) < minTrackDist) return false;
    if (minRoadClearance(px, pz, allRoads) < minRoadDist) return false;
    if (!isPoleClearOfPlatforms(px, pz, platforms, 1.8, 2.2)) return false;
    if (isInsideAnyBuilding(px, pz, chunk.buildings, buildingMargin)) return false;
    if (isNearAnyLandmark(px, pz, landmarkFootprints, 2.5)) return false;
    if (minTreeSpacing > 0 && trees.some((tr) => Math.hypot(tr.x - px, tr.z - pz) < minTreeSpacing)) {
      return false;
    }
    return true;
  };

  // 1. Denser roadside street alleys (strictly outside track & road profiles)
  for (const road of chunk.roads) {
    if (trees.length >= maxTreesPerChunk) break;
    if (road.points.length < 2) continue;
    const roadHalf = getRoadHalfWidth(road.highway);
    const offset = roadHalf + 3.2;

    for (let i = 0; i < road.points.length - 1; i++) {
      if (trees.length >= maxTreesPerChunk) break;
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 14) continue;

      const nx = -dz / segLen;
      const nz = dx / segLen;
      const steps = Math.min(6, Math.floor(segLen / 22));
      for (let k = 0; k < steps; k++) {
        if (trees.length >= maxTreesPerChunk) break;
        const t = (k + 0.5) / Math.max(1, steps);
        for (const side of [(i + k) % 2 === 0 ? 1 : -1, (i + k) % 2 === 0 ? -1 : 1]) {
          if (trees.length >= maxTreesPerChunk) break;
          if (side < 0 && k % 2 === 1) continue; // Vary avenue rhythm naturally
          const px = ax + dx * t + nx * offset * side;
          const pz = az + dz * t + nz * offset * side;
          if (!canPlaceVegetation(px, pz, 4.8, 2.1, 2.2, 9.5)) continue;

          const hash = Math.abs(Math.sin(px * 12.9898 + pz * 78.233)) % 1;
          trees.push({
            x: px,
            z: pz,
            scale: 0.78 + hash * 0.52,
            tint: hash,
            archetype: hash > 0.36 ? 'broadleaf' : 'columnar',
          });

          // Low roadside shrub between avenue trees
          if (shrubs.length < maxShrubsPerChunk && hash > 0.35) {
            const sx = px + (dx / segLen) * 3.6;
            const sz = pz + (dz / segLen) * 3.6;
            if (
              canPlaceVegetation(sx, sz, 4.2, 1.8, 1.4, 0) &&
              !shrubs.some((sh) => Math.hypot(sh.x - sx, sh.z - sz) < 3.5)
            ) {
              shrubs.push({ x: sx, z: sz, scale: 0.75 + hash * 0.45, tint: hash });
            }
          }
        }
      }
    }
  }

  // 2. Park groves & open grassy areas inside chunk
  const chunkOriginX = chunk.cx * chunk.chunkSize;
  const chunkOriginZ = chunk.cz * chunk.chunkSize;
  const gridStep = 26;
  for (let gx = 16; gx < chunk.chunkSize - 16 && trees.length < maxTreesPerChunk; gx += gridStep) {
    for (let gz = 16; gz < chunk.chunkSize - 16 && trees.length < maxTreesPerChunk; gz += gridStep) {
      const baseX = chunkOriginX + gx;
      const baseZ = chunkOriginZ + gz;
      const h1 = Math.abs(Math.sin(baseX * 0.137 + baseZ * 0.291)) % 1;
      const h2 = Math.abs(Math.cos(baseX * 0.211 - baseZ * 0.173)) % 1;
      if (h1 < 0.32) continue;

      const px = baseX + (h1 - 0.5) * 14;
      const pz = baseZ + (h2 - 0.5) * 14;
      if (!canPlaceVegetation(px, pz, 5.8, 3.4, 3.0, 9.5)) continue;

      trees.push({
        x: px,
        z: pz,
        scale: 0.82 + h2 * 0.58,
        tint: h2,
        archetype: h1 > 0.58 ? 'broadleaf' : 'columnar',
      });

      if (shrubs.length < maxShrubsPerChunk && h2 > 0.42) {
        const sx = px + (h2 - 0.5) * 5.2;
        const sz = pz + (h1 - 0.5) * 5.2;
        if (
          canPlaceVegetation(sx, sz, 4.8, 2.5, 1.8, 0) &&
          !shrubs.some((sh) => Math.hypot(sh.x - sx, sh.z - sz) < 3.5)
        ) {
          shrubs.push({ x: sx, z: sz, scale: 0.8 + h1 * 0.55, tint: h1 });
        }
      }
    }
  }

  const broadleaf = trees.filter((t) => t.archetype === 'broadleaf');
  const columnar = trees.filter((t) => t.archetype === 'columnar');

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const emitTreeArchetype = (
    list: readonly TreeInstance[],
    archetype: 'broadleaf' | 'columnar',
    suffix: string
  ): void => {
    if (list.length === 0) return;
    const trunkGeom = createTreeTrunkGeometry(archetype);
    const crownGeom = createTreeCrownGeometry(archetype);
    const trunks = new THREE.InstancedMesh(trunkGeom, sharedMaterials.treeTrunk, list.length);
    const crowns = new THREE.InstancedMesh(crownGeom, sharedMaterials.treeCrown, list.length);
    trunks.castShadow = true;
    trunks.receiveShadow = true;
    crowns.castShadow = true;
    crowns.receiveShadow = true;
    trunks.name = `chunk-tree-trunks-${suffix}`;
    trunks.userData.nearDetail = true;
    crowns.name = `chunk-tree-crowns-${suffix}`;

    for (let i = 0; i < list.length; i++) {
      const tr = list[i];
      dummy.position.set(tr.x, 0, tr.z);
      dummy.rotation.set(0, tr.tint * Math.PI * 2, 0);
      dummy.scale.set(tr.scale, tr.scale, tr.scale);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      crowns.setMatrixAt(i, dummy.matrix);

      color.setHSL(0.25 + (tr.tint - 0.5) * 0.07, 0.36, 0.42 + tr.tint * 0.14);
      crowns.setColorAt(i, color);
    }

    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    finalizeInstancedMesh(trunks, true, 16);
    finalizeInstancedMesh(crowns, true, 16);
    group.add(trunks, crowns);
  };

  emitTreeArchetype(broadleaf, 'broadleaf', 'broad');
  emitTreeArchetype(columnar, 'columnar', 'tall');

  if (shrubs.length > 0) {
    const shrubGeom = createShrubGeometry();
    const shrubInst = new THREE.InstancedMesh(shrubGeom, sharedMaterials.treeCrown, shrubs.length);
    shrubInst.castShadow = true;
    shrubInst.receiveShadow = true;
    shrubInst.name = 'chunk-shrubs';
    shrubInst.userData.nearDetail = true;

    for (let i = 0; i < shrubs.length; i++) {
      const sh = shrubs[i];
      dummy.position.set(sh.x, 0, sh.z);
      dummy.rotation.set(0, sh.tint * Math.PI * 2, 0);
      dummy.scale.set(sh.scale, sh.scale, sh.scale);
      dummy.updateMatrix();
      shrubInst.setMatrixAt(i, dummy.matrix);
      color.setHSL(0.26 + (sh.tint - 0.5) * 0.05, 0.38, 0.38 + sh.tint * 0.12);
      shrubInst.setColorAt(i, color);
    }
    if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;
    finalizeInstancedMesh(shrubInst, true, 12);
    group.add(shrubInst);
  }
}

function buildStreetLampMeshes(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  group: THREE.Group
): void {
  const lamps: { x: number; z: number; angle: number }[] = [];
  const majorHighways = new Set(['primary', 'secondary', 'tertiary']);

  for (const road of chunk.roads) {
    if (!majorHighways.has(road.highway) || road.points.length < 2) continue;
    const curbOffset = getRoadHalfWidth(road.highway) + 0.85;
    let accum = 22;

    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 1) continue;
      const ux = dx / segLen;
      const uz = dz / segLen;
      const rightX = -uz;
      const rightZ = ux;

      let d = 0;
      while (d < segLen) {
        const stepNeed = 46 - accum;
        if (d + stepNeed <= segLen) {
          d += stepNeed;
          accum = 0;
          const side = lamps.length % 2 === 0 ? 1 : -1;
          const px = ax + ux * d + rightX * curbOffset * side;
          const pz = az + uz * d + rightZ * curbOffset * side;
          if (
            pointBelongsToChunk(px, pz, chunk) &&
            !lamps.some((l) => Math.hypot(l.x - px, l.z - pz) < 28) &&
            minDistancePointToTracks(px, pz, allTracks) >= 2.2 &&
            minRoadClearance(px, pz, allRoads) >= 0.35 &&
            isPoleClearOfPlatforms(px, pz, platforms, 0.8, 1.0)
          ) {
            lamps.push({
              x: px,
              z: pz,
              angle: Math.atan2(-rightX * side, -rightZ * side),
            });
          }
        } else {
          accum += segLen - d;
          break;
        }
      }
    }
  }

  group.userData.lampPositions = lamps.map((l) => ({ x: l.x, z: l.z }));
  if (lamps.length === 0) return;

  const mastGeom = new THREE.CylinderGeometry(0.055, 0.085, 6.2, 6);
  mastGeom.translate(0, 3.0, 0);
  const armGeom = new THREE.BoxGeometry(0.07, 0.07, 1.35);
  armGeom.translate(0, 6.08, 0.55);
  const poleArmGeom = mergeGeometries([mastGeom, armGeom], false) ?? mastGeom;
  mastGeom.dispose();
  armGeom.dispose();
  const bulbGeom = new THREE.BoxGeometry(0.24, 0.1, 0.45);

  const polesAndArms = new THREE.InstancedMesh(
    poleArmGeom,
    sharedMaterials.catenaryPole,
    lamps.length
  );
  const bulbs = new THREE.InstancedMesh(bulbGeom, sharedMaterials.streetLampBulb, lamps.length);
  const poolGeom = new THREE.PlaneGeometry(11.5, 11.5);
  poolGeom.rotateX(-Math.PI * 0.5);
  const pools = new THREE.InstancedMesh(poolGeom, sharedMaterials.streetLampPool, lamps.length);
  polesAndArms.castShadow = true;
  polesAndArms.name = 'chunk-streetlamp-masts';
  polesAndArms.userData.nearDetail = true;
  bulbs.name = 'chunk-streetlamp-bulbs';
  bulbs.userData.nearDetail = true;
  pools.name = 'chunk-streetlamp-pools';
  pools.userData.nearDetail = true;
  pools.userData.nightOnly = true;
  pools.renderOrder = -5;

  const dummy = new THREE.Object3D();
  lamps.forEach((lamp, i) => {
    dummy.position.set(lamp.x, 0, lamp.z);
    dummy.rotation.set(0, lamp.angle, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    polesAndArms.setMatrixAt(i, dummy.matrix);

    const sinA = Math.sin(lamp.angle);
    const cosA = Math.cos(lamp.angle);
    dummy.position.set(lamp.x + sinA * 1.1, 5.98, lamp.z + cosA * 1.1);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lamp.x + sinA * 1.6, Y_ROAD_ASPHALT + 0.025, lamp.z + cosA * 1.6);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pools.setMatrixAt(i, dummy.matrix);
  });

  finalizeInstancedMesh(polesAndArms, true, 16);
  finalizeInstancedMesh(bulbs, true, 16);
  finalizeInstancedMesh(pools, true, 16);
  group.add(polesAndArms, bulbs, pools);
}

function buildStreetDetailsMeshes(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  group: THREE.Group
): void {
  if (chunk.roads.length === 0) return;

  // 1. Instanced parked cars in curbside bays strictly clear of tracks (>= 3.35 m)
  const parkedCars: { x: number; z: number; yaw: number; color: number }[] = [];
  const parkedPalette = [0xe2e8f0, 0x334155, 0x1e3a8a, 0x991b1b, 0x0f766e, 0xca8a04];
  const pedSignals: { x: number; z: number; yaw: number }[] = [];

  for (const road of chunk.roads) {
    if (road.points.length < 2) continue;
    const isParkable = road.highway === 'residential' || road.highway === 'tertiary' || road.highway === 'secondary';
    const roadHalf = getRoadHalfWidth(road.highway);
    const bayOffset = roadHalf + 0.95;

    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 20) continue;

      const ux = dx / segLen;
      const uz = dz / segLen;
      const nx = -uz;
      const nz = ux;
      const yaw = Math.atan2(ux, uz);

      if (isParkable && parkedCars.length < 18) {
        const side = i % 2 === 0 ? 1 : -1;
        const px = ax + ux * (segLen * 0.45) + nx * bayOffset * side;
        const pz = az + uz * (segLen * 0.45) + nz * bayOffset * side;
        if (
          pointBelongsToChunk(px, pz, chunk) &&
          minDistancePointToTracks(px, pz, allTracks) >= 3.35 &&
          minRoadClearance(px, pz, allRoads) >= 0.4 &&
          isPoleClearOfPlatforms(px, pz, platforms, 1.5, 2.0) &&
          !isInsideAnyBuilding(px, pz, chunk.buildings) &&
          !parkedCars.some((c) => Math.hypot(c.x - px, c.z - pz) < 7.5)
        ) {
          parkedCars.push({
            x: px,
            z: pz,
            yaw: side === 1 ? yaw : yaw + Math.PI,
            color: parkedPalette[parkedCars.length % parkedPalette.length],
          });
        }
      }

      if (pedSignals.length < 12 && (road.highway === 'primary' || road.highway === 'secondary')) {
        const sx = ax + ux * 4.5 + nx * (roadHalf + 1.0);
        const sz = az + uz * 4.5 + nz * (roadHalf + 1.0);
        if (
          pointBelongsToChunk(sx, sz, chunk) &&
          minDistancePointToTracks(sx, sz, allTracks) >= 2.5 &&
          minRoadClearance(sx, sz, allRoads) >= 0.35 &&
          isPoleClearOfPlatforms(sx, sz, platforms, 0.8, 1.0) &&
          !pedSignals.some((p) => Math.hypot(p.x - sx, p.z - sz) < 24)
        ) {
          pedSignals.push({ x: sx, z: sz, yaw });
        }
      }
    }
  }

  const dummy = new THREE.Object3D();
  if (parkedCars.length > 0) {
    const vehicleLib = getCachedVehicleModelLibrary();
    const hasCustom =
      vehicleLib !== null && vehicleLib.availableCivilianVariants.length > 0;

    if (hasCustom && vehicleLib) {
      // Max 2 diverse custom prototypes per chunk to stay well under Draw Calls budget.
      const chosenVariants = selectParkedVariantsForChunk(
        chunk.cx,
        chunk.cz,
        vehicleLib.availableCivilianVariants
      );
      const buckets: { name: string; model: NormalizedVehicleModel; items: typeof parkedCars }[] = [];
      for (const name of chosenVariants) {
        const model = vehicleLib.customVariants[name];
        if (model) {
          buckets.push({ name, model, items: [] });
        }
      }
      if (buckets.length > 0) {
        parkedCars.forEach((c, idx) => {
          buckets[idx % buckets.length].items.push(c);
        });
        for (const bucket of buckets) {
          if (bucket.items.length === 0) continue;
          const mats = getCustomParkedMaterials(bucket.name, bucket.model);
          const paintInst = new THREE.InstancedMesh(
            bucket.model.paintGeom,
            mats.body,
            bucket.items.length
          );
          paintInst.castShadow = true;
          paintInst.receiveShadow = true;
          paintInst.name = `chunk-parked-custom-${bucket.name}-bodies`;
          paintInst.userData.nearDetail = true;

          const glassInst = bucket.model.glassGeom
            ? new THREE.InstancedMesh(
                bucket.model.glassGeom,
                sharedMaterials.parkedCarGlass,
                bucket.items.length
              )
            : null;
          if (glassInst) {
            glassInst.name = `chunk-parked-custom-${bucket.name}-cabins`;
            glassInst.userData.nearDetail = true;
          }

          const trimInst = bucket.model.trimGeom
            ? new THREE.InstancedMesh(
                bucket.model.trimGeom,
                mats.trim,
                bucket.items.length
              )
            : null;
          if (trimInst) {
            trimInst.castShadow = true;
            trimInst.name = `chunk-parked-custom-${bucket.name}-trim`;
            trimInst.userData.nearDetail = true;
          }

          bucket.items.forEach((c, idx) => {
            dummy.position.set(c.x, 0, c.z);
            dummy.rotation.set(0, c.yaw, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            paintInst.setMatrixAt(idx, dummy.matrix);
            glassInst?.setMatrixAt(idx, dummy.matrix);
            trimInst?.setMatrixAt(idx, dummy.matrix);
          });
          finalizeInstancedMesh(paintInst, true, 16);
          group.add(paintInst);
          if (glassInst) {
            finalizeInstancedMesh(glassInst, true, 16);
            group.add(glassInst);
          }
          if (trimInst) {
            finalizeInstancedMesh(trimInst, true, 16);
            group.add(trimInst);
          }
        }
      }
    } else if (vehicleLib?.slots.sedan) {
      const parkedModel = vehicleLib.slots.sedan;
      if (vehicleLib?.trimTexture && sharedMaterials.parkedCarTrim.map !== vehicleLib.trimTexture) {
        sharedMaterials.parkedCarTrim.map = vehicleLib.trimTexture;
        sharedMaterials.parkedCarTrim.needsUpdate = true;
      }

      const paintInst = new THREE.InstancedMesh(
        parkedModel.paintGeom,
        sharedMaterials.parkedCarBody,
        parkedCars.length
      );
      paintInst.castShadow = true;
      paintInst.name = 'chunk-parked-car-bodies';
      paintInst.userData.nearDetail = true;

      const glassInst = parkedModel.glassGeom
        ? new THREE.InstancedMesh(
            parkedModel.glassGeom,
            sharedMaterials.parkedCarGlass,
            parkedCars.length
          )
        : null;
      if (glassInst) {
        glassInst.name = 'chunk-parked-car-cabins';
        glassInst.userData.nearDetail = true;
      }

      const trimInst = parkedModel.trimGeom
        ? new THREE.InstancedMesh(
            parkedModel.trimGeom,
            sharedMaterials.parkedCarTrim,
            parkedCars.length
          )
        : null;
      if (trimInst) {
        trimInst.castShadow = true;
        trimInst.name = 'chunk-parked-car-trim';
        trimInst.userData.nearDetail = true;
      }

      const col = new THREE.Color();
      parkedCars.forEach((c, idx) => {
        dummy.position.set(c.x, 0, c.z);
        dummy.rotation.set(0, c.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        paintInst.setMatrixAt(idx, dummy.matrix);
        col.setHex(c.color);
        paintInst.setColorAt(idx, col);
        glassInst?.setMatrixAt(idx, dummy.matrix);
        trimInst?.setMatrixAt(idx, dummy.matrix);
      });
      if (paintInst.instanceColor) paintInst.instanceColor.needsUpdate = true;
      finalizeInstancedMesh(paintInst, true, 16);
      group.add(paintInst);
      if (glassInst) {
        finalizeInstancedMesh(glassInst, true, 16);
        group.add(glassInst);
      }
      if (trimInst) {
        finalizeInstancedMesh(trimInst, true, 16);
        group.add(trimInst);
      }
    } else {
      const bodyGeom = new THREE.BoxGeometry(1.74, 0.72, 4.1);
      const cabinGeom = new THREE.BoxGeometry(1.5, 0.56, 2.05);
      const bodyInst = new THREE.InstancedMesh(bodyGeom, sharedMaterials.parkedCarBody, parkedCars.length);
      const cabinInst = new THREE.InstancedMesh(cabinGeom, sharedMaterials.parkedCarGlass, parkedCars.length);
      bodyInst.castShadow = true;
      cabinInst.castShadow = true;
      bodyInst.name = 'chunk-parked-car-bodies';
      cabinInst.name = 'chunk-parked-car-cabins';
      bodyInst.userData.nearDetail = true;
      cabinInst.userData.nearDetail = true;

      const col = new THREE.Color();
      parkedCars.forEach((c, idx) => {
        dummy.position.set(c.x, 0.41, c.z);
        dummy.rotation.set(0, c.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bodyInst.setMatrixAt(idx, dummy.matrix);
        col.setHex(c.color);
        bodyInst.setColorAt(idx, col);

        dummy.position.set(c.x, 0.96, c.z);
        dummy.updateMatrix();
        cabinInst.setMatrixAt(idx, dummy.matrix);
      });
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      finalizeInstancedMesh(bodyInst, true, 16);
      finalizeInstancedMesh(cabinInst, true, 16);
      group.add(bodyInst, cabinInst);
    }
  }

  if (pedSignals.length > 0) {
    const post = new THREE.CylinderGeometry(0.045, 0.055, 2.6, 6);
    post.translate(0, 1.3, 0);
    const boxHead = new THREE.BoxGeometry(0.22, 0.45, 0.16);
    boxHead.translate(0, 2.35, 0);
    const mergedSig = mergeGeometries([post, boxHead], false) ?? post;
    post.dispose();
    boxHead.dispose();

    const sigInst = new THREE.InstancedMesh(mergedSig, sharedMaterials.catenaryPole, pedSignals.length);
    const lensGeom = new THREE.BoxGeometry(0.14, 0.14, 0.18);
    const lensInst = new THREE.InstancedMesh(lensGeom, sharedMaterials.pedSignalGreen, pedSignals.length);
    sigInst.castShadow = true;
    sigInst.name = 'chunk-ped-signal-posts';
    lensInst.name = 'chunk-ped-signal-lenses';
    sigInst.userData.nearDetail = true;
    lensInst.userData.nearDetail = true;

    pedSignals.forEach((ps, idx) => {
      dummy.position.set(ps.x, 0, ps.z);
      dummy.rotation.set(0, ps.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sigInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(ps.x, 2.28, ps.z);
      dummy.updateMatrix();
      lensInst.setMatrixAt(idx, dummy.matrix);
    });
    finalizeInstancedMesh(sigInst, true, 16);
    finalizeInstancedMesh(lensInst, true, 16);
    group.add(sigInst, lensInst);
  }
}

export function buildChunkGroup(
  key: string,
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[] = chunk.tracks,
  allRoads: readonly OsmRoad[] = chunk.roads,
  treesEnabled = true,
  allPlatforms: readonly PlacedPlatform[] = [],
  landmarkFootprints: readonly OrientedRect2D[] = []
): THREE.Group {
  const group = new THREE.Group();
  group.name = `chunk-${key}`;
  const centerX = (chunk.cx + 0.5) * chunk.chunkSize;
  const centerZ = (chunk.cz + 0.5) * chunk.chunkSize;
  group.userData.chunkCenter = { x: centerX, z: centerZ };
  group.userData.chunkSize = chunk.chunkSize;

  const localPlatforms = buildStopMeshes(chunk, allTracks, group);
  const nearPlatforms =
    allPlatforms.length > 0
      ? allPlatforms.filter(
          (p) =>
            Math.abs(p.x - centerX) <= chunk.chunkSize &&
            Math.abs(p.z - centerZ) <= chunk.chunkSize
        )
      : localPlatforms;

  buildRoadMesh(chunk, allTracks, allRoads, nearPlatforms, group);
  buildTrackMeshes(chunk, allTracks, allRoads, group);
  buildCatenaryMeshes(chunk, allTracks, allRoads, nearPlatforms, group);
  buildStreetLampMeshes(chunk, allTracks, allRoads, nearPlatforms, group);
  buildBuildingsMesh(chunk, allTracks, allRoads, nearPlatforms, landmarkFootprints, group);
  buildTreeMeshes(chunk, allTracks, allRoads, nearPlatforms, landmarkFootprints, group, treesEnabled);
  buildStreetDetailsMeshes(chunk, allTracks, allRoads, nearPlatforms, group);
  return group;
}

export function disposeChunkGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.InstancedMesh ||
      obj instanceof THREE.LineSegments
    ) {
      if (!obj.geometry.userData?.sharedGeometry) {
        obj.geometry.dispose();
      }
    }
  });
}
