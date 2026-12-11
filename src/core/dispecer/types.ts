export type StopZoneType = 'housing' | 'hub' | 'center' | 'industry';

export type TramModelId = 't3_solo' | 't3_pair' | 'vario_lf' | 'stadler_nova';

export type GameSpeed = 0 | 1 | 2 | 5;

export interface TramModelSpec {
  readonly id: TramModelId;
  readonly name: string;
  readonly shortName: string;
  readonly priceCzk: number;
  readonly capacity: number;
  readonly reliabilityPct: number;
  readonly dailyCostCzk: number;
  readonly speedUnitsPerMin: number;
  readonly requiredDepotLevel: number;
  readonly liveryNote: string;
}

export interface DispecerStop {
  readonly id: string;
  readonly name: string;
  readonly district: string;
  readonly zoneType: StopZoneType;
  readonly x: number;
  readonly y: number;
  readonly landmark?: 'hlavni_nadrazi' | 'karolina' | 'dolni_vitkovice' | 'ostravar_arena' | 'poruba' | 'dubina' | 'vozovna';
  built: boolean;
  upgraded: boolean;
  waiting: number;
  capacity: number;
  overflowTicks: number;
}

export interface DispecerTrackSegment {
  readonly id: string;
  readonly fromStopId: string;
  readonly toStopId: string;
  readonly label: string;
  readonly buildCostCzk: number;
  readonly lengthUnits: number;
  built: boolean;
}

export interface DispecerVehicle {
  readonly id: string;
  readonly modelId: TramModelId;
  readonly name: string;
  lineId: string | null;
  routeStopIndex: number;
  direction: 1 | -1;
  progressOnLeg: number; // 0..1 between routeStops[idx] and next stop
  passengersOnBoard: number;
  dwellRemainingMin: number;
  x: number;
  y: number;
  headingRad: number;
  totalPassengersCarried: number;
}

export interface DispecerLine {
  readonly id: string;
  name: string;
  numberLabel: string;
  color: string;
  stopIds: string[];
}

export type EventPhase = 'warning' | 'active';

export interface DispecerEvent {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly targetStopId: string;
  readonly demandMultiplier: number; // e.g., 3.5 for +250%
  readonly bonusLabel: string;
  readonly phase: EventPhase;
  remainingMin: number;
  readonly totalMin: number;
}

export interface DepotState {
  readonly name: string;
  level: number;
  capacity: number;
}

export type RushHourKind = 'none' | 'morning' | 'afternoon';

export interface DispecerStats {
  totalRevenueCzk: number;
  totalExpensesCzk: number;
  totalPassengersCarried: number;
  todayRevenueCzk: number;
  todayExpensesCzk: number;
  todayPassengersCarried: number;
  overflowCount: number;
}

export interface DispecerSnapshot {
  readonly budgetCzk: number;
  readonly reputation: number; // 0..5.0
  readonly day: number;
  readonly timeMinutes: number; // 0..1439
  readonly formattedTime: string;
  readonly speed: GameSpeed;
  readonly rushHour: RushHourKind;
  readonly depot: DepotState;
  readonly stops: readonly DispecerStop[];
  readonly tracks: readonly DispecerTrackSegment[];
  readonly vehicles: readonly DispecerVehicle[];
  readonly lines: readonly DispecerLine[];
  readonly activeEvent: DispecerEvent | null;
  readonly stats: DispecerStats;
  readonly gameOver: boolean;
  readonly gameOverReason: string | null;
}

export interface ActionResult {
  readonly ok: boolean;
  readonly message: string;
}

export interface DispecerSavedState {
  readonly budgetCzk: number;
  readonly reputation: number;
  readonly day: number;
  readonly timeMinutes: number;
  readonly speed: GameSpeed;
  readonly depot: DepotState;
  readonly builtStopIds: readonly string[];
  readonly upgradedStopIds: readonly string[];
  readonly builtTrackIds: readonly string[];
  readonly vehicles: readonly DispecerVehicle[];
  readonly lines: readonly DispecerLine[];
  readonly stats: DispecerStats;
  readonly vehicleSeq: number;
  readonly lineSeq: number;
  readonly eventSeq: number;
  readonly nextEventCooldownMin: number;
  readonly activeEvent: DispecerEvent | null;
  readonly gameOver: boolean;
  readonly gameOverReason: string | null;
}
