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

export const TRAM_CATALOG: Record<TramModelId, TramModelSpec> = {
  t3_solo: {
    id: 't3_solo',
    name: 'Tatra T3 (Solo)',
    shortName: 'T3',
    priceCzk: 1_500_000,
    capacity: 110,
    reliabilityPct: 82,
    dailyCostCzk: 1_200,
    speedUnitsPerMin: 2.35,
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
    speedUnitsPerMin: 2.25,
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
    speedUnitsPerMin: 2.6,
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
    speedUnitsPerMin: 2.95,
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
      x: 5.2,
      y: 1.5,
      landmark: 'hlavni_nadrazi',
      built: true,
      upgraded: false,
      waiting: 14,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'vozovna_kriva',
      name: 'Vozovna Křivá',
      district: 'Přívoz • Depo',
      zoneType: 'hub',
      x: 3.4,
      y: 2.6,
      landmark: 'vozovna',
      built: true,
      upgraded: false,
      waiting: 5,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'stodolni',
      name: 'Centrum / Stodolní',
      district: 'Moravská Ostrava',
      zoneType: 'center',
      x: 5.3,
      y: 3.7,
      built: true,
      upgraded: false,
      waiting: 16,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'namesti_republiky',
      name: 'Náměstí Republiky',
      district: 'Centrum • Uzel',
      zoneType: 'hub',
      x: 5.0,
      y: 5.5,
      built: true,
      upgraded: false,
      waiting: 20,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'karolina',
      name: 'Nová Karolina',
      district: 'Karolina',
      zoneType: 'center',
      x: 6.4,
      y: 6.1,
      landmark: 'karolina',
      built: true,
      upgraded: false,
      waiting: 22,
      capacity: BASE_STOP_CAPACITY,
      overflowTicks: 0,
    },
    {
      id: 'vystaviste',
      name: 'Výstaviště',
      district: 'Černá louka',
      zoneType: 'center',
      x: 7.4,
      y: 4.8,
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
      x: 6.5,
      y: 8.1,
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
      x: 4.3,
      y: 8.5,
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
      x: 5.5,
      y: 10.7,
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
      x: 2.3,
      y: 5.3,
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
      x: 0.7,
      y: 3.6,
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
      lengthUnits: 2.2,
      built: true,
    },
    {
      id: 'seg_vozovna_stodolni',
      fromStopId: 'vozovna_kriva',
      toStopId: 'stodolni',
      label: 'Vozovna Křivá ↔ Stodolní',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 2.1,
      built: true,
    },
    {
      id: 'seg_stodolni_rep',
      fromStopId: 'stodolni',
      toStopId: 'namesti_republiky',
      label: 'Stodolní ↔ Náměstí Republiky',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 1.9,
      built: true,
    },
    {
      id: 'seg_rep_karolina',
      fromStopId: 'namesti_republiky',
      toStopId: 'karolina',
      label: 'Náměstí Republiky ↔ Nová Karolina',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 1.6,
      built: true,
    },
    {
      id: 'seg_karolina_vystaviste',
      fromStopId: 'karolina',
      toStopId: 'vystaviste',
      label: 'Nová Karolina ↔ Výstaviště',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 1.7,
      built: false,
    },
    {
      id: 'seg_karolina_dov',
      fromStopId: 'karolina',
      toStopId: 'dolni_vitkovice',
      label: 'Nová Karolina ↔ Dolní Vítkovice',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 2.1,
      built: false,
    },
    {
      id: 'seg_dov_arena',
      fromStopId: 'dolni_vitkovice',
      toStopId: 'ostravar_arena',
      label: 'Dolní Vítkovice ↔ Ostravar Aréna',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 2.3,
      built: false,
    },
    {
      id: 'seg_rep_arena',
      fromStopId: 'namesti_republiky',
      toStopId: 'ostravar_arena',
      label: 'Náměstí Republiky ↔ Ostravar Aréna',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 3.1,
      built: false,
    },
    {
      id: 'seg_arena_dubina',
      fromStopId: 'ostravar_arena',
      toStopId: 'dubina',
      label: 'Ostravar Aréna ↔ Dubina',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 2.5,
      built: false,
    },
    {
      id: 'seg_rep_svinov',
      fromStopId: 'namesti_republiky',
      toStopId: 'svinov',
      label: 'Náměstí Republiky ↔ Svinov mosty',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 2.8,
      built: false,
    },
    {
      id: 'seg_svinov_poruba',
      fromStopId: 'svinov',
      toStopId: 'poruba',
      label: 'Svinov mosty ↔ Poruba',
      buildCostCzk: TRACK_BUILD_COST_CZK,
      lengthUnits: 2.4,
      built: false,
    },
  ];
}

// Logical 2D river polyline (Ostravice flowing along east edge of center)
export const OSTRAVICE_RIVER_POINTS: ReadonlyArray<readonly [number, number]> = [
  [7.8, 0.2],
  [7.5, 2.0],
  [8.1, 4.0],
  [7.8, 6.4],
  [7.9, 8.8],
  [7.4, 11.4],
];

// Stylised 2.5D city district blocks for the isometric map
export const OSTRAVA_DISTRICT_BLOCKS: readonly OstravaMapDistrictBlock[] = [
  {
    id: 'blk_poruba',
    name: 'Poruba',
    x: 0.2,
    y: 2.5,
    w: 1.5,
    h: 2.2,
    elevation: 18,
    color: '#334155',
    roofColor: '#475569',
  },
  {
    id: 'blk_svinov',
    name: 'Svinov',
    x: 1.9,
    y: 4.6,
    w: 1.1,
    h: 1.4,
    elevation: 14,
    color: '#293548',
    roofColor: '#3b4a62',
  },
  {
    id: 'blk_privoz',
    name: 'Přívoz',
    x: 4.4,
    y: 0.9,
    w: 1.7,
    h: 1.3,
    elevation: 16,
    color: '#3b4254',
    roofColor: '#4e5870',
  },
  {
    id: 'blk_centrum',
    name: 'Centrum',
    x: 4.5,
    y: 3.1,
    w: 1.8,
    h: 2.7,
    elevation: 22,
    color: '#364152',
    roofColor: '#4b5970',
  },
  {
    id: 'blk_karolina',
    name: 'Karolina',
    x: 6.0,
    y: 5.5,
    w: 1.3,
    h: 1.4,
    elevation: 20,
    color: '#2c3d52',
    roofColor: '#3f5672',
  },
  {
    id: 'blk_dov',
    name: 'DOV',
    x: 5.9,
    y: 7.4,
    w: 1.4,
    h: 1.5,
    elevation: 24,
    color: '#452f2f',
    roofColor: '#624141',
  },
  {
    id: 'blk_arena',
    name: 'Zábřeh',
    x: 3.7,
    y: 7.8,
    w: 1.4,
    h: 1.4,
    elevation: 18,
    color: '#2f3d52',
    roofColor: '#415572',
  },
  {
    id: 'blk_dubina',
    name: 'Dubina',
    x: 4.8,
    y: 9.8,
    w: 1.6,
    h: 1.8,
    elevation: 19,
    color: '#334155',
    roofColor: '#475569',
  },
];
