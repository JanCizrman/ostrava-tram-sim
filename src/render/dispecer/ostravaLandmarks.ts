import {
  drawIsoBox,
  drawIsoGroundQuad,
  drawIsoPitchedBuilding,
  drawIsoPolygon,
  worldToScreen,
  type IsoCamera,
} from './isoProjection.ts';

export function drawDolniVitkovice(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number,
  nowMs: number
): void {
  const z = cam.zoom;
  // Industrial concrete/cinder yard pad
  drawIsoGroundQuad(ctx, cam, wx, wy, 2.9, 2.5, '#9d8f82', 'rgba(65,48,38,0.45)', 1.2);

  // Brick industrial hall on the west side
  drawIsoPitchedBuilding(ctx, cam, wx - 0.72, wy + 0.45, 1.05, 0.95, 16, 8, {
    left: '#8c533e',
    right: '#6f402e',
    roofLight: '#5a3a31',
    roofDark: '#442b24',
    outline: 'rgba(38, 22, 18, 0.65)',
    windowColor: '#3a2b27',
    windowRows: 1,
    windowCols: 3,
  });

  // Cowper hot-blast stoves (3 smaller rust cylinders behind furnaces)
  const stoveOffsets: readonly [number, number, number][] = [
    [-0.15, -0.55, 28],
    [0.22, -0.62, 28],
    [0.58, -0.52, 26],
  ];
  for (const [ox, oy, h] of stoveOffsets) {
    drawRustCylinder(ctx, cam, wx + ox, wy + oy, 8.5 * z, h * z, '#804d3a', '#63392a');
  }

  // Two iconic tall blast furnaces
  const f1 = worldToScreen(wx - 0.12, wy + 0.02, cam);
  const f2 = worldToScreen(wx + 0.56, wy - 0.05, cam);

  drawBlastFurnaceTower(ctx, f1.x, f1.y, 13 * z, 48 * z);
  drawBlastFurnaceTower(ctx, f2.x, f2.y, 12 * z, 44 * z);

  // Overhead diagonal steel pipe bridge linking furnaces & hall
  ctx.save();
  ctx.strokeStyle = '#5c392c';
  ctx.lineWidth = Math.max(2, 4.2 * z);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(f1.x, f1.y - 38 * z);
  ctx.lineTo(f2.x, f2.y - 34 * z);
  ctx.lineTo(f2.x + 20 * z, f2.y - 16 * z);
  ctx.stroke();

  ctx.strokeStyle = '#9a634e';
  ctx.lineWidth = Math.max(1, 1.6 * z);
  ctx.beginPath();
  ctx.moveTo(f1.x, f1.y - 39 * z);
  ctx.lineTo(f2.x, f2.y - 35 * z);
  ctx.stroke();

  // Tall smokestack on east corner with gentle steam puff
  const stackBase = worldToScreen(wx + 0.92, wy + 0.42, cam);
  drawRustCylinder(ctx, cam, wx + 0.92, wy + 0.42, 4.5 * z, 42 * z, '#734434', '#553024');
  for (let i = 0; i < 3; i++) {
    const phase = ((nowMs * 0.00045 + i * 0.33) % 1);
    const px = stackBase.x + phase * 14 * z;
    const py = stackBase.y - 44 * z - phase * 18 * z;
    ctx.fillStyle = `rgba(226, 232, 240, ${(0.38 * (1 - phase)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, (4 + phase * 6) * z, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRustCylinder(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number,
  radiusPx: number,
  heightPx: number,
  lightColor: string,
  darkColor: string
): void {
  const base = worldToScreen(wx, wy, cam);
  const r = radiusPx;
  const h = heightPx;

  ctx.fillStyle = 'rgba(22, 24, 20, 0.22)';
  ctx.beginPath();
  ctx.ellipse(base.x + r * 0.45, base.y + r * 0.2, r * 1.15, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(base.x - r, 0, base.x + r, 0);
  grad.addColorStop(0, lightColor);
  grad.addColorStop(0.65, darkColor);
  grad.addColorStop(1, '#4a291e');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(base.x - r, base.y);
  ctx.lineTo(base.x - r, base.y - h);
  ctx.ellipse(base.x, base.y - h, r, r * 0.48, 0, Math.PI, 0, false);
  ctx.lineTo(base.x + r, base.y);
  ctx.ellipse(base.x, base.y, r, r * 0.48, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(38, 22, 18, 0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Top cap
  ctx.fillStyle = '#9a614b';
  ctx.beginPath();
  ctx.ellipse(base.x, base.y - h, r, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBlastFurnaceTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  h: number
): void {
  // Steel outer truss frame
  ctx.strokeStyle = '#3b241d';
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(x - r * 1.25, y);
  ctx.lineTo(x - r * 1.05, y - h * 0.95);
  ctx.moveTo(x + r * 1.25, y);
  ctx.lineTo(x + r * 1.05, y - h * 0.95);
  ctx.moveTo(x - r * 1.18, y - h * 0.35);
  ctx.lineTo(x + r * 1.18, y - h * 0.35);
  ctx.moveTo(x - r * 1.1, y - h * 0.7);
  ctx.lineTo(x + r * 1.1, y - h * 0.7);
  ctx.stroke();

  // Main furnace cylinder
  const grad = ctx.createLinearGradient(x - r, 0, x + r, 0);
  grad.addColorStop(0, '#965c47');
  grad.addColorStop(0.55, '#734231');
  grad.addColorStop(1, '#4a281d');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x - r * 0.78, y - h * 0.85);
  ctx.lineTo(x + r * 0.78, y - h * 0.85);
  ctx.lineTo(x + r, y);
  ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(35, 18, 14, 0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Crown platform + bleeder stack
  ctx.fillStyle = '#5c3428';
  ctx.fillRect(x - r * 0.95, y - h * 0.92, r * 1.9, r * 0.35);
  ctx.fillStyle = '#8b5440';
  ctx.fillRect(x - r * 0.25, y - h * 1.12, r * 0.5, h * 0.22);
}

export function drawNovaKarolina(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number
): void {
  const z = cam.zoom;
  // Bright paved shopping plaza
  drawIsoGroundQuad(ctx, cam, wx, wy, 3.0, 2.6, '#d6d3cb', 'rgba(100,116,139,0.45)', 1.2);

  // Main sleek modern mall block
  drawIsoBox(ctx, cam, wx + 0.12, wy - 0.12, 2.05, 1.45, 24, {
    top: '#dbe3eb',
    left: '#9db4c8',
    right: '#7597b8',
    outline: 'rgba(30, 41, 59, 0.45)',
    windowColor: '#60a5fa',
    windowLitColor: '#bae6fd',
    windowRows: 2,
    windowCols: 5,
  });

  // Glass atrium wing facing plaza
  drawIsoBox(ctx, cam, wx - 0.28, wy + 0.38, 1.25, 0.85, 18, {
    top: '#bae6fd',
    left: '#7dd3fc',
    right: '#38bdf8',
    outline: 'rgba(15, 23, 42, 0.45)',
  });

  // Colorful Forum Nová Karolina accent panels
  const accent = worldToScreen(wx + 0.32, wy + 0.62, cam);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(accent.x - 14 * z, accent.y - 16 * z, 9 * z, 11 * z);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(accent.x - 3 * z, accent.y - 15 * z, 9 * z, 10 * z);

  // Tiny colorful pedestrians on the plaza
  const pedOffsets: readonly [number, number, string][] = [
    [-0.95, 0.55, '#ef4444'],
    [-0.75, 0.82, '#2563eb'],
    [-0.55, 0.72, '#f59e0b'],
    [-0.35, 0.95, '#0f172a'],
    [0.15, 0.92, '#10b981'],
  ];
  for (const [ox, oy, col] of pedOffsets) {
    const p = worldToScreen(wx + ox, wy + oy, cam);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 2.5 * z, 2.1 * z, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHlavniNadrazi(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number
): void {
  const z = cam.zoom;
  // Station forecourt paving
  drawIsoGroundQuad(ctx, cam, wx, wy, 2.8, 2.2, '#d5d0c5', 'rgba(90,95,105,0.4)', 1);

  // Side wing
  drawIsoPitchedBuilding(ctx, cam, wx + 0.45, wy - 0.15, 1.5, 0.75, 16, 8, {
    left: '#ead49a',
    right: '#d1b775',
    roofLight: '#64748b',
    roofDark: '#475569',
    windowColor: '#475569',
    windowRows: 2,
    windowCols: 4,
  });

  // Main central historic yellow/beige pavilion
  drawIsoPitchedBuilding(ctx, cam, wx - 0.25, wy + 0.1, 1.05, 0.95, 22, 11, {
    left: '#f0dc9e',
    right: '#d8be78',
    roofLight: '#475569',
    roofDark: '#334155',
    windowColor: '#334155',
    windowRows: 2,
    windowCols: 3,
  });

  // Clock gable dot on front facade
  const facade = worldToScreen(wx - 0.25, wy + 0.58, cam);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(facade.x, facade.y - 21 * z, 3.6 * z, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Parked blue-white regional train behind station on railway tracks
  drawIsoBox(ctx, cam, wx - 0.35, wy - 1.25, 1.75, 0.28, 7.5, {
    top: '#cbd5e1',
    left: '#2563eb',
    right: '#1d4ed8',
    outline: 'rgba(15, 23, 42, 0.55)',
    windowColor: '#bae6fd',
    windowRows: 1,
    windowCols: 6,
  });
}

export function drawOstravarArena(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number
): void {
  const z = cam.zoom;
  drawIsoGroundQuad(ctx, cam, wx, wy, 2.9, 2.5, '#cbd5e1', 'rgba(71,85,105,0.35)', 1);

  const c = worldToScreen(wx, wy, cam);
  const rx = 56 * z;
  const ry = 29 * z;
  const wallH = 16 * z;

  // Ground shadow
  ctx.fillStyle = 'rgba(22, 34, 24, 0.2)';
  ctx.beginPath();
  ctx.ellipse(c.x + 8 * z, c.y + 4 * z, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2);
  ctx.fill();

  // Octagonal / oval bright facade drum
  const sides = 10;
  const basePts: { x: number; y: number }[] = [];
  const topPts: { x: number; y: number }[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const px = c.x + Math.cos(a) * rx;
    const py = c.y + Math.sin(a) * ry;
    basePts.push({ x: px, y: py });
    topPts.push({ x: px * 0.94 + c.x * 0.06, y: py - wallH });
  }

  // Front visible drum facets (sin > 0 -> bottom half)
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    if (basePts[i].y >= c.y - 2 * z || basePts[j].y >= c.y - 2 * z) {
      const shade = i < sides / 4 ? '#94a3b8' : '#cbd5e1';
      drawIsoPolygon(
        ctx,
        [basePts[i], basePts[j], topPts[j], topPts[i]],
        shade,
        'rgba(51,65,85,0.45)',
        1
      );
    }
  }

  // Tiered domed roof
  drawIsoPolygon(ctx, topPts, '#e2e8f0', 'rgba(51,65,85,0.5)', 1.1);

  // Inner raised crown skylight
  const innerPts = topPts.map((p) => ({
    x: c.x + (p.x - c.x) * 0.62,
    y: c.y - wallH - 7 * z + (p.y - (c.y - wallH)) * 0.62,
  }));
  drawIsoPolygon(ctx, innerPts, '#f8fafc', 'rgba(71,85,105,0.45)', 1);

  // Radial roof ribs
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  ctx.lineWidth = Math.max(0.8, 1.1 * z);
  for (let i = 0; i < sides; i += 2) {
    ctx.beginPath();
    ctx.moveTo(topPts[i].x, topPts[i].y);
    ctx.lineTo(innerPts[i].x, innerPts[i].y);
    ctx.stroke();
  }
}

export function drawVozovnaKriva(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number
): void {
  drawIsoGroundQuad(ctx, cam, wx, wy, 2.4, 2.0, '#b9bec4', 'rgba(71,85,105,0.45)', 1);
  // Main depot shed
  drawIsoBox(ctx, cam, wx - 0.15, wy - 0.18, 1.65, 1.1, 17, {
    top: '#cbd5e1',
    left: '#94a3b8',
    right: '#64748b',
    outline: 'rgba(30, 41, 59, 0.55)',
  });
  // Skylight roof monitor
  drawIsoBox(ctx, cam, wx - 0.15, wy - 0.18, 1.25, 0.4, 5, {
    top: '#93c5fd',
    left: '#60a5fa',
    right: '#3b82f6',
    outline: 'rgba(30, 41, 59, 0.4)',
  });
  // Admin annex
  drawIsoBox(ctx, cam, wx + 0.62, wy + 0.35, 0.72, 0.65, 13, {
    top: '#94a3b8',
    left: '#e2e8f0',
    right: '#cbd5e1',
    windowColor: '#38bdf8',
    windowRows: 2,
    windowCols: 2,
  });
}
