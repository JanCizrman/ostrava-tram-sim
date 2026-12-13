import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  evaluateSlowZoneAtPosition,
  generateSlowZonesForRoute,
  generateTrackHazardsForRoute,
  notifyBellForHazards,
  stepTrackHazards,
  type HazardBellClearResult,
  type HazardStepResult,
  type NetworkTramPosition,
  type SlowZoneEvaluation,
  type SlowZoneSegment,
  type TrackHazard,
  type TrackNetwork,
  type Vec2,
} from '../core/index.ts';
import { getAiVehicleTextures, getHazardTextures } from '../render/vehicleTextures.ts';

/**
 * Manages temporary 15 km/h track-repair slow zones and dynamic track hazards
 * (cars encroaching track envelope & inattentive crossing pedestrians) with instanced 3D visuals.
 */
export class WorldHazardManager {
  readonly group = new THREE.Group();
  private slowZones: SlowZoneSegment[] = [];
  private hazards: TrackHazard[] = [];

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly coneInst: THREE.InstancedMesh;
  private readonly barrierInst: THREE.InstancedMesh;
  private readonly signInst: THREE.InstancedMesh;
  private readonly warnSignInst: THREE.InstancedMesh;
  private readonly postInst: THREE.InstancedMesh;
  private readonly hazardCarInst: THREE.InstancedMesh;
  private readonly hazardCarCabinInst: THREE.InstancedMesh;
  private readonly hazardBlinkerInst: THREE.InstancedMesh;
  private readonly hazardPedInst: THREE.InstancedMesh;
  private readonly hazardPedHeadInst: THREE.InstancedMesh;

  private readonly blinkerMat: THREE.MeshStandardMaterial;
  private readonly dummy = new THREE.Object3D();

  constructor() {
    this.group.name = 'world-hazards';

    const hazTex = getHazardTextures();
    const aiTex = getAiVehicleTextures();

    const coneGeom = new THREE.ConeGeometry(0.2, 0.62, 10);
    const coneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazTex.coneStripe,
      roughness: 0.45,
    });
    const barrierGeom = new THREE.BoxGeometry(1.7, 0.42, 0.14);
    const barrierMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazTex.barrierHatch,
      roughness: 0.5,
    });
    const signGeom = new THREE.BoxGeometry(0.64, 0.64, 0.06);
    const signMat = new THREE.MeshStandardMaterial({
      map: hazTex.signSlow15,
      roughness: 0.42,
      emissive: 0xfacc15,
      emissiveIntensity: 0.22,
    });
    const warnSignMat = new THREE.MeshStandardMaterial({
      map: hazTex.signRoadwork,
      roughness: 0.42,
      emissive: 0xfacc15,
      emissiveIntensity: 0.18,
    });
    const postGeom = new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.5 });

    // Sculpted hazard car (body + wheel hubs merged) + sloped glass cabin
    const bodyBox = new THREE.BoxGeometry(1.76, 0.72, 4.2);
    const wheelParts: THREE.BufferGeometry[] = [bodyBox];
    for (const [wx, wz] of [
      [-0.8, 1.32],
      [0.8, 1.32],
      [-0.8, -1.32],
      [0.8, -1.32],
    ]) {
      const wg = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8);
      wg.rotateZ(Math.PI * 0.5);
      wg.translate(wx, -0.32, wz);
      wheelParts.push(wg);
    }
    const carBodyGeom = mergeGeometries(wheelParts, false) ?? bodyBox;
    for (const wp of wheelParts) wp.dispose();
    const carMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      map: aiTex.sedanSide,
      roughness: 0.34,
      metalness: 0.26,
      clearcoat: 0.68,
    });
    const carCabinGeom = new THREE.CylinderGeometry(1.12, 1.4, 0.56, 4);
    carCabinGeom.rotateY(Math.PI * 0.25);
    carCabinGeom.scale(0.86, 1.0, 1.34);
    const carCabinMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.12,
      metalness: 0.3,
      clearcoat: 0.9,
    });

    const blinkerGeom = new THREE.BoxGeometry(0.22, 0.14, 0.12);
    this.blinkerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
    });

    // Articulated hazard pedestrian (coat torso + legs) + head
    const torso = new THREE.BoxGeometry(0.36, 0.58, 0.22);
    torso.translate(0, 1.04, 0);
    const legL = new THREE.BoxGeometry(0.11, 0.72, 0.12);
    legL.translate(-0.09, 0.36, 0);
    const legR = new THREE.BoxGeometry(0.11, 0.72, 0.12);
    legR.translate(0.09, 0.36, 0);
    const pedGeom = mergeGeometries([torso, legL, legR], false) ?? torso;
    torso.dispose();
    legL.dispose();
    legR.dispose();
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.72,
    });
    const pedHeadGeom = new THREE.SphereGeometry(0.13, 8, 6);
    const pedHeadMat = new THREE.MeshStandardMaterial({
      color: 0xf1c7a6,
      roughness: 0.75,
    });

    this.coneInst = new THREE.InstancedMesh(coneGeom, coneMat, 48);
    this.barrierInst = new THREE.InstancedMesh(barrierGeom, barrierMat, 12);
    this.signInst = new THREE.InstancedMesh(signGeom, signMat, 8);
    this.warnSignInst = new THREE.InstancedMesh(signGeom, warnSignMat, 8);
    this.postInst = new THREE.InstancedMesh(postGeom, postMat, 8);
    this.hazardCarInst = new THREE.InstancedMesh(carBodyGeom, carMat, 6);
    this.hazardCarCabinInst = new THREE.InstancedMesh(carCabinGeom, carCabinMat, 6);
    this.hazardBlinkerInst = new THREE.InstancedMesh(blinkerGeom, this.blinkerMat, 24);
    this.hazardPedInst = new THREE.InstancedMesh(pedGeom, pedMat, 6);
    this.hazardPedHeadInst = new THREE.InstancedMesh(pedHeadGeom, pedHeadMat, 6);

    for (const inst of [
      this.coneInst,
      this.barrierInst,
      this.signInst,
      this.warnSignInst,
      this.postInst,
      this.hazardCarInst,
      this.hazardCarCabinInst,
      this.hazardBlinkerInst,
      this.hazardPedInst,
      this.hazardPedHeadInst,
    ]) {
      inst.frustumCulled = false;
      inst.count = 0;
      this.group.add(inst);
    }

    this.geometries.push(
      coneGeom,
      barrierGeom,
      signGeom,
      postGeom,
      carBodyGeom,
      carCabinGeom,
      blinkerGeom,
      pedGeom,
      pedHeadGeom
    );
    this.materials.push(
      coneMat,
      barrierMat,
      signMat,
      warnSignMat,
      postMat,
      carMat,
      carCabinMat,
      this.blinkerMat,
      pedMat,
      pedHeadMat
    );
  }

  regenerateForShift(network: TrackNetwork, startPos: NetworkTramPosition, seed = 1): void {
    this.slowZones = generateSlowZonesForRoute(network, startPos, seed);
    this.hazards = generateTrackHazardsForRoute(network, startPos, this.slowZones, seed);
    this.rebuildStaticSlowZoneMeshes();
    this.syncDynamicHazardMeshes();
  }

  getSlowZones(): readonly SlowZoneSegment[] {
    return this.slowZones;
  }

  getHazards(): readonly TrackHazard[] {
    return this.hazards;
  }

  evaluateSlowZone(pos: NetworkTramPosition, network: TrackNetwork): SlowZoneEvaluation {
    return evaluateSlowZoneAtPosition(this.slowZones, pos, network);
  }

  step(playerFrontPos: Vec2, playerHeading: number, dt: number): HazardStepResult {
    const res = stepTrackHazards(this.hazards, playerFrontPos, playerHeading, dt);
    this.syncDynamicHazardMeshes();
    return res;
  }

  notifyBell(
    playerFrontPos: Vec2,
    playerHeading: number,
    playerSpeedMs: number
  ): HazardBellClearResult {
    const res = notifyBellForHazards(this.hazards, playerFrontPos, playerHeading, playerSpeedMs);
    if (res.clearedCount > 0) {
      this.syncDynamicHazardMeshes();
    }
    return res;
  }

  private rebuildStaticSlowZoneMeshes(): void {
    let coneCount = 0;
    let signCount = 0;
    let barrierCount = 0;

    for (const z of this.slowZones) {
      if (signCount + 2 <= 8) {
        const rightX = Math.cos(z.heading);
        const rightZ = -Math.sin(z.heading);
        for (const pt of [
          { x: z.x, z: z.z },
          { x: z.endX, z: z.endZ },
        ]) {
          const sx = pt.x - rightX * 1.9;
          const sz = pt.z - rightZ * 1.9;
          this.dummy.position.set(sx, 1.15, sz);
          this.dummy.rotation.set(0, z.heading, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.postInst.setMatrixAt(signCount, this.dummy.matrix);

          this.dummy.position.set(sx, 2.05, sz);
          this.dummy.updateMatrix();
          this.signInst.setMatrixAt(signCount, this.dummy.matrix);

          this.dummy.position.set(sx, 2.72, sz);
          this.dummy.updateMatrix();
          this.warnSignInst.setMatrixAt(signCount, this.dummy.matrix);

          if (barrierCount < 12) {
            this.dummy.position.set(pt.x - rightX * 1.85, 0.72, pt.z - rightZ * 1.85);
            this.dummy.rotation.set(0, z.heading + Math.PI * 0.5, 0);
            this.dummy.updateMatrix();
            this.barrierInst.setMatrixAt(barrierCount++, this.dummy.matrix);
          }
          signCount++;
        }
      }

      const steps = 8;
      for (let i = 0; i <= steps && coneCount < 48; i++) {
        const t = i / steps;
        const cx = z.x + (z.endX - z.x) * t;
        const cz = z.z + (z.endZ - z.z) * t;
        const rightX = Math.cos(z.heading);
        const rightZ = -Math.sin(z.heading);
        this.dummy.position.set(cx - rightX * 1.65, 0.31, cz - rightZ * 1.65);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.coneInst.setMatrixAt(coneCount++, this.dummy.matrix);
      }
    }

    this.coneInst.count = coneCount;
    this.coneInst.instanceMatrix.needsUpdate = true;
    this.barrierInst.count = barrierCount;
    this.barrierInst.instanceMatrix.needsUpdate = true;
    this.signInst.count = signCount;
    this.signInst.instanceMatrix.needsUpdate = true;
    this.warnSignInst.count = signCount;
    this.warnSignInst.instanceMatrix.needsUpdate = true;
    this.postInst.count = signCount;
    this.postInst.instanceMatrix.needsUpdate = true;
  }

  private syncDynamicHazardMeshes(): void {
    let carCount = 0;
    let blinkerCount = 0;
    let pedCount = 0;
    let anyBlinkOn = false;

    for (const h of this.hazards) {
      if (h.kind === 'car_on_track') {
        if (carCount < 6) {
          this.dummy.position.set(h.x, 0.66, h.z);
          this.dummy.rotation.set(0, h.heading + 0.32, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.hazardCarInst.setMatrixAt(carCount, this.dummy.matrix);

          this.dummy.position.set(h.x, 1.24, h.z);
          this.dummy.updateMatrix();
          this.hazardCarCabinInst.setMatrixAt(carCount, this.dummy.matrix);
          carCount++;

          const blinkOn = h.state === 'active' && Math.sin(h.blinkerPhase * Math.PI) > 0;
          if (blinkOn) anyBlinkOn = true;
          if (blinkOn && blinkerCount + 4 <= 24) {
            this.dummy.position.set(h.x, 0.66, h.z);
            this.dummy.rotation.set(0, h.heading + 0.32, 0);
            this.dummy.updateMatrix();
            const parentMat = this.dummy.matrix.clone();
            for (const [lx, lz] of [
              [-0.75, 2.1],
              [0.75, 2.1],
              [-0.75, -2.1],
              [0.75, -2.1],
            ]) {
              this.dummy.position.set(lx, 0.06, lz);
              this.dummy.rotation.set(0, 0, 0);
              this.dummy.scale.set(1, 1, 1);
              this.dummy.updateMatrix();
              this.dummy.matrix.premultiply(parentMat);
              this.hazardBlinkerInst.setMatrixAt(blinkerCount++, this.dummy.matrix);
            }
          }
        }
      } else if (pedCount < 6) {
        this.dummy.position.set(h.x, 0, h.z);
        this.dummy.rotation.set(0, h.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.hazardPedInst.setMatrixAt(pedCount, this.dummy.matrix);

        this.dummy.position.set(h.x, 1.46, h.z);
        this.dummy.updateMatrix();
        this.hazardPedHeadInst.setMatrixAt(pedCount, this.dummy.matrix);
        pedCount++;
      }
    }

    this.hazardCarInst.count = carCount;
    this.hazardCarInst.instanceMatrix.needsUpdate = true;
    this.hazardCarCabinInst.count = carCount;
    this.hazardCarCabinInst.instanceMatrix.needsUpdate = true;
    this.hazardBlinkerInst.count = blinkerCount;
    this.hazardBlinkerInst.instanceMatrix.needsUpdate = true;
    this.hazardPedInst.count = pedCount;
    this.hazardPedInst.instanceMatrix.needsUpdate = true;
    this.hazardPedHeadInst.count = pedCount;
    this.hazardPedHeadInst.instanceMatrix.needsUpdate = true;
    this.blinkerMat.emissiveIntensity = anyBlinkOn ? 2.6 : 0.4;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.group.clear();
  }
}
