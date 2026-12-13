import { describe, expect, it } from 'vitest';
import {
  CAREER_RANKS,
  MISSIONS,
  MissionProgressTracker,
  applyCareerXp,
  applyChallengeRewards,
  computeShiftXp,
  createDefaultCareerState,
  createDefaultSaveData,
  earningsMultiplier,
  evaluateChallenges,
  getActiveChallenges,
  getMissionById,
  getRankForXp,
  isAtmosphereUnlocked,
  isLineUnlocked,
  isTramUnlocked,
  loadSaveData,
  parseSaveData,
  saveGameData,
  serializeSaveData,
  type SaveStorage,
} from '../src/core/index.ts';

function createMemoryStorage(): SaveStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe('DPO career, ranks, missions, daily challenges and save persistence', () => {
  it('computes shift XP and handles rank promotions across all 6 rank boundaries', () => {
    const xp = computeShiftXp({ grade: 'A', stopsServiced: 6, passengers: 42, taskXp: 40 });
    // 50 + 60 + 120 + 8 + 40 = 278
    expect(xp).toBe(278);

    expect(getRankForXp(0).level).toBe(1);
    expect(getRankForXp(299).level).toBe(1);
    expect(getRankForXp(300).level).toBe(2);
    expect(getRankForXp(800).level).toBe(3);
    expect(getRankForXp(1500).level).toBe(4);
    expect(getRankForXp(2500).level).toBe(5);
    expect(getRankForXp(4000).level).toBe(6);
    expect(CAREER_RANKS[5].goldBadge).toBe(true);

    let career = createDefaultCareerState('2026-12-13');
    const promo = applyCareerXp(career, 320, { kmDriven: 4.5, shiftsCompleted: 1 });
    expect(promo.promoted).toBe(true);
    expect(promo.newRank.level).toBe(2);
    expect(promo.unlocked).toContain('VarioLF');
    expect(promo.career.stats.kmDriven).toBeCloseTo(4.5, 5);
  });

  it('enforces career unlocks vs unrestricted sandbox mode and level-5 earnings multiplier', () => {
    const lvl1 = createDefaultCareerState('2026-12-13');
    expect(isTramUnlocked('t3_solo', lvl1, 'career')).toBe(true);
    expect(isTramUnlocked('vario_lf', lvl1, 'career')).toBe(false);
    expect(isTramUnlocked('stadler_nova', lvl1, 'career')).toBe(false);
    expect(isLineUnlocked('1', lvl1, 'career')).toBe(true);
    expect(isLineUnlocked('4', lvl1, 'career')).toBe(false);
    expect(isAtmosphereUnlocked('night', lvl1, 'career')).toBe(false);
    expect(isAtmosphereUnlocked('winter', lvl1, 'career')).toBe(false);

    // Sandbox keeps all trams, lines, and atmospheres unlocked at level 1
    expect(isTramUnlocked('stadler_nova', lvl1, 'sandbox')).toBe(true);
    expect(isLineUnlocked('8', lvl1, 'sandbox')).toBe(true);
    expect(isAtmosphereUnlocked('winter', lvl1, 'sandbox')).toBe(true);

    const lvl4 = { ...lvl1, xp: 1500 };
    expect(isTramUnlocked('stadler_nova', lvl4, 'career')).toBe(true);
    expect(isAtmosphereUnlocked('night', lvl4, 'career')).toBe(true);
    expect(isAtmosphereUnlocked('winter', lvl4, 'career')).toBe(true);
    expect(earningsMultiplier(lvl4)).toBe(1.0);

    const lvl5 = { ...lvl1, xp: 2500 };
    expect(earningsMultiplier(lvl5)).toBe(1.25);
  });

  it('evaluates mission stars (0..3) and fails m6 immediately on derailment or collision', () => {
    expect(MISSIONS).toHaveLength(6);
    const m1 = getMissionById('m1_first_shift')!;

    // 3 stars: all objectives + grade A + 0 violations
    const t3 = new MissionProgressTracker(m1);
    t3.record({ type: 'bell' });
    t3.record({ type: 'cleanSalon' });
    t3.updateCounters({ stopsServiced: 4, collisionsCount: 0, derailmentsCount: 0 });
    const res3 = t3.finalize({ grade: 'A', precision01: 0.95, derailments: 0, collisions: 0, violationsCount: 0 });
    expect(res3.passed).toBe(true);
    expect(res3.stars).toBe(3);

    // 2 stars: grade B
    const res2 = t3.finalize({ grade: 'B', precision01: 0.85, derailments: 0, collisions: 0, violationsCount: 0 });
    expect(res2.stars).toBe(2);

    // 1 star: grade C
    const res1 = t3.finalize({ grade: 'C', precision01: 0.75, derailments: 0, collisions: 0, violationsCount: 0 });
    expect(res1.stars).toBe(1);

    // 0 stars: missing cleanSalon
    const t0 = new MissionProgressTracker(m1);
    t0.record({ type: 'bell' });
    t0.updateCounters({ stopsServiced: 4 });
    expect(t0.finalize({ grade: 'A', precision01: 1, derailments: 0, collisions: 0 }).stars).toBe(0);

    // m6 fails on derailment even if precision/grade were otherwise good
    const m6 = getMissionById('m6_master_exam')!;
    const t6 = new MissionProgressTracker(m6);
    t6.updateCounters({ stopsServiced: 6, onTimeStops: 6, derailmentsCount: 1 });
    const r6 = t6.finalize({ grade: 'A', precision01: 1, derailments: 1, collisions: 0 });
    expect(r6.passed).toBe(false);
    expect(r6.stars).toBe(0);
  });

  it('selects 3 deterministic daily challenges and avoids duplicate daily payouts', () => {
    const day1a = getActiveChallenges('2026-12-13');
    const day1b = getActiveChallenges('2026-12-13');
    expect(day1a).toHaveLength(3);
    expect(day1a.map((c) => c.id)).toEqual(day1b.map((c) => c.id));

    const hitIds = evaluateChallenges(day1a, {
      sandUsedInSlippery: true,
      derailmentsCount: 0,
      collisionsCount: 0,
      cleanedAtTerminus: true,
      passengersCarried: 70,
      averageComfort: 94,
      onTimeStops: 6,
      izsYieldBonuses: 1,
      blinkerBonuses: 3,
      firstAidDone: true,
    });
    expect(hitIds.length).toBe(3);

    const startCareer = createDefaultCareerState('2026-12-13');
    const firstGrant = applyChallengeRewards(startCareer, '2026-12-13', hitIds);
    expect(firstGrant.xp).toBeGreaterThan(0);
    expect(firstGrant.czk).toBeGreaterThan(0);

    // Re-applying on same date gives zero duplicate reward
    const secondGrant = applyChallengeRewards(firstGrant.career, '2026-12-13', hitIds);
    expect(secondGrant.xp).toBe(0);
    expect(secondGrant.czk).toBe(0);
  });

  it('persists career in saveManager roundtrip and stays backwards-compatible with v1 saves without career', () => {
    const storage = createMemoryStorage();
    const base = createDefaultSaveData();
    const career = applyCareerXp(createDefaultCareerState('2026-12-13'), 950, {
      kmDriven: 12.4,
      passengersCarried: 85,
      firstAidCount: 1,
      tasksCompleted: 3,
      shiftsCompleted: 2,
      lineGrade: { lineId: '1', grade: 'A' },
    }).career;

    saveGameData(storage, {
      ...base,
      career: { ...career, missionStars: { m1_first_shift: 3 } },
    });

    const loaded = loadSaveData(storage);
    expect(loaded?.career?.xp).toBe(950);
    expect(loaded?.career?.stats.firstAidCount).toBe(1);
    expect(loaded?.career?.stats.bestGrades['1']).toBe('A');
    expect(loaded?.career?.missionStars['m1_first_shift']).toBe(3);

    // Legacy v1 save without career field still parses cleanly
    const legacyJson = serializeSaveData(base);
    const parsedLegacy = parseSaveData(legacyJson);
    expect(parsedLegacy).not.toBeNull();
    expect(parsedLegacy?.career).toBeUndefined();
  });
});
