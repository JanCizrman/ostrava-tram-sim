import {
  worldToMinimapPixel,
  type AiTramState,
  type ControlledIntersection,
  type StopPoint,
  type TrackEdge,
  type TrackNetwork,
  type Vec2,
} from '../core/index.ts';

export interface MinimapRenderInput {
  readonly playerX: number;
  readonly playerZ: number;
  readonly playerHeading: number;
  readonly network: TrackNetwork;
  readonly stops: readonly StopPoint[];
  readonly intersections: readonly ControlledIntersection[];
  readonly aiTrams: readonly AiTramState[];
  readonly lockedSwitchId: string | null;
  readonly routeEdgeIds?: ReadonlySet<number>;
}

const MINIMAP_STYLE_ID = 'tsw-minimap-styles';

function ensureMinimapStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(MINIMAP_STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = MINIMAP_STYLE_ID;
  style.textContent = `
    .tsw-radar-wrap {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 110;
      width: clamp(176px, 14.5vw, 218px);
      height: clamp(176px, 14.5vw, 218px);
      border-radius: 50%;
      background: radial-gradient(circle at 50% 42%, rgba(12, 23, 36, 0.88), rgba(6, 12, 22, 0.94));
      backdrop-filter: blur(10px);
      border: 2px solid rgba(45, 212, 191, 0.45);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 0 24px rgba(45, 212, 191, 0.08);
      pointer-events: none;
      overflow: hidden;
      font-family: system-ui, -apple-system, sans-serif;
      transform-origin: bottom right;
    }
    .tsw-radar-canvas {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 50%;
    }
    .tsw-radar-badge {
      position: absolute;
      top: 7px;
      left: 50%;
      transform: translateX(-50%);
      padding: 1px 8px;
      border-radius: 999px;
      background: rgba(6, 13, 24, 0.82);
      border: 1px solid rgba(45, 212, 191, 0.28);
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.09em;
      color: #5eead4;
      white-space: nowrap;
      text-transform: uppercase;
    }
    @media (max-height: 800px) {
      .tsw-radar-wrap {
        transform: scale(0.86);
      }
    }
  `;
  document.head.appendChild(style);
}

export class TramMinimap {
  private readonly wrapper: HTMLDivElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly cssSizePx = 212;
  private readonly rangeMeters = 185;
  private visible = true;

  constructor(container: HTMLElement) {
    ensureMinimapStyles();

    this.wrapper = document.createElement('div');
    this.wrapper.setAttribute('data-role', 'minimap-box');
    this.wrapper.className = 'tsw-radar-wrap';

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'tsw-radar-canvas';
    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    this.canvas.width = Math.round(this.cssSizePx * dpr);
    this.canvas.height = Math.round(this.cssSizePx * dpr);
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const badge = document.createElement('div');
    badge.className = 'tsw-radar-badge';
    badge.textContent = 'DPO OSTRAVA';

    this.wrapper.appendChild(this.canvas);
    this.wrapper.appendChild(badge);
    container.appendChild(this.wrapper);
  }

  isVisible(): boolean {
    return this.visible;
  }

  toggle(): boolean {
    this.visible = !this.visible;
    this.wrapper.style.display = this.visible ? 'block' : 'none';
    return this.visible;
  }

  setVisible(show: boolean): void {
    this.visible = show;
    this.wrapper.style.display = show ? 'block' : 'none';
  }

  update(input: MinimapRenderInput): void {
    if (!this.visible) return;
    const ctx = this.ctx;
    const S = this.cssSizePx;
    const half = S * 0.5;
    const { playerX, playerZ, playerHeading, network, routeEdgeIds } = input;

    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 1, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#07101c';
    ctx.fillRect(0, 0, S, S);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(half, 6);
    ctx.lineTo(half, S - 6);
    ctx.moveTo(6, half);
    ctx.lineTo(S - 6, half);
    ctx.stroke();

    const pxPerMeter = half / this.rangeMeters;
    const r75 = 75 * pxPerMeter;
    const r150 = 150 * pxPerMeter;
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
    ctx.lineWidth = 1;
    for (const r of [r75, r150]) {
      ctx.beginPath();
      ctx.arc(half, half, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
    ctx.font = '600 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('150 m', half, half - r150 + 11);
    ctx.textAlign = 'left';

    const proj = (wx: number, wz: number) =>
      worldToMinimapPixel(wx, wz, playerX, playerZ, playerHeading, this.rangeMeters, S, true);

    const drawEdges = (filterActive: boolean): void => {
      const rMax = this.rangeMeters + 90;
      ctx.beginPath();
      const edges: readonly TrackEdge[] = network.getEdges();
      for (const edge of edges) {
        const isRoute = routeEdgeIds ? routeEdgeIds.has(edge.id) : false;
        if (filterActive !== isRoute) {
          continue;
        }
        const p0 = edge.points[0];
        const pLast = edge.points[edge.points.length - 1];
        const midX = (p0.x + pLast.x) * 0.5;
        const midZ = (p0.z + pLast.z) * 0.5;
        if (
          Math.abs(midX - playerX) > rMax + edge.length * 0.5 ||
          Math.abs(midZ - playerZ) > rMax + edge.length * 0.5
        ) {
          continue;
        }
        for (let i = 0; i < edge.points.length; i += 2) {
          const pt = edge.points[i];
          const m = proj(pt.x, pt.z);
          if (i === 0) ctx.moveTo(m.px, m.py);
          else ctx.lineTo(m.px, m.py);
        }
        const last = proj(pLast.x, pLast.z);
        ctx.lineTo(last.px, last.py);
      }
      ctx.stroke();
    };

    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 1.8;
    drawEdges(false);

    if (routeEdgeIds && routeEdgeIds.size > 0) {
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 3.0;
      drawEdges(true);
    }

    for (const sw of network.getSwitches()) {
      if (Math.hypot(sw.x - playerX, sw.z - playerZ) > this.rangeMeters) continue;
      const m = proj(sw.x, sw.z);
      if (!m.inBounds) continue;
      const branch = sw.branches[sw.activeBranchIndex] ?? sw.branches[0];
      const isLocked = sw.id === input.lockedSwitchId;

      ctx.fillStyle = isLocked
        ? '#ef4444'
        : branch.direction === 'straight'
          ? '#38bdf8'
          : '#f59e0b';
      ctx.beginPath();
      ctx.arc(m.px, m.py, 3.2, 0, Math.PI * 2);
      ctx.fill();

      const tip: Vec2 = {
        x: sw.x + branch.outTangent.x * 13,
        z: sw.z + branch.outTangent.z * 13,
      };
      const tm = proj(tip.x, tip.z);
      ctx.strokeStyle = isLocked ? '#fca5a5' : '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.px, m.py);
      ctx.lineTo(tm.px, tm.py);
      ctx.stroke();
    }

    for (const ix of input.intersections) {
      if (Math.hypot(ix.x - playerX, ix.z - playerZ) > this.rangeMeters) continue;
      const m = proj(ix.x, ix.z);
      if (!m.inBounds) continue;
      ctx.fillStyle = ix.tramAspect === 'stop' ? '#f87171' : '#4ade80';
      ctx.fillRect(m.px - 2, m.py - 2, 4, 4);
    }

    const seenStops = new Set<string>();
    ctx.font = '600 9.5px system-ui, sans-serif';
    for (const stop of input.stops) {
      const d = Math.hypot(stop.x - playerX, stop.z - playerZ);
      if (d > this.rangeMeters - 10 || seenStops.has(stop.name)) continue;
      seenStops.add(stop.name);
      const m = proj(stop.x, stop.z);
      if (Math.hypot(m.px - half, m.py - half) > half - 14) continue;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(m.px, m.py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (d < 165) {
        ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
        ctx.fillText(stop.name.slice(0, 14), m.px + 5, m.py + 3);
      }
    }

    for (const ai of input.aiTrams) {
      if (Math.hypot(ai.pose.joint.x - playerX, ai.pose.joint.z - playerZ) > this.rangeMeters - 8) {
        continue;
      }
      const m = proj(ai.pose.joint.x, ai.pose.joint.z);
      if (Math.hypot(m.px - half, m.py - half) > half - 8) continue;
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(m.px, m.py, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ai.lineNumber, m.px, m.py + 2.6);
      ctx.textAlign = 'left';
    }

    ctx.save();
    ctx.translate(half, half);
    ctx.fillStyle = '#2dd4bf';
    ctx.strokeStyle = '#042f2e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  dispose(): void {
    this.wrapper.remove();
  }
}
