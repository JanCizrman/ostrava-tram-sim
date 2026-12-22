import * as THREE from 'three';
import {
  ATMOSPHERE_PRESETS,
  DEFAULT_GRAPHICS_PRESET_ID,
  DEFAULT_TRAM_CONFIG,
  GRAPHICS_PRESETS,
  GRAPHICS_STORAGE_KEY,
  DEFAULT_TRAM_WALK_LAYOUT,
  FIRST_AID_STEP_LABELS,
  ChunkWorkScheduler,
  FrameProfiler,
  LoadingStateMachine,
  OnFootTaskManager,
  PedestrianSimulation,
  SELECTABLE_3D_TRAM_MODELS,
  ShiftTimetable,
  TrackNetwork,
  TrafficSignalManager,
  TramAudioEngine,
  applyCareerXp,
  applyCheatPhysicsOverrides,
  buildCrosswalksFromIntersections,
  buildCabDisplaySnapshot,
  buildTramSectionObbs,
  calculateTakeoverRewardCzk,
  canLeaveCab,
  clockTimeToDayProgress01,
  computeCabBacklightFactor,
  computeDriverReport,
  computeSnappedShadowTarget,
  createDefaultCareerState,
  createDefaultCheatState,
  createInitialNetworkTramState,
  createIzsTrackerState,
  createWiperState,
  detectTramCollisions,
  earningsMultiplier,
  evaluateDerailment,
  evaluatePlayerIzsInteraction,
  executeDevCommand,
  extractSavedProgressSummary,
  findNearestStop,
  findPlatformAlignedSpawnForCandidates,
  findRerailOffset,
  generateRandomShiftSeed,
  formatHeadlightLabel,
  formatKeyCodeLabel,
  formatSwitchDirectionArrow,
  formatSwitchDirectionLabel,
  formatUtcDateKey,
  formatWiperModeLabel,
  getActiveChallenges,
  getAtmospherePreset,
  getControllerNotchSpec,
  getGraphicsPreset,
  getMissionById,
  getTramDriveProfile,
  interpolateAtmosphereByClock,
  isDerailmentSuppressed,
  isEmergencyBrakeKey,
  isNewLineRecord,
  isPenaltySuppressed,
  isTramUnlocked,
  loadGraphicsPresetPreference,
  loadKeyBindings,
  loadSaveData,
  nextAtmosphere,
  nextCabWiperMode,
  nextHeadlightMode,
  resetCheatsForNewShift,
  resetSaveData,
  resolveDispecerLineTo3DLineId,
  resolveDpoLineShift,
  resolveEffectiveSpeedLimitKmh,
  resolveTramAudioProfile,
  saveGameData,
  saveGraphicsPresetPreference,
  shouldLoadHeroExoticVehicle,
  shouldPersistShiftProgress,
  shouldShowCollisionAvertedHint,
  stepControllerNotch,
  stepGlassDrops,
  stepWipers,
  type ArticulatedPose,
  type AtmosphereId,
  type AtmospherePreset,
  type CareerState,
  type CheatState,
  type ChunkFocusPose,
  type CollisionEvent,
  type DevConsoleCommandResult,
  type DpoLineDirection,
  type GraphicsPresetId,
  type HeadlightMode,
  type KeyBindingMap,
  type MissionDefinition,
  type NetworkTramPosition,
  type NetworkTramState,
  type OnFootTask,
  type OstravaSaveData,
  type PedestrianWeatherKind,
  type RealismMode,
  type SavedLineRecord,
  type SessionKind,
  type ShiftEventsPlan,
  type StopPoint,
  type SwitchDirection,
  type TimeOfDay,
  type TramControls,
  type TramDriveProfile,
  type TramModelId,
  type UpcomingTramSignal,
  type Vec2,
  type WiperState,
} from '../core/index.ts';
import { WorldChunkManager, getChunkKey, worldToChunkCoords } from '../world/chunkManager.ts';
import { WorldHazardManager } from '../world/hazards.ts';
import { OstravaLandmarksManager } from '../world/landmarks.ts';
import type { OsmChunk, OsmRoad, OsmTrack } from '../world/osmTypes.ts';
import { computeStopPlatforms, type PlacedPlatform } from '../world/stopPlacement.ts';
import { WorldAiTramController } from '../world/aiTrams.ts';
import { WorldRoadTrafficController } from '../world/traffic.ts';
import { AiTrafficVisualManager } from './aiTrafficVisuals.ts';
import { TramCameraController } from './cameraController.ts';
import {
  createIncrementalChunkBuildJob,
  createIncrementalChunkDisposeJob,
  disposeChunkGroup,
  getChunkPrewarmMaterialSpecs,
  initRealPbrMaterials,
  setChunkAtmosphere,
} from './chunkMeshBuilder.ts';
import { ElpBoardManager } from './elpBoards.ts';
import { DerailmentController } from './derailmentController.ts';
import { ProceduralEnvironmentManager } from './environment.ts';
import { GameplaySession } from './gameplaySession.ts';
import { OnFootModeController, type OnFootUpdateResult } from './onFootMode.ts';
import { OnFootTaskVisuals } from './onFootTaskVisuals.ts';
import { PantographSparkSystem } from './pantographSparks.ts';
import { getCachedPbrTextureSet } from './pbrTextures.ts';
import { PedestrianVisualManager } from './pedestrianVisuals.ts';
import { PhotoModeController } from './photoMode.ts';
import {
  GROUND_PLANE_SIZE,
  SURFACE_RENDER_ORDER,
  Y_GROUND_BASE,
  snapGroundCoordinate,
} from './surfaceLayers.ts';
import { PlayerModel } from './playerModel.ts';
import { PostProcessingPipeline } from './postProcessing.ts';
import { SandParticleSystem } from './sandParticles.ts';
import { SideMirrorRenderer } from './sideMirror.ts';
import { SwitchVisualManager } from './switchVisuals.ts';
import { getSharedTextureLibrary } from './textures.ts';
import { setPbrTexturesAnisotropy } from './pbrTextures.ts';
import { TrafficSignalVisualManager } from './trafficSignalVisuals.ts';
import { StadlerTangoNF2 } from './tramModel.ts';
import { WeatherParticleSystem } from './weatherParticles.ts';
import { TramHud, type DriveMode } from '../ui/hud.ts';
import { DispecerScreen, type DispecerTakeoverRequest } from '../ui/dispecer/dispecerScreen.ts';
import { DriverReportModal } from '../ui/driverReportModal.ts';
import { IncidentModal } from '../ui/incidentModal.ts';
import { MainMenu, type MainMenuStartSelection } from '../ui/mainMenu.ts';
import { LoadingScreen } from '../ui/loadingScreen.ts';
import { DevConsoleOverlay, type DevConsoleQuickAction } from '../ui/devConsoleOverlay.ts';
import {
  installTramQaApi,
  parseQaSeedParam,
  parseQaStopParam,
  resolveStopForTeleport,
  uninstallTramQaApi,
  type TramQaStateSnapshot,
  type TramQaTeleportResult,
} from './qaApi.ts';
import {
  getCachedHeroVehicleAsset,
  getCachedVehicleModelLibrary,
  initHeroVehicleModel,
  initVehicleModels,
} from './vehicleModels.ts';
import { TramMinimap } from '../ui/minimap.ts';
import { MissionTracker } from '../ui/missionTracker.ts';
import { OnFootHud } from '../ui/onFootHud.ts';
import { CareerPanel, showPromotion } from '../ui/careerModal.ts';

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
      atmosphere: AtmosphereId;
      graphicsPreset: GraphicsPresetId;
      christmasLights: boolean;
      audioMuted: boolean;
      drawCalls: number;
      triangles: number;
      fps: number;
      headlightMode: HeadlightMode;
      minimapVisible: boolean;
      cleanCabMode: boolean;
      menuOpen: boolean;
    };
  }
}

export class OstravaSceneManager {
  private readonly containerEl: HTMLElement;
  private career: CareerState = createDefaultCareerState();
  private readonly gameplaySession = new GameplaySession();
  private readonly careerPanel: CareerPanel;
  private readonly missionTracker: MissionTracker;
  private lastTrackerSyncMs = 0;
  private lastShiftOptions: { sessionKind?: SessionKind; mission?: MissionDefinition; atmosphere?: AtmosphereId } | undefined;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly worldGroup = new THREE.Group();
  private readonly chunkGroups = new Map<string, THREE.Group>();
  private readonly frameProfiler = new FrameProfiler(180, 33, 10_000);
  private readonly chunkScheduler = new ChunkWorkScheduler<THREE.Group>({
    buildBudgetMs: 2.6,
    disposeBudgetMs: 1.5,
    chunkSize: 512,
  });
  private immediateSyncChunkKey: string | null = null;
  private aiRoadsDirty = false;
  private lastAiRoadsSyncMs = 0;
  private skipNextProfilerFrame = true;
  private lastProfilerRafMs = 0;
  private cachedTotalTrackLengthMeters = 0;
  private readonly chunkFocusScratch: ChunkFocusPose = { x: 0, z: 0, heading: 0, speedMs: 0 };
  private readonly currNoseScratch: { x: number; z: number } = { x: 0, z: 0 };
  private readonly playerVelScratch: { x: number; z: number } = { x: 0, z: 0 };
  private readonly lampTopDistSq = new Float64Array(8);
  private readonly lampTopX = new Float64Array(8);
  private readonly lampTopZ = new Float64Array(8);
  private tramSimDebugSnapshot: NonNullable<Window['__TRAM_SIM__']> | null = null;
  private tramSimNearestSwitchScratch: NonNullable<
    NonNullable<Window['__TRAM_SIM__']>['nearestSwitch']
  > = { id: '', distanceMeters: 0, direction: '', branchIndex: 0, locked: false };
  private readonly groundMesh: THREE.Mesh;
  private readonly groundMat: THREE.MeshStandardMaterial;
  private readonly groundVariationUniform = { value: 1.0 };
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly streetPointLights: THREE.PointLight[] = [];
  private readonly tram: StadlerTangoNF2;
  private readonly cameraController: TramCameraController;
  private readonly envManager: ProceduralEnvironmentManager;
  private readonly postProcessing: PostProcessingPipeline;
  private readonly weatherParticles = new WeatherParticleSystem();
  private readonly hud: TramHud;
  private readonly loadingMachine = new LoadingStateMachine(0);
  private readonly loadingScreen: LoadingScreen;
  private pbrInitPromise: Promise<void> = Promise.resolve();
  private vehicleModelsPromise: Promise<void> = Promise.resolve();
  private activeLineStops: StopPoint[] = [];
  private readonly mainMenu: MainMenu;
  private readonly driverReportModal: DriverReportModal;
  private readonly incidentModal: IncidentModal;
  private readonly dispecerScreen: DispecerScreen;
  private readonly minimap: TramMinimap;
  private readonly chunkManager: WorldChunkManager;
  private readonly audio = new TramAudioEngine();
  private readonly timetable = new ShiftTimetable();

  private trackNetwork!: TrackNetwork;
  private switchVisuals: SwitchVisualManager | null = null;
  private signalManager: TrafficSignalManager | null = null;
  private signalVisuals: TrafficSignalVisualManager | null = null;
  private aiTraffic: WorldRoadTrafficController | null = null;
  private aiTrams: WorldAiTramController | null = null;
  private aiTrafficVisuals: AiTrafficVisualManager | null = null;
  private hazards: WorldHazardManager | null = null;
  private landmarks: OstravaLandmarksManager | null = null;
  private readonly elpBoards = new ElpBoardManager();
  private readonly pantographSparks = new PantographSparkSystem();
  private readonly sandParticles: SandParticleSystem;
  private readonly derailCtl: DerailmentController;
  private derailStartPosition: NetworkTramPosition | null = null;
  private activeDerailCause = '';
  private readonly wiperState: WiperState = createWiperState('auto');
  private lastWipersMoving = false;
  private cachedUpcomingStopsKey = '';
  private cachedUpcomingStops3: string[] = [];
  private dropsCoverage = 0;
  private cabDoorOpen01 = 0;
  private readonly playerModel: PlayerModel;
  private readonly onFootHud: OnFootHud;
  private readonly onFoot: OnFootModeController;
  private readonly taskManager = new OnFootTaskManager(1337);
  private readonly taskVisuals: OnFootTaskVisuals;
  private lastServicedStopsCount = 0;
  private lastDoorOpenForTask = false;
  private ambulanceTaskId: string | null = null;
  private missionForcedFrozenSwitch = false;
  private shiftOnFootXp = 0;
  private shiftFirstAidCount = 0;
  private shiftTasksCompleted = 0;
  private readonly sideMirror: SideMirrorRenderer;
  private readonly photoMode: PhotoModeController;
  private readonly devConsole: DevConsoleOverlay;
  private cheatState: CheatState = createDefaultCheatState();
  private photoSavedMinimapVisible = true;
  private slowZoneActive = false;
  private hazardWarningActive = false;
  private readonly pedestrianSim = new PedestrianSimulation();
  private pedestrianVisuals: PedestrianVisualManager | null = null;
  private lastEffectiveLimitKmh = 50;
  private lastCabOverspeed = false;
  private prevNosePos: { x: number; z: number } | null = null;
  private allTracks: OsmTrack[] = [];
  private allRoads: OsmRoad[] = [];
  private stops: readonly StopPoint[] = [];
  private placedPlatforms: PlacedPlatform[] = [];
  private reachableStops: StopPoint[] = [];
  private driveMode: DriveMode = 'free';
  private selectedDestinationName: string | null = null;
  private activeLineId = '1';
  private activeLineNumber = '1';
  private activeBuseDestination = 'Dubina';
  private timeOfDay: TimeOfDay = 'day';
  private atmosphere: AtmosphereId = 'day';
  private graphicsPreset: GraphicsPresetId = DEFAULT_GRAPHICS_PRESET_ID;
  private christmasLights = false;
  private headlightMode: HeadlightMode = 'low';
  private lastAnnouncedDepartureStop = '';
  private pendingShiftStartLine: string | null = null;
  private shiftStartRadioDelaySec = 0;
  private wasInSlowZone = false;
  private wasHazardWarning = false;
  private wasIzsWarning = false;
  private wasIzsStationaryBlocking = false;
  private currentShiftSeed = 1;
  private currentShiftPlan: ShiftEventsPlan | null = null;
  private triggeredScheduledFaultNodeIds = new Set<number>();
  private heroModelLoadStarted = false;
  private wheelSlipRadioAccumSec = 0;
  private lastPraiseStopsServiced = 0;
  private smoothedFps = 60;
  private lastDrawCalls = 0;
  private lastTriangles = 0;
  private cruiseControlActive = false;
  private cruiseTargetKmh: number | null = null;
  private shiftReportShown = false;
  private shiftStats = {
    distanceMeters: 0,
    lastPos: null as Vec2 | null,
    comfortSum: 0,
    comfortSamples: 0,
    slowZoneViolations: 0,
    wasOverspeedInSlowZone: false,
    hazardsCleared: 0,
    hazardsHit: 0,
    runnersBoarded: 0,
    redLightViolations: 0,
    collisionsCount: 0,
    derailmentsCount: 0,
    blinkerBonuses: 0,
    izsYieldBonuses: 0,
    izsViolations: 0,
    totalStopsInShift: 6,
  };
  private lineRecords: Record<string, SavedLineRecord> = {};
  private selectedTramModel: TramModelId = 'stadler_nova';
  private realismMode: RealismMode = 'standard';
  private lastShiftSelection: MainMenuStartSelection | null = null;
  private collisionImmunityUntilMs = 0;
  private activeIncidentCollision: CollisionEvent | null = null;
  private izsTracker = createIzsTrackerState();
  private izsWarningActive = false;
  private dynamicTimeOfDay = false;
  private dynamicClock01 = 0.1;
  private explicitClock01: number | null = null;
  private lastDynamicEnvRebuildMs = -Infinity;
  private readonly getRoadAspectForPed = (intersectionId: string) =>
    this.signalManager?.getRoadAspectForIntersection(intersectionId) ?? 'red';
  private sandingHeld = false;
  private sandingBurstUntilMs = 0;
  private blinkerState: 'none' | 'left' | 'right' | 'hazard' = 'none';
  private blinkerTimerSec = 0;
  private lastBlinkerPhaseOn = false;
  private readonly awardedBlinkerSwitchIds = new Set<string>();
  private lastTrackedSwitchId: string | null = null;
  private avertedNoticeShownForBrake = false;
  private brakeAvertedCandidate = false;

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
    this.containerEl = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    this.renderer.sortObjects = true;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.info.autoReset = false;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xbad6ec);
    this.scene.fog = new THREE.FogExp2(0xbad6ec, 0.00055);

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x475569, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7e6, 2.35);
    this.sunLight.position.set(120, 185, 95);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.032;
    this.sunLight.shadow.camera.near = 15;
    this.sunLight.shadow.camera.far = 480;
    const d = 42;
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

    const texLib = getSharedTextureLibrary();
    this.groundMat = new THREE.MeshStandardMaterial({
      color: 0x8eb870,
      map: texLib.grass.map,
      normalMap: texLib.grass.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: texLib.grass.roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
      depthTest: true,
      depthWrite: true,
      transparent: false,
    });
    this.groundMat.onBeforeCompile = (shader) => {
      shader.uniforms.uGrassVarStrength = this.groundVariationUniform;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGroundWorldPos;')
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvGroundWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vGroundWorldPos;\nuniform float uGrassVarStrength;'
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
#ifdef USE_MAP
  if (uGrassVarStrength > 0.01) {
    vec2 macroUv = vec2(
      vGroundWorldPos.x * 0.051 - vGroundWorldPos.z * 0.038,
      vGroundWorldPos.x * 0.038 + vGroundWorldPos.z * 0.051
    );
    vec3 macroSample = texture2D( map, macroUv ).rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb, macroSample, 0.30 * uGrassVarStrength);
    float w1 = sin(vGroundWorldPos.x * 0.075 + vGroundWorldPos.z * 0.043) * cos(vGroundWorldPos.z * 0.068 - vGroundWorldPos.x * 0.029);
    float w2 = sin(vGroundWorldPos.x * 0.021 - vGroundWorldPos.z * 0.017);
    vec3 meadowTint = vec3(1.0 + w1 * 0.08 + w2 * 0.04, 1.0 + w1 * 0.05 - w2 * 0.04, 1.0 - w1 * 0.07 + w2 * 0.03);
    diffuseColor.rgb *= mix(vec3(1.0), meadowTint, uGrassVarStrength);
  }
#endif`
        );
    };
    this.groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(GROUND_PLANE_SIZE, GROUND_PLANE_SIZE),
      this.groundMat
    );
    this.groundMesh.name = 'global-ground';
    this.groundMesh.renderOrder = SURFACE_RENDER_ORDER.GROUND;
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.y = Y_GROUND_BASE;
    this.groundMesh.receiveShadow = true;
    this.groundMesh.frustumCulled = false;
    this.scene.add(this.groundMesh);

    this.scene.add(this.worldGroup);
    this.scene.add(this.weatherParticles.points);
    this.scene.add(this.elpBoards.group);
    this.scene.add(this.pantographSparks.group);

    this.tram = new StadlerTangoNF2();
    this.tram.setLegacySandDustVisible(false);
    this.scene.add(this.tram.root);
    this.sandParticles = new SandParticleSystem(this.scene);

    this.cameraController = new TramCameraController(
      this.renderer.domElement,
      window.innerWidth / Math.max(1, window.innerHeight)
    );
    this.tram.interior.setDetailVisible(this.cameraController.getMode() === 'cab');
    this.playerModel = new PlayerModel(this.scene);
    this.onFootHud = new OnFootHud(container);
    this.onFoot = new OnFootModeController(
      this.cameraController,
      this.playerModel,
      this.onFootHud,
      this.renderer.domElement
    );
    this.taskVisuals = new OnFootTaskVisuals(this.scene);
    this.derailCtl = new DerailmentController(this.scene, this.tram, this.cameraController);
    this.envManager = new ProceduralEnvironmentManager(this.renderer);
    this.scene.add(this.envManager.skyDome);
    this.envManager.loadHdriEnvironment(this.scene);
    this.postProcessing = new PostProcessingPipeline(
      this.renderer,
      this.scene,
      this.cameraController.camera
    );
    this.sideMirror = new SideMirrorRenderer(container);

    const storage = this.getSafeLocalStorage();
    const savedProgress = loadSaveData(storage);
    const hasDedicatedGfx = (() => {
      try {
        return Boolean(storage?.getItem(GRAPHICS_STORAGE_KEY));
      } catch {
        return false;
      }
    })();
    if (savedProgress) {
      this.best3DScore = savedProgress.best3DScore;
      this.timeOfDay = savedProgress.settings.timeOfDay;
      this.atmosphere = savedProgress.settings.atmosphere ?? savedProgress.settings.timeOfDay;
      this.graphicsPreset = hasDedicatedGfx
        ? loadGraphicsPresetPreference(storage)
        : (savedProgress.settings.graphicsPreset ?? DEFAULT_GRAPHICS_PRESET_ID);
      this.selectedTramModel = savedProgress.settings.selectedTramModel ?? 'stadler_nova';
      this.realismMode = savedProgress.settings.realismMode ?? 'standard';
      this.dynamicTimeOfDay = savedProgress.settings.dynamicTimeOfDay ?? false;
      this.lineRecords = savedProgress.lineRecords ? { ...savedProgress.lineRecords } : {};
      this.audio.setMasterVolume(savedProgress.settings.masterVolume);
      this.savedTouchMode = savedProgress.settings.touchMode;
      if (savedProgress.career) {
        this.career = savedProgress.career;
      }
    } else if (hasDedicatedGfx) {
      this.graphicsPreset = loadGraphicsPresetPreference(storage);
    }

    const initialGfx = getGraphicsPreset(this.graphicsPreset);
    this.pbrInitPromise = initRealPbrMaterials(
      Math.min(initialGfx.maxAnisotropy, this.renderer.capabilities.getMaxAnisotropy())
    )
      .then(() => {
        if (!this.disposed) {
          this.applyGroundMaterial(getAtmospherePreset(this.atmosphere));
        }
      })
      .catch(() => {});

    this.vehicleModelsPromise = initVehicleModels()
      .then((lib) => {
        if (lib && !this.disposed) {
          this.aiTrafficVisuals?.applyVehicleModelLibrary(lib);
        }
      })
      .catch(() => {});

    this.maybeStartHeroVehicleLoad(this.graphicsPreset);

    this.loadingScreen = new LoadingScreen(container);
    this.loadingScreen.show(
      'Simulátor ostravské tramvaje',
      this.loadingMachine.enterPhase('network', 'Inicializace mapy DPO…', 0)
    );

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
      onSelectAtmosphere: (atm) => {
        this.audio.unlock();
        this.applyAtmosphere(atm);
        this.persistSave();
        this.setTemporaryHint(`Počasí: ${ATMOSPHERE_PRESETS[atm].label}`, 1500);
      },
      onToggleChristmasLights: () => this.toggleChristmasLights(),
      onToggleMute: () => this.toggleMute(),
      onToggleDispatch: () => this.toggleDispatchRadio(),
      onSelectGraphicsPreset: (presetId) => {
        this.audio.unlock();
        this.applyGraphicsPreset(presetId);
        saveGraphicsPresetPreference(this.getSafeLocalStorage(), presetId);
        this.persistSave();
        this.setTemporaryHint(`Grafika: ${GRAPHICS_PRESETS[presetId].label}`, 1600);
      },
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
      onToggleDevOverlay: () => this.toggleDevOverlay(),
      onToggleMirror: () => this.toggleSideMirror(),
      onToggleCruiseControl: () => this.toggleCruiseControl(),
      onActivateSand: () => {
        this.audio.unlock();
        this.sandingBurstUntilMs = performance.now() + 2800;
        this.setTemporaryHint('Pískování aktivováno', 1100);
      },
      onToggleBlinker: (mode) => this.toggleBlinker(mode),
      onToggleDynamicTime: () => {
        this.audio.unlock();
        this.dynamicTimeOfDay = !this.dynamicTimeOfDay;
        if (this.dynamicTimeOfDay) {
          this.dynamicClock01 =
            this.timeOfDay === 'night' ? 0.65 : this.timeOfDay === 'dusk' ? 0.36 : 0.12;
        } else {
          this.applyAtmosphere(this.atmosphere);
        }
        this.persistSave();
        this.setTemporaryHint(
          this.dynamicTimeOfDay ? 'Dynamický čas dne: ZAP' : 'Dynamický čas dne: VYP',
          1500
        );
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

    this.driverReportModal = new DriverReportModal(container, {
      onNewShift: () => {
        this.mainMenu.setVisible(true);
      },
      onOpenDispecer: () => {
        this.enterDispecerMode();
      },
      onOpenMenu: () => {
        this.mainMenu.setVisible(true);
      },
    });

    this.incidentModal = new IncidentModal(container, {
      onClearAndContinue: () => {
        this.tram.setDerailmentOffset(0, 0);
        if (this.derailCtl.isActive() && this.derailStartPosition && this.trackNetwork) {
          const startPos = this.derailStartPosition;
          const offset = findRerailOffset((off) => {
            const p = this.trackNetwork.advanceAlongPath(startPos, off);
            const curveR = this.trackNetwork.computeCurveRadiusMeters(p);
            const upcomingSw = this.trackNetwork.findUpcomingSwitch(p, 25);
            const limitInfo = this.trackNetwork.getSpeedLimitAtPosition(p);
            return {
              curveRadiusM: curveR,
              nearSwitch: Boolean(upcomingSw) || limitInfo.reason === 'switch',
            };
          });
          const rerailPos = this.trackNetwork.advanceAlongPath(startPos, offset ?? 0);
          this.tramState = {
            ...this.tramState,
            position: rerailPos,
            speed: 0,
            controller: 0,
            braking: true,
          };
          this.derailCtl.reset();
          this.derailStartPosition = null;
          this.lastPose = this.trackNetwork.computeArticulatedPose(rerailPos, null);
          this.tram.updateFromPose(this.lastPose);
        } else {
          this.derailCtl.reset();
          this.derailStartPosition = null;
        }
        if (this.activeIncidentCollision && this.lastPose) {
          if (this.activeIncidentCollision.kind === 'car' && this.aiTraffic) {
            this.aiTraffic.clearCarFromAccident(
              Number(this.activeIncidentCollision.targetId),
              this.lastPose.joint
            );
          } else if (this.activeIncidentCollision.kind === 'hazard' && this.hazards) {
            const hz = this.hazards
              .getHazards()
              .find((h) => h.id === this.activeIncidentCollision!.targetId);
            if (hz) {
              hz.state = 'cleared';
              hz.lateralOffset = 4.0;
            }
          }
        }
        // Clear any AI trams or cars within 35 m on both collision recovery AND derailment ("Nakolejit")
        if (this.aiTraffic && this.lastPose) {
          this.aiTraffic.clearNearbyTrafficForRecovery(this.lastPose.joint, 35, 55);
        }
        this.activeIncidentCollision = null;
        this.avertedNoticeShownForBrake = false;
        this.brakeAvertedCandidate = false;
        this.controls.emergencyBrake = false;
        this.collisionImmunityUntilMs = performance.now() + 3000;
        this.setTemporaryHint('Událost odklizena • 3 s imunita pro bezpečný rozjezd', 2600);
      },
      onRestartShift: () => {
        this.tram.setDerailmentOffset(0, 0);
        this.derailCtl.reset();
        this.derailStartPosition = null;
        this.activeIncidentCollision = null;
        if (this.lastShiftSelection) {
          void this.startLineShift(this.lastShiftSelection, 24, this.lastShiftOptions);
        } else {
          this.mainMenu.setVisible(true);
        }
      },
    });

    this.mainMenu = new MainMenu(
      container,
      {
        keyBindings: this.keyBindings,
        volume01: this.audio.getMasterVolume(),
        dispatchVolume01: this.audio.getDispatchRadio().getVolume(),
        dispatchEnabled: this.audio.getDispatchRadio().isEnabled(),
        timeOfDay: this.timeOfDay,
        graphicsPreset: this.graphicsPreset,
        selectedTramModel: this.selectedTramModel,
        realismMode: this.realismMode,
        lineRecords: this.lineRecords,
        savedProgress: extractSavedProgressSummary(savedProgress),
      },
      {
        onStartShift: (sel) => {
          this.takeoverSession = null;
          this.selectedTramModel = sel.tramModelId;
          if (sel.realismMode) {
            this.realismMode = sel.realismMode;
          }
          this.applyTramProfile(sel.tramModelId);
          this.exitDispecerMode();
          void this.startLineShift(sel);
        },
        onStartDispecer: () => {
          this.hasSavedDispecerProgress = true;
          this.enterDispecerMode();
          this.persistSave(true);
        },
        onResume: () => this.setTemporaryHint('Směna pokračuje', 1000),
        onFinishShift: () => this.openDriverReportCard(),
        onSelectRealismMode: (mode) => {
          this.realismMode = mode;
          this.persistSave();
        },
        onSelectTimeOfDay: (time) => {
          this.applyAtmosphere(time);
          this.persistSave();
        },
        onSelectGraphicsPreset: (presetId) => {
          this.applyGraphicsPreset(presetId);
          saveGraphicsPresetPreference(this.getSafeLocalStorage(), presetId);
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
        onDispatchVolumeChange: (vol01) => {
          this.audio.getDispatchRadio().setVolume(vol01);
        },
        onDispatchEnabledChange: (enabled) => {
          this.audio.getDispatchRadio().setEnabled(enabled);
        },
        onTestDispatch: () => {
          this.triggerManualRadioCheck();
        },
        onResetProgress: () => this.handleResetProgress(),
      }
    );

    this.missionTracker = new MissionTracker(this.hud.getOisCardElement());
    this.careerPanel = new CareerPanel(this.mainMenu.getCareerPanelElement(), {
      onStartCareerShift: (sel, atmosphere) => {
        this.mainMenu.setVisible(false);
        this.takeoverSession = null;
        this.exitDispecerMode();
        void this.startLineShift(sel, 24, { sessionKind: 'career', atmosphere });
      },
      onStartMission: (missionId, chosenTramModel) => {
        const mission = getMissionById(missionId);
        if (!mission) return;
        const resolvedTram =
          mission.tramModel === 'anyUnlocked'
            ? (chosenTramModel && isTramUnlocked(chosenTramModel, this.career, 'mission')
                ? chosenTramModel
                : [...SELECTABLE_3D_TRAM_MODELS].reverse().find((m) => isTramUnlocked(m, this.career, 'mission')) ?? 't3_solo')
            : mission.tramModel;
        const timeOfDay =
          mission.atmosphere === 'night' ? 'night' : mission.atmosphere === 'dusk' ? 'dusk' : 'day';
        this.mainMenu.setVisible(false);
        this.takeoverSession = null;
        this.exitDispecerMode();
        void this.startLineShift(
          {
            lineId: mission.lineId,
            direction: 'forward',
            timeOfDay,
            driveMode: 'navigation',
            tramModelId: resolvedTram,
            realismMode: mission.realismMode,
          },
          24,
          { sessionKind: 'mission', mission, atmosphere: mission.atmosphere }
        );
      },
    });
    this.careerPanel.render(this.career, getActiveChallenges(formatUtcDateKey()));

    this.photoMode = new PhotoModeController({
      container,
      canvas: this.renderer.domElement,
      camera: this.cameraController.camera,
      onRenderFrame: () => this.postProcessing.render(),
      onExitRequested: () => this.togglePhotoMode(),
    });

    this.devConsole = new DevConsoleOverlay(container, {
      onExecute: async (cmd) => {
        await this.runDevConsoleCommand(cmd, true);
      },
      onQuickAction: async (action) => {
        await this.handleDevQuickAction(action);
      },
      getStopNames: () => this.getActiveStopNamesForConsole(),
      onOpenChange: (open) => {
        if (open) {
          this.sandingHeld = false;
          this.setEmergencyBrake(false);
        }
        this.devConsole.updateState(this.cheatState, this.hud.isCleanCabMode());
      },
    });

    this.applyGraphicsPreset(this.graphicsPreset);
    this.applyAtmosphere(this.atmosphere);

    this.chunkManager = new WorldChunkManager(
      './data/osm',
      {
        onChunkLoaded: (key, chunk) => this.handleChunkLoaded(key, chunk),
        onChunkUnloaded: (key) => this.handleChunkUnloaded(key),
      },
      { loadRadius: 2, unloadRadius: 3 }
    );

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('pointerdown', this.onFirstGesture);
    window.addEventListener('beforeunload', this.onBeforeUnload);

    installTramQaApi(
      window,
      {
        teleportToStop: (stopNameOrIndex) => this.teleportToStop(stopNameOrIndex),
        setTimeOfDay: (mode) => this.applyAtmosphere(mode),
        setCameraMode: (mode) => {
          const applied = this.cameraController.setMode(mode);
          this.tram.setCabViewVisibility(applied === 'cab');
          this.tram.interior.setDetailVisible(applied === 'cab');
        },
        setCleanCabMode: (enabled) => {
          if (this.hud.isCleanCabMode() !== enabled) {
            this.hud.toggleCleanCabMode();
            this.devConsole.updateState(this.cheatState, this.hud.isCleanCabMode());
          }
        },
        runCommand: (cmd) => this.runDevConsoleCommand(cmd, false),
        getState: () => this.getQaStateSnapshot(),
      },
      Boolean(import.meta.env.DEV),
      window.location.search
    );
  }

  private readonly onWindowBlur = (): void => {
    this.controls.emergencyBrake = false;
  };

  private readonly onBeforeUnload = (): void => {
    if (this.hasStartedShift || this.hasSavedDispecerProgress) {
      this.persistSave();
    }
  };

  private withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T | null> {
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => resolve(null), timeoutMs);
      promise
        .then((value) => {
          window.clearTimeout(timer);
          resolve(value);
        })
        .catch(() => {
          window.clearTimeout(timer);
          resolve(null);
        });
    });
  }

  private maybeStartHeroVehicleLoad(presetId: GraphicsPresetId): void {
    const enabled = shouldLoadHeroExoticVehicle(presetId);
    this.aiTrafficVisuals?.setHeroEnabled(enabled);
    if (!enabled || this.heroModelLoadStarted) {
      return;
    }
    this.heroModelLoadStarted = true;
    void initHeroVehicleModel()
      .then((hero) => {
        if (hero && !this.disposed) {
          this.aiTrafficVisuals?.setHeroVehicleAsset(hero);
          this.aiTrafficVisuals?.setHeroEnabled(shouldLoadHeroExoticVehicle(this.graphicsPreset));
        }
      })
      .catch(() => {});
  }

  private resolveShiftSeed(): number {
    if (typeof window !== 'undefined') {
      const qaSeed = parseQaSeedParam(window.location.search);
      if (qaSeed !== null) {
        return qaSeed;
      }
    }
    return generateRandomShiftSeed();
  }

  private getRoadCrossingsForHazards(): Vec2[] {
    return (this.signalManager?.getIntersections() ?? []).map((it) => ({
      x: it.x,
      z: it.z,
    }));
  }

  private regenerateDynamicEventsForShift(startPos: NetworkTramPosition): void {
    if (!this.trackNetwork || !this.hazards) return;
    this.currentShiftSeed = this.resolveShiftSeed();
    this.triggeredScheduledFaultNodeIds.clear();
    this.currentShiftPlan = this.hazards.regenerateForShift(
      this.trackNetwork,
      startPos,
      this.currentShiftSeed,
      this.getRoadCrossingsForHazards()
    );
  }

  private reportLoading(
    phase: 'network' | 'textures' | 'chunks' | 'audio' | 'ready',
    detail = '',
    fraction01 = 0
  ): void {
    this.loadingScreen.update(this.loadingMachine.enterPhase(phase, detail, fraction01));
  }

  async start(): Promise<void> {
    this.reportLoading('network', 'Načítání manifestu OSM…', 0.15);
    const manifest = await this.chunkManager.init();
    this.reportLoading('network', 'Načítání kolejí, silnic a zastávek…', 0.45);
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

    this.reportLoading('network', 'Sestavování kolejové sítě a výhybek…', 0.85);
    this.trackNetwork = TrackNetwork.fromRawTracks(networkTracks);
    this.cachedTotalTrackLengthMeters = Math.round(
      this.trackNetwork.getEdges().reduce((sum, edge) => sum + edge.length, 0)
    );
    this.networkReadyResolve?.();
    this.placedPlatforms = computeStopPlatforms(this.stops, this.allTracks);

    const initialShift = resolveDpoLineShift(
      '1',
      'forward',
      this.trackNetwork,
      this.stops,
      this.placedPlatforms,
      this.activeTramProfile.totalLengthMeters
    );
    const startPos = initialShift.spawnPosition;
    this.activeLineNumber = initialShift.lineNumber;
    this.activeBuseDestination = initialShift.buseDestination;
    this.activeLineStops = [...initialShift.resolvedStops];
    this.tramState = createInitialNetworkTramState(startPos, 28);

    const trackOrdered = this.trackNetwork.getOrderedActiveRouteStops(startPos, this.stops, 4500);
    const orderedStops = trackOrdered.length > 0 ? trackOrdered : initialShift.orderedRouteStops;
    this.timetable.resetShift(initialShift.lineLabel, orderedStops, 28);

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

    this.aiTraffic = new WorldRoadTrafficController(
      this.trackNetwork,
      this.allRoads,
      initialPose.joint,
      {
        targetCarCount: 28,
        targetTramCount: 6,
        stops: this.stops,
      }
    );
    this.aiTraffic.setTimeContext(
      this.timeOfDay,
      this.dynamicTimeOfDay ? this.dynamicClock01 : this.explicitClock01
    );
    this.aiTraffic.setDensityMode(this.cheatState.trafficDensityMode);
    this.aiTrams = new WorldAiTramController(this.aiTraffic.getManager(), this.stops);
    this.aiTrafficVisuals = new AiTrafficVisualManager();
    const cachedVehicles = getCachedVehicleModelLibrary();
    if (cachedVehicles) {
      this.aiTrafficVisuals.applyVehicleModelLibrary(cachedVehicles);
    }
    const cachedHero = getCachedHeroVehicleAsset();
    if (cachedHero) {
      this.aiTrafficVisuals.setHeroVehicleAsset(cachedHero);
    }
    this.aiTrafficVisuals.setHeroEnabled(shouldLoadHeroExoticVehicle(this.graphicsPreset));
    this.scene.add(this.aiTrafficVisuals.group);
    this.aiTrafficVisuals.sync(this.aiTraffic.getCars(), this.aiTraffic.getTrams(), initialPose.joint);

    this.pedestrianSim.registerPlatforms(this.placedPlatforms);
    this.pedestrianSim.registerCrosswalks(
      buildCrosswalksFromIntersections(this.signalManager.getIntersections())
    );
    this.pedestrianVisuals = new PedestrianVisualManager();
    this.pedestrianVisuals.setPlatforms(this.placedPlatforms);
    this.pedestrianVisuals.setQualityPreset(this.graphicsPreset);
    this.scene.add(this.pedestrianVisuals.group);

    this.hazards = new WorldHazardManager();
    this.scene.add(this.hazards.group);
    this.regenerateDynamicEventsForShift(startPos);

    this.landmarks = new OstravaLandmarksManager(
      this.stops,
      this.allTracks,
      this.allRoads,
      this.placedPlatforms
    );
    this.scene.add(this.landmarks.group);
    this.landmarks.updateVisibility(initialPose.joint);
    const initPedWeather: PedestrianWeatherKind =
      this.atmosphere === 'rain' ? 'rain' : this.atmosphere === 'winter' ? 'winter' : 'clear';
    const initPedRes = this.pedestrianSim.step(0.016, {
      tramPos: initialPose.joint,
      tramNosePos: initialPose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose: initialPose,
      timeOfDay: this.timeOfDay,
      weather: initPedWeather,
      densityMode: this.cheatState.pedestrianDensityMode,
    });
    if (initPedRes.activeCount >= 0) {
      this.pedestrianVisuals.sync(
        this.pedestrianSim.getActiveAgents(),
        0,
        initPedWeather,
        this.cameraController.camera.position.x,
        this.cameraController.camera.position.z
      );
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

    this.reportLoading('textures', 'Čekám na PBR materiály, vozidla a oblohu…', 0.35);
    await this.withTimeout(Promise.all([this.pbrInitPromise, this.vehicleModelsPromise]), 6000);
    const loadedVehicles = getCachedVehicleModelLibrary();
    if (loadedVehicles) {
      this.aiTrafficVisuals?.applyVehicleModelLibrary(loadedVehicles);
    }
    this.reportLoading('textures', 'Textury, modely vozidel a osvětlení připraveny', 1);

    this.tram.setBuseDisplay(this.activeLineNumber, this.activeBuseDestination);
    this.tram.setHeadlightMode(this.headlightMode);
    this.applyAtmosphere(this.atmosphere);

    this.tram.updateFromPose(initialPose);
    this.tram.updateInteriorOccupancy(this.tramState.passengerCount, this.activeTramProfile.capacity, true);
    this.cameraController.update(initialPose);
    this.groundMesh.position.set(
      snapGroundCoordinate(initialPose.joint.x),
      Y_GROUND_BASE,
      snapGroundCoordinate(initialPose.joint.z)
    );
    this.envManager.updatePosition(initialPose.joint.x, initialPose.joint.z);

    this.reportLoading('textures', 'Načítání 3D modelů vozidel…', 0.8);
    if (this.vehicleModelsPromise) {
      await this.withTimeout(this.vehicleModelsPromise, 6000);
    }

    this.reportLoading('chunks', 'Kompilace sdílených shaderů…', 0.15);
    this.prewarmSharedShaders();
    this.reportLoading('chunks', 'Načítání okolí startovní zastávky…', 0.3);
    await this.syncImmediateCenterChunkAndStreamRest(initialPose.joint.x, initialPose.joint.z);
    this.reportLoading('chunks', `Načteno bloků: ${this.chunkGroups.size}`, 1);

    this.reportLoading('audio', 'Načítání manifestů hlášení a vysílačky…', 0.4);
    await this.withTimeout(this.audio.preloadManifests(), 3500);

    const qaStop = parseQaStopParam(window.location.search, Boolean(import.meta.env.DEV));
    if (qaStop !== null) {
      this.hasStartedShift = true;
      this.mainMenu.markStarted();
      this.mainMenu.setVisible(false);
      await this.teleportToStop(qaStop);
    }

    this.reportLoading('ready', 'Síť DPO připravena', 1);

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
    initialPassengers = 24,
    options?: {
      readonly sessionKind?: SessionKind;
      readonly mission?: MissionDefinition;
      readonly atmosphere?: AtmosphereId;
    }
  ): Promise<void> {
    this.audio.unlock();
    if (!this.trackNetwork) return;

    this.loadingScreen.show(
      `Linka ${selection.lineId} — příprava směny`,
      this.loadingMachine.reset()
    );
    this.reportLoading('network', 'Konfigurace vozu a trasy linky…', 0.5);

    this.selectedTramModel = selection.tramModelId;
    this.applyTramProfile(selection.tramModelId);
    const mission = options?.mission ?? null;
    const sessionKind: SessionKind = options?.sessionKind ?? 'sandbox';
    const effectiveInitialPax = mission?.forced.demandMultiplier
      ? Math.min(this.activeTramProfile.capacity, Math.round(initialPassengers * mission.forced.demandMultiplier))
      : initialPassengers;

    const shift = resolveDpoLineShift(
      selection.lineId,
      selection.direction,
      this.trackNetwork,
      this.stops,
      this.placedPlatforms,
      this.activeTramProfile.totalLengthMeters
    );

    this.lastShiftSelection = selection;
    this.lastShiftOptions = options;
    this.activeLineId = selection.lineId;
    this.activeLineNumber = shift.lineNumber;
    this.activeBuseDestination = shift.buseDestination;
    this.activeLineStops = [...shift.resolvedStops];
    this.cruiseControlActive = false;
    this.cruiseTargetKmh = null;
    this.shiftReportShown = false;
    this.activeIncidentCollision = null;
    this.collisionImmunityUntilMs = performance.now() + 2000;
    this.tram.setDerailmentOffset(0, 0);
    this.exitOnFoot(false);
    this.derailCtl.reset();
    this.derailStartPosition = null;
    this.sandParticles.clear();
    this.taskManager.reset(Number(selection.lineId) * 97 + 1337);
    this.taskVisuals.reset();
    this.lastServicedStopsCount = 0;
    this.lastDoorOpenForTask = false;
    this.ambulanceTaskId = null;
    this.missionForcedFrozenSwitch = Boolean(mission?.forced.frozenSwitch);
    this.shiftOnFootXp = 0;
    this.shiftFirstAidCount = 0;
    this.shiftTasksCompleted = 0;
    this.izsTracker = createIzsTrackerState();
    this.izsWarningActive = false;
    this.sandingHeld = false;
    this.sandingBurstUntilMs = 0;
    this.blinkerState = 'none';
    this.blinkerTimerSec = 0;
    this.lastBlinkerPhaseOn = false;
    this.awardedBlinkerSwitchIds.clear();
    this.lastTrackedSwitchId = null;
    this.avertedNoticeShownForBrake = false;
    this.brakeAvertedCandidate = false;
    this.shiftStats = {
      distanceMeters: 0,
      lastPos: null,
      comfortSum: 0,
      comfortSamples: 0,
      slowZoneViolations: 0,
      wasOverspeedInSlowZone: false,
      hazardsCleared: 0,
      hazardsHit: 0,
      runnersBoarded: 0,
      redLightViolations: 0,
      collisionsCount: 0,
      derailmentsCount: 0,
      blinkerBonuses: 0,
      izsYieldBonuses: 0,
      izsViolations: 0,
      totalStopsInShift: Math.max(2, shift.orderedRouteStops.length),
    };

    this.tramState = createInitialNetworkTramState(shift.spawnPosition, effectiveInitialPax);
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
    this.timetable.resetShift(shift.lineLabel, ordered, effectiveInitialPax);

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

    if (mission) {
      this.realismMode = mission.realismMode;
      this.dynamicTimeOfDay = mission.dynamicTimeOfDay;
      if (mission.initialClock01 !== undefined) this.dynamicClock01 = mission.initialClock01;
      this.applyAtmosphere(mission.atmosphere);
    } else if (options?.atmosphere) {
      this.applyAtmosphere(options.atmosphere);
    } else {
      this.applyAtmosphere(selection.timeOfDay);
    }
    this.gameplaySession.start(sessionKind, mission, this.career);
    this.missionTracker.setData(this.gameplaySession.getTrackerView(this.career));
    this.lastAnnouncedDepartureStop = '';
    this.audio.resetAnnouncementHistory();
    this.audio.getDispatchRadio().resetForShift();
    this.pendingShiftStartLine = shift.lineNumber;
    this.shiftStartRadioDelaySec = 1.4;
    this.wasInSlowZone = false;
    this.wasHazardWarning = false;
    this.wasIzsWarning = false;
    this.wasIzsStationaryBlocking = false;
    this.wheelSlipRadioAccumSec = 0;
    this.lastPraiseStopsServiced = 0;
    this.cheatState = resetCheatsForNewShift(this.cheatState);
    this.aiTraffic?.setEnabled(this.cheatState.trafficEnabled);
    this.devConsole.updateState(this.cheatState, this.hud.isCleanCabMode());
    this.regenerateDynamicEventsForShift(shift.spawnPosition);
    this.hasStartedShift = true;
    this.mainMenu.markStarted();

    this.reportLoading('chunks', `Generování okolí zastávky ${shift.originName}…`, 0.3);
    await this.syncImmediateCenterChunkAndStreamRest(pose.joint.x, pose.joint.z);
    this.reportLoading('audio', 'Kontrola hlášení a vysílačky DPO…', 0.6);
    await this.withTimeout(this.audio.preloadManifests(), 2500);
    this.reportLoading('ready', `Linka ${shift.lineNumber} připravena`, 1);
    this.setTemporaryHint(
      `Zahájena směna: Linka ${shift.lineNumber} → ${shift.destinationName}`,
      3000
    );
  }

  private getQaStateSnapshot(): TramQaStateSnapshot {
    const pose = this.lastPose;
    const nearest = pose ? findNearestStop(pose.joint.x, pose.joint.z, this.stops) : null;
    const baseWeather =
      this.atmosphere === 'rain' ? 'rain' : this.atmosphere === 'winter' ? 'winter' : 'clear';
    const atmPreset = this.dynamicTimeOfDay
      ? interpolateAtmosphereByClock(this.dynamicClock01, baseWeather)
      : getAtmospherePreset(this.atmosphere);
    return {
      stop: nearest?.name ?? 'Ostrava',
      speedKmh: Math.round(this.tramState.speed * 3.6 * 10) / 10,
      fps: Math.round(this.smoothedFps),
      drawCalls: this.lastDrawCalls,
      passengers: this.tramState.passengerCount,
      cameraMode: this.cameraController.getMode(),
      cleanCabMode: this.hud.isCleanCabMode(),
      cab: {
        cabStyle: this.activeTramProfile.cabStyle,
        wiperMode: this.wiperState.mode,
        wipersActive: this.lastWipersMoving,
        cabSwayEnabled: this.cameraController.isCabSwayEnabled(),
        nightBacklight: Math.round(computeCabBacklightFactor(atmPreset.nightFactor) * 100) / 100,
        displayRedrawCount: this.tram.getCabDisplayRedrawCount(),
        effectiveLimitKmh: this.lastEffectiveLimitKmh,
        overspeed: this.lastCabOverspeed,
      },
      audio: this.audio.getAudioTelemetry(),
      shiftSeed: this.currentShiftSeed,
      shiftEventsCount: this.currentShiftPlan?.events.length ?? 0,
      shiftEventKinds: this.currentShiftPlan?.events.map((e) => e.kind) ?? [],
      heroCar: this.aiTrafficVisuals?.getHeroStats() ?? null,
      traffic: this.aiTraffic?.getTrafficStats(),
      pedestrians: {
        ...this.pedestrianSim.getStatsSnapshot(
          this.pedestrianVisuals?.getActiveDrawCalls() ?? 0,
          this.pedestrianVisuals?.getVisibleUmbrellaCount()
        ),
      },
      cheats: { ...this.cheatState },
      frameProfiler: this.frameProfiler.getSnapshot(performance.now()),
    };
  }

  private getActiveStopNamesForConsole(): string[] {
    const pool = this.activeLineStops.length > 0 ? this.activeLineStops : this.stops;
    return pool.map((s) => s.name);
  }

  private async applyTeleportToNetworkPosition(spawnPos: NetworkTramPosition): Promise<void> {
    this.exitOnFoot(false);
    this.tram.setDerailmentOffset(0, 0);
    this.derailCtl.reset();
    this.derailStartPosition = null;
    this.activeIncidentCollision = null;
    this.cruiseControlActive = false;
    this.cruiseTargetKmh = null;
    this.controllerNotchIndex = 0;
    this.controls.emergencyBrake = false;
    this.collisionImmunityUntilMs = performance.now() + 2000;

    const localLimitInfo = this.trackNetwork.getSpeedLimitAtPosition(spawnPos);
    this.tramState = {
      ...this.tramState,
      position: spawnPos,
      speed: 0,
      acceleration: 0,
      controller: 0,
      speedLimitKmh: localLimitInfo.limitKmh,
      pendingSpeedLimitKmh: localLimitInfo.limitKmh,
      pendingSpeedLimitDurationSec: 0,
      inSwitchOrCurveZone:
        localLimitInfo.limitKmh < DEFAULT_TRAM_CONFIG.standardSpeedLimitKmh ||
        localLimitInfo.inSwitchZone,
      overspeed: false,
    };
    this.lastEffectiveLimitKmh = localLimitInfo.limitKmh;
    this.lastCabOverspeed = false;

    this.lastPose = null;
    const pose = this.trackNetwork.computeArticulatedPose(this.tramState.position, null);
    this.lastPose = pose;
    this.prevNosePos = { x: pose.cabEye.x, z: pose.cabEye.z };
    this.tram.updateFromPose(pose);
    this.cameraController.update(pose);
    this.groundMesh.position.set(
      snapGroundCoordinate(pose.joint.x),
      Y_GROUND_BASE,
      snapGroundCoordinate(pose.joint.z)
    );
    this.envManager.updatePosition(pose.joint.x, pose.joint.z);
    this.landmarks?.updateVisibility(pose.joint);

    await this.syncImmediateCenterChunkAndStreamRest(pose.joint.x, pose.joint.z);
  }

  private async teleportToEvent(index: number): Promise<string | null> {
    if (!this.trackNetwork || !this.currentShiftPlan) return null;
    const ev = this.currentShiftPlan.events[index];
    if (!ev) return null;

    const edge = this.trackNetwork.getEdge(ev.edgeId);
    let spawnPos: NetworkTramPosition;
    if (edge && edge.points.length >= 2) {
      let bestDistSq = Infinity;
      let bestOffset = 0;
      for (let i = 0; i < edge.points.length - 1; i++) {
        const a = edge.points[i];
        const b = edge.points[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const lenSq = dx * dx + dz * dz;
        const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((ev.x - a.x) * dx + (ev.z - a.z) * dz) / lenSq)) : 0;
        const px = a.x + dx * t;
        const pz = a.z + dz * t;
        const dSq = (ev.x - px) * (ev.x - px) + (ev.z - pz) * (ev.z - pz);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          const segLen = Math.sqrt(lenSq);
          bestOffset = (edge.cumulativeLengths[i] ?? 0) + t * segLen;
        }
      }
      const backedOffset = Math.max(0, Math.min(edge.length, bestOffset - 35));
      spawnPos = {
        edgeId: edge.id,
        forward: 1,
        offsetOnEdge: backedOffset,
        passedEdges: [],
      };
    } else {
      spawnPos = this.trackNetwork.findInitialSpawnPosition({ x: ev.x, z: ev.z });
    }

    await this.applyTeleportToNetworkPosition(spawnPos);
    return `${ev.kind} (${ev.id}) @ ${Math.round(ev.distanceMeters)} m`;
  }

  private async runDevConsoleCommand(
    rawInput: string,
    writeToUi: boolean
  ): Promise<DevConsoleCommandResult> {
    const result = await executeDevCommand(rawInput, this.cheatState, {
      getStops: () => this.getActiveStopNamesForConsole(),
      teleportToStop: async (target) => {
        const res = await this.teleportToStop(target);
        return res ? res.stop : null;
      },
      setSpeedKmh: (kmh) => {
        if (this.derailCtl.isActive()) {
          this.tram.setDerailmentOffset(0, 0);
          this.derailCtl.reset();
        }
        const eff = applyCheatPhysicsOverrides(
          this.activeTramProfile.physicsOverrides,
          this.cheatState
        );
        const maxFwdKmh = (eff.maxForwardSpeed ?? DEFAULT_TRAM_CONFIG.maxForwardSpeed) * 3.6;
        const maxRevKmh = (eff.maxReverseSpeed ?? DEFAULT_TRAM_CONFIG.maxReverseSpeed) * 3.6;
        const clampedKmh = Math.max(-maxRevKmh, Math.min(maxFwdKmh, kmh));
        this.tramState = {
          ...this.tramState,
          speed: clampedKmh / 3.6,
          acceleration: 0,
          braking: false,
          emergencyBrake: false,
        };
        if (clampedKmh < 0 && !this.reverseArmed) {
          this.reverseArmed = true;
        }
        return clampedKmh;
      },
      fillSand: () => {
        this.tramState = { ...this.tramState, sandLevel01: 1.0 };
      },
      setTimePreset: (preset) => {
        this.dynamicTimeOfDay = false;
        this.explicitClock01 = null;
        this.applyAtmosphere(preset);
      },
      setTimeClock: (hours, minutes) => {
        this.dynamicTimeOfDay = false;
        const progress = clockTimeToDayProgress01(hours, minutes);
        this.dynamicClock01 = progress;
        this.explicitClock01 = progress;
        const baseWeather =
          this.atmosphere === 'rain' ? 'rain' : this.atmosphere === 'winter' ? 'winter' : 'clear';
        const resolved = interpolateAtmosphereByClock(progress, baseWeather);
        this.timeOfDay = resolved.timeOfDayEquivalent;
        this.mainMenu.setTimeOfDay(this.timeOfDay);
        this.applyResolvedAtmosphere(resolved, true);
        this.aiTraffic?.setTimeContext(this.timeOfDay, progress);
      },
      setWeather: (weather) => {
        if (weather === 'clear') {
          this.applyAtmosphere(this.timeOfDay);
        } else if (weather === 'rain') {
          this.applyAtmosphere('rain');
        } else {
          this.applyAtmosphere('winter');
        }
      },
      setTrafficEnabled: (enabled) => {
        this.aiTraffic?.setEnabled(enabled);
        if (!enabled) {
          this.izsWarningActive = false;
          this.audio.updateIzsSiren(999, 0, false, 'ambulance');
        }
      },
      setTrafficDensity: (mode) => {
        this.aiTraffic?.setDensityMode(mode);
      },
      setPedestrianDensity: (mode) => {
        this.pedestrianSim.setDensityMode(mode);
      },
      getPedestrianStatusLines: () => {
        const ps = this.pedestrianSim.getStatsSnapshot(
          this.pedestrianVisuals?.getActiveDrawCalls() ?? 0,
          this.pedestrianVisuals?.getVisibleUmbrellaCount()
        );
        return [
          `Cestující/chodci: active=${ps.active} waiting=${ps.waiting} boarding=${ps.boarding} alighting=${ps.alighting} leaving=${ps.leaving} crossing=${ps.crossing}`,
          `Deštníky: ${ps.umbrellas} | DrawCalls: ${ps.drawCalls} | Hustota: ${ps.densityMode}`,
        ];
      },
      clearNearbyTraffic: () => {
        if (!this.aiTraffic || !this.lastPose) {
          return { clearedTrams: 0, clearedCars: 0 };
        }
        return this.aiTraffic.clearNearbyTrafficForRecovery(this.lastPose.joint, 60, 80);
      },
      spawnPorsche: (count) => {
        if (!shouldLoadHeroExoticVehicle(this.graphicsPreset)) {
          return {
            ok: false,
            message:
              'Porsche (heroCar) je na grafickém profilu Nízká vypnuté. Přepni grafiku na Střední nebo Vysoká.',
          };
        }
        if (!this.aiTrafficVisuals || !this.aiTrafficVisuals.getHeroObject()) {
          return {
            ok: false,
            message: this.heroModelLoadStarted
              ? 'Model Porsche se ještě načítá (nebo se nenačetl). Zkus to za chvíli znovu.'
              : 'Model Porsche není načtený.',
          };
        }

        let originX: number;
        let originZ: number;
        let heading: number;
        let lateralBaseOffset: number;
        if (this.onFoot.isActive() && this.onFoot.getPlayerState().location === 'outside') {
          const ps = this.onFoot.getPlayerState();
          originX = ps.x;
          originZ = ps.z;
          heading = ps.yaw;
          lateralBaseOffset = -3.2;
        } else if (this.lastPose) {
          originX = this.lastPose.cabEye.x;
          originZ = this.lastPose.cabEye.z;
          heading = this.lastPose.frontSection.heading;
          lateralBaseOffset = 4.8;
        } else {
          return { ok: false, message: 'Pozice hráče ještě není k dispozici.' };
        }

        const added = this.aiTrafficVisuals.spawnHeroClones(
          originX,
          originZ,
          heading,
          lateralBaseOffset,
          count
        );
        if (added === 0) {
          return {
            ok: false,
            message: 'Porsche se nepodařilo spawnout (model je vypnutý nebo nenačtený).',
          };
        }
        const totalClones = this.aiTrafficVisuals.getHeroCloneCount();
        const stats = this.aiTrafficVisuals.getHeroStats();
        const totalTris = stats ? (totalClones * stats.triangles).toLocaleString('cs-CZ') : 'n/a';
        return {
          ok: true,
          message: `Přidáno ${added}× Porsche (debug klony celkem: ${totalClones}, cca ${totalTris} tris, sdílené GPU buffery).`,
        };
      },
      clearPorscheClones: () => {
        const removed = this.aiTrafficVisuals?.clearHeroClones() ?? 0;
        const stats = this.aiTrafficVisuals?.getHeroStats();
        const aiCount = stats?.aiActiveCount ?? 0;
        return removed > 0
          ? `Odstraněno ${removed} debug klonů Porsche (sdílené geometrie zachovány, ${aiCount}/2 AI Porsche zůstávají v provozu).`
          : `Žádné debug klony Porsche nebyly spawnuté (${aiCount}/2 AI Porsche zůstávají v provozu).`;
      },
      releasePorsche: () => {
        const wasParked = this.aiTrafficVisuals?.releaseHeroToAi() ?? false;
        return wasParked
          ? 'Zaparkované AI Porsche uvolněno zpět pod řízení AI provozu (2/2 AI).'
          : 'Obě AI Porsche již byla pod řízením AI provozu.';
      },
      getPorscheStatusLines: () => {
        if (!shouldLoadHeroExoticVehicle(this.graphicsPreset)) {
          return [
            'Porsche (heroCar): vypnuto na profilu Nízká (přepni na Střední nebo Vysoká).',
          ];
        }
        const stats = this.aiTrafficVisuals?.getHeroStats();
        if (!stats) {
          return [
            this.heroModelLoadStarted
              ? 'Porsche (heroCar): načítá se (nebo se nenačetlo).'
              : 'Porsche (heroCar): nenačteno.',
          ];
        }
        const clones = stats.debugCloneCount;
        const estTris = (clones * stats.triangles).toLocaleString('cs-CZ');
        const parked = this.aiTrafficVisuals?.isHeroParked() ?? false;
        const nearestLabel =
          stats.distanceMeters !== null ? `${stats.distanceMeters.toFixed(1)} m` : 'n/a';
        const lines = [
          `Porsche (heroCar): načteno | 1 kus: ${stats.meshCount} Draw Calls (před sloučením ${stats.rawMeshCount}), ${stats.materialCount} mat, ${stats.triangles.toLocaleString('cs-CZ')} tris`,
          `AI provoz: ${stats.aiActiveCount}/2 aktivních, ${stats.aiVisibleCount} viditelných | nejbližší=${nearestLabel} | Debug klony: ${clones} (cca ${estTris} tris)`,
        ];
        for (const car of stats.aiCars) {
          const dLabel = car.distanceMeters !== null ? `${car.distanceMeters.toFixed(1)} m` : 'n/a';
          const modeLabel = car.slot === 0 && parked ? 'zaparkované (debug)' : 'AI provoz';
          lines.push(
            `  AI #${car.slot + 1}: ${modeLabel} | visible=${car.visible} | pozice=(x=${car.x.toFixed(1)}, z=${car.z.toFixed(1)}) | vzdálenost=${dLabel}`
          );
        }
        return lines;
      },
      listEvents: () => ({
        seed: this.currentShiftSeed,
        events: (this.currentShiftPlan?.events ?? []).map((ev, index) => ({
          index,
          kind: ev.kind,
          id: ev.id,
          distanceMeters: ev.distanceMeters,
        })),
      }),
      teleportToEvent: (index) => this.teleportToEvent(index),
      setWiperMode: (mode) => {
        this.wiperState.mode = mode;
        this.wiperState.pauseSec = 0;
        this.audio.playCabSwitchClick(1240);
      },
      getWiperMode: () => this.wiperState.mode,
      setCabSwayEnabled: (enabled) => {
        this.cameraController.setCabSwayEnabled(enabled);
      },
      getCabSwayEnabled: () => this.cameraController.isCabSwayEnabled(),
      getStatusLines: () => {
        const hero = this.aiTrafficVisuals?.getHeroStats();
        const heroLabel = hero
          ? hero.loaded
            ? `ai=${hero.aiActiveCount}/2 vis=${hero.aiVisibleCount} dist=${hero.distanceMeters !== null ? `${Math.round(hero.distanceMeters)} m` : 'n/a'} dc=${hero.meshCount}/${hero.rawMeshCount} tris=${hero.triangles}`
            : 'nenačteno'
          : 'vypnuto';
        const eff = applyCheatPhysicsOverrides(
          this.activeTramProfile.physicsOverrides,
          this.cheatState
        );
        const maxFwdKmh = Math.round((eff.maxForwardSpeed ?? DEFAULT_TRAM_CONFIG.maxForwardSpeed) * 3.6);
        const maxRevKmh = Math.round((eff.maxReverseSpeed ?? DEFAULT_TRAM_CONFIG.maxReverseSpeed) * 3.6);
        const fp = this.frameProfiler.getSnapshot(performance.now());
        const ts = this.aiTraffic?.getTrafficStats();
        const lines = [
          `Rychlost: ${(this.tramState.speed * 3.6).toFixed(1)} km/h | Limit tratě: ${Math.round(this.tramState.speedLimitKmh)} km/h`,
          `Max vpřed: ${maxFwdKmh} km/h | Max couvání: ${maxRevKmh} km/h`,
          `FPS: ${Math.round(fp.fps)} (${fp.avgFrameMs.toFixed(1)} ms avg) | Max3s: ${fp.maxFrameMs3s.toFixed(1)} ms | P95: ${fp.p95FrameMs3s.toFixed(1)} ms | Hitches(10s): ${fp.hitches10s}`,
          `CPU(ms): build=${fp.chunkBuildMs.toFixed(2)} (pk ${fp.peakChunkBuildMs.toFixed(2)}) disp=${fp.chunkDisposeMs.toFixed(2)} (pk ${fp.peakChunkDisposeMs.toFixed(2)}) ai=${fp.aiMs.toFixed(2)} render=${fp.renderMs.toFixed(2)} | Queue: ${fp.chunkQueue.build}/${fp.chunkQueue.dispose}`,
          `Draw Calls: ${this.lastDrawCalls} | Seed: ${this.currentShiftSeed} | HeroCar: ${heroLabel}`,
        ];
        if (ts) {
          lines.push(
            `AI provoz: activeAI=${ts.activeAI} targetAI=${ts.targetAI} (${ts.densityMode}) | waitingRed=${ts.waitingRed} | antiGridlock=${ts.antiGridlockHolds} | pedYield=${ts.yieldingPedestrians}`
          );
        }
        const ps = this.pedestrianSim.getStatsSnapshot(
          this.pedestrianVisuals?.getActiveDrawCalls() ?? 0,
          this.pedestrianVisuals?.getVisibleUmbrellaCount()
        );
        lines.push(
          `Cestující/chodci: active=${ps.active} waiting=${ps.waiting} boarding=${ps.boarding} alighting=${ps.alighting} crossing=${ps.crossing} | umbrellas=${ps.umbrellas} | DC=${ps.drawCalls} | density=${ps.densityMode}`
        );
        const aud = this.audio.getAudioTelemetry();
        lines.push(
          `Cab: style=${this.activeTramProfile.cabStyle} limit=${this.lastEffectiveLimitKmh}km/h over=${this.lastCabOverspeed ? 1 : 0} wipers=${this.wiperState.mode}(${this.lastWipersMoving ? 'active' : 'park'}) cabsway=${this.cameraController.isCabSwayEnabled() ? 'on' : 'off'} dashRedraws=${this.tram.getCabDisplayRedrawCount()} | Audio: profile=${aud.audioProfile} lpf=${aud.environmentLowpassHz}Hz traction=${aud.tractionGain.toFixed(3)} rolling=${aud.rollingGain.toFixed(3)}`
        );
        return lines;
      },
    });

    if (writeToUi) {
      if (result.clearLog) {
        this.devConsole.clearLog();
      }
      if (result.lines.length > 0) {
        this.devConsole.appendLog(result.lines, !result.ok);
      }
    }
    this.devConsole.updateState(this.cheatState, this.hud.isCleanCabMode());
    return result;
  }

  private async handleDevQuickAction(action: DevConsoleQuickAction): Promise<void> {
    switch (action) {
      case 'next_stop': {
        const nextName = this.timetable.getSnapshot().nextScheduledStopName;
        const pool = this.getActiveStopNamesForConsole();
        const target = nextName ?? pool[0];
        if (!target) {
          this.devConsole.appendLog(['Další zastávka nenalezena.'], true);
          return;
        }
        await this.runDevConsoleCommand(`tp ${target}`, true);
        return;
      }
      case 'toggle_god':
        await this.runDevConsoleCommand('god', true);
        return;
      case 'toggle_noderail':
        await this.runDevConsoleCommand('noderail', true);
        return;
      case 'toggle_fast150': {
        if (
          this.cheatState.customMaxSpeedKmh === 200 &&
          this.cheatState.customMaxReverseSpeedKmh === 150 &&
          this.cheatState.powerBoost
        ) {
          await this.runDevConsoleCommand('vmax reset', true);
          await this.runDevConsoleCommand('boost off', true);
        } else {
          await this.runDevConsoleCommand('vmax 200 150', true);
          await this.runDevConsoleCommand('boost on', true);
          await this.runDevConsoleCommand('noderail on', true);
        }
        return;
      }
      case 'toggle_day_night':
        await this.runDevConsoleCommand(this.timeOfDay === 'night' ? 'time day' : 'time night', true);
        return;
      case 'toggle_traffic':
        await this.runDevConsoleCommand(this.cheatState.trafficEnabled ? 'traffic off' : 'traffic on', true);
        return;
      case 'porsche_add_1':
        await this.runDevConsoleCommand('porsche 1', true);
        return;
      case 'porsche_add_5':
        await this.runDevConsoleCommand('porsche 5', true);
        return;
      case 'porsche_clear':
        await this.runDevConsoleCommand('porsche clear', true);
        return;
      case 'reset':
        await this.runDevConsoleCommand('reset', true);
        return;
    }
  }

  async teleportToStop(stopNameOrIndex: string | number): Promise<TramQaTeleportResult | null> {
    if (!this.trackNetwork) return null;
    const targetStop = resolveStopForTeleport(stopNameOrIndex, this.activeLineStops, this.stops);
    if (!targetStop) return null;

    const lineIdx = this.activeLineStops.findIndex(
      (s) => s.id === targetStop.id || s.name === targetStop.name
    );
    const nextStop =
      lineIdx >= 0 && lineIdx + 1 < this.activeLineStops.length
        ? this.activeLineStops[lineIdx + 1]
        : lineIdx > 0
          ? this.activeLineStops[lineIdx - 1]
          : null;

    const matchedPlatform =
      this.placedPlatforms.find((p) => p.stopId === targetStop.id) ??
      this.placedPlatforms.find((p) => p.name === targetStop.name) ??
      null;

    const spawnPos = findPlatformAlignedSpawnForCandidates(
      this.trackNetwork,
      [{ stop: targetStop, platform: matchedPlatform }],
      nextStop,
      this.activeTramProfile.totalLengthMeters
    );

    await this.applyTeleportToNetworkPosition(spawnPos);

    const pose = this.lastPose!;
    return {
      stop: targetStop.name,
      x: Math.round(pose.joint.x * 100) / 100,
      z: Math.round(pose.joint.z * 100) / 100,
      loadedChunks: this.chunkGroups.size,
    };
  }

  private applyTramProfile(modelId: TramModelId): void {
    this.activeTramProfile = getTramDriveProfile(modelId);
    this.tram.setTramProfile(modelId);
    this.timetable.setBoardingDurationMultiplier(this.activeTramProfile.boardingDurationMultiplier);
    this.audio.setVehiclePitchMultiplier(this.activeTramProfile.audioPitchMultiplier);
    this.audio.setTramAudioProfile(resolveTramAudioProfile(modelId));
    if (!this.activeTramProfile.hasCruiseControl) {
      this.cruiseControlActive = false;
      this.cruiseTargetKmh = null;
    }
  }

  private openDriverReportCard(): void {
    if (this.shiftReportShown) return;
    this.shiftReportShown = true;
    const tt = this.timetable.getSnapshot();
    const avgComfort =
      this.shiftStats.comfortSamples > 0
        ? this.shiftStats.comfortSum / this.shiftStats.comfortSamples
        : tt.driverScore;
    const report = computeDriverReport({
      lineId: this.activeLineId,
      lineLabel: tt.lineLabel,
      tramModelId: this.activeTramProfile.modelId,
      tramDisplayName: this.activeTramProfile.displayName,
      stopsServiced: tt.stopsServiced,
      onTimeStopsServiced: tt.onTimeStopsServiced,
      delayedStopsServiced: tt.delayedStopsServiced,
      totalStopsInShift: this.shiftStats.totalStopsInShift,
      averageComfort: avgComfort,
      slowZonesCompleted: this.hazards?.getSlowZones().length ?? 0,
      slowZoneViolations: this.shiftStats.slowZoneViolations,
      hazardsCleared: this.shiftStats.hazardsCleared,
      hazardsHit: this.shiftStats.hazardsHit,
      passengersBoarded: tt.totalPassengersServiced,
      runnersBoarded: this.shiftStats.runnersBoarded,
      redLightViolations: this.shiftStats.redLightViolations,
      collisionsCount: this.shiftStats.collisionsCount,
      derailmentsCount: this.shiftStats.derailmentsCount,
      blinkerBonuses: this.shiftStats.blinkerBonuses,
      izsYieldBonuses: this.shiftStats.izsYieldBonuses,
      izsViolations: this.shiftStats.izsViolations,
      driverScore: tt.driverScore,
      distanceDrivenMeters: this.shiftStats.distanceMeters,
      elapsedShiftSec: tt.elapsedShiftSec,
      cheatedThisShift: this.cheatState.cheatedThisShift,
    });

    if (!shouldPersistShiftProgress(this.cheatState.cheatedThisShift)) {
      this.driverReportModal.show(report, false);
      return;
    }

    const prevRecord = this.lineRecords[this.activeLineId];
    const isNew = isNewLineRecord(prevRecord, report);
    if (isNew) {
      this.lineRecords[this.activeLineId] = {
        lineId: this.activeLineId,
        bestGrade: report.grade,
        bestScore: report.totalScore,
        tramModelId: report.tramModelId,
        updatedAtIso: new Date().toISOString(),
      };
      this.mainMenu.setLineRecords(this.lineRecords);
    }

    let payoutCzk = report.payoutCzk;
    if (this.gameplaySession.getKind() !== 'sandbox') {
      payoutCzk = Math.round(payoutCzk * earningsMultiplier(this.career));
      const fin = this.gameplaySession.finishShift(report, this.career, { skipTaskXp: true });
      this.career = fin.career;
      if (fin.czkBonus > 0) {
        this.dispecerScreen.creditTakeoverEarnings(fin.czkBonus, 0, 'career_bonus');
      }
      this.careerPanel.render(this.career, getActiveChallenges(formatUtcDateKey()));
      if (fin.promoted) {
        showPromotion(this.containerEl, fin.newRank, fin.unlocked);
      }
    }

    this.dispecerScreen.creditTakeoverEarnings(
      payoutCzk,
      tt.totalPassengersServiced,
      this.takeoverSession?.vehicleId ?? 'shift_3d'
    );
    this.hasSavedDispecerProgress = true;
    this.persistSave(true);
    this.driverReportModal.show(report, isNew);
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
        tramModelId: req.modelId,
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
      lineRecords: Object.keys(this.lineRecords).length > 0 ? { ...this.lineRecords } : undefined,
      career: this.career,
      settings: {
        touchMode: this.savedTouchMode,
        timeOfDay: this.timeOfDay,
        masterVolume: this.audio.getMasterVolume(),
        graphicsPreset: this.graphicsPreset,
        atmosphere: this.atmosphere,
        selectedTramModel: this.selectedTramModel,
        realismMode: this.realismMode,
        dynamicTimeOfDay: this.dynamicTimeOfDay,
      },
    };
    saveGameData(this.getSafeLocalStorage(), data);
    this.mainMenu.setSavedProgress(extractSavedProgressSummary(data));
  }

  private handleResetProgress(): void {
    resetSaveData(this.getSafeLocalStorage());
    this.best3DScore = 0;
    this.lineRecords = {};
    this.mainMenu.setLineRecords({});
    this.career = createDefaultCareerState();
    this.careerPanel.render(this.career, getActiveChallenges(formatUtcDateKey()));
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
    this.sideMirror.setSuppressed(true);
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
      this.exitOnFoot(true);
      this.persistSave();
    }
    this.mainMenu.setVisible(nextOpen);
    this.controls.emergencyBrake = false;
  }

  private toggleMinimap(): void {
    this.audio.unlock();
    const visible = this.minimap.toggle();
    this.setTemporaryHint(
      visible
        ? `Minimapa zapnuta (${formatKeyCodeLabel(this.keyBindings.toggleMinimap)})`
        : `Minimapa skryta (${formatKeyCodeLabel(this.keyBindings.toggleMinimap)})`,
      1200
    );
  }

  private cycleTimeOfDay(): void {
    this.audio.unlock();
    const next = nextAtmosphere(this.atmosphere);
    this.applyAtmosphere(next);
    this.persistSave();
    this.setTemporaryHint(`Atmosféra: ${ATMOSPHERE_PRESETS[next].label}`, 1500);
  }

  private applyAtmosphere(atm: AtmosphereId): void {
    this.atmosphere = atm;
    this.explicitClock01 = null;
    const preset = getAtmospherePreset(atm);
    this.timeOfDay = preset.timeOfDayEquivalent;
    this.mainMenu.setTimeOfDay(this.timeOfDay);
    this.applyResolvedAtmosphere(preset, true);
    this.tram.setInteriorWeather(preset.snowCover > 0.5);
    this.aiTraffic?.setTimeContext(this.timeOfDay, null);
    if (atm === 'winter' && !this.christmasLights) {
      this.christmasLights = true;
      this.tram.setChristmasLightsEnabled(true);
    }
    if (
      this.hasStartedShift &&
      !this.mainMenu.isVisible() &&
      !this.dispecerScreen.isVisible() &&
      (atm === 'rain' || atm === 'winter')
    ) {
      this.audio.getDispatchRadio().triggerSlipWeather();
    }
  }

  private applyGroundMaterial(preset: AtmospherePreset): void {
    const texLib = getSharedTextureLibrary();
    const isSnow = preset.snowCover > 0.5;
    const pbrGrass = isSnow ? null : getCachedPbrTextureSet('grass');
    const targetMap = isSnow ? texLib.snowGround.map : (pbrGrass?.map ?? texLib.grass.map);
    const targetNormal = isSnow
      ? texLib.snowGround.normalMap
      : (pbrGrass?.normalMap ?? texLib.grass.normalMap);
    const targetRough = isSnow
      ? texLib.snowGround.roughnessMap
      : (pbrGrass?.roughnessMap ?? texLib.grass.roughnessMap);

    if (this.groundMat.map !== targetMap) {
      this.groundMat.map = targetMap;
      this.groundMat.normalMap = targetNormal;
      this.groundMat.roughnessMap = targetRough;
      this.groundMat.needsUpdate = true;
    }
    if (isSnow) {
      this.groundMat.color.setHex(0xffffff);
      this.groundMat.normalScale.set(0.22, 0.22);
      this.groundMat.roughness = 0.72;
      this.groundVariationUniform.value = 0.0;
    } else {
      this.groundMat.color.setHex(pbrGrass ? 0x8eb870 : 0xffffff);
      this.groundMat.normalScale.set(pbrGrass ? 0.55 : 0.24, pbrGrass ? 0.55 : 0.24);
      this.groundMat.roughness = 0.94 - preset.wetness * 0.45;
      this.groundVariationUniform.value = pbrGrass ? 1.0 : 0.35;
    }
  }

  private applyResolvedAtmosphere(preset: AtmospherePreset, rebuildEnv: boolean): void {
    const gfx = getGraphicsPreset(this.graphicsPreset);
    const effectiveFogDensity = preset.fogDensity * gfx.fogDensityMultiplier;

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(preset.fogHex);
      this.scene.fog.density = effectiveFogDensity;
    } else {
      this.scene.fog = new THREE.FogExp2(preset.fogHex, effectiveFogDensity);
    }

    this.hemiLight.color.setHex(preset.hemiSkyHex);
    this.hemiLight.groundColor.setHex(preset.hemiGroundHex);
    this.hemiLight.intensity = preset.hemiIntensity;
    this.sunLight.color.setHex(preset.sunHex);
    this.sunLight.intensity = preset.sunIntensity;
    this.sunLight.castShadow = gfx.shadowsEnabled && preset.nightFactor < 0.65;
    this.renderer.toneMappingExposure = preset.exposure;

    if (rebuildEnv) {
      this.envManager.applyAtmosphere(
        this.scene,
        preset,
        gfx.envMapEnabled,
        gfx.envIntensityScale
      );
    } else {
      this.envManager.updateIntensity(
        this.scene,
        preset,
        gfx.envMapEnabled,
        gfx.envIntensityScale
      );
    }

    this.applyGroundMaterial(preset);

    setChunkAtmosphere(preset.nightFactor, preset.wetness, preset.snowCover);
    this.postProcessing.setBloomAtmosphere(preset.bloomStrength, preset.bloomThreshold);
    this.tram.setNightLightingFactor(preset.nightFactor);
    this.aiTrafficVisuals?.setNightFactor(preset.nightFactor);
    this.landmarks?.setNightFactor(preset.nightFactor);
    this.weatherParticles.configure(preset.precipitation, gfx.particleMultiplier);

    if (preset.nightFactor >= 0.65 && this.headlightMode === 'off') {
      this.headlightMode = preset.autoHeadlights;
      this.tram.setHeadlightMode(this.headlightMode);
    }
  }

  private applyGraphicsPreset(presetId: GraphicsPresetId): void {
    const gfx = getGraphicsPreset(presetId);
    this.graphicsPreset = gfx.id;
    this.mainMenu.setGraphicsPreset(gfx.id);
    this.pedestrianVisuals?.setQualityPreset(gfx.id);
    this.maybeStartHeroVehicleLoad(gfx.id);

    const texLib = getSharedTextureLibrary();
    const effectiveAnisotropy = Math.min(
      gfx.maxAnisotropy,
      this.renderer.capabilities.getMaxAnisotropy()
    );
    texLib.setMaxAnisotropy(effectiveAnisotropy);
    setPbrTexturesAnisotropy(effectiveAnisotropy);

    this.renderer.shadowMap.enabled = gfx.shadowsEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (gfx.shadowsEnabled) {
      if (this.sunLight.shadow.mapSize.x !== gfx.shadowMapSize) {
        this.sunLight.shadow.mapSize.set(gfx.shadowMapSize, gfx.shadowMapSize);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
      const half = gfx.shadowFrustumHalf;
      this.sunLight.shadow.camera.left = -half;
      this.sunLight.shadow.camera.right = half;
      this.sunLight.shadow.camera.top = half;
      this.sunLight.shadow.camera.bottom = -half;
      this.sunLight.shadow.camera.updateProjectionMatrix();
      this.sunLight.shadow.bias = gfx.shadowBias;
      this.sunLight.shadow.normalBias = gfx.shadowNormalBias;
    } else {
      this.sunLight.castShadow = false;
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
    }
    this.renderer.shadowMap.needsUpdate = true;

    if (this.cameraController.camera.far !== gfx.cameraFar) {
      this.cameraController.camera.far = gfx.cameraFar;
      this.cameraController.camera.updateProjectionMatrix();
    }

    this.postProcessing.applyPreset(
      gfx,
      window.innerWidth,
      Math.max(1, window.innerHeight),
      window.devicePixelRatio || 1
    );

    const atmPreset = getAtmospherePreset(this.atmosphere);
    this.applyResolvedAtmosphere(atmPreset, true);
  }

  private toggleChristmasLights(): void {
    this.audio.unlock();
    this.christmasLights = !this.christmasLights;
    this.tram.setChristmasLightsEnabled(this.christmasLights);
    this.setTemporaryHint(
      this.christmasLights ? '🎄 Vánoční osvětlení tramvaje ZAPNUTO' : 'Vánoční osvětlení VYPNUTO',
      1500
    );
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.audio.unlock();
    }
    this.setTemporaryHint(muted ? '🔇 Zvuk ztlumen (M)' : '🔊 Zvuk zapnut (M)', 1300);
  }

  private toggleDevOverlay(): void {
    const visible = this.hud.toggleDevOverlay();
    this.setTemporaryHint(visible ? 'Výkonový overlay ZAPNUT (F3)' : 'Výkonový overlay SKRYT (F3)', 1200);
  }

  private cycleHeadlights(): void {
    this.audio.unlock();
    this.headlightMode = nextHeadlightMode(this.headlightMode);
    this.tram.setHeadlightMode(this.headlightMode);
    this.setTemporaryHint(`Světla tramvaje: ${formatHeadlightLabel(this.headlightMode)}`, 1400);
  }

  private updateStreetPointLights(px: number, pz: number, nightFactor: number): void {
    const lightCount = this.streetPointLights.length;
    if (nightFactor <= 0.1 || lightCount === 0) {
      for (let i = 0; i < lightCount; i++) this.streetPointLights[i].intensity = 0;
      return;
    }

    const slots = Math.min(lightCount, this.lampTopDistSq.length);
    const topDist = this.lampTopDistSq;
    const topX = this.lampTopX;
    const topZ = this.lampTopZ;
    for (let i = 0; i < slots; i++) {
      topDist[i] = Infinity;
    }
    const maxDistSq = 130 * 130;

    for (const group of this.chunkGroups.values()) {
      const lamps = group.userData.lampPositions as readonly Vec2[] | undefined;
      if (!lamps) continue;
      for (let k = 0; k < lamps.length; k++) {
        const lamp = lamps[k];
        const dx = lamp.x - px;
        const dz = lamp.z - pz;
        const dSq = dx * dx + dz * dz;
        if (dSq >= maxDistSq || dSq >= topDist[slots - 1]) continue;

        let insertAt = slots - 1;
        while (insertAt > 0 && dSq < topDist[insertAt - 1]) {
          topDist[insertAt] = topDist[insertAt - 1];
          topX[insertAt] = topX[insertAt - 1];
          topZ[insertAt] = topZ[insertAt - 1];
          insertAt--;
        }
        topDist[insertAt] = dSq;
        topX[insertAt] = lamp.x;
        topZ[insertAt] = lamp.z;
      }
    }

    const intensity = 20 * nightFactor;
    for (let i = 0; i < lightCount; i++) {
      const pl = this.streetPointLights[i];
      if (i < slots && topDist[i] < maxDistSq) {
        pl.position.set(topX[i], 5.7, topZ[i]);
        pl.intensity = intensity;
      } else {
        pl.intensity = 0;
      }
    }
  }

  private filterNearChunk<T extends { points: readonly (readonly [number, number])[] }>(
    items: readonly T[],
    chunk: OsmChunk,
    margin = 200
  ): T[] {
    const minX = chunk.cx * chunk.chunkSize - margin;
    const maxX = (chunk.cx + 1) * chunk.chunkSize + margin;
    const minZ = chunk.cz * chunk.chunkSize - margin;
    const maxZ = (chunk.cz + 1) * chunk.chunkSize + margin;
    return items.filter((item) => {
      let itemMinX = Infinity;
      let itemMaxX = -Infinity;
      let itemMinZ = Infinity;
      let itemMaxZ = -Infinity;
      for (const [px, pz] of item.points) {
        if (px < itemMinX) itemMinX = px;
        if (px > itemMaxX) itemMaxX = px;
        if (pz < itemMinZ) itemMinZ = pz;
        if (pz > itemMaxZ) itemMaxZ = pz;
      }
      return itemMaxX >= minX && itemMinX <= maxX && itemMaxZ >= minZ && itemMinZ <= maxZ;
    });
  }

  private syncAiRoads(): void {
    if (!this.aiTraffic || !this.tramState) return;
    const pose = this.trackNetwork.computeArticulatedPose(this.tramState.position, this.lastPose);
    const loadedRoads = this.chunkManager.getLoadedRoads();
    const merged = loadedRoads.length > 0 ? loadedRoads : this.allRoads;
    this.aiTraffic.setActiveRoads(merged, pose.joint);
  }

  private prewarmSharedShaders(): void {
    if (this.disposed) return;
    const specs = getChunkPrewarmMaterialSpecs();
    if (specs.length === 0) return;

    const prewarmGroup = new THREE.Group();
    prewarmGroup.name = '__shader_prewarm__';
    const prewarmGeom = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    const vertCount = prewarmGeom.getAttribute('position').count;
    prewarmGeom.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(vertCount * 3).fill(1), 3));
    prewarmGeom.setAttribute(
      'aBuildingMeta',
      new THREE.Float32BufferAttribute(new Float32Array(vertCount * 3).fill(1), 3)
    );
    const createdInstanced: THREE.InstancedMesh[] = [];
    const identity = new THREE.Matrix4();

    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      if (spec.instanced) {
        const inst = new THREE.InstancedMesh(prewarmGeom, spec.material, 1);
        inst.setMatrixAt(0, identity);
        inst.frustumCulled = false;
        createdInstanced.push(inst);
        prewarmGroup.add(inst);
      } else {
        const mesh = new THREE.Mesh(prewarmGeom, spec.material);
        mesh.frustumCulled = false;
        prewarmGroup.add(mesh);
      }
    }

    prewarmGroup.position.set(0, -5000, 0);
    this.scene.add(prewarmGroup);
    try {
      this.renderer.compile(this.scene, this.cameraController.camera);
    } catch {
      // Never block startup if WebGL driver rejects pre-warm compile
    } finally {
      this.scene.remove(prewarmGroup);
      for (let i = 0; i < createdInstanced.length; i++) {
        createdInstanced[i].dispose();
      }
      prewarmGeom.dispose();
    }
  }

  private attachCompletedChunk(key: string, group: THREE.Group): void {
    if (this.disposed || this.chunkGroups.has(key) || !this.chunkManager.hasLoadedChunk(key)) {
      disposeChunkGroup(group);
      return;
    }
    this.chunkGroups.set(key, group);
    this.worldGroup.add(group);
    this.aiRoadsDirty = true;
  }

  private createChunkBuildJobForKey(key: string, chunk: OsmChunk) {
    const gfx = getGraphicsPreset(this.graphicsPreset);
    return createIncrementalChunkBuildJob({
      key,
      chunk,
      treesEnabled: gfx.treesEnabled,
      allPlatforms: this.placedPlatforms,
      landmarkFootprints: this.landmarks?.getPlacedFootprints() ?? [],
      buildingBatchSize: 24,
      getLocalTracks: () => this.filterNearChunk(this.allTracks, chunk, 200),
      getLocalRoads: () => {
        const loadedRoads = this.chunkManager.getLoadedRoads();
        const roadById = new Map<number, (typeof this.allRoads)[number]>();
        for (const r of chunk.roads) roadById.set(r.id, r);
        for (const r of this.allRoads) roadById.set(r.id, r);
        for (const r of loadedRoads) roadById.set(r.id, r);
        return this.filterNearChunk(Array.from(roadById.values()), chunk, 200);
      },
    });
  }

  private async syncImmediateCenterChunkAndStreamRest(x: number, z: number): Promise<void> {
    const chunkSize = this.chunkManager.getChunkSizeMeters();
    const { cx, cz } = worldToChunkCoords(x, z, chunkSize);
    const centerKey = getChunkKey(cx, cz);

    // Cancel stale build jobs that are already far away from the new focus window
    this.chunkScheduler.pruneBuildsOutside((k) => {
      if (k === centerKey) return true;
      const [kcxStr, kczStr] = k.split('_');
      const kcx = Number(kcxStr);
      const kcz = Number(kczStr);
      return Math.abs(kcx - cx) <= 2 && Math.abs(kcz - cz) <= 2;
    });

    this.immediateSyncChunkKey = centerKey;
    try {
      await this.withTimeout(
        this.chunkManager.updatePosition(x, z, { awaitCenterOnly: true }),
        8000
      );
      if (!this.chunkGroups.has(centerKey)) {
        if (this.chunkScheduler.hasPendingBuild(centerKey)) {
          const completed = this.chunkScheduler.completeBuildSynchronously(centerKey);
          if (completed) {
            this.attachCompletedChunk(centerKey, completed);
          }
        } else {
          const centerChunk = this.chunkManager.getLoadedChunk(centerKey);
          if (centerChunk) {
            const job = this.createChunkBuildJobForKey(centerKey, centerChunk);
            while (!job.step()) {
              // Build only the immediate chunk under the tram synchronously
            }
            this.attachCompletedChunk(centerKey, job.finalize());
          }
        }
      }
    } finally {
      this.immediateSyncChunkKey = null;
    }

    this.syncAiRoads();
    this.aiRoadsDirty = false;
    this.lastAiRoadsSyncMs = performance.now();
    this.skipNextProfilerFrame = true;
  }

  private handleChunkLoaded(key: string, chunk: OsmChunk): void {
    if (this.chunkGroups.has(key) || this.disposed || !this.chunkManager.hasLoadedChunk(key)) {
      return;
    }
    const job = this.createChunkBuildJobForKey(key, chunk);
    if (key === this.immediateSyncChunkKey) {
      while (!job.step()) {
        // Immediate center chunk fast-path for startup and tp
      }
      this.attachCompletedChunk(key, job.finalize());
      this.immediateSyncChunkKey = null;
      return;
    }
    this.chunkScheduler.enqueueBuild(job);
  }

  private handleChunkUnloaded(key: string): void {
    this.chunkScheduler.cancelBuild(key);
    const group = this.chunkGroups.get(key);
    if (!group) {
      return;
    }
    this.worldGroup.remove(group);
    this.chunkGroups.delete(key);
    this.chunkScheduler.enqueueDispose(createIncrementalChunkDisposeJob(key, group, 6));
    this.aiRoadsDirty = true;
  }

  private readonly onFirstGesture = (): void => {
    this.audio.unlock();
  };

  private toggleCamera(): void {
    this.audio.unlock();
    const mode = this.cameraController.toggleMode();
    this.tram.setCabViewVisibility(mode === 'cab');
    this.tram.interior.setDetailVisible(mode === 'cab');
  }

  private togglePhotoMode(): void {
    if (this.photoMode.isActive()) {
      this.photoMode.exit();
      this.hud.setVisible(true);
      this.minimap.setVisible(this.photoSavedMinimapVisible);
      if (this.onFoot.isActive()) {
        this.onFootHud.show();
      }
      this.cameraController.setExternalControl(this.onFoot.isActive());
      const camMode = this.cameraController.getMode();
      this.tram.setCabViewVisibility(camMode === 'cab' && !this.onFoot.isActive());
      this.tram.interior.setDetailVisible(camMode === 'cab' && !this.onFoot.isActive());
    } else {
      this.photoSavedMinimapVisible = this.minimap.isVisible();
      this.hud.setVisible(false);
      this.minimap.setVisible(false);
      this.onFootHud.hide();
      this.sideMirror.setSuppressed(true);
      this.cameraController.setExternalControl(true);
      this.tram.setCabViewVisibility(false);
      this.tram.interior.setDetailVisible(true);
      this.photoMode.enter();
    }
  }

  private toggleSideMirror(): void {
    this.audio.unlock();
    const open = this.sideMirror.toggleManual();
    this.setTemporaryHint(open ? 'Boční zrcátko vysunuto' : 'Boční zrcátko zasunuto', 1200);
  }

  private cycleWipers(): void {
    this.audio.unlock();
    this.wiperState.mode = nextCabWiperMode(this.wiperState.mode);
    this.wiperState.pauseSec = 0;
    this.audio.playCabSwitchClick(1240);
    this.setTemporaryHint(`Stěrače: ${formatWiperModeLabel(this.wiperState.mode)}`, 1400);
  }

  private enterOnFoot(): void {
    if (!this.lastPose || this.onFoot.isActive()) return;
    this.tram.setStandingPassengersHidden(true);
    this.tram.interior.setDetailVisible(true);
    this.tram.setCabViewVisibility(true);
    this.onFoot.enter(this.lastPose);
    this.hud.setOnFootMode(true);
    this.sideMirror.setSuppressed(true);
  }

  private exitOnFoot(switchToCabCamera = true): void {
    if (!this.onFoot.isActive()) return;
    this.onFoot.exit();
    this.hud.setOnFootMode(false);
    this.tram.setStandingPassengersHidden(false);
    this.cabDoorOpen01 = 0;
    if (switchToCabCamera) {
      while (this.cameraController.getMode() !== 'cab') {
        this.cameraController.toggleMode();
      }
    }
    const camMode = this.cameraController.getMode();
    this.tram.setCabViewVisibility(camMode === 'cab');
    this.tram.interior.setDetailVisible(camMode === 'cab');
    this.tram.setOnFootProximity(null);
  }

  private handleInteractKey(): void {
    this.audio.unlock();
    if (this.onFoot.isActive()) return;
    const check = canLeaveCab(this.tramState.speed, {
      derailmentActive: this.derailCtl.isActive(),
      modalOpen: this.incidentModal.isVisible() || this.driverReportModal.isVisible(),
    });
    if (!check.ok) {
      this.setTemporaryHint(check.reason, 2000);
      return;
    }
    this.enterOnFoot();
  }

  private ringBell(): void {
    this.audio.unlock();
    this.audio.playBell();
    this.gameplaySession.onBell();
    if (this.lastPose && this.aiTrams) {
      this.aiTrams.triggerPlayerBellGreeting(this.lastPose.frontSection);
    }
    if (this.lastPose && this.aiTraffic) {
      this.aiTraffic.notifyPlayerBell(
        this.lastPose.frontSection,
        28,
        this.lastPose.frontSection.heading
      );
    }
    if (this.lastPose && this.hazards && this.tramState) {
      const clearRes = this.hazards.notifyBell(
        this.lastPose.frontSection,
        this.lastPose.frontSection.heading,
        this.tramState.speed
      );
      if (clearRes.clearedCount > 0) {
        this.shiftStats.hazardsCleared += clearRes.clearedCount;
        this.timetable.awardBonusPoints(clearRes.bonusPoints);
        this.setTemporaryHint(
          `Překážka uvolnila trať! (+${clearRes.bonusPoints} b.)`,
          2200
        );
        return;
      }
    }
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
      this.audio.playDoorOpen();
      this.setTemporaryHint(res.message, 2200);
    } else if (res.event === 'closing_started') {
      this.audio.playDoorWarning();
      this.setTemporaryHint(res.message, 1500);
    }
  }

  private syncAfterSwitchChange(newDirection?: SwitchDirection): void {
    this.tramState = {
      ...this.tramState,
      position: this.trackNetwork.commitAheadPath(this.tramState.position),
    };
    const upcoming = this.trackNetwork.findUpcomingSwitch(this.tramState.position);
    this.switchVisuals?.sync(upcoming?.locked ? upcoming.switchId : null);
    const orderedStops = this.trackNetwork.getOrderedActiveRouteStops(
      this.tramState.position,
      this.stops
    );
    this.timetable.syncRouteStops(orderedStops);
    if (newDirection) {
      const arrow = formatSwitchDirectionArrow(newDirection);
      const label = formatSwitchDirectionLabel(newDirection);
      this.setTemporaryHint(`Výhybka přehozena: ${arrow} ${label}`, 1600);
    }
  }

  private toggleNextSwitch(): void {
    this.audio.unlock();
    if (!this.trackNetwork || !this.tramState) {
      return;
    }
    const upcomingBefore = this.trackNetwork.findUpcomingSwitch(this.tramState.position);
    if (
      upcomingBefore &&
      !upcomingBefore.locked &&
      this.taskManager.decideSwitchFailure({
        atmosphere: this.atmosphere,
        missionForcesFrozen: this.missionForcedFrozenSwitch,
        switchId: upcomingBefore.switchId,
      })
    ) {
      const swNode = this.trackNetwork.getSwitch(upcomingBefore.switchId);
      if (swNode) {
        this.taskManager.spawn(
          'manualSwitch',
          { space: 'world', x: swNode.x, z: swNode.z, location: 'outside' },
          { switchId: swNode.id }
        );
        this.audio.getDispatchRadio().triggerSwitchFault();
        this.setTemporaryHint('Porucha přestavníku výhybky — přehoď ručně tágem!', 3200);
        return;
      }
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
    this.syncAfterSwitchChange(result.newDirection);
    this.audio.playCabSwitchClick(980);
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
    if (this.taskManager.blocksDeparture()) {
      this.setTemporaryHint('Zatažená záchranná brzda v salonu — uvolni ji pěšky (F)!', 2400);
      return;
    }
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

  private toggleCruiseControl(): void {
    this.audio.unlock();
    if (!this.activeTramProfile.hasCruiseControl) {
      this.cruiseControlActive = false;
      this.cruiseTargetKmh = null;
      this.setTemporaryHint(`${this.activeTramProfile.displayName} nemá tempomat`, 1800);
      return;
    }
    if (this.cruiseControlActive) {
      this.cruiseControlActive = false;
      this.cruiseTargetKmh = null;
      this.audio.playCabSwitchClick(880);
      this.setTemporaryHint('Tempomat vypnut', 1200);
      return;
    }
    const curKmh = Math.abs(this.tramState.speed) * 3.6;
    const limitKmh = this.tramState.speedLimitKmh;
    const targetKmh = curKmh > 6 ? Math.min(limitKmh, Math.round(curKmh)) : limitKmh;
    this.cruiseControlActive = true;
    this.cruiseTargetKmh = targetKmh;
    this.audio.playCabSwitchClick(1360);
    this.setTemporaryHint(`Tempomat zapnut: max ${targetKmh} km/h`, 1600);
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
    if (this.controllerNotchIndex < 0) {
      if (this.cruiseControlActive) {
        this.cruiseControlActive = false;
        this.cruiseTargetKmh = null;
      }
      if (Math.abs(this.tramState.speed) <= 0.15) {
        if (!this.reverseArmed) {
          this.audio.playCabSwitchClick(760);
        }
        this.reverseArmed = true;
      }
    }
  }

  private setControllerNeutral(): void {
    this.controllerNotchIndex = stepControllerNotch(this.controllerNotchIndex, 'coast_neutral');
    this.reverseArmed = false;
  }

  private toggleBlinker(mode: 'left' | 'right' | 'hazard'): void {
    this.audio.unlock();
    this.blinkerState = this.blinkerState === mode ? 'none' : mode;
    if (this.blinkerState === 'none') {
      this.setTemporaryHint('Blinkry vypnuty', 900);
      return;
    }
    this.blinkerTimerSec = 0;
    if (this.trackNetwork && this.tramState && mode !== 'hazard') {
      const up = this.trackNetwork.findUpcomingSwitch(this.tramState.position, 55);
      if (
        up &&
        !this.awardedBlinkerSwitchIds.has(up.switchId) &&
        up.direction === mode
      ) {
        this.awardedBlinkerSwitchIds.add(up.switchId);
        this.shiftStats.blinkerBonuses++;
        this.timetable.awardBonusPoints(15);
        this.setTemporaryHint('Vzorné blikání před výhybkou (+15 b.)', 1600);
      }
    }
  }

  private hasImminentObstacleWithin25m(pose: ArticulatedPose): boolean {
    const fx = Math.sin(pose.frontSection.heading);
    const fz = Math.cos(pose.frontSection.heading);
    const check = (ox: number, oz: number): boolean => {
      const dx = ox - pose.frontSection.x;
      const dz = oz - pose.frontSection.z;
      const along = dx * fx + dz * fz;
      const lat = Math.abs(dx * -fz + dz * fx);
      return along > 0 && along <= 26 && lat <= 3.5;
    };
    if (this.aiTraffic) {
      for (const c of this.aiTraffic.getCars()) {
        if (check(c.x, c.z)) return true;
      }
      for (const t of this.aiTraffic.getTrams()) {
        if (check(t.pose.joint.x, t.pose.joint.z)) return true;
      }
    }
    if (this.hazards) {
      for (const h of this.hazards.getHazards()) {
        if (h.state === 'active' && check(h.x, h.z)) return true;
      }
    }
    return false;
  }

  private setEmergencyBrake(active: boolean): void {
    const wasActive = this.controls.emergencyBrake;
    this.controls.emergencyBrake = active;
    if (active) {
      this.controllerNotchIndex = 0;
      this.reverseArmed = false;
      this.cruiseControlActive = false;
      this.cruiseTargetKmh = null;
      if (!wasActive) {
        this.avertedNoticeShownForBrake = false;
        this.brakeAvertedCandidate = false;
        this.audio.playMagneticBrakeClamp();
      }
    } else {
      this.avertedNoticeShownForBrake = false;
      this.brakeAvertedCandidate = false;
    }
  }

  private readonly onResize = (): void => {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    const gfx = getGraphicsPreset(this.graphicsPreset);
    const pr = Math.min(window.devicePixelRatio || 1, gfx.pixelRatioCap);
    this.postProcessing.resize(width, height, pr);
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

    const isDevConsoleHotkey =
      ev.code === 'Backquote' || (ev.ctrlKey && ev.shiftKey && ev.code === 'KeyC');
    if (isDevConsoleHotkey && !ev.repeat) {
      ev.preventDefault();
      this.devConsole.toggle();
      return;
    }

    if (ev.code === 'Escape') {
      if (!ev.repeat) {
        if (this.devConsole.isOpen()) {
          ev.preventDefault();
          this.devConsole.close();
          return;
        }
        if (this.photoMode.isActive()) {
          this.togglePhotoMode();
          return;
        }
        if (this.activeGameMode === 'dispecer' && this.dispecerScreen.closeModalsOnEscape()) {
          return;
        }
        this.toggleMenu();
      }
      return;
    }

    if (this.devConsole.isOpen()) {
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

    if (ev.code === 'F9' && !ev.repeat) {
      ev.preventDefault();
      this.togglePhotoMode();
      return;
    }

    if (this.photoMode.isActive()) {
      return;
    }

    if (ev.code === 'F3' && !ev.repeat) {
      ev.preventDefault();
      this.toggleDevOverlay();
      return;
    }

    if (this.onFoot.isActive() && this.onFoot.handleKeyDown(ev, this.keyBindings)) {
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

    if (isEmergencyBrakeKey(ev.code, kb)) {
      ev.preventDefault();
      this.setEmergencyBrake(true);
      return;
    }

    if (ev.code === kb.activateSand) {
      ev.preventDefault();
      if (!this.sandingHeld) {
        this.audio.playCabSwitchClick(1520);
      }
      this.sandingHeld = true;
      return;
    }

    if (ev.repeat) {
      return;
    }

    if (ev.code === kb.toggleHud) {
      ev.preventDefault();
      this.hud.toggleCleanCabMode();
      this.devConsole.updateState(this.cheatState, this.hud.isCleanCabMode());
    } else if (ev.code === 'KeyJ') {
      ev.preventDefault();
      this.hud.toggleScheduleDrawer();
    } else if (ev.code === kb.toggleCruiseControl) {
      ev.preventDefault();
      this.toggleCruiseControl();
    } else if (ev.code === kb.toggleMirror) {
      ev.preventDefault();
      this.toggleSideMirror();
    } else if (ev.code === kb.blinkerLeft) {
      ev.preventDefault();
      this.toggleBlinker('left');
    } else if (ev.code === kb.blinkerRight) {
      ev.preventDefault();
      this.toggleBlinker('right');
    } else if (ev.code === kb.blinkerHazard) {
      ev.preventDefault();
      this.toggleBlinker('hazard');
    } else if (ev.code === kb.toggleCamera) {
      ev.preventDefault();
      this.toggleCamera();
    } else if (ev.code === kb.toggleDoors) {
      ev.preventDefault();
      this.toggleDoors();
    } else if (ev.code === kb.toggleSwitch) {
      ev.preventDefault();
      this.toggleNextSwitch();
    } else if (
      ev.code === kb.ringBell ||
      (ev.code === 'Space' && this.isFallbackCodeUnbound('Space'))
    ) {
      ev.preventDefault();
      this.ringBell();
    } else if (ev.code === kb.interact) {
      ev.preventDefault();
      this.handleInteractKey();
    } else if (ev.code === kb.toggleWipers) {
      ev.preventDefault();
      this.cycleWipers();
    } else if (ev.code === kb.toggleMinimap) {
      ev.preventDefault();
      this.toggleMinimap();
    } else if (ev.code === kb.cycleTimeOfDay) {
      ev.preventDefault();
      this.cycleTimeOfDay();
    } else if (ev.code === kb.cycleHeadlights) {
      ev.preventDefault();
      this.cycleHeadlights();
    } else if (ev.code === kb.toggleMute) {
      ev.preventDefault();
      this.toggleMute();
    } else if (ev.code === kb.radioCheck) {
      ev.preventDefault();
      this.triggerManualRadioCheck();
    }
  };

  private toggleDispatchRadio(): void {
    const radio = this.audio.getDispatchRadio();
    const next = !radio.isEnabled();
    radio.setEnabled(next);
    this.setTemporaryHint(next ? 'Vysílačka dispečinku: ZAP' : 'Vysílačka dispečinku: VYP', 1500);
  }

  private triggerManualRadioCheck(): void {
    this.audio.unlock();
    const radio = this.audio.getDispatchRadio();
    if (!radio.isEnabled()) {
      this.setTemporaryHint('Vysílačka dispečinku je vypnutá', 1800);
      return;
    }
    radio.triggerRadioCheck(this.hasStartedShift ? this.activeLineNumber : null);
  }

  private readonly onKeyUp = (ev: KeyboardEvent): void => {
    if (this.devConsole.isOpen()) {
      return;
    }
    if (this.onFoot.isActive()) {
      this.onFoot.handleKeyUp(ev, this.keyBindings);
    }
    if (isEmergencyBrakeKey(ev.code, this.keyBindings)) {
      this.setEmergencyBrake(false);
    }
    if (ev.code === this.keyBindings.activateSand) {
      this.sandingHeld = false;
    }
  };

  private readonly loop = (nowMs: number): void => {
    if (this.disposed) {
      return;
    }
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    const rawFrameDeltaMs = this.lastProfilerRafMs > 0 ? nowMs - this.lastProfilerRafMs : 0;
    this.lastProfilerRafMs = nowMs;
    const menuOpen = this.mainMenu.isVisible();
    if (this.activeGameMode === 'dispecer') {
      this.skipNextProfilerFrame = true;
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

    const dtPaused =
      menuOpen ||
      this.photoMode.isActive() ||
      this.driverReportModal.isVisible() ||
      this.incidentModal.isVisible();
    const dt = dtPaused ? 0 : rawDt;
    let aiMs = 0;
    let chunkBuildMs = 0;
    let chunkDisposeMs = 0;
    let renderMs = 0;
    if (rawDt > 0.001 && rawDt < 0.5) {
      const instantFps = 1 / rawDt;
      this.smoothedFps = this.smoothedFps * 0.9 + instantFps * 0.1;
    }

    let atmPreset = getAtmospherePreset(this.atmosphere);
    if (this.dynamicTimeOfDay && !dtPaused) {
      this.dynamicClock01 = (this.dynamicClock01 + dt / 240) % 1;
      const baseWeather =
        this.atmosphere === 'rain' ? 'rain' : this.atmosphere === 'winter' ? 'winter' : 'clear';
      atmPreset = interpolateAtmosphereByClock(this.dynamicClock01, baseWeather);
      const rebuildEnv = nowMs - this.lastDynamicEnvRebuildMs >= 3500;
      if (rebuildEnv) {
        this.lastDynamicEnvRebuildMs = nowMs;
      }
      this.applyResolvedAtmosphere(atmPreset, rebuildEnv);
      this.aiTraffic?.setTimeContext(atmPreset.timeOfDayEquivalent, this.dynamicClock01);
    }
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

    const slowEval = this.hazards
      ? this.hazards.evaluateSlowZone(this.tramState.position, this.trackNetwork)
      : { active: false, limitKmh: null, upcomingMeters: null, zone: null };
    this.slowZoneActive = slowEval.active;
    if (!dtPaused) {
      if (slowEval.active && !this.wasInSlowZone) {
        this.audio.getDispatchRadio().triggerSlowZone();
      }
      this.wasInSlowZone = slowEval.active;
    }

    const effectiveCruiseTargetMs =
      this.cruiseControlActive && this.activeTramProfile.hasCruiseControl
        ? Math.min(
            this.cruiseTargetKmh ?? this.tramState.speedLimitKmh,
            this.tramState.speedLimitKmh,
            slowEval.active && slowEval.limitKmh !== null ? slowEval.limitKmh : 999
          ) / 3.6
        : null;

    const sandingRequested = this.sandingHeld || nowMs < this.sandingBurstUntilMs;
    const collisionImminent25m =
      this.controls.emergencyBrake && this.lastPose
        ? this.hasImminentObstacleWithin25m(this.lastPose)
        : false;

    if (this.onFoot.isActive()) {
      this.controllerNotchIndex = 0;
      this.reverseArmed = false;
    }
    const notchSpec = getControllerNotchSpec(this.controllerNotchIndex);
    const blockedByBrake = this.onFoot.isActive() || this.taskManager.blocksDeparture();
    const currentControls: TramControls = {
      accelerate: false,
      brakeOrReverse: false,
      emergencyBrake: this.controls.emergencyBrake,
      targetController: blockedByBrake ? Math.min(0, notchSpec.value) : notchSpec.value,
      cruiseControlTargetMs: effectiveCruiseTargetMs,
      allowReverse: this.reverseArmed,
      doorsOpen: doorsOpenNow,
      passengerCount: this.tramState.passengerCount,
      maxSpeedLimitKmh: slowEval.active && slowEval.limitKmh !== null ? slowEval.limitKmh : undefined,
      suppressOverspeedPenalty: isPenaltySuppressed(this.cheatState),
      adhesionMultiplier:
        notchSpec.value > 0 ? atmPreset.accelAdhesion : atmPreset.brakingAdhesion,
      sandingActive: sandingRequested,
      weatherWetOrSnow: atmPreset.isSlippery,
      collisionImminentWithin25m: collisionImminent25m,
    };

    if (nowMs > this.statusHintUntilMs) {
      this.statusHint = '';
    }

    let pose: ArticulatedPose;
    if (this.derailCtl.isActive()) {
      const derailRes = dtPaused ? null : this.derailCtl.update(dt);
      pose = derailRes ? derailRes.pose : (this.lastPose ?? this.trackNetwork.computeArticulatedPose(this.tramState.position, null));
      this.lastPose = pose;
      if (derailRes?.justStopped && !this.incidentModal.isVisible()) {
        this.incidentModal.show({
          kind: 'derailment',
          title: 'Mimořádná událost — Vykolejení (Dispečink DPO)',
          cause: this.activeDerailCause || 'Vykolejení tramvaje při překročení rychlosti',
          fineCzk: 22000,
          distanceMeters: derailRes.distanceM,
        });
      }
    } else {
      if (this.cheatState.infiniteSand && this.tramState.sandLevel01 !== 1.0) {
        this.tramState = { ...this.tramState, sandLevel01: 1.0 };
      }
      const effectiveOverrides = applyCheatPhysicsOverrides(
        this.activeTramProfile.physicsOverrides,
        this.cheatState
      );
      const stepDistEstimate = Math.abs(this.tramState.speed) * dt;
      const subSteps =
        !dtPaused && dt > 0 ? Math.max(1, Math.min(8, Math.ceil(stepDistEstimate / 1.5))) : 1;
      const subDt = dt / subSteps;
      let nextPose: ArticulatedPose | null = null;
      for (let s = 0; s < subSteps; s++) {
        this.tramState = this.trackNetwork.stepTram(
          this.tramState,
          currentControls,
          subDt,
          effectiveOverrides
        );
        if (this.cheatState.infiniteSand && this.tramState.sandLevel01 !== 1.0) {
          this.tramState = { ...this.tramState, sandLevel01: 1.0 };
        }
        if (this.tramState.collisionAverted && !this.avertedNoticeShownForBrake) {
          this.brakeAvertedCandidate = true;
        }
        nextPose = this.trackNetwork.computeArticulatedPose(this.tramState.position, this.lastPose);
        this.lastPose = nextPose;
      }
      pose =
        nextPose ??
        this.lastPose ??
        this.trackNetwork.computeArticulatedPose(this.tramState.position, null);
      this.tram.updateFromPose(pose);
    }
    const wiperStep = stepWipers(this.wiperState, dt, atmPreset.precipitation);
    this.lastWipersMoving = wiperStep.isMoving;
    this.tram.setWiperAngle01(wiperStep.angle01);
    if (
      !dtPaused &&
      wiperStep.directionChanged &&
      wiperStep.isMoving &&
      this.cameraController.getMode() === 'cab'
    ) {
      this.audio.playWiperSwish(this.wiperState.dir, atmPreset.precipitation === 'none' ? 1.0 : 0.72);
    }
    this.dropsCoverage = stepGlassDrops(
      this.dropsCoverage,
      atmPreset.precipitation,
      wiperStep.sweepCompleted,
      dt
    );
    this.tram.updateEffects(
      dt,
      this.tramState.braking || this.tramState.magneticBrakeActive || this.tramState.controller < -0.05
    );
    const hasSand = (this.tramState.sandLevel01 ?? 1) > 0.001;
    const sandVisualActive =
      !dtPaused &&
      !this.derailCtl.isActive() &&
      hasSand &&
      (sandingRequested ||
        Boolean(this.tramState.sandingActive) ||
        (this.tramState.magneticBrakeActive && Math.abs(this.tramState.speed) > 0.25));
    if (sandVisualActive) {
      this.gameplaySession.onSandUsed(atmPreset.isSlippery);
    }
    this.sandParticles.update(dt, sandVisualActive, pose, this.tramState.speed);
    const curveRadiusForSway = this.trackNetwork.computeCurveRadiusMeters(this.tramState.position);
    this.cameraController.update(pose, {
      dt: rawDt,
      speedMs: this.tramState.speed,
      accelMs2: this.tramState.acceleration,
      inSwitchZone: this.tramState.inSwitchOrCurveZone,
      lateralCurvature:
        Number.isFinite(curveRadiusForSway) && Math.abs(curveRadiusForSway) > 1
          ? 1 / curveRadiusForSway
          : 0,
    });
    if (this.photoMode.isActive()) {
      this.photoMode.update(rawDt);
    }
    let footRes: OnFootUpdateResult | null = null;
    if (this.onFoot.isActive() && !dtPaused) {
      const footObbs = buildTramSectionObbs(pose, this.activeTramProfile.modelId);
      const interactables = this.taskVisuals.buildInteractables(
        this.taskManager.getActive(),
        pose,
        DEFAULT_TRAM_WALK_LAYOUT,
        doorsOpenNow
      );
      footRes = this.onFoot.update(dt, {
        pose,
        doorsOpen: doorsOpenNow,
        tramObbs: footObbs,
        interactables,
        keyBindings: this.keyBindings,
      });
      this.cabDoorOpen01 = footRes.cabDoorOpen01;
      const ps = this.onFoot.getPlayerState();
      if (ps.location === 'inside') {
        const secId = ps.v >= 0 ? 'front' : 'rear';
        const secZ = ps.v >= 0 ? ps.v - 6.2 : ps.v + 6.2;
        this.tram.setOnFootProximity(secId, ps.u, secZ);
      } else {
        this.tram.setOnFootProximity(null);
      }
      if (footRes.requestReturnToCab) {
        this.exitOnFoot(true);
      }
    } else if (!this.onFoot.isActive()) {
      this.tram.setOnFootProximity(null);
      const seat = OnFootModeController.computeCabSeatTransform(pose);
      this.playerModel.setSeated(true);
      this.playerModel.setOutdoorVest(false);
      this.playerModel.setTransform(seat.x, seat.y, seat.z, seat.yaw);
      const camPos = this.cameraController.camera.position;
      const distToCabSeat = Math.hypot(camPos.x - seat.x, camPos.y - (seat.y + 1.1), camPos.z - seat.z);
      this.playerModel.setVisible(
        this.cameraController.getMode() !== 'cab' && (!this.photoMode.isActive() || distToCabSeat > 3.2)
      );
    }

    if (dt > 0) {
      if (this.shiftStats.lastPos) {
        this.shiftStats.distanceMeters += Math.hypot(
          pose.joint.x - this.shiftStats.lastPos.x,
          pose.joint.z - this.shiftStats.lastPos.z
        );
      }
      this.shiftStats.lastPos = { x: pose.joint.x, z: pose.joint.z };
      this.shiftStats.comfortSum += this.tramState.comfort;
      this.shiftStats.comfortSamples++;
      if (this.slowZoneActive && this.tramState.overspeed && !isPenaltySuppressed(this.cheatState)) {
        if (!this.shiftStats.wasOverspeedInSlowZone) {
          this.shiftStats.slowZoneViolations++;
          this.shiftStats.wasOverspeedInSlowZone = true;
        }
      } else {
        this.shiftStats.wasOverspeedInSlowZone = false;
      }
    }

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
      const currNose = this.currNoseScratch;
      currNose.x = pose.cabEye.x;
      currNose.z = pose.cabEye.z;
      if (this.prevNosePos) {
        const violation = this.signalManager.checkRedLightViolation(
          this.prevNosePos,
          currNose,
          this.tramState.speed
        );
        if (violation && !isPenaltySuppressed(this.cheatState)) {
          this.shiftStats.redLightViolations++;
          this.timetable.recordViolation(violation.pointsPenalty, violation.reason);
          this.audio.playDoorWarning();
          this.setTemporaryHint(
            `Přestupek: ${violation.reason} (-${violation.pointsPenalty} b.)`,
            3800
          );
        }
      }
      if (!this.prevNosePos) {
        this.prevNosePos = { x: currNose.x, z: currNose.z };
      } else {
        this.prevNosePos.x = currNose.x;
        this.prevNosePos.z = currNose.z;
      }
      this.signalVisuals?.sync(this.signalManager, pose.joint);
    }

    const activeGfx = getGraphicsPreset(this.graphicsPreset);

    if (this.aiTraffic && this.signalManager) {
      const aiStartMs = performance.now();
      this.aiTraffic.setEnabled(this.cheatState.trafficEnabled);
      this.aiTraffic.step(dt, pose, this.signalManager, this.pedestrianSim.getActiveAgents());
      this.aiTrafficVisuals?.sync(
        this.aiTraffic.getCars(),
        this.aiTraffic.getTrams(),
        pose.joint,
        activeGfx.aiCullDistance
      );
      if (this.aiTrams && !dtPaused) {
        const replies = this.aiTrams.consumeBellReplies();
        if (replies.length > 0) {
          this.audio.playAiTramReplyBell();
          this.setTemporaryHint(
            `Protijedoucí tramvaj linky ${replies[0].lineNumber} pozdravila!`,
            1800
          );
        }
      }

      if (!dtPaused) {
        const playerVel = this.playerVelScratch;
        playerVel.x = Math.sin(pose.frontSection.heading) * this.tramState.speed;
        playerVel.z = Math.cos(pose.frontSection.heading) * this.tramState.speed;
        const izsEval = evaluatePlayerIzsInteraction(
          pose.joint,
          this.tramState.speed,
          this.aiTraffic.getCars(),
          this.izsTracker,
          playerVel,
          pose.frontSection.heading
        );
        this.izsWarningActive = izsEval.warningActive;
        if (izsEval.stationaryBlockingTrack && !this.wasIzsStationaryBlocking) {
          this.audio.getDispatchRadio().triggerObstacleTraffic('izs');
          this.setTemporaryHint('Vozidlo IZS zasahuje na trať — projeďte opatrně!', 3200);
        } else if (this.izsWarningActive && !izsEval.stationaryBlockingTrack && !this.wasIzsWarning) {
          this.audio.getDispatchRadio().triggerObstacleTraffic('izs');
        }
        this.wasIzsStationaryBlocking = izsEval.stationaryBlockingTrack;
        this.wasIzsWarning = this.izsWarningActive;
        this.audio.updateIzsSiren(
          izsEval.distanceMeters,
          izsEval.radialVelocityMs,
          izsEval.emergencyCar !== null,
          izsEval.emergencyCar?.emergencyKind ?? 'ambulance'
        );
        if (izsEval.bonusAwarded) {
          this.shiftStats.izsYieldBonuses++;
          this.timetable.awardBonusPoints(30);
          this.setTemporaryHint('Přednost vozidlu IZS (+30 b.)', 2200);
        } else if (izsEval.violationTriggered && !isPenaltySuppressed(this.cheatState)) {
          this.shiftStats.izsViolations++;
          this.timetable.recordViolation(25, 'Neumožněna přednost vozidlu IZS');
          this.setTemporaryHint('Přestupek: blokování vozidla IZS (-25 b.)', 3000);
        }

        // Scheduled dynamic switch fault from seeded shift events plan
        if (
          this.currentShiftPlan &&
          this.currentShiftPlan.scheduledSwitchFaultNodeIds.length > 0 &&
          this.trackNetwork
        ) {
          const upcoming = this.trackNetwork.findUpcomingSwitch(this.tramState.position, 48);
          if (upcoming) {
            const sw = this.trackNetwork.getSwitch(upcoming.switchId);
            if (
              sw &&
              this.currentShiftPlan.scheduledSwitchFaultNodeIds.includes(sw.nodeId) &&
              !this.triggeredScheduledFaultNodeIds.has(sw.nodeId)
            ) {
              this.triggeredScheduledFaultNodeIds.add(sw.nodeId);
              this.taskManager.spawn(
                'manualSwitch',
                { space: 'world', x: sw.x, z: sw.z, location: 'outside' },
                { switchId: sw.id }
              );
              this.audio.getDispatchRadio().triggerSwitchFault();
              this.setTemporaryHint('Dispečink: porucha výhybky před vámi — přehoďte ručně!', 3600);
            }
          }
        }

        // Exact OBB/SAT collision & derailment detection
        const immunityActive = nowMs < this.collisionImmunityUntilMs || this.cheatState.godMode;
        if (!this.derailCtl.isActive() && !this.incidentModal.isVisible()) {
          const tramObbs = buildTramSectionObbs(pose, this.activeTramProfile.modelId);
          const hit = this.cheatState.godMode
            ? null
            : detectTramCollisions(
                tramObbs,
                this.aiTraffic.getCars(),
                this.aiTraffic.getTrams(),
                this.hazards?.getHazards() ?? [],
                immunityActive
              );
          if (hit) {
            this.brakeAvertedCandidate = false;
            this.avertedNoticeShownForBrake = true;
            this.activeIncidentCollision = hit;
            if (hit.kind === 'hazard') {
              this.shiftStats.hazardsHit++;
            }
            this.shiftStats.collisionsCount++;
            this.blinkerState = 'hazard';
            this.tramState = { ...this.tramState, speed: 0, controller: 0, braking: true };
            this.controllerNotchIndex = 0;
            this.cruiseControlActive = false;
            this.cameraController.triggerShake(0.32, 0.55);
            this.timetable.recordViolation(40, hit.cause);
            this.audio.playCollisionImpact();
            this.audio.getDispatchRadio().triggerDerailmentAccident('accident');
            this.incidentModal.show({
              kind: 'collision',
              title: 'Dopravní nehoda soupravy',
              cause: hit.cause,
              fineCzk: hit.fineCzk,
            });
          } else if (
            !immunityActive &&
            !isDerailmentSuppressed(this.cheatState) &&
            Math.abs(this.tramState.speed) > 0.25
          ) {
            const curveR = this.trackNetwork.computeCurveRadiusMeters(this.tramState.position);
            const derailEval = evaluateDerailment(
              Math.abs(this.tramState.speed) * 3.6,
              this.tramState.speedLimitKmh,
              this.tramState.inSwitchOrCurveZone,
              curveR,
              this.realismMode
            );
            if (derailEval.derailed) {
              this.brakeAvertedCandidate = false;
              this.avertedNoticeShownForBrake = true;
              this.exitOnFoot(true);
              this.shiftStats.derailmentsCount++;
              this.blinkerState = 'hazard';
              this.controllerNotchIndex = 0;
              this.cruiseControlActive = false;
              this.derailStartPosition = this.tramState.position;
              this.activeDerailCause = derailEval.reason;
              const rHead = pose.rearSection.heading;
              const fHead = pose.frontSection.heading;
              const dot = Math.cos(rHead) * Math.sin(fHead) - Math.sin(rHead) * Math.cos(fHead);
              const curveCenterSide: 1 | -1 = dot < 0 ? -1 : 1;
              this.derailCtl.begin(pose, Math.abs(this.tramState.speed), curveCenterSide, curveR);
              this.tramState = { ...this.tramState, speed: 0, controller: 0, braking: true };
              this.timetable.recordViolation(50, derailEval.reason);
              this.audio.playCollisionImpact();
              this.audio.getDispatchRadio().triggerDerailmentAccident('derailment');
            } else if (derailEval.warning) {
              this.cameraController.triggerShake(0.06, 0.12);
              this.setTemporaryHint(derailEval.reason, 1200);
            }
          }
          if (
            !hit &&
            !this.derailCtl.isActive() &&
            !this.incidentModal.isVisible() &&
            shouldShowCollisionAvertedHint({
              candidate: this.brakeAvertedCandidate,
              alreadyShown: this.avertedNoticeShownForBrake,
              collided: false,
              speedMs: this.tramState.speed,
            })
          ) {
            this.avertedNoticeShownForBrake = true;
            this.brakeAvertedCandidate = false;
            this.setTemporaryHint('Nehoda odvrácena! (magnetická brzda bez penalizace)', 2600);
          }
        }
      }
      aiMs = performance.now() - aiStartMs;
    }

    const orderedStops = this.trackNetwork.getOrderedActiveRouteStops(
      this.tramState.position,
      this.stops
    );
    const penaltyFree = isPenaltySuppressed(this.cheatState);
    const tt = this.timetable.step(
      dt,
      pose.joint,
      this.tramState.speed,
      orderedStops,
      penaltyFree ? false : this.tramState.overspeed,
      penaltyFree ? 100 : this.tramState.comfort,
      formatKeyCodeLabel(this.keyBindings.toggleDoors),
      penaltyFree
    );
    if (tt.doorPhase !== this.lastDoorPhase) {
      this.lastDoorPhase = tt.doorPhase;
    }
    this.tram.updateDoors(dt, tt.doorPhase);
    if (!dtPaused) {
      this.stepOnFootTasks(dt, nowMs, pose, doorsOpenNow, tt, footRes);

      const radio = this.audio.getDispatchRadio();
      if (this.pendingShiftStartLine !== null) {
        this.shiftStartRadioDelaySec -= dt;
        if (this.shiftStartRadioDelaySec <= 0) {
          const line = this.pendingShiftStartLine;
          this.pendingShiftStartLine = null;
          radio.triggerShiftStart(line);
        }
      }

      if (this.tramState.wheelSlipActive) {
        this.wheelSlipRadioAccumSec += dt;
        if (this.wheelSlipRadioAccumSec >= 0.5) {
          this.wheelSlipRadioAccumSec = 0;
          radio.triggerSlipWeather();
        }
      } else {
        this.wheelSlipRadioAccumSec = 0;
      }

      if (tt.scheduleDeviationSec > 360) {
        radio.triggerScheduleFeedback('delay');
      } else if (tt.scheduleDeviationSec < -60) {
        radio.triggerScheduleFeedback('early');
      } else if (
        tt.stopsServiced >= 2 &&
        tt.stopsServiced > this.lastPraiseStopsServiced &&
        tt.onTimeStopsServiced >= 2 &&
        Math.abs(tt.scheduleDeviationSec) <= 15 &&
        tt.stopsServiced % 2 === 0
      ) {
        this.lastPraiseStopsServiced = tt.stopsServiced;
        radio.triggerScheduleFeedback('praise');
      }
    }

    const pedStartMs = performance.now();
    const pedWeather: PedestrianWeatherKind =
      this.atmosphere === 'rain' ? 'rain' : this.atmosphere === 'winter' ? 'winter' : 'clear';
    const pedRes = this.pedestrianSim.step(dt, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: this.tramState.speed,
      doorsOpen: tt.doorPhase === 'open',
      activeStopId: tt.activeStopId,
      pose,
      tramModelId: this.activeTramProfile.modelId,
      getRoadAspect: this.getRoadAspectForPed,
      timeOfDay: atmPreset.timeOfDayEquivalent,
      weather: pedWeather,
      tramPassengerCount: tt.passengerCount,
      densityMode: this.cheatState.pedestrianDensityMode,
    });
    const totalBoarded = pedRes.boardedDelta + pedRes.runnerBoardedDelta;
    const pedNetDelta = totalBoarded - pedRes.alightedDelta;
    if (totalBoarded > 0) {
      this.timetable.recordBoardedPassengers(totalBoarded);
    }
    if (pedRes.runnerBoardedDelta > 0) {
      this.shiftStats.runnersBoarded += pedRes.runnerBoardedDelta;
      const bonus = pedRes.runnerBoardedDelta * 15;
      this.timetable.awardBonusPoints(bonus);
      this.setTemporaryHint(
        `Dobíhající cestující stihl nastoupit (+${bonus} b.)`,
        2400
      );
    }
    const livePassengerCount =
      pedNetDelta !== 0
        ? this.timetable.applyLivePassengerDelta(pedNetDelta)
        : tt.passengerCount;
    this.pedestrianVisuals?.sync(
      this.pedestrianSim.getActiveAgents(),
      nowMs * 0.001,
      pedWeather,
      this.cameraController.camera.position.x,
      this.cameraController.camera.position.z
    );
    aiMs += performance.now() - pedStartMs;

    if (this.tramState.passengerCount !== livePassengerCount) {
      this.tramState = {
        ...this.tramState,
        passengerCount: livePassengerCount,
      };
    }
    this.tram.updateInteriorOccupancy(livePassengerCount, this.activeTramProfile.capacity);

    const upcomingSwitch = this.trackNetwork.findUpcomingSwitch(this.tramState.position);
    this.switchVisuals?.sync(upcomingSwitch?.locked ? upcomingSwitch.switchId : null, pose.joint);

    // Auto-cancel directional blinker once the upcoming switch passes behind
    const curSwId = upcomingSwitch?.switchId ?? null;
    if (
      (this.blinkerState === 'left' || this.blinkerState === 'right') &&
      this.lastTrackedSwitchId !== null &&
      curSwId !== this.lastTrackedSwitchId
    ) {
      this.blinkerState = 'none';
    }
    this.lastTrackedSwitchId = curSwId;

    this.blinkerTimerSec += rawDt;
    const blinkerPhaseOn =
      this.blinkerState !== 'none' && Math.floor(this.blinkerTimerSec * 3.0) % 2 === 0;
    if (
      this.blinkerState !== 'none' &&
      blinkerPhaseOn !== this.lastBlinkerPhaseOn &&
      !dtPaused &&
      this.cameraController.getMode() === 'cab'
    ) {
      this.audio.playBlinkerTick(blinkerPhaseOn);
    }
    this.lastBlinkerPhaseOn = blinkerPhaseOn;
    this.tram.updateCrisisEffects(
      dt,
      Boolean(this.tramState.sandingActive),
      this.blinkerState,
      blinkerPhaseOn
    );

    const curveRadiusMeters = curveRadiusForSway;
    const camModeForAudio = this.cameraController.getMode();
    const audioCameraView =
      camModeForAudio === 'cab' && !this.onFoot.isActive()
        ? 'cab'
        : camModeForAudio === 'chase'
          ? 'external'
          : 'free';
    const audioWeather =
      atmPreset.precipitation === 'rain'
        ? 'rain'
        : atmPreset.precipitation === 'snow'
          ? 'snow'
          : 'clear';
    const audioProfile = resolveTramAudioProfile(this.activeTramProfile.modelId);
    if (dtPaused) {
      this.audio.setSandHissActive(false);
      this.audio.setWheelSlipActive(false);
      this.audio.updateIzsSiren(null, 0, false);
      this.audio.updateCityAmbient({
        doorsOpen: false,
        isOnFoot: false,
        wetness: atmPreset.wetness,
        speedMs: 0,
      });
      this.audio.update({
        dt: 0.016,
        speedMs: 0,
        controller: 0,
        braking: false,
        magneticBrake: false,
        inSwitchZone: false,
        curveRadiusMeters: Infinity,
        cameraView: audioCameraView,
        doorsOpen: false,
        weather: audioWeather,
        wipersActive: false,
        vehicleProfile: audioProfile,
      });
    } else {
      this.audio.setSandHissActive(
        Boolean(this.tramState.sandingActive),
        Boolean(this.tramState.magneticBrakeActive)
      );
      this.audio.setWheelSlipActive(Boolean(this.tramState.wheelSlipActive));
      this.audio.updateCityAmbient({
        doorsOpen: tt.doorsOpen,
        isOnFoot: this.onFoot.isActive(),
        wetness: atmPreset.wetness,
        speedMs: this.tramState.speed,
      });
      this.audio.update({
        dt,
        speedMs: this.tramState.speed,
        controller: this.tramState.controller,
        braking: this.tramState.braking,
        magneticBrake: this.tramState.magneticBrakeActive,
        inSwitchZone: this.tramState.inSwitchOrCurveZone,
        curveRadiusMeters,
        cameraView: audioCameraView,
        doorsOpen: tt.doorsOpen,
        weather: audioWeather,
        wipersActive: wiperStep.isMoving,
        vehicleProfile: audioProfile,
      });
    }

    // DPO Ostrava next-stop audio announcement after departure from stop
    if (
      !menuOpen &&
      !tt.doorsOpen &&
      this.tramState.speed > 2.2 &&
      tt.nextScheduledStopName &&
      tt.nextScheduledStopName !== this.lastAnnouncedDepartureStop
    ) {
      this.lastAnnouncedDepartureStop = tt.nextScheduledStopName;
      this.audio.announceNextStop(tt.nextScheduledStopName, {
        isTerminus: tt.nextScheduledStopName === this.selectedDestinationName,
      });
    }

    // Keep ground (snapped to texture tile step), weather particles, dynamic lights, and texel-snapped shadow frustum centered near tram
    this.groundMesh.position.set(
      snapGroundCoordinate(pose.joint.x),
      Y_GROUND_BASE,
      snapGroundCoordinate(pose.joint.z)
    );
    this.weatherParticles.update(rawDt, pose.joint.x, pose.joint.z);
    if (activeGfx.shadowsEnabled && this.sunLight.castShadow) {
      const snappedTarget = computeSnappedShadowTarget(
        pose.joint.x,
        pose.joint.z,
        atmPreset.sunOffset,
        activeGfx.shadowFrustumHalf,
        activeGfx.shadowMapSize
      );
      this.sunLight.target.position.set(snappedTarget.x, snappedTarget.y, snappedTarget.z);
      this.sunLight.position.set(
        snappedTarget.x + atmPreset.sunOffset[0],
        snappedTarget.y + atmPreset.sunOffset[1],
        snappedTarget.z + atmPreset.sunOffset[2]
      );
    } else {
      this.sunLight.target.position.set(pose.joint.x, 0, pose.joint.z);
      this.sunLight.position.set(
        pose.joint.x + atmPreset.sunOffset[0],
        atmPreset.sunOffset[1],
        pose.joint.z + atmPreset.sunOffset[2]
      );
    }
    this.sunLight.target.updateMatrixWorld();
    this.updateStreetPointLights(pose.joint.x, pose.joint.z, atmPreset.nightFactor);

    const visDistSq = activeGfx.chunkVisibilityDistance * activeGfx.chunkVisibilityDistance;
    const effectiveNearDist = Math.min(activeGfx.nearDetailDistance, 260);
    const nearDistSq = effectiveNearDist * effectiveNearDist;
    const trackDistSq = activeGfx.trackDetailDistance * activeGfx.trackDetailDistance;
    const midDistSq = activeGfx.midDetailDistance * activeGfx.midDetailDistance;

    void this.chunkManager.updatePosition(pose.joint.x, pose.joint.z);
    this.chunkFocusScratch.x = pose.joint.x;
    this.chunkFocusScratch.z = pose.joint.z;
    this.chunkFocusScratch.heading = pose.frontSection.heading;
    this.chunkFocusScratch.speedMs = this.tramState.speed;

    const buildTick = this.chunkScheduler.tickBuild(
      this.chunkFocusScratch,
      (k, g) => this.attachCompletedChunk(k, g),
      2.6
    );
    chunkBuildMs = buildTick.elapsedMs;

    const disposeTick = this.chunkScheduler.tickDispose(1.5);
    chunkDisposeMs = disposeTick.elapsedMs;

    if (
      this.aiRoadsDirty &&
      ((nowMs - this.lastAiRoadsSyncMs >= 250 && buildTick.stepsRun === 0) ||
        nowMs - this.lastAiRoadsSyncMs >= 750)
    ) {
      this.syncAiRoads();
      this.aiRoadsDirty = false;
      this.lastAiRoadsSyncMs = nowMs;
    }
    const isNightGlowActive = atmPreset.nightFactor > 0.08;
    for (const chunkGrp of this.chunkGroups.values()) {
      const center = chunkGrp.userData.chunkCenter as Vec2 | undefined;
      if (!center) continue;
      const halfSize = ((chunkGrp.userData.chunkSize as number | undefined) ?? 512) * 0.5;
      const adx = Math.max(0, Math.abs(center.x - pose.joint.x) - halfSize);
      const adz = Math.max(0, Math.abs(center.z - pose.joint.z) - halfSize);
      const aabbDistSq = adx * adx + adz * adz;
      const isVisibleChunk = aabbDistSq <= visDistSq;
      chunkGrp.visible = isVisibleChunk;
      if (!isVisibleChunk) continue;

      const isNear = aabbDistSq <= nearDistSq;
      const isTrackNear = aabbDistSq <= trackDistSq;
      const isMid = aabbDistSq <= midDistSq;
      const isOuterTrackOrRoad = aabbDistSq > 64 * 64;
      for (const child of chunkGrp.children) {
        if (child.userData.nightOnly) {
          child.visible = isNightGlowActive && isNear;
        } else if (child.userData.trackDetail) {
          child.visible = isTrackNear;
        } else if (child.userData.nearDetail) {
          child.visible = isNear;
        } else if (child.userData.midDetail) {
          child.visible = isMid;
        }
        if (child.userData.isTrackOrRoad) {
          child.frustumCulled = isOuterTrackOrRoad;
        }
      }
    }

    const speedKmh = Math.abs(this.tramState.speed) * 3.6;

    if (this.hazards) {
      const hazRes = this.hazards.step(pose.frontSection, pose.frontSection.heading, dt);
      this.hazardWarningActive = hazRes.warningActive;
      if (!dtPaused && this.hazardWarningActive && !this.wasHazardWarning) {
        this.audio.getDispatchRadio().triggerObstacleTraffic('vehicle');
      }
      this.wasHazardWarning = this.hazardWarningActive;
    }

    const pantoTriggered = this.pantographSparks.update({
      dt,
      pantographX: pose.frontSection.x,
      pantographY: 4.55,
      pantographZ: pose.frontSection.z,
      atmosphere: this.atmosphere,
      speedKmh,
      controller: this.tramState.controller,
      inSwitchZone: this.tramState.inSwitchOrCurveZone,
    });
    if (pantoTriggered && !menuOpen) {
      this.audio.playPantographSpark();
    }

    this.landmarks?.updateVisibility(pose.joint, activeGfx.landmarkCullDistance);
    this.elpBoards.update({
      nowMs,
      playerPos: pose.joint,
      platforms: this.placedPlatforms,
      orderedStops,
      lineNumber: this.activeLineNumber,
      destination: this.activeBuseDestination,
      speedMs: this.tramState.speed,
    });

    const nearest = findNearestStop(pose.joint.x, pose.joint.z, this.stops);
    const stopName = nearest?.name ?? 'Náměstí Republiky';
    const nearStopForMirror = (nearest?.distanceMeters ?? 999) <= 28;
    this.sideMirror.updateAutoState(speedKmh, nearStopForMirror, tt.doorPhase !== 'closed');
    this.sideMirror.updateCameraFromPose(pose, this.activeTramProfile.frontNoseOffsetMeters);
    const suppressMirror =
      menuOpen || this.hud.isCleanCabMode() || this.onFoot.isActive() || this.photoMode.isActive();
    this.sideMirror.setSuppressed(suppressMirror);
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

    const isCabViewNow = cameraMode === 'cab' || this.onFoot.isActive();
    const upcomingStopsKey = `${this.activeLineId}|${tt.stopsServiced}|${tt.nextScheduledStopName ?? ''}`;
    if (upcomingStopsKey !== this.cachedUpcomingStopsKey) {
      this.cachedUpcomingStopsKey = upcomingStopsKey;
      const rows = this.timetable.getRouteScheduleRows();
      const targetNext = tt.nextScheduledStopName;
      const startIdx = targetNext ? rows.findIndex((r) => r.stopName === targetNext) : -1;
      const nextList: string[] = [];
      if (startIdx >= 0) {
        for (let i = startIdx; i < rows.length && nextList.length < 3; i++) {
          if (rows[i].status === 'serviced') continue;
          nextList.push(rows[i].stopName);
        }
      } else {
        for (const row of rows) {
          if (row.status === 'serviced') continue;
          nextList.push(row.stopName);
          if (nextList.length >= 3) break;
        }
      }
      if (nextList.length === 0 && (targetNext ?? stopName)) {
        nextList.push(targetNext ?? stopName);
      }
      this.cachedUpcomingStops3 = nextList;
    }

    const effectiveSpeedLimitKmh = resolveEffectiveSpeedLimitKmh({
      trackSpeedLimitKmh: this.tramState.speedLimitKmh,
      slowZoneLimitKmh: slowEval.active ? slowEval.limitKmh : null,
    });
    const wiperModeLabel = formatWiperModeLabel(this.wiperState.mode);
    const cabSnap = buildCabDisplaySnapshot({
      speedKmh,
      limitKmh: effectiveSpeedLimitKmh,
      slowZoneLimitKmh: slowEval.active ? slowEval.limitKmh : null,
      overspeed: penaltyFree ? false : this.tramState.overspeed,
      notchIndex: this.controllerNotchIndex,
      controller: this.tramState.controller,
      doorsOpen: tt.doorsOpen,
      magneticBrakeActive: this.tramState.magneticBrakeActive,
      sandingActive: Boolean(this.tramState.sandingActive),
      sandLevel01: this.tramState.sandLevel01 ?? 1,
      wiperModeLabel,
      upcomingStops: this.cachedUpcomingStops3,
    });
    this.lastEffectiveLimitKmh = cabSnap.limitKmh;
    this.lastCabOverspeed = cabSnap.overspeed;

    const didRedrawMain = this.tram.updateCabInstruments({
      speedKmh,
      displayKmh: cabSnap.displayKmh,
      speedLimitKmh: cabSnap.limitKmh,
      overspeed: cabSnap.overspeed,
      doorPhase: tt.doorPhase,
      controller: this.tramState.controller,
      notchIndex: this.controllerNotchIndex,
      magneticBrakeActive: this.tramState.magneticBrakeActive,
      emergencyBrake: this.controls.emergencyBrake,
      braking: this.tramState.braking,
      switchAhead: Boolean(upcomingSwitch && upcomingSwitch.distanceMeters < 65),
      switchDirectionLabel: upcomingSwitch
        ? upcomingSwitch.locked
          ? 'ZAMČ.'
          : formatSwitchDirectionLabel(upcomingSwitch.direction).toUpperCase()
        : null,
      switchDistanceMeters: upcomingSwitch ? upcomingSwitch.distanceMeters : null,
      slipperyRails: atmPreset.isSlippery,
      wheelSlipActive: Boolean(this.tramState.wheelSlipActive),
      sandingActive: Boolean(this.tramState.sandingActive),
      cruiseActive: this.cruiseControlActive && this.activeTramProfile.hasCruiseControl,
      cruiseTargetKmh: this.cruiseTargetKmh,
      blinkerState: this.blinkerState,
      blinkerPhaseOn,
      nextStopName: tt.nextScheduledStopName ?? stopName,
      lineNumber: this.activeLineNumber,
      formattedDeviation: tt.formattedDeviation,
      scheduleDeviationSec: tt.scheduleDeviationSec,
      wiperModeLabel,
      isCabView: isCabViewNow,
      upcomingSignal,
    });
    this.tram.interior.update(dt, {
      notchIndex: this.controllerNotchIndex,
      emergency: this.controls.emergencyBrake,
      speedKmh,
      displayKmh: cabSnap.displayKmh,
      syncDisplayTick: didRedrawMain,
      limitKmh: cabSnap.limitKmh,
      overspeed: cabSnap.overspeed,
      doorsOpen: tt.doorsOpen,
      doorPhaseLabel:
        tt.doorPhase === 'closed'
          ? 'OK'
          : tt.doorPhase === 'closing'
            ? 'ZAVÍR.'
            : 'OTEVŘ.',
      controller: this.tramState.controller,
      magneticBrakeActive: this.tramState.magneticBrakeActive,
      sandingActive: Boolean(this.tramState.sandingActive),
      sandPercent: cabSnap.sandPercent,
      wiperModeLabel,
      upcomingStops: this.cachedUpcomingStops3,
      nextStopDistanceMeters: tt.nextScheduledStopDistanceMeters,
      lineNumber: this.activeLineNumber,
      destination: this.activeBuseDestination,
      nextStop: tt.nextScheduledStopName ?? stopName,
      dropsCoverage01: this.dropsCoverage,
      cabDoorOpen01: this.cabDoorOpen01,
      isCabView: isCabViewNow,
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

    if (
      !this.shiftReportShown &&
      this.hasStartedShift &&
      this.driveMode === 'navigation' &&
      tt.stopsServiced >= 2 &&
      tt.nextScheduledStopName === null &&
      tt.doorPhase === 'closed'
    ) {
      this.openDriverReportCard();
    }
    if (nowMs - this.lastTrackerSyncMs >= 250) {
      this.lastTrackerSyncMs = nowMs;
      this.gameplaySession.update({
        stopsServiced: tt.stopsServiced,
        onTimeStops: tt.onTimeStopsServiced,
        totalStopsInShift: this.shiftStats.totalStopsInShift,
        blinkerBonuses: this.shiftStats.blinkerBonuses,
        izsYieldBonuses: this.shiftStats.izsYieldBonuses,
        derailmentsCount: this.shiftStats.derailmentsCount,
        collisionsCount: this.shiftStats.collisionsCount,
        reachedTerminus: tt.nextScheduledStopName === null && tt.stopsServiced >= 2,
        averageComfort:
          this.shiftStats.comfortSamples > 0
            ? this.shiftStats.comfortSum / this.shiftStats.comfortSamples
            : tt.driverScore,
        passengersCarried: tt.totalPassengersServiced,
        firstAidActive: this.taskManager.isFirstAidActive(),
        hazardOn: this.blinkerState === 'hazard',
      });
      this.missionTracker.setData(this.gameplaySession.getTrackerView(this.career));
    }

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
      speedLimitKmh: cabSnap.limitKmh,
      overspeed: penaltyFree ? false : this.tramState.overspeed,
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
      routeScheduleRows: this.timetable.getRouteScheduleRows(),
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
      lastViolationText: penaltyFree ? '' : tt.lastViolationText,
      driveMode: this.driveMode,
      navigationTarget: this.selectedDestinationName,
      navigationInstruction,
      navigationAligned,
      timeOfDay: this.timeOfDay,
      atmosphere: this.atmosphere,
      isSlippery: atmPreset.isSlippery,
      christmasLights: this.christmasLights,
      audioMuted: this.audio.isMuted(),
      graphicsPreset: this.graphicsPreset,
      fps: this.smoothedFps,
      drawCalls: this.lastDrawCalls,
      triangles: this.lastTriangles,
      frameProfiler: this.frameProfiler.updateSnapshotView(nowMs),
      headlightMode: this.headlightMode,
      minimapVisible: this.minimap.isVisible(),
      tramDisplayName: this.activeTramProfile.displayName,
      cruiseControlActive: this.cruiseControlActive,
      cruiseSupported: this.activeTramProfile.hasCruiseControl,
      cruiseTargetKmh: this.cruiseTargetKmh,
      mirrorActive: this.sideMirror.isVisible(),
      slowZoneActive: this.slowZoneActive,
      hazardWarningActive: this.hazardWarningActive,
      izsWarningActive: this.izsWarningActive,
      realismMode: this.realismMode,
      dynamicTimeOfDay: this.dynamicTimeOfDay,
      sandLevel01: this.tramState.sandLevel01 ?? 1.0,
      sandingActive: Boolean(this.tramState.sandingActive),
      wheelSlipActive: Boolean(this.tramState.wheelSlipActive),
      blinkerState: this.blinkerState,
      dispatchRadio: this.audio.getDispatchRadio().getState(),
      dispatchEnabled: this.audio.getDispatchRadio().isEnabled(),
      dispecerTakeover: this.takeoverSession
        ? {
            active: true,
            earningsCzk: takeoverEarnings,
            vehicleLabel: this.takeoverSession.vehicleName,
          }
        : null,
    });

    this.envManager.updatePosition(
      this.cameraController.camera.position.x,
      this.cameraController.camera.position.z
    );
    const renderStartMs = performance.now();
    if (!suppressMirror) {
      const excluded = this.aiTrafficVisuals?.getHeroMirrorExcludedObjects();
      this.sideMirror.renderIfDue(
        this.renderer,
        this.scene,
        nowMs,
        excluded && excluded.length > 0 ? excluded : undefined
      );
    }
    this.renderer.info.reset();
    this.postProcessing.render();
    this.lastDrawCalls = this.renderer.info.render.calls;
    this.lastTriangles = this.renderer.info.render.triangles;
    this.sideMirror.renderOverlay(
      this.renderer,
      window.innerWidth,
      Math.max(1, window.innerHeight),
      suppressMirror
    );
    renderMs = performance.now() - renderStartMs;

    const qCounts = this.chunkScheduler.getQueueCounts();
    if (this.skipNextProfilerFrame || rawFrameDeltaMs <= 0 || rawFrameDeltaMs > 2000 || dtPaused) {
      if (!dtPaused) {
        this.skipNextProfilerFrame = false;
      }
    } else {
      this.frameProfiler.recordFrame(
        nowMs,
        rawFrameDeltaMs,
        chunkBuildMs,
        chunkDisposeMs,
        aiMs,
        renderMs,
        qCounts.build,
        qCounts.dispose
      );
    }

    let nearestSwitchOut: typeof this.tramSimNearestSwitchScratch | null = null;
    if (upcomingSwitch) {
      this.tramSimNearestSwitchScratch.id = upcomingSwitch.switchId;
      this.tramSimNearestSwitchScratch.distanceMeters = upcomingSwitch.distanceMeters;
      this.tramSimNearestSwitchScratch.direction = upcomingSwitch.direction;
      this.tramSimNearestSwitchScratch.branchIndex = upcomingSwitch.activeBranchIndex;
      this.tramSimNearestSwitchScratch.locked = upcomingSwitch.locked;
      nearestSwitchOut = this.tramSimNearestSwitchScratch;
    }

    if (!this.tramSimDebugSnapshot) {
      this.tramSimDebugSnapshot = {
        speedKmh: 0,
        speedLimitKmh: 0,
        overspeed: false,
        controller: 0,
        controllerNotchIndex: 0,
        controllerNotchCode: '',
        comfort: 0,
        passengerCount: 0,
        driverScore: 0,
        stopCyclePhase: '',
        formattedDeviation: '',
        nextScheduledStopName: null,
        nextScheduledStopDistanceMeters: null,
        stopName: '',
        cameraMode: '',
        loadedChunks: 0,
        trackLengthMeters: 0,
        doorsOpen: false,
        announcementText: '',
        switchCount: 0,
        nearestSwitch: null,
        upcomingSignal: null,
        violationsCount: 0,
        intersectionCount: 0,
        aiCarCount: 0,
        aiTramCount: 0,
        pedestriansCount: 0,
        driveMode: this.driveMode,
        navigationTarget: null,
        navigationInstruction: '',
        activeLine: '',
        buseText: '',
        timeOfDay: this.timeOfDay,
        atmosphere: this.atmosphere,
        graphicsPreset: this.graphicsPreset,
        christmasLights: false,
        audioMuted: false,
        drawCalls: 0,
        triangles: 0,
        fps: 0,
        headlightMode: this.headlightMode,
        minimapVisible: false,
        cleanCabMode: false,
        menuOpen: false,
      };
      window.__TRAM_SIM__ = this.tramSimDebugSnapshot;
    }
    const simSnap = this.tramSimDebugSnapshot;
    simSnap.speedKmh = Math.round(speedKmh * 10) / 10;
    simSnap.speedLimitKmh = this.tramState.speedLimitKmh;
    simSnap.overspeed = this.tramState.overspeed;
    simSnap.controller = Math.round(this.tramState.controller * 100) / 100;
    simSnap.controllerNotchIndex = this.controllerNotchIndex;
    simSnap.controllerNotchCode = notchSpec.code;
    simSnap.comfort = Math.round(this.tramState.comfort);
    simSnap.passengerCount = livePassengerCount;
    simSnap.driverScore = tt.driverScore;
    simSnap.stopCyclePhase = tt.stopCyclePhase;
    simSnap.formattedDeviation = tt.formattedDeviation;
    simSnap.nextScheduledStopName = tt.nextScheduledStopName;
    simSnap.nextScheduledStopDistanceMeters = tt.nextScheduledStopDistanceMeters;
    simSnap.stopName = stopName;
    simSnap.cameraMode = cameraMode;
    simSnap.loadedChunks = loadedChunks;
    simSnap.trackLengthMeters = this.cachedTotalTrackLengthMeters;
    simSnap.doorsOpen = tt.doorsOpen;
    simSnap.announcementText = announcement.announcementText;
    simSnap.switchCount = this.trackNetwork.getSwitches().length;
    simSnap.nearestSwitch = nearestSwitchOut;
    simSnap.upcomingSignal = upcomingSignal;
    simSnap.violationsCount = tt.violationsCount;
    simSnap.intersectionCount = this.signalManager?.getIntersections().length ?? 0;
    simSnap.aiCarCount = this.aiTraffic?.getCars().length ?? 0;
    simSnap.aiTramCount = this.aiTraffic?.getTrams().length ?? 0;
    simSnap.pedestriansCount = this.pedestrianSim.getActiveAgents().length;
    simSnap.driveMode = this.driveMode;
    simSnap.navigationTarget = this.selectedDestinationName;
    simSnap.navigationInstruction = navigationInstruction;
    simSnap.activeLine = this.activeLineNumber;
    simSnap.buseText = `${this.activeLineNumber} ${this.activeBuseDestination}`;
    simSnap.timeOfDay = this.timeOfDay;
    simSnap.atmosphere = this.atmosphere;
    simSnap.graphicsPreset = this.graphicsPreset;
    simSnap.christmasLights = this.christmasLights;
    simSnap.audioMuted = this.audio.isMuted();
    simSnap.drawCalls = this.lastDrawCalls;
    simSnap.triangles = this.lastTriangles;
    simSnap.fps = Math.round(this.smoothedFps);
    simSnap.headlightMode = this.headlightMode;
    simSnap.minimapVisible = this.minimap.isVisible();
    simSnap.cleanCabMode = this.hud.isCleanCabMode();
    simSnap.menuOpen = menuOpen;
  };

  private completeOnFootTaskReward(task: OnFootTask): void {
    this.shiftOnFootXp += task.reward.xp;
    this.shiftTasksCompleted += 1;
    if (task.kind === 'firstAid') {
      this.shiftFirstAidCount += 1;
    }
    const isTerminus = this.timetable.getSnapshot().nextScheduledStopName === null;
    this.gameplaySession.onTaskCompleted(task, isTerminus, this.blinkerState === 'hazard');
    if (this.gameplaySession.getKind() !== 'sandbox') {
      const promo = applyCareerXp(this.career, task.reward.xp, {
        tasksCompleted: 1,
        firstAidCount: task.kind === 'firstAid' ? 1 : 0,
      });
      this.career = promo.career;
      this.careerPanel.render(this.career, getActiveChallenges(formatUtcDateKey()));
      this.persistSave(true);
      if (promo.promoted) {
        showPromotion(this.containerEl, promo.newRank, promo.unlocked);
      }
    }
    this.dispecerScreen.creditTakeoverEarnings(task.reward.czk, 0, 'onfoot_task');
    if (task.reward.comfort > 0) {
      this.tramState = {
        ...this.tramState,
        comfort: Math.min(100, this.tramState.comfort + task.reward.comfort),
      };
    }
    this.setTemporaryHint(
      `Úkol splněn! +${task.reward.xp} XP • +${task.reward.czk} Kč`,
      2600
    );
  }

  private stepOnFootTasks(
    dt: number,
    nowMs: number,
    pose: ArticulatedPose,
    doorsOpenNow: boolean,
    tt: ReturnType<ShiftTimetable['getSnapshot']>,
    footRes: OnFootUpdateResult | null
  ): void {
    // 1) Spawn tasks at stop servicing / terminus / departure
    if (tt.stopsServiced > this.lastServicedStopsCount) {
      this.lastServicedStopsCount = tt.stopsServiced;
      const isTerminus = tt.nextScheduledStopName === null || tt.stopsServiced >= this.shiftStats.totalStopsInShift;
      const spawned = this.taskManager.maybeSpawnOnStopEvent(
        {
          kind: isTerminus ? 'terminus' : 'stopServiced',
          atmosphere: this.atmosphere,
          loadRatio: tt.passengerCount / Math.max(1, this.activeTramProfile.capacity),
          stopsServiced: tt.stopsServiced,
          forced: this.gameplaySession.getForcedStopFlags(tt.stopsServiced, isTerminus),
        },
        DEFAULT_TRAM_WALK_LAYOUT
      );
      if (spawned.some((t) => t.kind === 'firstAid')) {
        this.audio.playDoorWarning();
        this.audio.getDispatchRadio().triggerMedicalEmergency();
        this.setTemporaryHint(
          'Cestujícímu v zadní části vozu se udělalo nevolno! Zastav na bezpečném místě a poskytni pomoc.',
          5000
        );
      } else if (spawned.some((t) => t.kind === 'cleanSpill')) {
        this.setTemporaryHint('V salonu je rozlitá káva — na zastávce ji můžeš uklidit (F)', 3000);
      }
    }
    if (this.lastDoorOpenForTask && !doorsOpenNow) {
      const spawned = this.taskManager.maybeSpawnOnStopEvent(
        {
          kind: 'departure',
          atmosphere: this.atmosphere,
          loadRatio: tt.passengerCount / Math.max(1, this.activeTramProfile.capacity),
          stopsServiced: tt.stopsServiced,
        },
        DEFAULT_TRAM_WALK_LAYOUT
      );
      if (spawned.some((t) => t.kind === 'releaseEmergencyBrake')) {
        this.audio.playDoorWarning();
        this.setTemporaryHint('Zatažená záchranná brzda u prostředních dveří — uvolni ji (F)!', 3500);
      }
    }
    this.lastDoorOpenForTask = doorsOpenNow;

    // 2) Grant delay allowance while medical emergency is active
    if (this.taskManager.isFirstAidActive()) {
      this.timetable.grantDelayAllowanceSec(dt);
    }

    // 3) Sync task meshes & ambulance
    const activeTasks = this.taskManager.getActive();
    this.taskVisuals.sync(activeTasks, pose, DEFAULT_TRAM_WALK_LAYOUT, nowMs * 0.001);
    const ambRes = this.taskVisuals.updateAmbulance(dt);
    if (ambRes.justArrived && this.ambulanceTaskId) {
      const finished = this.taskManager.completeAmbulanceHandover(this.ambulanceTaskId);
      this.ambulanceTaskId = null;
      if (finished) {
        this.completeOnFootTaskReward(finished);
      }
    }
    const ambDist = this.taskVisuals.getAmbulanceDistance(pose.joint.x, pose.joint.z);
    if (ambDist !== null) {
      this.audio.updateIzsSiren(ambDist, ambRes.phase === 'arriving' ? 9 : 0, true);
    }

    // 4) Update first-aid HUD checklist & process player hold interaction
    const activeAid = activeTasks.find((t) => t.kind === 'firstAid');
    this.onFootHud.setFirstAidSteps(
      this.onFoot.isActive() && activeAid
        ? FIRST_AID_STEP_LABELS.map((label, idx) => ({ label, done: idx < activeAid.step }))
        : null
    );

    if (footRes?.focused && footRes.holdingInteract) {
      const holdRes = this.taskManager.updateHold(footRes.focused.id, true, dt, {
        doorsOpen: doorsOpenNow,
        hazardOn: this.blinkerState === 'hazard',
      });
      if (holdRes.completedStep) {
        const task = this.taskManager.getTask(footRes.focused.id);
        if (task?.kind === 'cleanSpill' || task?.kind === 'cleanHeadlight') {
          this.audio.playCleaningSwish();
        } else if (task?.kind === 'manualSwitch') {
          this.audio.playSwitchClank();
          if (task.switchId) {
            const sw = this.trackNetwork.getSwitch(task.switchId);
            if (sw) {
              const res = this.trackNetwork.setSwitchBranch(
                sw.id,
                sw.activeBranchIndex + 1,
                this.tramState.position
              );
              this.taskManager.markSwitchManuallyCleared(sw.id);
              this.syncAfterSwitchChange(res.newDirection);
            }
          }
        } else if (task?.kind === 'firstAid') {
          this.audio.playDoorOpen();
          if (task.awaitingAmbulance && !this.ambulanceTaskId) {
            this.ambulanceTaskId = task.id;
            this.taskVisuals.startAmbulance(pose.joint.x, pose.joint.z, pose.frontSection.heading);
            this.setTemporaryHint('ZZS 155 na cestě — předání cestujícího sanitce…', 3800);
          }
        } else {
          this.audio.playDoorOpen();
        }
      }
      if (holdRes.completedTask) {
        this.completeOnFootTaskReward(holdRes.completedTask);
      }
    }
  }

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
    uninstallTramQaApi(window);
    this.loadingScreen.dispose();
    this.devConsole.dispose();
    this.photoMode.dispose();
    this.cameraController.dispose();
    this.hud.dispose();
    this.missionTracker.dispose();
    this.driverReportModal.dispose();
    this.incidentModal.dispose();
    this.sideMirror.dispose();
    this.dispecerScreen.dispose();
    this.minimap.dispose();
    this.mainMenu.dispose();
    this.switchVisuals?.dispose();
    this.signalVisuals?.dispose();
    this.aiTrafficVisuals?.dispose();
    this.pedestrianVisuals?.dispose();
    this.hazards?.dispose();
    this.landmarks?.dispose();
    this.elpBoards.dispose();
    this.pantographSparks.dispose();
    this.sandParticles.dispose();
    this.derailCtl.dispose();
    this.onFoot.dispose();
    this.onFootHud.dispose();
    this.taskVisuals.dispose();
    this.playerModel.dispose();
    this.tram.interior.dispose();
    this.weatherParticles.dispose();
    this.envManager.dispose();
    this.postProcessing.dispose();
    this.chunkScheduler.cancelAllBuilds();
    this.chunkScheduler.drainDisposeSynchronously();
    for (const group of this.chunkGroups.values()) {
      disposeChunkGroup(group);
    }
    this.chunkGroups.clear();
    this.renderer.dispose();
  }
}
