import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { computeCabBacklightFactor, type TramCabStyle } from '../core/index.ts';

/**
 * Shared dimensional constants matching `StadlerTangoNF2` section geometry
 * (used as reference for `DEFAULT_TRAM_WALK_LAYOUT` in `src/core/playerController.ts`).
 * `u > 0` = local `+X` = left side in travel direction; `u < 0` = right/curb side.
 */
export const TRAM_INTERIOR_LAYOUT = {
  aisleMinV: -10.8,
  aisleMaxV: 9.8,
  aisleHalfWidth: 0.45,
  vestibuleHalfWidth: 1.05,
  bodyHalfWidth: 1.23,
  floorY: 0.6,
  eyeHeight: 1.65,
  cabDoorV: 9.8,
  outsideRadius: 35,
  doors: [
    { id: 'front_fwd_r', v: 8.4, side: -1 as const, halfWidth: 0.65 },
    { id: 'front_fwd_l', v: 8.4, side: 1 as const, halfWidth: 0.65 },
    { id: 'front_aft_r', v: 3.8, side: -1 as const, halfWidth: 0.65 },
    { id: 'front_aft_l', v: 3.8, side: 1 as const, halfWidth: 0.65 },
    { id: 'rear_fwd_r', v: -4.0, side: -1 as const, halfWidth: 0.65 },
    { id: 'rear_fwd_l', v: -4.0, side: 1 as const, halfWidth: 0.65 },
    { id: 'rear_aft_r', v: -8.6, side: -1 as const, halfWidth: 0.65 },
    { id: 'rear_aft_l', v: -8.6, side: 1 as const, halfWidth: 0.65 },
  ],
} as const;

export interface TramInteriorUpdateState {
  readonly notchIndex: number;
  readonly emergency: boolean;
  readonly speedKmh: number;
  readonly displayKmh?: number;
  readonly syncDisplayTick?: boolean;
  readonly limitKmh: number;
  readonly overspeed?: boolean;
  readonly doorsOpen: boolean;
  readonly doorPhaseLabel?: string;
  readonly controller?: number;
  readonly magneticBrakeActive?: boolean;
  readonly sandingActive?: boolean;
  readonly sandPercent?: number;
  readonly wiperModeLabel?: string;
  readonly upcomingStops?: readonly string[];
  readonly nextStopDistanceMeters?: number | null;
  readonly lineNumber: string;
  readonly destination: string;
  readonly nextStop: string;
  readonly dropsCoverage01: number;
  readonly cabDoorOpen01: number;
  readonly isCabView?: boolean;
}

function makeBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  rx = 0
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx !== 0) g.rotateX(rx);
  g.translate(x, y, z);
  return g;
}

function makeColoredBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  hexColor: number
): THREE.BufferGeometry {
  const g = makeBox(w, h, d, x, y, z);
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color(hexColor);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function mergeList(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  return merged ?? new THREE.BoxGeometry(0.1, 0.1, 0.1);
}

function createDpoSeatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f3c6e';
  ctx.fillRect(0, 0, 128, 128);

  let seed = 0x9e3779b9;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    const pick = rand();
    ctx.fillStyle = pick < 0.45 ? '#0099b8' : pick < 0.8 ? '#38bdf8' : '#1e293b';
    ctx.fillRect(x, y, 4 + rand() * 5, 3 + rand() * 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createDropletTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  let seed = 0x13579bdf;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 360; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1.6 + rand() * 4.2;
    const streak = rand() > 0.72 ? r * (1.5 + rand() * 2.5) : r;

    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.85, streak, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(203, 230, 255, 0.36)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAnalogGaugeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9ca3af';
  ctx.lineWidth = 6;
  ctx.stroke();

  const startAng = Math.PI * 0.75;
  const sweepAng = Math.PI * 1.5;
  for (let kmh = 0; kmh <= 80; kmh += 10) {
    const a = startAng + (kmh / 80) * sweepAng;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.strokeStyle = kmh >= 60 ? '#f87171' : '#e5e7eb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128 + cos * 88, 128 + sin * 88);
    ctx.lineTo(128 + cos * 108, 128 + sin * 108);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(kmh), 128 + cos * 68, 128 + sin * 68);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('km/h', 128, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class TramInterior {
  private readonly seatTexture: THREE.CanvasTexture;
  private readonly dropletTexture: THREE.CanvasTexture;
  private readonly analogGaugeTexture: THREE.CanvasTexture;
  private readonly dropletMat: THREE.MeshBasicMaterial;
  private readonly dropletMesh: THREE.Mesh;

  private readonly retroGroup = new THREE.Group();
  private readonly modernGroup = new THREE.Group();
  private readonly digitalGroup = new THREE.Group();
  private retroNeedle: THREE.Mesh | null = null;
  private modernNeedle: THREE.Mesh | null = null;

  private readonly modernLcdCanvas: HTMLCanvasElement;
  private readonly modernLcdCtx: CanvasRenderingContext2D;
  private readonly modernLcdTex: THREE.CanvasTexture;

  private readonly digitalLeftCanvas: HTMLCanvasElement;
  private readonly digitalLeftCtx: CanvasRenderingContext2D;
  private readonly digitalLeftTex: THREE.CanvasTexture;
  private readonly digitalRightCanvas: HTMLCanvasElement;
  private readonly digitalRightCtx: CanvasRenderingContext2D;
  private readonly digitalRightTex: THREE.CanvasTexture;

  private readonly salonInfoCanvas: HTMLCanvasElement;
  private readonly salonInfoCtx: CanvasRenderingContext2D;
  private readonly salonInfoTex: THREE.CanvasTexture;
  private lastSalonInfoKey = '';

  private readonly emergencyBtnMesh: THREE.Mesh;
  private readonly emergencyBtnMat: THREE.MeshStandardMaterial;
  private readonly cabDoorMesh: THREE.Mesh;
  private readonly detailObjects: THREE.Object3D[] = [];

  private readonly disposables: { dispose(): void }[] = [];
  private readonly cabAccentMats: THREE.MeshStandardMaterial[] = [];
  private cabStyle: TramCabStyle = 'digital';
  private detailVisible = true;
  private lastDropsCoverage = 0;
  private lastCockpitKey = '';
  private lcdTimerSec = 0;

  constructor(
    frontSection: THREE.Group,
    rearSection: THREE.Group,
    seatMaterial: THREE.MeshStandardMaterial
  ) {
    this.seatTexture = createDpoSeatTexture();
    seatMaterial.map = this.seatTexture;
    seatMaterial.color.setHex(0xffffff);
    seatMaterial.needsUpdate = true;

    this.dropletTexture = createDropletTexture();
    this.analogGaugeTexture = createAnalogGaugeTexture();
    this.disposables.push(this.seatTexture, this.dropletTexture, this.analogGaugeTexture);

    const frontZ = 5.4;

    // 1) Windshield rain/snow droplets plane
    this.dropletMat = new THREE.MeshBasicMaterial({
      map: this.dropletTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const dropletGeom = new THREE.PlaneGeometry(2.22, 1.24);
    this.dropletMesh = new THREE.Mesh(dropletGeom, this.dropletMat);
    this.dropletMesh.position.set(0, 2.38, frontZ + 0.56);
    this.dropletMesh.rotation.x = 0.18;
    this.dropletMesh.visible = false;
    frontSection.add(this.dropletMesh);
    this.disposables.push(dropletGeom, this.dropletMat);

    // 2) Emergency red mushroom button on desk
    this.emergencyBtnMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const btnGeom = new THREE.CylinderGeometry(0.032, 0.036, 0.034, 12);
    this.emergencyBtnMesh = new THREE.Mesh(btnGeom, this.emergencyBtnMat);
    this.emergencyBtnMesh.position.set(-0.32, 2.01, frontZ + 0.3);
    frontSection.add(this.emergencyBtnMesh);
    this.detailObjects.push(this.emergencyBtnMesh);
    this.disposables.push(btnGeom, this.emergencyBtnMat);

    // 3) Modern / Digital LCD textures
    this.modernLcdCanvas = document.createElement('canvas');
    this.modernLcdCanvas.width = 256;
    this.modernLcdCanvas.height = 128;
    this.modernLcdCtx = this.modernLcdCanvas.getContext('2d')!;
    this.modernLcdTex = new THREE.CanvasTexture(this.modernLcdCanvas);
    this.modernLcdTex.colorSpace = THREE.SRGBColorSpace;

    this.digitalLeftCanvas = document.createElement('canvas');
    this.digitalLeftCanvas.width = 256;
    this.digitalLeftCanvas.height = 160;
    this.digitalLeftCtx = this.digitalLeftCanvas.getContext('2d')!;
    this.digitalLeftTex = new THREE.CanvasTexture(this.digitalLeftCanvas);
    this.digitalLeftTex.colorSpace = THREE.SRGBColorSpace;

    this.digitalRightCanvas = document.createElement('canvas');
    this.digitalRightCanvas.width = 256;
    this.digitalRightCanvas.height = 160;
    this.digitalRightCtx = this.digitalRightCanvas.getContext('2d')!;
    this.digitalRightTex = new THREE.CanvasTexture(this.digitalRightCanvas);
    this.digitalRightTex.colorSpace = THREE.SRGBColorSpace;

    this.disposables.push(this.modernLcdTex, this.digitalLeftTex, this.digitalRightTex);

    this.buildRetroCab(frontZ);
    this.buildModernCab(frontZ);
    this.buildDigitalCab(frontZ);

    frontSection.add(this.retroGroup, this.modernGroup, this.digitalGroup);

    // 4) Walkable passenger salon details merged into 1 mesh per section + shared next-stop info sign
    this.salonInfoCanvas = document.createElement('canvas');
    this.salonInfoCanvas.width = 384;
    this.salonInfoCanvas.height = 72;
    this.salonInfoCtx = this.salonInfoCanvas.getContext('2d')!;
    this.salonInfoTex = new THREE.CanvasTexture(this.salonInfoCanvas);
    this.salonInfoTex.colorSpace = THREE.SRGBColorSpace;
    this.disposables.push(this.salonInfoTex);

    const salonMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.4,
      metalness: 0.35,
    });
    const signMat = new THREE.MeshBasicMaterial({
      map: this.salonInfoTex,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const signGeom = new THREE.PlaneGeometry(0.84, 0.16);
    this.disposables.push(salonMat, signMat, signGeom);

    this.buildSalonDetails(frontSection, true, salonMat, signGeom, signMat);
    this.buildSalonDetails(rearSection, false, salonMat, signGeom, signMat);

    // 5) Clear tinted sliding cab door at local z = 3.55 (v = 9.8)
    const doorMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const doorGeom = new THREE.BoxGeometry(0.96, 1.88, 0.03);
    this.cabDoorMesh = new THREE.Mesh(doorGeom, doorMat);
    this.cabDoorMesh.position.set(0, 1.56, 3.55);
    frontSection.add(this.cabDoorMesh);
    this.detailObjects.push(this.cabDoorMesh);
    this.disposables.push(doorGeom, doorMat);

    this.setCabStyle('digital');
  }

  private buildRetroCab(frontZ: number): void {
    const deskMat = new THREE.MeshStandardMaterial({
      color: 0x78716c,
      emissive: 0xd97706,
      emissiveIntensity: 0,
      roughness: 0.56,
      metalness: 0.34,
    });
    this.cabAccentMats.push(deskMat);
    const deskGeom = mergeList([
      makeBox(1.88, 0.032, 0.42, 0, 1.985, frontZ + 0.35),
      makeBox(0.045, 0.08, 0.045, 0.66, 2.03, frontZ + 0.32),
      makeBox(0.045, 0.08, 0.045, 0.76, 2.03, frontZ + 0.32),
      makeBox(0.045, 0.075, 0.045, 0.66, 2.025, frontZ + 0.24),
      makeBox(0.045, 0.075, 0.045, 0.76, 2.025, frontZ + 0.24),
      makeBox(0.22, 0.17, 0.14, -0.68, 2.11, frontZ + 0.42, 0.45),
    ]);
    this.retroGroup.add(new THREE.Mesh(deskGeom, deskMat));

    const dialMat = new THREE.MeshBasicMaterial({
      map: this.analogGaugeTexture,
      toneMapped: false,
    });
    const dialGeom = new THREE.CircleGeometry(0.078, 24);
    const dial = new THREE.Mesh(dialGeom, dialMat);
    dial.position.set(-0.68, 2.142, frontZ + 0.354);
    dial.rotation.order = 'YXZ';
    dial.rotation.y = Math.PI;
    dial.rotation.x = -0.45;
    this.retroGroup.add(dial);

    const needleMat = new THREE.MeshBasicMaterial({ color: 0xf97316, toneMapped: false });
    const needleGeom = new THREE.BoxGeometry(0.008, 0.062, 0.006);
    needleGeom.translate(0, 0.025, 0);
    this.retroNeedle = new THREE.Mesh(needleGeom, needleMat);
    this.retroNeedle.position.set(-0.68, 2.144, frontZ + 0.349);
    this.retroNeedle.rotation.order = 'YXZ';
    this.retroNeedle.rotation.y = Math.PI;
    this.retroNeedle.rotation.x = -0.45;
    this.retroGroup.add(this.retroNeedle);

    this.disposables.push(deskGeom, deskMat, dialGeom, dialMat, needleGeom, needleMat);
  }

  private buildModernCab(frontZ: number): void {
    const deskMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x0284c7,
      emissiveIntensity: 0,
      roughness: 0.4,
      metalness: 0.42,
    });
    this.cabAccentMats.push(deskMat);
    const deskGeom = mergeList([
      makeBox(1.9, 0.032, 0.44, 0, 1.985, frontZ + 0.35),
      makeBox(0.32, 0.16, 0.08, -0.64, 2.11, frontZ + 0.43, 0.46),
      makeBox(0.18, 0.16, 0.07, 0.72, 2.11, frontZ + 0.42, 0.46),
    ]);
    this.modernGroup.add(new THREE.Mesh(deskGeom, deskMat));

    const lcdMat = new THREE.MeshBasicMaterial({
      map: this.modernLcdTex,
      toneMapped: false,
    });
    const lcdGeom = new THREE.PlaneGeometry(0.28, 0.14);
    const lcd = new THREE.Mesh(lcdGeom, lcdMat);
    lcd.position.set(-0.64, 2.13, frontZ + 0.391);
    lcd.rotation.order = 'YXZ';
    lcd.rotation.y = Math.PI;
    lcd.rotation.x = -0.46;
    this.modernGroup.add(lcd);

    const dialMat = new THREE.MeshBasicMaterial({
      map: this.analogGaugeTexture,
      toneMapped: false,
    });
    const dialGeom = new THREE.CircleGeometry(0.072, 24);
    const dial = new THREE.Mesh(dialGeom, dialMat);
    dial.position.set(0.72, 2.127, frontZ + 0.386);
    dial.rotation.order = 'YXZ';
    dial.rotation.y = Math.PI;
    dial.rotation.x = -0.46;
    this.modernGroup.add(dial);

    const needleMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
    const needleGeom = new THREE.BoxGeometry(0.007, 0.056, 0.006);
    needleGeom.translate(0, 0.023, 0);
    this.modernNeedle = new THREE.Mesh(needleGeom, needleMat);
    this.modernNeedle.position.set(0.72, 2.129, frontZ + 0.381);
    this.modernNeedle.rotation.order = 'YXZ';
    this.modernNeedle.rotation.y = Math.PI;
    this.modernNeedle.rotation.x = -0.46;
    this.modernGroup.add(this.modernNeedle);

    this.disposables.push(deskGeom, deskMat, lcdGeom, lcdMat, dialGeom, dialMat, needleGeom, needleMat);
  }

  private buildDigitalCab(frontZ: number): void {
    const shroudMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0,
      roughness: 0.32,
      metalness: 0.45,
    });
    this.cabAccentMats.push(shroudMat);
    const shroudGeom = mergeList([
      makeBox(0.36, 0.2, 0.05, 0.72, 2.12, frontZ + 0.44, 0.44),
      makeBox(0.36, 0.2, 0.05, -0.62, 2.12, frontZ + 0.44, 0.44),
    ]);
    this.digitalGroup.add(new THREE.Mesh(shroudGeom, shroudMat));

    const leftMat = new THREE.MeshBasicMaterial({
      map: this.digitalLeftTex,
      toneMapped: false,
    });
    const rightMat = new THREE.MeshBasicMaterial({
      map: this.digitalRightTex,
      toneMapped: false,
    });
    const screenGeom = new THREE.PlaneGeometry(0.32, 0.17);

    const leftScreen = new THREE.Mesh(screenGeom, leftMat);
    leftScreen.position.set(0.72, 2.133, frontZ + 0.414);
    leftScreen.rotation.order = 'YXZ';
    leftScreen.rotation.y = Math.PI;
    leftScreen.rotation.x = -0.44;

    const rightScreen = new THREE.Mesh(screenGeom, rightMat);
    rightScreen.position.set(-0.62, 2.133, frontZ + 0.414);
    rightScreen.rotation.order = 'YXZ';
    rightScreen.rotation.y = Math.PI;
    rightScreen.rotation.x = -0.44;

    this.digitalGroup.add(leftScreen, rightScreen);
    this.disposables.push(shroudGeom, shroudMat, screenGeom, leftMat, rightMat);
  }

  private buildSalonDetails(
    section: THREE.Group,
    isFront: boolean,
    salonMat: THREE.MeshStandardMaterial,
    signGeom: THREE.BufferGeometry,
    signMat: THREE.MeshBasicMaterial
  ): void {
    const parts: THREE.BufferGeometry[] = [];

    // Overhead longitudinal grab rails (#e2e8f0)
    parts.push(
      makeColoredBox(0.028, 0.028, 8.2, -0.56, 2.48, isFront ? -0.6 : 0.2, 0xe2e8f0),
      makeColoredBox(0.028, 0.028, 8.2, 0.56, 2.48, isFront ? -0.6 : 0.2, 0xe2e8f0)
    );

    // Yellow ODIS card validators near doors (#facc15)
    const odisPositions: [number, number, number][] = [
      [-0.56, 1.48, -1.6],
      [0.56, 1.48, -1.6],
      [-0.56, 1.48, 1.5],
      [0.56, 1.48, 1.5],
    ];
    for (const [x, y, z] of odisPositions) {
      parts.push(makeColoredBox(0.11, 0.18, 0.09, x, y, z, 0xfacc15));
    }

    // Red STOP buttons on vertical grab poles (#ef4444)
    for (const z of [-3.5, -1.2, 0.9, 3.2]) {
      for (const side of [-1, 1]) {
        parts.push(makeColoredBox(0.05, 0.09, 0.05, side * 0.56, 1.42, z, 0xef4444));
      }
    }

    // Slim cab partition frame in front section at z = 3.6 (#1e293b)
    if (isFront) {
      parts.push(
        makeColoredBox(0.46, 2.08, 0.06, -0.94, 1.63, 3.6, 0x1e293b),
        makeColoredBox(0.46, 2.08, 0.06, 0.94, 1.63, 3.6, 0x1e293b),
        makeColoredBox(1.42, 0.28, 0.06, 0, 2.58, 3.6, 0x1e293b)
      );
    }

    const mergedGeom = mergeList(parts);
    const mergedMesh = new THREE.Mesh(mergedGeom, salonMat);
    section.add(mergedMesh);
    this.detailObjects.push(mergedMesh);
    this.disposables.push(mergedGeom);

    // Interior next-stop display hanging cleanly below ceiling
    const sign = new THREE.Mesh(signGeom, signMat);
    sign.position.set(0, 2.56, isFront ? 3.25 : 4.2);
    sign.rotation.y = Math.PI;
    section.add(sign);
    this.detailObjects.push(sign);
  }

  private syncVisibility(): void {
    const v = this.detailVisible;
    this.retroGroup.visible = v && this.cabStyle === 'retro';
    this.modernGroup.visible = v && this.cabStyle === 'modern';
    this.digitalGroup.visible = v && this.cabStyle === 'digital';
    this.dropletMesh.visible = v && this.lastDropsCoverage > 0.01;
    for (const obj of this.detailObjects) {
      obj.visible = v;
    }
  }

  setDetailVisible(visible: boolean): void {
    if (this.detailVisible === visible) return;
    this.detailVisible = visible;
    this.syncVisibility();
  }

  setCabStyle(style: TramCabStyle): void {
    this.cabStyle = style;
    this.lastCockpitKey = '';
    this.syncVisibility();
  }

  setNightFactor(nightFactor: number): void {
    const glow = computeCabBacklightFactor(nightFactor) * 0.22;
    for (const mat of this.cabAccentMats) {
      mat.emissiveIntensity = glow;
    }
  }

  private drawSalonInfo(s: TramInteriorUpdateState): void {
    const key = `${s.lineNumber}|${s.destination}|${s.nextStop}`;
    if (key === this.lastSalonInfoKey) return;
    this.lastSalonInfoKey = key;

    const ctx = this.salonInfoCtx;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 384, 72);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 381, 69);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`L${s.lineNumber} → ${s.destination}`, 14, 22, 356);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`Příští zastávka: ${s.nextStop || 'DPO Ostrava'}`, 14, 50, 356);
    this.salonInfoTex.needsUpdate = true;
  }

  private drawCockpitDisplays(s: TramInteriorUpdateState): void {
    const shownKmh = s.displayKmh !== undefined ? s.displayKmh : Math.round(Math.abs(s.speedKmh));
    const isOver = Boolean(s.overspeed) || Math.abs(s.speedKmh) > s.limitKmh + 1.0;
    const excess = Math.abs(s.speedKmh) - s.limitKmh;
    const overColor = excess > 5 ? '#ef4444' : '#fb923c';
    if (this.cabStyle === 'modern') {
      const ctx = this.modernLcdCtx;
      ctx.fillStyle = '#071324';
      ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 252, 124);

      ctx.fillStyle = isOver ? overColor : '#f8fafc';
      ctx.font = '900 44px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${shownKmh}`, 18, 48);
      ctx.fillStyle = isOver ? '#fca5a5' : '#94a3b8';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(`km/h / ${Math.round(s.limitKmh)}`, 94, 54);

      ctx.fillStyle = s.doorsOpen ? '#f59e0b' : '#4ade80';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillText(s.doorsOpen ? 'DVEŘE OTEVŘENÉ' : 'DVEŘE ZAVŘENÉ', 18, 100);
      this.modernLcdTex.needsUpdate = true;
    } else if (this.cabStyle === 'digital') {
      const lctx = this.digitalLeftCtx;
      lctx.fillStyle = '#060c18';
      lctx.fillRect(0, 0, 256, 160);
      lctx.strokeStyle = '#0284c7';
      lctx.lineWidth = 3;
      lctx.strokeRect(2, 2, 252, 156);

      lctx.fillStyle = isOver ? overColor : '#38bdf8';
      lctx.font = '900 54px system-ui, sans-serif';
      lctx.textAlign = 'left';
      lctx.textBaseline = 'middle';
      lctx.fillText(`${shownKmh}`, 18, 56);

      lctx.fillStyle = isOver ? '#fca5a5' : '#cbd5e1';
      lctx.font = 'bold 18px system-ui, sans-serif';
      lctx.fillText(`km/h • MAX ${Math.round(s.limitKmh)}`, 18, 102);

      const notchLabel = s.magneticBrakeActive
        ? 'MAG'
        : s.notchIndex > 0
          ? `J${s.notchIndex}`
          : s.notchIndex < 0
            ? `B${-s.notchIndex}`
            : 'N';
      lctx.fillStyle = s.magneticBrakeActive
        ? '#f87171'
        : s.notchIndex > 0
          ? '#5eead4'
          : s.notchIndex < 0
            ? '#fb923c'
            : '#e2e8f0';
      lctx.fillText(`ŘADIČ: ${notchLabel}`, 18, 136);
      this.digitalLeftTex.needsUpdate = true;

      // Right LCD: Compact DPO operational panel (next 3 stops + doors/traction/sand/wipers)
      const rctx = this.digitalRightCtx;
      rctx.fillStyle = '#060c18';
      rctx.fillRect(0, 0, 256, 160);
      rctx.strokeStyle = '#0284c7';
      rctx.lineWidth = 3;
      rctx.strokeRect(2, 2, 252, 156);

      rctx.fillStyle = '#0f172a';
      rctx.fillRect(3, 3, 250, 26);
      rctx.fillStyle = '#38bdf8';
      rctx.font = 'bold 12px system-ui, sans-serif';
      rctx.textAlign = 'left';
      rctx.textBaseline = 'middle';
      rctx.fillText('TRASA • DALŠÍ ZASTÁVKY', 10, 16);

      const stops = s.upcomingStops && s.upcomingStops.length > 0
        ? s.upcomingStops
        : [s.nextStop || s.destination || 'DPO Ostrava'];
      for (let i = 0; i < 3; i++) {
        const y = 46 + i * 24;
        const name = stops[i];
        if (!name) {
          rctx.fillStyle = '#334155';
          rctx.font = '600 13px system-ui, sans-serif';
          rctx.fillText(`${i + 1}. —`, 10, y, 236);
          continue;
        }
        const distSuffix =
          i === 0 && s.nextStopDistanceMeters != null && Number.isFinite(s.nextStopDistanceMeters)
            ? ` (${Math.round(s.nextStopDistanceMeters)} m)`
            : '';
        rctx.fillStyle = i === 0 ? '#f0f9ff' : '#94a3b8';
        rctx.font = i === 0 ? 'bold 14px system-ui, sans-serif' : '600 13px system-ui, sans-serif';
        rctx.fillText(`${i + 1}. ${name}${distSuffix}`, 10, y, 236);
      }

      // Bottom operational status bar: doors | traction/brake | sand
      rctx.fillStyle = '#0f172a';
      rctx.fillRect(3, 114, 250, 43);

      const doorTxt = s.doorPhaseLabel ?? (s.doorsOpen ? 'OTEVŘ.' : 'ZAVŘ.');
      rctx.fillStyle = s.doorsOpen ? '#fbbf24' : '#4ade80';
      rctx.font = 'bold 12px system-ui, sans-serif';
      rctx.fillText(`DV: ${doorTxt}`, 10, 128, 86);

      const ctrl = s.controller ?? 0;
      const modeTxt = s.magneticBrakeActive
        ? 'MAG'
        : ctrl > 0.04
          ? 'TAH'
          : ctrl < -0.04
            ? 'BRZDA'
            : 'VÝBĚH';
      rctx.fillStyle = s.magneticBrakeActive
        ? '#f87171'
        : ctrl > 0.04
          ? '#2dd4bf'
          : ctrl < -0.04
            ? '#fb923c'
            : '#cbd5e1';
      rctx.fillText(modeTxt, 102, 128, 66);

      const sandPct = s.sandPercent ?? 100;
      rctx.fillStyle = s.sandingActive ? '#f59e0b' : '#94a3b8';
      rctx.fillText(`PÍS ${sandPct}%`, 176, 128, 72);

      if (s.wiperModeLabel) {
        rctx.fillStyle = '#7dd3fc';
        rctx.font = '600 11px system-ui, sans-serif';
        rctx.fillText(`STĚRAČE: ${s.wiperModeLabel}`, 10, 146, 236);
      }
      this.digitalRightTex.needsUpdate = true;
    }
  }

  update(dt: number, state: TramInteriorUpdateState): void {
    const clampedDt = Math.max(0, Math.min(0.1, dt));

    this.emergencyBtnMesh.position.y = state.emergency ? 1.998 : 2.01;
    this.emergencyBtnMat.emissiveIntensity = state.emergency ? 2.4 : 0.35;

    const doorOpen = Math.max(0, Math.min(1, state.cabDoorOpen01));
    this.cabDoorMesh.position.x = doorOpen * 0.78;

    const cov = Math.max(0, Math.min(1, state.dropsCoverage01));
    this.lastDropsCoverage = cov;
    this.dropletMesh.visible = this.detailVisible && cov > 0.01;
    this.dropletMat.opacity = cov * 0.75;

    const speedRatio = Math.max(0, Math.min(1, Math.abs(state.speedKmh) / 80));
    const needleAngle = Math.PI * 0.75 - speedRatio * Math.PI * 1.5;
    if (this.retroNeedle) this.retroNeedle.rotation.z = needleAngle;
    if (this.modernNeedle) this.modernNeedle.rotation.z = needleAngle;

    this.drawSalonInfo(state);

    if (state.isCabView === false || !this.detailVisible) {
      return;
    }

    if (state.syncDisplayTick !== undefined) {
      if (state.syncDisplayTick) {
        this.drawCockpitDisplays(state);
      }
      return;
    }

    this.lcdTimerSec += clampedDt;
    if (this.lcdTimerSec >= 0.22) {
      this.lcdTimerSec = 0;
      const shownKmh =
        state.displayKmh !== undefined ? state.displayKmh : Math.round(Math.abs(state.speedKmh));
      const key = `${this.cabStyle}|${shownKmh}|${Math.round(state.limitKmh)}|${state.notchIndex}|${state.doorsOpen ? 1 : 0}|${state.lineNumber}|${state.nextStop}`;
      if (key !== this.lastCockpitKey) {
        this.lastCockpitKey = key;
        this.drawCockpitDisplays(state);
      }
    }
  }

  dispose(): void {
    for (const d of this.disposables) {
      d.dispose();
    }
  }
}
