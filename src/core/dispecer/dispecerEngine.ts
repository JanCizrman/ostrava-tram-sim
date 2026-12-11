import {
  BASE_DWELL_GAME_MIN,
  BASE_STOP_CAPACITY,
  DEPOT_BASE_CAPACITY,
  DEPOT_LEVEL2_CAPACITY_BONUS,
  DEPOT_UPGRADE_COST_CZK,
  FARE_PER_PASSENGER_CZK,
  OSTRAVA_EVENT_TEMPLATES,
  STARTING_BUDGET_CZK,
  STARTING_REPUTATION,
  STARTING_TIME_MINUTES,
  STOP_BUILD_COST_CZK,
  STOP_UPGRADE_BOARDING_FACTOR,
  STOP_UPGRADE_CAPACITY_BONUS,
  STOP_UPGRADE_COST_CZK,
  TRACK_BUILD_COST_CZK,
  TRAM_CATALOG,
  createInitialOstravaStops,
  createInitialOstravaTracks,
} from './ostravaMapData.ts';
import type {
  ActionResult,
  DepotState,
  DispecerEvent,
  DispecerLine,
  DispecerSavedState,
  DispecerSnapshot,
  DispecerStats,
  DispecerStop,
  DispecerTrackSegment,
  DispecerVehicle,
  GameSpeed,
  RushHourKind,
  StopZoneType,
  TramModelId,
} from './types.ts';
import { formatCzkAmount } from './takeoverReward.ts';

export const GAME_MINUTES_PER_REAL_SEC = 0.6; // At 1x speed: 1 game min ≈ 1.67 real sec
const EVENT_COOLDOWN_MIN = 90;
const EVENT_WARNING_DURATION_MIN = 15;
const EVENT_ACTIVE_DURATION_MIN = 35;

export function computeLegSpeedFactor(progressOnLeg: number): number {
  const p = Math.max(0, Math.min(1, progressOnLeg));
  if (p < 0.18) {
    return 0.3 + 0.7 * (p / 0.18);
  }
  if (p > 0.82) {
    return Math.max(0.26, 1.0 - 0.74 * ((p - 0.82) / 0.18));
  }
  return 1.0;
}

export function formatDispecerTime(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes)) % 1440;
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  return `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
}

export function getRushHourKind(timeMinutes: number): RushHourKind {
  const mod = ((timeMinutes % 1440) + 1440) % 1440;
  if (mod >= 6 * 60 && mod <= 8 * 60 + 30) {
    return 'morning';
  }
  if (mod >= 15 * 60 + 30 && mod <= 18 * 60) {
    return 'afternoon';
  }
  return 'none';
}

export function computeZoneDemandRatePerMin(zoneType: StopZoneType, rushHour: RushHourKind): number {
  const baseByZone: Record<StopZoneType, number> = {
    housing: 0.72,
    hub: 0.88,
    center: 0.82,
    industry: 0.65,
  };
  const base = baseByZone[zoneType];
  if (rushHour === 'morning') {
    if (zoneType === 'housing') return base * 2.35;
    if (zoneType === 'hub') return base * 1.95;
    if (zoneType === 'center') return base * 1.45;
    return base * 1.6;
  }
  if (rushHour === 'afternoon') {
    if (zoneType === 'center') return base * 2.25;
    if (zoneType === 'industry') return base * 2.15;
    if (zoneType === 'hub') return base * 1.9;
    return base * 1.35;
  }
  return base;
}

export class DispecerEngine {
  private budgetCzk = STARTING_BUDGET_CZK;
  private reputation = STARTING_REPUTATION;
  private day = 1;
  private timeMinutes = STARTING_TIME_MINUTES;
  private speed: GameSpeed = 1;
  private depot: DepotState = {
    name: 'Vozovna Křivá',
    level: 1,
    capacity: DEPOT_BASE_CAPACITY,
  };

  private stops: DispecerStop[] = [];
  private tracks: DispecerTrackSegment[] = [];
  private lines: DispecerLine[] = [];
  private vehicles: DispecerVehicle[] = [];
  private activeEvent: DispecerEvent | null = null;
  private nextEventCooldownMin = 45;
  private eventSeq = 0;
  private vehicleSeq = 0;
  private lineSeq = 1;

  private stats: DispecerStats = {
    totalRevenueCzk: 0,
    totalExpensesCzk: 0,
    totalPassengersCarried: 0,
    todayRevenueCzk: 0,
    todayExpensesCzk: 0,
    todayPassengersCarried: 0,
    overflowCount: 0,
  };

  private gameOver = false;
  private gameOverReason: string | null = null;

  constructor() {
    this.reset();
  }

  reset(): void {
    this.budgetCzk = STARTING_BUDGET_CZK;
    this.reputation = STARTING_REPUTATION;
    this.day = 1;
    this.timeMinutes = STARTING_TIME_MINUTES;
    this.speed = 1;
    this.depot = {
      name: 'Vozovna Křivá',
      level: 1,
      capacity: DEPOT_BASE_CAPACITY,
    };
    this.stops = createInitialOstravaStops();
    this.tracks = createInitialOstravaTracks();
    this.lines = [
      {
        id: 'line_1',
        name: 'Linka 1 • Hlavní nádraží – Karolina',
        numberLabel: '1',
        color: '#2dd4bf',
        stopIds: ['hlavni_nadrazi', 'stodolni', 'namesti_republiky', 'karolina'],
      },
    ];
    this.vehicles = [];
    this.vehicleSeq = 0;
    this.lineSeq = 1;
    this.activeEvent = null;
    this.nextEventCooldownMin = 45;
    this.eventSeq = 0;
    this.stats = {
      totalRevenueCzk: 0,
      totalExpensesCzk: 0,
      totalPassengersCarried: 0,
      todayRevenueCzk: 0,
      todayExpensesCzk: 0,
      todayPassengersCarried: 0,
      overflowCount: 0,
    };
    this.gameOver = false;
    this.gameOverReason = null;

    // 2x starting Tatra T3 (Solo) staggered on Line 1
    this.spawnVehicle('t3_solo', 'line_1', 0, 1);
    const second = this.spawnVehicle('t3_solo', 'line_1', 2, 1);
    second.dwellRemainingMin = 0.6;
  }

  private spawnVehicle(
    modelId: TramModelId,
    lineId: string | null,
    routeStopIndex = 0,
    direction: 1 | -1 = 1
  ): DispecerVehicle {
    this.vehicleSeq += 1;
    const spec = TRAM_CATALOG[modelId];
    const line = lineId ? this.lines.find((l) => l.id === lineId) : undefined;
    const clampedIdx =
      line && line.stopIds.length > 0
        ? Math.max(0, Math.min(routeStopIndex, line.stopIds.length - 1))
        : 0;
    const stopId = line && line.stopIds[clampedIdx] ? line.stopIds[clampedIdx] : 'vozovna_kriva';
    const stop = this.stops.find((s) => s.id === stopId) ?? this.stops[0];

    let initialHeadingRad = 0;
    if (line && line.stopIds.length >= 2) {
      let nextIdx = clampedIdx + direction;
      if (nextIdx >= line.stopIds.length || nextIdx < 0) {
        nextIdx = clampedIdx - direction;
      }
      const nextStop = this.stops.find((s) => s.id === line.stopIds[nextIdx]);
      if (nextStop) {
        initialHeadingRad = Math.atan2(nextStop.y - stop.y, nextStop.x - stop.x);
      }
    }

    const vehicle: DispecerVehicle = {
      id: `veh_${this.vehicleSeq}`,
      modelId,
      name: `${spec.shortName} #${100 + this.vehicleSeq}`,
      lineId: line ? line.id : null,
      routeStopIndex: clampedIdx,
      direction,
      progressOnLeg: 0,
      passengersOnBoard: 0,
      dwellRemainingMin: 0.4,
      x: stop.x,
      y: stop.y,
      headingRad: initialHeadingRad,
      totalPassengersCarried: 0,
    };
    this.vehicles.push(vehicle);
    return vehicle;
  }

  setSpeed(speed: GameSpeed): void {
    this.speed = speed;
  }

  hasBuiltTrackBetween(stopA: string, stopB: string): boolean {
    if (stopA === stopB) return true;
    return this.tracks.some(
      (t) =>
        t.built &&
        ((t.fromStopId === stopA && t.toStopId === stopB) ||
          (t.fromStopId === stopB && t.toStopId === stopA))
    );
  }

  /**
   * Returns true if stopA and stopB are connected via any path of built track segments.
   */
  areStopsConnected(stopA: string, stopB: string): boolean {
    if (stopA === stopB) return true;
    const visited = new Set<string>([stopA]);
    const queue = [stopA];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const seg of this.tracks) {
        if (!seg.built) continue;
        const next =
          seg.fromStopId === curr ? seg.toStopId : seg.toStopId === curr ? seg.fromStopId : null;
        if (!next || visited.has(next)) continue;
        if (next === stopB) return true;
        visited.add(next);
        queue.push(next);
      }
    }
    return false;
  }

  buildTrack(segmentId: string): ActionResult {
    if (this.gameOver) return { ok: false, message: 'Hra skončila.' };
    const seg = this.tracks.find((t) => t.id === segmentId);
    if (!seg) return { ok: false, message: 'Traťový úsek nenalezen.' };
    if (seg.built) return { ok: false, message: 'Tento úsek kolejí již stojí.' };
    const cost = seg.buildCostCzk || TRACK_BUILD_COST_CZK;
    if (this.budgetCzk < cost) {
      return { ok: false, message: 'Nedostatek financí pro stavbu tratě.' };
    }
    // Must connect to at least one built stop or already-built track endpoint
    const connectedEndpoints = new Set<string>();
    for (const s of this.stops) {
      if (s.built) connectedEndpoints.add(s.id);
    }
    for (const t of this.tracks) {
      if (t.built) {
        connectedEndpoints.add(t.fromStopId);
        connectedEndpoints.add(t.toStopId);
      }
    }
    if (!connectedEndpoints.has(seg.fromStopId) && !connectedEndpoints.has(seg.toStopId)) {
      return { ok: false, message: 'Úsek musí navazovat na stávající kolejovou síť.' };
    }

    this.budgetCzk -= cost;
    this.stats.totalExpensesCzk += cost;
    this.stats.todayExpensesCzk += cost;
    seg.built = true;
    return { ok: true, message: `Postavena trať ${seg.label}` };
  }

  buildStop(stopId: string): ActionResult {
    if (this.gameOver) return { ok: false, message: 'Hra skončila.' };
    const stop = this.stops.find((s) => s.id === stopId);
    if (!stop) return { ok: false, message: 'Zastávka nenalezena.' };
    if (stop.built) return { ok: false, message: 'Zastávka již stojí.' };
    if (this.budgetCzk < STOP_BUILD_COST_CZK) {
      return { ok: false, message: 'Nedostatek financí pro stavbu zastávky.' };
    }
    // Require at least one built track touching this stop
    const hasTrack = this.tracks.some(
      (t) => t.built && (t.fromStopId === stop.id || t.toStopId === stop.id)
    );
    if (!hasTrack) {
      return { ok: false, message: `Nejprve postavte koleje k zastávce ${stop.name}.` };
    }

    this.budgetCzk -= STOP_BUILD_COST_CZK;
    this.stats.totalExpensesCzk += STOP_BUILD_COST_CZK;
    this.stats.todayExpensesCzk += STOP_BUILD_COST_CZK;
    stop.built = true;
    stop.capacity = BASE_STOP_CAPACITY;
    stop.waiting = 8;
    return { ok: true, message: `Postavena zastávka ${stop.name}` };
  }

  upgradeStop(stopId: string): ActionResult {
    if (this.gameOver) return { ok: false, message: 'Hra skončila.' };
    const stop = this.stops.find((s) => s.id === stopId);
    if (!stop) return { ok: false, message: 'Zastávka nenalezena.' };
    if (!stop.built) return { ok: false, message: 'Nejprve zastávku postavte.' };
    if (stop.upgraded) return { ok: false, message: 'Zastávka již má moderní přístřešek.' };
    if (this.budgetCzk < STOP_UPGRADE_COST_CZK) {
      return { ok: false, message: 'Nedostatek financí pro modernizaci zastávky.' };
    }

    this.budgetCzk -= STOP_UPGRADE_COST_CZK;
    this.stats.totalExpensesCzk += STOP_UPGRADE_COST_CZK;
    this.stats.todayExpensesCzk += STOP_UPGRADE_COST_CZK;
    stop.upgraded = true;
    stop.capacity += STOP_UPGRADE_CAPACITY_BONUS;
    return { ok: true, message: `Modernizována zastávka ${stop.name} (+${STOP_UPGRADE_CAPACITY_BONUS} kap.)` };
  }

  upgradeDepot(): ActionResult {
    if (this.gameOver) return { ok: false, message: 'Hra skončila.' };
    if (this.depot.level >= 2) {
      return { ok: false, message: 'Vozovna Křivá již je na maximální Úrovni 2.' };
    }
    if (this.budgetCzk < DEPOT_UPGRADE_COST_CZK) {
      return { ok: false, message: 'Nedostatek financí pro vylepšení vozovny.' };
    }

    this.budgetCzk -= DEPOT_UPGRADE_COST_CZK;
    this.stats.totalExpensesCzk += DEPOT_UPGRADE_COST_CZK;
    this.stats.todayExpensesCzk += DEPOT_UPGRADE_COST_CZK;
    this.depot.level = 2;
    this.depot.capacity += DEPOT_LEVEL2_CAPACITY_BONUS;
    return {
      ok: true,
      message: `Vozovna Křivá vylepšena na Úroveň 2 (kapacita ${this.depot.capacity} vozů, Stadler odemčen)`,
    };
  }

  buyTram(modelId: TramModelId, lineId: string | null = 'line_1'): ActionResult {
    if (this.gameOver) return { ok: false, message: 'Hra skončila.' };
    const spec = TRAM_CATALOG[modelId];
    if (!spec) return { ok: false, message: 'Neznámý model tramvaje.' };
    if (this.depot.level < spec.requiredDepotLevel) {
      return {
        ok: false,
        message: `${spec.name} vyžaduje Vozovnu Úroveň ${spec.requiredDepotLevel}.`,
      };
    }
    if (this.vehicles.length >= this.depot.capacity) {
      return {
        ok: false,
        message: `Vozovna je plná (${this.vehicles.length}/${this.depot.capacity}). Vylepšete vozovnu.`,
      };
    }
    if (this.budgetCzk < spec.priceCzk) {
      return { ok: false, message: 'Nedostatek financí na nákup tramvaje.' };
    }

    const targetLine =
      lineId && this.lines.some((l) => l.id === lineId)
        ? lineId
        : this.lines[0]?.id ?? null;

    this.budgetCzk -= spec.priceCzk;
    this.stats.totalExpensesCzk += spec.priceCzk;
    this.stats.todayExpensesCzk += spec.priceCzk;
    const veh = this.spawnVehicle(modelId, targetLine, 0, 1);
    return { ok: true, message: `Zakoupen vůz ${spec.name} (${veh.name})` };
  }

  assignVehicleToLine(vehicleId: string, lineId: string | null): ActionResult {
    const veh = this.vehicles.find((v) => v.id === vehicleId);
    if (!veh) return { ok: false, message: 'Vůz nenalezen.' };
    if (lineId === null) {
      veh.lineId = null;
      return { ok: true, message: `Vůz ${veh.name} stažen do vozovny.` };
    }
    const line = this.lines.find((l) => l.id === lineId);
    if (!line || line.stopIds.length < 2) {
      return { ok: false, message: 'Linka musí obsahovat alespoň 2 zastávky.' };
    }
    veh.lineId = line.id;
    veh.routeStopIndex = 0;
    veh.direction = 1;
    veh.progressOnLeg = 0;
    const firstStop = this.stops.find((s) => s.id === line.stopIds[0]);
    if (firstStop) {
      veh.x = firstStop.x;
      veh.y = firstStop.y;
    }
    return { ok: true, message: `Vůz ${veh.name} vypraven na Linku ${line.numberLabel}.` };
  }

  dispatchReinforcement(lineId: string): ActionResult {
    const line = this.lines.find((l) => l.id === lineId);
    if (!line) return { ok: false, message: 'Linka nenalezena.' };
    const idleVeh = this.vehicles.find((v) => v.lineId === null);
    if (idleVeh) {
      return this.assignVehicleToLine(idleVeh.id, line.id);
    }
    // Otherwise try buying T3 Solo straight onto that line
    return this.buyTram('t3_solo', line.id);
  }

  createLine(numberLabel: string, name: string, color: string, stopIds: string[]): ActionResult {
    const validStops = this.validateLineStops(stopIds);
    if (!validStops.ok) return validStops.result;
    this.lineSeq += 1;
    const line: DispecerLine = {
      id: `line_${this.lineSeq}`,
      numberLabel: numberLabel.trim() || String(this.lineSeq),
      name: name.trim() || `Linka ${numberLabel || this.lineSeq}`,
      color: color || '#38bdf8',
      stopIds: [...stopIds],
    };
    this.lines.push(line);
    return { ok: true, message: `Vytvořena ${line.name}` };
  }

  updateLineStops(lineId: string, stopIds: string[]): ActionResult {
    const line = this.lines.find((l) => l.id === lineId);
    if (!line) return { ok: false, message: 'Linka nenalezena.' };
    const validStops = this.validateLineStops(stopIds);
    if (!validStops.ok) return validStops.result;
    line.stopIds = [...stopIds];
    for (const v of this.vehicles) {
      if (v.lineId === line.id) {
        v.routeStopIndex = Math.min(v.routeStopIndex, line.stopIds.length - 1);
        v.progressOnLeg = 0;
      }
    }
    return { ok: true, message: `Trasa Linky ${line.numberLabel} aktualizována.` };
  }

  private validateLineStops(stopIds: string[]): { ok: true } | { ok: false; result: ActionResult } {
    if (stopIds.length < 2) {
      return { ok: false, result: { ok: false, message: 'Linka musí mít alespoň 2 zastávky.' } };
    }
    for (let i = 0; i < stopIds.length; i++) {
      const stop = this.stops.find((s) => s.id === stopIds[i]);
      if (!stop || !stop.built) {
        return {
          ok: false,
          result: { ok: false, message: `Zastávka ${stop?.name ?? stopIds[i]} není postavena.` },
        };
      }
      if (i > 0 && !this.areStopsConnected(stopIds[i - 1], stopIds[i])) {
        return {
          ok: false,
          result: { ok: false, message: 'Mezi zvolenými zastávkami chybí postavené koleje.' },
        };
      }
    }
    return { ok: true };
  }

  triggerEventForTest(templateId?: string): DispecerEvent {
    const tpl =
      (templateId
        ? OSTRAVA_EVENT_TEMPLATES.find((e) => e.id === templateId)
        : undefined) ?? OSTRAVA_EVENT_TEMPLATES[0];
    const targetStop = this.stops.find((s) => s.id === tpl.preferredStopId && s.built)
      ?? this.stops.find((s) => s.id === tpl.fallbackStopId && s.built)
      ?? this.stops.find((s) => s.built)!;

    this.eventSeq += 1;
    this.activeEvent = {
      id: `evt_${this.eventSeq}`,
      title: tpl.title,
      description: tpl.description,
      targetStopId: targetStop.id,
      demandMultiplier: tpl.demandMultiplier,
      bonusLabel: tpl.bonusLabel,
      phase: 'active',
      remainingMin: EVENT_ACTIVE_DURATION_MIN,
      totalMin: EVENT_ACTIVE_DURATION_MIN,
    };
    // Immediate wave of incoming event crowd
    targetStop.waiting = Math.min(targetStop.capacity + 45, targetStop.waiting + 24);
    return this.activeEvent;
  }

  step(dtRealSec: number): DispecerSnapshot {
    if (this.gameOver || this.speed === 0 || dtRealSec <= 0) {
      return this.getSnapshot();
    }

    const clampedDt = Math.min(0.25, dtRealSec);
    const deltaGameMin = clampedDt * GAME_MINUTES_PER_REAL_SEC * this.speed;

    const prevTime = this.timeMinutes;
    this.timeMinutes += deltaGameMin;
    if (this.timeMinutes >= 1440) {
      this.timeMinutes -= 1440;
      this.day += 1;
      this.stats.todayRevenueCzk = 0;
      this.stats.todayExpensesCzk = 0;
      this.stats.todayPassengersCarried = 0;
    }

    // 1. Update Ostrava events
    this.stepEvents(deltaGameMin);

    // 2. Generate passenger demand at built stops
    const rush = getRushHourKind(prevTime);
    let overflowedStops = 0;
    for (const stop of this.stops) {
      if (!stop.built) continue;
      let ratePerMin = computeZoneDemandRatePerMin(stop.zoneType, rush);
      if (
        this.activeEvent &&
        this.activeEvent.phase === 'active' &&
        this.activeEvent.targetStopId === stop.id
      ) {
        ratePerMin *= this.activeEvent.demandMultiplier;
      }
      stop.waiting += ratePerMin * deltaGameMin;
      if (stop.waiting > stop.capacity) {
        overflowedStops += 1;
        stop.overflowTicks += 1;
        stop.waiting = Math.min(stop.capacity * 1.65, stop.waiting);
      } else {
        stop.overflowTicks = 0;
      }
    }

    if (overflowedStops > 0) {
      this.stats.overflowCount += overflowedStops;
      this.reputation = Math.max(0, this.reputation - 0.022 * overflowedStops * deltaGameMin);
    } else {
      // Slow natural recovery when network runs cleanly
      this.reputation = Math.min(5.0, this.reputation + 0.004 * deltaGameMin);
    }

    // 3. Step vehicles along their lines + fare revenue + operating cost
    const dayFraction = deltaGameMin / 1440;
    let totalOpCost = 0;
    for (const veh of this.vehicles) {
      const spec = TRAM_CATALOG[veh.modelId];
      totalOpCost += spec.dailyCostCzk * dayFraction;
      this.stepVehicle(veh, spec.capacity, spec.speedUnitsPerMin, deltaGameMin);
    }
    if (totalOpCost > 0) {
      this.budgetCzk -= totalOpCost;
      this.stats.totalExpensesCzk += totalOpCost;
      this.stats.todayExpensesCzk += totalOpCost;
    }

    if (this.reputation < 1.0) {
      this.gameOver = true;
      this.gameOverReason =
        'Reputace DPO klesla pod 1.0 ★ kvůli dlouhodobě přeplněným zastávkám.';
      this.speed = 0;
    }

    return this.getSnapshot();
  }

  private stepEvents(deltaGameMin: number): void {
    if (this.activeEvent) {
      this.activeEvent.remainingMin -= deltaGameMin;
      if (this.activeEvent.remainingMin <= 0) {
        if (this.activeEvent.phase === 'warning') {
          this.activeEvent = {
            ...this.activeEvent,
            phase: 'active',
            remainingMin: EVENT_ACTIVE_DURATION_MIN,
            totalMin: EVENT_ACTIVE_DURATION_MIN,
          };
        } else {
          this.activeEvent = null;
          this.nextEventCooldownMin = EVENT_COOLDOWN_MIN;
        }
      }
      return;
    }

    this.nextEventCooldownMin -= deltaGameMin;
    if (this.nextEventCooldownMin <= 0) {
      const idx = this.eventSeq % OSTRAVA_EVENT_TEMPLATES.length;
      const tpl = OSTRAVA_EVENT_TEMPLATES[idx];
      const targetStop =
        this.stops.find((s) => s.id === tpl.preferredStopId && s.built) ??
        this.stops.find((s) => s.id === tpl.fallbackStopId && s.built) ??
        this.stops.find((s) => s.built)!;

      this.eventSeq += 1;
      this.activeEvent = {
        id: `evt_${this.eventSeq}`,
        title: tpl.title,
        description: tpl.description,
        targetStopId: targetStop.id,
        demandMultiplier: tpl.demandMultiplier,
        bonusLabel: tpl.bonusLabel,
        phase: 'warning',
        remainingMin: EVENT_WARNING_DURATION_MIN,
        totalMin: EVENT_WARNING_DURATION_MIN,
      };
    }
  }

  private stepVehicle(
    veh: DispecerVehicle,
    capacity: number,
    speedUnitsPerMin: number,
    deltaGameMin: number
  ): void {
    if (!veh.lineId) return;
    const line = this.lines.find((l) => l.id === veh.lineId);
    if (!line || line.stopIds.length < 2) return;

    if (veh.dwellRemainingMin > 0) {
      veh.dwellRemainingMin = Math.max(0, veh.dwellRemainingMin - deltaGameMin);
      return;
    }

    const currIdx = Math.max(0, Math.min(line.stopIds.length - 1, veh.routeStopIndex));
    let nextIdx = currIdx + veh.direction;
    if (nextIdx >= line.stopIds.length || nextIdx < 0) {
      veh.direction = veh.direction === 1 ? -1 : 1;
      nextIdx = currIdx + veh.direction;
    }

    const fromStop = this.stops.find((s) => s.id === line.stopIds[currIdx]);
    const toStop = this.stops.find((s) => s.id === line.stopIds[nextIdx]);
    if (!fromStop || !toStop) return;

    const dx = toStop.x - fromStop.x;
    const dy = toStop.y - fromStop.y;
    const dist = Math.max(0.5, Math.hypot(dx, dy));
    veh.headingRad = Math.atan2(dy, dx);

    const speedFactor = computeLegSpeedFactor(veh.progressOnLeg);
    const progressStep = (speedUnitsPerMin * speedFactor * deltaGameMin) / dist;
    veh.progressOnLeg += progressStep;

    if (veh.progressOnLeg >= 1) {
      veh.progressOnLeg = 0;
      veh.routeStopIndex = nextIdx;
      veh.x = toStop.x;
      veh.y = toStop.y;

      // Alighting + boarding at arrived stop
      const alighting = Math.round(veh.passengersOnBoard * 0.48);
      veh.passengersOnBoard = Math.max(0, veh.passengersOnBoard - alighting);

      const freeSeats = Math.max(0, capacity - veh.passengersOnBoard);
      const boardingFactor = toStop.upgraded ? STOP_UPGRADE_BOARDING_FACTOR : 1.0;
      const availableWaiting = Math.floor(toStop.waiting);
      const boarded = Math.min(freeSeats, availableWaiting);
      if (boarded > 0) {
        toStop.waiting = Math.max(0, toStop.waiting - boarded);
        veh.passengersOnBoard += boarded;
        veh.totalPassengersCarried += boarded;

        const revenue = boarded * FARE_PER_PASSENGER_CZK;
        this.budgetCzk += revenue;
        this.stats.totalRevenueCzk += revenue;
        this.stats.todayRevenueCzk += revenue;
        this.stats.totalPassengersCarried += boarded;
        this.stats.todayPassengersCarried += boarded;
        this.reputation = Math.min(5.0, this.reputation + boarded * 0.0005);
      }

      veh.dwellRemainingMin = BASE_DWELL_GAME_MIN / boardingFactor;
    } else {
      veh.x = fromStop.x + dx * veh.progressOnLeg;
      veh.y = fromStop.y + dy * veh.progressOnLeg;
    }
  }

  getSnapshot(): DispecerSnapshot {
    return {
      budgetCzk: Math.round(this.budgetCzk),
      reputation: Math.round(this.reputation * 100) / 100,
      day: this.day,
      timeMinutes: this.timeMinutes,
      formattedTime: formatDispecerTime(this.timeMinutes),
      speed: this.speed,
      rushHour: getRushHourKind(this.timeMinutes),
      depot: { ...this.depot },
      stops: this.stops.map((s) => ({
        ...s,
        waiting: Math.round(s.waiting),
      })),
      tracks: this.tracks.map((t) => ({ ...t })),
      vehicles: this.vehicles.map((v) => ({ ...v })),
      lines: this.lines.map((l) => ({ ...l, stopIds: [...l.stopIds] })),
      activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
      stats: { ...this.stats },
      gameOver: this.gameOver,
      gameOverReason: this.gameOverReason,
    };
  }

  creditTakeoverEarnings(
    amountCzk: number,
    passengersServiced = 0,
    vehicleId?: string
  ): ActionResult {
    const credited = Math.max(0, Math.round(Number.isFinite(amountCzk) ? amountCzk : 0));
    const pax = Math.max(0, Math.round(Number.isFinite(passengersServiced) ? passengersServiced : 0));

    this.budgetCzk += credited;
    this.stats.totalRevenueCzk += credited;
    this.stats.todayRevenueCzk += credited;

    if (pax > 0) {
      this.stats.totalPassengersCarried += pax;
      this.stats.todayPassengersCarried += pax;
      if (vehicleId) {
        const veh = this.vehicles.find((v) => v.id === vehicleId);
        if (veh) {
          veh.totalPassengersCarried += pax;
        }
      }
    }

    if (credited > 0) {
      this.reputation = Math.min(5.0, this.reputation + Math.min(0.15, credited / 50_000));
    }

    return {
      ok: true,
      message: `Jízda dokončena: +${formatCzkAmount(credited)} připsáno do rozpočtu DPO`,
    };
  }

  exportState(): DispecerSavedState {
    return {
      budgetCzk: Math.round(this.budgetCzk),
      reputation: Math.round(this.reputation * 1000) / 1000,
      day: this.day,
      timeMinutes: this.timeMinutes,
      speed: this.speed,
      depot: { ...this.depot },
      builtStopIds: this.stops.filter((s) => s.built).map((s) => s.id),
      upgradedStopIds: this.stops.filter((s) => s.upgraded).map((s) => s.id),
      builtTrackIds: this.tracks.filter((t) => t.built).map((t) => t.id),
      vehicles: this.vehicles.map((v) => ({ ...v })),
      lines: this.lines.map((l) => ({ ...l, stopIds: [...l.stopIds] })),
      stats: { ...this.stats },
      vehicleSeq: this.vehicleSeq,
      lineSeq: this.lineSeq,
      eventSeq: this.eventSeq,
      nextEventCooldownMin: this.nextEventCooldownMin,
      activeEvent: this.activeEvent ? { ...this.activeEvent } : null,
      gameOver: this.gameOver,
      gameOverReason: this.gameOverReason,
    };
  }

  importState(saved: DispecerSavedState): boolean {
    if (!saved || typeof saved !== 'object') {
      return false;
    }

    const baseStops = createInitialOstravaStops();
    const baseTracks = createInitialOstravaTracks();
    const builtStopSet = new Set(saved.builtStopIds ?? []);
    const upgradedStopSet = new Set(saved.upgradedStopIds ?? []);
    const builtTrackSet = new Set(saved.builtTrackIds ?? []);

    for (const stop of baseStops) {
      if (upgradedStopSet.has(stop.id)) {
        stop.built = true;
        stop.upgraded = true;
        stop.capacity = BASE_STOP_CAPACITY + STOP_UPGRADE_CAPACITY_BONUS;
      } else if (builtStopSet.has(stop.id)) {
        stop.built = true;
      }
    }

    for (const track of baseTracks) {
      if (builtTrackSet.has(track.id)) {
        track.built = true;
      }
    }

    const validStopIds = new Set(baseStops.map((s) => s.id));
    const restoredLines: DispecerLine[] = [];
    for (const line of saved.lines ?? []) {
      const filteredStops = (line.stopIds ?? []).filter((id) => validStopIds.has(id));
      if (filteredStops.length >= 2) {
        restoredLines.push({
          id: line.id,
          name: line.name,
          numberLabel: line.numberLabel,
          color: line.color,
          stopIds: filteredStops,
        });
      }
    }
    if (restoredLines.length === 0) {
      restoredLines.push({
        id: 'line_1',
        name: 'Linka 1 • Hlavní nádraží – Karolina',
        numberLabel: '1',
        color: '#2dd4bf',
        stopIds: ['hlavni_nadrazi', 'stodolni', 'namesti_republiky', 'karolina'],
      });
    }

    const validLineIds = new Set(restoredLines.map((l) => l.id));
    const restoredVehicles: DispecerVehicle[] = [];
    let maxVehicleNum = 0;
    for (const veh of saved.vehicles ?? []) {
      if (!TRAM_CATALOG[veh.modelId]) continue;
      const lineId = veh.lineId && validLineIds.has(veh.lineId) ? veh.lineId : null;
      const matchNum = /^veh_(\d+)$/.exec(veh.id);
      if (matchNum) {
        maxVehicleNum = Math.max(maxVehicleNum, Number(matchNum[1]));
      }
      restoredVehicles.push({
        ...veh,
        lineId,
      });
    }

    const validSpeeds: readonly GameSpeed[] = [0, 1, 2, 5];
    const safeSpeed: GameSpeed = validSpeeds.includes(saved.speed) ? saved.speed : 1;
    const safeLevel = Math.max(1, Math.min(2, Math.round(saved.depot?.level || 1)));
    const minCap =
      safeLevel >= 2 ? DEPOT_BASE_CAPACITY + DEPOT_LEVEL2_CAPACITY_BONUS : DEPOT_BASE_CAPACITY;

    this.stops = baseStops;
    this.tracks = baseTracks;
    this.lines = restoredLines;
    this.vehicles = restoredVehicles;
    this.budgetCzk = Number.isFinite(saved.budgetCzk)
      ? Math.max(0, Math.round(saved.budgetCzk))
      : STARTING_BUDGET_CZK;
    this.reputation = Number.isFinite(saved.reputation)
      ? Math.max(0, Math.min(5, saved.reputation))
      : STARTING_REPUTATION;
    this.day = Number.isFinite(saved.day) ? Math.max(1, Math.floor(saved.day)) : 1;
    this.timeMinutes = Number.isFinite(saved.timeMinutes)
      ? Math.max(0, Math.min(1439.999, saved.timeMinutes))
      : STARTING_TIME_MINUTES;
    this.speed = safeSpeed;
    this.depot = {
      name: saved.depot?.name || 'Vozovna Křivá',
      level: safeLevel,
      capacity: Math.max(minCap, Math.round(saved.depot?.capacity || minCap)),
    };
    this.stats = {
      totalRevenueCzk: Math.max(0, saved.stats?.totalRevenueCzk ?? 0),
      totalExpensesCzk: Math.max(0, saved.stats?.totalExpensesCzk ?? 0),
      totalPassengersCarried: Math.max(0, saved.stats?.totalPassengersCarried ?? 0),
      todayRevenueCzk: Math.max(0, saved.stats?.todayRevenueCzk ?? 0),
      todayExpensesCzk: Math.max(0, saved.stats?.todayExpensesCzk ?? 0),
      todayPassengersCarried: Math.max(0, saved.stats?.todayPassengersCarried ?? 0),
      overflowCount: Math.max(0, saved.stats?.overflowCount ?? 0),
    };
    this.vehicleSeq = Math.max(maxVehicleNum, Math.floor(saved.vehicleSeq || 0));
    this.lineSeq = Math.max(restoredLines.length, Math.floor(saved.lineSeq || 1));
    this.eventSeq = Math.max(0, Math.floor(saved.eventSeq || 0));
    this.nextEventCooldownMin = Number.isFinite(saved.nextEventCooldownMin)
      ? Math.max(1, saved.nextEventCooldownMin)
      : 45;
    this.activeEvent = saved.activeEvent ? { ...saved.activeEvent } : null;
    this.gameOver = Boolean(saved.gameOver);
    this.gameOverReason = saved.gameOver ? (saved.gameOverReason ?? null) : null;

    return true;
  }
}
