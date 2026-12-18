import { describe, expect, it } from 'vitest';
import { ShiftTimetable } from '../src/core/timetable.ts';

describe('Milestone 23 — route schedule rows for J drawer', () => {
  it('returns ordered stops with serviced/current/upcoming states', () => {
    const timetable = new ShiftTimetable({ lineLabel: 'Linka 1' });
    const orderedStops = [
      { stop: { id: 1, name: 'Hlavní nádraží', x: 0, z: 0 }, distanceMeters: 0, lateralMeters: 0 },
      { stop: { id: 2, name: 'Stodolní', x: 0, z: 400 }, distanceMeters: 400, lateralMeters: 0 },
      { stop: { id: 3, name: 'Náměstí Republiky', x: 0, z: 800 }, distanceMeters: 800, lateralMeters: 0 },
    ];
    timetable.resetShift('Linka 1 • Dubina', orderedStops, 20);

    const rowsInitial = timetable.getRouteScheduleRows();
    expect(rowsInitial).toHaveLength(3);
    expect(rowsInitial[0].stopName).toBe('Hlavní nádraží');
    expect(rowsInitial[0].status).toBe('upcoming');
    expect(rowsInitial[1].stopName).toBe('Stodolní');
    expect(rowsInitial[2].stopName).toBe('Náměstí Republiky');

    // Step at origin stop so nextScheduledStopName becomes resolved
    timetable.step(0.1, { x: 0, z: 0 }, 0, orderedStops, false, 100, 'E');
    const afterStep = timetable.getRouteScheduleRows();
    expect(afterStep.some((r) => r.status === 'current')).toBe(true);
  });
});
