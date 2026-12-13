import type { TramModelId } from './dispecer/types.ts';
import type { DriverReportGrade } from './driverReport.ts';
import type { AtmosphereId } from './lightingPresets.ts';

export type SessionKind = 'sandbox' | 'career' | 'mission';

export interface CareerRankDefinition {
  readonly level: number;
  readonly title: string;
  readonly minXp: number;
  readonly unlockLabels: readonly string[];
  readonly goldBadge: boolean;
}

export const CAREER_RANKS: readonly CareerRankDefinition[] = [
  {
    level: 1,
    title: 'Nováček v zácviku',
    minXp: 0,
    unlockLabels: ['Tatra T3', 'Linky 1 & 2'],
    goldBadge: false,
  },
  {
    level: 2,
    title: 'Řidič DPO',
    minXp: 300,
    unlockLabels: ['VarioLF', 'Noční směny'],
    goldBadge: false,
  },
  {
    level: 3,
    title: 'Zkušený řidič',
    minXp: 800,
    unlockLabels: ['Linky 4 & 8', 'Zimní výzvy'],
    goldBadge: false,
  },
  {
    level: 4,
    title: 'Senior řidič „nOVA“',
    minXp: 1500,
    unlockLabels: ['Stadler Tango NF2'],
    goldBadge: false,
  },
  {
    level: 5,
    title: 'Instruktor DPO',
    minXp: 2500,
    unlockLabels: ['Bonus +25 % výdělku'],
    goldBadge: false,
  },
  {
    level: 6,
    title: 'Legenda ostravských kolejí',
    minXp: 4000,
    unlockLabels: ['Zlatý odznak na Kartě řidiče'],
    goldBadge: true,
  },
];

export interface CareerStats {
  readonly kmDriven: number;
  readonly passengersCarried: number;
  readonly firstAidCount: number;
  readonly tasksCompleted: number;
  readonly shiftsCompleted: number;
  readonly bestGrades: Readonly<Record<string, DriverReportGrade>>;
}

export interface CareerChallengesState {
  readonly dateKey: string;
  readonly completedIds: readonly string[];
}

export interface CareerState {
  readonly xp: number;
  readonly stats: CareerStats;
  readonly missionStars: Readonly<Record<string, 0 | 1 | 2 | 3>>;
  readonly challenges: CareerChallengesState;
}

export interface CareerStatsDelta {
  readonly kmDriven?: number;
  readonly passengersCarried?: number;
  readonly firstAidCount?: number;
  readonly tasksCompleted?: number;
  readonly shiftsCompleted?: number;
  readonly lineGrade?: { readonly lineId: string; readonly grade: DriverReportGrade };
}

export interface ChallengeDefinition {
  readonly id: string;
  readonly title: string;
  readonly xp: number;
  readonly czk: number;
}

export interface ShiftChallengeMetrics {
  readonly sandUsedInSlippery: boolean;
  readonly derailmentsCount: number;
  readonly collisionsCount: number;
  readonly cleanedAtTerminus: boolean;
  readonly passengersCarried: number;
  readonly averageComfort: number;
  readonly onTimeStops: number;
  readonly izsYieldBonuses: number;
  readonly blinkerBonuses: number;
  readonly firstAidDone: boolean;
}

export const CHALLENGE_POOL: readonly ChallengeDefinition[] = [
  {
    id: 'ch_sand_no_derail',
    title: 'Použij pískování bez vykolejení v dešti/sněhu',
    xp: 90,
    czk: 800,
  },
  {
    id: 'ch_clean_terminus',
    title: 'Vyčisti tramvaj na konečné',
    xp: 75,
    czk: 650,
  },
  {
    id: 'ch_comfort_60pax',
    title: 'Odvez 60 cestujících se skóre komfortu > 90 %',
    xp: 110,
    czk: 1000,
  },
  {
    id: 'ch_zero_accidents',
    title: 'Dokonči směnu bez jediné kolize a vykolejení',
    xp: 80,
    czk: 700,
  },
  {
    id: 'ch_punctual_5',
    title: 'Obsluž alespoň 5 zastávek včas (±45 s)',
    xp: 95,
    czk: 850,
  },
  {
    id: 'ch_izs_yield',
    title: 'Dej přednost vozidlu IZS na trati',
    xp: 85,
    czk: 750,
  },
  {
    id: 'ch_blinkers_3',
    title: 'Použij blinkry před 3 výhybkami',
    xp: 70,
    czk: 600,
  },
  {
    id: 'ch_first_aid',
    title: 'Poskytni první pomoc cestujícímu v nouzi',
    xp: 130,
    czk: 1200,
  },
];

const GRADE_ORDER: Record<DriverReportGrade, number> = {
  A: 6,
  B: 5,
  C: 4,
  D: 3,
  E: 2,
  F: 1,
};

const GRADE_XP_BONUS: Record<DriverReportGrade, number> = {
  A: 120,
  B: 80,
  C: 50,
  D: 25,
  E: 10,
  F: 0,
};

export function formatUtcDateKey(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultCareerState(dateKey = formatUtcDateKey()): CareerState {
  return {
    xp: 0,
    stats: {
      kmDriven: 0,
      passengersCarried: 0,
      firstAidCount: 0,
      tasksCompleted: 0,
      shiftsCompleted: 0,
      bestGrades: {},
    },
    missionStars: {},
    challenges: {
      dateKey,
      completedIds: [],
    },
  };
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function nonNegFinite(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0 ? val : fallback;
}

export function sanitizeCareerState(raw: unknown): CareerState {
  const fallback = createDefaultCareerState();
  if (!isPlainRecord(raw)) return fallback;

  const xp = Math.round(nonNegFinite(raw.xp, 0));
  const rawStats = isPlainRecord(raw.stats) ? raw.stats : {};
  const bestGrades: Record<string, DriverReportGrade> = {};
  if (isPlainRecord(rawStats.bestGrades)) {
    for (const [lid, grade] of Object.entries(rawStats.bestGrades)) {
      if (typeof grade === 'string' && grade in GRADE_ORDER) {
        bestGrades[lid] = grade as DriverReportGrade;
      }
    }
  }

  const missionStars: Record<string, 0 | 1 | 2 | 3> = {};
  if (isPlainRecord(raw.missionStars)) {
    for (const [mid, stars] of Object.entries(raw.missionStars)) {
      if (stars === 0 || stars === 1 || stars === 2 || stars === 3) {
        missionStars[mid] = stars;
      }
    }
  }

  const rawChal = isPlainRecord(raw.challenges) ? raw.challenges : {};
  const dateKey =
    typeof rawChal.dateKey === 'string' && rawChal.dateKey.length > 0
      ? rawChal.dateKey
      : fallback.challenges.dateKey;
  const completedIds = Array.isArray(rawChal.completedIds)
    ? rawChal.completedIds.filter((id): id is string => typeof id === 'string')
    : [];

  return {
    xp,
    stats: {
      kmDriven: nonNegFinite(rawStats.kmDriven, 0),
      passengersCarried: Math.round(nonNegFinite(rawStats.passengersCarried, 0)),
      firstAidCount: Math.round(nonNegFinite(rawStats.firstAidCount, 0)),
      tasksCompleted: Math.round(nonNegFinite(rawStats.tasksCompleted, 0)),
      shiftsCompleted: Math.round(nonNegFinite(rawStats.shiftsCompleted, 0)),
      bestGrades,
    },
    missionStars,
    challenges: {
      dateKey,
      completedIds: Array.from(new Set(completedIds)),
    },
  };
}

export function getRankForXp(xp: number): CareerRankDefinition {
  const safeXp = Math.max(0, Number.isFinite(xp) ? xp : 0);
  let current = CAREER_RANKS[0];
  for (const rank of CAREER_RANKS) {
    if (safeXp >= rank.minXp) {
      current = rank;
    }
  }
  return current;
}

export function getRankProgress(xp: number): {
  readonly rank: CareerRankDefinition;
  readonly next: CareerRankDefinition | null;
  readonly progress01: number;
} {
  const safeXp = Math.max(0, Number.isFinite(xp) ? xp : 0);
  const rank = getRankForXp(safeXp);
  const idx = CAREER_RANKS.findIndex((r) => r.level === rank.level);
  const next = idx >= 0 && idx + 1 < CAREER_RANKS.length ? CAREER_RANKS[idx + 1] : null;
  if (!next) {
    return { rank, next: null, progress01: 1 };
  }
  const span = Math.max(1, next.minXp - rank.minXp);
  return {
    rank,
    next,
    progress01: Math.max(0, Math.min(1, (safeXp - rank.minXp) / span)),
  };
}

export function isTramUnlocked(
  modelId: TramModelId,
  career: CareerState,
  kind: SessionKind
): boolean {
  if (kind === 'sandbox') return true;
  const level = getRankForXp(career.xp).level;
  if (modelId === 't3_solo' || modelId === 't3_pair') return level >= 1;
  if (modelId === 'vario_lf') return level >= 2;
  if (modelId === 'stadler_nova') return level >= 4;
  return false;
}

export function isLineUnlocked(
  lineId: string,
  career: CareerState,
  kind: SessionKind
): boolean {
  if (kind === 'sandbox') return true;
  const level = getRankForXp(career.xp).level;
  if (lineId === '1' || lineId === '2') return level >= 1;
  if (lineId === '4' || lineId === '8') return level >= 3;
  return level >= 3;
}

export function isAtmosphereUnlocked(
  atmosphere: AtmosphereId,
  career: CareerState,
  kind: SessionKind
): boolean {
  if (kind === 'sandbox') return true;
  const level = getRankForXp(career.xp).level;
  if (atmosphere === 'night') return level >= 2;
  if (atmosphere === 'winter') return level >= 3;
  return true;
}

export function earningsMultiplier(career: CareerState): number {
  return getRankForXp(career.xp).level >= 5 ? 1.25 : 1.0;
}

export function computeShiftXp(input: {
  readonly grade: DriverReportGrade;
  readonly stopsServiced: number;
  readonly passengers: number;
  readonly taskXp: number;
}): number {
  const base = 50;
  const stopsXp = Math.max(0, Math.round(input.stopsServiced)) * 10;
  const gradeXp = GRADE_XP_BONUS[input.grade] ?? 0;
  const paxXp = Math.floor(Math.max(0, input.passengers) / 5);
  const taskXp = Math.max(0, Math.round(input.taskXp));
  return base + stopsXp + gradeXp + paxXp + taskXp;
}

export function applyCareerXp(
  career: CareerState,
  xpGain: number,
  statsDelta?: CareerStatsDelta
): {
  readonly career: CareerState;
  readonly promoted: boolean;
  readonly newRank: CareerRankDefinition;
  readonly unlocked: readonly string[];
} {
  const prevRank = getRankForXp(career.xp);
  const nextXp = Math.max(0, Math.round(career.xp + Math.max(0, xpGain)));
  const newRank = getRankForXp(nextXp);
  const promoted = newRank.level > prevRank.level;

  const unlocked: string[] = [];
  if (promoted) {
    for (const r of CAREER_RANKS) {
      if (r.level > prevRank.level && r.level <= newRank.level) {
        unlocked.push(...r.unlockLabels);
      }
    }
  }

  const nextBestGrades: Record<string, DriverReportGrade> = { ...career.stats.bestGrades };
  if (statsDelta?.lineGrade) {
    const { lineId, grade } = statsDelta.lineGrade;
    const prev = nextBestGrades[lineId];
    if (!prev || GRADE_ORDER[grade] > GRADE_ORDER[prev]) {
      nextBestGrades[lineId] = grade;
    }
  }

  return {
    career: {
      ...career,
      xp: nextXp,
      stats: {
        kmDriven: career.stats.kmDriven + Math.max(0, statsDelta?.kmDriven ?? 0),
        passengersCarried:
          career.stats.passengersCarried + Math.max(0, Math.round(statsDelta?.passengersCarried ?? 0)),
        firstAidCount:
          career.stats.firstAidCount + Math.max(0, Math.round(statsDelta?.firstAidCount ?? 0)),
        tasksCompleted:
          career.stats.tasksCompleted + Math.max(0, Math.round(statsDelta?.tasksCompleted ?? 0)),
        shiftsCompleted:
          career.stats.shiftsCompleted + Math.max(0, Math.round(statsDelta?.shiftsCompleted ?? 0)),
        bestGrades: nextBestGrades,
      },
    },
    promoted,
    newRank,
    unlocked,
  };
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function getActiveChallenges(dateKey: string): readonly ChallengeDefinition[] {
  const n = CHALLENGE_POOL.length;
  const seed = hashString(dateKey);
  const picked: ChallengeDefinition[] = [];
  const usedIndices = new Set<number>();
  let cursor = seed;
  while (picked.length < 3 && usedIndices.size < n) {
    const idx = cursor % n;
    if (!usedIndices.has(idx)) {
      usedIndices.add(idx);
      picked.push(CHALLENGE_POOL[idx]);
    }
    cursor = Math.imul(cursor ^ 0x9e3779b9, 1664525) >>> 0;
  }
  return picked;
}

export function evaluateChallenges(
  defs: readonly ChallengeDefinition[],
  metrics: ShiftChallengeMetrics
): readonly string[] {
  const completed: string[] = [];
  for (const ch of defs) {
    let ok = false;
    switch (ch.id) {
      case 'ch_sand_no_derail':
        ok = metrics.sandUsedInSlippery && metrics.derailmentsCount === 0;
        break;
      case 'ch_clean_terminus':
        ok = metrics.cleanedAtTerminus;
        break;
      case 'ch_comfort_60pax':
        ok = metrics.passengersCarried >= 60 && metrics.averageComfort > 90;
        break;
      case 'ch_zero_accidents':
        ok = metrics.collisionsCount === 0 && metrics.derailmentsCount === 0;
        break;
      case 'ch_punctual_5':
        ok = metrics.onTimeStops >= 5;
        break;
      case 'ch_izs_yield':
        ok = metrics.izsYieldBonuses >= 1;
        break;
      case 'ch_blinkers_3':
        ok = metrics.blinkerBonuses >= 3;
        break;
      case 'ch_first_aid':
        ok = metrics.firstAidDone;
        break;
    }
    if (ok) completed.push(ch.id);
  }
  return completed;
}

export function applyChallengeRewards(
  career: CareerState,
  dateKey: string,
  completedIds: readonly string[]
): { readonly career: CareerState; readonly xp: number; readonly czk: number } {
  const existingForDay =
    career.challenges.dateKey === dateKey ? new Set(career.challenges.completedIds) : new Set<string>();
  const activePool = getActiveChallenges(dateKey);
  let xp = 0;
  let czk = 0;

  for (const id of completedIds) {
    if (existingForDay.has(id)) continue;
    const def = activePool.find((c) => c.id === id) ?? CHALLENGE_POOL.find((c) => c.id === id);
    if (!def) continue;
    existingForDay.add(id);
    xp += def.xp;
    czk += def.czk;
  }

  const nextCareer = xp > 0 ? applyCareerXp(career, xp).career : career;
  return {
    career: {
      ...nextCareer,
      challenges: {
        dateKey,
        completedIds: Array.from(existingForDay),
      },
    },
    xp,
    czk,
  };
}
