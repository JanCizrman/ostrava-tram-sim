import * as THREE from 'three';
import {
  getCockyDots,
  type ControlledIntersection,
  type RoadLightAspect,
  type TrafficSignalManager,
  type TramSignalAspect,
  type Vec2,
} from '../core/index.ts';
import { SURFACE_RENDER_ORDER, Y_TRACK_CROSSING_PANEL } from './surfaceLayers.ts';

interface IntersectionVisual {
  readonly intersection: ControlledIntersection;
  readonly group: THREE.Group;
  readonly tlMeshes: THREE.Mesh[];
  readonly tcMeshes: THREE.Mesh[];
  readonly trMeshes: THREE.Mesh[];
  readonly bcMeshes: THREE.Mesh[];
  readonly redMeshes: THREE.Mesh[];
  readonly amberMeshes: THREE.Mesh[];
  readonly greenMeshes: THREE.Mesh[];
  lastTramAspect: TramSignalAspect | null;
  lastRoadAspect: RoadLightAspect | null;
}

export class TrafficSignalVisualManager {
  readonly group = new THREE.Group();
  private readonly entries: IntersectionVisual[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  private readonly dotOnMat: THREE.MeshStandardMaterial;
  private readonly dotOffMat: THREE.MeshStandardMaterial;
  private readonly redOnMat: THREE.MeshStandardMaterial;
  private readonly redOffMat: THREE.MeshStandardMaterial;
  private readonly amberOnMat: THREE.MeshStandardMaterial;
  private readonly amberOffMat: THREE.MeshStandardMaterial;
  private readonly greenOnMat: THREE.MeshStandardMaterial;
  private readonly greenOffMat: THREE.MeshStandardMaterial;

  constructor(manager: TrafficSignalManager) {
    this.group.name = 'traffic-signal-visuals';

    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.55,
      metalness: 0.45,
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.55,
      metalness: 0.1,
    });
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.65,
      metalness: 0.25,
    });
    const stopLineMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.85,
      metalness: 0.02,
      depthTest: false,
      depthWrite: false,
      transparent: false,
      side: THREE.DoubleSide,
    });

    this.dotOnMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfefce8,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    this.dotOffMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
    });

    this.redOnMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 2.0,
    });
    this.redOffMat = new THREE.MeshStandardMaterial({ color: 0x3b0f13, roughness: 0.6 });

    this.amberOnMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 2.0,
    });
    this.amberOffMat = new THREE.MeshStandardMaterial({ color: 0x3b2608, roughness: 0.6 });

    this.greenOnMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 2.0,
    });
    this.greenOffMat = new THREE.MeshStandardMaterial({ color: 0x0a2e18, roughness: 0.6 });

    this.materials.push(
      poleMat,
      bandMat,
      housingMat,
      stopLineMat,
      this.dotOnMat,
      this.dotOffMat,
      this.redOnMat,
      this.redOffMat,
      this.amberOnMat,
      this.amberOffMat,
      this.greenOnMat,
      this.greenOffMat
    );

    const mastGeom = new THREE.CylinderGeometry(0.055, 0.07, 4.1, 8);
    const bandGeom = new THREE.CylinderGeometry(0.062, 0.062, 0.45, 8);
    const tramHeadGeom = new THREE.BoxGeometry(0.76, 0.64, 0.22);
    const tramVisorGeom = new THREE.BoxGeometry(0.8, 0.05, 0.28);
    const dotGeom = new THREE.CircleGeometry(0.082, 14);
    const stopLineGeom = new THREE.PlaneGeometry(2.2, 0.26);
    stopLineGeom.rotateX(-Math.PI / 2);

    const roadHeadGeom = new THREE.BoxGeometry(0.38, 0.98, 0.24);
    const roadLensGeom = new THREE.CircleGeometry(0.11, 14);

    this.geometries.push(
      mastGeom,
      bandGeom,
      tramHeadGeom,
      tramVisorGeom,
      dotGeom,
      stopLineGeom,
      roadHeadGeom,
      roadLensGeom
    );

    for (const ix of manager.getIntersections()) {
      const ixGroup = new THREE.Group();
      ixGroup.name = ix.id;

      const tlMeshes: THREE.Mesh[] = [];
      const tcMeshes: THREE.Mesh[] = [];
      const trMeshes: THREE.Mesh[] = [];
      const bcMeshes: THREE.Mesh[] = [];
      const redMeshes: THREE.Mesh[] = [];
      const amberMeshes: THREE.Mesh[] = [];
      const greenMeshes: THREE.Mesh[] = [];

      // Tram signal poles ("čočky") + stop lines
      for (const app of ix.tramApproaches) {
        const stopLine = new THREE.Mesh(stopLineGeom, stopLineMat);
        stopLine.position.set(app.x, Y_TRACK_CROSSING_PANEL + 0.004, app.z);
        stopLine.rotation.y = app.heading;
        stopLine.renderOrder = SURFACE_RENDER_ORDER.CROSSING_PANEL + 1;
        ixGroup.add(stopLine);

        const pole = new THREE.Mesh(mastGeom, poleMat);
        pole.position.set(app.poleX, 2.05, app.poleZ);
        ixGroup.add(pole);

        const band = new THREE.Mesh(bandGeom, bandMat);
        band.position.set(app.poleX, 1.5, app.poleZ);
        ixGroup.add(band);

        const headX = app.headX ?? app.poleX;
        const headZ = app.headZ ?? app.poleZ;
        const armDx = headX - app.poleX;
        const armDz = headZ - app.poleZ;
        const armLen = Math.hypot(armDx, armDz);
        if (armLen > 0.35) {
          const armGeom = new THREE.BoxGeometry(0.08, 0.08, armLen);
          this.geometries.push(armGeom);
          const arm = new THREE.Mesh(armGeom, poleMat);
          arm.position.set((app.poleX + headX) * 0.5, 3.85, (app.poleZ + headZ) * 0.5);
          arm.rotation.y = Math.atan2(armDx, armDz);
          ixGroup.add(arm);
        }

        const head = new THREE.Group();
        head.position.set(headX, 3.85, headZ);
        head.rotation.y = Math.atan2(-app.forwardX, -app.forwardZ);

        const box = new THREE.Mesh(tramHeadGeom, housingMat);
        head.add(box);

        const visor = new THREE.Mesh(tramVisorGeom, housingMat);
        visor.position.set(0, 0.34, 0.08);
        head.add(visor);

        const makeDot = (x: number, y: number): THREE.Mesh => {
          const m = new THREE.Mesh(dotGeom, this.dotOffMat);
          m.position.set(x, y, 0.115);
          head.add(m);
          return m;
        };

        // 3 top dots (left, center, right) + 1 bottom center dot
        tlMeshes.push(makeDot(-0.21, 0.13));
        tcMeshes.push(makeDot(0, 0.13));
        trMeshes.push(makeDot(0.21, 0.13));
        bcMeshes.push(makeDot(0, -0.14));

        ixGroup.add(head);
      }

      // Road traffic lights (max 4 per intersection to keep draw calls tight)
      for (const app of ix.roadApproaches.slice(0, 4)) {
        const pole = new THREE.Mesh(mastGeom, poleMat);
        pole.position.set(app.poleX, 2.05, app.poleZ);
        ixGroup.add(pole);

        const head = new THREE.Group();
        head.position.set(app.poleX, 3.75, app.poleZ);
        head.rotation.y = Math.atan2(-app.travelDirX, -app.travelDirZ);

        const box = new THREE.Mesh(roadHeadGeom, housingMat);
        head.add(box);

        const makeLens = (y: number, mat: THREE.Material): THREE.Mesh => {
          const m = new THREE.Mesh(roadLensGeom, mat);
          m.position.set(0, y, 0.125);
          head.add(m);
          return m;
        };

        redMeshes.push(makeLens(0.29, this.redOffMat));
        amberMeshes.push(makeLens(0, this.amberOffMat));
        greenMeshes.push(makeLens(-0.29, this.greenOffMat));

        ixGroup.add(head);
      }

      this.group.add(ixGroup);
      this.entries.push({
        intersection: ix,
        group: ixGroup,
        tlMeshes,
        tcMeshes,
        trMeshes,
        bcMeshes,
        redMeshes,
        amberMeshes,
        greenMeshes,
        lastTramAspect: null,
        lastRoadAspect: null,
      });
    }
  }

  sync(manager: TrafficSignalManager, focusPos: Vec2): void {
    const maxDistSq = 180 * 180;
    for (const entry of this.entries) {
      const ix = entry.intersection;
      const dx = ix.x - focusPos.x;
      const dz = ix.z - focusPos.z;
      const visible = dx * dx + dz * dz <= maxDistSq;
      entry.group.visible = visible;
      if (!visible) continue;

      if (entry.lastTramAspect !== ix.tramAspect) {
        entry.lastTramAspect = ix.tramAspect;
        const dots = getCockyDots(ix.tramAspect);
        for (const m of entry.tlMeshes) m.material = dots.topLeft ? this.dotOnMat : this.dotOffMat;
        for (const m of entry.tcMeshes) m.material = dots.topCenter ? this.dotOnMat : this.dotOffMat;
        for (const m of entry.trMeshes) m.material = dots.topRight ? this.dotOnMat : this.dotOffMat;
        for (const m of entry.bcMeshes) m.material = dots.bottomCenter ? this.dotOnMat : this.dotOffMat;
      }

      if (entry.lastRoadAspect !== ix.roadAspect) {
        entry.lastRoadAspect = ix.roadAspect;
        const rOn = ix.roadAspect === 'red' || ix.roadAspect === 'red_amber';
        const aOn = ix.roadAspect === 'amber' || ix.roadAspect === 'red_amber';
        const gOn = ix.roadAspect === 'green';
        for (const m of entry.redMeshes) m.material = rOn ? this.redOnMat : this.redOffMat;
        for (const m of entry.amberMeshes) m.material = aOn ? this.amberOnMat : this.amberOffMat;
        for (const m of entry.greenMeshes) m.material = gOn ? this.greenOnMat : this.greenOffMat;
      }
    }
    void manager;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.group.clear();
  }
}
