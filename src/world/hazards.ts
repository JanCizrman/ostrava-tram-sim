import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  evaluateSlowZoneAtPosition,
  generateDynamicShiftEvents,
  generateSlowZonesForRoute,
  generateTrackHazardsForRoute,
  notifyBellForHazards,
  stepTrackHazards,
  type HazardBellClearResult,
  type HazardStepResult,
  type NetworkTramPosition,
  type ShiftEventsPlan,
  type SlowZoneEvaluation,
  type SlowZoneSegment,
  type TrackHazard,
  type TrackNetwork,
  type Vec2,
} from '../core/index.ts';
import { getSharedTextureLibrary } from '../render/textures.ts';
import { SURFACE_RENDER_ORDER, Y_TRACK_BALLAST } from '../render/surfaceLayers.ts';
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
  private readonly barrierPostInst: THREE.InstancedMesh;
  private readonly signInst: THREE.InstancedMesh;
  private readonly endSignInst: THREE.InstancedMesh;
  private readonly warnSignInst: THREE.InstancedMesh;
  private readonly postInst: THREE.InstancedMesh;
  private readonly zoneBeaconInst: THREE.InstancedMesh;
  private readonly slowBallastMesh: THREE.Mesh;
  private readonly hazardCarInst: THREE.InstancedMesh;
  private readonly hazardCarCabinInst: THREE.InstancedMesh;
  private readonly hazardBlinkerInst: THREE.InstancedMesh;
  private readonly hazardPedInst: THREE.InstancedMesh;
  private readonly hazardPedHeadInst: THREE.InstancedMesh;

  private readonly blinkerMat: THREE.MeshStandardMaterial;
  private readonly zoneBeaconMat: THREE.MeshStandardMaterial;
  private zoneBeaconPhase = 0;
  private readonly dummy = new THREE.Object3D();

  constructor() {
    this.group.name = 'world-hazards';

    const hazTex = getHazardTextures();
    const aiTex = getAiVehicleTextures();
    const worldTex = getSharedTextureLibrary();

    const coneGeom = new THREE.ConeGeometry(0.2, 0.62, 10);
    const coneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazTex.coneStripe,
      roughness: 0.45,
    });
    const barrierGeom = new THREE.BoxGeometry(0.1, 0.34, 3.85);
    const barrierMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazTex.barrierHatch,
      roughness: 0.5,
    });
    const barrierPostGeom = new THREE.BoxGeometry(0.08, 0.96, 0.08);
    const barrierPostMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.65,
      metalness: 0.35,
    });
    const signGeom = new THREE.BoxGeometry(0.64, 0.64, 0.06);
    const signMat = new THREE.MeshStandardMaterial({
      map: hazTex.signSlow15,
      roughness: 0.42,
      emissive: 0xfacc15,
      emissiveIntensity: 0.22,
    });
    const endSignGeom = new THREE.BoxGeometry(0.84, 0.44, 0.06);
    const endSignMat = new THREE.MeshStandardMaterial({
      map: hazTex.signSlowEnd,
      roughness: 0.42,
      emissive: 0xfacc15,
      emissiveIntensity: 0.18,
    });
    const warnSignMat = new THREE.MeshStandardMaterial({
      map: hazTex.signRoadwork,
      roughness: 0.42,
      emissive: 0xfacc15,
      emissiveIntensity: 0.18,
    });
    const postGeom = new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.5 });
    const zoneBeaconGeom = new THREE.CylinderGeometry(0.08, 0.09, 0.18, 10);
    this.zoneBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xff8c00,
      emissiveIntensity: 2.4,
      roughness: 0.3,
    });
    const slowBallastMat = new THREE.MeshStandardMaterial({
      color: 0x5c5346,
      map: worldTex.ballast.map,
      roughnessMap: worldTex.ballast.roughnessMap,
      roughness: 0.96,
      metalness: 0.04,
      depthTest: false,
      depthWrite: false,
      transparent: false,
      side: THREE.DoubleSide,
    });
    this.slowBallastMesh = new THREE.Mesh(new THREE.BufferGeometry(), slowBallastMat);
    this.slowBallastMesh.name = 'slow-zone-ballast';
    this.slowBallastMesh.renderOrder = SURFACE_RENDER_ORDER.WORKZONE_GRAVEL;
    this.slowBallastMesh.receiveShadow = true;
    this.slowBallastMesh.frustumCulled = false;
    this.group.add(this.slowBallastMesh);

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

    this.coneInst = new THREE.InstancedMesh(coneGeom, coneMat, 24);
    this.barrierInst = new THREE.InstancedMesh(barrierGeom, barrierMat, 140);
    this.barrierPostInst = new THREE.InstancedMesh(barrierPostGeom, barrierPostMat, 160);
    this.signInst = new THREE.InstancedMesh(signGeom, signMat, 8);
    this.endSignInst = new THREE.InstancedMesh(endSignGeom, endSignMat, 8);
    this.warnSignInst = new THREE.InstancedMesh(signGeom, warnSignMat, 8);
    this.postInst = new THREE.InstancedMesh(postGeom, postMat, 12);
    this.zoneBeaconInst = new THREE.InstancedMesh(zoneBeaconGeom, this.zoneBeaconMat, 24);
    this.hazardCarInst = new THREE.InstancedMesh(carBodyGeom, carMat, 6);
    this.hazardCarCabinInst = new THREE.InstancedMesh(carCabinGeom, carCabinMat, 6);
    this.hazardBlinkerInst = new THREE.InstancedMesh(blinkerGeom, this.blinkerMat, 24);
    this.hazardPedInst = new THREE.InstancedMesh(pedGeom, pedMat, 6);
    this.hazardPedHeadInst = new THREE.InstancedMesh(pedHeadGeom, pedHeadMat, 6);

    for (const inst of [
      this.coneInst,
      this.barrierInst,
      this.barrierPostInst,
      this.signInst,
      this.endSignInst,
      this.warnSignInst,
      this.postInst,
      this.zoneBeaconInst,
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
      barrierPostGeom,
      signGeom,
      endSignGeom,
      postGeom,
      zoneBeaconGeom,
      carBodyGeom,
      carCabinGeom,
      blinkerGeom,
      pedGeom,
      pedHeadGeom
    );
    this.materials.push(
      coneMat,
      barrierMat,
      barrierPostMat,
      signMat,
      endSignMat,
      warnSignMat,
      postMat,
      this.zoneBeaconMat,
      slowBallastMat,
      carMat,
      carCabinMat,
      this.blinkerMat,
      pedMat,
      pedHeadMat
    );
  }

  applyShiftEventsPlan(plan: ShiftEventsPlan): void {
    this.slowZones = plan.slowZones;
    this.hazards = plan.hazards;
    this.rebuildStaticSlowZoneMeshes();
    this.syncDynamicHazardMeshes();
  }

  regenerateForShift(
    network: TrackNetwork,
    startPos: NetworkTramPosition,
    seed = 1,
    roadCrossings?: readonly Vec2[]
  ): ShiftEventsPlan {
    if (roadCrossings !== undefined) {
      const plan = generateDynamicShiftEvents(network, startPos, {
        seed,
        roadCrossings,
        minSpacingMeters: 500,
      });
      this.applyShiftEventsPlan(plan);
      return plan;
    }
    this.slowZones = generateSlowZonesForRoute(network, startPos, seed);
    this.hazards = generateTrackHazardsForRoute(network, startPos, this.slowZones, seed);
    this.rebuildStaticSlowZoneMeshes();
    this.syncDynamicHazardMeshes();
    return {
      seed,
      totalRouteMeters: 0,
      slowZones: this.slowZones,
      hazards: this.hazards,
      scheduledSwitchFaultNodeIds: [],
      events: [],
    };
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
    this.zoneBeaconPhase = (this.zoneBeaconPhase + Math.max(0, dt) * 1.8) % 1;
    const beaconPulse = Math.sin(this.zoneBeaconPhase * Math.PI * 2) > 0 ? 3.2 : 0.35;
    this.zoneBeaconMat.emissiveIntensity = beaconPulse;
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
    let startSignCount = 0;
    let endSignCount = 0;
    let postCount = 0;
    let barrierCount = 0;
    let barrierPostCount = 0;
    let beaconCount = 0;

    const ballastPos: number[] = [];
    const ballastNorm: number[] = [];
    const ballastUv: number[] = [];

    for (const z of this.slowZones) {
      const samples =
        z.samples && z.samples.length >= 2
          ? z.samples
          : [
              { x: z.x, z: z.z, heading: z.heading },
              { x: z.endX, z: z.endZ, heading: z.endHeading ?? z.heading },
            ];
      const startPt = samples[0];
      const endPt = samples[samples.length - 1];

      // 1. Start sign (15 + roadwork below on grounded 2.35 m post, clear of tram profile)
      if (startSignCount < 8 && postCount < 12) {
        const rightX = Math.cos(startPt.heading);
        const rightZ = -Math.sin(startPt.heading);
        const sx = startPt.x - rightX * 2.25;
        const sz = startPt.z - rightZ * 2.25;
        this.dummy.position.set(sx, 1.175, sz);
        this.dummy.rotation.set(0, startPt.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.postInst.setMatrixAt(postCount++, this.dummy.matrix);

        this.dummy.position.set(sx, 1.98, sz);
        this.dummy.updateMatrix();
        this.signInst.setMatrixAt(startSignCount, this.dummy.matrix);

        this.dummy.position.set(sx, 1.32, sz);
        this.dummy.updateMatrix();
        this.warnSignInst.setMatrixAt(startSignCount, this.dummy.matrix);
        startSignCount++;
      }

      // 2. End sign ("KONEC POMALÉ JÍZDY") on grounded 2.35 m post at zone exit
      if (endSignCount < 8 && postCount < 12) {
        const rightX = Math.cos(endPt.heading);
        const rightZ = -Math.sin(endPt.heading);
        const ex = endPt.x - rightX * 2.25;
        const ez = endPt.z - rightZ * 2.25;
        this.dummy.position.set(ex, 1.175, ez);
        this.dummy.rotation.set(0, endPt.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.postInst.setMatrixAt(postCount++, this.dummy.matrix);

        this.dummy.position.set(ex, 1.98, ez);
        this.dummy.updateMatrix();
        this.endSignInst.setMatrixAt(endSignCount++, this.dummy.matrix);
      }

      // 3. Continuous red-white striped barrier planks along safe outer flank (-2.15 m) with grounded posts
      for (let i = 0; i < samples.length - 1; i++) {
        const a = samples[i];
        const b = samples[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.2) continue;
        const midHeading = Math.atan2(dx, dz);
        const rightX = Math.cos(midHeading);
        const rightZ = -Math.sin(midHeading);
        const mx = (a.x + b.x) * 0.5 - rightX * 2.18;
        const mz = (a.z + b.z) * 0.5 - rightZ * 2.18;

        if (barrierCount < 140) {
          this.dummy.position.set(mx, 0.72, mz);
          this.dummy.rotation.set(0, midHeading, 0);
          this.dummy.scale.set(1, 1, Math.max(0.4, segLen / 3.85));
          this.dummy.updateMatrix();
          this.barrierInst.setMatrixAt(barrierCount++, this.dummy.matrix);
        }

        if (barrierPostCount < 160) {
          const px = a.x - rightX * 2.18;
          const pz = a.z - rightZ * 2.18;
          this.dummy.position.set(px, 0.48, pz);
          this.dummy.rotation.set(0, midHeading, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.barrierPostInst.setMatrixAt(barrierPostCount++, this.dummy.matrix);
        }

        // 4. Exposed darker coarse ballast strip tucked tightly below sleepers (topY = 0.068 < Y_SLEEPERS = 0.09)
        const halfW = 1.15;
        const topY = Y_TRACK_BALLAST + 0.006;
        const axL = a.x - rightX * halfW;
        const azL = a.z - rightZ * halfW;
        const axR = a.x + rightX * halfW;
        const azR = a.z + rightZ * halfW;
        const bxL = b.x - rightX * halfW;
        const bzL = b.z - rightZ * halfW;
        const bxR = b.x + rightX * halfW;
        const bzR = b.z + rightZ * halfW;
        ballastPos.push(
          axL, topY, azL,
          bxL, topY, bzL,
          bxR, topY, bzR,
          axL, topY, azL,
          bxR, topY, bzR,
          axR, topY, azR
        );
        for (let k = 0; k < 6; k++) ballastNorm.push(0, 1, 0);
        const vLen = segLen * 0.4;
        ballastUv.push(0, 0, 0, vLen, 1, vLen, 0, 0, 1, vLen, 1, 0);
      }

      // Grounded final barrier post + blinking orange beacons at start and end
      for (const pt of [startPt, endPt]) {
        const rightX = Math.cos(pt.heading);
        const rightZ = -Math.sin(pt.heading);
        const bx = pt.x - rightX * 2.18;
        const bz = pt.z - rightZ * 2.18;
        if (barrierPostCount < 160) {
          this.dummy.position.set(bx, 0.48, bz);
          this.dummy.rotation.set(0, pt.heading, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.barrierPostInst.setMatrixAt(barrierPostCount++, this.dummy.matrix);
        }
        if (beaconCount < 24) {
          this.dummy.position.set(bx, 1.05, bz);
          this.dummy.rotation.set(0, pt.heading, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.zoneBeaconInst.setMatrixAt(beaconCount++, this.dummy.matrix);
        }
        if (coneCount < 24) {
          this.dummy.position.set(pt.x - rightX * 1.9, 0.31, pt.z - rightZ * 1.9);
          this.dummy.rotation.set(0, 0, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.coneInst.setMatrixAt(coneCount++, this.dummy.matrix);
        }
      }
    }

    this.slowBallastMesh.geometry.dispose();
    const ballastGeom = new THREE.BufferGeometry();
    if (ballastPos.length > 0) {
      ballastGeom.setAttribute('position', new THREE.Float32BufferAttribute(ballastPos, 3));
      ballastGeom.setAttribute('normal', new THREE.Float32BufferAttribute(ballastNorm, 3));
      ballastGeom.setAttribute('uv', new THREE.Float32BufferAttribute(ballastUv, 2));
      ballastGeom.computeBoundingBox();
      ballastGeom.computeBoundingSphere();
    }
    this.slowBallastMesh.geometry = ballastGeom;
    this.slowBallastMesh.visible = ballastPos.length > 0;

    this.coneInst.count = coneCount;
    this.coneInst.instanceMatrix.needsUpdate = true;
    this.barrierInst.count = barrierCount;
    this.barrierInst.instanceMatrix.needsUpdate = true;
    this.barrierPostInst.count = barrierPostCount;
    this.barrierPostInst.instanceMatrix.needsUpdate = true;
    this.signInst.count = startSignCount;
    this.signInst.instanceMatrix.needsUpdate = true;
    this.endSignInst.count = endSignCount;
    this.endSignInst.instanceMatrix.needsUpdate = true;
    this.warnSignInst.count = startSignCount;
    this.warnSignInst.instanceMatrix.needsUpdate = true;
    this.postInst.count = postCount;
    this.postInst.instanceMatrix.needsUpdate = true;
    this.zoneBeaconInst.count = beaconCount;
    this.zoneBeaconInst.instanceMatrix.needsUpdate = true;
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
    this.slowBallastMesh.geometry.dispose();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.group.clear();
  }
}
