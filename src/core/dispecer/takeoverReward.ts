export const TAKEOVER_ON_TIME_STOP_REWARD_CZK = 1_500;
export const TAKEOVER_DELAYED_STOP_REWARD_CZK = 600;
export const TAKEOVER_PASSENGER_BONUS_CZK = 50;
export const TAKEOVER_DISTANCE_STEP_METERS = 50;
export const TAKEOVER_DISTANCE_STEP_REWARD_CZK = 100;
export const TAKEOVER_VIOLATION_PENALTY_CZK = 500;

export interface TakeoverRewardInput {
  readonly onTimeStopsServiced: number;
  readonly delayedStopsServiced: number;
  readonly passengersServiced: number;
  readonly violationsCount: number;
  readonly distanceDrivenMeters?: number;
}

export interface TakeoverRewardBreakdown {
  readonly onTimeBonusCzk: number;
  readonly delayedStopBonusCzk: number;
  readonly passengerBonusCzk: number;
  readonly distanceBonusCzk: number;
  readonly violationPenaltyCzk: number;
  readonly totalCzk: number;
}

function clampNonNegativeCount(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.floor(value);
}

/**
 * Computes the deterministic CZK reward earned during a 3D Dispečer takeover run.
 */
export function calculateTakeoverRewardCzk(input: TakeoverRewardInput): TakeoverRewardBreakdown {
  const onTimeStops = clampNonNegativeCount(input.onTimeStopsServiced);
  const delayedStops = clampNonNegativeCount(input.delayedStopsServiced);
  const passengers = clampNonNegativeCount(input.passengersServiced);
  const violations = clampNonNegativeCount(input.violationsCount);
  const distanceMeters =
    typeof input.distanceDrivenMeters === 'number' &&
    Number.isFinite(input.distanceDrivenMeters) &&
    input.distanceDrivenMeters > 0
      ? input.distanceDrivenMeters
      : 0;

  const onTimeBonusCzk = onTimeStops * TAKEOVER_ON_TIME_STOP_REWARD_CZK;
  const delayedStopBonusCzk = delayedStops * TAKEOVER_DELAYED_STOP_REWARD_CZK;
  const passengerBonusCzk = passengers * TAKEOVER_PASSENGER_BONUS_CZK;
  const distanceBonusCzk =
    Math.floor(distanceMeters / TAKEOVER_DISTANCE_STEP_METERS) * TAKEOVER_DISTANCE_STEP_REWARD_CZK;
  const violationPenaltyCzk = violations * TAKEOVER_VIOLATION_PENALTY_CZK;

  const totalCzk = Math.max(
    0,
    onTimeBonusCzk + delayedStopBonusCzk + passengerBonusCzk + distanceBonusCzk - violationPenaltyCzk
  );

  return {
    onTimeBonusCzk,
    delayedStopBonusCzk,
    passengerBonusCzk,
    distanceBonusCzk,
    violationPenaltyCzk,
    totalCzk,
  };
}

/**
 * Formats integer CZK amount with regular space thousands separators (e.g. `1 500 Kč`).
 */
export function formatCzkAmount(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} Kč`;
}
