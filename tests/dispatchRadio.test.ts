/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import {
  DISPATCH_SUBTITLE_TAIL_SEC,
  DispatchAudioManager,
  TramAudioEngine,
  getDispatchPriority,
  resolveDispatchAssetUrl,
  selectScheduleFeedbackEntryIds,
  selectShiftStartEntryId,
  type DispatchManifestEntry,
} from '../src/core/index.ts';
import dispatchManifestJson from '../public/assets/audio/dispatch/manifest.json';

const dispatchWavFiles = import.meta.glob<string>('../public/assets/audio/dispatch/*.wav', {
  query: '?url',
  import: 'default',
  eager: true,
});

const MANIFEST = dispatchManifestJson as readonly DispatchManifestEntry[];

describe('Milestone 19 — DPO Dispatch Radio integration', () => {
  it('validates all 26 manifest entries and normalizes relative WAV URLs without duplicating paths', () => {
    expect(MANIFEST.length).toBe(26);

    for (const entry of MANIFEST) {
      expect(entry.file.startsWith('assets/audio/dispatch/')).toBe(true);
      const resolved = resolveDispatchAssetUrl(entry.file);
      expect(resolved).toBe(`./${entry.file}`);
      expect(resolved.startsWith('/')).toBe(false);
      expect(resolved.includes('assets/audio/dispatch/assets/audio/dispatch/')).toBe(false);

      const expectedGlobKey = `../public/${entry.file}`;
      expect(dispatchWavFiles[expectedGlobKey]).toBeTruthy();
    }

    expect(resolveDispatchAssetUrl('/assets/audio/dispatch/shift_start_l1.wav')).toBe(
      './assets/audio/dispatch/shift_start_l1.wav'
    );
    expect(resolveDispatchAssetUrl('./assets/audio/dispatch/shift_start_l2.wav')).toBe(
      './assets/audio/dispatch/shift_start_l2.wav'
    );
  });

  it('selects the right shift_start message for lines 1, 2, 8 and generic fallback', () => {
    expect(selectShiftStartEntryId('1')).toBe('shift_start_l1');
    expect(selectShiftStartEntryId(2)).toBe('shift_start_l2');
    expect(selectShiftStartEntryId('8')).toBe('shift_start_l8');
    expect(selectShiftStartEntryId('4')).toBe('shift_start_generic');
    expect(selectShiftStartEntryId(null)).toBe('shift_start_generic');
    expect(selectShiftStartEntryId(undefined)).toBe('shift_start_generic');

    const started: string[] = [];
    let clock = 100;
    const manager = new DispatchAudioManager({
      initialManifest: MANIFEST,
      clockSec: () => clock,
      onPlaybackStart: (entry) => started.push(entry.id),
    });

    expect(manager.triggerShiftStart('1')).toBe(true);
    expect(started[0]).toBe('shift_start_l1');

    clock += 20;
    expect(manager.triggerShiftStart('2')).toBe(true);
    expect(started[1]).toBe('shift_start_l2');

    clock += 20;
    expect(manager.triggerShiftStart('8')).toBe(true);
    expect(started[2]).toBe('shift_start_l8');

    clock += 20;
    expect(manager.triggerShiftStart('4')).toBe(true);
    expect(started[3]).toBe('shift_start_generic');
  });

  it('enforces priority queue ordering and allows critical events to preempt normal dispatch', () => {
    expect(getDispatchPriority('derailment_accident')).toBe('critical');
    expect(getDispatchPriority('medical_emergency')).toBe('critical');
    expect(getDispatchPriority('switch_fault')).toBe('high');
    expect(getDispatchPriority('slow_zone')).toBe('normal');

    let clock = 0;
    let announcementBusy = true;
    const started: string[] = [];
    const manager = new DispatchAudioManager({
      initialManifest: MANIFEST,
      clockSec: () => clock,
      isAnnouncementBusy: () => announcementBusy,
      onPlaybackStart: (entry) => started.push(entry.id),
    });

    // While stop announcement is playing, queue normal, high, and critical events
    expect(manager.triggerSlowZone()).toBe(true);
    expect(manager.triggerSwitchFault()).toBe(true);
    expect(manager.triggerMedicalEmergency()).toBe(true);
    expect(started).toEqual([]);
    expect(manager.getPendingCount()).toBe(3);

    // Stop announcement finishes -> highest priority (critical medical_emergency) must play first
    announcementBusy = false;
    manager.update(clock);
    expect(started[0]).toMatch(/^medical_emergency_/);

    const medDuration = manager.getState(clock).totalSec - DISPATCH_SUBTITLE_TAIL_SEC;
    clock += medDuration + 0.1;
    manager.update(clock);
    expect(started[1]).toMatch(/^switch_fault_/);

    const switchDuration = manager.getState(clock).totalSec - DISPATCH_SUBTITLE_TAIL_SEC;
    clock += switchDuration + 0.1;
    manager.update(clock);
    expect(started[2]).toMatch(/^slow_zone_/);
    expect(manager.getPendingCount()).toBe(0);

    // Critical derailment preempts an active normal slip_weather without waiting
    clock += 20;
    manager.update(clock);
    expect(manager.triggerSlipWeather()).toBe(true);
    expect(started[3]).toMatch(/^slip_weather_/);
    expect(manager.isAudioPlaying(clock)).toBe(true);

    clock += 1;
    expect(manager.triggerDerailmentAccident('derailment')).toBe(true);
    expect(started[4]).toBe('derailment_accident_02');
    expect(manager.getState(clock).priority).toBe('critical');
  });

  it('prevents overlap between dispatch radio and stop announcements in both directions', async () => {
    let clock = 50;
    let announcementBusy = true;
    const started: string[] = [];

    const manager = new DispatchAudioManager({
      initialManifest: MANIFEST,
      clockSec: () => clock,
      isAnnouncementBusy: () => announcementBusy,
      onPlaybackStart: (entry) => started.push(entry.id),
    });

    // Trigger while stop announcement is busy -> stays queued
    expect(manager.triggerSlowZone()).toBe(true);
    expect(started.length).toBe(0);
    expect(manager.getState(clock).active).toBe(false);

    // Stop announcement finishes -> queued dispatch starts on update
    announcementBusy = false;
    manager.update(clock);
    expect(started.length).toBe(1);
    expect(manager.isAudioPlaying(clock)).toBe(true);

    // Also verify TramAudioEngine defers stop announcement while dispatch is active
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => MANIFEST,
      }) as Response) as typeof fetch;
    const engine = new TramAudioEngine();
    try {
      const radio = engine.getDispatchRadio();
      await radio.ensureManifest();
      expect(radio.triggerSlowZone()).toBe(true);
      expect(radio.isAudioPlaying()).toBe(true);

      // While dispatch is playing, announceNextStop is deferred (not spoken immediately)
      const deferredResult = engine.announceNextStop('Stodolní');
      expect(deferredResult.text).toBe('Příští zastávka: Stodolní');
      expect(deferredResult.gongPlayed).toBe(false);
      expect(deferredResult.spoken).toBe(false);

      // After dispatch stops, announceNextStop works normally
      radio.stopActive();
      const idleResult = engine.announceNextStop('Stodolní');
      expect(idleResult.text).toBe('Příští zastávka: Stodolní');
    } finally {
      engine.dispose();
      globalThis.fetch = origFetch;
    }
  });

  it('enforces per-category cooldowns (45-90s) while allowing manual radio check bypass', () => {
    let clock = 10;
    const started: string[] = [];
    const manager = new DispatchAudioManager({
      initialManifest: MANIFEST,
      clockSec: () => clock,
      onPlaybackStart: (entry) => started.push(entry.id),
    });

    // Slow zone has 60s cooldown
    expect(manager.triggerSlowZone()).toBe(true);
    expect(started.length).toBe(1);

    clock += 15;
    manager.update(clock);
    expect(manager.triggerSlowZone()).toBe(false); // blocked by cooldown
    expect(started.length).toBe(1);

    clock += 50; // total 65s elapsed >= 60s
    manager.update(clock);
    expect(manager.triggerSlowZone()).toBe(true);
    expect(started.length).toBe(2);
    expect(started[1]).not.toBe(started[0]); // rotates entries

    // Schedule feedback has 90s cooldown
    clock += 15;
    manager.update(clock);
    expect(manager.triggerScheduleFeedback('delay')).toBe(true);
    expect(started[2]).toBe('schedule_feedback_01');

    clock += 45;
    manager.update(clock);
    expect(manager.triggerScheduleFeedback('early')).toBe(false);

    clock += 50; // total 95s elapsed >= 90s
    manager.update(clock);
    expect(manager.triggerScheduleFeedback('praise')).toBe(true);
    expect(started[3]).toBe('schedule_feedback_04');

    // Manual radio check bypasses shift_start cooldown (10s) after previous clip finishes
    clock += 8; // schedule_feedback_04 (7.26s) has finished
    manager.update(clock);
    expect(manager.triggerShiftStart('1')).toBe(true);
    expect(started[4]).toBe('shift_start_l1');

    clock += 7.5; // shift_start_l1 (6.99s) finished, but 10s shift_start cooldown still active
    manager.update(clock);
    expect(manager.triggerRadioCheck('8')).toBe(true);
    expect(started[5]).toBe('shift_start_l8');
  });

  it('keeps HUD subtitle active for durationSec + 1s tail and selects schedule feedback IDs', () => {
    expect(selectScheduleFeedbackEntryIds('delay')).toEqual(['schedule_feedback_01']);
    expect(selectScheduleFeedbackEntryIds('early')).toEqual([
      'schedule_feedback_02',
      'schedule_feedback_03',
    ]);
    expect(selectScheduleFeedbackEntryIds('praise')).toEqual(['schedule_feedback_04']);

    let clock = 200;
    const manager = new DispatchAudioManager({
      initialManifest: MANIFEST,
      clockSec: () => clock,
    });

    expect(manager.triggerShiftStart('1')).toBe(true);
    const l1 = MANIFEST.find((e) => e.id === 'shift_start_l1')!;

    expect(manager.isAudioPlaying(clock)).toBe(true);
    expect(manager.getState(clock).active).toBe(true);
    expect(manager.getState(clock).text).toBe(l1.text);

    // During the 1.0s tail after audio ends: audio is done, HUD subtitle still visible
    clock = 200 + l1.durationSec + 0.5;
    expect(manager.isAudioPlaying(clock)).toBe(false);
    expect(manager.getState(clock).active).toBe(true);

    // After durationSec + 1.0s tail: HUD subtitle turns off
    clock = 200 + l1.durationSec + DISPATCH_SUBTITLE_TAIL_SEC + 0.05;
    manager.update(clock);
    expect(manager.getState(clock).active).toBe(false);
  });
});
