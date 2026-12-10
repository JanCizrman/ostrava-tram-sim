import type { DispecerStop, DispecerTrackSegment, TramModelId, TramModelSpec } from './types.ts';

export const STARTING_BUDGET_CZK = 10_000_000;
export const STARTING_REPUTATION = 4.5;
export const STARTING_TIME_MINUTES = 5 * 60; // 05:00
export const FARE_PER_PASSENGER_CZK = 25;

export const TRACK_BUILD_COST_CZK = 400_000;
export const STOP_BUILD_COST_CZK = 500_000;
export const STOP_UPGRADE_COST_CZK = 600_000;
export const STOP_UPGRADE_CAPACITY_BONUS = 35;
export const STOP_UPGRADE_BOARDING_FACTOR = 1.2;

export const DEPOT_UPGRADE_COST_CZK = 4_000_000;
export const DEPOT_BASE_CAPACITY = 5;
export const DEPOT_LEVEL2_CAPACITY_BONUS = 5;

export const BASE_STOP_CAPACITY = 50;
export const OSTRAVA_WORLD_CENTER = { x: 15.0, y: 15.0 } as const;
export const BASE_DWELL_GAME_MIN = 1.5;

export const TRAM_CATALOG: Record<TramModelId, TramModelSpec> = {
  t3_solo: {
    id: 't3_solo',
    name: 'Tatra T3 (Solo)',
    shortName: 'T3',
    priceCzk: 1_500_000,
    capacity: 110,
    reliabilityPct: 82,
    dailyCostCzk: 1_200,
    speedUnitsPerMin: 1.12,
    requiredDepotLevel: 1,
    liveryNote: 'Ostravský DPO modro-bílo-žlutý nátěr',
  },
  t3_pair: {
    id: 't3_pair',
    name: 'Tatra T3 + T3 (Souprava)',
    shortName: 'T3+T3',
    priceCzk: 2_800_000,
    capacity: 220,
    reliabilityPct: 80,
    dailyCostCzk: 2_400,
    speedUnitsPerMin: 1.04,
    requiredDepotLevel: 1,
    liveryNote: 'Dvojice vozů T3 v DPO modro-bílo-žlutém nátěru',
  },
  vario_lf: {
    id: 'vario_lf',
    name: 'VarioLF',
    shortName: 'VarioLF',
    priceCzk: 3_200_000,
    capacity: 160,
    reliabilityPct: 88,
    dailyCostCzk: 1_800,
    speedUnitsPerMin: 1.26,
    requiredDepotLevel: 1,
    liveryNote: 'Částečně nízkopodlažní modro-bílý vůz DPO',
  },
  stadler_nova: {
    id: 'stadler_nova',
    name: 'Stadler Tango NF2 (nOVA)',
    shortName: 'nOVA',
    priceCzk: 5_000_000,
    capacity: 210,
    reliabilityPct: 96,
    dailyCostCzk: 2_900,
    speedUnitsPerMin: 1.40,
    requiredDepotLevel: 2,
    liveryNote: 'Moderní kloubová tramvaj DPO Ostrava',
  },
};

export const TRAM_MODEL_ORDER: readonly TramModelId[] = [
  't3_solo',
  't3_pair',
  'vario_lf',
  'stadler_nova',
];

export interface OstravaMapDistrictBlock {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly elevation: number;
  readonly color: string;
  readonly roofColor: string;
}

export interface OstravaEventTemplate {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly preferredStopId: string;
  readonly fallbackStopId: string;
  readonly demandMultiplier: number;
  readonly bonusLabel: string;
}

export const OSTRAVA_EVENT_TEMPLATES: readonly OstravaEventTemplate[] = [
  {
    id: 'hockey_arena',
    title: 'Hokej v Ostravar Aréně',
    description: 'Zápas HC Vítkovice Ridera — fanoušci proudí na Arénu.',
    preferredStopId: 'ostravar_arena',
    fallbackStopId: 'karolina',
    demandMultiplier: 3.5,
    bonusLabel: '+250 % poptávka',
  },
  {
    id: 'concert_dolni_vitkovice',
    title: 'Koncert v Dolních Vítkovicích',
    description: 'Velký hudební festival pod vysokými pecemi v DOV.',
    preferredStopId: 'dolni_vitkovice',
    fallbackStopId: 'karolina',
    demandMultiplier: 3.2,
    bonusLabel: '+220 % poptávka',
  },
  {
    id: 'shopping_karolina',
    title: 'Nákupní vlna v Nové Karolině',
    description: 'Mimořádné slevy v Trojhalí a Forum Nová Karolina.',
    preferredStopId: 'karolina',
    fallbackStopId: 'karolina',
    demandMultiplier: 2.8,
    bonusLabel: '+180 % poptávka',
  },
  {
    id: 'trains_hlavni',
    title: 'Příjezd dálkových vlaků (Hl. nádraží)',
    description: 'Souběh rychlíků z Prahy a Brna na Hlavním nádraží.',
    preferredStopId: 'hlavni_nadrazi',
    fallbackStopId: 'hlavni_nadrazi',
    demandMultiplier: 2.7,
    bonusLabel: '+170 % poptávka',
  },
  {
    id: 'campus_poruba',
    title: 'Studentský den VŠB-TUO Poruba',
    description: 'Silná poptávka z kolejí směrem do centra a Poruby.',
    preferredStopId: 'poruba',
    fallbackStopId: 'namesti_republiky',
    demandMultiplier: 2.9,
    bonusLabel: '+190 % poptávka',
  },
];

export function createInitialOstravaStops(): DispecerStop[] {
  return [
    {
      id: 'hlavni_nadrazi',
      name: 'Hlavní nádraží',
      district: 'Přívoz',
      zoneType: 'hub',
      x: 8.0,
      y: 14.2,
      landmark: 'hlavni_nadrazi',
      built: true,
      upgraded: false,
      waiting: 10,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'vozovna_kriva',
      name: 'Vozovna Křivá',
      district: 'Přívoz • Depo',
      zoneType: 'hub',
      x: 11.2,
      y: 9.6,
      landmark: 'vozovna',
      built: true,
      upgraded: false,
      waiting: 4,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'stodolni',
      name: 'Centrum / Stodolní',
      district: 'Moravská Ostrava',
      zoneType: 'center',
      x: 13.1,
      y: 13.5,
      built: true,
      upgraded: false,
      waiting: 12,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'namesti_republiky',
      name: 'Náměstí Republiky',
      district: 'Centrum • Uzel',
      zoneType: 'hub',
      x: 15.8,
      y: 16.8,
      built: true,
      upgraded: false,
      waiting: 14,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'karolina',
      name: 'Nová Karolina',
      district: 'Karolina',
      zoneType: 'center',
      x: 18.6,
      y: 11.8,
      landmark: 'karolina',
      built: true,
      upgraded: false,
      waiting: 16,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'vystaviste',
      name: 'Výstaviště',
      district: 'Černá louka',
      zoneType: 'center',
      x: 16.6,
      y: 7.8,
      built: false,
      upgraded: false,
      waiting: 0,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'dolni_vitkovice',
      name: 'Dolní Vítkovice',
      district: 'Vítkovice • DOV',
      zoneType: 'industry',
      x: 20.9,
      y: 15.7,
      landmark: 'dolni_vitkovice',
      built: false,
      upgraded: false,
      waiting: 0,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'ostravar_arena',
      name: 'Ostravar Aréna',
      district: 'Zábřeh • Aréna',
      zoneType: 'industry',
      x: 17.8,
      y: 20.8,
      landmark: 'ostravar_arena',
      built: false,
      upgraded: false,
      waiting: 0,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'dubina',
      name: 'Dubina',
      district: 'Jih • Sídliště',
      zoneType: 'housing',
      x: 23.1,
      y: 18.7,
      landmark: 'dubina',
      built: false,
      upgraded: false,
      waiting: 0,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'svinov',
      name: 'Svinov mosty',
      district: 'Svinov • Uzel',
      zoneType: 'hub',
      x: 11.6,
      y: 20.4,
      built: false,
      upgraded: false,
      waiting: 0,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'poruba',
      name: 'Poruba • Hlavní třída',
      district: 'Poruba • Sídliště',
      zoneType: 'housing',
      x: 7.0,
      y: 21.2,
      landmark: 'poruba',
      built: false,
      upgraded: false,
      waiting: 0,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
  ];
}

export function createInitialOstravaTracks(): DispecerTrackSegment[] {
  return [
    {
      id: 'seg_hlavni_stodolni',
      fromStopId: 'hlavni_nadrazi',
      toStopId: 'stodolni',
      label: 'Hlavní nádraží ↔ Stodolní',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 5.1,
      built: true,
    },
    {
      id: 'seg_vozovna_stodolni',
      fromStopId: 'vozovna_kriva',
      toStopId: 'stodolni',
      label: 'Vozovna Křivá ↔ Stodolní',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 4.3,
      built: true,
    },
    {
      id: 'seg_stodolni_rep',
      fromStopId: 'stodolni',
      toStopId: 'namesti_republiky',
      label: 'Stodolní ↔ Náměstí Republiky',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 4.3,
      built: true,
    },
    {
      id: 'seg_rep_karolina',
      fromStopId: 'namesti_republiky',
      toStopId: 'karolina',
      label: 'Náměstí Republiky ↔ Nová Karolina',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 5.7,
      built: true,
    },
    {
      id: 'seg_karolina_vystaviste',
      fromStopId: 'karolina',
      toStopId: 'vystaviste',
      label: 'Nová Karolina ↔ Výstaviště',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 4.5,
      built: false,
    },
    {
      id: 'seg_karolina_dov',
      fromStopId: 'karolina',
      toStopId: 'dolni_vitkovice',
      label: 'Nová Karolina ↔ Dolní Vítkovice',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 4.5,
      built: false,
    },
    {
      id: 'seg_dov_arena',
      fromStopId: 'dolni_vitkovice',
      toStopId: 'ostravar_arena',
      label: 'Dolní Vítkovice ↔ Ostravar Aréna',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 6.0,
      built: false,
    },
    {
      id: 'seg_rep_arena',
      fromStopId: 'namesti_republiky',
      toStopId: 'ostravar_arena',
      label: 'Náměstí Republiky ↔ Ostravar Aréna',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 4.5,
      built: false,
    },
    {
      id: 'seg_arena_dubina',
      fromStopId: 'ostravar_arena',
      toStopId: 'dubina',
      label: 'Ostravar Aréna ↔ Dubina',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 5.7,
      built: false,
    },
    {
      id: 'seg_rep_svinov',
      fromStopId: 'namesti_republiky',
      toStopId: 'svinov',
      label: 'Náměstí Republiky ↔ Svinov mosty',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 5.5,
      built: false,
    },
    {
      id: 'seg_svinov_poruba',
      fromStopId: 'svinov',
      toStopId: 'poruba',
      label: 'Svinov mosty ↔ Poruba',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 4.7,
      built: false,
    },
  ];
}

// Logical 2D river polyline (Ostravice flowing along east edge of center)
export const OSTRAVICE_RIVER_POINTS: ReadonlyArray<readonly [number, number]> = [
  [13.0, 0.5],
  [16.5, 4.5],
  [19.8, 7.8],
  [21.8, 11.2],
  [23.4, 14.8],
  [25.0, 18.6],
  [27.5, 23.5],
  [30.5, 29.5],
];

// Stylised 2.5D city district blocks & plaque anchors for the isometric map
export const OSTRAVA_DISTRICT_BLOCKS: readonly OstravaMapDistrictBlock[] = [
  {
    id: 'blk_privoz',
    name: 'HLAVNÍ NÁDRAŽÍ',
    x: 6.4,
    y: 12.2,
    w: 2.8,
    h: 2.4,
    elevation: 18,
    color: '#e6cf93',
    roofColor: '#9c5243',
  },
  {
    id: 'blk_centrum',
    name: 'CENTRUM',
    x: 13.0,
    y: 13.4,
    w: 3.4,
    h: 3.6,
    elevation: 24,
    color: '#e5d4b7',
    roofColor: '#b85d43',
  },
  {
    id: 'blk_karolina',
    name: 'KAROLINA',
    x: 17.6,
    y: 10.6,
    w: 2.8,
    h: 2.6,
    elevation: 22,
    color: '#cbd5e1',
    roofColor: '#60a5fa',
  },
  {
    id: 'blk_dov',
    name: 'DOLNÍ VÍTKOVICE',
    x: 19.6,
    y: 14.6,
    w: 3.0,
    h: 2.8,
    elevation: 28,
    color: '#7a4b38',
    roofColor: '#5e3628',
  },
  {
    id: 'blk_poruba',
    name: 'PORUBA',
    x: 5.5,
    y: 19.6,
    w: 3.0,
    h: 2.8,
    elevation: 19,
    color: '#e8dec6',
    roofColor: '#9f6a54',
  },
  {
    id: 'blk_dubina',
    name: 'DUBINA',
    x: 21.8,
    y: 17.4,
    w: 2.8,
    h: 2.8,
    elevation: 20,
    color: '#ded7c8',
    roofColor: '#8d5b4c',
  },
  {
    id: 'blk_svinov',
    name: 'SVINOV',
    x: 10.4,
    y: 19.2,
    w: 2.2,
    h: 2.2,
    elevation: 16,
    color: '#e0d6c2',
    roofColor: '#7c6f64',
  },
  {
    id: 'blk_arena',
    name: 'ZÁBŘEH',
    x: 16.5,
    y: 19.4,
    w: 2.6,
    h: 2.5,
    elevation: 20,
    color: '#dbe2ea',
    roofColor: '#94a3b8',
  },
];
