import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ArticulatedPose } from '../core/index.ts';

export type CameraMode = 'free' | 'cab';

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
  private dragLastX = 0;
  private dragLastY = 0;

  constructor(domElement: HTMLElement, aspect: number) {
    this.domElement = domElement;
    this.camera = new THREE.PerspectiveCamera(62, aspect, 0.25, 2500);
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
  }

  private readonly onPointerDown = (ev: PointerEvent): void => {
    if (this.mode !== 'cab' || ev.button !== 0) return;
    this.cabDragging = true;
    this.dragLastX = ev.clientX;
    this.dragLastY = ev.clientY;
  };

  private readonly onPointerMove = (ev: PointerEvent): void => {
    if (!this.cabDragging || this.mode !== 'cab') return;
    const dx = ev.clientX - this.dragLastX;
    const dy = ev.clientY - this.dragLastY;
    this.dragLastX = ev.clientX;
    this.dragLastY = ev.clientY;
    this.cabYawOffset = Math.max(-1.3, Math.min(1.3, this.cabYawOffset - dx * 0.0045));
    this.cabPitchOffset = Math.max(-0.42, Math.min(0.42, this.cabPitchOffset - dy * 0.0038));
  };

  private readonly onPointerUp = (): void => {
    this.cabDragging = false;
  };

  private readonly onDoubleClick = (): void => {
    if (this.mode === 'cab') {
      this.cabYawOffset = 0;
      this.cabPitchOffset = 0;
    }
  };

  getMode(): CameraMode {
    return this.mode;
  }

  toggleMode(): CameraMode {
    this.mode = this.mode === 'free' ? 'cab' : 'free';
    this.orbit.enabled = this.mode === 'free';
    this.cabYawOffset = 0;
    this.cabPitchOffset = 0;
    this.cabDragging = false;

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

  update(pose: ArticulatedPose): void {
    const anchorX = pose.joint.x;
    const anchorY = 1.8;
    const anchorZ = pose.joint.z;

    if (!this.initialized) {
      this.initialized = true;
      this.lastAnchor.set(anchorX, anchorY, anchorZ);
      const fwdX = Math.sin(pose.frontSection.heading);
      const fwdZ = Math.cos(pose.frontSection.heading);
      this.camera.position.set(
        anchorX - fwdX * 22 + 12,
        13,
        anchorZ - fwdZ * 22 + 12
      );
      this.orbit.target.copy(this.lastAnchor);
      this.orbit.update();
    }

    if (this.mode === 'free') {
      const dx = anchorX - this.lastAnchor.x;
      const dz = anchorZ - this.lastAnchor.z;
      this.camera.position.x += dx;
      this.camera.position.z += dz;
      this.orbit.target.set(anchorX, anchorY, anchorZ);
      this.orbit.update();
    } else {
      const yaw = pose.cabEye.heading + this.cabYawOffset;
      const cosPitch = Math.cos(this.cabPitchOffset);
      const fwdX = Math.sin(yaw) * cosPitch;
      const fwdY = Math.sin(this.cabPitchOffset);
      const fwdZ = Math.cos(yaw) * cosPitch;
      this.camera.position.set(pose.cabEye.x, 2.34, pose.cabEye.z);
      this.camera.lookAt(
        pose.cabEye.x + fwdX * 35,
        2.06 + fwdY * 35,
        pose.cabEye.z + fwdZ * 35
      );
    }

    this.lastAnchor.set(anchorX, anchorY, anchorZ);
  }

  dispose(): void {
    this.domElement.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.domElement.removeEventListener('dblclick', this.onDoubleClick);
    this.orbit.dispose();
  }
}
