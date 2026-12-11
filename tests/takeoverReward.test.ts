import { describe, expect, it } from 'vitest';
import {
  DispecerEngine,
  TRAM_MODEL_ORDER,
  calculateTakeoverRewardCzk,
  getTramDriveProfile,
  resolveDispecerLineTo3DLineId,
} from '../src/core/index.ts';

describe('Dispečer <-> 3D takeover rewards and vehicle profiles', () => {
  it('computes deterministic rewards for on-time stops, delayed stops, passengers, distance, and penalties', () => {
    const clean = calculateTakeoverRewardCzk({
      onTimeStopsServiced: 2,
      delayedStopsServiced: 1,
      passengersServiced: 14,
      violationsCount: 0,
      distanceDrivenMeters: 250,
    });

    // 2 * 1500 + 1 * 600 + 14 * 50 + floor(250/50) * 100 = 3000 + 600 + 700 + 500 = 4800
    expect(clean.onTimeBonusCzk).toBe(3_000);
    expect(clean.delayedStopBonusCzk).toBe(600);
    expect(clean.passengerBonusCzk).toBe(700);
    expect(clean.distanceBonusCzk).toBe(500);
    expect(clean.violationPenaltyCzk).toBe(0);
    expect(clean.totalCzk).toBe(4_800);

    // Violations clamp total at 0 (never negative) and NaN/negative inputs are clamped safely
    const penalized = calculateTakeoverRewardCzk({
      onTimeStopsServiced: -2,
      delayedStopsServiced: Number.NaN,
      passengersServiced: 2,
      violationsCount: 5,
      distanceDrivenMeters: -100,
    });
    expect(penalized.totalCzk).toBe(0);
  });

  it('credits takeover earnings and passengers into DispecerEngine budget and stats', () => {
    const engine = new DispecerEngine();
    const before = engine.getSnapshot();
    const targetVeh = before.vehicles[0];

    const res = engine.creditTakeoverEarnings(4_250, 12, targetVeh.id);
    expect(res.ok).toBe(true);
    expect(res.message).toContain('+4 250 Kč');
    expect(res.message).toContain('rozpočtu DPO');

    const after = engine.getSnapshot();
    expect(after.budgetCzk).toBe(before.budgetCzk + 4_250);
    expect(after.stats.totalRevenueCzk).toBe(before.stats.totalRevenueCzk + 4_250);
    expect(after.stats.todayRevenueCzk).toBe(before.stats.todayRevenueCzk + 4_250);
    expect(after.stats.totalPassengersCarried).toBe(before.stats.totalPassengersCarried + 12);
    const updatedVeh = after.vehicles.find((v) => v.id === targetVeh.id);
    expect(updatedVeh?.totalPassengersCarried).toBe(targetVeh.totalPassengersCarried + 12);
  });

  it('provides distinct driving physics & DPO livery profiles for all 4 tram models and maps Dispecer lines', () => {
    const profiles = TRAM_MODEL_ORDER.map((id) => getTramDriveProfile(id));
    expect(profiles.map((p) => p.displayName)).toEqual([
      'Tatra T3',
      'Tatra T3 + T3',
      'VarioLF',
      'Stadler Tango NF2',
    ]);

    const t3 = getTramDriveProfile('t3_solo');
    const vario = getTramDriveProfile('vario_lf');
    const nova = getTramDriveProfile('stadler_nova');
    expect(t3.physicsOverrides.maxForwardSpeed!).toBeLessThan(vario.physicsOverrides.maxForwardSpeed!);
    expect(vario.physicsOverrides.maxForwardSpeed!).toBeLessThan(nova.physicsOverrides.maxForwardSpeed!);
    expect(t3.livery.showAccentStripe).toBe(true);
    expect(nova.livery.showAccentStripe).toBe(false);

    expect(resolveDispecerLineTo3DLineId({ numberLabel: '2', stopIds: [] })).toBe('2');
    expect(resolveDispecerLineTo3DLineId({ numberLabel: '8', stopIds: [] })).toBe('8');
    expect(resolveDispecerLineTo3DLineId({ numberLabel: '99', stopIds: ['poruba_s', 'svinov'] })).toBe('8');
    expect(resolveDispecerLineTo3DLineId({ numberLabel: '99', stopIds: ['karolina', 'dolni_vitkovice'] })).toBe('2');
    expect(resolveDispecerLineTo3DLineId(null)).toBe('1');
  });
});
