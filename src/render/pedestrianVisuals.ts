import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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
const scratchWhite = new THREE.Color(0xffffff);
const scratchShoeTint = new THREE.Color(0x3a3734);
const scratchSkinHandTint = new THREE.Color(0xe6bfa0);
const scratchHandleGripTint = new THREE.Color(0x1f1f23);
const scratchHandleShaftTint = new THREE.Color(0x9ca3af);

function toPlainNonIndexed(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = geo.index ? geo.toNonIndexed() : geo.clone();
  out.deleteAttribute('uv');
  if (!out.attributes.normal) {
    out.computeVertexNormals();
  }
  geo.dispose();
  return out;
}

function applyVertexColor(geo: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const count = geo.attributes.position.count;
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = color.r;
    arr[i * 3 + 1] = color.g;
    arr[i * 3 + 2] = color.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

function safeMerge(parts: THREE.BufferGeometry[], markShared = true): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  for (let i = 0; i < parts.length; i++) parts[i].dispose();
  const result = merged ?? new THREE.BoxGeometry(0.1, 0.1, 0.1);
  if (markShared) {
    result.userData.sharedGeometry = true;
  }
  return result;
}

function createTorsoGeometry(): THREE.BufferGeometry {
  // Tapered jacket/coat torso centered at origin (extends ~y=-0.30..+0.28)
  const chest = new THREE.CylinderGeometry(0.19, 0.148, 0.50, 8, 1);
  chest.scale(1.06, 1.0, 0.62);
  chest.translate(0, 0.0, 0);

  // Subtle jacket hem / coat skirt
  const hem = new THREE.CylinderGeometry(0.152, 0.172, 0.14, 8, 1);
  hem.scale(1.04, 1.0, 0.64);
  hem.translate(0, -0.25, 0);

  // Soft collar ring
  const collar = new THREE.CylinderGeometry(0.088, 0.112, 0.075, 8, 1);
  collar.translate(0, 0.27, 0);

  return safeMerge([toPlainNonIndexed(chest), toPlainNonIndexed(hem), toPlainNonIndexed(collar)]);
}

function createHeadGeometry(): THREE.BufferGeometry {
  // Slightly elongated head + short neck, pivot at base of neck (y = 0)
  const neck = new THREE.CylinderGeometry(0.052, 0.06, 0.08, 7);
  neck.translate(0, 0.04, 0);

  const cranium = new THREE.SphereGeometry(0.108, 9, 7);
  cranium.scale(0.92, 1.12, 0.98);
  cranium.translate(0, 0.165, 0.008);

  return safeMerge([toPlainNonIndexed(neck), toPlainNonIndexed(cranium)]);
}

function createHairBeanieGeometry(): THREE.BufferGeometry {
  // Cap covering crown & back of head, pivot matched to head origin
  const cap = new THREE.SphereGeometry(0.116, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.58);
  cap.scale(0.96, 1.10, 1.03);
  cap.rotateX(-0.18);
  cap.translate(0, 0.172, -0.002);
  return safeMerge([toPlainNonIndexed(cap)]);
}

function createLegGeometry(): THREE.BufferGeometry {
  // Pivot at hip (y = 0), leg goes down to y = -0.88 m; uses vertexColors for pants + dark shoe
  const upper = new THREE.CylinderGeometry(0.074, 0.058, 0.41, 7);
  upper.translate(0, -0.205, 0);
  const lower = new THREE.CylinderGeometry(0.056, 0.046, 0.37, 7);
  lower.translate(0, -0.585, 0);

  const shoe = new THREE.BoxGeometry(0.095, 0.095, 0.205);
  shoe.translate(0, -0.825, 0.042);

  return safeMerge([
    applyVertexColor(toPlainNonIndexed(upper), scratchWhite),
    applyVertexColor(toPlainNonIndexed(lower), scratchWhite),
    applyVertexColor(toPlainNonIndexed(shoe), scratchShoeTint),
  ]);
}

function createArmGeometry(): THREE.BufferGeometry {
  // Pivot at shoulder (y = 0), arm goes down ~0.58 m with slight elbow bend + hand
  const upper = new THREE.CylinderGeometry(0.052, 0.043, 0.29, 7);
  upper.translate(0, -0.145, 0);

  const forearm = new THREE.CylinderGeometry(0.042, 0.036, 0.25, 6);
  forearm.rotateX(-0.14);
  forearm.translate(0, -0.39, 0.018);

  const hand = new THREE.SphereGeometry(0.037, 6, 5);
  hand.scale(0.9, 1.15, 0.9);
  hand.translate(0, -0.535, 0.036);

  return safeMerge([
    applyVertexColor(toPlainNonIndexed(upper), scratchWhite),
    applyVertexColor(toPlainNonIndexed(forearm), scratchWhite),
    applyVertexColor(toPlainNonIndexed(hand), scratchSkinHandTint),
  ]);
}

function createBagGeometry(): THREE.BufferGeometry {
  // Rounded backpack/bag body centered at origin
  const body = new THREE.BoxGeometry(0.24, 0.34, 0.12);
  const top = new THREE.CylinderGeometry(0.115, 0.12, 0.12, 7);
  top.rotateX(Math.PI * 0.5);
  top.translate(0, 0.14, 0);
  const pocket = new THREE.BoxGeometry(0.18, 0.15, 0.04);
  pocket.translate(0, -0.05, -0.075);
  return safeMerge([
    toPlainNonIndexed(body),
    toPlainNonIndexed(top),
    toPlainNonIndexed(pocket),
  ]);
}

function createUmbrellaCanopyGeometry(): THREE.BufferGeometry {
  // Curved 10-sided dome centered at apex-bottom (y = 0 at canopy rim)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.24),
    new THREE.Vector2(0.14, 0.20),
    new THREE.Vector2(0.32, 0.12),
    new THREE.Vector2(0.47, 0.04),
    new THREE.Vector2(0.54, -0.03),
  ];
  const dome = new THREE.LatheGeometry(pts, 10);
  dome.computeVertexNormals();
  const tip = new THREE.ConeGeometry(0.018, 0.07, 6);
  tip.translate(0, 0.265, 0);
  return safeMerge([toPlainNonIndexed(dome), toPlainNonIndexed(tip)]);
}

function createUmbrellaHandleGeometry(): THREE.BufferGeometry {
  // Shaft rising from grip (y = 0) up into canopy (y = 0.72)
  const shaft = new THREE.CylinderGeometry(0.01, 0.01, 0.72, 6);
  shaft.translate(0, 0.36, 0);
  const grip = new THREE.CylinderGeometry(0.018, 0.018, 0.11, 6);
  grip.translate(0, -0.02, 0);
  return safeMerge([
    applyVertexColor(toPlainNonIndexed(shaft), scratchHandleShaftTint),
    applyVertexColor(toPlainNonIndexed(grip), scratchHandleGripTint),
  ]);
}

/**
 * Instanced 3D articulated pedestrian renderer (Milestone 29):
 * renders up to 128 stylized low-poly people with animated limbs,
 * backpacks/bags, winter beanies, and rain umbrellas in 8-11 draw calls total.
 * Zero allocations in sync(); castShadow = false on every layer.
 */
export class PedestrianVisualManager {
  readonly group = new THREE.Group();

  private readonly shadowInst: THREE.InstancedMesh;
  private readonly torsoInst: THREE.InstancedMesh;
  private readonly headInst: THREE.InstancedMesh;
  private readonly hairInst: THREE.InstancedMesh;
  private readonly leftArmInst: THREE.InstancedMesh;
  private readonly rightArmInst: THREE.InstancedMesh;
  private readonly leftLegInst: THREE.InstancedMesh;
  private readonly rightLegInst: THREE.InstancedMesh;
  private readonly bagInst: THREE.InstancedMesh;
  private readonly umbrellaCanopyInst: THREE.InstancedMesh;
  private readonly umbrellaHandleInst: THREE.InstancedMesh;

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly allInstMeshes: readonly THREE.InstancedMesh[];
  private readonly platformByStopId = new Map<number, PlacedPlatform>();

  private quality: PedestrianQualityConfig = QUALITY_CONFIGS.medium;
  private lastVisibleCount = 0;
  private lastUmbrellaCount = 0;
  private lastActiveDrawCalls = 0;

  constructor() {
    this.group.name = 'pedestrians-layer';

    const shadowGeo = new THREE.CircleGeometry(0.27, 10);
    shadowGeo.rotateX(-Math.PI * 0.5);
    shadowGeo.userData.sharedGeometry = true;

    const torsoGeo = createTorsoGeometry();
    const headGeo = createHeadGeometry();
    const hairGeo = createHairBeanieGeometry();
    const legGeo = createLegGeometry();
    const armGeo = createArmGeometry();
    const bagGeo = createBagGeometry();
    const umbrellaCanopyGeo = createUmbrellaCanopyGeometry();
    const umbrellaHandleGeo = createUmbrellaHandleGeometry();

    this.geometries.push(
      shadowGeo,
      torsoGeo,
      headGeo,
      hairGeo,
      legGeo,
      armGeo,
      bagGeo,
      umbrellaCanopyGeo,
      umbrellaHandleGeo
    );

    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.04,
    });
    const limbVertexMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.04,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.02,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    });
    const umbrellaCanopyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const umbrellaHandleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.45,
      metalness: 0.45,
    });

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

    this.materials.push(
      clothMat,
      limbVertexMat,
      skinMat,
      hairMat,
      umbrellaCanopyMat,
      umbrellaHandleMat,
      shadowMat
    );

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
    this.torsoInst = makeInst(torsoGeo, clothMat, 'pedestrians-torsos');
    this.headInst = makeInst(headGeo, skinMat, 'pedestrians-heads');
    this.hairInst = makeInst(hairGeo, hairMat, 'pedestrians-hair-beanie');
    this.leftArmInst = makeInst(armGeo, limbVertexMat, 'pedestrians-left-arms');
    this.rightArmInst = makeInst(armGeo, limbVertexMat, 'pedestrians-right-arms');
    this.leftLegInst = makeInst(legGeo, limbVertexMat, 'pedestrians-left-legs');
    this.rightLegInst = makeInst(legGeo, limbVertexMat, 'pedestrians-right-legs');
    this.bagInst = makeInst(bagGeo, clothMat, 'pedestrians-bags');
    this.umbrellaCanopyInst = makeInst(
      umbrellaCanopyGeo,
      umbrellaCanopyMat,
      'pedestrians-umbrella-canopies'
    );
    this.umbrellaHandleInst = makeInst(
      umbrellaHandleGeo,
      umbrellaHandleMat,
      'pedestrians-umbrella-handles'
    );

    this.allInstMeshes = [
      this.shadowInst,
      this.torsoInst,
      this.headInst,
      this.hairInst,
      this.leftArmInst,
      this.rightArmInst,
      this.leftLegInst,
      this.rightLegInst,
      this.bagInst,
      this.umbrellaCanopyInst,
      this.umbrellaHandleInst,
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
      const baseGroundY = this.resolveAgentGroundY(a);
      const floorBlend = a.tramFloorBlend01 > 0 ? Math.min(1, a.tramFloorBlend01) : 0;
      const footY = baseGroundY + (TRAM_INTERIOR_FLOOR_Y - baseGroundY) * floorBlend;

      // Contact shadow (follows feet cleanly from platform up onto tram floor)
      scratchRootPos.set(a.x, footY + 0.008, a.z);
      scratchRootEuler.set(0, a.yaw, 0, 'YXZ');
      scratchRootQuat.setFromEuler(scratchRootEuler);
      scratchRootScale.set(scale, scale, scale);
      scratchRootMat.compose(scratchRootPos, scratchRootQuat, scratchRootScale);
      this.shadowInst.setMatrixAt(visCount, scratchRootMat);

      // Body root matrix (feet sit precisely at local y = 0.0)
      scratchRootPos.set(a.x, footY + pose.bobY, a.z);
      scratchRootEuler.set(pose.torsoLeanX, a.yaw, pose.torsoRollZ, 'YXZ');
      scratchRootQuat.setFromEuler(scratchRootEuler);
      scratchRootScale.set(scale, scale, scale);
      scratchRootMat.compose(scratchRootPos, scratchRootQuat, scratchRootScale);

      this.setPartTransform(this.torsoInst, visCount, 0, 1.15, 0, 0, 0, 0, 1, 1, 1, a.coatColor);
      this.setPartTransform(
        this.headInst,
        visCount,
        0,
        1.44,
        0,
        0,
        pose.headYawRad,
        0,
        1,
        1,
        1,
        a.skinColor
      );
      this.setPartTransform(
        this.hairInst,
        visCount,
        0,
        1.44,
        0,
        0,
        pose.headYawRad,
        0,
        hasBeanie ? 1.08 : 1.0,
        hasBeanie ? 1.12 : 1.0,
        hasBeanie ? 1.08 : 1.0,
        hasBeanie ? a.beanieColor : a.hairColor
      );

      this.setPartTransform(
        this.leftArmInst,
        visCount,
        -0.235,
        1.37,
        0,
        pose.leftArmPitchRad,
        0,
        0.05,
        1,
        1,
        1,
        a.coatColor
      );
      this.setPartTransform(
        this.rightArmInst,
        visCount,
        0.235,
        1.37,
        0,
        pose.rightArmPitchRad,
        0,
        -0.05,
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
          // shoulder_bag resting at left hip
          this.setPartTransform(
            this.bagInst,
            bagCount,
            -0.21,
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
        // Seated in the raised right hand (x=0.235, y=1.37 tilted forward)
        const handX = 0.24;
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

    // Update core body layers
    const bodyLayers = this.allInstMeshes;
    let activeDrawCalls = 0;
    for (let i = 0; i < 8; i++) {
      const inst = bodyLayers[i];
      inst.count = visCount;
      inst.visible = visCount > 0;
      if (visCount > 0) {
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        activeDrawCalls++;
      }
    }

    // Optional bags layer
    this.bagInst.count = bagCount;
    this.bagInst.visible = bagCount > 0;
    if (bagCount > 0) {
      this.bagInst.instanceMatrix.needsUpdate = true;
      if (this.bagInst.instanceColor) this.bagInst.instanceColor.needsUpdate = true;
      activeDrawCalls++;
    }

    // Rain-only umbrella layers (0 draw calls outside rain)
    this.umbrellaCanopyInst.count = umbrellaCount;
    this.umbrellaCanopyInst.visible = umbrellaCount > 0;
    if (umbrellaCount > 0) {
      this.umbrellaCanopyInst.instanceMatrix.needsUpdate = true;
      if (this.umbrellaCanopyInst.instanceColor) {
        this.umbrellaCanopyInst.instanceColor.needsUpdate = true;
      }
      activeDrawCalls++;
    }

    this.umbrellaHandleInst.count = umbrellaCount;
    this.umbrellaHandleInst.visible = umbrellaCount > 0;
    if (umbrellaCount > 0) {
      this.umbrellaHandleInst.instanceMatrix.needsUpdate = true;
      activeDrawCalls++;
    }

    this.lastVisibleCount = visCount;
    this.lastUmbrellaCount = umbrellaCount;
    this.lastActiveDrawCalls = activeDrawCalls;
  }

  dispose(): void {
    for (let i = 0; i < this.geometries.length; i++) {
      this.geometries[i].dispose();
    }
    for (let i = 0; i < this.materials.length; i++) {
      this.materials[i].dispose();
    }
    this.group.clear();
  }
}
