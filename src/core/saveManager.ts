import type {
  DepotState,
  DispecerEvent,
  DispecerLine,
  DispecerSavedState,
  DispecerStats,
  DispecerVehicle,
  GameSpeed,
  TramModelId,
} from './dispecer/types.ts';
import { normalizeGraphicsPresetId, type GraphicsPresetId } from './graphicsPresets.ts';
import type { AtmosphereId, TimeOfDay } from './lightingPresets.ts';
import type { DriverReportGrade, SavedLineRecord } from './driverReport.ts';
import { sanitizeCareerState, type CareerState } from './career.ts';

export const SAVE_STORAGE_KEY = 'ostrava_tram_sim_save_v1';
export const SAVE_FORMAT_VERSION = 1 as const;

export interface SaveStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SavedUserSettings {
  readonly touchMode: boolean | null;
  readonly timeOfDay: TimeOfDay;
  readonly masterVolume: number;
  readonly graphicsPreset?: GraphicsPresetId;
  readonly atmosphere?: AtmosphereId;
  readonly selectedTramModel?: TramModelId;
  readonly realismMode?: 'standard' | 'simulation';
  readonly dynamicTimeOfDay?: boolean;
}

export interface OstravaSaveData {
  readonly version: typeof SAVE_FORMAT_VERSION;
  readonly savedAtIso: string;
  readonly dispecer: DispecerSavedState | null;
  readonly best3DScore: number;
  readonly lineRecords?: Record<string, SavedLineRecord>;
  readonly career?: CareerState;
  readonly settings: SavedUserSettings;
}

export interface SavedProgressSummary {
  readonly hasDispecerSave: boolean;
  readonly budgetCzk: number;
  readonly day: number;
  readonly best3DScore: number;
}

const VALID_MODELS = new Set<TramModelId>(['t3_solo', 't3_pair', 'vario_lf', 'stadler_nova']);
const VALID_SPEEDS = new Set<GameSpeed>([0, 1, 2, 5]);
const VALID_TIMES_OF_DAY = new Set<TimeOfDay>(['day', 'dusk', 'night']);
const VALID_GRAPHICS_PRESETS = new Set<string>(['low', 'medium', 'high', 'ultra']);
const VALID_ATMOSPHERES = new Set<AtmosphereId>(['day', 'dusk', 'night', 'rain', 'winter']);

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function isFiniteNumber(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val);
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => typeof item === 'string');
}

function validateDepot(raw: unknown): DepotState | null {
  if (!isPlainRecord(raw)) return null;
  if (typeof raw.name !== 'string' || !isFiniteNumber(raw.level) || !isFiniteNumber(raw.capacity)) {
    return null;
  }
  return {
    name: raw.name,
    level: Math.max(1, Math.min(2, Math.round(raw.level))),
    capacity: Math.max(5, Math.round(raw.capacity)),
  };
}

function validateVehicle(raw: unknown): DispecerVehicle | null {
  if (!isPlainRecord(raw)) return null;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.name !== 'string' ||
    !VALID_MODELS.has(raw.modelId as TramModelId) ||
    (raw.lineId !== null && typeof raw.lineId !== 'string') ||
    !isFiniteNumber(raw.routeStopIndex) ||
    (raw.direction !== 1 && raw.direction !== -1) ||
    !isFiniteNumber(raw.progressOnLeg) ||
    !isFiniteNumber(raw.passengersOnBoard) ||
    !isFiniteNumber(raw.dwellRemainingMin) ||
    !isFiniteNumber(raw.x) ||
    !isFiniteNumber(raw.y) ||
    !isFiniteNumber(raw.headingRad) ||
    !isFiniteNumber(raw.totalPassengersCarried)
  ) {
    return null;
  }
  return {
    id: raw.id,
    modelId: raw.modelId as TramModelId,
    name: raw.name,
    lineId: raw.lineId,
    routeStopIndex: Math.max(0, Math.floor(raw.routeStopIndex)),
    direction: raw.direction,
    progressOnLeg: Math.max(0, Math.min(1, raw.progressOnLeg)),
    passengersOnBoard: Math.max(0, Math.round(raw.passengersOnBoard)),
    dwellRemainingMin: Math.max(0, raw.dwellRemainingMin),
    x: raw.x,
    y: raw.y,
    headingRad: raw.headingRad,
    totalPassengersCarried: Math.max(0, Math.round(raw.totalPassengersCarried)),
  };
}

function validateLine(raw: unknown): DispecerLine | null {
  if (!isPlainRecord(raw)) return null;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.name !== 'string' ||
    typeof raw.numberLabel !== 'string' ||
    typeof raw.color !== 'string' ||
    !isStringArray(raw.stopIds)
  ) {
    return null;
  }
  return {
    id: raw.id,
    name: raw.name,
    numberLabel: raw.numberLabel,
    color: raw.color,
    stopIds: [...raw.stopIds],
  };
}

function validateStats(raw: unknown): DispecerStats | null {
  if (!isPlainRecord(raw)) return null;
  if (
    !isFiniteNumber(raw.totalRevenueCzk) ||
    !isFiniteNumber(raw.totalExpensesCzk) ||
    !isFiniteNumber(raw.totalPassengersCarried) ||
    !isFiniteNumber(raw.todayRevenueCzk) ||
    !isFiniteNumber(raw.todayExpensesCzk) ||
    !isFiniteNumber(raw.todayPassengersCarried) ||
    !isFiniteNumber(raw.overflowCount)
  ) {
    return null;
  }
  return {
    totalRevenueCzk: Math.max(0, raw.totalRevenueCzk),
    totalExpensesCzk: Math.max(0, raw.totalExpensesCzk),
    totalPassengersCarried: Math.max(0, raw.totalPassengersCarried),
    todayRevenueCzk: Math.max(0, raw.todayRevenueCzk),
    todayExpensesCzk: Math.max(0, raw.todayExpensesCzk),
    todayPassengersCarried: Math.max(0, raw.todayPassengersCarried),
    overflowCount: Math.max(0, raw.overflowCount),
  };
}

function validateActiveEvent(raw: unknown): DispecerEvent | null {
  if (raw === null || raw === undefined) return null;
  if (!isPlainRecord(raw)) return null;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.title !== 'string' ||
    typeof raw.description !== 'string' ||
    typeof raw.targetStopId !== 'string' ||
    !isFiniteNumber(raw.demandMultiplier) ||
    typeof raw.bonusLabel !== 'string' ||
    (raw.phase !== 'warning' && raw.phase !== 'active') ||
    !isFiniteNumber(raw.remainingMin) ||
    !isFiniteNumber(raw.totalMin)
  ) {
    return null;
  }
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    targetStopId: raw.targetStopId,
    demandMultiplier: Math.max(1, raw.demandMultiplier),
    bonusLabel: raw.bonusLabel,
    phase: raw.phase,
    remainingMin: Math.max(0, raw.remainingMin),
    totalMin: Math.max(1, raw.totalMin),
  };
}

function validateDispecerState(raw: unknown): DispecerSavedState | null {
  if (!isPlainRecord(raw)) return null;
  if (
    !isFiniteNumber(raw.budgetCzk) ||
    !isFiniteNumber(raw.reputation) ||
    !isFiniteNumber(raw.day) ||
    !isFiniteNumber(raw.timeMinutes) ||
    !VALID_SPEEDS.has(raw.speed as GameSpeed) ||
    !isStringArray(raw.builtStopIds) ||
    !isStringArray(raw.upgradedStopIds) ||
    !isStringArray(raw.builtTrackIds) ||
    !Array.isArray(raw.vehicles) ||
    !Array.isArray(raw.lines) ||
    !isFiniteNumber(raw.vehicleSeq) ||
    !isFiniteNumber(raw.lineSeq) ||
    !isFiniteNumber(raw.eventSeq) ||
    !isFiniteNumber(raw.nextEventCooldownMin) ||
    typeof raw.gameOver !== 'boolean' ||
    (raw.gameOverReason !== null && typeof raw.gameOverReason !== 'string')
  ) {
    return null;
  }

  const depot = validateDepot(raw.depot);
  const stats = validateStats(raw.stats);
  if (!depot || !stats) return null;

  const vehicles: DispecerVehicle[] = [];
  for (const item of raw.vehicles) {
    const validVeh = validateVehicle(item);
    if (!validVeh) return null;
    vehicles.push(validVeh);
  }

  const lines: DispecerLine[] = [];
  for (const item of raw.lines) {
    const validLine = validateLine(item);
    if (!validLine) return null;
    lines.push(validLine);
  }

  let activeEvent: DispecerEvent | null = null;
  if (raw.activeEvent !== null && raw.activeEvent !== undefined) {
    activeEvent = validateActiveEvent(raw.activeEvent);
    if (!activeEvent) return null;
  }

  return {
    budgetCzk: Math.max(0, Math.round(raw.budgetCzk)),
    reputation: Math.max(0, Math.min(5, raw.reputation)),
    day: Math.max(1, Math.floor(raw.day)),
    timeMinutes: Math.max(0, Math.min(1439.999, raw.timeMinutes)),
    speed: raw.speed as GameSpeed,
    depot,
    builtStopIds: [...raw.builtStopIds],
    upgradedStopIds: [...raw.upgradedStopIds],
    builtTrackIds: [...raw.builtTrackIds],
    vehicles,
    lines,
    stats,
    vehicleSeq: Math.max(0, Math.floor(raw.vehicleSeq)),
    lineSeq: Math.max(1, Math.floor(raw.lineSeq)),
    eventSeq: Math.max(0, Math.floor(raw.eventSeq)),
    nextEventCooldownMin: Math.max(0, raw.nextEventCooldownMin),
    activeEvent,
    gameOver: raw.gameOver,
    gameOverReason: raw.gameOverReason,
  };
}

export function createDefaultSaveData(): OstravaSaveData {
  return {
    version: SAVE_FORMAT_VERSION,
    savedAtIso: new Date(0).toISOString(),
    dispecer: null,
    best3DScore: 0,
    settings: {
      touchMode: null,
      timeOfDay: 'day',
      masterVolume: 0.55,
    },
  };
}

export function serializeSaveData(data: OstravaSaveData): string {
  return JSON.stringify(data);
}

/**
 * Parses and validates serialized save data. Returns null for empty, malformed,
 * or unsupported-version payloads without throwing.
 */
export function parseSaveData(raw: string | null): OstravaSaveData | null {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isPlainRecord(parsed) || parsed.version !== SAVE_FORMAT_VERSION) {
    return null;
  }

  if (!isPlainRecord(parsed.settings)) {
    return null;
  }

  const rawTouch = parsed.settings.touchMode;
  if (rawTouch !== null && typeof rawTouch !== 'boolean') {
    return null;
  }

  const rawTimeOfDay = parsed.settings.timeOfDay;
  if (!VALID_TIMES_OF_DAY.has(rawTimeOfDay as TimeOfDay)) {
    return null;
  }

  if (!isFiniteNumber(parsed.settings.masterVolume)) {
    return null;
  }

  if (!isFiniteNumber(parsed.best3DScore)) {
    return null;
  }

  let dispecer: DispecerSavedState | null = null;
  if (parsed.dispecer !== null && parsed.dispecer !== undefined) {
    dispecer = validateDispecerState(parsed.dispecer);
    if (!dispecer) {
      return null;
    }
  }

  const rawGraphics = parsed.settings.graphicsPreset;
  const graphicsPreset =
    typeof rawGraphics === 'string' && VALID_GRAPHICS_PRESETS.has(rawGraphics)
      ? normalizeGraphicsPresetId(rawGraphics)
      : undefined;

  const rawAtmosphere = parsed.settings.atmosphere;
  const atmosphere = VALID_ATMOSPHERES.has(rawAtmosphere as AtmosphereId)
    ? (rawAtmosphere as AtmosphereId)
    : undefined;

  const rawSelectedTram = parsed.settings.selectedTramModel;
  const selectedTramModel = VALID_MODELS.has(rawSelectedTram as TramModelId)
    ? (rawSelectedTram as TramModelId)
    : undefined;

  const rawRealism = parsed.settings.realismMode;
  const realismMode =
    rawRealism === 'standard' || rawRealism === 'simulation' ? rawRealism : undefined;

  const rawDynamicTime = parsed.settings.dynamicTimeOfDay;
  const dynamicTimeOfDay = typeof rawDynamicTime === 'boolean' ? rawDynamicTime : undefined;

  const VALID_GRADES = new Set<DriverReportGrade>(['A', 'B', 'C', 'D', 'E', 'F']);
  let lineRecords: Record<string, SavedLineRecord> | undefined;
  if (isPlainRecord(parsed.lineRecords)) {
    const out: Record<string, SavedLineRecord> = {};
    for (const [lid, rec] of Object.entries(parsed.lineRecords)) {
      if (
        isPlainRecord(rec) &&
        typeof rec.lineId === 'string' &&
        VALID_GRADES.has(rec.bestGrade as DriverReportGrade) &&
        isFiniteNumber(rec.bestScore) &&
        VALID_MODELS.has(rec.tramModelId as TramModelId)
      ) {
        out[lid] = {
          lineId: rec.lineId,
          bestGrade: rec.bestGrade as DriverReportGrade,
          bestScore: Math.max(0, Math.min(100, Math.round(rec.bestScore))),
          tramModelId: rec.tramModelId as TramModelId,
          updatedAtIso: typeof rec.updatedAtIso === 'string' ? rec.updatedAtIso : new Date(0).toISOString(),
        };
      }
    }
    if (Object.keys(out).length > 0) {
      lineRecords = out;
    }
  }

  const settings: SavedUserSettings = {
    touchMode: rawTouch,
    timeOfDay: rawTimeOfDay as TimeOfDay,
    masterVolume: Math.max(0, Math.min(1, parsed.settings.masterVolume)),
    ...(graphicsPreset !== undefined ? { graphicsPreset } : {}),
    ...(atmosphere !== undefined ? { atmosphere } : {}),
    ...(selectedTramModel !== undefined ? { selectedTramModel } : {}),
    ...(realismMode !== undefined ? { realismMode } : {}),
    ...(dynamicTimeOfDay !== undefined ? { dynamicTimeOfDay } : {}),
  };

  const career =
    parsed.career !== undefined ? sanitizeCareerState(parsed.career) : undefined;

  return {
    version: SAVE_FORMAT_VERSION,
    savedAtIso: typeof parsed.savedAtIso === 'string' ? parsed.savedAtIso : new Date(0).toISOString(),
    dispecer,
    best3DScore: Math.max(0, Math.round(parsed.best3DScore)),
    ...(lineRecords !== undefined ? { lineRecords } : {}),
    ...(career !== undefined ? { career } : {}),
    settings,
  };
}

export function loadSaveData(storage: SaveStorage | null): OstravaSaveData | null {
  if (!storage) return null;
  try {
    return parseSaveData(storage.getItem(SAVE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveGameData(storage: SaveStorage | null, data: OstravaSaveData): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_STORAGE_KEY, serializeSaveData(data));
    return true;
  } catch {
    return false;
  }
}

export function resetSaveData(storage: SaveStorage | null): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(SAVE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function extractSavedProgressSummary(data: OstravaSaveData | null): SavedProgressSummary {
  if (!data) {
    return {
      hasDispecerSave: false,
      budgetCzk: 0,
      day: 1,
      best3DScore: 0,
    };
  }
  return {
    hasDispecerSave: data.dispecer !== null,
    budgetCzk: data.dispecer?.budgetCzk ?? 0,
    day: data.dispecer?.day ?? 1,
    best3DScore: data.best3DScore,
  };
}
