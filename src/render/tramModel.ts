import * as THREE from 'three';
import {
  getCockyDots,
  getTramDriveProfile,
  type ArticulatedPose,
  type DoorPhase,
  type HeadlightMode,
  type TramModelId,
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

interface SlidingDoorLeaf {
  readonly group: THREE.Group;
  readonly baseX: number;
  readonly baseZ: number;
  readonly side: number;
  readonly leafDir: -1 | 1;
}

/**
 * Stylized 2-section articulated Stadler Tango NF2 ("nOVA") tram in Ostrava DPO livery,
 * equipped with live BUSE LED displays, 3D cab dashboard instruments, sliding glass doors,
 * headlights, and interior lights.
 */
export class StadlerTangoNF2 {
  readonly root = new THREE.Group();
  private readonly frontSection = new THREE.Group();
  private readonly rearSection = new THREE.Group();
  private readonly jointSection = new THREE.Group();
  private readonly frontWindshield: THREE.Mesh;
  private readonly doorLeaves: SlidingDoorLeaf[] = [];
  private readonly doorSignalLedMat: THREE.MeshStandardMaterial;
  private readonly bodyMat: THREE.MeshStandardMaterial;
  private readonly upperBodyMat: THREE.MeshStandardMaterial;
  private readonly roofMat: THREE.MeshStandardMaterial;
  private readonly maskMat: THREE.MeshStandardMaterial;
  private readonly stripeMat: THREE.MeshStandardMaterial;
  private readonly accentStripeMeshes: THREE.Mesh[] = [];
  private doorOpenProgress = 0;
  private doorBlinkTimer = 0;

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
    const upperBodyMat = new THREE.MeshStandardMaterial({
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
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.38,
      metalness: 0.15,
    });
    this.bodyMat = dpoTurquoise;
    this.upperBodyMat = upperBodyMat;
    this.roofMat = roofWhite;
    this.maskMat = darkMask;
    this.stripeMat = stripeMat;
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
    const doorFrameMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.34,
      metalness: 0.58,
    });
    const doorLowerMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.32,
      metalness: 0.45,
    });
    const doorGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0b1322,
      roughness: 0.08,
      metalness: 0.72,
      transparent: true,
      opacity: 0.78,
    });
    const interiorRecessMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.86,
      metalness: 0.1,
    });
    const stepMetalMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.55,
      metalness: 0.45,
    });
    const safetyYellowMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.42,
      metalness: 0.15,
    });
    this.doorSignalLedMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.3,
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

      // Inner recessed dark cabin wall behind door vestibules
      const innerCore = new THREE.Mesh(
        new THREE.BoxGeometry(1.78, 2.02, length - 0.04),
        interiorRecessMat
      );
      innerCore.position.set(0, 1.56, 0);
      sec.add(innerCore);

      // Continuous floor sill and upper roof-side header around door openings
      const lowerSill = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.08, length),
        dpoTurquoise
      );
      lowerSill.position.set(0, 0.545, 0);
      lowerSill.castShadow = true;
      lowerSill.receiveShadow = true;
      sec.add(lowerSill);

      const upperHeader = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.51, length),
        upperBodyMat
      );
      upperHeader.position.set(0, 2.8, 0);
      upperHeader.castShadow = true;
      sec.add(upperHeader);

      // Optional DPO accent waist stripe (visible on Tatra T3 & VarioLF liveries)
      for (const side of [-1, 1]) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.03, 0.16, length - 0.08),
          stripeMat
        );
        stripe.position.set(side * (width * 0.5 + 0.015), 1.05, 0);
        stripe.visible = false;
        sec.add(stripe);
        this.accentStripeMeshes.push(stripe);
      }

      const upperWindowStrip = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.03, 0.24, length - 0.15),
        this.interiorGlowMat
      );
      upperWindowStrip.position.set(0, 2.67, 0);
      sec.add(upperWindowStrip);

      // Full-width side body piers & windows between door bays (z = -2.40 and +2.20, bay width 1.30)
      const pierSegments: readonly { zCenter: number; len: number }[] = [
        { zCenter: -4.225, len: 2.35 },
        { zCenter: -0.1, len: 3.3 },
        { zCenter: 4.125, len: 2.55 },
      ];
      for (const pier of pierSegments) {
        const pierBody = new THREE.Mesh(
          new THREE.BoxGeometry(width, 1.98, pier.len),
          dpoTurquoise
        );
        pierBody.position.set(0, 1.56, pier.zCenter);
        pierBody.castShadow = true;
        pierBody.receiveShadow = true;
        sec.add(pierBody);

        const pierWin = new THREE.Mesh(
          new THREE.BoxGeometry(width + 0.03, 0.86, Math.max(0.2, pier.len - 0.08)),
          this.interiorGlowMat
        );
        pierWin.position.set(0, 2.13, pier.zCenter);
        sec.add(pierWin);
      }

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

      // Double-leaf sliding glass doors + recessed vestibule steps & LED indicator (2 bays per side)
      for (const side of [-1, 1]) {
        const baseX = side * (width * 0.5 - 0.012);
        for (const dz of [-2.4, 2.2]) {
          // Recessed threshold steps and safety rail
          const lowStep = new THREE.Mesh(
            new THREE.BoxGeometry(0.36, 0.04, 1.26),
            stepMetalMat
          );
          lowStep.position.set(side * 1.05, 0.59, dz);
          sec.add(lowStep);

          const yellowEdge = new THREE.Mesh(
            new THREE.BoxGeometry(0.045, 0.032, 1.26),
            safetyYellowMat
          );
          yellowEdge.position.set(side * 1.21, 0.602, dz);
          sec.add(yellowEdge);

          const innerStep = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.11, 1.24),
            doorLowerMat
          );
          innerStep.position.set(side * 0.96, 0.66, dz);
          sec.add(innerStep);

          const rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 1.84, 0.035),
            safetyYellowMat
          );
          rail.position.set(side * 0.94, 1.54, dz);
          sec.add(rail);

          // Small indicator LED strip above doorway
          const led = new THREE.Mesh(
            new THREE.BoxGeometry(0.03, 0.045, 0.34),
            this.doorSignalLedMat
          );
          led.position.set(side * (width * 0.5 + 0.015), 2.58, dz);
          sec.add(led);

          // Left & right sliding glass door leaves
          for (const leafDir of [-1, 1] as const) {
            const leafGroup = new THREE.Group();
            const leafBaseZ = dz + leafDir * 0.325;
            leafGroup.position.set(baseX, 1.55, leafBaseZ);

            const kickplate = new THREE.Mesh(
              new THREE.BoxGeometry(0.034, 0.52, 0.63),
              doorLowerMat
            );
            kickplate.position.set(0, -0.71, 0);
            leafGroup.add(kickplate);

            const topRail = new THREE.Mesh(
              new THREE.BoxGeometry(0.034, 0.12, 0.63),
              doorFrameMat
            );
            topRail.position.set(0, 0.91, 0);
            leafGroup.add(topRail);

            for (const sz of [-0.282, 0.282]) {
              const stile = new THREE.Mesh(
                new THREE.BoxGeometry(0.034, 1.32, 0.065),
                doorFrameMat
              );
              stile.position.set(0, 0.19, sz);
              leafGroup.add(stile);
            }

            const glassPane = new THREE.Mesh(
              new THREE.BoxGeometry(0.02, 1.32, 0.50),
              doorGlassMat
            );
            glassPane.position.set(0, 0.19, 0);
            leafGroup.add(glassPane);

            sec.add(leafGroup);
            this.doorLeaves.push({
              group: leafGroup,
              baseX,
              baseZ: leafBaseZ,
              side,
              leafDir,
            });
          }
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

  updateDoors(dt: number, doorPhase: DoorPhase, snap = false): void {
    const target = doorPhase === 'open' ? 1 : 0;
    const DOOR_SLIDE_DURATION_SEC = 0.6;
    if (snap) {
      this.doorOpenProgress = target;
    } else {
      const step = Math.max(0, dt) / DOOR_SLIDE_DURATION_SEC;
      const diff = target - this.doorOpenProgress;
      if (Math.abs(diff) <= step) {
        this.doorOpenProgress = target;
      } else {
        this.doorOpenProgress += Math.sign(diff) * step;
      }
    }

    this.doorBlinkTimer += Math.max(0, dt);

    // Subtle status LED above doors
    if (doorPhase === 'closing') {
      const blinkOn = Math.floor(this.doorBlinkTimer * 6) % 2 === 0;
      this.doorSignalLedMat.color.setHex(0xf59e0b);
      this.doorSignalLedMat.emissive.setHex(0xf59e0b);
      this.doorSignalLedMat.emissiveIntensity = blinkOn ? 1.5 : 0.15;
    } else if (doorPhase === 'open' || this.doorOpenProgress > 0.02) {
      this.doorSignalLedMat.color.setHex(0xfef9c3);
      this.doorSignalLedMat.emissive.setHex(0xfef3c7);
      this.doorSignalLedMat.emissiveIntensity = 0.85;
    } else {
      this.doorSignalLedMat.color.setHex(0x1e293b);
      this.doorSignalLedMat.emissive.setHex(0x000000);
      this.doorSignalLedMat.emissiveIntensity = 0;
    }

    const p = this.doorOpenProgress;
    const smooth = p * p * (3 - 2 * p);
    const plugOut = Math.min(1, smooth * 3.0) * 0.055;
    const slideZ = smooth * 0.58;

    for (const leaf of this.doorLeaves) {
      leaf.group.position.x = leaf.baseX + leaf.side * plugOut;
      leaf.group.position.z = leaf.baseZ + leaf.leafDir * slideZ;
    }
  }

  setDoorsOpen(open: boolean): void {
    this.updateDoors(0, open ? 'open' : 'closed', true);
  }

  setTramProfile(modelId: TramModelId): void {
    const profile = getTramDriveProfile(modelId);
    const { livery } = profile;
    this.bodyMat.color.setHex(livery.bodyHex);
    this.upperBodyMat.color.setHex(livery.upperHex);
    this.roofMat.color.setHex(livery.roofHex);
    this.maskMat.color.setHex(livery.maskHex);
    this.stripeMat.color.setHex(livery.stripeHex);
    for (const stripe of this.accentStripeMeshes) {
      stripe.visible = livery.showAccentStripe;
    }
  }
}
