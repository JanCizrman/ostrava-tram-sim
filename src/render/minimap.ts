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
}

export class TramMinimap {
  private readonly wrapper: HTMLDivElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sizePx = 236;
  private readonly rangeMeters = 320;
  private visible = true;

  constructor(container: HTMLElement) {
    this.wrapper = document.createElement('div');
    this.wrapper.setAttribute('data-role', 'minimap-box');
    this.wrapper.style.cssText = [
      'position:fixed',
      'right:16px',
      'top:16px',
      'z-index:110',
      'padding:8px',
      'border-radius:14px',
      'background:rgba(15,23,42,0.88)',
      'backdrop-filter:blur(8px)',
      'border:1px solid rgba(56,189,248,0.42)',
      'box-shadow:0 12px 30px rgba(0,0,0,0.45)',
      'pointer-events:none',
      'font-family:system-ui,-apple-system,sans-serif',
    ].join(';');

    const header = document.createElement('div');
    header.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;font-size:0.68rem;color:#7dd3fc;font-weight:700;margin-bottom:5px;padding:0 2px;';
    header.innerHTML = '<span>MINIMAPA DPO</span><span style="color:#94a3b8;">320 m • M</span>';

    this.canvas = document.createElement('canvas');
    this.canvas.width = this.sizePx;
    this.canvas.height = this.sizePx;
    this.canvas.style.cssText = 'display:block;border-radius:10px;background:#070d18;';
    this.ctx = this.canvas.getContext('2d')!;

    this.wrapper.appendChild(header);
    this.wrapper.appendChild(this.canvas);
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
    const S = this.sizePx;
    const half = S * 0.5;
    const { playerX, playerZ, playerHeading, network } = input;

    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = '#070d18';
    ctx.fillRect(0, 0, S, S);

    // Subtle range rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (const r of [half * 0.45, half * 0.85]) {
      ctx.beginPath();
      ctx.arc(half, half, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    const proj = (wx: number, wz: number) =>
      worldToMinimapPixel(wx, wz, playerX, playerZ, playerHeading, this.rangeMeters, S, true);

    // 1. Track edges within range
    const rMax = this.rangeMeters + 90;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const edges: readonly TrackEdge[] = network.getEdges();
    for (const edge of edges) {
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

    // 2. Switches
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
      ctx.arc(m.px, m.py, 4.0, 0, Math.PI * 2);
      ctx.fill();

      // Active branch tick
      const tip: Vec2 = {
        x: sw.x + branch.outTangent.x * 16,
        z: sw.z + branch.outTangent.z * 16,
      };
      const tm = proj(tip.x, tip.z);
      ctx.strokeStyle = isLocked ? '#fca5a5' : '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.px, m.py);
      ctx.lineTo(tm.px, tm.py);
      ctx.stroke();
    }

    // 3. Traffic signal intersections
    for (const ix of input.intersections) {
      if (Math.hypot(ix.x - playerX, ix.z - playerZ) > this.rangeMeters) continue;
      const m = proj(ix.x, ix.z);
      if (!m.inBounds) continue;
      ctx.fillStyle = ix.tramAspect === 'stop' ? '#f87171' : '#4ade80';
      ctx.fillRect(m.px - 2.5, m.py - 2.5, 5, 5);
    }

    // 4. Nearby stops
    const seenStops = new Set<string>();
    ctx.font = '600 9px system-ui, sans-serif';
    for (const stop of input.stops) {
      const d = Math.hypot(stop.x - playerX, stop.z - playerZ);
      if (d > this.rangeMeters || seenStops.has(stop.name)) continue;
      seenStops.add(stop.name);
      const m = proj(stop.x, stop.z);
      if (!m.inBounds) continue;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(m.px, m.py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (d < 220) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
        ctx.fillText(stop.name.slice(0, 14), m.px + 5, m.py + 3);
      }
    }

    // 5. AI DPO trams
    for (const ai of input.aiTrams) {
      if (Math.hypot(ai.pose.joint.x - playerX, ai.pose.joint.z - playerZ) > this.rangeMeters) {
        continue;
      }
      const m = proj(ai.pose.joint.x, ai.pose.joint.z);
      if (!m.inBounds) continue;
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(m.px, m.py, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ai.lineNumber, m.px, m.py + 2.8);
      ctx.textAlign = 'left';
    }

    // 6. Player tram arrow at center pointing up
    ctx.save();
    ctx.translate(half, half);
    ctx.fillStyle = '#22d3ee';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  dispose(): void {
    this.wrapper.remove();
  }
}
