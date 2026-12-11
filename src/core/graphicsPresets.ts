export type GraphicsPresetId = 'medium' | 'high' | 'ultra';

export interface GraphicsPresetConfig {
  readonly id: GraphicsPresetId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly pixelRatioCap: number;
  readonly shadowMapSize: number;
  readonly shadowFrustumHalf: number;
  readonly bloomEnabled: boolean;
  readonly bloomStrength: number;
  readonly bloomRadius: number;
  readonly bloomThreshold: number;
  readonly smaaEnabled: boolean;
  readonly envMapEnabled: boolean;
  readonly treesEnabled: boolean;
  readonly maxAnisotropy: number;
  readonly particleMultiplier: number;
}

export const GRAPHICS_PRESET_ORDER: readonly GraphicsPresetId[] = ['medium', 'high', 'ultra'];

export const GRAPHICS_PRESETS: Record<GraphicsPresetId, GraphicsPresetConfig> = {
  medium: {
    id: 'medium',
    label: 'Střední',
    shortLabel: 'Střední',
    description: '1024px stíny, bez bloom/SMAA, maximální FPS',
    pixelRatioCap: 1.0,
    shadowMapSize: 1024,
    shadowFrustumHalf: 40,
    bloomEnabled: false,
    bloomStrength: 0,
    bloomRadius: 0,
    bloomThreshold: 1.2,
    smaaEnabled: false,
    envMapEnabled: true,
    treesEnabled: true,
    maxAnisotropy: 2,
    particleMultiplier: 0.55,
  },
  high: {
    id: 'high',
    label: 'Vysoké (GTX 1650)',
    shortLabel: 'Vysoké',
    description: '2048px PCF stíny (90×90 m), selektivní bloom, SMAA, 60 FPS na GTX 1650',
    pixelRatioCap: 1.25,
    shadowMapSize: 2048,
    shadowFrustumHalf: 45,
    bloomEnabled: true,
    bloomStrength: 0.36,
    bloomRadius: 0.42,
    bloomThreshold: 1.05,
    smaaEnabled: true,
    envMapEnabled: true,
    treesEnabled: true,
    maxAnisotropy: 8,
    particleMultiplier: 1.0,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    shortLabel: 'Ultra',
    description: '4096px stíny, plné HiDPI, výrazný bloom a husté částice',
    pixelRatioCap: 2.0,
    shadowMapSize: 4096,
    shadowFrustumHalf: 55,
    bloomEnabled: true,
    bloomStrength: 0.42,
    bloomRadius: 0.52,
    bloomThreshold: 1.0,
    smaaEnabled: true,
    envMapEnabled: true,
    treesEnabled: true,
    maxAnisotropy: 16,
    particleMultiplier: 1.4,
  },
};

export function getGraphicsPreset(id: GraphicsPresetId): GraphicsPresetConfig {
  return GRAPHICS_PRESETS[id] ?? GRAPHICS_PRESETS.high;
}

export function nextGraphicsPreset(current: GraphicsPresetId): GraphicsPresetId {
  const idx = GRAPHICS_PRESET_ORDER.indexOf(current);
  if (idx < 0 || idx === GRAPHICS_PRESET_ORDER.length - 1) {
    return GRAPHICS_PRESET_ORDER[0];
  }
  return GRAPHICS_PRESET_ORDER[idx + 1];
}
