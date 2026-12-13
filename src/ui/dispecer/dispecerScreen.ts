import {
  DispecerEngine,
  TRAM_CATALOG,
  getTramDriveProfile,
  type ActionResult,
  type DispecerSavedState,
  type DispecerSnapshot,
  type DispecerVehicle,
  type GameSpeed,
  type TramModelId,
} from '../../core/index.ts';
import {
  IsometricOstravaMapRenderer,
  type DispecerMapHit,
  type DispecerMapTool,
} from '../../render/dispecer/isometricMapRenderer.ts';
import { DispecerShopModal, formatCzk, type ShopModalTab } from './dispecerShopModal.ts';

export interface DispecerTakeoverRequest {
  readonly vehicleId: string;
  readonly vehicleName: string;
  readonly modelId: TramModelId;
  readonly lineId: string | null;
  readonly lineNumber: string;
  readonly lineName: string;
  readonly lineStopIds: readonly string[];
  readonly direction: 1 | -1;
  readonly passengersOnBoard: number;
}

export interface DispecerScreenCallbacks {
  readonly onOpenMenu: () => void;
  readonly onSwitchTo3D: () => void;
  readonly onTakeoverVehicle: (payload: DispecerTakeoverRequest) => void;
  readonly onProgressChanged: () => void;
  readonly onResetProgress: () => void;
}

export class DispecerScreen {
  private readonly root: HTMLDivElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly minimapCanvas: HTMLCanvasElement;
  private readonly renderer: IsometricOstravaMapRenderer;
  private readonly engine = new DispecerEngine();
  private readonly shopModal: DispecerShopModal;
  private readonly callbacks: DispecerScreenCallbacks;
  private minimapDragging = false;

  private readonly budgetEl: HTMLElement;
  private readonly reputationEl: HTMLElement;
  private readonly timeEl: HTMLElement;
  private readonly rushEl: HTMLElement;
  private readonly eventBannerEl: HTMLElement;
  private readonly toastEl: HTMLElement;
  private readonly statsModalEl: HTMLElement;
  private readonly gameOverEl: HTMLElement;
  private readonly vehicleCardEl: HTMLElement;
  private readonly resetConfirmEl: HTMLElement;

  private readonly toolButtons = new Map<DispecerMapTool, HTMLButtonElement>();
  private readonly speedButtons = new Map<GameSpeed, HTMLButtonElement>();

  private activeTool: DispecerMapTool = 'inspect';
  private toastUntilMs = 0;
  private visible = false;
  private statsOpen = false;
  private resetConfirmOpen = false;
  private selectedVehicleId: string | null = null;

  constructor(container: HTMLElement, callbacks: DispecerScreenCallbacks) {
    this.callbacks = callbacks;

    this.root = document.createElement('div');
    this.root.dataset.role = 'dispecer-screen';
    this.root.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:210',
      'display:none',
      'background:#85b066',
      'font-family:"Inter","Segoe UI",system-ui,sans-serif',
      'color:#f8fafc',
      'user-select:none',
    ].join(';');

    this.root.innerHTML = `
      <canvas data-role="dispecer-canvas" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>

      <!-- Top-left status card (Style 1B dark navy translucent panel) -->
      <div style="position:fixed;top:14px;left:16px;display:flex;flex-direction:column;gap:0;pointer-events:none;z-index:220;min-width:255px;">
        <div style="padding:10px 14px;border-radius:12px;background:rgba(17,33,54,0.9);border:1px solid rgba(125,211,252,0.34);backdrop-filter:blur(10px);box-shadow:0 12px 30px rgba(15,23,42,0.38);pointer-events:auto;">
          <div style="display:flex;align-items:center;gap:9px;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid rgba(148,163,184,0.22);">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16"/><path d="M8 18l-2 3"/><path d="M16 18l2 3"/><circle cx="8" cy="14.5" r="1"/><circle cx="16" cy="14.5" r="1"/></svg>
            <div>
              <div style="font-size:0.78rem;font-weight:800;letter-spacing:0.03em;color:#f8fafc;">DPO OSTRAVA • REŽIM DISPEČER</div>
              <div style="font-size:0.62rem;letter-spacing:0.07em;color:#94a3b8;font-weight:700;">CZECH REPUBLIC</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;font-size:0.79rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
              <span style="color:#cbd5e1;font-weight:700;">ROZPOČET:</span>
              <span data-role="disp-budget" style="font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;">10 000 000 Kč</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
              <span style="color:#cbd5e1;font-weight:700;">Reputace:</span>
              <span data-role="disp-reputation" style="font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">4.5 / 5.0 ★</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;">
              <span style="color:#cbd5e1;font-weight:700;">Čas:</span>
              <span data-role="disp-time" style="font-weight:800;color:#f8fafc;font-variant-numeric:tabular-nums;">Den 1 • 05:00</span>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <span data-role="disp-rush" style="font-size:0.68rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(30,41,59,0.85);color:#94a3b8;">Běžný provoz</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top-right mode buttons & event banner -->
      <div style="position:fixed;top:14px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:8px;z-index:220;max-width:min(360px,42vw);pointer-events:auto;">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
          <button type="button" data-role="disp-to-3d" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(45,212,191,0.55);background:rgba(17,33,54,0.9);color:#5eead4;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">3D Simulátor</button>
          <button type="button" data-role="disp-reset-progress" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(248,113,113,0.48);background:rgba(69,10,10,0.75);color:#fecaca;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">Nová hra</button>
          <button type="button" data-role="disp-menu" style="padding:7px 12px;border-radius:9px;border:1px solid rgba(148,163,184,0.4);background:rgba(17,33,54,0.9);color:#e2e8f0;font-size:0.78rem;font-weight:700;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(15,23,42,0.28);">Menu [Esc]</button>
        </div>
        <div data-role="disp-event-banner" style="display:none;padding:10px 14px;border-radius:11px;background:rgba(17,33,54,0.92);border:1px solid rgba(251,146,60,0.75);backdrop-filter:blur(10px);box-shadow:0 10px 26px rgba(15,23,42,0.38);font-size:0.78rem;"></div>
      </div>

      <!-- Toast message -->
      <div data-role="disp-toast" style="position:fixed;bottom:98px;left:50%;transform:translateX(-50%);display:none;padding:8px 16px;border-radius:9px;background:rgba(17,33,54,0.95);border:1px solid rgba(45,212,191,0.65);color:#f8fafc;font-size:0.8rem;font-weight:700;z-index:235;box-shadow:0 8px 24px rgba(0,0,0,0.45);"></div>

      <!-- Bottom-center square icon toolbar (Style 1B) -->
      <div style="position:fixed;bottom:14px;left:50%;transform:translateX(-50%);display:flex;align-items:stretch;gap:7px;padding:8px 10px;border-radius:13px;background:rgba(17,33,54,0.9);border:1px solid rgba(125,211,252,0.3);backdrop-filter:blur(10px);z-index:220;box-shadow:0 12px 32px rgba(15,23,42,0.42);">
        <button type="button" data-tool-btn="build_track">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v18M17 3v18M5 7h14M5 12h14M5 17h14"/></svg>
          <span>STAVĚT KOLEJE</span>
          <small style="opacity:0.75;font-size:0.62rem;">(0.4M)</small>
        </button>
        <button type="button" data-tool-btn="build_stop">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12"/><path d="M4 19h16"/><path d="M9 12h6"/></svg>
          <span>ZASTÁVKA</span>
          <small style="opacity:0.75;font-size:0.62rem;">(0.5M)</small>
        </button>
        <button type="button" data-action-btn="depot">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 10l9-6 9 6v10H3z"/><path d="M8 20v-6h8v6"/></svg>
          <span>VOZOVNA</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Upgrade)</small>
        </button>
        <button type="button" data-action-btn="shop">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>
          <span>VOZOVÝ PARK</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Obchod)</small>
        </button>
        <button type="button" data-action-btn="lines">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3H10a3 3 0 0 0-3 3v0a2 2 0 0 0 2 2h6.5"/></svg>
          <span>LINKY</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Trasy)</small>
        </button>
        <button type="button" data-action-btn="stats">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19h16"/><path d="M7 15l4-4 3 3 5-6"/></svg>
          <span>STATISTIKY</span>
          <small style="opacity:0.75;font-size:0.62rem;">(Přehled)</small>
        </button>
      </div>

      <!-- Bottom-right zoom + speed controls + compact radar minimap -->
      <div style="position:fixed;bottom:14px;right:16px;display:flex;flex-direction:column;align-items:flex-end;gap:6px;z-index:220;touch-action:manipulation;">
        <div style="display:flex;align-items:center;gap:4px;padding:5px 7px;border-radius:10px;background:rgba(17,33,54,0.9);border:1px solid rgba(125,211,252,0.3);backdrop-filter:blur(10px);box-shadow:0 8px 22px rgba(15,23,42,0.35);">
          <button type="button" data-zoom-btn="out" title="Oddálit mapu" style="padding:5px 9px;border-radius:7px;font-size:0.78rem;font-weight:900;cursor:pointer;border:1px solid rgba(148,163,184,0.28);background:rgba(30,48,74,0.85);color:#e2e8f0;touch-action:manipulation;">−</button>
          <button type="button" data-zoom-btn="in" title="Přiblížit mapu" style="padding:5px 9px;border-radius:7px;font-size:0.78rem;font-weight:900;cursor:pointer;border:1px solid rgba(148,163,184,0.28);background:rgba(30,48,74,0.85);color:#e2e8f0;touch-action:manipulation;">+</button>
          <div style="width:1px;height:18px;background:rgba(148,163,184,0.22);margin:0 2px;"></div>
          <button type="button" data-speed-btn="1">1x</button>
          <button type="button" data-speed-btn="2">2x</button>
          <button type="button" data-speed-btn="5">5x</button>
          <button type="button" data-speed-btn="0">||</button>
        </div>
        <div style="padding:5px;border-radius:12px;background:rgba(12,28,43,0.92);border:1px solid rgba(56,189,248,0.42);backdrop-filter:blur(10px);box-shadow:0 12px 30px rgba(15,23,42,0.45);">
          <canvas data-role="disp-minimap" width="176" height="126" style="width:176px;height:126px;display:block;border-radius:8px;cursor:crosshair;touch-action:none;"></canvas>
        </div>
      </div>

      <!-- Floating Vehicle Inspection & 3D Takeover Card -->
      <div data-role="disp-vehicle-card" style="position:fixed;display:none;width:270px;padding:12px 14px;border-radius:13px;background:rgba(15,23,42,0.94);border:1px solid rgba(56,189,248,0.6);backdrop-filter:blur(12px);box-shadow:0 16px 38px rgba(2,6,23,0.62);z-index:240;pointer-events:auto;"></div>

      <!-- Stats popover -->
      <div data-role="disp-stats-modal" style="position:fixed;inset:0;z-index:255;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.72);backdrop-filter:blur(8px);padding:16px;"></div>

      <!-- Reset progress confirmation modal -->
      <div data-role="disp-reset-confirm" style="position:fixed;inset:0;z-index:265;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.78);backdrop-filter:blur(8px);padding:16px;">
        <div style="width:min(420px,92vw);padding:20px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.55);box-shadow:0 20px 50px rgba(0,0,0,0.7);">
          <h3 style="margin:0 0 8px;font-size:1rem;font-weight:800;color:#f8fafc;">Nová hra / Reset postupu</h3>
          <p style="margin:0 0 16px;font-size:0.82rem;line-height:1.45;color:#cbd5e1;">Opravdu chcete smazat uložený postup a začít novou hru?</p>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" data-role="disp-reset-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#e2e8f0;font-weight:700;cursor:pointer;">Zrušit</button>
            <button type="button" data-role="disp-reset-confirm-btn" style="padding:8px 14px;border-radius:8px;border:none;background:#dc2626;color:#ffffff;font-weight:800;cursor:pointer;">Ano, resetovat</button>
          </div>
        </div>
      </div>

      <!-- Game Over modal -->
      <div data-role="disp-gameover" style="position:fixed;inset:0;z-index:270;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.86);backdrop-filter:blur(10px);padding:16px;"></div>
    `;

    container.appendChild(this.root);

    this.canvas = this.root.querySelector<HTMLCanvasElement>('[data-role="dispecer-canvas"]')!;
    this.minimapCanvas = this.root.querySelector<HTMLCanvasElement>('[data-role="disp-minimap"]')!;
    this.budgetEl = this.root.querySelector('[data-role="disp-budget"]')!;
    this.reputationEl = this.root.querySelector('[data-role="disp-reputation"]')!;
    this.timeEl = this.root.querySelector('[data-role="disp-time"]')!;
    this.rushEl = this.root.querySelector('[data-role="disp-rush"]')!;
    this.eventBannerEl = this.root.querySelector('[data-role="disp-event-banner"]')!;
    this.toastEl = this.root.querySelector('[data-role="disp-toast"]')!;
    this.statsModalEl = this.root.querySelector('[data-role="disp-stats-modal"]')!;
    this.gameOverEl = this.root.querySelector('[data-role="disp-gameover"]')!;
    this.vehicleCardEl = this.root.querySelector('[data-role="disp-vehicle-card"]')!;
    this.resetConfirmEl = this.root.querySelector('[data-role="disp-reset-confirm"]')!;

    this.renderer = new IsometricOstravaMapRenderer(this.canvas, (hit) => this.handleMapHit(hit));

    const runAction = (res: ActionResult): ActionResult => {
      if (res.ok) {
        this.callbacks.onProgressChanged();
      }
      return res;
    };

    this.shopModal = new DispecerShopModal(this.root, {
      onBuyTram: (modelId, lineId) => runAction(this.engine.buyTram(modelId, lineId)),
      onUpgradeDepot: () => runAction(this.engine.upgradeDepot()),
      onBuildTrack: (segId) => runAction(this.engine.buildTrack(segId)),
      onBuildStop: (stopId) => runAction(this.engine.buildStop(stopId)),
      onUpgradeStop: (stopId) => runAction(this.engine.upgradeStop(stopId)),
      onCreateLine: (num, name, color, stopIds) =>
        runAction(this.engine.createLine(num, name, color, stopIds)),
      onUpdateLineStops: (lineId, stopIds) =>
        runAction(this.engine.updateLineStops(lineId, stopIds)),
      onAssignVehicle: (vehId, lineId) =>
        runAction(this.engine.assignVehicleToLine(vehId, lineId)),
      onDispatchReinforcement: (lineId) =>
        runAction(this.engine.dispatchReinforcement(lineId)),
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
      .querySelector<HTMLButtonElement>('[data-action-btn="depot"]')!
      .addEventListener('click', () => this.openShop('depot'));
    this.root
      .querySelector<HTMLButtonElement>('[data-action-btn="shop"]')!
      .addEventListener('click', () => this.openShop('trams'));
    this.root
      .querySelector<HTMLButtonElement>('[data-action-btn="lines"]')!
      .addEventListener('click', () => this.openShop('lines'));
    this.root
      .querySelector<HTMLButtonElement>('[data-action-btn="stats"]')!
      .addEventListener('click', () => this.toggleStats(true));

    const panFromMinimap = (ev: PointerEvent): void => {
      const rect = this.minimapCanvas.getBoundingClientRect();
      const target = this.renderer.minimapPointToWorld(
        ev.clientX - rect.left,
        ev.clientY - rect.top,
        rect.width,
        rect.height
      );
      this.renderer.centerOnWorld(target.wx, target.wy);
    };
    this.minimapCanvas.addEventListener('pointerdown', (ev) => {
      this.minimapDragging = true;
      panFromMinimap(ev);
    });
    this.minimapCanvas.addEventListener('pointermove', (ev) => {
      if (this.minimapDragging) panFromMinimap(ev);
    });
    window.addEventListener('pointerup', this.onWindowPointerUp);

    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-menu"]')!
      .addEventListener('click', () => this.callbacks.onOpenMenu());
    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-to-3d"]')!
      .addEventListener('click', () => this.callbacks.onSwitchTo3D());
    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-reset-progress"]')!
      .addEventListener('click', () => this.toggleResetConfirm(true));
    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-reset-cancel"]')!
      .addEventListener('click', () => this.toggleResetConfirm(false));
    this.root
      .querySelector<HTMLButtonElement>('[data-role="disp-reset-confirm-btn"]')!
      .addEventListener('click', () => {
        this.toggleResetConfirm(false);
        this.callbacks.onResetProgress();
      });

    this.root
      .querySelector<HTMLButtonElement>('[data-zoom-btn="in"]')!
      .addEventListener('click', () => this.renderer.zoomBy(1.2));
    this.root
      .querySelector<HTMLButtonElement>('[data-zoom-btn="out"]')!
      .addEventListener('click', () => this.renderer.zoomBy(0.84));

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
    const base = [
      'display:flex',
      'flex-direction:column',
      'align-items:center',
      'justify-content:center',
      'gap:2px',
      'min-width:86px',
      'padding:7px 9px',
      'border-radius:9px',
      'font-size:0.68rem',
      'font-weight:800',
      'letter-spacing:0.02em',
      'cursor:pointer',
      'border:1px solid rgba(148,163,184,0.32)',
      'background:rgba(30,48,74,0.88)',
      'color:#e2e8f0',
    ].join(';');
    this.root.querySelectorAll<HTMLButtonElement>('[data-action-btn]').forEach((b) => {
      b.style.cssText = base;
    });
  }

  private readonly onWindowPointerUp = (): void => {
    this.minimapDragging = false;
  };

  private setTool(tool: DispecerMapTool): void {
    this.activeTool = tool;
    this.renderer.setTool(tool);
    if (tool !== 'inspect') {
      this.closeVehicleCard();
    }
    this.refreshButtonStyles();
  }

  private refreshButtonStyles(): void {
    const snap = this.engine.getSnapshot();
    for (const [tool, btn] of this.toolButtons.entries()) {
      const active = tool === this.activeTool;
      btn.style.cssText = [
        'display:flex',
        'flex-direction:column',
        'align-items:center',
        'justify-content:center',
        'gap:2px',
        'min-width:86px',
        'padding:7px 9px',
        'border-radius:9px',
        'font-size:0.68rem',
        'font-weight:800',
        'letter-spacing:0.02em',
        'cursor:pointer',
        active
          ? 'border:1px solid rgba(250,204,21,0.9);background:rgba(202,138,4,0.52);color:#fef08a'
          : 'border:1px solid rgba(148,163,184,0.32);background:rgba(30,48,74,0.88);color:#e2e8f0',
      ].join(';');
    }

    for (const [speed, btn] of this.speedButtons.entries()) {
      const active = snap.speed === speed;
      btn.style.cssText = [
        'padding:5px 9px',
        'border-radius:7px',
        'font-size:0.75rem',
        'font-weight:800',
        'cursor:pointer',
        active
          ? 'border:1px solid rgba(56,189,248,0.9);background:rgba(14,116,144,0.75);color:#ffffff'
          : 'border:1px solid rgba(148,163,184,0.25);background:rgba(30,48,74,0.75);color:#cbd5e1',
      ].join(';');
    }
  }

  private handleMapHit(hit: DispecerMapHit | null): void {
    if (!hit) {
      this.closeVehicleCard();
      return;
    }

    const snap = this.engine.getSnapshot();
    if (hit.kind === 'vehicle') {
      const veh = snap.vehicles.find((v) => v.id === hit.id);
      if (veh) {
        this.openVehicleCard(veh, snap, hit.screenX, hit.screenY);
      }
      return;
    }

    this.closeVehicleCard();

    if (hit.kind === 'track') {
      const seg = snap.tracks.find((t) => t.id === hit.id);
      if (seg && !seg.built) {
        const res = this.engine.buildTrack(seg.id);
        if (res.ok) this.callbacks.onProgressChanged();
        this.showToast(res);
      }
      return;
    }

    if (hit.kind === 'stop') {
      const stop = snap.stops.find((s) => s.id === hit.id);
      if (!stop) return;
      if (!stop.built) {
        const res = this.engine.buildStop(stop.id);
        if (res.ok) this.callbacks.onProgressChanged();
        this.showToast(res);
      } else if (this.activeTool === 'build_stop' && !stop.upgraded) {
        const res = this.engine.upgradeStop(stop.id);
        if (res.ok) this.callbacks.onProgressChanged();
        this.showToast(res);
      } else {
        this.openShop('stops');
      }
    }
  }

  private openVehicleCard(
    veh: DispecerVehicle,
    snap: DispecerSnapshot,
    screenX: number,
    screenY: number
  ): void {
    this.selectedVehicleId = veh.id;
    this.renderer.setSelectedVehicleId(veh.id);

    const profile = getTramDriveProfile(veh.modelId);
    const spec = TRAM_CATALOG[veh.modelId];
    const line = snap.lines.find((l) => l.id === veh.lineId) ?? null;
    const capacity = spec?.capacity ?? profile.capacity;
    const pct = Math.max(0, Math.min(100, Math.round((veh.passengersOnBoard / Math.max(1, capacity)) * 100)));

    this.vehicleCardEl.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;">
        <div style="min-width:0;">
          <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:800;">${profile.displayName}</div>
          <div style="font-size:0.92rem;font-weight:800;color:#f8fafc;">${veh.name}</div>
        </div>
        <button type="button" data-role="vc-close" aria-label="Zavřít kartu vozu" style="padding:2px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#cbd5e1;font-size:0.78rem;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="display:flex;align-items:center;gap:7px;padding:6px 9px;border-radius:8px;background:rgba(2,6,23,0.58);border:1px solid rgba(148,163,184,0.22);margin-bottom:9px;font-size:0.77rem;">
        <span style="display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:5px;background:${line?.color ?? '#475569'};color:#ffffff;font-weight:800;">${line?.numberLabel ?? '—'}</span>
        <span style="color:#e2e8f0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${line?.name ?? 'Ve vozovně'}</span>
      </div>
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#cbd5e1;margin-bottom:4px;">
          <span>Obsazenost cestujícími</span>
          <b data-role="vc-occupancy-text" style="color:#f8fafc;font-variant-numeric:tabular-nums;">${veh.passengersOnBoard} / ${capacity} (${pct} %)</b>
        </div>
        <div style="height:6px;border-radius:999px;background:rgba(30,41,59,0.9);overflow:hidden;">
          <div data-role="vc-occupancy-bar" style="height:100%;width:${pct}%;background:linear-gradient(90deg,#38bdf8,#2dd4bf);transition:width 0.15s ease;"></div>
        </div>
      </div>
      <button type="button" data-role="disp-takeover-3d" style="width:100%;padding:9px 12px;border-radius:9px;border:none;background:linear-gradient(135deg,#0284c7,#0ea5e9);color:#ffffff;font-size:0.82rem;font-weight:800;cursor:pointer;box-shadow:0 6px 18px rgba(2,132,199,0.38);">
        Převzít řízení (3D)
      </button>
    `;

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const left = Math.max(16, Math.min(vw - 286, Math.round(screenX + 18)));
    const top = Math.max(76, Math.min(vh - 245, Math.round(screenY - 90)));
    this.vehicleCardEl.style.left = `${left}px`;
    this.vehicleCardEl.style.top = `${top}px`;
    this.vehicleCardEl.style.display = 'block';

    this.vehicleCardEl
      .querySelector<HTMLButtonElement>('[data-role="vc-close"]')
      ?.addEventListener('click', () => this.closeVehicleCard());

    this.vehicleCardEl
      .querySelector<HTMLButtonElement>('[data-role="disp-takeover-3d"]')
      ?.addEventListener('click', () => {
        const latest = this.engine.getSnapshot();
        const currentVeh = latest.vehicles.find((v) => v.id === veh.id) ?? veh;
        const currentLine = latest.lines.find((l) => l.id === currentVeh.lineId) ?? line;
        this.closeVehicleCard();
        this.callbacks.onTakeoverVehicle({
          vehicleId: currentVeh.id,
          vehicleName: currentVeh.name,
          modelId: currentVeh.modelId,
          lineId: currentVeh.lineId,
          lineNumber: currentLine?.numberLabel ?? '1',
          lineName: currentLine?.name ?? 'Linka 1',
          lineStopIds: currentLine?.stopIds ?? ['hlavni_nadrazi', 'stodolni', 'namesti_republiky', 'karolina'],
          direction: currentVeh.direction,
          passengersOnBoard: currentVeh.passengersOnBoard,
        });
      });
  }

  private updateOpenVehicleCard(snap: DispecerSnapshot): void {
    if (!this.selectedVehicleId || this.vehicleCardEl.style.display === 'none') return;
    const veh = snap.vehicles.find((v) => v.id === this.selectedVehicleId);
    if (!veh) {
      this.closeVehicleCard();
      return;
    }
    const capacity = TRAM_CATALOG[veh.modelId]?.capacity ?? 110;
    const pct = Math.max(0, Math.min(100, Math.round((veh.passengersOnBoard / Math.max(1, capacity)) * 100)));
    const textEl = this.vehicleCardEl.querySelector<HTMLElement>('[data-role="vc-occupancy-text"]');
    const barEl = this.vehicleCardEl.querySelector<HTMLElement>('[data-role="vc-occupancy-bar"]');
    if (textEl) {
      textEl.textContent = `${veh.passengersOnBoard} / ${capacity} (${pct} %)`;
    }
    if (barEl) {
      barEl.style.width = `${pct}%`;
    }
  }

  private closeVehicleCard(): void {
    this.selectedVehicleId = null;
    this.renderer.setSelectedVehicleId(null);
    this.vehicleCardEl.style.display = 'none';
  }

  private toggleResetConfirm(open: boolean): void {
    this.resetConfirmOpen = open;
    this.resetConfirmEl.style.display = open ? 'flex' : 'none';
  }

  private showToast(res: ActionResult, durationMs = 2800): void {
    this.toastEl.textContent = res.message;
    this.toastEl.style.borderColor = res.ok
      ? 'rgba(45,212,191,0.7)'
      : 'rgba(248,113,113,0.75)';
    this.toastEl.style.color = res.ok ? '#f8fafc' : '#fecaca';
    this.toastEl.style.display = 'block';
    this.toastUntilMs = performance.now() + durationMs;
  }

  openShop(tab: ShopModalTab): void {
    this.shopModal.open(tab, this.engine.getSnapshot());
  }

  isShopOpen(): boolean {
    return this.shopModal.isVisible();
  }

  closeModalsOnEscape(): boolean {
    if (this.resetConfirmOpen) {
      this.toggleResetConfirm(false);
      return true;
    }
    if (this.shopModal.isVisible()) {
      this.shopModal.close();
      return true;
    }
    if (this.statsOpen) {
      this.toggleStats(false);
      return true;
    }
    if (this.selectedVehicleId) {
      this.closeVehicleCard();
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
    this.updateOpenVehicleCard(snap);
    this.renderer.render(snap, nowMs);
    this.renderer.renderMinimap(this.minimapCanvas, snap, nowMs);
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
        <div style="display:flex;gap:8px;justify-content:center;">
          <button type="button" data-role="disp-gameover-menu" style="padding:9px 16px;border-radius:8px;border:1px solid rgba(148,163,184,0.4);background:rgba(30,41,59,0.9);color:#e2e8f0;font-weight:700;cursor:pointer;">Menu [Esc]</button>
          <button type="button" data-role="disp-restart" style="padding:9px 18px;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:800;cursor:pointer;">Začít novou hru</button>
        </div>
      </div>
    `;
    this.gameOverEl.style.display = 'flex';
    this.gameOverEl
      .querySelector('[data-role="disp-gameover-menu"]')
      ?.addEventListener('click', () => {
        this.callbacks.onOpenMenu();
      });
    this.gameOverEl
      .querySelector('[data-role="disp-restart"]')
      ?.addEventListener('click', () => {
        this.callbacks.onResetProgress();
      });
  }

  getSnapshot(): DispecerSnapshot {
    return this.engine.getSnapshot();
  }

  exportState(): DispecerSavedState {
    return this.engine.exportState();
  }

  importState(saved: DispecerSavedState): boolean {
    const ok = this.engine.importState(saved);
    if (ok) {
      this.closeVehicleCard();
      this.refreshButtonStyles();
    }
    return ok;
  }

  resetGame(): void {
    this.engine.reset();
    this.closeVehicleCard();
    this.toggleResetConfirm(false);
    this.toggleStats(false);
    this.shopModal.close();
    this.gameOverEl.style.display = 'none';
    this.refreshButtonStyles();
  }

  creditTakeoverEarnings(
    amountCzk: number,
    passengersServiced: number,
    vehicleId?: string
  ): ActionResult {
    const res = this.engine.creditTakeoverEarnings(amountCzk, passengersServiced, vehicleId);
    this.showToast(res, 4500);
    this.callbacks.onProgressChanged();
    return res;
  }

  dispose(): void {
    window.removeEventListener('pointerup', this.onWindowPointerUp);
    this.shopModal.dispose();
    this.renderer.dispose();
    this.root.remove();
  }
}
