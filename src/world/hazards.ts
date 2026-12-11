import * as THREE from 'three';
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

function createSlow15SignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('15', 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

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
  private readonly signInst: THREE.InstancedMesh;
  private readonly postInst: THREE.InstancedMesh;
  private readonly hazardCarInst: THREE.InstancedMesh;
  private readonly hazardBlinkerInst: THREE.InstancedMesh;
  private readonly hazardPedInst: THREE.InstancedMesh;

  private readonly blinkerMat: THREE.MeshStandardMaterial;
  private readonly dummy = new THREE.Object3D();

  constructor() {
    this.group.name = 'world-hazards';

    const coneGeom = new THREE.ConeGeometry(0.19, 0.58, 8);
    const coneMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x9a3412,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
    const signTex = createSlow15SignTexture();
    const signGeom = new THREE.BoxGeometry(0.62, 0.62, 0.06);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      roughness: 0.45,
      emissive: 0xfacc15,
      emissiveIntensity: 0.25,
    });
    const postGeom = new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.5 });

    const carBodyGeom = new THREE.BoxGeometry(1.78, 1.15, 4.2);
    const carMat = new THREE.MeshPhysicalMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.28,
      clearcoat: 0.65,
    });
    const blinkerGeom = new THREE.BoxGeometry(0.22, 0.14, 0.12);
    this.blinkerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
    });
    const pedGeom = new THREE.CylinderGeometry(0.22, 0.26, 1.65, 8);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.72,
    });

    this.coneInst = new THREE.InstancedMesh(coneGeom, coneMat, 48);
    this.signInst = new THREE.InstancedMesh(signGeom, signMat, 8);
    this.postInst = new THREE.InstancedMesh(postGeom, postMat, 8);
    this.hazardCarInst = new THREE.InstancedMesh(carBodyGeom, carMat, 6);
    this.hazardBlinkerInst = new THREE.InstancedMesh(blinkerGeom, this.blinkerMat, 24);
    this.hazardPedInst = new THREE.InstancedMesh(pedGeom, pedMat, 6);

    for (const inst of [
      this.coneInst,
      this.signInst,
      this.postInst,
      this.hazardCarInst,
      this.hazardBlinkerInst,
      this.hazardPedInst,
    ]) {
      inst.frustumCulled = false;
      inst.count = 0;
      this.group.add(inst);
    }

    this.textures.push(signTex);
    this.geometries.push(coneGeom, signGeom, postGeom, carBodyGeom, blinkerGeom, pedGeom);
    this.materials.push(coneMat, signMat, postMat, carMat, this.blinkerMat, pedMat);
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

          this.dummy.position.set(sx, 2.1, sz);
          this.dummy.updateMatrix();
          this.signInst.setMatrixAt(signCount, this.dummy.matrix);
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
        this.dummy.position.set(cx - rightX * 1.65, 0.29, cz - rightZ * 1.65);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.coneInst.setMatrixAt(coneCount++, this.dummy.matrix);
      }
    }

    this.coneInst.count = coneCount;
    this.coneInst.instanceMatrix.needsUpdate = true;
    this.signInst.count = signCount;
    this.signInst.instanceMatrix.needsUpdate = true;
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
          this.dummy.position.set(h.x, 0.72, h.z);
          this.dummy.rotation.set(0, h.heading + 0.32, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();
          this.hazardCarInst.setMatrixAt(carCount++, this.dummy.matrix);

          const blinkOn = h.state === 'active' && Math.sin(h.blinkerPhase * Math.PI) > 0;
          if (blinkOn) anyBlinkOn = true;
          if (blinkOn && blinkerCount + 4 <= 24) {
            const parentMat = this.dummy.matrix.clone();
            for (const [lx, lz] of [
              [-0.75, 2.1],
              [0.75, 2.1],
              [-0.75, -2.1],
              [0.75, -2.1],
            ]) {
              this.dummy.position.set(lx, 0.1, lz);
              this.dummy.rotation.set(0, 0, 0);
              this.dummy.scale.set(1, 1, 1);
              this.dummy.updateMatrix();
              this.dummy.matrix.premultiply(parentMat);
              this.hazardBlinkerInst.setMatrixAt(blinkerCount++, this.dummy.matrix);
            }
          }
        }
      } else if (pedCount < 6) {
        this.dummy.position.set(h.x, 0.85, h.z);
        this.dummy.rotation.set(0, h.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.hazardPedInst.setMatrixAt(pedCount++, this.dummy.matrix);
      }
    }

    this.hazardCarInst.count = carCount;
    this.hazardCarInst.instanceMatrix.needsUpdate = true;
    this.hazardBlinkerInst.count = blinkerCount;
    this.hazardBlinkerInst.instanceMatrix.needsUpdate = true;
    this.hazardPedInst.count = pedCount;
    this.hazardPedInst.instanceMatrix.needsUpdate = true;
    this.blinkerMat.emissiveIntensity = anyBlinkOn ? 2.8 : 0.4;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.group.clear();
  }
}
