import {
  formatSwitchDirectionArrow,
  formatSwitchDirectionLabel,
  type UpcomingSwitchInfo,
} from '../core/index.ts';
import type { CameraMode } from './cameraController.ts';

export type DriveMode = 'free' | 'navigation';

export interface HudSnapshot {
  readonly speedKmh: number;
  readonly stopName: string;
  readonly stopDistanceMeters: number | null;
  readonly cameraMode: CameraMode;
  readonly throttle: number;
  readonly emergencyBrake: boolean;
  readonly loadedChunks: number;
  readonly doorsOpen: boolean;
  readonly announcementText: string;
  readonly atStop: boolean;
  readonly hintText: string;
  readonly upcomingSwitch: UpcomingSwitchInfo | null;
  readonly driveMode: DriveMode;
  readonly navigationTarget: string | null;
  readonly navigationInstruction: string;
  readonly navigationAligned: boolean;
}

export interface TramHudCallbacks {
  readonly onToggleCamera: () => void;
  readonly onToggleDoors: () => void;
  readonly onToggleSwitch: () => void;
  readonly onDriveModeChange: (mode: DriveMode) => void;
  readonly onSelectDestination: (stopName: string) => void;
}

export class TramHud {
  private readonly root: HTMLDivElement;
  private readonly speedEl: HTMLElement;
  private readonly stopEl: HTMLElement;
  private readonly cameraEl: HTMLElement;
  private readonly throttleFillEl: HTMLElement;
  private readonly doorsBadgeEl: HTMLElement;
  private readonly announcementEl: HTMLElement;
  private readonly switchBoxEl: HTMLElement;
  private readonly switchTextEl: HTMLElement;
  private readonly switchDirBadgeEl: HTMLElement;
  private readonly modeFreeBtn: HTMLButtonElement;
  private readonly modeNavBtn: HTMLButtonElement;
  private readonly navPanelEl: HTMLElement;
  private readonly destSelectEl: HTMLSelectElement;
  private readonly navHintEl: HTMLElement;
  private readonly hintEl: HTMLElement;
  private readonly camBtn: HTMLButtonElement;
  private readonly doorsBtn: HTMLButtonElement;
  private readonly switchBtn: HTMLButtonElement;

  constructor(container: HTMLElement, callbacks: TramHudCallbacks) {
    this.root = document.createElement('div');
    this.root.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'padding:20px',
      'pointer-events:none',
      'font-family:system-ui,-apple-system,sans-serif',
      'z-index:100',
      'color:#f8fafc',
      'display:flex',
      'flex-direction:column',
      'justify-content:space-between',
      'align-items:flex-start',
      'box-sizing:border-box',
    ].join(';');

    this.root.innerHTML = `
      <div data-role="hud-panel" style="width:350px;max-width:calc(100vw - 40px);padding:14px 18px;border-radius:14px;background:rgba(15,23,42,0.88);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,0.35);box-shadow:0 10px 28px rgba(0,0,0,0.42);box-sizing:border-box;">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
          <span style="font-size:0.74rem;letter-spacing:0.06em;text-transform:uppercase;color:#38bdf8;font-weight:700;">DPO Ostrava • nOVA NF2</span>
          <span data-role="camera" style="font-size:0.74rem;color:#cbd5e1;white-space:nowrap;">Volná kamera</span>
        </div>

        <div style="margin:8px 0 10px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:baseline;gap:6px;">
            <span data-role="speed" style="font-size:2.15rem;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color:#f8fafc;">0</span>
            <span style="font-size:0.95rem;color:#94a3b8;">km/h</span>
          </div>
          <span data-role="doors" style="padding:4px 10px;border-radius:999px;font-size:0.72rem;font-weight:700;letter-spacing:0.04em;background:rgba(148,163,184,0.18);border:1px solid rgba(148,163,184,0.35);color:#cbd5e1;white-space:nowrap;">
            DVEŘE ZAVŘENY
          </span>
        </div>

        <div style="height:4px;border-radius:99px;background:rgba(148,163,184,0.24);overflow:hidden;margin-bottom:10px;">
          <div data-role="bar" style="height:100%;width:0%;background:#00b4d8;transition:width 60ms linear;"></div>
        </div>

        <div data-role="announcement" style="padding:7px 10px;border-radius:8px;background:rgba(2,6,23,0.72);border:1px solid rgba(245,158,11,0.35);font-size:0.84rem;font-weight:600;color:#fcd34d;margin-bottom:8px;">
          Příští zastávka: —
        </div>

        <div data-role="switch-box" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:8px;background:rgba(2,6,23,0.68);border:1px solid rgba(56,189,248,0.28);margin-bottom:8px;">
          <span data-role="switch-text" style="font-size:0.79rem;color:#cbd5e1;">Výhybka: —</span>
          <span data-role="switch-dir" style="padding:2px 8px;border-radius:6px;font-size:0.76rem;font-weight:700;background:rgba(56,189,248,0.18);color:#e0f2fe;white-space:nowrap;">—</span>
        </div>

        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <button type="button" data-role="mode-free" style="flex:1;pointer-events:auto;cursor:pointer;padding:5px 8px;border-radius:7px;font-size:0.74rem;font-weight:600;border:1px solid rgba(56,189,248,0.55);background:rgba(14,116,144,0.35);color:#f8fafc;">
            Volná jízda
          </button>
          <button type="button" data-role="mode-nav" style="flex:1;pointer-events:auto;cursor:pointer;padding:5px 8px;border-radius:7px;font-size:0.74rem;font-weight:600;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.55);color:#cbd5e1;">
            Navigace na cíl
          </button>
        </div>

        <div data-role="nav-panel" style="display:none;padding:8px 10px;border-radius:8px;background:rgba(2,6,23,0.68);border:1px solid rgba(148,163,184,0.25);margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <label style="font-size:0.74rem;color:#94a3b8;white-space:nowrap;">Cíl trasy:</label>
            <select data-role="dest-select" style="flex:1;pointer-events:auto;padding:4px 6px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid rgba(56,189,248,0.4);font-size:0.76rem;"></select>
          </div>
          <div data-role="nav-hint" style="font-size:0.76rem;font-weight:600;color:#fcd34d;line-height:1.35;"></div>
        </div>

        <div data-role="stop" style="font-size:0.8rem;color:#cbd5e1;">
          Nejbližší zastávka: —
        </div>
        <div data-role="hint" style="display:none;margin-top:6px;font-size:0.76rem;font-weight:600;color:#fca5a5;"></div>
      </div>

      <div style="max-width:calc(100vw - 40px);display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 14px;border-radius:10px;background:rgba(15,23,42,0.78);backdrop-filter:blur(6px);border:1px solid rgba(148,163,184,0.24);font-size:0.78rem;color:#cbd5e1;box-sizing:border-box;">
        <span><b>W / ↑</b> zrychlení</span>
        <span><b>S / ↓</b> brzda / couvání</span>
        <span><b>G</b> výhybka</span>
        <span><b>E</b> dveře</span>
        <span><b>Mezerník</b> nouzová brzda</span>
        <span><b>C</b> kamera</span>
        <span><b>Myš</b> rozhlédnutí</span>
        <button type="button" data-role="switch-btn" style="pointer-events:auto;cursor:pointer;padding:4px 10px;border-radius:6px;border:1px solid rgba(52,211,153,0.55);background:rgba(16,185,129,0.22);color:#d1fae5;font-size:0.76rem;font-weight:600;">
          Výhybka (G)
        </button>
        <button type="button" data-role="doors-btn" style="pointer-events:auto;cursor:pointer;padding:4px 10px;border-radius:6px;border:1px solid rgba(251,191,36,0.45);background:rgba(217,119,6,0.22);color:#fef3c7;font-size:0.76rem;font-weight:600;">
          Dveře (E)
        </button>
        <button type="button" data-role="cam-btn" style="pointer-events:auto;cursor:pointer;padding:4px 10px;border-radius:6px;border:1px solid rgba(56,189,248,0.45);background:rgba(0,153,184,0.25);color:#e0f2fe;font-size:0.76rem;font-weight:600;">
          Kamera (C)
        </button>
      </div>
    `;

    container.appendChild(this.root);
    this.speedEl = this.root.querySelector('[data-role="speed"]')!;
    this.stopEl = this.root.querySelector('[data-role="stop"]')!;
    this.cameraEl = this.root.querySelector('[data-role="camera"]')!;
    this.throttleFillEl = this.root.querySelector('[data-role="bar"]')!;
    this.doorsBadgeEl = this.root.querySelector('[data-role="doors"]')!;
    this.announcementEl = this.root.querySelector('[data-role="announcement"]')!;
    this.switchBoxEl = this.root.querySelector('[data-role="switch-box"]')!;
    this.switchTextEl = this.root.querySelector('[data-role="switch-text"]')!;
    this.switchDirBadgeEl = this.root.querySelector('[data-role="switch-dir"]')!;
    this.modeFreeBtn = this.root.querySelector('[data-role="mode-free"]')!;
    this.modeNavBtn = this.root.querySelector('[data-role="mode-nav"]')!;
    this.navPanelEl = this.root.querySelector('[data-role="nav-panel"]')!;
    this.destSelectEl = this.root.querySelector('[data-role="dest-select"]')!;
    this.navHintEl = this.root.querySelector('[data-role="nav-hint"]')!;
    this.hintEl = this.root.querySelector('[data-role="hint"]')!;
    this.camBtn = this.root.querySelector('[data-role="cam-btn"]')!;
    this.doorsBtn = this.root.querySelector('[data-role="doors-btn"]')!;
    this.switchBtn = this.root.querySelector('[data-role="switch-btn"]')!;

    this.camBtn.addEventListener('click', callbacks.onToggleCamera);
    this.doorsBtn.addEventListener('click', callbacks.onToggleDoors);
    this.switchBtn.addEventListener('click', callbacks.onToggleSwitch);
    this.modeFreeBtn.addEventListener('click', () => callbacks.onDriveModeChange('free'));
    this.modeNavBtn.addEventListener('click', () => callbacks.onDriveModeChange('navigation'));
    this.destSelectEl.addEventListener('change', () => {
      callbacks.onSelectDestination(this.destSelectEl.value);
      this.destSelectEl.blur();
    });
  }

  setDestinations(stopNames: readonly string[], selectedName: string | null): void {
    this.destSelectEl.innerHTML = '';
    for (const name of stopNames) {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      if (selectedName && name === selectedName) {
        opt.selected = true;
      }
      this.destSelectEl.appendChild(opt);
    }
  }

  update(snapshot: HudSnapshot): void {
    this.speedEl.textContent = String(Math.round(snapshot.speedKmh));
    this.cameraEl.textContent =
      snapshot.cameraMode === 'cab' ? 'Kabina řidiče' : 'Volná kamera';

    if (snapshot.doorsOpen) {
      this.doorsBadgeEl.textContent = 'DVEŘE OTEVŘENY';
      this.doorsBadgeEl.style.background = 'rgba(22,163,74,0.3)';
      this.doorsBadgeEl.style.borderColor = 'rgba(74,222,128,0.75)';
      this.doorsBadgeEl.style.color = '#bbf7d0';
    } else {
      this.doorsBadgeEl.textContent = 'DVEŘE ZAVŘENY';
      this.doorsBadgeEl.style.background = 'rgba(148,163,184,0.18)';
      this.doorsBadgeEl.style.borderColor = 'rgba(148,163,184,0.35)';
      this.doorsBadgeEl.style.color = '#cbd5e1';
    }

    this.announcementEl.textContent = snapshot.announcementText;
    this.announcementEl.style.borderColor = snapshot.atStop
      ? 'rgba(74,222,128,0.55)'
      : 'rgba(245,158,11,0.35)';

    if (snapshot.upcomingSwitch) {
      const sw = snapshot.upcomingSwitch;
      const arrow = formatSwitchDirectionArrow(sw.direction);
      const label = formatSwitchDirectionLabel(sw.direction);
      if (sw.locked) {
        this.switchTextEl.textContent = 'Výhybka obsazena (podvozek)';
        this.switchDirBadgeEl.textContent = `${arrow} ${label} 🔒`;
        this.switchDirBadgeEl.style.background = 'rgba(220,38,38,0.32)';
        this.switchDirBadgeEl.style.color = '#fecaca';
        this.switchBoxEl.style.borderColor = 'rgba(239,68,68,0.65)';
      } else {
        this.switchTextEl.textContent = `Nejbližší výhybka (${sw.distanceMeters} m)`;
        this.switchDirBadgeEl.textContent = `${arrow} ${label}`;
        const straight = sw.direction === 'straight';
        this.switchDirBadgeEl.style.background = straight
          ? 'rgba(56,189,248,0.22)'
          : 'rgba(245,158,11,0.26)';
        this.switchDirBadgeEl.style.color = straight ? '#e0f2fe' : '#fde68a';
        this.switchBoxEl.style.borderColor = straight
          ? 'rgba(56,189,248,0.35)'
          : 'rgba(245,158,11,0.5)';
      }
    } else {
      this.switchTextEl.textContent = 'Nejbližší výhybka (>150 m)';
      this.switchDirBadgeEl.textContent = '—';
      this.switchDirBadgeEl.style.background = 'rgba(148,163,184,0.16)';
      this.switchDirBadgeEl.style.color = '#94a3b8';
      this.switchBoxEl.style.borderColor = 'rgba(148,163,184,0.24)';
    }

    const isNav = snapshot.driveMode === 'navigation';
    this.modeFreeBtn.style.background = !isNav
      ? 'rgba(14,116,144,0.42)'
      : 'rgba(30,41,59,0.55)';
    this.modeFreeBtn.style.borderColor = !isNav
      ? 'rgba(56,189,248,0.65)'
      : 'rgba(148,163,184,0.3)';
    this.modeFreeBtn.style.color = !isNav ? '#f8fafc' : '#cbd5e1';

    this.modeNavBtn.style.background = isNav
      ? 'rgba(16,185,129,0.32)'
      : 'rgba(30,41,59,0.55)';
    this.modeNavBtn.style.borderColor = isNav
      ? 'rgba(52,211,153,0.65)'
      : 'rgba(148,163,184,0.3)';
    this.modeNavBtn.style.color = isNav ? '#ecfdf5' : '#cbd5e1';

    this.navPanelEl.style.display = isNav ? 'block' : 'none';
    if (isNav) {
      if (snapshot.navigationTarget && this.destSelectEl.value !== snapshot.navigationTarget) {
        this.destSelectEl.value = snapshot.navigationTarget;
      }
      this.navHintEl.textContent = snapshot.navigationInstruction;
      this.navHintEl.style.color = snapshot.navigationAligned ? '#86efac' : '#fcd34d';
    }

    if (snapshot.stopDistanceMeters !== null) {
      this.stopEl.textContent = `Nejbližší zastávka: ${snapshot.stopName} (${snapshot.stopDistanceMeters} m)`;
    } else {
      this.stopEl.textContent = `Nejbližší zastávka: ${snapshot.stopName}`;
    }

    if (snapshot.hintText) {
      this.hintEl.style.display = 'block';
      this.hintEl.textContent = snapshot.hintText;
    } else {
      this.hintEl.style.display = 'none';
      this.hintEl.textContent = '';
    }

    const barPct = Math.min(100, Math.round(Math.abs(snapshot.throttle) * 100));
    this.throttleFillEl.style.width = `${barPct}%`;
    this.throttleFillEl.style.background = snapshot.emergencyBrake
      ? '#ef4444'
      : snapshot.throttle < 0
        ? '#f59e0b'
        : '#00b4d8';
  }

  dispose(): void {
    this.root.remove();
  }
}
