import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TRAM_CONFIG,
  TRAM_DRIVE_PROFILES,
  computeCruiseControllerTarget,
  computeDriverReport,
  createDefaultSaveData,
  gradeFromScore,
  isNewLineRecord,
  parseSaveData,
  serializeSaveData,
  stepTramSpeed,
} from '../src/core/index.ts';

describe('Phase 4 — Tram selector profiles, cruise control, and Driver Report Card', () => {
  it('configures distinct T3, VarioLF, and Stadler profiles with cruise & boarding differences', () => {
    expect(TRAM_DRIVE_PROFILES.t3_solo.hasCruiseControl).toBe(false);
    expect(TRAM_DRIVE_PROFILES.t3_solo.cabStyle).toBe('retro');
    expect(TRAM_DRIVE_PROFILES.t3_solo.boardingDurationMultiplier).toBeGreaterThan(1.2);
    expect(TRAM_DRIVE_PROFILES.t3_solo.audioPitchMultiplier).toBeLessThan(0.8);

    expect(TRAM_DRIVE_PROFILES.vario_lf.hasCruiseControl).toBe(true);
    expect(TRAM_DRIVE_PROFILES.vario_lf.cabStyle).toBe('modern');

    expect(TRAM_DRIVE_PROFILES.stadler_nova.hasCruiseControl).toBe(true);
    expect(TRAM_DRIVE_PROFILES.stadler_nova.cabStyle).toBe('digital');
    expect(TRAM_DRIVE_PROFILES.stadler_nova.boardingDurationMultiplier).toBeLessThan(0.9);
  });

  it('holds target cruise speed smoothly and disengages immediately on braking', () => {
    expect(computeCruiseControllerTarget(5, 13.8)).toBeGreaterThan(0.4);
    expect(computeCruiseControllerTarget(14.5, 13.8)).toBe(0);

    let speed = 5.0;
    let ctrl = 0;
    let accel = 0;
    let comfort = 100;
    const targetMs = 40 / 3.6;

    for (let i = 0; i < 80; i++) {
      const next = stepTramSpeed(
        speed,
        {
          accelerate: false,
          brakeOrReverse: false,
          emergencyBrake: false,
          cruiseControlTargetMs: targetMs,
          speedLimitKmh: 50,
        },
        0.1,
        DEFAULT_TRAM_CONFIG,
        ctrl,
        accel,
        comfort
      );
      speed = next.speed;
      ctrl = next.controller;
      accel = next.acceleration;
      comfort = next.comfort;
      expect(next.cruiseActive).toBe(true);
    }

    expect(speed * 3.6).toBeGreaterThan(38);
    expect(speed * 3.6).toBeLessThan(41.5);

    // Braking overrides & disengages cruise
    const braked = stepTramSpeed(
      speed,
      {
        accelerate: false,
        brakeOrReverse: false,
        emergencyBrake: false,
        targetController: -0.5,
        cruiseControlTargetMs: targetMs,
        speedLimitKmh: 50,
      },
      0.1,
      DEFAULT_TRAM_CONFIG,
      ctrl,
      accel,
      comfort
    );
    expect(braked.cruiseActive).toBe(false);
    expect(braked.braking).toBe(true);
  });

  it('computes A-F driver grades, Dispecer payouts, and line record persistence', () => {
    expect(gradeFromScore(95)).toBe('A');
    expect(gradeFromScore(85)).toBe('B');
    expect(gradeFromScore(72)).toBe('C');
    expect(gradeFromScore(60)).toBe('D');
    expect(gradeFromScore(48)).toBe('E');
    expect(gradeFromScore(30)).toBe('F');

    const aceReport = computeDriverReport({
      lineId: '2',
      lineLabel: 'Linka 2 • Výškovice',
      tramModelId: 'stadler_nova',
      tramDisplayName: 'Stadler Tango NF2 „nOVA“',
      stopsServiced: 6,
      onTimeStopsServiced: 6,
      delayedStopsServiced: 0,
      totalStopsInShift: 6,
      averageComfort: 96,
      slowZonesCompleted: 2,
      slowZoneViolations: 0,
      hazardsCleared: 2,
      hazardsHit: 0,
      passengersBoarded: 85,
      runnersBoarded: 3,
      redLightViolations: 0,
      collisionsCount: 0,
      derailmentsCount: 0,
      blinkerBonuses: 2,
      izsYieldBonuses: 1,
      izsViolations: 0,
      driverScore: 145,
      distanceDrivenMeters: 4200,
      elapsedShiftSec: 420,
    });
    expect(aceReport.grade).toBe('A');
    expect(aceReport.totalScore).toBeGreaterThanOrEqual(92);
    expect(aceReport.payoutCzk).toBeGreaterThan(5000);

    const poorReport = computeDriverReport({
      ...aceReport.metrics,
      onTimeStopsServiced: 1,
      delayedStopsServiced: 5,
      averageComfort: 40,
      slowZoneViolations: 2,
      redLightViolations: 2,
      collisionsCount: 1,
      hazardsCleared: 0,
    });
    expect(['E', 'F']).toContain(poorReport.grade);
    expect(poorReport.totalScore).toBeLessThan(55);

    expect(isNewLineRecord(undefined, aceReport)).toBe(true);
    expect(
      isNewLineRecord(
        {
          lineId: '2',
          bestGrade: 'B',
          bestScore: 84,
          tramModelId: 'vario_lf',
          updatedAtIso: new Date(0).toISOString(),
        },
        aceReport
      )
    ).toBe(true);

    // Save manager round-trip with lineRecords & selectedTramModel
    const base = createDefaultSaveData();
    const saveWithRecord = {
      ...base,
      lineRecords: {
        '2': {
          lineId: '2',
          bestGrade: aceReport.grade,
          bestScore: aceReport.totalScore,
          tramModelId: aceReport.tramModelId,
          updatedAtIso: new Date().toISOString(),
        },
      },
      settings: {
        ...base.settings,
        selectedTramModel: 'vario_lf' as const,
        realismMode: 'simulation' as const,
        dynamicTimeOfDay: true,
      },
    };
    const parsed = parseSaveData(serializeSaveData(saveWithRecord));
    expect(parsed?.settings.selectedTramModel).toBe('vario_lf');
    expect(parsed?.settings.realismMode).toBe('simulation');
    expect(parsed?.settings.dynamicTimeOfDay).toBe(true);
    expect(parsed?.lineRecords?.['2']?.bestGrade).toBe('A');
  });
});
