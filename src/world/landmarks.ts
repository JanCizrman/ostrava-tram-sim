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

/**
 * 4 signature Ostrava 3D landmarks anchored near real DPO stops,
 * built from articulated merged geometry batches + crisp procedural PBR/CanvasTextures
 * and guaranteed clear of tram tracks, stop platforms, and vehicle roads.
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
  private readonly brickArchMat: THREE.MeshStandardMaterial;
  private readonly neoclassicalMat: THREE.MeshStandardMaterial;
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

    const neoTex = makeCanvasTex(256, 256, (ctx) => {
      ctx.fillStyle = '#d6c1a3';
      ctx.fillRect(0, 0, 256, 256);
      // Cornice bands
      ctx.fillStyle = '#e7dcc8';
      ctx.fillRect(0, 0, 256, 16);
      ctx.fillRect(0, 176, 256, 12);
      // Framed neoclassical windows
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const x = 14 + c * 62;
          const y = 26 + r * 72;
          ctx.fillStyle = '#f5efe4';
          ctx.fillRect(x - 4, y - 4, 42, 54);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x, y, 34, 46);
        }
      }
      // Ground shopfront arcades
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 194, 256, 62);
    }, 2, 1);

    for (const t of [rustTex, brickTex, curtainGlassTex, neoTex]) {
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
    this.neoclassicalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: neoTex,
      roughness: 0.82,
      metalness: 0.05,
    });
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: curtainGlassTex,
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
      this.neoclassicalMat,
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

  /**
   * Dolní Vítkovice + Bolt Tower + Gong Gasometer (strictly within ±26 × ±20 m).
   */
  private buildDolniVitkovice(): THREE.Group {
    const g = new THREE.Group();

    const rustParts: THREE.BufferGeometry[] = [
      box(48, 1.2, 36, 0, 0.3, 0),
      // Blast furnace 1 (with Bolt Tower base)
      cyl(4.8, 6.2, 34, 14, -10, 17, -6),
      cyl(3.0, 4.8, 9, 14, -10, 38.5, -6),
      // Blast furnace 2
      cyl(4.4, 5.6, 30, 14, 5, 15, -7),
      cyl(2.8, 4.4, 8, 14, 5, 34, -7),
      // Cowper hot-blast stoves
      cyl(2.4, 2.5, 25, 10, 17, 12.5, -8),
      cyl(2.4, 2.5, 25, 10, 17, 12.5, -1),
      // Overhead gas pipeline & inclined skip bridge
      box(32, 1.8, 2.0, 2, 24, -6.5),
      box(20, 1.4, 1.6, 9, 18, -1, 0.35),
      cyl(1.2, 1.2, 23, 8, -2, 16, 2),
    ];
    this.addMerged(g, rustParts, this.rustSteelMat);

    // Gong Gasometer auditorium + Bolt Tower steel lattice frame
    const steelParts: THREE.BufferGeometry[] = [
      cyl(9.8, 9.8, 13.5, 20, -14, 6.75, 9),
      cyl(7.2, 9.8, 2.8, 20, -14, 14.9, 9),
      // Bolt Tower external steel tower & cantilever deck
      box(11, 16, 11, -10, 51, -6),
      box(15, 1.2, 15, -10, 42.5, -6),
      box(13, 1.0, 13, -10, 59, -6),
      // Blast furnace cooling rings
      cyl(6.4, 6.4, 0.7, 14, -10, 12, -6),
      cyl(5.6, 5.6, 0.7, 14, -10, 22, -6),
      cyl(5.8, 5.8, 0.7, 14, 5, 12, -7),
    ];
    this.addMerged(g, steelParts, this.darkSteelMat);

    // Bolt Tower illuminated helical glass crown + Gong glowing base ring
    const boltParts: THREE.BufferGeometry[] = [
      cyl(5.8, 4.8, 11.5, 16, -10, 50, -6),
      box(10.5, 2.0, 10.5, -10, 60.5, -6, 0.45),
      cyl(10.1, 10.1, 1.0, 20, -14, 2.1, 9),
    ];
    this.addMerged(g, boltParts, this.boltGlowMat, false);

    return g;
  }

  /**
   * Forum Nová Karolina + Twin Historic Brick Trojhalí Halls (strictly within ±24 × ±18 m).
   */
  private buildKarolinaTrojhali(): THREE.Group {
    const g = new THREE.Group();

    // Forum Nová Karolina (East side: x in [0..22], z in [-12..12])
    this.addMerged(
      g,
      [
        box(22, 17, 22, 11, 8.2, 0),
        box(12, 20, 14, 16, 9.7, 2, 0.2),
        box(14, 0.9, 5, 10, 4.4, 12.5), // main entrance canopy
      ],
      this.concreteMat
    );
    this.addMerged(
      g,
      [
        box(22.3, 12.5, 20, 11, 9.2, 0),
        box(12.3, 14, 12, 16, 10.8, 2, 0.2),
      ],
      this.glassMat,
      false
    );

    // Twin historic brick Trojhalí halls (West side: x in [-22..-4], z in [-13..13])
    this.addMerged(
      g,
      [
        box(18, 10.5, 11, -13, 5.0, -7),
        box(18, 10.5, 11, -13, 5.0, 7),
      ],
      this.brickArchMat
    );
    // Pitched roofs & exposed steel trusses on Trojhalí
    this.addMerged(
      g,
      [
        box(18.6, 2.8, 6.2, -13, 11.2, -9.2, 0, -0.35),
        box(18.6, 2.8, 6.2, -13, 11.2, -4.8, 0, 0.35),
        box(18.6, 2.8, 6.2, -13, 11.2, 4.8, 0, -0.35),
        box(18.6, 2.8, 6.2, -13, 11.2, 9.2, 0, 0.35),
        box(18.8, 0.6, 1.2, -13, 13.0, -7),
        box(18.8, 0.6, 1.2, -13, 13.0, 7),
      ],
      this.darkSteelMat
    );
    // Warm skylight strips & glowing Forum cyan fascia
    this.addMerged(
      g,
      [
        box(16, 1.2, 1.8, -13, 13.3, -7),
        box(16, 1.2, 1.8, -13, 13.3, 7),
      ],
      this.warmGlowMat,
      false
    );
    this.addMerged(
      g,
      [
        box(20, 0.9, 0.6, 11, 15.8, 11.2),
        box(0.6, 12, 0.6, 21.2, 7, 11.2),
      ],
      this.cyanGlowMat,
      false
    );

    const signTex = createStationSignTexture('FORUM NOVÁ KAROLINA', '#0b1729', '#0ea5e9');
    if (signTex) {
      this.textures.push(signTex);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
      this.materials.push(signMat);
      const signGeom = new THREE.PlaneGeometry(14, 2.2);
      this.geometries.push(signGeom);
      const signMesh = new THREE.Mesh(signGeom, signMat);
      signMesh.position.set(11, 14.2, 11.25);
      g.add(signMesh);
    }

    return g;
  }

  /**
   * Hlavní nádraží Ostrava (strictly within ±25 × ±15 m).
   */
  private buildHlavniNadrazi(): THREE.Group {
    const g = new THREE.Group();

    this.addMerged(
      g,
      [
        box(42, 13, 14, 0, 6.2, -4),
        box(9, 19.5, 9, -16, 9.4, -4), // clock tower
        box(34, 0.85, 8.5, 0, 5.4, 7.2), // forecourt canopy
      ],
      this.concreteMat
    );

    this.addMerged(
      g,
      [
        cyl(0.32, 0.38, 5.5, 8, -12, 2.6, 10.5),
        cyl(0.32, 0.38, 5.5, 8, 0, 2.6, 10.5),
        cyl(0.32, 0.38, 5.5, 8, 12, 2.6, 10.5),
        box(34.4, 0.45, 8.9, 0, 5.9, 7.2),
      ],
      this.dpoBlueMat
    );

    this.addMerged(g, [box(33, 9.5, 14.3, 2.5, 5.6, -4)], this.glassMat, false);
    this.addMerged(g, [box(30, 3.2, 14.5, 2.5, 2.1, -4)], this.warmGlowMat, false);

    const signTex = createStationSignTexture('OSTRAVA HLAVNÍ NÁDRAŽÍ');
    if (signTex) {
      this.textures.push(signTex);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false });
      this.materials.push(signMat);
      const signGeom = new THREE.PlaneGeometry(16, 2.6);
      this.geometries.push(signGeom);
      const signMesh = new THREE.Mesh(signGeom, signMat);
      signMesh.position.set(2.5, 11.8, 3.3);
      g.add(signMesh);
    }

    const clockTex = createClockFaceTexture();
    if (clockTex) {
      this.textures.push(clockTex);
      const clockMat = new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false });
      this.materials.push(clockMat);
      const clockGeom = new THREE.CircleGeometry(1.75, 16);
      this.geometries.push(clockGeom);
      const clockMesh = new THREE.Mesh(clockGeom, clockMat);
      clockMesh.position.set(-16, 15.8, 0.6);
      g.add(clockMesh);
    }

    return g;
  }

  /**
   * Historic Centrum / Elektra Corner Palace (strictly within ±18 × ±16 m).
   */
  private buildCentrumElektra(): THREE.Group {
    const g = new THREE.Group();

    this.addMerged(
      g,
      [
        box(26, 15, 14, 2, 7.2, -3),
        box(14, 16.5, 16, -9, 8.0, 2),
        cyl(4.2, 4.4, 20, 12, -9, 9.8, 8.5),
      ],
      this.neoclassicalMat
    );

    this.addMerged(
      g,
      [
        box(27, 3.4, 14.8, 2, 16.2, -3),
        box(14.8, 3.2, 16.8, -9, 17.6, 2),
        cyl(0.4, 4.4, 5.0, 12, -9, 22.3, 8.5),
      ],
      this.darkSteelMat
    );

    // Warm ground-floor historic shopfronts
    this.addMerged(
      g,
      [
        box(26.3, 3.2, 14.3, 2, 1.8, -3),
        box(14.3, 3.2, 16.3, -9, 1.8, 2),
      ],
      this.warmGlowMat,
      false
    );

    return g;
  }

  setNightFactor(nightFactor: number): void {
    const n = Math.max(0, Math.min(1, nightFactor));
    this.warmGlowMat.emissiveIntensity = 0.08 + n * 1.75;
    this.cyanGlowMat.emissiveIntensity = 0.12 + n * 1.9;
    this.boltGlowMat.emissiveIntensity = 0.2 + n * 2.3;
  }

  updateVisibility(playerPos: Vec2, cullDistance = 720): void {
    const maxSq = cullDistance * cullDistance;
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
