import { describe, expect, it } from 'vitest';
import {
  DEFAULT_KEY_BINDINGS,
  KEYBINDINGS_STORAGE_KEY,
  LEGACY_KEYBINDINGS_STORAGE_KEY_V2,
  LEGACY_V2_DEFAULTS,
  assignKeyBinding,
  formatKeyCodeLabel,
  hasDuplicateBindings,
  loadKeyBindings,
  migrateLegacyKeyBindings,
  resetKeyBindings,
  saveKeyBindings,
  type KeyBindingStorage,
} from '../src/core/index.ts';

function createMemoryStorage(): KeyBindingStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('keybindings management', () => {
  it('provides duplicate-free defaults with M16 key layout and readable labels', () => {
    expect(hasDuplicateBindings(DEFAULT_KEY_BINDINGS)).toBe(false);
    expect(DEFAULT_KEY_BINDINGS.emergencyBrake).toBe('Space');
    expect(DEFAULT_KEY_BINDINGS.ringBell).toBe('KeyB');
    expect(DEFAULT_KEY_BINDINGS.interact).toBe('KeyF');
    expect(DEFAULT_KEY_BINDINGS.toggleWipers).toBe('KeyU');
    expect(DEFAULT_KEY_BINDINGS.blinkerLeft).toBe('KeyA');
    expect(DEFAULT_KEY_BINDINGS.blinkerRight).toBe('KeyD');
    expect(DEFAULT_KEY_BINDINGS.blinkerHazard).toBe('KeyX');
    expect(DEFAULT_KEY_BINDINGS.controllerUp).toBe('KeyW');
    expect(DEFAULT_KEY_BINDINGS.controllerDown).toBe('KeyS');
    expect(DEFAULT_KEY_BINDINGS.toggleDoors).toBe('KeyE');
    expect(DEFAULT_KEY_BINDINGS.toggleSwitch).toBe('KeyG');
    expect(DEFAULT_KEY_BINDINGS.activateSand).toBe('KeyP');
    expect(DEFAULT_KEY_BINDINGS.toggleCruiseControl).toBe('KeyT');
    expect(DEFAULT_KEY_BINDINGS.toggleMirror).toBe('KeyR');
    expect(DEFAULT_KEY_BINDINGS.toggleCamera).toBe('KeyC');
    expect(DEFAULT_KEY_BINDINGS.toggleHud).toBe('KeyH');
    expect(formatKeyCodeLabel('KeyW')).toBe('W');
    expect(formatKeyCodeLabel('Space')).toBe('Mezerník');
    expect(formatKeyCodeLabel('ArrowUp')).toBe('↑');
  });

  it('rebinds keys without duplicates by swapping conflicting actions', () => {
    const res1 = assignKeyBinding(DEFAULT_KEY_BINDINGS, 'controllerNeutral', 'KeyJ');
    expect(res1.swappedWith).toBeNull();
    expect(res1.bindings.controllerNeutral).toBe('KeyJ');
    expect(hasDuplicateBindings(res1.bindings)).toBe(false);

    // Assigning KeyE (already used by toggleDoors) to ringBell swaps them cleanly
    const res2 = assignKeyBinding(res1.bindings, 'ringBell', 'KeyE');
    expect(res2.swappedWith).toBe('toggleDoors');
    expect(res2.bindings.ringBell).toBe('KeyE');
    expect(res2.bindings.toggleDoors).toBe(DEFAULT_KEY_BINDINGS.ringBell);
    expect(hasDuplicateBindings(res2.bindings)).toBe(false);
  });

  it('persists, sanitizes, and resets bindings in storage', () => {
    const storage = createMemoryStorage();
    const { bindings } = assignKeyBinding(DEFAULT_KEY_BINDINGS, 'toggleDoors', 'KeyF');
    saveKeyBindings(bindings, storage);

    const loaded = loadKeyBindings(storage);
    expect(loaded.toggleDoors).toBe('KeyF');
    expect(hasDuplicateBindings(loaded)).toBe(false);

    // Corrupted / duplicate JSON is repaired automatically
    storage.setItem(
      KEYBINDINGS_STORAGE_KEY,
      JSON.stringify({ controllerUp: 'KeyZ', controllerDown: 'KeyZ', ringBell: '' })
    );
    const repaired = loadKeyBindings(storage);
    expect(hasDuplicateBindings(repaired)).toBe(false);
    expect(repaired.controllerUp).toBe('KeyZ');

    const reset = resetKeyBindings(storage);
    expect(reset).toEqual(DEFAULT_KEY_BINDINGS);
  });

  it('migrates legacy v2 bindings to v3 defaults while preserving safe custom keys', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      LEGACY_KEYBINDINGS_STORAGE_KEY_V2,
      JSON.stringify({
        ...LEGACY_V2_DEFAULTS,
        toggleDoors: 'KeyK',
        toggleMute: 'Space', // collides with new M16 default emergencyBrake
      })
    );

    const migrated = loadKeyBindings(storage);
    expect(hasDuplicateBindings(migrated)).toBe(false);
    expect(migrated.emergencyBrake).toBe('Space');
    expect(migrated.ringBell).toBe('KeyB');
    expect(migrated.interact).toBe('KeyF');
    expect(migrated.toggleWipers).toBe('KeyU');
    expect(migrated.blinkerHazard).toBe('KeyX');
    expect(migrated.toggleDoors).toBe('KeyK');
    expect(migrated.toggleMute).toBe('KeyM');
    expect(storage.getItem(KEYBINDINGS_STORAGE_KEY)).not.toBeNull();

    const pureMigrated = migrateLegacyKeyBindings(LEGACY_V2_DEFAULTS);
    expect(pureMigrated).toEqual(DEFAULT_KEY_BINDINGS);
  });
});
