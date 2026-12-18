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

function box(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  ry = 0,
  rx = 0
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx !== 0) g.rotateX(rx);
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

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function createStationSignTexture(text: string, bg = '#09111f', accent = '#38bdf8'): THREE.CanvasTexture | null {
  return makeCanvasTex(512, 96, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 38px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, h * 0.52);
  });
}

function createClockFaceTexture(): THREE.CanvasTexture | null {
  return makeCanvasTex(128, 128, (ctx) => {
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40);
      ctx.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64, 28);
    ctx.moveTo(64, 64);
    ctx.lineTo(94, 72);
    ctx.stroke();
  });
}

interface LandmarkEntry {
  readonly group: THREE.Group;
  readonly isSkyline: boolean;
  readonly skylineCullDistance: number;
}

/**
 * 4 signature Ostrava 3D landmarks placed via exact WGS84 -> XZ projection,
 * built from articulated merged geometry batches + crisp procedural PBR/CanvasTextures
 * and guaranteed clear of tram tracks, stop platforms, and vehicle roads.
 */
export class OstravaLandmarksManager {
  readonly group = new THREE.Group();
  private readonly landmarkEntries: LandmarkEntry[] = [];
  private readonly placedFootprints: OrientedRect2D[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly rustSteelMat: THREE.MeshStandardMaterial;
  private readonly darkSteelMat: THREE.MeshStandardMaterial;
  private readonly concreteMat: THREE.MeshStandardMaterial;
  private readonly brickArchMat: THREE.MeshStandardMaterial;
  private readonly copperFacadeMat: THREE.MeshStandardMaterial;
  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly warmGlowMat: THREE.MeshStandardMaterial;
  private readonly cyanGlowMat: THREE.MeshStandardMaterial;
  private readonly boltGlowMat: THREE.MeshStandardMaterial;
  private readonly beaconRedMat: THREE.MeshStandardMaterial;
  private readonly dpoBlueMat: THREE.MeshStandardMaterial;

  constructor(
    stops: readonly StopPoint[],
    tracks: readonly OsmTrack[] = [],
    roads: readonly OsmRoad[] = [],
    platforms: readonly PlacedPlatform[] = []
  ) {
    this.group.name = 'ostrava-landmarks';

    const rustTex = makeCanvasTex(256, 256, (ctx) => {
      ctx.fillStyle = '#713f2c';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 32) {
        ctx.fillStyle = 'rgba(25,14,10,0.34)';
        ctx.fillRect(0, y, 256, 3);
      }
      for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = 'rgba(25,14,10,0.28)';
        ctx.fillRect(x, 0, 3, 256);
      }
      ctx.fillStyle = 'rgba(180,95,55,0.25)';
      for (let i = 0; i < 60; i++) {
        ctx.fillRect((i * 47) % 240, (i * 83) % 240, 12, 24);
      }
    }, 2, 2);

    const brickTex = makeCanvasTex(256, 256, (ctx) => {
      ctx.fillStyle = '#8b3a2b';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 12) {
        ctx.fillStyle = 'rgba(220,200,185,0.22)';
        ctx.fillRect(0, y, 256, 2);
      }
      // Arched industrial Trojhalí windows
      for (const wx of [24, 102, 180]) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(wx, 52, 52, 148);
        ctx.beginPath();
        ctx.arc(wx + 26, 52, 26, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx + 4, 56, 44, 140);
      }
    }, 2, 1);

    const curtainGlassTex = makeCanvasTex(256, 256, (ctx) => {
      ctx.fillStyle = '#16324f';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? '#94a3b8' : '#334155';
        ctx.fillRect(0, y, 256, 4);
      }
      for (let x = 0; x < 256; x += 32) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(x, 0, 3, 256);
      }
      ctx.fillStyle = 'rgba(125,211,252,0.16)';
      ctx.fillRect(8, 8, 112, 240);
    }, 3, 2);

    const copperTex = makeCanvasTex(256, 256, (ctx) => {
      ctx.fillStyle = '#5c2d1f';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 32) {
        ctx.fillStyle = 'rgba(20, 10, 8, 0.35)';
        ctx.fillRect(0, y, 256, 2);
      }
      for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
        ctx.fillRect(x, 0, 6, 256);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.fillRect(x + 6, 0, 2, 256);
      }
    }, 3, 2);

    for (const t of [rustTex, brickTex, curtainGlassTex, copperTex]) {
      if (t) this.textures.push(t);
    }

    this.rustSteelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: rustTex,
      roughness: 0.78,
      metalness: 0.52,
    });
    this.darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.6,
      metalness: 0.72,
    });
    this.concreteMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      roughness: 0.85,
      metalness: 0.06,
    });
    this.brickArchMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: brickTex,
      roughness: 0.84,
      metalness: 0.06,
    });
    this.copperFacadeMat = new THREE.MeshStandardMaterial({
      color: 0x8c4a32,
      map: copperTex,
      roughness: 0.38,
      metalness: 0.56,
    });
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: curtainGlassTex,
      emissive: 0x1e3a5f,
      emissiveIntensity: 0.04,
      roughness: 0.14,
      metalness: 0.35,
      clearcoat: 0.9,
      envMapIntensity: 1.35,
    });
    this.warmGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.12,
      roughness: 0.3,
    });
    this.cyanGlowMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.18,
      roughness: 0.3,
    });
    this.boltGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.25,
      roughness: 0.25,
    });
    this.beaconRedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.45,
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
      this.brickArchMat,
      this.copperFacadeMat,
      this.glassMat,
      this.warmGlowMat,
      this.cyanGlowMat,
      this.boltGlowMat,
      this.beaconRedMat,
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
        g = this.buildNovaRadnice();
      }
      g.name = `landmark-${anchor.id}`;
      g.position.set(placement.x, 0, placement.z);
      g.rotation.y = placement.yaw;
      this.landmarkEntries.push({
        group: g,
        isSkyline: anchor.isSkyline ?? false,
        skylineCullDistance: anchor.skylineCullDistance ?? 720,
      });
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

  /**
   * Dolní Vítkovice + Bolt Tower + Gong Gasometer (strictly within ±32 × ±24 m).
   */
  private buildDolniVitkovice(): THREE.Group {
    const g = new THREE.Group();

    const rustParts: THREE.BufferGeometry[] = [
      box(56, 1.2, 42, 0, 0.3, 0),
      // Blast furnace 1 (supporting Bolt Tower, up to ~48 m)
      cyl(5.2, 6.8, 38, 14, -10, 19, -6),
      cyl(3.4, 5.2, 10, 14, -10, 43, -6),
      // Blast furnace 2
      cyl(4.6, 5.8, 34, 14, 7, 17, -7),
      cyl(3.0, 4.6, 9, 14, 7, 38.5, -7),
      // Cowper hot-blast stoves
      cyl(2.6, 2.7, 28, 10, 19, 14, -8),
      cyl(2.6, 2.7, 28, 10, 19, 14, -1),
      // Overhead gas pipeline & inclined skip bridge
      box(36, 2.0, 2.2, 2, 27, -6.5),
      box(22, 1.5, 1.8, 10, 20, -1, 0.35),
      cyl(1.3, 1.3, 25, 8, -2, 18, 2),
    ];
    this.addMerged(g, rustParts, this.rustSteelMat);

    // Gong Gasometer auditorium + Bolt Tower steel frame (rising to ~76 m)
    const steelParts: THREE.BufferGeometry[] = [
      cyl(10.4, 10.4, 14.0, 20, -15, 7.0, 10),
      cyl(7.6, 10.4, 3.0, 20, -15, 15.5, 10),
      // Bolt Tower structural core, decks & pinnacle
      box(11.6, 22, 11.6, -10, 58, -6),
      box(16.2, 1.4, 16.2, -10, 48.5, -6),
      box(14.0, 1.2, 14.0, -10, 68.5, -6),
      cyl(0.45, 0.9, 7.0, 8, -10, 72.5, -6),
      // Blast furnace cooling rings
      cyl(6.9, 6.9, 0.8, 14, -10, 14, -6),
      cyl(6.0, 6.0, 0.8, 14, -10, 26, -6),
      cyl(6.0, 6.0, 0.8, 14, 7, 14, -7),
    ];
    this.addMerged(g, steelParts, this.darkSteelMat);

    // Bolt Tower helical glass crown + Gong glowing base ring (subtle night uplight)
    const boltParts: THREE.BufferGeometry[] = [
      cyl(6.4, 5.2, 15.0, 16, -10, 57, -6),
      box(11.2, 2.4, 11.2, -10, 69.8, -6, 0.45),
      cyl(10.7, 10.7, 1.1, 20, -15, 2.2, 10),
    ];
    this.addMerged(g, boltParts, this.boltGlowMat, false);

    this.addMerged(
      g,
      [
        cyl(0.55, 0.55, 1.0, 8, -10, 76.2, -6),
        cyl(0.45, 0.45, 0.8, 8, 7, 43.4, -7),
      ],
      this.beaconRedMat,
      false
    );

    return g;
  }

  /**
   * Forum Nová Karolina (copper-clad + glazed block) + Twin Brick Trojhalí Halls (within ±34 × ±24 m).
   */
  private buildKarolinaTrojhali(): THREE.Group {
    const g = new THREE.Group();

    // Forum Nová Karolina main architectural volume (East/South-East: x in [-4..30], z in [-18..18])
    this.addMerged(
      g,
      [
        box(32, 18, 30, 13, 8.8, 0),
        box(18, 22, 18, 18, 10.8, 3, 0.14),
        box(18, 1.0, 6, 12, 4.6, 17.5), // main entrance canopy
      ],
      this.copperFacadeMat
    );
    // Dark concrete plinth & cornice band
    this.addMerged(
      g,
      [
        box(32.8, 1.4, 30.8, 13, 18.2, 0),
        box(32.4, 2.2, 30.4, 13, 0.9, 0),
      ],
      this.concreteMat
    );
    // Large modern glazed curtain wall sections
    this.addMerged(
      g,
      [
        box(32.4, 12.2, 24, 13, 9.6, 0),
        box(18.4, 14.5, 14, 18, 11.4, 3, 0.14),
      ],
      this.glassMat,
      false
    );

    // Twin historic brick Trojhalí halls (West side: x in [-30..-8], z in [-15..15])
    this.addMerged(
      g,
      [
        box(20, 10.5, 12, -19, 5.0, -7.5),
        box(20, 10.5, 12, -19, 5.0, 7.5),
      ],
      this.brickArchMat
    );
    // Pitched roofs & exposed steel trusses on Trojhalí
    this.addMerged(
      g,
      [
        box(20.6, 2.8, 6.6, -19, 11.2, -9.8, 0, -0.35),
        box(20.6, 2.8, 6.6, -19, 11.2, -5.2, 0, 0.35),
        box(20.6, 2.8, 6.6, -19, 11.2, 5.2, 0, -0.35),
        box(20.6, 2.8, 6.6, -19, 11.2, 9.8, 0, 0.35),
        box(20.8, 0.6, 1.2, -19, 13.0, -7.5),
        box(20.8, 0.6, 1.2, -19, 13.0, 7.5),
      ],
      this.darkSteelMat
    );
    // Warm skylight strips & glowing Forum cyan fascia
    this.addMerged(
      g,
      [
        box(18, 1.2, 1.8, -19, 13.3, -7.5),
        box(18, 1.2, 1.8, -19, 13.3, 7.5),
        box(24, 3.0, 30.6, 13, 2.2, 0),
      ],
      this.warmGlowMat,
      false
    );
    this.addMerged(
      g,
      [
        box(26, 0.9, 0.7, 13, 16.5, 15.2),
        box(0.7, 13, 0.7, 26.8, 7.5, 15.2),
        box(0.7, 13, 0.7, -1.2, 7.5, 15.2),
      ],
      this.cyanGlowMat,
      false
    );

    const signTex = createStationSignTexture('FORUM NOVÁ KAROLINA', '#0b1729', '#0ea5e9');
    if (signTex) {
      this.textures.push(signTex);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
      this.materials.push(signMat);
      const signGeom = new THREE.PlaneGeometry(15, 2.3);
      this.geometries.push(signGeom);
      const signMesh = new THREE.Mesh(signGeom, signMat);
      signMesh.position.set(13, 14.6, 15.35);
      g.add(signMesh);
    }

    return g;
  }

  /**
   * Hlavní nádraží Ostrava (Brusel style hall, cantilevered canopy & clock tower, within ±28 × ±22 m).
   */
  private buildHlavniNadrazi(): THREE.Group {
    const g = new THREE.Group();

    this.addMerged(
      g,
      [
        box(46, 13.5, 16, 0, 6.5, -5),
        box(9.5, 21.5, 9.5, -17, 10.4, -5), // Brussels-style clock/admin tower
        box(38, 0.9, 10.0, 0, 5.6, 8.2), // iconic cantilevered forecourt canopy
      ],
      this.concreteMat
    );

    this.addMerged(
      g,
      [
        cyl(0.32, 0.4, 5.6, 8, -14, 2.7, 12.2),
        cyl(0.32, 0.4, 5.6, 8, 0, 2.7, 12.2),
        cyl(0.32, 0.4, 5.6, 8, 14, 2.7, 12.2),
        box(38.6, 0.5, 10.4, 0, 6.1, 8.2),
        box(46.8, 0.6, 16.6, 0, 13.4, -5),
      ],
      this.dpoBlueMat
    );

    // Tall glazed departure concourse facade + glowing warm interior concourse
    this.addMerged(g, [box(36, 10.2, 16.4, 3.0, 6.2, -5)], this.glassMat, false);
    this.addMerged(g, [box(34, 4.4, 16.7, 3.0, 2.5, -5)], this.warmGlowMat, false);

    const signTex = createStationSignTexture('OSTRAVA HLAVNÍ NÁDRAŽÍ');
    if (signTex) {
      this.textures.push(signTex);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
      this.materials.push(signMat);
      const signGeom = new THREE.PlaneGeometry(18, 2.8);
      this.geometries.push(signGeom);
      const signMesh = new THREE.Mesh(signGeom, signMat);
      signMesh.position.set(3.0, 12.0, 3.4);
      g.add(signMesh);
    }

    const clockTex = createClockFaceTexture();
    if (clockTex) {
      this.textures.push(clockTex);
      const clockMat = new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false });
      this.materials.push(clockMat);
      const clockGeom = new THREE.CircleGeometry(1.85, 16);
      this.geometries.push(clockGeom);
      const clockMesh = new THREE.Mesh(clockGeom, clockMat);
      clockMesh.position.set(-17, 17.5, -0.1);
      g.add(clockMesh);
    }

    return g;
  }

  /**
   * Nová radnice Ostrava — Functionalist civic palace + 85 m observation tower with 4 illuminated clocks (within ±26 × ±18 m).
   */
  private buildNovaRadnice(): THREE.Group {
    const g = new THREE.Group();

    // Functionalist main wing + stepped slender observation tower shaft
    this.addMerged(
      g,
      [
        box(46, 16, 26, 0, 7.8, 0),
        box(18, 22, 16, 0, 11.0, 0),
        box(9.6, 56, 9.6, 0, 38.0, 0), // main tower up to y=66
        box(6.4, 11, 6.4, 0, 72.5, 0), // upper lantern up to y=78
      ],
      this.concreteMat
    );

    // Copper-bronze observation gallery, vertical ribs, and spire
    this.addMerged(
      g,
      [
        box(12.2, 1.4, 12.2, 0, 66.5, 0), // main viewing gallery deck
        box(8.4, 1.0, 8.4, 0, 78.2, 0),
        cyl(0.22, 1.4, 7.2, 10, 0, 82.0, 0), // spire up to ~85.6 m
      ],
      this.copperFacadeMat
    );

    // Vertical glazed stair/elevator strip + gallery windows
    this.addMerged(
      g,
      [
        box(10.0, 44, 3.2, 0, 42, 0),
        box(3.2, 44, 10.0, 0, 42, 0),
        box(7.0, 6.5, 7.0, 0, 72.0, 0),
        box(46.4, 10.5, 22, 0, 8.5, 0),
      ],
      this.glassMat,
      false
    );

    // Warm night floodlighting on the tower crown & palace colonnade
    this.addMerged(
      g,
      [
        box(10.2, 4.2, 10.2, 0, 64.0, 0),
        box(7.2, 2.6, 7.2, 0, 75.8, 0),
        box(38, 3.2, 26.5, 0, 2.1, 0),
      ],
      this.warmGlowMat,
      false
    );

    // Red aviation obstruction beacon at spire tip
    this.addMerged(g, [cyl(0.5, 0.5, 1.0, 8, 0, 85.8, 0)], this.beaconRedMat, false);

    // 4 illuminated tower clock faces (N/S/E/W) so the clock is readable from tracks to the West as well
    const clockTex = createClockFaceTexture();
    if (clockTex) {
      this.textures.push(clockTex);
      const clockMat = new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false });
      this.materials.push(clockMat);
      const clockGeom = new THREE.CircleGeometry(2.35, 18);
      this.geometries.push(clockGeom);
      const sides: readonly { x: number; z: number; ry: number }[] = [
        { x: 0, z: 4.92, ry: 0 },
        { x: 0, z: -4.92, ry: Math.PI },
        { x: 4.92, z: 0, ry: Math.PI * 0.5 },
        { x: -4.92, z: 0, ry: -Math.PI * 0.5 },
      ];
      for (const s of sides) {
        const cm = new THREE.Mesh(clockGeom, clockMat);
        cm.position.set(s.x, 58.0, s.z);
        cm.rotation.y = s.ry;
        g.add(cm);
      }
    }

    return g;
  }

  setNightFactor(nightFactor: number): void {
    const n = Math.max(0, Math.min(1, nightFactor));
    this.warmGlowMat.emissiveIntensity = 0.08 + n * 1.85;
    this.cyanGlowMat.emissiveIntensity = 0.12 + n * 1.9;
    this.boltGlowMat.emissiveIntensity = 0.2 + n * 2.3;
    this.beaconRedMat.emissiveIntensity = 0.4 + n * 2.6;
    this.glassMat.emissiveIntensity = 0.03 + n * 0.32;
  }

  updateVisibility(playerPos: Vec2, cullDistance = 720): void {
    for (const entry of this.landmarkEntries) {
      const effectiveDist = entry.isSkyline
        ? Math.max(cullDistance, entry.skylineCullDistance)
        : cullDistance;
      const maxSq = effectiveDist * effectiveDist;
      const dx = entry.group.position.x - playerPos.x;
      const dz = entry.group.position.z - playerPos.z;
      entry.group.visible = dx * dx + dz * dz <= maxSq;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.landmarkEntries.length = 0;
    this.group.clear();
  }
}
