import { describe, expect, it, vi } from 'vitest';
import {
  PLATFORM_CORRIDOR_LX,
  PassengerSystem,
  TRAM_DOOR_CLEAR_WIDTH_M,
  TRAM_DOOR_INTERIOR_OFFSET_X,
  TRAM_DOOR_LOCAL_Z,
  TRAM_DOOR_SPREAD_HALF_M,
  TRAM_DOOR_THRESHOLD_OFFSET_X,
  TRAM_INTERIOR_FLOOR_Y,
  autocompleteDevCommand,
  buildCabDisplaySnapshot,
  buildInteriorPassengerSlots,
  computePedestrianPoseAngles,
  computePlatformFacingDoors,
  computeTargetStopPassengerCount,
  createDefaultCheatState,
  createEmptyPoseAngles,
  executeDevCommand,
  isPointInsidePlatformObstacles,
  parseDevCommand,
  resolveEffectiveSpeedLimitKmh,
  segmentIntersectsPlatformObstacles,
  shouldAgentHoldUmbrella,
  shouldAgentWearBeanie,
  type ArticulatedPose,
  type DevConsoleActions,
  type PedestrianPlatformInfo,
  type WiperMode,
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

const STOP_PLATFORM: PedestrianPlatformInfo = {
  stopId: 301,
  name: 'Náměstí Republiky',
  x: -2.45,
  z: 0,
  angle: Math.PI,
  width: 2.0,
  length: 22,
};

function makeMockDevActions(overrides: Partial<DevConsoleActions> = {}): DevConsoleActions {
  return {
    getStops: () => ['Hlavní nádraží', 'Náměstí Republiky'],
    teleportToStop: vi.fn(async () => 'Hlavní nádraží'),
    setSpeedKmh: vi.fn(() => 0),
    fillSand: vi.fn(),
    setTimePreset: vi.fn(),
    setTimeClock: vi.fn(),
    setWeather: vi.fn(),
    setTrafficEnabled: vi.fn(),
    setTrafficDensity: vi.fn(),
    setPedestrianDensity: vi.fn(),
    getPedestrianStatusLines: vi.fn(() => ['Cestující/chodci: active=12']),
    clearNearbyTraffic: vi.fn(() => ({ clearedTrams: 0, clearedCars: 0 })),
    spawnPorsche: vi.fn(() => ({ ok: true, message: 'ok' })),
    clearPorscheClones: vi.fn(() => 'cleared'),
    releasePorsche: vi.fn(() => 'released'),
    getPorscheStatusLines: vi.fn(() => []),
    listEvents: vi.fn(() => ({ seed: 1, events: [] })),
    teleportToEvent: vi.fn(async () => null),
    setWiperMode: vi.fn(),
    getWiperMode: vi.fn((): WiperMode => 'auto'),
    setCabSwayEnabled: vi.fn(),
    getCabSwayEnabled: vi.fn(() => true),
    getStatusLines: vi.fn(() => []),
    ...overrides,
  };
}

describe('Milestone 29 — Cab 3D effective speed limit sync', () => {
  it('propagates 30 km/h local curve limits and 15 km/h slow zones identically to buildCabDisplaySnapshot', () => {
    expect(
      resolveEffectiveSpeedLimitKmh({ trackSpeedLimitKmh: 30, slowZoneLimitKmh: null })
    ).toBe(30);
    expect(
      resolveEffectiveSpeedLimitKmh({ trackSpeedLimitKmh: 50, slowZoneLimitKmh: 15 })
    ).toBe(15);
    expect(
      resolveEffectiveSpeedLimitKmh({ trackSpeedLimitKmh: 30, localLimitKmh: 20 })
    ).toBe(20);
    expect(resolveEffectiveSpeedLimitKmh({ trackSpeedLimitKmh: Number.NaN })).toBe(50);

    const okSnap = buildCabDisplaySnapshot({
      speedKmh: 28,
      limitKmh: 30,
      notchIndex: 1,
      controller: 0.2,
      doorsOpen: false,
      magneticBrakeActive: false,
      sandingActive: false,
      sandLevel01: 1,
      wiperModeLabel: 'AUTO',
      upcomingStops: ['Stodolní'],
    });
    expect(okSnap.limitKmh).toBe(30);
    expect(okSnap.overspeed).toBe(false);
    expect(okSnap.overspeedSeverity).toBe('none');

    const warnSnap = buildCabDisplaySnapshot({
      speedKmh: 33,
      limitKmh: 30,
      notchIndex: 2,
      controller: 0.4,
      doorsOpen: false,
      magneticBrakeActive: false,
      sandingActive: false,
      sandLevel01: 1,
      wiperModeLabel: 'AUTO',
      upcomingStops: ['Stodolní'],
    });
    expect(warnSnap.limitKmh).toBe(30);
    expect(warnSnap.overspeed).toBe(true);
    expect(warnSnap.overspeedSeverity).toBe('warning');

    const dangerSnap = buildCabDisplaySnapshot({
      speedKmh: 38,
      limitKmh: 50,
      localLimitKmh: 30,
      notchIndex: 3,
      controller: 0.6,
      doorsOpen: false,
      magneticBrakeActive: false,
      sandingActive: false,
      sandLevel01: 1,
      wiperModeLabel: 'AUTO',
      upcomingStops: ['Stodolní'],
    });
    expect(dangerSnap.limitKmh).toBe(30);
    expect(dangerSnap.overspeed).toBe(true);
    expect(dangerSnap.overspeedSeverity).toBe('danger');
  });
});

describe('Milestone 29 — PassengerSystem state machine & safety abort', () => {
  it('routes waiting passengers to nearest actual articulated doors and boards through boarding phase', () => {
    const sys = new PassengerSystem();
    sys.registerPlatforms([STOP_PLATFORM]);
    const pose = makePose(0, 0, 0);
    const { doors } = computePlatformFacingDoors(pose, STOP_PLATFORM);
    expect(doors).toHaveLength(4);

    // Spawn waiting passengers on right-hand platform
    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose,
      timeOfDay: 'day',
      weather: 'clear',
    });
    const waitingCount = sys.getActiveAgents().length;
    expect(waitingCount).toBeGreaterThanOrEqual(3);

    // Open doors -> waiting agents target the closest real tram door
    sys.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: STOP_PLATFORM.stopId,
      pose,
      timeOfDay: 'day',
      weather: 'clear',
      tramPassengerCount: 24,
    });
    const walkers = sys.getActiveAgents().filter((a) => a.state === 'walking_to_door');
    expect(walkers.length).toBe(waitingCount);
    for (const w of walkers) {
      const matchesDoor = doors.some((d) => {
        const dx = w.targetX - d.thresholdX;
        const dz = w.targetZ - d.thresholdZ;
        const along = Math.abs(dx * d.tangentX + dz * d.tangentZ);
        const perp = Math.abs(dx * d.normalX + dz * d.normalZ);
        return along <= TRAM_DOOR_SPREAD_HALF_M + 0.01 && perp < 0.02;
      });
      expect(matchesDoor).toBe(true);
    }

    let sawBoarding = false;
    let sawAlighting = false;
    let boardedTotal = 0;
    let alightedTotal = 0;
    for (let i = 0; i < 140; i++) {
      const res = sys.step(0.1, {
        tramPos: pose.joint,
        tramNosePos: pose.cabEye,
        tramSpeedMs: 0,
        doorsOpen: true,
        activeStopId: STOP_PLATFORM.stopId,
        pose,
        timeOfDay: 'day',
        weather: 'clear',
        tramPassengerCount: 24,
      });
      boardedTotal += res.boardedDelta;
      alightedTotal += res.alightedDelta;
      for (const a of sys.getActiveAgents()) {
        if (a.state === 'boarding') sawBoarding = true;
        if (a.state === 'alighting') sawAlighting = true;
      }
    }
    expect(sawBoarding).toBe(true);
    expect(sawAlighting).toBe(true);
    expect(boardedTotal).toBe(waitingCount);
    expect(alightedTotal).toBeGreaterThanOrEqual(1);
    expect(alightedTotal).toBeLessThanOrEqual(24);
  });

  it('safely aborts boarding/approaching passengers back to waiting if doors close early', () => {
    const sys = new PassengerSystem();
    sys.registerPlatforms([STOP_PLATFORM]);
    const pose = makePose(0, 0, 0);

    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: STOP_PLATFORM.stopId,
      pose,
    });
    sys.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: STOP_PLATFORM.stopId,
      pose,
    });
    // Advance briefly so some agents approach or enter boarding
    for (let i = 0; i < 12; i++) {
      sys.step(0.1, {
        tramPos: pose.joint,
        tramNosePos: pose.cabEye,
        tramSpeedMs: 0,
        doorsOpen: true,
        activeStopId: STOP_PLATFORM.stopId,
        pose,
      });
    }

    // Close doors -> zero additional boarding and nobody stuck walking/boarding
    const closedRes = sys.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: STOP_PLATFORM.stopId,
      pose,
    });
    expect(closedRes.boardedDelta).toBe(0);
    expect(
      sys
        .getActiveAgents()
        .every((a) => a.state !== 'walking_to_door' && a.state !== 'boarding')
    ).toBe(true);
  });

  it('scales stop occupancy dynamically across day, dusk, night, and density modes', () => {
    for (let stopId = 1; stopId <= 20; stopId++) {
      const night = computeTargetStopPassengerCount(stopId, 'Testovací zastávka', 'night', 'auto');
      const day = computeTargetStopPassengerCount(stopId, 'Testovací zastávka', 'day', 'auto');
      const rush = computeTargetStopPassengerCount(stopId, 'Testovací zastávka', 'day', 'rush');
      const low = computeTargetStopPassengerCount(stopId, 'Testovací zastávka', 'day', 'low');
      expect(night).toBeGreaterThanOrEqual(0);
      expect(night).toBeLessThanOrEqual(3);
      expect(day).toBeGreaterThanOrEqual(3);
      expect(day).toBeLessThanOrEqual(12);
      expect(rush).toBeGreaterThanOrEqual(8);
      expect(low).toBeLessThanOrEqual(3);
    }

    const sys = new PassengerSystem();
    sys.registerPlatforms([STOP_PLATFORM]);
    const pose = makePose(0, 0, 0);
    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose,
      timeOfDay: 'night',
      densityMode: 'auto',
    });
    const nightCount = sys.getActiveAgents().length;
    expect(nightCount).toBeLessThanOrEqual(3);

    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose,
      timeOfDay: 'day',
      densityMode: 'rush',
    });
    expect(sys.getActiveAgents().length).toBeGreaterThan(nightCount);
  });
});

describe('Milestone 29 — Umbrellas, winter beanies, and speed-linked gait animation', () => {
  it('activates umbrellas exclusively in rain (~65-75% share) and more beanies in winter', () => {
    const sys = new PassengerSystem();
    const platforms: PedestrianPlatformInfo[] = Array.from({ length: 12 }, (_, i) => ({
      stopId: 500 + i,
      name: `Zastávka ${i}`,
      x: -2.45,
      z: i * 10,
      angle: Math.PI,
      width: 2.0,
      length: 20,
    }));
    sys.registerPlatforms(platforms);
    const pose = makePose(0, 60, 0);
    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose,
      timeOfDay: 'day',
      densityMode: 'rush',
      weather: 'rain',
    });

    const agents = sys.getActiveAgents();
    expect(agents.length).toBeGreaterThan(50);

    const clearUmbrellas = agents.filter((a) => shouldAgentHoldUmbrella(a, 'clear')).length;
    const winterUmbrellas = agents.filter((a) => shouldAgentHoldUmbrella(a, 'winter')).length;
    const rainUmbrellas = agents.filter((a) => shouldAgentHoldUmbrella(a, 'rain')).length;
    const share = rainUmbrellas / agents.length;

    expect(clearUmbrellas).toBe(0);
    expect(winterUmbrellas).toBe(0);
    expect(share).toBeGreaterThanOrEqual(0.58);
    expect(share).toBeLessThanOrEqual(0.82);

    const dayBeanies = agents.filter((a) => shouldAgentWearBeanie(a, 'clear')).length;
    const winterBeanies = agents.filter((a) => shouldAgentWearBeanie(a, 'winter')).length;
    expect(winterBeanies).toBeGreaterThan(dayBeanies);

    // Deterministic height range 1.62–1.86 m
    for (const a of agents) {
      expect(a.heightMeters).toBeGreaterThanOrEqual(1.62);
      expect(a.heightMeters).toBeLessThanOrEqual(1.86);
    }
  });

  it('couples leg/arm swing to currentSpeedMs and raises right arm when holding an umbrella', () => {
    const out = createEmptyPoseAngles();
    const idlePose = computePedestrianPoseAngles(
      {
        state: 'waiting',
        currentSpeedMs: 0,
        walkPhase: 1.2,
        idleSeed: 0.5,
        headYawOffset: 0.25,
        boardingProgress01: 0,
      },
      2.0,
      false,
      out
    );
    expect(idlePose.legSwingRad).toBe(0);
    expect(idlePose.headYawRad).toBeCloseTo(0.25);

    const walkPose = computePedestrianPoseAngles(
      {
        state: 'leaving',
        currentSpeedMs: 1.5,
        walkPhase: Math.PI * 0.5,
        idleSeed: 0.5,
        headYawOffset: 0,
        boardingProgress01: 0,
      },
      2.0,
      false,
      out
    );
    expect(Math.abs(walkPose.legSwingRad)).toBeGreaterThan(0.4);
    expect(walkPose.leftArmPitchRad).toBeCloseTo(-walkPose.legSwingRad * 0.78);

    const umbrellaPose = computePedestrianPoseAngles(
      {
        state: 'leaving',
        currentSpeedMs: 1.5,
        walkPhase: Math.PI * 0.5,
        idleSeed: 0.5,
        headYawOffset: 0,
        boardingProgress01: 0,
      },
      2.0,
      true,
      out
    );
    expect(umbrellaPose.rightArmPitchRad).toBeLessThan(-0.9);
  });
});

describe('Milestone 29 — Dev console peds command', () => {
  it('parses, autocompletes, executes peds without cheating, and resets density to auto', async () => {
    expect(parseDevCommand('peds')).toEqual({ kind: 'peds_status' });
    expect(parseDevCommand('peds status')).toEqual({ kind: 'peds_status' });
    expect(parseDevCommand('peds density rush')).toEqual({
      kind: 'peds_density',
      density: 'rush',
    });
    expect(parseDevCommand('peds density invalid').kind).toBe('error');

    expect(autocompleteDevCommand('pe', [])).toBe('peds');
    expect(autocompleteDevCommand('peds d', [])).toBe('peds density');
    expect(autocompleteDevCommand('peds density r', [])).toBe('peds density rush');

    const state = createDefaultCheatState();
    const actions = makeMockDevActions();

    const rushRes = await executeDevCommand('peds density rush', state, actions);
    expect(rushRes.ok).toBe(true);
    expect(state.pedestrianDensityMode).toBe('rush');
    expect(state.cheatedThisShift).toBe(false);
    expect(actions.setPedestrianDensity).toHaveBeenCalledWith('rush');

    const statusRes = await executeDevCommand('peds status', state, actions);
    expect(statusRes.ok).toBe(true);
    expect(statusRes.lines[0]).toContain('active=12');

    const badRes = await executeDevCommand('peds density mega', state, actions);
    expect(badRes.ok).toBe(false);

    const resetRes = await executeDevCommand('reset', state, actions);
    expect(resetRes.ok).toBe(true);
    expect(state.pedestrianDensityMode).toBe('auto');
    expect(actions.setPedestrianDensity).toHaveBeenCalledWith('auto');
  });
});

describe('Milestone 29.1 — Full-scale boarding, exact doors, and shelter clearance', () => {
  it('keeps bodyScale === 1.0 during boarding/alighting and smoothly blends feet to tram interior floor', () => {
    const out = createEmptyPoseAngles();
    for (const state of ['boarding', 'alighting'] as const) {
      for (const prog of [0, 0.25, 0.5, 0.85, 1]) {
        const p = computePedestrianPoseAngles(
          {
            state,
            currentSpeedMs: 1.45,
            walkPhase: 0.7,
            idleSeed: 0.2,
            headYawOffset: 0,
            boardingProgress01: prog,
          },
          1.2,
          false,
          out
        );
        expect(p.bodyScale).toBe(1.0);
      }
    }

    const sys = new PassengerSystem();
    sys.registerPlatforms([STOP_PLATFORM]);
    const pose = makePose(0, 0, 0);
    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: STOP_PLATFORM.stopId,
      pose,
    });

    let maxBoardBlend = 0;
    let sawAlightStartHigh = false;
    let sawAlightDropLow = false;
    const minPlatformY = 0.28;
    for (let i = 0; i < 90; i++) {
      sys.step(0.1, {
        tramPos: pose.joint,
        tramNosePos: pose.cabEye,
        tramSpeedMs: 0,
        doorsOpen: true,
        activeStopId: STOP_PLATFORM.stopId,
        pose,
        tramModelId: 'stadler_nova',
      });
      for (const a of sys.getActiveAgents()) {
        expect(a.tramFloorBlend01).toBeGreaterThanOrEqual(0);
        expect(a.tramFloorBlend01).toBeLessThanOrEqual(1);
        const footY = minPlatformY + (TRAM_INTERIOR_FLOOR_Y - minPlatformY) * a.tramFloorBlend01;
        expect(footY).toBeGreaterThanOrEqual(minPlatformY);
        if (a.state === 'boarding') {
          maxBoardBlend = Math.max(maxBoardBlend, a.tramFloorBlend01);
        }
        if (a.state === 'alighting') {
          if (a.tramFloorBlend01 > 0.7) sawAlightStartHigh = true;
          if (a.tramFloorBlend01 < 0.4) sawAlightDropLow = true;
        }
      }
    }
    expect(maxBoardBlend).toBeGreaterThan(0.5);
    expect(sawAlightStartHigh).toBe(true);
    expect(sawAlightDropLow).toBe(true);
  });

  it('aligns doorWorldTargets precisely to actual doorway openings in both travel directions', () => {
    for (const heading of [0, Math.PI]) {
      const pose = makePose(0, 0, heading);
      const { side, doors } = computePlatformFacingDoors(pose, STOP_PLATFORM, 'stadler_nova');
      expect(doors).toHaveLength(4);
      for (const d of doors) {
        const sec = d.section === 'front' ? pose.frontSection : pose.rearSection;
        const c = Math.cos(sec.heading);
        const s = Math.sin(sec.heading);
        const tdx = d.thresholdX - sec.x;
        const tdz = d.thresholdZ - sec.z;
        const tLocalX = tdx * c - tdz * s;
        const tLocalZ = tdx * s + tdz * c;

        const idx = d.interiorX - sec.x;
        const idz = d.interiorZ - sec.z;
        const iLocalX = idx * c - idz * s;
        const iLocalZ = idx * s + idz * c;

        expect(TRAM_DOOR_LOCAL_Z).toContain(d.localZ);
        expect(d.doorWidth).toBe(TRAM_DOOR_CLEAR_WIDTH_M);
        expect(d.interiorY).toBe(TRAM_INTERIOR_FLOOR_Y);
        expect(tLocalZ).toBeCloseTo(d.localZ, 4);
        expect(iLocalZ).toBeCloseTo(d.localZ, 4);
        expect(tLocalX).toBeCloseTo(side * TRAM_DOOR_THRESHOLD_OFFSET_X, 4);
        expect(iLocalX).toBeCloseTo(side * TRAM_DOOR_INTERIOR_OFFSET_X, 4);
        expect(d.inwardNormalX).toBeCloseTo(-d.normalX, 5);
        expect(d.inwardNormalZ).toBeCloseTo(-d.normalZ, 5);
      }
    }
  });

  it('keeps waiting spots and walking/leaving corridors strictly clear of shelter and totem obstacles', () => {
    const sys = new PassengerSystem();
    sys.registerPlatforms([STOP_PLATFORM]);
    const pose = makePose(0, 0, 0);

    sys.step(0.05, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: false,
      activeStopId: null,
      pose,
      timeOfDay: 'day',
      densityMode: 'rush',
    });

    for (const a of sys.getActiveAgents()) {
      expect(isPointInsidePlatformObstacles(STOP_PLATFORM, a.x, a.z)).toBe(false);
    }

    sys.step(0.1, {
      tramPos: pose.joint,
      tramNosePos: pose.cabEye,
      tramSpeedMs: 0,
      doorsOpen: true,
      activeStopId: STOP_PLATFORM.stopId,
      pose,
    });

    // Check every planned corridor path segment (waiting -> via -> door, and runners)
    for (const a of sys.getActiveAgents()) {
      if (a.state === 'walking_to_door' || a.state === 'running_to_door') {
        if (a.hasViaWaypoint) {
          expect(
            segmentIntersectsPlatformObstacles(STOP_PLATFORM, a.x, a.z, a.viaX, a.viaZ)
          ).toBe(false);
          expect(
            segmentIntersectsPlatformObstacles(STOP_PLATFORM, a.viaX, a.viaZ, a.targetX, a.targetZ)
          ).toBe(false);
        } else {
          expect(
            segmentIntersectsPlatformObstacles(STOP_PLATFORM, a.x, a.z, a.targetX, a.targetZ)
          ).toBe(false);
        }
      }
    }
    expect(PLATFORM_CORRIDOR_LX).toBeLessThan(0);

    // Advance so alighting/leaving agents walk out along the open corridor — never inside shelter
    for (let i = 0; i < 45; i++) {
      sys.step(0.1, {
        tramPos: pose.joint,
        tramNosePos: pose.cabEye,
        tramSpeedMs: 0,
        doorsOpen: true,
        activeStopId: STOP_PLATFORM.stopId,
        pose,
      });
      for (const a of sys.getActiveAgents()) {
        if (a.state === 'waiting' || a.state === 'leaving' || a.state === 'walking_to_door') {
          expect(isPointInsidePlatformObstacles(STOP_PLATFORM, a.x, a.z)).toBe(false);
        }
      }
    }
  });
});

describe('Milestone 29.2 — Unified sculpted characters & unique faces', () => {
  it('gives interior and outdoor passengers diverse unique faces, hairstyles, and body proportions', () => {
    const slots = buildInteriorPassengerSlots();
    const faces = new Set(slots.map((s) => s.faceIndex));
    const styles = new Set(slots.map((s) => s.hairStyle));
    const coats = new Set(slots.map((s) => s.colorHex));
    expect(faces.size).toBeGreaterThanOrEqual(8);
    expect(styles.size).toBe(3);
    expect(coats.size).toBeGreaterThanOrEqual(8);

    // Every passenger has valid proportions & face index in 0..15
    const signatures = new Set<string>();
    for (const s of slots) {
      expect(s.faceIndex).toBeGreaterThanOrEqual(0);
      expect(s.faceIndex).toBeLessThanOrEqual(15);
      expect(s.heightScale).toBeGreaterThan(0.9);
      expect(s.heightScale).toBeLessThan(1.1);
      expect(s.shoulderScale).toBeGreaterThan(0.88);
      expect(s.shoulderScale).toBeLessThan(1.12);
      signatures.add(`${s.faceIndex}|${s.hairStyle}|${s.colorHex}|${s.skinHex}|${s.hairHex}`);
    }
    // Every single slot has a unique visual combination
    expect(signatures.size).toBe(slots.length);
  });
});
