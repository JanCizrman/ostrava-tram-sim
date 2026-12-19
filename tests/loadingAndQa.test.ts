import { describe, expect, it } from 'vitest';
import { LoadingStateMachine, LOADING_TIPS } from '../src/core/loadingState.ts';
import type { StopPoint } from '../src/core/trackGraph.ts';
import {
  installTramQaApi,
  resolveStopForTeleport,
  shouldEnableQaApi,
  uninstallTramQaApi,
  type TramQaApi,
} from '../src/render/qaApi.ts';

const SAMPLE_LINE_STOPS: readonly StopPoint[] = [
  { id: 1, name: 'Hlavní nádraží', x: 0, z: -1200 },
  { id: 2, name: 'Stodolní', x: 120, z: -600 },
  { id: 3, name: 'Náměstí Republiky', x: 0, z: 0 },
  { id: 4, name: 'Dolní Vítkovice', x: -180, z: 1400 },
];

const FALLBACK_STOPS: readonly StopPoint[] = [
  ...SAMPLE_LINE_STOPS,
  { id: 99, name: 'Poruba, vozovna', x: -3200, z: -100 },
];

describe('LoadingStateMachine', () => {
  it('advances monotonically from 0% to 100%', () => {
    const machine = new LoadingStateMachine(0);
    expect(machine.getState().progress).toBe(0);
    expect(machine.getState().completed).toBe(false);
    expect(LOADING_TIPS.length).toBeGreaterThan(0);

    const p1 = machine.enterPhase('network', 'Manifest', 0.5).progress;
    const p2 = machine.enterPhase('textures', 'PBR', 0.4).progress;
    // Attempting to go backwards must never decrease progress
    const p2Back = machine.enterPhase('network', 'Late callback', 0).progress;
    const p3 = machine.enterPhase('chunks', 'Bloky', 0.7).progress;
    const p4 = machine.enterPhase('audio', 'Vysílačka', 0.5).progress;
    const done = machine.enterPhase('ready', 'Hotovo', 1);

    expect(p1).toBeGreaterThan(0);
    expect(p2).toBeGreaterThanOrEqual(p1);
    expect(p2Back).toBe(p2);
    expect(p3).toBeGreaterThanOrEqual(p2);
    expect(p4).toBeGreaterThanOrEqual(p3);
    expect(done.progress).toBe(100);
    expect(done.completed).toBe(true);
  });

  it('recovers gracefully when a non-critical asset fails', () => {
    const machine = new LoadingStateMachine(1);
    machine.enterPhase('network', 'OK', 1);
    const afterAudioFail = machine.failPhase('audio', 'Audio manifest nedostupný');
    expect(afterAudioFail.warnings).toContain('Audio manifest nedostupný');
    expect(afterAudioFail.progress).toBeGreaterThanOrEqual(99);
    expect(afterAudioFail.completed).toBe(false);

    const forced = machine.forceComplete('Záložní timeout');
    expect(forced.progress).toBe(100);
    expect(forced.completed).toBe(true);
    expect(forced.warnings).toContain('Záložní timeout');
  });

  it('resets state cleanly for subsequent line shifts', () => {
    const machine = new LoadingStateMachine(0);
    machine.enterPhase('ready', 'Hotovo', 1);
    const firstTip = machine.getState().tip;
    const resetState = machine.reset();
    expect(resetState.progress).toBe(0);
    expect(resetState.completed).toBe(false);
    expect(resetState.warnings).toHaveLength(0);
    expect(resetState.tip).not.toBe(firstTip);
  });
});

describe('window.__tramQA gating and helpers', () => {
  const createMockApi = (): TramQaApi => ({
    teleportToStop: async (stopNameOrIndex) => {
      const stop = resolveStopForTeleport(stopNameOrIndex, SAMPLE_LINE_STOPS, FALLBACK_STOPS);
      if (!stop) return null;
      return { stop: stop.name, x: stop.x, z: stop.z, loadedChunks: 25 };
    },
    setTimeOfDay: () => {},
    runCommand: async () => ({ ok: true, lines: [], stateChanged: false }),
    getState: () => ({
      stop: 'Hlavní nádraží',
      speedKmh: 0,
      fps: 60,
      drawCalls: 210,
      passengers: 24,
    }),
  });

  it('enables QA API only in dev mode or when ?qa=1 is present', () => {
    expect(shouldEnableQaApi(true, '')).toBe(true);
    expect(shouldEnableQaApi(false, '?qa=1')).toBe(true);
    expect(shouldEnableQaApi(false, '?foo=bar&qa=1')).toBe(true);
    expect(shouldEnableQaApi(false, '')).toBe(false);
    expect(shouldEnableQaApi(false, '?qa=0')).toBe(false);
    expect(shouldEnableQaApi(false, '?debug=1')).toBe(false);
  });

  it('does not attach __tramQA in production without ?qa=1', () => {
    const target: { __tramQA?: TramQaApi } = {};
    const installed = installTramQaApi(target, createMockApi(), false, '');
    expect(installed).toBe(false);
    expect(target.__tramQA).toBeUndefined();
  });

  it('attaches working __tramQA in dev or ?qa=1 and cleans up on uninstall', async () => {
    const target: { __tramQA?: TramQaApi } = {};
    const installed = installTramQaApi(target, createMockApi(), false, '?qa=1');
    expect(installed).toBe(true);
    expect(target.__tramQA).toBeDefined();

    const state = target.__tramQA!.getState();
    expect(state).toEqual({
      stop: 'Hlavní nádraží',
      speedKmh: 0,
      fps: 60,
      drawCalls: 210,
      passengers: 24,
    });

    const tp = await target.__tramQA!.teleportToStop('Dolní Vítkovice');
    expect(tp).toEqual({
      stop: 'Dolní Vítkovice',
      x: -180,
      z: 1400,
      loadedChunks: 25,
    });

    uninstallTramQaApi(target);
    expect(target.__tramQA).toBeUndefined();
  });

  it('resolves stops by index, exact name, partial diacritics-free name, and fallback', () => {
    expect(resolveStopForTeleport(2, SAMPLE_LINE_STOPS, FALLBACK_STOPS)?.name).toBe(
      'Náměstí Republiky'
    );
    expect(resolveStopForTeleport('stodolni', SAMPLE_LINE_STOPS, FALLBACK_STOPS)?.name).toBe(
      'Stodolní'
    );
    expect(resolveStopForTeleport('vitkovice', SAMPLE_LINE_STOPS, FALLBACK_STOPS)?.name).toBe(
      'Dolní Vítkovice'
    );
    expect(resolveStopForTeleport('poruba', SAMPLE_LINE_STOPS, FALLBACK_STOPS)?.name).toBe(
      'Poruba, vozovna'
    );
    expect(resolveStopForTeleport(99, SAMPLE_LINE_STOPS, FALLBACK_STOPS)).toBeNull();
    expect(resolveStopForTeleport('Neexistujici Zastavka', SAMPLE_LINE_STOPS, FALLBACK_STOPS)).toBeNull();
  });
});
