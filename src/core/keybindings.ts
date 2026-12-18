export type KeyActionId =
  | 'controllerUp'
  | 'controllerDown'
  | 'controllerNeutral'
  | 'emergencyBrake'
  | 'toggleDoors'
  | 'toggleSwitch'
  | 'ringBell'
  | 'interact'
  | 'toggleWipers'
  | 'toggleCamera'
  | 'toggleMinimap'
  | 'cycleTimeOfDay'
  | 'cycleHeadlights'
  | 'toggleMute'
  | 'toggleHud'
  | 'toggleCruiseControl'
  | 'toggleMirror'
  | 'activateSand'
  | 'blinkerLeft'
  | 'blinkerRight'
  | 'blinkerHazard'
  | 'radioCheck';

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

export const LEGACY_KEYBINDINGS_STORAGE_KEY_V2 = 'ostrava_tram_keybinds_v2';
export const KEYBINDINGS_STORAGE_KEY = 'ostrava_tram_keybinds_v3';

export const LEGACY_V2_DEFAULTS: Readonly<Partial<Record<KeyActionId, string>>> = {
  controllerUp: 'KeyW',
  controllerDown: 'KeyS',
  controllerNeutral: 'KeyQ',
  emergencyBrake: 'Backspace',
  toggleDoors: 'KeyE',
  toggleSwitch: 'KeyG',
  ringBell: 'Space',
  toggleCamera: 'KeyC',
  toggleMinimap: 'KeyV',
  cycleTimeOfDay: 'KeyN',
  cycleHeadlights: 'KeyL',
  toggleMute: 'KeyM',
  toggleHud: 'KeyH',
  toggleCruiseControl: 'KeyT',
  toggleMirror: 'KeyR',
  activateSand: 'KeyP',
  blinkerLeft: 'KeyA',
  blinkerRight: 'KeyD',
  blinkerHazard: 'KeyF',
};

const PROTECTED_V3_DEFAULT_CODES = new Set<string>([
  'Space',
  'KeyB',
  'KeyF',
  'KeyX',
  'KeyU',
]);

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
    label: 'Kolejnicová brzda (nouzová)',
    shortLabel: 'mag. brzda',
    description: 'Držení aktivuje magnetickou kolejnicovou brzdu a písek',
    defaultCode: 'Space',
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
    description: 'Zazvoní výstražným zvonkem tramvaje (pozdrav AI vozů / překážky)',
    defaultCode: 'KeyB',
  },
  {
    id: 'interact',
    label: 'Vystoupit / Nastoupit / Interakce',
    shortLabel: 'Interakce',
    description: 'Vystoupí z kabiny do salonu či ven, nebo nastoupí zpět a plní pěší úkoly',
    defaultCode: 'KeyF',
  },
  {
    id: 'toggleWipers',
    label: 'Stěrače (vyp / cyklovač / rychle)',
    shortLabel: 'Stěrače',
    description: 'Přepíná režim stěračů čelního skla (vypnuto / cyklovač / rychle)',
    defaultCode: 'KeyU',
  },
  {
    id: 'toggleCruiseControl',
    label: 'Tempomat / omezovač',
    shortLabel: 'Tempomat',
    description: 'Drží rychlostní limit (VarioLF a Stadler Tango NF2)',
    defaultCode: 'KeyT',
  },
  {
    id: 'toggleMirror',
    label: 'Boční zrcátko / kamera',
    shortLabel: 'Zrcátko',
    description: 'Ručně vysune nebo zasune živé boční zrcátko dveří',
    defaultCode: 'KeyR',
  },
  {
    id: 'activateSand',
    label: 'Pískování',
    shortLabel: 'Písek',
    description: 'Sype písek pod kola při skluzu na mokru nebo sněhu',
    defaultCode: 'KeyP',
  },
  {
    id: 'blinkerLeft',
    label: 'Levý blinkr',
    shortLabel: 'Blinkr L',
    description: 'Zapne nebo vypne levé směrové světlo tramvaje',
    defaultCode: 'KeyA',
  },
  {
    id: 'blinkerRight',
    label: 'Pravý blinkr',
    shortLabel: 'Blinkr P',
    description: 'Zapne nebo vypne pravé směrové světlo tramvaje',
    defaultCode: 'KeyD',
  },
  {
    id: 'blinkerHazard',
    label: 'Výstražná světla',
    shortLabel: 'Výstražné',
    description: 'Zapne nebo vypne obě výstražná světla tramvaje',
    defaultCode: 'KeyX',
  },
  {
    id: 'toggleHud',
    label: 'Režim čisté kabiny (HUD)',
    shortLabel: 'Čistá kabina',
    description: 'Skryje nebo zobrazí celý 2D HUD pro jízdu jen podle 3D budíků',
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
  {
    id: 'radioCheck',
    label: 'Vysílačka dispečinku',
    shortLabel: 'Vysílačka',
    description: 'Zkouška spojení / manuální test vysílačky dispečinku DPO',
    defaultCode: 'KeyO',
  },
];

export const DEFAULT_KEY_BINDINGS: KeyBindingMap = {
  controllerUp: 'KeyW',
  controllerDown: 'KeyS',
  controllerNeutral: 'KeyQ',
  emergencyBrake: 'Space',
  toggleDoors: 'KeyE',
  toggleSwitch: 'KeyG',
  ringBell: 'KeyB',
  interact: 'KeyF',
  toggleWipers: 'KeyU',
  toggleCamera: 'KeyC',
  toggleMinimap: 'KeyV',
  cycleTimeOfDay: 'KeyN',
  cycleHeadlights: 'KeyL',
  toggleMute: 'KeyM',
  toggleHud: 'KeyH',
  toggleCruiseControl: 'KeyT',
  toggleMirror: 'KeyR',
  activateSand: 'KeyP',
  blinkerLeft: 'KeyA',
  blinkerRight: 'KeyD',
  blinkerHazard: 'KeyX',
  radioCheck: 'KeyO',
};

export function createDefaultKeyBindings(): KeyBindingMap {
  return { ...DEFAULT_KEY_BINDINGS };
}

/**
 * Emergency magnetic track brake responds strictly to the bound emergencyBrake key
 * (Space by default), never to Shift.
 */
export function isEmergencyBrakeKey(code: string, bindings: KeyBindingMap): boolean {
  return code.length > 0 && code === bindings.emergencyBrake;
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
  if (code === 'Backspace') return 'Bksp';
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

function sanitizeBindings(parsed: Partial<Record<KeyActionId, unknown>>): KeyBindingMap {
  const fallback = createDefaultKeyBindings();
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
}

export function migrateLegacyKeyBindings(
  legacy: Partial<Record<string, unknown>>
): KeyBindingMap {
  const mapped: Partial<Record<KeyActionId, unknown>> = {};
  for (const def of KEY_ACTION_DEFINITIONS) {
    const rawVal = legacy[def.id];
    const v2Default = LEGACY_V2_DEFAULTS[def.id];
    if (rawVal === undefined || rawVal === v2Default) {
      mapped[def.id] = def.defaultCode;
    } else if (
      typeof rawVal === 'string' &&
      PROTECTED_V3_DEFAULT_CODES.has(rawVal) &&
      rawVal !== def.defaultCode
    ) {
      // New M16 default keys take precedence over legacy custom bindings colliding with them
      mapped[def.id] = '';
    } else {
      mapped[def.id] = rawVal;
    }
  }
  return sanitizeBindings(mapped);
}

export function loadKeyBindings(storage?: KeyBindingStorage | null): KeyBindingMap {
  const fallback = createDefaultKeyBindings();
  if (!storage) return fallback;

  try {
    const rawV3 = storage.getItem(KEYBINDINGS_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<Record<KeyActionId, unknown>>;
      if (!parsed || typeof parsed !== 'object') return fallback;
      return sanitizeBindings(parsed);
    }

    const rawV2 = storage.getItem(LEGACY_KEYBINDINGS_STORAGE_KEY_V2);
    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2) as Partial<Record<string, unknown>>;
      if (!parsedV2 || typeof parsedV2 !== 'object') return fallback;
      const migrated = migrateLegacyKeyBindings(parsedV2);
      saveKeyBindings(migrated, storage);
      return migrated;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export function resetKeyBindings(storage?: KeyBindingStorage | null): KeyBindingMap {
  const defaults = createDefaultKeyBindings();
  saveKeyBindings(defaults, storage);
  return defaults;
}
