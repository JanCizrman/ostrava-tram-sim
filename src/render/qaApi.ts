import type { AiTrafficStatsSnapshot } from '../core/aiTraffic.ts';
import type { TramAudioProfile } from '../core/audioMixModel.ts';
import type { CheatState, DevConsoleCommandResult } from '../core/devConsole.ts';
import type { FrameProfilerSnapshot } from '../core/frameProfiler.ts';
import type { TimeOfDay } from '../core/lightingPresets.ts';
import type { PedestrianDensityMode } from '../core/passengerSystem.ts';
import type { StopPoint } from '../core/trackGraph.ts';
import type { TramCabStyle } from '../core/tramProfiles.ts';
import type { WiperMode } from '../core/wipers.ts';
import type { CameraMode } from './cameraController.ts';

export interface TramQaHeroAiCarInfo {
  slot: number;
  visible: boolean;
  distanceMeters: number | null;
  x: number;
  z: number;
}

export interface TramQaHeroCarState {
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
  aiCars: readonly TramQaHeroAiCarInfo[];
}

export interface TramQaCabState {
  cabStyle: TramCabStyle;
  wiperMode: WiperMode;
  wipersActive: boolean;
  cabSwayEnabled: boolean;
  nightBacklight: number;
  displayRedrawCount: number;
  effectiveLimitKmh?: number;
  overspeed?: boolean;
}

export interface TramQaPedestriansState {
  active: number;
  waiting: number;
  boarding: number;
  alighting: number;
  leaving: number;
  crossing: number;
  umbrellas: number;
  drawCalls: number;
  densityMode: PedestrianDensityMode;
}

export interface TramQaAudioState {
  audioProfile: TramAudioProfile;
  muted: boolean;
  unlocked: boolean;
  environmentLowpassHz: number;
  tractionGain: number;
  rollingGain: number;
  squealGain: number;
  rainGlassGain: number;
}

export interface TramQaStateSnapshot {
  stop: string;
  speedKmh: number;
  fps: number;
  drawCalls: number;
  passengers: number;
  cameraMode?: CameraMode;
  cleanCabMode?: boolean;
  cab?: TramQaCabState;
  audio?: TramQaAudioState;
  shiftSeed?: number;
  shiftEventsCount?: number;
  shiftEventKinds?: readonly string[];
  heroCar?: TramQaHeroCarState | null;
  traffic?: AiTrafficStatsSnapshot;
  pedestrians?: TramQaPedestriansState;
  cheats?: CheatState;
  frameProfiler?: FrameProfilerSnapshot;
}

export interface TramQaTeleportResult {
  stop: string;
  x: number;
  z: number;
  loadedChunks: number;
}

export interface TramQaApi {
  teleportToStop(stopNameOrIndex: string | number): Promise<TramQaTeleportResult | null>;
  setTimeOfDay(mode: TimeOfDay): void;
  setCameraMode?(mode: CameraMode): void;
  setCleanCabMode?(enabled: boolean): void;
  runCommand(cmd: string): Promise<DevConsoleCommandResult>;
  getState(): TramQaStateSnapshot;
}

declare global {
  interface Window {
    __tramQA?: TramQaApi;
  }
}

export function shouldEnableQaApi(isDev: boolean, search: string): boolean {
  if (isDev) {
    return true;
  }
  try {
    const params = new URLSearchParams(search);
    return params.get('qa') === '1';
  } catch {
    return false;
  }
}

export function parseQaStopParam(search: string, isDev: boolean): string | number | null {
  if (!shouldEnableQaApi(isDev, search)) {
    return null;
  }
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('stop')?.trim();
    if (!raw) return null;
    if (/^\d+$/.test(raw)) {
      return Number(raw);
    }
    return raw;
  } catch {
    return null;
  }
}

export function parseQaSeedParam(search: string): number | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('seed')?.trim();
    if (!raw || !/^-?\d+$/.test(raw)) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.trunc(n) : null;
  } catch {
    return null;
  }
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Resolves a stop by index or name (diacritics- and case-insensitive).
 * Prefers stops belonging to the active line before falling back to all known stops.
 */
export function resolveStopForTeleport(
  stopNameOrIndex: string | number,
  activeLineStops: readonly StopPoint[],
  fallbackStops: readonly StopPoint[] = []
): StopPoint | null {
  const preferredPool = activeLineStops.length > 0 ? activeLineStops : fallbackStops;
  if (preferredPool.length === 0) {
    return null;
  }

  if (typeof stopNameOrIndex === 'number' && Number.isFinite(stopNameOrIndex)) {
    const idx = Math.trunc(stopNameOrIndex);
    if (idx >= 0 && idx < preferredPool.length) {
      return preferredPool[idx];
    }
    return null;
  }

  const query = normalizeText(String(stopNameOrIndex));
  if (!query) {
    return null;
  }

  const pools =
    activeLineStops.length > 0 && fallbackStops.length > 0
      ? [activeLineStops, fallbackStops]
      : [preferredPool];

  for (const pool of pools) {
    const exact = pool.find((s) => normalizeText(s.name) === query);
    if (exact) return exact;
    const partial = pool.find((s) => normalizeText(s.name).includes(query));
    if (partial) return partial;
  }

  return null;
}

export function installTramQaApi(
  target: { __tramQA?: TramQaApi } | undefined,
  api: TramQaApi,
  isDev: boolean,
  search: string
): boolean {
  if (!target || !shouldEnableQaApi(isDev, search)) {
    return false;
  }
  target.__tramQA = api;
  return true;
}

export function uninstallTramQaApi(target: { __tramQA?: TramQaApi } | undefined): void {
  if (target && '__tramQA' in target) {
    delete target.__tramQA;
  }
}
