import * as THREE from 'three';
import type { ArticulatedPose } from '../core/index.ts';

/**
 * Stylized 2-section articulated Stadler Tango NF2 ("nOVA") tram in Ostrava DPO livery.
 * Local orientation: +Z is forward along the track, +Y is up.
 */
export class StadlerTangoNF2 {
  readonly root = new THREE.Group();
  private readonly frontSection = new THREE.Group();
  private readonly rearSection = new THREE.Group();
  private readonly jointSection = new THREE.Group();
  private readonly frontWindshield: THREE.Mesh;
  private readonly doorPanels: { mesh: THREE.Mesh; baseX: number; side: number }[] = [];
  private readonly doorClosedMat: THREE.MeshStandardMaterial;
  private readonly doorOpenMat: THREE.MeshStandardMaterial;

  constructor() {
    this.root.name = 'stadler-tango-nf2';

    const dpoTurquoise = new THREE.MeshStandardMaterial({
      color: 0x0099b8,
      roughness: 0.35,
      metalness: 0.25,
    });
    const darkMask = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.28,
      metalness: 0.45,
    });
    const roofWhite = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.55,
      metalness: 0.15,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.12,
      metalness: 0.6,
      transparent: true,
      opacity: 0.65,
    });
    const bogieMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.75,
      metalness: 0.5,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.4,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.1,
    });
    const routeLedMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.0,
    });
    this.doorClosedMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.25,
      metalness: 0.4,
    });
    this.doorOpenMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.3,
    });

    const buildSection = (isFront: boolean): { section: THREE.Group; windshield: THREE.Mesh } => {
      const sec = new THREE.Group();
      const length = 10.8;
      const width = 2.46;

      // Lower turquoise skirt & main body
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(width, 2.55, length),
        dpoTurquoise
      );
      body.position.set(0, 1.78, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      sec.add(body);

      // Sleek black side window band
      const windowBand = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.03, 1.08, length - 0.15),
        darkMask
      );
      windowBand.position.set(0, 2.25, 0);
      sec.add(windowBand);

      // White roof + HVAC pod
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.12, 0.18, length - 0.1),
        roofWhite
      );
      roof.position.set(0, 3.12, 0);
      roof.castShadow = true;
      sec.add(roof);

      const hvac = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.28, 2.6),
        roofWhite
      );
      hvac.position.set(0, 3.32, isFront ? -1.2 : 1.2);
      sec.add(hvac);

      // Two bogie trucks touching rail top (y = 0.22 m)
      for (const bz of [-3.1, 3.1]) {
        const bogie = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.42, 2.1),
          bogieMat
        );
        bogie.position.set(0, 0.43, bz);
        sec.add(bogie);
      }

      // Nose / cab end (+Z on front car, -Z on rear car)
      const dir = isFront ? 1 : -1;
      const noseBase = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.08, 1.35, 1.1),
        dpoTurquoise
      );
      noseBase.position.set(0, 1.18, dir * (length * 0.5 + 0.45));
      noseBase.castShadow = true;
      sec.add(noseBase);

      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.14, 1.32, 0.9),
        glassMat
      );
      windshield.position.set(0, 2.42, dir * (length * 0.5 + 0.25));
      windshield.rotation.x = dir * -0.18;
      sec.add(windshield);

      // Dashboard inside cab (visible from cab view)
      if (isFront) {
        const dash = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.35, 0.6),
          darkMask
        );
        dash.position.set(0, 1.55, length * 0.5 - 0.2);
        sec.add(dash);
      }

      // LED route indicator above windshield
      const ledSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.22, 0.08),
        routeLedMat
      );
      ledSign.position.set(0, 2.95, dir * (length * 0.5 + 0.56));
      sec.add(ledSign);

      // Headlights / taillights
      const lampMat = isFront ? headlightMat : taillightMat;
      for (const lx of [-0.82, 0.82]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), lampMat);
        lamp.position.set(lx, 0.96, dir * (length * 0.5 + 1.0));
        sec.add(lamp);
      }

      // Side passenger door strips (2 per side)
      for (const side of [-1, 1]) {
        const baseX = side * (width * 0.5 + 0.025);
        for (const dz of [-2.4, 2.2]) {
          const doorMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 1.95, 1.25),
            this.doorClosedMat
          );
          doorMesh.position.set(baseX, 1.56, dz);
          sec.add(doorMesh);
          this.doorPanels.push({ mesh: doorMesh, baseX, side });
        }
      }

      // Pantograph on front car roof
      if (isFront) {
        const pantoBase = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.12, 1.2),
          bogieMat
        );
        pantoBase.position.set(0, 3.28, 2.4);
        sec.add(pantoBase);

        const pantoArm = new THREE.Mesh(
          new THREE.BoxGeometry(0.1, 0.95, 1.4),
          bogieMat
        );
        pantoArm.position.set(0, 3.78, 2.4);
        pantoArm.rotation.x = 0.22;
        sec.add(pantoArm);

        const pantoBow = new THREE.Mesh(
          new THREE.BoxGeometry(1.45, 0.06, 0.18),
          bogieMat
        );
        pantoBow.position.set(0, 4.25, 2.4);
        sec.add(pantoBow);
      }

      return { section: sec, windshield };
    };

    const front = buildSection(true);
    const rear = buildSection(false);
    this.frontSection = front.section;
    this.rearSection = rear.section;
    this.frontWindshield = front.windshield;

    // Articulation bellows joint
    const bellows = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 2.45, 1.8),
      darkMask
    );
    bellows.position.set(0, 1.82, 0);
    bellows.castShadow = true;
    this.jointSection.add(bellows);

    this.root.add(this.frontSection, this.rearSection, this.jointSection);
  }

  updateFromPose(pose: ArticulatedPose): void {
    this.frontSection.position.set(pose.frontSection.x, 0, pose.frontSection.z);
    this.frontSection.rotation.y = pose.frontSection.heading;

    this.rearSection.position.set(pose.rearSection.x, 0, pose.rearSection.z);
    this.rearSection.rotation.y = pose.rearSection.heading;

    this.jointSection.position.set(pose.joint.x, 0, pose.joint.z);
    this.jointSection.rotation.y = pose.joint.heading;
  }

  setCabViewVisibility(isCabView: boolean): void {
    this.frontWindshield.visible = !isCabView;
  }

  setDoorsOpen(open: boolean): void {
    const mat = open ? this.doorOpenMat : this.doorClosedMat;
    const offset = open ? 0.06 : 0;
    for (const panel of this.doorPanels) {
      panel.mesh.material = mat;
      panel.mesh.position.x = panel.baseX + panel.side * offset;
    }
  }
}
