import * as THREE from 'three';
import {
  AI_VEHICLE_SPECS,
  type AiCarKind,
  type AiCarState,
  type AiTramState,
} from '../core/index.ts';

interface CarVisualEntry {
  readonly group: THREE.Group;
  readonly brakeLightMat: THREE.MeshStandardMaterial;
}

interface AiTramVisualEntry {
  readonly root: THREE.Group;
  readonly frontSection: THREE.Group;
  readonly rearSection: THREE.Group;
  readonly jointSection: THREE.Group;
  readonly brakeMat: THREE.MeshStandardMaterial;
}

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

export class AiTrafficVisualManager {
  readonly group = new THREE.Group();
  private readonly carEntries = new Map<number, CarVisualEntry>();
  private readonly tramEntries = new Map<number, AiTramVisualEntry>();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly wheelMat: THREE.MeshStandardMaterial;
  private readonly cabinGlassMat: THREE.MeshStandardMaterial;
  private readonly headlightMat: THREE.MeshStandardMaterial;
  private readonly tailDimMat: THREE.MeshStandardMaterial;
  private readonly dpoBlueMat: THREE.MeshStandardMaterial;
  private readonly darkMaskMat: THREE.MeshStandardMaterial;
  private readonly roofMat: THREE.MeshStandardMaterial;

  private readonly sedanBodyGeom: THREE.BoxGeometry;
  private readonly sedanCabinGeom: THREE.BoxGeometry;
  private readonly vanBodyGeom: THREE.BoxGeometry;
  private readonly busBodyGeom: THREE.BoxGeometry;
  private readonly wheelGeom: THREE.CylinderGeometry;
  private readonly lampGeom: THREE.BoxGeometry;

  private readonly tramBodyGeom: THREE.BoxGeometry;
  private readonly tramWindowGeom: THREE.BoxGeometry;
  private readonly tramRoofGeom: THREE.BoxGeometry;
  private readonly tramBellowsGeom: THREE.BoxGeometry;
  private readonly tramBuseGeom: THREE.PlaneGeometry;

  constructor() {
    this.group.name = 'ai-traffic-visuals';

    this.wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    this.cabinGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.2,
      metalness: 0.55,
    });
    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 1.2,
    });
    this.tailDimMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.5,
    });
    this.dpoBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0099b8,
      roughness: 0.38,
      metalness: 0.22,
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

    this.sedanBodyGeom = new THREE.BoxGeometry(
      AI_VEHICLE_SPECS.sedan.width,
      AI_VEHICLE_SPECS.sedan.height,
      AI_VEHICLE_SPECS.sedan.length
    );
    this.sedanCabinGeom = new THREE.BoxGeometry(1.52, 0.58, 2.15);
    this.vanBodyGeom = new THREE.BoxGeometry(
      AI_VEHICLE_SPECS.van.width,
      AI_VEHICLE_SPECS.van.height,
      AI_VEHICLE_SPECS.van.length
    );
    this.busBodyGeom = new THREE.BoxGeometry(
      AI_VEHICLE_SPECS.bus.width,
      AI_VEHICLE_SPECS.bus.height,
      AI_VEHICLE_SPECS.bus.length
    );
    this.wheelGeom = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 10);
    this.wheelGeom.rotateZ(Math.PI / 2);
    this.lampGeom = new THREE.BoxGeometry(0.24, 0.14, 0.06);

    this.tramBodyGeom = new THREE.BoxGeometry(2.44, 2.5, 10.7);
    this.tramWindowGeom = new THREE.BoxGeometry(2.47, 1.05, 10.5);
    this.tramRoofGeom = new THREE.BoxGeometry(2.3, 0.18, 10.5);
    this.tramBellowsGeom = new THREE.BoxGeometry(2.12, 2.4, 1.8);
    this.tramBuseGeom = new THREE.PlaneGeometry(1.15, 0.24);

    this.materials.push(
      this.wheelMat,
      this.cabinGlassMat,
      this.headlightMat,
      this.tailDimMat,
      this.dpoBlueMat,
      this.darkMaskMat,
      this.roofMat
    );
    this.geometries.push(
      this.sedanBodyGeom,
      this.sedanCabinGeom,
      this.vanBodyGeom,
      this.busBodyGeom,
      this.wheelGeom,
      this.lampGeom,
      this.tramBodyGeom,
      this.tramWindowGeom,
      this.tramRoofGeom,
      this.tramBellowsGeom,
      this.tramBuseGeom
    );
  }

  private createCarEntry(car: AiCarState): CarVisualEntry {
    const g = new THREE.Group();
    const isBus = car.kind === 'bus';
    const isVan = car.kind === 'van';
    const bodyColor = isBus ? 0x0284c7 : car.colorHex;
    const bodyMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.42,
      metalness: 0.22,
    });
    const brakeLightMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xef4444,
      emissiveIntensity: 0.5,
    });
    this.materials.push(bodyMat, brakeLightMat);

    const spec = AI_VEHICLE_SPECS[car.kind];
    const len = spec.length;
    const halfL = len * 0.5;
    const width = spec.width;

    if (isBus) {
      const body = new THREE.Mesh(this.busBodyGeom, bodyMat);
      body.position.set(0, 1.58, 0);
      body.castShadow = true;
      g.add(body);
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.02, 1.0, len - 0.3),
        this.cabinGlassMat
      );
      this.geometries.push(win.geometry);
      win.position.set(0, 2.05, 0);
      g.add(win);
    } else if (isVan) {
      const body = new THREE.Mesh(this.vanBodyGeom, bodyMat);
      body.position.set(0, 1.12, 0);
      body.castShadow = true;
      g.add(body);
      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.16, 0.72, 0.12),
        this.cabinGlassMat
      );
      this.geometries.push(windshield.geometry);
      windshield.position.set(0, 1.48, halfL + 0.01);
      g.add(windshield);
    } else {
      const body = new THREE.Mesh(this.sedanBodyGeom, bodyMat);
      body.position.set(0, 0.68, 0);
      body.castShadow = true;
      g.add(body);

      const cabin = new THREE.Mesh(this.sedanCabinGeom, this.cabinGlassMat);
      cabin.position.set(0, 1.24, car.kind === 'hatchback' ? -0.35 : -0.15);
      cabin.castShadow = true;
      g.add(cabin);
    }

    const wheelZ = isBus ? [-3.4, 3.4] : [-halfL * 0.62, halfL * 0.62];
    const wheelX = width * 0.5 - 0.11;
    for (const wz of wheelZ) {
      for (const wx of [-wheelX, wheelX]) {
        const w = new THREE.Mesh(this.wheelGeom, this.wheelMat);
        w.position.set(wx, 0.32, wz);
        g.add(w);
      }
    }

    const lampY = isBus ? 0.85 : 0.65;
    for (const lx of [-width * 0.34, width * 0.34]) {
      const head = new THREE.Mesh(this.lampGeom, this.headlightMat);
      head.position.set(lx, lampY, halfL + 0.02);
      g.add(head);

      const tail = new THREE.Mesh(this.lampGeom, brakeLightMat);
      tail.position.set(lx, lampY, -halfL - 0.02);
      g.add(tail);
    }

    this.group.add(g);
    return { group: g, brakeLightMat };
  }

  private createTramEntry(tram: AiTramState): AiTramVisualEntry {
    const root = new THREE.Group();
    const frontSection = new THREE.Group();
    const rearSection = new THREE.Group();
    const jointSection = new THREE.Group();

    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.7,
    });
    this.materials.push(brakeMat);

    const buseTex = createAiBuseTexture(tram.lineNumber);
    this.textures.push(buseTex);
    const buseMat = new THREE.MeshBasicMaterial({ map: buseTex, toneMapped: false });
    this.materials.push(buseMat);

    const buildCar = (sec: THREE.Group, isFront: boolean): void => {
      const body = new THREE.Mesh(this.tramBodyGeom, this.dpoBlueMat);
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
        const lamp = new THREE.Mesh(this.lampGeom, isFront ? this.headlightMat : brakeMat);
        lamp.position.set(lx, 0.96, dir * 5.38);
        sec.add(lamp);
      }

      const buse = new THREE.Mesh(this.tramBuseGeom, buseMat);
      buse.position.set(0, 2.86, dir * 5.39);
      if (!isFront) {
        buse.rotation.y = Math.PI;
      }
      sec.add(buse);
    };

    buildCar(frontSection, true);
    buildCar(rearSection, false);

    const bellows = new THREE.Mesh(this.tramBellowsGeom, this.darkMaskMat);
    bellows.position.set(0, 1.8, 0);
    jointSection.add(bellows);

    root.add(frontSection, rearSection, jointSection);
    this.group.add(root);

    return { root, frontSection, rearSection, jointSection, brakeMat };
  }

  sync(cars: readonly AiCarState[], trams: readonly AiTramState[]): void {
    for (const car of cars) {
      let entry = this.carEntries.get(car.id);
      if (!entry) {
        entry = this.createCarEntry(car);
        this.carEntries.set(car.id, entry);
      }
      entry.group.position.set(car.x, 0, car.z);
      entry.group.rotation.y = car.heading;
      entry.brakeLightMat.emissiveIntensity = car.braking ? 2.1 : 0.45;
    }

    for (const tram of trams) {
      let entry = this.tramEntries.get(tram.id);
      if (!entry) {
        entry = this.createTramEntry(tram);
        this.tramEntries.set(tram.id, entry);
      }
      entry.frontSection.position.set(tram.pose.frontSection.x, 0, tram.pose.frontSection.z);
      entry.frontSection.rotation.y = tram.pose.frontSection.heading;

      entry.rearSection.position.set(tram.pose.rearSection.x, 0, tram.pose.rearSection.z);
      entry.rearSection.rotation.y = tram.pose.rearSection.heading;

      entry.jointSection.position.set(tram.pose.joint.x, 0, tram.pose.joint.z);
      entry.jointSection.rotation.y = tram.pose.joint.heading;

      entry.brakeMat.emissiveIntensity = tram.braking ? 2.0 : 0.65;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.carEntries.clear();
    this.tramEntries.clear();
    this.group.clear();
  }
}

export type { AiCarKind };
