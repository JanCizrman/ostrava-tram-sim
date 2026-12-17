import { describe, expect, it } from 'vitest';
import {
  DispecerEngine,
  SAVE_FORMAT_VERSION,
  SAVE_STORAGE_KEY,
  extractSavedProgressSummary,
  loadSaveData,
  parseSaveData,
  resetSaveData,
  saveGameData,
  serializeSaveData,
  type OstravaSaveData,
  type SaveStorage,
} from '../src/core/index.ts';

function createMemoryStorage(): SaveStorage & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem(key: string): string | null {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      store.set(key, value);
    },
    removeItem(key: string): void {
      store.delete(key);
    },
  };
}

describe('saveManager (localStorage autosave & fallback)', () => {
  it('roundtrips complete Dispecer state, best3DScore, and settings via serialize/parse and storage', () => {
    const engine = new DispecerEngine();
    expect(engine.buildTrack('seg_karolina_dov').ok).toBe(true);
    expect(engine.buildStop('dolni_vitkovice').ok).toBe(true);
    expect(engine.upgradeStop('hlavni_nadrazi').ok).toBe(true);
    expect(engine.upgradeDepot().ok).toBe(true);
    expect(engine.buyTram('vario_lf', 'line_1').ok).toBe(true);
    engine.step(2.5);

    const exported = engine.exportState();
    const payload: OstravaSaveData = {
      version: SAVE_FORMAT_VERSION,
      savedAtIso: '2026-12-11T12:00:00.000Z',
      dispecer: exported,
      best3DScore: 142,
      settings: {
        touchMode: true,
        timeOfDay: 'dusk',
        masterVolume: 0.72,
      },
    };

    const storage = createMemoryStorage();
    expect(saveGameData(storage, payload)).toBe(true);
    expect(storage.store.has(SAVE_STORAGE_KEY)).toBe(true);

    const raw = serializeSaveData(payload);
    const parsed = parseSaveData(raw);
    expect(parsed).not.toBeNull();
    expect(parsed!.version).toBe(1);
    expect(parsed!.best3DScore).toBe(142);
    expect(parsed!.settings).toEqual({
      touchMode: true,
      timeOfDay: 'dusk',
      masterVolume: 0.72,
    });

    const loaded = loadSaveData(storage);
    expect(loaded).not.toBeNull();
    expect(loaded!.dispecer).not.toBeNull();

    const restoredEngine = new DispecerEngine();
    expect(restoredEngine.importState(loaded!.dispecer!)).toBe(true);
    const origSnap = engine.getSnapshot();
    const restoredSnap = restoredEngine.getSnapshot();

    expect(restoredSnap.budgetCzk).toBe(origSnap.budgetCzk);
    expect(restoredSnap.depot.level).toBe(2);
    expect(restoredSnap.depot.capacity).toBe(10);
    expect(restoredSnap.vehicles.length).toBe(3);
    expect(restoredSnap.vehicles[2].modelId).toBe('vario_lf');
    expect(restoredSnap.tracks.find((t) => t.id === 'seg_karolina_dov')?.built).toBe(true);
    expect(restoredSnap.stops.find((s) => s.id === 'dolni_vitkovice')?.built).toBe(true);
    expect(restoredSnap.stops.find((s) => s.id === 'hlavni_nadrazi')?.upgraded).toBe(true);

    const summary = extractSavedProgressSummary(loaded);
    expect(summary.hasDispecerSave).toBe(true);
    expect(summary.budgetCzk).toBe(origSnap.budgetCzk);
    expect(summary.best3DScore).toBe(142);

    expect(resetSaveData(storage)).toBe(true);
    expect(loadSaveData(storage)).toBeNull();
  });

  it('returns null safely on corrupted JSON, empty strings, wrong version, or invalid Dispecer fields', () => {
    expect(parseSaveData(null)).toBeNull();
    expect(parseSaveData('')).toBeNull();
    expect(parseSaveData('   ')).toBeNull();
    expect(parseSaveData('{broken json')).toBeNull();
    expect(parseSaveData('"hello"')).toBeNull();
    expect(parseSaveData('123')).toBeNull();
    expect(parseSaveData('[]')).toBeNull();
    expect(parseSaveData(JSON.stringify({ version: 999, settings: {} }))).toBeNull();

    const validBase = {
      version: 1,
      savedAtIso: '2026-12-11T12:00:00.000Z',
      best3DScore: 100,
      settings: { touchMode: false, timeOfDay: 'day', masterVolume: 0.5 },
    };

    // Invalid dispecer budget (null/NaN in JSON -> null)
    expect(
      parseSaveData(
        JSON.stringify({
          ...validBase,
          dispecer: {
            budgetCzk: null,
          },
        })
      )
    ).toBeNull();

    // Invalid vehicle modelId inside dispecer
    const engine = new DispecerEngine();
    const state = engine.exportState();
    expect(
      parseSaveData(
        JSON.stringify({
          ...validBase,
          dispecer: {
            ...state,
            vehicles: [{ ...state.vehicles[0], modelId: 'unknown_tram' }],
          },
        })
      )
    ).toBeNull();
  });

  it('handles storage errors (QuotaExceededError / SecurityError) without throwing', () => {
    const throwingStorage: SaveStorage = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
      removeItem() {
        throw new Error('SecurityError');
      },
    };

    expect(loadSaveData(throwingStorage)).toBeNull();
    expect(
      saveGameData(throwingStorage, {
        version: 1,
        savedAtIso: '2026-12-11T12:00:00.000Z',
        dispecer: null,
        best3DScore: 0,
        settings: { touchMode: null, timeOfDay: 'day', masterVolume: 0.5 },
      })
    ).toBe(false);
    expect(resetSaveData(throwingStorage)).toBe(false);
  });

  it('migrates legacy ultra graphicsPreset to high and accepts low/medium/high', () => {
    const legacy = parseSaveData(
      JSON.stringify({
        version: 1,
        savedAtIso: '2026-12-11T12:00:00.000Z',
        dispecer: null,
        best3DScore: 50,
        settings: {
          touchMode: null,
          timeOfDay: 'day',
          masterVolume: 0.8,
          graphicsPreset: 'ultra',
        },
      })
    );
    expect(legacy?.settings.graphicsPreset).toBe('high');

    const low = parseSaveData(
      JSON.stringify({
        version: 1,
        savedAtIso: '2026-12-11T12:00:00.000Z',
        dispecer: null,
        best3DScore: 50,
        settings: {
          touchMode: null,
          timeOfDay: 'day',
          masterVolume: 0.8,
          graphicsPreset: 'low',
        },
      })
    );
    expect(low?.settings.graphicsPreset).toBe('low');
  });
});
