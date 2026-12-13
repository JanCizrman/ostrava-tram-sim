import {
  applyCareerXp,
  applyChallengeRewards,
  computeShiftXp,
  evaluateChallenges,
  formatUtcDateKey,
  getActiveChallenges,
  type CareerRankDefinition,
  type CareerState,
  type ChallengeDefinition,
  type DriverReportCard,
  type MissionDefinition,
  type MissionObjectiveView,
  type OnFootTask,
  type OnFootTaskKind,
  type SessionKind,
  MissionProgressTracker,
} from '../core/index.ts';

export interface TrackerViewData {
  readonly kind: SessionKind;
  readonly title: string;
  readonly items: readonly { readonly label: string; readonly done: boolean; readonly failed?: boolean }[];
}

export interface GameplaySessionFrame {
  readonly stopsServiced: number;
  readonly onTimeStops: number;
  readonly totalStopsInShift: number;
  readonly blinkerBonuses: number;
  readonly izsYieldBonuses: number;
  readonly derailmentsCount: number;
  readonly collisionsCount: number;
  readonly reachedTerminus: boolean;
  readonly averageComfort: number;
  readonly passengersCarried: number;
  readonly firstAidActive: boolean;
  readonly hazardOn: boolean;
}

export interface GameplayFinishResult {
  readonly career: CareerState;
  readonly xpGained: number;
  readonly promoted: boolean;
  readonly newRank: CareerRankDefinition;
  readonly unlocked: readonly string[];
  readonly stars: 0 | 1 | 2 | 3 | null;
  readonly missionPassed: boolean | null;
  readonly challengeIds: readonly string[];
  readonly czkBonus: number;
}

export class GameplaySession {
  private kind: SessionKind = 'sandbox';
  private missionDef: MissionDefinition | null = null;
  private tracker: MissionProgressTracker | null = null;
  private activeChallenges: readonly ChallengeDefinition[] = [];
  private dateKey = formatUtcDateKey();

  private sandUsedInSlippery = false;
  private cleanedAtTerminus = false;
  private firstAidDone = false;
  private hazardDuringFirstAid = false;
  private taskXpThisShift = 0;
  private tasksCompletedThisShift = 0;
  private firstAidCountThisShift = 0;

  private lastFrame: GameplaySessionFrame = {
    stopsServiced: 0,
    onTimeStops: 0,
    totalStopsInShift: 4,
    blinkerBonuses: 0,
    izsYieldBonuses: 0,
    derailmentsCount: 0,
    collisionsCount: 0,
    reachedTerminus: false,
    averageComfort: 100,
    passengersCarried: 0,
    firstAidActive: false,
    hazardOn: false,
  };

  start(
    kind: SessionKind,
    missionDef: MissionDefinition | null,
    _career: CareerState,
    dateKey = formatUtcDateKey()
  ): void {
    this.kind = kind;
    this.missionDef = kind === 'mission' ? missionDef : null;
    this.tracker = this.missionDef ? new MissionProgressTracker(this.missionDef) : null;
    this.dateKey = dateKey;
    this.activeChallenges = getActiveChallenges(dateKey);

    this.sandUsedInSlippery = false;
    this.cleanedAtTerminus = false;
    this.firstAidDone = false;
    this.hazardDuringFirstAid = false;
    this.taskXpThisShift = 0;
    this.tasksCompletedThisShift = 0;
    this.firstAidCountThisShift = 0;
  }

  getKind(): SessionKind {
    return this.kind;
  }

  getMission(): MissionDefinition | null {
    return this.missionDef;
  }

  onBell(): void {
    this.tracker?.record({ type: 'bell' });
  }

  onSandUsed(slippery: boolean): void {
    this.tracker?.record({ type: 'useSand' });
    if (slippery) {
      this.sandUsedInSlippery = true;
    }
  }

  onTaskCompleted(task: OnFootTask, atTerminus: boolean, hazardOn: boolean): void {
    this.taskXpThisShift += task.reward.xp;
    this.tasksCompletedThisShift += 1;

    if (task.kind === 'cleanSpill' || task.kind === 'cleanHeadlight') {
      this.tracker?.record({ type: 'cleanSalon' });
      if (atTerminus) {
        this.cleanedAtTerminus = true;
      }
    } else if (task.kind === 'manualSwitch') {
      this.tracker?.record({ type: 'manualSwitch' });
    } else if (task.kind === 'firstAid') {
      this.firstAidDone = true;
      this.firstAidCountThisShift += 1;
      const hadHazard = hazardOn || this.hazardDuringFirstAid || Boolean(task.hazardBonusApplied);
      this.tracker?.record({ type: 'firstAid', hazardWasOn: hadHazard });
    }
  }

  getForcedStopFlags(
    stopsServiced: number,
    isTerminus: boolean
  ): Partial<Record<OnFootTaskKind, boolean>> | undefined {
    const f = this.missionDef?.forced;
    if (!f) return undefined;
    const out: Partial<Record<OnFootTaskKind, boolean>> = {};
    if (isTerminus && f.spillAtTerminus) {
      out.cleanSpill = true;
    }
    if (f.firstAidAfterStops !== undefined && stopsServiced >= f.firstAidAfterStops) {
      out.firstAid = true;
    }
    return out;
  }

  update(frame: GameplaySessionFrame): void {
    this.lastFrame = frame;
    if (frame.firstAidActive && frame.hazardOn) {
      this.hazardDuringFirstAid = true;
      this.tracker?.record({ type: 'hazardDuringFirstAid' });
    }
    this.tracker?.updateCounters({
      stopsServiced: frame.stopsServiced,
      onTimeStops: frame.onTimeStops,
      blinkerBonuses: frame.blinkerBonuses,
      izsYieldBonuses: frame.izsYieldBonuses,
      derailmentsCount: frame.derailmentsCount,
      collisionsCount: frame.collisionsCount,
      reachedTerminus: frame.reachedTerminus,
    });
  }

  getTrackerView(career?: CareerState): TrackerViewData | null {
    if (this.kind === 'sandbox') {
      return null;
    }
    if (this.kind === 'mission' && this.missionDef && this.tracker) {
      const states: MissionObjectiveView[] = this.tracker.getObjectiveStates();
      return {
        kind: 'mission',
        title: `Mise ${this.missionDef.number}: ${this.missionDef.title}`,
        items: states.slice(0, 4).map((s) => ({
          label: s.label,
          done: s.done,
          failed: s.failed,
        })),
      };
    }

    const doneIds = new Set(
      career && career.challenges.dateKey === this.dateKey ? career.challenges.completedIds : []
    );
    const liveDone = new Set(
      evaluateChallenges(this.activeChallenges, {
        sandUsedInSlippery: this.sandUsedInSlippery,
        derailmentsCount: this.lastFrame.derailmentsCount,
        collisionsCount: this.lastFrame.collisionsCount,
        cleanedAtTerminus: this.cleanedAtTerminus,
        passengersCarried: this.lastFrame.passengersCarried,
        averageComfort: this.lastFrame.averageComfort,
        onTimeStops: this.lastFrame.onTimeStops,
        izsYieldBonuses: this.lastFrame.izsYieldBonuses,
        blinkerBonuses: this.lastFrame.blinkerBonuses,
        firstAidDone: this.firstAidDone,
      })
    );

    return {
      kind: 'career',
      title: 'Směnové výzvy DPO',
      items: this.activeChallenges.map((c) => ({
        label: c.title,
        done: doneIds.has(c.id) || liveDone.has(c.id),
      })),
    };
  }

  finishShift(
    report: DriverReportCard,
    currentCareer: CareerState,
    opts?: { readonly skipTaskXp?: boolean }
  ): GameplayFinishResult {
    const baseShiftXp = computeShiftXp({
      grade: report.grade,
      stopsServiced: report.metrics.stopsServiced,
      passengers: report.metrics.passengersBoarded,
      taskXp: opts?.skipTaskXp ? 0 : this.taskXpThisShift,
    });

    let stars: 0 | 1 | 2 | 3 | null = null;
    let missionPassed: boolean | null = null;
    let missionXp = 0;
    let missionCzk = 0;
    let nextCareer = currentCareer;

    if (this.kind === 'mission' && this.missionDef && this.tracker) {
      const precision01 =
        report.metrics.stopsServiced > 0
          ? report.metrics.onTimeStopsServiced / report.metrics.stopsServiced
          : 0;
      const violationsCount =
        report.metrics.slowZoneViolations +
        report.metrics.hazardsHit +
        report.metrics.redLightViolations +
        report.metrics.collisionsCount +
        report.metrics.derailmentsCount +
        report.metrics.izsViolations;
      const fin = this.tracker.finalize({
        grade: report.grade,
        precision01,
        derailments: report.metrics.derailmentsCount,
        collisions: report.metrics.collisionsCount,
        violationsCount,
      });
      stars = fin.stars;
      missionPassed = fin.passed;
      missionXp = fin.xp;
      missionCzk = fin.czk;

      const prevStars = currentCareer.missionStars[this.missionDef.id] ?? 0;
      nextCareer = {
        ...nextCareer,
        missionStars: {
          ...nextCareer.missionStars,
          [this.missionDef.id]: Math.max(prevStars, fin.stars) as 0 | 1 | 2 | 3,
        },
      };
    }

    const challengeIds = evaluateChallenges(this.activeChallenges, {
      sandUsedInSlippery: this.sandUsedInSlippery,
      derailmentsCount: report.metrics.derailmentsCount,
      collisionsCount: report.metrics.collisionsCount,
      cleanedAtTerminus: this.cleanedAtTerminus,
      passengersCarried: report.metrics.passengersBoarded,
      averageComfort: report.metrics.averageComfort,
      onTimeStops: report.metrics.onTimeStopsServiced,
      izsYieldBonuses: report.metrics.izsYieldBonuses,
      blinkerBonuses: report.metrics.blinkerBonuses,
      firstAidDone: this.firstAidDone,
    });

    const chalRes = applyChallengeRewards(nextCareer, this.dateKey, challengeIds);
    nextCareer = chalRes.career;

    const totalXp = baseShiftXp + missionXp;
    const promoRes = applyCareerXp(nextCareer, totalXp, {
      kmDriven: report.metrics.distanceDrivenMeters / 1000,
      passengersCarried: report.metrics.passengersBoarded,
      firstAidCount: opts?.skipTaskXp ? 0 : this.firstAidCountThisShift,
      tasksCompleted: opts?.skipTaskXp ? 0 : this.tasksCompletedThisShift,
      shiftsCompleted: 1,
      lineGrade: { lineId: report.metrics.lineId, grade: report.grade },
    });

    return {
      career: promoRes.career,
      xpGained: totalXp + chalRes.xp,
      promoted: promoRes.promoted,
      newRank: promoRes.newRank,
      unlocked: promoRes.unlocked,
      stars,
      missionPassed,
      challengeIds,
      czkBonus: missionCzk + chalRes.czk,
    };
  }
}
