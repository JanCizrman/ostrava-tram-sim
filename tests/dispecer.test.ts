import { describe, expect, it } from 'vitest';
import {
  BASE_DWELL_GAME_MIN,
  BASE_STOP_CAPACITY,
  DEPOT_UPGRADE_COST_CZK,
  DispecerEngine,
  GAME_MINUTES_PER_REAL_SEC,
  STARTING_BUDGET_CZK,
  STARTING_REPUTATION,
  STOP_BUILD_COST_CZK,
  STOP_UPGRADE_CAPACITY_BONUS,
  STOP_UPGRADE_COST_CZK,
  TRACK_BUILD_COST_CZK,
  TRAM_CATALOG,
  TRAM_MODEL_ORDER,
  computeLegSpeedFactor,
  computeZoneDemandRatePerMin,
  getRushHourKind,
} from '../src/core/index.ts';
import {
  SHOP_CARD_ASSETS,
  getShopCardImageHtml,
} from '../src/ui/dispecer/tramIllustrations.ts';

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

  it('scales game clock cleanly (1.5-2.0s per game minute at 1x, proportional 2x/5x, and pause)', () => {
    const realSecPerGameMin = 1 / GAME_MINUTES_PER_REAL_SEC;
    expect(realSecPerGameMin).toBeGreaterThanOrEqual(1.5);
    expect(realSecPerGameMin).toBeLessThanOrEqual(2.0);

    const e1 = new DispecerEngine();
    e1.setSpeed(1);
    for (let i = 0; i < 100; i++) e1.step(0.1); // 10 real sec

    const e2 = new DispecerEngine();
    e2.setSpeed(2);
    for (let i = 0; i < 100; i++) e2.step(0.1);

    const e5 = new DispecerEngine();
    e5.setSpeed(5);
    for (let i = 0; i < 100; i++) e5.step(0.1);

    const ePause = new DispecerEngine();
    ePause.setSpeed(0);
    for (let i = 0; i < 50; i++) ePause.step(0.1);

    const dt1 = e1.getSnapshot().timeMinutes - 300;
    const dt2 = e2.getSnapshot().timeMinutes - 300;
    const dt5 = e5.getSnapshot().timeMinutes - 300;

    expect(dt1).toBeCloseTo(10 * GAME_MINUTES_PER_REAL_SEC, 4);
    expect(dt2).toBeCloseTo(dt1 * 2, 4);
    expect(dt5).toBeCloseTo(dt1 * 5, 4);
    expect(ePause.getSnapshot().timeMinutes).toBe(300);
  });

  it('moves trams calmly between stops (6-10.5s per leg at 1x) with 2-3s dwell and smooth accel/decel', () => {
    expect(computeLegSpeedFactor(0)).toBeLessThan(0.5);
    expect(computeLegSpeedFactor(0.5)).toBe(1);
    expect(computeLegSpeedFactor(0.95)).toBeLessThan(0.5);

    const engine = new DispecerEngine();
    engine.setSpeed(1);

    // Wait initial spawn dwell (0.4 min -> ~0.7s), then measure travel from hlavni_nadrazi -> stodolni
    let travelStartSec: number | null = null;
    let arrivalSec: number | null = null;
    let departureAfterDwellSec: number | null = null;

    for (let stepIdx = 1; stepIdx <= 200; stepIdx++) {
      engine.step(0.1);
      const t = stepIdx * 0.1;
      const v0 = engine.getSnapshot().vehicles[0];

      if (travelStartSec === null && v0.dwellRemainingMin === 0 && v0.progressOnLeg > 0) {
        travelStartSec = t;
      }
      if (
        travelStartSec !== null &&
        arrivalSec === null &&
        v0.routeStopIndex === 1 &&
        v0.dwellRemainingMin > 0
      ) {
        arrivalSec = t;
      }
      if (
        arrivalSec !== null &&
        departureAfterDwellSec === null &&
        v0.dwellRemainingMin === 0
      ) {
        departureAfterDwellSec = t;
        break;
      }
    }

    expect(travelStartSec).not.toBeNull();
    expect(arrivalSec).not.toBeNull();
    expect(departureAfterDwellSec).not.toBeNull();

    const legDurationSec = arrivalSec! - travelStartSec!;
    const dwellDurationSec = departureAfterDwellSec! - arrivalSec!;
    expect(legDurationSec).toBeGreaterThanOrEqual(6.0);
    expect(legDurationSec).toBeLessThanOrEqual(10.5);
    expect(dwellDurationSec).toBeGreaterThanOrEqual(2.0);
    expect(dwellDurationSec).toBeLessThanOrEqual(3.0);

    // Upgraded stop reduces dwell time proportionally
    const expectedUpgradedDwellSec = (BASE_DWELL_GAME_MIN / 1.2) / GAME_MINUTES_PER_REAL_SEC;
    expect(expectedUpgradedDwellSec).toBeGreaterThanOrEqual(2.0);
    expect(expectedUpgradedDwellSec).toBeLessThan(dwellDurationSec);
  });

  it('keeps initial passenger demand calm over the first 30s at 1x and maintains >=3.5u stop spacing', () => {
    const engine = new DispecerEngine();
    engine.setSpeed(1);

    const initialStops = engine.getSnapshot().stops;
    for (let i = 0; i < initialStops.length; i++) {
      for (let j = i + 1; j < initialStops.length; j++) {
        const dist = Math.hypot(
          initialStops[i].x - initialStops[j].x,
          initialStops[i].y - initialStops[j].y
        );
        expect(dist).toBeGreaterThanOrEqual(3.5);
      }
    }

    for (let i = 0; i < 150; i++) {
      engine.step(0.2); // 30 real seconds at 1x
    }
    const snap = engine.getSnapshot();
    expect(snap.stops.every((s) => s.waiting <= s.capacity)).toBe(true);
    expect(snap.gameOver).toBe(false);
  });

  it('defines all 6 3D shop card render assets and purchases every tram model cleanly', () => {
    const expectedKeys = [
      ...TRAM_MODEL_ORDER,
      'depot_lv2',
      'modern_stop',
    ] as const;
    for (const key of expectedKeys) {
      const url = SHOP_CARD_ASSETS[key];
      expect(url).toMatch(/^\.\/assets\/shop\/.+\.png$/);
      const html = getShopCardImageHtml(key, key);
      expect(html).toContain(`<img src="${url}"`);
    }

    const engine = new DispecerEngine();
    // Buy T3 Solo and VarioLF on level 1 depot
    expect(engine.buyTram('t3_solo', 'line_1').ok).toBe(true);
    expect(engine.buyTram('vario_lf', 'line_1').ok).toBe(true);
    // Stadler locked until depot lv 2
    expect(engine.buyTram('stadler_nova', 'line_1').ok).toBe(false);
    expect(engine.upgradeDepot().ok).toBe(true);
    // Need enough budget for Stadler (10M - 1.5M - 3.2M - 4M = 1.3M < 5M)
    expect(engine.buyTram('stadler_nova', 'line_1').ok).toBe(false);

    // Fresh engine: upgrade depot directly (10M - 4M = 6M) then buy Stadler (5M)
    const fresh = new DispecerEngine();
    expect(fresh.upgradeDepot().ok).toBe(true);
    expect(fresh.buyTram('stadler_nova', 'line_1').ok).toBe(true);
    expect(fresh.getSnapshot().vehicles.some((v) => v.modelId === 'stadler_nova')).toBe(true);
  });
});
