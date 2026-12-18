export type TimeOfDay = 'day' | 'dusk' | 'night';
export type HeadlightMode = 'off' | 'low' | 'high';
export type AtmosphereId = 'day' | 'dusk' | 'night' | 'rain' | 'winter';
export type PrecipitationType = 'none' | 'rain' | 'snow';

export interface AtmospherePreset {
  readonly id: AtmosphereId;
  readonly label: string;
  readonly timeOfDayEquivalent: TimeOfDay;
  readonly skyZenithHex: number;
  readonly skyHorizonHex: number;
  readonly fogHex: number;
  readonly fogDensity: number;
  readonly sunHex: number;
  readonly sunIntensity: number;
  readonly sunOffset: readonly [number, number, number];
  readonly hemiSkyHex: number;
  readonly hemiGroundHex: number;
  readonly hemiIntensity: number;
  readonly exposure: number;
  readonly nightFactor: number;
  readonly bloomThreshold: number;
  readonly bloomStrength: number;
  readonly precipitation: PrecipitationType;
  readonly brakingAdhesion: number;
  readonly accelAdhesion: number;
  readonly isSlippery: boolean;
  readonly wipersActive: boolean;
  readonly wetness: number;
  readonly snowCover: number;
  readonly autoHeadlights: HeadlightMode;
}

export const ATMOSPHERE_ORDER: readonly AtmosphereId[] = [
  'day',
  'dusk',
  'night',
  'rain',
  'winter',
];

export const ATMOSPHERE_PRESETS: Record<AtmosphereId, AtmospherePreset> = {
  day: {
    id: 'day',
    label: 'Den',
    timeOfDayEquivalent: 'day',
    skyZenithHex: 0x3b82c4,
    skyHorizonHex: 0xc2ddf2,
    fogHex: 0xbdd5ea,
    fogDensity: 0.00095,
    sunHex: 0xfff6e3,
    sunIntensity: 2.75,
    sunOffset: [145, 155, 105],
    hemiSkyHex: 0xcbe3ff,
    hemiGroundHex: 0x334155,
    hemiIntensity: 0.42,
    exposure: 0.92,
    nightFactor: 0.0,
    bloomThreshold: 1.12,
    bloomStrength: 0.2,
    precipitation: 'none',
    brakingAdhesion: 1.0,
    accelAdhesion: 1.0,
    isSlippery: false,
    wipersActive: false,
    wetness: 0.0,
    snowCover: 0.0,
    autoHeadlights: 'low',
  },
  dusk: {
    id: 'dusk',
    label: 'Podvečer',
    timeOfDayEquivalent: 'dusk',
    skyZenithHex: 0x1e2442,
    skyHorizonHex: 0xd97757,
    fogHex: 0x674e66,
    fogDensity: 0.00155,
    sunHex: 0xff9a52,
    sunIntensity: 1.15,
    sunOffset: [-170, 48, 125],
    hemiSkyHex: 0x9d7db0,
    hemiGroundHex: 0x262938,
    hemiIntensity: 0.62,
    exposure: 0.94,
    nightFactor: 0.68,
    bloomThreshold: 1.06,
    bloomStrength: 0.45,
    precipitation: 'none',
    brakingAdhesion: 1.0,
    accelAdhesion: 1.0,
    isSlippery: false,
    wipersActive: false,
    wetness: 0.0,
    snowCover: 0.0,
    autoHeadlights: 'low',
  },
  night: {
    id: 'night',
    label: 'Noc',
    timeOfDayEquivalent: 'night',
    skyZenithHex: 0x040914,
    skyHorizonHex: 0x13223b,
    fogHex: 0x0b1324,
    fogDensity: 0.00165,
    sunHex: 0x93b8f0,
    sunIntensity: 0.32,
    sunOffset: [-100, 150, -85],
    hemiSkyHex: 0x1e3358,
    hemiGroundHex: 0x0b1120,
    hemiIntensity: 0.34,
    exposure: 0.9,
    nightFactor: 1.0,
    bloomThreshold: 1.05,
    bloomStrength: 0.46,
    precipitation: 'none',
    brakingAdhesion: 1.0,
    accelAdhesion: 1.0,
    isSlippery: false,
    wipersActive: false,
    wetness: 0.0,
    snowCover: 0.0,
    autoHeadlights: 'high',
  },
  rain: {
    id: 'rain',
    label: 'Déšť',
    timeOfDayEquivalent: 'dusk',
    skyZenithHex: 0x2d3a4b,
    skyHorizonHex: 0x64748b,
    fogHex: 0x5c6b7c,
    fogDensity: 0.00235,
    sunHex: 0xcbd5e1,
    sunIntensity: 0.95,
    sunOffset: [80, 140, 60],
    hemiSkyHex: 0x94a3b8,
    hemiGroundHex: 0x27303d,
    hemiIntensity: 0.56,
    exposure: 0.92,
    nightFactor: 0.35,
    bloomThreshold: 1.08,
    bloomStrength: 0.26,
    precipitation: 'rain',
    brakingAdhesion: 0.68,
    accelAdhesion: 0.78,
    isSlippery: true,
    wipersActive: true,
    wetness: 0.9,
    snowCover: 0.0,
    autoHeadlights: 'low',
  },
  winter: {
    id: 'winter',
    label: 'Zima',
    timeOfDayEquivalent: 'day',
    skyZenithHex: 0x647d99,
    skyHorizonHex: 0xd8e2ec,
    fogHex: 0xd2dde8,
    fogDensity: 0.00175,
    sunHex: 0xeaf4ff,
    sunIntensity: 1.75,
    sunOffset: [130, 115, 95],
    hemiSkyHex: 0xe2e8f0,
    hemiGroundHex: 0x64748b,
    hemiIntensity: 0.54,
    exposure: 0.92,
    nightFactor: 0.28,
    bloomThreshold: 1.16,
    bloomStrength: 0.19,
    precipitation: 'snow',
    brakingAdhesion: 0.74,
    accelAdhesion: 0.8,
    isSlippery: true,
    wipersActive: true,
    wetness: 0.25,
    snowCover: 1.0,
    autoHeadlights: 'low',
  },
};

export function getAtmospherePreset(id: AtmosphereId): AtmospherePreset {
  return ATMOSPHERE_PRESETS[id] ?? ATMOSPHERE_PRESETS.day;
}

export function nextAtmosphere(current: AtmosphereId): AtmosphereId {
  const idx = ATMOSPHERE_ORDER.indexOf(current);
  if (idx < 0 || idx === ATMOSPHERE_ORDER.length - 1) {
    return ATMOSPHERE_ORDER[0];
  }
  return ATMOSPHERE_ORDER[idx + 1];
}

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

function lerpHexColor(hexA: number, hexB: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const ar = (hexA >> 16) & 0xff;
  const ag = (hexA >> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >> 16) & 0xff;
  const bg = (hexB >> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * clamped);
  const g = Math.round(ag + (bg - ag) * clamped);
  const b = Math.round(ab + (bb - ab) * clamped);
  return (r << 16) | (g << 8) | b;
}

/**
 * Smoothly interpolates atmosphere lighting along a 24h cycle (`0` = midday, `0.33` = dusk,
 * `0.62` = night, `0.85` = dawn, `1.0` = midday) while preserving rain/winter weather effects.
 */
export function interpolateAtmosphereByClock(
  dayProgress01: number,
  baseWeather: 'clear' | 'rain' | 'winter' = 'clear'
): AtmospherePreset {
  const p = ((dayProgress01 % 1) + 1) % 1;
  const day = ATMOSPHERE_PRESETS.day;
  const dusk = ATMOSPHERE_PRESETS.dusk;
  const night = ATMOSPHERE_PRESETS.night;

  let a: AtmospherePreset = day;
  let b: AtmospherePreset = day;
  let t = 0;

  if (p < 0.25) {
    a = day;
    b = day;
    t = 0;
  } else if (p < 0.42) {
    a = day;
    b = dusk;
    t = (p - 0.25) / 0.17;
  } else if (p < 0.56) {
    a = dusk;
    b = night;
    t = (p - 0.42) / 0.14;
  } else if (p < 0.78) {
    a = night;
    b = night;
    t = 0;
  } else if (p < 0.90) {
    a = night;
    b = dusk;
    t = (p - 0.78) / 0.12;
  } else {
    a = dusk;
    b = day;
    t = (p - 0.90) / 0.10;
  }

  const nightFactor = a.nightFactor + (b.nightFactor - a.nightFactor) * t;
  const sunAngle = p * Math.PI * 2;
  const sunX = Math.cos(sunAngle) * 140;
  const sunY = Math.max(24, 180 * Math.cos(sunAngle));
  const sunZ = 95 + Math.sin(sunAngle) * 65;

  const weatherOverride =
    baseWeather === 'rain'
      ? ATMOSPHERE_PRESETS.rain
      : baseWeather === 'winter'
        ? ATMOSPHERE_PRESETS.winter
        : null;

  return {
    id: weatherOverride ? weatherOverride.id : nightFactor > 0.7 ? 'night' : nightFactor > 0.35 ? 'dusk' : 'day',
    label: weatherOverride ? `${weatherOverride.label} • Čas` : nightFactor > 0.7 ? 'Noc' : nightFactor > 0.35 ? 'Podvečer' : 'Den',
    timeOfDayEquivalent: nightFactor > 0.7 ? 'night' : nightFactor > 0.35 ? 'dusk' : 'day',
    skyZenithHex: lerpHexColor(a.skyZenithHex, b.skyZenithHex, t),
    skyHorizonHex: lerpHexColor(a.skyHorizonHex, b.skyHorizonHex, t),
    fogHex: lerpHexColor(a.fogHex, b.fogHex, t),
    fogDensity: weatherOverride
      ? Math.max(weatherOverride.fogDensity, a.fogDensity + (b.fogDensity - a.fogDensity) * t)
      : a.fogDensity + (b.fogDensity - a.fogDensity) * t,
    sunHex: lerpHexColor(a.sunHex, b.sunHex, t),
    sunIntensity:
      (a.sunIntensity + (b.sunIntensity - a.sunIntensity) * t) *
      (weatherOverride ? 0.55 : 1.0),
    sunOffset: [sunX, sunY, sunZ],
    hemiSkyHex: lerpHexColor(a.hemiSkyHex, b.hemiSkyHex, t),
    hemiGroundHex: lerpHexColor(a.hemiGroundHex, b.hemiGroundHex, t),
    hemiIntensity: a.hemiIntensity + (b.hemiIntensity - a.hemiIntensity) * t,
    exposure: a.exposure + (b.exposure - a.exposure) * t,
    nightFactor,
    bloomThreshold: a.bloomThreshold + (b.bloomThreshold - a.bloomThreshold) * t,
    bloomStrength: weatherOverride
      ? Math.max(weatherOverride.bloomStrength, a.bloomStrength + (b.bloomStrength - a.bloomStrength) * t)
      : a.bloomStrength + (b.bloomStrength - a.bloomStrength) * t,
    precipitation: weatherOverride ? weatherOverride.precipitation : 'none',
    brakingAdhesion: weatherOverride ? weatherOverride.brakingAdhesion : 1.0,
    accelAdhesion: weatherOverride ? weatherOverride.accelAdhesion : 1.0,
    isSlippery: weatherOverride ? weatherOverride.isSlippery : false,
    wipersActive: weatherOverride ? weatherOverride.wipersActive : false,
    wetness: weatherOverride ? weatherOverride.wetness : 0.0,
    snowCover: weatherOverride ? weatherOverride.snowCover : 0.0,
    autoHeadlights: nightFactor > 0.65 ? 'high' : 'low',
  };
}
