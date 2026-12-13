import type { TramWalkLayout } from './playerController.ts';

export type OnFootTaskKind =
  | 'cleanSpill'
  | 'cleanHeadlight'
  | 'firstAid'
  | 'manualSwitch'
  | 'releaseEmergencyBrake'
  | 'forgottenLuggage';

export interface TaskAnchor {
  readonly space: 'tramLocal' | 'world';
  readonly v?: number;
  readonly u?: number;
  readonly x?: number;
  readonly z?: number;
  readonly location: 'inside' | 'outside';
}

export interface OnFootTaskReward {
  readonly xp: number;
  readonly czk: number;
  readonly comfort: number;
}

export interface OnFootTask {
  readonly id: string;
  readonly kind: OnFootTaskKind;
  readonly anchor: TaskAnchor;
  state: 'active' | 'done';
  readonly holdSec: number;
  progressSec: number;
  step: number;
  readonly totalSteps: number;
  awaitingAmbulance?: boolean;
  hazardBonusApplied?: boolean;
  readonly switchId?: string;
  reward: OnFootTaskReward;
}

export const FIRST_AID_STEP_LABELS = [
  'Zkontrolovat vědomí a otevřít dveře',
  'Zavolat dispečink DPO a ZZS 155',
  'Podat vodu a stabilizovat',
] as const;

export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TASK_SPECS: Record<
  OnFootTaskKind,
  { readonly holdSec: number; readonly totalSteps: number; readonly reward: OnFootTaskReward }
> = {
  cleanSpill: { holdSec: 2.5, totalSteps: 1, reward: { xp: 40, czk: 250, comfort: 4 } },
  cleanHeadlight: { holdSec: 2.5, totalSteps: 1, reward: { xp: 35, czk: 200, comfort: 2 } },
  firstAid: { holdSec: 1.5, totalSteps: 3, reward: { xp: 200, czk: 1500, comfort: 8 } },
  manualSwitch: { holdSec: 1.2, totalSteps: 1, reward: { xp: 60, czk: 300, comfort: 0 } },
  releaseEmergencyBrake: { holdSec: 1.0, totalSteps: 1, reward: { xp: 30, czk: 150, comfort: 0 } },
  forgottenLuggage: { holdSec: 1.2, totalSteps: 1, reward: { xp: 25, czk: 200, comfort: 2 } },
};

export interface StopEventContext {
  readonly kind: 'terminus' | 'stopServiced' | 'departure';
  readonly atmosphere: string;
  readonly loadRatio: number;
  readonly stopsServiced: number;
  readonly forced?: Partial<Record<OnFootTaskKind, boolean>>;
}

export interface HoldUpdateResult {
  readonly completedStep: boolean;
  readonly completedTask: OnFootTask | null;
  readonly blockedReason: string | null;
}

export class OnFootTaskManager {
  private rng: () => number;
  private tasks: OnFootTask[] = [];
  private seq = 1;
  private readonly manuallyClearedSwitches = new Set<string>();
  private frozenSwitchTriggeredCount = 0;

  constructor(seed = 1337) {
    this.rng = createSeededRng(seed);
  }

  reset(seed = 1337): void {
    this.rng = createSeededRng(seed);
    this.tasks = [];
    this.seq = 1;
    this.manuallyClearedSwitches.clear();
    this.frozenSwitchTriggeredCount = 0;
  }

  spawn(
    kind: OnFootTaskKind,
    anchor: TaskAnchor,
    extra?: { readonly switchId?: string }
  ): OnFootTask {
    const existing = this.tasks.find(
      (t) =>
        t.state === 'active' &&
        t.kind === kind &&
        (kind !== 'manualSwitch' || t.switchId === extra?.switchId)
    );
    if (existing) return existing;

    const spec = TASK_SPECS[kind];
    const task: OnFootTask = {
      id: `task_${this.seq++}_${kind}`,
      kind,
      anchor,
      state: 'active',
      holdSec: spec.holdSec,
      progressSec: 0,
      step: 0,
      totalSteps: spec.totalSteps,
      switchId: extra?.switchId,
      reward: { ...spec.reward },
    };
    this.tasks.push(task);
    return task;
  }

  getActive(): readonly OnFootTask[] {
    return this.tasks.filter((t) => t.state === 'active');
  }

  getTask(taskId: string): OnFootTask | undefined {
    return this.tasks.find((t) => t.id === taskId);
  }

  updateHold(
    taskId: string,
    holding: boolean,
    dt: number,
    ctx: { readonly doorsOpen: boolean; readonly hazardOn: boolean }
  ): HoldUpdateResult {
    const task = this.tasks.find((t) => t.id === taskId && t.state === 'active');
    if (!task || !holding || dt <= 0) {
      return { completedStep: false, completedTask: null, blockedReason: null };
    }

    if (task.kind === 'firstAid') {
      if (task.awaitingAmbulance) {
        return {
          completedStep: false,
          completedTask: null,
          blockedReason: 'Čekej na příjezd sanitky IZS',
        };
      }
      if (task.step === 0 && !ctx.doorsOpen) {
        return {
          completedStep: false,
          completedTask: null,
          blockedReason: 'Otevři dveře (E) pro přívod vzduchu',
        };
      }
      if (ctx.hazardOn && !task.hazardBonusApplied) {
        task.hazardBonusApplied = true;
        task.reward = {
          xp: task.reward.xp + 50,
          czk: task.reward.czk + 250,
          comfort: task.reward.comfort,
        };
      }
    }

    task.progressSec += Math.max(0, Math.min(0.25, dt));
    if (task.progressSec < task.holdSec) {
      return { completedStep: false, completedTask: null, blockedReason: null };
    }

    task.progressSec = 0;
    task.step += 1;

    if (task.kind === 'firstAid') {
      if (task.step >= task.totalSteps) {
        task.awaitingAmbulance = true;
        return { completedStep: true, completedTask: null, blockedReason: null };
      }
      return { completedStep: true, completedTask: null, blockedReason: null };
    }

    task.state = 'done';
    return { completedStep: true, completedTask: task, blockedReason: null };
  }

  completeAmbulanceHandover(taskId: string): OnFootTask | null {
    const task = this.tasks.find(
      (t) => t.id === taskId && t.kind === 'firstAid' && t.state === 'active'
    );
    if (!task) return null;
    task.awaitingAmbulance = false;
    task.state = 'done';
    return task;
  }

  blocksDeparture(): boolean {
    return this.tasks.some((t) => t.state === 'active' && t.kind === 'releaseEmergencyBrake');
  }

  isFirstAidActive(): boolean {
    return this.tasks.some((t) => t.state === 'active' && t.kind === 'firstAid');
  }

  markSwitchManuallyCleared(switchId: string): void {
    this.manuallyClearedSwitches.add(switchId);
  }

  decideSwitchFailure(ctx: {
    readonly atmosphere: string;
    readonly missionForcesFrozen: boolean;
    readonly switchId: string;
    readonly rng?: () => number;
  }): boolean {
    if (this.manuallyClearedSwitches.has(ctx.switchId)) {
      return false;
    }
    if (ctx.missionForcesFrozen && this.frozenSwitchTriggeredCount === 0) {
      this.frozenSwitchTriggeredCount += 1;
      return true;
    }
    if (ctx.atmosphere === 'winter') {
      const roll = (ctx.rng ?? this.rng)();
      if (roll < 0.3) {
        this.frozenSwitchTriggeredCount += 1;
        return true;
      }
    }
    return false;
  }

  maybeSpawnOnStopEvent(ev: StopEventContext, layout: TramWalkLayout): OnFootTask[] {
    const spawned: OnFootTask[] = [];
    const forced = ev.forced ?? {};
    const hasActive = (kind: OnFootTaskKind): boolean =>
      this.tasks.some((t) => t.state === 'active' && t.kind === kind);

    if (ev.kind === 'terminus') {
      const spillRoll = this.rng();
      if (!hasActive('cleanSpill') && (forced.cleanSpill || spillRoll < 0.55)) {
        spawned.push(
          this.spawn('cleanSpill', {
            space: 'tramLocal',
            v: -2.2,
            u: 0.25,
            location: 'inside',
          })
        );
      }

      const luggageRoll = this.rng();
      if (!hasActive('forgottenLuggage') && (forced.forgottenLuggage || luggageRoll < 0.25)) {
        spawned.push(
          this.spawn('forgottenLuggage', {
            space: 'tramLocal',
            v: -6.4,
            u: -0.35,
            location: 'inside',
          })
        );
      }

      if (ev.atmosphere === 'winter') {
        const hlRoll = this.rng();
        if (!hasActive('cleanHeadlight') && (forced.cleanHeadlight || hlRoll < 0.4)) {
          spawned.push(
            this.spawn('cleanHeadlight', {
              space: 'tramLocal',
              v: layout.cabDoorV + 2.1,
              u: 0,
              location: 'outside',
            })
          );
        }
      }
    } else if (ev.kind === 'stopServiced') {
      const aidRoll = this.rng();
      if (
        !hasActive('firstAid') &&
        (forced.firstAid || (ev.stopsServiced >= 4 && aidRoll < 0.03))
      ) {
        spawned.push(
          this.spawn('firstAid', {
            space: 'tramLocal',
            v: -5.4,
            u: 0.35,
            location: 'inside',
          })
        );
      }

      const spillRoll = this.rng();
      if (!hasActive('cleanSpill') && (forced.cleanSpill || (ev.loadRatio > 0.8 && spillRoll < 0.2))) {
        spawned.push(
          this.spawn('cleanSpill', {
            space: 'tramLocal',
            v: 1.8,
            u: -0.25,
            location: 'inside',
          })
        );
      }
    } else if (ev.kind === 'departure') {
      const brakeRoll = this.rng();
      if (
        !hasActive('releaseEmergencyBrake') &&
        (forced.releaseEmergencyBrake || brakeRoll < 0.025)
      ) {
        spawned.push(
          this.spawn('releaseEmergencyBrake', {
            space: 'tramLocal',
            v: 3.6,
            u: -0.42,
            location: 'inside',
          })
        );
      }
    }

    return spawned;
  }
}
