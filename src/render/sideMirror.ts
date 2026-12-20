import * as THREE from 'three';
import { computeSideMirrorAutoState, type ArticulatedPose } from '../core/index.ts';

export const SIDE_MIRROR_WIDTH = 360;
export const SIDE_MIRROR_HEIGHT = 220;
const MIRROR_UPDATE_INTERVAL_MS = 33.3; // 30 Hz
const MIRROR_RIGHT_PX = 16;
const MIRROR_BOTTOM_PX = 252;

/**
 * Live right-side cab door / platform mirror camera (`360x220` @ 30 Hz)
 * optimized for GTX 1650 by disabling shadow map updates during the mirror pass
 * and blitting via scissor/viewport after the main frame.
 */
export class SideMirrorRenderer {
  readonly camera: THREE.PerspectiveCamera;
  private readonly renderTarget: THREE.WebGLRenderTarget;
  private readonly blitScene: THREE.Scene;
  private readonly blitCamera: THREE.OrthographicCamera;
  private readonly blitMesh: THREE.Mesh;
  private readonly blitMat: THREE.MeshBasicMaterial;
  private readonly frameEl: HTMLDivElement;
  private readonly statusDotEl: HTMLElement;

  private visible = false;
  private manualOverride: boolean | null = null;
  private lastRenderMs = -Infinity;
  private hasRenderedFrame = false;
  private disposed = false;

  private readonly prevViewportScratch = new THREE.Vector4();
  private readonly prevScissorScratch = new THREE.Vector4();
  private readonly prevVisScratch: { obj: THREE.Object3D; visible: boolean }[] = [];

  constructor(container: HTMLElement) {
    this.camera = new THREE.PerspectiveCamera(56, SIDE_MIRROR_WIDTH / SIDE_MIRROR_HEIGHT, 0.25, 110);
    this.renderTarget = new THREE.WebGLRenderTarget(SIDE_MIRROR_WIDTH, SIDE_MIRROR_HEIGHT, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
    });

    this.blitScene = new THREE.Scene();
    this.blitCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.blitMat = new THREE.MeshBasicMaterial({
      map: this.renderTarget.texture,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.PlaneGeometry(2, 2);
    this.blitMesh = new THREE.Mesh(quad, this.blitMat);
    this.blitMesh.frustumCulled = false;
    this.blitScene.add(this.blitMesh);

    this.frameEl = document.createElement('div');
    this.frameEl.setAttribute('data-role', 'side-mirror-frame');
    this.frameEl.style.cssText = [
      'position:fixed',
      `right:${MIRROR_RIGHT_PX}px`,
      `bottom:${MIRROR_BOTTOM_PX}px`,
      `width:${SIDE_MIRROR_WIDTH}px`,
      `height:${SIDE_MIRROR_HEIGHT}px`,
      'z-index:106',
      'pointer-events:none',
      'border-radius:10px',
      'border:2px solid rgba(45, 212, 191, 0.72)',
      'box-shadow:0 14px 34px rgba(0,0,0,0.62), inset 0 0 0 1px rgba(255,255,255,0.08)',
      'box-sizing:border-box',
      'opacity:0',
      'transform:translateX(18px)',
      'transition:opacity 180ms ease, transform 180ms ease',
      'overflow:hidden',
    ].join(';');

    this.frameEl.innerHTML = `
      <div style="position:absolute;top:0;left:0;right:0;height:24px;padding:0 9px;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(180deg,rgba(4,10,18,0.88),rgba(4,10,18,0.35));font-family:system-ui,sans-serif;font-size:10.5px;font-weight:800;color:#e2e8f0;letter-spacing:0.03em;">
        <span style="display:inline-flex;align-items:center;gap:5px;">
          <span data-role="mirror-dot" style="width:7px;height:7px;border-radius:50%;background:#2dd4bf;box-shadow:0 0 6px #2dd4bf;"></span>
          ZRCÁTKO DVEŘÍ
        </span>
        <span style="color:#94a3b8;font-size:10px;">[R]</span>
      </div>
    `;
    this.statusDotEl = this.frameEl.querySelector('[data-role="mirror-dot"]')!;
    container.appendChild(this.frameEl);
  }

  isVisible(): boolean {
    return this.visible;
  }

  setSuppressed(suppressed: boolean): void {
    this.frameEl.style.display = suppressed ? 'none' : 'block';
  }

  toggleManual(): boolean {
    const next = !this.visible;
    this.manualOverride = next;
    this.setVisibleInternal(next);
    return this.visible;
  }

  updateAutoState(speedKmh: number, nearStop: boolean, doorsOpen: boolean): void {
    const res = computeSideMirrorAutoState(
      speedKmh,
      nearStop,
      doorsOpen,
      this.visible,
      this.manualOverride
    );
    this.manualOverride = res.nextManualOverride;
    if (res.visible !== this.visible) {
      this.setVisibleInternal(res.visible);
    }
    this.statusDotEl.style.background = doorsOpen ? '#4ade80' : '#2dd4bf';
  }

  private setVisibleInternal(visible: boolean): void {
    this.visible = visible;
    this.frameEl.style.opacity = visible ? '1' : '0';
    this.frameEl.style.transform = visible ? 'translateX(0)' : 'translateX(18px)';
    if (!visible) {
      this.hasRenderedFrame = false;
    }
  }

  /**
   * Positions the secondary camera on the tram's right-front exterior mirror arm
   * looking back along the right-side passenger doors and platform edge.
   */
  updateCameraFromPose(pose: ArticulatedPose, noseOffsetMeters = 5.2): void {
    const h = pose.frontSection.heading;
    const sinH = Math.sin(h);
    const cosH = Math.cos(h);
    // In Three.js rotation.y = h: local +Z = (sinH, cosH), local -X (driver's right) = (-cosH, sinH)
    const rightX = -cosH;
    const rightZ = sinH;

    const camForwardZ = Math.max(2.6, noseOffsetMeters * 0.48);
    const camX = pose.frontSection.x + rightX * 1.42 + sinH * camForwardZ;
    const camZ = pose.frontSection.z + rightZ * 1.42 + cosH * camForwardZ;

    const lookBackZ = camForwardZ - 14.5;
    const targetX = pose.frontSection.x + rightX * 1.18 + sinH * lookBackZ;
    const targetZ = pose.frontSection.z + rightZ * 1.18 + cosH * lookBackZ;

    this.camera.position.set(camX, 2.32, camZ);
    this.camera.lookAt(targetX, 1.38, targetZ);
    this.camera.updateMatrixWorld();
  }

  renderIfDue(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    nowMs: number,
    excludedObjects?: readonly THREE.Object3D[]
  ): void {
    if (this.disposed || !this.visible) {
      return;
    }
    if (nowMs - this.lastRenderMs < MIRROR_UPDATE_INTERVAL_MS && this.hasRenderedFrame) {
      return;
    }

    const prevTarget = renderer.getRenderTarget();
    const prevShadowEnabled = renderer.shadowMap.enabled;
    const prevAutoClear = renderer.autoClear;
    const prevVisibility = this.prevVisScratch;
    prevVisibility.length = 0;

    if (excludedObjects) {
      for (let i = 0; i < excludedObjects.length; i++) {
        const obj = excludedObjects[i];
        prevVisibility.push({ obj, visible: obj.visible });
        obj.visible = false;
      }
    }

    try {
      renderer.shadowMap.enabled = false;
      renderer.autoClear = true;
      renderer.setRenderTarget(this.renderTarget);
      renderer.clear(true, true, false);
      renderer.render(scene, this.camera);
      this.lastRenderMs = nowMs;
      this.hasRenderedFrame = true;
    } finally {
      for (let i = 0; i < prevVisibility.length; i++) {
        const entry = prevVisibility[i];
        entry.obj.visible = entry.visible;
      }
      prevVisibility.length = 0;
      renderer.setRenderTarget(prevTarget);
      renderer.shadowMap.enabled = prevShadowEnabled;
      renderer.autoClear = prevAutoClear;
    }
  }

  renderOverlay(
    renderer: THREE.WebGLRenderer,
    viewportWidth: number,
    viewportHeight: number,
    suppressed = false
  ): void {
    if (this.disposed || !this.visible || !this.hasRenderedFrame || suppressed) {
      return;
    }

    const x = Math.max(0, viewportWidth - MIRROR_RIGHT_PX - SIDE_MIRROR_WIDTH);
    const y = Math.max(0, MIRROR_BOTTOM_PX);
    if (x + SIDE_MIRROR_WIDTH > viewportWidth || y + SIDE_MIRROR_HEIGHT > viewportHeight) {
      return;
    }

    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevScissorTest = renderer.getScissorTest();
    const prevViewport = this.prevViewportScratch;
    const prevScissor = this.prevScissorScratch;
    renderer.getViewport(prevViewport);
    renderer.getScissor(prevScissor);

    try {
      renderer.setRenderTarget(null);
      renderer.autoClear = false;
      renderer.setScissorTest(true);
      renderer.setViewport(x, y, SIDE_MIRROR_WIDTH, SIDE_MIRROR_HEIGHT);
      renderer.setScissor(x, y, SIDE_MIRROR_WIDTH, SIDE_MIRROR_HEIGHT);
      renderer.render(this.blitScene, this.blitCamera);
    } finally {
      renderer.setViewport(prevViewport);
      renderer.setScissor(prevScissor);
      renderer.setScissorTest(prevScissorTest);
      renderer.autoClear = prevAutoClear;
      renderer.setRenderTarget(prevTarget);
    }
  }

  dispose(): void {
    this.disposed = true;
    this.renderTarget.dispose();
    this.blitMesh.geometry.dispose();
    this.blitMat.dispose();
    this.frameEl.remove();
  }
}
