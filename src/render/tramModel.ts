import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Y_SLEEPERS } from './surfaceLayers.ts';
import { getSharedTextureLibrary } from './textures.ts';
import { getTramLiveryTextures } from './vehicleTextures.ts';
import {
  TRAM_DOOR_LOCAL_Z,
  TRAM_INTERIOR_FLOOR_Y,
  buildInteriorPassengerSlots,
  computeCabBacklightFactor,
  computeLeverPitchRad,
  computeVisibleInteriorPassengerCount,
  commitCabDisplaySignature,
  createCabDisplayThrottleState,
  getCockyDots,
  getTramDriveProfile,
  isCabDisplayIntervalDue,
  splitVisibleSlotsBySection,
  type ArticulatedPose,
  type DoorPhase,
  type HeadlightMode,
  type InteriorPassengerSlot,
  type InteriorSectionId,
  type TramCabStyle,
  type TramModelId,
  type UpcomingTramSignal,
} from '../core/index.ts';
import { TramInterior } from './tramInterior.ts';
import { getSharedCharacterAssets } from './characterGeometry.ts';

export interface CabInstrumentState {
  readonly speedKmh: number;
  readonly displayKmh?: number;
  readonly speedLimitKmh: number;
  readonly overspeed: boolean;
  readonly doorPhase: DoorPhase;
  readonly controller: number;
  readonly notchIndex?: number;
  readonly magneticBrakeActive: boolean;
  readonly emergencyBrake?: boolean;
  readonly braking?: boolean;
  readonly switchAhead?: boolean;
  readonly switchDirectionLabel?: string | null;
  readonly switchDistanceMeters?: number | null;
  readonly slipperyRails?: boolean;
  readonly wheelSlipActive?: boolean;
  readonly sandingActive?: boolean;
  readonly cruiseActive?: boolean;
  readonly cruiseTargetKmh?: number | null;
  readonly blinkerState?: 'none' | 'left' | 'right' | 'hazard';
  readonly blinkerPhaseOn?: boolean;
  readonly nextStopName?: string | null;
  readonly lineNumber?: string;
  readonly formattedDeviation?: string;
  readonly scheduleDeviationSec?: number;
  readonly wiperModeLabel?: string;
  readonly isCabView?: boolean;
  readonly upcomingSignal: UpcomingTramSignal | null;
}

interface DoorInstanceSpec {
  readonly instIndex: number;
  readonly baseX: number;
  readonly baseZ: number;
  readonly side: number;
  readonly leafDir: -1 | 1;
}

interface SectionDoorBatch {
  readonly frameInst: THREE.InstancedMesh;
  readonly glassInst: THREE.InstancedMesh;
  readonly leaves: DoorInstanceSpec[];
}

function makeTransformedBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

function makeTransformedPlane(
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0
): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

function mergeBatch(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(geoms, false);
  for (const g of geoms) g.dispose();
  if (!merged) {
    return new THREE.BoxGeometry(0.01, 0.01, 0.01);
  }
  return merged;
}

/**
 * Stylized 2-section articulated Stadler Tango NF2 ("nOVA") / DPO Ostrava tram,
 * optimized via merged static geometries and instanced doors/garland for < 150 draw calls.
 */
export class StadlerTangoNF2 {
  readonly root = new THREE.Group();
  readonly interior: TramInterior;
  private readonly frontSection = new THREE.Group();
  private readonly rearSection = new THREE.Group();
  private readonly jointSection = new THREE.Group();
  private readonly frontWindshield: THREE.Mesh;
  private readonly frontGlassMat: THREE.MeshPhysicalMaterial;
  private readonly seatMat: THREE.MeshStandardMaterial;
  private readonly doorBatches: SectionDoorBatch[] = [];
  private readonly doorSignalLedMat: THREE.MeshStandardMaterial;
  private readonly bodyMat: THREE.MeshPhysicalMaterial;
  private readonly upperBodyMat: THREE.MeshPhysicalMaterial;
  private readonly roofMat: THREE.MeshStandardMaterial;
  private readonly maskMat: THREE.MeshStandardMaterial;
  private readonly stripeMat: THREE.MeshPhysicalMaterial;
  private readonly sideLiveryMat: THREE.MeshPhysicalMaterial;
  private readonly bellowsMat: THREE.MeshStandardMaterial;
  private readonly bellowsGroup = new THREE.Group();
  private readonly couplerGroup = new THREE.Group();
  private readonly accentStripeMeshes: THREE.Mesh[] = [];
  private readonly interiorPassengerBatches: {
    readonly section: InteriorSectionId;
    readonly maxCount: number;
    readonly torsoInst: THREE.InstancedMesh;
    readonly headInst: THREE.InstancedMesh;
    readonly headFaceAttr: THREE.InstancedBufferAttribute;
    readonly headFaceArray: Float32Array;
    readonly hairShortInst: THREE.InstancedMesh;
    readonly hairBobInst: THREE.InstancedMesh;
    readonly hairBeanieInst: THREE.InstancedMesh;
    readonly leftArmInst: THREE.InstancedMesh;
    readonly rightArmInst: THREE.InstancedMesh;
    readonly standLeftLegInst: THREE.InstancedMesh;
    readonly standRightLegInst: THREE.InstancedMesh;
    readonly seatLeftLegInst: THREE.InstancedMesh;
    readonly seatRightLegInst: THREE.InstancedMesh;
  }[] = [];
  private readonly interiorSlotList: readonly InteriorPassengerSlot[];
  private interiorIsWinter = false;
  private excludeNearSalonPoint: { readonly section: InteriorSectionId; readonly x: number; readonly z: number } | null = null;
  private lastPassengerCount = 0;
  private lastPassengerCapacity = 100;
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
  private readonly cabDashThrottle = createCabDisplayThrottleState();
  private lastDrawnLimitKmh = -1;
  private lastDrawnOverspeed = false;
  private cabLeverCurrentRad = 0;

  private readonly cabInfoCanvas: HTMLCanvasElement;
  private readonly cabInfoCtx: CanvasRenderingContext2D;
  private readonly cabInfoTexture: THREE.CanvasTexture;
  private lastCabInfoKey = '';

  private cabLeverPivot: THREE.Group | null = null;
  private wiperLeftPivot: THREE.Group | null = null;
  private wiperRightPivot: THREE.Group | null = null;
  private cabBacklightMat: THREE.MeshStandardMaterial | null = null;

  private cabLampDoorsMat: THREE.MeshStandardMaterial | null = null;
  private cabLampBlinkLeftMat: THREE.MeshStandardMaterial | null = null;
  private cabLampBlinkRightMat: THREE.MeshStandardMaterial | null = null;
  private cabLampSandMat: THREE.MeshStandardMaterial | null = null;
  private cabLampSwitchMat: THREE.MeshStandardMaterial | null = null;
  private cabLampBrakeMat: THREE.MeshStandardMaterial | null = null;

  private readonly headlightMat: THREE.MeshStandardMaterial;
  private readonly taillightMat: THREE.MeshStandardMaterial;
  private readonly leftBlinkerMat: THREE.MeshStandardMaterial;
  private readonly rightBlinkerMat: THREE.MeshStandardMaterial;
  private readonly sandDustPoints: THREE.Points;
  private readonly sandDustGeom: THREE.BufferGeometry;
  private readonly sandDustMat: THREE.PointsMaterial;
  private readonly sandDustPos = new Float32Array(18 * 3);
  private sandDustPhase = 0;
  private readonly spotLight: THREE.SpotLight;
  private readonly spotTarget = new THREE.Object3D();
  private readonly beamCones: THREE.Mesh[] = [];
  private readonly beamMat: THREE.MeshBasicMaterial;
  private readonly contactShadowMat: THREE.MeshBasicMaterial;
  private readonly contactShadowBaseOpacity: number;
  private readonly interiorLights: THREE.PointLight[] = [];
  private readonly interiorGlowMat: THREE.MeshStandardMaterial;
  private readonly interiorCeilingMat: THREE.MeshStandardMaterial;
  private readonly interiorCeilingLightMat: THREE.MeshStandardMaterial;

  private christmasLights: THREE.InstancedMesh[] = [];
  private christmasEnabled = false;
  private christmasTime = 0;
  private christmasBaseColors: THREE.Color[] = [];

  private headlightMode: HeadlightMode = 'low';
  private nightFactor = 0;
  private cabStyle: TramCabStyle = 'digital';
  private derailLateralOffset = 0;
  private derailYawOffset = 0;
  private freePoseActive = false;
  private legacySandDustEnabled = true;
  private activeLineNumber = '1';
  private activeDestination = 'Dubina';

  private readonly doorDummy = new THREE.Object3D();

  constructor() {
    this.root.name = 'stadler-tango-nf2';

    const dpoTurquoise = new THREE.MeshPhysicalMaterial({
      color: 0x0099b8,
      roughness: 0.28,
      metalness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.25,
    });
    const upperBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0099b8,
      roughness: 0.28,
      metalness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.25,
    });
    const darkMask = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.34,
      metalness: 0.48,
      envMapIntensity: 1.0,
    });
    const roofWhite = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.52,
      metalness: 0.14,
    });
    const stripeMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      roughness: 0.3,
      metalness: 0.18,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });
    this.bodyMat = dpoTurquoise;
    this.upperBodyMat = upperBodyMat;
    this.roofMat = roofWhite;
    this.maskMat = darkMask;
    this.stripeMat = stripeMat;

    const initialTex = getTramLiveryTextures('stadler_nova');
    if (initialTex.roofMap) {
      roofWhite.map = initialTex.roofMap;
      roofWhite.needsUpdate = true;
    }
    this.sideLiveryMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: initialTex.sideMap,
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.bellowsMat = new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      map: initialTex.bellowsMap,
      roughness: 0.85,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.06,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.62,
      envMapIntensity: 1.5,
    });
    this.frontGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.62,
      envMapIntensity: 1.5,
      depthWrite: false,
    });
    this.interiorGlowMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xfef3c7,
      emissiveIntensity: 0.0,
      roughness: 0.18,
      metalness: 0.35,
      envMapIntensity: 1.35,
    });
    const bogieMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.72,
      metalness: 0.55,
    });
    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfef08a,
      emissiveIntensity: 2.0,
    });
    this.taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.3,
    });
    this.leftBlinkerMat = new THREE.MeshStandardMaterial({
      color: 0x451a03,
      emissive: 0xf59e0b,
      emissiveIntensity: 0,
      roughness: 0.3,
    });
    this.rightBlinkerMat = new THREE.MeshStandardMaterial({
      color: 0x451a03,
      emissive: 0xf59e0b,
      emissiveIntensity: 0,
      roughness: 0.3,
    });
    this.sandDustGeom = new THREE.BufferGeometry();
    this.sandDustGeom.setAttribute('position', new THREE.BufferAttribute(this.sandDustPos, 3));
    this.sandDustMat = new THREE.PointsMaterial({
      color: 0xe7d3a3,
      size: 0.24,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.sandDustPoints = new THREE.Points(this.sandDustGeom, this.sandDustMat);
    this.sandDustPoints.frustumCulled = false;
    const mirrorGlassMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.04,
      metalness: 0.96,
      envMapIntensity: 1.6,
    });
    const doorFrameMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.32,
      metalness: 0.6,
    });
    const doorLowerMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.32,
      metalness: 0.45,
    });
    const doorGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1322,
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.78,
      envMapIntensity: 1.5,
    });
    const interiorFloorMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.86,
      metalness: 0.08,
    });
    this.interiorCeilingMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0xdbeafe,
      emissiveIntensity: 0.08,
      roughness: 0.76,
      metalness: 0.05,
    });
    const interiorWallMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.72,
      metalness: 0.08,
    });
    this.interiorCeilingLightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffbeb,
      emissiveIntensity: 0.25,
      roughness: 0.25,
    });
    const sideWindowGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.08,
      metalness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.26,
      envMapIntensity: 1.35,
      depthWrite: false,
      side: THREE.DoubleSide,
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
    const interiorSeatMat = new THREE.MeshStandardMaterial({
      color: 0x1e40af,
      roughness: 0.65,
      metalness: 0.08,
    });
    this.seatMat = interiorSeatMat;
    const charAssets = getSharedCharacterAssets();
    this.interiorSlotList = buildInteriorPassengerSlots();
    this.doorSignalLedMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.3,
    });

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
      emissiveIntensity: 1.45,
      roughness: 0.28,
    });

    this.cabDashCanvas = document.createElement('canvas');
    this.cabDashCanvas.width = 512;
    this.cabDashCanvas.height = 256;
    this.cabDashCtx = this.cabDashCanvas.getContext('2d')!;
    this.cabDashTexture = new THREE.CanvasTexture(this.cabDashCanvas);
    this.cabDashTexture.colorSpace = THREE.SRGBColorSpace;

    this.cabInfoCanvas = document.createElement('canvas');
    this.cabInfoCanvas.width = 384;
    this.cabInfoCanvas.height = 64;
    this.cabInfoCtx = this.cabInfoCanvas.getContext('2d')!;
    this.cabInfoTexture = new THREE.CanvasTexture(this.cabInfoCanvas);
    this.cabInfoTexture.colorSpace = THREE.SRGBColorSpace;

    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 128;
    beamCanvas.height = 128;
    const beamCtx = beamCanvas.getContext('2d');
    if (beamCtx) {
      beamCtx.clearRect(0, 0, 128, 128);
      const grad = beamCtx.createRadialGradient(64, 124, 4, 64, 96, 118);
      grad.addColorStop(0.0, 'rgba(255, 250, 210, 0.95)');
      grad.addColorStop(0.35, 'rgba(255, 246, 190, 0.36)');
      grad.addColorStop(0.72, 'rgba(255, 240, 175, 0.08)');
      grad.addColorStop(1.0, 'rgba(255, 240, 175, 0.0)');
      beamCtx.fillStyle = grad;
      beamCtx.fillRect(0, 0, 128, 128);
    }
    const beamTex = new THREE.CanvasTexture(beamCanvas);
    beamTex.colorSpace = THREE.SRGBColorSpace;

    this.beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      map: beamTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.spotLight = new THREE.SpotLight(0xfffbeb, 0, 115, Math.PI * 0.24, 0.72, 1.4);
    this.spotLight.castShadow = false;
    this.spotLight.position.set(0, 1.28, 6.2);
    this.spotTarget.position.set(0, 0.15, 34);

    // Pre-build shared merged door leaf geometries (frame + glass)
    const leafFrameGeom = mergeBatch([
      makeTransformedBox(0.034, 0.52, 0.63, 0, -0.71, 0),
      makeTransformedBox(0.034, 0.12, 0.63, 0, 0.91, 0),
      makeTransformedBox(0.034, 1.32, 0.065, 0, 0.19, -0.282),
      makeTransformedBox(0.034, 1.32, 0.065, 0, 0.19, 0.282),
    ]);
    const leafGlassGeom = new THREE.BoxGeometry(0.02, 1.32, 0.5);
    leafGlassGeom.translate(0, 0.19, 0);

    const buildSection = (isFront: boolean): { section: THREE.Group; windshield: THREE.Mesh } => {
      const sec = new THREE.Group();
      const length = 10.8;
      const width = 2.46;
      const dir = isFront ? 1 : -1;

      const batches = new Map<
        THREE.Material,
        { geoms: THREE.BufferGeometry[]; castShadow: boolean }
      >();
      const pushStatic = (
        mat: THREE.Material,
        geom: THREE.BufferGeometry,
        castShadow = false
      ): void => {
        let entry = batches.get(mat);
        if (!entry) {
          entry = { geoms: [], castShadow };
          batches.set(mat, entry);
        }
        if (castShadow) entry.castShadow = true;
        entry.geoms.push(geom);
      };

      // Inward-facing walkable interior shell (floor, bright ceiling, lower/upper side panels & clear side windows)
      pushStatic(
        interiorFloorMat,
        makeTransformedPlane(2.26, length - 0.06, 0, TRAM_INTERIOR_FLOOR_Y, 0, -Math.PI * 0.5, 0)
      );
      pushStatic(
        this.interiorCeilingMat,
        makeTransformedPlane(2.26, length - 0.06, 0, 2.74, 0, Math.PI * 0.5, 0)
      );

      // Dual continuous overhead LED ceiling light strips mounted cleanly below ceiling plane (y = 2.74)
      const lightLen = isFront ? 7.8 : 8.6;
      const lightZ = isFront ? -0.9 : -0.1;
      for (const lx of [-0.32, 0.32] as const) {
        pushStatic(
          this.interiorCeilingLightMat,
          makeTransformedBox(0.11, 0.032, lightLen, lx, 2.724, lightZ)
        );
      }

      // Joint-facing end portal frames (keep |x| <= 0.96, y in [0.59..2.68] completely clear)
      const jointEndZ = isFront ? -5.36 : 5.36;
      for (const side of [-1, 1] as const) {
        pushStatic(doorLowerMat, makeTransformedBox(0.16, 2.15, 0.12, side * 1.08, 1.665, jointEndZ));
      }
      pushStatic(doorLowerMat, makeTransformedBox(2.28, 0.14, 0.12, 0, 2.68, jointEndZ));

      pushStatic(dpoTurquoise, makeTransformedBox(width, 0.08, length, 0, 0.545, 0), true);
      pushStatic(upperBodyMat, makeTransformedBox(width, 0.26, length, 0, 2.93, 0), true);

      // Optional DPO accent waist stripe (2 meshes merged into 1 per section)
      const stripeGeoms = [-1, 1].map((side) =>
        makeTransformedBox(0.03, 0.16, length - 0.08, side * (width * 0.5 + 0.015), 1.05, 0)
      );
      const stripeMesh = new THREE.Mesh(mergeBatch(stripeGeoms), stripeMat);
      stripeMesh.visible = false;
      sec.add(stripeMesh);
      this.accentStripeMeshes.push(stripeMesh);

      const pierSegments: readonly { zCenter: number; len: number }[] = [
        { zCenter: -4.225, len: 2.35 },
        { zCenter: -0.1, len: 3.3 },
        { zCenter: 4.125, len: 2.55 },
      ];
      for (const pier of pierSegments) {
        for (const side of [-1, 1] as const) {
          // Lower body wall (y = 0.59..1.38)
          pushStatic(
            dpoTurquoise,
            makeTransformedBox(0.1, 0.79, pier.len, side * (width * 0.5 - 0.05), 0.985, pier.zCenter),
            true
          );
          // Interior lower side lining + window sill trim
          pushStatic(
            interiorWallMat,
            makeTransformedPlane(
              pier.len - 0.06,
              0.79,
              side * 1.13,
              0.985,
              pier.zCenter,
              0,
              side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5
            )
          );
          pushStatic(
            doorLowerMat,
            makeTransformedBox(0.06, 0.04, pier.len - 0.06, side * 1.14, 1.38, pier.zCenter)
          );

          // Upper header above windows (y = 2.48..2.80)
          pushStatic(
            upperBodyMat,
            makeTransformedBox(0.1, 0.32, pier.len, side * (width * 0.5 - 0.05), 2.64, pier.zCenter),
            true
          );
          pushStatic(
            interiorWallMat,
            makeTransformedPlane(
              pier.len - 0.06,
              0.26,
              side * 1.13,
              2.61,
              pier.zCenter,
              0,
              side === 1 ? -Math.PI * 0.5 : Math.PI * 0.5
            )
          );

          // Window mullions at pier edges (+ center mullion on long middle pier)
          const halfPier = pier.len * 0.5 - 0.07;
          pushStatic(
            dpoTurquoise,
            makeTransformedBox(0.1, 1.1, 0.14, side * (width * 0.5 - 0.05), 1.93, pier.zCenter - halfPier),
            true
          );
          pushStatic(
            dpoTurquoise,
            makeTransformedBox(0.1, 1.1, 0.14, side * (width * 0.5 - 0.05), 1.93, pier.zCenter + halfPier),
            true
          );
          if (pier.len > 3.0) {
            pushStatic(
              dpoTurquoise,
              makeTransformedBox(0.1, 1.1, 0.14, side * (width * 0.5 - 0.05), 1.93, pier.zCenter),
              true
            );
          }

          // Transparent tinted side window pane (y = 1.38..2.48) so passengers inside are visible from outside & mirror
          pushStatic(
            sideWindowGlassMat,
            makeTransformedBox(
              0.024,
              1.1,
              Math.max(0.2, pier.len - 0.14),
              side * (width * 0.5 - 0.035),
              1.93,
              pier.zCenter
            )
          );

          // Exterior lower-band livery decal (below windows so glass stays see-through)
          const decalGeom = makeTransformedPlane(
            pier.len - 0.04,
            0.77,
            side * (width * 0.5 + 0.004),
            0.985,
            pier.zCenter,
            0,
            side === 1 ? Math.PI * 0.5 : -Math.PI * 0.5
          );
          const uv = decalGeom.getAttribute('uv');
          const u0 = pier.zCenter < -2 ? 0.02 : pier.zCenter > 2 ? 0.72 : 0.31;
          const u1 = pier.zCenter < -2 ? 0.17 : pier.zCenter > 2 ? 0.96 : 0.57;
          for (let ui = 0; ui < uv.count; ui++) {
            const rawU = uv.getX(ui);
            const rawV = uv.getY(ui);
            uv.setXY(ui, u0 + rawU * (u1 - u0), 0.06 + rawV * 0.36);
          }
          pushStatic(this.sideLiveryMat, decalGeom);
        }
      }

      pushStatic(roofWhite, makeTransformedBox(width - 0.12, 0.18, length - 0.1, 0, 3.12, 0), true);
      pushStatic(roofWhite, makeTransformedBox(1.5, 0.28, 2.6, 0, 3.32, isFront ? -1.2 : 1.2), true);

      const intLight = new THREE.PointLight(0xfef3c7, 0.65, 15, 1.55);
      intLight.position.set(0, 2.65, 0);
      sec.add(intLight);
      this.interiorLights.push(intLight);

      for (const bz of [-3.1, 3.1]) {
        pushStatic(bogieMat, makeTransformedBox(1.9, 0.42, 2.1, 0, 0.43, bz), true);
      }

      pushStatic(
        dpoTurquoise,
        makeTransformedBox(width - 0.08, 1.18, 1.1, 0, 1.12, dir * (length * 0.5 + 0.45)),
        true
      );

      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.14, 1.32, 0.9),
        isFront ? this.frontGlassMat : glassMat
      );
      windshield.position.set(0, 2.42, dir * (length * 0.5 + 0.25));
      windshield.rotation.x = dir * -0.18;
      sec.add(windshield);

      if (isFront) {
        const frontZ = length * 0.5;
        // Dedicated matte charcoal rubber/console material so T3 blue livery doesn't tint wipers, gaskets & hood
        const cabRubberMat = new THREE.MeshStandardMaterial({
          color: 0x161b22,
          roughness: 0.72,
          metalness: 0.15,
        });
        // A-pillars with rubber windshield gaskets and driver grab handles (merged into cabRubberMat)
        for (const px of [-1.14, 1.14]) {
          const sign = px < 0 ? -1 : 1;
          pushStatic(cabRubberMat, makeTransformedBox(0.11, 1.4, 0.14, px, 2.38, frontZ + 0.42, -0.18));
          // Inner rubber seal trim
          pushStatic(cabRubberMat, makeTransformedBox(0.032, 1.32, 0.045, px - sign * 0.065, 2.39, frontZ + 0.46, -0.18));
          // Vertical interior grab handle
          pushStatic(stepMetalMat, makeTransformedBox(0.022, 0.54, 0.026, px - sign * 0.11, 2.38, frontZ + 0.28, -0.14));
        }
        // Overhead cab fascia, ventilation grille ribs, radio handset hook & top sun visor roller
        pushStatic(cabRubberMat, makeTransformedBox(width - 0.16, 0.16, 0.36, 0, 2.94, frontZ + 0.24));
        pushStatic(cabRubberMat, makeTransformedBox(width - 0.24, 0.06, 0.24, 0, 2.89, frontZ + 0.30));
        // Ventilation slots bar
        pushStatic(stepMetalMat, makeTransformedBox(0.32, 0.032, 0.02, -0.68, 2.89, frontZ + 0.18));
        pushStatic(stepMetalMat, makeTransformedBox(0.32, 0.032, 0.02, 0.68, 2.89, frontZ + 0.18));
        // Sun visor roller casing + compact tinted visor strip safely above overhead BUSE display
        pushStatic(cabRubberMat, makeTransformedBox(1.52, 0.04, 0.055, 0, 2.91, frontZ + 0.41));
        pushStatic(cabRubberMat, makeTransformedBox(1.44, 0.05, 0.012, 0, 2.865, frontZ + 0.42, -0.18));
        // Bottom windshield rubber gasket
        pushStatic(cabRubberMat, makeTransformedBox(2.2, 0.035, 0.055, 0, 1.98, frontZ + 0.58));

        // Overhead cab BUSE / next-stop display positioned cleanly below visor & top HUD bar
        const infoMat = new THREE.MeshBasicMaterial({
          map: this.cabInfoTexture,
          toneMapped: false,
        });
        const cabInfoPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.13), infoMat);
        cabInfoPlane.position.set(0, 2.72, frontZ + 0.35);
        cabInfoPlane.rotation.y = Math.PI;
        cabInfoPlane.rotation.x = 0.2;
        sec.add(cabInfoPlane);

        // Side-view mirrors mounted forward/inward of A-pillars (glass panes merged into 1 mesh)
        const mirrorGlassGeoms: THREE.BufferGeometry[] = [];
        for (const side of [-1, 1]) {
          pushStatic(
            cabRubberMat,
            makeTransformedBox(0.16, 0.032, 0.22, side * (width * 0.5 + 0.01), 2.24, frontZ + 0.74)
          );
          pushStatic(
            cabRubberMat,
            makeTransformedBox(0.055, 0.28, 0.12, side * 1.26, 2.24, frontZ + 0.86, 0, side * -0.25)
          );
          mirrorGlassGeoms.push(
            makeTransformedPlane(
              0.1,
              0.24,
              side * 1.26,
              2.24,
              frontZ + 0.795,
              0,
              Math.PI + side * -0.25
            )
          );
        }
        sec.add(new THREE.Mesh(mergeBatch(mirrorGlassGeoms), mirrorGlassMat));

        // Animated dual windshield wipers (arm + blade merged into 1 mesh per pivot, charcoal rubber)
        const buildWiper = (wx: number): THREE.Group => {
          const pivot = new THREE.Group();
          pivot.position.set(wx, 1.96, frontZ + 0.62);
          pivot.rotation.x = -0.18;
          const wiperGeom = mergeBatch([
            makeTransformedBox(0.028, 0.78, 0.024, 0, 0.39, 0),
            makeTransformedBox(0.024, 0.64, 0.028, 0.022, 0.56, 0.014),
            makeTransformedBox(0.06, 0.055, 0.04, 0, 0.022, 0),
          ]);
          const wiperMesh = new THREE.Mesh(wiperGeom, cabRubberMat);
          pivot.add(wiperMesh);
          pivot.rotation.z = -1.48;
          sec.add(pivot);
          return pivot;
        };
        this.wiperLeftPivot = buildWiper(-0.48);
        this.wiperRightPivot = buildWiper(0.32);

        // Two-tier ergonomic DPO control desk, anti-glare hood, side armrests & timetable clipboard (all merged)
        // Full sealed lower bulkhead & floor plate down to y=0.59 so outer turquoise nose never peeks under desk
        pushStatic(cabRubberMat, makeTransformedBox(2.34, 1.28, 0.54, 0, 1.22, frontZ + 0.14));
        pushStatic(cabRubberMat, makeTransformedBox(0.08, 1.38, 0.52, -1.14, 1.28, frontZ + 0.16));
        pushStatic(cabRubberMat, makeTransformedBox(0.08, 1.38, 0.52, 1.14, 1.28, frontZ + 0.16));
        pushStatic(doorLowerMat, makeTransformedBox(2.04, 0.64, 0.24, 0, 1.44, frontZ + 0.22));
        pushStatic(cabRubberMat, makeTransformedBox(2.12, 0.24, 0.50, 0, 1.855, frontZ + 0.34));
        // Rear upper lip kept cleanly behind the 3D DPO screen
        pushStatic(cabRubberMat, makeTransformedBox(1.88, 0.06, 0.2, 0, 1.98, frontZ + 0.50, 0.22));
        // Anti-glare hood shroud framing the raised 3D DPO terminal cleanly from behind/above & sides
        pushStatic(cabRubberMat, makeTransformedBox(0.80, 0.026, 0.12, 0.02, 2.278, frontZ + 0.405, 0.12));
        pushStatic(cabRubberMat, makeTransformedBox(0.028, 0.25, 0.13, -0.37, 2.13, frontZ + 0.355, 0.54));
        pushStatic(cabRubberMat, makeTransformedBox(0.028, 0.25, 0.13, 0.41, 2.13, frontZ + 0.355, 0.54));
        // Left & right side armrests / wing consoles
        pushStatic(cabRubberMat, makeTransformedBox(0.24, 0.11, 0.42, 0.96, 1.92, frontZ + 0.18));
        pushStatic(cabRubberMat, makeTransformedBox(0.24, 0.11, 0.42, -0.96, 1.92, frontZ + 0.18));
        pushStatic(doorLowerMat, makeTransformedBox(0.22, 0.03, 0.34, 0.96, 1.985, frontZ + 0.16));
        pushStatic(doorLowerMat, makeTransformedBox(0.22, 0.03, 0.34, -0.96, 1.985, frontZ + 0.16));
        // Timetable clipboard holder on driver's right (-X side when looking +Z), angled up toward driver
        pushStatic(cabRubberMat, makeTransformedBox(0.22, 0.18, 0.018, -0.82, 2.085, frontZ + 0.25, 0.45, 0.32));
        pushStatic(stepMetalMat, makeTransformedBox(0.09, 0.025, 0.024, -0.82, 2.165, frontZ + 0.28, 0.45, 0.32));
        // Static paper sheet merged into bright roofWhite material (0 extra DC)
        pushStatic(roofWhite, makeTransformedBox(0.18, 0.14, 0.008, -0.818, 2.089, frontZ + 0.237, 0.45, 0.32));

        // Night backlight button clusters & subtle under-hood glow strip (1 merged mesh, 0 dynamic lights!)
        const cabBacklightMat = new THREE.MeshStandardMaterial({
          color: 0x334155,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.0,
          roughness: 0.35,
          metalness: 0.2,
        });
        this.cabBacklightMat = cabBacklightMat;
        const backlightGeoms: THREE.BufferGeometry[] = [
          makeTransformedBox(0.72, 0.01, 0.014, 0.02, 2.262, frontZ + 0.375),
          makeTransformedBox(0.22, 0.012, 0.014, -0.52, 2.002, frontZ + 0.24),
        ];
        // Rows of subtle tactile switch caps on left & right wings
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 4; col++) {
            backlightGeoms.push(
              makeTransformedBox(
                0.024,
                0.014,
                0.024,
                -0.46 - col * 0.055,
                2.004,
                frontZ + 0.18 + row * 0.048
              )
            );
            backlightGeoms.push(
              makeTransformedBox(
                0.024,
                0.014,
                0.024,
                0.68 + col * 0.048,
                2.002,
                frontZ + 0.18 + row * 0.048
              )
            );
          }
        }
        sec.add(new THREE.Mesh(mergeBatch(backlightGeoms), cabBacklightMat));

        // Live 3D DPO onboard terminal / tachometer (`512x256` CanvasTexture, throttled, raised cleanly above desk)
        const screenMat = new THREE.MeshBasicMaterial({
          map: this.cabDashTexture,
          toneMapped: false,
        });
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.28), screenMat);
        screen.position.set(0.02, 2.132, frontZ + 0.30);
        screen.rotation.order = 'YXZ';
        screen.rotation.y = Math.PI;
        screen.rotation.x = -0.56;
        sec.add(screen);
        this.cabDashMesh = screen;

        // Moving 3D Traction/Brake Controller Lever on driver's left (+X when looking +Z)
        pushStatic(stepMetalMat, makeTransformedBox(0.14, 0.042, 0.24, 0.49, 1.99, frontZ + 0.31));
        const leverPivot = new THREE.Group();
        leverPivot.position.set(0.49, 2.0, frontZ + 0.31);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.21, 8), stepMetalMat);
        shaft.position.set(0, 0.105, 0);
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.046, 0.056), safetyYellowMat);
        grip.position.set(0, 0.21, 0);
        leverPivot.add(shaft, grip);
        sec.add(leverPivot);
        this.cabLeverPivot = leverPivot;

        // 6 Physical Backlit Indicator Lamps on shared geometry (doors, blink L/R, sand, switch, brake/cruise)
        const sharedLampGeom = new THREE.CylinderGeometry(0.021, 0.022, 0.024, 10);
        const makeLamp = (lx: number, lz: number, colorHex: number): THREE.MeshStandardMaterial => {
          const mat = new THREE.MeshStandardMaterial({
            color: colorHex,
            emissive: colorHex,
            emissiveIntensity: 0.15,
            roughness: 0.24,
          });
          const lamp = new THREE.Mesh(sharedLampGeom, mat);
          lamp.position.set(lx, 2.012, frontZ + lz);
          sec.add(lamp);
          return mat;
        };
        this.cabLampDoorsMat = makeLamp(-0.42, 0.33, 0x22c55e);
        this.cabLampBlinkLeftMat = makeLamp(-0.49, 0.33, 0x4ade80);
        this.cabLampBlinkRightMat = makeLamp(-0.56, 0.33, 0x4ade80);
        this.cabLampSandMat = makeLamp(-0.63, 0.33, 0xf59e0b);
        this.cabLampSwitchMat = makeLamp(-0.455, 0.275, 0x38bdf8);
        this.cabLampBrakeMat = makeLamp(-0.545, 0.275, 0xef4444);

        // Side BUSE LED displays (merged into 1 mesh)
        const sideBuseGeoms = [-1, 1].map((side) => {
          const g = new THREE.PlaneGeometry(1.45, 0.24);
          g.rotateY(side * (Math.PI * 0.5));
          g.translate(side * (width * 0.5 + 0.024), 2.75, 0.35);
          return g;
        });
        sec.add(new THREE.Mesh(mergeBatch(sideBuseGeoms), this.buseMat));
      }

      // Front / Rear BUSE LED route display
      const busePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.26), this.buseMat);
      busePlane.position.set(0, 2.95, dir * (length * 0.5 + 0.61));
      if (!isFront) {
        busePlane.rotation.y = Math.PI;
      }
      sec.add(busePlane);

      // Headlights / taillights merged into 1 mesh per section
      const lampMat = isFront ? this.headlightMat : this.taillightMat;
      const lampGeoms = [-0.82, 0.82].map((lx) =>
        makeTransformedBox(0.28, 0.14, 0.08, lx, 0.96, dir * (length * 0.5 + 1.0))
      );
      sec.add(new THREE.Mesh(mergeBatch(lampGeoms), lampMat));

      // Exterior amber blinkers (local +X = left, -X = right)
      const leftBlinkGeom = makeTransformedBox(
        0.18,
        0.12,
        0.09,
        1.06,
        0.96,
        dir * (length * 0.5 + 0.98)
      );
      const rightBlinkGeom = makeTransformedBox(
        0.18,
        0.12,
        0.09,
        -1.06,
        0.96,
        dir * (length * 0.5 + 0.98)
      );
      sec.add(new THREE.Mesh(leftBlinkGeom, this.leftBlinkerMat));
      sec.add(new THREE.Mesh(rightBlinkGeom, this.rightBlinkerMat));

      if (isFront) {
        // Soft forward-only additive ground glow halo (strictly +Z ahead of front nose, never rear)
        const haloGeom = new THREE.PlaneGeometry(7.6, 22);
        haloGeom.rotateX(-Math.PI * 0.5);
        haloGeom.translate(0, 0.24, length * 0.5 + 1.2 + 11.0);
        const haloMesh = new THREE.Mesh(haloGeom, this.beamMat);
        haloMesh.frustumCulled = false;
        sec.add(haloMesh);
        this.beamCones.push(haloMesh);
      }

      // Doors: steps/rails/LEDs merged into static batches, 8 sliding door leaves instanced!
      const doorLeaves: DoorInstanceSpec[] = [];
      for (const side of [-1, 1]) {
        const baseX = side * (width * 0.5 - 0.012);
        for (const dz of TRAM_DOOR_LOCAL_Z) {
          pushStatic(stepMetalMat, makeTransformedBox(0.36, 0.04, 1.26, side * 1.05, TRAM_INTERIOR_FLOOR_Y, dz));
          pushStatic(safetyYellowMat, makeTransformedBox(0.045, 0.032, 1.26, side * 1.21, 0.602, dz));
          pushStatic(doorLowerMat, makeTransformedBox(0.22, 0.11, 1.24, side * 0.96, 0.66, dz));
          pushStatic(safetyYellowMat, makeTransformedBox(0.035, 2.15, 0.035, side * 0.94, 1.665, dz));
          pushStatic(doorLowerMat, makeTransformedBox(0.07, 0.03, 0.07, side * 0.94, 0.605, dz));
          pushStatic(doorLowerMat, makeTransformedBox(0.07, 0.03, 0.07, side * 0.94, 2.725, dz));
          pushStatic(
            this.doorSignalLedMat,
            makeTransformedBox(0.03, 0.045, 0.34, side * (width * 0.5 + 0.015), 2.58, dz)
          );

          for (const leafDir of [-1, 1] as const) {
            doorLeaves.push({
              instIndex: doorLeaves.length,
              baseX,
              baseZ: dz + leafDir * 0.325,
              side,
              leafDir,
            });
          }
        }
      }

      const frameInst = new THREE.InstancedMesh(leafFrameGeom, doorFrameMat, doorLeaves.length);
      const glassInst = new THREE.InstancedMesh(leafGlassGeom, doorGlassMat, doorLeaves.length);
      frameInst.frustumCulled = false;
      glassInst.frustumCulled = false;
      sec.add(frameInst, glassInst);
      this.doorBatches.push({ frameInst, glassInst, leaves: doorLeaves });

      if (isFront) {
        pushStatic(bogieMat, makeTransformedBox(1.1, 0.12, 1.2, 0, 3.28, 2.4), true);
        pushStatic(bogieMat, makeTransformedBox(0.1, 0.95, 1.4, 0, 3.78, 2.4, 0.22), true);
        pushStatic(bogieMat, makeTransformedBox(1.45, 0.06, 0.18, 0, 4.25, 2.4), true);
      }

      // 3D Passenger Interior: seats and yellow grab poles anchored flush from floor (0.59) to ceiling (2.74)
      const maxInteriorZ = isFront ? 3.5 : 4.6;
      for (let z = -4.2; z <= maxInteriorZ; z += 1.05) {
        if (Math.abs(z - -2.4) < 0.75 || Math.abs(z - 2.2) < 0.75) continue;
        for (const side of [-1, 1]) {
          // Seat cushion + backrest
          pushStatic(interiorSeatMat, makeTransformedBox(0.46, 0.12, 0.48, side * 0.88, 1.02, z));
          pushStatic(
            interiorSeatMat,
            makeTransformedBox(0.44, 0.48, 0.09, side * 0.88, 1.28, z - 0.2)
          );
        }
      }

      for (const z of [-3.5, -1.2, 0.9, 3.2]) {
        for (const side of [-1, 1]) {
          pushStatic(safetyYellowMat, makeTransformedBox(0.036, 2.15, 0.036, side * 0.56, 1.665, z));
          pushStatic(doorLowerMat, makeTransformedBox(0.072, 0.03, 0.072, side * 0.56, 0.605, z));
          pushStatic(doorLowerMat, makeTransformedBox(0.072, 0.03, 0.072, side * 0.56, 2.725, z));
        }
      }

      const sectionId: InteriorSectionId = isFront ? 'front' : 'rear';
      const maxSectionSlots = this.interiorSlotList.filter((s) => s.section === sectionId).length;
      const headGeoClone = charAssets.headGeo.clone();
      headGeoClone.userData.sharedGeometry = true;
      const headFaceArray = new Float32Array(maxSectionSlots);
      const headFaceAttr = new THREE.InstancedBufferAttribute(headFaceArray, 1);
      headGeoClone.setAttribute('aFaceIndex', headFaceAttr);

      const makePaxInst = (
        geo: THREE.BufferGeometry,
        mat: THREE.Material
      ): THREE.InstancedMesh => {
        const inst = new THREE.InstancedMesh(geo, mat, maxSectionSlots);
        inst.castShadow = false;
        inst.receiveShadow = false;
        inst.frustumCulled = false;
        inst.count = 0;
        inst.visible = false;
        sec.add(inst);
        return inst;
      };

      const torsoInst = makePaxInst(charAssets.torsoGeo, charAssets.clothMat);
      const headInst = makePaxInst(headGeoClone, charAssets.headFaceMat);
      const hairShortInst = makePaxInst(charAssets.hairShortGeo, charAssets.hairMat);
      const hairBobInst = makePaxInst(charAssets.hairBobGeo, charAssets.hairMat);
      const hairBeanieInst = makePaxInst(charAssets.hairBeanieGeo, charAssets.hairMat);
      const leftArmInst = makePaxInst(charAssets.armGeo, charAssets.limbVertexMat);
      const rightArmInst = makePaxInst(charAssets.armGeo, charAssets.limbVertexMat);
      const standLeftLegInst = makePaxInst(charAssets.legGeo, charAssets.limbVertexMat);
      const standRightLegInst = makePaxInst(charAssets.legGeo, charAssets.limbVertexMat);
      const seatLeftLegInst = makePaxInst(charAssets.seatedLegGeo, charAssets.limbVertexMat);
      const seatRightLegInst = makePaxInst(charAssets.seatedLegGeo, charAssets.limbVertexMat);

      this.interiorPassengerBatches.push({
        section: sectionId,
        maxCount: maxSectionSlots,
        torsoInst,
        headInst,
        headFaceAttr,
        headFaceArray,
        hairShortInst,
        hairBobInst,
        hairBeanieInst,
        leftArmInst,
        rightArmInst,
        standLeftLegInst,
        standRightLegInst,
        seatLeftLegInst,
        seatRightLegInst,
      });

      // Emit one merged Mesh per material in this section
      for (const [mat, batch] of batches.entries()) {
        const mesh = new THREE.Mesh(mergeBatch(batch.geoms), mat);
        mesh.castShadow = batch.castShadow;
        mesh.receiveShadow = true;
        sec.add(mesh);
      }

      // Festive Christmas light garland (1 InstancedMesh per section)
      const bulbPositions: [number, number, number][] = [];
      for (const side of [-1, 1]) {
        for (let z = -4.9; z <= 4.9; z += 0.7) {
          bulbPositions.push([side * (width * 0.5 + 0.03), 3.04, z]);
          bulbPositions.push([side * (width * 0.5 + 0.03), 1.62, z]);
        }
      }
      for (let x = -1.0; x <= 1.0; x += 0.34) {
        bulbPositions.push([x, 3.04, dir * (length * 0.5 + 0.52)]);
      }
      const bulbGeom = new THREE.SphereGeometry(0.045, 6, 5);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffe4a0,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      });
      const garland = new THREE.InstancedMesh(bulbGeom, bulbMat, bulbPositions.length);
      garland.name = isFront ? 'christmas-garland-front' : 'christmas-garland-rear';
      garland.visible = false;
      const palette = [0xfef08a, 0x38bdf8, 0xf87171, 0x4ade80, 0xfbbf24];
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();
      bulbPositions.forEach(([bx, by, bz], idx) => {
        dummy.position.set(bx, by, bz);
        dummy.updateMatrix();
        garland.setMatrixAt(idx, dummy.matrix);
        col.setHex(palette[idx % palette.length]);
        garland.setColorAt(idx, col);
        if (isFront) {
          this.christmasBaseColors.push(col.clone());
        }
      });
      garland.instanceMatrix.needsUpdate = true;
      if (garland.instanceColor) garland.instanceColor.needsUpdate = true;
      sec.add(garland);
      this.christmasLights.push(garland);

      return { section: sec, windshield };
    };

    const front = buildSection(true);
    const rear = buildSection(false);
    this.frontSection = front.section;
    this.rearSection = rear.section;
    this.frontWindshield = front.windshield;

    this.frontSection.add(this.spotLight);
    this.frontSection.add(this.spotTarget);
    this.frontSection.add(this.sandDustPoints);
    this.spotLight.target = this.spotTarget;

    // Contact shadows (fake AO) beneath sections and joint to ground the tram on ballast/rails
    const contactShadowTex = getSharedTextureLibrary().contactShadow;
    this.contactShadowBaseOpacity = contactShadowTex ? 0.62 : 0.24;
    this.contactShadowMat = new THREE.MeshBasicMaterial({
      color: 0x090d16,
      map: contactShadowTex,
      transparent: true,
      opacity: this.contactShadowBaseOpacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    const sectionShadowGeom = new THREE.PlaneGeometry(2.85, 11.8);
    sectionShadowGeom.rotateX(-Math.PI * 0.5);
    const contactY = Y_SLEEPERS + 0.008;
    const frontShadow = new THREE.Mesh(sectionShadowGeom, this.contactShadowMat);
    frontShadow.position.set(0, contactY, 0);
    frontShadow.renderOrder = 1;
    this.frontSection.add(frontShadow);

    const rearShadow = new THREE.Mesh(sectionShadowGeom, this.contactShadowMat);
    rearShadow.position.set(0, contactY, 0);
    rearShadow.renderOrder = 1;
    this.rearSection.add(rearShadow);

    // Focused bogie contact decals directly beneath front/rear bogies for crisp grounding
    const bogieShadowGeom = new THREE.PlaneGeometry(2.35, 3.15);
    bogieShadowGeom.rotateX(-Math.PI * 0.5);
    for (const sec of [this.frontSection, this.rearSection]) {
      for (const bz of [-3.1, 3.1]) {
        const bogieShadow = new THREE.Mesh(bogieShadowGeom, this.contactShadowMat);
        bogieShadow.position.set(0, contactY + 0.002, bz);
        bogieShadow.renderOrder = 1;
        sec.add(bogieShadow);
      }
    }

    const jointShadowGeom = new THREE.PlaneGeometry(2.5, 2.8);
    jointShadowGeom.rotateX(-Math.PI * 0.5);
    const jointShadow = new THREE.Mesh(jointShadowGeom, this.contactShadowMat);
    jointShadow.position.set(0, contactY, 0);
    jointShadow.renderOrder = 1;
    this.jointSection.add(jointShadow);

    // Dynamic articulated accordion bellows (contained strictly within the 1.6 m joint gap, flush floor at y=0.59)
    const bellowsShellParts: THREE.BufferGeometry[] = [];
    const pleatCount = 5;
    for (let p = 0; p < pleatCount; p++) {
      const zOff = ((p / (pleatCount - 1)) - 0.5) * 1.24;
      const wExpand = p % 2 === 0 ? 2.24 : 2.16;
      const hExpand = p % 2 === 0 ? 2.26 : 2.20;
      bellowsShellParts.push(makeTransformedBox(0.1, hExpand, 0.3, -wExpand * 0.5, 1.72, zOff));
      bellowsShellParts.push(makeTransformedBox(0.1, hExpand, 0.3, wExpand * 0.5, 1.72, zOff));
      bellowsShellParts.push(makeTransformedBox(wExpand + 0.08, 0.12, 0.3, 0, 2.81, zOff));
    }
    bellowsShellParts.push(makeTransformedBox(2.14, 0.04, 1.56, 0, 0.57, 0));
    const bellowsMesh = new THREE.Mesh(mergeBatch(bellowsShellParts), this.bellowsMat);
    bellowsMesh.castShadow = true;
    const turntableMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.88,
      metalness: 0.18,
    });
    const turntableDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.014, 24), turntableMat);
    turntableDisc.position.set(0, 0.592, 0);
    this.bellowsGroup.add(bellowsMesh, turntableDisc);
    this.jointSection.add(this.bellowsGroup);

    // Metallic coupler + hanging jumper cable for T3+T3 coupled sets
    const couplerParts = mergeBatch([
      makeTransformedBox(0.16, 0.14, 2.2, 0, 0.54, 0),
      makeTransformedBox(0.42, 0.22, 0.35, 0, 0.54, 0.72),
      makeTransformedBox(0.42, 0.22, 0.35, 0, 0.54, -0.72),
      makeTransformedBox(0.06, 0.24, 1.65, 0.22, 0.42, 0),
    ]);
    const couplerMesh = new THREE.Mesh(couplerParts, bogieMat);
    couplerMesh.castShadow = true;
    this.couplerGroup.add(couplerMesh);
    this.couplerGroup.visible = false;
    this.jointSection.add(this.couplerGroup);

    this.interior = new TramInterior(this.frontSection, this.rearSection, this.seatMat);
    this.root.add(this.frontSection, this.rearSection, this.jointSection);

    this.setDoorsOpen(false);
    this.setBuseDisplay('1', 'Dubina');
    this.drawCabInfoPanel(null);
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

  setChristmasLightsEnabled(enabled: boolean): void {
    this.christmasEnabled = enabled;
    for (const inst of this.christmasLights) {
      inst.visible = enabled;
    }
  }

  isChristmasLightsEnabled(): boolean {
    return this.christmasEnabled;
  }

  setWipersActive(_active: boolean): void {
    // Compatibility no-op; wipers are now driven explicitly via setWiperAngle01
  }

  setWiperAngle01(angle01: number): void {
    const clamped = Math.max(0, Math.min(1, angle01));
    const angle = -1.48 + clamped * 2.02;
    if (this.wiperLeftPivot) this.wiperLeftPivot.rotation.z = angle;
    if (this.wiperRightPivot) this.wiperRightPivot.rotation.z = angle;
  }

  getCabDisplayRedrawCount(): number {
    return this.cabDashThrottle.redrawCount;
  }

  updateEffects(dt: number, braking: boolean): void {
    const clampedDt = Math.max(0, Math.min(0.1, dt));

    this.taillightMat.emissiveIntensity = braking ? 2.8 : 1.25;

    if (this.christmasEnabled && this.christmasLights.length > 0) {
      this.christmasTime += clampedDt;
      const c = new THREE.Color();
      for (const inst of this.christmasLights) {
        for (let i = 0; i < inst.count; i++) {
          const base =
            this.christmasBaseColors[i % this.christmasBaseColors.length] ??
            new THREE.Color(0xfef08a);
          const pulse = 0.65 + 0.55 * Math.sin(this.christmasTime * 4.2 + i * 0.9);
          c.copy(base).multiplyScalar(pulse);
          inst.setColorAt(i, c);
        }
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
    }
  }

  setBuseDisplay(lineNumber: string, destination: string): void {
    this.activeLineNumber = lineNumber;
    this.activeDestination = destination;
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
    ctx.font =
      label.length > 16 ? 'bold 30px system-ui, sans-serif' : 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label.slice(0, 22), 120, 50, 380);

    this.buseTexture.needsUpdate = true;
  }

  private drawCabInfoPanel(nextStopName: string | null): void {
    const key = `${this.activeLineNumber}|${this.activeDestination}|${nextStopName ?? ''}`;
    if (key === this.lastCabInfoKey) return;
    this.lastCabInfoKey = key;

    const ctx = this.cabInfoCtx;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 384, 64);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, 381, 61);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`L${this.activeLineNumber}`, 14, 22);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`→ ${this.activeDestination}`, 58, 22, 310);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(nextStopName ? `Příští: ${nextStopName}` : 'DPO Ostrava', 14, 46, 356);
    this.cabInfoTexture.needsUpdate = true;
  }

  updateCabInstruments(state: CabInstrumentState, force = false): boolean {
    const isCabView = state.isCabView !== false;

    if (this.cabLeverPivot) {
      const targetPitch = computeLeverPitchRad({
        controller: state.controller,
        notchIndex: state.notchIndex,
        emergencyBrake: state.emergencyBrake || state.magneticBrakeActive,
      });
      this.cabLeverCurrentRad += (targetPitch - this.cabLeverCurrentRad) * 0.22;
      this.cabLeverPivot.rotation.x = this.cabLeverCurrentRad;
    }

    if (this.cabLampDoorsMat) {
      if (state.doorPhase === 'closed') {
        this.cabLampDoorsMat.color.setHex(0x22c55e);
        this.cabLampDoorsMat.emissive.setHex(0x22c55e);
        this.cabLampDoorsMat.emissiveIntensity = 0.72;
      } else if (state.doorPhase === 'closing') {
        this.cabLampDoorsMat.color.setHex(0xf59e0b);
        this.cabLampDoorsMat.emissive.setHex(0xf59e0b);
        this.cabLampDoorsMat.emissiveIntensity = 1.65;
      } else {
        this.cabLampDoorsMat.color.setHex(0xef4444);
        this.cabLampDoorsMat.emissive.setHex(0xef4444);
        this.cabLampDoorsMat.emissiveIntensity = 1.65;
      }
    }
    const blinkLeftOn =
      Boolean(state.blinkerPhaseOn) &&
      (state.blinkerState === 'left' || state.blinkerState === 'hazard');
    const blinkRightOn =
      Boolean(state.blinkerPhaseOn) &&
      (state.blinkerState === 'right' || state.blinkerState === 'hazard');
    if (this.cabLampBlinkLeftMat) {
      this.cabLampBlinkLeftMat.emissiveIntensity = blinkLeftOn ? 1.9 : 0.08;
    }
    if (this.cabLampBlinkRightMat) {
      this.cabLampBlinkRightMat.emissiveIntensity = blinkRightOn ? 1.9 : 0.08;
    }
    if (this.cabLampSandMat) {
      const sandOrSlip = Boolean(state.sandingActive) || Boolean(state.wheelSlipActive);
      this.cabLampSandMat.color.setHex(state.wheelSlipActive ? 0xfde047 : 0xf59e0b);
      this.cabLampSandMat.emissive.setHex(state.wheelSlipActive ? 0xfde047 : 0xf59e0b);
      this.cabLampSandMat.emissiveIntensity = sandOrSlip ? 1.85 : 0.08;
    }
    if (this.cabLampSwitchMat) {
      this.cabLampSwitchMat.emissiveIntensity = state.switchAhead ? 1.55 : 0.1;
    }
    if (this.cabLampBrakeMat) {
      const magOrBrk =
        Boolean(state.braking) ||
        state.magneticBrakeActive ||
        Boolean(state.emergencyBrake) ||
        state.controller < -0.05;
      if (magOrBrk) {
        this.cabLampBrakeMat.color.setHex(0xef4444);
        this.cabLampBrakeMat.emissive.setHex(0xef4444);
        this.cabLampBrakeMat.emissiveIntensity = state.magneticBrakeActive ? 2.1 : 1.5;
      } else if (state.cruiseActive) {
        this.cabLampBrakeMat.color.setHex(0x38bdf8);
        this.cabLampBrakeMat.emissive.setHex(0x38bdf8);
        this.cabLampBrakeMat.emissiveIntensity = 1.45;
      } else {
        this.cabLampBrakeMat.color.setHex(0xef4444);
        this.cabLampBrakeMat.emissive.setHex(0xef4444);
        this.cabLampBrakeMat.emissiveIntensity = 0.08;
      }
    }

    if (isCabView && state.nextStopName !== undefined) {
      this.drawCabInfoPanel(state.nextStopName);
    }

    // Strict performance guard: skip 100% outside cab view and throttle to max ~4.5 Hz
    // (force immediate sync when effective speed limit or overspeed status changes).
    const now = performance.now();
    const roundSpd =
      state.displayKmh !== undefined ? state.displayKmh : Math.round(Math.abs(state.speedKmh));
    const roundLim = Math.round(state.speedLimitKmh);
    const absSpd = Math.abs(state.speedKmh);
    const isOver = Boolean(state.overspeed) || absSpd > state.speedLimitKmh + 1.0;
    const effectiveForce =
      force || (isCabView && (roundLim !== this.lastDrawnLimitKmh || isOver !== this.lastDrawnOverspeed));
    if (!isCabDisplayIntervalDue(this.cabDashThrottle, now, isCabView, effectiveForce)) return false;

    const ctrlPct = Math.round(state.controller * 100);
    const lineNum = state.lineNumber ?? this.activeLineNumber;
    const stopTxt = state.nextStopName ?? '';
    const devTxt = state.formattedDeviation ?? '00:00';
    const swLabel = state.switchDirectionLabel ?? '';
    const swDist = state.switchDistanceMeters != null ? Math.round(state.switchDistanceMeters) : -1;
    const sigAspect = state.upcomingSignal?.aspect ?? '';
    const sigDist = state.upcomingSignal ? Math.round(state.upcomingSignal.distanceMeters) : -1;
    const cruiseTxt = state.cruiseActive ? Math.round(state.cruiseTargetKmh ?? roundSpd) : -1;
    const wiperTxt = state.wiperModeLabel ?? '';
    const signature = `${this.cabStyle}|${roundSpd}|${roundLim}|${isOver ? 1 : 0}|${state.doorPhase}|${ctrlPct}|${state.magneticBrakeActive ? 1 : 0}|${state.wheelSlipActive ? 1 : 0}|${state.sandingActive ? 1 : 0}|${blinkLeftOn ? 1 : 0}${blinkRightOn ? 1 : 0}|${lineNum}|${stopTxt}|${devTxt}|${swLabel}|${swDist}|${sigAspect}|${sigDist}|${cruiseTxt}|${wiperTxt}`;
    if (!commitCabDisplaySignature(this.cabDashThrottle, now, signature, effectiveForce)) return false;
    this.lastDrawnLimitKmh = roundLim;
    this.lastDrawnOverspeed = isOver;

    const ctx = this.cabDashCtx;
    const isRetro = this.cabStyle === 'retro';
    const isModern = this.cabStyle === 'modern';
    const W = 512;
    const H = 256;

    ctx.fillStyle = isRetro ? '#1a1816' : isModern ? '#0a1426' : '#050912';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = isRetro ? '#b45309' : isModern ? '#0284c7' : '#0ea5e9';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);

    // Top DPO header bar: Line number | Next stop | Schedule deviation
    ctx.fillStyle = isRetro ? '#292524' : '#0f172a';
    ctx.fillRect(4, 4, W - 8, 42);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`L${lineNum}`, 14, 25);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(stopTxt ? stopTxt : 'DPO Ostrava', 76, 25, 290);

    const devSec = state.scheduleDeviationSec ?? 0;
    ctx.fillStyle = devSec > 60 ? '#f87171' : devSec < -45 ? '#38bdf8' : '#4ade80';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(devTxt, W - 14, 25);

    // Left: Speedometer gauge (analog look for T3, arc digital for Vario/Stadler)
    const dialX = 96;
    const dialY = 148;
    const dialR = 72;
    const startA = Math.PI * 0.75;
    const sweepA = Math.PI * 1.5;

    if (isRetro) {
      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR + 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#78716c';
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR, startA, startA + sweepA);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 11;
      ctx.stroke();
    }

    const excess = absSpd - state.speedLimitKmh;
    const overColor = excess > 5 ? '#ef4444' : '#f97316';
    const overBadgeFill = excess > 5 ? '#dc2626' : '#ea580c';
    const frac = Math.max(0, Math.min(1, absSpd / 80));
    if (!isRetro) {
      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR, startA, startA + sweepA * frac);
      ctx.strokeStyle = isOver ? overColor : isModern ? '#38bdf8' : '#2dd4bf';
      ctx.lineWidth = 11;
      ctx.stroke();
    }

    const needleA = startA + sweepA * frac;
    ctx.beginPath();
    ctx.moveTo(dialX, dialY);
    ctx.lineTo(dialX + Math.cos(needleA) * (dialR - 10), dialY + Math.sin(needleA) * (dialR - 10));
    ctx.strokeStyle = isRetro ? '#dc2626' : '#f97316';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = isOver ? overColor : isRetro ? '#1c1917' : '#f8fafc';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(roundSpd), dialX, dialY + 2);
    ctx.fillStyle = isRetro ? '#57534e' : '#94a3b8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(state.speedKmh < -0.5 ? 'COUV km/h' : 'km/h', dialX, dialY + 34);

    // Center: Speed limit sign, Door status, Controller / Cruise, Switch direction, Status chips
    ctx.beginPath();
    ctx.arc(224, 86, 26, 0, Math.PI * 2);
    ctx.fillStyle = isOver ? overBadgeFill : '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();
    ctx.fillStyle = isOver ? '#ffffff' : '#0f172a';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(String(roundLim), 224, 87);

    // Door indicator pill
    const doorsClosed = state.doorPhase === 'closed';
    ctx.fillStyle = doorsClosed
      ? '#16a34a'
      : state.doorPhase === 'closing'
        ? '#f59e0b'
        : '#ef4444';
    ctx.fillRect(262, 66, 98, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(
      doorsClosed ? 'DVEŘE OK' : state.doorPhase === 'closing' ? 'ZAVÍRÁNÍ' : 'OTEVŘENO',
      311,
      85
    );

    // Switch direction pill
    ctx.fillStyle = state.switchAhead ? '#0369a1' : '#1e293b';
    ctx.fillRect(190, 118, 170, 34);
    ctx.fillStyle = state.switchAhead ? '#f0f9ff' : '#94a3b8';
    ctx.font = 'bold 15px system-ui, sans-serif';
    const swText = swLabel
      ? `VÝHYBKA: ${swLabel}${swDist >= 0 ? ` ${swDist}m` : ''}`
      : state.switchAhead
        ? `VÝHYBKA${swDist >= 0 ? ` ${swDist}m` : ''}`
        : 'VÝHYBKA: —';
    ctx.fillText(swText, 275, 135, 160);

    // Controller / Cruise readout
    ctx.fillStyle = state.magneticBrakeActive
      ? '#ef4444'
      : state.cruiseActive
        ? '#38bdf8'
        : ctrlPct > 0
          ? '#2dd4bf'
          : ctrlPct < 0
            ? '#fbbf24'
            : '#cbd5e1';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const ctrlLine = state.magneticBrakeActive
      ? 'MAG. BRZDA'
      : state.cruiseActive && state.cruiseTargetKmh != null
        ? `TEMP ${Math.round(state.cruiseTargetKmh)} km/h`
        : `ŘADIČ ${ctrlPct >= 0 ? '+' : ''}${ctrlPct}%`;
    ctx.fillText(ctrlLine, 190, 176, 172);

    // Bottom status row: slip/sand/slippery + wiper label + blinkers
    if (state.wheelSlipActive) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(190, 198, 72, 24);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SKLUZ', 226, 210);
    } else if (state.sandingActive) {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText('PÍSEK', 190, 210);
    } else if (state.slipperyRails) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('KLUZKO', 190, 210);
    } else if (wiperTxt) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(`STĚR: ${wiperTxt}`, 190, 210, 108);
    }

    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = blinkLeftOn ? '#4ade80' : '#1e293b';
    ctx.fillText('◀', 302, 224);
    ctx.fillStyle = blinkRightOn ? '#4ade80' : '#1e293b';
    ctx.fillText('▶', 342, 224);

    // Right: Upcoming tram signal ("čočky") box
    ctx.fillStyle = '#0b1220';
    ctx.fillRect(374, 58, 126, 182);
    ctx.strokeStyle = state.upcomingSignal?.aspect === 'stop' ? '#ef4444' : '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(374, 58, 126, 182);

    const dots = state.upcomingSignal ? getCockyDots(state.upcomingSignal.aspect) : null;
    const drawDot = (x: number, y: number, on: boolean): void => {
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fillStyle = on ? '#fef08a' : '#1e293b';
      ctx.fill();
    };
    drawDot(401, 102, Boolean(dots?.topLeft));
    drawDot(437, 102, Boolean(dots?.topCenter));
    drawDot(473, 102, Boolean(dots?.topRight));
    drawDot(437, 152, Boolean(dots?.bottomCenter));

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.upcomingSignal ? `${Math.round(state.upcomingSignal.distanceMeters)} m` : 'TRAŤ',
      437,
      208
    );

    this.cabDashTexture.needsUpdate = true;
    return true;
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
      this.headlightMat.emissiveIntensity = 0.1;
      this.spotLight.intensity = 0;
      this.beamMat.opacity = 0;
    } else if (mode === 'low') {
      this.headlightMat.emissiveIntensity = 1.8 + n * 1.1;
      this.spotLight.intensity = 58 * (0.2 + n * 1.0);
      this.spotLight.distance = 88;
      this.spotLight.angle = Math.PI * 0.24;
      this.spotTarget.position.set(0, 0.12, 34);
      this.beamMat.opacity = 0.02 + n * 0.055;
    } else {
      this.headlightMat.emissiveIntensity = 2.3 + n * 1.1;
      this.spotLight.intensity = 135 * (0.35 + n * 1.05);
      this.spotLight.distance = 155;
      this.spotLight.angle = Math.PI * 0.28;
      this.spotTarget.position.set(0, 0.35, 64);
      this.beamMat.opacity = 0.03 + n * 0.075;
    }

    this.contactShadowMat.opacity = this.contactShadowBaseOpacity * (1 - 0.42 * n);

    for (const cone of this.beamCones) {
      cone.visible = mode !== 'off' && n > 0.1;
    }

    this.buseMat.emissiveIntensity = 1.2 + n * 0.9;
    this.interiorGlowMat.emissiveIntensity = n * 0.65;
    this.interiorCeilingMat.emissiveIntensity = 0.08 + n * 0.2;
    this.interiorCeilingLightMat.emissiveIntensity = 0.25 + n * 1.55;
    if (this.cabBacklightMat) {
      const backlight = computeCabBacklightFactor(n);
      this.cabBacklightMat.emissiveIntensity = backlight * 0.85;
    }
    this.interior.setNightFactor(n);
    for (const l of this.interiorLights) {
      l.intensity = 0.65 + n * 5.2;
    }
  }

  setLegacySandDustVisible(enabled: boolean): void {
    this.legacySandDustEnabled = enabled;
    if (!enabled) {
      this.sandDustPoints.visible = false;
      this.sandDustMat.opacity = 0;
    }
  }

  applyFreePose(
    front: { x: number; z: number; heading: number; roll: number; pitch: number },
    rear: { x: number; z: number; heading: number; roll: number; pitch: number }
  ): void {
    this.freePoseActive = true;
    this.frontSection.rotation.order = 'YXZ';
    this.rearSection.rotation.order = 'YXZ';
    this.frontSection.position.set(front.x, 0, front.z);
    this.frontSection.rotation.set(front.pitch, front.heading, front.roll);

    this.rearSection.position.set(rear.x, 0, rear.z);
    this.rearSection.rotation.set(rear.pitch, rear.heading, rear.roll);

    const fConnX = front.x - Math.sin(front.heading) * 5.35;
    const fConnZ = front.z - Math.cos(front.heading) * 5.35;
    const rConnX = rear.x + Math.sin(rear.heading) * 5.35;
    const rConnZ = rear.z + Math.cos(rear.heading) * 5.35;
    this.updateJointBridge(fConnX, fConnZ, rConnX, rConnZ, front.heading, rear.heading);
  }

  private updateJointBridge(
    fConnX: number,
    fConnZ: number,
    rConnX: number,
    rConnZ: number,
    frontHeading: number,
    rearHeading: number
  ): void {
    const dx = fConnX - rConnX;
    const dz = fConnZ - rConnZ;
    const chordLen = Math.hypot(dx, dz);
    this.jointSection.position.set((fConnX + rConnX) * 0.5, 0, (fConnZ + rConnZ) * 0.5);
    if (chordLen > 0.05) {
      this.jointSection.rotation.y = Math.atan2(dx, dz);
    } else {
      let dH = frontHeading - rearHeading;
      while (dH > Math.PI) dH -= Math.PI * 2;
      while (dH <= -Math.PI) dH += Math.PI * 2;
      this.jointSection.rotation.y = rearHeading + dH * 0.5;
    }
    const stretchZ = Math.max(0.74, Math.min(0.96, (chordLen - 0.04) / 1.56));
    this.bellowsGroup.scale.set(1, 1, stretchZ);
  }

  clearFreePose(): void {
    this.freePoseActive = false;
    this.frontSection.rotation.set(0, this.frontSection.rotation.y, 0);
    this.rearSection.rotation.set(0, this.rearSection.rotation.y, 0);
  }

  setDerailmentOffset(lateralMeters: number, yawOffsetRad: number): void {
    this.derailLateralOffset = lateralMeters;
    this.derailYawOffset = yawOffsetRad;
  }

  updateFromPose(pose: ArticulatedPose): void {
    if (this.freePoseActive) return;
    const fh = pose.frontSection.heading;
    const rx = Math.cos(fh) * this.derailLateralOffset;
    const rz = -Math.sin(fh) * this.derailLateralOffset;
    this.frontSection.position.set(pose.frontSection.x + rx, 0, pose.frontSection.z + rz);
    this.frontSection.rotation.y = fh + this.derailYawOffset;
    this.frontSection.rotation.z = this.derailLateralOffset * 0.14;

    this.rearSection.position.set(pose.rearSection.x, 0, pose.rearSection.z);
    this.rearSection.rotation.y = pose.rearSection.heading;

    const fConnX = pose.frontSection.x + rx - Math.sin(fh + this.derailYawOffset) * 5.35;
    const fConnZ = pose.frontSection.z + rz - Math.cos(fh + this.derailYawOffset) * 5.35;
    const rConnX = pose.rearSection.x + Math.sin(pose.rearSection.heading) * 5.35;
    const rConnZ = pose.rearSection.z + Math.cos(pose.rearSection.heading) * 5.35;
    this.updateJointBridge(
      fConnX,
      fConnZ,
      rConnX,
      rConnZ,
      fh + this.derailYawOffset,
      pose.rearSection.heading
    );
  }

  setCabViewVisibility(isCabView: boolean): void {
    this.frontWindshield.visible = true;
    this.frontGlassMat.opacity = isCabView ? 0.11 : 0.62;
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

    if (doorPhase === 'closing') {
      const blinkOn = Math.floor(this.doorBlinkTimer * 6) % 2 === 0;
      this.doorSignalLedMat.color.setHex(0xf59e0b);
      this.doorSignalLedMat.emissive.setHex(0xf59e0b);
      this.doorSignalLedMat.emissiveIntensity = blinkOn ? 1.8 : 0.15;
    } else if (doorPhase === 'open' || this.doorOpenProgress > 0.02) {
      this.doorSignalLedMat.color.setHex(0xfef9c3);
      this.doorSignalLedMat.emissive.setHex(0xfef3c7);
      this.doorSignalLedMat.emissiveIntensity = 1.1;
    } else {
      this.doorSignalLedMat.color.setHex(0x1e293b);
      this.doorSignalLedMat.emissive.setHex(0x000000);
      this.doorSignalLedMat.emissiveIntensity = 0;
    }

    const p = this.doorOpenProgress;
    const smooth = p * p * (3 - 2 * p);
    const plugOut = Math.min(1, smooth * 3.0) * 0.055;
    const slideZ = smooth * 0.58;

    for (const batch of this.doorBatches) {
      for (const leaf of batch.leaves) {
        this.doorDummy.position.set(
          leaf.baseX + leaf.side * plugOut,
          1.55,
          leaf.baseZ + leaf.leafDir * slideZ
        );
        this.doorDummy.updateMatrix();
        batch.frameInst.setMatrixAt(leaf.instIndex, this.doorDummy.matrix);
        batch.glassInst.setMatrixAt(leaf.instIndex, this.doorDummy.matrix);
      }
      batch.frameInst.instanceMatrix.needsUpdate = true;
      batch.glassInst.instanceMatrix.needsUpdate = true;
    }
  }

  setDoorsOpen(open: boolean): void {
    this.updateDoors(0, open ? 'open' : 'closed', true);
  }

  updateCrisisEffects(
    dt: number,
    sandingActive: boolean,
    blinkerState: 'none' | 'left' | 'right' | 'hazard',
    blinkerPhaseOn: boolean
  ): void {
    const leftOn = blinkerPhaseOn && (blinkerState === 'left' || blinkerState === 'hazard');
    const rightOn = blinkerPhaseOn && (blinkerState === 'right' || blinkerState === 'hazard');
    this.leftBlinkerMat.emissiveIntensity = leftOn ? 3.2 : 0;
    this.leftBlinkerMat.color.setHex(leftOn ? 0xfbbf24 : 0x451a03);
    this.rightBlinkerMat.emissiveIntensity = rightOn ? 3.2 : 0;
    this.rightBlinkerMat.color.setHex(rightOn ? 0xfbbf24 : 0x451a03);

    if (sandingActive && this.legacySandDustEnabled) {
      this.sandDustPoints.visible = true;
      this.sandDustPhase += Math.max(0.001, dt) * 18;
      this.sandDustMat.opacity = 0.72;
      for (let i = 0; i < 18; i++) {
        const i3 = i * 3;
        const side = i % 2 === 0 ? -0.72 : 0.72;
        const life = (this.sandDustPhase + i * 0.37) % 1;
        this.sandDustPos[i3] = side + Math.sin(i * 3.1 + life * 6) * 0.14;
        this.sandDustPos[i3 + 1] = 0.14 + life * 0.28;
        this.sandDustPos[i3 + 2] = 3.6 - life * 1.4;
      }
      this.sandDustGeom.attributes.position.needsUpdate = true;
    } else {
      this.sandDustMat.opacity = 0;
    }
  }

  setStandingPassengersHidden(_hidden: boolean): void {
    // Standing passengers remain visible inside the salon (slots sit outside the |x|<=0.45 aisle);
    // immediate walking proximity is handled via setOnFootProximity.
  }

  setOnFootProximity(section: InteriorSectionId | null, x = 0, z = 0): void {
    const next = section ? { section, x, z } : null;
    const prev = this.excludeNearSalonPoint;
    if (
      prev?.section === next?.section &&
      Math.abs((prev?.x ?? 0) - (next?.x ?? 0)) < 0.15 &&
      Math.abs((prev?.z ?? 0) - (next?.z ?? 0)) < 0.15
    ) {
      return;
    }
    this.excludeNearSalonPoint = next;
    this.updateInteriorOccupancy(this.lastPassengerCount, this.lastPassengerCapacity, true);
  }

  setInteriorWeather(isWinter: boolean): void {
    if (this.interiorIsWinter === isWinter) return;
    this.interiorIsWinter = isWinter;
    this.updateInteriorOccupancy(this.lastPassengerCount, this.lastPassengerCapacity, true);
  }

  private lastOccupancySignature = '';

  updateInteriorOccupancy(passengerCount: number, capacity: number, force = false): void {
    this.lastPassengerCount = passengerCount;
    this.lastPassengerCapacity = capacity;
    const visibleTotal = computeVisibleInteriorPassengerCount(
      passengerCount,
      capacity,
      this.interiorSlotList.length
    );
    const sig = `${visibleTotal}|${this.interiorIsWinter ? 1 : 0}|${this.excludeNearSalonPoint ? `${this.excludeNearSalonPoint.section}:${this.excludeNearSalonPoint.x.toFixed(1)}:${this.excludeNearSalonPoint.z.toFixed(1)}` : 'none'}`;
    if (!force && sig === this.lastOccupancySignature) return;
    this.lastOccupancySignature = sig;

    const split = splitVisibleSlotsBySection(
      this.interiorSlotList,
      visibleTotal,
      this.excludeNearSalonPoint
    );
    const rootPos = new THREE.Vector3();
    const rootQuat = new THREE.Quaternion();
    const rootScale = new THREE.Vector3();
    const rootEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const rootMat = new THREE.Matrix4();
    const partPos = new THREE.Vector3();
    const partQuat = new THREE.Quaternion();
    const partScale = new THREE.Vector3();
    const partEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const partMat = new THREE.Matrix4();
    const col = new THREE.Color();

    const setPart = (
      inst: THREE.InstancedMesh,
      index: number,
      lx: number,
      ly: number,
      lz: number,
      rx: number,
      ry: number,
      rz: number,
      sx: number,
      sy: number,
      sz: number,
      colorHex: number
    ): void => {
      partPos.set(lx, ly, lz);
      partEuler.set(rx, ry, rz, 'YXZ');
      partQuat.setFromEuler(partEuler);
      partScale.set(sx, sy, sz);
      partMat.compose(partPos, partQuat, partScale);
      partMat.premultiply(rootMat);
      inst.setMatrixAt(index, partMat);
      col.setHex(colorHex);
      inst.setColorAt(index, col);
    };

    const syncInst = (inst: THREE.InstancedMesh, c: number): void => {
      inst.count = c;
      inst.visible = c > 0;
      if (c > 0) {
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
    };

    for (const batch of this.interiorPassengerBatches) {
      const list = batch.section === 'front' ? split.front : split.rear;
      const count = Math.min(batch.maxCount, list.length);
      let shortCount = 0;
      let bobCount = 0;
      let beanieCount = 0;
      let standCount = 0;
      let seatCount = 0;

      for (let i = 0; i < count; i++) {
        const s = list[i];
        const hS = s.heightScale;
        const shS = s.shoulderScale;
        const hwS = s.headWidthScale;
        const hhS = s.headHeightScale;
        const armX = 0.22 * shS;
        const wearsBeanie = this.interiorIsWinter ? s.beanieRoll01 < 0.72 : s.hairStyle === 2 && s.beanieRoll01 < 0.45;

        if (s.seated) {
          // Seated posture: hips at seat top (y=1.09), thighs forward, shins down to floor (0.59)
          rootPos.set(s.x, 1.09, s.z - 0.02);
          rootEuler.set(0, s.yaw, 0, 'YXZ');
          rootQuat.setFromEuler(rootEuler);
          rootScale.set(hS, hS, hS);
          rootMat.compose(rootPos, rootQuat, rootScale);

          setPart(batch.torsoInst, i, 0, 0.27, 0, 0, 0, 0, shS, 1, 1, s.colorHex);
          setPart(batch.headInst, i, 0, 0.56, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.skinHex);
          setPart(batch.leftArmInst, i, -armX, 0.45, 0.02, -0.36, 0.08, 0.06, 1, 1, 1, s.colorHex);
          setPart(batch.rightArmInst, i, armX, 0.45, 0.02, -0.36, -0.08, -0.06, 1, 1, 1, s.colorHex);
          setPart(batch.seatLeftLegInst, seatCount, -0.095, 0.0, 0.02, 0, 0, 0, 1, 1, 1, s.pantsHex);
          setPart(batch.seatRightLegInst, seatCount, 0.095, 0.0, 0.02, 0, 0, 0, 1, 1, 1, s.pantsHex);
          seatCount++;

          if (wearsBeanie) {
            setPart(batch.hairBeanieInst, beanieCount++, 0, 0.56, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.beanieHex);
          } else if (s.hairStyle === 1) {
            setPart(batch.hairBobInst, bobCount++, 0, 0.56, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.hairHex);
          } else {
            setPart(batch.hairShortInst, shortCount++, 0, 0.56, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.hairHex);
          }
        } else {
          // Standing posture: identical proportions and heights to outdoor pedestrians
          rootPos.set(s.x, 0.59, s.z);
          rootEuler.set(0, s.yaw, 0, 'YXZ');
          rootQuat.setFromEuler(rootEuler);
          rootScale.set(hS, hS, hS);
          rootMat.compose(rootPos, rootQuat, rootScale);

          setPart(batch.torsoInst, i, 0, 1.15, 0, 0, 0, 0, shS, 1, 1, s.colorHex);
          setPart(batch.headInst, i, 0, 1.44, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.skinHex);
          setPart(batch.leftArmInst, i, -armX, 1.36, 0, -0.06, 0, 0.05, 1, 1, 1, s.colorHex);
          setPart(batch.rightArmInst, i, armX, 1.36, 0, -0.14, 0, -0.05, 1, 1, 1, s.colorHex);
          setPart(batch.standLeftLegInst, standCount, -0.095, 0.88, 0, 0, 0, 0, 1, 1, 1, s.pantsHex);
          setPart(batch.standRightLegInst, standCount, 0.095, 0.88, 0, 0, 0, 0, 1, 1, 1, s.pantsHex);
          standCount++;

          if (wearsBeanie) {
            setPart(batch.hairBeanieInst, beanieCount++, 0, 1.44, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.beanieHex);
          } else if (s.hairStyle === 1) {
            setPart(batch.hairBobInst, bobCount++, 0, 1.44, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.hairHex);
          } else {
            setPart(batch.hairShortInst, shortCount++, 0, 1.44, 0, 0, s.headYawOffset, 0, hwS, hhS, hwS, s.hairHex);
          }
        }

        batch.headFaceArray[i] = s.faceIndex;
      }

      syncInst(batch.torsoInst, count);
      syncInst(batch.headInst, count);
      if (count > 0) batch.headFaceAttr.needsUpdate = true;
      syncInst(batch.hairShortInst, shortCount);
      syncInst(batch.hairBobInst, bobCount);
      syncInst(batch.hairBeanieInst, beanieCount);
      syncInst(batch.leftArmInst, count);
      syncInst(batch.rightArmInst, count);
      syncInst(batch.standLeftLegInst, standCount);
      syncInst(batch.standRightLegInst, standCount);
      syncInst(batch.seatLeftLegInst, seatCount);
      syncInst(batch.seatRightLegInst, seatCount);
    }
  }

  setTramProfile(modelId: TramModelId): void {
    const profile = getTramDriveProfile(modelId);
    this.cabStyle = profile.cabStyle;
    this.interior.setCabStyle(profile.cabStyle);
    const { livery } = profile;
    this.bodyMat.color.setHex(livery.bodyHex);
    this.upperBodyMat.color.setHex(livery.upperHex);
    this.roofMat.color.setHex(livery.roofHex);
    this.maskMat.color.setHex(livery.maskHex);
    this.stripeMat.color.setHex(livery.stripeHex);
    for (const stripe of this.accentStripeMeshes) {
      stripe.visible = livery.showAccentStripe;
    }

    const tex = getTramLiveryTextures(modelId);
    this.sideLiveryMat.map = tex.sideMap;
    this.sideLiveryMat.needsUpdate = true;
    this.bellowsMat.map = tex.bellowsMap;
    this.bellowsMat.needsUpdate = true;
    if (tex.roofMap && this.roofMat.map !== tex.roofMap) {
      this.roofMat.map = tex.roofMap;
      this.roofMat.needsUpdate = true;
    }

    const useCoupler = modelId === 't3_pair';
    this.bellowsGroup.visible = !useCoupler;
    this.couplerGroup.visible = useCoupler;
  }
}
