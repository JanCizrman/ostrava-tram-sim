import * as THREE from 'three';
import type { PlacedPlatform } from '../world/stopPlacement.ts';
import type { RouteStopDistance, Vec2 } from '../core/index.ts';
import { Y_PLATFORM_TOP } from './surfaceLayers.ts';

const POOL_SIZE = 6;
const MAX_DIST_SQ = 260 * 260;

interface ElpSlot {
  readonly group: THREE.Group;
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly texture: THREE.CanvasTexture;
  readonly screenMat: THREE.MeshBasicMaterial;
  lastTextKey: string;
}

/**
 * Pooled live DPO electronic departure boards (ELP) placed on the nearest 6 tram platforms.
 * Renders amber LED matrix text showing the player's line, destination, and live ETA or `>>`.
 */
export class ElpBoardManager {
  readonly group = new THREE.Group();
  private readonly slots: ElpSlot[] = [];
  private readonly housingGeom: THREE.BoxGeometry;
  private readonly postGeom: THREE.CylinderGeometry;
  private readonly screenGeom: THREE.PlaneGeometry;
  private readonly housingMat: THREE.MeshStandardMaterial;
  private readonly postMat: THREE.MeshStandardMaterial;
  private lastDrawMs = -Infinity;

  constructor() {
    this.group.name = 'dpo-elp-boards';
    this.housingGeom = new THREE.BoxGeometry(1.42, 0.42, 0.14);
    this.postGeom = new THREE.CylinderGeometry(0.05, 0.05, 2.7, 6);
    this.screenGeom = new THREE.PlaneGeometry(1.3, 0.32);
    this.housingMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.65,
    });
    this.postMat = new THREE.MeshStandardMaterial({
      color: 0x0099b8,
      roughness: 0.35,
      metalness: 0.45,
    });

    for (let i = 0; i < POOL_SIZE; i++) {
      const slotGroup = new THREE.Group();
      slotGroup.visible = false;

      const post = new THREE.Mesh(this.postGeom, this.postMat);
      post.position.set(0, 1.35, 0);
      const housing = new THREE.Mesh(this.housingGeom, this.housingMat);
      housing.position.set(0, 2.75, 0);

      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d')!;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;

      const screenMat = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      const frontScreen = new THREE.Mesh(this.screenGeom, screenMat);
      frontScreen.position.set(0, 2.75, 0.075);

      const backScreen = new THREE.Mesh(this.screenGeom, screenMat);
      backScreen.position.set(0, 2.75, -0.075);
      backScreen.rotation.y = Math.PI;

      slotGroup.add(post, housing, frontScreen, backScreen);
      this.group.add(slotGroup);

      this.slots.push({
        group: slotGroup,
        canvas,
        ctx,
        texture,
        screenMat,
        lastTextKey: '',
      });
    }
  }

  private drawLed(slot: ElpSlot, lineNumber: string, destination: string, etaText: string, arriving: boolean): void {
    const key = `${lineNumber}|${destination}|${etaText}|${arriving ? 1 : 0}`;
    if (key === slot.lastTextKey) return;
    slot.lastTextKey = key;

    const { ctx } = slot;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 254, 62);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 26px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineNumber.padStart(2, ' '), 10, 24);

    ctx.font = 'bold 19px system-ui, sans-serif';
    const destTrunc = destination.length > 14 ? `${destination.slice(0, 13)}…` : destination;
    ctx.fillText(destTrunc, 54, 24);

    ctx.textAlign = 'right';
    ctx.fillStyle = arriving ? '#fde047' : '#fbbf24';
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.fillText(etaText, 246, 48);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('DPO OSTRAVA ELP', 10, 49);

    slot.texture.needsUpdate = true;
  }

  update(params: {
    readonly nowMs: number;
    readonly playerPos: Vec2;
    readonly platforms: readonly PlacedPlatform[];
    readonly orderedStops: readonly RouteStopDistance[];
    readonly lineNumber: string;
    readonly destination: string;
    readonly speedMs: number;
  }): void {
    if (params.nowMs - this.lastDrawMs < 500) {
      return;
    }
    this.lastDrawMs = params.nowMs;

    const nearby = params.platforms
      .map((p) => ({
        p,
        dSq: (p.x - params.playerPos.x) ** 2 + (p.z - params.playerPos.z) ** 2,
      }))
      .filter((item) => item.dSq <= MAX_DIST_SQ)
      .sort((a, b) => a.dSq - b.dSq)
      .slice(0, POOL_SIZE);

    const blinkOn = Math.floor(params.nowMs / 550) % 2 === 0;
    const avgSpeedMs = Math.max(6.5, Math.abs(params.speedMs));

    for (let i = 0; i < POOL_SIZE; i++) {
      const slot = this.slots[i];
      const item = nearby[i];
      if (!item) {
        slot.group.visible = false;
        continue;
      }

      slot.group.visible = true;
      const p = item.p;
      const c = Math.cos(p.angle);
      const s = Math.sin(p.angle);
      // Place ELP board near front/mid of platform, anchored cleanly on Y_PLATFORM_TOP and clear of shelter glass
      const lx = 0.3;
      const lz = Math.min(4.2, p.length * 0.34);
      slot.group.position.set(p.x + lx * c + lz * s, Y_PLATFORM_TOP, p.z - lx * s + lz * c);
      slot.group.rotation.set(0, p.angle + Math.PI * 0.5, 0);

      const routeMatch = params.orderedStops.find((rs) => rs.stop.id === p.stopId);
      const distM = routeMatch ? routeMatch.distanceMeters : Math.sqrt(item.dSq);
      const arriving = distM <= 42;
      const etaMin = Math.max(1, Math.round(distM / avgSpeedMs / 60));
      const etaText = arriving ? (blinkOn ? '>>' : '  ') : `${etaMin} min`;

      this.drawLed(slot, params.lineNumber, params.destination, etaText, arriving);
    }
  }

  dispose(): void {
    this.housingGeom.dispose();
    this.postGeom.dispose();
    this.screenGeom.dispose();
    this.housingMat.dispose();
    this.postMat.dispose();
    for (const slot of this.slots) {
      slot.texture.dispose();
      slot.screenMat.dispose();
    }
    this.group.clear();
  }
}
