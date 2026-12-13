import * as THREE from 'three';
import type { SwitchDirection, SwitchNode, TrackNetwork, Vec2 } from '../core/index.ts';
import type { OsmTrack } from '../world/osmTypes.ts';
import { minDistancePointToTracks } from '../world/stopPlacement.ts';

interface SwitchVisualEntry {
  readonly sw: SwitchNode;
  readonly group: THREE.Group;
  readonly bladePivot: THREE.Group;
  readonly frontScreenMat: THREE.MeshBasicMaterial;
  readonly backScreenMat: THREE.MeshBasicMaterial;
  lastBranchIndex: number;
  lastLocked: boolean;
}

function createArrowTexture(direction: SwitchDirection, locked: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Dark LED signal background
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 256, 256);

  // Outer bezel frame (red alert when locked by tram bogie, amber/slate otherwise)
  ctx.strokeStyle = locked ? '#ef4444' : direction === 'straight' ? '#38bdf8' : '#f59e0b';
  ctx.lineWidth = locked ? 16 : 10;
  ctx.strokeRect(10, 10, 236, 236);

  // Draw crisp luminous Czech tram switch arrow
  ctx.save();
  ctx.translate(128, 132);
  if (direction === 'left') {
    ctx.rotate(-Math.PI / 4);
  } else if (direction === 'right') {
    ctx.rotate(Math.PI / 4);
  }

  const color = direction === 'straight' ? '#fef9c3' : '#fbbf24';
  ctx.shadowColor = direction === 'straight' ? '#fde047' : '#f59e0b';
  ctx.shadowBlur = 22;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Arrow shaft
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(0, -44);
  ctx.stroke();

  // Arrow head
  ctx.beginPath();
  ctx.moveTo(0, -82);
  ctx.lineTo(-50, -24);
  ctx.lineTo(50, -24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (locked) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(216, 40, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export class SwitchVisualManager {
  readonly group = new THREE.Group();
  private readonly entries: SwitchVisualEntry[] = [];
  private readonly textures = new Map<string, THREE.CanvasTexture>();
  private readonly sharedMaterials: THREE.Material[] = [];
  private readonly sharedGeometries: THREE.BufferGeometry[] = [];
  private readonly perSwitchMaterials: THREE.Material[] = [];

  constructor(network: TrackNetwork, allTracks: readonly OsmTrack[]) {
    this.group.name = 'switch-visuals';

    // Pre-generate 6 textures (3 directions x locked/unlocked)
    for (const dir of ['straight', 'left', 'right'] as const) {
      for (const locked of [false, true]) {
        this.textures.set(`${dir}:${locked}`, createArrowTexture(dir, locked));
      }
    }

    const basePlateGeom = new THREE.BoxGeometry(1.56, 0.016, 3.8);
    const bladeGeom = new THREE.BoxGeometry(0.08, 0.165, 4.3);
    const tieBarGeom = new THREE.BoxGeometry(1.4, 0.055, 0.14);
    const motorBoxGeom = new THREE.BoxGeometry(0.46, 0.22, 0.68);
    const mastGeom = new THREE.CylinderGeometry(0.055, 0.072, 3.85, 8);
    const headGeom = new THREE.BoxGeometry(1.02, 1.02, 0.28);
    const visorGeom = new THREE.BoxGeometry(1.06, 0.07, 0.36);
    const frontPlaneGeom = new THREE.PlaneGeometry(0.88, 0.88);
    const backPlaneGeom = new THREE.PlaneGeometry(0.56, 0.56);

    this.sharedGeometries.push(
      basePlateGeom,
      bladeGeom,
      tieBarGeom,
      motorBoxGeom,
      mastGeom,
      headGeom,
      visorGeom,
      frontPlaneGeom,
      backPlaneGeom
    );

    const basePlateMat = new THREE.MeshStandardMaterial({
      color: 0x2b3038,
      roughness: 0.78,
      metalness: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.88,
    });
    const tieBarMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.45,
      metalness: 0.3,
    });
    const motorMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.5,
      metalness: 0.25,
    });
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.35,
    });
    const mastMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.55,
      metalness: 0.6,
    });

    this.sharedMaterials.push(
      basePlateMat,
      bladeMat,
      tieBarMat,
      motorMat,
      housingMat,
      mastMat
    );

    for (const sw of network.getSwitches()) {
      const swGroup = new THREE.Group();
      swGroup.name = sw.id;

      const stemAngle = Math.atan2(sw.stemTravelDir.x, sw.stemTravelDir.z);
      const rightDir = { x: -sw.stemTravelDir.z, z: sw.stemTravelDir.x };

      // 1. Low-profile switch slide-chair plate cleanly above sleepers (0.090) and below rail top (0.150)
      const basePlate = new THREE.Mesh(basePlateGeom, basePlateMat);
      basePlate.position.set(
        sw.x + sw.stemTravelDir.x * 2.0,
        0.098,
        sw.z + sw.stemTravelDir.z * 2.0
      );
      basePlate.rotation.y = stemAngle;
      basePlate.receiveShadow = true;
      swGroup.add(basePlate);

      // Roadside point machine box
      const motorBox = new THREE.Mesh(motorBoxGeom, motorMat);
      motorBox.position.set(
        sw.x + sw.stemTravelDir.x * 0.65 + rightDir.x * 1.55,
        0.13,
        sw.z + sw.stemTravelDir.z * 0.65 + rightDir.z * 1.55
      );
      motorBox.rotation.y = stemAngle;
      swGroup.add(motorBox);

      // 2. Moveable switch tongue blades + tie rod
      const bladePivot = new THREE.Group();
      bladePivot.position.set(sw.x, 0, sw.z);

      const leftBlade = new THREE.Mesh(bladeGeom, bladeMat);
      leftBlade.position.set(-0.675, 0.175, 2.15);
      const rightBlade = new THREE.Mesh(bladeGeom, bladeMat);
      rightBlade.position.set(0.675, 0.175, 2.15);
      const tieBar = new THREE.Mesh(tieBarGeom, tieBarMat);
      tieBar.position.set(0, 0.125, 0.45);
      bladePivot.add(leftBlade, rightBlade, tieBar);
      swGroup.add(bladePivot);

      // 3. Overhead/roadside tram switch signal placed clear of all tracks
      const signalPos = this.findSignalPosition(sw, rightDir, allTracks);
      const mast = new THREE.Mesh(mastGeom, mastMat);
      mast.position.set(signalPos.x, 1.85, signalPos.z);
      swGroup.add(mast);

      const headGroup = new THREE.Group();
      headGroup.position.set(signalPos.x, 3.6, signalPos.z);
      headGroup.rotation.y = Math.atan2(-sw.stemTravelDir.x, -sw.stemTravelDir.z);

      const headBox = new THREE.Mesh(headGeom, housingMat);
      headGroup.add(headBox);

      const visor = new THREE.Mesh(visorGeom, housingMat);
      visor.position.set(0, 0.51, 0.12);
      headGroup.add(visor);

      const activeBranch = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];
      const initTex = this.getTexture(activeBranch.direction, false);

      const frontScreenMat = new THREE.MeshBasicMaterial({
        map: initTex,
        toneMapped: false,
      });
      const backScreenMat = new THREE.MeshBasicMaterial({
        map: initTex,
        toneMapped: false,
      });
      this.perSwitchMaterials.push(frontScreenMat, backScreenMat);

      const frontScreen = new THREE.Mesh(frontPlaneGeom, frontScreenMat);
      frontScreen.position.set(0, 0, 0.146);
      headGroup.add(frontScreen);

      const backScreen = new THREE.Mesh(backPlaneGeom, backScreenMat);
      backScreen.position.set(0, 0, -0.146);
      backScreen.rotation.y = Math.PI;
      headGroup.add(backScreen);

      swGroup.add(headGroup);
      this.group.add(swGroup);

      const entry: SwitchVisualEntry = {
        sw,
        group: swGroup,
        bladePivot,
        frontScreenMat,
        backScreenMat,
        lastBranchIndex: -1,
        lastLocked: false,
      };
      this.applySwitchVisual(entry, false);
      this.entries.push(entry);
    }
  }

  private findSignalPosition(
    sw: SwitchNode,
    rightDir: { x: number; z: number },
    allTracks: readonly OsmTrack[]
  ): { x: number; z: number } {
    const candidates = [
      { back: 3.5, side: 2.75 },
      { back: 3.5, side: 3.4 },
      { back: 3.5, side: -2.75 },
      { back: 3.5, side: -3.4 },
      { back: 5.0, side: 4.2 },
    ];
    let fallback = {
      x: sw.x - sw.stemTravelDir.x * 3.5 + rightDir.x * 2.75,
      z: sw.z - sw.stemTravelDir.z * 3.5 + rightDir.z * 2.75,
    };
    let bestClearance = -1;

    for (const c of candidates) {
      const cx = sw.x - sw.stemTravelDir.x * c.back + rightDir.x * c.side;
      const cz = sw.z - sw.stemTravelDir.z * c.back + rightDir.z * c.side;
      const clearance = minDistancePointToTracks(cx, cz, allTracks);
      if (clearance >= 1.7) {
        return { x: cx, z: cz };
      }
      if (clearance > bestClearance) {
        bestClearance = clearance;
        fallback = { x: cx, z: cz };
      }
    }
    return fallback;
  }

  private getTexture(direction: SwitchDirection, locked: boolean): THREE.CanvasTexture {
    return this.textures.get(`${direction}:${locked}`)!;
  }

  private applySwitchVisual(entry: SwitchVisualEntry, locked: boolean): void {
    const sw = entry.sw;
    const branch = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];

    const bp = branch.bladePoints;
    const tip = bp[bp.length - 1] ?? {
      x: sw.x + branch.outTangent.x * 4,
      z: sw.z + branch.outTangent.z * 4,
    };
    const dx = tip.x - sw.x;
    const dz = tip.z - sw.z;
    const bladeAngle =
      Math.hypot(dx, dz) > 0.1
        ? Math.atan2(dx, dz)
        : Math.atan2(branch.outTangent.x, branch.outTangent.z);

    entry.bladePivot.rotation.y = bladeAngle;

    const tex = this.getTexture(branch.direction, locked);
    entry.frontScreenMat.map = tex;
    entry.frontScreenMat.needsUpdate = true;
    entry.backScreenMat.map = tex;
    entry.backScreenMat.needsUpdate = true;

    entry.lastBranchIndex = sw.activeBranchIndex;
    entry.lastLocked = locked;
  }

  sync(lockedSwitchId: string | null, focusPos?: Vec2): void {
    const maxDistSq = 180 * 180;
    for (const entry of this.entries) {
      if (focusPos) {
        const dx = entry.sw.x - focusPos.x;
        const dz = entry.sw.z - focusPos.z;
        const visible = dx * dx + dz * dz <= maxDistSq;
        entry.group.visible = visible;
        if (!visible) continue;
      }
      const locked = entry.sw.id === lockedSwitchId;
      if (entry.lastBranchIndex !== entry.sw.activeBranchIndex || entry.lastLocked !== locked) {
        this.applySwitchVisual(entry, locked);
      }
    }
  }

  dispose(): void {
    for (const g of this.sharedGeometries) {
      g.dispose();
    }
    for (const m of this.sharedMaterials) {
      m.dispose();
    }
    for (const m of this.perSwitchMaterials) {
      m.dispose();
    }
    for (const t of this.textures.values()) {
      t.dispose();
    }
    this.textures.clear();
  }
}
