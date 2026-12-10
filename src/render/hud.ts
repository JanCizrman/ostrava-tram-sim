import {
  CONTROLLER_NOTCHES,
  DEFAULT_KEY_BINDINGS,
  LIGHTING_PRESETS,
  formatHeadlightLabel,
  formatKeyCodeLabel,
  formatSwitchDirectionArrow,
  formatSwitchDirectionLabel,
  formatTramSignalLabel,
  getControllerNotchSpec,
  type DoorPhase,
  type HeadlightMode,
  type KeyBindingMap,
  type StopCyclePhase,
  type TimeOfDay,
  type UpcomingSpeedLimitInfo,
  type UpcomingSwitchInfo,
  type UpcomingTramSignal,
} from '../core/index.ts';
import type { CameraMode } from './cameraController.ts';

export type DriveMode = 'free' | 'navigation';

export interface HudSnapshot {
  readonly speedKmh: number;
  readonly speedLimitKmh: number;
  readonly overspeed: boolean;
  readonly inSwitchOrCurveZone: boolean;
  readonly upcomingSpeedLimit: UpcomingSpeedLimitInfo | null;
  readonly speedLimitGraceActive: boolean;
  readonly controller: number;
  readonly controllerNotchIndex: number;
  readonly reversing: boolean;
  readonly magneticBrakeActive: boolean;
  readonly comfort: number;
  readonly passengerCount: number;
  readonly driverScore: number;
  readonly lineLabel: string;
  readonly doorPhase: DoorPhase;
  readonly doorsOpen: boolean;
  readonly stopCyclePhase: StopCyclePhase;
  readonly boardingRemainingSec: number;
  readonly boardingTotalSec: number;
  readonly scheduleDeviationSec: number;
  readonly formattedDeviation: string;
  readonly nextScheduledStopName: string | null;
  readonly stopCycleMessage: string;
  readonly stopName: string;
  readonly stopDistanceMeters: number | null;
  readonly cameraMode: CameraMode;
  readonly throttle: number;
  readonly emergencyBrake: boolean;
  readonly loadedChunks: number;
  readonly announcementText: string;
  readonly atStop: boolean;
  readonly hintText: string;
  readonly upcomingSwitch: UpcomingSwitchInfo | null;
  readonly upcomingSignal: UpcomingTramSignal | null;
  readonly violationsCount: number;
  readonly lastViolationText: string | null;
  readonly driveMode: DriveMode;
  readonly navigationTarget: string | null;
  readonly navigationInstruction: string;
  readonly navigationAligned: boolean;
  readonly timeOfDay: TimeOfDay;
  readonly headlightMode: HeadlightMode;
  readonly minimapVisible: boolean;
}

export interface TramHudCallbacks {
  readonly onToggleCamera: () => void;
  readonly onToggleDoors: () => void;
  readonly onToggleSwitch: () => void;
  readonly onRingBell: () => void;
  readonly onDriveModeChange: (mode: DriveMode) => void;
  readonly onSelectDestination: (stopName: string) => void;
  readonly onOpenMenu: () => void;
  readonly onToggleMinimap: () => void;
  readonly onCycleTimeOfDay: () => void;
  readonly onCycleHeadlights: () => void;
}

export class TramHud {
  private readonly root: HTMLDivElement;
  private readonly speedEl: HTMLElement;
  private readonly speedLimitEl: HTMLElement;
  private readonly speedLimitTagEl: HTMLElement;
  private readonly upcomingLimitEl: HTMLElement;
  private readonly cameraEl: HTMLElement;
  private readonly chunksBadgeEl: HTMLElement;
  private readonly doorsBadgeEl: HTMLElement;
  private readonly controllerLabelEl: HTMLElement;
  private readonly controllerPctEl: HTMLElement;
  private readonly controllerPosEl: HTMLElement;
  private readonly controllerNegEl: HTMLElement;
  private readonly controllerNotchRowEl: HTMLElement;
  private readonly comfortEl: HTMLElement;
  private readonly passengersEl: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly lineLabelEl: HTMLElement;
  private readonly deviationBadgeEl: HTMLElement;
  private readonly stopCycleMsgEl: HTMLElement;
  private readonly boardingBarWrapEl: HTMLElement;
  private readonly boardingBarFillEl: HTMLElement;
  private readonly announcementEl: HTMLElement;
  private readonly switchBoxEl: HTMLElement;
  private readonly switchTextEl: HTMLElement;
  private readonly switchDirBadgeEl: HTMLElement;
  private readonly signalBoxEl: HTMLElement;
  private readonly signalTextEl: HTMLElement;
  private readonly signalSubEl: HTMLElement;
  private readonly cockyTlEl: HTMLElement;
  private readonly cockyTcEl: HTMLElement;
  private readonly cockyTrEl: HTMLElement;
  private readonly cockyBcEl: HTMLElement;
  private readonly violationEl: HTMLElement;
  private readonly modeFreeBtn: HTMLButtonElement;
  private readonly modeNavBtn: HTMLButtonElement;
  private readonly navPanelEl: HTMLElement;
  private readonly destSelectEl: HTMLSelectElement;
  private readonly navHintEl: HTMLElement;
  private readonly stopEl: HTMLElement;
  private readonly hintEl: HTMLElement;
  private readonly shortcutsEl: HTMLElement;
  private readonly camBtn: HTMLButtonElement;
  private readonly doorsBtn: HTMLButtonElement;
  private readonly switchBtn: HTMLButtonElement;
  private readonly bellBtn: HTMLButtonElement;
  private readonly menuBtn: HTMLButtonElement;
  private readonly mapBtn: HTMLButtonElement;
  private readonly timeBtn: HTMLButtonElement;
  private readonly lightsBtn: HTMLButtonElement;
  private keyBindings: KeyBindingMap = { ...DEFAULT_KEY_BINDINGS };

  constructor(container: HTMLElement, callbacks: TramHudCallbacks) {
    this.root = document.createElement('div');
    this.root.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'padding:16px',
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

    const tickMarksHtml = CONTROLLER_NOTCHES.map((n) => {
      const leftPct = ((n.value + 1) * 50).toFixed(2);
      const isCenter = n.index === 0;
      return `<div style="position:absolute;left:${leftPct}%;top:0;bottom:0;width:${isCenter ? '2px' : '1px'};margin-left:${isCenter ? '-1px' : '0'};background:${isCenter ? 'rgba(248,250,252,0.72)' : 'rgba(248,250,252,0.28)'};z-index:2;"></div>`;
    }).join('');

    this.root.innerHTML = `
      <div data-role="hud-panel" style="width:376px;max-width:calc(100vw - 32px);max-height:calc(100vh - 96px);overflow-y:auto;overflow-x:hidden;padding:14px 18px;border-radius:14px;background:rgba(15,23,42,0.9);backdrop-filter:blur(10px);border:1px solid rgba(56,189,248,0.35);box-shadow:0 10px 28px rgba(0,0,0,0.44);box-sizing:border-box;">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;min-width:0;">
          <span style="font-size:0.72rem;letter-spacing:0.06em;text-transform:uppercase;color:#38bdf8;font-weight:700;min-width:0;">DPO Ostrava • nOVA NF2</span>
          <span style="display:flex;align-items:center;gap:8px;white-space:nowrap;flex-shrink:0;">
            <span data-role="chunks-badge" style="font-size:0.68rem;color:#94a3b8;font-variant-numeric:tabular-nums;">3×3: 0</span>
            <span data-role="camera" style="font-size:0.72rem;color:#cbd5e1;">Volná kamera</span>
          </span>
        </div>

        <div style="margin:6px 0 8px;display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <div style="display:flex;align-items:baseline;gap:5px;">
              <span data-role="speed" style="font-size:2.05rem;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color:#f8fafc;">0</span>
              <span style="font-size:0.88rem;color:#94a3b8;">km/h</span>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:1px;">
              <span data-role="speed-limit" style="width:32px;height:32px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:800;font-variant-numeric:tabular-nums;background:#f8fafc;color:#0f172a;border:3px solid #ef4444;box-sizing:border-box;">50</span>
              <span data-role="speed-limit-tag" style="font-size:0.62rem;color:#94a3b8;white-space:nowrap;">Limit</span>
            </div>
            <span data-role="upcoming-limit" style="display:none;padding:3px 7px;border-radius:6px;background:rgba(245,158,11,0.18);border:1px solid rgba(245,158,11,0.55);font-size:0.68rem;font-weight:700;color:#fde68a;white-space:nowrap;"></span>
          </div>
          <span data-role="doors" style="padding:4px 9px;border-radius:999px;font-size:0.7rem;font-weight:700;letter-spacing:0.04em;background:rgba(148,163,184,0.18);border:1px solid rgba(148,163,184,0.35);color:#cbd5e1;white-space:nowrap;flex-shrink:0;">
            DVEŘE ZAVŘENY
          </span>
        </div>

        <div style="margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:0.71rem;color:#94a3b8;margin-bottom:4px;">
            <span data-role="controller-label" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Stupňový řadič</span>
            <span data-role="controller-pct" style="font-variant-numeric:tabular-nums;font-weight:700;color:#cbd5e1;white-space:nowrap;">Výběh • 0 %</span>
          </div>
          <div style="position:relative;height:9px;border-radius:99px;background:rgba(148,163,184,0.22);overflow:hidden;">
            ${tickMarksHtml}
            <div data-role="controller-neg" style="position:absolute;right:50%;top:0;bottom:0;width:0%;background:#f59e0b;transition:width 65ms linear;"></div>
            <div data-role="controller-pos" style="position:absolute;left:50%;top:0;bottom:0;width:0%;background:#00b4d8;transition:width 65ms linear;"></div>
          </div>
          <div data-role="controller-notches" style="display:flex;justify-content:space-between;gap:2px;margin-top:4px;font-size:0.62rem;font-variant-numeric:tabular-nums;color:#64748b;"></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;font-size:0.72rem;">
          <div style="padding:5px 7px;border-radius:7px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.2);text-align:center;">
            <div style="color:#94a3b8;font-size:0.65rem;">Komfort</div>
            <div data-role="comfort" style="font-weight:700;color:#86efac;font-variant-numeric:tabular-nums;">100 %</div>
          </div>
          <div style="padding:5px 7px;border-radius:7px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.2);text-align:center;">
            <div style="color:#94a3b8;font-size:0.65rem;">Cestující</div>
            <div data-role="passengers" style="font-weight:700;color:#e2e8f0;font-variant-numeric:tabular-nums;">28</div>
          </div>
          <div style="padding:5px 7px;border-radius:7px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.2);text-align:center;">
            <div style="color:#94a3b8;font-size:0.65rem;">Skóre směny</div>
            <div data-role="score" style="font-weight:700;color:#38bdf8;font-variant-numeric:tabular-nums;">100 b.</div>
          </div>
        </div>

        <div style="padding:7px 10px;border-radius:8px;background:rgba(2,6,23,0.72);border:1px solid rgba(56,189,248,0.26);margin-bottom:7px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <span data-role="line-label" style="font-size:0.72rem;font-weight:700;color:#7dd3fc;">Linka 2 • Centrum</span>
            <span data-role="deviation" style="padding:1px 7px;border-radius:5px;font-size:0.72rem;font-weight:700;font-variant-numeric:tabular-nums;background:rgba(34,197,94,0.22);color:#bbf7d0;">0:00</span>
          </div>
          <div data-role="stop-cycle-msg" style="font-size:0.76rem;font-weight:600;color:#e2e8f0;">—</div>
          <div data-role="boarding-wrap" style="display:none;margin-top:5px;height:4px;border-radius:99px;background:rgba(148,163,184,0.22);overflow:hidden;">
            <div data-role="boarding-fill" style="height:100%;width:0%;background:#22c55e;transition:width 80ms linear;"></div>
          </div>
        </div>

        <div data-role="announcement" style="padding:6px 10px;border-radius:8px;background:rgba(2,6,23,0.72);border:1px solid rgba(245,158,11,0.35);font-size:0.8rem;font-weight:600;color:#fcd34d;margin-bottom:7px;">
          Příští zastávka: —
        </div>

        <div data-role="switch-box" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:rgba(2,6,23,0.68);border:1px solid rgba(56,189,248,0.28);margin-bottom:7px;">
          <span data-role="switch-text" style="font-size:0.77rem;color:#cbd5e1;">Výhybka: —</span>
          <span data-role="switch-dir" style="padding:2px 8px;border-radius:6px;font-size:0.74rem;font-weight:700;background:rgba(56,189,248,0.18);color:#e0f2fe;white-space:nowrap;">—</span>
        </div>

        <div data-role="signal-box" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 10px;border-radius:8px;background:rgba(2,6,23,0.68);border:1px solid rgba(148,163,184,0.25);margin-bottom:7px;">
          <div style="min-width:0;">
            <div data-role="signal-text" style="font-size:0.77rem;font-weight:600;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Čočky: volná trať</div>
            <div data-role="signal-sub" style="font-size:0.68rem;color:#94a3b8;">Návěstidlo (>180 m)</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,8px);grid-template-rows:repeat(2,8px);gap:3px 4px;padding:4px 6px;border-radius:6px;background:#090d16;border:1px solid rgba(148,163,184,0.35);flex-shrink:0;">
            <span data-role="cocky-tl" style="width:8px;height:8px;border-radius:50%;background:#1e293b;"></span>
            <span data-role="cocky-tc" style="width:8px;height:8px;border-radius:50%;background:#1e293b;"></span>
            <span data-role="cocky-tr" style="width:8px;height:8px;border-radius:50%;background:#1e293b;"></span>
            <span></span>
            <span data-role="cocky-bc" style="width:8px;height:8px;border-radius:50%;background:#1e293b;"></span>
            <span></span>
          </div>
        </div>

        <div data-role="violation-box" style="display:none;padding:5px 10px;border-radius:8px;background:rgba(127,29,29,0.55);border:1px solid rgba(248,113,113,0.7);font-size:0.74rem;font-weight:700;color:#fecaca;margin-bottom:7px;"></div>

        <div style="display:flex;gap:6px;margin-bottom:7px;">
          <button type="button" data-role="mode-free" style="flex:1;pointer-events:auto;cursor:pointer;padding:4px 8px;border-radius:7px;font-size:0.73rem;font-weight:600;border:1px solid rgba(56,189,248,0.55);background:rgba(14,116,144,0.35);color:#f8fafc;">
            Volná jízda
          </button>
          <button type="button" data-role="mode-nav" style="flex:1;pointer-events:auto;cursor:pointer;padding:4px 8px;border-radius:7px;font-size:0.73rem;font-weight:600;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.55);color:#cbd5e1;">
            Navigace na cíl
          </button>
        </div>

        <div data-role="nav-panel" style="display:none;padding:7px 9px;border-radius:8px;background:rgba(2,6,23,0.68);border:1px solid rgba(148,163,184,0.25);margin-bottom:7px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
            <label style="font-size:0.72rem;color:#94a3b8;white-space:nowrap;">Cíl trasy:</label>
            <select data-role="dest-select" style="flex:1;pointer-events:auto;padding:3px 6px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid rgba(56,189,248,0.4);font-size:0.74rem;"></select>
          </div>
          <div data-role="nav-hint" style="font-size:0.74rem;font-weight:600;color:#fcd34d;line-height:1.3;"></div>
        </div>

        <div data-role="stop" style="font-size:0.76rem;color:#cbd5e1;">
          Nejbližší zastávka: —
        </div>
        <div data-role="hint" style="display:none;margin-top:5px;font-size:0.74rem;font-weight:600;color:#fca5a5;"></div>
      </div>

      <div style="max-width:calc(100vw - 32px);display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:8px 13px;border-radius:10px;background:rgba(15,23,42,0.84);backdrop-filter:blur(6px);border:1px solid rgba(148,163,184,0.24);font-size:0.76rem;color:#cbd5e1;box-sizing:border-box;">
        <span data-role="hud-shortcuts" style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;"></span>
        <button type="button" data-role="bell-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(244,114,182,0.5);background:rgba(219,39,119,0.2);color:#fce7f3;font-size:0.74rem;font-weight:600;">
          Zvonek (H)
        </button>
        <button type="button" data-role="switch-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(52,211,153,0.55);background:rgba(16,185,129,0.22);color:#d1fae5;font-size:0.74rem;font-weight:600;">
          Výhybka (G)
        </button>
        <button type="button" data-role="doors-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(251,191,36,0.45);background:rgba(217,119,6,0.22);color:#fef3c7;font-size:0.74rem;font-weight:600;">
          Dveře (E)
        </button>
        <button type="button" data-role="cam-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(56,189,248,0.45);background:rgba(0,153,184,0.25);color:#e0f2fe;font-size:0.74rem;font-weight:600;">
          Kamera (C)
        </button>
        <button type="button" data-role="map-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(56,189,248,0.45);background:rgba(30,41,59,0.75);color:#bae6fd;font-size:0.74rem;font-weight:600;">
          Mapa (M)
        </button>
        <button type="button" data-role="time-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(250,204,21,0.45);background:rgba(202,138,4,0.22);color:#fef08a;font-size:0.74rem;font-weight:600;">
          Den (N)
        </button>
        <button type="button" data-role="lights-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(253,224,71,0.45);background:rgba(234,179,8,0.18);color:#fef9c3;font-size:0.74rem;font-weight:600;">
          Světla (L)
        </button>
        <button type="button" data-role="menu-btn" style="pointer-events:auto;cursor:pointer;padding:4px 9px;border-radius:6px;border:1px solid rgba(167,139,250,0.55);background:rgba(109,40,217,0.25);color:#ede9fe;font-size:0.74rem;font-weight:600;">
          Menu (Esc)
        </button>
      </div>
    `;

    container.appendChild(this.root);
    this.speedEl = this.root.querySelector('[data-role="speed"]')!;
    this.speedLimitEl = this.root.querySelector('[data-role="speed-limit"]')!;
    this.speedLimitTagEl = this.root.querySelector('[data-role="speed-limit-tag"]')!;
    this.upcomingLimitEl = this.root.querySelector('[data-role="upcoming-limit"]')!;
    this.cameraEl = this.root.querySelector('[data-role="camera"]')!;
    this.chunksBadgeEl = this.root.querySelector('[data-role="chunks-badge"]')!;
    this.doorsBadgeEl = this.root.querySelector('[data-role="doors"]')!;
    this.controllerLabelEl = this.root.querySelector('[data-role="controller-label"]')!;
    this.controllerPctEl = this.root.querySelector('[data-role="controller-pct"]')!;
    this.controllerPosEl = this.root.querySelector('[data-role="controller-pos"]')!;
    this.controllerNegEl = this.root.querySelector('[data-role="controller-neg"]')!;
    this.controllerNotchRowEl = this.root.querySelector('[data-role="controller-notches"]')!;
    this.comfortEl = this.root.querySelector('[data-role="comfort"]')!;
    this.passengersEl = this.root.querySelector('[data-role="passengers"]')!;
    this.scoreEl = this.root.querySelector('[data-role="score"]')!;
    this.lineLabelEl = this.root.querySelector('[data-role="line-label"]')!;
    this.deviationBadgeEl = this.root.querySelector('[data-role="deviation"]')!;
    this.stopCycleMsgEl = this.root.querySelector('[data-role="stop-cycle-msg"]')!;
    this.boardingBarWrapEl = this.root.querySelector('[data-role="boarding-wrap"]')!;
    this.boardingBarFillEl = this.root.querySelector('[data-role="boarding-fill"]')!;
    this.announcementEl = this.root.querySelector('[data-role="announcement"]')!;
    this.switchBoxEl = this.root.querySelector('[data-role="switch-box"]')!;
    this.switchTextEl = this.root.querySelector('[data-role="switch-text"]')!;
    this.switchDirBadgeEl = this.root.querySelector('[data-role="switch-dir"]')!;
    this.signalBoxEl = this.root.querySelector('[data-role="signal-box"]')!;
    this.signalTextEl = this.root.querySelector('[data-role="signal-text"]')!;
    this.signalSubEl = this.root.querySelector('[data-role="signal-sub"]')!;
    this.cockyTlEl = this.root.querySelector('[data-role="cocky-tl"]')!;
    this.cockyTcEl = this.root.querySelector('[data-role="cocky-tc"]')!;
    this.cockyTrEl = this.root.querySelector('[data-role="cocky-tr"]')!;
    this.cockyBcEl = this.root.querySelector('[data-role="cocky-bc"]')!;
    this.violationEl = this.root.querySelector('[data-role="violation-box"]')!;
    this.modeFreeBtn = this.root.querySelector('[data-role="mode-free"]')!;
    this.modeNavBtn = this.root.querySelector('[data-role="mode-nav"]')!;
    this.navPanelEl = this.root.querySelector('[data-role="nav-panel"]')!;
    this.destSelectEl = this.root.querySelector('[data-role="dest-select"]')!;
    this.navHintEl = this.root.querySelector('[data-role="nav-hint"]')!;
    this.stopEl = this.root.querySelector('[data-role="stop"]')!;
    this.hintEl = this.root.querySelector('[data-role="hint"]')!;
    this.shortcutsEl = this.root.querySelector('[data-role="hud-shortcuts"]')!;
    this.camBtn = this.root.querySelector('[data-role="cam-btn"]')!;
    this.doorsBtn = this.root.querySelector('[data-role="doors-btn"]')!;
    this.switchBtn = this.root.querySelector('[data-role="switch-btn"]')!;
    this.bellBtn = this.root.querySelector('[data-role="bell-btn"]')!;
    this.menuBtn = this.root.querySelector('[data-role="menu-btn"]')!;
    this.mapBtn = this.root.querySelector('[data-role="map-btn"]')!;
    this.timeBtn = this.root.querySelector('[data-role="time-btn"]')!;
    this.lightsBtn = this.root.querySelector('[data-role="lights-btn"]')!;

    this.setKeyBindings(this.keyBindings);

    this.camBtn.addEventListener('click', callbacks.onToggleCamera);
    this.doorsBtn.addEventListener('click', callbacks.onToggleDoors);
    this.switchBtn.addEventListener('click', callbacks.onToggleSwitch);
    this.bellBtn.addEventListener('click', callbacks.onRingBell);
    this.menuBtn.addEventListener('click', callbacks.onOpenMenu);
    this.mapBtn.addEventListener('click', callbacks.onToggleMinimap);
    this.timeBtn.addEventListener('click', callbacks.onCycleTimeOfDay);
    this.lightsBtn.addEventListener('click', callbacks.onCycleHeadlights);
    this.modeFreeBtn.addEventListener('click', () => callbacks.onDriveModeChange('free'));
    this.modeNavBtn.addEventListener('click', () => callbacks.onDriveModeChange('navigation'));
    this.destSelectEl.addEventListener('change', () => {
      callbacks.onSelectDestination(this.destSelectEl.value);
      this.destSelectEl.blur();
    });
  }

  setKeyBindings(bindings: KeyBindingMap): void {
    this.keyBindings = { ...bindings };
    const k = (id: keyof KeyBindingMap): string => formatKeyCodeLabel(this.keyBindings[id]);
    this.shortcutsEl.innerHTML = [
      `<span><b>${k('controllerUp')}</b> krok +</span>`,
      `<span><b>${k('controllerDown')}</b> krok −</span>`,
      `<span><b>${k('controllerNeutral')}</b> výběh 0 %</span>`,
      `<span><b>${k('emergencyBrake')}</b> mag. brzda</span>`,
      `<span><b>${k('toggleDoors')}</b> dveře</span>`,
      `<span><b>${k('toggleSwitch')}</b> výhybka</span>`,
      `<span><b>${k('ringBell')}</b> zvonek</span>`,
      `<span><b>${k('toggleCamera')}</b> kamera</span>`,
    ].join('');

    this.bellBtn.textContent = `Zvonek (${k('ringBell')})`;
    this.switchBtn.textContent = `Výhybka (${k('toggleSwitch')})`;
    this.doorsBtn.textContent = `Dveře (${k('toggleDoors')})`;
    this.camBtn.textContent = `Kamera (${k('toggleCamera')})`;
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
    this.speedEl.style.color = snapshot.overspeed ? '#fca5a5' : '#f8fafc';

    this.speedLimitEl.textContent = String(Math.round(snapshot.speedLimitKmh));
    if (snapshot.overspeed) {
      this.speedLimitEl.style.background = '#dc2626';
      this.speedLimitEl.style.color = '#ffffff';
      this.speedLimitEl.style.borderColor = '#fca5a5';
      this.speedLimitTagEl.textContent = 'PŘEKROČENO!';
      this.speedLimitTagEl.style.color = '#fca5a5';
    } else if (snapshot.speedLimitGraceActive) {
      this.speedLimitEl.style.background = '#f8fafc';
      this.speedLimitEl.style.color = '#0f172a';
      this.speedLimitEl.style.borderColor = '#f59e0b';
      this.speedLimitTagEl.textContent = 'Ochranná lhůta';
      this.speedLimitTagEl.style.color = '#fcd34d';
    } else {
      this.speedLimitEl.style.background = '#f8fafc';
      this.speedLimitEl.style.color = '#0f172a';
      this.speedLimitEl.style.borderColor = '#ef4444';
      this.speedLimitTagEl.textContent = snapshot.inSwitchOrCurveZone
        ? snapshot.speedLimitKmh <= 15
          ? 'Výhybka/ostrý'
          : 'Oblouk'
        : 'Limit';
      this.speedLimitTagEl.style.color = snapshot.inSwitchOrCurveZone ? '#fbbf24' : '#94a3b8';
    }

    if (snapshot.upcomingSpeedLimit) {
      const u = snapshot.upcomingSpeedLimit;
      const reasonTxt = u.reason === 'switch' ? 'výh.' : 'obl.';
      this.upcomingLimitEl.style.display = 'inline-block';
      this.upcomingLimitEl.textContent = `↓ ${u.limitKmh} km/h za ${u.distanceMeters} m (${reasonTxt})`;
    } else {
      this.upcomingLimitEl.style.display = 'none';
    }

    this.cameraEl.textContent =
      snapshot.cameraMode === 'cab' ? 'Kabina řidiče' : 'Volná kamera';
    this.chunksBadgeEl.textContent = `Chunky: ${snapshot.loadedChunks}`;

    if (snapshot.doorPhase === 'closing') {
      this.doorsBadgeEl.textContent = 'ZAVÍRÁNÍ DVEŘÍ';
      this.doorsBadgeEl.style.background = 'rgba(245,158,11,0.28)';
      this.doorsBadgeEl.style.borderColor = 'rgba(251,191,36,0.75)';
      this.doorsBadgeEl.style.color = '#fef3c7';
    } else if (snapshot.doorsOpen) {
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

    // Bipolar stepped controller bar (-100%..+100%, 9 discrete notches)
    const notch = getControllerNotchSpec(snapshot.controllerNotchIndex);
    const barPct = Math.round(snapshot.controller * 100);
    if (snapshot.magneticBrakeActive) {
      this.controllerLabelEl.textContent = 'Elektromagnetická brzda';
      this.controllerPctEl.textContent = 'MAG • -100 %';
      this.controllerPctEl.style.color = '#fca5a5';
      this.controllerNegEl.style.width = '50%';
      this.controllerNegEl.style.background = '#ef4444';
      this.controllerPosEl.style.width = '0%';
    } else if (notch.index > 0 || barPct > 0) {
      this.controllerLabelEl.textContent = 'Řadič — tah motorů';
      this.controllerPctEl.textContent = notch.index > 0 ? notch.displayLabel : `+${barPct} %`;
      this.controllerPctEl.style.color = '#7dd3fc';
      const activeWidth = notch.index > 0 ? Math.abs(notch.value) * 50 : Math.min(50, (barPct / 100) * 50);
      this.controllerPosEl.style.width = `${activeWidth}%`;
      this.controllerNegEl.style.width = '0%';
    } else if (notch.index < 0 || barPct < 0) {
      this.controllerLabelEl.textContent = snapshot.reversing
        ? 'Řadič — zpátečka'
        : 'Řadič — EDB brzda';
      this.controllerPctEl.textContent = notch.index < 0 ? notch.displayLabel : `${barPct} %`;
      this.controllerPctEl.style.color = '#fcd34d';
      const activeWidth = notch.index < 0 ? Math.abs(notch.value) * 50 : Math.min(50, (Math.abs(barPct) / 100) * 50);
      this.controllerNegEl.style.width = `${activeWidth}%`;
      this.controllerNegEl.style.background = '#f59e0b';
      this.controllerPosEl.style.width = '0%';
    } else {
      this.controllerLabelEl.textContent = 'Stupňový řadič';
      this.controllerPctEl.textContent = 'Výběh • 0 %';
      this.controllerPctEl.style.color = '#cbd5e1';
      this.controllerPosEl.style.width = '0%';
      this.controllerNegEl.style.width = '0%';
    }

    this.controllerNotchRowEl.innerHTML = CONTROLLER_NOTCHES.map((n) => {
      const isActive = !snapshot.magneticBrakeActive && n.index === notch.index;
      const color = isActive
        ? n.index > 0
          ? '#38bdf8'
          : n.index < 0
            ? '#fbbf24'
            : '#f8fafc'
        : '#64748b';
      const bg = isActive ? 'rgba(56,189,248,0.16)' : 'transparent';
      const weight = isActive ? '800' : '500';
      return `<span style="padding:1px 4px;border-radius:4px;background:${bg};color:${color};font-weight:${weight};">${n.index === 0 ? '0' : n.code}</span>`;
    }).join('');

    // Comfort, passengers, score
    const comfortInt = Math.round(snapshot.comfort);
    this.comfortEl.textContent = `${comfortInt} %`;
    this.comfortEl.style.color =
      comfortInt >= 80 ? '#86efac' : comfortInt >= 50 ? '#fcd34d' : '#fca5a5';
    this.passengersEl.textContent = String(snapshot.passengerCount);
    this.scoreEl.textContent =
      snapshot.violationsCount > 0
        ? `${snapshot.driverScore} b. (${snapshot.violationsCount}× !)`
        : `${snapshot.driverScore} b.`;
    this.scoreEl.style.color = snapshot.violationsCount > 0 ? '#fca5a5' : '#38bdf8';

    // Upcoming Czech tram signal ("čočky")
    const setDot = (el: HTMLElement, on: boolean): void => {
      el.style.background = on ? '#fef9c3' : '#1e293b';
      el.style.boxShadow = on ? '0 0 6px #fde047' : 'none';
    };
    if (snapshot.upcomingSignal) {
      const sig = snapshot.upcomingSignal;
      const isStop = sig.aspect === 'stop';
      this.signalTextEl.textContent = `Čočky: ${formatTramSignalLabel(sig.aspect)} (${sig.distanceMeters} m)`;
      this.signalTextEl.style.color = isStop ? '#fecaca' : '#bbf7d0';
      this.signalSubEl.textContent = sig.intersectionName;
      this.signalBoxEl.style.borderColor = isStop
        ? 'rgba(239,68,68,0.7)'
        : 'rgba(74,222,128,0.5)';
      setDot(this.cockyTlEl, sig.dots.topLeft);
      setDot(this.cockyTcEl, sig.dots.topCenter);
      setDot(this.cockyTrEl, sig.dots.topRight);
      setDot(this.cockyBcEl, sig.dots.bottomCenter);
    } else {
      this.signalTextEl.textContent = 'Čočky: volná trať';
      this.signalTextEl.style.color = '#cbd5e1';
      this.signalSubEl.textContent = 'Žádné návěstidlo do 180 m';
      this.signalBoxEl.style.borderColor = 'rgba(148,163,184,0.24)';
      setDot(this.cockyTlEl, false);
      setDot(this.cockyTcEl, false);
      setDot(this.cockyTrEl, false);
      setDot(this.cockyBcEl, false);
    }

    if (snapshot.lastViolationText) {
      this.violationEl.style.display = 'block';
      this.violationEl.textContent = `⚠ Přestupek (-25 b.): ${snapshot.lastViolationText}`;
    } else if (snapshot.violationsCount > 0) {
      this.violationEl.style.display = 'block';
      this.violationEl.textContent = `Dopravní přestupky: ${snapshot.violationsCount}`;
    } else {
      this.violationEl.style.display = 'none';
      this.violationEl.textContent = '';
    }

    // Timetable & stop cycle strip
    this.lineLabelEl.textContent = snapshot.lineLabel;
    this.deviationBadgeEl.textContent = snapshot.formattedDeviation;
    if (snapshot.scheduleDeviationSec > 15) {
      this.deviationBadgeEl.style.background = 'rgba(239,68,68,0.26)';
      this.deviationBadgeEl.style.color = '#fecaca';
    } else if (snapshot.scheduleDeviationSec < -5) {
      this.deviationBadgeEl.style.background = 'rgba(56,189,248,0.24)';
      this.deviationBadgeEl.style.color = '#bae6fd';
    } else {
      this.deviationBadgeEl.style.background = 'rgba(34,197,94,0.22)';
      this.deviationBadgeEl.style.color = '#bbf7d0';
    }

    this.stopCycleMsgEl.textContent = snapshot.stopCycleMessage;
    this.stopCycleMsgEl.style.color =
      snapshot.stopCyclePhase === 'ready_to_close'
        ? '#86efac'
        : snapshot.stopCyclePhase === 'in_zone_ready' || snapshot.stopCyclePhase === 'boarding'
          ? '#fde68a'
          : '#e2e8f0';

    if (snapshot.stopCyclePhase === 'boarding' && snapshot.boardingTotalSec > 0) {
      const progress = Math.max(
        0,
        Math.min(100, (1 - snapshot.boardingRemainingSec / snapshot.boardingTotalSec) * 100)
      );
      this.boardingBarWrapEl.style.display = 'block';
      this.boardingBarFillEl.style.width = `${progress.toFixed(1)}%`;
    } else {
      this.boardingBarWrapEl.style.display = 'none';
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

    const keyMap = this.keyBindings;
    this.mapBtn.textContent = snapshot.minimapVisible
      ? `Mapa ON (${formatKeyCodeLabel(keyMap.toggleMinimap)})`
      : `Mapa OFF (${formatKeyCodeLabel(keyMap.toggleMinimap)})`;
    this.timeBtn.textContent = `${LIGHTING_PRESETS[snapshot.timeOfDay].label} (${formatKeyCodeLabel(keyMap.cycleTimeOfDay)})`;
    this.lightsBtn.textContent = `${formatHeadlightLabel(snapshot.headlightMode)} (${formatKeyCodeLabel(keyMap.cycleHeadlights)})`;

    if (snapshot.hintText) {
      this.hintEl.style.display = 'block';
      this.hintEl.textContent = snapshot.hintText;
    } else {
      this.hintEl.style.display = 'none';
      this.hintEl.textContent = '';
    }
  }

  dispose(): void {
    this.root.remove();
  }
}
