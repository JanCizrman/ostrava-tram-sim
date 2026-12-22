export type InteriorSectionId = 'front' | 'rear';

export type CharacterHairStyle = 0 | 1 | 2; // 0 = short, 1 = bob/longer, 2 = winter beanie

export interface InteriorPassengerSlot {
  readonly id: number;
  readonly section: InteriorSectionId;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly seated: boolean;
  readonly colorHex: number;
  readonly skinHex: number;
  readonly pantsHex: number;
  readonly hairHex: number;
  readonly beanieHex: number;
  readonly hairStyle: CharacterHairStyle;
  readonly beanieRoll01: number;
  readonly faceIndex: number; // 0..15 into shared 4x4 face atlas
  readonly heightScale: number;
  readonly shoulderScale: number;
  readonly headWidthScale: number;
  readonly headHeightScale: number;
  readonly headYawOffset: number;
}

export interface SectionPassengerSplit {
  readonly front: readonly InteriorPassengerSlot[];
  readonly rear: readonly InteriorPassengerSlot[];
}

export const INTERIOR_FLOOR_Y = 0.59;
export const INTERIOR_SEAT_TOP_Y = 1.08;
export const INTERIOR_CEILING_Y = 2.74;
export const INTERIOR_HALF_WIDTH = 1.12;
export const INTERIOR_MIN_SLOT_SPACING_M = 0.36;

// Realistic Central European urban coat/jacket palette matching outdoor pedestrians
const COAT_PALETTE = [
  0x1e3a5f, // navy
  0x2c3e50, // dark slate blue
  0x4b5563, // charcoal grey
  0x6b7280, // urban grey
  0x3f4f3c, // olive
  0x556042, // muted khaki-olive
  0xa89275, // beige / camel
  0x8c7355, // warm taupe
  0x6e2636, // burgundy
  0x1f2933, // near-black
  0x28363d, // dark petrol
  0x9a3412, // occasional rust accent
  0x1d4ed8, // occasional blue accent
  0x0f766e, // occasional teal accent
] as const;

const SKIN_PALETTE = [0xf2cbb0, 0xe8bc9b, 0xddb08d, 0xf6d4be, 0xc99672, 0xeec4a4] as const;
const PANTS_PALETTE = [0x1e293b, 0x334155, 0x0f172a, 0x3f3f46, 0x3b4958, 0x4a463f] as const;
const HAIR_PALETTE = [0x231a15, 0x3b2a22, 0x5c3d2e, 0x7c5c3b, 0xa88a64, 0x6b7280, 0x472d20] as const;
const BEANIE_PALETTE = [0x1e293b, 0x7f1d1d, 0x365314, 0x92400e, 0x374151, 0x1e3a5f, 0x52525b] as const;

function seededRand(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeAppearance(
  slotSeed: number,
  prevCoat: number,
  prevFace: number
): Pick<
  InteriorPassengerSlot,
  | 'colorHex'
  | 'skinHex'
  | 'pantsHex'
  | 'hairHex'
  | 'beanieHex'
  | 'hairStyle'
  | 'beanieRoll01'
  | 'faceIndex'
  | 'heightScale'
  | 'shoulderScale'
  | 'headWidthScale'
  | 'headHeightScale'
  | 'headYawOffset'
> {
  const rng = seededRand(slotSeed * 2654435761 + 1013);
  let colorHex = COAT_PALETTE[Math.floor(rng() * COAT_PALETTE.length)];
  if (colorHex === prevCoat) {
    colorHex = COAT_PALETTE[(COAT_PALETTE.indexOf(colorHex) + 3) % COAT_PALETTE.length];
  }
  let faceIndex = Math.floor(rng() * 16);
  if (faceIndex === prevFace) {
    faceIndex = (faceIndex + 5) % 16;
  }
  const styleRoll = rng();
  const hairStyle: CharacterHairStyle = styleRoll < 0.5 ? 0 : styleRoll < 0.84 ? 1 : 2;
  const heightMeters = 1.62 + rng() * 0.24;
  return {
    colorHex,
    skinHex: SKIN_PALETTE[Math.floor(rng() * SKIN_PALETTE.length)],
    pantsHex: PANTS_PALETTE[Math.floor(rng() * PANTS_PALETTE.length)],
    hairHex: HAIR_PALETTE[Math.floor(rng() * HAIR_PALETTE.length)],
    beanieHex: BEANIE_PALETTE[Math.floor(rng() * BEANIE_PALETTE.length)],
    hairStyle,
    beanieRoll01: rng(),
    faceIndex,
    heightScale: heightMeters / 1.74,
    shoulderScale: 0.91 + rng() * 0.18,
    headWidthScale: 0.93 + rng() * 0.14,
    headHeightScale: 0.94 + rng() * 0.12,
    headYawOffset: (rng() - 0.5) * 0.42,
  };
}

function buildSectionSeatedSlots(section: InteriorSectionId): InteriorPassengerSlot[] {
  const maxInteriorZ = section === 'front' ? 3.1 : 4.25;
  const rows: InteriorPassengerSlot[] = [];
  let idx = section === 'front' ? 1 : 101;
  let prevCoat = -1;
  let prevFace = -1;

  for (let z = -4.2; z <= maxInteriorZ + 1e-4; z += 1.05) {
    if (Math.abs(z + 2.4) < 0.75 || Math.abs(z - 2.2) < 0.75) continue;
    for (const side of [-1, 1] as const) {
      const zr = Math.round(z * 100) / 100;
      const app = makeAppearance(idx, prevCoat, prevFace);
      prevCoat = app.colorHex;
      prevFace = app.faceIndex;
      rows.push({
        id: 0,
        section,
        x: side * 0.88,
        y: INTERIOR_SEAT_TOP_Y,
        z: zr + 0.04,
        yaw: 0,
        seated: true,
        ...app,
      });
      idx++;
    }
  }
  return rows;
}

function buildSectionStandingSlots(section: InteriorSectionId): InteriorPassengerSlot[] {
  // Placed beside grab poles & inside door vestibules, strictly outside the |x| <= 0.45 walking aisle
  // and clear of seats (|x| >= 0.65 at seat rows) and articulated joint / cab bulkhead.
  const coords: readonly { x: number; z: number; yaw: number }[] =
    section === 'front'
      ? [
          { x: 0.62, z: -2.55, yaw: -Math.PI * 0.5 },
          { x: -0.62, z: -2.15, yaw: Math.PI * 0.5 },
          { x: 0.62, z: 1.95, yaw: -Math.PI * 0.5 },
          { x: -0.62, z: 2.35, yaw: Math.PI * 0.5 },
          { x: -0.5, z: -1.55, yaw: Math.PI * 0.35 },
          { x: 0.5, z: -0.52, yaw: -Math.PI * 0.35 },
          { x: -0.5, z: 0.52, yaw: Math.PI * 0.4 },
          { x: 0.5, z: 1.48, yaw: -Math.PI * 0.45 },
          { x: -0.56, z: -2.65, yaw: Math.PI * 0.65 },
          { x: 0.56, z: 2.55, yaw: -Math.PI * 0.65 },
        ]
      : [
          { x: 0.62, z: -2.55, yaw: -Math.PI * 0.5 },
          { x: -0.62, z: -2.15, yaw: Math.PI * 0.5 },
          { x: 0.62, z: 1.95, yaw: -Math.PI * 0.5 },
          { x: -0.62, z: 2.35, yaw: Math.PI * 0.5 },
          { x: -0.5, z: -1.55, yaw: Math.PI * 0.35 },
          { x: 0.5, z: -0.52, yaw: -Math.PI * 0.35 },
          { x: -0.5, z: 0.52, yaw: Math.PI * 0.4 },
          { x: 0.5, z: 1.48, yaw: -Math.PI * 0.45 },
          { x: -0.5, z: 2.7, yaw: Math.PI * 0.5 },
          { x: 0.5, z: 3.65, yaw: -Math.PI * 0.4 },
        ];

  let idx = section === 'front' ? 201 : 301;
  let prevCoat = -1;
  let prevFace = -1;
  return coords.map((c) => {
    const app = makeAppearance(idx, prevCoat, prevFace);
    prevCoat = app.colorHex;
    prevFace = app.faceIndex;
    const slot: InteriorPassengerSlot = {
      id: 0,
      section,
      x: c.x,
      y: INTERIOR_FLOOR_Y,
      z: c.z,
      yaw: c.yaw,
      seated: false,
      ...app,
    };
    idx++;
    return slot;
  });
}

/**
 * Builds deterministic, non-overlapping seated and standing slots across both Stadler Tango NF2 sections.
 * Interleaves seated & standing slots across front & rear so even moderate loads show both postures.
 */
export function buildInteriorPassengerSlots(): InteriorPassengerSlot[] {
  const fSeated = buildSectionSeatedSlots('front');
  const rSeated = buildSectionSeatedSlots('rear');
  const fStand = buildSectionStandingSlots('front');
  const rStand = buildSectionStandingSlots('rear');

  const ordered: InteriorPassengerSlot[] = [];
  let fs = 0;
  let rs = 0;
  let ft = 0;
  let rt = 0;

  while (
    fs < fSeated.length ||
    rs < rSeated.length ||
    ft < fStand.length ||
    rt < rStand.length
  ) {
    if (fs < fSeated.length) ordered.push(fSeated[fs++]);
    if (rs < rSeated.length) ordered.push(rSeated[rs++]);
    if (ft < fStand.length) ordered.push(fStand[ft++]);
    if (fs < fSeated.length) ordered.push(fSeated[fs++]);
    if (rs < rSeated.length) ordered.push(rSeated[rs++]);
    if (rt < rStand.length) ordered.push(rStand[rt++]);
  }

  return ordered.map((slot, id) => ({ ...slot, id }));
}

/**
 * Computes how many interior passenger meshes are visible for the current tram passenger count.
 * Scales 1:1 with boarding/alighting up to total available slots so every boarded passenger appears inside.
 */
export function computeVisibleInteriorPassengerCount(
  passengerCount: number,
  capacity: number,
  totalSlots: number
): number {
  if (passengerCount <= 0 || totalSlots <= 0) return 0;
  const clampedCount = Math.max(0, Math.min(Math.max(1, capacity), Math.round(passengerCount)));
  return Math.min(totalSlots, clampedCount);
}

/**
 * Splits active interior slots into front and rear section lists, optionally filtering standing
 * passengers too close to a walking player inside the salon.
 */
export function splitVisibleSlotsBySection(
  slots: readonly InteriorPassengerSlot[],
  visibleCount: number,
  excludeNear?: { readonly section: InteriorSectionId; readonly x: number; readonly z: number } | null
): SectionPassengerSplit {
  const limit = Math.max(0, Math.min(slots.length, visibleCount));
  const front: InteriorPassengerSlot[] = [];
  const rear: InteriorPassengerSlot[] = [];

  for (let i = 0; i < limit; i++) {
    const slot = slots[i];
    if (
      excludeNear &&
      !slot.seated &&
      slot.section === excludeNear.section &&
      Math.hypot(slot.x - excludeNear.x, slot.z - excludeNear.z) < 0.7
    ) {
      continue;
    }
    if (slot.section === 'front') {
      front.push(slot);
    } else {
      rear.push(slot);
    }
  }

  return { front, rear };
}
