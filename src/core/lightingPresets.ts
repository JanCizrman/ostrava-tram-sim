export type TimeOfDay = 'day' | 'dusk' | 'night';
export type HeadlightMode = 'off' | 'low' | 'high';

export interface LightingPreset {
  readonly id: TimeOfDay;
  readonly label: string;
  readonly skyHex: number;
  readonly fogHex: number;
  readonly fogNear: number;
  readonly fogFar: number;
  readonly sunHex: number;
  readonly sunIntensity: number;
  readonly sunOffset: readonly [number, number, number];
  readonly hemiSkyHex: number;
  readonly hemiGroundHex: number;
  readonly hemiIntensity: number;
  readonly exposure: number;
  readonly nightFactor: number;
}

export const LIGHTING_PRESETS: Record<TimeOfDay, LightingPreset> = {
  day: {
    id: 'day',
    label: 'Den',
    skyHex: 0x9bc4e2,
    fogHex: 0x9bc4e2,
    fogNear: 280,
    fogFar: 1150,
    sunHex: 0xfff7e8,
    sunIntensity: 1.55,
    sunOffset: [140, 220, 110],
    hemiSkyHex: 0xeef6ff,
    hemiGroundHex: 0x475569,
    hemiIntensity: 0.95,
    exposure: 1.05,
    nightFactor: 0.0,
  },
  dusk: {
    id: 'dusk',
    label: 'Soumrak',
    skyHex: 0x3b3556,
    fogHex: 0x4c3f5c,
    fogNear: 210,
    fogFar: 900,
    sunHex: 0xff9a52,
    sunIntensity: 0.85,
    sunOffset: [-180, 52, 130],
    hemiSkyHex: 0x9d7db0,
    hemiGroundHex: 0x262938,
    hemiIntensity: 0.55,
    exposure: 0.92,
    nightFactor: 0.65,
  },
  night: {
    id: 'night',
    label: 'Noc',
    skyHex: 0x070d1b,
    fogHex: 0x091020,
    fogNear: 140,
    fogFar: 680,
    sunHex: 0x8fb3e8,
    sunIntensity: 0.24,
    sunOffset: [-110, 160, -90],
    hemiSkyHex: 0x1e3358,
    hemiGroundHex: 0x0b1120,
    hemiIntensity: 0.28,
    exposure: 0.88,
    nightFactor: 1.0,
  },
};

export function nextTimeOfDay(current: TimeOfDay): TimeOfDay {
  if (current === 'day') return 'dusk';
  if (current === 'dusk') return 'night';
  return 'day';
}

export function nextHeadlightMode(current: HeadlightMode): HeadlightMode {
  if (current === 'low') return 'high';
  if (current === 'high') return 'off';
  return 'low';
}

export function formatHeadlightLabel(mode: HeadlightMode): string {
  switch (mode) {
    case 'high':
      return 'Dálková';
    case 'low':
      return 'Potkávací';
    case 'off':
    default:
      return 'Vypnuto';
  }
}
