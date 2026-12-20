import * as THREE from 'three';
import type { PedestrianAgent } from '../core/index.ts';
import type { PlacedPlatform } from '../world/stopPlacement.ts';
import { Y_PLATFORM_TOP, Y_ROAD_ASPHALT, Y_SIDEWALK } from './surfaceLayers.ts';
import { getSharedTextureLibrary } from './textures.ts';

const MAX_PEDESTRIANS = 128;

/**
 * Instanced 3D pedestrian renderer: renders up to 128 articulated pedestrians
 * in just 8 draw calls total (shadow, head, hair, torso, 2 arms, 2 legs).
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

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private readonly dummyRoot = new THREE.Object3D();
  private readonly dummyPart = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();
  private readonly platformByStopId = new Map<number, PlacedPlatform>();
  private readonly allInstMeshes: readonly THREE.InstancedMesh[];

  setPlatforms(platforms: readonly PlacedPlatform[]): void {
    this.platformByStopId.clear();
    for (const p of platforms) {
      this.platformByStopId.set(p.stopId, p);
    }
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
      return agent.state === 'waiting' || agent.state === 'alighting' ? Y_PLATFORM_TOP : Y_SIDEWALK;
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

  constructor() {
    this.group.name = 'pedestrians-layer';

    const shadowGeo = new THREE.CircleGeometry(0.24, 10);
    shadowGeo.rotateX(-Math.PI * 0.5);
    const headGeo = new THREE.SphereGeometry(0.115, 8, 6);
    const hairGeo = new THREE.SphereGeometry(0.122, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const torsoGeo = new THREE.BoxGeometry(0.32, 0.52, 0.2);
    const legGeo = new THREE.BoxGeometry(0.095, 0.44, 0.1);
    legGeo.translate(0, -0.22, 0);
    const armGeo = new THREE.BoxGeometry(0.085, 0.42, 0.09);
    armGeo.translate(0, -0.2, 0);

    this.geometries.push(shadowGeo, headGeo, hairGeo, torsoGeo, legGeo, armGeo);

    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.05,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf1c7a6,
      roughness: 0.75,
      metalness: 0.02,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x3b2a22,
      roughness: 0.85,
    });
    const contactTex = getSharedTextureLibrary().contactShadow;
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: contactTex,
      transparent: true,
      opacity: contactTex ? 0.72 : 0.26,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });

    this.materials.push(clothMat, skinMat, hairMat, shadowMat);

    const makeInst = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      castShadow: boolean,
      name: string
    ): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(geo, mat, MAX_PEDESTRIANS);
      m.castShadow = castShadow;
      m.frustumCulled = false;
      m.count = 0;
      m.name = name;
      this.group.add(m);
      return m;
    };

    this.shadowInst = makeInst(shadowGeo, shadowMat, false, 'pedestrians-shadows');
    this.torsoInst = makeInst(torsoGeo, clothMat, true, 'pedestrians-torsos');
    this.headInst = makeInst(headGeo, skinMat, false, 'pedestrians-heads');
    this.hairInst = makeInst(hairGeo, hairMat, false, 'pedestrians-hair');
    this.leftArmInst = makeInst(armGeo, clothMat, false, 'pedestrians-left-arms');
    this.rightArmInst = makeInst(armGeo, clothMat, false, 'pedestrians-right-arms');
    this.leftLegInst = makeInst(legGeo, clothMat, false, 'pedestrians-left-legs');
    this.rightLegInst = makeInst(legGeo, clothMat, false, 'pedestrians-right-legs');
    this.allInstMeshes = [
      this.shadowInst,
      this.torsoInst,
      this.headInst,
      this.hairInst,
      this.leftArmInst,
      this.rightArmInst,
      this.leftLegInst,
      this.rightLegInst,
    ];
  }

  private setPartMatrix(
    inst: THREE.InstancedMesh,
    index: number,
    lx: number,
    ly: number,
    lz: number,
    rx: number,
    colorHex?: number
  ): void {
    this.dummyPart.position.set(lx, ly, lz);
    this.dummyPart.rotation.set(rx, 0, 0);
    this.dummyPart.scale.set(1, 1, 1);
    this.dummyPart.updateMatrix();
    this.dummyPart.matrix.premultiply(this.dummyRoot.matrix);
    inst.setMatrixAt(index, this.dummyPart.matrix);
    if (colorHex !== undefined) {
      this.tmpColor.setHex(colorHex);
      inst.setColorAt(index, this.tmpColor);
    }
  }

  sync(agents: readonly PedestrianAgent[], nowSec: number): void {
    const count = Math.min(MAX_PEDESTRIANS, agents.length);

    for (let i = 0; i < count; i++) {
      const a = agents[i];
      const isRunning = a.state === 'running_to_door' && a.delayRemainingSec <= 0;
      const isWalking =
        isRunning ||
        (a.state === 'walking_to_door' && a.delayRemainingSec <= 0) ||
        a.state === 'alighting' ||
        a.state === 'leaving' ||
        a.state === 'crossing_road';

      const swingAmp = isRunning ? 0.92 : 0.58;
      const swing = isWalking ? Math.sin(a.walkPhase) * swingAmp : 0;
      const armIdle = isWalking ? 0 : Math.sin(nowSec * 1.4 + a.walkPhase) * 0.035;
      const bobY = isWalking
        ? Math.abs(Math.cos(a.walkPhase)) * (isRunning ? 0.055 : 0.032)
        : Math.sin(nowSec * 1.8 + a.walkPhase) * 0.008;
      const leanX = isRunning ? 0.22 : 0;
      const groundY = this.resolveAgentGroundY(a);

      // Shadow
      this.dummyRoot.position.set(a.x, groundY + 0.008, a.z);
      this.dummyRoot.rotation.set(0, a.yaw, 0);
      this.dummyRoot.scale.setScalar(a.heightScale);
      this.dummyRoot.updateMatrix();
      this.shadowInst.setMatrixAt(i, this.dummyRoot.matrix);

      // Body root matrix with bob + running lean (feet sit at local y = 0.0)
      this.dummyRoot.position.set(a.x, groundY + bobY, a.z);
      this.dummyRoot.rotation.set(leanX, a.yaw, 0, 'YXZ');
      this.dummyRoot.scale.setScalar(a.heightScale);
      this.dummyRoot.updateMatrix();

      this.setPartMatrix(this.torsoInst, i, 0, 0.7, 0, 0, a.coatColor);
      this.setPartMatrix(this.headInst, i, 0, 1.1, 0, 0);
      this.setPartMatrix(this.hairInst, i, 0, 1.11, 0, 0);
      this.setPartMatrix(this.leftArmInst, i, -0.215, 0.92, 0, isWalking ? -swing * 0.78 : armIdle, a.coatColor);
      this.setPartMatrix(this.rightArmInst, i, 0.215, 0.92, 0, isWalking ? swing * 0.78 : -armIdle, a.coatColor);
      this.setPartMatrix(this.leftLegInst, i, -0.085, 0.44, 0, swing, a.pantsColor);
      this.setPartMatrix(this.rightLegInst, i, 0.085, 0.44, 0, -swing, a.pantsColor);
    }

    const all = this.allInstMeshes;
    for (let i = 0; i < all.length; i++) {
      const inst = all[i];
      inst.count = count;
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.group.clear();
  }
}
