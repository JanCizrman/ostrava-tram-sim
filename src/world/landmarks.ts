import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { resolveLandmarkAnchors, type StopPoint, type Vec2 } from '../core/index.ts';
import type { OsmRoad, OsmTrack } from './osmTypes.ts';
import type { PlacedPlatform } from './stopPlacement.ts';
import {
  findClearLandmarkPlacement,
  LANDMARK_FOOTPRINTS,
  type OrientedRect2D,
} from './corridorClearance.ts';

function box(w: number, h: number, d: number, x: number, y: number, z: number, ry = 0): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

function cyl(
  rt: number,
  rb: number,
  h: number,
  segs: number,
  x: number,
  y: number,
  z: number
): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rt, rb, h, segs);
  g.translate(x, y, z);
  return g;
}

function mergeList(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(normalized, false);
  for (const g of list) g.dispose();
  for (const g of normalized) g.dispose();
  return merged ?? new THREE.BoxGeometry(0.1, 0.1, 0.1);
}

function createStationSignTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 4 signature Ostrava 3D landmarks anchored near real DPO stops,
 * built from merged geometry batches (~4-6 draw calls each) and distance-culled at 720 m.
 */
export class OstravaLandmarksManager {
  readonly group = new THREE.Group();
  private readonly landmarkGroups: THREE.Group[] = [];
  private readonly placedFootprints: OrientedRect2D[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly rustSteelMat: THREE.MeshStandardMaterial;
  private readonly darkSteelMat: THREE.MeshStandardMaterial;
  private readonly concreteMat: THREE.MeshStandardMaterial;
  private readonly brickMat: THREE.MeshStandardMaterial;
  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly warmGlowMat: THREE.MeshStandardMaterial;
  private readonly cyanGlowMat: THREE.MeshStandardMaterial;
  private readonly boltGlowMat: THREE.MeshStandardMaterial;
  private readonly dpoBlueMat: THREE.MeshStandardMaterial;

  constructor(
    stops: readonly StopPoint[],
    tracks: readonly OsmTrack[] = [],
    roads: readonly OsmRoad[] = [],
    platforms: readonly PlacedPlatform[] = []
  ) {
    this.group.name = 'ostrava-landmarks';

    this.rustSteelMat = new THREE.MeshStandardMaterial({
      color: 0x6b3f2b,
      roughness: 0.78,
      metalness: 0.58,
    });
    this.darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.62,
      metalness: 0.72,
    });
    this.concreteMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.88,
      metalness: 0.06,
    });
    this.brickMat = new THREE.MeshStandardMaterial({
      color: 0x8c3b2b,
      roughness: 0.86,
      metalness: 0.05,
    });
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      roughness: 0.14,
      metalness: 0.35,
      clearcoat: 0.9,
      envMapIntensity: 1.4,
    });
    this.warmGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.15,
      roughness: 0.3,
    });
    this.cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.2,
      roughness: 0.3,
    });
    this.boltGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.25,
      roughness: 0.25,
    });
    this.dpoBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0099b8,
      roughness: 0.4,
      metalness: 0.35,
    });

    this.materials.push(
      this.rustSteelMat,
      this.darkSteelMat,
      this.concreteMat,
      this.brickMat,
      this.glassMat,
      this.warmGlowMat,
      this.cyanGlowMat,
      this.boltGlowMat,
      this.dpoBlueMat
    );

    const anchors = resolveLandmarkAnchors(stops);
    for (const anchor of anchors) {
      const dims = LANDMARK_FOOTPRINTS[anchor.id];
      const placement =
        tracks.length > 0 || roads.length > 0 || platforms.length > 0
          ? findClearLandmarkPlacement(anchor, dims, tracks, roads, platforms, 90)
          : {
              x: anchor.x,
              z: anchor.z,
              yaw: anchor.yaw,
              shiftedMeters: 0,
              clearance: {
                clear: true,
                minTrackDist: Infinity,
                minRoadDist: Infinity,
                minPlatformDist: Infinity,
                nearestTrackPoint: null,
              },
            };

      if (!placement) {
        // Never spawn a landmark if no conflict-free plot exists within 90 m
        continue;
      }

      let g: THREE.Group;
      if (anchor.id === 'dolni_vitkovice') {
        g = this.buildDolniVitkovice();
      } else if (anchor.id === 'karolina_trojhali') {
        g = this.buildKarolinaTrojhali();
      } else if (anchor.id === 'hlavni_nadrazi') {
        g = this.buildHlavniNadrazi();
      } else {
        g = this.buildCentrumElektra();
      }
      g.name = `landmark-${anchor.id}`;
      g.position.set(placement.x, 0, placement.z);
      g.rotation.y = placement.yaw;
      this.landmarkGroups.push(g);
      this.placedFootprints.push({
        cx: placement.x,
        cz: placement.z,
        halfWidth: dims.halfWidth,
        halfDepth: dims.halfDepth,
        yaw: placement.yaw,
      });
      this.group.add(g);
    }
  }

  getPlacedFootprints(): readonly OrientedRect2D[] {
    return this.placedFootprints;
  }

  private addMerged(
    parent: THREE.Group,
    geoms: THREE.BufferGeometry[],
    mat: THREE.Material,
    castShadow = true
  ): void {
    const m = mergeList(geoms);
    this.geometries.push(m);
    const mesh = new THREE.Mesh(m, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  private buildDolniVitkovice(): THREE.Group {
    const g = new THREE.Group();

    // 3 Blast furnaces + pipes + industrial plinth (sunk to y=-0.35 for zero float)
    const rustParts: THREE.BufferGeometry[] = [
      box(44, 1.4, 34, 0, 0.35, 0),
      cyl(5.2, 6.4, 34, 12, -12, 17, -4),
      cyl(3.2, 5.2, 9, 12, -12, 38.5, -4),
      cyl(4.8, 6.0, 31, 12, 6, 15.5, -6),
      cyl(3.0, 4.8, 8, 12, 6, 35, -6),
      cyl(4.5, 5.5, 28, 12, 18, 14, 4),
      box(34, 1.8, 2.2, 2, 24, -5),
      box(22, 1.4, 1.8, 12, 18, 0, 0.45),
      cyl(1.4, 1.4, 24, 8, -4, 16, 6),
    ];
    this.addMerged(g, rustParts, this.rustSteelMat);

    // Gong Gasometer auditorium + steel truss frame
    const steelParts: THREE.BufferGeometry[] = [
      cyl(13.5, 13.5, 14, 18, -16, 7, 16),
      cyl(9.5, 13.5, 3.2, 18, -16, 15.6, 16),
      box(12, 18, 12, -12, 53, -4), // Bolt Tower upper steel truss
      box(16, 1.5, 16, -12, 43, -4),
    ];
    this.addMerged(g, steelParts, this.darkSteelMat);

    // Bolt Tower illuminated spiral crown + Gong glowing ring
    const boltParts: THREE.BufferGeometry[] = [
      cyl(6.2, 5.2, 12, 14, -12, 51, -4),
      box(11, 2.4, 11, -12, 62, -4, 0.4),
      cyl(13.8, 13.8, 1.2, 18, -16, 2.2, 16),
    ];
    this.addMerged(g, boltParts, this.boltGlowMat, false);

    return g;
  }

  private buildKarolinaTrojhali(): THREE.Group {
    const g = new THREE.Group();

    // Forum Nová Karolina modern faceted facade
    this.addMerged(g, [
      box(34, 18, 22, 12, 8.7, 0),
      box(14, 21, 16, 24, 10.2, 2, 0.25),
    ], this.concreteMat);

    this.addMerged(g, [
      box(34.4, 11, 18, 12, 10, 0),
      box(14.3, 13, 12, 24, 11.5, 2, 0.25),
    ], this.glassMat, false);

    // Historic brick Trojhalí Karolina (twin sawtooth industrial halls)
    this.addMerged(g, [
      box(26, 11, 12, -16, 5.2, -6),
      box(26, 11, 12, -16, 5.2, 8),
      box(26.5, 3.2, 10, -16, 12, -6),
      box(26.5, 3.2, 10, -16, 12, 8),
    ], this.brickMat);

    this.addMerged(g, [
      box(24, 4.2, 12.4, -16, 5.6, -6),
      box(24, 4.2, 12.4, -16, 5.6, 8),
    ], this.warmGlowMat, false);

    this.addMerged(g, [
      box(28, 1.2, 0.8, 12, 16.2, 11.2),
      box(0.8, 14, 0.8, 28, 8, 11.2),
    ], this.cyanGlowMat, false);

    return g;
  }

  private buildHlavniNadrazi(): THREE.Group {
    const g = new THREE.Group();

    // Main station modernist hall + tall clock/wing tower + plinth
    this.addMerged(g, [
      box(46, 13, 16, 0, 6.2, -4),
      box(12, 20, 12, -18, 9.7, -4),
      box(34, 0.9, 11, 0, 5.4, 8), // Cantilevered forecourt canopy
    ], this.concreteMat);

    // Canopy support columns + roof fascia
    this.addMerged(g, [
      cyl(0.35, 0.42, 5.5, 8, -12, 2.6, 12),
      cyl(0.35, 0.42, 5.5, 8, 0, 2.6, 12),
      cyl(0.35, 0.42, 5.5, 8, 12, 2.6, 12),
      box(34.4, 0.45, 11.4, 0, 5.9, 8),
    ], this.dpoBlueMat);

    // Curtain glass + warm interior hall glow
    this.addMerged(g, [
      box(36, 9, 16.4, 2, 5.5, -4),
    ], this.glassMat, false);

    this.addMerged(g, [
      box(32, 3.4, 16.6, 2, 2.2, -4),
    ], this.warmGlowMat, false);

    const signTex = createStationSignTexture('OSTRAVA HL. N.');
    this.textures.push(signTex);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
    this.materials.push(signMat);
    const signGeom = new THREE.PlaneGeometry(14, 2.6);
    this.geometries.push(signGeom);
    const signMesh = new THREE.Mesh(signGeom, signMat);
    signMesh.position.set(2, 14.5, 4.2);
    g.add(signMesh);

    return g;
  }

  private buildCentrumElektra(): THREE.Group {
    const g = new THREE.Group();

    // Historic Ostrava corner palace & perimeter block
    this.addMerged(g, [
      box(28, 16, 16, 0, 7.7, 0),
      box(16, 18, 18, -14, 8.7, 2),
      cyl(4.2, 4.5, 22, 10, -14, 10.7, 10),
    ], this.concreteMat);

    this.addMerged(g, [
      box(29, 3.8, 16.5, 0, 17.5, 0),
      cyl(0.4, 4.5, 5.5, 10, -14, 24.4, 10),
    ], this.brickMat);

    // Ground-floor glowing shopfronts + upper illuminated windows
    this.addMerged(g, [
      box(28.4, 3.6, 16.4, 0, 2.0, 0),
      box(16.4, 3.6, 18.4, -14, 2.0, 2),
      box(26, 7.5, 16.2, 0, 10.2, 0),
    ], this.warmGlowMat, false);

    return g;
  }

  setNightFactor(nightFactor: number): void {
    const n = Math.max(0, Math.min(1, nightFactor));
    this.warmGlowMat.emissiveIntensity = 0.08 + n * 1.9;
    this.cyanGlowMat.emissiveIntensity = 0.15 + n * 2.1;
    this.boltGlowMat.emissiveIntensity = 0.22 + n * 2.6;
  }

  updateVisibility(playerPos: Vec2): void {
    const maxSq = 720 * 720;
    for (const g of this.landmarkGroups) {
      const dx = g.position.x - playerPos.x;
      const dz = g.position.z - playerPos.z;
      g.visible = dx * dx + dz * dz <= maxSq;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.landmarkGroups.length = 0;
    this.group.clear();
  }
}
