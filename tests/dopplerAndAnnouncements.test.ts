/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  DOPPLER_RATIO_MAX,
  DOPPLER_RATIO_MIN,
  DPO_LINES,
  buildAnnouncementSequence,
  computeDopplerRatio,
  computeRadialVelocity,
  createIzsTrackerState,
  evaluatePlayerIzsInteraction,
  normalizeStopSlug,
  type AiCarState,
  type AnnouncementManifest,
} from '../src/core/index.ts';
import manifestJson from '../public/assets/audio/announcements/manifest.json';

const announcementMp3s = import.meta.glob<string>(
  '../public/assets/audio/announcements/*.mp3',
  { query: '?url', import: 'default', eager: true }
);

describe('Milestone 17 — Fixed IZS Doppler physics & human Czech DPO announcements', () => {
  it('computes accurate radial velocity & clamped Doppler ratios for approaching/receding IZS', () => {
    expect(computeDopplerRatio(0)).toBe(1.0);
    expect(computeDopplerRatio(15)).toBeGreaterThan(1.0);
    expect(computeDopplerRatio(-15)).toBeLessThan(1.0);
    expect(computeDopplerRatio(250)).toBe(DOPPLER_RATIO_MAX);
    expect(computeDopplerRatio(-250)).toBe(DOPPLER_RATIO_MIN);

    // Ambulance at z = 40 driving north toward listener at origin (v_z = -15) -> positive radial velocity
    const vrApproach = computeRadialVelocity(
      { x: 0, z: 40 },
      { x: 0, z: -15 },
      { x: 0, z: 0 },
      { x: 0, z: 0 }
    );
    expect(vrApproach).toBeGreaterThan(14.5);

    // Ambulance at z = -40 driving away (v_z = -15) -> negative radial velocity
    const vrRecede = computeRadialVelocity(
      { x: 0, z: -40 },
      { x: 0, z: -15 },
      { x: 0, z: 0 },
      { x: 0, z: 0 }
    );
    expect(vrRecede).toBeLessThan(-14.5);

    // Integration check via evaluatePlayerIzsInteraction
    const tracker = createIzsTrackerState();
    const amb: AiCarState = {
      id: 1,
      roadId: 1,
      laneId: '1:1',
      kind: 'van',
      colorHex: 0xfacc15,
      direction: 1,
      distanceAlongRoad: 20,
      speedMs: 14,
      maxSpeedMs: 14.8,
      x: 0,
      z: 35,
      heading: Math.PI, // heading along -Z toward origin
      braking: false,
      isEmergency: true,
      emergencyKind: 'ambulance',
      sirenPhase: 0,
    };
    const approachingEval = evaluatePlayerIzsInteraction({ x: 0, z: 0 }, 0, [amb], tracker);
    expect(approachingEval.radialVelocityMs).toBeGreaterThan(10);

    amb.z = -35;
    const recedingEval = evaluatePlayerIzsInteraction({ x: 0, z: 0 }, 0, [amb], tracker);
    expect(recedingEval.radialVelocityMs).toBeLessThan(-10);
  });

  it('ships valid DPO Czech MP3 announcement clips & manifest for all phrases and line stops', () => {
    const manifest = manifestJson as unknown as AnnouncementManifest;
    expect(manifest.voice).toBe('cs-CZ-VlastaNeural');

    for (const phraseId of [
      'next_stop',
      'request_stop',
      'doors_closing',
      'terminus',
      'transfer',
    ] as const) {
      const fileName = manifest.phrases[phraseId];
      expect(fileName).toBeTruthy();
      expect(
        announcementMp3s[`../public/assets/audio/announcements/${fileName}`]
      ).toBeTruthy();
    }

    for (const line of DPO_LINES) {
      for (const stopName of line.stopNames) {
        const seq = buildAnnouncementSequence(manifest, stopName, { isTerminus: false });
        expect(seq.length).toBe(2);
        const stopFile = manifest.stops[normalizeStopSlug(stopName)];
        expect(stopFile).toBeTruthy();
        expect(
          announcementMp3s[`../public/assets/audio/announcements/${stopFile}`]
        ).toBeTruthy();
      }
    }

    // Unknown stop cleanly returns [] so engine falls back to Web Speech API
    expect(buildAnnouncementSequence(manifest, 'Neexistující Zastávka XYZ')).toEqual([]);
  });
});
