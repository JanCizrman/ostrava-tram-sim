export type VehicleModelSlot = 'sedan' | 'hatchback' | 'van' | 'police' | 'ambulance';

export type CustomCivilianVehicleVariant =
  | 'sedan'
  | 'wagon'
  | 'hatchback'
  | 'compact'
  | 'suv'
  | 'offroad'
  | 'coupe'
  | 'sport'
  | 'minivan'
  | 'pickup';

export const DEFAULT_CUSTOM_POOL_VARIANTS: readonly CustomCivilianVehicleVariant[] = [
  'sedan',
  'wagon',
  'hatchback',
  'compact',
  'suv',
  'minivan',
  'coupe',
] as const;

export const CUSTOM_VEHICLE_TARGET_LENGTHS: Readonly<Record<CustomCivilianVehicleVariant, number>> = {
  compact: 4.05,
  hatchback: 4.25,
  coupe: 4.45,
  sport: 4.48,
  sedan: 4.6,
  wagon: 4.7,
  suv: 4.68,
  offroad: 4.55,
  minivan: 5.05,
  pickup: 5.2,
};

export type VehicleMaterialBucket = 'paint' | 'glass' | 'trim';

export type VehicleForwardAxis = '+z' | '-z' | '+x' | '-x';

/**
 * Forward axis in local space for cars extracted from `generic_passenger_car_pack.glb`.
 * Adjusted to `+Z` by `computeVehicleNormalizationTransform`.
 */
export const CUSTOM_PACK_FORWARD_AXIS: VehicleForwardAxis = '-z';

export interface Vec3Like {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface VehicleNormalizationTransform {
  readonly scale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly offsetZ: number;
  readonly rotationY: number;
  readonly width: number;
  readonly height: number;
  readonly length: number;
}

/**
 * Czech IZS paint overrides applied per-instance on the `paint` bucket.
 */
export const IZS_LIVERY_COLORS = {
  police: 0xe2e8f0,
  ambulance: 0xfacc15,
} as const;

/**
 * Kenney Car Kit GLB models face +Z (verified: grille at +1.475, ambulance rear doors at -1.475).
 */
export const KENNEY_CAR_KIT_FORWARD_AXIS: VehicleForwardAxis = '+z';

export function forwardAxisToRotationY(axis: VehicleForwardAxis): number {
  switch (axis) {
    case '+z':
      return 0;
    case '-z':
      return Math.PI;
    case '+x':
      return -Math.PI * 0.5;
    case '-x':
      return Math.PI * 0.5;
  }
}

/**
 * Computes a uniform scale + center/ground translation + Y rotation that normalizes
 * any vehicle GLB so wheels sit at y = 0, centered on XZ, facing +Z, scaled to targetLength.
 */
export function computeVehicleNormalizationTransform(
  bboxMin: Vec3Like,
  bboxMax: Vec3Like,
  targetLength: number,
  forwardAxis: VehicleForwardAxis = KENNEY_CAR_KIT_FORWARD_AXIS
): VehicleNormalizationTransform {
  const rawX = Math.max(0.01, bboxMax.x - bboxMin.x);
  const rawY = Math.max(0.01, bboxMax.y - bboxMin.y);
  const rawZ = Math.max(0.01, bboxMax.z - bboxMin.z);

  const rotationY = forwardAxisToRotationY(forwardAxis);
  const orientedLength = forwardAxis === '+x' || forwardAxis === '-x' ? rawX : rawZ;
  const orientedWidth = forwardAxis === '+x' || forwardAxis === '-x' ? rawZ : rawX;

  const scale = targetLength / Math.max(0.01, orientedLength);
  const centerX = (bboxMin.x + bboxMax.x) * 0.5;
  const centerZ = (bboxMin.z + bboxMax.z) * 0.5;

  // Offset applied after rotationY + uniform scale around origin:
  // rotate (centerX, centerZ) by rotationY, then negate.
  const cos = Math.cos(rotationY);
  const sin = Math.sin(rotationY);
  const rotCenterX = centerX * cos + centerZ * sin;
  const rotCenterZ = -centerX * sin + centerZ * cos;

  return {
    scale,
    offsetX: -rotCenterX * scale,
    offsetY: -bboxMin.y * scale,
    offsetZ: -rotCenterZ * scale,
    rotationY,
    width: orientedWidth * scale,
    height: rawY * scale,
    length: orientedLength * scale,
  };
}

/**
 * Classifies a material name (for named-material GLBs) into paint / glass / trim.
 */
export function classifyVehicleMaterialBucket(materialName: string): VehicleMaterialBucket {
  const norm = materialName.toLowerCase();
  if (/glass|window|windshield|windscreen/.test(norm)) {
    return 'glass';
  }
  if (/paint|body|car_color|chassis_paint|livery/.test(norm)) {
    return 'paint';
  }
  return 'trim';
}

/**
 * Classifies a sampled sRGB texel from Kenney Car Kit's shared `colormap.png`
 * (per vehicle slot) into `paint` (recolored per-instance), `glass` (tinted windows),
 * or `trim` (wheels, rims, bumpers, grilles, lights, IZS stripes/beacons).
 */
export function classifyKenneyTexelBucket(
  slot: VehicleModelSlot,
  r: number,
  g: number,
  b: number
): VehicleMaterialBucket {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);

  // Kenney windows use pale sky-blue tint (#d4ecff .. #eef7ff)
  if (b >= 232 && r >= 200 && b - r >= 6 && g >= r + 4) {
    return 'glass';
  }

  switch (slot) {
    case 'sedan':
      // Orange-red primary paint
      if (r >= 195 && r - b >= 45 && r - g >= 20) {
        return 'paint';
      }
      return 'trim';
    case 'hatchback':
      // Green primary paint
      if (g >= 130 && g - r >= 24 && g - b >= 12) {
        return 'paint';
      }
      return 'trim';
    case 'van':
      // Medium blue primary paint (exclude very pale window blues already caught above)
      if (b >= 165 && b <= 230 && b - r >= 32 && b - g >= 14) {
        return 'paint';
      }
      return 'trim';
    case 'police':
      // Light silver/white body panels on police cruiser (dark chassis/bumpers/wheels stay trim)
      if (r >= 192 && g >= 192 && b >= 204 && max - min <= 26) {
        return 'paint';
      }
      return 'trim';
    case 'ambulance':
      // White ambulance box/cab panels (red stripes, dark tires, blue lightbar stay trim)
      if (r >= 202 && g >= 202 && b >= 210 && max - min <= 24) {
        return 'paint';
      }
      return 'trim';
  }
}

function stableHashInt(n: number): number {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

/**
 * Deterministically maps an AI traffic vehicle (`sedan` / `hatchback` / `van`)
 * onto one of the available custom civilian prototypes, falling back to `kind`
 * when custom variants are unavailable.
 */
export function selectCivilianVariantForCar(
  kind: 'sedan' | 'hatchback' | 'van',
  carId: number,
  availableVariants: readonly string[]
): string {
  if (availableVariants.length === 0) {
    return kind;
  }
  const availableSet = new Set(availableVariants);
  const candidatesByKind: Readonly<Record<'sedan' | 'hatchback' | 'van', readonly string[]>> = {
    sedan: ['sedan', 'wagon', 'suv', 'coupe'],
    hatchback: ['hatchback', 'compact', 'suv'],
    van: ['minivan', 'pickup', 'suv'],
  };
  const preferred = candidatesByKind[kind].filter((v) => availableSet.has(v));
  if (preferred.length === 0) {
    return availableSet.has(kind) ? kind : availableVariants[0];
  }
  const idx = stableHashInt(carId) % preferred.length;
  return preferred[idx];
}

/**
 * Selects up to 2 diverse custom civilian prototypes for parked cars inside a chunk
 * so draw calls stay well within the RTX 3050 budget.
 */
export function selectParkedVariantsForChunk(
  cx: number,
  cz: number,
  availableVariants: readonly string[]
): readonly string[] {
  if (availableVariants.length === 0) {
    return ['sedan'];
  }
  if (availableVariants.length === 1) {
    return [availableVariants[0]];
  }
  const hash = stableHashInt((cx * 73856093) ^ (cz * 19349663));
  const firstIdx = hash % availableVariants.length;
  const secondIdx = (firstIdx + 1 + ((hash >>> 8) % (availableVariants.length - 1))) % availableVariants.length;
  return [availableVariants[firstIdx], availableVariants[secondIdx]];
}

/**
 * High-poly exotic hero vehicle is skipped completely on the Low preset.
 */
export function shouldLoadHeroExoticVehicle(preset: 'low' | 'medium' | 'high'): boolean {
  return preset !== 'low';
}

export interface HeroAssignableCar {
  id: number;
  kind: string;
  isEmergency?: boolean;
  isHeroExotic?: boolean;
}

/**
 * Enforces the strict invariant that at most 1 civilian AI car on the whole map
 * carries `isHeroExotic = true` (never an emergency vehicle or bus).
 */
export function assignSingleHeroExoticCar(cars: HeroAssignableCar[]): number | null {
  let existingId: number | null = null;
  for (const car of cars) {
    const eligible = !car.isEmergency && (car.kind === 'sedan' || car.kind === 'hatchback');
    if (car.isHeroExotic) {
      if (eligible && existingId === null) {
        existingId = car.id;
      } else {
        car.isHeroExotic = false;
      }
    }
  }
  if (existingId !== null) {
    return existingId;
  }

  for (const car of cars) {
    if (!car.isEmergency && (car.kind === 'sedan' || car.kind === 'hatchback')) {
      car.isHeroExotic = true;
      return car.id;
    }
  }
  return null;
}
