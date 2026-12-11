import { describe, expect, it } from 'vitest';
import {
  buildTramSectionObbs,
  checkObbOverlap,
  computeIdmAcceleration,
  createIzsTrackerState,
  detectTramCollisions,
  evaluateDerailment,
  evaluatePlayerIzsInteraction,
  type AiCarState,
  type ArticulatedPose,
} from '../src/core/index.ts';

describe('Phase 5 — OBB/SAT collisions, derailment, IDM traffic, and IZS interaction', () => {
  it('detects 2D OBB/SAT intersections accurately for rotated articulated tram sections', () => {
    // Two parallel adjacent boxes separated laterally -> no overlap
    expect(
      checkObbOverlap(
        { cx: 0, cz: 0, halfWidth: 1.2, halfLength: 5.5, heading: 0 },
        { cx: 3.1, cz: 0, halfWidth: 1.2, halfLength: 5.5, heading: 0 }
      )
    ).toBe(false);

    // Rotated car encroaching on tram corner -> overlap
    expect(
      checkObbOverlap(
        { cx: 0, cz: 0, halfWidth: 1.2, halfLength: 5.5, heading: 0 },
        { cx: 2.0, cz: 4.5, halfWidth: 0.9, halfLength: 2.1, heading: Math.PI / 4 }
      )
    ).toBe(true);

    // Articulated tram produces 2 separate section OBBs; solo produces 1
    const pose: ArticulatedPose = {
      frontSection: { x: 0, z: 6, heading: 0.1 },
      rearSection: { x: -1.5, z: -6, heading: -0.25 },
      joint: { x: -0.4, z: 0, heading: 0 },
      cabEye: { x: 0.5, z: 11, heading: 0.1 },
    };
    const artObbs = buildTramSectionObbs(pose, 'stadler_nova');
    const soloObbs = buildTramSectionObbs(pose, 't3_solo');
    expect(artObbs.length).toBe(2);
    expect(soloObbs.length).toBe(1);

    const carAtRear: AiCarState = {
      id: 9,
      roadId: 1,
      laneId: '1:1',
      kind: 'sedan',
      colorHex: 0x334155,
      direction: 1,
      distanceAlongRoad: 10,
      speedMs: 0,
      maxSpeedMs: 12,
      x: -2.4,
      z: -7.0,
      heading: 0,
      braking: true,
    };
    const hit = detectTramCollisions(artObbs, [carAtRear], [], [], false);
    expect(hit).not.toBeNull();
    expect(hit?.kind).toBe('car');

    // Immunity suppresses collision event during 3 s recovery window
    expect(detectTramCollisions(artObbs, [carAtRear], [], [], true)).toBeNull();
  });

  it('triggers warning first and derailment at higher overspeed in switches/sharp loops', () => {
    // Simulation mode: 15 km/h switch at 28 km/h (+13) -> warning only
    const simWarn = evaluateDerailment(28, 15, true, 50, 'simulation');
    expect(simWarn.warning).toBe(true);
    expect(simWarn.derailed).toBe(false);

    // Simulation mode: 15 km/h switch at 36 km/h (+21) -> derailed
    const simDerail = evaluateDerailment(36, 15, true, 50, 'simulation');
    expect(simDerail.derailed).toBe(true);

    // Standard mode tolerates +21 km/h with warning, derails at +28 km/h
    const stdWarn = evaluateDerailment(36, 15, true, 50, 'standard');
    expect(stdWarn.warning).toBe(true);
    expect(stdWarn.derailed).toBe(false);
    expect(evaluateDerailment(44, 15, false, 20, 'standard').derailed).toBe(true);
  });

  it('computes smooth IDM deceleration for closing gaps and evaluates IZS yield/blocking', () => {
    // Free road acceleration
    expect(computeIdmAcceleration(2, 12, 50, 0)).toBeGreaterThan(1.0);
    // Closing rapidly on stopped lead car -> strong negative braking deceleration
    expect(computeIdmAcceleration(11, 12, 6, 11)).toBeLessThan(-3.0);

    const tracker = createIzsTrackerState();
    const amb: AiCarState = {
      id: 1,
      roadId: 1,
      laneId: '1:1',
      kind: 'van',
      colorHex: 0xf8fafc,
      direction: 1,
      distanceAlongRoad: 20,
      speedMs: 14,
      maxSpeedMs: 14.8,
      x: 0,
      z: 35,
      heading: Math.PI,
      braking: false,
      isEmergency: true,
      emergencyKind: 'ambulance',
      sirenPhase: 0,
    };

    // Player slows down (< 20 km/h) when ambulance is 35 m away -> warning active, yielding tracked
    const evalClose = evaluatePlayerIzsInteraction({ x: 0, z: 0 }, 2.0, [amb], tracker);
    expect(evalClose.warningActive).toBe(true);
    expect(evalClose.bonusAwarded).toBe(false);

    // Ambulance passes safely > 55 m away -> yield bonus awarded
    amb.z = -58;
    const evalPassed = evaluatePlayerIzsInteraction({ x: 0, z: 0 }, 2.0, [amb], tracker);
    expect(evalPassed.bonusAwarded).toBe(true);
    expect(evalPassed.warningActive).toBe(false);
  });
});
