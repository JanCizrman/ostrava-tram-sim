import * as THREE from 'three';
import {
  computePedestrianPoseAngles,
  createEmptyPoseAngles,
  shouldAgentHoldUmbrella,
  shouldAgentWearBeanie,
  type PedestrianAgent,
  type PedestrianWeatherKind,
} from '../core/passengerSystem.ts';
import type { GraphicsPresetId } from '../core/graphicsPresets.ts';
import { TRAM_INTERIOR_FLOOR_Y } from '../core/articulatedKinematics.ts';
import type { PlacedPlatform } from '../world/stopPlacement.ts';
import { Y_PLATFORM_TOP, Y_ROAD_ASPHALT, Y_SIDEWALK } from './surfaceLayers.ts';
import { getSharedTextureLibrary } from './textures.ts';
import { getSharedCharacterAssets } from './characterGeometry.ts';

export const MAX_PEDESTRIANS = 128;

interface PedestrianQualityConfig {
  readonly maxVisible: number;
  readonly cullDistSq: number;
  readonly enableBags: boolean;
}

const QUALITY_CONFIGS: Record<GraphicsPresetId, PedestrianQualityConfig> = {
  low: { maxVisible: 48, cullDistSq: 100 * 100, enableBags: false },
  medium: { maxVisible: 112, cullDistSq: 185 * 185, enableBags: true },
  high: { maxVisible: 128, cullDistSq: 200 * 200, enableBags: true },
};

// Module-level reusable scratch objects (zero allocations in 60 Hz loop)
const scratchRootPos = new THREE.Vector3();
const scratchRootQuat = new THREE.Quaternion();
const scratchRootScale = new THREE.Vector3();
const scratchRootEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const scratchRootMat = new THREE.Matrix4();

const scratchPartPos = new THREE.Vector3();
const scratchPartQuat = new THREE.Quaternion();
const scratchPartScale = new THREE.Vector3();
const scratchPartEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const scratchPartMat = new THREE.Matrix4();

const scratchColor = new THREE.Color();
const scratchPose = createEmptyPoseAngles();

/**
 * Instanced 3D articulated pedestrian renderer (Milestone 29.2):
 * shares sculpted character geometries, 3 hairstyles, and the 4x4 unique face atlas
 * with tram interior passengers so outdoor & indoor people look identical and unique.
 * Zero allocations in sync(); castShadow = false on every layer.
 */
export class PedestrianVisualManager {
  readonly group = new THREE.Group();

  private readonly shadowInst: THREE.InstancedMesh;
  private readonly torsoInst: THREE.InstancedMesh;
  private readonly headInst: THREE.InstancedMesh;
  private readonly hairShortInst: THREE.InstancedMesh;
  private readonly hairBobInst: THREE.InstancedMesh;
  private readonly hairBeanieInst: THREE.InstancedMesh;
  private readonly leftArmInst: THREE.InstancedMesh;
  private readonly rightArmInst: THREE.InstancedMesh;
  private readonly leftLegInst: THREE.InstancedMesh;
  private readonly rightLegInst: THREE.InstancedMesh;
  private readonly bagInst: THREE.InstancedMesh;
  private readonly umbrellaCanopyInst: THREE.InstancedMesh;
  private readonly umbrellaHandleInst: THREE.InstancedMesh;

  private readonly headFaceAttr: THREE.InstancedBufferAttribute;
  private readonly headFaceArray = new Float32Array(MAX_PEDESTRIANS);
  private readonly localDisposables: { dispose(): void }[] = [];
  private readonly bodyInstMeshes: readonly THREE.InstancedMesh[];
  private readonly platformByStopId = new Map<number, PlacedPlatform>();

  private quality: PedestrianQualityConfig = QUALITY_CONFIGS.medium;
  private lastVisibleCount = 0;
  private lastUmbrellaCount = 0;
  private lastActiveDrawCalls = 0;

  constructor() {
    this.group.name = 'pedestrians-layer';

    const charAssets = getSharedCharacterAssets();

    const shadowGeo = new THREE.CircleGeometry(0.27, 10);
    shadowGeo.rotateX(-Math.PI * 0.5);
    shadowGeo.userData.sharedGeometry = true;

    const contactTex = getSharedTextureLibrary().contactShadow;
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: contactTex,
      transparent: true,
      opacity: contactTex ? 0.68 : 0.25,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    this.localDisposables.push(shadowGeo, shadowMat);

    // Shallow clone shares GPU vertex buffers while isolating our per-instance aFaceIndex attribute
    const headGeoInstance = charAssets.headGeo.clone();
    headGeoInstance.userData.sharedGeometry = true;
    this.headFaceAttr = new THREE.InstancedBufferAttribute(this.headFaceArray, 1);
    headGeoInstance.setAttribute('aFaceIndex', this.headFaceAttr);
    this.localDisposables.push(headGeoInstance);

    const makeInst = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      name: string
    ): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(geo, mat, MAX_PEDESTRIANS);
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      m.count = 0;
      m.visible = false;
      m.name = name;
      this.group.add(m);
      return m;
    };

    this.shadowInst = makeInst(shadowGeo, shadowMat, 'pedestrians-shadows');
    this.torsoInst = makeInst(charAssets.torsoGeo, charAssets.clothMat, 'pedestrians-torsos');
    this.headInst = makeInst(headGeoInstance, charAssets.headFaceMat, 'pedestrians-heads');
    this.hairShortInst = makeInst(
      charAssets.hairShortGeo,
      charAssets.hairMat,
      'pedestrians-hair-short'
    );
    this.hairBobInst = makeInst(
      charAssets.hairBobGeo,
      charAssets.hairMat,
      'pedestrians-hair-bob'
    );
    this.hairBeanieInst = makeInst(
      charAssets.hairBeanieGeo,
      charAssets.hairMat,
      'pedestrians-hair-beanie'
    );
    this.leftArmInst = makeInst(
      charAssets.armGeo,
      charAssets.limbVertexMat,
      'pedestrians-left-arms'
    );
    this.rightArmInst = makeInst(
      charAssets.armGeo,
      charAssets.limbVertexMat,
      'pedestrians-right-arms'
    );
    this.leftLegInst = makeInst(
      charAssets.legGeo,
      charAssets.limbVertexMat,
      'pedestrians-left-legs'
    );
    this.rightLegInst = makeInst(
      charAssets.legGeo,
      charAssets.limbVertexMat,
      'pedestrians-right-legs'
    );
    this.bagInst = makeInst(charAssets.bagGeo, charAssets.clothMat, 'pedestrians-bags');
    this.umbrellaCanopyInst = makeInst(
      charAssets.umbrellaCanopyGeo,
      charAssets.umbrellaCanopyMat,
      'pedestrians-umbrella-canopies'
    );
    this.umbrellaHandleInst = makeInst(
      charAssets.umbrellaHandleGeo,
      charAssets.umbrellaHandleMat,
      'pedestrians-umbrella-handles'
    );

    this.bodyInstMeshes = [
      this.shadowInst,
      this.torsoInst,
      this.headInst,
      this.leftArmInst,
      this.rightArmInst,
      this.leftLegInst,
      this.rightLegInst,
    ];
  }

  setPlatforms(platforms: readonly PlacedPlatform[]): void {
    this.platformByStopId.clear();
    for (let i = 0; i < platforms.length; i++) {
      const p = platforms[i];
      this.platformByStopId.set(p.stopId, p);
    }
  }

  setQualityPreset(presetId: GraphicsPresetId): void {
    this.quality = QUALITY_CONFIGS[presetId] ?? QUALITY_CONFIGS.medium;
  }

  getVisibleCount(): number {
    return this.lastVisibleCount;
  }

  getVisibleUmbrellaCount(): number {
    return this.lastUmbrellaCount;
  }

  getActiveDrawCalls(): number {
    return this.lastActiveDrawCalls;
  }

  private resolveAgentGroundY(agent: PedestrianAgent): number {
    if (agent.state === 'crossing_road') {
      return Y_ROAD_ASPHALT;
    }
    if (agent.state === 'crossing_wait') {
      return Y_SIDEWALK;
    }
    const plat = this.platformByStopId.get(agent.stopId);
    if (!plat) {
      return agent.state === 'waiting' || agent.state === 'alighting' || agent.state === 'boarding'
        ? Y_PLATFORM_TOP
        : Y_SIDEWALK;
    }
    const dx = agent.x - plat.x;
    const dz = agent.z - plat.z;
    const cosA = Math.cos(plat.angle);
    const sinA = Math.sin(plat.angle);
    const lx = dx * cosA - dz * sinA;
    const lz = dx * sinA + dz * cosA;
    if (Math.abs(lx) <= plat.width * 0.5 + 0.18 && Math.abs(lz) <= plat.length * 0.5 + 0.18) {
      return Y_PLATFORM_TOP;
    }
    return Y_SIDEWALK;
  }

  private setPartTransform(
    inst: THREE.InstancedMesh,
    index: number,
    lx: number,
    ly: number,
    lz: number,
    rx: number,
    ry: number,
    rz: number,
    sx: number,
    sy: number,
    sz: number,
    colorHex?: number
  ): void {
    scratchPartPos.set(lx, ly, lz);
    scratchPartEuler.set(rx, ry, rz, 'YXZ');
    scratchPartQuat.setFromEuler(scratchPartEuler);
    scratchPartScale.set(sx, sy, sz);
    scratchPartMat.compose(scratchPartPos, scratchPartQuat, scratchPartScale);
    scratchPartMat.premultiply(scratchRootMat);
    inst.setMatrixAt(index, scratchPartMat);
    if (colorHex !== undefined) {
      scratchColor.setHex(colorHex);
      inst.setColorAt(index, scratchColor);
    }
  }

  sync(
    agents: readonly PedestrianAgent[],
    nowSec: number,
    weather: PedestrianWeatherKind = 'clear',
    cameraX = 0,
    cameraZ = 0
  ): void {
    const { maxVisible, cullDistSq, enableBags } = this.quality;
    const isRain = weather === 'rain';
    const hasCamera = Number.isFinite(cameraX) && Number.isFinite(cameraZ);

    let visCount = 0;
    let shortCount = 0;
    let bobCount = 0;
    let beanieCount = 0;
    let bagCount = 0;
    let umbrellaCount = 0;

    for (let i = 0; i < agents.length && visCount < maxVisible; i++) {
      const a = agents[i];
      if (a.state === 'boarded') continue;

      if (hasCamera) {
        const cdx = a.x - cameraX;
        const cdz = a.z - cameraZ;
        if (cdx * cdx + cdz * cdz > cullDistSq) continue;
      }

      const hasUmbrella = isRain && shouldAgentHoldUmbrella(a, weather);
      const hasBeanie = shouldAgentWearBeanie(a, weather);
      const pose = computePedestrianPoseAngles(a, nowSec, hasUmbrella, scratchPose);
      // Milestone 29.1: always full natural height (never shrink toward ground under the tram)
      const scale = a.heightScale;
      const shoulderS = a.shoulderScale ?? 1.0;
      const headWS = a.headWidthScale ?? 1.0;
      const headHS = a.headHeightScale ?? 1.0;
      const baseGroundY = this.resolveAgentGroundY(a);
      const floorBlend = a.tramFloorBlend01 > 0 ? Math.min(1, a.tramFloorBlend01) : 0;
      const footY = baseGroundY + (TRAM_INTERIOR_FLOOR_Y - baseGroundY) * floorBlend;

      // Contact shadow (follows feet cleanly from platform up onto tram floor)
      scratchRootPos.set(a.x, footY + 0.008, a.z);
      scratchRootEuler.set(0, a.yaw, 0, 'YXZ');
      scratchRootQuat.setFromEuler(scratchRootEuler);
      scratchRootScale.set(scale * shoulderS, scale, scale);
      scratchRootMat.compose(scratchRootPos, scratchRootQuat, scratchRootScale);
      this.shadowInst.setMatrixAt(visCount, scratchRootMat);

      // Body root matrix (feet sit precisely at local y = 0.0)
      scratchRootPos.set(a.x, footY + pose.bobY, a.z);
      scratchRootEuler.set(pose.torsoLeanX, a.yaw, pose.torsoRollZ, 'YXZ');
      scratchRootQuat.setFromEuler(scratchRootEuler);
      scratchRootScale.set(scale, scale, scale);
      scratchRootMat.compose(scratchRootPos, scratchRootQuat, scratchRootScale);

      this.setPartTransform(
        this.torsoInst,
        visCount,
        0,
        1.15,
        0,
        0,
        0,
        0,
        shoulderS,
        1,
        1,
        a.coatColor
      );
      this.setPartTransform(
        this.headInst,
        visCount,
        0,
        1.44,
        0,
        0,
        pose.headYawRad,
        0,
        headWS,
        headHS,
        headWS,
        a.skinColor
      );
      this.headFaceArray[visCount] = a.faceIndex ?? (a.id % 16);

      if (hasBeanie) {
        this.setPartTransform(
          this.hairBeanieInst,
          beanieCount++,
          0,
          1.44,
          0,
          0,
          pose.headYawRad,
          0,
          headWS,
          headHS,
          headWS,
          a.beanieColor
        );
      } else if (a.hairStyle === 1) {
        this.setPartTransform(
          this.hairBobInst,
          bobCount++,
          0,
          1.44,
          0,
          0,
          pose.headYawRad,
          0,
          headWS,
          headHS,
          headWS,
          a.hairColor
        );
      } else {
        this.setPartTransform(
          this.hairShortInst,
          shortCount++,
          0,
          1.44,
          0,
          0,
          pose.headYawRad,
          0,
          headWS,
          headHS,
          headWS,
          a.hairColor
        );
      }

      const armX = 0.22 * shoulderS;
      this.setPartTransform(
        this.leftArmInst,
        visCount,
        -armX,
        1.36,
        0,
        pose.leftArmPitchRad,
        0,
        0.04,
        1,
        1,
        1,
        a.coatColor
      );
      this.setPartTransform(
        this.rightArmInst,
        visCount,
        armX,
        1.36,
        0,
        pose.rightArmPitchRad,
        0,
        -0.04,
        1,
        1,
        1,
        a.coatColor
      );

      this.setPartTransform(
        this.leftLegInst,
        visCount,
        -0.095,
        0.88,
        0,
        pose.legSwingRad,
        0,
        0,
        1,
        1,
        1,
        a.pantsColor
      );
      this.setPartTransform(
        this.rightLegInst,
        visCount,
        0.095,
        0.88,
        0,
        -pose.legSwingRad,
        0,
        0,
        1,
        1,
        1,
        a.pantsColor
      );

      if (enableBags && a.accessory !== 'none') {
        if (a.accessory === 'backpack') {
          this.setPartTransform(
            this.bagInst,
            bagCount,
            0,
            1.16,
            -0.155,
            0.05,
            0,
            0,
            1.0,
            1.0,
            1.0,
            a.bagColor
          );
        } else {
          this.setPartTransform(
            this.bagInst,
            bagCount,
            -0.21 * shoulderS,
            0.94,
            0.02,
            0.02,
            Math.PI * 0.5,
            0.08,
            0.78,
            0.72,
            0.72,
            a.bagColor
          );
        }
        bagCount++;
      }

      if (hasUmbrella) {
        const handX = 0.24 * shoulderS;
        const handY = 1.46;
        const handZ = 0.34;
        this.setPartTransform(
          this.umbrellaHandleInst,
          umbrellaCount,
          handX,
          handY,
          handZ,
          -0.08,
          0,
          0.06,
          1,
          1,
          1
        );
        this.setPartTransform(
          this.umbrellaCanopyInst,
          umbrellaCount,
          handX - 0.04,
          handY + 0.56,
          handZ - 0.05,
          -0.08,
          0,
          0.06,
          1,
          1,
          1,
          a.umbrellaColor
        );
        umbrellaCount++;
      }

      visCount++;
    }

    let activeDrawCalls = 0;
    for (let i = 0; i < this.bodyInstMeshes.length; i++) {
      const inst = this.bodyInstMeshes[i];
      inst.count = visCount;
      inst.visible = visCount > 0;
      if (visCount > 0) {
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        activeDrawCalls++;
      }
    }
    if (visCount > 0) {
      this.headFaceAttr.needsUpdate = true;
    }

    const syncOptional = (inst: THREE.InstancedMesh, count: number): void => {
      inst.count = count;
      inst.visible = count > 0;
      if (count > 0) {
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        activeDrawCalls++;
      }
    };

    syncOptional(this.hairShortInst, shortCount);
    syncOptional(this.hairBobInst, bobCount);
    syncOptional(this.hairBeanieInst, beanieCount);
    syncOptional(this.bagInst, bagCount);
    syncOptional(this.umbrellaCanopyInst, umbrellaCount);
    syncOptional(this.umbrellaHandleInst, umbrellaCount);

    this.lastVisibleCount = visCount;
    this.lastUmbrellaCount = umbrellaCount;
    this.lastActiveDrawCalls = activeDrawCalls;
  }

  dispose(): void {
    for (let i = 0; i < this.localDisposables.length; i++) {
      this.localDisposables[i].dispose();
    }
    this.group.clear();
  }
}
