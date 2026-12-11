import * as THREE from 'three';
import type { AtmosphereId } from '../core/index.ts';

const SPARK_COUNT = 28;

/**
 * Blue-white pantograph electric arc sparks (`THREE.Points`) and pooled `PointLight`
 * triggered in rain/snow under traction > 15 km/h or when crossing switches.
 */
export class PantographSparkSystem {
  readonly group = new THREE.Group();
  private readonly points: THREE.Points;
  private readonly geom: THREE.BufferGeometry;
  private readonly mat: THREE.PointsMaterial;
  private readonly positions = new Float32Array(SPARK_COUNT * 3);
  private readonly velocities = new Float32Array(SPARK_COUNT * 3);
  private readonly flashLight: THREE.PointLight;

  private flashRemainingSec = 0;
  private cooldownSec = 0;
  private seed = 1337;

  constructor() {
    this.group.name = 'pantograph-sparks';

    this.geom = new THREE.BufferGeometry();
    this.geom.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.mat = new THREE.PointsMaterial({
      color: 0xbfe6ff,
      size: 0.22,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.points = new THREE.Points(this.geom, this.mat);
    this.points.frustumCulled = false;

    this.flashLight = new THREE.PointLight(0x93c5fd, 0, 18, 1.8);
    this.group.add(this.points, this.flashLight);
  }

  private rand(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  /**
   * Steps spark particles & returns `true` on frames when a new arc flash fires.
   */
  update(params: {
    readonly dt: number;
    readonly pantographX: number;
    readonly pantographY: number;
    readonly pantographZ: number;
    readonly atmosphere: AtmosphereId;
    readonly speedKmh: number;
    readonly controller: number;
    readonly inSwitchZone: boolean;
  }): boolean {
    const dt = Math.max(0, Math.min(0.1, params.dt));
    if (dt === 0) return false;

    this.cooldownSec = Math.max(0, this.cooldownSec - dt);
    const wetWeather = params.atmosphere === 'rain' || params.atmosphere === 'winter';
    const underLoad = Math.abs(params.speedKmh) > 15 && params.controller > 0.15;
    const eligible = wetWeather && (underLoad || (params.inSwitchZone && Math.abs(params.speedKmh) > 6));

    let triggered = false;
    if (eligible && this.cooldownSec <= 0) {
      const chance = params.inSwitchZone ? 0.14 : 0.045;
      if (this.rand() < chance) {
        triggered = true;
        this.flashRemainingSec = 0.12;
        this.cooldownSec = 0.28 + this.rand() * 0.55;
        this.flashLight.position.set(params.pantographX, params.pantographY + 0.15, params.pantographZ);
        for (let i = 0; i < SPARK_COUNT; i++) {
          const i3 = i * 3;
          this.positions[i3] = params.pantographX + (this.rand() - 0.5) * 0.25;
          this.positions[i3 + 1] = params.pantographY + (this.rand() - 0.5) * 0.12;
          this.positions[i3 + 2] = params.pantographZ + (this.rand() - 0.5) * 0.25;
          this.velocities[i3] = (this.rand() - 0.5) * 5.2;
          this.velocities[i3 + 1] = 1.2 + this.rand() * 2.8;
          this.velocities[i3 + 2] = (this.rand() - 0.5) * 5.2;
        }
        this.geom.attributes.position.needsUpdate = true;
      }
    }

    if (this.flashRemainingSec > 0) {
      this.flashRemainingSec = Math.max(0, this.flashRemainingSec - dt);
      const t = this.flashRemainingSec / 0.12;
      this.mat.opacity = Math.min(1, t * 1.25);
      this.flashLight.intensity = 6.5 * t;

      for (let i = 0; i < SPARK_COUNT; i++) {
        const i3 = i * 3;
        this.velocities[i3 + 1] -= 9.8 * dt;
        this.positions[i3] += this.velocities[i3] * dt;
        this.positions[i3 + 1] += this.velocities[i3 + 1] * dt;
        this.positions[i3 + 2] += this.velocities[i3 + 2] * dt;
      }
      this.geom.attributes.position.needsUpdate = true;
    } else {
      this.mat.opacity = 0;
      this.flashLight.intensity = 0;
    }

    return triggered;
  }

  dispose(): void {
    this.geom.dispose();
    this.mat.dispose();
    this.group.clear();
  }
}
