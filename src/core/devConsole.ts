import type { TrafficDensityMode } from './aiTraffic.ts';
import type { ShiftEventKind } from './hazards.ts';
import type { TimeOfDay } from './lightingPresets.ts';
import type { PedestrianDensityMode } from './passengerSystem.ts';
import { DEFAULT_TRAM_CONFIG, type TramConfig } from './tramPhysics.ts';
import type { CabWiperMode, WiperMode } from './wipers.ts';

export interface CheatState {
  godMode: boolean;
  noDerail: boolean;
  noPenalty: boolean;
  customMaxSpeedKmh: number | null;
  customMaxReverseSpeedKmh: number | null;
  powerBoost: boolean;
  infiniteSand: boolean;
  trafficEnabled: boolean;
  trafficDensityMode: TrafficDensityMode;
  pedestrianDensityMode: PedestrianDensityMode;
  cheatedThisShift: boolean;
}

export function createDefaultCheatState(): CheatState {
  return {
    godMode: false,
    noDerail: false,
    noPenalty: false,
    customMaxSpeedKmh: null,
    customMaxReverseSpeedKmh: null,
    powerBoost: false,
    infiniteSand: false,
    trafficEnabled: true,
    trafficDensityMode: 'auto',
    pedestrianDensityMode: 'auto',
    cheatedThisShift: false,
  };
}

export function hasActiveCheat(state: CheatState): boolean {
  return (
    state.godMode ||
    state.noDerail ||
    state.noPenalty ||
    state.customMaxSpeedKmh !== null ||
    state.customMaxReverseSpeedKmh !== null ||
    state.powerBoost ||
    state.infiniteSand ||
    !state.trafficEnabled
  );
}

export function isPenaltySuppressed(state: CheatState): boolean {
  return state.noPenalty || state.godMode;
}

export function isDerailmentSuppressed(state: CheatState): boolean {
  return state.noDerail || state.godMode;
}

export function shouldPersistShiftProgress(cheatedThisShift: boolean): boolean {
  return !cheatedThisShift;
}

/**
 * Keeps active cheat toggles across shift restarts while ensuring
 * `cheatedThisShift` is only true if at least one cheat is still active.
 */
export function resetCheatsForNewShift(current: CheatState): CheatState {
  const next: CheatState = { ...current, cheatedThisShift: false };
  next.cheatedThisShift = hasActiveCheat(next);
  return next;
}

export function applyCheatPhysicsOverrides(
  baseOverrides: Partial<TramConfig> | undefined,
  cheats: CheatState
): Partial<TramConfig> {
  const result: { -readonly [K in keyof TramConfig]?: TramConfig[K] } = baseOverrides
    ? { ...baseOverrides }
    : {};

  if (cheats.customMaxSpeedKmh !== null) {
    result.maxForwardSpeed = Math.max(5, cheats.customMaxSpeedKmh) / 3.6;
  }

  if (cheats.customMaxReverseSpeedKmh !== null) {
    result.maxReverseSpeed = Math.max(5, cheats.customMaxReverseSpeedKmh) / 3.6;
  }

  if (cheats.powerBoost) {
    const base = { ...DEFAULT_TRAM_CONFIG, ...baseOverrides };
    result.maxTractionForceN = base.maxTractionForceN * 3.2;
    result.maxServiceBrakeForceN = base.maxServiceBrakeForceN * 3.0;
    result.magneticTrackBrakeForceN = base.magneticTrackBrakeForceN * 2.4;
    result.maxAccel = base.maxAccel * 3.2;
    result.serviceBrakeDecel = base.serviceBrakeDecel * 3.0;
    result.emergencyBrakeDecel = base.emergencyBrakeDecel * 2.4;
  }

  return result;
}

/**
 * Maps wall-clock hours and minutes (00:00–23:59) to `dayProgress01`
 * matching `interpolateAtmosphereByClock` (`12:00` -> `0.0`, `00:00` -> `0.5`).
 */
export function clockTimeToDayProgress01(hours: number, minutes: number): number {
  const h = Number.isFinite(hours) ? hours : 12;
  const m = Number.isFinite(minutes) ? minutes : 0;
  return (((h + m / 60 - 12) % 24) + 24) % 24 / 24;
}

export function normalizeDiacritics(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function formatShiftEventKindLabel(kind: ShiftEventKind): string {
  switch (kind) {
    case 'slow_zone':
      return 'Pomalá jízda (15 km/h)';
    case 'car_on_track':
      return 'Auto na kolejích';
    case 'pedestrian_crossing':
      return 'Nepozorný chodec';
    case 'switch_fault':
      return 'Porucha výhybky';
  }
}

export interface DevConsoleCommandSpec {
  readonly name: string;
  readonly usage: string;
  readonly description: string;
}

export const DEV_CONSOLE_COMMANDS: readonly DevConsoleCommandSpec[] = [
  { name: 'help', usage: 'help', description: 'Seznam všech příkazů konzole' },
  { name: 'list stops', usage: 'list stops', description: 'Seznam zastávek aktuální linky s indexy' },
  { name: 'tp', usage: 'tp <název_nebo_index>', description: 'Teleport na zastávku (i bez diakritiky)' },
  { name: 'god', usage: 'god [on|off]', description: 'Nesmrtelnost (bez kolizí, poškození a pokut)' },
  { name: 'noderail', usage: 'noderail [on|off]', description: 'Vypne vykolejení v obloucích a výhybkách' },
  { name: 'nopenalty', usage: 'nopenalty [on|off]', description: 'Vypne pokuty za rychlost, červenou, IZS i komfort' },
  { name: 'vmax', usage: 'vmax <0-300|reset> [rev]', description: 'Max. rychlost vpřed (volitelně i couvání)' },
  { name: 'vrev', usage: 'vrev <0-200|reset>', description: 'Max. rychlost couvání (km/h)' },
  { name: 'speed', usage: 'speed <kmh>', description: 'Okamžitá rychlost (-200 až 300, dle limitů)' },
  { name: 'boost', usage: 'boost [on|off]', description: '3.2× silnější trakce a zesílená brzda (oba směry)' },
  { name: 'sand', usage: 'sand [inf|fill|off]', description: 'Doplnění nebo nekonečný písek' },
  { name: 'time', usage: 'time <day|dusk|night|HH:MM>', description: 'Změna času dne / osvětlení' },
  { name: 'weather', usage: 'weather <clear|rain|snow>', description: 'Změna počasí a atmosféry' },
  { name: 'traffic', usage: 'traffic [on|off|clear|density <auto|low|normal|rush>]', description: 'AI provoz zap/vyp, odklizení nebo hustota (den/noc)' },
  { name: 'peds', usage: 'peds [status|density <auto|low|normal|rush>]', description: 'Stav a hustota cestujících/chodců' },
  { name: 'porsche', usage: 'porsche [počet|clear|ai|status]', description: 'Spawn debug klonů Porsche (1–50), smazání, AI nebo stav' },
  { name: 'events', usage: 'events', description: 'Výpis shiftSeed a mimořádných událostí na lince' },
  { name: 'tpevent', usage: 'tpevent <index>', description: 'Teleport těsně před událost na trati' },
  { name: 'wipers', usage: 'wipers [auto|on|off]', description: 'Režim stěračů čelního skla (auto = dle počasí)' },
  { name: 'cabsway', usage: 'cabsway [on|off]', description: 'Jemný pohyb hlavy/kamery v kabině' },
  { name: 'status', usage: 'status | stats', description: 'Stav cheatů, rychlost, FPS, Draw Calls, seed a heroCar (alias: stats)' },
  { name: 'reset', usage: 'reset', description: 'Vypne cheaty (cheatedThisShift zůstává)' },
  { name: 'clear', usage: 'clear', description: 'Vymaže historii výpisu konzole' },
];

export type ToggleArg = 'toggle' | 'on' | 'off';
export type DevWeatherMode = 'clear' | 'rain' | 'snow';

export type ParsedDevCommand =
  | { kind: 'help' }
  | { kind: 'list_stops' }
  | { kind: 'tp'; target: string | number }
  | { kind: 'god'; mode: ToggleArg }
  | { kind: 'noderail'; mode: ToggleArg }
  | { kind: 'nopenalty'; mode: ToggleArg }
  | { kind: 'vmax'; valueKmh: number | null; reverseKmh?: number | null; resetReverse?: boolean }
  | { kind: 'vrev'; valueKmh: number | null }
  | { kind: 'speed'; valueKmh: number }
  | { kind: 'boost'; mode: ToggleArg }
  | { kind: 'sand'; mode: 'inf' | 'fill' | 'off' }
  | { kind: 'time'; preset: TimeOfDay }
  | { kind: 'time_clock'; hours: number; minutes: number; label: string }
  | { kind: 'weather'; weather: DevWeatherMode }
  | { kind: 'traffic'; mode: 'toggle' | 'on' | 'off' | 'clear' }
  | { kind: 'traffic_density'; density: TrafficDensityMode }
  | { kind: 'peds_status' }
  | { kind: 'peds_density'; density: PedestrianDensityMode }
  | { kind: 'porsche_spawn'; count: number }
  | { kind: 'porsche_clear' }
  | { kind: 'porsche_release' }
  | { kind: 'porsche_status' }
  | { kind: 'events' }
  | { kind: 'tpevent'; index: number }
  | { kind: 'wipers'; mode: CabWiperMode | 'query' }
  | { kind: 'cabsway'; mode: ToggleArg }
  | { kind: 'status' }
  | { kind: 'reset' }
  | { kind: 'clear' }
  | { kind: 'error'; message: string };

function parseToggleArg(arg: string | undefined, cmdName: string): ToggleArg | { error: string } {
  if (!arg) return 'toggle';
  const low = arg.toLowerCase();
  if (low === 'on' || low === '1' || low === 'true' || low === 'zap') return 'on';
  if (low === 'off' || low === '0' || low === 'false' || low === 'vyp') return 'off';
  return { error: `Neplatný argument "${arg}" pro ${cmdName}. Použij: ${cmdName} [on|off]` };
}

export function parseDevCommand(rawInput: string): ParsedDevCommand {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { kind: 'error', message: 'Prázdný příkaz. Napiš "help" pro seznam příkazů.' };
  }

  const tokens = trimmed.split(/\s+/);
  const cmd = tokens[0].toLowerCase();
  const rest = trimmed.slice(tokens[0].length).trim();
  const arg1 = tokens[1]?.toLowerCase();

  switch (cmd) {
    case 'help':
    case '?':
      return { kind: 'help' };

    case 'stops':
      return { kind: 'list_stops' };

    case 'list': {
      if (arg1 === 'stops' || arg1 === 'zastavky') {
        return { kind: 'list_stops' };
      }
      return { kind: 'error', message: 'Použij: list stops' };
    }

    case 'tp': {
      if (!rest) {
        return { kind: 'error', message: 'Použij: tp <název_nebo_index>' };
      }
      if (/^\d+$/.test(rest)) {
        return { kind: 'tp', target: Number(rest) };
      }
      return { kind: 'tp', target: rest };
    }

    case 'god': {
      const parsed = parseToggleArg(arg1, 'god');
      return typeof parsed === 'object' ? { kind: 'error', message: parsed.error } : { kind: 'god', mode: parsed };
    }

    case 'noderail': {
      const parsed = parseToggleArg(arg1, 'noderail');
      return typeof parsed === 'object'
        ? { kind: 'error', message: parsed.error }
        : { kind: 'noderail', mode: parsed };
    }

    case 'nopenalty': {
      const parsed = parseToggleArg(arg1, 'nopenalty');
      return typeof parsed === 'object'
        ? { kind: 'error', message: parsed.error }
        : { kind: 'nopenalty', mode: parsed };
    }

    case 'vmax': {
      if (!arg1) {
        return { kind: 'error', message: 'Použij: vmax <0-300|reset> [0-200|reset]' };
      }
      const arg2 = tokens[2]?.toLowerCase();
      let fwd: number | null;
      if (arg1 === 'reset' || arg1 === 'default' || arg1 === 'off') {
        fwd = null;
      } else {
        const num = Number(arg1.replace(',', '.'));
        if (!Number.isFinite(num) || num < 0 || num > 300) {
          return { kind: 'error', message: 'Rozsah vmax je 0–300 km/h (0 nebo reset = výchozí profil).' };
        }
        fwd = num === 0 ? null : Math.round(num);
      }

      if (arg2 === undefined) {
        return { kind: 'vmax', valueKmh: fwd, resetReverse: arg1 === 'reset' || arg1 === 'default' || arg1 === 'off' };
      }

      let rev: number | null;
      if (arg2 === 'reset' || arg2 === 'default' || arg2 === 'off') {
        rev = null;
      } else {
        const revNum = Number(arg2.replace(',', '.'));
        if (!Number.isFinite(revNum) || revNum < 0 || revNum > 200) {
          return { kind: 'error', message: 'Rozsah couvání v vmax je 0–200 km/h (0 nebo reset = výchozí limit).' };
        }
        rev = revNum === 0 ? null : Math.round(revNum);
      }
      return { kind: 'vmax', valueKmh: fwd, reverseKmh: rev };
    }

    case 'vrev': {
      if (!arg1) {
        return { kind: 'error', message: 'Použij: vrev <0-200|reset>' };
      }
      if (arg1 === 'reset' || arg1 === 'default' || arg1 === 'off') {
        return { kind: 'vrev', valueKmh: null };
      }
      const num = Number(arg1.replace(',', '.'));
      if (!Number.isFinite(num) || num < 0 || num > 200) {
        return { kind: 'error', message: 'Rozsah vrev je 0–200 km/h (0 nebo reset = výchozí limit couvání).' };
      }
      return { kind: 'vrev', valueKmh: num === 0 ? null : Math.round(num) };
    }

    case 'speed': {
      if (!arg1) {
        return { kind: 'error', message: 'Použij: speed <kmh> (-200 až 300)' };
      }
      const num = Number(arg1.replace(',', '.'));
      if (!Number.isFinite(num) || num < -200 || num > 300) {
        return { kind: 'error', message: 'Rozsah speed je -200 až 300 km/h.' };
      }
      return { kind: 'speed', valueKmh: num };
    }

    case 'boost': {
      const parsed = parseToggleArg(arg1, 'boost');
      return typeof parsed === 'object'
        ? { kind: 'error', message: parsed.error }
        : { kind: 'boost', mode: parsed };
    }

    case 'sand': {
      if (!arg1 || arg1 === 'inf' || arg1 === 'infinite' || arg1 === 'on') {
        return { kind: 'sand', mode: 'inf' };
      }
      if (arg1 === 'fill' || arg1 === 'full') {
        return { kind: 'sand', mode: 'fill' };
      }
      if (arg1 === 'off' || arg1 === 'normal' || arg1 === '0') {
        return { kind: 'sand', mode: 'off' };
      }
      return { kind: 'error', message: 'Použij: sand [inf|fill|off]' };
    }

    case 'time': {
      if (!arg1) {
        return { kind: 'error', message: 'Použij: time <day|dusk|night|HH:MM>' };
      }
      if (arg1 === 'day' || arg1 === 'den') return { kind: 'time', preset: 'day' };
      if (arg1 === 'dusk' || arg1 === 'podvecer' || arg1 === 'soumrak') {
        return { kind: 'time', preset: 'dusk' };
      }
      if (arg1 === 'night' || arg1 === 'noc') return { kind: 'time', preset: 'night' };
      const m = /^(\d{1,2}):(\d{2})$/.exec(arg1);
      if (m) {
        const hours = Number(m[1]);
        const minutes = Number(m[2]);
        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
          const label = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
          return { kind: 'time_clock', hours, minutes, label };
        }
      }
      return { kind: 'error', message: 'Neplatný čas. Použij: time <day|dusk|night|HH:MM>' };
    }

    case 'weather': {
      if (arg1 === 'clear' || arg1 === 'sun' || arg1 === 'jasno') {
        return { kind: 'weather', weather: 'clear' };
      }
      if (arg1 === 'rain' || arg1 === 'dest') {
        return { kind: 'weather', weather: 'rain' };
      }
      if (arg1 === 'snow' || arg1 === 'winter' || arg1 === 'snih' || arg1 === 'zima') {
        return { kind: 'weather', weather: 'snow' };
      }
      return { kind: 'error', message: 'Použij: weather <clear|rain|snow>' };
    }

    case 'traffic': {
      if (!arg1) return { kind: 'traffic', mode: 'toggle' };
      if (arg1 === 'on' || arg1 === '1' || arg1 === 'zap') return { kind: 'traffic', mode: 'on' };
      if (arg1 === 'off' || arg1 === '0' || arg1 === 'vyp') return { kind: 'traffic', mode: 'off' };
      if (arg1 === 'clear' || arg1 === 'clean') return { kind: 'traffic', mode: 'clear' };
      if (arg1 === 'density') {
        const dArg = tokens[2]?.toLowerCase();
        if (dArg === 'auto' || dArg === 'low' || dArg === 'normal' || dArg === 'rush') {
          return { kind: 'traffic_density', density: dArg };
        }
        return { kind: 'error', message: 'Použij: traffic density <auto|low|normal|rush>' };
      }
      return { kind: 'error', message: 'Použij: traffic [on|off|clear|density <auto|low|normal|rush>]' };
    }

    case 'spawn': {
      if (arg1 !== 'porsche') {
        return { kind: 'error', message: 'Použij: spawn porsche [1-50|clear|ai|status]' };
      }
      const pArg = tokens[2]?.toLowerCase();
      if (!pArg) return { kind: 'porsche_spawn', count: 1 };
      if (pArg === 'clear' || pArg === 'clean') return { kind: 'porsche_clear' };
      if (pArg === 'ai' || pArg === 'release') return { kind: 'porsche_release' };
      if (pArg === 'status') return { kind: 'porsche_status' };
      const cnt = Number(pArg);
      if (!Number.isInteger(cnt) || cnt < 1 || cnt > 50) {
        return { kind: 'error', message: 'Použij: porsche [1-50|clear|ai|status]' };
      }
      return { kind: 'porsche_spawn', count: cnt };
    }

    case 'porsche': {
      if (!arg1) return { kind: 'porsche_spawn', count: 1 };
      if (arg1 === 'clear' || arg1 === 'clean') return { kind: 'porsche_clear' };
      if (arg1 === 'ai' || arg1 === 'release') return { kind: 'porsche_release' };
      if (arg1 === 'status') return { kind: 'porsche_status' };
      const cnt = Number(arg1);
      if (!Number.isInteger(cnt) || cnt < 1 || cnt > 50) {
        return { kind: 'error', message: 'Použij: porsche [1-50|clear|ai|status]' };
      }
      return { kind: 'porsche_spawn', count: cnt };
    }

    case 'events':
      return { kind: 'events' };

    case 'wipers': {
      if (!arg1) {
        return { kind: 'wipers', mode: 'query' };
      }
      if (arg1 === 'auto' || arg1 === 'on' || arg1 === 'off') {
        return { kind: 'wipers', mode: arg1 };
      }
      return {
        kind: 'error',
        message: `Neplatný režim stěračů "${arg1}". Použij: wipers [auto|on|off]`,
      };
    }

    case 'cabsway': {
      const parsed = parseToggleArg(arg1, 'cabsway');
      return typeof parsed === 'object'
        ? { kind: 'error', message: parsed.error }
        : { kind: 'cabsway', mode: parsed };
    }

    case 'peds': {
      if (!arg1 || arg1.toLowerCase() === 'status') {
        return { kind: 'peds_status' };
      }
      const sub = arg1.toLowerCase();
      if (sub === 'density') {
        const mode = (tokens[2] ?? '').toLowerCase();
        if (mode === 'auto' || mode === 'low' || mode === 'normal' || mode === 'rush') {
          return { kind: 'peds_density', density: mode };
        }
        return {
          kind: 'error',
          message: `Neplatná hustota chodců "${tokens[2] ?? ''}". Použij: peds density <auto|low|normal|rush>`,
        };
      }
      return {
        kind: 'error',
        message: `Neplatný argument "${arg1}" pro peds. Použij: peds [status|density <auto|low|normal|rush>]`,
      };
    }

    case 'tpevent': {
      if (!arg1 || !/^\d+$/.test(arg1)) {
        return { kind: 'error', message: 'Použij: tpevent <index>' };
      }
      return { kind: 'tpevent', index: Number(arg1) };
    }

    case 'status':
    case 'stats':
      return { kind: 'status' };

    case 'reset':
      return { kind: 'reset' };

    case 'clear':
    case 'cls':
      return { kind: 'clear' };

    default:
      return {
        kind: 'error',
        message: `Neznámý příkaz "${cmd}". Napiš "help" pro seznam příkazů.`,
      };
  }
}

export function autocompleteDevCommand(input: string, stopNames: readonly string[]): string | null {
  const leading = input.trimStart();
  if (!leading) return 'help';

  const tpMatch = /^tp\s+(.*)$/i.exec(leading);
  if (tpMatch) {
    const query = normalizeDiacritics(tpMatch[1]);
    if (!query) {
      return stopNames.length > 0 ? `tp ${stopNames[0]}` : null;
    }
    const found = stopNames.find((name) => normalizeDiacritics(name).startsWith(query)) ??
      stopNames.find((name) => normalizeDiacritics(name).includes(query));
    return found ? `tp ${found}` : null;
  }

  const trafficDensityMatch = /^traffic\s+density\s+(.*)$/i.exec(leading);
  if (trafficDensityMatch) {
    const query = trafficDensityMatch[1].toLowerCase().trim();
    const modes: readonly TrafficDensityMode[] = ['auto', 'low', 'normal', 'rush'];
    if (!query) return 'traffic density auto';
    const found = modes.find((m) => m.startsWith(query));
    return found ? `traffic density ${found}` : null;
  }

  const trafficMatch = /^traffic\s+(.*)$/i.exec(leading);
  if (trafficMatch) {
    const query = trafficMatch[1].toLowerCase().trim();
    const subs = ['density', 'on', 'off', 'clear'];
    if (!query) return 'traffic density';
    const found = subs.find((s) => s.startsWith(query));
    return found ? `traffic ${found}` : null;
  }

  const pedsDensityMatch = /^peds\s+density\s+(.*)$/i.exec(leading);
  if (pedsDensityMatch) {
    const query = pedsDensityMatch[1].toLowerCase().trim();
    const modes: readonly PedestrianDensityMode[] = ['auto', 'low', 'normal', 'rush'];
    if (!query) return 'peds density auto';
    const found = modes.find((m) => m.startsWith(query));
    return found ? `peds density ${found}` : null;
  }

  const pedsMatch = /^peds\s+(.*)$/i.exec(leading);
  if (pedsMatch) {
    const query = pedsMatch[1].toLowerCase().trim();
    const subs = ['status', 'density'];
    if (!query) return 'peds status';
    const found = subs.find((s) => s.startsWith(query));
    return found ? `peds ${found}` : null;
  }

  const porscheMatch = /^porsche\s+(.*)$/i.exec(leading);
  if (porscheMatch) {
    const query = porscheMatch[1].toLowerCase().trim();
    const subs = ['clear', 'ai', 'status', 'release'];
    if (!query) return 'porsche clear';
    const found = subs.find((s) => s.startsWith(query));
    return found ? `porsche ${found}` : null;
  }

  const wipersMatch = /^wipers\s+(.*)$/i.exec(leading);
  if (wipersMatch) {
    const query = wipersMatch[1].toLowerCase().trim();
    const modes: readonly CabWiperMode[] = ['auto', 'on', 'off'];
    if (!query) return 'wipers auto';
    const found = modes.find((m) => m.startsWith(query));
    return found ? `wipers ${found}` : null;
  }

  const cabswayMatch = /^cabsway\s+(.*)$/i.exec(leading);
  if (cabswayMatch) {
    const query = cabswayMatch[1].toLowerCase().trim();
    const modes: readonly ('on' | 'off')[] = ['on', 'off'];
    if (!query) return 'cabsway on';
    const found = modes.find((m) => m.startsWith(query));
    return found ? `cabsway ${found}` : null;
  }

  const low = leading.toLowerCase();
  const candidates = [...DEV_CONSOLE_COMMANDS.map((c) => c.name), 'stats'];
  const match = candidates.find((name) => name.startsWith(low));
  return match ?? null;
}

export interface DevConsoleActions {
  getStops(): readonly string[];
  teleportToStop(target: string | number): Promise<string | null>;
  setSpeedKmh(kmh: number): number | void;
  fillSand(): void;
  setTimePreset(preset: TimeOfDay): void;
  setTimeClock(hours: number, minutes: number): void;
  setWeather(weather: DevWeatherMode): void;
  setTrafficEnabled(enabled: boolean): void;
  setTrafficDensity?(mode: TrafficDensityMode): void;
  setPedestrianDensity?(mode: PedestrianDensityMode): void;
  getPedestrianStatusLines?(): readonly string[];
  clearNearbyTraffic(): { clearedTrams: number; clearedCars: number };
  spawnPorsche(count: number): { ok: boolean; message: string };
  clearPorscheClones(): string;
  releasePorsche(): string;
  getPorscheStatusLines(): readonly string[];
  listEvents(): {
    seed: number;
    events: readonly { index: number; kind: ShiftEventKind; id: string; distanceMeters: number }[];
  };
  teleportToEvent(index: number): Promise<string | null>;
  setWiperMode?(mode: CabWiperMode): void;
  getWiperMode?(): WiperMode;
  setCabSwayEnabled?(enabled: boolean): void;
  getCabSwayEnabled?(): boolean;
  getStatusLines(): readonly string[];
}

export interface DevConsoleCommandResult {
  readonly ok: boolean;
  readonly lines: readonly string[];
  readonly clearLog?: boolean;
  readonly stateChanged: boolean;
}

function applyToggle(current: boolean, mode: ToggleArg): boolean {
  if (mode === 'toggle') return !current;
  return mode === 'on';
}

export async function executeDevCommand(
  rawInput: string,
  state: CheatState,
  actions: DevConsoleActions
): Promise<DevConsoleCommandResult> {
  const parsed = parseDevCommand(rawInput);

  switch (parsed.kind) {
    case 'error':
      return { ok: false, lines: [parsed.message], stateChanged: false };

    case 'help':
      return {
        ok: true,
        lines: DEV_CONSOLE_COMMANDS.map((c) => `${c.usage.padEnd(26, ' ')} — ${c.description}`),
        stateChanged: false,
      };

    case 'clear':
      return { ok: true, lines: [], clearLog: true, stateChanged: false };

    case 'list_stops': {
      const stops = actions.getStops();
      if (stops.length === 0) {
        return { ok: false, lines: ['Žádné zastávky na aktivní lince.'], stateChanged: false };
      }
      return {
        ok: true,
        lines: [
          `Zastávky aktuální linky (${stops.length}):`,
          ...stops.map((name, i) => `  [${i}] ${name}`),
        ],
        stateChanged: false,
      };
    }

    case 'tp': {
      const landed = await actions.teleportToStop(parsed.target);
      if (!landed) {
        return {
          ok: false,
          lines: [`Zastávka "${parsed.target}" nebyla nalezena. Použij "list stops".`],
          stateChanged: false,
        };
      }
      state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [`Teleportováno na zastávku: ${landed} (cheatedThisShift = true)`],
        stateChanged: true,
      };
    }

    case 'god': {
      state.godMode = applyToggle(state.godMode, parsed.mode);
      if (state.godMode) state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [`God Mode: ${state.godMode ? 'ZAP' : 'VYP'}`],
        stateChanged: true,
      };
    }

    case 'noderail': {
      state.noDerail = applyToggle(state.noDerail, parsed.mode);
      if (state.noDerail) state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [`Bez vykolejení (noDerail): ${state.noDerail ? 'ZAP' : 'VYP'}`],
        stateChanged: true,
      };
    }

    case 'nopenalty': {
      state.noPenalty = applyToggle(state.noPenalty, parsed.mode);
      if (state.noPenalty) state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [`Bez pokut (noPenalty): ${state.noPenalty ? 'ZAP' : 'VYP'}`],
        stateChanged: true,
      };
    }

    case 'vmax': {
      state.customMaxSpeedKmh = parsed.valueKmh;
      if (parsed.reverseKmh !== undefined) {
        state.customMaxReverseSpeedKmh = parsed.reverseKmh;
      } else if (parsed.resetReverse) {
        state.customMaxReverseSpeedKmh = null;
      }
      if (state.customMaxSpeedKmh !== null || state.customMaxReverseSpeedKmh !== null) {
        state.cheatedThisShift = true;
      }
      const fwdText =
        parsed.valueKmh === null
          ? 'Max. rychlost vpřed (vmax) vrácena na výchozí profil vozu.'
          : `Max. rychlost vpřed (vmax) nastavena na ${parsed.valueKmh} km/h.`;
      const revText =
        parsed.reverseKmh !== undefined
          ? parsed.reverseKmh === null
            ? ' Couvání vráceno na výchozí limit.'
            : ` Max. rychlost couvání (vrev): ${parsed.reverseKmh} km/h.`
          : parsed.resetReverse
            ? ' Couvání vráceno na výchozí limit.'
            : '';
      return {
        ok: true,
        lines: [`${fwdText}${revText}`],
        stateChanged: true,
      };
    }

    case 'vrev': {
      state.customMaxReverseSpeedKmh = parsed.valueKmh;
      if (parsed.valueKmh !== null) state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [
          parsed.valueKmh === null
            ? 'Max. rychlost couvání (vrev) vrácena na výchozí limit vozu.'
            : `Max. rychlost couvání (vrev) nastavena na ${parsed.valueKmh} km/h.`,
        ],
        stateChanged: true,
      };
    }

    case 'speed': {
      const applied = actions.setSpeedKmh(parsed.valueKmh);
      const effectiveKmh = typeof applied === 'number' ? applied : parsed.valueKmh;
      state.cheatedThisShift = true;
      const clampedNote =
        Math.abs(effectiveKmh - parsed.valueKmh) > 0.1
          ? ` (oříznuto podle limitů z ${parsed.valueKmh.toFixed(0)} km/h)`
          : '';
      return {
        ok: true,
        lines: [`Rychlost soupravy nastavena na ${effectiveKmh.toFixed(0)} km/h${clampedNote}.`],
        stateChanged: true,
      };
    }

    case 'boost': {
      state.powerBoost = applyToggle(state.powerBoost, parsed.mode);
      if (state.powerBoost) state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [`Power Boost (3.2× trakce / 3.0× brzda): ${state.powerBoost ? 'ZAP' : 'VYP'}`],
        stateChanged: true,
      };
    }

    case 'sand': {
      if (parsed.mode === 'inf') {
        state.infiniteSand = true;
        state.cheatedThisShift = true;
        actions.fillSand();
        return { ok: true, lines: ['Písek: NEKONEČNÝ (100 %).'], stateChanged: true };
      }
      if (parsed.mode === 'fill') {
        state.cheatedThisShift = true;
        actions.fillSand();
        return { ok: true, lines: ['Zásobník písku doplněn na 100 %.'], stateChanged: true };
      }
      state.infiniteSand = false;
      return { ok: true, lines: ['Nekonečný písek: VYP.'], stateChanged: true };
    }

    case 'time': {
      actions.setTimePreset(parsed.preset);
      const label = parsed.preset === 'day' ? 'Den' : parsed.preset === 'dusk' ? 'Podvečer' : 'Noc';
      return { ok: true, lines: [`Čas dne nastaven: ${label}.`], stateChanged: false };
    }

    case 'time_clock': {
      actions.setTimeClock(parsed.hours, parsed.minutes);
      return { ok: true, lines: [`Čas dne nastaven na ${parsed.label}.`], stateChanged: false };
    }

    case 'weather': {
      actions.setWeather(parsed.weather);
      const label =
        parsed.weather === 'clear' ? 'Jasno' : parsed.weather === 'rain' ? 'Déšť' : 'Sníh (Zima)';
      return { ok: true, lines: [`Počasí nastaveno: ${label}.`], stateChanged: false };
    }

    case 'traffic': {
      if (parsed.mode === 'clear') {
        const res = actions.clearNearbyTraffic();
        state.cheatedThisShift = true;
        return {
          ok: true,
          lines: [
            `Odsunuto vozidel z okolí: ${res.clearedCars} aut, ${res.clearedTrams} tramvají.`,
          ],
          stateChanged: true,
        };
      }
      const nextEnabled = parsed.mode === 'toggle' ? !state.trafficEnabled : parsed.mode === 'on';
      state.trafficEnabled = nextEnabled;
      if (!nextEnabled) state.cheatedThisShift = true;
      actions.setTrafficEnabled(nextEnabled);
      return {
        ok: true,
        lines: [`AI provoz aut: ${nextEnabled ? 'ZAP' : 'VYP'}`],
        stateChanged: true,
      };
    }

    case 'traffic_density': {
      state.trafficDensityMode = parsed.density;
      actions.setTrafficDensity?.(parsed.density);
      return {
        ok: true,
        lines: [`Hustota AI provozu nastavena na: ${parsed.density}`],
        stateChanged: true,
      };
    }

    case 'events': {
      const info = actions.listEvents();
      if (info.events.length === 0) {
        return {
          ok: true,
          lines: [`shiftSeed: ${info.seed} | Žádné mimořádné události na aktuální lince.`],
          stateChanged: false,
        };
      }
      return {
        ok: true,
        lines: [
          `shiftSeed: ${info.seed} | Události (${info.events.length}):`,
          ...info.events.map(
            (ev) =>
              `  [${ev.index}] ${formatShiftEventKindLabel(ev.kind)} (${ev.id}) — ${Math.round(ev.distanceMeters)} m`
          ),
        ],
        stateChanged: false,
      };
    }

    case 'porsche_spawn': {
      const res = actions.spawnPorsche(parsed.count);
      if (res.ok) {
        state.cheatedThisShift = true;
      }
      return {
        ok: res.ok,
        lines: [res.message],
        stateChanged: res.ok,
      };
    }

    case 'porsche_clear': {
      const message = actions.clearPorscheClones();
      return {
        ok: true,
        lines: [message],
        stateChanged: false,
      };
    }

    case 'porsche_release': {
      const message = actions.releasePorsche();
      return {
        ok: true,
        lines: [message],
        stateChanged: false,
      };
    }

    case 'porsche_status': {
      return {
        ok: true,
        lines: actions.getPorscheStatusLines(),
        stateChanged: false,
      };
    }

    case 'tpevent': {
      const landed = await actions.teleportToEvent(parsed.index);
      if (!landed) {
        return {
          ok: false,
          lines: [`Událost s indexem ${parsed.index} neexistuje. Použij "events".`],
          stateChanged: false,
        };
      }
      state.cheatedThisShift = true;
      return {
        ok: true,
        lines: [`Teleportováno před událost: ${landed}`],
        stateChanged: true,
      };
    }

    case 'wipers': {
      if (parsed.mode === 'query') {
        const current = actions.getWiperMode?.() ?? 'auto';
        return {
          ok: true,
          lines: [`Stěrače: ${current} (použij: wipers [auto|on|off])`],
          stateChanged: false,
        };
      }
      actions.setWiperMode?.(parsed.mode);
      return {
        ok: true,
        lines: [`Stěrače nastaveny na: ${parsed.mode}`],
        stateChanged: false,
      };
    }

    case 'cabsway': {
      const current = actions.getCabSwayEnabled?.() ?? true;
      const next = applyToggle(current, parsed.mode);
      actions.setCabSwayEnabled?.(next);
      return {
        ok: true,
        lines: [`Cab Sway (pohyb hlavy v kabině): ${next ? 'ZAP' : 'VYP'}`],
        stateChanged: false,
      };
    }

    case 'peds_status': {
      const lines = actions.getPedestrianStatusLines?.() ?? [
        `Cestující/chodci: hustota=${state.pedestrianDensityMode}`,
      ];
      return {
        ok: true,
        lines,
        stateChanged: false,
      };
    }

    case 'peds_density': {
      state.pedestrianDensityMode = parsed.density;
      actions.setPedestrianDensity?.(parsed.density);
      return {
        ok: true,
        lines: [`Hustota cestujících/chodců nastavena na: ${parsed.density}`],
        stateChanged: false,
      };
    }

    case 'status': {
      const activeFlags: string[] = [];
      if (state.godMode) activeFlags.push('GOD');
      if (state.noDerail) activeFlags.push('NO_DERAIL');
      if (state.noPenalty) activeFlags.push('NO_PENALTY');
      if (state.customMaxSpeedKmh !== null) activeFlags.push(`VMAX=${state.customMaxSpeedKmh}`);
      if (state.customMaxReverseSpeedKmh !== null) activeFlags.push(`VREV=${state.customMaxReverseSpeedKmh}`);
      if (state.powerBoost) activeFlags.push('BOOST');
      if (state.infiniteSand) activeFlags.push('INF_SAND');
      if (!state.trafficEnabled) activeFlags.push('TRAFFIC_OFF');
      return {
        ok: true,
        lines: [
          `Aktivní cheaty: ${activeFlags.length > 0 ? activeFlags.join(', ') : 'žádné'}`,
          `cheatedThisShift: ${state.cheatedThisShift ? 'ANO (rekordy/XP/výplata vypnuty)' : 'NE'}`,
          ...actions.getStatusLines(),
        ],
        stateChanged: false,
      };
    }

    case 'reset': {
      state.godMode = false;
      state.noDerail = false;
      state.noPenalty = false;
      state.customMaxSpeedKmh = null;
      state.customMaxReverseSpeedKmh = null;
      state.powerBoost = false;
      state.infiniteSand = false;
      state.trafficEnabled = true;
      state.trafficDensityMode = 'auto';
      state.pedestrianDensityMode = 'auto';
      actions.setTrafficEnabled(true);
      actions.setTrafficDensity?.('auto');
      actions.setPedestrianDensity?.('auto');
      actions.setWiperMode?.('auto');
      actions.setCabSwayEnabled?.(true);
      actions.clearPorscheClones();
      actions.releasePorsche();
      return {
        ok: true,
        lines: [
          `Cheaty vypnuty a limity vráceny na výchozí. (cheatedThisShift = ${state.cheatedThisShift ? 'ANO — reset až při nové směně' : 'NE'})`,
        ],
        stateChanged: true,
      };
    }
  }
}
