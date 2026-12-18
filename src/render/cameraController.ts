import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ArticulatedPose } from '../core/index.ts';
import {
  CAMERA_FAR,
  CAMERA_NEAR_CAB,
  CAMERA_NEAR_EXTERIOR,
} from './surfaceLayers.ts';

export type CameraMode = 'cab' | 'chase' | 'free';

export interface CabMotionParams {
  readonly dt: number;
  readonly speedMs: number;
  readonly accelMs2: number;
  readonly inSwitchZone: boolean;
}

export class TramCameraController {
  readonly camera: THREE.PerspectiveCamera;
  private readonly domElement: HTMLElement;
  private readonly orbit: OrbitControls;
  private mode: CameraMode = 'free';
  private lastAnchor = new THREE.Vector3();
  private initialized = false;

  private cabYawOffset = 0;
  private cabPitchOffset = 0;
  private cabDragging = false;
  private cabIdleSinceDragSec = 0;
  private externalControl = false;
  private dragLastX = 0;
  private dragLastY = 0;

  private smoothedPitch = 0;
  private smoothedRoll = 0;
  private smoothedBounceY = 0;
  private railJointAccum = 0;
  private chaseDirX = 0;
  private chaseDirZ = 1;
  private shakeTimeRemainingSec = 0;
  private shakeIntensity = 0;
  private shakePhase = 0;

  constructor(domElement: HTMLElement, aspect: number) {
    this.domElement = domElement;
    this.camera = new THREE.PerspectiveCamera(62, aspect, CAMERA_NEAR_EXTERIOR, CAMERA_FAR);
    this.orbit = new OrbitControls(this.camera, domElement);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.08;
    this.orbit.maxPolarAngle = Math.PI * 0.485;
    this.orbit.minDistance = 6;
    this.orbit.maxDistance = 420;

    domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    domElement.addEventListener('dblclick', this.onDoubleClick);
    domElement.addEventListener('contextmenu', this.onContextMenu);
  }

  private readonly onContextMenu = (ev: MouseEvent): void => {
    if (this.mode === 'cab' || this.externalControl) {
      ev.preventDefault();
    }
  };

  private readonly onPointerDown = (ev: PointerEvent): void => {
    if (this.externalControl || this.mode !== 'cab' || (ev.button !== 0 && ev.button !== 2)) return;
    this.cabDragging = true;
    this.cabIdleSinceDragSec = 0;
    this.dragLastX = ev.clientX;
    this.dragLastY = ev.clientY;
  };

  private readonly onPointerMove = (ev: PointerEvent): void => {
    if (!this.cabDragging || this.mode !== 'cab' || this.externalControl) return;
    const dx = ev.clientX - this.dragLastX;
    const dy = ev.clientY - this.dragLastY;
    this.dragLastX = ev.clientX;
    this.dragLastY = ev.clientY;
    this.cabIdleSinceDragSec = 0;
    this.cabYawOffset = Math.max(-1.75, Math.min(1.75, this.cabYawOffset - dx * 0.0045));
    this.cabPitchOffset = Math.max(-0.42, Math.min(0.6, this.cabPitchOffset - dy * 0.0038));
  };

  private readonly onPointerUp = (): void => {
    this.cabDragging = false;
  };

  private readonly onDoubleClick = (): void => {
    if (this.mode === 'cab') {
      this.cabYawOffset = 0;
      this.cabPitchOffset = 0;
      this.cabIdleSinceDragSec = 0;
    }
  };

  setExternalControl(active: boolean): void {
    this.externalControl = active;
    this.cabDragging = false;
    this.orbit.enabled = !active && this.mode === 'free';
    if (!active) {
      const targetNear = this.mode === 'cab' ? CAMERA_NEAR_CAB : CAMERA_NEAR_EXTERIOR;
      if (this.camera.near !== targetNear) {
        this.camera.near = targetNear;
        this.camera.updateProjectionMatrix();
      }
    }
  }

  isExternalControl(): boolean {
    return this.externalControl;
  }

  triggerShake(intensity: number, durationSec: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTimeRemainingSec = Math.max(this.shakeTimeRemainingSec, durationSec);
  }

  getMode(): CameraMode {
    return this.mode;
  }

  getModeLabel(): string {
    switch (this.mode) {
      case 'cab':
        return 'Kabina řidiče';
      case 'chase':
        return 'Sledovací';
      case 'free':
      default:
        return 'Volná kamera';
    }
  }

  toggleMode(): CameraMode {
    // Cycle order: cab -> chase -> free -> cab
    if (this.mode === 'free') {
      this.mode = 'cab';
    } else if (this.mode === 'cab') {
      this.mode = 'chase';
    } else {
      this.mode = 'free';
    }

    this.orbit.enabled = this.mode === 'free';
    this.cabYawOffset = 0;
    this.cabPitchOffset = 0;
    this.cabDragging = false;

    const targetFov = this.mode === 'cab' ? 74 : 62;
    const targetNear = this.mode === 'cab' ? CAMERA_NEAR_CAB : CAMERA_NEAR_EXTERIOR;
    if (this.camera.fov !== targetFov || this.camera.near !== targetNear) {
      this.camera.fov = targetFov;
      this.camera.near = targetNear;
      this.camera.updateProjectionMatrix();
    }

    if (this.mode === 'free') {
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      dir.y = 0;
      if (dir.lengthSq() < 1e-4) {
        dir.set(0, 0, 1);
      }
      dir.normalize();
      this.camera.position.set(
        this.lastAnchor.x - dir.x * 24 + 10,
        14,
        this.lastAnchor.z - dir.z * 24 + 10
      );
      this.orbit.target.copy(this.lastAnchor);
      this.orbit.update();
    }
    return this.mode;
  }

  setAspect(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  update(pose: ArticulatedPose, motion?: CabMotionParams): void {
    const anchorX = pose.joint.x;
    const anchorY = 1.8;
    const anchorZ = pose.joint.z;

    const fwdX = Math.sin(pose.frontSection.heading);
    const fwdZ = Math.cos(pose.frontSection.heading);

    if (!this.initialized) {
      this.initialized = true;
      this.lastAnchor.set(anchorX, anchorY, anchorZ);
      this.chaseDirX = fwdX;
      this.chaseDirZ = fwdZ;
      this.camera.position.set(
        anchorX - fwdX * 22 + 12,
        13,
        anchorZ - fwdZ * 22 + 12
      );
      this.orbit.target.copy(this.lastAnchor);
      this.orbit.update();
    }

    const dt = Math.max(0.001, Math.min(0.1, motion?.dt ?? 0.016));
    const speedMs = motion?.speedMs ?? 0;
    const accelMs2 = motion?.accelMs2 ?? 0;
    const inSwitch = motion?.inSwitchZone ?? false;

    if (this.externalControl) {
      if (this.shakeTimeRemainingSec > 0) {
        this.shakeTimeRemainingSec = Math.max(0, this.shakeTimeRemainingSec - dt);
        if (this.shakeTimeRemainingSec === 0) this.shakeIntensity = 0;
      }
      this.lastAnchor.set(anchorX, anchorY, anchorZ);
      return;
    }

    if (this.mode === 'cab' && !this.cabDragging) {
      this.cabIdleSinceDragSec += dt;
      if (this.cabIdleSinceDragSec >= 1.5) {
        const recenter = Math.min(1, dt * 1.8);
        this.cabYawOffset += (0 - this.cabYawOffset) * recenter;
        this.cabPitchOffset += (0 - this.cabPitchOffset) * recenter;
      }
    }

    // Smoothly track tram direction for chase camera
    const chaseLerp = Math.min(1, dt * 4.5);
    this.chaseDirX += (fwdX - this.chaseDirX) * chaseLerp;
    this.chaseDirZ += (fwdZ - this.chaseDirZ) * chaseLerp;
    const dirLen = Math.hypot(this.chaseDirX, this.chaseDirZ) || 1;
    this.chaseDirX /= dirLen;
    this.chaseDirZ /= dirLen;

    // Physical suspension pitch/bounce in cab
    this.railJointAccum += Math.abs(speedMs) * dt;
    const jointPulse =
      Math.abs(speedMs) > 0.5
        ? Math.sin((this.railJointAccum / 11.2) * Math.PI * 2) * 0.0055 * Math.min(1, Math.abs(speedMs) / 8)
        : 0;
    const switchJolt =
      inSwitch && Math.abs(speedMs) > 0.6
        ? Math.sin(this.railJointAccum * 6.0) * 0.018
        : 0;
    const targetPitch = Math.max(-0.025, Math.min(0.025, -accelMs2 * 0.009));
    const headingDiff = Math.atan2(
      Math.sin(pose.frontSection.heading - pose.rearSection.heading),
      Math.cos(pose.frontSection.heading - pose.rearSection.heading)
    );
    const targetRoll = Math.max(-0.018, Math.min(0.018, headingDiff * 0.08));
    const targetBounce = jointPulse + switchJolt;

    const damp = Math.min(1, dt * 8.5);
    this.smoothedPitch += (targetPitch - this.smoothedPitch) * damp;
    this.smoothedRoll += (targetRoll - this.smoothedRoll) * damp;
    this.smoothedBounceY += (targetBounce - this.smoothedBounceY) * damp;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimeRemainingSec > 0) {
      this.shakeTimeRemainingSec = Math.max(0, this.shakeTimeRemainingSec - dt);
      this.shakePhase += dt * 52;
      const amp = this.shakeIntensity * Math.min(1, this.shakeTimeRemainingSec * 2.5);
      shakeX = Math.sin(this.shakePhase) * amp;
      shakeY = Math.cos(this.shakePhase * 1.37) * amp * 0.7;
      if (this.shakeTimeRemainingSec === 0) {
        this.shakeIntensity = 0;
      }
    }

    if (this.mode === 'free') {
      const dx = anchorX - this.lastAnchor.x;
      const dz = anchorZ - this.lastAnchor.z;
      this.camera.position.x += dx;
      this.camera.position.z += dz;
      this.orbit.target.set(anchorX, anchorY, anchorZ);
      this.orbit.update();
    } else if (this.mode === 'chase') {
      const targetCamX = anchorX - this.chaseDirX * 16.5;
      const targetCamZ = anchorZ - this.chaseDirZ * 16.5;
      const camLerp = Math.min(1, dt * 6.5);
      this.camera.position.x += (targetCamX - this.camera.position.x) * camLerp;
      this.camera.position.y += (5.8 - this.camera.position.y) * camLerp;
      this.camera.position.z += (targetCamZ - this.camera.position.z) * camLerp;
      this.camera.lookAt(
        anchorX + this.chaseDirX * 7.5,
        2.1,
        anchorZ + this.chaseDirZ * 7.5
      );
    } else {
      const yaw = pose.cabEye.heading + this.cabYawOffset;
      const pitch = this.cabPitchOffset + this.smoothedPitch;
      const cosPitch = Math.cos(pitch);
      const lookX = Math.sin(yaw) * cosPitch;
      const lookY = Math.sin(pitch);
      const lookZ = Math.cos(yaw) * cosPitch;
      const eyeY = 2.34 + this.smoothedBounceY + shakeY;
      // Step 0.42m back from windshield plane so desk, lever, lamps, mirrors & overhead panel are framed
      const eyeX = pose.cabEye.x - Math.sin(pose.cabEye.heading) * 0.42 + shakeX;
      const eyeZ = pose.cabEye.z - Math.cos(pose.cabEye.heading) * 0.42;

      this.camera.position.set(eyeX, eyeY, eyeZ);
      this.camera.up.set(
        -Math.cos(yaw) * Math.sin(this.smoothedRoll),
        Math.cos(this.smoothedRoll),
        Math.sin(yaw) * Math.sin(this.smoothedRoll)
      );
      this.camera.lookAt(
        eyeX + lookX * 35,
        2.00 + lookY * 35,
        eyeZ + lookZ * 35
      );
    }

    if (this.mode !== 'cab') {
      this.camera.up.set(0, 1, 0);
    }

    this.lastAnchor.set(anchorX, anchorY, anchorZ);
  }

  dispose(): void {
    this.domElement.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.domElement.removeEventListener('dblclick', this.onDoubleClick);
    this.domElement.removeEventListener('contextmenu', this.onContextMenu);
    this.orbit.dispose();
  }
}
