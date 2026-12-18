export type LoadingPhaseId = 'network' | 'textures' | 'chunks' | 'audio' | 'ready';

export interface LoadingPhaseDefinition {
  readonly id: LoadingPhaseId;
  readonly label: string;
  readonly minProgress: number;
  readonly maxProgress: number;
}

export const LOADING_PHASES: readonly LoadingPhaseDefinition[] = [
  {
    id: 'network',
    label: 'Načítání tramvajové sítě',
    minProgress: 5,
    maxProgress: 35,
  },
  {
    id: 'textures',
    label: 'Příprava textur a oblohy',
    minProgress: 35,
    maxProgress: 65,
  },
  {
    id: 'chunks',
    label: 'Generování okolních bloků',
    minProgress: 65,
    maxProgress: 88,
  },
  {
    id: 'audio',
    label: 'Načítání hlášení a vysílačky DPO',
    minProgress: 88,
    maxProgress: 99,
  },
  {
    id: 'ready',
    label: 'Připraveno k odjezdu',
    minProgress: 100,
    maxProgress: 100,
  },
];

export const LOADING_TIPS: readonly string[] = [
  'Tip: Klávesou O vyzkoušíte spojení s vysílačkou dispečinku DPO.',
  'Tip: Klávesou R vysunete nebo skryjete živé boční zrcátko dveří.',
  'Tip: Mezerník (Space) aktivuje magnetickou kolejnicovou brzdu.',
  'Tip: Klávesou E otevíráte a zavíráte dveře na zastávce.',
  'Tip: Klávesou P sypete písek na koleje při skluzu v dešti nebo sněhu.',
];

export interface LoadingState {
  readonly phase: LoadingPhaseId;
  readonly label: string;
  readonly detail: string;
  readonly progress: number;
  readonly completed: boolean;
  readonly warnings: readonly string[];
  readonly tip: string;
}

function getPhaseDef(phase: LoadingPhaseId): LoadingPhaseDefinition {
  return LOADING_PHASES.find((p) => p.id === phase) ?? LOADING_PHASES[0];
}

function getPhaseOrder(phase: LoadingPhaseId): number {
  return LOADING_PHASES.findIndex((p) => p.id === phase);
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Pure deterministic state machine for the loading overlay.
 * Guarantees monotonic progress (0 -> 100 %) within a load cycle and
 * gracefully records non-critical asset warnings without stalling.
 */
export class LoadingStateMachine {
  private phase: LoadingPhaseId = 'network';
  private label = LOADING_PHASES[0].label;
  private detail = '';
  private progress = 0;
  private completed = false;
  private warnings: string[] = [];
  private tipIndex = 0;

  constructor(initialTipIndex = 0) {
    this.tipIndex = Math.abs(Math.floor(initialTipIndex)) % LOADING_TIPS.length;
  }

  getState(): LoadingState {
    return {
      phase: this.phase,
      label: this.label,
      detail: this.detail,
      progress: this.progress,
      completed: this.completed,
      warnings: [...this.warnings],
      tip: LOADING_TIPS[this.tipIndex] ?? LOADING_TIPS[0],
    };
  }

  reset(nextTipIndex?: number): LoadingState {
    this.phase = 'network';
    this.label = LOADING_PHASES[0].label;
    this.detail = '';
    this.progress = 0;
    this.completed = false;
    this.warnings = [];
    if (nextTipIndex !== undefined) {
      this.tipIndex = Math.abs(Math.floor(nextTipIndex)) % LOADING_TIPS.length;
    } else {
      this.tipIndex = (this.tipIndex + 1) % LOADING_TIPS.length;
    }
    return this.getState();
  }

  enterPhase(phase: LoadingPhaseId, detail = '', fraction01 = 0): LoadingState {
    if (this.completed) {
      return this.getState();
    }
    const targetDef = getPhaseDef(phase);
    const currentOrder = getPhaseOrder(this.phase);
    const targetOrder = getPhaseOrder(phase);

    if (targetOrder >= currentOrder) {
      this.phase = targetDef.id;
      this.label = targetDef.label;
      this.detail = detail;
    } else if (detail) {
      this.detail = detail;
    }

    const mapped =
      targetDef.minProgress +
      (targetDef.maxProgress - targetDef.minProgress) * clamp01(fraction01);
    this.progress = Math.max(this.progress, Math.min(100, Math.round(mapped)));

    if (phase === 'ready') {
      this.progress = 100;
      this.completed = true;
    }
    return this.getState();
  }

  setProgress(progressPct: number, detail?: string): LoadingState {
    if (this.completed) {
      return this.getState();
    }
    const clamped = Math.max(0, Math.min(100, Math.round(progressPct)));
    this.progress = Math.max(this.progress, clamped);
    if (detail !== undefined) {
      this.detail = detail;
    }
    if (this.progress >= 100) {
      this.phase = 'ready';
      this.label = getPhaseDef('ready').label;
      this.completed = true;
    }
    return this.getState();
  }

  /**
   * Records a non-critical asset failure and advances progress to the end of that phase
   * so the loading screen can never get stuck on e.g. missing audio or HDRI.
   */
  failPhase(phase: LoadingPhaseId, message: string): LoadingState {
    const trimmed = message.trim() || `Chyba fáze ${phase}`;
    this.warnings.push(trimmed);
    return this.enterPhase(phase, trimmed, 1);
  }

  /**
   * Safety fallback used by timeout guards to force-dismiss the overlay.
   */
  forceComplete(reason?: string): LoadingState {
    if (reason && reason.trim().length > 0) {
      this.warnings.push(reason.trim());
    }
    this.phase = 'ready';
    this.label = getPhaseDef('ready').label;
    this.detail = reason ?? this.detail;
    this.progress = 100;
    this.completed = true;
    return this.getState();
  }
}
