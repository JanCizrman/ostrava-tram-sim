import * as THREE from 'three';
import type { AtmosphereId, AtmospherePreset } from '../core/lightingPresets.ts';
import { SURFACE_RENDER_ORDER } from './surfaceLayers.ts';

function hexToCss(hex: number): string {
  return `#${(hex & 0xffffff).toString(16).padStart(6, '0')}`;
}

/**
 * Generates a procedural sky dome + PMREM environment map for metallic/clearcoat tram reflections.
 */
export class ProceduralEnvironmentManager {
  readonly skyDome: THREE.Mesh;
  private readonly skyMaterial: THREE.MeshBasicMaterial;
  private skyTexture: THREE.CanvasTexture | null = null;
  private pmremGenerator: THREE.PMREMGenerator;
  private currentEnvTarget: THREE.WebGLRenderTarget | null = null;
  private lastAppliedKey = '';

  constructor(renderer: THREE.WebGLRenderer) {
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator.compileEquirectangularShader();

    this.skyMaterial = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      color: 0xffffff,
    });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(1850, 24, 14), this.skyMaterial);
    this.skyDome.name = 'sky-dome';
    this.skyDome.frustumCulled = false;
    this.skyDome.renderOrder = SURFACE_RENDER_ORDER.SKY;
  }

  applyAtmosphere(scene: THREE.Scene, preset: AtmospherePreset, envMapEnabled: boolean): void {
    const key = `${preset.id}:${envMapEnabled ? 1 : 0}`;
    if (key === this.lastAppliedKey) {
      return;
    }
    this.lastAppliedKey = key;

    const canvas = this.drawSkyCanvas(preset);
    if (!canvas) {
      scene.background = new THREE.Color(preset.skyHorizonHex);
      return;
    }

    const nextTex = new THREE.CanvasTexture(canvas);
    nextTex.mapping = THREE.EquirectangularReflectionMapping;
    nextTex.colorSpace = THREE.SRGBColorSpace;
    nextTex.needsUpdate = true;

    this.skyTexture?.dispose();
    this.skyTexture = nextTex;
    this.skyMaterial.map = nextTex;
    this.skyMaterial.needsUpdate = true;
    scene.background = new THREE.Color(preset.fogHex);

    if (envMapEnabled) {
      const nextTarget = this.pmremGenerator.fromEquirectangular(nextTex);
      this.currentEnvTarget?.dispose();
      this.currentEnvTarget = nextTarget;
      scene.environment = nextTarget.texture;
      scene.environmentIntensity = preset.id === 'night' ? 0.68 : 0.92;
    } else {
      this.currentEnvTarget?.dispose();
      this.currentEnvTarget = null;
      scene.environment = null;
    }
  }

  updatePosition(x: number, z: number): void {
    this.skyDome.position.set(x, 0, z);
  }

  private drawSkyCanvas(preset: AtmospherePreset): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    const w = 512;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, hexToCss(preset.skyZenithHex));
    grad.addColorStop(0.46, hexToCss(preset.skyHorizonHex));
    grad.addColorStop(0.54, hexToCss(preset.fogHex));
    grad.addColorStop(1.0, hexToCss(preset.hemiGroundHex));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const id: AtmosphereId = preset.id;
    if (id === 'day' || id === 'dusk') {
      // Soft solar glow in the upper hemisphere for clearcoat reflections
      const sunX = id === 'day' ? w * 0.72 : w * 0.28;
      const sunY = id === 'day' ? h * 0.22 : h * 0.42;
      const sunRad = id === 'day' ? 76 : 95;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunRad);
      sunGlow.addColorStop(0, id === 'day' ? 'rgba(255,252,235,0.95)' : 'rgba(255,190,115,0.9)');
      sunGlow.addColorStop(0.35, id === 'day' ? 'rgba(255,244,210,0.35)' : 'rgba(255,130,72,0.38)');
      sunGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, w, h * 0.65);
    }

    if (id === 'night') {
      // Subtle stars & Ostrava urban horizon glow
      let s = 1337;
      const rand = () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
      for (let i = 0; i < 120; i++) {
        const sx = rand() * w;
        const sy = rand() * (h * 0.4);
        const alpha = 0.25 + rand() * 0.6;
        ctx.fillStyle = `rgba(226,232,240,${alpha.toFixed(2)})`;
        ctx.fillRect(sx, sy, 1.4, 1.4);
      }
    }

    // Subtle city skyline band near horizon for realistic window/paint reflections
    ctx.fillStyle =
      id === 'night'
        ? 'rgba(15,23,42,0.72)'
        : id === 'winter'
          ? 'rgba(148,163,184,0.35)'
          : 'rgba(51,65,85,0.28)';
    for (let x = 0; x < w; x += 12) {
      const bh = 6 + ((x * 37) % 18);
      ctx.fillRect(x, h * 0.5 - bh, 10, bh);
    }

    return canvas;
  }

  dispose(): void {
    this.skyTexture?.dispose();
    this.currentEnvTarget?.dispose();
    this.skyMaterial.dispose();
    this.skyDome.geometry.dispose();
    this.pmremGenerator.dispose();
  }
}
