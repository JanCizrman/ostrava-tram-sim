import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  FIRST_AID_STEP_LABELS,
  tramLocalToWorld,
  type ArticulatedPose,
  type OnFootTask,
  type TramWalkLayout,
} from '../core/index.ts';
import type { InteractableInfo } from './onFootMode.ts';
import type { PlayerToolKind } from './playerModel.ts';
import { getAiVehicleTextures, getHazardTextures } from './vehicleTextures.ts';

function makeColoredBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  hex: number
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color(hex);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function mergeColored(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  return merged ?? new THREE.BoxGeometry(0.1, 0.1, 0.1);
}

export type AmbulancePhase = 'idle' | 'arriving' | 'arrived' | 'leaving';

export class OnFootTaskVisuals {
  private readonly scene: THREE.Scene;
  private readonly sharedMat: THREE.MeshStandardMaterial;
  private readonly markerMat: THREE.MeshBasicMaterial;
  private readonly beaconMat: THREE.MeshStandardMaterial;

  private readonly spillMesh: THREE.Mesh;
  private readonly headlightMesh: THREE.Mesh;
  private readonly patientMesh: THREE.Mesh;
  private readonly luggageMesh: THREE.Mesh;
  private readonly brakeHandleMesh: THREE.Mesh;
  private readonly switchRingMesh: THREE.Mesh;
  private readonly markerMesh: THREE.Mesh;

  private readonly ambulanceGroup = new THREE.Group();
  private ambPhase: AmbulancePhase = 'idle';
  private ambPhaseSec = 0;
  private ambStartX = 0;
  private ambStartZ = 0;
  private ambParkX = 0;
  private ambParkZ = 0;
  private ambEndX = 0;
  private ambEndZ = 0;
  private ambArrivedSignaled = false;
  private ambClock = 0;

  private readonly disposables: { dispose(): void }[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.sharedMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.6,
      metalness: 0.15,
    });
    this.markerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    this.beaconMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 3.0,
      roughness: 0.2,
    });
    this.disposables.push(this.sharedMat, this.markerMat, this.beaconMat);

    const hazTex = getHazardTextures();
    const aiTex = getAiVehicleTextures();

    const cupMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazTex.coffeeCup,
      roughness: 0.45,
    });
    const firstAidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazTex.firstAidKit,
      roughness: 0.4,
    });
    const ambTexMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: aiTex.ambulanceSide,
      roughness: 0.34,
      metalness: 0.18,
      clearcoat: 0.65,
    });
    this.disposables.push(cupMat, firstAidMat, ambTexMat);

    // 1) Spilled coffee + textured cup + wrapper
    const spillGeom = mergeColored([
      makeColoredBox(0.55, 0.015, 0.48, 0, 0.01, 0, 0x451a03),
      makeColoredBox(0.16, 0.03, 0.12, -0.14, 0.02, -0.1, 0xfbbf24),
    ]);
    this.spillMesh = new THREE.Mesh(spillGeom, this.sharedMat);
    const cupMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.12, 10), cupMat);
    cupMesh.position.set(0.14, 0.06, 0.08);
    this.spillMesh.add(cupMesh);
    this.disposables.push(cupMesh.geometry);
    this.spillMesh.visible = false;

    // 2) Winter grime/frost decal on headlight / nose
    const hlGeom = mergeColored([
      makeColoredBox(1.8, 0.34, 0.08, 0, 0.96, 0, 0x475569),
      makeColoredBox(0.9, 0.22, 0.09, 0, 1.0, 0, 0xcbd5e1),
    ]);
    this.headlightMesh = new THREE.Mesh(hlGeom, this.sharedMat);
    this.headlightMesh.visible = false;

    // 3) Seated/kneeling passenger + textured red first-aid kit
    const patGeom = mergeColored([
      makeColoredBox(0.4, 0.52, 0.32, 0, 0.32, 0, 0x334155),
      makeColoredBox(0.24, 0.24, 0.24, 0, 0.72, 0.04, 0xf1c27d),
    ]);
    this.patientMesh = new THREE.Mesh(patGeom, this.sharedMat);
    const kitMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.14), firstAidMat);
    kitMesh.position.set(0.32, 0.12, 0.14);
    this.patientMesh.add(kitMesh);
    this.disposables.push(kitMesh.geometry);
    this.patientMesh.visible = false;

    // 4) Forgotten suitcase
    const lugGeom = mergeColored([
      makeColoredBox(0.44, 0.34, 0.24, 0, 0.17, 0, 0x1d4ed8),
      makeColoredBox(0.18, 0.08, 0.05, 0, 0.37, 0, 0x0f172a),
    ]);
    this.luggageMesh = new THREE.Mesh(lugGeom, this.sharedMat);
    this.luggageMesh.visible = false;

    // 5) Pulled emergency brake handle
    const brkGeom = mergeColored([
      makeColoredBox(0.12, 0.24, 0.08, 0, 0, 0, 0x991b1b),
      makeColoredBox(0.05, 0.22, 0.12, 0, -0.04, 0.07, 0xef4444),
    ]);
    this.brakeHandleMesh = new THREE.Mesh(brkGeom, this.sharedMat);
    this.brakeHandleMesh.visible = false;

    // 6) Frozen switch blade highlight ring
    const swGeom = new THREE.RingGeometry(0.45, 0.65, 20);
    swGeom.rotateX(-Math.PI * 0.5);
    this.switchRingMesh = new THREE.Mesh(swGeom, this.markerMat);
    this.switchRingMesh.visible = false;

    // 7) Shared pulsing marker above active task
    const markerGeom = new THREE.ConeGeometry(0.14, 0.28, 8);
    markerGeom.rotateX(Math.PI);
    this.markerMesh = new THREE.Mesh(markerGeom, this.markerMat);
    this.markerMesh.visible = false;

    // 8) IZS Ambulance (textured ZZS Battenburg body + wheels + 2 blue beacons)
    const ambVanGeom = new THREE.BoxGeometry(2.05, 1.55, 4.9);
    const ambBody = new THREE.Mesh(ambVanGeom, ambTexMat);
    ambBody.position.set(0, 1.05, 0);
    ambBody.castShadow = true;
    const ambGeom = mergeColored([
      makeColoredBox(1.85, 0.52, 0.08, 0, 1.48, 2.46, 0x0f172a), // windshield
      makeColoredBox(0.32, 0.4, 0.36, -0.96, 0.35, 1.5, 0x111827), // wheels
      makeColoredBox(0.32, 0.4, 0.36, 0.96, 0.35, 1.5, 0x111827),
      makeColoredBox(0.32, 0.4, 0.36, -0.96, 0.35, -1.5, 0x111827),
      makeColoredBox(0.32, 0.4, 0.36, 0.96, 0.35, -1.5, 0x111827),
    ]);
    const ambDetails = new THREE.Mesh(ambGeom, this.sharedMat);
    const beaconGeom = new THREE.BoxGeometry(0.24, 0.14, 0.24);
    const b1 = new THREE.Mesh(beaconGeom, this.beaconMat);
    b1.position.set(-0.55, 1.9, 1.8);
    const b2 = new THREE.Mesh(beaconGeom, this.beaconMat);
    b2.position.set(0.55, 1.9, 1.8);
    this.ambulanceGroup.add(ambBody, ambDetails, b1, b2);
    this.disposables.push(ambVanGeom);
    this.ambulanceGroup.visible = false;

    this.scene.add(
      this.spillMesh,
      this.headlightMesh,
      this.patientMesh,
      this.luggageMesh,
      this.brakeHandleMesh,
      this.switchRingMesh,
      this.markerMesh,
      this.ambulanceGroup
    );
    this.disposables.push(
      spillGeom,
      hlGeom,
      patGeom,
      lugGeom,
      brkGeom,
      swGeom,
      markerGeom,
      ambGeom,
      beaconGeom
    );
  }

  private resolveAnchorWorld(
    task: OnFootTask,
    pose: ArticulatedPose,
    layout: TramWalkLayout
  ): { readonly x: number; readonly y: number; readonly z: number; readonly heading: number } {
    if (task.anchor.space === 'world') {
      return {
        x: task.anchor.x ?? pose.frontSection.x,
        y: 0.05,
        z: task.anchor.z ?? pose.frontSection.z,
        heading: pose.frontSection.heading,
      };
    }
    const w = tramLocalToWorld(pose, task.anchor.v ?? 0, task.anchor.u ?? 0);
    const baseY = task.anchor.location === 'inside' ? layout.floorY : 0;
    return { x: w.x, y: baseY, z: w.z, heading: w.heading };
  }

  sync(
    tasks: readonly OnFootTask[],
    pose: ArticulatedPose,
    layout: TramWalkLayout,
    nowSec: number
  ): void {
    this.spillMesh.visible = false;
    this.headlightMesh.visible = false;
    this.patientMesh.visible = false;
    this.luggageMesh.visible = false;
    this.brakeHandleMesh.visible = false;
    this.switchRingMesh.visible = false;
    this.markerMesh.visible = false;

    let markerTarget: { x: number; y: number; z: number } | null = null;

    for (const task of tasks) {
      if (task.state !== 'active') continue;
      const w = this.resolveAnchorWorld(task, pose, layout);

      if (task.kind === 'cleanSpill') {
        this.spillMesh.position.set(w.x, w.y, w.z);
        this.spillMesh.rotation.y = w.heading;
        this.spillMesh.visible = true;
        markerTarget ??= { x: w.x, y: w.y + 0.75, z: w.z };
      } else if (task.kind === 'cleanHeadlight') {
        this.headlightMesh.position.set(w.x, 0.05, w.z);
        this.headlightMesh.rotation.y = w.heading;
        this.headlightMesh.visible = true;
        markerTarget ??= { x: w.x, y: 1.55, z: w.z };
      } else if (task.kind === 'firstAid') {
        this.patientMesh.position.set(w.x, w.y, w.z);
        this.patientMesh.rotation.y = w.heading + Math.PI;
        this.patientMesh.visible = true;
        markerTarget ??= { x: w.x, y: w.y + 1.45, z: w.z };
      } else if (task.kind === 'forgottenLuggage') {
        this.luggageMesh.position.set(w.x, w.y, w.z);
        this.luggageMesh.rotation.y = w.heading + 0.4;
        this.luggageMesh.visible = true;
        markerTarget ??= { x: w.x, y: w.y + 0.85, z: w.z };
      } else if (task.kind === 'releaseEmergencyBrake') {
        this.brakeHandleMesh.position.set(w.x, w.y + 1.15, w.z);
        this.brakeHandleMesh.rotation.y = w.heading;
        this.brakeHandleMesh.visible = true;
        markerTarget ??= { x: w.x, y: w.y + 1.58, z: w.z };
      } else if (task.kind === 'manualSwitch') {
        this.switchRingMesh.position.set(w.x, 0.24, w.z);
        this.switchRingMesh.visible = true;
        markerTarget ??= { x: w.x, y: 1.1, z: w.z };
      }
    }

    if (markerTarget) {
      const bob = Math.sin(nowSec * 4.5) * 0.1;
      this.markerMesh.position.set(markerTarget.x, markerTarget.y + bob, markerTarget.z);
      this.markerMesh.rotation.y = nowSec * 1.8;
      this.markerMesh.visible = true;
    }
  }

  buildInteractables(
    tasks: readonly OnFootTask[],
    pose: ArticulatedPose,
    layout: TramWalkLayout,
    doorsOpen: boolean
  ): InteractableInfo[] {
    const out: InteractableInfo[] = [];

    for (const task of tasks) {
      if (task.state !== 'active') continue;
      const w = this.resolveAnchorWorld(task, pose, layout);

      let label = 'Interakce';
      let toolKind: PlayerToolKind = null;
      let worldY = w.y + 0.7;
      let blockedReason: string | null = null;

      if (task.kind === 'cleanSpill') {
        label = 'Vyčistit rozlitou kávu';
        toolKind = 'rag';
        worldY = w.y + 0.4;
      } else if (task.kind === 'cleanHeadlight') {
        label = 'Očistit přední světlomety';
        toolKind = 'rag';
        worldY = 1.05;
      } else if (task.kind === 'firstAid') {
        const stepLabel = FIRST_AID_STEP_LABELS[task.step] ?? 'Předání sanitce';
        label = `První pomoc (${Math.min(task.step + 1, task.totalSteps)}/${task.totalSteps}): ${stepLabel}`;
        toolKind = 'medkit';
        worldY = w.y + 0.85;
        if (task.awaitingAmbulance) {
          blockedReason = 'Sanitka IZS je na cestě…';
        } else if (task.step === 0 && !doorsOpen) {
          blockedReason = 'Otevři dveře (E) pro přívod vzduchu';
        }
      } else if (task.kind === 'manualSwitch') {
        label = 'Přehodit výhybku tágem';
        toolKind = 'switchBar';
        worldY = 0.45;
      } else if (task.kind === 'releaseEmergencyBrake') {
        label = 'Uvolnit záchrannou brzdu';
        toolKind = null;
        worldY = w.y + 1.2;
      } else if (task.kind === 'forgottenLuggage') {
        label = 'Zkontrolovat zapomenuté zavazadlo';
        toolKind = null;
        worldY = w.y + 0.45;
      }

      out.push({
        id: task.id,
        label,
        worldX: w.x,
        worldY,
        worldZ: w.z,
        location: task.anchor.location,
        toolKind,
        holdProgress01: task.holdSec > 0 ? task.progressSec / task.holdSec : 0,
        blockedReason,
      });
    }

    return out;
  }

  startAmbulance(targetX: number, targetZ: number, heading: number): void {
    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const sideX = -Math.cos(heading);
    const sideZ = Math.sin(heading);

    // Park 9m beside tram on curb side, arriving from 70m behind and departing 70m ahead
    this.ambParkX = targetX + sideX * 9.0;
    this.ambParkZ = targetZ + sideZ * 9.0;
    this.ambStartX = this.ambParkX - fwdX * 70;
    this.ambStartZ = this.ambParkZ - fwdZ * 70;
    this.ambEndX = this.ambParkX + fwdX * 70;
    this.ambEndZ = this.ambParkZ + fwdZ * 70;

    this.ambPhase = 'arriving';
    this.ambPhaseSec = 0;
    this.ambArrivedSignaled = false;
    this.ambulanceGroup.position.set(this.ambStartX, 0, this.ambStartZ);
    this.ambulanceGroup.rotation.y = heading;
    this.ambulanceGroup.visible = true;
  }

  updateAmbulance(dt: number): { readonly phase: AmbulancePhase; readonly justArrived: boolean } {
    if (this.ambPhase === 'idle') {
      return { phase: 'idle', justArrived: false };
    }
    const clampedDt = Math.max(0, Math.min(0.1, dt));
    this.ambPhaseSec += clampedDt;
    this.ambClock += clampedDt;

    // Flashing blue emergency beacons
    const flash = Math.floor(this.ambClock * 6) % 2 === 0;
    this.beaconMat.emissiveIntensity = flash ? 3.8 : 0.3;

    let justArrived = false;
    if (this.ambPhase === 'arriving') {
      const t = Math.min(1, this.ambPhaseSec / 8.0);
      const ease = 1 - (1 - t) * (1 - t);
      this.ambulanceGroup.position.set(
        this.ambStartX + (this.ambParkX - this.ambStartX) * ease,
        0,
        this.ambStartZ + (this.ambParkZ - this.ambStartZ) * ease
      );
      if (t >= 1) {
        this.ambPhase = 'arrived';
        this.ambPhaseSec = 0;
      }
    } else if (this.ambPhase === 'arrived') {
      if (!this.ambArrivedSignaled) {
        this.ambArrivedSignaled = true;
        justArrived = true;
      }
      if (this.ambPhaseSec >= 4.0) {
        this.ambPhase = 'leaving';
        this.ambPhaseSec = 0;
      }
    } else if (this.ambPhase === 'leaving') {
      const t = Math.min(1, this.ambPhaseSec / 7.5);
      const ease = t * t;
      this.ambulanceGroup.position.set(
        this.ambParkX + (this.ambEndX - this.ambParkX) * ease,
        0,
        this.ambParkZ + (this.ambEndZ - this.ambParkZ) * ease
      );
      if (t >= 1) {
        this.ambPhase = 'idle';
        this.ambulanceGroup.visible = false;
      }
    }

    return { phase: this.ambPhase, justArrived };
  }

  getAmbulanceDistance(refX: number, refZ: number): number | null {
    if (this.ambPhase === 'idle') return null;
    return Math.hypot(this.ambulanceGroup.position.x - refX, this.ambulanceGroup.position.z - refZ);
  }

  reset(): void {
    this.spillMesh.visible = false;
    this.headlightMesh.visible = false;
    this.patientMesh.visible = false;
    this.luggageMesh.visible = false;
    this.brakeHandleMesh.visible = false;
    this.switchRingMesh.visible = false;
    this.markerMesh.visible = false;
    this.ambPhase = 'idle';
    this.ambArrivedSignaled = false;
    this.ambulanceGroup.visible = false;
  }

  dispose(): void {
    this.scene.remove(
      this.spillMesh,
      this.headlightMesh,
      this.patientMesh,
      this.luggageMesh,
      this.brakeHandleMesh,
      this.switchRingMesh,
      this.markerMesh,
      this.ambulanceGroup
    );
    for (const d of this.disposables) {
      d.dispose();
    }
  }
}
