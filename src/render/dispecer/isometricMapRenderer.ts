import {
  OSTRAVA_DISTRICT_BLOCKS,
  OSTRAVICE_RIVER_POINTS,
  STOP_BUILD_COST_CZK,
  STOP_UPGRADE_COST_CZK,
  TRACK_BUILD_COST_CZK,
  type DispecerSnapshot,
  type DispecerStop,
  type DispecerTrackSegment,
  type DispecerVehicle,
} from '../../core/index.ts';
import {
  drawIsoTree,
  screenToWorld,
  worldDirToScreenAngle,
  worldToScreen,
  type IsoCamera,
  type ScreenPoint,
} from './isoProjection.ts';
import {
  drawAmbientRoadVehicle,
  drawCityBuilding,
  drawCityPark,
  generateOstravaCityLayout,
  sampleAmbientVehicle,
  type OstravaCityLayout,
} from './ostravaCityProps.ts';
import {
  drawDolniVitkovice,
  drawHlavniNadrazi,
  drawNovaKarolina,
  drawOstravarArena,
  drawVozovnaKriva,
} from './ostravaLandmarks.ts';

export type DispecerMapTool = 'inspect' | 'build_track' | 'build_stop';

export type DispecerMapHit =
  | { readonly kind: 'stop'; readonly id: string }
  | { readonly kind: 'track'; readonly id: string }
  | { readonly kind: 'vehicle'; readonly id: string; readonly screenX: number; readonly screenY: number };

interface PlacedBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

interface DepthRenderItem {
  readonly sortKey: number;
  readonly draw: () => void;
}

const MINIMAP_WORLD_MIN_X = 4.0;
const MINIMAP_WORLD_MAX_X = 26.0;
const MINIMAP_WORLD_MIN_Y = 5.0;
const MINIMAP_WORLD_MAX_Y = 25.0;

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

function boxesOverlap(a: PlacedBox, b: PlacedBox, pad = 6): boolean {
  return !(
    a.x + a.w + pad < b.x ||
    b.x + b.w + pad < a.x ||
    a.y + a.h + pad < b.y ||
    b.y + b.h + pad < a.y
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export class IsometricOstravaMapRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  private cam: IsoCamera = {
    panX: 85,
    panY: 12,
    zoom: 1.0,
    width: 1280,
    height: 720,
  };
  private cameraInitialized = false;

  private hoverHit: DispecerMapHit | null = null;
  private selectedVehicleId: string | null = null;
  private latestSnapshot: DispecerSnapshot | null = null;
  private activeTool: DispecerMapTool = 'inspect';
  private cityLayout: OstravaCityLayout | null = null;

  private readonly activePointers = new Map<number, { x: number; y: number }>();
  private dragging = false;
  private dragMoved = false;
  private wasPinching = false;
  private activePointerType = 'mouse';
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOriginPanX = 0;
  private dragOriginPanY = 0;
  private pinchStartDist = 0;
  private pinchStartZoom = 1.0;
  private pinchStartWorld = { wx: 15, wy: 15 };

  private readonly onClickHit: (hit: DispecerMapHit | null) => void;

  constructor(canvas: HTMLCanvasElement, onClickHit: (hit: DispecerMapHit | null) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('2D canvas context unavailable for Dispečer map.');
    }
    this.ctx = context;
    this.onClickHit = onClickHit;
    this.canvas.style.touchAction = 'none';

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  setTool(tool: DispecerMapTool): void {
    this.activeTool = tool;
    this.canvas.style.cursor = tool === 'inspect' ? 'grab' : 'crosshair';
  }

  setSelectedVehicleId(vehicleId: string | null): void {
    this.selectedVehicleId = vehicleId;
  }

  resize(width: number, height: number): void {
    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cam.width = w;
    this.cam.height = h;

    if (!this.cameraInitialized && w > 100 && h > 100) {
      this.autoFitCamera();
      this.cameraInitialized = true;
    }
  }

  private autoFitCamera(): void {
    const fitZoom = Math.min(
      (this.cam.width - 180) / 980,
      (this.cam.height - 200) / 500
    );
    this.cam.zoom = Math.max(0.72, Math.min(1.16, fitZoom));
    this.cam.panX = 76 * this.cam.zoom;
    this.cam.panY = -34 * this.cam.zoom;
  }

  centerOnWorld(wx: number, wy: number): void {
    const pt = worldToScreen(wx, wy, { ...this.cam, panX: 0, panY: 0 });
    const targetPanX = this.cam.width * 0.5 - pt.x;
    const targetPanY = this.cam.height * 0.5 - pt.y;
    this.cam.panX = Math.max(-1100, Math.min(1100, targetPanX));
    this.cam.panY = Math.max(-800, Math.min(800, targetPanY));
  }

  zoomBy(factor: number): void {
    const sx = this.cam.width * 0.5;
    const sy = this.cam.height * 0.5;
    const before = screenToWorld(sx, sy, this.cam);
    this.cam.zoom = Math.max(0.55, Math.min(2.0, this.cam.zoom * factor));
    const after = worldToScreen(before.wx, before.wy, this.cam);
    this.cam.panX = Math.max(-1100, Math.min(1100, this.cam.panX + (sx - after.x)));
    this.cam.panY = Math.max(-800, Math.min(800, this.cam.panY + (sy - after.y)));
  }

  private readonly handlePointerDown = (ev: PointerEvent): void => {
    this.activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    this.activePointerType = ev.pointerType;
    try {
      this.canvas.setPointerCapture?.(ev.pointerId);
    } catch {
      // ignore if capture unsupported
    }

    if (this.activePointers.size === 1) {
      this.dragging = true;
      this.dragMoved = false;
      this.wasPinching = false;
      this.dragStartX = ev.clientX;
      this.dragStartY = ev.clientY;
      this.dragOriginPanX = this.cam.panX;
      this.dragOriginPanY = this.cam.panY;
      if (this.activeTool === 'inspect') {
        this.canvas.style.cursor = 'grabbing';
      }
    } else if (this.activePointers.size >= 2) {
      this.dragging = false;
      this.dragMoved = true;
      this.wasPinching = true;
      const pts = Array.from(this.activePointers.values());
      const rect = this.canvas.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
      const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
      this.pinchStartDist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      this.pinchStartZoom = this.cam.zoom;
      this.pinchStartWorld = screenToWorld(midX, midY, this.cam);
    }
  };

  private readonly handlePointerMove = (ev: PointerEvent): void => {
    if (this.activePointers.has(ev.pointerId)) {
      this.activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }

    const rect = this.canvas.getBoundingClientRect();

    if (this.activePointers.size >= 2) {
      const pts = Array.from(this.activePointers.values());
      const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
      const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const scale = dist / Math.max(10, this.pinchStartDist);
      this.cam.zoom = Math.max(0.55, Math.min(2.0, this.pinchStartZoom * scale));
      const after = worldToScreen(this.pinchStartWorld.wx, this.pinchStartWorld.wy, this.cam);
      this.cam.panX = Math.max(-1100, Math.min(1100, this.cam.panX + (midX - after.x)));
      this.cam.panY = Math.max(-800, Math.min(800, this.cam.panY + (midY - after.y)));
      return;
    }

    if (this.dragging) {
      const dx = ev.clientX - this.dragStartX;
      const dy = ev.clientY - this.dragStartY;
      const tapSlop = this.activePointerType === 'touch' ? 10 : 5;
      if (Math.hypot(dx, dy) > tapSlop) {
        this.dragMoved = true;
      }
      this.cam.panX = Math.max(-1100, Math.min(1100, this.dragOriginPanX + dx));
      this.cam.panY = Math.max(-800, Math.min(800, this.dragOriginPanY + dy));
      return;
    }

    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    this.hoverHit = this.pickHit(x, y);
    if (this.hoverHit) {
      this.canvas.style.cursor = 'pointer';
    } else {
      this.canvas.style.cursor = this.activeTool === 'inspect' ? 'grab' : 'crosshair';
    }
  };

  private readonly handlePointerUp = (ev: PointerEvent): void => {
    const hadPointer = this.activePointers.delete(ev.pointerId);
    if (!hadPointer && !this.dragging) return;

    if (this.activePointers.size === 1) {
      const remaining = Array.from(this.activePointers.values())[0];
      this.dragging = true;
      this.dragMoved = true;
      this.dragStartX = remaining.x;
      this.dragStartY = remaining.y;
      this.dragOriginPanX = this.cam.panX;
      this.dragOriginPanY = this.cam.panY;
      return;
    }

    this.dragging = false;
    this.canvas.style.cursor = this.activeTool === 'inspect' ? 'grab' : 'crosshair';

    if (ev.type === 'pointerup' && !this.dragMoved && !this.wasPinching) {
      const rect = this.canvas.getBoundingClientRect();
      if (
        ev.clientX >= rect.left &&
        ev.clientX <= rect.right &&
        ev.clientY >= rect.top &&
        ev.clientY <= rect.bottom
      ) {
        const hit = this.pickHit(ev.clientX - rect.left, ev.clientY - rect.top);
        this.onClickHit(hit);
      }
    }
    this.wasPinching = false;
  };

  private readonly handleWheel = (ev: WheelEvent): void => {
    ev.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const sx = ev.clientX - rect.left;
    const sy = ev.clientY - rect.top;

    const before = screenToWorld(sx, sy, this.cam);
    const factor = ev.deltaY < 0 ? 1.1 : 0.91;
    this.cam.zoom = Math.max(0.55, Math.min(2.0, this.cam.zoom * factor));
    const after = worldToScreen(before.wx, before.wy, this.cam);

    this.cam.panX = Math.max(-1100, Math.min(1100, this.cam.panX + (sx - after.x)));
    this.cam.panY = Math.max(-800, Math.min(800, this.cam.panY + (sy - after.y)));
  };

  private pickHit(sx: number, sy: number): DispecerMapHit | null {
    const snap = this.latestSnapshot;
    if (!snap) return null;

    if (this.activeTool === 'build_track') {
      const trackHit = this.findNearestTrack(snap, sx, sy, true);
      if (trackHit) return trackHit;
    }

    if (this.activeTool === 'inspect') {
      const vehHit = this.findNearestVehicle(snap, sx, sy);
      if (vehHit) return vehHit;
    }

    let bestStop: { id: string; distSq: number } | null = null;
    const stopRadius = 26 * Math.max(0.85, this.cam.zoom * 0.95);
    for (const stop of snap.stops) {
      const p = worldToScreen(stop.x, stop.y, this.cam);
      const dSq = (sx - p.x) ** 2 + (sy - p.y) ** 2;
      if (dSq <= stopRadius * stopRadius && (!bestStop || dSq < bestStop.distSq)) {
        bestStop = { id: stop.id, distSq: dSq };
      }
    }
    if (bestStop) return { kind: 'stop', id: bestStop.id };

    return this.findNearestTrack(snap, sx, sy, false);
  }

  private findNearestVehicle(
    snap: DispecerSnapshot,
    sx: number,
    sy: number
  ): DispecerMapHit | null {
    const z = this.cam.zoom;
    const radius = Math.max(24, 28 * z);
    const maxDistSq = radius * radius;
    let best: { id: string; distSq: number; screenX: number; screenY: number } | null = null;

    for (const veh of snap.vehicles) {
      if (veh.lineId === null) continue;
      const pos = worldToScreen(veh.x, veh.y, this.cam);
      const bodyDistSq = (sx - pos.x) ** 2 + (sy - (pos.y - 3 * z)) ** 2;
      const badgeDistSq = (sx - pos.x) ** 2 + (sy - (pos.y - 19 * z)) ** 2;
      const dSq = Math.min(bodyDistSq, badgeDistSq);
      if (dSq <= maxDistSq && (!best || dSq < best.distSq)) {
        best = { id: veh.id, distSq: dSq, screenX: pos.x, screenY: pos.y };
      }
    }
    return best
      ? { kind: 'vehicle', id: best.id, screenX: best.screenX, screenY: best.screenY }
      : null;
  }

  private findNearestTrack(
    snap: DispecerSnapshot,
    sx: number,
    sy: number,
    unbuiltOnly: boolean
  ): DispecerMapHit | null {
    const stopMap = new Map(snap.stops.map((s) => [s.id, s]));
    let best: { id: string; distSq: number } | null = null;
    const maxDistSq = 18 * 18;

    for (const seg of snap.tracks) {
      if (unbuiltOnly && seg.built) continue;
      const a = stopMap.get(seg.fromStopId);
      const b = stopMap.get(seg.toStopId);
      if (!a || !b) continue;
      const pa = worldToScreen(a.x, a.y, this.cam);
      const pb = worldToScreen(b.x, b.y, this.cam);
      const dSq = distToSegmentSq(sx, sy, pa.x, pa.y, pb.x, pb.y);
      if (dSq <= maxDistSq && (!best || dSq < best.distSq)) {
        best = { id: seg.id, distSq: dSq };
      }
    }
    return best ? { kind: 'track', id: best.id } : null;
  }

  render(snapshot: DispecerSnapshot, nowMs: number): void {
    this.latestSnapshot = snapshot;
    if (!this.cityLayout) {
      this.cityLayout = generateOstravaCityLayout(snapshot.stops, snapshot.tracks);
    }

    const ctx = this.ctx;
    const { width, height } = this.cam;
    ctx.clearRect(0, 0, width, height);

    // 1. Sunny green meadow ground across entire viewport
    this.drawDaytimeGround(ctx);

    // 2. Urban parks with walkways & fountains
    for (const park of this.cityLayout.parks) {
      drawCityPark(ctx, this.cam, park);
    }

    // 3. River Ostravice with stone embankments & animated sunlit ripples
    this.drawRiver(ctx, nowMs);

    // 4. Asphalt roads, sidewalks, crosswalks & river bridges
    this.drawRoadsAndBridges(ctx);

    // 5. Parallel railway tracks behind Hlavní nádraží
    const hlavni = snapshot.stops.find((s) => s.id === 'hlavni_nadrazi');
    if (hlavni) {
      this.drawRailwayCorridor(ctx, hlavni.x, hlavni.y);
    }

    // 6. Tramway tracks (unbuilt dashed corridors first, then glowing cyan built tracks + junction fillets)
    const stopMap = new Map(snapshot.stops.map((s) => [s.id, s]));
    for (const seg of snapshot.tracks) {
      if (!seg.built) this.drawUnbuiltTrack(ctx, seg, stopMap, nowMs);
    }
    this.drawBuiltTracksAndJunctions(ctx, snapshot.tracks, stopMap);

    // 7. Depth-sorted 2.5D scene: buildings, landmarks, trees, shelters, ambient cars/buses, trams
    const items: DepthRenderItem[] = [];

    for (const b of this.cityLayout.buildings) {
      items.push({
        sortKey: b.wx + b.wy,
        draw: () => drawCityBuilding(ctx, this.cam, b),
      });
    }

    for (const tree of this.cityLayout.trees) {
      items.push({
        sortKey: tree.wx + tree.wy,
        draw: () => {
          const p = worldToScreen(tree.wx, tree.wy, this.cam);
          drawIsoTree(ctx, p.x, p.y, tree.radius * this.cam.zoom, tree.variant);
        },
      });
    }

    for (const stop of snapshot.stops) {
      items.push({
        sortKey: stop.x + stop.y - 0.15,
        draw: () => this.drawStopPlatformAndLandmark(ctx, stop, snapshot, nowMs),
      });
    }

    for (const amb of this.cityLayout.ambientVehicles) {
      const sample = sampleAmbientVehicle(this.cityLayout.loops, amb, nowMs);
      items.push({
        sortKey: sample.wx + sample.wy + 0.05,
        draw: () =>
          drawAmbientRoadVehicle(
            ctx,
            this.cam,
            sample.wx,
            sample.wy,
            sample.screenAngle,
            amb.isBus,
            amb.color
          ),
      });
    }

    for (const veh of snapshot.vehicles) {
      items.push({
        sortKey: veh.x + veh.y + 0.25,
        draw: () => this.drawIsoTram(ctx, veh, snapshot, nowMs),
      });
    }

    items.sort((a, b) => a.sortKey - b.sortKey);
    for (const item of items) {
      item.draw();
    }

    // 8. Collision-free UI labels overlay (district plaques + stop occupancy bubbles)
    this.drawCollisionFreeLabels(ctx, snapshot, nowMs);
  }

  private drawDaytimeGround(ctx: CanvasRenderingContext2D): void {
    const { width, height } = this.cam;
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#8cb76e');
    bgGrad.addColorStop(0.55, '#84b066');
    bgGrad.addColorStop(1, '#7ea862');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle sunlit isometric lawn checker texture
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let g = -6; g <= 36; g += 2) {
      const a = worldToScreen(g, -6, this.cam);
      const b = worldToScreen(g, 36, this.cam);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      const c = worldToScreen(-6, g, this.cam);
      const d = worldToScreen(36, g, this.cam);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRiver(ctx: CanvasRenderingContext2D, nowMs: number): void {
    const pts = OSTRAVICE_RIVER_POINTS.map(([x, y]) => worldToScreen(x, y, this.cam));
    const z = this.cam.zoom;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceSpline = (): void => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    };

    // Stone embankment
    traceSpline();
    ctx.strokeStyle = '#9ea7ad';
    ctx.lineWidth = 48 * z;
    ctx.stroke();

    // Inner bank shadow
    traceSpline();
    ctx.strokeStyle = '#4283a1';
    ctx.lineWidth = 40 * z;
    ctx.stroke();

    // Main turquoise-blue Ostravice water
    traceSpline();
    ctx.strokeStyle = '#5aa8c9';
    ctx.lineWidth = 35 * z;
    ctx.stroke();

    // Subtle sunlit current shimmer
    traceSpline();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 8 * z;
    ctx.setLineDash([18 * z, 22 * z]);
    ctx.lineDashOffset = -(nowMs * 0.015) % 40;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  private drawRoadsAndBridges(ctx: CanvasRenderingContext2D): void {
    if (!this.cityLayout) return;
    const z = this.cam.zoom;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Sidewalks
    for (const rd of this.cityLayout.roads) {
      const a = worldToScreen(rd.x1, rd.y1, this.cam);
      const b = worldToScreen(rd.x2, rd.y2, this.cam);
      ctx.strokeStyle = '#c4c9ce';
      ctx.lineWidth = (rd.major ? 26 : 18) * z;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Asphalt road bed
    for (const rd of this.cityLayout.roads) {
      const a = worldToScreen(rd.x1, rd.y1, this.cam);
      const b = worldToScreen(rd.x2, rd.y2, this.cam);
      ctx.strokeStyle = '#6e7780';
      ctx.lineWidth = (rd.major ? 20 : 13) * z;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // White dashed lane centerlines
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.68)';
    ctx.lineWidth = Math.max(1, 1.4 * z);
    ctx.setLineDash([7 * z, 8 * z]);
    for (const rd of this.cityLayout.roads) {
      const a = worldToScreen(rd.x1, rd.y1, this.cam);
      const b = worldToScreen(rd.x2, rd.y2, this.cam);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // River bridge parapets
    for (const br of this.cityLayout.bridges) {
      const a = worldToScreen(br.x1, br.y1, this.cam);
      const b = worldToScreen(br.x2, br.y2, this.cam);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = (-dy / len) * 13 * z;
      const ny = (dx / len) * 13 * z;

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = Math.max(2, 3.2 * z);
      ctx.beginPath();
      ctx.moveTo(a.x + nx, a.y + ny);
      ctx.lineTo(b.x + nx, b.y + ny);
      ctx.moveTo(a.x - nx, a.y - ny);
      ctx.lineTo(b.x - nx, b.y - ny);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawRailwayCorridor(ctx: CanvasRenderingContext2D, hx: number, hy: number): void {
    const z = this.cam.zoom;
    const offsets = [-1.05, -1.35, -1.65];

    ctx.save();
    // Gravel ballast bed
    const g1 = worldToScreen(hx - 4.2, hy - 1.35, this.cam);
    const g2 = worldToScreen(hx + 3.8, hy - 1.35, this.cam);
    ctx.strokeStyle = '#9c9488';
    ctx.lineWidth = 28 * z;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(g1.x, g1.y);
    ctx.lineTo(g2.x, g2.y);
    ctx.stroke();

    for (const oy of offsets) {
      const a = worldToScreen(hx - 4.2, hy + oy, this.cam);
      const b = worldToScreen(hx + 3.8, hy + oy, this.cam);
      // Sleepers
      ctx.strokeStyle = '#6b5344';
      ctx.lineWidth = 4.5 * z;
      ctx.setLineDash([2 * z, 4.5 * z]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Twin steel rails
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(1, 1.4 * z);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 1.4 * z);
      ctx.lineTo(b.x, b.y - 1.4 * z);
      ctx.moveTo(a.x, a.y + 1.4 * z);
      ctx.lineTo(b.x, b.y + 1.4 * z);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawUnbuiltTrack(
    ctx: CanvasRenderingContext2D,
    seg: DispecerTrackSegment,
    stopMap: Map<string, DispecerStop>,
    nowMs: number
  ): void {
    const aStop = stopMap.get(seg.fromStopId);
    const bStop = stopMap.get(seg.toStopId);
    if (!aStop || !bStop) return;

    const a = worldToScreen(aStop.x, aStop.y, this.cam);
    const b = worldToScreen(bStop.x, bStop.y, this.cam);
    const z = this.cam.zoom;
    const isHovered = this.hoverHit?.kind === 'track' && this.hoverHit.id === seg.id;
    const buildMode = this.activeTool === 'build_track';

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = isHovered
      ? '#facc15'
      : buildMode
      ? 'rgba(56, 189, 248, 0.85)'
      : 'rgba(15, 118, 110, 0.32)';
    ctx.lineWidth = (isHovered ? 6 : buildMode ? 4.5 : 3) * z;
    ctx.setLineDash([8 * z, 7 * z]);
    ctx.lineDashOffset = -(nowMs * 0.025) % 30;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawBuiltTracksAndJunctions(
    ctx: CanvasRenderingContext2D,
    tracks: readonly DispecerTrackSegment[],
    stopMap: Map<string, DispecerStop>
  ): void {
    const z = this.cam.zoom;
    const built = tracks.filter((t) => t.built);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawPair = (a: ScreenPoint, b: ScreenPoint, mode: 'bed' | 'groove' | 'rails'): void => {
      if (mode === 'bed') {
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.36)';
        ctx.lineWidth = 14 * z;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      } else if (mode === 'groove') {
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 8.5 * z;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      } else {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = (-dy / len) * 2.1 * z;
        const ny = (dx / len) * 2.1 * z;
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = Math.max(1.2, 1.8 * z);
        ctx.beginPath();
        ctx.moveTo(a.x + nx, a.y + ny);
        ctx.lineTo(b.x + nx, b.y + ny);
        ctx.moveTo(a.x - nx, a.y - ny);
        ctx.lineTo(b.x - nx, b.y - ny);
        ctx.stroke();
      }
    };

    for (const mode of ['bed', 'groove', 'rails'] as const) {
      for (const seg of built) {
        const sA = stopMap.get(seg.fromStopId);
        const sB = stopMap.get(seg.toStopId);
        if (!sA || !sB) continue;
        drawPair(
          worldToScreen(sA.x, sA.y, this.cam),
          worldToScreen(sB.x, sB.y, this.cam),
          mode
        );
      }
    }

    // Smooth curved fillets where multiple built tracks meet at a hub stop
    for (const stop of stopMap.values()) {
      const neighbors: ScreenPoint[] = [];
      for (const seg of built) {
        if (seg.fromStopId === stop.id) {
          const nb = stopMap.get(seg.toStopId);
          if (nb) neighbors.push(worldToScreen(nb.x, nb.y, this.cam));
        } else if (seg.toStopId === stop.id) {
          const nb = stopMap.get(seg.fromStopId);
          if (nb) neighbors.push(worldToScreen(nb.x, nb.y, this.cam));
        }
      }
      if (neighbors.length < 2) continue;
      const center = worldToScreen(stop.x, stop.y, this.cam);
      const filletDist = 26 * z;

      for (let i = 0; i < neighbors.length; i++) {
        for (let j = i + 1; j < neighbors.length; j++) {
          const n1 = neighbors[i];
          const n2 = neighbors[j];
          const l1 = Math.max(1, Math.hypot(n1.x - center.x, n1.y - center.y));
          const l2 = Math.max(1, Math.hypot(n2.x - center.x, n2.y - center.y));
          const p1 = {
            x: center.x + ((n1.x - center.x) / l1) * filletDist,
            y: center.y + ((n1.y - center.y) / l1) * filletDist,
          };
          const p2 = {
            x: center.x + ((n2.x - center.x) / l2) * filletDist,
            y: center.y + ((n2.y - center.y) / l2) * filletDist,
          };
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = Math.max(1.5, 2.2 * z);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.quadraticCurveTo(center.x, center.y, p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  private drawStopPlatformAndLandmark(
    ctx: CanvasRenderingContext2D,
    stop: DispecerStop,
    snapshot: DispecerSnapshot,
    nowMs: number
  ): void {
    // Landmark offset slightly beside the track node so tramway never clips the building
    if (stop.landmark === 'dolni_vitkovice') {
      drawDolniVitkovice(ctx, this.cam, stop.x + 0.55, stop.y - 0.65, nowMs);
    } else if (stop.landmark === 'karolina') {
      drawNovaKarolina(ctx, this.cam, stop.x + 0.75, stop.y - 0.75);
    } else if (stop.landmark === 'hlavni_nadrazi') {
      drawHlavniNadrazi(ctx, this.cam, stop.x - 0.35, stop.y - 0.95);
    } else if (stop.landmark === 'ostravar_arena') {
      drawOstravarArena(ctx, this.cam, stop.x - 0.55, stop.y + 0.55);
    } else if (stop.landmark === 'vozovna') {
      drawVozovnaKriva(ctx, this.cam, stop.x - 0.45, stop.y - 0.85);
    }

    const pos = worldToScreen(stop.x, stop.y, this.cam);
    const z = this.cam.zoom;
    const isHovered = this.hoverHit?.kind === 'stop' && this.hoverHit.id === stop.id;
    const isOverflow = stop.built && stop.waiting > stop.capacity;
    const isEventTarget =
      snapshot.activeEvent && snapshot.activeEvent.targetStopId === stop.id;

    ctx.save();

    if (isEventTarget) {
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.007);
      ctx.strokeStyle =
        snapshot.activeEvent!.phase === 'warning'
          ? `rgba(250, 204, 21, ${(0.45 + pulse * 0.45).toFixed(2)})`
          : `rgba(249, 115, 22, ${(0.55 + pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 3 * z;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y, (19 + pulse * 7) * z, (11 + pulse * 4) * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Stop platform node
    const nodeRx = (isHovered ? 13 : 10) * z;
    const nodeRy = (isHovered ? 7.5 : 5.8) * z;

    ctx.fillStyle = !stop.built
      ? 'rgba(15, 23, 42, 0.65)'
      : isOverflow
      ? '#ef4444'
      : stop.upgraded
      ? '#2563eb'
      : '#0f766e';
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y, nodeRx, nodeRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isHovered ? '#fde047' : stop.built ? '#f8fafc' : '#94a3b8';
    ctx.lineWidth = (isHovered ? 2.4 : 1.7) * z;
    if (!stop.built) ctx.setLineDash([3 * z, 3 * z]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Modern shelter glass canopy on upgraded stops
    if (stop.built && stop.upgraded) {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 1;
      ctx.fillRect(pos.x - 8 * z, pos.y - 13 * z, 16 * z, 4.5 * z);
      ctx.strokeRect(pos.x - 8 * z, pos.y - 13 * z, 16 * z, 4.5 * z);
    }

    // Visual crowd of waiting pedestrians scaled dynamically to stop.waiting
    if (stop.built && stop.waiting >= 0.5) {
      const visibleCount = Math.min(28, Math.max(2, Math.round(stop.waiting * 0.45)));
      const coatColors = ['#ef4444', '#2563eb', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#334155'];
      const cols = Math.min(8, Math.max(3, Math.ceil(visibleCount / 3)));
      for (let i = 0; i < visibleCount; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const px = pos.x + (-18 + col * 5.2 + (row % 2) * 2.2) * z;
        const py = pos.y + (9 + row * 4.1) * z + Math.sin(nowMs * 0.004 + i * 1.3) * 0.6 * z;
        const color = coatColors[(i + stop.id.length) % coatColors.length];
        this.drawIsoMiniPedestrian(ctx, px, py, z, color, 0.96);
      }
    }

    ctx.restore();
  }

  private drawIsoMiniPedestrian(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    z: number,
    coatColor: string,
    alpha: number
  ): void {
    const s = Math.max(0.75, z);
    ctx.save();
    ctx.globalAlpha = alpha;
    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 0.8 * s, y + 0.5 * s, 2.2 * s, 1.1 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body / coat
    ctx.fillStyle = coatColor;
    ctx.fillRect(x - 1.3 * s, y - 4.2 * s, 2.6 * s, 3.8 * s);
    // Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(x, y - 5.3 * s, 1.35 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
    ctx.lineWidth = 0.6;
    ctx.stroke();
    ctx.restore();
  }

  private drawIsoTram(
    ctx: CanvasRenderingContext2D,
    veh: DispecerVehicle,
    snapshot: DispecerSnapshot,
    nowMs: number
  ): void {
    const pos = worldToScreen(veh.x, veh.y, this.cam);
    const z = this.cam.zoom;
    const line = snapshot.lines.find((l) => l.id === veh.lineId);
    const angle = worldDirToScreenAngle(Math.cos(veh.headingRad), Math.sin(veh.headingRad));

    ctx.save();

    const isSelected = veh.id === this.selectedVehicleId;
    const isHovered = this.hoverHit?.kind === 'vehicle' && this.hoverHit.id === veh.id;
    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#facc15' : 'rgba(56, 189, 248, 0.9)';
      ctx.lineWidth = (isSelected ? 2.6 : 1.8) * z;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y, 19 * z, 11 * z, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle boarding ring + animated boarding/alighting pedestrians when stopped at platform
    if (veh.dwellRemainingMin > 0.01) {
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.01);
      ctx.strokeStyle = `rgba(34, 211, 238, ${(0.35 + pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 2 * z;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y, 16 * z, 9 * z, 0, 0, Math.PI * 2);
      ctx.stroke();

      const pedColors = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6'];
      const nx = -Math.sin(angle);
      const ny = Math.cos(angle);
      const tx = Math.cos(angle);
      const ty = Math.sin(angle);

      // 4 boarding pedestrians walking from sidewalk toward tram side
      for (let i = 0; i < 4; i++) {
        const t = ((nowMs * 0.00085 + i * 0.25) % 1);
        const distOut = (1 - t) * 18 * z + 5 * z;
        const along = (i - 1.5) * 6 * z;
        const bx = pos.x + nx * distOut + tx * along;
        const by = pos.y + ny * distOut + ty * along;
        const alpha = t < 0.15 ? t / 0.15 : t > 0.82 ? (1 - t) / 0.18 : 1;
        this.drawIsoMiniPedestrian(ctx, bx, by, z * 1.05, pedColors[i], alpha);
      }

      // 3 alighting pedestrians stepping away from tram side to sidewalk
      for (let i = 0; i < 3; i++) {
        const t = ((nowMs * 0.00075 + i * 0.33 + 0.12) % 1);
        const distOut = t * 20 * z + 5 * z;
        const along = (i - 1) * 7.5 * z;
        const ax = pos.x - nx * distOut + tx * along;
        const ay = pos.y - ny * distOut + ty * along;
        const alpha = t < 0.12 ? t / 0.12 : t > 0.72 ? (1 - t) / 0.28 : 1;
        this.drawIsoMiniPedestrian(ctx, ax, ay, z * 1.05, pedColors[(i + 2) % 4], alpha);
      }
    }

    ctx.translate(pos.x, pos.y - 2 * z);
    ctx.rotate(angle);

    if (veh.modelId === 't3_pair') {
      this.drawSingleTramCar(ctx, -13 * z, 0, 21 * z, 8.2 * z, 't3', z);
      this.drawSingleTramCar(ctx, 11 * z, 0, 21 * z, 8.2 * z, 't3', z);
    } else if (veh.modelId === 'stadler_nova') {
      // Long 2-section articulated turquoise-black Stadler Tango NF2
      this.drawSingleTramCar(ctx, -11.5 * z, 0, 21 * z, 8.6 * z, 'nova', z);
      // Articulation bellows
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-2.5 * z, -3.5 * z, 5 * z, 7 * z);
      this.drawSingleTramCar(ctx, 11.5 * z, 0, 21 * z, 8.6 * z, 'nova', z);
    } else if (veh.modelId === 'vario_lf') {
      this.drawSingleTramCar(ctx, 0, 0, 27 * z, 8.5 * z, 'vario', z);
    } else {
      this.drawSingleTramCar(ctx, 0, 0, 23 * z, 8.2 * z, 't3', z);
    }

    ctx.restore();

    // Square line-number badge floating directly above tram
    const badgeNum = line?.numberLabel ?? 'D';
    const badgeColor = line?.color ?? '#475569';
    const bx = pos.x;
    const by = pos.y - 19 * z;
    const bSize = Math.max(15, 16 * z);

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    drawRoundedRect(ctx, bx - bSize * 0.5 + 1, by - bSize * 0.5 + 2, bSize, bSize, 4);
    ctx.fill();

    ctx.fillStyle = badgeColor;
    drawRoundedRect(ctx, bx - bSize * 0.5, by - bSize * 0.5, bSize, bSize, 4);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(Math.max(10, 11 * z))}px "Inter","Segoe UI",sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeNum, bx, by + 0.5);
    ctx.restore();
  }

  private drawSingleTramCar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    len: number,
    wid: number,
    style: 't3' | 'vario' | 'nova',
    z: number
  ): void {
    const x0 = cx - len * 0.5;
    const y0 = cy - wid * 0.5;

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    drawRoundedRect(ctx, x0 + 1.5 * z, y0 + 2.8 * z, len, wid, 2.5 * z);
    ctx.fill();

    // Main body livery
    const bodyColor =
      style === 'nova' ? '#06b6d4' : style === 'vario' ? '#f8fafc' : '#f8fafc';
    const stripeColor =
      style === 'nova' ? '#0f172a' : style === 'vario' ? '#0284c7' : '#2563eb';
    const roofColor =
      style === 'nova' ? '#1e293b' : style === 'vario' ? '#bae6fd' : '#e2e8f0';

    ctx.fillStyle = bodyColor;
    drawRoundedRect(ctx, x0, y0, len, wid, 2.5 * z);
    ctx.fill();

    // Lower skirt / DPO stripe
    ctx.fillStyle = stripeColor;
    ctx.fillRect(x0 + 1 * z, y0 + wid * 0.55, len - 2 * z, wid * 0.42);

    // Classic yellow DPO accent stripe on T3
    if (style === 't3') {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x0 + 1.5 * z, y0 + wid * 0.46, len - 3 * z, wid * 0.14);
    }

    // Roof panel
    ctx.fillStyle = roofColor;
    drawRoundedRect(ctx, x0 + 2 * z, y0 + 1.1 * z, len - 4 * z, wid * 0.46, 1.5 * z);
    ctx.fill();

    // Side windows & windshield
    ctx.fillStyle = '#0f172a';
    const winCount = 4;
    const winSpan = (len - 7 * z) / winCount;
    for (let i = 0; i < winCount; i++) {
      ctx.fillRect(x0 + 3.2 * z + i * winSpan, y0 + wid * 0.2, winSpan * 0.7, wid * 0.25);
    }
    // Front cab windshield
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x0 + len - 2.6 * z, y0 + wid * 0.18, 1.8 * z, wid * 0.64);

    // Outline
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.lineWidth = Math.max(1, 1.1 * z);
    drawRoundedRect(ctx, x0, y0, len, wid, 2.5 * z);
    ctx.stroke();

    // Roof diamond pantograph
    const px = cx;
    const py = cy - wid * 0.1;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = Math.max(0.9, 1.1 * z);
    ctx.beginPath();
    ctx.moveTo(px - 3 * z, py);
    ctx.lineTo(px, py - 2.3 * z);
    ctx.lineTo(px + 3 * z, py);
    ctx.lineTo(px, py + 2.3 * z);
    ctx.closePath();
    ctx.stroke();
  }

  private drawCollisionFreeLabels(
    ctx: CanvasRenderingContext2D,
    snapshot: DispecerSnapshot,
    nowMs: number
  ): void {
    const { width, height } = this.cam;

    // Reserve HUD screen areas so map badges never hide behind panels
    const placed: PlacedBox[] = [
      { x: 0, y: 0, w: 330, h: 175 }, // Top-left budget/time HUD
      { x: Math.max(0, width - 375), y: 0, w: 375, h: 145 }, // Top-right event/buttons
      { x: width * 0.5 - 325, y: Math.max(0, height - 102), w: 650, h: 102 }, // Bottom-center toolbar
      { x: Math.max(0, width - 255), y: Math.max(0, height - 214), w: 255, h: 214 }, // Bottom-right minimap + speed + zoom
    ];

    const placeBox = (
      anchorX: number,
      anchorY: number,
      bw: number,
      bh: number,
      preferredOffsets: readonly (readonly [number, number])[]
    ): { x: number; y: number } => {
      for (const [ox, oy] of preferredOffsets) {
        const bx = Math.max(12, Math.min(width - bw - 12, anchorX - bw * 0.5 + ox));
        const by = Math.max(12, Math.min(height - bh - 12, anchorY - bh + oy));
        const candidate: PlacedBox = { x: bx, y: by, w: bw, h: bh };
        if (placed.every((p) => !boxesOverlap(candidate, p, 8))) {
          placed.push(candidate);
          return { x: bx, y: by };
        }
      }
      // Radial spiral fallback that still respects HUD & placed boxes
      for (let r = 34; r <= 180; r += 26) {
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2 - Math.PI * 0.5;
          const bx = Math.max(
            12,
            Math.min(width - bw - 12, anchorX - bw * 0.5 + Math.cos(ang) * r)
          );
          const by = Math.max(
            12,
            Math.min(height - bh - 12, anchorY - bh * 0.5 + Math.sin(ang) * r)
          );
          const candidate: PlacedBox = { x: bx, y: by, w: bw, h: bh };
          if (placed.every((p) => !boxesOverlap(candidate, p, 6))) {
            placed.push(candidate);
            return { x: bx, y: by };
          }
        }
      }
      const fx = Math.max(12, Math.min(width - bw - 12, anchorX - bw * 0.5));
      const fy = Math.max(12, Math.min(height - bh - 12, anchorY - bh - 36));
      placed.push({ x: fx, y: fy, w: bw, h: bh });
      return { x: fx, y: fy };
    };

    const offsets: readonly (readonly [number, number])[] = [
      [0, -36],
      [0, -64],
      [-64, -34],
      [64, -34],
      [0, 44],
      [88, 10],
      [-88, 10],
      [0, -92],
      [96, -58],
      [-96, -58],
    ];

    // 1. Priority: overflowing built stops first, then normal built stops
    const builtStops = [...snapshot.stops]
      .filter((s) => s.built)
      .sort((a, b) => {
        const ao = a.waiting > a.capacity ? 1 : 0;
        const bo = b.waiting > b.capacity ? 1 : 0;
        return bo - ao;
      });

    for (const stop of builtStops) {
      const p = worldToScreen(stop.x, stop.y, this.cam);
      if (p.x < -80 || p.x > width + 80 || p.y < -60 || p.y > height + 60) continue;

      const isOverflow = stop.waiting > stop.capacity;
      const isHovered = this.hoverHit?.kind === 'stop' && this.hoverHit.id === stop.id;
      ctx.font = isOverflow
        ? '800 10.5px "Inter","Segoe UI",sans-serif'
        : '700 10.5px "Inter","Segoe UI",sans-serif';
      const titleText = isOverflow
        ? `${stop.name}: ${Math.round(stop.waiting)}/${stop.capacity}`
        : stop.name;
      const bw = Math.max(isOverflow ? 160 : 144, Math.ceil(ctx.measureText(titleText).width + 22));
      const bh = isOverflow ? 44 : 34;

      const box = placeBox(p.x, p.y, bw, bh, offsets);
      this.drawStopOccupancyBubble(ctx, stop, p, box, bw, bh, isOverflow, isHovered, nowMs);
    }

    // 2. Main Ostrava district plaques (dark navy-blue tags)
    const districtPlaques = OSTRAVA_DISTRICT_BLOCKS.filter((d) =>
      [
        'blk_privoz',
        'blk_centrum',
        'blk_karolina',
        'blk_dov',
        'blk_poruba',
        'blk_dubina',
      ].includes(d.id)
    );

    ctx.font = '800 11px "Inter","Segoe UI",sans-serif';
    for (const blk of districtPlaques) {
      const p = worldToScreen(blk.x, blk.y, this.cam);
      if (p.x < -100 || p.x > width + 100 || p.y < -60 || p.y > height + 60) continue;

      const bw = Math.ceil(ctx.measureText(blk.name).width + 20);
      const bh = 22;
      const box = placeBox(p.x, p.y, bw, bh, [
        [0, 32],
        [0, -24],
        [58, 22],
        [-58, 22],
        [0, 58],
        [0, -52],
      ]);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      drawRoundedRect(ctx, box.x + 1, box.y + 2, bw, bh, 5);
      ctx.fill();

      ctx.fillStyle = 'rgba(20, 46, 78, 0.94)';
      drawRoundedRect(ctx, box.x, box.y, bw, bh, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 11px "Inter","Segoe UI",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(blk.name, box.x + bw * 0.5, box.y + bh * 0.5 + 0.5);
      ctx.restore();
    }

    // 3. Unbuilt stop compact pills (expand on hover or build_stop tool)
    for (const stop of snapshot.stops) {
      if (stop.built) continue;
      const p = worldToScreen(stop.x, stop.y, this.cam);
      if (p.x < -80 || p.x > width + 80 || p.y < -60 || p.y > height + 60) continue;

      const isHovered = this.hoverHit?.kind === 'stop' && this.hoverHit.id === stop.id;
      const showCost = isHovered || this.activeTool === 'build_stop';
      const label = showCost
        ? `+ ${stop.name} (${Math.round(STOP_BUILD_COST_CZK / 1000)} tis.)`
        : stop.name;

      ctx.font = '700 10.5px "Inter","Segoe UI",sans-serif';
      const bw = Math.ceil(ctx.measureText(label).width + 16);
      const bh = 21;
      const box = placeBox(p.x, p.y, bw, bh, [
        [0, -24],
        [-38, -28],
        [0, 30],
        [48, -22],
        [-48, -22],
      ]);

      ctx.save();
      ctx.fillStyle = showCost ? 'rgba(15, 23, 42, 0.88)' : 'rgba(248, 250, 252, 0.88)';
      drawRoundedRect(ctx, box.x, box.y, bw, bh, 6);
      ctx.fill();
      ctx.strokeStyle = isHovered ? '#fde047' : showCost ? '#38bdf8' : 'rgba(100, 116, 139, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = showCost ? '#f8fafc' : '#334155';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, box.x + bw * 0.5, box.y + bh * 0.5);
      ctx.restore();
    }

    // 4. Unbuilt track cost badges (placed cleanly without overlapping plaques/bubbles)
    const stopMap = new Map(snapshot.stops.map((s) => [s.id, s]));
    for (const seg of snapshot.tracks) {
      if (seg.built) continue;
      const isHovered = this.hoverHit?.kind === 'track' && this.hoverHit.id === seg.id;
      if (!isHovered && this.activeTool !== 'build_track') continue;
      const aStop = stopMap.get(seg.fromStopId);
      const bStop = stopMap.get(seg.toStopId);
      if (!aStop || !bStop) continue;
      const a = worldToScreen(aStop.x, aStop.y, this.cam);
      const b = worldToScreen(bStop.x, bStop.y, this.cam);
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;

      const label = `+ Trať (${Math.round(TRACK_BUILD_COST_CZK / 1000)} tis. Kč)`;
      ctx.font = '700 10.5px "Inter","Segoe UI",sans-serif';
      const bw = Math.ceil(ctx.measureText(label).width + 16);
      const bh = 21;
      const box = placeBox(mx, my, bw, bh, [
        [0, 10],
        [0, -18],
        [45, 0],
        [-45, 0],
        [0, 32],
      ]);

      ctx.save();
      ctx.fillStyle = isHovered ? 'rgba(146, 64, 14, 0.95)' : 'rgba(15, 23, 42, 0.88)';
      drawRoundedRect(ctx, box.x, box.y, bw, bh, 6);
      ctx.fill();
      ctx.strokeStyle = isHovered ? '#fde047' : '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, box.x + bw * 0.5, box.y + bh * 0.5);
      ctx.restore();
    }
  }

  private drawStopOccupancyBubble(
    ctx: CanvasRenderingContext2D,
    stop: DispecerStop,
    anchor: ScreenPoint,
    box: { x: number; y: number },
    bw: number,
    bh: number,
    isOverflow: boolean,
    isHovered: boolean,
    nowMs: number
  ): void {
    const waitingInt = Math.round(stop.waiting);
    const ratio = Math.min(1, stop.waiting / Math.max(1, stop.capacity));

    ctx.save();
    // Leader line from bubble center to stop node
    const cx = box.x + bw * 0.5;
    const cy = box.y + bh * 0.5;
    ctx.strokeStyle = isOverflow ? 'rgba(220, 38, 38, 0.75)' : 'rgba(30, 41, 59, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(anchor.x, anchor.y);
    ctx.stroke();

    // Soft drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    drawRoundedRect(ctx, box.x + 1.5, box.y + 2.5, bw, bh, 8);
    ctx.fill();

    // Crisp light speech bubble
    ctx.fillStyle = isOverflow ? '#fff1f2' : '#f8fafc';
    drawRoundedRect(ctx, box.x, box.y, bw, bh, 8);
    ctx.fill();

    ctx.strokeStyle = isHovered
      ? '#eab308'
      : isOverflow
      ? '#ef4444'
      : 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = isOverflow || isHovered ? 1.8 : 1.1;
    ctx.stroke();

    if (isOverflow) {
      // Warning triangle + bold red [PŘEPLNĚNO!]
      const blink = 0.75 + 0.25 * Math.sin(nowMs * 0.01);
      ctx.fillStyle = `rgba(220, 38, 38, ${blink.toFixed(2)})`;
      ctx.font = '800 10.5px "Inter","Segoe UI",sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${stop.name}: ${waitingInt}/${stop.capacity}`, box.x + 8, box.y + 5);

      ctx.fillStyle = '#dc2626';
      ctx.font = '900 10.5px "Inter","Segoe UI",sans-serif';
      ctx.fillText('⚠ [PŘEPLNĚNO!]', box.x + 8, box.y + 18);

      // Tiny segmented bar along bottom
      this.drawSegmentedBar(ctx, box.x + 8, box.y + 33, bw - 16, 5, 1.0);
    } else {
      // Stop name + passenger silhouette icon + segmented progress bar
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10.5px "Inter","Segoe UI",sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(stop.name, box.x + 8, box.y + 4);

      // Tiny 3-person icon on left of bar
      const iconX = box.x + 10;
      const iconY = box.y + 20;
      ctx.fillStyle = '#334155';
      for (let i = 0; i < 3; i++) {
        const px = iconX + i * 5;
        ctx.beginPath();
        ctx.arc(px, iconY, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px - 1.5, iconY + 2, 3, 4.5);
      }

      // Segmented bar + count
      const barWidth = Math.max(66, bw - 82);
      this.drawSegmentedBar(ctx, box.x + 28, box.y + 20, barWidth, 7, ratio);

      ctx.fillStyle = '#475569';
      ctx.font = '700 9.5px "Inter","Segoe UI",sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${waitingInt}/${stop.capacity}`, box.x + bw - 7, box.y + 18.5);
    }

    if (isHovered && this.activeTool === 'build_stop' && !stop.upgraded) {
      const hint = `+ Přístřešek (${Math.round(STOP_UPGRADE_COST_CZK / 1000)} tis.)`;
      ctx.fillStyle = '#1e3a8a';
      drawRoundedRect(ctx, box.x + 4, box.y - 18, bw - 8, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '700 9.5px "Inter","Segoe UI",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hint, box.x + bw * 0.5, box.y - 10);
    }

    ctx.restore();
  }

  private drawSegmentedBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    ratio: number
  ): void {
    const segments = 8;
    const gap = 1.5;
    const segW = (w - gap * (segments - 1)) / segments;
    const filled = Math.ceil(ratio * segments);

    for (let i = 0; i < segments; i++) {
      let col = '#cbd5e1';
      if (i < filled) {
        if (i < 3) col = '#22c55e';
        else if (i < 5) col = '#eab308';
        else if (i < 7) col = '#f97316';
        else col = '#ef4444';
      }
      ctx.fillStyle = col;
      ctx.fillRect(x + i * (segW + gap), y, segW, h);
    }
  }

  renderMinimap(
    minimapCanvas: HTMLCanvasElement,
    snapshot: DispecerSnapshot,
    nowMs: number
  ): void {
    const mctx = minimapCanvas.getContext('2d');
    if (!mctx) return;

    const cssW = minimapCanvas.clientWidth || 176;
    const cssH = minimapCanvas.clientHeight || 126;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.floor(cssW * dpr);
    const targetH = Math.floor(cssH * dpr);
    if (minimapCanvas.width !== targetW || minimapCanvas.height !== targetH) {
      minimapCanvas.width = targetW;
      minimapCanvas.height = targetH;
    }
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Dark radar backdrop
    mctx.fillStyle = '#0c1c2b';
    mctx.fillRect(0, 0, cssW, cssH);

    // Radar concentric rings & crosshairs
    const rcx = cssW * 0.5;
    const rcy = cssH * 0.5;
    mctx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
    mctx.lineWidth = 1;
    for (const r of [20, 40, 62, 86]) {
      mctx.beginPath();
      mctx.arc(rcx, rcy, r, 0, Math.PI * 2);
      mctx.stroke();
    }
    mctx.beginPath();
    mctx.moveTo(0, rcy);
    mctx.lineTo(cssW, rcy);
    mctx.moveTo(rcx, 0);
    mctx.lineTo(rcx, cssH);
    mctx.stroke();

    const toMini = (wx: number, wy: number): ScreenPoint => ({
      x:
        ((wx - MINIMAP_WORLD_MIN_X) / (MINIMAP_WORLD_MAX_X - MINIMAP_WORLD_MIN_X)) *
        cssW,
      y:
        ((wy - MINIMAP_WORLD_MIN_Y) / (MINIMAP_WORLD_MAX_Y - MINIMAP_WORLD_MIN_Y)) *
        cssH,
    });

    // River on radar
    mctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
    mctx.lineWidth = 4;
    mctx.beginPath();
    OSTRAVICE_RIVER_POINTS.forEach(([x, y], i) => {
      const p = toMini(x, y);
      if (i === 0) mctx.moveTo(p.x, p.y);
      else mctx.lineTo(p.x, p.y);
    });
    mctx.stroke();

    // Tracks
    const stopMap = new Map(snapshot.stops.map((s) => [s.id, s]));
    for (const seg of snapshot.tracks) {
      const a = stopMap.get(seg.fromStopId);
      const b = stopMap.get(seg.toStopId);
      if (!a || !b) continue;
      const pa = toMini(a.x, a.y);
      const pb = toMini(b.x, b.y);
      mctx.strokeStyle = seg.built ? '#22d3ee' : 'rgba(148, 163, 184, 0.25)';
      mctx.lineWidth = seg.built ? 2.1 : 1;
      mctx.beginPath();
      mctx.moveTo(pa.x, pa.y);
      mctx.lineTo(pb.x, pb.y);
      mctx.stroke();
    }

    // Stops
    const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.01);
    for (const stop of snapshot.stops) {
      const p = toMini(stop.x, stop.y);
      const overflow = stop.built && stop.waiting > stop.capacity;
      mctx.fillStyle = overflow
        ? '#ef4444'
        : stop.built
        ? '#5eead4'
        : 'rgba(148, 163, 184, 0.5)';
      mctx.beginPath();
      mctx.arc(p.x, p.y, overflow ? 3.2 + pulse : stop.built ? 2.6 : 1.7, 0, Math.PI * 2);
      mctx.fill();
    }

    // Moving trams
    for (const veh of snapshot.vehicles) {
      const p = toMini(veh.x, veh.y);
      mctx.fillStyle = '#fde047';
      mctx.beginPath();
      mctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      mctx.fill();
    }

    // Viewport footprint indicator
    const cTopLeft = screenToWorld(0, 0, this.cam);
    const cTopRight = screenToWorld(this.cam.width, 0, this.cam);
    const cBotRight = screenToWorld(this.cam.width, this.cam.height, this.cam);
    const cBotLeft = screenToWorld(0, this.cam.height, this.cam);
    const corners = [cTopLeft, cTopRight, cBotRight, cBotLeft].map((c) => toMini(c.wx, c.wy));
    mctx.strokeStyle = 'rgba(248, 250, 252, 0.52)';
    mctx.lineWidth = 1;
    mctx.beginPath();
    mctx.moveTo(corners[0].x, corners[0].y);
    for (let i = 1; i < corners.length; i++) {
      mctx.lineTo(corners[i].x, corners[i].y);
    }
    mctx.closePath();
    mctx.stroke();
  }

  minimapPointToWorld(
    mx: number,
    my: number,
    width: number,
    height: number
  ): { wx: number; wy: number } {
    const u = Math.max(0, Math.min(1, mx / Math.max(1, width)));
    const v = Math.max(0, Math.min(1, my / Math.max(1, height)));
    return {
      wx: MINIMAP_WORLD_MIN_X + u * (MINIMAP_WORLD_MAX_X - MINIMAP_WORLD_MIN_X),
      wy: MINIMAP_WORLD_MIN_Y + v * (MINIMAP_WORLD_MAX_Y - MINIMAP_WORLD_MIN_Y),
    };
  }

  dispose(): void {
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
  }
}
