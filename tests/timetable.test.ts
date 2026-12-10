import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BOARDING_DURATION_SEC,
  DOOR_CLOSING_DURATION_SEC,
  ShiftTimetable,
  TrackNetwork,
  classifyScheduleDeviation,
  createInitialNetworkTramState,
  formatScheduleDeviation,
  type RawTrackSegment,
  type RouteStopDistance,
} from '../src/core/index.ts';

function buildSwitchAndStraightTracks(): RawTrackSegment[] {
  return [
    {
      id: 1,
      nodeIds: [10, 20, 30],
      points: [
        [0, 0],
        [0, -40],
        [0, -80],
      ],
    },
    {
      id: 2,
      nodeIds: [30, 40, 50],
      points: [
        [0, -80],
        [0, -140],
        [0, -200],
      ],
    },
    {
      id: 3,
      nodeIds: [30, 60, 70],
      points: [
        [0, -80],
        [-18, -125],
        [-45, -170],
      ],
    },
  ];
}

describe('ShiftTimetable, stop cycle, and TrackNetwork speed limits', () => {
  it('formats signed timetable deviations accurately', () => {
    expect(formatScheduleDeviation(0)).toBe('0:00');
    expect(formatScheduleDeviation(-5)).toBe('-0:05');
    expect(formatScheduleDeviation(12)).toBe('+0:12');
    expect(formatScheduleDeviation(65)).toBe('+1:05');
  });

  it('enforces full stop boarding cycle, blocks premature door close, and updates score', () => {
    const tt = new ShiftTimetable({ boardingDurationSec: 4.0, initialPassengers: 28 });
    const orderedStops: RouteStopDistance[] = [
      {
        stop: { id: 101, name: 'Karolina', x: 0, z: -10 },
        distanceMeters: 5,
        lateralMeters: 1,
      },
      {
        stop: { id: 102, name: 'Elektra', x: 0, z: -220 },
        distanceMeters: 215,
        lateralMeters: 1,
      },
    ];
    tt.initializeSchedule(orderedStops);

    // 1. Blocked while moving
    const movingToggle = tt.requestToggleDoors(3.2);
    expect(movingToggle.ok).toBe(false);
    expect(movingToggle.event).toBe('blocked_moving');

    // 2. Step inside Karolina stop zone at standstill -> ready to open
    let snap = tt.step(0.1, { x: 0, z: -8 }, 0, orderedStops, false, 100);
    expect(snap.stopCyclePhase).toBe('in_zone_ready');
    expect(snap.doorsOpen).toBe(false);

    // 3. Open doors -> starts boarding timer
    const openRes = tt.requestToggleDoors(0);
    expect(openRes.ok).toBe(true);
    expect(openRes.event).toBe('opened');

    for (let i = 0; i < 4; i++) {
      snap = tt.step(0.25, { x: 0, z: -8 }, 0, orderedStops, false, 100);
    }
    expect(snap.stopCyclePhase).toBe('boarding');
    expect(snap.boardingRemainingSec).toBeCloseTo(3.0, 2);
    expect(snap.doorsOpen).toBe(true);

    // 4. Premature door close is blocked during boarding
    const earlyClose = tt.requestToggleDoors(0);
    expect(earlyClose.ok).toBe(false);
    expect(earlyClose.event).toBe('blocked_boarding');

    // 5. Finish boarding -> passenger count & score update, ready to close
    for (let i = 0; i < 16; i++) {
      snap = tt.step(0.25, { x: 0, z: -8 }, 0, orderedStops, false, 100);
    }
    expect(snap.stopCyclePhase).toBe('ready_to_close');
    expect(snap.boardingRemainingSec).toBe(0);
    expect(snap.stopsServiced).toBe(1);
    expect(snap.driverScore).toBeGreaterThan(100);
    expect(snap.passengerCount).toBe(35); // 28 + ((101 % 15) - 4) = 28 + 7

    // 6. Close doors -> plays closing warning phase before locking closed
    const closeRes = tt.requestToggleDoors(0);
    expect(closeRes.ok).toBe(true);
    expect(closeRes.event).toBe('closing_started');

    snap = tt.step(0.2, { x: 0, z: -8 }, 0, orderedStops, false, 100);
    expect(snap.doorPhase).toBe('closing');
    expect(snap.doorsOpen).toBe(true);

    for (let i = 0; i < 6; i++) {
      snap = tt.step(0.2, { x: 0, z: -8 }, 0, orderedStops, false, 100);
    }
    expect(snap.doorPhase).toBe('closed');
    expect(snap.doorsOpen).toBe(false);
    expect(DEFAULT_BOARDING_DURATION_SEC).toBe(6.0);
    expect(DOOR_CLOSING_DURATION_SEC).toBeCloseTo(1.1, 2);
  });

  it('applies 50 km/h standard limit and 15 km/h limit in switch zones and sharp curves', () => {
    const network = TrackNetwork.fromRawTracks(buildSwitchAndStraightTracks());
    const sw = network.getSwitches()[0];

    // Far from switch (65 m ahead) -> 50 km/h normal limit
    const straightPos = {
      edgeId: sw.stemEdgeId,
      forward: sw.stemForward,
      offsetOnEdge: 15,
      passedEdges: [],
    };
    const straightLimit = network.getSpeedLimitAtPosition(straightPos);
    expect(straightLimit.limitKmh).toBe(50);
    expect(straightLimit.reason).toBe('normal');

    // Approaching/entering switch -> 15 km/h switch limit + 2.5 s grace period, then comfort penalty
    const nearSwitchPos = {
      edgeId: sw.stemEdgeId,
      forward: sw.stemForward,
      offsetOnEdge: 68,
      passedEdges: [],
    };
    const switchLimit = network.getSpeedLimitAtPosition(nearSwitchPos);
    expect(switchLimit.limitKmh).toBe(15);
    expect(switchLimit.inSwitchZone).toBe(true);

    let state = { ...createInitialNetworkTramState(nearSwitchPos), speed: 10.5 }; // 37.8 km/h
    for (let i = 0; i < 10; i++) {
      state = network.stepTram(
        state,
        { accelerate: false, brakeOrReverse: false, emergencyBrake: false },
        0.1
      );
    }
    expect(state.speedLimitKmh).toBe(15);
    // Protected by 2.5s grace period immediately after entering lower limit
    expect(state.speedLimitGraceRemainingSec).toBeGreaterThan(0);
    expect(state.overspeed).toBe(false);

    // Once already in a 15 km/h zone past the grace period, overspeed reduces comfort
    let sustainedOverspeed = {
      ...createInitialNetworkTramState(nearSwitchPos),
      speed: 10.5,
      speedLimitKmh: 15,
      speedLimitGraceRemainingSec: 0,
    };
    for (let i = 0; i < 10; i++) {
      sustainedOverspeed = network.stepTram(
        sustainedOverspeed,
        { accelerate: false, brakeOrReverse: false, emergencyBrake: false },
        0.1
      );
    }
    expect(sustainedOverspeed.speedLimitKmh).toBe(15);
    expect(sustainedOverspeed.overspeed).toBe(true);
    expect(sustainedOverspeed.comfort).toBeLessThan(100);
  });

  it('classifies schedule deviations with smooth thresholds and preserves deviation across switch sync', () => {
    const ahead = classifyScheduleDeviation(-12);
    expect(ahead.kind).toBe('ahead');
    expect(ahead.displayText).toBe('Předstih -0:12');
    expect(ahead.color).toBe('#38bdf8');

    const onTimeZero = classifyScheduleDeviation(0);
    expect(onTimeZero.kind).toBe('on_time');
    expect(onTimeZero.displayText).toBe('Na čas');
    expect(onTimeZero.color).toBe('#4ade80');

    const onTimePlus = classifyScheduleDeviation(15);
    expect(onTimePlus.kind).toBe('on_time');
    expect(onTimePlus.displayText).toBe('Na čas +0:15');
    expect(onTimePlus.color).toBe('#4ade80');

    const minorDelay = classifyScheduleDeviation(18);
    expect(minorDelay.kind).toBe('minor_delay');
    expect(minorDelay.displayText).toBe('Zpoždění +0:18');
    expect(minorDelay.color).toBe('#fb923c');

    const majorDelay = classifyScheduleDeviation(52);
    expect(majorDelay.kind).toBe('major_delay');
    expect(majorDelay.displayText).toBe('Zpoždění +0:52');
    expect(majorDelay.color).toBe('#f87171');

    // Verify syncRouteStops does not reset accumulated delay to 0:00 and reports unified next-stop distance
    const tt = new ShiftTimetable({ boardingDurationSec: 4.0 });
    const stops: RouteStopDistance[] = [
      { stop: { id: 1, name: 'Křižíkova', x: 0, z: -421 }, distanceMeters: 421, lateralMeters: 1 },
      { stop: { id: 2, name: 'Karolina', x: 0, z: -900 }, distanceMeters: 900, lateralMeters: 1 },
    ];
    tt.resetShift('Linka 1 • Dubina', stops);
    let snap = tt.step(0, { x: 0, z: 0 }, 0, stops, false, 100);
    for (let i = 0; i < 80; i++) {
      snap = tt.step(0.25, { x: 0, z: 0 }, 0, stops, false, 100);
    }
    expect(snap.scheduleDeviationSec).toBe(20);
    expect(snap.nextScheduledStopName).toBe('Křižíkova');
    expect(snap.nextScheduledStopDistanceMeters).toBe(421);

    // Toggle switch: syncRouteStops keeps Křižíkova's original target arrival time
    tt.syncRouteStops([
      ...stops,
      { stop: { id: 3, name: 'Dubina', x: 0, z: -1500 }, distanceMeters: 1500, lateralMeters: 1 },
    ]);
    const afterSync = tt.step(0, { x: 0, z: 0 }, 0, stops, false, 100);
    expect(afterSync.scheduleDeviationSec).toBe(20);
  });
});
