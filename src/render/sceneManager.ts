import * as THREE from 'three';
import { TramAudioEngine } from '../audio/tramAudio.ts';
import {
  AiTrafficManager,
  LIGHTING_PRESETS,
  PedestrianSimulation,
  ShiftTimetable,
  TrackNetwork,
  TrafficSignalManager,
  calculateTakeoverRewardCzk,
  createInitialNetworkTramState,
  extractSavedProgressSummary,
  findNearestStop,
  formatHeadlightLabel,
  formatKeyCodeLabel,
  formatSwitchDirectionArrow,
  formatSwitchDirectionLabel,
  getControllerNotchSpec,
  getTramDriveProfile,
  loadKeyBindings,
  loadSaveData,
  nextHeadlightMode,
  nextTimeOfDay,
  resetSaveData,
  resolveDispecerLineTo3DLineId,
  resolveDpoLineShift,
  saveGameData,
  stepControllerNotch,
  type ArticulatedPose,
  type DpoLineDirection,
  type HeadlightMode,
  type KeyBindingMap,
  type NetworkTramState,
  type OstravaSaveData,
  type StopPoint,
  type TimeOfDay,
  type TramControls,
  type TramDriveProfile,
  type TramModelId,
  type UpcomingTramSignal,
  type Vec2,
} from '../core/index.ts';
import { WorldChunkManager } from '../world/chunkManager.ts';
import type { OsmChunk, OsmRoad, OsmTrack } from '../world/osmTypes.ts';
import { computeStopPlatforms } from '../world/stopPlacement.ts';
import { AiTrafficVisualManager } from './aiTrafficVisuals.ts';
import { TramCameraController } from './cameraController.ts';
import { buildChunkGroup, disposeChunkGroup, setChunkNightFactor } from './chunkMeshBuilder.ts';
import { PedestrianVisualManager } from './pedestrians.ts';
import { TramHud, type DriveMode } from '../ui/hud.ts';
import { DispecerScreen, type DispecerTakeoverRequest } from '../ui/dispecer/dispecerScreen.ts';
import { MainMenu, type MainMenuStartSelection } from '../ui/mainMenu.ts';
import { TramMinimap } from '../ui/minimap.ts';
import { SwitchVisualManager } from './switchVisuals.ts';
import { TrafficSignalVisualManager } from './trafficSignalVisuals.ts';
import { StadlerTangoNF2 } from './tramModel.ts';

declare global {
  interface Window {
    __TRAM_SIM__?: {
      speedKmh: number;
      speedLimitKmh: number;
      overspeed: boolean;
      controller: number;
      controllerNotchIndex: number;
      controllerNotchCode: string;
      comfort: number;
      passengerCount: number;
      driverScore: number;
      stopCyclePhase: string;
      formattedDeviation: string;
      nextScheduledStopName: string | null;
      nextScheduledStopDistanceMeters: number | null;
      stopName: string;
      cameraMode: string;
      loadedChunks: number;
      trackLengthMeters: number;
      doorsOpen: boolean;
      announcementText: string;
      switchCount: number;
      nearestSwitch: {
        id: string;
        distanceMeters: number;
        direction: string;
        branchIndex: number;
        locked: boolean;
      } | null;
      upcomingSignal: UpcomingTramSignal | null;
      violationsCount: number;
      intersectionCount: number;
      aiCarCount: number;
      aiTramCount: number;
      pedestriansCount: number;
      driveMode: DriveMode;
      navigationTarget: string | null;
      navigationInstruction: string;
      activeLine: string;
      buseText: string;
      timeOfDay: TimeOfDay;
      headlightMode: HeadlightMode;
      minimapVisible: boolean;
      menuOpen: boolean;
    };
  }
}

export class OstravaSceneManager {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly worldGroup = new THREE.Group();
  private readonly chunkGroups = new Map<string, THREE.Group>();
  private readonly groundMesh: THREE.Mesh;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly streetPointLights: THREE.PointLight[] = [];
  private readonly tram: StadlerTangoNF2;
  private readonly cameraController: TramCameraController;
  private readonly hud: TramHud;
  private readonly mainMenu: MainMenu;
  private readonly dispecerScreen: DispecerScreen;
  private readonly minimap: TramMinimap;
  private readonly chunkManager: WorldChunkManager;
  private readonly audio = new TramAudioEngine();
  private readonly timetable = new ShiftTimetable();

  private trackNetwork!: TrackNetwork;
  private switchVisuals: SwitchVisualManager | null = null;
  private signalManager: TrafficSignalManager | null = null;
  private signalVisuals: TrafficSignalVisualManager | null = null;
  private aiTraffic: AiTrafficManager | null = null;
  private aiTrafficVisuals: AiTrafficVisualManager | null = null;
  private readonly pedestrianSim = new PedestrianSimulation();
  private pedestrianVisuals: PedestrianVisualManager | null = null;
  private prevNosePos: Vec2 | null = null;
  private allTracks: OsmTrack[] = [];
  private allRoads: OsmRoad[] = [];
  private stops: readonly StopPoint[] = [];
  private reachableStops: StopPoint[] = [];
  private driveMode: DriveMode = 'free';
  private selectedDestinationName: string | null = null;
  private activeLineNumber = '2';
  private activeBuseDestination = 'Výškovice';
  private timeOfDay: TimeOfDay = 'day';
  private headlightMode: HeadlightMode = 'low';

  private tramState!: NetworkTramState;
  private lastPose: ArticulatedPose | null = null;
  private lastDoorPhase: 'closed' | 'open' | 'closing' = 'closed';
  private controllerNotchIndex = 0;
  private reverseArmed = false;
  private keyBindings: KeyBindingMap;
  private hasStartedShift = false;
  private activeGameMode: '3d' | 'dispecer' = '3d';
  private minimapBeforeDispecer = true;
  private activeTramProfile: TramDriveProfile = getTramDriveProfile('stadler_nova');
  private takeoverSession: {
    vehicleId: string;
    vehicleName: string;
    modelId: TramModelId;
    lineLabel: string;
    distanceDrivenMeters: number;
    lastPos: Vec2 | null;
  } | null = null;
  private best3DScore = 0;
  private savedTouchMode: boolean | null = null;
  private hasSavedDispecerProgress = false;
  private lastAutosaveMs = 0;
  private networkReadyResolve: (() => void) | null = null;
  private readonly networkReadyPromise = new Promise<void>((resolve) => {
    this.networkReadyResolve = resolve;
  });
  private statusHint = '';
  private statusHintUntilMs = 0;
  private readonly controls: {
    emergencyBrake: boolean;
  } = {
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

    this.hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x475569, 0.95);
    this.scene.add(this.hemiLight);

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

    for (let i = 0; i < 4; i++) {
      const pl = new THREE.PointLight(0xffd98a, 0, 34, 1.7);
      this.scene.add(pl);
      this.streetPointLights.push(pl);
    }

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

    const storage = this.getSafeLocalStorage();
    const savedProgress = loadSaveData(storage);
    if (savedProgress) {
      this.best3DScore = savedProgress.best3DScore;
      this.timeOfDay = savedProgress.settings.timeOfDay;
      this.audio.setMasterVolume(savedProgress.settings.masterVolume);
      this.savedTouchMode = savedProgress.settings.touchMode;
    }

    this.keyBindings = loadKeyBindings(storage);
    this.hud = new TramHud(container, {
      onToggleCamera: () => this.toggleCamera(),
      onToggleDoors: () => this.toggleDoors(),
      onToggleSwitch: () => this.toggleNextSwitch(),
      onRingBell: () => this.ringBell(),
      onDriveModeChange: (mode) => this.setDriveMode(mode),
      onSelectDestination: (stopName) => this.selectDestination(stopName),
      onOpenMenu: () => this.toggleMenu(),
      onToggleMinimap: () => this.toggleMinimap(),
      onCycleTimeOfDay: () => this.cycleTimeOfDay(),
      onCycleHeadlights: () => this.cycleHeadlights(),
      onControllerStepUp: () => {
        this.audio.unlock();
        this.stepControllerUp();
      },
      onControllerStepDown: () => {
        this.audio.unlock();
        this.stepControllerDown();
      },
      onControllerNeutral: () => {
        this.audio.unlock();
        this.setControllerNeutral();
      },
      onEmergencyBrakeChange: (active) => {
        this.audio.unlock();
        this.setEmergencyBrake(active);
      },
      onReturnToDispecer: () => this.returnFromTakeoverToDispecer(),
      onTouchModeChange: (enabled) => {
        this.savedTouchMode = enabled;
        this.persistSave();
      },
    });
    this.hud.setKeyBindings(this.keyBindings);
    if (this.savedTouchMode !== null) {
      this.hud.setTouchMode(this.savedTouchMode);
    }

    this.minimap = new TramMinimap(container);
    this.dispecerScreen = new DispecerScreen(container, {
      onOpenMenu: () => this.toggleMenu(),
      onSwitchTo3D: () => this.exitDispecerMode(),
      onTakeoverVehicle: (req) => void this.startTakeoverShift(req),
      onProgressChanged: () => {
        this.hasSavedDispecerProgress = true;
        this.persistSave(true);
      },
      onResetProgress: () => this.handleResetProgress(),
    });
    if (savedProgress?.dispecer) {
      this.hasSavedDispecerProgress = this.dispecerScreen.importState(savedProgress.dispecer);
    }

    this.mainMenu = new MainMenu(
      container,
      {
        keyBindings: this.keyBindings,
        volume01: this.audio.getMasterVolume(),
        timeOfDay: this.timeOfDay,
        savedProgress: extractSavedProgressSummary(savedProgress),
      },
      {
        onStartShift: (sel) => {
          this.takeoverSession = null;
          this.applyTramProfile('stadler_nova');
          this.exitDispecerMode();
          void this.startLineShift(sel);
        },
        onStartDispecer: () => {
          this.hasSavedDispecerProgress = true;
          this.enterDispecerMode();
          this.persistSave(true);
        },
        onResume: () => this.setTemporaryHint('Směna pokračuje', 1000),
        onSelectTimeOfDay: (time) => {
          this.applyTimeOfDay(time);
          this.persistSave();
        },
        onKeyBindingsChange: (bindings) => {
          this.keyBindings = { ...bindings };
          this.hud.setKeyBindings(this.keyBindings);
        },
        onVolumeChange: (vol01) => {
          this.audio.setMasterVolume(vol01);
          this.persistSave();
        },
        onTestBell: () => {
          this.audio.unlock();
          this.audio.playBell();
        },
        onResetProgress: () => this.handleResetProgress(),
      }
    );

    this.chunkManager = new WorldChunkManager(
      './data/osm',
      {
        onChunkLoaded: (key, chunk) => this.handleChunkLoaded(key, chunk),
        onChunkUnloaded: (key) => this.handleChunkUnloaded(key),
      },
      { loadRadius: 1, unloadRadius: 2 }
    );

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('pointerdown', this.onFirstGesture);
    window.addEventListener('beforeunload', this.onBeforeUnload);
  }

  private readonly onWindowBlur = (): void => {
    this.controls.emergencyBrake = false;
  };

  private readonly onBeforeUnload = (): void => {
    if (this.hasStartedShift || this.hasSavedDispecerProgress) {
      this.persistSave();
    }
  };

  async start(): Promise<void> {
    const manifest = await this.chunkManager.init();
    const [allTrackSegments, nearbyRoads, allStops] = await Promise.all([
      this.chunkManager.loadAllTrackSegments(),
      this.chunkManager.loadRoadsNearTracks(),
      this.chunkManager.loadAllStops(),
    ]);
    this.stops = allStops.length > 0 ? allStops : manifest.stopsSummary;
    this.allTracks = allTrackSegments;
    this.allRoads = nearbyRoads;

    const networkTracks: OsmTrack[] =
      allTrackSegments.length > 0
        ? allTrackSegments
        : [
            {
              id: -1,
              nodeIds: [-1, -2],
              points: [
                [0, -200],
                [0, 200],
              ],
            },
          ];

    this.trackNetwork = TrackNetwork.fromRawTracks(networkTracks);
    this.networkReadyResolve?.();
    const startPos = this.trackNetwork.findInitialSpawnPosition({ x: 205, z: -222 }, 48);
    this.tramState = createInitialNetworkTramState(startPos, 28);

    const orderedStops = this.trackNetwork.getOrderedActiveRouteStops(startPos, this.stops);
    this.timetable.initializeSchedule(orderedStops);

    this.switchVisuals = new SwitchVisualManager(this.trackNetwork, this.allTracks);
    this.scene.add(this.switchVisuals.group);

    this.signalManager = TrafficSignalManager.fromNetworkAndRoads(
      this.trackNetwork,
      this.allRoads,
      this.stops
    );
    this.signalVisuals = new TrafficSignalVisualManager(this.signalManager);
    this.scene.add(this.signalVisuals.group);

    this.lastPose = null;
    const initialPose = this.trackNetwork.computeArticulatedPose(this.tramState.position, null);
    this.lastPose = initialPose;
    this.prevNosePos = { x: initialPose.cabEye.x, z: initialPose.cabEye.z };

    this.aiTraffic = new AiTrafficManager(this.trackNetwork, this.allRoads, initialPose.joint, {
      targetCarCount: 28,
      targetTramCount: 4,
    });
    this.aiTrafficVisuals = new AiTrafficVisualManager();
    this.scene.add(this.aiTrafficVisuals.group);
    this.aiTrafficVisuals.sync(this.aiTraffic.getCars(), this.aiTraffic.getTrams());

    const platforms = computeStopPlatforms(this.stops, this.allTracks);
    this.pedestrianSim.registerPlatforms(platforms);
    this.pedestrianVisuals = new PedestrianVisualManager();
    this.scene.add(this.pedestrianVisuals.group);
    const initPedRes = this.pedestrianSim.step(0.016, {
      tramPos: initialPose.joint,
      tramNosePos: initialPose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose: initialPose,
    });
    if (initPedRes.activeCount >= 0) {
      this.pedestrianVisuals.sync(this.pedestrianSim.getActiveAgents(), 0);
    }

    this.reachableStops = this.trackNetwork.getReachableStops(startPos, this.stops);
    const defaultStop =
      this.reachableStops.find((s) => s.name === 'Hlavní nádraží') ??
      this.reachableStops[0] ??
      null;
    this.selectedDestinationName = defaultStop ? defaultStop.name : null;
    this.hud.setDestinations(
      this.reachableStops.map((s) => s.name),
      this.selectedDestinationName
    );

    this.tram.setBuseDisplay(this.activeLineNumber, this.activeBuseDestination);
    this.tram.setHeadlightMode(this.headlightMode);
    this.applyTimeOfDay(this.timeOfDay);

    this.tram.updateFromPose(initialPose);
    this.cameraController.update(initialPose);

    await this.chunkManager.updatePosition(initialPose.joint.x, initialPose.joint.z);

    this.lastTimeMs = performance.now();
    this.loop(this.lastTimeMs);
  }

  private getSafeLocalStorage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  private async startLineShift(
    selection: MainMenuStartSelection,
    initialPassengers = 24
  ): Promise<void> {
    this.audio.unlock();
    if (!this.trackNetwork) return;

    const shift = resolveDpoLineShift(
      selection.lineId,
      selection.direction,
      this.trackNetwork,
      this.stops
    );

    this.activeLineNumber = shift.lineNumber;
    this.activeBuseDestination = shift.buseDestination;

    this.tramState = createInitialNetworkTramState(shift.spawnPosition, initialPassengers);
    this.controllerNotchIndex = 0;
    this.reverseArmed = false;
    this.controls.emergencyBrake = false;
    this.lastDoorPhase = 'closed';
    this.tram.setDoorsOpen(false);
    this.tram.setBuseDisplay(shift.lineNumber, shift.buseDestination);

    const trackOrdered = this.trackNetwork.getOrderedActiveRouteStops(
      shift.spawnPosition,
      this.stops,
      4500
    );
    const ordered = trackOrdered.length > 0 ? trackOrdered : shift.orderedRouteStops;
    this.timetable.resetShift(shift.lineLabel, ordered, initialPassengers);

    this.driveMode = selection.driveMode;
    this.reachableStops = this.trackNetwork.getReachableStops(shift.spawnPosition, this.stops);
    if (shift.targetStop) {
      const match = this.reachableStops.find((s) => s.name === shift.targetStop!.name);
      this.selectedDestinationName = match?.name ?? shift.targetStop.name;
    }
    this.hud.setDestinations(
      this.reachableStops.map((s) => s.name),
      this.selectedDestinationName
    );

    this.lastPose = null;
    const pose = this.trackNetwork.computeArticulatedPose(this.tramState.position, null);
    this.lastPose = pose;
    this.prevNosePos = { x: pose.cabEye.x, z: pose.cabEye.z };
    this.tram.updateFromPose(pose);
    this.cameraController.update(pose);

    this.applyTimeOfDay(selection.timeOfDay);
    this.hasStartedShift = true;
    this.mainMenu.markStarted();

    await this.chunkManager.updatePosition(pose.joint.x, pose.joint.z);
    this.syncAiRoads();
    this.setTemporaryHint(
      `Zahájena směna: Linka ${shift.lineNumber} → ${shift.destinationName}`,
      3000
    );
  }

  private applyTramProfile(modelId: TramModelId): void {
    this.activeTramProfile = getTramDriveProfile(modelId);
    this.tram.setTramProfile(modelId);
  }

  private async startTakeoverShift(req: DispecerTakeoverRequest): Promise<void> {
    if (!this.trackNetwork) {
      await this.networkReadyPromise;
    }
    this.hasSavedDispecerProgress = true;
    this.applyTramProfile(req.modelId);
    const lineId = resolveDispecerLineTo3DLineId({
      numberLabel: req.lineNumber,
      stopIds: [...req.lineStopIds],
    });
    const direction: DpoLineDirection = req.direction === -1 ? 'reverse' : 'forward';
    const initialPassengers = Math.max(
      8,
      Math.min(this.activeTramProfile.capacity, req.passengersOnBoard || 24)
    );

    this.takeoverSession = {
      vehicleId: req.vehicleId,
      vehicleName: req.vehicleName,
      modelId: req.modelId,
      lineLabel: req.lineName,
      distanceDrivenMeters: 0,
      lastPos: null,
    };

    this.exitDispecerMode();
    await this.startLineShift(
      {
        lineId,
        direction,
        timeOfDay: this.timeOfDay,
        driveMode: 'navigation',
      },
      initialPassengers
    );
    this.setTemporaryHint(
      `Převzato řízení: ${this.activeTramProfile.displayName} (${req.vehicleName}) • Linka ${req.lineNumber}`,
      3600
    );
    this.persistSave(true);
  }

  private returnFromTakeoverToDispecer(): void {
    if (!this.takeoverSession) {
      this.enterDispecerMode();
      return;
    }

    const tt = this.timetable.getSnapshot();
    const reward = calculateTakeoverRewardCzk({
      onTimeStopsServiced: tt.onTimeStopsServiced,
      delayedStopsServiced: tt.delayedStopsServiced,
      passengersServiced: tt.totalPassengersServiced,
      violationsCount: tt.violationsCount,
      distanceDrivenMeters: this.takeoverSession.distanceDrivenMeters,
    });
    this.best3DScore = Math.max(this.best3DScore, Math.round(tt.driverScore));
    const session = this.takeoverSession;
    this.takeoverSession = null;

    this.enterDispecerMode();
    this.dispecerScreen.creditTakeoverEarnings(
      reward.totalCzk,
      tt.totalPassengersServiced,
      session.vehicleId
    );
  }

  private persistSave(includeDispecer = this.hasSavedDispecerProgress): void {
    const data: OstravaSaveData = {
      version: 1,
      savedAtIso: new Date().toISOString(),
      dispecer: includeDispecer ? this.dispecerScreen.exportState() : null,
      best3DScore: this.best3DScore,
      settings: {
        touchMode: this.savedTouchMode,
        timeOfDay: this.timeOfDay,
        masterVolume: this.audio.getMasterVolume(),
      },
    };
    saveGameData(this.getSafeLocalStorage(), data);
    this.mainMenu.setSavedProgress(extractSavedProgressSummary(data));
  }

  private handleResetProgress(): void {
    resetSaveData(this.getSafeLocalStorage());
    this.best3DScore = 0;
    this.hasSavedDispecerProgress = false;
    this.takeoverSession = null;
    this.dispecerScreen.resetGame();
    this.mainMenu.setSavedProgress(extractSavedProgressSummary(null));
  }

  private enterDispecerMode(): void {
    this.audio.unlock();
    if (this.activeGameMode !== 'dispecer') {
      this.minimapBeforeDispecer = this.minimap.isVisible();
    }
    this.activeGameMode = 'dispecer';
    this.hasStartedShift = true;
    this.mainMenu.markStarted();
    this.controls.emergencyBrake = false;
    this.hud.setVisible(false);
    this.minimap.setVisible(false);
    this.dispecerScreen.setVisible(true);
  }

  private exitDispecerMode(): void {
    if (this.activeGameMode === '3d') return;
    this.activeGameMode = '3d';
    this.dispecerScreen.setVisible(false);
    this.hud.setVisible(true);
    this.minimap.setVisible(this.minimapBeforeDispecer);
  }

  private toggleMenu(): void {
    this.audio.unlock();
    if (this.mainMenu.isVisible() && !this.hasStartedShift) {
      return;
    }
    const nextOpen = !this.mainMenu.isVisible();
    if (nextOpen) {
      this.persistSave();
    }
    this.mainMenu.setVisible(nextOpen);
    this.controls.emergencyBrake = false;
  }

  private toggleMinimap(): void {
    this.audio.unlock();
    const visible = this.minimap.toggle();
    this.setTemporaryHint(visible ? 'Minimapa zapnuta (M)' : 'Minimapa skryta (M)', 1200);
  }

  private cycleTimeOfDay(): void {
    this.audio.unlock();
    const next = nextTimeOfDay(this.timeOfDay);
    this.applyTimeOfDay(next);
    this.persistSave();
    this.setTemporaryHint(`Denní doba: ${LIGHTING_PRESETS[next].label}`, 1500);
  }

  private applyTimeOfDay(time: TimeOfDay): void {
    this.timeOfDay = time;
    this.mainMenu.setTimeOfDay(time);
    const preset = LIGHTING_PRESETS[time];

    this.scene.background = new THREE.Color(preset.skyHex);
    this.scene.fog = new THREE.Fog(preset.fogHex, preset.fogNear, preset.fogFar);
    this.hemiLight.color.setHex(preset.hemiSkyHex);
    this.hemiLight.groundColor.setHex(preset.hemiGroundHex);
    this.hemiLight.intensity = preset.hemiIntensity;
    this.sunLight.color.setHex(preset.sunHex);
    this.sunLight.intensity = preset.sunIntensity;
    this.renderer.toneMappingExposure = preset.exposure;

    setChunkNightFactor(preset.nightFactor);
    this.tram.setNightLightingFactor(preset.nightFactor);
  }

  private cycleHeadlights(): void {
    this.audio.unlock();
    this.headlightMode = nextHeadlightMode(this.headlightMode);
    this.tram.setHeadlightMode(this.headlightMode);
    this.setTemporaryHint(`Světla tramvaje: ${formatHeadlightLabel(this.headlightMode)}`, 1400);
  }

  private updateStreetPointLights(px: number, pz: number, nightFactor: number): void {
    if (nightFactor <= 0.1) {
      for (const pl of this.streetPointLights) pl.intensity = 0;
      return;
    }
    const candidates: { x: number; z: number; distSq: number }[] = [];
    for (const group of this.chunkGroups.values()) {
      const lamps = group.userData.lampPositions as readonly Vec2[] | undefined;
      if (!lamps) continue;
      for (const lamp of lamps) {
        const dx = lamp.x - px;
        const dz = lamp.z - pz;
        const dSq = dx * dx + dz * dz;
        if (dSq < 130 * 130) {
          candidates.push({ x: lamp.x, z: lamp.z, distSq: dSq });
        }
      }
    }
    candidates.sort((a, b) => a.distSq - b.distSq);
    const intensity = 20 * nightFactor;
    for (let i = 0; i < this.streetPointLights.length; i++) {
      const pl = this.streetPointLights[i];
      const c = candidates[i];
      if (c) {
        pl.position.set(c.x, 5.7, c.z);
        pl.intensity = intensity;
      } else {
        pl.intensity = 0;
      }
    }
  }

  private filterNearChunk<T extends { points: readonly (readonly [number, number])[] }>(
    items: readonly T[],
    chunk: OsmChunk,
    margin = 160
  ): T[] {
    const minX = chunk.cx * chunk.chunkSize - margin;
    const maxX = (chunk.cx + 1) * chunk.chunkSize + margin;
    const minZ = chunk.cz * chunk.chunkSize - margin;
    const maxZ = (chunk.cz + 1) * chunk.chunkSize + margin;
    return items.filter((item) =>
      item.points.some(([px, pz]) => px >= minX && px <= maxX && pz >= minZ && pz <= maxZ)
    );
  }

  private syncAiRoads(): void {
    if (!this.aiTraffic || !this.tramState) return;
    const pose = this.trackNetwork.computeArticulatedPose(this.tramState.position, this.lastPose);
    const loadedRoads = this.chunkManager.getLoadedRoads();
    const merged = loadedRoads.length > 0 ? loadedRoads : this.allRoads;
    this.aiTraffic.setActiveRoads(merged, pose.joint);
  }

  private handleChunkLoaded(key: string, chunk: OsmChunk): void {
    if (this.chunkGroups.has(key) || this.disposed) {
      return;
    }
    const localTracks = this.filterNearChunk(this.allTracks, chunk, 160);
    const localRoads = this.filterNearChunk(
      chunk.roads.length > 0 ? [...chunk.roads, ...this.allRoads] : this.allRoads,
      chunk,
      160
    );
    const group = buildChunkGroup(key, chunk, localTracks, localRoads);
    this.chunkGroups.set(key, group);
    this.worldGroup.add(group);
    this.syncAiRoads();
  }

  private handleChunkUnloaded(key: string): void {
    const group = this.chunkGroups.get(key);
    if (!group) {
      return;
    }
    this.worldGroup.remove(group);
    disposeChunkGroup(group);
    this.chunkGroups.delete(key);
    this.syncAiRoads();
  }

  private readonly onFirstGesture = (): void => {
    this.audio.unlock();
  };

  private toggleCamera(): void {
    this.audio.unlock();
    const mode = this.cameraController.toggleMode();
    this.tram.setCabViewVisibility(mode === 'cab');
  }

  private ringBell(): void {
    this.audio.unlock();
    this.audio.playBell();
    this.setTemporaryHint('Zvonek tramvaje', 900);
  }

  private toggleDoors(): void {
    this.audio.unlock();
    const res = this.timetable.requestToggleDoors(this.tramState.speed);
    if (!res.ok) {
      this.setTemporaryHint(res.message, 2400);
      return;
    }
    if (res.event === 'opened') {
      this.tram.setDoorsOpen(true);
      this.setTemporaryHint(res.message, 2200);
    } else if (res.event === 'closing_started') {
      this.audio.playDoorWarning();
      this.setTemporaryHint(res.message, 1500);
    }
  }

  private toggleNextSwitch(): void {
    this.audio.unlock();
    if (!this.trackNetwork || !this.tramState) {
      return;
    }
    const result = this.trackNetwork.toggleNextSwitch(this.tramState.position);
    if (result.reason === 'occupied') {
      this.setTemporaryHint('Výhybka zablokována – podvozek tramvaje stojí na výhybce', 2500);
      return;
    }
    if (result.reason === 'none_ahead') {
      this.setTemporaryHint('Žádná výhybka do 150 m před tramvají', 2200);
      return;
    }
    const upcoming = this.trackNetwork.findUpcomingSwitch(this.tramState.position);
    this.switchVisuals?.sync(upcoming?.locked ? upcoming.switchId : null);

    // Sync upcoming timetable stops with the newly chosen track branch
    const orderedStops = this.trackNetwork.getOrderedActiveRouteStops(
      this.tramState.position,
      this.stops
    );
    this.timetable.syncRouteStops(orderedStops);

    if (result.newDirection) {
      const arrow = formatSwitchDirectionArrow(result.newDirection);
      const label = formatSwitchDirectionLabel(result.newDirection);
      this.setTemporaryHint(`Výhybka přehozena: ${arrow} ${label}`, 1600);
    }
  }

  private setDriveMode(mode: DriveMode): void {
    this.audio.unlock();
    this.driveMode = mode;
    if (mode === 'navigation' && this.trackNetwork && this.tramState) {
      this.reachableStops = this.trackNetwork.getReachableStops(
        this.tramState.position,
        this.stops
      );
      if (
        !this.selectedDestinationName ||
        !this.reachableStops.some((s) => s.name === this.selectedDestinationName)
      ) {
        const preferred =
          this.reachableStops.find((s) => s.name === 'Hlavní nádraží') ??
          this.reachableStops[0] ??
          null;
        this.selectedDestinationName = preferred ? preferred.name : null;
      }
      this.hud.setDestinations(
        this.reachableStops.map((s) => s.name),
        this.selectedDestinationName
      );
    }
  }

  private selectDestination(stopName: string): void {
    this.selectedDestinationName = stopName;
  }

  private setTemporaryHint(text: string, durationMs: number): void {
    this.statusHint = text;
    this.statusHintUntilMs = performance.now() + durationMs;
  }

  private stepControllerUp(): void {
    if (this.lastDoorPhase !== 'closed') {
      this.setTemporaryHint(
        `Zavřete dveře (${formatKeyCodeLabel(this.keyBindings.toggleDoors)}) před odjezdem`,
        1800
      );
      return;
    }
    this.controllerNotchIndex = stepControllerNotch(this.controllerNotchIndex, 'step_up');
    if (this.controllerNotchIndex >= 0) {
      this.reverseArmed = false;
    }
  }

  private stepControllerDown(): void {
    if (this.lastDoorPhase !== 'closed') {
      this.setTemporaryHint(
        `Zavřete dveře (${formatKeyCodeLabel(this.keyBindings.toggleDoors)}) před odjezdem`,
        1800
      );
      return;
    }
    this.controllerNotchIndex = stepControllerNotch(this.controllerNotchIndex, 'step_down');
    if (this.controllerNotchIndex < 0 && Math.abs(this.tramState.speed) <= 0.15) {
      this.reverseArmed = true;
    }
  }

  private setControllerNeutral(): void {
    this.controllerNotchIndex = stepControllerNotch(this.controllerNotchIndex, 'coast_neutral');
    this.reverseArmed = false;
  }

  private setEmergencyBrake(active: boolean): void {
    this.controls.emergencyBrake = active;
    if (active) {
      this.controllerNotchIndex = 0;
      this.reverseArmed = false;
    }
  }

  private readonly onResize = (): void => {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    this.renderer.setSize(width, height);
    this.cameraController.setAspect(width / height);
    this.dispecerScreen.resize();
  };

  private isFallbackCodeUnbound(code: string): boolean {
    return !Object.values(this.keyBindings).includes(code);
  }

  private readonly onKeyDown = (ev: KeyboardEvent): void => {
    this.audio.unlock();

    if (this.mainMenu.isListeningForKey()) {
      return;
    }

    if (ev.code === 'Escape') {
      if (!ev.repeat) {
        if (this.activeGameMode === 'dispecer' && this.dispecerScreen.closeModalsOnEscape()) {
          return;
        }
        this.toggleMenu();
      }
      return;
    }

    if (this.mainMenu.isVisible() || this.activeGameMode === 'dispecer') {
      return;
    }

    const activeEl = ev.target instanceof HTMLElement ? ev.target : null;
    if (
      activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.tagName === 'SELECT')
    ) {
      return;
    }

    const kb = this.keyBindings;
    const isUp = ev.code === kb.controllerUp || (ev.code === 'ArrowUp' && this.isFallbackCodeUnbound('ArrowUp'));
    const isDown =
      ev.code === kb.controllerDown || (ev.code === 'ArrowDown' && this.isFallbackCodeUnbound('ArrowDown'));
    const isNeutral =
      ev.code === kb.controllerNeutral || (ev.code === 'KeyX' && this.isFallbackCodeUnbound('KeyX'));

    if (isUp) {
      ev.preventDefault();
      if (!ev.repeat) {
        this.stepControllerUp();
      }
      return;
    }

    if (isDown) {
      ev.preventDefault();
      if (!ev.repeat) {
        this.stepControllerDown();
      }
      return;
    }

    if (isNeutral) {
      if (!ev.repeat) {
        this.setControllerNeutral();
      }
      return;
    }

    if (ev.code === kb.emergencyBrake) {
      ev.preventDefault();
      this.setEmergencyBrake(true);
      return;
    }

    if (ev.repeat) {
      return;
    }

    if (ev.code === kb.toggleCamera) {
      ev.preventDefault();
      this.toggleCamera();
    } else if (ev.code === kb.toggleDoors) {
      ev.preventDefault();
      this.toggleDoors();
    } else if (ev.code === kb.toggleSwitch) {
      ev.preventDefault();
      this.toggleNextSwitch();
    } else if (ev.code === kb.ringBell) {
      ev.preventDefault();
      this.ringBell();
    } else if (ev.code === kb.toggleMinimap) {
      ev.preventDefault();
      this.toggleMinimap();
    } else if (ev.code === kb.cycleTimeOfDay) {
      ev.preventDefault();
      this.cycleTimeOfDay();
    } else if (ev.code === kb.cycleHeadlights) {
      ev.preventDefault();
      this.cycleHeadlights();
    }
  };

  private readonly onKeyUp = (ev: KeyboardEvent): void => {
    if (ev.code === this.keyBindings.emergencyBrake) {
      this.controls.emergencyBrake = false;
    }
  };

  private readonly loop = (nowMs: number): void => {
    if (this.disposed) {
      return;
    }
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    const menuOpen = this.mainMenu.isVisible();
    if (this.activeGameMode === 'dispecer') {
      this.audio.update({
        dt: 0.016,
        speedMs: 0,
        controller: 0,
        braking: false,
        magneticBrake: false,
        inSwitchZone: false,
      });
      this.dispecerScreen.stepAndRender(rawDt, nowMs, menuOpen);
      if (nowMs - this.lastAutosaveMs >= 30_000 && (this.hasStartedShift || this.hasSavedDispecerProgress)) {
        this.lastAutosaveMs = nowMs;
        this.persistSave();
      }
      return;
    }

    const dt = menuOpen ? 0 : rawDt;

    const doorsOpenNow = this.lastDoorPhase !== 'closed';
    if (doorsOpenNow) {
      if (this.controllerNotchIndex > 0) {
        this.controllerNotchIndex = 0;
      }
      this.reverseArmed = false;
    }
    if (this.tramState.speed > 0.15 && this.controllerNotchIndex < 0) {
      this.reverseArmed = false;
    }

    const notchSpec = getControllerNotchSpec(this.controllerNotchIndex);
    const currentControls: TramControls = {
      accelerate: false,
      brakeOrReverse: false,
      emergencyBrake: this.controls.emergencyBrake,
      targetController: notchSpec.value,
      allowReverse: this.reverseArmed,
      doorsOpen: doorsOpenNow,
      passengerCount: this.tramState.passengerCount,
    };

    if (nowMs > this.statusHintUntilMs) {
      this.statusHint = '';
    }

    this.tramState = this.trackNetwork.stepTram(
      this.tramState,
      currentControls,
      dt,
      this.activeTramProfile.physicsOverrides
    );
    const pose = this.trackNetwork.computeArticulatedPose(this.tramState.position, this.lastPose);
    this.lastPose = pose;
    this.tram.updateFromPose(pose);
    this.cameraController.update(pose);

    if (this.takeoverSession && dt > 0) {
      if (this.takeoverSession.lastPos) {
        this.takeoverSession.distanceDrivenMeters += Math.hypot(
          pose.joint.x - this.takeoverSession.lastPos.x,
          pose.joint.z - this.takeoverSession.lastPos.z
        );
      }
      this.takeoverSession.lastPos = { x: pose.joint.x, z: pose.joint.z };
    }

    if (this.signalManager) {
      this.signalManager.step(dt, this.trackNetwork.getSwitches());
      const currNose: Vec2 = { x: pose.cabEye.x, z: pose.cabEye.z };
      if (this.prevNosePos) {
        const violation = this.signalManager.checkRedLightViolation(
          this.prevNosePos,
          currNose,
          this.tramState.speed
        );
        if (violation) {
          this.timetable.recordViolation(violation.pointsPenalty, violation.reason);
          this.audio.playDoorWarning();
          this.setTemporaryHint(
            `Přestupek: ${violation.reason} (-${violation.pointsPenalty} b.)`,
            3800
          );
        }
      }
      this.prevNosePos = currNose;
      this.signalVisuals?.sync(this.signalManager, pose.joint);
    }

    if (this.aiTraffic && this.signalManager) {
      this.aiTraffic.step(dt, pose, this.signalManager);
      this.aiTrafficVisuals?.sync(this.aiTraffic.getCars(), this.aiTraffic.getTrams());
    }

    const orderedStops = this.trackNetwork.getOrderedActiveRouteStops(
      this.tramState.position,
      this.stops
    );
    const tt = this.timetable.step(
      dt,
      pose.joint,
      this.tramState.speed,
      orderedStops,
      this.tramState.overspeed,
      this.tramState.comfort,
      formatKeyCodeLabel(this.keyBindings.toggleDoors)
    );
    if (tt.doorPhase !== this.lastDoorPhase) {
      this.lastDoorPhase = tt.doorPhase;
    }
    this.tram.updateDoors(dt, tt.doorPhase);

    const pedRes = this.pedestrianSim.step(dt, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: this.tramState.speed,
      doorsOpen: tt.doorPhase === 'open',
      activeStopId: tt.activeStopId,
      pose,
    });
    const pedNetDelta = pedRes.boardedDelta - pedRes.alightedDelta;
    if (pedRes.boardedDelta > 0) {
      this.timetable.recordBoardedPassengers(pedRes.boardedDelta);
    }
    const livePassengerCount =
      pedNetDelta !== 0
        ? this.timetable.applyLivePassengerDelta(pedNetDelta)
        : tt.passengerCount;
    this.pedestrianVisuals?.sync(this.pedestrianSim.getActiveAgents(), nowMs * 0.001);

    this.tramState = {
      ...this.tramState,
      passengerCount: livePassengerCount,
    };

    const upcomingSwitch = this.trackNetwork.findUpcomingSwitch(this.tramState.position);
    this.switchVisuals?.sync(upcomingSwitch?.locked ? upcomingSwitch.switchId : null);

    if (menuOpen) {
      this.audio.update({
        dt: 0.016,
        speedMs: 0,
        controller: 0,
        braking: false,
        magneticBrake: false,
        inSwitchZone: false,
      });
    } else {
      this.audio.update({
        dt,
        speedMs: this.tramState.speed,
        controller: this.tramState.controller,
        braking: this.tramState.braking,
        magneticBrake: this.tramState.magneticBrakeActive,
        inSwitchZone: this.tramState.inSwitchOrCurveZone,
      });
    }

    // Keep ground, dynamic street lights, and shadow frustum centered near the tram
    const preset = LIGHTING_PRESETS[this.timeOfDay];
    this.groundMesh.position.set(pose.joint.x, -0.02, pose.joint.z);
    this.sunLight.position.set(
      pose.joint.x + preset.sunOffset[0],
      preset.sunOffset[1],
      pose.joint.z + preset.sunOffset[2]
    );
    this.sunLight.target.position.set(pose.joint.x, 0, pose.joint.z);
    this.sunLight.target.updateMatrixWorld();
    this.updateStreetPointLights(pose.joint.x, pose.joint.z, preset.nightFactor);

    void this.chunkManager.updatePosition(pose.joint.x, pose.joint.z);

    const speedKmh = Math.abs(this.tramState.speed) * 3.6;
    const nearest = findNearestStop(pose.joint.x, pose.joint.z, this.stops);
    const stopName = nearest?.name ?? 'Náměstí Republiky';
    const announcement = this.trackNetwork.computeStopAnnouncement(
      this.tramState.position,
      this.tramState.speed,
      this.stops,
      tt.doorsOpen
    );

    let navigationInstruction = '';
    let navigationAligned = true;
    if (this.driveMode === 'navigation' && this.selectedDestinationName) {
      const targetStop = this.reachableStops.find((s) => s.name === this.selectedDestinationName);
      if (targetStop) {
        const guidance = this.trackNetwork.computeRouteGuidance(
          this.tramState.position,
          targetStop
        );
        navigationInstruction = guidance.instructionText;
        navigationAligned = guidance.alreadyAligned;
      }
    }

    const cameraMode = this.cameraController.getMode();
    const loadedChunks = this.chunkManager.getLoadedCount();
    const upcomingSignal = this.signalManager
      ? this.signalManager.findUpcomingTramSignal(this.tramState.position, this.trackNetwork)
      : null;

    this.tram.updateCabInstruments({
      speedKmh,
      speedLimitKmh: this.tramState.speedLimitKmh,
      overspeed: this.tramState.overspeed,
      doorPhase: tt.doorPhase,
      controller: this.tramState.controller,
      magneticBrakeActive: this.tramState.magneticBrakeActive,
      upcomingSignal,
    });

    this.minimap.update({
      playerX: pose.joint.x,
      playerZ: pose.joint.z,
      playerHeading: pose.frontSection.heading,
      network: this.trackNetwork,
      stops: this.stops,
      intersections: this.signalManager?.getIntersections() ?? [],
      aiTrams: this.aiTraffic?.getTrams() ?? [],
      lockedSwitchId: upcomingSwitch?.locked ? upcomingSwitch.switchId : null,
      routeEdgeIds: this.trackNetwork.getRouteEdgeIdsAhead(this.tramState.position, 400),
    });

    if (Math.round(tt.driverScore) > this.best3DScore) {
      this.best3DScore = Math.round(tt.driverScore);
    }
    if (nowMs - this.lastAutosaveMs >= 30_000 && (this.hasStartedShift || this.hasSavedDispecerProgress)) {
      this.lastAutosaveMs = nowMs;
      this.persistSave();
    }

    const takeoverEarnings = this.takeoverSession
      ? calculateTakeoverRewardCzk({
          onTimeStopsServiced: tt.onTimeStopsServiced,
          delayedStopsServiced: tt.delayedStopsServiced,
          passengersServiced: tt.totalPassengersServiced,
          violationsCount: tt.violationsCount,
          distanceDrivenMeters: this.takeoverSession.distanceDrivenMeters,
        }).totalCzk
      : 0;

    this.hud.update({
      speedKmh,
      speedLimitKmh: this.tramState.speedLimitKmh,
      overspeed: this.tramState.overspeed,
      inSwitchOrCurveZone: this.tramState.inSwitchOrCurveZone,
      upcomingSpeedLimit: this.tramState.upcomingSpeedLimit,
      speedLimitGraceActive: this.tramState.speedLimitGraceRemainingSec > 0,
      controller: this.tramState.controller,
      controllerNotchIndex: this.controllerNotchIndex,
      reversing: this.tramState.speed < -0.05 || this.reverseArmed,
      magneticBrakeActive: this.tramState.magneticBrakeActive,
      comfort: this.tramState.comfort,
      passengerCount: livePassengerCount,
      driverScore: tt.driverScore,
      lineLabel: tt.lineLabel,
      doorPhase: tt.doorPhase,
      doorsOpen: tt.doorsOpen,
      stopCyclePhase: tt.stopCyclePhase,
      boardingRemainingSec: tt.boardingRemainingSec,
      boardingTotalSec: tt.boardingTotalSec,
      scheduleDeviationSec: tt.scheduleDeviationSec,
      formattedDeviation: tt.formattedDeviation,
      nextScheduledStopName: tt.nextScheduledStopName,
      nextScheduledStopDistanceMeters: tt.nextScheduledStopDistanceMeters,
      stopCycleMessage: tt.stopCycleMessage,
      stopName,
      stopDistanceMeters: nearest?.distanceMeters ?? null,
      cameraMode,
      throttle: this.tramState.throttle,
      emergencyBrake: this.tramState.emergencyBrake,
      loadedChunks,
      announcementText: announcement.announcementText,
      atStop: announcement.atStop,
      hintText: this.statusHint,
      upcomingSwitch,
      upcomingSignal,
      violationsCount: tt.violationsCount,
      lastViolationText: tt.lastViolationText,
      driveMode: this.driveMode,
      navigationTarget: this.selectedDestinationName,
      navigationInstruction,
      navigationAligned,
      timeOfDay: this.timeOfDay,
      headlightMode: this.headlightMode,
      minimapVisible: this.minimap.isVisible(),
      tramDisplayName: this.activeTramProfile.displayName,
      dispecerTakeover: this.takeoverSession
        ? {
            active: true,
            earningsCzk: takeoverEarnings,
            vehicleLabel: this.takeoverSession.vehicleName,
          }
        : null,
    });

    const totalTrackLen = this.trackNetwork
      .getEdges()
      .reduce((sum, edge) => sum + edge.length, 0);

    window.__TRAM_SIM__ = {
      speedKmh: Math.round(speedKmh * 10) / 10,
      speedLimitKmh: this.tramState.speedLimitKmh,
      overspeed: this.tramState.overspeed,
      controller: Math.round(this.tramState.controller * 100) / 100,
      controllerNotchIndex: this.controllerNotchIndex,
      controllerNotchCode: notchSpec.code,
      comfort: Math.round(this.tramState.comfort),
      passengerCount: livePassengerCount,
      driverScore: tt.driverScore,
      stopCyclePhase: tt.stopCyclePhase,
      formattedDeviation: tt.formattedDeviation,
      nextScheduledStopName: tt.nextScheduledStopName,
      nextScheduledStopDistanceMeters: tt.nextScheduledStopDistanceMeters,
      stopName,
      cameraMode,
      loadedChunks,
      trackLengthMeters: Math.round(totalTrackLen),
      doorsOpen: tt.doorsOpen,
      announcementText: announcement.announcementText,
      switchCount: this.trackNetwork.getSwitches().length,
      nearestSwitch: upcomingSwitch
        ? {
            id: upcomingSwitch.switchId,
            distanceMeters: upcomingSwitch.distanceMeters,
            direction: upcomingSwitch.direction,
            branchIndex: upcomingSwitch.activeBranchIndex,
            locked: upcomingSwitch.locked,
          }
        : null,
      upcomingSignal,
      violationsCount: tt.violationsCount,
      intersectionCount: this.signalManager?.getIntersections().length ?? 0,
      aiCarCount: this.aiTraffic?.getCars().length ?? 0,
      aiTramCount: this.aiTraffic?.getTrams().length ?? 0,
      pedestriansCount: this.pedestrianSim.getActiveAgents().length,
      driveMode: this.driveMode,
      navigationTarget: this.selectedDestinationName,
      navigationInstruction,
      activeLine: this.activeLineNumber,
      buseText: `${this.activeLineNumber} ${this.activeBuseDestination}`,
      timeOfDay: this.timeOfDay,
      headlightMode: this.headlightMode,
      minimapVisible: this.minimap.isVisible(),
      menuOpen,
    };

    this.renderer.render(this.scene, this.cameraController.camera);
  };

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('pointerdown', this.onFirstGesture);
    window.removeEventListener('beforeunload', this.onBeforeUnload);
    this.audio.dispose();
    this.cameraController.dispose();
    this.hud.dispose();
    this.dispecerScreen.dispose();
    this.minimap.dispose();
    this.mainMenu.dispose();
    this.switchVisuals?.dispose();
    this.signalVisuals?.dispose();
    this.aiTrafficVisuals?.dispose();
    this.pedestrianVisuals?.dispose();
    for (const group of this.chunkGroups.values()) {
      disposeChunkGroup(group);
    }
    this.chunkGroups.clear();
    this.renderer.dispose();
  }
}
