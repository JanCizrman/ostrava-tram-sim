import type { RealismMode } from './collision.ts';
import type { TramModelId } from './dispecer/types.ts';
import type { DriverReportGrade } from './driverReport.ts';
import type { AtmosphereId } from './lightingPresets.ts';

export type MissionId =
  | 'm1_first_shift'
  | 'm2_rush_hlavak'
  | 'm3_ice_vitkovice'
  | 'm4_salon_emergency'
  | 'm5_hockey_arena'
  | 'm6_master_exam';

export type MissionObjectiveSpec =
  | { readonly id: string; readonly kind: 'serviceStops'; readonly count: number; readonly label: string }
  | { readonly id: string; readonly kind: 'ringBell'; readonly label: string }
  | { readonly id: string; readonly kind: 'cleanSalon'; readonly label: string }
  | { readonly id: string; readonly kind: 'punctuality'; readonly maxDevSec: number; readonly minRatio: number; readonly label: string }
  | { readonly id: string; readonly kind: 'useBlinkers'; readonly count: number; readonly label: string }
  | { readonly id: string; readonly kind: 'yieldIzs'; readonly label: string }
  | { readonly id: string; readonly kind: 'useSand'; readonly label: string }
  | { readonly id: 'manual_switch'; readonly kind: 'manualSwitch'; readonly label: string }
  | { readonly id: string; readonly kind: 'firstAid'; readonly label: string }
  | { readonly id: string; readonly kind: 'hazardDuringFirstAid'; readonly label: string }
  | { readonly id: string; readonly kind: 'noDerailment'; readonly label: string }
  | { readonly id: string; readonly kind: 'noCollision'; readonly label: string }
  | { readonly id: string; readonly kind: 'minGrade'; readonly grade: DriverReportGrade; readonly label: string }
  | { readonly id: string; readonly kind: 'minPrecision'; readonly ratio: number; readonly label: string }
  | { readonly id: string; readonly kind: 'reachTerminus'; readonly label: string };

export interface MissionForcedEvents {
  readonly spillAtTerminus?: boolean;
  readonly frozenSwitch?: boolean;
  readonly slowZone15?: boolean;
  readonly firstAidAfterStops?: number;
  readonly obstacle?: boolean;
  readonly demandMultiplier?: number;
}

export interface MissionDefinition {
  readonly id: MissionId;
  readonly number: number;
  readonly title: string;
  readonly subtitle: string;
  readonly lineId: string;
  readonly tramModel: TramModelId | 'anyUnlocked';
  readonly atmosphere: AtmosphereId;
  readonly dynamicTimeOfDay: boolean;
  readonly initialClock01?: number;
  readonly realismMode: RealismMode;
  readonly requiredLevel: number;
  readonly objectives: readonly MissionObjectiveSpec[];
  readonly forced: MissionForcedEvents;
}

export const MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'm1_first_shift',
    number: 1,
    title: 'Zácvik: První ranní směna',
    subtitle: 'Linka 2 • Tatra T3 • Den',
    lineId: '2',
    tramModel: 't3_solo',
    atmosphere: 'day',
    dynamicTimeOfDay: false,
    realismMode: 'standard',
    requiredLevel: 1,
    forced: { spillAtTerminus: true },
    objectives: [
      { id: 'stops_4', kind: 'serviceStops', count: 4, label: 'Obsluž alespoň 4 zastávky' },
      { id: 'bell', kind: 'ringBell', label: 'Použij výstražný zvonek (B)' },
      { id: 'clean_salon', kind: 'cleanSalon', label: 'Ukliď nepořádek v salonu na konečné (F)' },
      { id: 'no_col', kind: 'noCollision', label: 'Dojeď bez dopravní nehody' },
    ],
  },
  {
    id: 'm2_rush_hlavak',
    number: 2,
    title: 'Ranní špička na Hlaváku',
    subtitle: 'Linka 1 • VarioLF • Podvečer',
    lineId: '1',
    tramModel: 'vario_lf',
    atmosphere: 'dusk',
    dynamicTimeOfDay: false,
    realismMode: 'standard',
    requiredLevel: 2,
    forced: { demandMultiplier: 1.5 },
    objectives: [
      { id: 'stops_5', kind: 'serviceStops', count: 5, label: 'Obsluž alespoň 5 zastávek' },
      { id: 'punctual', kind: 'punctuality', maxDevSec: 45, minRatio: 0.7, label: 'Dodrž JŘ pod ±45 s (≥ 70 %)' },
      { id: 'blinkers', kind: 'useBlinkers', count: 2, label: 'Správné blinkry před 2 výhybkami' },
      { id: 'izs', kind: 'yieldIzs', label: 'Umožni přednost vozidlu IZS' },
    ],
  },
  {
    id: 'm3_ice_vitkovice',
    number: 3,
    title: 'Ledovka u Dolních Vítkovic',
    subtitle: 'Linka 1 • Tatra T3 • Zima + Noc',
    lineId: '1',
    tramModel: 't3_solo',
    atmosphere: 'winter',
    dynamicTimeOfDay: true,
    initialClock01: 0.72,
    realismMode: 'standard',
    requiredLevel: 3,
    forced: { frozenSwitch: true, slowZone15: true },
    objectives: [
      { id: 'sand', kind: 'useSand', label: 'Použij pískování na kluzkých kolejích (P)' },
      { id: 'manual_switch', kind: 'manualSwitch', label: 'Přehoď zamrzlou výhybku tágem (F)' },
      { id: 'no_derail', kind: 'noDerailment', label: 'Bez vykolejení na náledí' },
      { id: 'terminus', kind: 'reachTerminus', label: 'Dojeď bezpečně na konečnou' },
    ],
  },
  {
    id: 'm4_salon_emergency',
    number: 4,
    title: 'Nouze v salonu!',
    subtitle: 'Linka 8 • Stadler Tango NF2 • Déšť',
    lineId: '8',
    tramModel: 'stadler_nova',
    atmosphere: 'rain',
    dynamicTimeOfDay: false,
    realismMode: 'standard',
    requiredLevel: 4,
    forced: { firstAidAfterStops: 2 },
    objectives: [
      { id: 'hazard_aid', kind: 'hazardDuringFirstAid', label: 'Zapni výstražné blinkry (X) při zásahu' },
      { id: 'first_aid', kind: 'firstAid', label: 'Poskytni 1. pomoc a předej sanitce IZS' },
      { id: 'terminus', kind: 'reachTerminus', label: 'Dojeď směnu až na konečnou' },
    ],
  },
  {
    id: 'm5_hockey_arena',
    number: 5,
    title: 'Hokej v Ostravar Aréně',
    subtitle: 'Linka 2 • Stadler Tango NF2 • Noc',
    lineId: '2',
    tramModel: 'stadler_nova',
    atmosphere: 'night',
    dynamicTimeOfDay: false,
    realismMode: 'standard',
    requiredLevel: 4,
    forced: { spillAtTerminus: true, obstacle: true, demandMultiplier: 2 },
    objectives: [
      { id: 'stops_5', kind: 'serviceStops', count: 5, label: 'Odvez fanoušky (≥ 5 zastávek)' },
      { id: 'clean_salon', kind: 'cleanSalon', label: 'Ukliď nepořádek v salonu po zápase (F)' },
      { id: 'no_col', kind: 'noCollision', label: 'Bez srážky v hustém provozu' },
    ],
  },
  {
    id: 'm6_master_exam',
    number: 6,
    title: 'Mistrovská zkouška „Simulace“',
    subtitle: 'Linka 4 • Libovolný vůz • Dynamický čas + Déšť',
    lineId: '4',
    tramModel: 'anyUnlocked',
    atmosphere: 'rain',
    dynamicTimeOfDay: true,
    initialClock01: 0.25,
    realismMode: 'simulation',
    requiredLevel: 5,
    forced: {},
    objectives: [
      { id: 'no_derail', kind: 'noDerailment', label: '0 vykolejení v režimu Simulace' },
      { id: 'no_col', kind: 'noCollision', label: '0 dopravních nehod' },
      { id: 'precision', kind: 'minPrecision', ratio: 0.9, label: 'Přesnost JŘ alespoň 90 %' },
      { id: 'grade_a', kind: 'minGrade', grade: 'A', label: 'Získej celkovou známku A' },
    ],
  },
];

export type MissionEvent =
  | { readonly type: 'bell' }
  | { readonly type: 'cleanSalon' }
  | { readonly type: 'useSand' }
  | { readonly type: 'manualSwitch' }
  | { readonly type: 'firstAid'; readonly hazardWasOn: boolean }
  | { readonly type: 'hazardDuringFirstAid' };

export interface MissionCounters {
  readonly stopsServiced: number;
  readonly onTimeStops: number;
  readonly blinkerBonuses: number;
  readonly izsYieldBonuses: number;
  readonly derailmentsCount: number;
  readonly collisionsCount: number;
  readonly reachedTerminus: boolean;
}

export interface MissionObjectiveView {
  readonly id: string;
  readonly label: string;
  readonly done: boolean;
  readonly failed: boolean;
}

const GRADE_RANK: Record<DriverReportGrade, number> = {
  A: 6,
  B: 5,
  C: 4,
  D: 3,
  E: 2,
  F: 1,
};

const MISSION_REWARD_XP: Record<0 | 1 | 2 | 3, number> = {
  0: 40,
  1: 150,
  2: 250,
  3: 400,
};

const MISSION_REWARD_CZK: Record<0 | 1 | 2 | 3, number> = {
  0: 0,
  1: 1800,
  2: 3200,
  3: 5000,
};

export function getMissionById(id: string): MissionDefinition | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export class MissionProgressTracker {
  readonly definition: MissionDefinition;
  private bellUsed = false;
  private salonCleaned = false;
  private sandUsed = false;
  private manualSwitchDone = false;
  private firstAidDone = false;
  private hazardDuringFirstAid = false;

  private counters: MissionCounters = {
    stopsServiced: 0,
    onTimeStops: 0,
    blinkerBonuses: 0,
    izsYieldBonuses: 0,
    derailmentsCount: 0,
    collisionsCount: 0,
    reachedTerminus: false,
  };

  constructor(definition: MissionDefinition) {
    this.definition = definition;
  }

  record(ev: MissionEvent): void {
    switch (ev.type) {
      case 'bell':
        this.bellUsed = true;
        break;
      case 'cleanSalon':
        this.salonCleaned = true;
        break;
      case 'useSand':
        this.sandUsed = true;
        break;
      case 'manualSwitch':
        this.manualSwitchDone = true;
        break;
      case 'firstAid':
        this.firstAidDone = true;
        if (ev.hazardWasOn) this.hazardDuringFirstAid = true;
        break;
      case 'hazardDuringFirstAid':
        this.hazardDuringFirstAid = true;
        break;
    }
  }

  updateCounters(partial: Partial<MissionCounters>): void {
    this.counters = { ...this.counters, ...partial };
  }

  getObjectiveStates(finalReport?: {
    readonly grade: DriverReportGrade;
    readonly precision01: number;
  }): MissionObjectiveView[] {
    return this.definition.objectives.map((obj) => {
      let done = false;
      let failed = false;

      switch (obj.kind) {
        case 'serviceStops':
          done = this.counters.stopsServiced >= obj.count;
          break;
        case 'ringBell':
          done = this.bellUsed;
          break;
        case 'cleanSalon':
          done = this.salonCleaned;
          break;
        case 'punctuality': {
          const ratio =
            this.counters.stopsServiced > 0
              ? this.counters.onTimeStops / this.counters.stopsServiced
              : 0;
          done = this.counters.stopsServiced > 0 && ratio >= obj.minRatio;
          break;
        }
        case 'useBlinkers':
          done = this.counters.blinkerBonuses >= obj.count;
          break;
        case 'yieldIzs':
          done = this.counters.izsYieldBonuses >= 1;
          break;
        case 'useSand':
          done = this.sandUsed;
          break;
        case 'manualSwitch':
          done = this.manualSwitchDone;
          break;
        case 'firstAid':
          done = this.firstAidDone;
          break;
        case 'hazardDuringFirstAid':
          done = this.hazardDuringFirstAid;
          break;
        case 'noDerailment':
          failed = this.counters.derailmentsCount > 0;
          done = !failed;
          break;
        case 'noCollision':
          failed = this.counters.collisionsCount > 0;
          done = !failed;
          break;
        case 'reachTerminus':
          done = this.counters.reachedTerminus;
          break;
        case 'minPrecision':
          if (finalReport) {
            done = finalReport.precision01 >= obj.ratio;
            failed = !done;
          } else {
            const liveRatio =
              this.counters.stopsServiced > 0
                ? this.counters.onTimeStops / this.counters.stopsServiced
                : 0;
            done = this.counters.stopsServiced > 0 && liveRatio >= obj.ratio;
          }
          break;
        case 'minGrade':
          if (finalReport) {
            done = GRADE_RANK[finalReport.grade] >= GRADE_RANK[obj.grade];
            failed = !done;
          }
          break;
      }

      return { id: obj.id, label: obj.label, done, failed };
    });
  }

  finalize(report: {
    readonly grade: DriverReportGrade;
    readonly precision01: number;
    readonly derailments: number;
    readonly collisions: number;
    readonly violationsCount?: number;
  }): {
    readonly stars: 0 | 1 | 2 | 3;
    readonly passed: boolean;
    readonly xp: number;
    readonly czk: number;
  } {
    this.updateCounters({
      derailmentsCount: report.derailments,
      collisionsCount: report.collisions,
    });

    if (this.definition.id === 'm6_master_exam' && (report.derailments > 0 || report.collisions > 0)) {
      return { stars: 0, passed: false, xp: MISSION_REWARD_XP[0], czk: MISSION_REWARD_CZK[0] };
    }

    const states = this.getObjectiveStates({
      grade: report.grade,
      precision01: report.precision01,
    });
    const allCompleted = states.every((s) => s.done && !s.failed);
    if (!allCompleted) {
      return { stars: 0, passed: false, xp: MISSION_REWARD_XP[0], czk: MISSION_REWARD_CZK[0] };
    }

    let stars: 0 | 1 | 2 | 3 = 1;
    if (GRADE_RANK[report.grade] >= GRADE_RANK.B) {
      stars = 2;
    }
    const violations = report.violationsCount ?? report.derailments + report.collisions;
    if (report.grade === 'A' && violations === 0) {
      stars = 3;
    }

    return {
      stars,
      passed: true,
      xp: MISSION_REWARD_XP[stars],
      czk: MISSION_REWARD_CZK[stars],
    };
  }
}
