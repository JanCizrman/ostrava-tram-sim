import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TRAM_WALK_LAYOUT,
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
