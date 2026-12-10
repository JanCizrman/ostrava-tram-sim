import { describe, expect, it } from 'vitest';
import {
  BASE_STOP_CAPACITY,
  DEPOT_UPGRADE_COST_CZK,
  DispecerEngine,
  STARTING_BUDGET_CZK,
  STARTING_REPUTATION,
  STOP_BUILD_COST_CZK,
  STOP_UPGRADE_CAPACITY_BONUS,
  STOP_UPGRADE_COST_CZK,
  TRACK_BUILD_COST_CZK,
  TRAM_CATALOG,
  computeZoneDemandRatePerMin,
  getRushHourKind,
} from '../src/core/index.ts';

describe('Dispecer DPO (Ostrava Tycoon) simulation engine', () => {
  it('initializes with 10M CZK, reputation 4.5, 05:00 time, depot level 1, and 2x T3 Solo', () => {
    const engine = new DispecerEngine();
    const snap = engine.getSnapshot();

    expect(snap.budgetCzk).toBe(STARTING_BUDGET_CZK);
    expect(snap.reputation).toBe(STARTING_REPUTATION);
    expect(snap.formattedTime).toBe('05:00');
    expect(snap.depot.level).toBe(1);
    expect(snap.depot.capacity).toBe(5);
    expect(snap.vehicles.length).toBe(2);
    expect(snap.vehicles.every((v) => v.modelId === 't3_solo')).toBe(true);
    expect(snap.lines.length).toBe(1);
    expect(snap.lines[0].stopIds).toEqual([
      'hlavni_nadrazi',
      'stodolni',
      'namesti_republiky',
      'karolina',
    ]);
  });

  it('deducts budget on tram purchase and unlocks Stadler nOVA only after Depot Level 2 upgrade', () => {
    const engine = new DispecerEngine();

    // Stadler locked at depot level 1
    const lockedRes = engine.buyTram('stadler_nova', 'line_1');
    expect(lockedRes.ok).toBe(false);
    expect(engine.getSnapshot().vehicles.length).toBe(2);

    // Upgrade depot (10M - 4M = 6M, capacity 5 -> 10, level 1 -> 2)
    const upgradeRes = engine.upgradeDepot();
    expect(upgradeRes.ok).toBe(true);
    let snap = engine.getSnapshot();
    expect(snap.depot.level).toBe(2);
    expect(snap.depot.capacity).toBe(10);
    expect(snap.budgetCzk).toBe(STARTING_BUDGET_CZK - DEPOT_UPGRADE_COST_CZK);

    // Now Stadler Tango NF2 (5M CZK) can be purchased (6M - 5M = 1M)
    const stadlerRes = engine.buyTram('stadler_nova', 'line_1');
    expect(stadlerRes.ok).toBe(true);
    snap = engine.getSnapshot();
    expect(snap.vehicles.length).toBe(3);
    expect(snap.vehicles[2].modelId).toBe('stadler_nova');
    expect(snap.budgetCzk).toBe(
      STARTING_BUDGET_CZK - DEPOT_UPGRADE_COST_CZK - TRAM_CATALOG.stadler_nova.priceCzk
    );
  });

  it('supports building tracks, building stops, upgrading stops, and creating/updating lines', () => {
    const engine = new DispecerEngine();

    // Cannot build Dolní Vítkovice stop before track reaches it
    expect(engine.buildStop('dolni_vitkovice').ok).toBe(false);

    const trackRes = engine.buildTrack('seg_karolina_dov');
    expect(trackRes.ok).toBe(true);
    expect(engine.getSnapshot().budgetCzk).toBe(STARTING_BUDGET_CZK - TRACK_BUILD_COST_CZK);

    const stopRes = engine.buildStop('dolni_vitkovice');
    expect(stopRes.ok).toBe(true);
    expect(engine.getSnapshot().budgetCzk).toBe(
      STARTING_BUDGET_CZK - TRACK_BUILD_COST_CZK - STOP_BUILD_COST_CZK
    );

    const upgStopRes = engine.upgradeStop('karolina');
    expect(upgStopRes.ok).toBe(true);
    const karolina = engine.getSnapshot().stops.find((s) => s.id === 'karolina')!;
    expect(karolina.upgraded).toBe(true);
    expect(karolina.capacity).toBe(BASE_STOP_CAPACITY + STOP_UPGRADE_CAPACITY_BONUS);
    expect(engine.getSnapshot().budgetCzk).toBe(
      STARTING_BUDGET_CZK - TRACK_BUILD_COST_CZK - STOP_BUILD_COST_CZK - STOP_UPGRADE_COST_CZK
    );

    const lineRes = engine.createLine('4', 'Linka 4 • Karolina – DOV', '#38bdf8', [
      'karolina',
      'dolni_vitkovice',
    ]);
    expect(lineRes.ok).toBe(true);
    expect(engine.getSnapshot().lines.length).toBe(2);
  });

  it('models morning & afternoon rush hours, Ostrava event surge, fare revenue, and overflow game over', () => {
    expect(getRushHourKind(7 * 60)).toBe('morning');
    expect(getRushHourKind(16 * 60 + 30)).toBe('afternoon');
    expect(getRushHourKind(11 * 60)).toBe('none');

    const housingNormal = computeZoneDemandRatePerMin('housing', 'none');
    const housingMorning = computeZoneDemandRatePerMin('housing', 'morning');
    const centerAfternoon = computeZoneDemandRatePerMin('center', 'afternoon');
    expect(housingMorning).toBeGreaterThan(housingNormal * 2);
    expect(centerAfternoon).toBeGreaterThan(computeZoneDemandRatePerMin('center', 'none') * 2);

    const engine = new DispecerEngine();
    engine.setSpeed(5);

    // Trigger Ostrava event (falls back to built Karolina if Ostravar Aréna not built yet)
    const evt = engine.triggerEventForTest('hockey_arena');
    expect(evt.phase).toBe('active');
    const karolinaBefore = engine.getSnapshot().stops.find((s) => s.id === 'karolina')!.waiting;
    expect(karolinaBefore).toBeGreaterThan(25);

    // Step simulation so trams serve stops and earn fare revenue
    for (let i = 0; i < 60; i++) {
      engine.step(0.2);
    }
    const midSnap = engine.getSnapshot();
    expect(midSnap.stats.totalPassengersCarried).toBeGreaterThan(0);
    expect(midSnap.stats.totalRevenueCzk).toBeGreaterThan(0);

    // Unassign all trams and trigger surges repeatedly so stops overflow -> reputation drops below 1.0 -> Game Over
    for (const v of midSnap.vehicles) {
      engine.assignVehicleToLine(v.id, null);
    }
    for (let i = 0; i < 160; i++) {
      if (i % 15 === 0) {
        engine.triggerEventForTest('shopping_karolina');
      }
      engine.step(0.25);
      if (engine.getSnapshot().gameOver) break;
    }
    const endSnap = engine.getSnapshot();
    expect(endSnap.gameOver).toBe(true);
    expect(endSnap.reputation).toBeLessThan(1.0);
  });
});
