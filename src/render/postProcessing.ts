import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { GraphicsPresetConfig } from '../core/graphicsPresets.ts';

/**
 * Selective HDR UnrealBloom + SMAA + OutputPass pipeline tuned for 1080p @ 60 FPS (GTX 1650).
 * Falls back cleanly to direct renderer.render when post-processing is disabled (Medium preset).
 */
export class PostProcessingPipeline {
  private composer: EffectComposer | null = null;
  private renderTarget: THREE.WebGLRenderTarget | null = null;
  private renderPass: RenderPass | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private smaaPass: SMAAPass | null = null;
  private outputPass: OutputPass | null = null;
  private enabled = false;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.Camera
  ) {}

  applyPreset(
    preset: GraphicsPresetConfig,
    width: number,
    height: number,
    devicePixelRatio: number
  ): void {
    const pixelRatio = Math.min(devicePixelRatio || 1, preset.pixelRatioCap);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);

    this.enabled = preset.bloomEnabled || preset.smaaEnabled;
    if (!this.enabled) {
      return;
    }

    if (!this.composer) {
      this.renderTarget = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(width * pixelRatio)),
        Math.max(1, Math.floor(height * pixelRatio)),
        {
          type: THREE.HalfFloatType,
          samples: 0,
        }
      );
      this.composer = new EffectComposer(this.renderer, this.renderTarget);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        preset.bloomStrength,
        preset.bloomRadius,
        preset.bloomThreshold
      );
      this.outputPass = new OutputPass();
      this.smaaPass = new SMAAPass();

      this.composer.addPass(this.renderPass);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(this.outputPass);
      this.composer.addPass(this.smaaPass);
    }

    if (this.bloomPass) {
      this.bloomPass.enabled = preset.bloomEnabled;
      this.bloomPass.strength = preset.bloomStrength;
      this.bloomPass.radius = preset.bloomRadius;
      this.bloomPass.threshold = preset.bloomThreshold;
    }
    if (this.smaaPass) {
      this.smaaPass.enabled = preset.smaaEnabled;
    }

    this.composer.setPixelRatio(pixelRatio);
    this.composer.setSize(width, height);
  }

  setBloomAtmosphere(strength: number, threshold: number): void {
    if (!this.bloomPass || !this.bloomPass.enabled) {
      return;
    }
    this.bloomPass.strength = Math.max(0, Math.min(0.9, strength));
    this.bloomPass.threshold = Math.max(0.85, Math.min(1.5, threshold));
  }

  resize(width: number, height: number, pixelRatio: number): void {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
    }
  }

  render(): void {
    if (this.enabled && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose(): void {
    this.bloomPass?.dispose();
    this.renderTarget?.dispose();
    this.composer?.dispose();
    this.composer = null;
    this.renderTarget = null;
    this.renderPass = null;
    this.bloomPass = null;
    this.smaaPass = null;
    this.outputPass = null;
  }
}
