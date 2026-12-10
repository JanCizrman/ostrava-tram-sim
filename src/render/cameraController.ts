import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ArticulatedPose } from '../core/index.ts';

export type CameraMode = 'free' | 'cab';

export class TramCameraController {
  readonly camera: THREE.PerspectiveCamera;
  private readonly orbit: OrbitControls;
  private mode: CameraMode = 'free';
  private lastAnchor = new THREE.Vector3();
  private initialized = false;

  constructor(domElement: HTMLElement, aspect: number) {
    this.camera = new THREE.PerspectiveCamera(62, aspect, 0.25, 2500);
    this.orbit = new OrbitControls(this.camera, domElement);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.08;
    this.orbit.maxPolarAngle = Math.PI * 0.485;
    this.orbit.minDistance = 6;
    this.orbit.maxDistance = 420;
  }

  getMode(): CameraMode {
    return this.mode;
  }

  toggleMode(): CameraMode {
    this.mode = this.mode === 'free' ? 'cab' : 'free';
    this.orbit.enabled = this.mode === 'free';
    if (this.mode === 'free') {
      // Reset orbit framing gracefully behind/above the tram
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
      const fwdX = Math.sin(pose.cabEye.heading);
      const fwdZ = Math.cos(pose.cabEye.heading);
      this.camera.position.set(pose.cabEye.x, 2.28, pose.cabEye.z);
      this.camera.lookAt(
        pose.cabEye.x + fwdX * 35,
        2.05,
        pose.cabEye.z + fwdZ * 35
      );
    }

    this.lastAnchor.set(anchorX, anchorY, anchorZ);
  }

  dispose(): void {
    this.orbit.dispose();
  }
}
