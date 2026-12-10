import {
  OSTRAVA_DISTRICT_BLOCKS,
  OSTRAVICE_RIVER_POINTS,
  STOP_BUILD_COST_CZK,
  STOP_UPGRADE_COST_CZK,
  TRACK_BUILD_COST_CZK,
  type DispecerSnapshot,
  type DispecerStop,
  type DispecerTrackSegment,
} from '../../core/index.ts';

export type DispecerMapTool = 'inspect' | 'build_track' | 'build_stop';

export interface DispecerMapHit {
  readonly kind: 'stop' | 'track';
  readonly id: string;
}

function distToSegmentSq(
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
  if (lenSq < 1e-6) return (px - x1) ** 2 + (py - y1) ** 2;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return (px - cx) ** 2 + (py - cy) ** 2;
}

export class IsometricOstravaMapRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  private panX = 0;
  private panY = -10;
  private zoom = 1.0;
  private tileW = 74;
  private tileH = 38;

  private hoverHit: DispecerMapHit | null = null;
  private latestSnapshot: DispecerSnapshot | null = null;
  private activeTool: DispecerMapTool = 'inspect';

  private dragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOriginPanX = 0;
  private dragOriginPanY = 0;

  private readonly onClickHit: (hit: DispecerMapHit) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onClickHit: (hit: DispecerMapHit) => void
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('2D canvas context unavailable for Dispečer map.');
    }
    this.ctx = context;
    this.onClickHit = onClickHit;

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  setTool(tool: DispecerMapTool): void {
    this.activeTool = tool;
    this.canvas.style.cursor =
      tool === 'inspect' ? 'grab' : 'crosshair';
  }

  resize(width: number, height: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(width * dpr));
    this.canvas.height = Math.max(1, Math.floor(height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private worldToScreen(wx: number, wy: number, width: number, height: number): { x: number; y: number } {
    const cx = wx - 4.8;
    const cy = wy - 5.6;
    const sx = (cx - cy) * (this.tileW * 0.5) * this.zoom + width * 0.5 + this.panX;
    const sy = (cx + cy) * (this.tileH * 0.5) * this.zoom + height * 0.52 + this.panY;
    return { x: sx, y: sy };
  }

  private readonly handlePointerDown = (ev: PointerEvent): void => {
    this.dragging = true;
    this.dragMoved = false;
    this.dragStartX = ev.clientX;
    this.dragStartY = ev.clientY;
    this.dragOriginPanX = this.panX;
    this.dragOriginPanY = this.panY;
    if (this.activeTool === 'inspect') {
      this.canvas.style.cursor = 'grabbing';
    }
  };

  private readonly handlePointerMove = (ev: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    const px = ev.clientX - rect.left;
    const py = ev.clientY - rect.top;

    if (this.dragging) {
      const dx = ev.clientX - this.dragStartX;
      const dy = ev.clientY - this.dragStartY;
      if (Math.hypot(dx, dy) > 5) {
        this.dragMoved = true;
      }
      this.panX = Math.max(-520, Math.min(520, this.dragOriginPanX + dx));
      this.panY = Math.max(-360, Math.min(360, this.dragOriginPanY + dy));
      return;
    }

    this.hoverHit = this.pickHit(px, py, rect.width, rect.height);
  };

  private readonly handlePointerUp = (ev: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    this.canvas.style.cursor = this.activeTool === 'inspect' ? 'grab' : 'crosshair';
    if (!this.dragMoved) {
      const rect = this.canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (px >= 0 && py >= 0 && px <= rect.width && py <= rect.height) {
        const hit = this.pickHit(px, py, rect.width, rect.height);
        if (hit) {
          this.onClickHit(hit);
        }
      }
    }
  };

  private readonly handleWheel = (ev: WheelEvent): void => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.1 : 0.91;
    this.zoom = Math.max(0.6, Math.min(2.15, this.zoom * factor));
  };

  private pickHit(px: number, py: number, width: number, height: number): DispecerMapHit | null {
    if (!this.latestSnapshot) return null;
    const stopById = new Map(this.latestSnapshot.stops.map((s) => [s.id, s]));

    // 1. Prioritize stops when inspecting or building/upgrading stops
    let bestStop: { id: string; distSq: number } | null = null;
    for (const stop of this.latestSnapshot.stops) {
      const p = this.worldToScreen(stop.x, stop.y, width, height);
      const dSq = (px - p.x) ** 2 + (py - p.y) ** 2;
      const radius = 24 * Math.max(0.85, this.zoom * 0.9);
      if (dSq <= radius * radius && (!bestStop || dSq < bestStop.distSq)) {
        bestStop = { id: stop.id, distSq: dSq };
      }
    }
    if (bestStop && this.activeTool !== 'build_track') {
      return { kind: 'stop', id: bestStop.id };
    }

    // 2. Check track segments (especially unbuilt ones in build_track mode)
    let bestTrack: { id: string; distSq: number } | null = null;
    for (const seg of this.latestSnapshot.tracks) {
      if (this.activeTool === 'build_track' && seg.built) continue;
      const a = stopById.get(seg.fromStopId);
      const b = stopById.get(seg.toStopId);
      if (!a || !b) continue;
      const pa = this.worldToScreen(a.x, a.y, width, height);
      const pb = this.worldToScreen(b.x, b.y, width, height);
      const dSq = distToSegmentSq(px, py, pa.x, pa.y, pb.x, pb.y);
      const hitThreshold = 18;
      if (dSq <= hitThreshold * hitThreshold && (!bestTrack || dSq < bestTrack.distSq)) {
        bestTrack = { id: seg.id, distSq: dSq };
      }
    }
    if (bestTrack) {
      return { kind: 'track', id: bestTrack.id };
    }

    if (bestStop) {
      return { kind: 'stop', id: bestStop.id };
    }
    return null;
  }

  render(snapshot: DispecerSnapshot, nowMs: number): void {
    this.latestSnapshot = snapshot;
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const ctx = this.ctx;

    // 1. Background sky-slate gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0b1322');
    bgGrad.addColorStop(0.55, '#111c30');
    bgGrad.addColorStop(1, '#0c1525');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Isometric ground grid
    this.drawIsoGrid(ctx, width, height);

    // 3. Ostravice river
    this.drawRiver(ctx, width, height);

    // 4. Stylised city roads
    this.drawRoads(ctx, snapshot, width, height);

    // 5. 2.5D District blocks
    for (const block of OSTRAVA_DISTRICT_BLOCKS) {
      this.drawIsoBlock(
        ctx,
        block.x,
        block.y,
        block.w,
        block.h,
        block.elevation * this.zoom,
        block.color,
        block.roofColor,
        block.name,
        width,
        height
      );
    }

    const stopById = new Map(snapshot.stops.map((s) => [s.id, s]));

    // 6. Track segments (unbuilt buildable corridors first, then built tracks)
    for (const seg of snapshot.tracks) {
      if (seg.built) continue;
      this.drawTrackSegment(ctx, seg, stopById, width, height, nowMs);
    }
    for (const seg of snapshot.tracks) {
      if (!seg.built) continue;
      this.drawTrackSegment(ctx, seg, stopById, width, height, nowMs);
    }

    // 7. Landmarks & Stops (sorted back-to-front by x + y)
    const sortedStops = [...snapshot.stops].sort((a, b) => a.x + a.y - (b.x + b.y));
    for (const stop of sortedStops) {
      this.drawLandmarkAndStop(ctx, stop, snapshot, width, height, nowMs);
    }

    // 8. Animated Trams
    for (const veh of snapshot.vehicles) {
      if (!veh.lineId) continue;
      const line = snapshot.lines.find((l) => l.id === veh.lineId);
      this.drawTramVehicle(
        ctx,
        veh.x,
        veh.y,
        veh.modelId,
        line?.numberLabel ?? '?',
        line?.color ?? '#2dd4bf',
        width,
        height
      );
    }

    // 9. Stop occupancy badges (drawn last so always legible)
    for (const stop of sortedStops) {
      this.drawStopBadge(ctx, stop, snapshot, width, height, nowMs);
    }
  }

  private drawIsoGrid(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.065)';
    ctx.lineWidth = 1;
    for (let gx = -1; gx <= 10; gx++) {
      const a = this.worldToScreen(gx, -0.5, width, height);
      const b = this.worldToScreen(gx, 12, width, height);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let gy = 0; gy <= 12; gy++) {
      const a = this.worldToScreen(-1, gy, width, height);
      const b = this.worldToScreen(10, gy, width, height);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  private drawRiver(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.42)';
    ctx.lineWidth = 28 * this.zoom;
    ctx.beginPath();
    OSTRAVICE_RIVER_POINTS.forEach(([rx, ry], idx) => {
      const p = this.worldToScreen(rx, ry, width, height);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 14 * this.zoom;
    ctx.stroke();

    const labelPt = this.worldToScreen(7.9, 6.2, width, height);
    ctx.fillStyle = 'rgba(125, 211, 252, 0.6)';
    ctx.font = `600 ${Math.round(10 * this.zoom)}px system-ui, sans-serif`;
    ctx.fillText('řeka Ostravice', labelPt.x + 12, labelPt.y);
    ctx.restore();
  }

  private drawRoads(
    ctx: CanvasRenderingContext2D,
    snapshot: DispecerSnapshot,
    width: number,
    height: number
  ): void {
    const stopById = new Map(snapshot.stops.map((s) => [s.id, s]));
    ctx.save();
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
    ctx.lineWidth = 12 * this.zoom;
    ctx.lineCap = 'round';
    for (const seg of snapshot.tracks) {
      const a = stopById.get(seg.fromStopId);
      const b = stopById.get(seg.toStopId);
      if (!a || !b) continue;
      const pa = this.worldToScreen(a.x, a.y, width, height);
      const pb = this.worldToScreen(b.x, b.y, width, height);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawIsoBlock(
    ctx: CanvasRenderingContext2D,
    wx: number,
    wy: number,
    w: number,
    h: number,
    elevPx: number,
    wallColor: string,
    roofColor: string,
    label: string,
    width: number,
    height: number
  ): void {
    const p00 = this.worldToScreen(wx, wy, width, height);
    const p10 = this.worldToScreen(wx + w, wy, width, height);
    const p11 = this.worldToScreen(wx + w, wy + h, width, height);
    const p01 = this.worldToScreen(wx, wy + h, width, height);

    // Right wall
    ctx.fillStyle = wallColor;
    ctx.beginPath();
    ctx.moveTo(p10.x, p10.y);
    ctx.lineTo(p11.x, p11.y);
    ctx.lineTo(p11.x, p11.y - elevPx);
    ctx.lineTo(p10.x, p10.y - elevPx);
    ctx.closePath();
    ctx.fill();

    // Left wall (slightly darker)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.beginPath();
    ctx.moveTo(p01.x, p01.y);
    ctx.lineTo(p11.x, p11.y);
    ctx.lineTo(p11.x, p11.y - elevPx);
    ctx.lineTo(p01.x, p01.y - elevPx);
    ctx.closePath();
    ctx.fill();

    // Roof
    ctx.fillStyle = roofColor;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p00.x, p00.y - elevPx);
    ctx.lineTo(p10.x, p10.y - elevPx);
    ctx.lineTo(p11.x, p11.y - elevPx);
    ctx.lineTo(p01.x, p01.y - elevPx);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const center = this.worldToScreen(wx + w * 0.5, wy + h * 0.5, width, height);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.font = `700 ${Math.max(9, Math.round(10 * this.zoom))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label.toUpperCase(), center.x, center.y - elevPx * 0.6);
  }

  private drawTrackSegment(
    ctx: CanvasRenderingContext2D,
    seg: DispecerTrackSegment,
    stopById: Map<string, DispecerStop>,
    width: number,
    height: number,
    nowMs: number
  ): void {
    const a = stopById.get(seg.fromStopId);
    const b = stopById.get(seg.toStopId);
    if (!a || !b) return;

    const pa = this.worldToScreen(a.x, a.y, width, height);
    const pb = this.worldToScreen(b.x, b.y, width, height);
    const isHovered = this.hoverHit?.kind === 'track' && this.hoverHit.id === seg.id;

    ctx.save();
    if (seg.built) {
      // Ballast + twin rails
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 7 * this.zoom;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();

      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.6 * this.zoom;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    } else {
      const highlight = isHovered || this.activeTool === 'build_track';
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -(nowMs * 0.015) % 26;
      ctx.strokeStyle = isHovered
        ? '#facc15'
        : highlight
          ? 'rgba(56, 189, 248, 0.72)'
          : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = (isHovered ? 4 : 2.5) * this.zoom;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();

      if (highlight) {
        const mx = (pa.x + pb.x) * 0.5;
        const my = (pa.y + pb.y) * 0.5;
        ctx.setLineDash([]);
        ctx.fillStyle = isHovered ? 'rgba(250, 204, 21, 0.95)' : 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = isHovered ? '#fef08a' : 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1;
        const txt = `+ Trať (${Math.round((seg.buildCostCzk || TRACK_BUILD_COST_CZK) / 1000)} tis. Kč)`;
        ctx.font = '700 10px system-ui, sans-serif';
        const tw = ctx.measureText(txt).width + 12;
        ctx.beginPath();
        ctx.roundRect(mx - tw * 0.5, my - 10, tw, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isHovered ? '#0f172a' : '#7dd3fc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, mx, my - 1);
      }
    }
    ctx.restore();
  }

  private drawLandmarkAndStop(
    ctx: CanvasRenderingContext2D,
    stop: DispecerStop,
    snapshot: DispecerSnapshot,
    width: number,
    height: number,
    nowMs: number
  ): void {
    const p = this.worldToScreen(stop.x, stop.y, width, height);
    const z = this.zoom;

    // Iconic Ostrava 2.5D silhouettes
    ctx.save();
    if (stop.landmark === 'dolni_vitkovice') {
      // Blast furnaces + Bolt Tower
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(p.x - 16 * z, p.y - 34 * z, 9 * z, 28 * z);
      ctx.fillRect(p.x + 6 * z, p.y - 40 * z, 10 * z, 34 * z);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(p.x + 11 * z, p.y - 43 * z, 4 * z, 0, Math.PI * 2);
      ctx.fill();
    } else if (stop.landmark === 'ostravar_arena') {
      // Dome arena
      ctx.fillStyle = '#1e3a5f';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 14 * z, 18 * z, 11 * z, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (stop.landmark === 'hlavni_nadrazi') {
      // Historic station facade + clock tower
      ctx.fillStyle = '#475569';
      ctx.fillRect(p.x - 16 * z, p.y - 24 * z, 32 * z, 16 * z);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(p.x - 5 * z, p.y - 36 * z, 10 * z, 28 * z);
    } else if (stop.landmark === 'karolina') {
      // Forum / Trojhalí modern glass hall
      ctx.fillStyle = '#0e7490';
      ctx.fillRect(p.x - 15 * z, p.y - 22 * z, 30 * z, 14 * z);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(p.x - 15 * z, p.y - 22 * z, 30 * z, 14 * z);
    } else if (stop.landmark === 'vozovna') {
      // Depot halls
      ctx.fillStyle = '#334155';
      ctx.fillRect(p.x - 17 * z, p.y - 18 * z, 34 * z, 12 * z);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(p.x - 14 * z, p.y - 21 * z, 28 * z, 3 * z);
    }
    ctx.restore();

    // Stop node circle
    const isHovered = this.hoverHit?.kind === 'stop' && this.hoverHit.id === stop.id;
    const isEventTarget = snapshot.activeEvent?.targetStopId === stop.id;
    const pulse = 1 + Math.sin(nowMs * 0.008) * 0.16;

    ctx.save();
    if (isEventTarget) {
      ctx.strokeStyle =
        snapshot.activeEvent?.phase === 'active'
          ? 'rgba(249, 115, 22, 0.8)'
          : 'rgba(250, 204, 21, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 17 * z * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, (isHovered ? 10 : 8) * z, 0, Math.PI * 2);
    if (!stop.built) {
      ctx.fillStyle = isHovered ? 'rgba(250, 204, 21, 0.85)' : 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = isHovered ? '#fef08a' : '#64748b';
      ctx.setLineDash([3, 3]);
    } else if (stop.waiting > stop.capacity) {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fecaca';
    } else if (stop.upgraded) {
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#f8fafc';
    } else {
      ctx.fillStyle = '#2dd4bf';
      ctx.strokeStyle = '#0f172a';
    }
    ctx.lineWidth = 2.2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawTramVehicle(
    ctx: CanvasRenderingContext2D,
    wx: number,
    wy: number,
    modelId: string,
    lineNumber: string,
    lineColor: string,
    width: number,
    height: number
  ): void {
    const p = this.worldToScreen(wx, wy, width, height);
    const z = this.zoom;
    const len = modelId === 't3_pair' || modelId === 'stadler_nova' ? 18 * z : 13 * z;

    ctx.save();
    ctx.translate(p.x, p.y - 4 * z);

    // Body livery
    if (modelId === 't3_solo' || modelId === 't3_pair') {
      // Ostrava DPO blue-white-yellow livery
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-len * 0.5, -5 * z, len, 8 * z);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-len * 0.5, -5 * z, len, 3 * z);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-len * 0.5, 2 * z, len, 1.8 * z);
    } else if (modelId === 'vario_lf') {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(-len * 0.5, -5 * z, len, 8 * z);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-len * 0.5, -2 * z, len, 3 * z);
    } else {
      // Stadler nOVA
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(-len * 0.5, -5 * z, len, 8 * z);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-len * 0.44, -4 * z, len * 0.88, 3.5 * z);
    }

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1;
    ctx.strokeRect(-len * 0.5, -5 * z, len, 8 * z);

    // Line number pill above tram
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.roundRect(-8, -19 * z, 16, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineNumber, 0, -19 * z + 6);
    ctx.restore();
  }

  private drawStopBadge(
    ctx: CanvasRenderingContext2D,
    stop: DispecerStop,
    snapshot: DispecerSnapshot,
    width: number,
    height: number,
    nowMs: number
  ): void {
    const p = this.worldToScreen(stop.x, stop.y, width, height);
    const isHovered = this.hoverHit?.kind === 'stop' && this.hoverHit.id === stop.id;
    const isOverflow = stop.built && stop.waiting > stop.capacity;

    let label = stop.name;
    let sub = '';
    if (!stop.built) {
      if (this.activeTool === 'build_stop' || isHovered) {
        sub = `+ Postavit (${Math.round(STOP_BUILD_COST_CZK / 1000)} tis. Kč)`;
      } else {
        sub = 'Neobsazeno';
      }
    } else if (isOverflow) {
      sub = `${stop.waiting}/${stop.capacity} [PŘEPLNĚNO!]`;
    } else if (this.activeTool === 'build_stop' && !stop.upgraded && isHovered) {
      sub = `+ Přístřešek (${Math.round(STOP_UPGRADE_COST_CZK / 1000)} tis. Kč)`;
    } else {
      sub = `${stop.waiting}/${stop.capacity}${stop.upgraded ? ' ★' : ''}`;
    }

    const full = `${stop.name}: ${sub}`;
    ctx.save();
    ctx.font = '700 10.5px system-ui, sans-serif';
    const textW = Math.max(ctx.measureText(full).width, ctx.measureText(label).width);
    const padX = 8;
    const boxW = textW + padX * 2;
    const boxH = 20;
    const bx = p.x - boxW * 0.5;
    const by = p.y - 36 * this.zoom;

    const blink = isOverflow && Math.floor(nowMs / 350) % 2 === 0;
    ctx.fillStyle = !stop.built
      ? 'rgba(15, 23, 42, 0.72)'
      : isOverflow
        ? blink
          ? 'rgba(153, 27, 27, 0.96)'
          : 'rgba(127, 29, 29, 0.92)'
        : 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = isOverflow
      ? '#f87171'
      : isHovered
        ? '#facc15'
        : !stop.built
          ? 'rgba(148, 163, 184, 0.4)'
          : stop.upgraded
            ? '#38bdf8'
            : 'rgba(45, 212, 191, 0.55)';
    ctx.lineWidth = isOverflow || isHovered ? 1.6 : 1;

    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = !stop.built
      ? '#94a3b8'
      : isOverflow
        ? '#fecaca'
        : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(full, p.x, by + boxH * 0.5 + 0.5);

    // Event badge if active/warning on this stop
    if (snapshot.activeEvent?.targetStopId === stop.id) {
      const evtTxt = `${snapshot.activeEvent.bonusLabel}`;
      ctx.font = '800 9.5px system-ui, sans-serif';
      const ew = ctx.measureText(evtTxt).width + 10;
      ctx.fillStyle = snapshot.activeEvent.phase === 'active' ? '#ea580c' : '#ca8a04';
      ctx.beginPath();
      ctx.roundRect(p.x - ew * 0.5, by - 16, ew, 14, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(evtTxt, p.x, by - 9);
    }
    ctx.restore();
  }

  dispose(): void {
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
  }
}
