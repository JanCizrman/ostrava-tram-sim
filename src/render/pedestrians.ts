import * as THREE from 'three';
import type { PedestrianAgent } from '../core/index.ts';

interface PedestrianRig {
  readonly root: THREE.Group;
  readonly bodyGroup: THREE.Group;
  readonly torsoMat: THREE.MeshStandardMaterial;
  readonly pantsMat: THREE.MeshStandardMaterial;
  readonly skinMat: THREE.MeshStandardMaterial;
  readonly hairMat: THREE.MeshStandardMaterial;
  readonly shadowMat: THREE.MeshBasicMaterial;
  readonly leftArmPivot: THREE.Group;
  readonly rightArmPivot: THREE.Group;
  readonly leftLegPivot: THREE.Group;
  readonly rightLegPivot: THREE.Group;
}

const PLATFORM_TOP_Y = 0.28;

export class PedestrianVisualManager {
  readonly group = new THREE.Group();

  private readonly headGeo = new THREE.SphereGeometry(0.115, 10, 8);
  private readonly hairGeo = new THREE.SphereGeometry(0.122, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56);
  private readonly torsoGeo = new THREE.BoxGeometry(0.32, 0.52, 0.2);
  private readonly limbGeo = new THREE.BoxGeometry(0.095, 0.44, 0.1);
  private readonly armGeo = new THREE.BoxGeometry(0.085, 0.42, 0.09);
  private readonly shadowGeo = new THREE.CircleGeometry(0.24, 12);

  private readonly pool: PedestrianRig[] = [];

  constructor(initialPoolSize = 48) {
    this.group.name = 'pedestrians-layer';
    this.shadowGeo.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < initialPoolSize; i++) {
      const rig = this.createRig();
      rig.root.visible = false;
      this.pool.push(rig);
      this.group.add(rig.root);
    }
  }

  private createRig(): PedestrianRig {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const torsoMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.78,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf1c7a6,
      roughness: 0.75,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x3b2a22,
      roughness: 0.85,
      transparent: true,
      opacity: 1,
    });
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });

    const shadow = new THREE.Mesh(this.shadowGeo, shadowMat);
    shadow.position.y = 0.012;
    root.add(shadow);

    // Legs (hip pivot at y = 0.72)
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.085, 0.72, 0);
    const leftLeg = new THREE.Mesh(this.limbGeo, pantsMat);
    leftLeg.position.y = -0.22;
    leftLeg.castShadow = true;
    leftLegPivot.add(leftLeg);
    bodyGroup.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.085, 0.72, 0);
    const rightLeg = new THREE.Mesh(this.limbGeo, pantsMat);
    rightLeg.position.y = -0.22;
    rightLeg.castShadow = true;
    rightLegPivot.add(rightLeg);
    bodyGroup.add(rightLegPivot);

    // Torso (center y = 0.98)
    const torso = new THREE.Mesh(this.torsoGeo, torsoMat);
    torso.position.y = 0.98;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Arms (shoulder pivot at y = 1.2)
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.215, 1.2, 0);
    const leftArm = new THREE.Mesh(this.armGeo, torsoMat);
    leftArm.position.y = -0.2;
    leftArm.castShadow = true;
    leftArmPivot.add(leftArm);
    bodyGroup.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.215, 1.2, 0);
    const rightArm = new THREE.Mesh(this.armGeo, torsoMat);
    rightArm.position.y = -0.2;
    rightArm.castShadow = true;
    rightArmPivot.add(rightArm);
    bodyGroup.add(rightArmPivot);

    // Head + hair cap (y = 1.38)
    const head = new THREE.Mesh(this.headGeo, skinMat);
    head.position.y = 1.38;
    head.castShadow = true;
    bodyGroup.add(head);

    const hair = new THREE.Mesh(this.hairGeo, hairMat);
    hair.position.y = 1.39;
    bodyGroup.add(hair);

    return {
      root,
      bodyGroup,
      torsoMat,
      pantsMat,
      skinMat,
      hairMat,
      shadowMat,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
    };
  }

  private acquireRig(index: number): PedestrianRig {
    while (index >= this.pool.length) {
      const rig = this.createRig();
      rig.root.visible = false;
      this.pool.push(rig);
      this.group.add(rig.root);
    }
    return this.pool[index];
  }

  sync(agents: readonly PedestrianAgent[], nowSec: number): void {
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const rig = this.acquireRig(i);
      rig.root.visible = true;
      rig.root.position.set(a.x, PLATFORM_TOP_Y, a.z);
      rig.root.rotation.y = a.yaw;
      rig.root.scale.setScalar(a.heightScale);

      rig.torsoMat.color.setHex(a.coatColor);
      rig.pantsMat.color.setHex(a.pantsColor);

      const op = Math.max(0, Math.min(1, a.opacity));
      rig.torsoMat.opacity = op;
      rig.pantsMat.opacity = op;
      rig.skinMat.opacity = op;
      rig.hairMat.opacity = op;
      rig.shadowMat.opacity = 0.26 * op;

      const isWalking =
        (a.state === 'walking_to_door' && a.delayRemainingSec <= 0) ||
        a.state === 'alighting' ||
        a.state === 'leaving';

      if (isWalking) {
        const swing = Math.sin(a.walkPhase) * 0.58;
        rig.leftLegPivot.rotation.x = swing;
        rig.rightLegPivot.rotation.x = -swing;
        rig.leftArmPivot.rotation.x = -swing * 0.72;
        rig.rightArmPivot.rotation.x = swing * 0.72;
        rig.bodyGroup.position.y = Math.abs(Math.cos(a.walkPhase)) * 0.032;
      } else {
        // Gentle idle weight shift while waiting on platform
        const idle = Math.sin(nowSec * 1.4 + a.walkPhase) * 0.035;
        rig.leftLegPivot.rotation.x = 0;
        rig.rightLegPivot.rotation.x = 0;
        rig.leftArmPivot.rotation.x = idle;
        rig.rightArmPivot.rotation.x = -idle;
        rig.bodyGroup.position.y = Math.sin(nowSec * 1.8 + a.walkPhase) * 0.008;
      }
    }

    for (let i = agents.length; i < this.pool.length; i++) {
      this.pool[i].root.visible = false;
    }
  }

  dispose(): void {
    this.headGeo.dispose();
    this.hairGeo.dispose();
    this.torsoGeo.dispose();
    this.limbGeo.dispose();
    this.armGeo.dispose();
    this.shadowGeo.dispose();
    for (const rig of this.pool) {
      rig.torsoMat.dispose();
      rig.pantsMat.dispose();
      rig.skinMat.dispose();
      rig.hairMat.dispose();
      rig.shadowMat.dispose();
    }
    this.group.clear();
  }
}
