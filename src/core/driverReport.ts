import { calculateTakeoverRewardCzk } from './dispecer/takeoverReward.ts';
import type { TramModelId } from './dispecer/types.ts';

export type DriverReportGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface ShiftMetrics {
  readonly lineId: string;
  readonly lineLabel: string;
  readonly tramModelId: TramModelId;
  readonly tramDisplayName: string;
  readonly stopsServiced: number;
  readonly onTimeStopsServiced: number;
  readonly delayedStopsServiced: number;
  readonly totalStopsInShift: number;
  readonly averageComfort: number;
  readonly slowZonesCompleted: number;
  readonly slowZoneViolations: number;
  readonly hazardsCleared: number;
  readonly hazardsHit: number;
  readonly passengersBoarded: number;
  readonly runnersBoarded: number;
  readonly redLightViolations: number;
  readonly collisionsCount: number;
  readonly derailmentsCount: number;
  readonly blinkerBonuses: number;
  readonly izsYieldBonuses: number;
  readonly izsViolations: number;
  readonly driverScore: number;
  readonly distanceDrivenMeters: number;
  readonly elapsedShiftSec: number;
  readonly cheatedThisShift?: boolean;
}

export interface DriverReportCard {
  readonly lineId: string;
  readonly lineLabel: string;
  readonly tramModelId: TramModelId;
  readonly tramDisplayName: string;
  readonly grade: DriverReportGrade;
  readonly totalScore: number;
  readonly punctualityScore: number;
  readonly comfortScore: number;
  readonly slowZoneScore: number;
  readonly safetyScore: number;
  readonly payoutCzk: number;
  readonly cheatedThisShift?: boolean;
  readonly metrics: ShiftMetrics;
}

export interface SavedLineRecord {
  readonly lineId: string;
  readonly bestGrade: DriverReportGrade;
  readonly bestScore: number;
  readonly tramModelId: TramModelId;
  readonly updatedAtIso: string;
}

export function gradeFromScore(score: number): DriverReportGrade {
  if (score >= 92) return 'A';
  if (score >= 82) return 'B';
  if (score >= 70) return 'C';
  if (score >= 58) return 'D';
  if (score >= 45) return 'E';
  return 'F';
}

const GRADE_PAYOUT_MULT: Record<DriverReportGrade, number> = {
  A: 1.35,
  B: 1.18,
  C: 1.0,
  D: 0.82,
  E: 0.65,
  F: 0.45,
};

export function computeDriverReport(metrics: ShiftMetrics): DriverReportCard {
  const serviced = Math.max(0, metrics.stopsServiced);
  const punctualityScore =
    serviced > 0
      ? Math.round((metrics.onTimeStopsServiced / serviced) * 100)
      : 100;

  const comfortScore = Math.max(0, Math.min(100, Math.round(metrics.averageComfort)));

  const slowZonePenalty = metrics.slowZoneViolations * 25;
  const slowZoneScore = Math.max(0, Math.min(100, 100 - slowZonePenalty));

  const safetyPenalties =
    metrics.redLightViolations * 16 +
    metrics.collisionsCount * 35 +
    metrics.derailmentsCount * 40 +
    metrics.hazardsHit * 20 +
    metrics.izsViolations * 15;
  const safetyBonuses =
    metrics.hazardsCleared * 6 +
    metrics.blinkerBonuses * 4 +
    metrics.izsYieldBonuses * 6 +
    metrics.runnersBoarded * 3;
  const safetyScore = Math.max(0, Math.min(100, 92 - safetyPenalties + safetyBonuses));

  const totalScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        punctualityScore * 0.30 +
          comfortScore * 0.25 +
          slowZoneScore * 0.15 +
          safetyScore * 0.30
      )
    )
  );
  const grade = gradeFromScore(totalScore);

  const baseReward = calculateTakeoverRewardCzk({
    onTimeStopsServiced: metrics.onTimeStopsServiced,
    delayedStopsServiced: metrics.delayedStopsServiced,
    passengersServiced: metrics.passengersBoarded,
    violationsCount: metrics.redLightViolations + metrics.collisionsCount + metrics.derailmentsCount,
    distanceDrivenMeters: metrics.distanceDrivenMeters,
  }).totalCzk;

  const cheatedThisShift = Boolean(metrics.cheatedThisShift);
  const payoutCzk = cheatedThisShift
    ? 0
    : Math.max(
        1500,
        Math.round(baseReward * GRADE_PAYOUT_MULT[grade] + metrics.hazardsCleared * 500)
      );

  return {
    lineId: metrics.lineId,
    lineLabel: metrics.lineLabel,
    tramModelId: metrics.tramModelId,
    tramDisplayName: metrics.tramDisplayName,
    grade,
    totalScore,
    punctualityScore,
    comfortScore,
    slowZoneScore,
    safetyScore,
    payoutCzk,
    cheatedThisShift,
    metrics,
  };
}

export function isNewLineRecord(
  existing: SavedLineRecord | null | undefined,
  report: DriverReportCard
): boolean {
  if (!existing) return true;
  return report.totalScore > existing.bestScore;
}
