import * as THREE from 'three';
import type { PrecipitationType } from '../core/lightingPresets.ts';

const MAX_PARTICLES = 2400;
const BOX_HALF_XZ = 36;
const BOX_HEIGHT_Y = 26;

function createRainSprite(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, 'rgba(200,225,255,0)');
  grad.addColorStop(0.4, 'rgba(210,232,255,0.75)');
  grad.addColorStop(1, 'rgba(235,245,255,0.05)');
  ctx.fillStyle = grad;
  ctx.fillRect(6, 0, 4, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSnowSprite(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.55, 'rgba(235,245,255,0.65)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Single-draw-call particle system for rain and snow around the active tram/camera.
 */
export class WeatherParticleSystem {
  readonly points: THREE.Points;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly positions: Float32Array;
  private readonly seeds: Float32Array;
  private readonly rainTex: THREE.CanvasTexture | null;
  private readonly snowTex: THREE.CanvasTexture | null;
  private mode: PrecipitationType = 'none';
  private activeCount = 1600;
  private timeAccum = 0;

  constructor() {
    this.positions = new Float32Array(MAX_PARTICLES * 3);
    this.seeds = new Float32Array(MAX_PARTICLES);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.positions[i * 3] = (Math.random() - 0.5) * BOX_HALF_XZ * 2;
      this.positions[i * 3 + 1] = Math.random() * BOX_HEIGHT_Y;
      this.positions[i * 3 + 2] = (Math.random() - 0.5) * BOX_HALF_XZ * 2;
      this.seeds[i] = Math.random();
    }

    this.geometry = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(this.positions, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('position', attr);
    this.geometry.setDrawRange(0, 0);

    this.rainTex = createRainSprite();
    this.snowTex = createSnowSprite();

    this.material = new THREE.PointsMaterial({
      size: 0.45,
      map: this.rainTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: 0xdbeafe,
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.name = 'weather-particles';
    this.points.frustumCulled = false;
    this.points.visible = false;
  }

  configure(mode: PrecipitationType, particleMultiplier = 1.0): void {
    this.mode = mode;
    if (mode === 'none') {
      this.points.visible = false;
      this.geometry.setDrawRange(0, 0);
      return;
    }

    const base = mode === 'rain' ? 1700 : 1300;
    this.activeCount = Math.max(200, Math.min(MAX_PARTICLES, Math.round(base * particleMultiplier)));
    this.geometry.setDrawRange(0, this.activeCount);
    this.points.visible = true;

    if (mode === 'rain') {
      this.material.map = this.rainTex;
      this.material.size = 0.55;
      this.material.opacity = 0.58;
      this.material.color.setHex(0xcbd5e1);
    } else {
      this.material.map = this.snowTex;
      this.material.size = 0.28;
      this.material.opacity = 0.85;
      this.material.color.setHex(0xffffff);
    }
    this.material.needsUpdate = true;
  }

  update(dt: number, centerX: number, centerZ: number): void {
    if (this.mode === 'none' || !this.points.visible) {
      return;
    }
    const clampedDt = Math.max(0, Math.min(0.1, dt));
    this.timeAccum += clampedDt;

    const fallSpeed = this.mode === 'rain' ? 18.5 : 2.6;
    const windX = this.mode === 'rain' ? 1.8 : 0.9;
    const windZ = this.mode === 'rain' ? 0.8 : 0.4;
    const span = BOX_HALF_XZ * 2;
    const minX = centerX - BOX_HALF_XZ;
    const maxX = centerX + BOX_HALF_XZ;
    const minZ = centerZ - BOX_HALF_XZ;
    const maxZ = centerZ + BOX_HALF_XZ;

    const pos = this.positions;
    for (let i = 0; i < this.activeCount; i++) {
      const idx = i * 3;
      const seed = this.seeds[i];
      let x = pos[idx];
      let y = pos[idx + 1];
      let z = pos[idx + 2];

      const speedVar = 0.82 + seed * 0.36;
      y -= fallSpeed * speedVar * clampedDt;
      if (this.mode === 'snow') {
        x += (windX + Math.sin(this.timeAccum * 1.7 + seed * 12) * 0.75) * clampedDt;
        z += (windZ + Math.cos(this.timeAccum * 1.4 + seed * 9) * 0.55) * clampedDt;
      } else {
        x += windX * clampedDt;
        z += windZ * clampedDt;
      }

      if (y < 0.05) {
        y += BOX_HEIGHT_Y;
      }
      if (x < minX) x += span * Math.ceil((minX - x) / span);
      else if (x > maxX) x -= span * Math.ceil((x - maxX) / span);
      if (z < minZ) z += span * Math.ceil((minZ - z) / span);
      else if (z > maxZ) z -= span * Math.ceil((z - maxZ) / span);

      pos[idx] = x;
      pos[idx + 1] = y;
      pos[idx + 2] = z;
    }

    (this.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.rainTex?.dispose();
    this.snowTex?.dispose();
  }
}
