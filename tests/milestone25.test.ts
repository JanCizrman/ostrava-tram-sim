import { describe, expect, it, vi } from 'vitest';
import {
  ShiftTimetable,
  applyCheatPhysicsOverrides,
  articulationAngle,
  autocompleteDevCommand,
  clockTimeToDayProgress01,
  computeDriverReport,
  createDefaultCheatState,
  createInitialTramState,
  detectTramCollisions,
  evaluateDerailment,
  executeDevCommand,
  hasActiveCheat,
  isDerailmentSuppressed,
  isPenaltySuppressed,
  parseDevCommand,
  resetCheatsForNewShift,
  shouldPersistShiftProgress,
  solveArticulatedPose,
  stepTramPhysics,
  type DevConsoleActions,
  type ShiftMetrics,
} from '../src/core/index.ts';
import { WorldRoadTrafficController } from '../src/world/traffic.ts';

function makeMockActions(overrides: Partial<DevConsoleActions> = {}): DevConsoleActions {
  return {
    getStops: () => ['Hlavní nádraží', 'Stodolní', 'Náměstí Republiky', 'Mírové náměstí'],
    teleportToStop: vi.fn(async (target) => {
      const s = String(target).toLowerCase();
      if (s === '5' || s.includes('mirove')) return 'Mírové náměstí';
      if (s === '0' || s.includes('hlavni')) return 'Hlavní nádraží';
      return null;
    }),
    setSpeedKmh: vi.fn(),
    fillSand: vi.fn(),
    setTimePreset: vi.fn(),
    setTimeClock: vi.fn(),
    setWeather: vi.fn(),
    setTrafficEnabled: vi.fn(),
    clearNearbyTraffic: vi.fn(() => ({ clearedTrams: 1, clearedCars: 3 })),
    listEvents: () => ({
      seed: 4242,
      events: [
        { index: 0, kind: 'slow_zone', id: 'slow-1', distanceMeters: 450 },
        { index: 1, kind: 'switch_fault', id: 'sw-1', distanceMeters: 1120 },
      ],
    }),
    teleportToEvent: vi.fn(async (idx) => (idx === 1 ? 'switch_fault (sw-1) @ 1120 m' : null)),
    getStatusLines: () => ['Rychlost: 0.0 km/h | Limit: 50 km/h', 'FPS: 60 | Draw Calls: 210'],
    ...overrides,
  };
}

function makeBaseMetrics(overrides: Partial<ShiftMetrics> = {}): ShiftMetrics {
  return {
    lineId: '1',
    lineLabel: 'Linka 1: Hlavní nádraží → Dubina',
    tramModelId: 'stadler_nova',
    tramDisplayName: 'Stadler Tango NF2',
    stopsServiced: 6,
    onTimeStopsServiced: 6,
    delayedStopsServiced: 0,
    totalStopsInShift: 6,
    averageComfort: 96,
    slowZonesCompleted: 1,
    slowZoneViolations: 0,
    hazardsCleared: 1,
    hazardsHit: 0,
    passengersBoarded: 85,
    runnersBoarded: 2,
    redLightViolations: 0,
    collisionsCount: 0,
    derailmentsCount: 0,
    blinkerBonuses: 2,
    izsYieldBonuses: 1,
    izsViolations: 0,
    driverScore: 100,
    distanceDrivenMeters: 4200,
    elapsedShiftSec: 480,
    ...overrides,
  };
}

describe('Milestone 25 — Dev console parser & commands', () => {
  it('parses all supported commands case-insensitively and handles invalid input', () => {
    expect(parseDevCommand('  HELP ').kind).toBe('help');
    expect(parseDevCommand('list stops').kind).toBe('list_stops');
    expect(parseDevCommand('tp Mírové náměstí')).toEqual({ kind: 'tp', target: 'Mírové náměstí' });
    expect(parseDevCommand('tp 5')).toEqual({ kind: 'tp', target: 5 });
    expect(parseDevCommand('GOD on')).toEqual({ kind: 'god', mode: 'on' });
    expect(parseDevCommand('noderail')).toEqual({ kind: 'noderail', mode: 'toggle' });
    expect(parseDevCommand('nopenalty off')).toEqual({ kind: 'nopenalty', mode: 'off' });
    expect(parseDevCommand('vmax 150')).toEqual({ kind: 'vmax', valueKmh: 150 });
    expect(parseDevCommand('vmax 0')).toEqual({ kind: 'vmax', valueKmh: null });
    expect(parseDevCommand('vmax reset')).toEqual({ kind: 'vmax', valueKmh: null });
    expect(parseDevCommand('vmax 999').kind).toBe('error');
    expect(parseDevCommand('speed 120')).toEqual({ kind: 'speed', valueKmh: 120 });
    expect(parseDevCommand('boost on')).toEqual({ kind: 'boost', mode: 'on' });
    expect(parseDevCommand('sand inf')).toEqual({ kind: 'sand', mode: 'inf' });
    expect(parseDevCommand('sand fill')).toEqual({ kind: 'sand', mode: 'fill' });
    expect(parseDevCommand('time night')).toEqual({ kind: 'time', preset: 'night' });
    expect(parseDevCommand('time 18:30')).toEqual({
      kind: 'time_clock',
      hours: 18,
      minutes: 30,
      label: '18:30',
    });
    expect(parseDevCommand('time 25:99').kind).toBe('error');
    expect(parseDevCommand('weather rain')).toEqual({ kind: 'weather', weather: 'rain' });
    expect(parseDevCommand('weather snow')).toEqual({ kind: 'weather', weather: 'snow' });
    expect(parseDevCommand('weather clear')).toEqual({ kind: 'weather', weather: 'clear' });
    expect(parseDevCommand('traffic off')).toEqual({ kind: 'traffic', mode: 'off' });
    expect(parseDevCommand('traffic clear')).toEqual({ kind: 'traffic', mode: 'clear' });
    expect(parseDevCommand('events').kind).toBe('events');
    expect(parseDevCommand('tpevent 1')).toEqual({ kind: 'tpevent', index: 1 });
    expect(parseDevCommand('status').kind).toBe('status');
    expect(parseDevCommand('reset').kind).toBe('reset');
    expect(parseDevCommand('clear').kind).toBe('clear');
    expect(parseDevCommand('foobarbaz').kind).toBe('error');
  });

  it('autocompletes commands and diacritics-insensitive stop names', () => {
    const stops = ['Hlavní nádraží', 'Stodolní', 'Náměstí Republiky', 'Mírové náměstí'];
    expect(autocompleteDevCommand('nod', stops)).toBe('noderail');
    expect(autocompleteDevCommand('tp mirov', stops)).toBe('tp Mírové náměstí');
    expect(autocompleteDevCommand('tp repub', stops)).toBe('tp Náměstí Republiky');
    expect(autocompleteDevCommand('tp neexistuje', stops)).toBeNull();
  });

  it('executes commands, marks cheatedThisShift, and keeps it true across reset', async () => {
    const state = createDefaultCheatState();
    const actions = makeMockActions();

    const helpRes = await executeDevCommand('help', state, actions);
    expect(helpRes.ok).toBe(true);
    expect(helpRes.lines.length).toBeGreaterThanOrEqual(15);
    expect(state.cheatedThisShift).toBe(false);

    const tpRes = await executeDevCommand('tp mirove', state, actions);
    expect(tpRes.ok).toBe(true);
    expect(tpRes.lines[0]).toContain('Mírové náměstí');
    expect(state.cheatedThisShift).toBe(true);

    await executeDevCommand('god on', state, actions);
    await executeDevCommand('noderail on', state, actions);
    await executeDevCommand('nopenalty on', state, actions);
    await executeDevCommand('vmax 150', state, actions);
    await executeDevCommand('boost on', state, actions);
    await executeDevCommand('sand inf', state, actions);
    await executeDevCommand('speed 140', state, actions);
    await executeDevCommand('traffic off', state, actions);
    await executeDevCommand('time 21:15', state, actions);
    await executeDevCommand('weather snow', state, actions);

    expect(state.godMode).toBe(true);
    expect(state.noDerail).toBe(true);
    expect(state.noPenalty).toBe(true);
    expect(state.customMaxSpeedKmh).toBe(150);
    expect(state.powerBoost).toBe(true);
    expect(state.infiniteSand).toBe(true);
    expect(state.trafficEnabled).toBe(false);
    expect(hasActiveCheat(state)).toBe(true);
    expect(actions.setSpeedKmh).toHaveBeenCalledWith(140);
    expect(actions.fillSand).toHaveBeenCalled();
    expect(actions.setTimeClock).toHaveBeenCalledWith(21, 15);
    expect(actions.setWeather).toHaveBeenCalledWith('snow');
    expect(actions.setTrafficEnabled).toHaveBeenCalledWith(false);

    const trafficClear = await executeDevCommand('traffic clear', state, actions);
    expect(trafficClear.ok).toBe(true);
    expect(actions.clearNearbyTraffic).toHaveBeenCalled();

    const eventsRes = await executeDevCommand('events', state, actions);
    expect(eventsRes.ok).toBe(true);
    expect(eventsRes.lines.join('\n')).toContain('4242');

    const tpEv = await executeDevCommand('tpevent 1', state, actions);
    expect(tpEv.ok).toBe(true);

    const statusRes = await executeDevCommand('status', state, actions);
    expect(statusRes.ok).toBe(true);
    expect(statusRes.lines[0]).toContain('GOD');
    expect(statusRes.lines[0]).toContain('VMAX=150');

    const clearRes = await executeDevCommand('clear', state, actions);
    expect(clearRes.clearLog).toBe(true);

    const resetRes = await executeDevCommand('reset', state, actions);
    expect(resetRes.ok).toBe(true);
    expect(hasActiveCheat(state)).toBe(false);
    expect(state.trafficEnabled).toBe(true);
    // cheatedThisShift MUST remain true until a new clean shift starts
    expect(state.cheatedThisShift).toBe(true);

    const newShiftState = resetCheatsForNewShift(state);
    expect(newShiftState.cheatedThisShift).toBe(false);
  });

  it('maps clock HH:MM cleanly to dayProgress01', () => {
    expect(clockTimeToDayProgress01(12, 0)).toBeCloseTo(0, 5);
    expect(clockTimeToDayProgress01(0, 0)).toBeCloseTo(0.5, 5);
    expect(clockTimeToDayProgress01(18, 0)).toBeCloseTo(0.25, 5);
    expect(clockTimeToDayProgress01(6, 0)).toBeCloseTo(0.75, 5);
  });
});

describe('Milestone 25 — Physics at 150 km/h, godMode & noDerail', () => {
  it('reaches ~150 km/h with vmax 150 + powerBoost and keeps articulated kinematics stable', () => {
    const cheats = createDefaultCheatState();
    cheats.customMaxSpeedKmh = 150;
    cheats.powerBoost = true;
    const overrides = applyCheatPhysicsOverrides(undefined, cheats);

    let tram = createInitialTramState(0, 0);
    for (let i = 0; i < 600; i++) {
      tram = stepTramPhysics(
        tram,
        {
          accelerate: true,
          brakeOrReverse: false,
          emergencyBrake: false,
          targetController: 1,
          suppressOverspeedPenalty: true,
        },
        0.05,
        10000,
        overrides
      );
    }

    const speedKmh = tram.speed * 3.6;
    expect(speedKmh).toBeGreaterThan(145);
    expect(speedKmh).toBeLessThanOrEqual(150.1);

    // Simulate articulated pose along a sweeping curve at 150 km/h (dt = 0.05s -> 2.08m/frame)
    const radius = 80;
    let prev = null;
    for (let step = 0; step < 30; step++) {
      const s = step * (41.67 * 0.05);
      const sample = (dist: number) => {
        const ang = dist / radius;
        return { x: Math.sin(ang) * radius, z: radius - Math.cos(ang) * radius };
      };
      prev = solveArticulatedPose(
        {
          rear2: sample(s - 10.1),
          front2: sample(s - 3.9),
          rear1: sample(s + 3.9),
          front1: sample(s + 10.1),
        },
        prev
      );
      expect(Number.isFinite(prev.joint.x)).toBe(true);
      expect(Number.isFinite(prev.frontSection.heading)).toBe(true);
      expect(Math.abs(articulationAngle(prev))).toBeLessThan(0.65);
    }
  });

  it('suppresses derailment and collisions when noDerail / godMode are active', () => {
    const rawEval = evaluateDerailment(150, 15, true, 18, 'simulation');
    expect(rawEval.derailed).toBe(true);

    const cheats = createDefaultCheatState();
    cheats.noDerail = true;
    expect(isDerailmentSuppressed(cheats)).toBe(true);
    expect(isPenaltySuppressed(cheats)).toBe(false);

    cheats.noDerail = false;
    cheats.godMode = true;
    expect(isDerailmentSuppressed(cheats)).toBe(true);
    expect(isPenaltySuppressed(cheats)).toBe(true);

    const hit = detectTramCollisions(
      [{ cx: 0, cz: 0, halfLength: 5, halfWidth: 1.3, heading: 0 }],
      [],
      [],
      [
        {
          id: 'h-1',
          kind: 'car_on_track',
          state: 'active',
          edgeId: 1,
          offsetOnEdge: 0,
          trackX: 0,
          trackZ: 0,
          heading: 0,
          lateralOffset: 0,
          targetLateralOffset: 0,
          blinkerPhase: 0,
          x: 0,
          z: 0,
        },
      ],
      cheats.godMode
    );
    expect(hit).toBeNull();
  });

  it('suppresses timetable overspeed score decay when noPenalty is enabled', () => {
    const ttNormal = new ShiftTimetable();
    const ttNoPenalty = new ShiftTimetable();
    for (let i = 0; i < 4; i++) {
      ttNormal.step(0.25, { x: 0, z: 0 }, 30, [], true, 50, 'E', false);
      ttNoPenalty.step(0.25, { x: 0, z: 0 }, 30, [], true, 50, 'E', true);
    }
    expect(ttNormal.getSnapshot().driverScore).toBeLessThan(ttNoPenalty.getSnapshot().driverScore);
  });
});

describe('Milestone 25 — Career/save protection & traffic toggle', () => {
  it('sets payoutCzk = 0 and blocks persistence when cheatedThisShift is true', () => {
    const clean = computeDriverReport(makeBaseMetrics({ cheatedThisShift: false }));
    const cheated = computeDriverReport(makeBaseMetrics({ cheatedThisShift: true }));

    expect(clean.cheatedThisShift).toBe(false);
    expect(clean.payoutCzk).toBeGreaterThan(0);
    expect(shouldPersistShiftProgress(false)).toBe(true);

    expect(cheated.cheatedThisShift).toBe(true);
    expect(cheated.payoutCzk).toBe(0);
    expect(shouldPersistShiftProgress(true)).toBe(false);
  });

  it('hides cars cleanly via WorldRoadTrafficController.setEnabled without destroying manager', () => {
    const fakeNetwork = {
      getEdges: () => [],
      getSwitches: () => [],
    } as unknown as Parameters<typeof WorldRoadTrafficController['prototype']['getManager']> extends never
      ? never
      : ConstructorParameters<typeof WorldRoadTrafficController>[0];
    const ctl = new WorldRoadTrafficController(fakeNetwork, [], { x: 0, z: 0 }, { targetCarCount: 0, targetTramCount: 0 });
    expect(ctl.isEnabled()).toBe(true);
    ctl.setEnabled(false);
    expect(ctl.isEnabled()).toBe(false);
    expect(ctl.getCars()).toEqual([]);
    ctl.setEnabled(true);
    expect(ctl.isEnabled()).toBe(true);
  });
});
