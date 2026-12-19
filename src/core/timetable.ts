import type { StopPoint, Vec2 } from './trackGraph.ts';
import type { RouteStopDistance } from './trackNetwork.ts';

export const STOP_ZONE_RADIUS_METERS = 24;
export const DEFAULT_BOARDING_DURATION_SEC = 6.0;
export const DOOR_CLOSING_DURATION_SEC = 1.1;
export const COMMERCIAL_SPEED_MS = 7.5; // 27 km/h schedule average

export type DoorPhase = 'closed' | 'open' | 'closing';

export type StopCyclePhase =
  | 'driving'
  | 'in_zone_ready'
  | 'boarding'
  | 'ready_to_close'
  | 'closing';

export interface ScheduledStop {
  readonly stopId: number;
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly targetArrivalSec: number;
}

export interface RouteScheduleRow {
  readonly stopName: string;
  readonly targetArrivalSec: number;
  readonly status: 'serviced' | 'current' | 'upcoming';
}

export interface DoorToggleResult {
  readonly ok: boolean;
  readonly event:
    | 'opened'
    | 'closing_started'
    | 'blocked_moving'
    | 'blocked_boarding'
    | 'blocked_already_closing';
  readonly message: string;
}

export interface TimetableSnapshot {
  readonly lineLabel: string;
  readonly elapsedShiftSec: number;
  readonly doorPhase: DoorPhase;
  readonly doorsOpen: boolean;
  readonly stopCyclePhase: StopCyclePhase;
  readonly boardingRemainingSec: number;
  readonly boardingTotalSec: number;
  readonly activeStopId: number | null;
  readonly activeStopName: string | null;
  readonly nextScheduledStopName: string | null;
  readonly nextScheduledStopDistanceMeters: number | null;
  readonly scheduleDeviationSec: number;
  readonly formattedDeviation: string;
  readonly passengerCount: number;
  readonly driverScore: number;
  readonly stopsServiced: number;
  readonly onTimeStopsServiced: number;
  readonly delayedStopsServiced: number;
  readonly totalPassengersServiced: number;
  readonly violationsCount: number;
  readonly lastViolationText: string | null;
  readonly stopCycleMessage: string;
}

export type ScheduleStatusKind = 'ahead' | 'on_time' | 'minor_delay' | 'major_delay';

export interface ScheduleStatusClassification {
  readonly kind: ScheduleStatusKind;
  readonly label: string;
  readonly displayText: string;
  readonly color: string;
}

/**
 * Formats signed timetable deviation in seconds as `-0:05`, `0:00`, or `+0:12`.
 */
export function formatScheduleDeviation(deviationSec: number): string {
  const rounded = Math.round(deviationSec);
  if (rounded === 0) {
    return '0:00';
  }
  const sign = rounded < 0 ? '-' : '+';
  const abs = Math.abs(rounded);
  const mins = Math.floor(abs / 60);
  const secs = abs % 60;
  return `${sign}${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Classifies signed timetable deviation into intuitive DPO status thresholds:
 * - below -5s: 'ahead' (cyan)
 * - -5s .. +15s: 'on_time' (green)
 * - +16s .. +45s: 'minor_delay' (orange)
 * - above +45s: 'major_delay' (red)
 */
export function classifyScheduleDeviation(deviationSec: number): ScheduleStatusClassification {
  const rounded = Math.round(deviationSec);
  const formatted = formatScheduleDeviation(rounded);
  if (rounded < -5) {
    return {
      kind: 'ahead',
      label: 'Předstih',
      displayText: `Předstih ${formatted}`,
      color: '#38bdf8',
    };
  }
  if (rounded <= 15) {
    return {
      kind: 'on_time',
      label: 'Na čas',
      displayText: rounded === 0 ? 'Na čas' : `Na čas ${formatted}`,
      color: '#4ade80',
    };
  }
  if (rounded <= 45) {
    return {
      kind: 'minor_delay',
      label: 'Zpoždění',
      displayText: `Zpoždění ${formatted}`,
      color: '#fb923c',
    };
  }
  return {
    kind: 'major_delay',
    label: 'Zpoždění',
    displayText: `Zpoždění ${formatted}`,
    color: '#f87171',
  };
}

export class ShiftTimetable {
  lineLabel: string;
  private boardingDurationSec: number;

  private elapsedShiftSec = 0;
  private doorPhase: DoorPhase = 'closed';
  private boardingRemainingSec = 0;
  private boardingTotalSec = DEFAULT_BOARDING_DURATION_SEC;
  private doorClosingRemainingSec = 0;
  private passengerCount: number;
  private driverScore = 100;
  private stopsServiced = 0;
  private onTimeStopsServiced = 0;
  private delayedStopsServiced = 0;
  private totalPassengersServiced = 0;
  private violationsCount = 0;
  private lastViolationText: string | null = null;
  private lastViolationTimeSec = -Infinity;
  private delayAllowanceSec = 0;

  private lastScheduleDeviationSec = 0;
  private scheduledStops: ScheduledStop[] = [];
  private readonly servicedStopNames = new Set<string>();
  private activeStop: { stopId: number; name: string; x: number; z: number } | null = null;
  private pendingBoardingStop: { stopId: number; name: string; arrivalDeviationSec: number } | null =
    null;
  private livePassengerAppliedForStop = false;
  private lastSnapshot: TimetableSnapshot | null = null;

  constructor(
    options: {
      lineLabel?: string;
      boardingDurationSec?: number;
      initialPassengers?: number;
    } = {}
  ) {
    this.lineLabel = options.lineLabel ?? 'Linka 2 • Centrum';
    this.boardingDurationSec = options.boardingDurationSec ?? DEFAULT_BOARDING_DURATION_SEC;
    this.boardingTotalSec = this.boardingDurationSec;
    this.passengerCount = options.initialPassengers ?? 28;
  }

  grantDelayAllowanceSec(sec: number): void {
    if (Number.isFinite(sec) && sec > 0) {
      this.delayAllowanceSec += sec;
    }
  }

  private applyDelayAllowance(rawDeviationSec: number): number {
    return rawDeviationSec > 0
      ? Math.max(0, rawDeviationSec - this.delayAllowanceSec)
      : rawDeviationSec;
  }

  setBoardingDurationMultiplier(multiplier: number): void {
    const clamped = Math.max(0.5, Math.min(2.0, multiplier));
    this.boardingDurationSec = DEFAULT_BOARDING_DURATION_SEC * clamped;
    this.boardingTotalSec = this.boardingDurationSec;
  }

  resetShift(
    lineLabel: string,
    orderedStops: readonly RouteStopDistance[],
    initialPassengers?: number
  ): void {
    this.lineLabel = lineLabel;
    this.elapsedShiftSec = 0;
    this.doorPhase = 'closed';
    this.boardingRemainingSec = 0;
    this.doorClosingRemainingSec = 0;
    if (initialPassengers !== undefined && Number.isFinite(initialPassengers)) {
      this.passengerCount = Math.max(0, Math.min(220, Math.round(initialPassengers)));
    }
    this.driverScore = 100;
    this.stopsServiced = 0;
    this.onTimeStopsServiced = 0;
    this.delayedStopsServiced = 0;
    this.totalPassengersServiced = 0;
    this.violationsCount = 0;
    this.lastViolationText = null;
    this.lastViolationTimeSec = -Infinity;
    this.delayAllowanceSec = 0;
    this.servicedStopNames.clear();
    this.activeStop = null;
    this.pendingBoardingStop = null;
    this.livePassengerAppliedForStop = false;
    this.lastScheduleDeviationSec = 0;
    this.lastSnapshot = null;
    this.scheduledStops = this.buildScheduleEntries(orderedStops, 0);
  }

  initializeSchedule(orderedStops: readonly RouteStopDistance[]): void {
    this.scheduledStops = this.buildScheduleEntries(orderedStops, 0);
  }

  applyLivePassengerDelta(delta: number): number {
    if (delta === 0) return this.passengerCount;
    this.passengerCount = Math.max(0, Math.min(180, this.passengerCount + delta));
    if (this.pendingBoardingStop) {
      this.livePassengerAppliedForStop = true;
    }
    return this.passengerCount;
  }

  recordBoardedPassengers(count: number): void {
    const added = Math.max(0, Math.round(Number.isFinite(count) ? count : 0));
    if (added > 0) {
      this.totalPassengersServiced += added;
    }
  }

  recordViolation(pointsPenalty: number, reason: string): void {
    this.driverScore = Math.max(0, this.driverScore - Math.max(0, pointsPenalty));
    this.violationsCount++;
    this.lastViolationText = reason;
    this.lastViolationTimeSec = this.elapsedShiftSec;
  }

  syncRouteStops(orderedStops: readonly RouteStopDistance[]): void {
    const existingByName = new Map<string, ScheduledStop>();
    for (const s of this.scheduledStops) {
      existingByName.set(s.name.trim().toLowerCase(), s);
    }

    const entries: ScheduledStop[] = [];
    let prevDist = 0;
    let prevTime = this.elapsedShiftSec;

    for (let i = 0; i < orderedStops.length; i++) {
      const item = orderedStops[i];
      const norm = item.stop.name.trim().toLowerCase();
      if (this.servicedStopNames.has(norm)) {
        continue;
      }
      const dist = Math.max(0, item.distanceMeters);
      const existing = existingByName.get(norm);
      let targetTime: number;
      if (existing) {
        targetTime = existing.targetArrivalSec;
      } else if (entries.length === 0 && dist <= STOP_ZONE_RADIUS_METERS) {
        targetTime = prevTime;
      } else {
        const delta = Math.max(0, dist - prevDist);
        const travelSec = Math.max(15, delta / COMMERCIAL_SPEED_MS);
        const dwellAllowance = entries.length === 0 ? 0 : 10;
        targetTime = prevTime + dwellAllowance + travelSec;
      }
      entries.push({
        stopId: item.stop.id,
        name: item.stop.name,
        x: item.stop.x,
        z: item.stop.z,
        targetArrivalSec: targetTime,
      });
      prevDist = dist;
      prevTime = targetTime;
    }

    this.scheduledStops = entries;
  }

  private buildScheduleEntries(
    orderedStops: readonly RouteStopDistance[],
    baseTimeSec: number
  ): ScheduledStop[] {
    const entries: ScheduledStop[] = [];
    let prevDist = 0;
    let prevTime = baseTimeSec;

    for (let i = 0; i < orderedStops.length; i++) {
      const item = orderedStops[i];
      const norm = item.stop.name.trim().toLowerCase();
      if (this.servicedStopNames.has(norm)) {
        continue;
      }
      const dist = Math.max(0, item.distanceMeters);
      let targetTime: number;
      if (entries.length === 0 && dist <= STOP_ZONE_RADIUS_METERS) {
        targetTime = baseTimeSec;
      } else {
        const delta = Math.max(0, dist - prevDist);
        const travelSec = Math.max(15, delta / COMMERCIAL_SPEED_MS);
        const dwellAllowance = entries.length === 0 ? 0 : 10;
        targetTime = prevTime + dwellAllowance + travelSec;
      }
      entries.push({
        stopId: item.stop.id,
        name: item.stop.name,
        x: item.stop.x,
        z: item.stop.z,
        targetArrivalSec: targetTime,
      });
      prevDist = dist;
      prevTime = targetTime;
    }

    return entries;
  }

  requestToggleDoors(speedMs: number): DoorToggleResult {
    if (this.doorPhase === 'closing') {
      return {
        ok: false,
        event: 'blocked_already_closing',
        message: 'Dveře se již zavírají…',
      };
    }

    if (this.doorPhase === 'open') {
      if (this.boardingRemainingSec > 0.05) {
        return {
          ok: false,
          event: 'blocked_boarding',
          message: `Probíhá nástup cestujících (zbývá ${Math.ceil(this.boardingRemainingSec)} s)`,
        };
      }
      this.doorPhase = 'closing';
      this.doorClosingRemainingSec = DOOR_CLOSING_DURATION_SEC;
      return {
        ok: true,
        event: 'closing_started',
        message: 'Výstraha dveří — zavírání…',
      };
    }

    // Currently closed
    if (Math.abs(speedMs) >= 0.35) {
      return {
        ok: false,
        event: 'blocked_moving',
        message: 'Zastavte tramvaj před otevřením dveří',
      };
    }

    this.doorPhase = 'open';
    if (this.activeStop) {
      const norm = this.activeStop.name.toLowerCase();
      if (!this.servicedStopNames.has(norm)) {
        const sched = this.scheduledStops.find((s) => s.name.toLowerCase() === norm);
        const rawArrivalDev = sched ? this.elapsedShiftSec - sched.targetArrivalSec : 0;
        const arrivalDev = this.applyDelayAllowance(rawArrivalDev);
        this.boardingRemainingSec = this.boardingDurationSec;
        this.boardingTotalSec = this.boardingDurationSec;
        this.pendingBoardingStop = {
          stopId: this.activeStop.stopId,
          name: this.activeStop.name,
          arrivalDeviationSec: arrivalDev,
        };
        this.livePassengerAppliedForStop = false;
        return {
          ok: true,
          event: 'opened',
          message: `Zastávka ${this.activeStop.name} — nástup a výstup`,
        };
      }
    }

    this.boardingRemainingSec = 0;
    return {
      ok: true,
      event: 'opened',
      message: 'Dveře otevřeny',
    };
  }

  step(
    dt: number,
    tramPos: Vec2,
    speedMs: number,
    orderedStops: readonly RouteStopDistance[],
    overspeed: boolean,
    comfort: number,
    doorKeyLabel = 'E',
    noPenalty = false
  ): TimetableSnapshot {
    const clampedDt = Math.max(0, Math.min(0.25, dt));
    this.elapsedShiftSec += clampedDt;

    if (this.scheduledStops.length === 0 && orderedStops.length > 0) {
      this.initializeSchedule(orderedStops);
    }

    // Clear serviced memory once tram departs > 55m from the stop
    for (const normName of Array.from(this.servicedStopNames)) {
      const match = orderedStops.find((s) => s.stop.name.toLowerCase() === normName);
      if (match && Math.hypot(match.stop.x - tramPos.x, match.stop.z - tramPos.z) > 55) {
        this.servicedStopNames.delete(normName);
      }
    }

    // Detect whether tram is currently inside a stop stopping zone
    let zoneMatch: StopPoint | null = null;
    let bestZoneDist = STOP_ZONE_RADIUS_METERS;
    for (const item of orderedStops) {
      const directDist = Math.hypot(item.stop.x - tramPos.x, item.stop.z - tramPos.z);
      if (
        (Math.abs(item.distanceMeters) <= STOP_ZONE_RADIUS_METERS ||
          directDist <= STOP_ZONE_RADIUS_METERS) &&
        directDist <= bestZoneDist
      ) {
        bestZoneDist = directDist;
        zoneMatch = item.stop;
      }
    }
    this.activeStop = zoneMatch
      ? { stopId: zoneMatch.id, name: zoneMatch.name, x: zoneMatch.x, z: zoneMatch.z }
      : null;

    // Advance boarding countdown
    if (this.doorPhase === 'open' && this.boardingRemainingSec > 0) {
      this.boardingRemainingSec = Math.max(0, this.boardingRemainingSec - clampedDt);
      if (this.boardingRemainingSec === 0 && this.pendingBoardingStop) {
        const completed = this.pendingBoardingStop;
        this.pendingBoardingStop = null;
        this.servicedStopNames.add(completed.name.toLowerCase());
        this.stopsServiced++;

        // Deterministic boarding/alighting passenger count update (unless live pedestrians already applied deltas)
        if (!this.livePassengerAppliedForStop) {
          const netDelta = (Math.abs(completed.stopId) % 15) - 4;
          this.passengerCount = Math.max(6, Math.min(145, this.passengerCount + netDelta));
          this.totalPassengersServiced += Math.max(6, (Math.abs(completed.stopId) % 10) + 6);
        }
        this.livePassengerAppliedForStop = false;

        // Punctuality + comfort score update
        const absDev = Math.abs(completed.arrivalDeviationSec);
        if (absDev <= 15) {
          this.onTimeStopsServiced++;
        } else {
          this.delayedStopsServiced++;
        }
        const rawPunctualityPts = absDev <= 10 ? 5 : absDev <= 30 ? 2 : -4;
        const rawComfortFactor = comfort >= 85 ? 2 : comfort >= 65 ? 0 : -4;
        const punctualityPts = noPenalty ? Math.max(0, rawPunctualityPts) : rawPunctualityPts;
        const comfortFactor = noPenalty ? Math.max(0, rawComfortFactor) : rawComfortFactor;
        this.driverScore = Math.max(
          0,
          Math.min(200, this.driverScore + punctualityPts + comfortFactor)
        );
      }
    }

    // Advance door closing warning
    if (this.doorPhase === 'closing') {
      this.doorClosingRemainingSec = Math.max(0, this.doorClosingRemainingSec - clampedDt);
      if (this.doorClosingRemainingSec === 0) {
        this.doorPhase = 'closed';
      }
    }

    // Mild continuous score decay during sustained overspeed
    if (overspeed && clampedDt > 0 && !noPenalty) {
      this.driverScore = Math.max(0, this.driverScore - 2.0 * clampedDt);
    }

    // Determine next unserviced scheduled stop & live schedule deviation
    const nextUnserviced = orderedStops.find(
      (item) => !this.servicedStopNames.has(item.stop.name.trim().toLowerCase())
    );
    const schedMatchItem =
      (nextUnserviced &&
      this.scheduledStops.some(
        (s) => s.name.trim().toLowerCase() === nextUnserviced.stop.name.trim().toLowerCase()
      )
        ? nextUnserviced
        : orderedStops.find(
            (item) =>
              !this.servicedStopNames.has(item.stop.name.trim().toLowerCase()) &&
              this.scheduledStops.some(
                (s) => s.name.trim().toLowerCase() === item.stop.name.trim().toLowerCase()
              )
          )) ?? undefined;
    const nextSched = schedMatchItem
      ? this.scheduledStops.find(
          (s) => s.name.trim().toLowerCase() === schedMatchItem.stop.name.trim().toLowerCase()
        )
      : undefined;

    let scheduleDeviationSec = this.lastScheduleDeviationSec;
    if (schedMatchItem && nextSched) {
      const dist = Math.max(0, schedMatchItem.distanceMeters);
      const predictedArrival =
        dist <= STOP_ZONE_RADIUS_METERS
          ? this.elapsedShiftSec
          : this.elapsedShiftSec + dist / COMMERCIAL_SPEED_MS;
      scheduleDeviationSec = Math.round(
        this.applyDelayAllowance(predictedArrival - nextSched.targetArrivalSec)
      );
      this.lastScheduleDeviationSec = scheduleDeviationSec;
    }

    let stopCyclePhase: StopCyclePhase = 'driving';
    let stopCycleMessage = nextUnserviced
      ? `Další zastávka: ${nextUnserviced.stop.name} (${Math.max(0, Math.round(nextUnserviced.distanceMeters))} m)`
      : 'Volná trať DPO Ostrava';

    if (this.doorPhase === 'closing') {
      stopCyclePhase = 'closing';
      stopCycleMessage = 'Výstraha dveří — zavírání…';
    } else if (this.doorPhase === 'open') {
      if (this.boardingRemainingSec > 0) {
        stopCyclePhase = 'boarding';
        stopCycleMessage = `Nástup cestujících: ${Math.ceil(this.boardingRemainingSec)} s`;
      } else {
        stopCyclePhase = 'ready_to_close';
        stopCycleMessage = `Nástup dokončen — zavřete dveře (${doorKeyLabel})`;
      }
    } else if (
      this.activeStop &&
      !this.servicedStopNames.has(this.activeStop.name.toLowerCase()) &&
      Math.abs(speedMs) < 0.35
    ) {
      stopCyclePhase = 'in_zone_ready';
      stopCycleMessage = `Ve stanici ${this.activeStop.name} — otevřete dveře (${doorKeyLabel})`;
    }

    const activeViolationText =
      this.lastViolationText && this.elapsedShiftSec - this.lastViolationTimeSec <= 8.0
        ? this.lastViolationText
        : null;

    const snapshot: TimetableSnapshot = {
      lineLabel: this.lineLabel,
      elapsedShiftSec: this.elapsedShiftSec,
      doorPhase: this.doorPhase,
      doorsOpen: this.doorPhase !== 'closed',
      stopCyclePhase,
      boardingRemainingSec: this.boardingRemainingSec,
      boardingTotalSec: this.boardingTotalSec,
      activeStopId: this.activeStop ? this.activeStop.stopId : null,
      activeStopName: this.activeStop ? this.activeStop.name : null,
      nextScheduledStopName: nextUnserviced ? nextUnserviced.stop.name : null,
      nextScheduledStopDistanceMeters: nextUnserviced
        ? Math.max(0, Math.round(nextUnserviced.distanceMeters))
        : null,
      scheduleDeviationSec,
      formattedDeviation: formatScheduleDeviation(scheduleDeviationSec),
      passengerCount: this.passengerCount,
      driverScore: Math.round(this.driverScore),
      stopsServiced: this.stopsServiced,
      onTimeStopsServiced: this.onTimeStopsServiced,
      delayedStopsServiced: this.delayedStopsServiced,
      totalPassengersServiced: this.totalPassengersServiced,
      violationsCount: this.violationsCount,
      lastViolationText: activeViolationText,
      stopCycleMessage,
    };
    this.lastSnapshot = snapshot;
    return snapshot;
  }

  getSnapshot(): TimetableSnapshot {
    if (this.lastSnapshot) {
      return {
        ...this.lastSnapshot,
        passengerCount: this.passengerCount,
        driverScore: Math.round(this.driverScore),
        stopsServiced: this.stopsServiced,
        onTimeStopsServiced: this.onTimeStopsServiced,
        delayedStopsServiced: this.delayedStopsServiced,
        totalPassengersServiced: this.totalPassengersServiced,
        violationsCount: this.violationsCount,
      };
    }
    return {
      lineLabel: this.lineLabel,
      elapsedShiftSec: this.elapsedShiftSec,
      doorPhase: this.doorPhase,
      doorsOpen: this.doorPhase !== 'closed',
      stopCyclePhase: 'driving',
      boardingRemainingSec: this.boardingRemainingSec,
      boardingTotalSec: this.boardingTotalSec,
      activeStopId: null,
      activeStopName: null,
      nextScheduledStopName: null,
      nextScheduledStopDistanceMeters: null,
      scheduleDeviationSec: this.lastScheduleDeviationSec,
      formattedDeviation: formatScheduleDeviation(this.lastScheduleDeviationSec),
      passengerCount: this.passengerCount,
      driverScore: Math.round(this.driverScore),
      stopsServiced: this.stopsServiced,
      onTimeStopsServiced: this.onTimeStopsServiced,
      delayedStopsServiced: this.delayedStopsServiced,
      totalPassengersServiced: this.totalPassengersServiced,
      violationsCount: this.violationsCount,
      lastViolationText: null,
      stopCycleMessage: 'Volná trať DPO Ostrava',
    };
  }

  getRouteScheduleRows(): RouteScheduleRow[] {
    const nextName = this.lastSnapshot?.nextScheduledStopName ?? this.activeStop?.name ?? null;
    const rows: RouteScheduleRow[] = [];
    const seen = new Set<string>();
    for (const s of this.scheduledStops) {
      if (seen.has(s.name)) continue;
      seen.add(s.name);
      if (this.servicedStopNames.has(s.name)) {
        rows.push({ stopName: s.name, targetArrivalSec: s.targetArrivalSec, status: 'serviced' });
      } else if (nextName && s.name === nextName) {
        rows.push({ stopName: s.name, targetArrivalSec: s.targetArrivalSec, status: 'current' });
      } else {
        rows.push({ stopName: s.name, targetArrivalSec: s.targetArrivalSec, status: 'upcoming' });
      }
    }
    return rows;
  }

  awardBonusPoints(points: number): void {
    if (!Number.isFinite(points) || points <= 0) return;
    this.driverScore = Math.max(0, this.driverScore + points);
  }
}
