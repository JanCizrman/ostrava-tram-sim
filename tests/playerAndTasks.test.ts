import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TRAM_WALK_LAYOUT,
  OnFootTaskManager,
  ShiftTimetable,
  TramAudioEngine,
  buildTramSectionObbs,
  canLeaveCab,
  createCabPlayerState,
  leaveCab,
  playerWorldPosition,
  returnToCab,
  stepPlayer,
  tramLocalToWorld,
  worldToTramLocal,
  type ArticulatedPose,
} from '../src/core/index.ts';

function makeStraightPose(heading = 0): ArticulatedPose {
  const fx = Math.sin(heading);
  const fz = Math.cos(heading);
  return {
    frontSection: { x: fx * 6.2, z: fz * 6.2, heading },
    rearSection: { x: -fx * 6.2, z: -fz * 6.2, heading },
    joint: { x: 0, z: 0, heading },
    cabEye: { x: fx * 11.3, z: fz * 11.3, heading },
  };
}

describe('on-foot player controller', () => {
  it('blocks leaving cab while moving or derailed, allows when stopped', () => {
    expect(canLeaveCab(10 / 3.6, { derailmentActive: false, modalOpen: false }).ok).toBe(false);
    expect(canLeaveCab(0, { derailmentActive: true, modalOpen: false }).ok).toBe(false);
    expect(canLeaveCab(0, { derailmentActive: false, modalOpen: true }).ok).toBe(false);
    expect(canLeaveCab(0.2 / 3.6, { derailmentActive: false, modalOpen: false }).ok).toBe(true);
  });

  it('walks down aisle within layout bounds and stays inside |u|<=0.45 between doors', () => {
    const pose = makeStraightPose(0);
    const tramObbs = buildTramSectionObbs(pose, 'stadler_nova');
    let p = leaveCab(createCabPlayerState(), DEFAULT_TRAM_WALK_LAYOUT);
    expect(p.mode).toBe('onFoot');
    expect(p.location).toBe('inside');

    // Walk straight down the aisle (yaw=PI faces -v); 19.9m / 2.4 m/s ~= 8.3s
    for (let i = 0; i < 300; i++) {
      p = stepPlayer(
        p,
        { forward: 1, right: 0, sprint: true, lookDX: 0, lookDY: 0 },
        1 / 30,
        { layout: DEFAULT_TRAM_WALK_LAYOUT, pose, doorsOpen: false, tramObbs }
      );
    }
    expect(p.v).toBeGreaterThanOrEqual(DEFAULT_TRAM_WALK_LAYOUT.aisleMinV - 1e-6);
    expect(p.v).toBeCloseTo(DEFAULT_TRAM_WALK_LAYOUT.aisleMinV, 2);

    // Move back into center aisle (v = 0) and try walking sideways with closed doors
    p = { ...p, v: 0, u: 0, yaw: 0 };
    for (let i = 0; i < 40; i++) {
      p = stepPlayer(
        p,
        { forward: 0, right: 1, sprint: false, lookDX: 0, lookDY: 0 },
        1 / 30,
        { layout: DEFAULT_TRAM_WALK_LAYOUT, pose, doorsOpen: false, tramObbs }
      );
    }
    expect(Math.abs(p.u)).toBeLessThanOrEqual(DEFAULT_TRAM_WALK_LAYOUT.aisleHalfWidth + 1e-6);
  });

  it('blocks stepping outside when doors are closed, allows stepping out when open', () => {
    const pose = makeStraightPose(0);
    const tramObbs = buildTramSectionObbs(pose, 'stadler_nova');
    let p = {
      ...leaveCab(createCabPlayerState(), DEFAULT_TRAM_WALK_LAYOUT),
      v: 8.4,
      u: -0.9,
      yaw: 0,
    };

    // Doors closed -> stays inside
    for (let i = 0; i < 30; i++) {
      p = stepPlayer(
        p,
        { forward: 0, right: 1, sprint: false, lookDX: 0, lookDY: 0 },
        1 / 30,
        { layout: DEFAULT_TRAM_WALK_LAYOUT, pose, doorsOpen: false, tramObbs }
      );
    }
    expect(p.location).toBe('inside');

    // Doors open -> steps outside after transition completes
    for (let i = 0; i < 45; i++) {
      p = stepPlayer(
        p,
        { forward: 0, right: 1, sprint: false, lookDX: 0, lookDY: 0 },
        1 / 30,
        { layout: DEFAULT_TRAM_WALK_LAYOUT, pose, doorsOpen: true, tramObbs }
      );
    }
    expect(p.location).toBe('outside');
    expect(p.transition).toBeNull();

    // Stepping back in through open doors returns player inside
    const threshold = tramLocalToWorld(pose, 8.4, -(DEFAULT_TRAM_WALK_LAYOUT.bodyHalfWidth + 0.45));
    let pIn = { ...p, x: threshold.x, z: threshold.z, yaw: Math.PI / 2 }; // facing +X (toward tram body)
    for (let i = 0; i < 40 && pIn.location === 'outside'; i++) {
      pIn = stepPlayer(
        pIn,
        { forward: 1, right: 0, sprint: false, lookDX: 0, lookDY: 0 },
        1 / 30,
        { layout: DEFAULT_TRAM_WALK_LAYOUT, pose, doorsOpen: true, tramObbs }
      );
    }
    expect(pIn.location).toBe('inside');

    // Walking far away outside is clamped to outsideRadius (35m)
    p = { ...p, yaw: -Math.PI / 2 }; // facing -X (right)
    for (let i = 0; i < 500; i++) {
      p = stepPlayer(
        p,
        { forward: 1, right: 0, sprint: true, lookDX: 0, lookDY: 0 },
        1 / 20,
        { layout: DEFAULT_TRAM_WALK_LAYOUT, pose, doorsOpen: true, tramObbs }
      );
    }
    const worldPos = playerWorldPosition(p, pose, DEFAULT_TRAM_WALK_LAYOUT);
    expect(Math.hypot(worldPos.x - pose.joint.x, worldPos.z - pose.joint.z)).toBeLessThanOrEqual(
      DEFAULT_TRAM_WALK_LAYOUT.outsideRadius + 1e-4
    );

    const back = returnToCab(p);
    expect(back.mode).toBe('cab');
  });

  it('inverts tramLocalToWorld cleanly via worldToTramLocal on straight track', () => {
    const pose = makeStraightPose(0.45);
    for (const [v, u] of [
      [8.4, -0.72],
      [3.8, 0.4],
      [0, -0.2],
      [-6.5, 0.9],
    ] as const) {
      const w = tramLocalToWorld(pose, v, u);
      const back = worldToTramLocal(pose, w.x, w.z);
      expect(back.v).toBeCloseTo(v, 5);
      expect(back.u).toBeCloseTo(u, 5);
    }
  });
});

describe('on-foot task manager and timetable delay allowance', () => {
  it('completes cleaning spill after 2.5s hold while preserving partial progress', () => {
    const mgr = new OnFootTaskManager(42);
    const task = mgr.spawn('cleanSpill', {
      space: 'tramLocal',
      v: -2.2,
      u: 0.25,
      location: 'inside',
    });

    // Hold 1.2s -> partial progress preserved on release
    let res = mgr.updateHold(task.id, true, 0.2, { doorsOpen: false, hazardOn: false });
    for (let i = 0; i < 5; i++) {
      res = mgr.updateHold(task.id, true, 0.2, { doorsOpen: false, hazardOn: false });
    }
    expect(res.completedTask).toBeNull();
    expect(task.progressSec).toBeCloseTo(1.2, 5);

    mgr.updateHold(task.id, false, 0.2, { doorsOpen: false, hazardOn: false });
    expect(task.progressSec).toBeCloseTo(1.2, 5);

    // Hold remaining 1.4s -> completes
    for (let i = 0; i < 7; i++) {
      res = mgr.updateHold(task.id, true, 0.2, { doorsOpen: false, hazardOn: false });
    }
    expect(res.completedTask?.kind).toBe('cleanSpill');
    expect(mgr.getActive()).toHaveLength(0);
  });

  it('requires doors open for firstAid step 1 and completes after 3 steps + ambulance handover', () => {
    const mgr = new OnFootTaskManager(99);
    const task = mgr.spawn('firstAid', {
      space: 'tramLocal',
      v: -5.4,
      u: 0.35,
      location: 'inside',
    });
    expect(mgr.isFirstAidActive()).toBe(true);

    // Step 1 blocked if doors closed
    const blocked = mgr.updateHold(task.id, true, 0.2, { doorsOpen: false, hazardOn: true });
    expect(blocked.blockedReason).toContain('Otevři dveře');
    expect(task.progressSec).toBe(0);

    // Complete 3 steps (1.5s each)
    for (let step = 0; step < 3; step++) {
      let stepDone = false;
      for (let i = 0; i < 10; i++) {
        const r = mgr.updateHold(task.id, true, 0.2, { doorsOpen: true, hazardOn: true });
        if (r.completedStep) {
          stepDone = true;
          break;
        }
      }
      expect(stepDone).toBe(true);
    }
    expect(task.awaitingAmbulance).toBe(true);
    expect(task.reward.xp).toBe(250); // 200 base + 50 hazard bonus

    const finished = mgr.completeAmbulanceHandover(task.id);
    expect(finished?.state).toBe('done');
    expect(mgr.isFirstAidActive()).toBe(false);
  });

  it('triggers frozen switch in mission once and never re-freezes once cleared', () => {
    const mgr = new OnFootTaskManager(7);
    expect(
      mgr.decideSwitchFailure({ atmosphere: 'day', missionForcesFrozen: true, switchId: 'sw_1' })
    ).toBe(true);
    // Second switch won't force-freeze in non-winter once triggered
    expect(
      mgr.decideSwitchFailure({ atmosphere: 'day', missionForcesFrozen: true, switchId: 'sw_2' })
    ).toBe(false);

    const swTask = mgr.spawn(
      'manualSwitch',
      { space: 'world', x: 10, z: 20, location: 'outside' },
      { switchId: 'sw_1' }
    );
    let done = null;
    for (let i = 0; i < 10 && !done; i++) {
      done = mgr.updateHold(swTask.id, true, 0.2, { doorsOpen: false, hazardOn: true }).completedTask;
    }
    expect(done?.kind).toBe('manualSwitch');
    mgr.markSwitchManuallyCleared('sw_1');
    expect(
      mgr.decideSwitchFailure({ atmosphere: 'winter', missionForcesFrozen: true, switchId: 'sw_1', rng: () => 0 })
    ).toBe(false);
  });

  it('blocks departure while emergency brake task is active and unblocks on release', () => {
    const mgr = new OnFootTaskManager(5);
    const brakeTask = mgr.spawn('releaseEmergencyBrake', {
      space: 'tramLocal',
      v: 3.6,
      u: -0.42,
      location: 'inside',
    });
    expect(mgr.blocksDeparture()).toBe(true);

    for (let i = 0; i < 6; i++) {
      mgr.updateHold(brakeTask.id, true, 0.2, { doorsOpen: false, hazardOn: false });
    }
    expect(mgr.blocksDeparture()).toBe(false);
  });

  it('spawns stop events deterministically with the same seed', () => {
    const a = new OnFootTaskManager(2026);
    const b = new OnFootTaskManager(2026);
    const resA = a.maybeSpawnOnStopEvent(
      { kind: 'terminus', atmosphere: 'winter', loadRatio: 0.9, stopsServiced: 5 },
      DEFAULT_TRAM_WALK_LAYOUT
    );
    const resB = b.maybeSpawnOnStopEvent(
      { kind: 'terminus', atmosphere: 'winter', loadRatio: 0.9, stopsServiced: 5 },
      DEFAULT_TRAM_WALK_LAYOUT
    );
    expect(resA.map((t) => t.kind)).toEqual(resB.map((t) => t.kind));
  });

  it('offsets positive timetable delay when delay allowance is granted and audio SFX are node-safe', () => {
    const tt = new ShiftTimetable();
    const stops = [
      { stop: { id: 1, name: 'Stop A', x: 0, z: 0 }, distanceMeters: 0, lateralMeters: 2 },
      { stop: { id: 2, name: 'Stop B', x: 0, z: 500 }, distanceMeters: 500, lateralMeters: 2 },
    ];
    tt.resetShift('L8', stops, 20);
    tt.step(120, { x: 0, z: 500 }, 0, stops, false, 100, 'E'); // 120s elapsed (> target arrival)
    tt.grantDelayAllowanceSec(120);
    const snap = tt.step(0.1, { x: 0, z: 500 }, 0, stops, false, 100, 'E');
    expect(snap.scheduleDeviationSec).toBeLessThanOrEqual(15);

    const audio = new TramAudioEngine();
    expect(() => audio.playCleaningSwish()).not.toThrow();
    expect(() => audio.playSwitchClank()).not.toThrow();
    audio.dispose();
  });
});
