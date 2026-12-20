import * as THREE from 'three';
import {
  AI_VEHICLE_SPECS,
  HERO_EXOTIC_AI_LIMIT,
  IZS_LIVERY_COLORS,
  selectCivilianVariantForCar,
  type AiCarState,
  type AiTramState,
  type Vec2,
  type VehicleModelSlot,
} from '../core/index.ts';
import { DPO_BUS_LIVERY } from '../world/traffic.ts';
import { Y_ROAD_MARKINGS, Y_SLEEPERS } from './surfaceLayers.ts';
import { getSharedTextureLibrary } from './textures.ts';
import {
  getCachedVehicleModelLibrary,
  type HeroVehicleAsset,
  type VehicleModelLibrary,
} from './vehicleModels.ts';
import { getAiVehicleTextures, getTramLiveryTextures } from './vehicleTextures.ts';

interface AiTramVisualEntry {
  readonly root: THREE.Group;
  readonly frontSection: THREE.Group;
  readonly rearSection: THREE.Group;
  readonly jointSection: THREE.Group;
  readonly brakeMat: THREE.MeshStandardMaterial;
  readonly tramHeadlightMat: THREE.MeshStandardMaterial;
  readonly isSolo: boolean;
}

const MAX_AI_CARS = 64;

function createAiBuseTexture(lineNumber: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 48;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 192, 48);
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`DPO ${lineNumber}`, 96, 25);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Instanced 3D AI traffic renderer: renders all AI cars, vans, and Ostrava DPO buses
 * in ~12 shared InstancedMesh draw calls total + distance culling at 180 m.
 */
export class AiTrafficVisualManager {
  readonly group = new THREE.Group();
  private readonly tramEntries = new Map<number, AiTramVisualEntry>();
  private readonly buseTexCache = new Map<string, THREE.CanvasTexture>();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly wheelMat: THREE.MeshStandardMaterial;
  private readonly cabinGlassMat: THREE.MeshPhysicalMaterial;
  private readonly headlightMat: THREE.MeshStandardMaterial;
  private readonly brakeInstMat: THREE.MeshStandardMaterial;
  private readonly carColorBodyMat: THREE.MeshPhysicalMaterial;
  private readonly vanColorBodyMat: THREE.MeshPhysicalMaterial;
  private readonly ambulanceMat: THREE.MeshPhysicalMaterial;
  private readonly policeMat: THREE.MeshPhysicalMaterial;
  private readonly dpoBlueMat: THREE.MeshPhysicalMaterial;
  private readonly dpoBusWhiteMat: THREE.MeshPhysicalMaterial;
  private readonly dpoBusStripeMat: THREE.MeshStandardMaterial;
  private readonly dpoBusBuseMat: THREE.MeshStandardMaterial;
  private readonly darkMaskMat: THREE.MeshStandardMaterial;
  private readonly roofMat: THREE.MeshStandardMaterial;

  // Instanced car/bus layers
  private readonly sedanBodyInst: THREE.InstancedMesh;
  private readonly sedanCabinInst: THREE.InstancedMesh;
  private readonly hatchBodyInst: THREE.InstancedMesh;
  private readonly vanBodyInst: THREE.InstancedMesh;
  private readonly vanGlassInst: THREE.InstancedMesh;
  private readonly ambulanceBodyInst: THREE.InstancedMesh;
  private readonly policeBodyInst: THREE.InstancedMesh;
  private readonly busLowerInst: THREE.InstancedMesh;
  private readonly busUpperInst: THREE.InstancedMesh;
  private readonly busStripeInst: THREE.InstancedMesh;
  private readonly busWindowInst: THREE.InstancedMesh;
  private readonly busBuseInst: THREE.InstancedMesh;
  private readonly wheelsInst: THREE.InstancedMesh;
  private readonly headlightsInst: THREE.InstancedMesh;
  private readonly brakelightsInst: THREE.InstancedMesh;
  private readonly blinkersInst: THREE.InstancedMesh;
  private readonly izsBeaconInst: THREE.InstancedMesh;
  private readonly carShadowInst: THREE.InstancedMesh;
  private readonly tramShadowInst: THREE.InstancedMesh;
  private readonly izsPointLight: THREE.PointLight;
  private readonly blinkerMat: THREE.MeshStandardMaterial;
  private readonly izsBeaconMat: THREE.MeshStandardMaterial;
  private readonly contactShadowMat: THREE.MeshBasicMaterial;
  private readonly contactShadowBaseOpacity: number;

  private readonly tramBodyGeom: THREE.BoxGeometry;
  private readonly tramWindowGeom: THREE.BoxGeometry;
  private readonly tramRoofGeom: THREE.BoxGeometry;
  private readonly tramBellowsGeom: THREE.BoxGeometry;
  private readonly tramBuseGeom: THREE.PlaneGeometry;
  private readonly lampGeom: THREE.BoxGeometry;

  private readonly dummy = new THREE.Object3D();
  private readonly partDummy = new THREE.Object3D();
  private readonly tmpColor = new THREE.Color();
  private readonly brakeColorOn = new THREE.Color(2.4, 0.25, 0.25);
  private readonly brakeColorDim = new THREE.Color(0x551111);
  private readonly vehicleModelSlots: readonly VehicleModelSlot[] = [
    'sedan',
    'hatchback',
    'van',
    'police',
    'ambulance',
  ];
  private readonly glbCountsScratch: Record<VehicleModelSlot, number> = {
    sedan: 0,
    hatchback: 0,
    van: 0,
    police: 0,
    ambulance: 0,
  };
  private readonly customCountsScratch: Record<string, number> = {};
  private readonly customSlotKeys: string[] = [];
  private readonly mirrorExcludedScratch: THREE.Object3D[] = [];

  private glbLib: VehicleModelLibrary | null = null;
  private readonly glbPaintMat: THREE.MeshPhysicalMaterial;
  private readonly glbTrimMat: THREE.MeshStandardMaterial;
  private glbSlots: Partial<
    Record<
      VehicleModelSlot,
      {
        paint: THREE.InstancedMesh;
        glass: THREE.InstancedMesh | null;
        trim: THREE.InstancedMesh | null;
      }
    >
  > = {};
  private customSlots: Record<
    string,
    {
      paint: THREE.InstancedMesh;
      glass: THREE.InstancedMesh | null;
      trim: THREE.InstancedMesh | null;
    }
  > = {};
  private heroAsset: HeroVehicleAsset | null = null;
  private heroEnabled = true;
  private readonly heroAiSlots: THREE.Group[] = [];
  private readonly heroAiSlotStatesScratch: {
    slot: number;
    visible: boolean;
    distanceMeters: number | null;
    x: number;
    z: number;
  }[] = [
    { slot: 0, visible: false, distanceMeters: null, x: 0, z: 0 },
    { slot: 1, visible: false, distanceMeters: null, x: 0, z: 0 },
  ];
  private heroAiSlotStateCount = 0;
  private heroDebugPose: { x: number; z: number; heading: number } | null = null;
  private readonly heroClonesGroup = new THREE.Group();
  private readonly heroClones: THREE.Object3D[] = [];

  constructor() {
    this.group.name = 'ai-traffic-visuals';

    const aiTex = getAiVehicleTextures();
    this.wheelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: aiTex.wheelSide,
      roughness: 0.72,
      metalness: 0.25,
    });
    this.cabinGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      roughness: 0.12,
      metalness: 0.3,
      clearcoat: 0.9,
      envMapIntensity: 1.35,
    });
    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 1.4,
    });
    this.brakeInstMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x660808,
      emissiveIntensity: 1.4,
    });
    this.carColorBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: aiTex.sedanSide,
      roughness: 0.34,
      metalness: 0.28,
      clearcoat: 0.7,
      envMapIntensity: 1.15,
    });
    this.vanColorBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: aiTex.vanSide,
      roughness: 0.42,
      metalness: 0.18,
      clearcoat: 0.55,
      envMapIntensity: 1.05,
    });
    this.ambulanceMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: aiTex.ambulanceSide,
      roughness: 0.32,
      metalness: 0.18,
      clearcoat: 0.72,
    });
    this.policeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: aiTex.policeSide,
      roughness: 0.3,
      metalness: 0.32,
      clearcoat: 0.75,
    });
    this.dpoBlueMat = new THREE.MeshPhysicalMaterial({
      color: DPO_BUS_LIVERY.lowerBlueHex,
      roughness: 0.32,
      metalness: 0.22,
      clearcoat: 0.7,
    });
    this.dpoBusWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: aiTex.busSide,
      roughness: 0.34,
      metalness: 0.14,
      clearcoat: 0.65,
    });
    this.dpoBusStripeMat = new THREE.MeshStandardMaterial({
      color: DPO_BUS_LIVERY.stripeYellowHex,
      roughness: 0.4,
    });
    this.dpoBusBuseMat = new THREE.MeshStandardMaterial({
      color: DPO_BUS_LIVERY.buseAmberHex,
      emissive: DPO_BUS_LIVERY.buseAmberHex,
      emissiveIntensity: 1.35,
    });
    this.darkMaskMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.35,
    });
    this.roofMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.55,
    });

    const sedanBodyGeom = new THREE.BoxGeometry(
      AI_VEHICLE_SPECS.sedan.width,
      AI_VEHICLE_SPECS.sedan.height,
      AI_VEHICLE_SPECS.sedan.length
    );
    const hatchBodyGeom = new THREE.BoxGeometry(
      AI_VEHICLE_SPECS.hatchback.width,
      AI_VEHICLE_SPECS.hatchback.height,
      AI_VEHICLE_SPECS.hatchback.length
    );
    // Tapered aerodynamic cabin profile (sloped windshield & rear glass)
    const sedanCabinGeom = new THREE.CylinderGeometry(1.16, 1.44, 0.56, 4);
    sedanCabinGeom.rotateY(Math.PI * 0.25);
    sedanCabinGeom.scale(0.86, 1.0, 1.36);

    const vanBodyGeom = new THREE.BoxGeometry(
      AI_VEHICLE_SPECS.van.width,
      AI_VEHICLE_SPECS.van.height,
      AI_VEHICLE_SPECS.van.length
    );
    const vanGlassGeom = new THREE.BoxGeometry(AI_VEHICLE_SPECS.van.width - 0.16, 0.72, 0.14);
    vanGlassGeom.rotateX(-0.22);

    const busSpec = AI_VEHICLE_SPECS.bus;
    const busLowerGeom = new THREE.BoxGeometry(busSpec.width, 1.05, busSpec.length);
    const busUpperGeom = new THREE.BoxGeometry(
      busSpec.width - 0.02,
      1.45,
      busSpec.length - 0.04
    );
    const busStripeGeom = new THREE.BoxGeometry(busSpec.width + 0.03, 0.14, busSpec.length - 0.06);
    const busWindowGeom = new THREE.BoxGeometry(busSpec.width + 0.02, 0.92, busSpec.length - 0.36);
    const busBuseGeom = new THREE.BoxGeometry(1.35, 0.24, 0.06);

    const wheelGeom = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8);
    wheelGeom.rotateZ(Math.PI / 2);
    this.lampGeom = new THREE.BoxGeometry(0.24, 0.14, 0.06);

    const makeInst = (
      geom: THREE.BufferGeometry,
      mat: THREE.Material,
      maxCount: number,
      castShadow: boolean,
      name: string
    ): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(geom, mat, maxCount);
      m.castShadow = castShadow;
      m.frustumCulled = false;
      m.count = 0;
      m.name = name;
      this.group.add(m);
      return m;
    };

    this.sedanBodyInst = makeInst(sedanBodyGeom, this.carColorBodyMat, MAX_AI_CARS, true, 'ai-sedan-bodies');
    this.hatchBodyInst = makeInst(hatchBodyGeom, this.carColorBodyMat, MAX_AI_CARS, true, 'ai-hatch-bodies');
    this.sedanCabinInst = makeInst(sedanCabinGeom, this.cabinGlassMat, MAX_AI_CARS, true, 'ai-sedan-cabins');
    this.vanBodyInst = makeInst(vanBodyGeom, this.vanColorBodyMat, MAX_AI_CARS, true, 'ai-van-bodies');
    this.vanGlassInst = makeInst(vanGlassGeom, this.cabinGlassMat, MAX_AI_CARS, true, 'ai-van-glass');
    this.ambulanceBodyInst = makeInst(vanBodyGeom, this.ambulanceMat, 6, true, 'ai-izs-ambulances');
    this.policeBodyInst = makeInst(sedanBodyGeom, this.policeMat, 6, true, 'ai-izs-police');
    this.busLowerInst = makeInst(busLowerGeom, this.dpoBlueMat, 24, true, 'ai-bus-lower');
    this.busUpperInst = makeInst(busUpperGeom, this.dpoBusWhiteMat, 24, true, 'ai-bus-upper');
    this.busStripeInst = makeInst(busStripeGeom, this.dpoBusStripeMat, 24, false, 'ai-bus-stripes');
    this.busWindowInst = makeInst(busWindowGeom, this.cabinGlassMat, 24, false, 'ai-bus-windows');
    this.busBuseInst = makeInst(busBuseGeom, this.dpoBusBuseMat, 24, false, 'ai-bus-buse');
    this.wheelsInst = makeInst(wheelGeom, this.wheelMat, MAX_AI_CARS * 4, false, 'ai-car-wheels');
    this.headlightsInst = makeInst(this.lampGeom, this.headlightMat, MAX_AI_CARS * 2, false, 'ai-car-headlights');
    this.brakelightsInst = makeInst(this.lampGeom, this.brakeInstMat, MAX_AI_CARS * 2, false, 'ai-car-brakelights');

    this.blinkerMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
    });
    this.izsBeaconMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 3.1,
    });
    const beaconGeom = new THREE.BoxGeometry(0.46, 0.16, 0.24);
    this.blinkersInst = makeInst(this.lampGeom, this.blinkerMat, MAX_AI_CARS * 2, false, 'ai-car-blinkers');
    this.izsBeaconInst = makeInst(beaconGeom, this.izsBeaconMat, 8, false, 'ai-izs-beacons');

    const contactShadowTex = getSharedTextureLibrary().contactShadow;
    this.contactShadowBaseOpacity = contactShadowTex ? 0.65 : 0.28;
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
    const shadowUnitGeom = new THREE.PlaneGeometry(1, 1);
    shadowUnitGeom.rotateX(-Math.PI * 0.5);
    this.carShadowInst = makeInst(
      shadowUnitGeom,
      this.contactShadowMat,
      MAX_AI_CARS,
      false,
      'ai-car-shadows'
    );
    this.carShadowInst.renderOrder = 1;
    this.tramShadowInst = makeInst(
      shadowUnitGeom,
      this.contactShadowMat,
      48,
      false,
      'ai-tram-shadows'
    );
    this.tramShadowInst.renderOrder = 1;

    this.izsPointLight = new THREE.PointLight(0x3b82f6, 0, 26, 1.6);
    this.group.add(this.izsPointLight);

    this.tramBodyGeom = new THREE.BoxGeometry(2.44, 2.5, 10.7);
    this.tramWindowGeom = new THREE.BoxGeometry(2.47, 1.05, 10.5);
    this.tramRoofGeom = new THREE.BoxGeometry(2.3, 0.18, 10.5);
    this.tramBellowsGeom = new THREE.BoxGeometry(2.12, 2.4, 1.8);
    this.tramBuseGeom = new THREE.PlaneGeometry(1.15, 0.24);

    this.glbPaintMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.2,
      clearcoat: 0.78,
      envMapIntensity: 1.25,
    });
    this.glbTrimMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.16,
    });

    this.materials.push(
      this.wheelMat,
      this.cabinGlassMat,
      this.headlightMat,
      this.brakeInstMat,
      this.carColorBodyMat,
      this.vanColorBodyMat,
      this.ambulanceMat,
      this.policeMat,
      this.dpoBlueMat,
      this.dpoBusWhiteMat,
      this.glbPaintMat,
      this.glbTrimMat,
      this.dpoBusStripeMat,
      this.dpoBusBuseMat,
      this.darkMaskMat,
      this.roofMat,
      this.blinkerMat,
      this.izsBeaconMat,
      this.contactShadowMat
    );
    this.geometries.push(
      beaconGeom,
      shadowUnitGeom,
      sedanBodyGeom,
      hatchBodyGeom,
      sedanCabinGeom,
      vanBodyGeom,
      vanGlassGeom,
      busLowerGeom,
      busUpperGeom,
      busStripeGeom,
      busWindowGeom,
      busBuseGeom,
      wheelGeom,
      this.lampGeom,
      this.tramBodyGeom,
      this.tramWindowGeom,
      this.tramRoofGeom,
      this.tramBellowsGeom,
      this.tramBuseGeom
    );

    const cachedGlb = getCachedVehicleModelLibrary();
    if (cachedGlb) {
      this.applyVehicleModelLibrary(cachedGlb);
    }
  }

  applyVehicleModelLibrary(lib: VehicleModelLibrary): void {
    if (this.glbLib === lib) return;
    this.glbLib = lib;
    if (lib.trimTexture) {
      this.glbTrimMat.map = lib.trimTexture;
      this.glbTrimMat.needsUpdate = true;
    }

    const slotSpecs: readonly { slot: VehicleModelSlot; maxCount: number }[] = [
      { slot: 'sedan', maxCount: MAX_AI_CARS },
      { slot: 'hatchback', maxCount: MAX_AI_CARS },
      { slot: 'van', maxCount: MAX_AI_CARS },
      { slot: 'police', maxCount: 6 },
      { slot: 'ambulance', maxCount: 6 },
    ];

    for (const { slot, maxCount } of slotSpecs) {
      if (this.glbSlots[slot]) continue;
      const model = lib.slots[slot];
      const makeLayer = (
        geom: THREE.BufferGeometry | null,
        mat: THREE.Material,
        castShadow: boolean,
        suffix: string
      ): THREE.InstancedMesh | null => {
        if (!geom) return null;
        const m = new THREE.InstancedMesh(geom, mat, maxCount);
        m.castShadow = castShadow;
        m.frustumCulled = false;
        m.count = 0;
        m.name = `ai-glb-${slot}-${suffix}`;
        this.group.add(m);
        return m;
      };

      const paint = makeLayer(model.paintGeom, this.glbPaintMat, true, 'paint');
      if (!paint) continue;
      this.glbSlots[slot] = {
        paint,
        glass: makeLayer(model.glassGeom, this.cabinGlassMat, false, 'glass'),
        trim: makeLayer(model.trimGeom, this.glbTrimMat, true, 'trim'),
      };
    }

    // Create InstancedMesh pools for custom passenger car pack variants
    // preserving each variant's original body/wheel textures with subtle PBR clearcoat.
    for (const variantName of lib.availableCivilianVariants) {
      if (this.customSlots[variantName]) continue;
      const model = lib.customVariants[variantName];
      if (!model) continue;

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: model.bodyTexture ?? null,
        roughness: 0.28,
        metalness: 0.22,
        clearcoat: 0.55,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.15,
      });
      this.materials.push(bodyMat);

      const trimMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: model.trimTexture ?? null,
        roughness: 0.72,
        metalness: 0.15,
        envMapIntensity: 0.65,
      });
      this.materials.push(trimMat);

      const makeCustomLayer = (
        geom: THREE.BufferGeometry | null,
        mat: THREE.Material,
        castShadow: boolean,
        suffix: string
      ): THREE.InstancedMesh | null => {
        if (!geom) return null;
        const m = new THREE.InstancedMesh(geom, mat, MAX_AI_CARS);
        m.castShadow = castShadow;
        m.receiveShadow = true;
        m.frustumCulled = false;
        m.count = 0;
        m.name = `ai-custom-${variantName}-${suffix}`;
        this.group.add(m);
        return m;
      };

      const paint = makeCustomLayer(model.paintGeom, bodyMat, true, 'paint');
      if (!paint) continue;
      this.customSlots[variantName] = {
        paint,
        glass: makeCustomLayer(model.glassGeom, this.cabinGlassMat, false, 'glass'),
        trim: makeCustomLayer(model.trimGeom, trimMat, true, 'trim'),
      };
      if (!this.customSlotKeys.includes(variantName)) {
        this.customSlotKeys.push(variantName);
      }
      this.customCountsScratch[variantName] = 0;
    }
  }

  setHeroVehicleAsset(asset: HeroVehicleAsset | null): void {
    if (this.heroAsset === asset) return;
    for (const slotObj of this.heroAiSlots) {
      if (slotObj.parent === this.group) {
        this.group.remove(slotObj);
      }
    }
    this.heroAiSlots.length = 0;
    this.heroAiSlotStateCount = 0;
    this.heroAsset = asset;
    if (asset) {
      asset.group.visible = false;
      for (let i = 0; i < HERO_EXOTIC_AI_LIMIT; i++) {
        // Shallow clone shares geometry and material buffers with the loaded heroAsset
        const slotGroup = asset.group.clone(true);
        slotGroup.name = `hero-exotic-ai-slot-${i}`;
        slotGroup.visible = false;
        slotGroup.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = false;
          }
        });
        this.heroAiSlots.push(slotGroup);
        this.group.add(slotGroup);
      }
    }
  }

  setHeroEnabled(enabled: boolean): void {
    this.heroEnabled = enabled;
    if (!enabled) {
      for (const slotObj of this.heroAiSlots) {
        slotObj.visible = false;
      }
      this.heroAiSlotStateCount = 0;
    }
  }

  getHeroObject(): THREE.Object3D | null {
    if (this.heroAiSlots.length > 0) return this.heroAiSlots[0];
    return this.heroAsset ? this.heroAsset.group : null;
  }

  getHeroMirrorExcludedObjects(): readonly THREE.Object3D[] {
    const out = this.mirrorExcludedScratch;
    out.length = 0;
    for (let i = 0; i < this.heroAiSlots.length; i++) {
      out.push(this.heroAiSlots[i]);
    }
    if (this.heroClones.length > 0) out.push(this.heroClonesGroup);
    return out;
  }

  spawnHeroClones(
    originX: number,
    originZ: number,
    heading: number,
    lateralBaseOffset: number,
    count: number
  ): number {
    if (!this.heroAsset || !this.heroEnabled || count <= 0) {
      return 0;
    }
    if (this.heroClonesGroup.parent !== this.group) {
      this.heroClonesGroup.name = 'debug-porsche-clones';
      this.group.add(this.heroClonesGroup);
    }

    const fwdX = Math.sin(heading);
    const fwdZ = Math.cos(heading);
    const rightX = -Math.cos(heading);
    const rightZ = Math.sin(heading);
    const COLS = 3;
    const COL_SPACING = 3.2;
    const ROW_SPACING = 5.5;
    const startIndex = this.heroClones.length;

    let added = 0;
    for (let i = 0; i < count; i++) {
      const slot = startIndex + i;
      const col = slot % COLS;
      const row = Math.floor(slot / COLS);
      const forwardDist = 12 + row * ROW_SPACING;
      const lateralDist = lateralBaseOffset + col * COL_SPACING;

      // Shallow clone shares geometry and material buffers with the loaded heroAsset
      const clone = this.heroAsset.group.clone(true);
      clone.visible = true;
      clone.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = false;
        }
      });
      clone.position.set(
        originX + fwdX * forwardDist + rightX * lateralDist,
        0,
        originZ + fwdZ * forwardDist + rightZ * lateralDist
      );
      clone.rotation.set(0, heading, 0);
      this.heroClonesGroup.add(clone);
      this.heroClones.push(clone);
      added++;
    }
    return added;
  }

  clearHeroClones(): number {
    const removed = this.heroClones.length;
    for (const clone of this.heroClones) {
      // Never dispose shared geometry/materials belonging to heroAsset or affect the 2 AI hero cars
      clone.removeFromParent();
    }
    this.heroClones.length = 0;
    return removed;
  }

  getHeroCloneCount(): number {
    return this.heroClones.length;
  }

  parkHeroAt(x: number, z: number, heading: number): boolean {
    if (!this.heroAsset || !this.heroEnabled || this.heroAiSlots.length === 0) {
      return false;
    }
    this.heroDebugPose = { x, z, heading };
    const slot0 = this.heroAiSlots[0];
    slot0.position.set(x, 0, z);
    slot0.rotation.set(0, heading, 0);
    slot0.visible = true;
    return true;
  }

  releaseHeroToAi(): boolean {
    if (this.heroDebugPose === null) {
      return false;
    }
    this.heroDebugPose = null;
    return true;
  }

  isHeroParked(): boolean {
    return this.heroDebugPose !== null;
  }

  getHeroDebugPose(): { x: number; z: number; heading: number } | null {
    return this.heroDebugPose;
  }

  getHeroStats(): {
    loaded: boolean;
    visible: boolean;
    distanceMeters: number | null;
    rawMeshCount: number;
    meshCount: number;
    materialCount: number;
    triangles: number;
    aiActiveCount: number;
    aiVisibleCount: number;
    debugCloneCount: number;
    aiCars: readonly {
      slot: number;
      visible: boolean;
      distanceMeters: number | null;
      x: number;
      z: number;
    }[];
  } | null {
    if (!this.heroAsset) {
      return null;
    }
    let nearestDist: number | null = null;
    let visibleCount = 0;
    const aiCars = [];
    for (let i = 0; i < this.heroAiSlotStateCount; i++) {
      const st = this.heroAiSlotStatesScratch[i];
      if (st.visible) visibleCount++;
      if (st.distanceMeters !== null && (nearestDist === null || st.distanceMeters < nearestDist)) {
        nearestDist = st.distanceMeters;
      }
      aiCars.push({
        slot: st.slot,
        visible: st.visible,
        distanceMeters: st.distanceMeters !== null ? Number(st.distanceMeters.toFixed(1)) : null,
        x: Number(st.x.toFixed(1)),
        z: Number(st.z.toFixed(1)),
      });
    }
    return {
      loaded: true,
      visible: visibleCount > 0,
      distanceMeters: nearestDist !== null ? Number((nearestDist as number).toFixed(1)) : null,
      rawMeshCount: this.heroAsset.rawMeshCount,
      meshCount: this.heroAsset.meshCount,
      materialCount: this.heroAsset.materialCount,
      triangles: this.heroAsset.triangleCount,
      aiActiveCount: aiCars.length,
      aiVisibleCount: visibleCount,
      debugCloneCount: this.heroClones.length,
      aiCars,
    };
  }

  private nightFactor = 0;

  setNightFactor(nightFactor: number): void {
    const n = Math.max(0, Math.min(1, nightFactor));
    this.nightFactor = n;
    this.headlightMat.emissiveIntensity = 1.6 + n * 1.4;
    this.dpoBusBuseMat.emissiveIntensity = 1.2 + n * 0.9;
    this.carColorBodyMat.envMapIntensity = 1.15 + n * 0.55;
    this.vanColorBodyMat.envMapIntensity = 1.05 + n * 0.55;
    this.ambulanceMat.envMapIntensity = 1.1 + n * 0.5;
    this.policeMat.envMapIntensity = 1.1 + n * 0.5;
    this.dpoBlueMat.envMapIntensity = 1.1 + n * 0.55;
    this.dpoBusWhiteMat.envMapIntensity = 1.1 + n * 0.55;
    this.cabinGlassMat.emissive.setHex(0x3b3528);
    this.cabinGlassMat.emissiveIntensity = n * 0.38;
    this.contactShadowMat.opacity = this.contactShadowBaseOpacity * (1 - 0.42 * n);
  }

  private getOrCreateBuseTexture(lineNumber: string): THREE.CanvasTexture {
    let tex = this.buseTexCache.get(lineNumber);
    if (!tex) {
      tex = createAiBuseTexture(lineNumber);
      this.buseTexCache.set(lineNumber, tex);
      this.textures.push(tex);
    }
    return tex;
  }

  private createTramEntry(tram: AiTramState): AiTramVisualEntry {
    const root = new THREE.Group();
    const frontSection = new THREE.Group();
    const rearSection = new THREE.Group();
    const jointSection = new THREE.Group();

    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.85,
    });
    const tramHeadlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 1.4,
    });
    this.materials.push(brakeMat, tramHeadlightMat);

    const buseTex = this.getOrCreateBuseTexture(tram.lineNumber);
    const buseMat = new THREE.MeshBasicMaterial({ map: buseTex, toneMapped: false });
    this.materials.push(buseMat);

    const isT3 = tram.modelId === 't3_solo';
    const isVario = tram.modelId === 'vario_lf';
    const isSolo = isT3 || isVario;
    const tramTex = getTramLiveryTextures(tram.modelId);

    const lowerMat = new THREE.MeshPhysicalMaterial({
      color: isT3 ? 0x1d4ed8 : isVario ? 0x0284c7 : 0x0099b8,
      roughness: 0.34,
      metalness: 0.22,
      clearcoat: 0.65,
    });
    const upperMat = new THREE.MeshPhysicalMaterial({
      color: tramTex.sideMap ? 0xffffff : isSolo ? 0xf8fafc : 0x0099b8,
      map: tramTex.sideMap,
      roughness: 0.36,
      metalness: 0.14,
      clearcoat: 0.6,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: isT3 ? 0xfacc15 : 0x38bdf8,
      roughness: 0.4,
    });
    this.materials.push(lowerMat, upperMat, stripeMat);

    const buildCar = (sec: THREE.Group, isFront: boolean): void => {
      if (isSolo) {
        const lower = new THREE.Mesh(this.tramBodyGeom, lowerMat);
        lower.scale.set(1, 0.48, 1.24);
        lower.position.set(0, 1.12, 0);
        lower.castShadow = true;
        sec.add(lower);

        const upper = new THREE.Mesh(this.tramBodyGeom, upperMat);
        upper.scale.set(0.99, 0.56, 1.23);
        upper.position.set(0, 2.35, 0);
        upper.castShadow = true;
        sec.add(upper);

        const stripe = new THREE.Mesh(this.tramBodyGeom, stripeMat);
        stripe.scale.set(1.015, 0.055, 1.24);
        stripe.position.set(0, 1.72, 0);
        sec.add(stripe);

        const win = new THREE.Mesh(this.tramWindowGeom, this.darkMaskMat);
        win.scale.set(1.0, 0.92, 1.2);
        win.position.set(0, 2.26, 0);
        sec.add(win);

        const roof = new THREE.Mesh(this.tramRoofGeom, this.roofMat);
        roof.scale.set(1, 1, 1.22);
        roof.position.set(0, 3.08, 0);
        sec.add(roof);

        const frontZ = 6.68;
        for (const lx of [-0.68, 0.68]) {
          const head = new THREE.Mesh(this.lampGeom, tramHeadlightMat);
          head.position.set(lx, 0.98, frontZ);
          sec.add(head);

          const tail = new THREE.Mesh(this.lampGeom, brakeMat);
          tail.position.set(lx, 0.98, -frontZ);
          sec.add(tail);
        }
        const buse = new THREE.Mesh(this.tramBuseGeom, buseMat);
        buse.position.set(0, 2.88, frontZ + 0.01);
        sec.add(buse);
      } else {
        const body = new THREE.Mesh(this.tramBodyGeom, lowerMat);
        body.position.set(0, 1.76, 0);
        body.castShadow = true;
        sec.add(body);

        const win = new THREE.Mesh(this.tramWindowGeom, this.darkMaskMat);
        win.position.set(0, 2.22, 0);
        sec.add(win);

        const roof = new THREE.Mesh(this.tramRoofGeom, this.roofMat);
        roof.position.set(0, 3.08, 0);
        sec.add(roof);

        const dir = isFront ? 1 : -1;
        for (const lx of [-0.78, 0.78]) {
          const lamp = new THREE.Mesh(this.lampGeom, isFront ? tramHeadlightMat : brakeMat);
          lamp.position.set(lx, 0.96, dir * 5.38);
          sec.add(lamp);
        }

        const buse = new THREE.Mesh(this.tramBuseGeom, buseMat);
        buse.position.set(0, 2.86, dir * 5.39);
        if (!isFront) {
          buse.rotation.y = Math.PI;
        }
        sec.add(buse);
      }
    };

    if (isSolo) {
      buildCar(frontSection, true);
      root.add(frontSection);
    } else {
      buildCar(frontSection, true);
      buildCar(rearSection, false);
      const bellows = new THREE.Mesh(this.tramBellowsGeom, this.darkMaskMat);
      bellows.position.set(0, 1.8, 0);
      jointSection.add(bellows);
      root.add(frontSection, rearSection, jointSection);
    }
    this.group.add(root);

    return { root, frontSection, rearSection, jointSection, brakeMat, tramHeadlightMat, isSolo };
  }

  private setCarPart(
    inst: THREE.InstancedMesh,
    index: number,
    lx: number,
    ly: number,
    lz: number,
    colorHex?: number
  ): void {
    this.partDummy.position.set(lx, ly, lz);
    this.partDummy.rotation.set(0, 0, 0);
    this.partDummy.scale.set(1, 1, 1);
    this.partDummy.updateMatrix();
    this.partDummy.matrix.premultiply(this.dummy.matrix);
    inst.setMatrixAt(index, this.partDummy.matrix);
    if (colorHex !== undefined) {
      this.tmpColor.setHex(colorHex);
      inst.setColorAt(index, this.tmpColor);
    }
  }

  sync(
    cars: readonly AiCarState[],
    trams: readonly AiTramState[],
    playerCenter?: Vec2,
    cullRadius = 185
  ): void {
    const cullRadiusSq = cullRadius * cullRadius;
    const brakeColorOn = this.brakeColorOn;
    const brakeColorDim = this.brakeColorDim;
    const nowPhase = typeof performance !== 'undefined' ? performance.now() * 0.001 : 0;
    const blinkerPhaseOn = Math.floor(nowPhase * 2.8) % 2 === 0;

    let sedanCount = 0;
    let hatchCount = 0;
    let cabinCount = 0;
    let vanCount = 0;
    let vanGlassCount = 0;
    let ambulanceCount = 0;
    let policeCount = 0;
    let busCount = 0;
    let carShadowCount = 0;
    let wheelIdx = 0;
    let lampIdx = 0;
    let blinkerIdx = 0;
    let beaconIdx = 0;
    let activeIzsLightCar: AiCarState | null = null;

    const glbCounts = this.glbCountsScratch;
    glbCounts.sedan = 0;
    glbCounts.hatchback = 0;
    glbCounts.van = 0;
    glbCounts.police = 0;
    glbCounts.ambulance = 0;
    const customCounts = this.customCountsScratch;
    for (let i = 0; i < this.customSlotKeys.length; i++) {
      customCounts[this.customSlotKeys[i]] = 0;
    }

    let heroSlotsUsed = 0;
    this.heroAiSlotStateCount = 0;
    const HERO_CULL_RADIUS_METERS = 200;
    for (let i = 0; i < this.heroAiSlots.length; i++) {
      this.heroAiSlots[i].visible = false;
    }

    if (this.heroDebugPose && this.heroAsset && this.heroEnabled && this.heroAiSlots.length > 0) {
      const p = this.heroDebugPose;
      const slot0 = this.heroAiSlots[0];
      heroSlotsUsed = 1;
      slot0.position.set(p.x, 0, p.z);
      slot0.rotation.set(0, p.heading, 0);
      slot0.visible = true;
      const dist = playerCenter ? Math.hypot(p.x - playerCenter.x, p.z - playerCenter.z) : 0;
      const st0 = this.heroAiSlotStatesScratch[this.heroAiSlotStateCount++];
      st0.slot = 0;
      st0.visible = true;
      st0.distanceMeters = dist;
      st0.x = p.x;
      st0.z = p.z;

      if (carShadowCount < MAX_AI_CARS) {
        this.dummy.position.set(p.x, 0, p.z);
        this.dummy.rotation.set(0, p.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
        this.partDummy.position.set(0, Y_ROAD_MARKINGS + 0.006, 0);
        this.partDummy.rotation.set(0, 0, 0);
        this.partDummy.scale.set(
          this.heroAsset.width * 1.45,
          1,
          this.heroAsset.length * 1.18
        );
        this.partDummy.updateMatrix();
        this.partDummy.matrix.premultiply(this.dummy.matrix);
        this.carShadowInst.setMatrixAt(carShadowCount++, this.partDummy.matrix);
      }
    }

    let skippedParkedHeroCar = false;
    for (const car of cars) {
      const isHeroCandidate =
        Boolean(car.isHeroExotic) && !car.isEmergency && car.kind !== 'bus';

      if (isHeroCandidate && this.heroDebugPose !== null && !skippedParkedHeroCar) {
        // Slot 0 is visually parked at heroDebugPose; let slot 1 remain under AI control
        skippedParkedHeroCar = true;
        continue;
      }

      const distSq = playerCenter
        ? (car.x - playerCenter.x) ** 2 + (car.z - playerCenter.z) ** 2
        : 0;

      // Up to HERO_EXOTIC_AI_LIMIT (2) active AI Porsche cars sharing identical GPU buffers,
      // disabled on Low preset, excluded from side mirror, and distance-culled at 200 m.
      if (isHeroCandidate && this.heroEnabled && this.heroAsset && heroSlotsUsed < this.heroAiSlots.length) {
        const slotIdx = heroSlotsUsed++;
        const slotObj = this.heroAiSlots[slotIdx];
        const heroDist = Math.sqrt(distSq);
        const heroVisible = !playerCenter || heroDist <= HERO_CULL_RADIUS_METERS;
        if (this.heroAiSlotStateCount < this.heroAiSlotStatesScratch.length) {
          const st = this.heroAiSlotStatesScratch[this.heroAiSlotStateCount++];
          st.slot = slotIdx;
          st.visible = heroVisible;
          st.distanceMeters = heroDist;
          st.x = car.x;
          st.z = car.z;
        }

        slotObj.position.set(car.x, 0, car.z);
        slotObj.rotation.set(0, car.heading, 0);
        slotObj.visible = heroVisible;

        if (heroVisible) {
          this.dummy.position.set(car.x, 0, car.z);
          this.dummy.rotation.set(0, car.heading, 0);
          this.dummy.scale.set(1, 1, 1);
          this.dummy.updateMatrix();

          const halfL = this.heroAsset.length * 0.5;
          const width = this.heroAsset.width;
          const lampY = this.heroAsset.lampY;

          if (carShadowCount < MAX_AI_CARS) {
            this.partDummy.position.set(0, Y_ROAD_MARKINGS + 0.006, 0);
            this.partDummy.rotation.set(0, 0, 0);
            this.partDummy.scale.set(width * 1.45, 1, halfL * 2 * 1.18);
            this.partDummy.updateMatrix();
            this.partDummy.matrix.premultiply(this.dummy.matrix);
            this.carShadowInst.setMatrixAt(carShadowCount++, this.partDummy.matrix);
          }

          if (lampIdx + 2 <= MAX_AI_CARS * 2) {
            const brakeCol = car.braking ? brakeColorOn : brakeColorDim;
            const lampOffsetX = width * 0.34;
            for (let side = -1; side <= 1; side += 2) {
              const lx = lampOffsetX * side;
              const idx = lampIdx++;
              this.setCarPart(this.headlightsInst, idx, lx, lampY, halfL + 0.02);
              this.setCarPart(this.brakelightsInst, idx, lx, lampY, -halfL - 0.02);
              this.brakelightsInst.setColorAt(idx, brakeCol);
            }
          }
          if (blinkerPhaseOn && car.blinker && car.blinker !== 'none' && blinkerIdx + 2 <= MAX_AI_CARS * 2) {
            const bx = car.blinker === 'right' ? -(width * 0.42) : width * 0.42;
            const by = lampY + 0.01;
            this.setCarPart(this.blinkersInst, blinkerIdx++, bx, by, halfL + 0.025);
            this.setCarPart(this.blinkersInst, blinkerIdx++, bx, by, -halfL - 0.025);
          }
        }
        continue;
      }

      const visible = playerCenter ? distSq <= cullRadiusSq : true;
      if (!visible) continue;

      this.dummy.position.set(car.x, 0, car.z);
      this.dummy.rotation.set(0, car.heading, 0);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();

      const spec = AI_VEHICLE_SPECS[car.kind];
      let halfL = spec.length * 0.5;
      let width = spec.width;
      let lampY = car.kind === 'bus' ? 0.85 : 0.65;
      let roofY = car.kind === 'van' ? 2.04 : 1.62;

      const isCivilianCar =
        !car.isEmergency &&
        (car.kind === 'sedan' || car.kind === 'hatchback' || car.kind === 'van');
      const customVariantName =
        isCivilianCar && this.glbLib && this.glbLib.availableCivilianVariants.length > 0
          ? selectCivilianVariantForCar(
              car.kind as 'sedan' | 'hatchback' | 'van',
              car.id,
              this.glbLib.availableCivilianVariants
            )
          : null;
      const customLayers = customVariantName ? this.customSlots[customVariantName] : undefined;
      const customModel =
        customVariantName && this.glbLib ? this.glbLib.customVariants[customVariantName] : undefined;

      const slot: VehicleModelSlot | null =
        car.kind === 'bus'
          ? null
          : car.isEmergency && car.emergencyKind === 'ambulance'
            ? 'ambulance'
            : car.isEmergency && car.emergencyKind === 'police'
              ? 'police'
              : car.kind === 'van'
                ? 'van'
                : car.kind === 'hatchback'
                  ? 'hatchback'
                  : 'sedan';

      const glbSlotLayers = slot && this.glbLib ? this.glbSlots[slot] : undefined;
      const glbModel = slot && this.glbLib ? this.glbLib.slots[slot] : undefined;

      if (customModel && customLayers) {
        halfL = customModel.length * 0.5;
        width = customModel.width;
        lampY = customModel.lampY;
        roofY = customModel.roofY;
      } else if (glbModel) {
        halfL = glbModel.length * 0.5;
        width = glbModel.width;
        lampY = glbModel.lampY;
        roofY = glbModel.roofY;
      }

      if (carShadowCount < MAX_AI_CARS) {
        this.partDummy.position.set(0, Y_ROAD_MARKINGS + 0.006, 0);
        this.partDummy.rotation.set(0, 0, 0);
        this.partDummy.scale.set(width * 1.45, 1, halfL * 2 * 1.18);
        this.partDummy.updateMatrix();
        this.partDummy.matrix.premultiply(this.dummy.matrix);
        this.carShadowInst.setMatrixAt(carShadowCount++, this.partDummy.matrix);
      }

      let renderedWithGlb = false;
      if (customVariantName && customLayers && customModel) {
        const idx = customCounts[customVariantName] ?? 0;
        if (idx < MAX_AI_CARS) {
          customCounts[customVariantName] = idx + 1;
          this.setCarPart(customLayers.paint, idx, 0, 0, 0);
          if (customLayers.glass) {
            this.setCarPart(customLayers.glass, idx, 0, 0, 0);
          }
          if (customLayers.trim) {
            this.setCarPart(customLayers.trim, idx, 0, 0, 0);
          }
        }
        renderedWithGlb = true;
      } else if (slot && glbSlotLayers) {
        const maxForSlot = slot === 'police' || slot === 'ambulance' ? 6 : MAX_AI_CARS;
        const idx = glbCounts[slot];
        if (idx < maxForSlot) {
          glbCounts[slot] = idx + 1;
          const paintColor =
            slot === 'police'
              ? IZS_LIVERY_COLORS.police
              : slot === 'ambulance'
                ? IZS_LIVERY_COLORS.ambulance
                : car.colorHex;
          this.setCarPart(glbSlotLayers.paint, idx, 0, 0, 0, paintColor);
          if (glbSlotLayers.glass) {
            this.setCarPart(glbSlotLayers.glass, idx, 0, 0, 0);
          }
          if (glbSlotLayers.trim) {
            this.setCarPart(glbSlotLayers.trim, idx, 0, 0, 0);
          }
        }
        renderedWithGlb = true;
      }

      if (!renderedWithGlb) {
        if (car.isEmergency && car.emergencyKind === 'ambulance') {
          if (car.kind === 'van' && ambulanceCount < 6) {
            const a = ambulanceCount++;
            this.setCarPart(this.ambulanceBodyInst, a, 0, 1.12, 0);
            if (vanGlassCount < MAX_AI_CARS) {
              this.setCarPart(this.vanGlassInst, vanGlassCount++, 0, 1.48, halfL + 0.01);
            }
          } else if (ambulanceCount < 6) {
            // Compact ambulance car fallback on narrow lanes
            const a = ambulanceCount++;
            this.setCarPart(this.ambulanceBodyInst, a, 0, 0.92, 0);
          }
        } else if (car.isEmergency && car.emergencyKind === 'police') {
          if (policeCount < 6) {
            const p = policeCount++;
            this.setCarPart(this.policeBodyInst, p, 0, 0.68, 0);
            if (cabinCount < MAX_AI_CARS) {
              this.setCarPart(this.sedanCabinInst, cabinCount++, 0, 1.22, -0.16);
            }
          }
        } else if (car.kind === 'bus') {
          if (busCount < 24) {
            const b = busCount++;
            this.setCarPart(this.busLowerInst, b, 0, 0.88, 0);
            this.setCarPart(this.busUpperInst, b, 0, 2.1, 0);
            this.setCarPart(this.busStripeInst, b, 0, 1.38, 0);
            this.setCarPart(this.busWindowInst, b, 0, 2.02, 0);
            this.setCarPart(this.busBuseInst, b, 0, 2.68, halfL + 0.01);
          }
        } else if (car.kind === 'van') {
          if (vanCount < MAX_AI_CARS) {
            const v = vanCount++;
            this.setCarPart(this.vanBodyInst, v, 0, 1.12, 0, car.colorHex);
            if (vanGlassCount < MAX_AI_CARS) {
              this.setCarPart(this.vanGlassInst, vanGlassCount++, 0, 1.48, halfL + 0.01);
            }
          }
        } else if (car.kind === 'hatchback') {
          if (hatchCount < MAX_AI_CARS) {
            const h = hatchCount++;
            this.setCarPart(this.hatchBodyInst, h, 0, 0.68, 0, car.colorHex);
            if (cabinCount < MAX_AI_CARS) {
              this.setCarPart(this.sedanCabinInst, cabinCount++, 0, 1.22, -0.32);
            }
          }
        } else {
          if (sedanCount < MAX_AI_CARS) {
            const s = sedanCount++;
            this.setCarPart(this.sedanBodyInst, s, 0, 0.68, 0, car.colorHex);
            if (cabinCount < MAX_AI_CARS) {
              this.setCarPart(this.sedanCabinInst, cabinCount++, 0, 1.22, -0.15);
            }
          }
        }

        const wheelZAbs = car.kind === 'bus' ? 3.4 : halfL * 0.62;
        const wheelX = width * 0.5 - 0.11;
        for (let zSide = -1; zSide <= 1; zSide += 2) {
          const wz = wheelZAbs * zSide;
          for (let xSide = -1; xSide <= 1; xSide += 2) {
            if (wheelIdx < MAX_AI_CARS * 4) {
              this.setCarPart(this.wheelsInst, wheelIdx++, wheelX * xSide, 0.32, wz);
            }
          }
        }
      }

      if (lampIdx + 2 <= MAX_AI_CARS * 2) {
        const brakeCol = car.braking ? brakeColorOn : brakeColorDim;
        const lampOffsetX = width * 0.34;
        for (let side = -1; side <= 1; side += 2) {
          const lx = lampOffsetX * side;
          const idx = lampIdx++;
          this.setCarPart(this.headlightsInst, idx, lx, lampY, halfL + 0.02);
          this.setCarPart(this.brakelightsInst, idx, lx, lampY, -halfL - 0.02);
          this.brakelightsInst.setColorAt(idx, brakeCol);
        }
      }

      if (blinkerPhaseOn && car.blinker && car.blinker !== 'none' && blinkerIdx + 2 <= MAX_AI_CARS * 2) {
        // In Three.js rotation.y = heading: local -X is right, +X is left
        const bx = car.blinker === 'right' ? -(width * 0.42) : width * 0.42;
        const by = lampY + 0.01;
        this.setCarPart(this.blinkersInst, blinkerIdx++, bx, by, halfL + 0.025);
        this.setCarPart(this.blinkersInst, blinkerIdx++, bx, by, -halfL - 0.025);
      }

      if (car.isEmergency && beaconIdx + 1 <= 8) {
        const flashOn = Math.floor((car.sirenPhase ?? 0) * 3.2) % 2 === 0;
        if (flashOn) {
          this.setCarPart(this.izsBeaconInst, beaconIdx++, 0, roofY, 0.25);
        }
        if (!activeIzsLightCar) {
          activeIzsLightCar = car;
        }
      }
    }

    if (activeIzsLightCar) {
      const flashOn = Math.floor((activeIzsLightCar.sirenPhase ?? 0) * 3.2) % 2 === 0;
      this.izsPointLight.position.set(activeIzsLightCar.x, 2.3, activeIzsLightCar.z);
      this.izsPointLight.intensity = flashOn ? 4.2 + this.nightFactor * 5.0 : 0.4;
    } else {
      this.izsPointLight.intensity = 0;
    }

    const finalize = (inst: THREE.InstancedMesh, count: number): void => {
      inst.count = count;
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    };

    finalize(this.sedanBodyInst, sedanCount);
    finalize(this.hatchBodyInst, hatchCount);
    finalize(this.sedanCabinInst, cabinCount);
    finalize(this.vanBodyInst, vanCount);
    finalize(this.vanGlassInst, vanGlassCount);
    finalize(this.ambulanceBodyInst, ambulanceCount);
    finalize(this.policeBodyInst, policeCount);
    finalize(this.busLowerInst, busCount);
    finalize(this.busUpperInst, busCount);
    finalize(this.busStripeInst, busCount);
    finalize(this.busWindowInst, busCount);
    finalize(this.busBuseInst, busCount);
    finalize(this.wheelsInst, wheelIdx);
    finalize(this.headlightsInst, lampIdx);
    finalize(this.brakelightsInst, lampIdx);
    finalize(this.blinkersInst, blinkerIdx);
    finalize(this.izsBeaconInst, beaconIdx);
    finalize(this.carShadowInst, carShadowCount);

    for (let i = 0; i < this.vehicleModelSlots.length; i++) {
      const slot = this.vehicleModelSlots[i];
      const layers = this.glbSlots[slot];
      if (!layers) continue;
      const count = glbCounts[slot];
      finalize(layers.paint, count);
      if (layers.glass) finalize(layers.glass, count);
      if (layers.trim) finalize(layers.trim, count);
    }

    for (let i = 0; i < this.customSlotKeys.length; i++) {
      const variantName = this.customSlotKeys[i];
      const layers = this.customSlots[variantName];
      if (!layers) continue;
      const count = customCounts[variantName] ?? 0;
      finalize(layers.paint, count);
      if (layers.glass) finalize(layers.glass, count);
      if (layers.trim) finalize(layers.trim, count);
    }

    let tramShadowCount = 0;
    const pushTramShadow = (x: number, z: number, heading: number, len: number): void => {
      if (tramShadowCount >= 48) return;
      this.dummy.position.set(x, Y_SLEEPERS + 0.008, z);
      this.dummy.rotation.set(0, heading, 0);
      this.dummy.scale.set(2.85, 1, len);
      this.dummy.updateMatrix();
      this.tramShadowInst.setMatrixAt(tramShadowCount++, this.dummy.matrix);
    };

    for (const tram of trams) {
      let entry = this.tramEntries.get(tram.id);
      if (!entry) {
        entry = this.createTramEntry(tram);
        this.tramEntries.set(tram.id, entry);
      }
      const visible = playerCenter
        ? (tram.pose.joint.x - playerCenter.x) ** 2 + (tram.pose.joint.z - playerCenter.z) ** 2 <=
          cullRadiusSq * 1.4
        : true;
      entry.root.visible = visible;
      if (!visible) continue;

      if (entry.isSolo) {
        entry.frontSection.position.set(tram.pose.joint.x, 0, tram.pose.joint.z);
        entry.frontSection.rotation.y = tram.pose.frontSection.heading;
        pushTramShadow(tram.pose.joint.x, tram.pose.joint.z, tram.pose.frontSection.heading, 14.5);
      } else {
        entry.frontSection.position.set(tram.pose.frontSection.x, 0, tram.pose.frontSection.z);
        entry.frontSection.rotation.y = tram.pose.frontSection.heading;
        pushTramShadow(tram.pose.frontSection.x, tram.pose.frontSection.z, tram.pose.frontSection.heading, 11.8);

        entry.rearSection.position.set(tram.pose.rearSection.x, 0, tram.pose.rearSection.z);
        entry.rearSection.rotation.y = tram.pose.rearSection.heading;
        pushTramShadow(tram.pose.rearSection.x, tram.pose.rearSection.z, tram.pose.rearSection.heading, 11.8);

        entry.jointSection.position.set(tram.pose.joint.x, 0, tram.pose.joint.z);
        entry.jointSection.rotation.y = tram.pose.joint.heading;
      }

      entry.brakeMat.emissiveIntensity = tram.braking ? 2.2 : 0.75;
      entry.tramHeadlightMat.emissiveIntensity =
        tram.highBeamFlashSec > 0 ? 3.4 : 1.6 + this.nightFactor * 1.3;
    }
    finalize(this.tramShadowInst, tramShadowCount);
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.buseTexCache.clear();
    this.tramEntries.clear();
    this.group.clear();
  }
}
