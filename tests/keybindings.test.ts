import { describe, expect, it } from 'vitest';
import {
  DEFAULT_KEY_BINDINGS,
  KEYBINDINGS_STORAGE_KEY,
  assignKeyBinding,
  formatKeyCodeLabel,
  hasDuplicateBindings,
  loadKeyBindings,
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
  it('provides duplicate-free defaults and readable key labels', () => {
    expect(hasDuplicateBindings(DEFAULT_KEY_BINDINGS)).toBe(false);
    expect(formatKeyCodeLabel('KeyW')).toBe('W');
    expect(formatKeyCodeLabel('Space')).toBe('Mezerník');
    expect(formatKeyCodeLabel('ArrowUp')).toBe('↑');
  });

  it('rebinds keys without duplicates by swapping conflicting actions', () => {
    const res1 = assignKeyBinding(DEFAULT_KEY_BINDINGS, 'controllerNeutral', 'KeyX');
    expect(res1.swappedWith).toBeNull();
    expect(res1.bindings.controllerNeutral).toBe('KeyX');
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
});
