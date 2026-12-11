import type { DispecerLine, TramModelId } from './dispecer/types.ts';
import type { TramConfig } from './tramPhysics.ts';

export interface TramLiverySpec {
  readonly bodyHex: number;
  readonly upperHex: number;
  readonly stripeHex: number;
  readonly roofHex: number;
  readonly maskHex: number;
  readonly showAccentStripe: boolean;
}

export type TramCabStyle = 'retro' | 'modern' | 'digital';

export interface TramDriveProfile {
  readonly modelId: TramModelId;
  readonly displayName: string;
  readonly footerLabel: string;
  readonly capacity: number;
  readonly totalLengthMeters: number;
  readonly frontNoseOffsetMeters: number;
  readonly hasCruiseControl: boolean;
  readonly boardingDurationMultiplier: number;
  readonly cabStyle: TramCabStyle;
  readonly audioPitchMultiplier: number;
  readonly shortSummary: string;
  readonly physicsOverrides: Partial<TramConfig>;
  readonly livery: TramLiverySpec;
}

export const SELECTABLE_3D_TRAM_MODELS: readonly TramModelId[] = [
  't3_solo',
  'vario_lf',
  'stadler_nova',
];

export const TRAM_DRIVE_PROFILES: Record<TramModelId, TramDriveProfile> = {
  t3_solo: {
    modelId: 't3_solo',
    displayName: 'Tatra T3',
    footerLabel: 'DPO OSTRAVA • Tatra T3',
    capacity: 110,
    totalLengthMeters: 15.1,
    frontNoseOffsetMeters: 7.55,
    hasCruiseControl: false,
    boardingDurationMultiplier: 1.35,
    cabStyle: 'retro',
    audioPitchMultiplier: 0.72,
    shortSummary: 'Klasika DPO • retro pult, hlubší zvuk, vyšší schody, bez tempomatu',
    physicsOverrides: {
      maxForwardSpeed: 16.67, // 60 km/h
      maxAccel: 1.15,
      serviceBrakeDecel: 1.65,
      emptyMassKg: 16500,
      maxTractionForceN: 34000,
    },
    livery: {
      bodyHex: 0x1d4ed8,
      upperHex: 0xf8fafc,
      stripeHex: 0xfacc15,
      roofHex: 0xe2e8f0,
      maskHex: 0x1e3a8a,
      showAccentStripe: true,
    },
  },
  t3_pair: {
    modelId: 't3_pair',
    displayName: 'Tatra T3 + T3',
    footerLabel: 'DPO OSTRAVA • Tatra T3 + T3',
    capacity: 220,
    totalLengthMeters: 26.0,
    frontNoseOffsetMeters: 13.0,
    hasCruiseControl: false,
    boardingDurationMultiplier: 1.3,
    cabStyle: 'retro',
    audioPitchMultiplier: 0.72,
    shortSummary: 'Dvojice T3 • klasický pult, bez tempomatu',
    physicsOverrides: {
      maxForwardSpeed: 16.11, // 58 km/h
      maxAccel: 1.05,
      serviceBrakeDecel: 1.6,
      emptyMassKg: 33000,
      maxTractionForceN: 60000,
    },
    livery: {
      bodyHex: 0x1d4ed8,
      upperHex: 0xf8fafc,
      stripeHex: 0xfacc15,
      roofHex: 0xe2e8f0,
      maskHex: 0x1e3a8a,
      showAccentStripe: true,
    },
  },
  vario_lf: {
    modelId: 'vario_lf',
    displayName: 'VarioLF',
    footerLabel: 'DPO OSTRAVA • VarioLF',
    capacity: 160,
    totalLengthMeters: 15.1,
    frontNoseOffsetMeters: 7.55,
    hasCruiseControl: true,
    boardingDurationMultiplier: 1.0,
    cabStyle: 'modern',
    audioPitchMultiplier: 0.92,
    shortSummary: 'Modernizovaný vůz • vyvážený tah, tempomat [T]',
    physicsOverrides: {
      maxForwardSpeed: 18.06, // 65 km/h
      maxAccel: 1.25,
      serviceBrakeDecel: 1.75,
      emptyMassKg: 21500,
      maxTractionForceN: 42000,
    },
    livery: {
      bodyHex: 0x0284c7,
      upperHex: 0xf8fafc,
      stripeHex: 0x38bdf8,
      roofHex: 0xbae6fd,
      maskHex: 0x0f172a,
      showAccentStripe: true,
    },
  },
  stadler_nova: {
    modelId: 'stadler_nova',
    displayName: 'Stadler Tango NF2',
    footerLabel: 'DPO OSTRAVA • Stadler Tango NF2',
    capacity: 210,
    totalLengthMeters: 23.2,
    frontNoseOffsetMeters: 11.6,
    hasCruiseControl: true,
    boardingDurationMultiplier: 0.78,
    cabStyle: 'digital',
    audioPitchMultiplier: 1.0,
    shortSummary: 'Nízkopodlažní kloubová • rychlý nástup, digitální kabina, tempomat [T]',
    physicsOverrides: {
      maxForwardSpeed: 19.44, // 70 km/h
      maxAccel: 1.35,
      serviceBrakeDecel: 1.8,
      emptyMassKg: 33000,
      maxTractionForceN: 52000,
    },
    livery: {
      bodyHex: 0x0099b8,
      upperHex: 0x0099b8,
      stripeHex: 0x06b6d4,
      roofHex: 0xe2e8f0,
      maskHex: 0x111827,
      showAccentStripe: false,
    },
  },
};

export function getTramDriveProfile(modelId: TramModelId): TramDriveProfile {
  return TRAM_DRIVE_PROFILES[modelId] ?? TRAM_DRIVE_PROFILES.stadler_nova;
}

const VALID_3D_LINE_IDS = new Set(['1', '2', '4', '8']);

/**
 * Maps a Dispečer line onto one of the 3D simulator's DPO_LINES routes.
 */
export function resolveDispecerLineTo3DLineId(
  line: Pick<DispecerLine, 'numberLabel' | 'stopIds'> | null
): string {
  const label = line?.numberLabel.trim();
  if (label && VALID_3D_LINE_IDS.has(label)) {
    return label;
  }

  const stops = line?.stopIds ?? [];
  if (stops.includes('poruba_s') || stops.includes('svinov')) {
    return '8';
  }
  if (stops.includes('dubina')) {
    return '1';
  }
  if (stops.includes('dolni_vitkovice') || stops.includes('ostravar_arena')) {
    return '2';
  }
  return '1';
}
