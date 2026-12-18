import {
  DEFAULT_TRAM_WALK_LAYOUT,
  createCabPlayerState,
  distanceToTram,
  findNearestDoor,
  formatKeyCodeLabel,
  leaveCab,
  playerWorldPosition,
  returnToCab,
  stepPlayer,
  tramLocalToWorld,
  type ArticulatedPose,
  type KeyBindingMap,
  type Obb2D,
  type PlayerState,
} from '../core/index.ts';
import { CAMERA_NEAR_CAB } from './surfaceLayers.ts';
import type { TramCameraController } from './cameraController.ts';
import type { PlayerModel, PlayerToolKind } from './playerModel.ts';
import type { OnFootHud } from '../ui/onFootHud.ts';

export interface InteractableInfo {
  readonly id: string;
  readonly label: string;
  readonly worldX: number;
  readonly worldY: number;
  readonly worldZ: number;
  readonly location: 'inside' | 'outside';
  readonly toolKind?: PlayerToolKind;
  readonly holdProgress01?: number | null;
  readonly blockedReason?: string | null;
}

export interface OnFootUpdateContext {
  readonly pose: ArticulatedPose;
  readonly doorsOpen: boolean;
  readonly tramObbs: readonly Obb2D[];
  readonly interactables: readonly InteractableInfo[];
  readonly keyBindings: KeyBindingMap;
}

export interface OnFootUpdateResult {
  readonly focused: InteractableInfo | null;
  readonly holdingInteract: boolean;
  readonly requestReturnToCab: boolean;
  readonly cabDoorOpen01: number;
}

export class OnFootModeController {
  private readonly cameraCtl: TramCameraController;
  private readonly playerModel: PlayerModel;
  private readonly hud: OnFootHud;
  private readonly domElement: HTMLElement;

  private playerState: PlayerState = createCabPlayerState();
  private walkCamera: 'first' | 'third' = 'first';
  private cabDoorOpen01 = 0;

  private readonly keysDown = new Set<string>();
  private interactHeld = false;
  private interactJustPressed = false;
  private pendingLookDX = 0;
  private pendingLookDY = 0;
  private draggingLook = false;
  private lastDragX = 0;
  private lastDragY = 0;

  constructor(
    cameraCtl: TramCameraController,
    playerModel: PlayerModel,
    hud: OnFootHud,
    domElement: HTMLElement
  ) {
    this.cameraCtl = cameraCtl;
    this.playerModel = playerModel;
    this.hud = hud;
    this.domElement = domElement;

    this.cameraCtl.camera.add(this.playerModel.getToolViewModel());
    this.domElement.addEventListener('click', this.onCanvasClick);
    this.domElement.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  private readonly onCanvasClick = (): void => {
    if (!this.isActive()) return;
    if (document.pointerLockElement !== this.domElement) {
      this.domElement.requestPointerLock?.();
    }
  };

  private readonly onPointerDown = (ev: PointerEvent): void => {
    if (!this.isActive()) return;
    if (ev.button === 0 || ev.button === 2) {
      this.draggingLook = true;
      this.lastDragX = ev.clientX;
      this.lastDragY = ev.clientY;
    }
  };

  private readonly onPointerMove = (ev: PointerEvent): void => {
    if (!this.isActive()) return;
    if (document.pointerLockElement === this.domElement) {
      this.pendingLookDX += ev.movementX * 0.0024;
      this.pendingLookDY += ev.movementY * 0.0022;
    } else if (this.draggingLook) {
      const dx = ev.clientX - this.lastDragX;
      const dy = ev.clientY - this.lastDragY;
      this.lastDragX = ev.clientX;
      this.lastDragY = ev.clientY;
      this.pendingLookDX += dx * 0.0038;
      this.pendingLookDY += dy * 0.0032;
    }
  };

  private readonly onPointerUp = (): void => {
    this.draggingLook = false;
  };

  isActive(): boolean {
    return this.playerState.mode === 'onFoot';
  }

  getPlayerState(): PlayerState {
    return this.playerState;
  }

  enter(pose: ArticulatedPose): void {
    this.playerState = leaveCab(this.playerState, DEFAULT_TRAM_WALK_LAYOUT);
    this.walkCamera = 'first';
    this.cabDoorOpen01 = 1;
    this.keysDown.clear();
    this.interactHeld = false;
    this.interactJustPressed = false;
    this.pendingLookDX = 0;
    this.pendingLookDY = 0;

    this.cameraCtl.setExternalControl(true);
    this.cameraCtl.camera.fov = 72;
    this.cameraCtl.camera.near = CAMERA_NEAR_CAB;
    this.cameraCtl.camera.updateProjectionMatrix();

    const w = playerWorldPosition(this.playerState, pose, DEFAULT_TRAM_WALK_LAYOUT);
    this.playerModel.setSeated(false);
    this.playerModel.setOutdoorVest(false);
    this.playerModel.setTool(null);
    this.playerModel.setTransform(w.x, w.y, w.z, w.yawWorld);
    this.playerModel.setVisible(false);

    this.hud.show();
    this.hud.setModeHint('1. osoba');
  }

  exit(): void {
    this.playerState = returnToCab(this.playerState);
    this.keysDown.clear();
    this.interactHeld = false;
    this.interactJustPressed = false;
    this.draggingLook = false;
    this.pendingLookDX = 0;
    this.pendingLookDY = 0;
    this.cabDoorOpen01 = 0;
    this.playerModel.setTool(null);
    this.playerModel.setOutdoorVest(false);
    this.hud.hide();
    this.cameraCtl.setExternalControl(false);
    if (document.pointerLockElement === this.domElement) {
      document.exitPointerLock?.();
    }
  }

  handleKeyDown(ev: KeyboardEvent, kb: KeyBindingMap): boolean {
    if (!this.isActive()) return false;

    this.keysDown.add(ev.code);

    if (
      ev.code === 'KeyW' ||
      ev.code === 'KeyS' ||
      ev.code === 'KeyA' ||
      ev.code === 'KeyD' ||
      ev.code === 'ArrowUp' ||
      ev.code === 'ArrowDown' ||
      ev.code === 'ArrowLeft' ||
      ev.code === 'ArrowRight' ||
      ev.code === 'ShiftLeft' ||
      ev.code === 'ShiftRight'
    ) {
      ev.preventDefault();
      return true;
    }

    if (ev.code === kb.toggleCamera && !ev.repeat) {
      ev.preventDefault();
      this.walkCamera = this.walkCamera === 'first' ? 'third' : 'first';
      this.hud.setModeHint(this.walkCamera === 'first' ? '1. osoba' : '3. osoba');
      return true;
    }

    if (ev.code === kb.interact) {
      ev.preventDefault();
      if (!ev.repeat) {
        this.interactJustPressed = true;
      }
      this.interactHeld = true;
      return true;
    }

    // Allow doors, HUD, mute, weather, lights, minimap, F3, F9, Esc to pass through to sceneManager
    if (
      ev.code === kb.toggleDoors ||
      ev.code === kb.toggleHud ||
      ev.code === kb.toggleMinimap ||
      ev.code === kb.cycleTimeOfDay ||
      ev.code === kb.cycleHeadlights ||
      ev.code === kb.toggleMute ||
      ev.code === kb.radioCheck ||
      ev.code === 'F3' ||
      ev.code === 'F9' ||
      ev.code === 'Escape'
    ) {
      return false;
    }

    // Suppress tram-driving keys (rail brake, bell, wipers, switch, cruise, blinkers) while on foot
    return true;
  }

  handleKeyUp(ev: KeyboardEvent, kb: KeyBindingMap): void {
    this.keysDown.delete(ev.code);
    if (ev.code === kb.interact) {
      this.interactHeld = false;
    }
  }

  update(dt: number, ctx: OnFootUpdateContext): OnFootUpdateResult {
    if (!this.isActive()) {
      return {
        focused: null,
        holdingInteract: false,
        requestReturnToCab: false,
        cabDoorOpen01: 0,
      };
    }

    const forward =
      (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp') ? 1 : 0) -
      (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown') ? 1 : 0);
    const right =
      (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight') ? 1 : 0) -
      (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft') ? 1 : 0);
    const sprint = this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight');

    const lookDX = this.pendingLookDX;
    const lookDY = this.pendingLookDY;
    this.pendingLookDX = 0;
    this.pendingLookDY = 0;

    this.playerState = stepPlayer(
      this.playerState,
      { forward, right, sprint, lookDX, lookDY },
      dt,
      {
        layout: DEFAULT_TRAM_WALK_LAYOUT,
        pose: ctx.pose,
        doorsOpen: ctx.doorsOpen,
        tramObbs: ctx.tramObbs,
      }
    );

    const wPos = playerWorldPosition(this.playerState, ctx.pose, DEFAULT_TRAM_WALK_LAYOUT);
    const isOutside = this.playerState.location === 'outside';

    // Animate cab partition door open when player is near cab doorway
    const nearCabDoor =
      this.playerState.location === 'inside' &&
      Math.abs(this.playerState.v - DEFAULT_TRAM_WALK_LAYOUT.cabDoorV) <= 1.5;
    const targetCabDoor = nearCabDoor ? 1 : 0;
    this.cabDoorOpen01 += (targetCabDoor - this.cabDoorOpen01) * Math.min(1, dt * 8);

    // Update 3D player character (hidden inside narrow salon so head/cap never obstructs camera)
    this.playerModel.setSeated(false);
    this.playerModel.setOutdoorVest(isOutside);
    this.playerModel.setTransform(wPos.x, wPos.y, wPos.z, wPos.yawWorld);
    this.playerModel.animateWalk(this.playerState.speed, dt);
    this.playerModel.setVisible(this.walkCamera === 'third' && isOutside);

    // Update camera
    const cam = this.cameraCtl.camera;
    const eyeY = wPos.y + DEFAULT_TRAM_WALK_LAYOUT.eyeHeight;
    const cosPitch = Math.cos(this.playerState.pitch);
    const lookX = Math.sin(wPos.yawWorld) * cosPitch;
    const lookY = Math.sin(this.playerState.pitch);
    const lookZ = Math.cos(wPos.yawWorld) * cosPitch;

    if (this.walkCamera === 'first') {
      cam.position.set(wPos.x, eyeY, wPos.z);
      cam.up.set(0, 1, 0);
      cam.lookAt(wPos.x + lookX * 15, eyeY + lookY * 15, wPos.z + lookZ * 15);
    } else if (!isOutside) {
      // Keep 3rd-person inside camera cleanly inside the salon below ceiling and in front of cab bulkhead
      const distBack = 1.05;
      const rawCamV = this.playerState.v - Math.cos(this.playerState.yaw) * distBack;
      const rawCamU = this.playerState.u - Math.sin(this.playerState.yaw) * distBack;
      const camV = Math.max(
        DEFAULT_TRAM_WALK_LAYOUT.aisleMinV + 0.35,
        Math.min(DEFAULT_TRAM_WALK_LAYOUT.cabDoorV - 0.35, rawCamV)
      );
      const camU = Math.max(-0.42, Math.min(0.42, rawCamU));
      const camWorld = tramLocalToWorld(ctx.pose, camV, camU);
      const camY = wPos.y + 1.56;
      cam.position.set(camWorld.x, camY, camWorld.z);
      cam.up.set(0, 1, 0);
      cam.lookAt(wPos.x + lookX * 3, eyeY - 0.1 + lookY * 2, wPos.z + lookZ * 3);
    } else {
      const distBack = 3.0;
      const camX = wPos.x - Math.sin(wPos.yawWorld) * distBack;
      const camZ = wPos.z - Math.cos(wPos.yawWorld) * distBack;
      const camY = wPos.y + 2.15;
      cam.position.set(camX, camY, camZ);
      cam.up.set(0, 1, 0);
      cam.lookAt(wPos.x + lookX * 5, eyeY + lookY * 3, wPos.z + lookZ * 5);
    }

    // Focus detection across active interactables
    const maxRange = isOutside ? 2.1 : 1.85;
    let focused: InteractableInfo | null = null;
    let bestScore = Infinity;

    for (const item of ctx.interactables) {
      if (item.location !== this.playerState.location) continue;
      const dx = item.worldX - wPos.x;
      const dy = item.worldY - eyeY;
      const dz = item.worldZ - wPos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > maxRange) continue;
      const horizDist = Math.hypot(dx, dz) || 1;
      const dot = (dx / horizDist) * Math.sin(wPos.yawWorld) + (dz / horizDist) * Math.cos(wPos.yawWorld);
      if (dot < 0.72 && dist > 0.65) continue; // ~±44 deg cone (close items always focusable)
      const score = dist - dot * 0.4;
      if (score < bestScore) {
        bestScore = score;
        focused = item;
      }
    }

    // Cab / boarding return check
    const canBoardCabFromInside =
      this.playerState.location === 'inside' &&
      Math.abs(this.playerState.v - DEFAULT_TRAM_WALK_LAYOUT.cabDoorV) < 1.25;
    const nearOutsideDoor = isOutside
      ? findNearestDoor(this.playerState, ctx.pose, DEFAULT_TRAM_WALK_LAYOUT, 1.55)
      : null;
    const canBoardCabFromOutside = Boolean(nearOutsideDoor && ctx.doorsOpen);

    const keyLabel = formatKeyCodeLabel(ctx.keyBindings.interact);
    let requestReturnToCab = false;
    let holdingInteract = false;

    if (focused) {
      this.hud.setPrompt(`[${keyLabel}] ${focused.label}`, focused.blockedReason ?? null);
      if (this.interactHeld && !focused.blockedReason) {
        holdingInteract = true;
        this.hud.setHoldProgress(focused.holdProgress01 ?? 0);
      } else {
        this.hud.setHoldProgress(null);
      }
      this.playerModel.setTool(
        holdingInteract && this.walkCamera === 'first' ? (focused.toolKind ?? null) : null
      );
    } else if (canBoardCabFromInside || canBoardCabFromOutside) {
      this.hud.setPrompt(`[${keyLabel}] Nastoupit do kabiny`, null);
      this.hud.setHoldProgress(null);
      this.playerModel.setTool(null);
      if (this.interactJustPressed) {
        requestReturnToCab = true;
      }
    } else if (nearOutsideDoor && !ctx.doorsOpen) {
      this.hud.setPrompt(
        `[${formatKeyCodeLabel(ctx.keyBindings.toggleDoors)}] Otevřít dveře pro nástup`,
        null
      );
      this.hud.setHoldProgress(null);
      this.playerModel.setTool(null);
    } else {
      this.hud.setPrompt(null, null);
      this.hud.setHoldProgress(null);
      this.playerModel.setTool(null);
    }

    if (isOutside) {
      this.hud.setOutsideDistance(distanceToTram(this.playerState, ctx.pose));
    } else {
      this.hud.setOutsideDistance(null);
    }

    this.interactJustPressed = false;
    return {
      focused,
      holdingInteract,
      requestReturnToCab,
      cabDoorOpen01: this.cabDoorOpen01,
    };
  }

  /**
   * Computes world seat coordinates inside the front cab for rendering the seated driver in 3rd-person.
   */
  static computeCabSeatTransform(pose: ArticulatedPose): {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly yaw: number;
  } {
    const w = tramLocalToWorld(pose, 11.1, 0);
    return { x: w.x, y: 0.68, z: w.z, yaw: w.heading };
  }

  dispose(): void {
    this.domElement.removeEventListener('click', this.onCanvasClick);
    this.domElement.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.hud.hide();
  }
}
