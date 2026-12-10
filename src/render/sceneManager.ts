import * as THREE from 'three';
import {
  TrackPath,
  computeArticulatedPose,
  computeStopAnnouncement,
  createInitialTramState,
  extractContinuousRoute,
  findNearestStop,
  stepTramPhysics,
  type StopPoint,
  type TramControls,
  type TramState,
} from '../core/index.ts';
import { WorldChunkManager } from '../world/chunkManager.ts';
import type { OsmChunk, OsmTrack } from '../world/osmTypes.ts';
import { TramCameraController } from './cameraController.ts';
import { buildChunkGroup, disposeChunkGroup } from './chunkMeshBuilder.ts';
import { TramHud } from './hud.ts';
import { StadlerTangoNF2 } from './tramModel.ts';

declare global {
  interface Window {
    __TRAM_SIM__?: {
      speedKmh: number;
      stopName: string;
      cameraMode: string;
      loadedChunks: number;
      trackLengthMeters: number;
      doorsOpen: boolean;
      announcementText: string;
    };
  }
}

export class OstravaSceneManager {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly worldGroup = new THREE.Group();
  private readonly chunkGroups = new Map<string, THREE.Group>();
  private readonly groundMesh: THREE.Mesh;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly tram: StadlerTangoNF2;
  private readonly cameraController: TramCameraController;
  private readonly hud: TramHud;
  private readonly chunkManager: WorldChunkManager;

  private trackPath!: TrackPath;
  private allTracks: OsmTrack[] = [];
  private stops: readonly StopPoint[] = [];
  private tramState: TramState = createInitialTramState(0);
  private doorsOpen = false;
  private doorHint = '';
  private doorHintUntilMs = 0;
  private readonly controls: {
    accelerate: boolean;
    brakeOrReverse: boolean;
    emergencyBrake: boolean;
  } = {
    accelerate: false,
    brakeOrReverse: false,
    emergencyBrake: false,
  };

  private rafId = 0;
  private lastTimeMs = 0;
  private disposed = false;

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9bc4e2);
    this.scene.fog = new THREE.Fog(0x9bc4e2, 280, 1150);

    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x475569, 0.95);
    this.scene.add(hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7e8, 1.55);
    this.sunLight.position.set(160, 240, 120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 700;
    const d = 180;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5000, 5000),
      new THREE.MeshStandardMaterial({
        color: 0x52604b,
        roughness: 0.98,
        metalness: 0.0,
      })
    );
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.y = -0.02;
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);

    this.scene.add(this.worldGroup);

    this.tram = new StadlerTangoNF2();
    this.scene.add(this.tram.root);

    this.cameraController = new TramCameraController(
      this.renderer.domElement,
      window.innerWidth / Math.max(1, window.innerHeight)
    );

    this.hud = new TramHud(
      container,
      () => this.toggleCamera(),
      () => this.toggleDoors()
    );

    this.chunkManager = new WorldChunkManager('/data/osm', {
      onChunkLoaded: (key, chunk) => this.handleChunkLoaded(key, chunk),
      onChunkUnloaded: (key) => this.handleChunkUnloaded(key),
    });

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  async start(): Promise<void> {
    const manifest = await this.chunkManager.init();
    this.stops = manifest.stopsSummary;

    const allTrackSegments = await this.chunkManager.loadAllTrackSegments();
    this.allTracks = allTrackSegments;
    const route = extractContinuousRoute(allTrackSegments, { x: 0, z: 0 });
    this.trackPath =
      route.length >= 2
        ? new TrackPath(route, 1.5)
        : new TrackPath(
            [
              { x: 0, z: -200 },
              { x: 0, z: 200 },
            ],
            1.5
          );

    // Spawn tram near Náměstí Republiky (0, 0)
    const startDist = this.trackPath.findClosestDistance(0, 0);
    const clampedStart = Math.max(
      20,
      Math.min(Math.max(20, this.trackPath.totalLength - 20), startDist)
    );
    this.tramState = createInitialTramState(clampedStart);

    const initialPose = computeArticulatedPose(this.trackPath, this.tramState.distance);
    this.tram.updateFromPose(initialPose);
    this.cameraController.update(initialPose);

    await this.chunkManager.updatePosition(initialPose.joint.x, initialPose.joint.z);

    this.lastTimeMs = performance.now();
    this.loop(this.lastTimeMs);
  }

  private handleChunkLoaded(key: string, chunk: OsmChunk): void {
    if (this.chunkGroups.has(key) || this.disposed) {
      return;
    }
    const group = buildChunkGroup(key, chunk, this.allTracks);
    this.chunkGroups.set(key, group);
    this.worldGroup.add(group);
  }

  private handleChunkUnloaded(key: string): void {
    const group = this.chunkGroups.get(key);
    if (!group) {
      return;
    }
    this.worldGroup.remove(group);
    disposeChunkGroup(group);
    this.chunkGroups.delete(key);
  }

  private toggleCamera(): void {
    const mode = this.cameraController.toggleMode();
    this.tram.setCabViewVisibility(mode === 'cab');
  }

  private toggleDoors(): void {
    if (this.doorsOpen) {
      this.doorsOpen = false;
      this.doorHint = '';
      this.tram.setDoorsOpen(false);
      return;
    }
    if (Math.abs(this.tramState.speed) >= 0.35) {
      this.doorHint = 'Zastavte tramvaj před otevřením dveří';
      this.doorHintUntilMs = performance.now() + 2500;
      return;
    }
    this.doorsOpen = true;
    this.doorHint = '';
    this.tram.setDoorsOpen(true);
  }

  private readonly onResize = (): void => {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    this.renderer.setSize(width, height);
    this.cameraController.setAspect(width / height);
  };

  private readonly onKeyDown = (ev: KeyboardEvent): void => {
    switch (ev.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.controls.accelerate = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.controls.brakeOrReverse = true;
        break;
      case 'Space':
        ev.preventDefault();
        this.controls.emergencyBrake = true;
        break;
      case 'KeyC':
        if (!ev.repeat) {
          this.toggleCamera();
        }
        break;
      case 'KeyE':
        if (!ev.repeat) {
          this.toggleDoors();
        }
        break;
    }
  };

  private readonly onKeyUp = (ev: KeyboardEvent): void => {
    switch (ev.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.controls.accelerate = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.controls.brakeOrReverse = false;
        break;
      case 'Space':
        this.controls.emergencyBrake = false;
        break;
    }
  };

  private readonly loop = (nowMs: number): void => {
    if (this.disposed) {
      return;
    }
    this.rafId = requestAnimationFrame(this.loop);

    const dt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;

    const currentControls: TramControls = {
      accelerate: this.controls.accelerate,
      brakeOrReverse: this.controls.brakeOrReverse,
      emergencyBrake: this.controls.emergencyBrake,
      doorsOpen: this.doorsOpen,
    };

    if (this.doorsOpen && (this.controls.accelerate || this.controls.brakeOrReverse)) {
      this.doorHint = 'Zavřete dveře (E) před odjezdem';
      this.doorHintUntilMs = nowMs + 1800;
    } else if (nowMs > this.doorHintUntilMs) {
      this.doorHint = '';
    }

    this.tramState = stepTramPhysics(
      this.tramState,
      currentControls,
      dt,
      this.trackPath.totalLength
    );

    const pose = computeArticulatedPose(this.trackPath, this.tramState.distance);
    this.tram.updateFromPose(pose);
    this.cameraController.update(pose);

    // Keep ground and shadow frustum centered near the tram
    this.groundMesh.position.set(pose.joint.x, -0.02, pose.joint.z);
    this.sunLight.position.set(pose.joint.x + 140, 220, pose.joint.z + 110);
    this.sunLight.target.position.set(pose.joint.x, 0, pose.joint.z);
    this.sunLight.target.updateMatrixWorld();

    void this.chunkManager.updatePosition(pose.joint.x, pose.joint.z);

    const speedKmh = Math.abs(this.tramState.speed) * 3.6;
    const nearest = findNearestStop(pose.joint.x, pose.joint.z, this.stops);
    const stopName = nearest?.name ?? 'Náměstí Republiky';
    const announcement = computeStopAnnouncement(
      this.trackPath,
      this.tramState.distance,
      this.tramState.speed,
      this.stops,
      this.doorsOpen
    );
    const cameraMode = this.cameraController.getMode();
    const loadedChunks = this.chunkManager.getLoadedCount();

    this.hud.update({
      speedKmh,
      stopName,
      stopDistanceMeters: nearest?.distanceMeters ?? null,
      cameraMode,
      throttle: this.tramState.throttle,
      emergencyBrake: this.tramState.emergencyBrake,
      loadedChunks,
      doorsOpen: this.doorsOpen,
      announcementText: announcement.announcementText,
      atStop: announcement.atStop,
      hintText: this.doorHint,
    });

    window.__TRAM_SIM__ = {
      speedKmh: Math.round(speedKmh * 10) / 10,
      stopName,
      cameraMode,
      loadedChunks,
      trackLengthMeters: Math.round(this.trackPath.totalLength),
      doorsOpen: this.doorsOpen,
      announcementText: announcement.announcementText,
    };

    this.renderer.render(this.scene, this.cameraController.camera);
  };

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.cameraController.dispose();
    this.hud.dispose();
    for (const group of this.chunkGroups.values()) {
      disposeChunkGroup(group);
    }
    this.chunkGroups.clear();
    this.renderer.dispose();
  }
}
