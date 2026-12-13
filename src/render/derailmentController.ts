import * as THREE from 'three';
import {
  derailmentToArticulatedPose,
  startDerailment,
  stepDerailment,
  tramLocalToWorld,
  type ArticulatedPose,
  type DerailmentSimState,
  type MutableArticulatedPose,
} from '../core/index.ts';
import type { TramCameraController } from './cameraController.ts';
import type { StadlerTangoNF2 } from './tramModel.ts';

const SPARK_COUNT = 180;
const DUST_COUNT = 260;
const BOGIE_VS = [9.3, 3.1, -3.1, -9.3] as const;

export interface DerailmentUpdateResult {
  readonly pose: ArticulatedPose;
  readonly justStopped: boolean;
  readonly distanceM: number;
}

export class DerailmentController {
  private readonly scene: THREE.Scene;
  private readonly tram: StadlerTangoNF2;
  private readonly camera: TramCameraController;

  private sim: DerailmentSimState | null = null;
  private stoppedNotified = false;
  private shakeTimerSec = 0;
  private rngState = 0x73c91a2d;

  private readonly poseScratch: MutableArticulatedPose = {
    frontSection: { x: 0, z: 0, heading: 0 },
    rearSection: { x: 0, z: 0, heading: 0 },
    joint: { x: 0, z: 0, heading: 0 },
    cabEye: { x: 0, z: 0, heading: 0 },
  };

  // Sparks pool
  private readonly sparkPos = new Float32Array(SPARK_COUNT * 3);
  private readonly sparkVel = new Float32Array(SPARK_COUNT * 3);
  private readonly sparkLife = new Float32Array(SPARK_COUNT);
  private readonly sparkMaxLife = new Float32Array(SPARK_COUNT);
  private readonly sparkGeom: THREE.BufferGeometry;
  private readonly sparkMat: THREE.PointsMaterial;
  private readonly sparkPoints: THREE.Points;
  private sparkCursor = 0;

  // Dust pool
  private readonly dustPos = new Float32Array(DUST_COUNT * 3);
  private readonly dustVel = new Float32Array(DUST_COUNT * 3);
  private readonly dustLife = new Float32Array(DUST_COUNT);
  private readonly dustMaxLife = new Float32Array(DUST_COUNT);
  private readonly dustGeom: THREE.BufferGeometry;
  private readonly dustMat: THREE.PointsMaterial;
  private readonly dustPoints: THREE.Points;
  private dustCursor = 0;

  constructor(scene: THREE.Scene, tram: StadlerTangoNF2, camera: TramCameraController) {
    this.scene = scene;
    this.tram = tram;
    this.camera = camera;

    this.sparkGeom = new THREE.BufferGeometry();
    this.sparkGeom.setAttribute('position', new THREE.BufferAttribute(this.sparkPos, 3));
    this.sparkMat = new THREE.PointsMaterial({
      color: 0xffb347,
      size: 0.24,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sparkPoints = new THREE.Points(this.sparkGeom, this.sparkMat);
    this.sparkPoints.name = 'derail-sparks';
    this.sparkPoints.frustumCulled = false;
    this.sparkPoints.visible = false;
    this.scene.add(this.sparkPoints);

    this.dustGeom = new THREE.BufferGeometry();
    this.dustGeom.setAttribute('position', new THREE.BufferAttribute(this.dustPos, 3));
    this.dustMat = new THREE.PointsMaterial({
      color: 0x8b7e70,
      size: 0.92,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(this.dustGeom, this.dustMat);
    this.dustPoints.name = 'derail-dust';
    this.dustPoints.frustumCulled = false;
    this.dustPoints.visible = false;
    this.scene.add(this.dustPoints);
  }

  private nextRand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  begin(
    pose: ArticulatedPose,
    speedMs: number,
    curveCenterSide: 1 | -1,
    curveRadiusM: number
  ): void {
    this.sim = startDerailment(
      [pose.frontSection, pose.rearSection],
      [5.8, 5.8],
      speedMs,
      curveCenterSide,
      curveRadiusM
    );
    this.stoppedNotified = false;
    this.shakeTimerSec = 0;
    this.camera.triggerShake(0.55, 0.9);
  }

  isActive(): boolean {
    return this.sim !== null;
  }

  isStopped(): boolean {
    return this.sim?.stopped ?? false;
  }

  private emitBogieFx(pose: ArticulatedPose, sparkIntensity: number, dustIntensity: number): void {
    if (sparkIntensity > 0.05) {
      const count = Math.ceil(sparkIntensity * 10);
      for (let i = 0; i < count; i++) {
        const idx = this.sparkCursor;
        this.sparkCursor = (this.sparkCursor + 1) % SPARK_COUNT;
        const v = BOGIE_VS[idx & 3];
        const u = (idx & 4) === 0 ? -0.75 : 0.75;
        const w = tramLocalToWorld(pose, v, u);
        const i3 = idx * 3;
        this.sparkPos[i3] = w.x + (this.nextRand() - 0.5) * 0.25;
        this.sparkPos[i3 + 1] = 0.22 + this.nextRand() * 0.14;
        this.sparkPos[i3 + 2] = w.z + (this.nextRand() - 0.5) * 0.25;
        this.sparkVel[i3] = (this.nextRand() - 0.5) * 5.2;
        this.sparkVel[i3 + 1] = 1.4 + this.nextRand() * 3.1;
        this.sparkVel[i3 + 2] = (this.nextRand() - 0.5) * 5.2;
        this.sparkLife[idx] = 0;
        this.sparkMaxLife[idx] = 0.22 + this.nextRand() * 0.24;
      }
    }

    if (dustIntensity > 0.05) {
      const count = Math.ceil(dustIntensity * 8);
      for (let i = 0; i < count; i++) {
        const idx = this.dustCursor;
        this.dustCursor = (this.dustCursor + 1) % DUST_COUNT;
        const v = BOGIE_VS[idx & 3] + (this.nextRand() - 0.5) * 1.4;
        const u = (this.nextRand() - 0.5) * 1.8;
        const w = tramLocalToWorld(pose, v, u);
        const i3 = idx * 3;
        this.dustPos[i3] = w.x;
        this.dustPos[i3 + 1] = 0.26 + this.nextRand() * 0.2;
        this.dustPos[i3 + 2] = w.z;
        this.dustVel[i3] = (this.nextRand() - 0.5) * 1.4;
        this.dustVel[i3 + 1] = 0.45 + this.nextRand() * 0.55;
        this.dustVel[i3 + 2] = (this.nextRand() - 0.5) * 1.4;
        this.dustLife[idx] = 0;
        this.dustMaxLife[idx] = 0.8 + this.nextRand() * 0.7;
      }
    }
  }

  private stepFxPools(dt: number): void {
    let anySparks = false;
    for (let i = 0; i < SPARK_COUNT; i++) {
      if (this.sparkMaxLife[i] <= 0) continue;
      this.sparkLife[i] += dt;
      if (this.sparkLife[i] >= this.sparkMaxLife[i]) {
        this.sparkMaxLife[i] = 0;
        this.sparkPos[i * 3 + 1] = -999;
        continue;
      }
      anySparks = true;
      const i3 = i * 3;
      this.sparkVel[i3 + 1] -= 9.81 * dt;
      this.sparkPos[i3] += this.sparkVel[i3] * dt;
      this.sparkPos[i3 + 1] += this.sparkVel[i3 + 1] * dt;
      this.sparkPos[i3 + 2] += this.sparkVel[i3 + 2] * dt;
    }
    this.sparkPoints.visible = anySparks;
    if (anySparks) {
      this.sparkGeom.attributes.position.needsUpdate = true;
    }

    let anyDust = false;
    for (let i = 0; i < DUST_COUNT; i++) {
      if (this.dustMaxLife[i] <= 0) continue;
      this.dustLife[i] += dt;
      if (this.dustLife[i] >= this.dustMaxLife[i]) {
        this.dustMaxLife[i] = 0;
        this.dustPos[i * 3 + 1] = -999;
        continue;
      }
      anyDust = true;
      const i3 = i * 3;
      const drag = Math.exp(-2.2 * dt);
      this.dustVel[i3] *= drag;
      this.dustVel[i3 + 2] *= drag;
      this.dustPos[i3] += this.dustVel[i3] * dt;
      this.dustPos[i3 + 1] += this.dustVel[i3 + 1] * dt;
      this.dustPos[i3 + 2] += this.dustVel[i3 + 2] * dt;
    }
    this.dustPoints.visible = anyDust;
    if (anyDust) {
      this.dustGeom.attributes.position.needsUpdate = true;
    }
  }

  update(dt: number): DerailmentUpdateResult | null {
    if (!this.sim) return null;
    const clampedDt = Math.max(0.001, Math.min(0.1, dt));

    if (!this.sim.stopped) {
      stepDerailment(this.sim, clampedDt);
    }

    const pose = derailmentToArticulatedPose(this.sim, this.poseScratch);
    const f = this.sim.bodies[0];
    const r = this.sim.bodies[1] ?? f;

    this.tram.applyFreePose(
      { x: f.x, z: f.z, heading: f.heading, roll: f.roll, pitch: f.pitch },
      { x: r.x, z: r.z, heading: r.heading, roll: r.roll, pitch: r.pitch }
    );

    if (!this.sim.stopped) {
      this.emitBogieFx(pose, this.sim.sparkIntensity01, this.sim.dustIntensity01);
      this.shakeTimerSec += clampedDt;
      if (this.shakeTimerSec >= 0.1) {
        this.shakeTimerSec = 0;
        this.camera.triggerShake(0.12 + 0.35 * this.sim.sparkIntensity01, 0.25);
      }
    }
    this.stepFxPools(clampedDt);

    let justStopped = false;
    if (this.sim.stopped && !this.stoppedNotified) {
      this.stoppedNotified = true;
      justStopped = true;
    }

    return {
      pose,
      justStopped,
      distanceM: this.sim.derailedDistanceM,
    };
  }

  reset(): void {
    this.sim = null;
    this.stoppedNotified = false;
    this.shakeTimerSec = 0;
    this.sparkMaxLife.fill(0);
    this.dustMaxLife.fill(0);
    this.sparkPoints.visible = false;
    this.dustPoints.visible = false;
    this.tram.clearFreePose();
  }

  dispose(): void {
    this.scene.remove(this.sparkPoints);
    this.sparkGeom.dispose();
    this.sparkMat.dispose();
    this.scene.remove(this.dustPoints);
    this.dustGeom.dispose();
    this.dustMat.dispose();
  }
}
