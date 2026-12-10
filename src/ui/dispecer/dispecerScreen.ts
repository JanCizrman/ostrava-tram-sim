import {
  DispecerEngine,
  type ActionResult,
  type DispecerSnapshot,
  type GameSpeed,
} from '../../core/index.ts';
import {
  IsometricOstravaMapRenderer,
  type DispecerMapHit,
  type DispecerMapTool,
} from '../../render/dispecer/isometricMapRenderer.ts';
import { DispecerShopModal, formatCzk, type ShopModalTab } from './dispecerShopModal.ts';

export interface DispecerScreenCallbacks {
  readonly onOpenMenu: () => void;
  readonly onSwitchTo3D: () => void;
}

export class DispecerScreen {
  private readonly root: HTMLDivElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: IsometricOstravaMapRenderer;
  private readonly engine = new DispecerEngine();
  private readonly shopModal: DispecerShopModal;
  private readonly callbacks: DispecerScreenCallbacks;

  private readonly budgetEl: HTMLElement;
  private readonly reputationEl: HTMLElement;
  private readonly timeEl: HTMLElement;
  private readonly rushEl: HTMLElement;
  private readonly eventBannerEl: HTMLElement;
  private readonly toastEl: HTMLElement;
  private readonly statsModalEl: HTMLElement;
  private readonly gameOverEl: HTMLElement;

  private readonly toolButtons = new Map<DispecerMapTool, HTMLButtonElement>();
  private readonly speedButtons = new Map<GameSpeed, HTMLButtonElement>();

  private activeTool: DispecerMapTool = 'inspect';
  private toastUntilMs = 0;
  private visible = false;
  private statsOpen = false;

  constructor(container: HTMLElement, callbacks: DispecerScreenCallbacks) {
    this.callbacks = callbacks;

    this.root = document.createElement('div');
    this.root.dataset.role = 'dispecer-screen';
    this.root.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:210',
      'display:none',
      'background:#0b1322',
      'font-family:"Inter","Segoe UI",system-ui,sans-serif',
      'color:#f8fafc',
      'user-select:none',
    ].join(';');

    this.root.innerHTML = `
      <canvas data-role="dispecer-canvas" style="width:100%;height:100%;display:block;"></canvas>

      <!-- Top-left status pill -->
      <div style="position:fixed;top:14px;left:16px;display:flex;flex-direction:column;gap:6px;pointer-events:none;z-index:220;">
        <div style="display:flex;align-items:center;gap:14px;padding:9px 15px;border-radius:12px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.32);backdrop-filter:blur(10px);box-shadow:0 10px 28px rgba(0,0,0,0.45);pointer-events:auto;flex-wrap:wrap;">
          <div>
            <div style="font-size:0.64rem;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;font-weight:700;">Rozpočet DPO</div>
            <div data-role="disp-budget" style="font-size:1rem;font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;">10 000 000 Kč</div>
          </div>
          <div style="width:1px;height:26px;background:rgba(148,163,184,0.22);"></div>
          <div>
            <div style="font-size:0.64rem;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;font-weight:700;">Reputace</div>
            <div data-role="disp-reputation" style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">4.5 / 5.0 ★</div>
          </div>
          <div style="width:1px;height:26px;background:rgba(148,163,184,0.22);"></div>
          <div>
            <div style="font-size:0.64rem;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;font-weight:700;">Čas směny</div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span data-role="disp-time" style="font-size:1rem;font-weight:800;color:#f8fafc;font-variant-numeric:tabular-nums;">Den 1 • 05:00</span>
              <span data-role="disp-rush" style="font-size:0.68rem;font-weight:800;padding:2px 7px;border-radius:999px;background:rgba(30,41,59,0.85);color:#94a3b8;">Běžný provoz</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top-right event banner + mode switches -->
      <div style="position:fixed;top:14px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;z-index:220;max-width:min(420px,44vw);">
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" data-role="disp-to-3d" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(45,212,191,0.5);background:rgba(15,23,42,0.88);color:#5eead4;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);">3D Simulátor</button>
          <button type="button" data-role="disp-menu" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.88);color:#e2e8f0;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);">Menu [Esc]</button>
        </div>
        <div data-role="disp-event-banner" style="display:none;padding:10px 14px;border-radius:11px;background:rgba(124,45,18,0.88);border:1px solid rgba(251,146,60,0.7);backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,0.45);font-size:0.78rem;"></div>
      </div>

      <!-- Toast message -->
      <div data-role="disp-toast" style="position:fixed;bottom:76px;left:50%;transform:translateX(-50%);display:none;padding:8px 16px;border-radius:9px;background:rgba(15,23,42,0.94);border:1px solid rgba(45,212,191,0.65);color:#f8fafc;font-size:0.8rem;font-weight:700;z-index:235;box-shadow:0 8px 24px rgba(0,0,0,0.5);"></div>

      <!-- Bottom-center action toolbar -->
      <div style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:8px 11px;border-radius:12px;background:rgba(15,23,42,0.9);border:1px solid rgba(148,163,184,0.28);backdrop-filter:blur(10px);z-index:220;box-shadow:0 12px 32px rgba(0,0,0,0.5);flex-wrap:wrap;max-width:calc(100vw - 260px);justify-content:center;">
        <button type="button" data-tool-btn="build_track">Stavět koleje</button>
        <button type="button" data-tool-btn="build_stop">Zastávka</button>
        <button type="button" data-action-btn="shop">Vozovna &amp; Obchod</button>
        <button type="button" data-action-btn="lines">Linky</button>
        <button type="button" data-action-btn="stats">Statistiky</button>
      </div>

      <!-- Bottom-right speed controls -->
      <div style="position:fixed;bottom:14px;right:16px;display:flex;align-items:center;gap:4px;padding:7px 9px;border-radius:11px;background:rgba(15,23,42,0.9);border:1px solid rgba(148,163,184,0.28);backdrop-filter:blur(10px);z-index:220;">
        <button type="button" data-speed-btn="0">Pauza</button>
        <button type="button" data-speed-btn="1">1x</button>
        <button type="button" data-speed-btn="2">2x</button>
        <button type="button" data-speed-btn="5">5x</button>
      </div>

      <!-- Stats popover -->
      <div data-role="disp-stats-modal" style="position:fixed;inset:0;z-index:255;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);backdrop-filter:blur(8px);padding:16px;"></div>

      <!-- Game Over modal -->
      <div data-role="disp-gameover" style="position:fixed;inset:0;z-index:270;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.86);backdrop-filter:blur(10px);padding:16px;"></div>
    `;

    container.appendChild(this.root);

    this.canvas = this.root.querySelector<HTMLCanvasElement>('[data-role="dispecer-canvas"]')!;
    this.budgetEl = this.root.querySelector('[data-role="disp-budget"]')!;
    this.reputationEl = this.root.querySelector('[data-role="disp-reputation"]')!;
    this.timeEl = this.root.querySelector('[data-role="disp-time"]')!;
    this.rushEl = this.root.querySelector('[data-role="disp-rush"]')!;
    this.eventBannerEl = this.root.querySelector('[data-role="disp-event-banner"]')!;
    this.toastEl = this.root.querySelector('[data-role="disp-toast"]')!;
    this.statsModalEl = this.root.querySelector('[data-role="disp-stats-modal"]')!;
    this.gameOverEl = this.root.querySelector('[data-role="disp-gameover"]')!;

    this.renderer = new IsometricOstravaMapRenderer(this.canvas, (hit) => this.handleMapHit(hit));

    this.shopModal = new DispecerShopModal(this.root, {
      onBuyTram: (modelId, lineId) => this.engine.buyTram(modelId, lineId),
      onUpgradeDepot: () => this.engine.upgradeDepot(),
      onBuildTrack: (segId) => this.engine.buildTrack(segId),
      onBuildStop: (stopId) => this.engine.buildStop(stopId),
      onUpgradeStop: (stopId) => this.engine.upgradeStop(stopId),
      onCreateLine: (num, name, color, stopIds) => this.engine.createLine(num, name, color, stopIds),
      onUpdateLineStops: (lineId, stopIds) => this.engine.updateLineStops(lineId, stopIds),
      onAssignVehicle: (vehId, lineId) => this.engine.assignVehicleToLine(vehId, lineId),
      onDispatchReinforcement: (lineId) => this.engine.dispatchReinforcement(lineId),
      onNotify: (res) => this.showToast(res),
      onClose: () => this.shopModal.close(),
    });

    this.wireControls();
  }

  private wireControls(): void {
    const trackBtn = this.root.querySelector<HTMLButtonElement>('[data-tool-btn="build_track"]')!;
    const stopBtn = this.root.querySelector<HTMLButtonElement>('[data-tool-btn="build_stop"]')!;
    this.toolButtons.set('build_track', trackBtn);
    this.toolButtons.set('build_stop', stopBtn);

    trackBtn.addEventListener('click', () => {
      this.setTool(this.activeTool === 'build_track' ? 'inspect' : 'build_track');
    });
    stopBtn.addEventListener('click', () => {
      this.setTool(this.activeTool === 'build_stop' ? 'inspect' : 'build_stop');
    });

    this.root
      .querySelector<HTMLButtonElement>('[data-action-btn="shop"]')!
      .addEventListener('click', () => this.openShop('trams'));
    this.root
      .querySelector<HTMLButtonElement>('[data-action-btn="lines"]')!
      .addEventListener('click', () => this.openShop('lines'));
    this.root
      .querySelector<HTMLButtonElement>('[data-action-btn="stats"]')!
      .addEventListener('click', () => this.toggleStats(true));

    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-menu"]')!
      .addEventListener('click', () => this.callbacks.onOpenMenu());
    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-to-3d"]')!
      .addEventListener('click', () => this.callbacks.onSwitchTo3D());

    const speeds: GameSpeed[] = [0, 1, 2, 5];
    for (const s of speeds) {
      const btn = this.root.querySelector<HTMLButtonElement>(`[data-speed-btn="${s}"]`)!;
      this.speedButtons.set(s, btn);
      btn.addEventListener('click', () => {
        this.engine.setSpeed(s);
        this.refreshButtonStyles();
      });
    }

    this.styleActionButtons();
    this.setTool('inspect');
    this.refreshButtonStyles();
  }

  private styleActionButtons(): void {
    const base =
      'padding:7px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;cursor:pointer;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.82);color:#e2e8f0;';
    this.root.querySelectorAll<HTMLButtonElement>('[data-action-btn]').forEach((b) => {
      b.style.cssText = base;
    });
  }

  private setTool(tool: DispecerMapTool): void {
    this.activeTool = tool;
    this.renderer.setTool(tool);
    this.refreshButtonStyles();
  }

  private refreshButtonStyles(): void {
    const snap = this.engine.getSnapshot();
    for (const [tool, btn] of this.toolButtons.entries()) {
      const active = tool === this.activeTool;
      btn.style.cssText = [
        'padding:7px 12px',
        'border-radius:8px',
        'font-size:0.78rem',
        'font-weight:700',
        'cursor:pointer',
        active
          ? 'border:1px solid rgba(250,204,21,0.85);background:rgba(202,138,4,0.45);color:#fef08a'
          : 'border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.82);color:#e2e8f0',
      ].join(';');
    }

    for (const [speed, btn] of this.speedButtons.entries()) {
      const active = snap.speed === speed;
      btn.style.cssText = [
        'padding:6px 10px',
        'border-radius:7px',
        'font-size:0.76rem',
        'font-weight:800',
        'cursor:pointer',
        active
          ? 'border:1px solid rgba(45,212,191,0.85);background:rgba(13,148,136,0.55);color:#ffffff'
          : 'border:1px solid rgba(148,163,184,0.22);background:rgba(30,41,59,0.75);color:#cbd5e1',
      ].join(';');
    }
  }

  private handleMapHit(hit: DispecerMapHit): void {
    const snap = this.engine.getSnapshot();
    if (hit.kind === 'track') {
      const seg = snap.tracks.find((t) => t.id === hit.id);
      if (seg && !seg.built) {
        const res = this.engine.buildTrack(seg.id);
        this.showToast(res);
      }
      return;
    }

    if (hit.kind === 'stop') {
      const stop = snap.stops.find((s) => s.id === hit.id);
      if (!stop) return;
      if (!stop.built) {
        this.showToast(this.engine.buildStop(stop.id));
      } else if (this.activeTool === 'build_stop' && !stop.upgraded) {
        this.showToast(this.engine.upgradeStop(stop.id));
      } else {
        this.openShop('stops');
      }
    }
  }

  private showToast(res: ActionResult): void {
    this.toastEl.textContent = res.message;
    this.toastEl.style.borderColor = res.ok
      ? 'rgba(45,212,191,0.7)'
      : 'rgba(248,113,113,0.75)';
    this.toastEl.style.color = res.ok ? '#f8fafc' : '#fecaca';
    this.toastEl.style.display = 'block';
    this.toastUntilMs = performance.now() + 2800;
  }

  openShop(tab: ShopModalTab): void {
    this.shopModal.open(tab, this.engine.getSnapshot());
  }

  isShopOpen(): boolean {
    return this.shopModal.isVisible();
  }

  closeModalsOnEscape(): boolean {
    if (this.shopModal.isVisible()) {
      this.shopModal.close();
      return true;
    }
    if (this.statsOpen) {
      this.toggleStats(false);
      return true;
    }
    return false;
  }

  private toggleStats(open: boolean): void {
    this.statsOpen = open;
    if (!open) {
      this.statsModalEl.style.display = 'none';
      return;
    }
    const snap = this.engine.getSnapshot();
    const netToday = snap.stats.todayRevenueCzk - snap.stats.todayExpensesCzk;
    this.statsModalEl.innerHTML = `
      <div style="width:min(520px,94vw);padding:18px 20px;border-radius:14px;background:#0f172a;border:1px solid rgba(56,189,248,0.4);box-shadow:0 20px 50px rgba(0,0,0,0.65);">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <h3 style="margin:0;font-size:1rem;font-weight:800;">Statistiky provozu DPO • Den ${snap.day}</h3>
          <button type="button" data-role="stats-close" style="padding:5px 10px;border-radius:7px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.85);color:#f8fafc;cursor:pointer;">Zavřít</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:0.82rem;">
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní jízdné:<br/><b style="color:#4ade80;">${formatCzk(snap.stats.todayRevenueCzk)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní výdaje:<br/><b style="color:#f87171;">${formatCzk(snap.stats.todayExpensesCzk)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Dnešní bilance:<br/><b style="color:${netToday >= 0 ? '#4ade80' : '#f87171'};">${formatCzk(netToday)}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Přepravení cestující:<br/><b style="color:#38bdf8;">${snap.stats.totalPassengersCarried}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Postavené zastávky:<br/><b>${snap.stops.filter((s) => s.built).length} / ${snap.stops.length}</b></div>
          <div style="padding:10px;border-radius:8px;background:rgba(2,6,23,0.55);">Vozový park:<br/><b>${snap.vehicles.length} / ${snap.depot.capacity} vozů</b></div>
        </div>
      </div>
    `;
    this.statsModalEl.style.display = 'flex';
    this.statsModalEl
      .querySelector('[data-role="stats-close"]')
      ?.addEventListener('click', () => this.toggleStats(false));
  }

  setVisible(open: boolean): void {
    this.visible = open;
    this.root.style.display = open ? 'block' : 'none';
    if (open) {
      this.resize();
      this.refreshButtonStyles();
    }
  }

  isVisible(): boolean {
    return this.visible;
  }

  resize(): void {
    if (!this.visible) return;
    const rect = this.root.getBoundingClientRect();
    this.renderer.resize(rect.width || window.innerWidth, rect.height || window.innerHeight);
  }

  stepAndRender(dtRealSec: number, nowMs: number, pausedByMenu: boolean): void {
    if (!this.visible) return;
    const snap = pausedByMenu
      ? this.engine.getSnapshot()
      : this.engine.step(dtRealSec);

    if (nowMs > this.toastUntilMs) {
      this.toastEl.style.display = 'none';
    }

    this.budgetEl.textContent = formatCzk(snap.budgetCzk);
    this.budgetEl.style.color = snap.budgetCzk >= 1_000_000 ? '#4ade80' : '#facc15';
    this.reputationEl.textContent = `${snap.reputation.toFixed(1)} / 5.0 ★`;
    this.reputationEl.style.color =
      snap.reputation >= 3.5 ? '#4ade80' : snap.reputation >= 2.0 ? '#facc15' : '#f87171';
    this.timeEl.textContent = `Den ${snap.day} • ${snap.formattedTime}`;

    if (snap.rushHour === 'morning') {
      this.rushEl.textContent = 'Ranní špička (06:00–08:30)';
      this.rushEl.style.background = 'rgba(234,88,12,0.35)';
      this.rushEl.style.color = '#fed7aa';
    } else if (snap.rushHour === 'afternoon') {
      this.rushEl.textContent = 'Odpolední špička (15:30–18:00)';
      this.rushEl.style.background = 'rgba(234,88,12,0.35)';
      this.rushEl.style.color = '#fed7aa';
    } else {
      this.rushEl.textContent = 'Běžný provoz';
      this.rushEl.style.background = 'rgba(30,41,59,0.85)';
      this.rushEl.style.color = '#94a3b8';
    }

    if (snap.activeEvent) {
      const stopName =
        snap.stops.find((s) => s.id === snap.activeEvent!.targetStopId)?.name ??
        snap.activeEvent.targetStopId;
      const isWarning = snap.activeEvent.phase === 'warning';
      this.eventBannerEl.style.display = 'block';
      this.eventBannerEl.style.background = isWarning
        ? 'rgba(113,63,18,0.9)'
        : 'rgba(124,45,18,0.92)';
      this.eventBannerEl.innerHTML = `
        <div style="font-weight:800;color:${isWarning ? '#fde68a' : '#fed7aa'};">${isWarning ? 'BLÍŽÍCÍ SE AKCE' : 'AKTIVNÍ EVENT'} • ${snap.activeEvent.title}</div>
        <div style="color:#f8fafc;margin-top:2px;">${stopName} (${snap.activeEvent.bonusLabel}) • Zbývá ${Math.ceil(snap.activeEvent.remainingMin)} min</div>
      `;
    } else {
      this.eventBannerEl.style.display = 'none';
    }

    if (snap.gameOver) {
      this.renderGameOver(snap);
    } else {
      this.gameOverEl.style.display = 'none';
    }

    this.shopModal.updateSnapshot(snap);
    this.renderer.render(snap, nowMs);
  }

  private renderGameOver(snap: DispecerSnapshot): void {
    if (this.gameOverEl.style.display === 'flex') return;
    this.gameOverEl.innerHTML = `
      <div style="width:min(460px,92vw);padding:22px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.6);text-align:center;">
        <h2 style="margin:0 0 8px;color:#f87171;">KONEC SMĚNY DISPEČERA</h2>
        <p style="margin:0 0 14px;font-size:0.84rem;color:#cbd5e1;">${snap.gameOverReason ?? 'Reputace klesla pod limit.'}</p>
        <div style="font-size:0.8rem;color:#94a3b8;margin-bottom:16px;">
          Přepraveno celkem: <b style="color:#f8fafc;">${snap.stats.totalPassengersCarried} cestujících</b> • Den ${snap.day}
        </div>
        <button type="button" data-role="disp-restart" style="padding:9px 18px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:800;cursor:pointer;">Začít novou hru</button>
      </div>
    `;
    this.gameOverEl.style.display = 'flex';
    this.gameOverEl
      .querySelector('[data-role="disp-restart"]')
      ?.addEventListener('click', () => {
        this.engine.reset();
        this.gameOverEl.style.display = 'none';
        this.refreshButtonStyles();
      });
  }

  getSnapshot(): DispecerSnapshot {
    return this.engine.getSnapshot();
  }

  dispose(): void {
    this.shopModal.dispose();
    this.renderer.dispose();
    this.root.remove();
  }
}
