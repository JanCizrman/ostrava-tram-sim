import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import type { AtmosphereId, AtmospherePreset } from '../core/lightingPresets.ts';
import { SURFACE_RENDER_ORDER } from './surfaceLayers.ts';

const OSTRAVA_DAY_HDRI_URL = './assets/env/ostrava_day_1k.hdr';

function hexToCss(hex: number): string {
  return `#${(hex & 0xffffff).toString(16).padStart(6, '0')}`;
}

/**
 * Computes scene.environmentIntensity from time of day, weather, and graphics profile
 * so daytime has crisp IBL reflections while night remains dark for headlights/lamps.
 */
export function computeEnvironmentIntensity(
  preset: AtmospherePreset,
  profileScale = 1.0
): number {
  const n = Math.max(0, Math.min(1, preset.nightFactor));
  const dayToNight = 0.88 * Math.pow(1 - n, 1.35) + 0.09 * n;
  const weatherDamp = 1 - preset.wetness * 0.14 - preset.snowCover * 0.08;
  const scaled = dayToNight * weatherDamp * Math.max(0.25, Math.min(1.25, profileScale));
  return Math.max(0.05, Math.min(1.05, scaled));
}

export interface SkyBackgroundSettings {
  readonly useHdri: boolean;
  readonly intensity: number;
  readonly blurriness: number;
}

/**
 * Computes visible scene.background parameters from atmosphere state:
 * uses the loaded daytime HDRI with clouds for day/dusk/rain/winter and
 * switches cleanly to dark starry night sky once nightFactor >= 0.85.
 */
export function computeSkyBackgroundSettings(preset: AtmospherePreset): SkyBackgroundSettings {
  const n = Math.max(0, Math.min(1, preset.nightFactor));
  if (n >= 0.85) {
    return {
      useHdri: false,
      intensity: 1.0,
      blurriness: 0.0,
    };
  }
  const dayFactor = Math.max(0, 1 - n / 0.85);
  const weatherDim = Math.max(0.28, 1 - preset.wetness * 0.44 - preset.snowCover * 0.08);
  const intensity = Math.max(0.14, Math.min(0.95, 0.86 * Math.pow(dayFactor, 1.15) * weatherDim));
  return {
    useHdri: true,
    intensity,
    blurriness: 0.03,
  };
}

/**
 * Generates a procedural sky dome + HDRI PMREM environment map for metallic/clearcoat reflections
 * and drives the visible equirectangular HDRI cloud sky / night sky background.
 */
export class ProceduralEnvironmentManager {
  readonly skyDome: THREE.Mesh;
  private readonly skyMaterial: THREE.MeshBasicMaterial;
  private skyTexture: THREE.CanvasTexture | null = null;
  private pmremGenerator: THREE.PMREMGenerator;
  private currentEnvTarget: THREE.WebGLRenderTarget | null = null;
  private hdriEnvTarget: THREE.WebGLRenderTarget | null = null;
  private hdriBackgroundTex: THREE.DataTexture | null = null;
  private hdriLoadingStarted = false;
  private disposed = false;
  private lastAppliedKey = '';
  private lastPreset: AtmospherePreset | null = null;
  private lastEnvMapEnabled = true;
  private lastIntensityScale = 1.0;

  constructor(renderer: THREE.WebGLRenderer) {
    this.pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.pmremGenerator.compileEquirectangularShader();

    this.skyMaterial = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
      color: 0xffffff,
    });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(520, 24, 14), this.skyMaterial);
    this.skyDome.name = 'sky-dome';
    this.skyDome.frustumCulled = false;
    this.skyDome.visible = false;
    this.skyDome.renderOrder = SURFACE_RENDER_ORDER.SKY;
  }

  /**
   * Asynchronously loads the 1K CC0 daytime HDRI and prefilters it via PMREMGenerator,
   * keeping the equirectangular texture for visible daytime cloud sky background.
   */
  loadHdriEnvironment(scene: THREE.Scene): void {
    if (this.hdriLoadingStarted || this.disposed || typeof window === 'undefined') {
      return;
    }
    this.hdriLoadingStarted = true;

    const loader = new RGBELoader();
    loader.load(
      OSTRAVA_DAY_HDRI_URL,
      (hdrTexture) => {
        if (this.disposed) {
          hdrTexture.dispose();
          return;
        }
        hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
        const target = this.pmremGenerator.fromEquirectangular(hdrTexture);

        this.hdriBackgroundTex?.dispose();
        this.hdriBackgroundTex = hdrTexture;
        this.hdriEnvTarget?.dispose();
        this.hdriEnvTarget = target;

        if (this.lastEnvMapEnabled) {
          scene.environment = target.texture;
          if (this.lastPreset) {
            scene.environmentIntensity = computeEnvironmentIntensity(
              this.lastPreset,
              this.lastIntensityScale
            );
          }
        }
        if (this.lastPreset) {
          this.applyBackground(scene, this.lastPreset);
        }
      },
      undefined,
      () => {
        // Silent fallback to procedural sky PMREM
      }
    );
  }

  private applyBackground(scene: THREE.Scene, preset: AtmospherePreset): void {
    const bg = computeSkyBackgroundSettings(preset);
    this.skyDome.visible = false;
    if (bg.useHdri && this.hdriBackgroundTex) {
      scene.background = this.hdriBackgroundTex;
      scene.backgroundBlurriness = bg.blurriness;
      scene.backgroundIntensity = bg.intensity;
      return;
    }
    if (this.skyTexture) {
      scene.background = this.skyTexture;
      scene.backgroundBlurriness = 0.0;
      scene.backgroundIntensity = 1.0;
      return;
    }
    scene.background = new THREE.Color(preset.fogHex);
    scene.backgroundBlurriness = 0.0;
    scene.backgroundIntensity = 1.0;
  }

  applyAtmosphere(
    scene: THREE.Scene,
    preset: AtmospherePreset,
    envMapEnabled: boolean,
    intensityScale = 1.0
  ): void {
    this.lastPreset = preset;
    this.lastEnvMapEnabled = envMapEnabled;
    this.lastIntensityScale = intensityScale;

    const key = `${preset.id}:${envMapEnabled ? 1 : 0}`;
    if (key === this.lastAppliedKey) {
      this.updateIntensity(scene, preset, envMapEnabled, intensityScale);
      return;
    }
    this.lastAppliedKey = key;

    const canvas = this.drawSkyCanvas(preset);
    if (!canvas) {
      this.applyBackground(scene, preset);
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
    this.applyBackground(scene, preset);

    if (envMapEnabled) {
      if (this.hdriEnvTarget) {
        scene.environment = this.hdriEnvTarget.texture;
      } else {
        const nextTarget = this.pmremGenerator.fromEquirectangular(nextTex);
        this.currentEnvTarget?.dispose();
        this.currentEnvTarget = nextTarget;
        scene.environment = nextTarget.texture;
      }
      scene.environmentIntensity = computeEnvironmentIntensity(preset, intensityScale);
    } else {
      this.currentEnvTarget?.dispose();
      this.currentEnvTarget = null;
      scene.environment = null;
    }
  }

  updateIntensity(
    scene: THREE.Scene,
    preset: AtmospherePreset,
    envMapEnabled: boolean,
    intensityScale = 1.0
  ): void {
    this.lastPreset = preset;
    this.lastEnvMapEnabled = envMapEnabled;
    this.lastIntensityScale = intensityScale;
    this.applyBackground(scene, preset);
    if (!envMapEnabled) {
      scene.environment = null;
      return;
    }
    if (this.hdriEnvTarget && scene.environment !== this.hdriEnvTarget.texture) {
      scene.environment = this.hdriEnvTarget.texture;
    }
    scene.environmentIntensity = computeEnvironmentIntensity(preset, intensityScale);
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
    grad.addColorStop(0.44, hexToCss(preset.skyHorizonHex));
    grad.addColorStop(0.51, hexToCss(preset.fogHex));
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
    this.disposed = true;
    this.skyTexture?.dispose();
    this.currentEnvTarget?.dispose();
    this.hdriEnvTarget?.dispose();
    this.hdriBackgroundTex?.dispose();
    this.skyMaterial.dispose();
    this.skyDome.geometry.dispose();
    this.pmremGenerator.dispose();
  }
}
