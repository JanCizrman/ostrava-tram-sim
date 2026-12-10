import * as THREE from 'three';
import {
  getCockyDots,
  type ArticulatedPose,
  type DoorPhase,
  type HeadlightMode,
  type UpcomingTramSignal,
} from '../core/index.ts';

export interface CabInstrumentState {
  readonly speedKmh: number;
  readonly speedLimitKmh: number;
  readonly overspeed: boolean;
  readonly doorPhase: DoorPhase;
  readonly controller: number;
  readonly magneticBrakeActive: boolean;
  readonly upcomingSignal: UpcomingTramSignal | null;
}

/**
 * Stylized 2-section articulated Stadler Tango NF2 ("nOVA") tram in Ostrava DPO livery,
 * equipped with live BUSE LED displays, 3D cab dashboard instruments, headlights, and interior lights.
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

  private readonly buseCanvas: HTMLCanvasElement;
  private readonly buseCtx: CanvasRenderingContext2D;
  private readonly buseTexture: THREE.CanvasTexture;
  private readonly buseMat: THREE.MeshStandardMaterial;

  private readonly cabDashCanvas: HTMLCanvasElement;
  private readonly cabDashCtx: CanvasRenderingContext2D;
  private readonly cabDashTexture: THREE.CanvasTexture;
  private cabDashMesh: THREE.Mesh | null = null;
  private lastDashDrawMs = 0;

  private readonly headlightMat: THREE.MeshStandardMaterial;
  private readonly spotLight: THREE.SpotLight;
  private readonly spotTarget = new THREE.Object3D();
  private readonly beamCones: THREE.Mesh[] = [];
  private readonly beamMat: THREE.MeshBasicMaterial;
  private readonly interiorLights: THREE.PointLight[] = [];
  private readonly interiorGlowMat: THREE.MeshStandardMaterial;

  private headlightMode: HeadlightMode = 'low';
  private nightFactor = 0;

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
      opacity: 0.62,
    });
    this.interiorGlowMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.0,
      roughness: 0.22,
      metalness: 0.35,
    });
    const bogieMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.75,
      metalness: 0.5,
    });
    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfef08a,
      emissiveIntensity: 1.6,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.1,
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

    // Dynamic BUSE LED Matrix Texture
    this.buseCanvas = document.createElement('canvas');
    this.buseCanvas.width = 512;
    this.buseCanvas.height = 96;
    this.buseCtx = this.buseCanvas.getContext('2d')!;
    this.buseTexture = new THREE.CanvasTexture(this.buseCanvas);
    this.buseTexture.colorSpace = THREE.SRGBColorSpace;
    this.buseMat = new THREE.MeshStandardMaterial({
      map: this.buseTexture,
      emissive: 0xffffff,
      emissiveMap: this.buseTexture,
      emissiveIntensity: 1.25,
      roughness: 0.3,
    });

    // Cab Instrument Screen CanvasTexture
    this.cabDashCanvas = document.createElement('canvas');
    this.cabDashCanvas.width = 384;
    this.cabDashCanvas.height = 160;
    this.cabDashCtx = this.cabDashCanvas.getContext('2d')!;
    this.cabDashTexture = new THREE.CanvasTexture(this.cabDashCanvas);
    this.cabDashTexture.colorSpace = THREE.SRGBColorSpace;

    this.beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Front spotlight attached to frontSection
    this.spotLight = new THREE.SpotLight(0xfffbeb, 0, 95, Math.PI * 0.2, 0.48, 1.3);
    this.spotLight.position.set(0, 1.15, 6.2);
    this.spotTarget.position.set(0, 0.2, 36);

    const buildSection = (isFront: boolean): { section: THREE.Group; windshield: THREE.Mesh } => {
      const sec = new THREE.Group();
      const length = 10.8;
      const width = 2.46;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(width, 2.55, length),
        dpoTurquoise
      );
      body.position.set(0, 1.78, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      sec.add(body);

      const windowBand = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.03, 1.08, length - 0.15),
        this.interiorGlowMat
      );
      windowBand.position.set(0, 2.25, 0);
      sec.add(windowBand);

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

      // Interior cabin light (illuminates cabin & nearby platform at night)
      const intLight = new THREE.PointLight(0xfef3c7, 0, 14, 1.6);
      intLight.position.set(0, 2.65, 0);
      sec.add(intLight);
      this.interiorLights.push(intLight);

      for (const bz of [-3.1, 3.1]) {
        const bogie = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.42, 2.1),
          bogieMat
        );
        bogie.position.set(0, 0.43, bz);
        sec.add(bogie);
      }

      const dir = isFront ? 1 : -1;
      const noseBase = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.08, 1.18, 1.1),
        dpoTurquoise
      );
      noseBase.position.set(0, 1.12, dir * (length * 0.5 + 0.45));
      noseBase.castShadow = true;
      sec.add(noseBase);

      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.14, 1.32, 0.9),
        glassMat
      );
      windshield.position.set(0, 2.42, dir * (length * 0.5 + 0.25));
      windshield.rotation.x = dir * -0.18;
      sec.add(windshield);

      // Cab A-pillars + 3D dashboard console in front car
      if (isFront) {
        for (const px of [-1.08, 1.08]) {
          const pillar = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 1.35, 0.14),
            darkMask
          );
          pillar.position.set(px, 2.38, length * 0.5 + 0.42);
          pillar.rotation.x = -0.18;
          sec.add(pillar);
        }

        const dashBody = new THREE.Mesh(
          new THREE.BoxGeometry(1.72, 0.22, 0.36),
          darkMask
        );
        dashBody.position.set(0, 1.88, length * 0.5 + 0.42);
        sec.add(dashBody);

        const screenMat = new THREE.MeshBasicMaterial({
          map: this.cabDashTexture,
          toneMapped: false,
        });
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.25), screenMat);
        screen.position.set(0, 2.02, length * 0.5 + 0.36);
        screen.rotation.order = 'YXZ';
        screen.rotation.y = Math.PI; // Faces backward toward driver eye
        screen.rotation.x = -0.52; // Tilted upward toward driver eye
        sec.add(screen);
        this.cabDashMesh = screen;

        // Side BUSE LED displays on right and left flanks of front section
        for (const side of [-1, 1]) {
          const sideBuse = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.24), this.buseMat);
          sideBuse.position.set(side * (width * 0.5 + 0.024), 2.75, 0.35);
          sideBuse.rotation.y = side * (Math.PI * 0.5);
          sec.add(sideBuse);
        }
      }

      // Front / Rear BUSE LED route display above windshield
      const busePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.26), this.buseMat);
      busePlane.position.set(0, 2.95, dir * (length * 0.5 + 0.61));
      if (!isFront) {
        busePlane.rotation.y = Math.PI;
      }
      sec.add(busePlane);

      // Headlights / taillights + light beam cones on front
      const lampMat = isFront ? this.headlightMat : taillightMat;
      for (const lx of [-0.82, 0.82]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), lampMat);
        lamp.position.set(lx, 0.96, dir * (length * 0.5 + 1.0));
        sec.add(lamp);

        if (isFront) {
          const coneGeom = new THREE.ConeGeometry(2.4, 24, 14, 1, true);
          coneGeom.translate(0, -12, 0);
          coneGeom.rotateX(Math.PI / 2);
          const cone = new THREE.Mesh(coneGeom, this.beamMat);
          cone.position.set(lx, 0.96, length * 0.5 + 1.05);
          sec.add(cone);
          this.beamCones.push(cone);
        }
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

    this.frontSection.add(this.spotLight);
    this.frontSection.add(this.spotTarget);
    this.spotLight.target = this.spotTarget;

    const bellows = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 2.45, 1.8),
      darkMask
    );
    bellows.position.set(0, 1.82, 0);
    bellows.castShadow = true;
    this.jointSection.add(bellows);

    this.root.add(this.frontSection, this.rearSection, this.jointSection);

    this.setBuseDisplay('2', 'Výškovice');
    this.updateCabInstruments(
      {
        speedKmh: 0,
        speedLimitKmh: 50,
        overspeed: false,
        doorPhase: 'closed',
        controller: 0,
        magneticBrakeActive: false,
        upcomingSignal: null,
      },
      true
    );
    this.applyLighting();
  }

  setBuseDisplay(lineNumber: string, destination: string): void {
    const ctx = this.buseCtx;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 512, 96);

    ctx.fillStyle = '#18181b';
    ctx.fillRect(6, 6, 98, 84);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, 98, 84);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineNumber, 55, 50);

    ctx.fillStyle = '#fde047';
    const label = destination.toUpperCase();
    ctx.font = label.length > 16 ? 'bold 30px system-ui, sans-serif' : 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label.slice(0, 22), 120, 50, 380);

    this.buseTexture.needsUpdate = true;
  }

  updateCabInstruments(state: CabInstrumentState, force = false): void {
    const now = performance.now();
    if (!force && now - this.lastDashDrawMs < 65) return;
    this.lastDashDrawMs = now;

    const ctx = this.cabDashCtx;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, 384, 160);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 380, 156);

    ctx.fillStyle = state.overspeed ? '#f87171' : '#38bdf8';
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(Math.round(state.speedKmh)).padStart(2, '0'), 18, 66);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('km/h', 92, 66);

    ctx.beginPath();
    ctx.arc(178, 46, 22, 0, Math.PI * 2);
    ctx.fillStyle = state.overspeed ? '#dc2626' : '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();
    ctx.fillStyle = state.overspeed ? '#ffffff' : '#0f172a';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.round(state.speedLimitKmh)), 178, 47);

    const doorsClosed = state.doorPhase === 'closed';
    ctx.fillStyle = doorsClosed
      ? '#16a34a'
      : state.doorPhase === 'closing'
        ? '#f59e0b'
        : '#ef4444';
    ctx.fillRect(18, 90, 118, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(
      doorsClosed ? 'DVEŘE OK' : state.doorPhase === 'closing' ? 'ZAVÍRÁNÍ' : 'OTEVŘENO',
      77,
      105
    );

    const ctrlPct = Math.round(state.controller * 100);
    ctx.fillStyle = state.magneticBrakeActive
      ? '#ef4444'
      : ctrlPct > 0
        ? '#38bdf8'
        : ctrlPct < 0
          ? '#fbbf24'
          : '#94a3b8';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      state.magneticBrakeActive ? 'MAG BRZDA' : `ŘADIČ ${ctrlPct >= 0 ? '+' : ''}${ctrlPct}%`,
      18,
      142
    );

    // Cab repeater for Czech "čočky" (4 dots)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(250, 18, 114, 124);
    ctx.strokeStyle = state.upcomingSignal?.aspect === 'stop' ? '#ef4444' : '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(250, 18, 114, 124);

    const dots = state.upcomingSignal ? getCockyDots(state.upcomingSignal.aspect) : null;
    const drawDot = (x: number, y: number, on: boolean): void => {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = on ? '#fef08a' : '#1e293b';
      ctx.fill();
    };
    drawDot(275, 52, Boolean(dots?.topLeft));
    drawDot(307, 52, Boolean(dots?.topCenter));
    drawDot(339, 52, Boolean(dots?.topRight));
    drawDot(307, 94, Boolean(dots?.bottomCenter));

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.upcomingSignal ? `${state.upcomingSignal.distanceMeters} m` : 'TRAŤ',
      307,
      128
    );

    this.cabDashTexture.needsUpdate = true;
  }

  setHeadlightMode(mode: HeadlightMode): void {
    this.headlightMode = mode;
    this.applyLighting();
  }

  setNightLightingFactor(factor: number): void {
    this.nightFactor = Math.max(0, Math.min(1, factor));
    this.applyLighting();
  }

  private applyLighting(): void {
    const mode = this.headlightMode;
    const n = this.nightFactor;

    if (mode === 'off') {
      this.headlightMat.emissiveIntensity = 0.15;
      this.spotLight.intensity = 0;
      this.beamMat.opacity = 0;
    } else if (mode === 'low') {
      this.headlightMat.emissiveIntensity = 1.6 + n * 1.0;
      this.spotLight.intensity = 45 * (0.2 + n * 0.9);
      this.spotLight.distance = 75;
      this.spotLight.angle = Math.PI * 0.2;
      this.spotTarget.position.set(0, 0.1, 28);
      this.beamMat.opacity = 0.04 + n * 0.11;
    } else {
      this.headlightMat.emissiveIntensity = 2.6 + n * 1.2;
      this.spotLight.intensity = 110 * (0.35 + n * 1.0);
      this.spotLight.distance = 140;
      this.spotLight.angle = Math.PI * 0.26;
      this.spotTarget.position.set(0, 0.35, 58);
      this.beamMat.opacity = 0.07 + n * 0.18;
    }

    for (const cone of this.beamCones) {
      cone.visible = mode !== 'off' && n > 0.1;
    }

    this.buseMat.emissiveIntensity = 1.15 + n * 1.1;
    this.interiorGlowMat.emissiveIntensity = n * 0.55;
    for (const l of this.interiorLights) {
      l.intensity = n * 4.5;
    }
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
    if (this.cabDashMesh) {
      this.cabDashMesh.visible = true;
    }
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
