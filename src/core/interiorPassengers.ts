export type InteriorSectionId = 'front' | 'rear';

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

const COAT_PALETTE = [
  0x1e3a8a,
  0x334155,
  0x991b1b,
  0x065f46,
  0x7c2d12,
  0x475569,
  0x312e81,
  0x0f766e,
  0x6b21a8,
  0x1f2937,
] as const;

const SKIN_PALETTE = [0xf1c27d, 0xe5b887, 0xd9a066, 0xf5cfa0] as const;
const PANTS_PALETTE = [0x1e293b, 0x0f172a, 0x334155, 0x27272a] as const;

function buildSectionSeatedSlots(section: InteriorSectionId): InteriorPassengerSlot[] {
  const maxInteriorZ = section === 'front' ? 3.1 : 4.25;
  const rows: InteriorPassengerSlot[] = [];
  let idx = section === 'front' ? 0 : 17;

  for (let z = -4.2; z <= maxInteriorZ + 1e-4; z += 1.05) {
    if (Math.abs(z + 2.4) < 0.75 || Math.abs(z - 2.2) < 0.75) continue;
    for (const side of [-1, 1] as const) {
      const zr = Math.round(z * 100) / 100;
      rows.push({
        id: 0,
        section,
        x: side * 0.88,
        y: INTERIOR_SEAT_TOP_Y,
        z: zr + 0.04,
        yaw: 0,
        seated: true,
        colorHex: COAT_PALETTE[idx % COAT_PALETTE.length],
        skinHex: SKIN_PALETTE[idx % SKIN_PALETTE.length],
        pantsHex: PANTS_PALETTE[idx % PANTS_PALETTE.length],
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

  let idx = section === 'front' ? 5 : 23;
  return coords.map((c) => {
    const slot: InteriorPassengerSlot = {
      id: 0,
      section,
      x: c.x,
      y: INTERIOR_FLOOR_Y,
      z: c.z,
      yaw: c.yaw,
      seated: false,
      colorHex: COAT_PALETTE[idx % COAT_PALETTE.length],
      skinHex: SKIN_PALETTE[idx % SKIN_PALETTE.length],
      pantsHex: PANTS_PALETTE[idx % PANTS_PALETTE.length],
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
