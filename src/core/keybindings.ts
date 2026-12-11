export type KeyActionId =
  | 'controllerUp'
  | 'controllerDown'
  | 'controllerNeutral'
  | 'emergencyBrake'
  | 'toggleDoors'
  | 'toggleSwitch'
  | 'ringBell'
  | 'toggleCamera'
  | 'toggleMinimap'
  | 'cycleTimeOfDay'
  | 'cycleHeadlights'
  | 'toggleMute';

export type KeyBindingMap = Record<KeyActionId, string>;

export interface KeyActionDefinition {
  readonly id: KeyActionId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly defaultCode: string;
}

export interface KeyBindingStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const KEYBINDINGS_STORAGE_KEY = 'ostrava_tram_keybinds_v1';

export const KEY_ACTION_DEFINITIONS: readonly KeyActionDefinition[] = [
  {
    id: 'controllerUp',
    label: 'Řadič + (vyšší stupeň)',
    shortLabel: 'tah +',
    description: 'Posune stupňový řadič o 1 stupeň nahoru (B4 → 0 → J4)',
    defaultCode: 'KeyW',
  },
  {
    id: 'controllerDown',
    label: 'Řadič − (nižší stupeň / brzda)',
    shortLabel: 'brzda −',
    description: 'Posune stupňový řadič o 1 stupeň dolů (J4 → 0 → B4)',
    defaultCode: 'KeyS',
  },
  {
    id: 'controllerNeutral',
    label: 'Výběh 0 % (neutrál)',
    shortLabel: 'výběh',
    description: 'Okamžitý skok řadiče na nulový stupeň (0 %)',
    defaultCode: 'KeyQ',
  },
  {
    id: 'emergencyBrake',
    label: 'Nouzová brzda',
    shortLabel: 'mag. brzda',
    description: 'Držení aktivuje elektromagnetickou kolejnicovou brzdu',
    defaultCode: 'KeyB',
  },
  {
    id: 'toggleDoors',
    label: 'Dveře',
    shortLabel: 'Dveře',
    description: 'Otevře nebo spustí výstrahu a zavření dveří',
    defaultCode: 'KeyE',
  },
  {
    id: 'toggleSwitch',
    label: 'Výhybka',
    shortLabel: 'Výhybka',
    description: 'Přehodí nejbližší neobsazenou výhybku před tramvají',
    defaultCode: 'KeyG',
  },
  {
    id: 'ringBell',
    label: 'Zvonek',
    shortLabel: 'Zvonek',
    description: 'Zazvoní výstražným zvonkem tramvaje (také Mezerník)',
    defaultCode: 'KeyH',
  },
  {
    id: 'toggleCamera',
    label: 'Kamera',
    shortLabel: 'Kamera',
    description: 'Přepíná Kabina řidiče → Sledovací → Volná kamera',
    defaultCode: 'KeyC',
  },
  {
    id: 'toggleMinimap',
    label: 'Minimapa',
    shortLabel: 'Mapa',
    description: 'Zobrazí nebo skryje minimapu sítě DPO',
    defaultCode: 'KeyV',
  },
  {
    id: 'cycleTimeOfDay',
    label: 'Atmosféra / počasí',
    shortLabel: 'Počasí',
    description: 'Přepíná Den → Podvečer → Noc → Déšť → Zima',
    defaultCode: 'KeyN',
  },
  {
    id: 'cycleHeadlights',
    label: 'Světla tramvaje',
    shortLabel: 'Světla',
    description: 'Přepíná potkávací / dálková / vypnutá světla',
    defaultCode: 'KeyL',
  },
  {
    id: 'toggleMute',
    label: 'Ztlumit zvuk',
    shortLabel: 'Zvuk',
    description: 'Zapne nebo ztlumí zvukový engine a hlášení DPO',
    defaultCode: 'KeyM',
  },
];

export const DEFAULT_KEY_BINDINGS: KeyBindingMap = {
  controllerUp: 'KeyW',
  controllerDown: 'KeyS',
  controllerNeutral: 'KeyQ',
  emergencyBrake: 'KeyB',
  toggleDoors: 'KeyE',
  toggleSwitch: 'KeyG',
  ringBell: 'KeyH',
  toggleCamera: 'KeyC',
  toggleMinimap: 'KeyV',
  cycleTimeOfDay: 'KeyN',
  cycleHeadlights: 'KeyL',
  toggleMute: 'KeyM',
};

export function createDefaultKeyBindings(): KeyBindingMap {
  return { ...DEFAULT_KEY_BINDINGS };
}

export function formatKeyCodeLabel(code: string): string {
  if (!code) return '—';
  if (code === 'Space') return 'Mezerník';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code === 'Enter') return 'Enter';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'Tab') return 'Tab';
  if (code === 'Backspace') return 'Backspace';
  if (code.startsWith('Key') && code.length === 4) {
    return code.slice(3).toUpperCase();
  }
  if (code.startsWith('Digit') && code.length === 6) {
    return code.slice(5);
  }
  if (code.startsWith('Numpad')) {
    return `Num ${code.slice(6)}`;
  }
  return code;
}

export function hasDuplicateBindings(bindings: KeyBindingMap): boolean {
  const seen = new Set<string>();
  for (const def of KEY_ACTION_DEFINITIONS) {
    const code = bindings[def.id];
    if (!code || seen.has(code)) {
      return true;
    }
    seen.add(code);
  }
  return false;
}

/**
 * Assigns `newCode` to `action`. If another action already uses `newCode`,
 * safely swaps their codes so duplicates never occur.
 */
export function assignKeyBinding(
  current: KeyBindingMap,
  action: KeyActionId,
  newCode: string
): { readonly bindings: KeyBindingMap; readonly swappedWith: KeyActionId | null } {
  const normalized = newCode.trim();
  if (!normalized || normalized === 'Escape') {
    return { bindings: { ...current }, swappedWith: null };
  }

  const next: KeyBindingMap = { ...current };
  const previousCode = next[action];
  if (previousCode === normalized) {
    return { bindings: next, swappedWith: null };
  }

  let swappedWith: KeyActionId | null = null;
  for (const def of KEY_ACTION_DEFINITIONS) {
    if (def.id !== action && next[def.id] === normalized) {
      next[def.id] = previousCode;
      swappedWith = def.id;
      break;
    }
  }
  next[action] = normalized;
  return { bindings: next, swappedWith };
}

export function saveKeyBindings(
  bindings: KeyBindingMap,
  storage?: KeyBindingStorage | null
): void {
  if (!storage) return;
  try {
    storage.setItem(KEYBINDINGS_STORAGE_KEY, JSON.stringify(bindings));
  } catch {
    // Ignore storage quota/access errors
  }
}

export function loadKeyBindings(storage?: KeyBindingStorage | null): KeyBindingMap {
  const fallback = createDefaultKeyBindings();
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(KEYBINDINGS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Record<KeyActionId, unknown>>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const candidate: KeyBindingMap = { ...fallback };
    const used = new Set<string>();

    // First pass: accept valid non-empty stored codes without duplicates
    for (const def of KEY_ACTION_DEFINITIONS) {
      const val = parsed[def.id];
      if (typeof val === 'string' && val.trim().length > 0 && val !== 'Escape' && !used.has(val)) {
        candidate[def.id] = val;
        used.add(val);
      } else {
        candidate[def.id] = '';
      }
    }

    // Second pass: fill missing/conflicting actions with default or fallback codes
    for (const def of KEY_ACTION_DEFINITIONS) {
      if (!candidate[def.id]) {
        if (!used.has(def.defaultCode)) {
          candidate[def.id] = def.defaultCode;
          used.add(def.defaultCode);
        } else {
          for (const alt of KEY_ACTION_DEFINITIONS) {
            if (!used.has(alt.defaultCode)) {
              candidate[def.id] = alt.defaultCode;
              used.add(alt.defaultCode);
              break;
            }
          }
        }
      }
    }

    return hasDuplicateBindings(candidate) ? fallback : candidate;
  } catch {
    return fallback;
  }
}

export function resetKeyBindings(storage?: KeyBindingStorage | null): KeyBindingMap {
  const defaults = createDefaultKeyBindings();
  saveKeyBindings(defaults, storage);
  return defaults;
}
