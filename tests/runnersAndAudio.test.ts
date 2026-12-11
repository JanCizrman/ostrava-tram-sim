import { describe, expect, it } from 'vitest';
import {
  PedestrianSimulation,
  TramAudioEngine,
  computeCurveSquealGain,
  computeTractionFreqHz,
  formatNextStopAnnouncement,
  type ArticulatedPose,
  type PedestrianPlatformInfo,
} from '../src/core/index.ts';

function makeStopPose(): ArticulatedPose {
  return {
    joint: { x: 0, z: 0, heading: 0 },
    frontSection: { x: 0, z: 6.2, heading: 0 },
    rearSection: { x: 0, z: -6.2, heading: 0 },
    cabEye: { x: 0, z: 11.3, heading: 0 },
  };
}

describe('Milestone 12 — Running passengers & safe DPO audio engine', () => {
  const platform: PedestrianPlatformInfo = {
    stopId: 501,
    name: 'Stodolní',
    x: 2.5,
    z: 0,
    angle: 0,
    width: 2.0,
    length: 26,
  };

  it('spawns 1-2 running passengers when doors open and awards runnerBoardedDelta if driver waits', () => {
    const sim = new PedestrianSimulation();
    sim.registerPlatforms([platform]);
    const pose = makeStopPose();

    sim.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: platform.stopId,
      pose,
    });

    // Open doors -> should spawn runners in 'running_to_door'
    sim.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: platform.stopId,
      pose,
    });

    const runners = sim.getActiveAgents().filter((a) => a.isRunner);
    expect(runners.length).toBeGreaterThanOrEqual(1);
    expect(runners.length).toBeLessThanOrEqual(2);
    expect(runners.every((r) => r.state === 'running_to_door')).toBe(true);

    // Driver waits 8 seconds -> runners catch the tram
    let runnerBoarded = 0;
    for (let i = 0; i < 80; i++) {
      const res = sim.step(0.1, {
        tramPos: pose.joint,
        tramNosePos: pose.cabEye,
        tramSpeedMs: 0,
        doorsOpen: true,
        activeStopId: platform.stopId,
        pose,
      });
      runnerBoarded += res.runnerBoardedDelta;
    }
    expect(runnerBoarded).toBe(runners.length);
  });

  it('stops running passengers safely clear of tram when driver closes doors early', () => {
    const sim = new PedestrianSimulation();
    sim.registerPlatforms([platform]);
    const pose = makeStopPose();

    sim.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: platform.stopId,
      pose,
    });

    // Open doors briefly so runners start running
    sim.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: platform.stopId,
      pose,
    });
    sim.step(0.5, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: platform.stopId,
      pose,
    });

    // Close doors early -> runners must stop safely outside the tram
    sim.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: platform.stopId,
      pose,
    });

    const missed = sim.getActiveAgents().filter((a) => a.isRunner && a.state === 'missed_stopped');
    expect(missed.length).toBeGreaterThanOrEqual(1);
    for (const r of missed) {
      expect(r.x).toBeGreaterThan(1.4); // Clear of tram side (x <= 1.23)
    }
  });

  it('initializes and executes TramAudioEngine & DPO announcements safely in headless Node', () => {
    expect(formatNextStopAnnouncement('Stodolní')).toBe('Příští zastávka: Stodolní');
    expect(computeCurveSquealGain(10, 22)).toBeGreaterThan(0);
    expect(computeCurveSquealGain(10, 120)).toBe(0);
    expect(computeTractionFreqHz(10, 0.75).freqA).toBeGreaterThan(200);

    const engine = new TramAudioEngine();
    expect(() => engine.unlock()).not.toThrow();
    expect(engine.isUnlocked()).toBe(false);
    expect(() =>
      engine.update({
        dt: 0.016,
        speedMs: 8,
        controller: 0.5,
        braking: false,
        magneticBrake: false,
        inSwitchZone: true,
        curveRadiusMeters: 25,
      })
    ).not.toThrow();
    expect(() => engine.playBell()).not.toThrow();
    expect(() => engine.playDoorOpen()).not.toThrow();
    expect(() => engine.playDoorWarning()).not.toThrow();

    const ann = engine.announceNextStop('Náměstí Republiky');
    expect(ann.text).toBe('Příští zastávka: Náměstí Republiky');
    expect(engine.toggleMute()).toBe(true);
    expect(engine.isMuted()).toBe(true);
    expect(engine.toggleMute()).toBe(false);
    expect(() => engine.dispose()).not.toThrow();
  });
});
