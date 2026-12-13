import * as THREE from 'three';
import { CAMERA_NEAR_CAB } from './surfaceLayers.ts';

export const PHOTO_MODE_MIN_FOV = 24;
export const PHOTO_MODE_MAX_FOV = 95;
export const PHOTO_MODE_DEFAULT_FOV = 55;
export const PHOTO_MODE_MIN_Y = 0.4;

export interface PhotoMoveInput {
  readonly forward: number;
  readonly right: number;
  readonly up: number;
  readonly boost?: boolean;
}

/**
 * Pure, DOM-free state machine for Photo Mode (F9) so movement, FOV clamping,
 * and toggle behavior are deterministically unit-testable in Node.
 */
export class PhotoModeState {
  active = false;
  fov = PHOTO_MODE_DEFAULT_FOV;
  yaw = 0;
  pitch = -0.08;
  readonly position = { x: 0, y: 2.2, z: 0 };

  toggle(initialPose?: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly yaw: number;
    readonly pitch?: number;
    readonly fov?: number;
  }): boolean {
    this.active = !this.active;
    if (this.active && initialPose) {
      this.position.x = initialPose.x;
      this.position.y = Math.max(PHOTO_MODE_MIN_Y, initialPose.y);
      this.position.z = initialPose.z;
      this.yaw = initialPose.yaw;
      this.pitch = Math.max(-1.45, Math.min(1.45, initialPose.pitch ?? -0.08));
      this.fov = Math.max(
        PHOTO_MODE_MIN_FOV,
        Math.min(PHOTO_MODE_MAX_FOV, initialPose.fov ?? PHOTO_MODE_DEFAULT_FOV)
      );
    }
    return this.active;
  }

  adjustFov(deltaDegrees: number): number {
    this.fov = Math.max(
      PHOTO_MODE_MIN_FOV,
      Math.min(PHOTO_MODE_MAX_FOV, this.fov + deltaDegrees)
    );
    return this.fov;
  }

  look(deltaYaw: number, deltaPitch: number): void {
    this.yaw += deltaYaw;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + deltaPitch));
  }

  stepMove(input: PhotoMoveInput, dt: number): void {
    if (!this.active || dt <= 0) return;
    const speed = input.boost ? 24 : 9.5;
    const step = speed * Math.min(0.1, dt);

    // Camera looks along (-sin(yaw), sin(pitch), -cos(yaw)) in Three.js YXZ convention
    const fwdX = -Math.sin(this.yaw) * Math.cos(this.pitch);
    const fwdY = Math.sin(this.pitch);
    const fwdZ = -Math.cos(this.yaw) * Math.cos(this.pitch);

    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    this.position.x += (fwdX * input.forward + rightX * input.right) * step;
    this.position.y = Math.max(
      PHOTO_MODE_MIN_Y,
      this.position.y + (fwdY * input.forward + input.up) * step
    );
    this.position.z += (fwdZ * input.forward + rightZ * input.right) * step;
  }
}

export interface PhotoModeControllerOptions {
  readonly container: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly camera: THREE.PerspectiveCamera;
  readonly onRenderFrame: () => void;
  readonly onExitRequested: () => void;
}

/**
 * Interactive 3D Photo Mode (F9): freezes simulation, hides 2D HUD, unlocks free camera
 * (WASD + Q/E + mouse drag + wheel FOV), and exports clean PNG screenshots.
 */
export class PhotoModeController {
  readonly state = new PhotoModeState();
  private readonly barEl: HTMLDivElement;
  private readonly fovLabelEl: HTMLSpanElement;
  private readonly captureBtnEl: HTMLButtonElement;
  private readonly keysDown = new Set<string>();
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private savedFov = 62;
  private savedNear = 0.35;
  private disposed = false;

  constructor(private readonly opts: PhotoModeControllerOptions) {
    this.barEl = document.createElement('div');
    this.barEl.setAttribute('data-role', 'photo-mode-bar');
    this.barEl.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:18px',
      'transform:translateX(-50%)',
      'display:none',
      'align-items:center',
      'gap:14px',
      'padding:10px 16px',
      'border-radius:12px',
      'background:rgba(10, 15, 28, 0.84)',
      'border:1px solid rgba(56, 189, 248, 0.35)',
      'backdrop-filter:blur(8px)',
      'color:#e2e8f0',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:13px',
      'z-index:210',
      'box-shadow:0 10px 28px rgba(0,0,0,0.45)',
    ].join(';');

    const titleEl = document.createElement('span');
    titleEl.textContent = 'PHOTO MODE';
    titleEl.style.cssText =
      'font-weight:800;letter-spacing:0.06em;color:#38bdf8;font-size:12px;';

    const hintEl = document.createElement('span');
    hintEl.textContent = 'WASD pohyb • Q/E výška • Myš rozhlížení • Kolečko zoom';
    hintEl.style.cssText = 'color:#94a3b8;font-size:12px;';

    this.fovLabelEl = document.createElement('span');
    this.fovLabelEl.style.cssText =
      'font-family:ui-monospace,monospace;font-weight:700;color:#fde047;min-width:64px;text-align:center;';
    this.fovLabelEl.textContent = `FOV ${PHOTO_MODE_DEFAULT_FOV}°`;

    this.captureBtnEl = document.createElement('button');
    this.captureBtnEl.type = 'button';
    this.captureBtnEl.textContent = 'Pořídit snímek (PNG)';
    this.captureBtnEl.style.cssText = [
      'padding:7px 14px',
      'border-radius:8px',
      'border:none',
      'background:#0284c7',
      'color:#ffffff',
      'font-weight:700',
      'font-size:13px',
      'cursor:pointer',
    ].join(';');
    this.captureBtnEl.addEventListener('click', () => this.capturePng());

    const exitBtn = document.createElement('button');
    exitBtn.type = 'button';
    exitBtn.textContent = 'F9 zpět';
    exitBtn.style.cssText = [
      'padding:7px 12px',
      'border-radius:8px',
      'border:1px solid rgba(148,163,184,0.4)',
      'background:rgba(30,41,59,0.8)',
      'color:#e2e8f0',
      'font-weight:600',
      'font-size:12px',
      'cursor:pointer',
    ].join(';');
    exitBtn.addEventListener('click', () => this.opts.onExitRequested());

    this.barEl.append(titleEl, hintEl, this.fovLabelEl, this.captureBtnEl, exitBtn);
    this.opts.container.appendChild(this.barEl);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.opts.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    this.opts.canvas.addEventListener('wheel', this.onWheel, { passive: false });
  }

  isActive(): boolean {
    return this.state.active;
  }

  enter(): void {
    if (this.state.active) return;
    const cam = this.opts.camera;
    this.savedFov = cam.fov;
    this.savedNear = cam.near;

    const euler = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ');
    this.state.toggle({
      x: cam.position.x,
      y: cam.position.y,
      z: cam.position.z,
      yaw: euler.y,
      pitch: euler.x,
      fov: Math.max(PHOTO_MODE_MIN_FOV, Math.min(PHOTO_MODE_MAX_FOV, cam.fov)),
    });
    this.keysDown.clear();
    this.dragging = false;

    cam.near = CAMERA_NEAR_CAB;
    cam.fov = this.state.fov;
    cam.updateProjectionMatrix();
    this.fovLabelEl.textContent = `FOV ${Math.round(this.state.fov)}°`;
    this.barEl.style.display = 'flex';
  }

  exit(): void {
    if (!this.state.active) return;
    this.state.toggle();
    this.keysDown.clear();
    this.dragging = false;
    this.barEl.style.display = 'none';

    const cam = this.opts.camera;
    cam.fov = this.savedFov;
    cam.near = this.savedNear;
    cam.updateProjectionMatrix();
  }

  update(dt: number): void {
    if (!this.state.active) return;
    const fwd = (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp') ? 1 : 0) -
      (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown') ? 1 : 0);
    const right = (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight') ? 1 : 0) -
      (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft') ? 1 : 0);
    const up = (this.keysDown.has('KeyE') ? 1 : 0) - (this.keysDown.has('KeyQ') ? 1 : 0);
    const boost = this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight');

    this.state.stepMove({ forward: fwd, right, up, boost }, dt);

    const cam = this.opts.camera;
    cam.position.set(this.state.position.x, this.state.position.y, this.state.position.z);
    cam.rotation.order = 'YXZ';
    cam.rotation.set(this.state.pitch, this.state.yaw, 0);
  }

  capturePng(): void {
    if (!this.state.active || this.disposed) return;
    this.opts.onRenderFrame();
    try {
      const dataUrl = this.opts.canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `ostrava-tram-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      const prev = this.captureBtnEl.textContent;
      this.captureBtnEl.textContent = 'Snímek uložen ✓';
      setTimeout(() => {
        if (!this.disposed) {
          this.captureBtnEl.textContent = prev || 'Pořídit snímek (PNG)';
        }
      }, 1400);
    } catch {
      // Ignore export errors in headless environments
    }
  }

  private readonly onKeyDown = (ev: KeyboardEvent): void => {
    if (!this.state.active) return;
    this.keysDown.add(ev.code);
  };

  private readonly onKeyUp = (ev: KeyboardEvent): void => {
    this.keysDown.delete(ev.code);
  };

  private readonly onPointerDown = (ev: PointerEvent): void => {
    if (!this.state.active) return;
    if (ev.button !== 0 && ev.button !== 2) return;
    this.dragging = true;
    this.lastX = ev.clientX;
    this.lastY = ev.clientY;
  };

  private readonly onPointerMove = (ev: PointerEvent): void => {
    if (!this.state.active || !this.dragging) return;
    const dx = ev.clientX - this.lastX;
    const dy = ev.clientY - this.lastY;
    this.lastX = ev.clientX;
    this.lastY = ev.clientY;
    this.state.look(-dx * 0.0042, -dy * 0.0038);
  };

  private readonly onPointerUp = (): void => {
    this.dragging = false;
  };

  private readonly onWheel = (ev: WheelEvent): void => {
    if (!this.state.active) return;
    ev.preventDefault();
    const fov = this.state.adjustFov(ev.deltaY > 0 ? 3 : -3);
    this.opts.camera.fov = fov;
    this.opts.camera.updateProjectionMatrix();
    this.fovLabelEl.textContent = `FOV ${Math.round(fov)}°`;
  };

  dispose(): void {
    this.disposed = true;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.opts.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.opts.canvas.removeEventListener('wheel', this.onWheel);
    this.barEl.remove();
  }
}
