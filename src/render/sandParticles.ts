import * as THREE from 'three';
import { tramLocalToWorld, type ArticulatedPose } from '../core/index.ts';
import { Y_RAIL_TOP } from './surfaceLayers.ts';

const MAX_SAND_PARTICLES = 640;
const EMISSION_RATE_PER_SEC = 420;
const MAX_DECAL_INSTANCES = 260;
const DECAL_LIFETIME_SEC = 15.0;
const RAIL_HALF_GAUGE = 0.7175;
const RAIL_TOP_Y = Y_RAIL_TOP + 0.004;
const FRONT_BOGIE_V = 9.3;

const SAND_VERTEX_SHADER = `
  attribute float aAlpha;
  attribute float aSize;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (280.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SAND_FRAGMENT_SHADER = `
  varying float vAlpha;
  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = dot(uv, uv);
    if (d > 0.25) discard;
    float soft = smoothstep(0.25, 0.03, d);
    vec3 ochre = mix(vec3(0.831, 0.635, 0.290), vec3(0.910, 0.812, 0.580), soft);
    gl_FragColor = vec4(ochre, vAlpha * soft);
  }
`;

export class SandParticleSystem {
  private readonly scene: THREE.Scene;
  private readonly pointsGeom: THREE.BufferGeometry;
  private readonly pointsMat: THREE.ShaderMaterial;
  private readonly points: THREE.Points;

  private readonly positions = new Float32Array(MAX_SAND_PARTICLES * 3);
  private readonly velocities = new Float32Array(MAX_SAND_PARTICLES * 3);
  private readonly ages = new Float32Array(MAX_SAND_PARTICLES);
  private readonly maxAges = new Float32Array(MAX_SAND_PARTICLES);
  private readonly alphas = new Float32Array(MAX_SAND_PARTICLES);
  private readonly sizes = new Float32Array(MAX_SAND_PARTICLES);
  private readonly grounded = new Uint8Array(MAX_SAND_PARTICLES);
  private nextParticleCursor = 0;
  private emitCarry = 0;
  private rngState = 0x51a7c3f1;

  // Rail sand trail decals
  private readonly decalGeom: THREE.PlaneGeometry;
  private readonly decalMat: THREE.MeshStandardMaterial;
  private readonly decalMesh: THREE.InstancedMesh;
  private readonly decalX = new Float32Array(MAX_DECAL_INSTANCES);
  private readonly decalZ = new Float32Array(MAX_DECAL_INSTANCES);
  private readonly decalHeading = new Float32Array(MAX_DECAL_INSTANCES);
  private readonly decalBirthSec = new Float32Array(MAX_DECAL_INSTANCES);
  private readonly decalAlive = new Uint8Array(MAX_DECAL_INSTANCES);
  private decalCursor = 0;
  private decalUsedCount = 0;
  private clockSec = 0;
  private distanceSinceDecal = 0;
  private timeSinceDecal = 0;
  private agingTimer = 0;

  // Scratch objects (zero allocations in update loop)
  private readonly tmpMat = new THREE.Matrix4();
  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpEuler = new THREE.Euler();
  private readonly tmpScale = new THREE.Vector3();
  private readonly tmpColor = new THREE.Color();
  private readonly freshSandColor = new THREE.Color(0xefdcae);
  private readonly fadedSteelColor = new THREE.Color(0x6f6a62);

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    this.pointsGeom = new THREE.BufferGeometry();
    this.pointsGeom.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.pointsGeom.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1));
    this.pointsGeom.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));

    this.pointsMat = new THREE.ShaderMaterial({
      vertexShader: SAND_VERTEX_SHADER,
      fragmentShader: SAND_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    this.points = new THREE.Points(this.pointsGeom, this.pointsMat);
    this.points.name = 'sand-stream-particles';
    this.points.frustumCulled = false;
    this.points.visible = false;
    this.scene.add(this.points);

    this.decalGeom = new THREE.PlaneGeometry(0.11, 0.7);
    this.decalGeom.rotateX(-Math.PI * 0.5);
    this.decalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    this.decalMesh = new THREE.InstancedMesh(this.decalGeom, this.decalMat, MAX_DECAL_INSTANCES);
    this.decalMesh.name = 'sand-rail-decals';
    this.decalMesh.frustumCulled = false;
    this.decalMesh.count = 0;
    this.decalMesh.visible = false;
    // Initialize instanceColor buffer
    for (let i = 0; i < MAX_DECAL_INSTANCES; i++) {
      this.decalMesh.setColorAt(i, this.freshSandColor);
    }
    if (this.decalMesh.instanceColor) {
      this.decalMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.decalMesh);
  }

  private nextRand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  private spawnParticle(pose: ArticulatedPose, sideIndex: number, speedMs: number): void {
    const idx = this.nextParticleCursor;
    this.nextParticleCursor = (this.nextParticleCursor + 1) % MAX_SAND_PARTICLES;

    const u = sideIndex === 0 ? -RAIL_HALF_GAUGE : RAIL_HALF_GAUGE;
    const nozzleV = FRONT_BOGIE_V + 0.55;
    const world = tramLocalToWorld(pose, nozzleV, u);
    const fwdX = Math.sin(world.heading);
    const fwdZ = Math.cos(world.heading);
    const rightX = Math.cos(world.heading);
    const rightZ = -Math.sin(world.heading);

    const spreadLat = (this.nextRand() - 0.5) * 0.32;
    const spreadFwd = (this.nextRand() - 0.5) * 0.4;
    const jetSpeed = 1.6 + Math.abs(speedMs) * 0.25 + this.nextRand() * 0.6;
    const dirSign = speedMs >= -0.2 ? -1 : 1;

    const i3 = idx * 3;
    this.positions[i3] = world.x + (this.nextRand() - 0.5) * 0.04;
    this.positions[i3 + 1] = 0.55 + (this.nextRand() - 0.5) * 0.03;
    this.positions[i3 + 2] = world.z + (this.nextRand() - 0.5) * 0.04;

    this.velocities[i3] = fwdX * (dirSign * jetSpeed + spreadFwd) + rightX * spreadLat;
    this.velocities[i3 + 1] = -2.2 - this.nextRand() * 0.45;
    this.velocities[i3 + 2] = fwdZ * (dirSign * jetSpeed + spreadFwd) + rightZ * spreadLat;

    this.ages[idx] = 0;
    this.maxAges[idx] = 0.72 + this.nextRand() * 0.38;
    this.alphas[idx] = 0.88;
    this.sizes[idx] = 0.34 + this.nextRand() * 0.22;
    this.grounded[idx] = 0;
  }

  private emitRailDecalPair(pose: ArticulatedPose): void {
    for (const u of [-RAIL_HALF_GAUGE, RAIL_HALF_GAUGE]) {
      const idx = this.decalCursor;
      this.decalCursor = (this.decalCursor + 1) % MAX_DECAL_INSTANCES;
      if (this.decalUsedCount < MAX_DECAL_INSTANCES) {
        this.decalUsedCount++;
      }
      const w = tramLocalToWorld(pose, FRONT_BOGIE_V, u);
      this.decalX[idx] = w.x;
      this.decalZ[idx] = w.z;
      this.decalHeading[idx] = pose.frontSection.heading;
      this.decalBirthSec[idx] = this.clockSec;
      this.decalAlive[idx] = 1;

      this.tmpPos.set(w.x, RAIL_TOP_Y, w.z);
      this.tmpEuler.set(0, pose.frontSection.heading, 0);
      this.tmpQuat.setFromEuler(this.tmpEuler);
      this.tmpScale.set(1, 1, 1);
      this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.decalMesh.setMatrixAt(idx, this.tmpMat);
      this.decalMesh.setColorAt(idx, this.freshSandColor);
    }

    this.decalMesh.count = this.decalUsedCount;
    this.decalMesh.visible = this.decalUsedCount > 0;
    this.decalMesh.instanceMatrix.needsUpdate = true;
    if (this.decalMesh.instanceColor) {
      this.decalMesh.instanceColor.needsUpdate = true;
    }
  }

  private refreshDecalAging(): void {
    if (this.decalUsedCount === 0) return;

    let anyChanged = false;
    let anyAlive = false;

    for (let i = 0; i < this.decalUsedCount; i++) {
      if (this.decalAlive[i] === 0) continue;
      const age = this.clockSec - this.decalBirthSec[i];
      if (age >= DECAL_LIFETIME_SEC) {
        this.decalAlive[i] = 0;
        this.tmpPos.set(this.decalX[i], RAIL_TOP_Y - 0.1, this.decalZ[i]);
        this.tmpQuat.identity();
        this.tmpScale.set(0, 0, 0);
        this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
        this.decalMesh.setMatrixAt(i, this.tmpMat);
        anyChanged = true;
        continue;
      }

      anyAlive = true;
      const t = Math.max(0, Math.min(1, age / DECAL_LIFETIME_SEC));
      const widthScale = 1.0 - t * 0.7;
      this.tmpPos.set(this.decalX[i], RAIL_TOP_Y, this.decalZ[i]);
      this.tmpEuler.set(0, this.decalHeading[i], 0);
      this.tmpQuat.setFromEuler(this.tmpEuler);
      this.tmpScale.set(widthScale, 1, 1);
      this.tmpMat.compose(this.tmpPos, this.tmpQuat, this.tmpScale);
      this.decalMesh.setMatrixAt(i, this.tmpMat);

      this.tmpColor.copy(this.freshSandColor).lerp(this.fadedSteelColor, t);
      this.decalMesh.setColorAt(i, this.tmpColor);
      anyChanged = true;
    }

    if (!anyAlive) {
      this.decalUsedCount = 0;
      this.decalCursor = 0;
      this.decalMesh.count = 0;
      this.decalMesh.visible = false;
      return;
    }

    if (anyChanged) {
      this.decalMesh.instanceMatrix.needsUpdate = true;
      if (this.decalMesh.instanceColor) {
        this.decalMesh.instanceColor.needsUpdate = true;
      }
    }
  }

  update(dt: number, active: boolean, pose: ArticulatedPose, speedMs: number): void {
    const clampedDt = Math.max(0, Math.min(0.1, dt));
    this.clockSec += clampedDt;

    if (active) {
      this.emitCarry += EMISSION_RATE_PER_SEC * clampedDt;
      const toSpawn = Math.min(32, Math.floor(this.emitCarry));
      this.emitCarry -= toSpawn;
      for (let i = 0; i < toSpawn; i++) {
        this.spawnParticle(pose, i & 1, speedMs);
      }

      this.distanceSinceDecal += Math.abs(speedMs) * clampedDt;
      this.timeSinceDecal += clampedDt;
      if (this.distanceSinceDecal >= 0.6 || this.timeSinceDecal >= 1.2) {
        this.distanceSinceDecal = 0;
        this.timeSinceDecal = 0;
        this.emitRailDecalPair(pose);
      }
    } else {
      this.emitCarry = 0;
    }

    let anyParticleVisible = false;
    for (let i = 0; i < MAX_SAND_PARTICLES; i++) {
      if (this.alphas[i] <= 0.005) continue;
      const age = (this.ages[i] += clampedDt);
      const maxAge = this.maxAges[i];
      if (age >= maxAge) {
        this.alphas[i] = 0;
        continue;
      }

      anyParticleVisible = true;
      const i3 = i * 3;
      this.positions[i3] += this.velocities[i3] * clampedDt;
      this.positions[i3 + 1] += this.velocities[i3 + 1] * clampedDt;
      this.positions[i3 + 2] += this.velocities[i3 + 2] * clampedDt;

      if (this.grounded[i] === 0 && this.positions[i3 + 1] <= 0.2) {
        this.grounded[i] = 1;
        this.positions[i3 + 1] = 0.2;
        this.velocities[i3] = this.velocities[i3] * 0.25 + (this.nextRand() - 0.5) * 0.65;
        this.velocities[i3 + 1] = 0.15 + this.nextRand() * 0.12;
        this.velocities[i3 + 2] = this.velocities[i3 + 2] * 0.25 + (this.nextRand() - 0.5) * 0.65;
        this.sizes[i] = 0.68 + this.nextRand() * 0.35;
      } else if (this.grounded[i] === 1) {
        const drag = Math.exp(-3.2 * clampedDt);
        this.velocities[i3] *= drag;
        this.velocities[i3 + 2] *= drag;
      }

      const life01 = age / maxAge;
      this.alphas[i] = this.grounded[i] === 1 ? Math.max(0, 0.58 * (1 - life01)) : 0.88;
    }

    this.points.visible = anyParticleVisible;
    if (anyParticleVisible) {
      this.pointsGeom.attributes.position.needsUpdate = true;
      this.pointsGeom.attributes.aAlpha.needsUpdate = true;
      this.pointsGeom.attributes.aSize.needsUpdate = true;
    }

    this.agingTimer += clampedDt;
    if (this.agingTimer >= 0.5) {
      this.agingTimer = 0;
      this.refreshDecalAging();
    }
  }

  clear(): void {
    this.alphas.fill(0);
    this.ages.fill(0);
    this.points.visible = false;
    this.decalAlive.fill(0);
    this.decalUsedCount = 0;
    this.decalCursor = 0;
    this.decalMesh.count = 0;
    this.decalMesh.visible = false;
    this.distanceSinceDecal = 0;
    this.timeSinceDecal = 0;
    this.emitCarry = 0;
  }

  dispose(): void {
    this.scene.remove(this.points);
    this.pointsGeom.dispose();
    this.pointsMat.dispose();
    this.scene.remove(this.decalMesh);
    this.decalGeom.dispose();
    this.decalMat.dispose();
  }
}
