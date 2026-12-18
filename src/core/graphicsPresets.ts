export type GraphicsPresetId = 'low' | 'medium' | 'high';

export const DEFAULT_GRAPHICS_PRESET_ID: GraphicsPresetId = 'medium';
export const GRAPHICS_STORAGE_KEY = 'ostrava_tram_graphics_v1';

export interface GraphicsPresetStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface GraphicsPresetConfig {
  readonly id: GraphicsPresetId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly pixelRatioCap: number;
  readonly shadowsEnabled: boolean;
  readonly shadowMapSize: number;
  readonly shadowFrustumHalf: number;
  readonly shadowBias: number;
  readonly shadowNormalBias: number;
  readonly bloomEnabled: boolean;
  readonly bloomStrength: number;
  readonly bloomRadius: number;
  readonly bloomThreshold: number;
  readonly bloomIntensityScale: number;
  readonly smaaEnabled: boolean;
  readonly envMapEnabled: boolean;
  readonly envIntensityScale: number;
  readonly treesEnabled: boolean;
  readonly maxAnisotropy: number;
  readonly particleMultiplier: number;
  readonly fogDensityMultiplier: number;
  readonly chunkVisibilityDistance: number;
  readonly trackDetailDistance: number;
  readonly midDetailDistance: number;
  readonly nearDetailDistance: number;
  readonly aiCullDistance: number;
  readonly landmarkCullDistance: number;
  readonly cameraFar: number;
}

export const GRAPHICS_PRESET_ORDER: readonly GraphicsPresetId[] = ['low', 'medium', 'high'];

export const GRAPHICS_PRESETS: Record<GraphicsPresetId, GraphicsPresetConfig> = {
  low: {
    id: 'low',
    label: 'Nízká',
    shortLabel: 'Nízká',
    description: 'DPR max 1.0, bez stínů a bloomu, kratší dohlednost — plynulé na slabších PC a webu',
    pixelRatioCap: 1.0,
    shadowsEnabled: false,
    shadowMapSize: 0,
    shadowFrustumHalf: 0,
    shadowBias: 0,
    shadowNormalBias: 0,
    bloomEnabled: false,
    bloomStrength: 0,
    bloomRadius: 0,
    bloomThreshold: 1.2,
    bloomIntensityScale: 0,
    smaaEnabled: false,
    envMapEnabled: true,
    envIntensityScale: 0.55,
    treesEnabled: true,
    maxAnisotropy: 4,
    particleMultiplier: 0.45,
    fogDensityMultiplier: 1.35,
    chunkVisibilityDistance: 320,
    trackDetailDistance: 320,
    midDetailDistance: 170,
    nearDetailDistance: 85,
    aiCullDistance: 130,
    landmarkCullDistance: 500,
    cameraFar: 1050,
  },
  medium: {
    id: 'medium',
    label: 'Střední (RTX 3050)',
    shortLabel: 'Střední',
    description: 'DPR max 1.5, 2048px PCFSoft stíny s texel snappingem, jemný bloom, SMAA (cíl 60 FPS)',
    pixelRatioCap: 1.5,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    shadowFrustumHalf: 48,
    shadowBias: -0.00035,
    shadowNormalBias: 0.032,
    bloomEnabled: true,
    bloomStrength: 0.2,
    bloomRadius: 0.36,
    bloomThreshold: 1.12,
    bloomIntensityScale: 0.82,
    smaaEnabled: true,
    envMapEnabled: true,
    envIntensityScale: 1.0,
    treesEnabled: true,
    maxAnisotropy: 8,
    particleMultiplier: 1.0,
    fogDensityMultiplier: 1.0,
    chunkVisibilityDistance: 460,
    trackDetailDistance: 460,
    midDetailDistance: 250,
    nearDetailDistance: 125,
    aiCullDistance: 185,
    landmarkCullDistance: 720,
    cameraFar: 1600,
  },
  high: {
    id: 'high',
    label: 'Vysoká',
    shortLabel: 'Vysoká',
    description: 'DPR max 2.0, 4096px PCFSoft stíny s širším dosahem, 16× aniso, delší LOD a vzdálenější mlha',
    pixelRatioCap: 2.0,
    shadowsEnabled: true,
    shadowMapSize: 4096,
    shadowFrustumHalf: 76,
    shadowBias: -0.0003,
    shadowNormalBias: 0.028,
    bloomEnabled: true,
    bloomStrength: 0.26,
    bloomRadius: 0.44,
    bloomThreshold: 1.08,
    bloomIntensityScale: 0.95,
    smaaEnabled: true,
    envMapEnabled: true,
    envIntensityScale: 1.08,
    treesEnabled: true,
    maxAnisotropy: 16,
    particleMultiplier: 1.35,
    fogDensityMultiplier: 0.78,
    chunkVisibilityDistance: 650,
    trackDetailDistance: 650,
    midDetailDistance: 360,
    nearDetailDistance: 180,
    aiCullDistance: 260,
    landmarkCullDistance: 950,
    cameraFar: 1900,
  },
};

export function normalizeGraphicsPresetId(raw: unknown): GraphicsPresetId {
  if (raw === 'low' || raw === 'medium' || raw === 'high') {
    return raw;
  }
  if (raw === 'ultra') {
    return 'high';
  }
  return DEFAULT_GRAPHICS_PRESET_ID;
}

export function getGraphicsPreset(id: GraphicsPresetId | string): GraphicsPresetConfig {
  return GRAPHICS_PRESETS[normalizeGraphicsPresetId(id)];
}

export function nextGraphicsPreset(current: GraphicsPresetId): GraphicsPresetId {
  const idx = GRAPHICS_PRESET_ORDER.indexOf(current);
  if (idx < 0 || idx === GRAPHICS_PRESET_ORDER.length - 1) {
    return GRAPHICS_PRESET_ORDER[0];
  }
  return GRAPHICS_PRESET_ORDER[idx + 1];
}

export function loadGraphicsPresetPreference(
  storage: Pick<GraphicsPresetStorage, 'getItem'> | null | undefined
): GraphicsPresetId {
  if (!storage) return DEFAULT_GRAPHICS_PRESET_ID;
  try {
    const raw = storage.getItem(GRAPHICS_STORAGE_KEY);
    if (!raw) return DEFAULT_GRAPHICS_PRESET_ID;
    return normalizeGraphicsPresetId(raw.trim().toLowerCase());
  } catch {
    return DEFAULT_GRAPHICS_PRESET_ID;
  }
}

export function saveGraphicsPresetPreference(
  storage: Pick<GraphicsPresetStorage, 'setItem'> | null | undefined,
  presetId: GraphicsPresetId
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(GRAPHICS_STORAGE_KEY, normalizeGraphicsPresetId(presetId));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves effective HDR Bloom strength and threshold from the active graphics profile
 * and atmosphere preset without over-blooming daytime sky, asphalt, or white trams.
 */
export function resolveBloomParameters(
  preset: GraphicsPresetConfig,
  atmosphereBloomStrength: number,
  atmosphereBloomThreshold: number
): { strength: number; threshold: number } {
  if (!preset.bloomEnabled) {
    return { strength: 0, threshold: 1.5 };
  }
  const strength = Math.max(
    0.15,
    Math.min(0.32, atmosphereBloomStrength * preset.bloomIntensityScale)
  );
  const threshold = Math.max(
    1.05,
    Math.min(1.4, Math.max(preset.bloomThreshold, atmosphereBloomThreshold))
  );
  return { strength, threshold };
}

/**
 * Snaps an orthographic directional shadow target onto the shadow-map texel grid
 * in light-view space so static world shadow edges do not shimmer when the tram moves.
 */
export function computeSnappedShadowTarget(
  targetX: number,
  targetZ: number,
  sunOffset: readonly [number, number, number],
  frustumHalf: number,
  mapSize: number
): { x: number; y: number; z: number } {
  if (frustumHalf <= 0 || mapSize <= 0) {
    return { x: targetX, y: 0, z: targetZ };
  }
  const [sx, sy, sz] = sunOffset;
  const len = Math.hypot(sx, sy, sz);
  if (len < 1e-6) {
    return { x: targetX, y: 0, z: targetZ };
  }
  const dx = sx / len;
  const dy = sy / len;
  const dz = sz / len;

  // Orthonormal light right = normalize(cross((0, 1, 0), dir))
  let rx = dz;
  const ry = 0;
  let rz = -dx;
  const rLen = Math.hypot(rx, rz);
  if (rLen < 1e-5) {
    rx = 1;
    rz = 0;
  } else {
    rx /= rLen;
    rz /= rLen;
  }

  // lightUp = cross(dir, right)
  const ux = dy * rz - dz * ry;
  const uy = dz * rx - dx * rz;
  const uz = dx * ry - dy * rx;

  const texelSize = (2 * frustumHalf) / mapSize;
  const projRight = targetX * rx + targetZ * rz;
  const projUp = targetX * ux + targetZ * uz;
  const projDir = targetX * dx + targetZ * dz;

  const snappedRight = Math.round(projRight / texelSize) * texelSize;
  const snappedUp = Math.round(projUp / texelSize) * texelSize;

  return {
    x: rx * snappedRight + ux * snappedUp + dx * projDir,
    y: ry * snappedRight + uy * snappedUp + dy * projDir,
    z: rz * snappedRight + uz * snappedUp + dz * projDir,
  };
}
