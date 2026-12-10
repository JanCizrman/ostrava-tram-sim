import {
  OSTRAVICE_RIVER_POINTS,
  type DispecerStop,
  type DispecerTrackSegment,
} from '../../core/index.ts';
import {
  drawIsoBox,
  drawIsoGroundQuad,
  drawIsoPitchedBuilding,
  drawIsoTree,
  worldDirToScreenAngle,
  worldToScreen,
  type IsoCamera,
} from './isoProjection.ts';

export interface RoadSegment {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly major: boolean;
}

export interface CityBuilding {
  readonly wx: number;
  readonly wy: number;
  readonly w: number;
  readonly d: number;
  readonly wallH: number;
  readonly roofH: number;
  readonly pitched: boolean;
  readonly leftColor: string;
  readonly rightColor: string;
  readonly topOrRoofLight: string;
  readonly roofDark: string;
  readonly windowColor: string;
  readonly windowRows: number;
  readonly windowCols: number;
}

export interface CityTree {
  readonly wx: number;
  readonly wy: number;
  readonly radius: number;
  readonly variant: number;
}

export interface CityPark {
  readonly wx: number;
  readonly wy: number;
  readonly w: number;
  readonly d: number;
  readonly hasFountain: boolean;
}

export interface AmbientRoadLoop {
  readonly points: readonly (readonly [number, number])[];
  readonly totalLen: number;
}

export interface AmbientVehicleSpec {
  readonly loopIndex: number;
  readonly offsetFraction: number;
  readonly speedUnitsPerSec: number;
  readonly isBus: boolean;
  readonly color: string;
  readonly direction: 1 | -1;
}

export interface OstravaCityLayout {
  readonly roads: readonly RoadSegment[];
  readonly parks: readonly CityPark[];
  readonly buildings: readonly CityBuilding[];
  readonly trees: readonly CityTree[];
  readonly loops: readonly AmbientRoadLoop[];
  readonly ambientVehicles: readonly AmbientVehicleSpec[];
  readonly bridges: readonly { x1: number; y1: number; x2: number; y2: number }[];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pointToSegDist(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function pointToPolylineDist(
  px: number,
  py: number,
  pts: ReadonlyArray<readonly [number, number]>
): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = pointToSegDist(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

const PITCHED_PALETTES = [
  { left: '#ead7b7', right: '#d4be98', roofLight: '#c86446', roofDark: '#9e4730', win: '#4a6278' },
  { left: '#efd4c2', right: '#d8b7a2', roofLight: '#b94f3a', roofDark: '#8f3928', win: '#4a6278' },
  { left: '#e8dfb8', right: '#cfc496', roofLight: '#d1784f', roofDark: '#a65734', win: '#4c6175' },
  { left: '#e2dcd3', right: '#c7bfb4', roofLight: '#6e7b8a', roofDark: '#4f5a68', win: '#42596e' },
] as const;

const MODERN_PALETTES = [
  { left: '#e5e7eb', right: '#cbd5e1', top: '#94a3b8', win: '#52708c' },
  { left: '#ebe3d5', right: '#d5cbb9', top: '#b0a695', win: '#586c7e' },
  { left: '#dbe4ec', right: '#bccad6', top: '#8da1b5', win: '#4b6b88' },
] as const;

export function generateOstravaCityLayout(
  stops: readonly DispecerStop[],
  tracks: readonly DispecerTrackSegment[]
): OstravaCityLayout {
  const rng = mulberry32(2026105);
  const stopMap = new Map(stops.map((s) => [s.id, s]));

  const roads: RoadSegment[] = [];

  // 1. Roads aligned with every tram corridor
  for (const seg of tracks) {
    const a = stopMap.get(seg.fromStopId);
    const b = stopMap.get(seg.toStopId);
    if (a && b) {
      roads.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, major: true });
    }
  }

  // 2. Additional Ostrava urban avenues & outer city streets filling the viewport
  const extraRoads: readonly [number, number, number, number, boolean][] = [
    // Eastbound links across Ostravice river (bridges)
    [16.6, 7.8, 24.5, 4.5, true],
    [18.6, 11.8, 27.5, 11.0, true],
    [23.1, 18.7, 29.8, 17.5, true],
    // Centrum cross streets & outer loop
    [8.0, 14.2, 4.0, 15.2, true],
    [11.2, 9.6, 7.5, 7.5, false],
    [11.2, 9.6, 16.6, 7.8, false],
    [13.1, 13.5, 18.6, 11.8, false],
    [15.8, 16.8, 20.9, 15.7, false],
    [11.6, 20.4, 17.8, 20.8, true],
    [7.0, 21.2, 2.5, 22.8, false],
    [7.0, 21.2, 6.2, 17.0, false],
    [17.8, 20.8, 18.6, 26.8, false],
    [23.1, 18.7, 25.4, 24.8, false],
    [16.6, 7.8, 15.2, 2.5, false],
    [11.6, 20.4, 10.2, 26.5, false],
    [13.1, 13.5, 9.8, 16.8, false],
    [20.9, 15.7, 24.8, 13.2, false],
  ];
  for (const [x1, y1, x2, y2, major] of extraRoads) {
    roads.push({ x1, y1, x2, y2, major });
  }

  // Bridges over Ostravice
  const bridges = [
    { x1: 18.4, y1: 7.0, x2: 21.5, y2: 5.7 },
    { x1: 20.6, y1: 11.6, x2: 24.0, y2: 11.2 },
    { x1: 23.6, y1: 18.6, x2: 27.2, y2: 17.9 },
  ];

  // Parks with greenery & fountains
  const parks: CityPark[] = [
    { wx: 15.6, wy: 13.6, w: 2.0, d: 1.7, hasFountain: true }, // Komenského sady / Centrum park
    { wx: 15.5, wy: 19.3, w: 1.7, d: 1.4, hasFountain: false }, // Park by Ostravar Aréna
    { wx: 9.2, wy: 18.2, w: 1.8, d: 1.5, hasFountain: true }, // Svinov-Poruba green park
    { wx: 21.2, wy: 20.8, w: 1.8, d: 1.5, hasFountain: false }, // Dubina park
    { wx: 13.6, wy: 10.4, w: 1.7, d: 1.3, hasFountain: false }, // Přívoz park
    { wx: 25.6, wy: 14.5, w: 2.0, d: 1.8, hasFountain: false }, // Slezská Ostrava riverbank park
  ];

  // Candidate building grid across [-1..31] x [2..29]
  const buildings: CityBuilding[] = [];
  const trees: CityTree[] = [];

  const isClearForBuilding = (wx: number, wy: number, marginStop = 2.05): boolean => {
    // Keep railway corridor behind Hlavní nádraží clear
    if (wx > 4.0 && wx < 12.0 && wy < 13.0 && Math.abs((wx - 8.0) * 0.45 + (wy - 12.6)) < 1.35) {
      return false;
    }
    for (const s of stops) {
      const r = s.landmark ? marginStop + 0.55 : marginStop;
      if (Math.hypot(wx - s.x, wy - s.y) < r) return false;
    }
    for (const rd of roads) {
      const minD = rd.major ? 1.18 : 1.05;
      if (pointToSegDist(wx, wy, rd.x1, rd.y1, rd.x2, rd.y2) < minD) return false;
    }
    if (pointToPolylineDist(wx, wy, OSTRAVICE_RIVER_POINTS) < 1.85) return false;
    for (const p of parks) {
      if (Math.abs(wx - p.wx) < p.w * 0.58 && Math.abs(wy - p.wy) < p.d * 0.58) return false;
    }
    for (const b of buildings) {
      if (Math.hypot(wx - b.wx, wy - b.wy) < 1.25) return false;
    }
    return true;
  };

  // Curated dense Centrum / Poruba / Dubina blocks + outer city fabric
  for (let gx = 1.0; gx <= 30.0; gx += 1.65) {
    for (let gy = 2.5; gy <= 27.5; gy += 1.65) {
      const wx = gx + (rng() - 0.5) * 0.48;
      const wy = gy + (rng() - 0.5) * 0.48;

      if (!isClearForBuilding(wx, wy)) continue;

      const distCentrum = Math.hypot(wx - 14.4, wy - 14.8);
      const distPoruba = Math.hypot(wx - 7.5, wy - 20.6);
      const distDubina = Math.hypot(wx - 22.8, wy - 18.6);
      const distDov = Math.hypot(wx - 20.9, wy - 15.7);

      // Leave occasional green yards/trees
      const roll = rng();
      if (roll < 0.24) {
        trees.push({
          wx,
          wy,
          radius: 5.5 + rng() * 2.5,
          variant: Math.floor(rng() * 4),
        });
        continue;
      }

      if (distDov < 4.0) {
        // Industrial brick/steel annexes near Dolní Vítkovice
        buildings.push({
          wx,
          wy,
          w: 0.85 + rng() * 0.35,
          d: 0.72 + rng() * 0.3,
          wallH: 13 + rng() * 9,
          roofH: 5,
          pitched: rng() > 0.45,
          leftColor: '#9c6651',
          rightColor: '#7c4c3a',
          topOrRoofLight: '#6b473b',
          roofDark: '#4f332a',
          windowColor: '#3b2e2a',
          windowRows: 1,
          windowCols: 3,
        });
      } else if (distCentrum < 5.5 || (distPoruba > 4.5 && distDubina > 4.5 && rng() < 0.65)) {
        // Classic Ostrava Centrum / historic perimeter blocks with terracotta/slate pitched roofs
        const pal = PITCHED_PALETTES[Math.floor(rng() * PITCHED_PALETTES.length)];
        const w = 0.78 + rng() * 0.42;
        const d = 0.72 + rng() * 0.38;
        buildings.push({
          wx,
          wy,
          w,
          d,
          wallH: distCentrum < 4.5 ? 16 + rng() * 10 : 12 + rng() * 7,
          roofH: 6 + rng() * 4,
          pitched: true,
          leftColor: pal.left,
          rightColor: pal.right,
          topOrRoofLight: pal.roofLight,
          roofDark: pal.roofDark,
          windowColor: pal.win,
          windowRows: distCentrum < 4.5 ? 2 : 1,
          windowCols: 3,
        });
      } else {
        // Poruba / Dubina / modern panel & commercial blocks
        const pal = MODERN_PALETTES[Math.floor(rng() * MODERN_PALETTES.length)];
        const w = 0.85 + rng() * 0.48;
        const d = 0.68 + rng() * 0.34;
        buildings.push({
          wx,
          wy,
          w,
          d,
          wallH: distPoruba < 5.0 || distDubina < 5.0 ? 18 + rng() * 11 : 12 + rng() * 8,
          roofH: 0,
          pitched: false,
          leftColor: pal.left,
          rightColor: pal.right,
          topOrRoofLight: pal.top,
          roofDark: pal.top,
          windowColor: pal.win,
          windowRows: 2,
          windowCols: 4,
        });
      }
    }
  }

  // Trees inside parks & along streets
  for (const park of parks) {
    const count = park.hasFountain ? 8 : 7;
    for (let i = 0; i < count; i++) {
      const tx = park.wx + (rng() - 0.5) * (park.w * 0.78);
      const ty = park.wy + (rng() - 0.5) * (park.d * 0.78);
      if (park.hasFountain && Math.hypot(tx - park.wx, ty - park.wy) < 0.38) continue;
      trees.push({
        wx: tx,
        wy: ty,
        radius: 5.5 + rng() * 2.5,
        variant: i,
      });
    }
  }

  // Trees along Ostravice riverbanks
  for (let i = 0; i < OSTRAVICE_RIVER_POINTS.length - 1; i++) {
    const [ax, ay] = OSTRAVICE_RIVER_POINTS[i];
    const [bx, by] = OSTRAVICE_RIVER_POINTS[i + 1];
    for (let t = 0.15; t < 0.95; t += 0.32) {
      const rx = ax + (bx - ax) * t;
      const ry = ay + (by - ay) * t;
      for (const side of [-1, 1]) {
        const tx = rx + side * (1.25 + rng() * 0.35);
        const ty = ry - side * (0.45 + rng() * 0.25);
        if (roads.every((rd) => pointToSegDist(tx, ty, rd.x1, rd.y1, rd.x2, rd.y2) > 0.8)) {
          trees.push({ wx: tx, wy: ty, radius: 5.2 + rng() * 2.4, variant: i });
        }
      }
    }
  }

  // Ambient road loops for cars & blue-white DPO buses
  const rawLoops: readonly (readonly [number, number])[][] = [
    [
      [8.0, 14.2],
      [13.1, 13.5],
      [18.6, 11.8],
      [20.9, 15.7],
      [15.8, 16.8],
      [13.1, 13.5],
    ],
    [
      [7.0, 21.2],
      [11.6, 20.4],
      [17.8, 20.8],
      [23.1, 18.7],
      [29.5, 17.5],
      [23.1, 18.7],
      [17.8, 20.8],
      [11.6, 20.4],
    ],
    [
      [11.2, 9.6],
      [16.6, 7.8],
      [18.6, 11.8],
      [13.1, 13.5],
    ],
  ];

  const loops: AmbientRoadLoop[] = rawLoops.map((pts) => {
    let totalLen = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      totalLen += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    return { points: pts, totalLen };
  });

  const carColors = ['#eab308', '#ef4444', '#f8fafc', '#94a3b8', '#3b82f6'];
  const ambientVehicles: AmbientVehicleSpec[] = [];
  for (let i = 0; i < 16; i++) {
    ambientVehicles.push({
      loopIndex: i % loops.length,
      offsetFraction: (i * 0.19) % 1,
      speedUnitsPerSec: 0.68 + (i % 3) * 0.12,
      isBus: false,
      color: carColors[i % carColors.length],
      direction: i % 2 === 0 ? 1 : -1,
    });
  }
  for (let b = 0; b < 4; b++) {
    ambientVehicles.push({
      loopIndex: b % loops.length,
      offsetFraction: (0.12 + b * 0.27) % 1,
      speedUnitsPerSec: 0.52,
      isBus: true,
      color: '#2563eb',
      direction: b % 2 === 0 ? 1 : -1,
    });
  }

  return { roads, parks, buildings, trees, loops, ambientVehicles, bridges };
}

export function drawCityPark(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  park: CityPark
): void {
  const z = cam.zoom;
  drawIsoGroundQuad(
    ctx,
    cam,
    park.wx,
    park.wy,
    park.w,
    park.d,
    '#79a85d',
    'rgba(58, 92, 42, 0.35)',
    1
  );
  // Crisp beige park paths crossing in the middle
  const pN = worldToScreen(park.wx, park.wy - park.d * 0.46, cam);
  const pS = worldToScreen(park.wx, park.wy + park.d * 0.46, cam);
  const pW = worldToScreen(park.wx - park.w * 0.46, park.wy, cam);
  const pE = worldToScreen(park.wx + park.w * 0.46, park.wy, cam);

  ctx.save();
  ctx.strokeStyle = '#d5c9af';
  ctx.lineWidth = Math.max(2, 5.5 * z);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pN.x, pN.y);
  ctx.lineTo(pS.x, pS.y);
  ctx.moveTo(pW.x, pW.y);
  ctx.lineTo(pE.x, pE.y);
  ctx.stroke();

  if (park.hasFountain) {
    const c = worldToScreen(park.wx, park.wy, cam);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 11 * z, 6 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 8 * z, 4.2 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(c.x, c.y - 2 * z, 2.2 * z, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCityBuilding(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  b: CityBuilding
): void {
  if (b.pitched) {
    drawIsoPitchedBuilding(ctx, cam, b.wx, b.wy, b.w, b.d, b.wallH, b.roofH, {
      left: b.leftColor,
      right: b.rightColor,
      roofLight: b.topOrRoofLight,
      roofDark: b.roofDark,
      windowColor: b.windowColor,
      windowRows: b.windowRows,
      windowCols: b.windowCols,
    });
  } else {
    drawIsoBox(ctx, cam, b.wx, b.wy, b.w, b.d, b.wallH, {
      top: b.topOrRoofLight,
      left: b.leftColor,
      right: b.rightColor,
      windowColor: b.windowColor,
      windowLitColor: '#bae6fd',
      windowRows: b.windowRows,
      windowCols: b.windowCols,
    });
  }
}

export function sampleAmbientVehicle(
  loops: readonly AmbientRoadLoop[],
  spec: AmbientVehicleSpec,
  nowMs: number
): { wx: number; wy: number; screenAngle: number } {
  const loop = loops[spec.loopIndex];
  const distTravelled = ((nowMs * 0.001 * spec.speedUnitsPerSec) % loop.totalLen);
  let target =
    spec.direction === 1
      ? (spec.offsetFraction * loop.totalLen + distTravelled) % loop.totalLen
      : (spec.offsetFraction * loop.totalLen - distTravelled + loop.totalLen * 10) % loop.totalLen;

  const pts = loop.points;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const segLen = Math.hypot(dx, dy);
    if (target <= segLen || i === pts.length - 1) {
      const t = segLen > 1e-5 ? target / segLen : 0;
      const dirSign = spec.direction;
      const laneOffset = 0.14;
      const nx = segLen > 1e-5 ? (-dy / segLen) * laneOffset * dirSign : 0;
      const ny = segLen > 1e-5 ? (dx / segLen) * laneOffset * dirSign : 0;
      return {
        wx: a[0] + dx * t + nx,
        wy: a[1] + dy * t + ny,
        screenAngle: worldDirToScreenAngle(dx * dirSign, dy * dirSign),
      };
    }
    target -= segLen;
  }
  return { wx: pts[0][0], wy: pts[0][1], screenAngle: 0 };
}

export function drawAmbientRoadVehicle(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number,
  screenAngle: number,
  isBus: boolean,
  color: string
): void {
  const pos = worldToScreen(wx, wy, cam);
  const z = cam.zoom;
  const len = (isBus ? 14 : 7.5) * z;
  const wid = (isBus ? 5.6 : 4.2) * z;

  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(screenAngle);

  // Shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(-len * 0.5 + 1.5 * z, -wid * 0.5 + 2 * z, len, wid);

  if (isBus) {
    // Blue-white DPO city bus
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-len * 0.5, -wid * 0.5 - 2 * z, len, wid);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-len * 0.5, -wid * 0.5 - 2 * z, len, wid * 0.42);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(len * 0.24, -wid * 0.36 - 2 * z, len * 0.18, wid * 0.72);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-len * 0.5, -wid * 0.5 - 2 * z, len, wid);
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(-len * 0.5, -wid * 0.5 - 1.5 * z, len, wid);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-len * 0.18, -wid * 0.34 - 1.5 * z, len * 0.42, wid * 0.68);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-len * 0.5, -wid * 0.5 - 1.5 * z, len, wid);
  }

  ctx.restore();
}

export function drawTrees(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  trees: readonly CityTree[]
): void {
  const z = cam.zoom;
  for (const tree of trees) {
    const p = worldToScreen(tree.wx, tree.wy, cam);
    drawIsoTree(ctx, p.x, p.y, tree.radius * z, tree.variant);
  }
}
