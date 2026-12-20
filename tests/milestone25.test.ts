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
    spawnPorsche: vi.fn(() => ({ ok: true, message: 'Porsche přidáno.' })),
    clearPorscheClones: vi.fn(() => 'Odstraněny debug klony Porsche.'),
    releasePorsche: vi.fn(() => 'Porsche uvolněno zpět pod řízení AI provozu.'),
    getPorscheStatusLines: () => ['Porsche (heroCar): načteno'],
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
    expect(parseDevCommand('vmax 200')).toEqual({ kind: 'vmax', valueKmh: 200, resetReverse: false });
    expect(parseDevCommand('vmax 200 150')).toEqual({ kind: 'vmax', valueKmh: 200, reverseKmh: 150 });
    expect(parseDevCommand('vmax 0')).toEqual({ kind: 'vmax', valueKmh: null, resetReverse: false });
    expect(parseDevCommand('vmax reset')).toEqual({ kind: 'vmax', valueKmh: null, resetReverse: true });
    expect(parseDevCommand('vmax 301').kind).toBe('error');
    expect(parseDevCommand('vrev 150')).toEqual({ kind: 'vrev', valueKmh: 150 });
    expect(parseDevCommand('vrev 0')).toEqual({ kind: 'vrev', valueKmh: null });
    expect(parseDevCommand('vrev reset')).toEqual({ kind: 'vrev', valueKmh: null });
    expect(parseDevCommand('vrev 201').kind).toBe('error');
    expect(parseDevCommand('speed 200')).toEqual({ kind: 'speed', valueKmh: 200 });
    expect(parseDevCommand('speed -150')).toEqual({ kind: 'speed', valueKmh: -150 });
    expect(parseDevCommand('speed -201').kind).toBe('error');
    expect(parseDevCommand('speed 301').kind).toBe('error');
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
    expect(autocompleteDevCommand('vr', stops)).toBe('vrev');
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
    await executeDevCommand('vmax 200 150', state, actions);
    await executeDevCommand('boost on', state, actions);
    await executeDevCommand('sand inf', state, actions);
    await executeDevCommand('speed -150', state, actions);
    await executeDevCommand('traffic off', state, actions);
    await executeDevCommand('time 21:15', state, actions);
    await executeDevCommand('weather snow', state, actions);

    expect(state.godMode).toBe(true);
    expect(state.noDerail).toBe(true);
    expect(state.noPenalty).toBe(true);
    expect(state.customMaxSpeedKmh).toBe(200);
    expect(state.customMaxReverseSpeedKmh).toBe(150);
    expect(state.powerBoost).toBe(true);
    expect(state.infiniteSand).toBe(true);
    expect(state.trafficEnabled).toBe(false);
    expect(hasActiveCheat(state)).toBe(true);
    expect(actions.setSpeedKmh).toHaveBeenCalledWith(-150);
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
    expect(statusRes.lines[0]).toContain('VMAX=200');
    expect(statusRes.lines[0]).toContain('VREV=150');

    const clearRes = await executeDevCommand('clear', state, actions);
    expect(clearRes.clearLog).toBe(true);

    const resetRes = await executeDevCommand('reset', state, actions);
    expect(resetRes.ok).toBe(true);
    expect(state.customMaxSpeedKmh).toBeNull();
    expect(state.customMaxReverseSpeedKmh).toBeNull();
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

describe('Milestone 25 — Physics at 200 km/h fwd / -150 km/h rev, godMode & noDerail', () => {
  it('reaches ~200 km/h forward and ~-150 km/h reverse with vmax 200 150 + powerBoost and keeps kinematics stable', () => {
    const cheats = createDefaultCheatState();
    cheats.customMaxSpeedKmh = 200;
    cheats.customMaxReverseSpeedKmh = 150;
    cheats.powerBoost = true;
    const overrides = applyCheatPhysicsOverrides(undefined, cheats);

    let tramFwd = createInitialTramState(0, 0);
    for (let i = 0; i < 900; i++) {
      tramFwd = stepTramPhysics(
        tramFwd,
        {
          accelerate: true,
          brakeOrReverse: false,
          emergencyBrake: false,
          targetController: 1,
          suppressOverspeedPenalty: true,
        },
        0.05,
        20000,
        overrides
      );
    }

    const speedFwdKmh = tramFwd.speed * 3.6;
    expect(speedFwdKmh).toBeGreaterThan(195);
    expect(speedFwdKmh).toBeLessThanOrEqual(200.1);

    let tramRev = createInitialTramState(5000, 0);
    for (let i = 0; i < 900; i++) {
      tramRev = stepTramPhysics(
        tramRev,
        {
          accelerate: false,
          brakeOrReverse: true,
          emergencyBrake: false,
          targetController: -1,
          allowReverse: true,
          suppressOverspeedPenalty: true,
        },
        0.05,
        20000,
        overrides
      );
    }

    const speedRevKmh = tramRev.speed * 3.6;
    expect(speedRevKmh).toBeLessThan(-145);
    expect(speedRevKmh).toBeGreaterThanOrEqual(-150.1);

    // Simulate articulated pose along a sweeping curve both forward (200 km/h) and reverse (-150 km/h) with <= 1.5m sub-step
    const radius = 80;
    const sample = (dist: number) => {
      const ang = dist / radius;
      return { x: Math.sin(ang) * radius, z: radius - Math.cos(ang) * radius };
    };
    let prevFwd = null;
    for (let step = 0; step < 40; step++) {
      const s = step * 1.39; // ~200 km/h at 25 ms sub-step
      prevFwd = solveArticulatedPose(
        {
          rear2: sample(s - 10.1),
          front2: sample(s - 3.9),
          rear1: sample(s + 3.9),
          front1: sample(s + 10.1),
        },
        prevFwd
      );
      expect(Number.isFinite(prevFwd.joint.x)).toBe(true);
      expect(Number.isFinite(prevFwd.frontSection.heading)).toBe(true);
      expect(Math.abs(articulationAngle(prevFwd))).toBeLessThan(0.65);
    }

    let prevRev = prevFwd;
    for (let step = 39; step >= 0; step--) {
      const s = step * 1.04; // ~150 km/h reverse at 25 ms sub-step
      prevRev = solveArticulatedPose(
        {
          rear2: sample(s - 10.1),
          front2: sample(s - 3.9),
          rear1: sample(s + 3.9),
          front1: sample(s + 10.1),
        },
        prevRev
      );
      expect(Number.isFinite(prevRev.joint.x)).toBe(true);
      expect(Number.isFinite(prevRev.frontSection.heading)).toBe(true);
      expect(Math.abs(articulationAngle(prevRev))).toBeLessThan(0.65);
    }
  });

  it('suppresses derailment and collisions for 200 km/h forward and -150 km/h reverse when noDerail / godMode are active', () => {
    expect(evaluateDerailment(200, 15, true, 18, 'simulation').derailed).toBe(true);
    expect(evaluateDerailment(-150, 15, true, 18, 'simulation').derailed).toBe(true);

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
