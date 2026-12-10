import { describe, expect, it } from 'vitest';
import {
  PedestrianSimulation,
  computePlatformFacingDoors,
  type ArticulatedPose,
  type PedestrianPlatformInfo,
} from '../src/core/index.ts';

function makePose(x: number, z: number, heading = 0): ArticulatedPose {
  const sinH = Math.sin(heading);
  const cosH = Math.cos(heading);
  return {
    frontSection: { x: x + sinH * 6.2, z: z + cosH * 6.2, heading },
    rearSection: { x: x - sinH * 6.2, z: z - cosH * 6.2, heading },
    joint: { x, z, heading },
    cabEye: { x: x + sinH * 11.3, z: z + cosH * 11.3, heading },
  };
}

const NEAR_PLATFORM: PedestrianPlatformInfo = {
  stopId: 101,
  name: 'Náměstí Republiky',
  // Tram at (0, 0, heading=0) faces +Z; local -X is right side -> x = -2.45 is side -1
  x: -2.45,
  z: 0,
  angle: Math.PI, // local -X faces +X (toward track)
  width: 2.0,
  length: 18,
};

const FAR_PLATFORM: PedestrianPlatformInfo = {
  stopId: 202,
  name: 'Poruba',
  x: 320,
  z: 320,
  angle: 0,
  width: 2.0,
  length: 16,
};

describe('3D Pedestrian Simulation (waiting, boarding, alighting, safety abort)', () => {
  it('computes the exact platform-facing side and 4 door world positions', () => {
    const pose = makePose(0, 0, 0);
    const rightSide = computePlatformFacingDoors(pose, NEAR_PLATFORM);
    expect(rightSide.side).toBe(-1);
    expect(rightSide.doors).toHaveLength(4);
    expect(rightSide.doors.every((d) => d.x < 0)).toBe(true);

    const leftPlatform: PedestrianPlatformInfo = { ...NEAR_PLATFORM, x: 2.45, angle: 0 };
    const leftSide = computePlatformFacingDoors(pose, leftPlatform);
    expect(leftSide.side).toBe(1);
    expect(leftSide.doors.every((d) => d.x > 0)).toBe(true);
  });

  it('spawns 3-12 waiting pedestrians only at platforms within 180m', () => {
    const sim = new PedestrianSimulation();
    sim.registerPlatforms([NEAR_PLATFORM, FAR_PLATFORM]);
    const pose = makePose(0, 0, 0);

    sim.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose,
    });

    const agents = sim.getActiveAgents();
    expect(agents.length).toBeGreaterThanOrEqual(3);
    expect(agents.length).toBeLessThanOrEqual(12);
    expect(agents.every((a) => a.stopId === NEAR_PLATFORM.stopId)).toBe(true);
    expect(agents.every((a) => a.state === 'waiting')).toBe(true);
  });

  it('aborts walking_to_door immediately when doors close early or tram moves', () => {
    const sim = new PedestrianSimulation();
    sim.registerPlatforms([NEAR_PLATFORM]);
    const pose = makePose(0, 0, 0);

    // Spawn while closed
    sim.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: NEAR_PLATFORM.stopId,
      pose,
    });

    // Open doors -> waiting pedestrians start walking toward open doors
    sim.step(0.25, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: NEAR_PLATFORM.stopId,
      pose,
    });
    expect(sim.getActiveAgents().some((a) => a.state === 'walking_to_door')).toBe(true);

    // Close doors mid-walk -> must immediately freeze back to waiting, zero boarding
    const abortRes = sim.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: NEAR_PLATFORM.stopId,
      pose,
    });
    expect(abortRes.boardedDelta).toBe(0);
    expect(
      sim.getActiveAgents().every((a) => a.state !== 'walking_to_door' && a.state !== 'boarded')
    ).toBe(true);

    // Moving tram with closed doors must never board anyone
    const movingRes = sim.step(0.5, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 3.5,
      doorsOpen: false,
      activeStopId: NEAR_PLATFORM.stopId,
      pose,
    });
    expect(movingRes.boardedDelta).toBe(0);
  });

  it('completes full boarding (waiting -> walking_to_door -> boarded) and alighting (alighting -> leaving)', () => {
    const sim = new PedestrianSimulation();
    sim.registerPlatforms([NEAR_PLATFORM]);
    const pose = makePose(0, 0, 0);

    // Initial spawn
    sim.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: NEAR_PLATFORM.stopId,
      pose,
    });
    const initialWaiting = sim.getActiveAgents().length;

    let totalBoarded = 0;
    let totalAlighted = 0;
    let sawAlighting = false;
    let sawLeaving = false;

    for (let i = 0; i < 130; i++) {
      const res = sim.step(0.12, {
        tramPos: pose.joint,
        tramNosePos: pose.cabEye,
        tramSpeedMs: 0,
        doorsOpen: true,
        activeStopId: NEAR_PLATFORM.stopId,
        pose,
      });
      totalBoarded += res.boardedDelta;
      totalAlighted += res.alightedDelta;
      for (const a of sim.getActiveAgents()) {
        if (a.state === 'alighting') sawAlighting = true;
        if (a.state === 'leaving') sawLeaving = true;
      }
    }

    expect(totalBoarded).toBe(initialWaiting);
    expect(totalAlighted).toBeGreaterThanOrEqual(2);
    expect(totalAlighted).toBeLessThanOrEqual(6);
    expect(sawAlighting).toBe(true);
    expect(sawLeaving).toBe(true);
    // After 15.6s, all boarded & alighted pedestrians have cleared the platform
    expect(sim.getActiveAgents().length).toBe(0);
  });
});
