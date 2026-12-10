import { OSTRAVA_WORLD_CENTER } from '../../core/index.ts';

export const ISO_TILE_W = 80;
export const ISO_TILE_H = 42;

export interface IsoCamera {
  panX: number;
  panY: number;
  zoom: number;
  width: number;
  height: number;
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export interface IsoBoxColors {
  readonly top: string;
  readonly left: string;
  readonly right: string;
  readonly outline?: string;
  readonly windowColor?: string;
  readonly windowLitColor?: string;
  readonly windowRows?: number;
  readonly windowCols?: number;
}

export interface IsoPitchedColors {
  readonly left: string;
  readonly right: string;
  readonly roofLight: string;
  readonly roofDark: string;
  readonly outline?: string;
  readonly windowColor?: string;
  readonly windowRows?: number;
  readonly windowCols?: number;
}

export function worldToScreen(wx: number, wy: number, cam: IsoCamera): ScreenPoint {
  const cx = wx - OSTRAVA_WORLD_CENTER.x;
  const cy = wy - OSTRAVA_WORLD_CENTER.y;
  return {
    x: (cx - cy) * (ISO_TILE_W * 0.5) * cam.zoom + cam.width * 0.5 + cam.panX,
    y: (cx + cy) * (ISO_TILE_H * 0.5) * cam.zoom + cam.height * 0.5 + cam.panY,
  };
}

export function screenToWorld(sx: number, sy: number, cam: IsoCamera): { wx: number; wy: number } {
  const rx = (sx - cam.width * 0.5 - cam.panX) / (ISO_TILE_W * 0.5 * cam.zoom);
  const ry = (sy - cam.height * 0.5 - cam.panY) / (ISO_TILE_H * 0.5 * cam.zoom);
  const cx = (rx + ry) * 0.5;
  const cy = (ry - rx) * 0.5;
  return {
    wx: cx + OSTRAVA_WORLD_CENTER.x,
    wy: cy + OSTRAVA_WORLD_CENTER.y,
  };
}

export function worldDirToScreenAngle(dx: number, dy: number): number {
  const vx = (dx - dy) * (ISO_TILE_W * 0.5);
  const vy = (dx + dy) * (ISO_TILE_H * 0.5);
  return Math.atan2(vy, vx);
}

export function drawIsoPolygon(
  ctx: CanvasRenderingContext2D,
  pts: readonly ScreenPoint[],
  fill: string,
  stroke?: string,
  lineWidth = 1
): void {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function drawIsoGroundQuad(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number,
  w: number,
  d: number,
  fill: string,
  stroke?: string,
  lineWidth = 1
): void {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const p0 = worldToScreen(wx - hw, wy - hd, cam);
  const p1 = worldToScreen(wx + hw, wy - hd, cam);
  const p2 = worldToScreen(wx + hw, wy + hd, cam);
  const p3 = worldToScreen(wx - hw, wy + hd, cam);
  drawIsoPolygon(ctx, [p0, p1, p2, p3], fill, stroke, lineWidth);
}

export function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number,
  w: number,
  d: number,
  heightPx: number,
  colors: IsoBoxColors
): void {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const h = heightPx * cam.zoom;
  const outline = colors.outline ?? 'rgba(30, 41, 59, 0.42)';

  // Base footprint corners: N(top), E(right), S(bottom), W(left)
  const bN = worldToScreen(wx - hw, wy - hd, cam);
  const bE = worldToScreen(wx + hw, wy - hd, cam);
  const bS = worldToScreen(wx + hw, wy + hd, cam);
  const bW = worldToScreen(wx - hw, wy + hd, cam);

  // Soft ground drop shadow (shifted SE)
  const shX = Math.max(4, h * 0.34);
  const shY = Math.max(2, h * 0.14);
  drawIsoPolygon(
    ctx,
    [
      bE,
      { x: bE.x + shX, y: bE.y + shY },
      { x: bS.x + shX, y: bS.y + shY },
      { x: bW.x + shX * 0.5, y: bW.y + shY * 0.8 },
      bW,
      bS,
    ],
    'rgba(22, 36, 20, 0.16)'
  );

  const tN = { x: bN.x, y: bN.y - h };
  const tE = { x: bE.x, y: bE.y - h };
  const tS = { x: bS.x, y: bS.y - h };
  const tW = { x: bW.x, y: bW.y - h };

  // Left visible face (W -> S)
  drawIsoPolygon(ctx, [bW, bS, tS, tW], colors.left, outline, 1);
  // Right visible face (S -> E)
  drawIsoPolygon(ctx, [bS, bE, tE, tS], colors.right, outline, 1);
  // Top face
  drawIsoPolygon(ctx, [tN, tE, tS, tW], colors.top, outline, 1);

  if (colors.windowRows && colors.windowCols && h > 10) {
    drawWallWindows(
      ctx,
      tW,
      tS,
      bW,
      bS,
      colors.windowRows,
      colors.windowCols,
      colors.windowColor ?? '#5f7b94',
      colors.windowLitColor
    );
    drawWallWindows(
      ctx,
      tS,
      tE,
      bS,
      bE,
      colors.windowRows,
      colors.windowCols,
      colors.windowColor ?? '#4d667d',
      colors.windowLitColor
    );
  }
}

export function drawIsoPitchedBuilding(
  ctx: CanvasRenderingContext2D,
  cam: IsoCamera,
  wx: number,
  wy: number,
  w: number,
  d: number,
  wallH: number,
  roofH: number,
  colors: IsoPitchedColors
): void {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const wh = wallH * cam.zoom;
  const rh = roofH * cam.zoom;
  const outline = colors.outline ?? 'rgba(30, 41, 59, 0.45)';

  const bN = worldToScreen(wx - hw, wy - hd, cam);
  const bE = worldToScreen(wx + hw, wy - hd, cam);
  const bS = worldToScreen(wx + hw, wy + hd, cam);
  const bW = worldToScreen(wx - hw, wy + hd, cam);

  // Ground shadow
  const shX = Math.max(5, (wh + rh * 0.6) * 0.32);
  const shY = Math.max(2, (wh + rh * 0.6) * 0.14);
  drawIsoPolygon(
    ctx,
    [
      bE,
      { x: bE.x + shX, y: bE.y + shY },
      { x: bS.x + shX, y: bS.y + shY },
      { x: bW.x + shX * 0.45, y: bW.y + shY * 0.75 },
      bW,
      bS,
    ],
    'rgba(22, 36, 20, 0.17)'
  );

  const tN = { x: bN.x, y: bN.y - wh };
  const tE = { x: bE.x, y: bE.y - wh };
  const tS = { x: bS.x, y: bS.y - wh };
  const tW = { x: bW.x, y: bW.y - wh };

  // Walls
  drawIsoPolygon(ctx, [bW, bS, tS, tW], colors.left, outline, 1);
  drawIsoPolygon(ctx, [bS, bE, tE, tS], colors.right, outline, 1);

  if (colors.windowRows && colors.windowCols && wh > 10) {
    drawWallWindows(
      ctx,
      tW,
      tS,
      bW,
      bS,
      colors.windowRows,
      colors.windowCols,
      colors.windowColor ?? '#4d657c'
    );
    drawWallWindows(
      ctx,
      tS,
      tE,
      bS,
      bE,
      colors.windowRows,
      colors.windowCols,
      colors.windowColor ?? '#3e5368'
    );
  }

  // Ridge along longer axis (if w >= d, ridge runs along X; else along Y)
  if (w >= d) {
    const rW = worldToScreen(wx - hw * 0.68, wy, cam);
    const rE = worldToScreen(wx + hw * 0.68, wy, cam);
    const ridgeW = { x: rW.x, y: rW.y - wh - rh };
    const ridgeE = { x: rE.x, y: rE.y - wh - rh };

    // Back/North slope (partially visible depending on angle)
    drawIsoPolygon(ctx, [tN, tE, ridgeE, ridgeW], colors.roofDark, outline, 1);
    // West hip triangle
    drawIsoPolygon(ctx, [tN, ridgeW, tW], colors.roofLight, outline, 1);
    // Front/South bright slope
    drawIsoPolygon(ctx, [tW, ridgeW, ridgeE, tS], colors.roofLight, outline, 1);
    // East hip triangle
    drawIsoPolygon(ctx, [tS, ridgeE, tE], colors.roofDark, outline, 1);
  } else {
    const rN = worldToScreen(wx, wy - hd * 0.68, cam);
    const rS = worldToScreen(wx, wy + hd * 0.68, cam);
    const ridgeN = { x: rN.x, y: rN.y - wh - rh };
    const ridgeS = { x: rS.x, y: rS.y - wh - rh };

    drawIsoPolygon(ctx, [tN, tE, ridgeS, ridgeN], colors.roofDark, outline, 1);
    drawIsoPolygon(ctx, [tN, ridgeN, tW], colors.roofLight, outline, 1);
    drawIsoPolygon(ctx, [tW, ridgeN, ridgeS, tS], colors.roofLight, outline, 1);
    drawIsoPolygon(ctx, [tS, ridgeS, tE], colors.roofDark, outline, 1);
  }
}

function drawWallWindows(
  ctx: CanvasRenderingContext2D,
  topL: ScreenPoint,
  topR: ScreenPoint,
  botL: ScreenPoint,
  botR: ScreenPoint,
  rows: number,
  cols: number,
  color: string,
  litColor?: string
): void {
  const padU = 0.14;
  const padV = 0.18;
  const spanU = (1 - padU * 2) / cols;
  const spanV = (1 - padV * 2) / rows;
  const winW = spanU * 0.56;
  const winH = spanV * 0.58;

  for (let r = 0; r < rows; r++) {
    const v0 = padV + r * spanV + spanV * 0.18;
    const v1 = v0 + winH;
    for (let c = 0; c < cols; c++) {
      const u0 = padU + c * spanU + spanU * 0.2;
      const u1 = u0 + winW;

      const p00 = bilerp(topL, topR, botL, botR, u0, v0);
      const p10 = bilerp(topL, topR, botL, botR, u1, v0);
      const p11 = bilerp(topL, topR, botL, botR, u1, v1);
      const p01 = bilerp(topL, topR, botL, botR, u0, v1);

      const useLit = litColor && (r + c) % 4 === 1;
      drawIsoPolygon(ctx, [p00, p10, p11, p01], useLit ? litColor : color);
    }
  }
}

function bilerp(
  tl: ScreenPoint,
  tr: ScreenPoint,
  bl: ScreenPoint,
  br: ScreenPoint,
  u: number,
  v: number
): ScreenPoint {
  const tx = tl.x + (tr.x - tl.x) * u;
  const ty = tl.y + (tr.y - tl.y) * u;
  const bx = bl.x + (br.x - bl.x) * u;
  const by = bl.y + (br.y - bl.y) * u;
  return {
    x: tx + (bx - tx) * v,
    y: ty + (by - ty) * v,
  };
}

export function drawIsoTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  variant = 0
): void {
  const r = Math.max(3.5, radius);
  // Shadow
  ctx.fillStyle = 'rgba(25, 44, 22, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.38, y + r * 0.16, r * 0.95, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#6b4c35';
  ctx.fillRect(x - r * 0.16, y - r * 0.65, r * 0.32, r * 0.72);

  // Foliage clusters
  const baseGreen = variant % 2 === 0 ? '#4d823b' : '#558b42';
  const midGreen = variant % 2 === 0 ? '#659e4d' : '#6ca653';
  const topGreen = '#82ba64';

  ctx.fillStyle = baseGreen;
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.95, r * 0.72, 0, Math.PI * 2);
  ctx.arc(x + r * 0.3, y - r * 0.9, r * 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = midGreen;
  ctx.beginPath();
  ctx.arc(x, y - r * 1.18, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = topGreen;
  ctx.beginPath();
  ctx.arc(x - r * 0.14, y - r * 1.38, r * 0.46, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(26, 48, 22, 0.38)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(x, y - r * 1.12, r * 0.88, 0, Math.PI * 2);
  ctx.stroke();
}
