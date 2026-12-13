import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type PlayerToolKind = 'rag' | 'medkit' | 'switchBar' | null;

function makeColoredBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  hex: number
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const count = g.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color(hex);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function mergeColored(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const m = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  return m ?? new THREE.BoxGeometry(0.1, 0.1, 0.1);
}

/**
 * Stylized low-poly DPO Ostrava driver character (<= 6 draw calls)
 * with seated cab pose, animated walking limbs, outdoor reflective vest,
 * and a lightweight 1st-person tool view model.
 */
export class PlayerModel {
  readonly root = new THREE.Group();
  private readonly bodyGroup = new THREE.Group();
  private readonly torsoMesh: THREE.Mesh;
  private readonly vestMesh: THREE.Mesh;
  private readonly leftArmPivot = new THREE.Group();
  private readonly rightArmPivot = new THREE.Group();
  private readonly leftLegPivot = new THREE.Group();
  private readonly rightLegPivot = new THREE.Group();

  private readonly toolViewGroup = new THREE.Group();
  private readonly ragMesh: THREE.Mesh;
  private readonly medkitMesh: THREE.Mesh;
  private readonly switchBarMesh: THREE.Mesh;

  private readonly sharedMat: THREE.MeshStandardMaterial;
  private readonly vestMat: THREE.MeshStandardMaterial;
  private readonly disposables: { dispose(): void }[] = [];

  private walkPhase = 0;
  private seated = false;

  constructor(scene: THREE.Scene) {
    this.root.name = 'dpo-driver-player';

    this.sharedMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.68,
      metalness: 0.08,
    });
    this.vestMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      emissive: 0x713f12,
      emissiveIntensity: 0.3,
      roughness: 0.45,
      metalness: 0.1,
    });
    this.disposables.push(this.sharedMat, this.vestMat);

    // Torso (light blue DPO shirt) + pelvis (dark blue) + neck/head + DPO cap
    const torsoGeom = mergeColored([
      makeColoredBox(0.38, 0.16, 0.22, 0, 0.88, 0, 0x1e293b), // dark navy belt/hips
      makeColoredBox(0.4, 0.46, 0.24, 0, 1.18, 0, 0x7dd3fc), // light blue DPO shirt
      makeColoredBox(0.14, 0.08, 0.14, 0, 1.44, 0, 0xf1c27d), // neck
      makeColoredBox(0.24, 0.24, 0.24, 0, 1.58, 0, 0xf1c27d), // head
      makeColoredBox(0.26, 0.09, 0.26, 0, 1.71, 0, 0x0f172a), // DPO cap crown
      makeColoredBox(0.24, 0.03, 0.12, 0, 1.67, 0.14, 0x0f172a), // cap visor (+Z)
    ]);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.sharedMat);
    this.torsoMesh.castShadow = true;
    this.bodyGroup.add(this.torsoMesh);
    this.disposables.push(torsoGeom);

    // Outdoor reflective yellow vest (with silver reflective stripes baked via vertex color? separate vest mesh)
    const vestGeom = mergeColored([
      makeColoredBox(0.43, 0.4, 0.26, 0, 1.18, 0, 0xfacc15),
      makeColoredBox(0.44, 0.05, 0.27, 0, 1.1, 0, 0xe2e8f0),
      makeColoredBox(0.44, 0.05, 0.27, 0, 1.24, 0, 0xe2e8f0),
    ]);
    this.vestMesh = new THREE.Mesh(vestGeom, this.sharedMat);
    this.vestMesh.visible = false;
    this.bodyGroup.add(this.vestMesh);
    this.disposables.push(vestGeom);

    // Arms (shirt sleeve + hand)
    const armGeom = mergeColored([
      makeColoredBox(0.12, 0.42, 0.12, 0, -0.21, 0, 0x7dd3fc),
      makeColoredBox(0.1, 0.12, 0.1, 0, -0.46, 0, 0xf1c27d),
    ]);
    const leftArm = new THREE.Mesh(armGeom, this.sharedMat);
    const rightArm = new THREE.Mesh(armGeom, this.sharedMat);
    this.leftArmPivot.position.set(0.27, 1.36, 0);
    this.rightArmPivot.position.set(-0.27, 1.36, 0);
    this.leftArmPivot.add(leftArm);
    this.rightArmPivot.add(rightArm);
    this.bodyGroup.add(this.leftArmPivot, this.rightArmPivot);
    this.disposables.push(armGeom);

    // Legs (dark navy trousers + dark shoes)
    const legGeom = mergeColored([
      makeColoredBox(0.15, 0.68, 0.16, 0, -0.34, 0, 0x1e293b),
      makeColoredBox(0.15, 0.12, 0.22, 0, -0.74, 0.03, 0x090d16),
    ]);
    const leftLeg = new THREE.Mesh(legGeom, this.sharedMat);
    const rightLeg = new THREE.Mesh(legGeom, this.sharedMat);
    this.leftLegPivot.position.set(0.11, 0.8, 0);
    this.rightLegPivot.position.set(-0.11, 0.8, 0);
    this.leftLegPivot.add(leftLeg);
    this.rightLegPivot.add(rightLeg);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);
    this.disposables.push(legGeom);

    this.root.add(this.bodyGroup);
    scene.add(this.root);

    // 1st-person tool view model (attached to camera on demand)
    this.toolViewGroup.name = 'player-tool-viewmodel';
    this.toolViewGroup.visible = false;

    const ragGeom = mergeColored([
      makeColoredBox(0.18, 0.05, 0.18, 0, 0, 0, 0x38bdf8),
      makeColoredBox(0.05, 0.05, 0.18, 0.04, 0.03, 0.04, 0xe2e8f0),
    ]);
    this.ragMesh = new THREE.Mesh(ragGeom, this.sharedMat);
    this.ragMesh.position.set(0.24, -0.22, -0.42);
    this.ragMesh.visible = false;

    const medkitGeom = mergeColored([
      makeColoredBox(0.24, 0.16, 0.08, 0, 0, 0, 0xf8fafc),
      makeColoredBox(0.09, 0.03, 0.09, 0, 0, 0, 0xef4444),
      makeColoredBox(0.03, 0.09, 0.09, 0, 0, 0, 0xef4444),
    ]);
    this.medkitMesh = new THREE.Mesh(medkitGeom, this.sharedMat);
    this.medkitMesh.position.set(0.24, -0.22, -0.45);
    this.medkitMesh.visible = false;

    const barGeom = mergeColored([
      makeColoredBox(0.03, 0.03, 0.68, 0, 0, -0.1, 0xfacc15),
      makeColoredBox(0.04, 0.04, 0.14, 0, 0, -0.46, 0x94a3b8),
    ]);
    this.switchBarMesh = new THREE.Mesh(barGeom, this.sharedMat);
    this.switchBarMesh.position.set(0.22, -0.22, -0.42);
    this.switchBarMesh.rotation.x = 0.25;
    this.switchBarMesh.visible = false;

    this.toolViewGroup.add(this.ragMesh, this.medkitMesh, this.switchBarMesh);
    this.disposables.push(ragGeom, medkitGeom, barGeom);
  }

  setTransform(x: number, y: number, z: number, yaw: number): void {
    this.root.position.set(x, y, z);
    this.root.rotation.y = yaw;
  }

  animateWalk(speedMs: number, dt: number): void {
    if (this.seated) return;
    if (speedMs > 0.08) {
      this.walkPhase += dt * speedMs * 4.5;
      const swing = Math.sin(this.walkPhase) * 0.58;
      this.leftLegPivot.rotation.x = swing;
      this.rightLegPivot.rotation.x = -swing;
      this.leftArmPivot.rotation.x = -swing * 0.72;
      this.rightArmPivot.rotation.x = swing * 0.72;
      this.bodyGroup.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.035;
    } else {
      const relax = Math.min(1, dt * 10);
      this.leftLegPivot.rotation.x *= 1 - relax;
      this.rightLegPivot.rotation.x *= 1 - relax;
      this.leftArmPivot.rotation.x *= 1 - relax;
      this.rightArmPivot.rotation.x *= 1 - relax;
      this.bodyGroup.position.y *= 1 - relax;
    }
  }

  setSeated(seated: boolean): void {
    this.seated = seated;
    if (seated) {
      this.bodyGroup.position.y = -0.32;
      this.leftLegPivot.rotation.x = -Math.PI * 0.46;
      this.rightLegPivot.rotation.x = -Math.PI * 0.46;
      this.leftArmPivot.rotation.x = -0.78;
      this.rightArmPivot.rotation.x = -0.78;
    } else {
      this.bodyGroup.position.y = 0;
      this.leftLegPivot.rotation.x = 0;
      this.rightLegPivot.rotation.x = 0;
      this.leftArmPivot.rotation.x = 0;
      this.rightArmPivot.rotation.x = 0;
    }
  }

  setOutdoorVest(on: boolean): void {
    this.vestMesh.visible = on;
  }

  setTool(kind: PlayerToolKind): void {
    this.ragMesh.visible = kind === 'rag';
    this.medkitMesh.visible = kind === 'medkit';
    this.switchBarMesh.visible = kind === 'switchBar';
    this.toolViewGroup.visible = kind !== null;
  }

  setVisible(visible: boolean): void {
    this.root.visible = visible;
  }

  getToolViewModel(): THREE.Object3D {
    return this.toolViewGroup;
  }

  dispose(): void {
    this.root.parent?.remove(this.root);
    this.toolViewGroup.parent?.remove(this.toolViewGroup);
    for (const d of this.disposables) {
      d.dispose();
    }
  }
}
