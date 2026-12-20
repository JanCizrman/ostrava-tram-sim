import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { worldToChunkCoords } from '../world/chunkManager.ts';
import {
  isBuildingPolygonClearOfCorridors,
  type OrientedRect2D,
} from '../world/corridorClearance.ts';
import type { OsmBuilding, OsmChunk, OsmRoad, OsmTrack } from '../world/osmTypes.ts';
import {
  computeStopPlatforms,
  createIncrementalCatenaryPolesState,
  distancePointToSegment2D,
  getRoadHalfWidth,
  isPoleClearOfPlatforms,
  isVehicleRoad,
  stepCatenaryPoles,
  type IncrementalCatenaryPolesState,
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
import type { IncrementalBuildJob, IncrementalDisposeJob } from '../core/chunkScheduler.ts';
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

interface BoundedRoad {
  readonly road: OsmRoad;
  readonly halfWidth: number;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

interface BoundedTrack {
  readonly track: OsmTrack;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

interface BoundedBuilding {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

function buildBoundedRoads(roads: readonly OsmRoad[]): BoundedRoad[] {
  const out: BoundedRoad[] = [];
  for (let i = 0; i < roads.length; i++) {
    const road = roads[i];
    const pts = road.points;
    if (pts.length < 2) continue;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let j = 0; j < pts.length; j++) {
      const x = pts[j][0];
      const z = pts[j][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    out.push({ road, halfWidth: getRoadHalfWidth(road.highway), minX, maxX, minZ, maxZ });
  }
  return out;
}

function buildBoundedTracks(tracks: readonly OsmTrack[]): BoundedTrack[] {
  const out: BoundedTrack[] = [];
  for (let i = 0; i < tracks.length; i++) {
    const track = tracks[i];
    const pts = track.points;
    if (pts.length < 2) continue;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let j = 0; j < pts.length; j++) {
      const x = pts[j][0];
      const z = pts[j][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    out.push({ track, minX, maxX, minZ, maxZ });
  }
  return out;
}

function buildBoundedBuildings(buildings: readonly OsmBuilding[]): BoundedBuilding[] {
  const out: BoundedBuilding[] = [];
  for (let i = 0; i < buildings.length; i++) {
    const pts = buildings[i].points;
    if (pts.length < 3) continue;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let j = 0; j < pts.length; j++) {
      const x = pts[j][0];
      const z = pts[j][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    out.push({ minX, maxX, minZ, maxZ });
  }
  return out;
}

function isPointOnBoundedVehicleRoad(
  x: number,
  z: number,
  roads: readonly BoundedRoad[],
  extraMargin = 0.9,
  excludeRoadId?: number
): boolean {
  for (let rIdx = 0; rIdx < roads.length; rIdx++) {
    const br = roads[rIdx];
    const r = br.road;
    if (excludeRoadId !== undefined && r.id === excludeRoadId) continue;
    const maxDist = br.halfWidth + extraMargin;
    if (x < br.minX - maxDist || x > br.maxX + maxDist || z < br.minZ - maxDist || z > br.maxZ + maxDist) {
      continue;
    }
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

function isTransverseBoundedRoadCrossing(
  x: number,
  z: number,
  trackDirX: number,
  trackDirZ: number,
  roads: readonly BoundedRoad[],
  extraHalfMargin = 0.25
): boolean {
  const tLen = Math.hypot(trackDirX, trackDirZ);
  if (tLen < 1e-6) return false;
  const tx = trackDirX / tLen;
  const tz = trackDirZ / tLen;

  for (let rIdx = 0; rIdx < roads.length; rIdx++) {
    const br = roads[rIdx];
    const maxDist = br.halfWidth + extraHalfMargin;
    if (x < br.minX - maxDist || x > br.maxX + maxDist || z < br.minZ - maxDist || z > br.maxZ + maxDist) {
      continue;
    }
    const pts = br.road.points;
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

function minDistancePointToBoundedTracks(
  x: number,
  z: number,
  tracks: readonly BoundedTrack[],
  earlyExitThreshold = -1
): number {
  let minD = Infinity;
  for (let tIdx = 0; tIdx < tracks.length; tIdx++) {
    const bt = tracks[tIdx];
    const bound = earlyExitThreshold >= 0 ? earlyExitThreshold : minD;
    if (x < bt.minX - bound || x > bt.maxX + bound || z < bt.minZ - bound || z > bt.maxZ + bound) {
      continue;
    }
    const pts = bt.track.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < x - bound ||
        Math.min(ax, bx) > x + bound ||
        Math.max(az, bz) < z - bound ||
        Math.min(az, bz) > z + bound
      ) {
        continue;
      }
      const d = distancePointToSegment2D(x, z, ax, az, bx, bz);
      if (d < minD) {
        minD = d;
        if (earlyExitThreshold >= 0 && minD < earlyExitThreshold) return minD;
      }
    }
  }
  return minD;
}

function minBoundedRoadClearance(
  x: number,
  z: number,
  roads: readonly BoundedRoad[],
  earlyExitThreshold = -Infinity
): number {
  let minClear = Infinity;
  for (let rIdx = 0; rIdx < roads.length; rIdx++) {
    const br = roads[rIdx];
    const maxCheck = br.halfWidth + Math.max(0, earlyExitThreshold >= 0 ? earlyExitThreshold : 64);
    if (x < br.minX - maxCheck || x > br.maxX + maxCheck || z < br.minZ - maxCheck || z > br.maxZ + maxCheck) {
      continue;
    }
    const pts = br.road.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (
        Math.max(ax, bx) < x - maxCheck ||
        Math.min(ax, bx) > x + maxCheck ||
        Math.max(az, bz) < z - maxCheck ||
        Math.min(az, bz) > z + maxCheck
      ) {
        continue;
      }
      const clear = distancePointToSegment2D(x, z, ax, az, bx, bz) - br.halfWidth;
      if (clear < minClear) {
        minClear = clear;
        if (minClear < earlyExitThreshold) return minClear;
      }
    }
  }
  return minClear;
}

function isInsideAnyBoundedBuilding(
  x: number,
  z: number,
  buildings: readonly BoundedBuilding[],
  margin = 1.5
): boolean {
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    if (x >= b.minX - margin && x <= b.maxX + margin && z >= b.minZ - margin && z <= b.maxZ + margin) {
      return true;
    }
  }
  return false;
}

interface SharedPropGeometries {
  readonly stopPlatform: THREE.BufferGeometry;
  readonly stopEdge: THREE.BufferGeometry;
  readonly stopRoof: THREE.BufferGeometry;
  readonly stopGlass: THREE.BufferGeometry;
  readonly stopShelterPost: THREE.BufferGeometry;
  readonly stopTotemPost: THREE.BufferGeometry;
  readonly stopTotemSign: THREE.BufferGeometry;
  readonly stopTotemTimetable: THREE.BufferGeometry;
  readonly stopRailing: THREE.BufferGeometry;
  readonly stopBench: THREE.BufferGeometry;
  readonly stopBin: THREE.BufferGeometry;
  readonly sleeper: THREE.BufferGeometry;
  readonly catenaryMast: THREE.BufferGeometry;
  readonly catenaryArm: THREE.BufferGeometry;
  readonly catenaryStrut: THREE.BufferGeometry;
  readonly lampPoleArm: THREE.BufferGeometry;
  readonly lampBulb: THREE.BufferGeometry;
  readonly lampPool: THREE.BufferGeometry;
  readonly pedSignalPost: THREE.BufferGeometry;
  readonly pedSignalLens: THREE.BufferGeometry;
}

let sharedPropGeometries: SharedPropGeometries | null = null;

function markShared<T extends THREE.BufferGeometry>(geom: T): T {
  geom.userData.sharedGeometry = true;
  return geom;
}

function getSharedPropGeometries(): SharedPropGeometries {
  if (!sharedPropGeometries) {
    const railBar = new THREE.BoxGeometry(0.05, 0.06, 1);
    railBar.translate(0, 0.92, 0);
    const railPostA = new THREE.BoxGeometry(0.05, 0.95, 0.05);
    railPostA.translate(0, 0.475, -0.45);
    const railPostB = new THREE.BoxGeometry(0.05, 0.95, 0.05);
    railPostB.translate(0, 0.475, 0.45);
    const stopRailing = mergeGeometries([railBar, railPostA, railPostB], false) ?? railBar.clone();
    railBar.dispose();
    railPostA.dispose();
    railPostB.dispose();

    const benchSeat = new THREE.BoxGeometry(0.42, 0.07, 1.55);
    benchSeat.translate(0, 0.44, 0);
    const benchLegA = new THREE.BoxGeometry(0.38, 0.44, 0.08);
    benchLegA.translate(0, 0.22, -0.62);
    const benchLegB = new THREE.BoxGeometry(0.38, 0.44, 0.08);
    benchLegB.translate(0, 0.22, 0.62);
    const stopBench = mergeGeometries([benchSeat, benchLegA, benchLegB], false) ?? benchSeat.clone();
    benchSeat.dispose();
    benchLegA.dispose();
    benchLegB.dispose();

    const lampMast = new THREE.CylinderGeometry(0.055, 0.085, 6.2, 6);
    lampMast.translate(0, 3.0, 0);
    const lampArm = new THREE.BoxGeometry(0.07, 0.07, 1.35);
    lampArm.translate(0, 6.08, 0.55);
    const lampPoleArm = mergeGeometries([lampMast, lampArm], false) ?? lampMast.clone();
    lampMast.dispose();
    lampArm.dispose();

    const lampPool = new THREE.PlaneGeometry(11.5, 11.5);
    lampPool.rotateX(-Math.PI * 0.5);

    const sigPost = new THREE.CylinderGeometry(0.045, 0.055, 2.6, 6);
    sigPost.translate(0, 1.3, 0);
    const sigBox = new THREE.BoxGeometry(0.22, 0.45, 0.16);
    sigBox.translate(0, 2.35, 0);
    const pedSignalPost = mergeGeometries([sigPost, sigBox], false) ?? sigPost.clone();
    sigPost.dispose();
    sigBox.dispose();

    sharedPropGeometries = {
      stopPlatform: markShared(new THREE.BoxGeometry(1, 0.3, 1)),
      stopEdge: markShared(new THREE.BoxGeometry(0.14, 0.02, 1)),
      stopRoof: markShared(new THREE.BoxGeometry(1.25, 0.1, 4.2)),
      stopGlass: markShared(new THREE.BoxGeometry(0.07, 2.25, 4.0)),
      stopShelterPost: markShared(new THREE.BoxGeometry(0.08, 2.5, 0.08)),
      stopTotemPost: markShared(new THREE.BoxGeometry(0.14, 2.95, 0.14)),
      stopTotemSign: markShared(new THREE.BoxGeometry(0.14, 0.62, 0.52)),
      stopTotemTimetable: markShared(new THREE.BoxGeometry(0.15, 0.48, 0.34)),
      stopRailing: markShared(stopRailing),
      stopBench: markShared(stopBench),
      stopBin: markShared(new THREE.CylinderGeometry(0.18, 0.16, 0.68, 8)),
      sleeper: markShared(new THREE.BoxGeometry(2.05, 0.036, 0.22)),
      catenaryMast: markShared(new THREE.CylinderGeometry(0.085, 0.11, 5.7, 8)),
      catenaryArm: markShared(new THREE.BoxGeometry(1, 0.06, 0.06)),
      catenaryStrut: markShared(new THREE.BoxGeometry(1, 0.04, 0.04)),
      lampPoleArm: markShared(lampPoleArm),
      lampBulb: markShared(new THREE.BoxGeometry(0.24, 0.1, 0.45)),
      lampPool: markShared(lampPool),
      pedSignalPost: markShared(pedSignalPost),
      pedSignalLens: markShared(new THREE.BoxGeometry(0.14, 0.14, 0.18)),
    };
  }
  return sharedPropGeometries;
}

function defaultChunkBuildNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function isPastDeadline(deadlineMs: number | undefined, now: () => number): boolean {
  return deadlineMs !== undefined && Number.isFinite(deadlineMs) && now() >= deadlineMs;
}

function getMinDistanceToPrimaryBoundedTrack(
  x: number,
  z: number,
  currentTrackId: number,
  tracks: readonly BoundedTrack[],
  searchRadius = 1.7
): number {
  let minD = Infinity;
  for (let tIdx = 0; tIdx < tracks.length; tIdx++) {
    const bt = tracks[tIdx];
    const other = bt.track;
    if (other.id === currentTrackId || other.id > currentTrackId) {
      continue;
    }
    if (
      x < bt.minX - searchRadius ||
      x > bt.maxX + searchRadius ||
      z < bt.minZ - searchRadius ||
      z > bt.maxZ + searchRadius
    ) {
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


interface IncrementalBuildingsState {
  readonly chunk: OsmChunk;
  readonly allTracks: readonly OsmTrack[];
  readonly allRoads: readonly OsmRoad[];
  readonly platforms: readonly PlacedPlatform[];
  readonly landmarkFootprints: readonly OrientedRect2D[];
  readonly sortedBuildings: readonly OsmBuilding[];
  readonly wallBuffers: Record<BuildingFacadeStyle, BuildingStyleBuffers>;
  readonly roofBuf: BuildingStyleBuffers;
  readonly acceptedFootprints: {
    cx: number;
    cz: number;
    area: number;
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    inset: number;
  }[];
  nextIndex: number;
}

function prepareBuildingsState(
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  platforms: readonly PlacedPlatform[],
  landmarkFootprints: readonly OrientedRect2D[]
): IncrementalBuildingsState {
  // Process taller buildings first so exact duplicate OSM footprints keep the taller structure
  const sortedBuildings = [...chunk.buildings].sort((a, b) => b.heightMeters - a.heightMeters);
  return {
    chunk,
    allTracks,
    allRoads,
    platforms,
    landmarkFootprints,
    sortedBuildings,
    wallBuffers: {
      historic: createBuildingStyleBuffers(),
      panelak: createBuildingStyleBuffers(),
      modern: createBuildingStyleBuffers(),
      industrial: createBuildingStyleBuffers(),
    },
    roofBuf: createBuildingStyleBuffers(),
    acceptedFootprints: [],
    nextIndex: 0,
  };
}

function stepBuildingsBatch(
  state: IncrementalBuildingsState,
  batchSize = 24,
  deadlineMs?: number,
  now: () => number = defaultChunkBuildNow
): boolean {
  const {
    chunk,
    allTracks,
    allRoads,
    platforms,
    landmarkFootprints,
    sortedBuildings,
    wallBuffers,
    roofBuf,
    acceptedFootprints,
  } = state;

  const endIndex = Math.min(sortedBuildings.length, state.nextIndex + Math.max(1, batchSize));
  let processed = 0;
  for (let bIdx = state.nextIndex; bIdx < endIndex; bIdx++) {
    state.nextIndex = bIdx + 1;
    processed++;
    const b = sortedBuildings[bIdx];
    if (b.points.length < 3) {
      if (processed >= 1 && isPastDeadline(deadlineMs, now)) break;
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
      if (processed >= 1 && isPastDeadline(deadlineMs, now)) break;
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
      if (processed >= 1 && isPastDeadline(deadlineMs, now)) break;
      continue;
    }

    if (!isBuildingPolygonClearOfCorridors(rawRing, allTracks, allRoads, platforms, landmarkFootprints)) {
      if (processed >= 1 && isPastDeadline(deadlineMs, now)) break;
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
      if (processed >= 1 && isPastDeadline(deadlineMs, now)) break;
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
      if (processed >= 1 && isPastDeadline(deadlineMs, now)) break;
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

    if (isPastDeadline(deadlineMs, now)) {
      break;
    }
  }

  return state.nextIndex >= sortedBuildings.length;
}

const BUILDING_FINALIZE_STYLES: readonly BuildingFacadeStyle[] = [
  'historic',
  'panelak',
  'modern',
  'industrial',
];

function finalizeSingleBuildingGroup(
  state: IncrementalBuildingsState,
  groupIdx: number,
  group: THREE.Group
): void {
  const { wallBuffers, roofBuf } = state;
  if (groupIdx < 4) {
    const style = BUILDING_FINALIZE_STYLES[groupIdx];
    const buf = wallBuffers[style];
    if (buf.pos.length === 0) return;
    const styleMaterialMap: Record<BuildingFacadeStyle, THREE.Material> = {
      historic: sharedMaterials.buildingWalls,
      panelak: sharedMaterials.buildingPanelak,
      modern: sharedMaterials.buildingModern,
      industrial: sharedMaterials.buildingIndustrial,
    };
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
    // Free source arrays early to reduce peak memory
    buf.pos.length = 0;
    buf.norm.length = 0;
    buf.col.length = 0;
    buf.uv.length = 0;
    buf.meta.length = 0;
  } else if (groupIdx === 4 && roofBuf.pos.length > 0) {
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
    roofBuf.pos.length = 0;
    roofBuf.norm.length = 0;
    roofBuf.col.length = 0;
    roofBuf.uv.length = 0;
    roofBuf.meta.length = 0;
  }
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

interface SharedVegetationGeometries {
  readonly broadleafTrunk: THREE.BufferGeometry;
  readonly broadleafCrown: THREE.BufferGeometry;
  readonly columnarTrunk: THREE.BufferGeometry;
  readonly columnarCrown: THREE.BufferGeometry;
  readonly shrub: THREE.BufferGeometry;
}

let sharedVegetationGeometries: SharedVegetationGeometries | null = null;

function getSharedVegetationGeometries(): SharedVegetationGeometries {
  if (!sharedVegetationGeometries) {
    const broadleafTrunk = createTreeTrunkGeometry('broadleaf');
    const broadleafCrown = createTreeCrownGeometry('broadleaf');
    const columnarTrunk = createTreeTrunkGeometry('columnar');
    const columnarCrown = createTreeCrownGeometry('columnar');
    const shrub = createShrubGeometry();
    broadleafTrunk.userData.sharedGeometry = true;
    broadleafCrown.userData.sharedGeometry = true;
    columnarTrunk.userData.sharedGeometry = true;
    columnarCrown.userData.sharedGeometry = true;
    shrub.userData.sharedGeometry = true;
    sharedVegetationGeometries = {
      broadleafTrunk,
      broadleafCrown,
      columnarTrunk,
      columnarCrown,
      shrub,
    };
  }
  return sharedVegetationGeometries;
}


export interface IncrementalChunkBuildParams {
  readonly key: string;
  readonly chunk: OsmChunk;
  readonly getLocalTracks?: () => readonly OsmTrack[];
  readonly getLocalRoads?: () => readonly OsmRoad[];
  readonly allTracks?: readonly OsmTrack[];
  readonly allRoads?: readonly OsmRoad[];
  readonly treesEnabled?: boolean;
  readonly allPlatforms?: readonly PlacedPlatform[];
  readonly landmarkFootprints?: readonly OrientedRect2D[];
  readonly buildingBatchSize?: number;
  readonly now?: () => number;
}

export interface ChunkPrewarmMaterialSpec {
  readonly material: THREE.Material;
  readonly instanced: boolean;
  readonly needsBuildingMeta?: boolean;
}

function isGeometryShared(geometry: THREE.BufferGeometry | null | undefined): boolean {
  return Boolean(geometry?.userData?.sharedGeometry);
}

type BuildPhase =
  | 'setup'
  | 'stops'
  | 'roads_scan'
  | 'roads_finalize'
  | 'tracks_scan'
  | 'tracks_finalize'
  | 'catenary_wires'
  | 'catenary_poles'
  | 'street_lamps'
  | 'buildings_prepare'
  | 'buildings_step'
  | 'buildings_finalize'
  | 'trees_alley'
  | 'trees_grid'
  | 'trees_finalize'
  | 'street_details_scan'
  | 'street_details_finalize'
  | 'done';

/**
 * Creates a fine-grained micro-batched build job for a single 512m chunk.
 * Every heavy loop (roads/sidewalks, tracks/crossings/sleepers, catenary wires & poles,
 * street lamps, buildings, building geometry finalization, trees/shrubs, and parked cars)
 * checks the caller's `deadlineMs` continuously and yields cleanly with saved indices so
 * no single frame step can spike past the per-frame budget (~2.5-3.0 ms).
 *
 * If cancelled mid-build, only local non-shared geometries are disposed.
 */
export function createIncrementalChunkBuildJob(
  params: IncrementalChunkBuildParams
): IncrementalBuildJob<THREE.Group> {
  const {
    key,
    chunk,
    treesEnabled = true,
    allPlatforms = [],
    landmarkFootprints = [],
    buildingBatchSize = 24,
    now = defaultChunkBuildNow,
  } = params;

  const centerX = (chunk.cx + 0.5) * chunk.chunkSize;
  const centerZ = (chunk.cz + 0.5) * chunk.chunkSize;

  const group = new THREE.Group();
  group.name = `chunk-${key}`;
  group.userData.chunkCenter = { x: centerX, z: centerZ };
  group.userData.chunkSize = chunk.chunkSize;

  let phase: BuildPhase = 'setup';
  let cancelled = false;

  // Shared context initialized in 'setup'
  let localTracks: readonly OsmTrack[] = chunk.tracks;
  let localRoads: readonly OsmRoad[] = chunk.roads;
  let boundedVehicleRoads: BoundedRoad[] = [];
  let boundedAllRoads: BoundedRoad[] = [];
  let boundedAllTracks: BoundedTrack[] = [];
  let boundedBuildings: BoundedBuilding[] = [];
  let nearPlatforms: readonly PlacedPlatform[] = [];

  // Shared scratch objects (no per-step heap churn)
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const strutEuler = new THREE.Euler();

  // --- Roads state ---
  let roadsToProcess: OsmRoad[] = [];
  let knownGlobalRoadIds: Set<number> = new Set();
  let roadIdx = 0;
  let roadOwnedRuns: (readonly (readonly [number, number])[])[] | null = null;
  let roadRunIdx = 0;
  let roadAsphaltEmitted = false;
  let roadSegIdx = 0;
  let roadSideIdx = 0; // 0 => -1, 1 => +1
  let roadStepIdx = 0;
  let roadFinalizeIdx = 0;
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

  // --- Tracks state ---
  let dedupTracks: OsmTrack[] = [];
  let boundedDedupTracks: BoundedTrack[] = [];
  let trackIdx = 0;
  let trackOwnedRuns: (readonly (readonly [number, number])[])[] | null = null;
  let trackRunIdx = 0;
  let trackFinalizeIdx = 0;
  let sleeperInst: THREE.InstancedMesh | null = null;
  let sleeperCursor = 0;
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

  // --- Catenary state ---
  const chunkMinX = chunk.cx * chunk.chunkSize - 25;
  const chunkMaxX = (chunk.cx + 1) * chunk.chunkSize + 25;
  const chunkMinZ = chunk.cz * chunk.chunkSize - 25;
  const chunkMaxZ = (chunk.cz + 1) * chunk.chunkSize + 25;
  const wirePos: number[] = [];
  const wireNorm: number[] = [];
  const poleTracks: OsmTrack[] = [];
  let wireTrackIdx = 0;
  let poleState: IncrementalCatenaryPolesState | null = null;

  // --- Street lamps state ---
  const majorHighways = new Set(['primary', 'secondary', 'tertiary']);
  const lamps: { x: number; z: number; angle: number }[] = [];
  let lampRoadIdx = 0;

  // --- Buildings state ---
  let buildingsState: IncrementalBuildingsState | null = null;
  let buildingFinalizeIdx = 0;

  // --- Trees state ---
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
  let alleyRoadIdx = 0;
  let gridGx = 16;
  let treeFinalizeIdx = 0;

  // --- Street details state ---
  const parkedCars: { x: number; z: number; yaw: number; color: number }[] = [];
  const parkedPalette = [0xe2e8f0, 0x334155, 0x1e3a8a, 0x991b1b, 0x0f766e, 0xca8a04];
  const pedSignals: { x: number; z: number; yaw: number }[] = [];
  let detailRoadIdx = 0;

  const isSidewalkPointBlocked = (px: number, pz: number, sourceRoadId: number): boolean => {
    if (isPointOnBoundedVehicleRoad(px, pz, boundedVehicleRoads, 0.45, sourceRoadId)) {
      return true;
    }
    if (minDistancePointToBoundedTracks(px, pz, boundedAllTracks, 2.6) < 2.6) {
      return true;
    }
    if (!isPoleClearOfPlatforms(px, pz, nearPlatforms, 0.5, 0.5)) {
      return true;
    }
    return false;
  };

  const canPlaceVegetation = (
    px: number,
    pz: number,
    minTrackDist: number,
    minRoadDist: number,
    buildingMargin: number,
    minTreeSpacing: number
  ): boolean => {
    if (!pointBelongsToChunk(px, pz, chunk)) return false;
    if (minDistancePointToBoundedTracks(px, pz, boundedAllTracks, minTrackDist) < minTrackDist) {
      return false;
    }
    if (minBoundedRoadClearance(px, pz, boundedAllRoads, minRoadDist) < minRoadDist) {
      return false;
    }
    if (!isPoleClearOfPlatforms(px, pz, nearPlatforms, 1.8, 2.2)) return false;
    if (isInsideAnyBoundedBuilding(px, pz, boundedBuildings, buildingMargin)) return false;
    if (isNearAnyLandmark(px, pz, landmarkFootprints, 2.5)) return false;
    if (minTreeSpacing > 0) {
      const minSq = minTreeSpacing * minTreeSpacing;
      for (let i = 0; i < trees.length; i++) {
        const dx = trees[i].x - px;
        const dz = trees[i].z - pz;
        if (dx * dx + dz * dz < minSq) return false;
      }
    }
    return true;
  };

  const emitRoadLayer = (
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
      if (midDetail) mesh.userData.midDetail = true;
      mesh.name = name;
      group.add(mesh);
    }
    pos.length = 0;
    norm.length = 0;
    if (uvs) uvs.length = 0;
  };

  const emitStops = (): void => {
    const ownedStops = chunk.stops.filter((s) => pointBelongsToChunk(s.x, s.z, chunk));
    const platforms = computeStopPlatforms(ownedStops, localTracks);
    nearPlatforms =
      allPlatforms.length > 0
        ? allPlatforms.filter(
            (p) =>
              Math.abs(p.x - centerX) <= chunk.chunkSize &&
              Math.abs(p.z - centerZ) <= chunk.chunkSize
          )
        : platforms;
    if (platforms.length === 0) return;

    const props = getSharedPropGeometries();
    const n = platforms.length;
    const platInst = new THREE.InstancedMesh(props.stopPlatform, sharedMaterials.platform, n);
    platInst.receiveShadow = true;
    platInst.name = 'chunk-stop-platforms';
    const edgeInst = new THREE.InstancedMesh(props.stopEdge, sharedMaterials.platformEdge, n);
    edgeInst.receiveShadow = true;
    edgeInst.name = 'chunk-stop-edges';
    const roofInst = new THREE.InstancedMesh(props.stopRoof, sharedMaterials.shelterAccent, n);
    roofInst.castShadow = true;
    roofInst.receiveShadow = true;
    roofInst.name = 'chunk-stop-shelter-roofs';
    const glassInst = new THREE.InstancedMesh(props.stopGlass, sharedMaterials.shelterGlass, n);
    glassInst.name = 'chunk-stop-shelter-glass';
    const shelterPostInst = new THREE.InstancedMesh(props.stopShelterPost, sharedMaterials.catenaryPole, n * 2);
    shelterPostInst.castShadow = true;
    shelterPostInst.name = 'chunk-stop-shelter-posts';
    shelterPostInst.userData.nearDetail = true;
    const totemPostInst = new THREE.InstancedMesh(props.stopTotemPost, sharedMaterials.shelterAccent, n);
    totemPostInst.castShadow = true;
    totemPostInst.name = 'chunk-stop-totem-posts';
    const totemSignInst = new THREE.InstancedMesh(props.stopTotemSign, sharedMaterials.totemSign, n);
    totemSignInst.castShadow = true;
    totemSignInst.name = 'chunk-stop-totem-signs';
    const totemTimetableInst = new THREE.InstancedMesh(props.stopTotemTimetable, sharedMaterials.totemTimetable, n);
    totemTimetableInst.name = 'chunk-stop-totem-timetables';
    totemTimetableInst.userData.nearDetail = true;
    const railingInst = new THREE.InstancedMesh(props.stopRailing, sharedMaterials.furnitureMetal, n);
    railingInst.castShadow = true;
    railingInst.name = 'chunk-stop-railings';
    railingInst.userData.nearDetail = true;
    const benchInst = new THREE.InstancedMesh(props.stopBench, sharedMaterials.furnitureWood, n);
    benchInst.castShadow = true;
    benchInst.name = 'chunk-stop-benches';
    benchInst.userData.nearDetail = true;
    const binInst = new THREE.InstancedMesh(props.stopBin, sharedMaterials.furnitureMetal, n);
    binInst.castShadow = true;
    binInst.name = 'chunk-stop-bins';
    binInst.userData.nearDetail = true;

    const parentMat = new THREE.Matrix4();
    const localMat = new THREE.Matrix4();
    const prodMat = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const idQuat = new THREE.Quaternion();
    const unitScale = new THREE.Vector3(1, 1, 1);
    const varScale = new THREE.Vector3();
    const euler = new THREE.Euler();

    for (let i = 0; i < n; i++) {
      const p = platforms[i];
      euler.set(0, p.angle, 0);
      quat.setFromEuler(euler);
      pos.set(p.x, 0, p.z);
      parentMat.compose(pos, quat, unitScale);

      const writePart = (
        inst: THREE.InstancedMesh,
        idx: number,
        lx: number,
        ly: number,
        lz: number,
        sx = 1,
        sy = 1,
        sz = 1
      ) => {
        pos.set(lx, ly, lz);
        varScale.set(sx, sy, sz);
        localMat.compose(pos, idQuat, varScale);
        prodMat.copy(parentMat).multiply(localMat);
        inst.setMatrixAt(idx, prodMat);
      };

      writePart(platInst, i, 0, Y_PLATFORM_TOP - 0.15, 0, p.width, 1, p.length);
      writePart(edgeInst, i, -p.width * 0.5 + 0.16, Y_PLATFORM_TOP + 0.006, 0, 1, 1, Math.max(1, p.length - 0.2));
      writePart(roofInst, i, 0.18, 2.55, 0);
      writePart(glassInst, i, 0.72, 1.4, 0);
      writePart(shelterPostInst, i * 2, 0.72, 1.35, -1.9);
      writePart(shelterPostInst, i * 2 + 1, 0.72, 1.35, 1.9);
      const totemZ = Math.max(2.5, p.length * 0.5 - 0.85);
      writePart(totemPostInst, i, 0.45, 1.48, totemZ);
      writePart(totemSignInst, i, 0.45, 2.65, totemZ);
      writePart(totemTimetableInst, i, 0.45, 1.45, totemZ);
      writePart(railingInst, i, p.width * 0.5 - 0.1, Y_PLATFORM_TOP, 0, 1, 1, Math.max(3, p.length - 1.4));
      writePart(benchInst, i, 0.42, Y_PLATFORM_TOP, 0);
      writePart(binInst, i, 0.48, Y_PLATFORM_TOP + 0.34, Math.max(1.8, totemZ - 0.8));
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
  };

  return {
    key,
    centerX,
    centerZ,
    step(deadlineMs?: number): boolean {
      if (cancelled) {
        return true;
      }

      const deadlineReached = (): boolean => isPastDeadline(deadlineMs, now);

      switch (phase) {
        case 'setup': {
          localTracks = params.getLocalTracks
            ? params.getLocalTracks()
            : (params.allTracks ?? chunk.tracks);
          localRoads = params.getLocalRoads
            ? params.getLocalRoads()
            : (params.allRoads ?? chunk.roads);
          boundedAllTracks = buildBoundedTracks(localTracks);
          boundedAllRoads = buildBoundedRoads(localRoads);
          boundedVehicleRoads = boundedAllRoads.filter((br) => isVehicleRoad(br.road));
          boundedBuildings = buildBoundedBuildings(chunk.buildings);

          roadsToProcess = deduplicateRoads(chunk.roads, localRoads);
          knownGlobalRoadIds = new Set(localRoads.map((r) => r.id));
          dedupTracks = deduplicateTracks(chunk.tracks, localTracks);
          boundedDedupTracks = buildBoundedTracks(dedupTracks);

          phase = 'stops';
          return false;
        }

        case 'stops': {
          emitStops();
          phase = roadsToProcess.length > 0 ? 'roads_scan' : dedupTracks.length > 0 ? 'tracks_scan' : 'buildings_prepare';
          return false;
        }

        case 'roads_scan': {
          let didWork = false;
          while (roadIdx < roadsToProcess.length) {
            const road = roadsToProcess[roadIdx];
            const halfWidth = getRoadHalfWidth(road.highway);
            if (!roadOwnedRuns) {
              roadOwnedRuns = knownGlobalRoadIds.has(road.id)
                ? extractOwnedPolylines(road.points, chunk)
                : road.points.length >= 2
                  ? [road.points]
                  : [];
              roadRunIdx = 0;
              roadAsphaltEmitted = false;
              roadSegIdx = 0;
              roadSideIdx = 0;
              roadStepIdx = 0;
            }
            const asphaltTopY = Y_ROAD_ASPHALT + computeLayerMicroOffset(road.id ?? roadIdx, 5);

            if (roadOwnedRuns.length > 0) {
              if (road.highway === 'pedestrian') {
                while (roadRunIdx < roadOwnedRuns.length) {
                  appendBoxRibbon(
                    pedestrianPos,
                    pedestrianNorm,
                    {
                      points: roadOwnedRuns[roadRunIdx],
                      halfWidth,
                      bottomY: 0.0,
                      topY: Y_SIDEWALK,
                      includeSides: false,
                      uvScaleU: 0.45,
                      uvScaleV: 0.45,
                    },
                    pedestrianUv
                  );
                  roadRunIdx++;
                  didWork = true;
                  if (deadlineReached()) return false;
                }
                appendSharpBendDiscs(
                  pedestrianPos,
                  pedestrianNorm,
                  road.points,
                  chunk,
                  halfWidth,
                  Y_SIDEWALK,
                  8,
                  pedestrianUv,
                  0.45
                );
              } else {
                const swOffset = halfWidth + 0.675;
                while (roadRunIdx < roadOwnedRuns.length) {
                  const run = roadOwnedRuns[roadRunIdx];
                  if (!roadAsphaltEmitted) {
                    roadAsphaltEmitted = true;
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
                    if (road.highway === 'primary' || road.highway === 'secondary') {
                      appendDashedCenterline(markingPos, markingNorm, run);
                    }
                    didWork = true;
                    if (run.length >= 2 && deadlineReached()) return false;
                  }

                  while (roadSegIdx < run.length - 1) {
                    const [ax, az] = run[roadSegIdx];
                    const [bx, bz] = run[roadSegIdx + 1];
                    const dx = bx - ax;
                    const dz = bz - az;
                    const segLen = Math.hypot(dx, dz);
                    if (segLen >= 0.2) {
                      const nx = -dz / segLen;
                      const nz = dx / segLen;
                      const subSteps = Math.max(1, Math.ceil(segLen / 3.5));

                      while (roadSideIdx < 2) {
                        const side = roadSideIdx === 0 ? -1 : 1;
                        while (roadStepIdx < subSteps) {
                          const t0 = roadStepIdx / subSteps;
                          const t1 = (roadStepIdx + 1) / subSteps;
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
                            !isSidewalkPointBlocked(ox0, oz0, road.id) &&
                            !isSidewalkPointBlocked(omx, omz, road.id) &&
                            !isSidewalkPointBlocked(ox1, oz1, road.id)
                          ) {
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

                          roadStepIdx++;
                          didWork = true;
                          if ((roadStepIdx & 3) === 0 && deadlineReached()) return false;
                        }
                        roadStepIdx = 0;
                        roadSideIdx++;
                      }
                    }
                    roadSideIdx = 0;
                    roadStepIdx = 0;
                    roadSegIdx++;
                    didWork = true;
                    if (deadlineReached()) return false;
                  }

                  roadSegIdx = 0;
                  roadAsphaltEmitted = false;
                  roadRunIdx++;
                }

                appendSharpBendDiscs(
                  asphaltPos,
                  asphaltNorm,
                  road.points,
                  chunk,
                  halfWidth,
                  asphaltTopY,
                  10,
                  asphaltUv,
                  0.14
                );
              }
            }

            roadOwnedRuns = null;
            roadIdx++;
            didWork = true;
            if (didWork && deadlineReached()) return false;
          }

          phase = 'roads_finalize';
          roadFinalizeIdx = 0;
          return false;
        }

        case 'roads_finalize': {
          while (roadFinalizeIdx < 4) {
            if (roadFinalizeIdx === 0) {
              emitRoadLayer(sidewalkPos, sidewalkNorm, sharedMaterials.roadSidewalk, 'chunk-sidewalks', SURFACE_RENDER_ORDER.SIDEWALK, sidewalkUv, true);
            } else if (roadFinalizeIdx === 1) {
              emitRoadLayer(pedestrianPos, pedestrianNorm, sharedMaterials.roadPedestrian, 'chunk-pedestrian', SURFACE_RENDER_ORDER.SIDEWALK, pedestrianUv, true);
            } else if (roadFinalizeIdx === 2) {
              emitRoadLayer(asphaltPos, asphaltNorm, sharedMaterials.roadAsphalt, 'chunk-roads', SURFACE_RENDER_ORDER.ROAD_ASPHALT, asphaltUv, false);
            } else {
              emitRoadLayer(markingPos, markingNorm, sharedMaterials.laneMarking, 'chunk-road-markings', SURFACE_RENDER_ORDER.ROAD_MARKINGS, undefined, true);
            }
            roadFinalizeIdx++;
            if (deadlineReached()) return false;
          }
          phase = dedupTracks.length > 0 ? 'tracks_scan' : 'street_lamps';
          return false;
        }

        case 'tracks_scan': {
          while (trackIdx < dedupTracks.length) {
            const track = dedupTracks[trackIdx];
            if (!trackOwnedRuns) {
              trackOwnedRuns = extractOwnedPolylines(track.points, chunk);
              trackRunIdx = 0;
            }
            const ballastTopY = Y_TRACK_BALLAST + computeSignedBallastOffset(track.id ?? trackIdx);

            while (trackRunIdx < trackOwnedRuns.length) {
              const run = trackOwnedRuns[trackRunIdx];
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
                    isCrossing: isTransverseBoundedRoadCrossing(
                      mx,
                      mz,
                      dx,
                      dz,
                      boundedVehicleRoads,
                      0.5
                    ),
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

              for (let sIdx = 0; sIdx < runSteps.length; sIdx++) {
                const st = runSteps[sIdx];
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
                  const otherDist = getMinDistanceToPrimaryBoundedTrack(
                    st.mx,
                    st.mz,
                    track.id,
                    boundedDedupTracks,
                    1.7
                  );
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

              trackRunIdx++;
              if (deadlineReached()) return false;
            }

            trackOwnedRuns = null;
            trackIdx++;
            if (deadlineReached()) return false;
          }

          phase = 'tracks_finalize';
          trackFinalizeIdx = 0;
          return false;
        }

        case 'tracks_finalize': {
          while (trackFinalizeIdx < 4) {
            if (trackFinalizeIdx === 0) {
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
              ballastPos.length = 0;
              ballastNorm.length = 0;
              ballastUv.length = 0;
              trackFinalizeIdx = 1;
            } else if (trackFinalizeIdx === 1) {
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
              panelPos.length = 0;
              panelNorm.length = 0;
              panelUv.length = 0;
              trackFinalizeIdx = 2;
            } else if (trackFinalizeIdx === 2) {
              const railGeom = makeGeometryFromBuffers(railPos, railNorm, railUv);
              if (railGeom) {
                const mesh = new THREE.Mesh(railGeom, sharedMaterials.rail);
                mesh.receiveShadow = true;
                mesh.frustumCulled = false;
                mesh.userData.isTrackOrRoad = true;
                mesh.name = 'chunk-rails';
                group.add(mesh);
              }
              railPos.length = 0;
              railNorm.length = 0;
              railUv.length = 0;
              trackFinalizeIdx = 3;
            } else {
              if (sleeperTransforms.length > 0) {
                if (!sleeperInst) {
                  const props = getSharedPropGeometries();
                  sleeperInst = new THREE.InstancedMesh(
                    props.sleeper,
                    sharedMaterials.sleeper,
                    sleeperTransforms.length
                  );
                  sleeperInst.receiveShadow = true;
                  sleeperInst.name = 'chunk-sleepers';
                  sleeperInst.userData.trackDetail = true;
                  sleeperInst.userData.isTrackOrRoad = true;
                  sleeperCursor = 0;
                }
                const batchEnd = Math.min(sleeperTransforms.length, sleeperCursor + 256);
                for (let i = sleeperCursor; i < batchEnd; i++) {
                  const tr = sleeperTransforms[i];
                  dummy.position.set(tr.x, Y_SLEEPERS - 0.018, tr.z);
                  dummy.rotation.set(0, tr.angle, 0);
                  dummy.scale.set(1, 1, 1);
                  dummy.updateMatrix();
                  sleeperInst.setMatrixAt(i, dummy.matrix);
                }
                sleeperCursor = batchEnd;
                if (sleeperCursor >= sleeperTransforms.length) {
                  finalizeInstancedMesh(sleeperInst, false, 32);
                  group.add(sleeperInst);
                  sleeperInst = null;
                  sleeperTransforms.length = 0;
                  trackFinalizeIdx = 4;
                } else if (deadlineReached()) {
                  return false;
                }
              } else {
                trackFinalizeIdx = 4;
              }
            }
            if (trackFinalizeIdx < 4 && deadlineReached()) return false;
          }
          phase = 'catenary_wires';
          wireTrackIdx = 0;
          return false;
        }

        case 'catenary_wires': {
          while (wireTrackIdx < dedupTracks.length) {
            const track = dedupTracks[wireTrackIdx++];
            const ownedRuns = extractOwnedPolylines(track.points, chunk);
            for (const run of ownedRuns) {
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
            if (
              track.points.some(
                ([px, pz]) => px >= chunkMinX && px <= chunkMaxX && pz >= chunkMinZ && pz <= chunkMaxZ
              )
            ) {
              poleTracks.push(track);
            }
            if (wireTrackIdx < dedupTracks.length && deadlineReached()) return false;
          }

          const wireGeom = makeGeometryFromBuffers(wirePos, wireNorm);
          if (wireGeom) {
            if (wireGeom.boundingSphere) {
              wireGeom.boundingSphere.radius += 8; // total +24 m over default
            }
            const mesh = new THREE.Mesh(wireGeom, sharedMaterials.catenaryWire);
            mesh.name = 'chunk-catenary-wires';
            mesh.userData.isTrackOrRoad = true;
            group.add(mesh);
          }
          wirePos.length = 0;
          wireNorm.length = 0;

          if (poleTracks.length > 0) {
            poleState = createIncrementalCatenaryPolesState(
              poleTracks,
              localTracks,
              localRoads,
              nearPlatforms
            );
            phase = 'catenary_poles';
          } else {
            phase = 'street_lamps';
          }
          return false;
        }

        case 'catenary_poles': {
          if (poleState) {
            const donePoles = stepCatenaryPoles(poleState, deadlineMs, now);
            if (!donePoles) return false;

            const poles: PlacedCatenaryPole[] = poleState.poles.filter((p) =>
              pointBelongsToChunk(p.x, p.z, chunk)
            );
            poleState = null;

            if (poles.length > 0) {
              const props = getSharedPropGeometries();
              const mastInst = new THREE.InstancedMesh(props.catenaryMast, sharedMaterials.catenaryPole, poles.length);
              mastInst.castShadow = true;
              mastInst.name = 'chunk-catenary-poles';
              mastInst.userData.midDetail = true;
              const armInst = new THREE.InstancedMesh(props.catenaryArm, sharedMaterials.catenaryPole, poles.length);
              armInst.name = 'chunk-catenary-arms';
              armInst.userData.midDetail = true;
              const strutInst = new THREE.InstancedMesh(props.catenaryStrut, sharedMaterials.catenaryPole, poles.length);
              strutInst.name = 'chunk-catenary-struts';
              strutInst.userData.midDetail = true;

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
          }
          phase = 'street_lamps';
          lampRoadIdx = 0;
          return false;
        }

        case 'street_lamps': {
          while (lampRoadIdx < chunk.roads.length) {
            const road = chunk.roads[lampRoadIdx++];
            if (majorHighways.has(road.highway) && road.points.length >= 2) {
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
                      minDistancePointToBoundedTracks(px, pz, boundedAllTracks, 2.2) >= 2.2 &&
                      minBoundedRoadClearance(px, pz, boundedAllRoads, 0.35) >= 0.35 &&
                      isPoleClearOfPlatforms(px, pz, nearPlatforms, 0.8, 1.0)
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
            if (lampRoadIdx < chunk.roads.length && deadlineReached()) return false;
          }

          group.userData.lampPositions = lamps.map((l) => ({ x: l.x, z: l.z }));
          if (lamps.length > 0) {
            const props = getSharedPropGeometries();
            const polesAndArms = new THREE.InstancedMesh(
              props.lampPoleArm,
              sharedMaterials.catenaryPole,
              lamps.length
            );
            const bulbs = new THREE.InstancedMesh(props.lampBulb, sharedMaterials.streetLampBulb, lamps.length);
            const pools = new THREE.InstancedMesh(props.lampPool, sharedMaterials.streetLampPool, lamps.length);
            polesAndArms.castShadow = true;
            polesAndArms.name = 'chunk-streetlamp-masts';
            polesAndArms.userData.nearDetail = true;
            bulbs.name = 'chunk-streetlamp-bulbs';
            bulbs.userData.nearDetail = true;
            pools.name = 'chunk-streetlamp-pools';
            pools.userData.nearDetail = true;
            pools.userData.nightOnly = true;
            pools.renderOrder = -5;

            for (let i = 0; i < lamps.length; i++) {
              const lamp = lamps[i];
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
            }
            finalizeInstancedMesh(polesAndArms, true, 16);
            finalizeInstancedMesh(bulbs, true, 16);
            finalizeInstancedMesh(pools, true, 16);
            group.add(polesAndArms, bulbs, pools);
          }

          phase = 'buildings_prepare';
          return false;
        }

        case 'buildings_prepare': {
          if (chunk.buildings.length === 0) {
            phase = treesEnabled ? 'trees_alley' : 'street_details_scan';
          } else {
            buildingsState = prepareBuildingsState(
              chunk,
              localTracks,
              localRoads,
              nearPlatforms,
              landmarkFootprints
            );
            phase = 'buildings_step';
          }
          return false;
        }

        case 'buildings_step': {
          if (!buildingsState) {
            phase = treesEnabled ? 'trees_alley' : 'street_details_scan';
            return false;
          }
          const doneBuildings = stepBuildingsBatch(buildingsState, buildingBatchSize, deadlineMs, now);
          if (doneBuildings) {
            buildingFinalizeIdx = 0;
            phase = 'buildings_finalize';
          }
          return false;
        }

        case 'buildings_finalize': {
          if (buildingsState) {
            while (buildingFinalizeIdx < 5) {
              finalizeSingleBuildingGroup(buildingsState, buildingFinalizeIdx, group);
              buildingFinalizeIdx++;
              if (buildingFinalizeIdx < 5 && deadlineReached()) return false;
            }
            buildingsState = null;
          }
          phase = treesEnabled ? 'trees_alley' : 'street_details_scan';
          alleyRoadIdx = 0;
          gridGx = 16;
          return false;
        }

        case 'trees_alley': {
          while (alleyRoadIdx < chunk.roads.length && trees.length < maxTreesPerChunk) {
            const road = chunk.roads[alleyRoadIdx++];
            if (road.points.length >= 2) {
              const roadHalf = getRoadHalfWidth(road.highway);
              const offset = roadHalf + 3.2;
              for (let i = 0; i < road.points.length - 1 && trees.length < maxTreesPerChunk; i++) {
                const [ax, az] = road.points[i];
                const [bx, bz] = road.points[i + 1];
                const dx = bx - ax;
                const dz = bz - az;
                const segLen = Math.hypot(dx, dz);
                if (segLen < 14) continue;
                const nx = -dz / segLen;
                const nz = dx / segLen;
                const steps = Math.min(6, Math.floor(segLen / 22));
                for (let k = 0; k < steps && trees.length < maxTreesPerChunk; k++) {
                  const t = (k + 0.5) / Math.max(1, steps);
                  for (const side of [(i + k) % 2 === 0 ? 1 : -1, (i + k) % 2 === 0 ? -1 : 1]) {
                    if (trees.length >= maxTreesPerChunk) break;
                    if (side < 0 && k % 2 === 1) continue;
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
            if (deadlineReached()) return false;
          }
          phase = 'trees_grid';
          return false;
        }

        case 'trees_grid': {
          const chunkOriginX = chunk.cx * chunk.chunkSize;
          const chunkOriginZ = chunk.cz * chunk.chunkSize;
          const gridStep = 26;
          while (gridGx < chunk.chunkSize - 16 && trees.length < maxTreesPerChunk) {
            const gx = gridGx;
            gridGx += gridStep;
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
            if (deadlineReached()) return false;
          }
          treeFinalizeIdx = 0;
          phase = 'trees_finalize';
          return false;
        }

        case 'trees_finalize': {
          const vegGeoms = getSharedVegetationGeometries();
          const emitArch = (archetype: 'broadleaf' | 'columnar', suffix: string) => {
            const list = trees.filter((t) => t.archetype === archetype);
            if (list.length === 0) return;
            const trunkGeom = archetype === 'broadleaf' ? vegGeoms.broadleafTrunk : vegGeoms.columnarTrunk;
            const crownGeom = archetype === 'broadleaf' ? vegGeoms.broadleafCrown : vegGeoms.columnarCrown;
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

          while (treeFinalizeIdx < 3) {
            if (treeFinalizeIdx === 0) {
              emitArch('broadleaf', 'broad');
            } else if (treeFinalizeIdx === 1) {
              emitArch('columnar', 'tall');
            } else if (shrubs.length > 0) {
              const shrubInst = new THREE.InstancedMesh(vegGeoms.shrub, sharedMaterials.treeCrown, shrubs.length);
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
            treeFinalizeIdx++;
            if (treeFinalizeIdx < 3 && deadlineReached()) return false;
          }
          trees.length = 0;
          shrubs.length = 0;
          phase = 'street_details_scan';
          detailRoadIdx = 0;
          return false;
        }

        case 'street_details_scan': {
          while (detailRoadIdx < chunk.roads.length) {
            const road = chunk.roads[detailRoadIdx++];
            if (road.points.length >= 2) {
              const isParkable =
                road.highway === 'residential' ||
                road.highway === 'tertiary' ||
                road.highway === 'secondary';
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
                    minDistancePointToBoundedTracks(px, pz, boundedAllTracks, 3.35) >= 3.35 &&
                    minBoundedRoadClearance(px, pz, boundedAllRoads, 0.4) >= 0.4 &&
                    isPoleClearOfPlatforms(px, pz, nearPlatforms, 1.5, 2.0) &&
                    !isInsideAnyBoundedBuilding(px, pz, boundedBuildings) &&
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
                    minDistancePointToBoundedTracks(sx, sz, boundedAllTracks, 2.5) >= 2.5 &&
                    minBoundedRoadClearance(sx, sz, boundedAllRoads, 0.35) >= 0.35 &&
                    isPoleClearOfPlatforms(sx, sz, nearPlatforms, 0.8, 1.0) &&
                    !pedSignals.some((p) => Math.hypot(p.x - sx, p.z - sz) < 24)
                  ) {
                    pedSignals.push({ x: sx, z: sz, yaw });
                  }
                }
              }
            }
            if (detailRoadIdx < chunk.roads.length && deadlineReached()) return false;
          }
          phase = 'street_details_finalize';
          return false;
        }

        case 'street_details_finalize': {
          if (parkedCars.length > 0) {
            const vehicleLib = getCachedVehicleModelLibrary();
            const hasCustom =
              vehicleLib !== null && vehicleLib.availableCivilianVariants.length > 0;

            if (hasCustom && vehicleLib) {
              const chosenVariants = selectParkedVariantsForChunk(
                chunk.cx,
                chunk.cz,
                vehicleLib.availableCivilianVariants
              );
              const buckets: { name: string; model: NormalizedVehicleModel; items: typeof parkedCars }[] = [];
              for (const name of chosenVariants) {
                const model = vehicleLib.customVariants[name];
                if (model) buckets.push({ name, model, items: [] });
              }
              if (buckets.length > 0) {
                parkedCars.forEach((c, idx) => buckets[idx % buckets.length].items.push(c));
                for (const bucket of buckets) {
                  if (bucket.items.length === 0) continue;
                  const mats = getCustomParkedMaterials(bucket.name, bucket.model);
                  const paintInst = new THREE.InstancedMesh(bucket.model.paintGeom, mats.body, bucket.items.length);
                  paintInst.castShadow = true;
                  paintInst.receiveShadow = true;
                  paintInst.name = `chunk-parked-custom-${bucket.name}-bodies`;
                  paintInst.userData.nearDetail = true;

                  const glassInst = bucket.model.glassGeom
                    ? new THREE.InstancedMesh(bucket.model.glassGeom, sharedMaterials.parkedCarGlass, bucket.items.length)
                    : null;
                  if (glassInst) {
                    glassInst.name = `chunk-parked-custom-${bucket.name}-cabins`;
                    glassInst.userData.nearDetail = true;
                  }

                  const trimInst = bucket.model.trimGeom
                    ? new THREE.InstancedMesh(bucket.model.trimGeom, mats.trim, bucket.items.length)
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
              const paintInst = new THREE.InstancedMesh(parkedModel.paintGeom, sharedMaterials.parkedCarBody, parkedCars.length);
              paintInst.castShadow = true;
              paintInst.name = 'chunk-parked-car-bodies';
              paintInst.userData.nearDetail = true;
              const glassInst = parkedModel.glassGeom
                ? new THREE.InstancedMesh(parkedModel.glassGeom, sharedMaterials.parkedCarGlass, parkedCars.length)
                : null;
              if (glassInst) {
                glassInst.name = 'chunk-parked-car-cabins';
                glassInst.userData.nearDetail = true;
              }
              const trimInst = parkedModel.trimGeom
                ? new THREE.InstancedMesh(parkedModel.trimGeom, sharedMaterials.parkedCarTrim, parkedCars.length)
                : null;
              if (trimInst) {
                trimInst.castShadow = true;
                trimInst.name = 'chunk-parked-car-trim';
                trimInst.userData.nearDetail = true;
              }
              parkedCars.forEach((c, idx) => {
                dummy.position.set(c.x, 0, c.z);
                dummy.rotation.set(0, c.yaw, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                paintInst.setMatrixAt(idx, dummy.matrix);
                color.setHex(c.color);
                paintInst.setColorAt(idx, color);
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
              parkedCars.forEach((c, idx) => {
                dummy.position.set(c.x, 0.41, c.z);
                dummy.rotation.set(0, c.yaw, 0);
                dummy.scale.set(1, 1, 1);
                dummy.updateMatrix();
                bodyInst.setMatrixAt(idx, dummy.matrix);
                color.setHex(c.color);
                bodyInst.setColorAt(idx, color);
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
            const props = getSharedPropGeometries();
            const sigInst = new THREE.InstancedMesh(props.pedSignalPost, sharedMaterials.catenaryPole, pedSignals.length);
            const lensInst = new THREE.InstancedMesh(props.pedSignalLens, sharedMaterials.pedSignalGreen, pedSignals.length);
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

          parkedCars.length = 0;
          pedSignals.length = 0;
          phase = 'done';
          return true;
        }

        default:
          return true;
      }
    },
    finalize(): THREE.Group {
      return group;
    },
    cancel(): void {
      if (cancelled) {
        return;
      }
      cancelled = true;
      buildingsState = null;
      poleState = null;
      sleeperInst = null;
      roadOwnedRuns = null;
      trackOwnedRuns = null;
      disposeChunkGroup(group);
      group.clear();
    },
  };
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
  const job = createIncrementalChunkBuildJob({
    key,
    chunk,
    allTracks,
    allRoads,
    treesEnabled,
    allPlatforms,
    landmarkFootprints,
  });
  while (!job.step(Infinity)) {
    // Runs synchronously to completion
  }
  return job.finalize();
}

export function disposeChunkGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.InstancedMesh ||
      obj instanceof THREE.LineSegments
    ) {
      if (obj.geometry && !isGeometryShared(obj.geometry)) {
        obj.geometry.dispose();
      }
      if (obj instanceof THREE.InstancedMesh) {
        obj.dispose();
      }
    }
  });
}

/**
 * Time-sliced disposal job for unloaded chunk groups.
 * Never disposes shared geometries (userData.sharedGeometry === true),
 * shared materials, or shared textures.
 */
export function createIncrementalChunkDisposeJob(
  key: string,
  group: THREE.Group,
  batchSize = 6
): IncrementalDisposeJob {
  const entries: { geom?: THREE.BufferGeometry; inst?: THREE.InstancedMesh }[] = [];
  group.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.InstancedMesh ||
      obj instanceof THREE.LineSegments
    ) {
      const geom = obj.geometry && !isGeometryShared(obj.geometry) ? obj.geometry : undefined;
      const inst = obj instanceof THREE.InstancedMesh ? obj : undefined;
      if (geom || inst) {
        entries.push({ geom, inst });
      }
    }
  });

  let idx = 0;
  const safeBatch = Math.max(1, Math.floor(batchSize));

  return {
    key,
    step(): boolean {
      const end = Math.min(entries.length, idx + safeBatch);
      for (let i = idx; i < end; i++) {
        const entry = entries[i];
        if (entry.geom) {
          entry.geom.dispose();
        }
        if (entry.inst) {
          entry.inst.dispose();
        }
      }
      idx = end;
      if (idx >= entries.length) {
        group.clear();
        return true;
      }
      return false;
    },
  };
}

/**
 * Returns descriptors for all key shared materials used by chunks and parked custom vehicles
 * so SceneManager can pre-warm WebGL shader programs during loading.
 */
export function getChunkPrewarmMaterialSpecs(): ChunkPrewarmMaterialSpec[] {
  const specs: ChunkPrewarmMaterialSpec[] = [
    { material: sharedMaterials.buildingWalls, instanced: false, needsBuildingMeta: true },
    { material: sharedMaterials.buildingPanelak, instanced: false, needsBuildingMeta: true },
    { material: sharedMaterials.buildingModern, instanced: false, needsBuildingMeta: true },
    { material: sharedMaterials.buildingIndustrial, instanced: false, needsBuildingMeta: true },
    { material: sharedMaterials.buildingRoofs, instanced: false },
    { material: sharedMaterials.roadAsphalt, instanced: false },
    { material: sharedMaterials.roadSidewalk, instanced: false },
    { material: sharedMaterials.roadPedestrian, instanced: false },
    { material: sharedMaterials.laneMarking, instanced: false },
    { material: sharedMaterials.ballast, instanced: false },
    { material: sharedMaterials.crossingPanel, instanced: false },
    { material: sharedMaterials.rail, instanced: false },
    { material: sharedMaterials.sleeper, instanced: true },
    { material: sharedMaterials.catenaryWire, instanced: false },
    { material: sharedMaterials.catenaryPole, instanced: true },
    { material: sharedMaterials.treeTrunk, instanced: true },
    { material: sharedMaterials.treeCrown, instanced: true },
    { material: sharedMaterials.streetLampBulb, instanced: true },
    { material: sharedMaterials.streetLampPool, instanced: true },
    { material: sharedMaterials.parkedCarBody, instanced: true },
    { material: sharedMaterials.parkedCarGlass, instanced: true },
    { material: sharedMaterials.parkedCarTrim, instanced: true },
  ];

  const vehicleLib = getCachedVehicleModelLibrary();
  if (vehicleLib) {
    for (const variantName of vehicleLib.availableCivilianVariants) {
      const model = vehicleLib.customVariants[variantName];
      if (!model) continue;
      const mats = getCustomParkedMaterials(variantName, model);
      specs.push(
        { material: mats.body, instanced: true },
        { material: mats.trim, instanced: true }
      );
    }
  }

  return specs;
}
