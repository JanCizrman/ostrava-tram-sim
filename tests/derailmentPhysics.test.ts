import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DERAILMENT_CONFIG,
  computeJointAngle,
  derailmentToArticulatedPose,
  findRerailOffset,
  normalizeAngleRad,
  startDerailment,
  stepDerailment,
  tramLocalToWorld,
} from '../src/core/index.ts';

function buildStraightSections(heading = 0) {
  const fwdX = Math.sin(heading);
  const fwdZ = Math.cos(heading);
  return [
    { x: fwdX * 6.2, z: fwdZ * 6.2, heading },
    { x: -fwdX * 6.2, z: -fwdZ * 6.2, heading },
  ] as const;
}

describe('derailment rigid-body physics and tramLocalToWorld', () => {
  it('preserves tangential momentum initially and decreases speed monotonically', () => {
    const sections = buildStraightSections(0.2);
    const state = startDerailment(sections, [5.8, 5.8], 16, 1, 22);
    const initSpeed = Math.hypot(state.bodies[0].vx, state.bodies[0].vz);
    const initVelAngle = Math.atan2(state.bodies[0].vx, state.bodies[0].vz);
    expect(Math.abs(normalizeAngleRad(initVelAngle - 0.2))).toBeLessThan(0.35);

    let prevSpeed = initSpeed;
    for (let i = 0; i < 60; i++) {
      stepDerailment(state, 1 / 60);
      const speed = Math.hypot(state.bodies[0].vx, state.bodies[0].vz);
      expect(speed).toBeLessThanOrEqual(prevSpeed + 0.25); // allow tiny PBD coupler impulse tolerance
      prevSpeed = speed;
    }
    expect(prevSpeed).toBeLessThan(initSpeed * 0.7);
  });

  it('pushes front car outward opposite to curveCenterSide', () => {
    const rightSideVec = { x: 1, z: 0 }; // heading = 0 -> right = (+1, 0)
    const statePos = startDerailment(buildStraightSections(0), [5.8, 5.8], 18, 1, 20);
    const stateNeg = startDerailment(buildStraightSections(0), [5.8, 5.8], 18, -1, 20);

    for (let i = 0; i < 90; i++) {
      stepDerailment(statePos, 1 / 60);
      stepDerailment(stateNeg, 1 / 60);
    }

    const dotPos = statePos.bodies[0].x * rightSideVec.x + statePos.bodies[0].z * rightSideVec.z;
    const dotNeg = stateNeg.bodies[0].x * rightSideVec.x + stateNeg.bodies[0].z * rightSideVec.z;
    expect(dotPos).toBeLessThan(-0.3);
    expect(dotNeg).toBeGreaterThan(0.3);
  });

  it('jackknifes realistically within joint angle and coupler gap bounds', () => {
    const state = startDerailment(buildStraightSections(0), [5.8, 5.8], 17, 1, 18);
    let maxObservedAngle = 0;

    for (let i = 0; i < 180; i++) {
      stepDerailment(state, 1 / 60);
      const ang = Math.abs(computeJointAngle(state, 0));
      maxObservedAngle = Math.max(maxObservedAngle, ang);
      expect(ang).toBeLessThanOrEqual(DEFAULT_DERAILMENT_CONFIG.maxJointAngleRad + 1e-6);

      const f = state.bodies[0];
      const r = state.bodies[1];
      const fx = f.x - Math.sin(f.heading) * f.halfLength;
      const fz = f.z - Math.cos(f.heading) * f.halfLength;
      const rx = r.x + Math.sin(r.heading) * r.halfLength;
      const rz = r.z + Math.cos(r.heading) * r.halfLength;
      const gap = Math.hypot(rx - fx, rz - fz);
      expect(Math.abs(gap - DEFAULT_DERAILMENT_CONFIG.couplingGap)).toBeLessThan(0.15);
    }

    expect(maxObservedAngle).toBeGreaterThan(0.05);
  });

  it('stops within 1.5 to 4.0 seconds from 60 km/h with plausible coasting distance', () => {
    const speedMs = 60 / 3.6;
    const state = startDerailment(buildStraightSections(0), [5.8, 5.8], speedMs, 1, 22);
    let steps = 0;
    while (!state.stopped && steps < 300) {
      stepDerailment(state, 1 / 60);
      steps++;
    }
    expect(state.stopped).toBe(true);
    expect(state.elapsedSec).toBeGreaterThanOrEqual(1.5);
    expect(state.elapsedSec).toBeLessThanOrEqual(4.0);
    expect(state.derailedDistanceM).toBeGreaterThan(5);
    expect(state.derailedDistanceM).toBeLessThan(60);
  });

  it('finds nearest straight rerail offset or returns null when none exists', () => {
    const found = findRerailOffset((off) => {
      if (off === -20 || off === 20) {
        return { curveRadiusM: 250, nearSwitch: false };
      }
      return { curveRadiusM: 22, nearSwitch: true };
    });
    expect(found).toBe(-20);

    const none = findRerailOffset(() => ({ curveRadiusM: 30, nearSwitch: true }), 100, 10);
    expect(none).toBeNull();
  });

  it('derives consistent ArticulatedPose and tramLocalToWorld coordinates', () => {
    const state = startDerailment(buildStraightSections(0), [5.8, 5.8], 12, 1, 25);
    stepDerailment(state, 0.25);
    const pose = derailmentToArticulatedPose(state);

    const frontFwdX = Math.sin(pose.frontSection.heading);
    const frontFwdZ = Math.cos(pose.frontSection.heading);
    const dx = pose.cabEye.x - pose.frontSection.x;
    const dz = pose.cabEye.z - pose.frontSection.z;
    expect(dx * frontFwdX + dz * frontFwdZ).toBeGreaterThan(4.5);

    const nozzle = tramLocalToWorld(pose, 9.3, 0.72);
    expect(Number.isFinite(nozzle.x)).toBe(true);
    expect(Number.isFinite(nozzle.z)).toBe(true);

    // Fresh derailment state after rerail starts unstopped with zero distance
    const fresh = startDerailment(buildStraightSections(0), [5.8, 5.8], 10, 1, 25);
    expect(fresh.stopped).toBe(false);
    expect(fresh.derailedDistanceM).toBe(0);
  });
});
