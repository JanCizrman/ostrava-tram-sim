import {
  ATMOSPHERE_ORDER,
  ATMOSPHERE_PRESETS,
  CONTROLLER_NOTCHES,
  DEFAULT_KEY_BINDINGS,
  GRAPHICS_PRESET_ORDER,
  GRAPHICS_PRESETS,
  classifyScheduleDeviation,
  formatCzkAmount,
  formatHeadlightLabel,
  formatKeyCodeLabel,
  formatSwitchDirectionArrow,
  formatSwitchDirectionLabel,
  formatTramSignalLabel,
  getControllerNotchSpec,
  type AtmosphereId,
  type DoorPhase,
  type GraphicsPresetId,
  type HeadlightMode,
  type KeyBindingMap,
  type StopCyclePhase,
  type TimeOfDay,
  type UpcomingSpeedLimitInfo,
  type UpcomingSwitchInfo,
  type UpcomingTramSignal,
} from '../core/index.ts';
import type { CameraMode } from '../render/cameraController.ts';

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
  readonly nextScheduledStopDistanceMeters: number | null;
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
  readonly atmosphere: AtmosphereId;
  readonly isSlippery: boolean;
  readonly christmasLights: boolean;
  readonly audioMuted: boolean;
  readonly graphicsPreset: GraphicsPresetId;
  readonly fps: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly headlightMode: HeadlightMode;
  readonly minimapVisible: boolean;
  readonly tramDisplayName?: string;
  readonly dispecerTakeover?: {
    readonly active: boolean;
    readonly earningsCzk: number;
    readonly vehicleLabel: string;
  } | null;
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
  readonly onSelectAtmosphere: (atmosphere: AtmosphereId) => void;
  readonly onToggleChristmasLights: () => void;
  readonly onToggleMute: () => void;
  readonly onSelectGraphicsPreset: (preset: GraphicsPresetId) => void;
  readonly onCycleHeadlights: () => void;
  readonly onControllerStepUp: () => void;
  readonly onControllerStepDown: () => void;
  readonly onControllerNeutral: () => void;
  readonly onEmergencyBrakeChange: (active: boolean) => void;
  readonly onReturnToDispecer?: () => void;
  readonly onTouchModeChange?: (enabled: boolean) => void;
}

const HUD_STYLE_ID = 'tsw-hud-styles';
const SPEEDO_RADIUS = 44;
const SPEEDO_CIRC = 2 * Math.PI * SPEEDO_RADIUS;
const SPEEDO_ARC = SPEEDO_CIRC * 0.75; // 270 deg sweep
const SPEEDO_MAX_KMH = 80;

const NOTCHES_TOP_TO_BOTTOM = [...CONTROLLER_NOTCHES].sort((a, b) => b.index - a.index);

function ensureHudStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(HUD_STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = HUD_STYLE_ID;
  style.textContent = `
    .tsw-hud-root {
      position: fixed;
      inset: 0;
      z-index: 100;
      pointer-events: none;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #e2e8f0;
      user-select: none;
      box-sizing: border-box;
    }
    .tsw-glass {
      background: rgba(10, 18, 28, 0.74);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(94, 234, 212, 0.2);
      border-radius: 12px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.44);
      box-sizing: border-box;
    }

    /* 1. Top center BUSE strip + context bar */
    .tsw-top-wrap {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      max-width: calc(100vw - 450px);
      transform-origin: top center;
    }
    .tsw-buse-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 16px;
      border-top: 3px solid #2dd4bf;
      white-space: nowrap;
      max-width: 100%;
      overflow: hidden;
      box-sizing: border-box;
      font-size: clamp(11px, 0.88vw, 13px);
      font-variant-numeric: tabular-nums;
    }
    .tsw-buse-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tsw-buse-sep {
      width: 1px;
      height: 16px;
      background: rgba(148, 163, 184, 0.25);
      flex-shrink: 0;
    }
    .tsw-line-title {
      font-weight: 800;
      letter-spacing: 0.03em;
      color: #f8fafc;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    [data-role="next-stop"] {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tsw-switch-pill {
      pointer-events: auto;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 7px;
      border: 1px solid rgba(45, 212, 191, 0.35);
      background: rgba(15, 32, 46, 0.72);
      color: #e2e8f0;
      font-size: inherit;
      font-weight: 700;
      font-family: inherit;
      transition: background 120ms ease, border-color 120ms ease;
    }
    .tsw-switch-pill:hover {
      background: rgba(45, 212, 191, 0.18);
      border-color: rgba(45, 212, 191, 0.65);
    }

    .tsw-context-strip {
      display: none;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: center;
      padding: 6px 13px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      max-width: 100%;
    }
    .tsw-ctx-stop {
      display: none;
      align-items: center;
      gap: 8px;
      color: #e2e8f0;
    }
    .tsw-ctx-bar {
      width: 96px;
      height: 5px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.25);
      overflow: hidden;
    }
    .tsw-ctx-fill {
      height: 100%;
      width: 0%;
      background: #2dd4bf;
      transition: width 80ms linear;
    }
    .tsw-ctx-pill {
      display: none;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 700;
    }
    .tsw-atmo-bar {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border-radius: 999px;
      pointer-events: auto;
      flex-wrap: wrap;
      justify-content: center;
    }
    .tsw-atmo-btn {
      cursor: pointer;
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(15, 23, 42, 0.65);
      color: #cbd5e1;
      font-size: 11.5px;
      font-weight: 700;
      font-family: inherit;
      transition: all 120ms ease;
    }
    .tsw-atmo-btn:hover {
      border-color: rgba(56, 189, 248, 0.6);
      color: #f8fafc;
    }
    .tsw-atmo-btn.is-active {
      background: rgba(14, 116, 144, 0.45);
      border-color: rgba(45, 212, 191, 0.85);
      color: #ffffff;
    }
    .tsw-dev-overlay {
      position: fixed;
      top: 14px;
      left: 16px;
      padding: 8px 11px;
      border-radius: 10px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11.5px;
      line-height: 1.45;
      color: #e2e8f0;
      background: rgba(8, 13, 24, 0.84);
      border: 1px solid rgba(56, 189, 248, 0.45);
      display: none;
      pointer-events: none;
      white-space: pre;
    }

    /* 2. Bottom-left driver desk */
    .tsw-driver-card {
      position: fixed;
      left: 16px;
      bottom: 16px;
      padding: 12px 14px 10px;
      display: flex;
      gap: 14px;
      align-items: stretch;
      transform-origin: bottom left;
    }
    .tsw-lever-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding-right: 12px;
      border-right: 1px solid rgba(148, 163, 184, 0.16);
      min-width: 102px;
    }
    .tsw-lever-body {
      display: flex;
      align-items: stretch;
      gap: 8px;
    }
    .tsw-lever-rail {
      position: relative;
      width: 8px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.18);
      border: 1px solid rgba(148, 163, 184, 0.2);
      margin: 4px 0;
    }
    .tsw-lever-thumb {
      position: absolute;
      left: 50%;
      width: 14px;
      height: 9px;
      border-radius: 4px;
      transform: translate(-50%, -50%);
      background: #f8fafc;
      box-shadow: 0 0 8px rgba(45, 212, 191, 0.6);
      transition: top 70ms ease-out, background 120ms ease;
    }
    .tsw-notch-list {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2px;
      font-size: 10.5px;
      font-variant-numeric: tabular-nums;
      line-height: 1.25;
    }
    .tsw-notch-row {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 1px 5px;
      border-radius: 4px;
      color: #64748b;
      font-weight: 500;
      white-space: nowrap;
    }
    .tsw-lever-caption {
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #cbd5e1;
      text-align: center;
    }

    .tsw-speedo-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 162px;
    }
    .tsw-speedo-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tsw-speedo-box {
      position: relative;
      width: 112px;
      height: 98px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .tsw-speedo-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .tsw-speed-val {
      font-size: 32px;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: #f8fafc;
      margin-top: 6px;
    }
    .tsw-speed-unit {
      font-size: 10.5px;
      font-weight: 600;
      color: #94a3b8;
      margin-top: 2px;
    }
    .tsw-limit-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .tsw-limit-sign {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      background: #f8fafc;
      color: #0f172a;
      border: 3.5px solid #ef4444;
      box-sizing: border-box;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    .tsw-limit-tag {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      white-space: nowrap;
    }
    .tsw-next-limit {
      display: none;
      padding: 1px 6px;
      border-radius: 5px;
      background: rgba(245, 158, 11, 0.2);
      border: 1px solid rgba(251, 191, 36, 0.55);
      color: #fde68a;
      font-size: 10px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .tsw-doors-btn {
      pointer-events: auto;
      cursor: pointer;
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      font-family: inherit;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(148, 163, 184, 0.16);
      color: #cbd5e1;
      transition: filter 120ms ease;
    }
    .tsw-doors-btn:hover {
      filter: brightness(1.15);
    }
    .tsw-tram-footer {
      font-size: 9.5px;
      letter-spacing: 0.05em;
      color: #64748b;
      font-weight: 600;
      text-align: center;
      white-space: nowrap;
    }

    /* 3. Top-right signal & shift telemetry card */
    .tsw-telemetry-card {
      position: fixed;
      top: 14px;
      right: 16px;
      width: 204px;
      padding: 11px 13px;
      display: flex;
      flex-direction: column;
      gap: 9px;
      transform-origin: top right;
    }
    .tsw-sig-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tsw-sig-title {
      font-size: 12.5px;
      font-weight: 700;
      color: #e2e8f0;
      line-height: 1.2;
    }
    .tsw-sig-sub {
      font-size: 10.5px;
      color: #94a3b8;
      margin-top: 2px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 132px;
    }
    .tsw-tel-divider {
      height: 1px;
      background: rgba(148, 163, 184, 0.16);
    }
    .tsw-stat-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .tsw-stat-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .tsw-stat-lbl {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #94a3b8;
      font-weight: 600;
    }
    .tsw-stat-val {
      font-weight: 800;
      color: #f8fafc;
    }

    /* 4. Bottom-center utility pills & collapsible controls */
    .tsw-utility-wrap {
      position: fixed;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      z-index: 115;
      transform-origin: bottom center;
    }
    .tsw-help-popover {
      display: none;
      flex-direction: column;
      gap: 8px;
      padding: 11px 14px;
      max-width: min(560px, calc(100vw - 380px));
      max-height: calc(100vh - 180px);
      overflow-y: auto;
      font-size: 11.5px;
    }
    .tsw-shortcuts-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 12px;
      color: #cbd5e1;
      justify-content: center;
    }
    .tsw-shortcuts-grid b {
      color: #5eead4;
      font-weight: 700;
    }
    .tsw-actions-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      align-items: center;
    }
    .tsw-pill-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .tsw-btn {
      pointer-events: auto;
      cursor: pointer;
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.78);
      color: #e2e8f0;
      font-size: 11.5px;
      font-weight: 600;
      font-family: inherit;
      backdrop-filter: blur(8px);
      transition: background 120ms ease, border-color 120ms ease;
    }
    .tsw-btn:hover {
      background: rgba(30, 41, 59, 0.92);
      border-color: rgba(45, 212, 191, 0.55);
    }
    .tsw-select {
      pointer-events: auto;
      padding: 4px 7px;
      border-radius: 6px;
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(45, 212, 191, 0.4);
      font-size: 11.5px;
      font-family: inherit;
      max-width: 185px;
    }
    .tsw-muted-meta {
      font-size: 10.5px;
      color: #64748b;
      text-align: center;
    }

    .tsw-touch-toggle.is-active {
      background: rgba(13, 148, 136, 0.42);
      border-color: rgba(45, 212, 191, 0.85);
      color: #ffffff;
    }
    .tsw-touch-pad {
      position: fixed;
      z-index: 108;
      display: none;
      flex-direction: column;
      gap: 7px;
      padding: 10px;
      pointer-events: auto;
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
    }
    .tsw-touch-drive-pad {
      left: 16px;
      bottom: 242px;
      min-width: 158px;
    }
    .tsw-touch-action-pad {
      right: 16px;
      bottom: 242px;
    }
    .tsw-touch-drive-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(44px, 1fr));
      gap: 6px;
    }
    .tsw-touch-action-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(84px, 1fr));
      gap: 7px;
    }
    .tsw-touch-btn {
      pointer-events: auto;
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 48px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(15, 28, 42, 0.82);
      color: #f8fafc;
      font-family: inherit;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      transition: transform 80ms ease, background 120ms ease, border-color 120ms ease;
    }
    .tsw-touch-btn:active {
      transform: scale(0.96);
    }
    .tsw-touch-btn small {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
    }
    .tsw-touch-stop {
      grid-column: span 3;
      min-height: 40px;
      background: linear-gradient(180deg, rgba(220, 38, 38, 0.86), rgba(153, 27, 27, 0.92));
      border-color: rgba(252, 165, 165, 0.65);
      color: #ffffff;
      letter-spacing: 0.04em;
    }
    .tsw-touch-stop.is-engaged {
      background: linear-gradient(180deg, #ef4444, #b91c1c);
      box-shadow: 0 0 16px rgba(239, 68, 68, 0.65);
    }
    .tsw-touch-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10.5px;
      font-weight: 700;
      color: #94a3b8;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    @media (max-width: 1400px) {
      .tsw-top-wrap {
        max-width: calc(100vw - 410px);
      }
      .tsw-buse-bar {
        gap: 8px;
        padding: 7px 12px;
      }
    }
    @media (max-height: 800px) {
      .tsw-top-wrap {
        transform: translateX(-50%) scale(0.88);
      }
      .tsw-driver-card {
        transform: scale(0.86);
      }
      .tsw-telemetry-card {
        transform: scale(0.88);
      }
      .tsw-utility-wrap {
        transform: translateX(-50%) scale(0.88);
      }
    }
  `;
  document.head.appendChild(style);
}

export class TramHud {
  private readonly root: HTMLDivElement;

  // Top BUSE bar + context strip
  private readonly takeoverBarEl: HTMLElement;
  private readonly takeoverStatusTextEl: HTMLElement;
  private readonly returnToDispecerBtn: HTMLButtonElement;
  private readonly lineLabelEl: HTMLElement;
  private readonly nextStopEl: HTMLElement;
  private readonly deviationBadgeEl: HTMLElement;
  private readonly switchTopBtn: HTMLButtonElement;
  private readonly contextStripEl: HTMLElement;
  private readonly ctxStopEl: HTMLElement;
  private readonly stopCycleMsgEl: HTMLElement;
  private readonly boardingBarWrapEl: HTMLElement;
  private readonly boardingBarFillEl: HTMLElement;
  private readonly ctxUpcomingEl: HTMLElement;
  private readonly ctxViolationEl: HTMLElement;
  private readonly ctxNavEl: HTMLElement;
  private readonly ctxHintEl: HTMLElement;
  private readonly ctxSlipperyEl: HTMLElement;
  private readonly atmosphereButtons = new Map<AtmosphereId, HTMLButtonElement>();
  private readonly christmasToggleBtn: HTMLButtonElement;
  private readonly muteToggleBtn: HTMLButtonElement;
  private readonly devOverlayEl: HTMLElement;
  private devOverlayVisible = false;
  private readonly isTouchCapableDevice: boolean;
  private readonly helpTouchToggleBtn: HTMLButtonElement;
  private readonly graphicsPresetButtons = new Map<GraphicsPresetId, HTMLButtonElement>();

  // Bottom-left driver desk
  private readonly leverThumbEl: HTMLElement;
  private readonly notchRowEls = new Map<number, HTMLElement>();
  private readonly leverCaptionEl: HTMLElement;
  private readonly speedArcEl: SVGCircleElement;
  private readonly speedEl: HTMLElement;
  private readonly speedLimitEl: HTMLElement;
  private readonly speedLimitTagEl: HTMLElement;
  private readonly upcomingLimitEl: HTMLElement;
  private readonly doorsBtn: HTMLButtonElement;
  private readonly tramFooterEl: HTMLElement;

  // Top-right signal & telemetry card
  private readonly cockyTlEl: SVGCircleElement;
  private readonly cockyTcEl: SVGCircleElement;
  private readonly cockyTrEl: SVGCircleElement;
  private readonly cockyBcEl: SVGCircleElement;
  private readonly signalTextEl: HTMLElement;
  private readonly signalSubEl: HTMLElement;
  private readonly comfortEl: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly passengersEl: HTMLElement;

  // Bottom-center utility & collapsible help/controls
  private readonly helpPopoverEl: HTMLElement;
  private readonly helpToggleBtn: HTMLButtonElement;
  private readonly shortcutsEl: HTMLElement;
  private readonly modeFreeBtn: HTMLButtonElement;
  private readonly modeNavBtn: HTMLButtonElement;
  private readonly navPanelEl: HTMLElement;
  private readonly destSelectEl: HTMLSelectElement;
  private readonly bellBtn: HTMLButtonElement;
  private readonly switchBtn: HTMLButtonElement;
  private readonly doorsHelpBtn: HTMLButtonElement;
  private readonly camBtn: HTMLButtonElement;
  private readonly mapBtn: HTMLButtonElement;
  private readonly timeBtn: HTMLButtonElement;
  private readonly lightsBtn: HTMLButtonElement;
  private readonly metaStatusEl: HTMLElement;
  private readonly menuBtn: HTMLButtonElement;

  // Tablet / touch controls
  private readonly touchToggleBtn: HTMLButtonElement;
  private readonly touchDrivePadEl: HTMLElement;
  private readonly touchActionPadEl: HTMLElement;
  private readonly touchNotchEl: HTMLElement;
  private readonly touchStepUpBtn: HTMLButtonElement;
  private readonly touchNeutralBtn: HTMLButtonElement;
  private readonly touchStepDownBtn: HTMLButtonElement;
  private readonly touchStopBtn: HTMLButtonElement;
  private readonly touchDoorsBtn: HTMLButtonElement;
  private readonly touchSwitchBtn: HTMLButtonElement;
  private readonly touchBellBtn: HTMLButtonElement;
  private readonly touchCamBtn: HTMLButtonElement;

  private readonly callbacks: TramHudCallbacks;
  private keyBindings: KeyBindingMap = { ...DEFAULT_KEY_BINDINGS };
  private helpOpen = false;
  private touchMode = false;

  constructor(container: HTMLElement, callbacks: TramHudCallbacks) {
    this.callbacks = callbacks;
    ensureHudStyles();

    this.root = document.createElement('div');
    this.root.className = 'tsw-hud-root';

    const notchRowsHtml = NOTCHES_TOP_TO_BOTTOM.map((n) => {
      const code = n.index === 0 ? '0' : n.code;
      const pct = n.index === 0 ? '(Výběh)' : `(${n.percent > 0 ? `+${n.percent}` : n.percent} %)`;
      return `<div class="tsw-notch-row" data-notch="${n.index}"><span>${code}</span><span style="opacity:0.78;font-size:9.5px;">${pct}</span></div>`;
    }).join('');

    this.isTouchCapableDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));

    const atmosphereButtonsHtml = ATMOSPHERE_ORDER.map((id) => {
      const preset = ATMOSPHERE_PRESETS[id];
      return `<button type="button" class="tsw-atmo-btn" data-atmosphere="${id}">${preset.label}</button>`;
    }).join('');

    const graphicsButtonsHtml = GRAPHICS_PRESET_ORDER.map((id) => {
      const g = GRAPHICS_PRESETS[id];
      return `<button type="button" class="tsw-btn" data-graphics-preset="${id}">${g.shortLabel}</button>`;
    }).join('');

    this.root.innerHTML = `
      <!-- 0. DEV PERFORMANCE OVERLAY (F3) -->
      <div class="tsw-dev-overlay" data-role="dev-overlay"></div>

      <!-- 1. TOP CENTER BUSE STRIP + ATMOSPHERE + CONTEXT -->
      <div class="tsw-top-wrap">
        <div class="tsw-glass" data-role="dispecer-takeover-bar" style="display:none;align-items:center;gap:10px;padding:6px 12px;border-radius:999px;border:1px solid rgba(56,189,248,0.55);background:rgba(12,24,42,0.88);pointer-events:auto;">
          <span data-role="takeover-status-text" style="font-size:12px;font-weight:800;color:#e0f2fe;letter-spacing:0.01em;white-space:nowrap;">Režim Dispečer • Výdělek: +0 Kč</span>
          <button type="button" data-role="return-to-dispecer-btn" style="cursor:pointer;padding:4px 10px;border-radius:999px;border:1px solid rgba(45,212,191,0.65);background:rgba(13,148,136,0.34);color:#99f6e4;font-size:11.5px;font-weight:800;white-space:nowrap;">Zpět do Dispečera</button>
        </div>
        <div class="tsw-glass tsw-buse-bar" data-role="buse-bar">
          <span class="tsw-buse-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="4" width="16" height="14" rx="3"/>
              <path d="M4 11h16M9 4V2m6 2V2M8 18l-2 3m10-3l2 3"/>
              <circle cx="8.5" cy="14.5" r="1" fill="#2dd4bf"/>
              <circle cx="15.5" cy="14.5" r="1" fill="#2dd4bf"/>
            </svg>
            <span class="tsw-line-title" data-role="line-label">LINKA 1 → DUBINA</span>
          </span>
          <span class="tsw-buse-sep"></span>
          <span class="tsw-buse-item" style="color:#cbd5e1;">
            Příští: <strong data-role="next-stop" style="color:#f8fafc;">—</strong>
          </span>
          <span class="tsw-buse-sep"></span>
          <span class="tsw-buse-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
            </svg>
            <span style="color:#94a3b8;font-weight:600;">JŘ</span>
            <span data-role="deviation" style="font-weight:800;color:#4ade80;">0:00</span>
          </span>
          <span class="tsw-buse-sep"></span>
          <button type="button" class="tsw-switch-pill" data-role="switch-top-btn" title="Přehodit výhybku">
            Výhybka —
          </button>
          <span class="tsw-buse-sep"></span>
          <button type="button" class="tsw-switch-pill" data-role="mute-toggle-btn" title="Ztlumit/zapnout zvuk (M)">
            🔊 Zvuk
          </button>
          <button type="button" class="tsw-switch-pill tsw-touch-toggle" data-role="touch-toggle-btn" title="Zapnout/vypnout dotykové ovládání" style="${this.isTouchCapableDevice ? '' : 'display:none;'}">
            Dotyk
          </button>
        </div>

        <div class="tsw-glass tsw-atmo-bar" data-role="atmosphere-bar">
          ${atmosphereButtonsHtml}
          <span class="tsw-buse-sep"></span>
          <button type="button" class="tsw-atmo-btn" data-role="christmas-toggle-btn" title="Zapnout/vypnout vánoční osvětlení tramvaje">🎄 Vánoční</button>
        </div>

        <div class="tsw-glass tsw-context-strip" data-role="context-strip">
          <div class="tsw-ctx-stop" data-role="ctx-stop">
            <span data-role="stop-cycle-msg"></span>
            <div class="tsw-ctx-bar" data-role="boarding-wrap" style="display:none;">
              <div class="tsw-ctx-fill" data-role="boarding-fill"></div>
            </div>
          </div>
          <span class="tsw-ctx-pill" data-role="ctx-slippery" style="background:rgba(234,179,8,0.22);border:1px solid rgba(250,204,21,0.65);color:#fef08a;">⚠ Kluzké koleje (delší brzdná dráha)</span>
          <span class="tsw-ctx-pill" data-role="ctx-upcoming" style="background:rgba(245,158,11,0.2);border:1px solid rgba(251,191,36,0.55);color:#fde68a;"></span>
          <span class="tsw-ctx-pill" data-role="ctx-violation" style="background:rgba(153,27,27,0.55);border:1px solid rgba(248,113,113,0.7);color:#fecaca;"></span>
          <span class="tsw-ctx-pill" data-role="ctx-nav" style="background:rgba(13,148,136,0.22);border:1px solid rgba(45,212,191,0.45);color:#99f6e4;"></span>
          <span class="tsw-ctx-pill" data-role="ctx-hint" style="background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.35);color:#e2e8f0;"></span>
        </div>
      </div>

      <!-- 2. BOTTOM-LEFT DRIVER INSTRUMENT CARD -->
      <div class="tsw-glass tsw-driver-card" data-role="driver-card">
        <div class="tsw-lever-col">
          <div class="tsw-lever-body">
            <div class="tsw-lever-rail">
              <div class="tsw-lever-thumb" data-role="lever-thumb" style="top:50%;"></div>
            </div>
            <div class="tsw-notch-list" data-role="notch-list">
              ${notchRowsHtml}
            </div>
          </div>
          <div class="tsw-lever-caption" data-role="lever-caption">0 (Výběh)</div>
        </div>

        <div class="tsw-speedo-col">
          <div class="tsw-speedo-row">
            <div class="tsw-speedo-box">
              <svg class="tsw-speedo-svg" viewBox="0 0 120 104" aria-hidden="true">
                <circle
                  cx="60" cy="54" r="${SPEEDO_RADIUS}"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="${SPEEDO_ARC.toFixed(2)} ${SPEEDO_CIRC.toFixed(2)}"
                  transform="rotate(135 60 54)"
                />
                <circle
                  data-role="speed-arc"
                  cx="60" cy="54" r="${SPEEDO_RADIUS}"
                  fill="none"
                  stroke="#2dd4bf"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-dasharray="0 ${SPEEDO_CIRC.toFixed(2)}"
                  transform="rotate(135 60 54)"
                />
              </svg>
              <div class="tsw-speed-val" data-role="speed">0</div>
              <div class="tsw-speed-unit">km/h</div>
            </div>

            <div class="tsw-limit-col">
              <div class="tsw-limit-sign" data-role="speed-limit">50</div>
              <div class="tsw-limit-tag" data-role="speed-limit-tag">Limit</div>
              <div class="tsw-next-limit" data-role="upcoming-limit">↓ 30</div>
            </div>
          </div>

          <button type="button" class="tsw-doors-btn" data-role="doors-btn">
            DVEŘE ZAVŘENY
          </button>
          <div class="tsw-tram-footer" data-role="tram-footer">DPO OSTRAVA • Stadler Tango NF2</div>
        </div>
      </div>

      <!-- 3. TOP-RIGHT SIGNAL & SHIFT TELEMETRY -->
      <div class="tsw-glass tsw-telemetry-card" data-role="telemetry-card">
        <div class="tsw-sig-row">
          <svg width="38" height="28" viewBox="0 0 38 28" aria-label="Návěstidlo čočky">
            <rect x="1" y="1" width="36" height="26" rx="6" fill="#060c14" stroke="rgba(148,163,184,0.35)" stroke-width="1.2"/>
            <circle data-role="cocky-tl" cx="9.5" cy="9" r="3.4" fill="#1e293b"/>
            <circle data-role="cocky-tc" cx="19" cy="9" r="3.4" fill="#1e293b"/>
            <circle data-role="cocky-tr" cx="28.5" cy="9" r="3.4" fill="#1e293b"/>
            <circle data-role="cocky-bc" cx="19" cy="19.5" r="3.4" fill="#1e293b"/>
          </svg>
          <div style="min-width:0;">
            <div class="tsw-sig-title" data-role="signal-text">Čočky: volná</div>
            <div class="tsw-sig-sub" data-role="signal-sub">Volná trať</div>
          </div>
        </div>

        <div class="tsw-tel-divider"></div>

        <div class="tsw-stat-list">
          <div class="tsw-stat-row">
            <span class="tsw-stat-lbl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#94a3b8" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              Komfort:
            </span>
            <span class="tsw-stat-val" data-role="comfort" style="color:#86efac;">100 %</span>
          </div>
          <div class="tsw-stat-row">
            <span class="tsw-stat-lbl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#94a3b8" aria-hidden="true">
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/>
              </svg>
              Skóre:
            </span>
            <span class="tsw-stat-val" data-role="score" style="color:#2dd4bf;">100 b.</span>
          </div>
          <div class="tsw-stat-row">
            <span class="tsw-stat-lbl">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#94a3b8" aria-hidden="true">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
              Cestující:
            </span>
            <span class="tsw-stat-val" data-role="passengers">28</span>
          </div>
        </div>
      </div>

      <!-- 4. BOTTOM-CENTER UTILITY PILLS & COLLAPSIBLE HELP/CONTROLS -->
      <div class="tsw-utility-wrap">
        <div class="tsw-glass tsw-help-popover" data-role="help-popover">
          <div class="tsw-shortcuts-grid" data-role="hud-shortcuts"></div>
          <div class="tsw-actions-row">
            <button type="button" class="tsw-btn" data-role="mode-free">Volná jízda</button>
            <button type="button" class="tsw-btn" data-role="mode-nav">Navigace na cíl</button>
            <span data-role="nav-panel" style="display:none;align-items:center;gap:5px;">
              <select class="tsw-select" data-role="dest-select"></select>
            </span>
          </div>
          <div class="tsw-actions-row">
            <button type="button" class="tsw-btn" data-role="bell-btn">Zvonek</button>
            <button type="button" class="tsw-btn" data-role="switch-btn">Výhybka</button>
            <button type="button" class="tsw-btn" data-role="doors-help-btn">Dveře</button>
            <button type="button" class="tsw-btn" data-role="cam-btn">Kamera</button>
            <button type="button" class="tsw-btn" data-role="map-btn">Mapa</button>
            <button type="button" class="tsw-btn" data-role="time-btn">Den</button>
            <button type="button" class="tsw-btn" data-role="lights-btn">Světla</button>
            <button type="button" class="tsw-btn" data-role="help-touch-toggle">Dotyk</button>
          </div>
          <div class="tsw-actions-row">
            <span style="font-size:11px;color:#94a3b8;font-weight:700;">Grafika:</span>
            ${graphicsButtonsHtml}
          </div>
          <div class="tsw-muted-meta" data-role="meta-status">Volná kamera • Chunky: 0 • F3 výkon</div>
        </div>

        <div class="tsw-pill-row">
          <button type="button" class="tsw-btn" data-role="help-toggle-btn" title="Klávesové zkratky a rychlé ovládání">? Ovládání</button>
          <button type="button" class="tsw-btn" data-role="menu-btn">Menu (Esc)</button>
        </div>
      </div>

      <!-- 5. TABLET TOUCH CONTROLS (Bottom-left drive pad + Bottom-right thumb actions) -->
      <div class="tsw-glass tsw-touch-pad tsw-touch-drive-pad" data-role="touch-drive-pad">
        <div class="tsw-touch-head">
          <span>Řadič</span>
          <span data-role="touch-notch-badge" style="color:#2dd4bf;font-weight:800;">0 (Výběh)</span>
        </div>
        <div class="tsw-touch-drive-grid">
          <button type="button" class="tsw-touch-btn" data-touch-btn="step-down" title="Brzda / ubírat stupeň">−<small>Brzda</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="neutral" title="Výběh / nula">0<small>Výběh</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="step-up" title="Přidat stupeň">+<small>Jízda</small></button>
          <button type="button" class="tsw-touch-btn tsw-touch-stop" data-touch-btn="stop">STOP • NOUZOVÁ BRZDA</button>
        </div>
      </div>

      <div class="tsw-glass tsw-touch-pad tsw-touch-action-pad" data-role="touch-action-pad">
        <div class="tsw-touch-head">
          <span>Ovládání vozu</span>
        </div>
        <div class="tsw-touch-action-grid">
          <button type="button" class="tsw-touch-btn" data-touch-btn="doors">Dveře<small data-role="touch-doors-sub">Zavřeno</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="switch">Výhybka<small data-role="touch-switch-sub">—</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="bell">Zvonek<small>Cink</small></button>
          <button type="button" class="tsw-touch-btn" data-touch-btn="camera">Kamera<small data-role="touch-cam-sub">Kabina</small></button>
        </div>
      </div>
    `;

    container.appendChild(this.root);

    this.takeoverBarEl = this.root.querySelector('[data-role="dispecer-takeover-bar"]')!;
    this.takeoverStatusTextEl = this.root.querySelector('[data-role="takeover-status-text"]')!;
    this.returnToDispecerBtn = this.root.querySelector('[data-role="return-to-dispecer-btn"]')!;
    this.lineLabelEl = this.root.querySelector('[data-role="line-label"]')!;
    this.nextStopEl = this.root.querySelector('[data-role="next-stop"]')!;
    this.deviationBadgeEl = this.root.querySelector('[data-role="deviation"]')!;
    this.switchTopBtn = this.root.querySelector('[data-role="switch-top-btn"]')!;
    this.contextStripEl = this.root.querySelector('[data-role="context-strip"]')!;
    this.ctxStopEl = this.root.querySelector('[data-role="ctx-stop"]')!;
    this.stopCycleMsgEl = this.root.querySelector('[data-role="stop-cycle-msg"]')!;
    this.boardingBarWrapEl = this.root.querySelector('[data-role="boarding-wrap"]')!;
    this.boardingBarFillEl = this.root.querySelector('[data-role="boarding-fill"]')!;
    this.ctxUpcomingEl = this.root.querySelector('[data-role="ctx-upcoming"]')!;
    this.ctxViolationEl = this.root.querySelector('[data-role="ctx-violation"]')!;
    this.ctxNavEl = this.root.querySelector('[data-role="ctx-nav"]')!;
    this.ctxHintEl = this.root.querySelector('[data-role="ctx-hint"]')!;
    this.ctxSlipperyEl = this.root.querySelector('[data-role="ctx-slippery"]')!;
    this.christmasToggleBtn = this.root.querySelector('[data-role="christmas-toggle-btn"]')!;
    this.muteToggleBtn = this.root.querySelector('[data-role="mute-toggle-btn"]')!;
    this.devOverlayEl = this.root.querySelector('[data-role="dev-overlay"]')!;
    this.helpTouchToggleBtn = this.root.querySelector('[data-role="help-touch-toggle"]')!;

    for (const id of ATMOSPHERE_ORDER) {
      const btn = this.root.querySelector<HTMLButtonElement>(`[data-atmosphere="${id}"]`);
      if (btn) {
        this.atmosphereButtons.set(id, btn);
        btn.addEventListener('click', () => callbacks.onSelectAtmosphere(id));
      }
    }
    for (const id of GRAPHICS_PRESET_ORDER) {
      const btn = this.root.querySelector<HTMLButtonElement>(`[data-graphics-preset="${id}"]`);
      if (btn) {
        this.graphicsPresetButtons.set(id, btn);
        btn.addEventListener('click', () => callbacks.onSelectGraphicsPreset(id));
      }
    }
    this.christmasToggleBtn.addEventListener('click', () => callbacks.onToggleChristmasLights());
    this.muteToggleBtn.addEventListener('click', () => callbacks.onToggleMute());
    this.helpTouchToggleBtn.addEventListener('click', () => {
      this.setTouchMode(!this.touchMode);
      this.callbacks.onTouchModeChange?.(this.touchMode);
    });

    this.leverThumbEl = this.root.querySelector('[data-role="lever-thumb"]')!;
    this.leverCaptionEl = this.root.querySelector('[data-role="lever-caption"]')!;
    for (const n of NOTCHES_TOP_TO_BOTTOM) {
      const row = this.root.querySelector<HTMLElement>(`[data-notch="${n.index}"]`);
      if (row) this.notchRowEls.set(n.index, row);
    }
    this.speedArcEl = this.root.querySelector('[data-role="speed-arc"]')!;
    this.speedEl = this.root.querySelector('[data-role="speed"]')!;
    this.speedLimitEl = this.root.querySelector('[data-role="speed-limit"]')!;
    this.speedLimitTagEl = this.root.querySelector('[data-role="speed-limit-tag"]')!;
    this.upcomingLimitEl = this.root.querySelector('[data-role="upcoming-limit"]')!;
    this.doorsBtn = this.root.querySelector('[data-role="doors-btn"]')!;
    this.tramFooterEl = this.root.querySelector('[data-role="tram-footer"]')!;

    this.cockyTlEl = this.root.querySelector('[data-role="cocky-tl"]')!;
    this.cockyTcEl = this.root.querySelector('[data-role="cocky-tc"]')!;
    this.cockyTrEl = this.root.querySelector('[data-role="cocky-tr"]')!;
    this.cockyBcEl = this.root.querySelector('[data-role="cocky-bc"]')!;
    this.signalTextEl = this.root.querySelector('[data-role="signal-text"]')!;
    this.signalSubEl = this.root.querySelector('[data-role="signal-sub"]')!;
    this.comfortEl = this.root.querySelector('[data-role="comfort"]')!;
    this.scoreEl = this.root.querySelector('[data-role="score"]')!;
    this.passengersEl = this.root.querySelector('[data-role="passengers"]')!;

    this.helpPopoverEl = this.root.querySelector('[data-role="help-popover"]')!;
    this.helpToggleBtn = this.root.querySelector('[data-role="help-toggle-btn"]')!;
    this.shortcutsEl = this.root.querySelector('[data-role="hud-shortcuts"]')!;
    this.modeFreeBtn = this.root.querySelector('[data-role="mode-free"]')!;
    this.modeNavBtn = this.root.querySelector('[data-role="mode-nav"]')!;
    this.navPanelEl = this.root.querySelector('[data-role="nav-panel"]')!;
    this.destSelectEl = this.root.querySelector('[data-role="dest-select"]')!;
    this.bellBtn = this.root.querySelector('[data-role="bell-btn"]')!;
    this.switchBtn = this.root.querySelector('[data-role="switch-btn"]')!;
    this.doorsHelpBtn = this.root.querySelector('[data-role="doors-help-btn"]')!;
    this.camBtn = this.root.querySelector('[data-role="cam-btn"]')!;
    this.mapBtn = this.root.querySelector('[data-role="map-btn"]')!;
    this.timeBtn = this.root.querySelector('[data-role="time-btn"]')!;
    this.lightsBtn = this.root.querySelector('[data-role="lights-btn"]')!;
    this.metaStatusEl = this.root.querySelector('[data-role="meta-status"]')!;
    this.menuBtn = this.root.querySelector('[data-role="menu-btn"]')!;

    this.touchToggleBtn = this.root.querySelector('[data-role="touch-toggle-btn"]')!;
    this.touchDrivePadEl = this.root.querySelector('[data-role="touch-drive-pad"]')!;
    this.touchActionPadEl = this.root.querySelector('[data-role="touch-action-pad"]')!;
    this.touchNotchEl = this.root.querySelector('[data-role="touch-notch-badge"]')!;
    this.touchStepUpBtn = this.root.querySelector('[data-touch-btn="step-up"]')!;
    this.touchNeutralBtn = this.root.querySelector('[data-touch-btn="neutral"]')!;
    this.touchStepDownBtn = this.root.querySelector('[data-touch-btn="step-down"]')!;
    this.touchStopBtn = this.root.querySelector('[data-touch-btn="stop"]')!;
    this.touchDoorsBtn = this.root.querySelector('[data-touch-btn="doors"]')!;
    this.touchSwitchBtn = this.root.querySelector('[data-touch-btn="switch"]')!;
    this.touchBellBtn = this.root.querySelector('[data-touch-btn="bell"]')!;
    this.touchCamBtn = this.root.querySelector('[data-touch-btn="camera"]')!;

    const autoTouch = this.isTouchCapableDevice;
    this.setTouchMode(autoTouch);

    this.returnToDispecerBtn.addEventListener('click', () => {
      this.callbacks.onReturnToDispecer?.();
    });

    this.touchToggleBtn.addEventListener('click', () => {
      this.setTouchMode(!this.touchMode);
      this.callbacks.onTouchModeChange?.(this.touchMode);
    });
    this.touchStepUpBtn.addEventListener('click', callbacks.onControllerStepUp);
    this.touchNeutralBtn.addEventListener('click', callbacks.onControllerNeutral);
    this.touchStepDownBtn.addEventListener('click', callbacks.onControllerStepDown);
    this.touchDoorsBtn.addEventListener('click', callbacks.onToggleDoors);
    this.touchSwitchBtn.addEventListener('click', callbacks.onToggleSwitch);
    this.touchBellBtn.addEventListener('click', callbacks.onRingBell);
    this.touchCamBtn.addEventListener('click', callbacks.onToggleCamera);

    const engageStop = (ev: Event): void => {
      ev.preventDefault();
      callbacks.onEmergencyBrakeChange(true);
    };
    const releaseStop = (): void => {
      callbacks.onEmergencyBrakeChange(false);
    };
    this.touchStopBtn.addEventListener('pointerdown', engageStop);
    this.touchStopBtn.addEventListener('pointerup', releaseStop);
    this.touchStopBtn.addEventListener('pointercancel', releaseStop);
    this.touchStopBtn.addEventListener('pointerleave', releaseStop);

    this.setKeyBindings(this.keyBindings);

    this.helpToggleBtn.addEventListener('click', () => {
      this.helpOpen = !this.helpOpen;
      this.helpPopoverEl.style.display = this.helpOpen ? 'flex' : 'none';
    });
    this.switchTopBtn.addEventListener('click', callbacks.onToggleSwitch);
    this.doorsBtn.addEventListener('click', callbacks.onToggleDoors);
    this.camBtn.addEventListener('click', callbacks.onToggleCamera);
    this.doorsHelpBtn.addEventListener('click', callbacks.onToggleDoors);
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
      `<span><b>${k('controllerNeutral')}</b> výběh 0</span>`,
      `<span><b>${k('emergencyBrake')}</b> mag. brzda</span>`,
      `<span><b>${k('toggleDoors')}</b> dveře</span>`,
      `<span><b>${k('toggleSwitch')}</b> výhybka</span>`,
      `<span><b>${k('ringBell')} / Mez</b> zvonek</span>`,
      `<span><b>${k('toggleCamera')}</b> 3× kamera</span>`,
      `<span><b>${k('toggleMinimap')}</b> mapa</span>`,
      `<span><b>${k('cycleTimeOfDay')}</b> počasí</span>`,
      `<span><b>${k('cycleHeadlights')}</b> světla</span>`,
      `<span><b>${k('toggleMute')}</b> ztlumit</span>`,
      `<span><b>F3</b> FPS/Draw</span>`,
    ].join('');

    this.bellBtn.textContent = `Zvonek (${k('ringBell')})`;
    this.switchBtn.textContent = `Výhybka (${k('toggleSwitch')})`;
    this.doorsHelpBtn.textContent = `Dveře (${k('toggleDoors')})`;
    this.camBtn.textContent = `Kamera (${k('toggleCamera')})`;
    this.switchTopBtn.title = `Přehodit výhybku (${k('toggleSwitch')})`;
    this.doorsBtn.title = `Otevřít/zavřít dveře (${k('toggleDoors')})`;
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
    // 0. Dispečer 3D takeover indicator
    if (snapshot.dispecerTakeover?.active) {
      this.takeoverBarEl.style.display = 'inline-flex';
      this.takeoverStatusTextEl.textContent = `Režim Dispečer • Výdělek: +${formatCzkAmount(snapshot.dispecerTakeover.earningsCzk)}`;
    } else {
      this.takeoverBarEl.style.display = 'none';
    }
    if (snapshot.tramDisplayName) {
      this.tramFooterEl.textContent = `DPO OSTRAVA • ${snapshot.tramDisplayName}`;
    }

    // 1. Top BUSE strip
    this.lineLabelEl.textContent =
      snapshot.driveMode === 'free'
        ? 'VOLNÁ JÍZDA'
        : snapshot.lineLabel.replace(/\s*•\s*/g, ' → ').toUpperCase();

    const nextStop = snapshot.nextScheduledStopName ?? snapshot.stopName;
    const nextDist = snapshot.nextScheduledStopName
      ? snapshot.nextScheduledStopDistanceMeters
      : snapshot.stopDistanceMeters;
    this.nextStopEl.textContent =
      nextDist !== null && nextDist !== undefined ? `${nextStop} (${nextDist} m)` : nextStop;

    const scheduleStatus = classifyScheduleDeviation(snapshot.scheduleDeviationSec);
    this.deviationBadgeEl.textContent = scheduleStatus.displayText;
    this.deviationBadgeEl.style.color = scheduleStatus.color;

    if (snapshot.upcomingSwitch) {
      const sw = snapshot.upcomingSwitch;
      const arrow = formatSwitchDirectionArrow(sw.direction);
      const label = formatSwitchDirectionLabel(sw.direction).toUpperCase();
      if (sw.locked) {
        this.switchTopBtn.textContent = `Výhybka ${arrow} ${label} 🔒`;
        this.switchTopBtn.style.borderColor = 'rgba(239, 68, 68, 0.7)';
        this.switchTopBtn.style.color = '#fecaca';
      } else {
        this.switchTopBtn.textContent = `Výhybka ${arrow} ${label}`;
        const straight = sw.direction === 'straight';
        this.switchTopBtn.style.borderColor = straight
          ? 'rgba(45, 212, 191, 0.45)'
          : 'rgba(245, 158, 11, 0.65)';
        this.switchTopBtn.style.color = straight ? '#e2e8f0' : '#fde68a';
      }
    } else {
      this.switchTopBtn.textContent = 'Výhybka —';
      this.switchTopBtn.style.borderColor = 'rgba(148, 163, 184, 0.28)';
      this.switchTopBtn.style.color = '#94a3b8';
    }

    // Context strip directly below BUSE bar (only door/boarding states, warnings, and switch nav)
    let hasContext = false;
    const showStopCtx = snapshot.stopCyclePhase !== 'driving';
    if (showStopCtx && snapshot.stopCycleMessage) {
      hasContext = true;
      this.ctxStopEl.style.display = 'inline-flex';
      this.stopCycleMsgEl.textContent = snapshot.stopCycleMessage;
      this.stopCycleMsgEl.style.color =
        snapshot.stopCyclePhase === 'ready_to_close'
          ? '#86efac'
          : snapshot.stopCyclePhase === 'boarding' || snapshot.stopCyclePhase === 'in_zone_ready'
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
    } else {
      this.ctxStopEl.style.display = 'none';
    }

    if (snapshot.upcomingSpeedLimit) {
      hasContext = true;
      const u = snapshot.upcomingSpeedLimit;
      const reasonTxt = u.reason === 'switch' ? 'výhybka' : 'oblouk';
      this.ctxUpcomingEl.style.display = 'inline-block';
      this.ctxUpcomingEl.textContent = `↓ ${u.limitKmh} km/h za ${u.distanceMeters} m (${reasonTxt})`;
    } else {
      this.ctxUpcomingEl.style.display = 'none';
    }

    if (snapshot.lastViolationText) {
      hasContext = true;
      this.ctxViolationEl.style.display = 'inline-block';
      this.ctxViolationEl.textContent = `⚠ ${snapshot.lastViolationText}`;
    } else if (snapshot.overspeed) {
      hasContext = true;
      this.ctxViolationEl.style.display = 'inline-block';
      this.ctxViolationEl.textContent = `⚠ Překročení rychlosti (${Math.round(snapshot.speedKmh)} / ${snapshot.speedLimitKmh} km/h)`;
    } else {
      this.ctxViolationEl.style.display = 'none';
    }

    if (snapshot.driveMode === 'navigation' && snapshot.navigationInstruction) {
      hasContext = true;
      this.ctxNavEl.style.display = 'inline-block';
      this.ctxNavEl.textContent = snapshot.navigationInstruction;
      this.ctxNavEl.style.color = snapshot.navigationAligned ? '#99f6e4' : '#fde68a';
    } else {
      this.ctxNavEl.style.display = 'none';
    }

    if (snapshot.isSlippery) {
      hasContext = true;
      this.ctxSlipperyEl.style.display = 'inline-block';
    } else {
      this.ctxSlipperyEl.style.display = 'none';
    }

    if (snapshot.hintText) {
      hasContext = true;
      this.ctxHintEl.style.display = 'inline-block';
      this.ctxHintEl.textContent = snapshot.hintText;
    } else {
      this.ctxHintEl.style.display = 'none';
    }
    this.contextStripEl.style.display = hasContext ? 'flex' : 'none';

    // 1b. Atmosphere switcher, Christmas & Mute buttons, and F3 dev overlay
    for (const [id, btn] of this.atmosphereButtons.entries()) {
      btn.classList.toggle('is-active', id === snapshot.atmosphere);
    }
    this.christmasToggleBtn.classList.toggle('is-active', snapshot.christmasLights);
    this.christmasToggleBtn.style.borderColor = snapshot.christmasLights
      ? 'rgba(250, 204, 21, 0.85)'
      : 'rgba(148, 163, 184, 0.25)';
    this.christmasToggleBtn.style.color = snapshot.christmasLights ? '#fef08a' : '#cbd5e1';

    this.muteToggleBtn.textContent = snapshot.audioMuted ? '🔇 Ztlumeno' : '🔊 Zvuk';
    this.muteToggleBtn.style.borderColor = snapshot.audioMuted
      ? 'rgba(248, 113, 113, 0.65)'
      : 'rgba(45, 212, 191, 0.35)';
    this.muteToggleBtn.style.color = snapshot.audioMuted ? '#fecaca' : '#e2e8f0';

    if (this.devOverlayVisible) {
      const trisK = (snapshot.triangles / 1000).toFixed(1);
      const dcColor = snapshot.drawCalls < 200 ? 'OK' : 'HIGH';
      this.devOverlayEl.textContent =
        `FPS:        ${Math.round(snapshot.fps)}\n` +
        `Draw Calls: ${snapshot.drawCalls} / 200 (${dcColor})\n` +
        `Triangles:  ${trisK}k\n` +
        `Preset:     ${GRAPHICS_PRESETS[snapshot.graphicsPreset].label}\n` +
        `Počasí:     ${ATMOSPHERE_PRESETS[snapshot.atmosphere].label}\n` +
        `Chunky:     ${snapshot.loadedChunks}`;
    }

    // 2. Bottom-left driver desk
    const notch = getControllerNotchSpec(snapshot.controllerNotchIndex);
    const activeIdx = snapshot.magneticBrakeActive ? -4 : notch.index;
    const thumbPct = ((4 - activeIdx) / 8) * 100;
    this.leverThumbEl.style.top = `${thumbPct.toFixed(1)}%`;
    this.leverThumbEl.style.background = snapshot.magneticBrakeActive
      ? '#ef4444'
      : activeIdx > 0
        ? '#2dd4bf'
        : activeIdx < 0
          ? '#fb923c'
          : '#f8fafc';

    for (const [idx, rowEl] of this.notchRowEls.entries()) {
      const isActive = idx === activeIdx;
      if (!isActive) {
        rowEl.style.background = 'transparent';
        rowEl.style.color = '#64748b';
        rowEl.style.fontWeight = '500';
      } else if (snapshot.magneticBrakeActive) {
        rowEl.style.background = 'rgba(239, 68, 68, 0.25)';
        rowEl.style.color = '#fca5a5';
        rowEl.style.fontWeight = '800';
      } else if (idx > 0) {
        rowEl.style.background = 'rgba(45, 212, 191, 0.22)';
        rowEl.style.color = '#5eead4';
        rowEl.style.fontWeight = '800';
      } else if (idx < 0) {
        rowEl.style.background = 'rgba(249, 115, 22, 0.22)';
        rowEl.style.color = '#fdba74';
        rowEl.style.fontWeight = '800';
      } else {
        rowEl.style.background = 'rgba(248, 250, 252, 0.16)';
        rowEl.style.color = '#f8fafc';
        rowEl.style.fontWeight = '800';
      }
    }

    if (snapshot.magneticBrakeActive) {
      this.leverCaptionEl.textContent = 'MAG (-100 %)';
      this.leverCaptionEl.style.color = '#fca5a5';
    } else if (notch.index > 0) {
      this.leverCaptionEl.textContent = `${notch.code} (+${notch.percent} %)`;
      this.leverCaptionEl.style.color = '#5eead4';
    } else if (notch.index < 0) {
      this.leverCaptionEl.textContent = `${notch.code} (${notch.percent} %)`;
      this.leverCaptionEl.style.color = '#fdba74';
    } else {
      this.leverCaptionEl.textContent = '0 (Výběh)';
      this.leverCaptionEl.style.color = '#f8fafc';
    }

    const speedInt = Math.round(snapshot.speedKmh);
    this.speedEl.textContent = String(speedInt);
    this.speedEl.style.color = snapshot.overspeed ? '#fca5a5' : '#f8fafc';
    const frac = Math.max(0, Math.min(1, snapshot.speedKmh / SPEEDO_MAX_KMH));
    this.speedArcEl.setAttribute(
      'stroke-dasharray',
      `${(SPEEDO_ARC * frac).toFixed(2)} ${SPEEDO_CIRC.toFixed(2)}`
    );
    this.speedArcEl.setAttribute('stroke', snapshot.overspeed ? '#ef4444' : '#2dd4bf');

    this.speedLimitEl.textContent = String(Math.round(snapshot.speedLimitKmh));
    if (snapshot.overspeed) {
      this.speedLimitEl.style.background = '#dc2626';
      this.speedLimitEl.style.color = '#ffffff';
      this.speedLimitEl.style.borderColor = '#fca5a5';
      this.speedLimitTagEl.textContent = 'PŘEKROČENO';
      this.speedLimitTagEl.style.color = '#fca5a5';
    } else if (snapshot.speedLimitGraceActive) {
      this.speedLimitEl.style.background = '#f8fafc';
      this.speedLimitEl.style.color = '#0f172a';
      this.speedLimitEl.style.borderColor = '#f59e0b';
      this.speedLimitTagEl.textContent = 'Lhůta';
      this.speedLimitTagEl.style.color = '#fcd34d';
    } else {
      this.speedLimitEl.style.background = '#f8fafc';
      this.speedLimitEl.style.color = '#0f172a';
      this.speedLimitEl.style.borderColor = '#ef4444';
      this.speedLimitTagEl.textContent = snapshot.inSwitchOrCurveZone
        ? snapshot.speedLimitKmh <= 15
          ? 'Výhybka'
          : 'Oblouk'
        : 'Limit';
      this.speedLimitTagEl.style.color = snapshot.inSwitchOrCurveZone ? '#fbbf24' : '#94a3b8';
    }

    if (snapshot.upcomingSpeedLimit) {
      this.upcomingLimitEl.style.display = 'inline-block';
      this.upcomingLimitEl.textContent = `↓ ${snapshot.upcomingSpeedLimit.limitKmh}`;
    } else {
      this.upcomingLimitEl.style.display = 'none';
    }

    if (snapshot.doorPhase === 'closing') {
      this.doorsBtn.textContent = 'ZAVÍRÁNÍ DVEŘÍ';
      this.doorsBtn.style.background = 'rgba(245, 158, 11, 0.28)';
      this.doorsBtn.style.borderColor = 'rgba(251, 191, 36, 0.75)';
      this.doorsBtn.style.color = '#fef3c7';
    } else if (snapshot.doorsOpen) {
      this.doorsBtn.textContent = 'DVEŘE OTEVŘENY';
      this.doorsBtn.style.background = 'rgba(22, 163, 74, 0.3)';
      this.doorsBtn.style.borderColor = 'rgba(74, 222, 128, 0.75)';
      this.doorsBtn.style.color = '#bbf7d0';
    } else {
      this.doorsBtn.textContent = 'DVEŘE ZAVŘENY';
      this.doorsBtn.style.background = 'rgba(148, 163, 184, 0.16)';
      this.doorsBtn.style.borderColor = 'rgba(148, 163, 184, 0.35)';
      this.doorsBtn.style.color = '#cbd5e1';
    }

    // 3. Top-right signal & telemetry card
    const setDot = (el: SVGCircleElement, on: boolean): void => {
      el.setAttribute('fill', on ? '#fef9c3' : '#1e293b');
      el.style.filter = on ? 'drop-shadow(0 0 3px #fde047)' : 'none';
    };
    if (snapshot.upcomingSignal) {
      const sig = snapshot.upcomingSignal;
      const isStop = sig.aspect === 'stop';
      this.signalTextEl.textContent = `Čočky (${sig.distanceMeters} m)`;
      this.signalTextEl.style.color = isStop ? '#fecaca' : '#e2e8f0';
      this.signalSubEl.textContent = `${formatTramSignalLabel(sig.aspect)} • ${sig.intersectionName}`;
      setDot(this.cockyTlEl, sig.dots.topLeft);
      setDot(this.cockyTcEl, sig.dots.topCenter);
      setDot(this.cockyTrEl, sig.dots.topRight);
      setDot(this.cockyBcEl, sig.dots.bottomCenter);
    } else {
      this.signalTextEl.textContent = 'Čočky';
      this.signalTextEl.style.color = '#cbd5e1';
      this.signalSubEl.textContent = 'Volná trať';
      setDot(this.cockyTlEl, false);
      setDot(this.cockyTcEl, false);
      setDot(this.cockyTrEl, false);
      setDot(this.cockyBcEl, false);
    }

    const comfortInt = Math.round(snapshot.comfort);
    this.comfortEl.textContent = `${comfortInt} %`;
    this.comfortEl.style.color =
      comfortInt >= 80 ? '#86efac' : comfortInt >= 50 ? '#fcd34d' : '#fca5a5';
    this.passengersEl.textContent = String(snapshot.passengerCount);
    this.scoreEl.textContent =
      snapshot.violationsCount > 0
        ? `${snapshot.driverScore} b. (${snapshot.violationsCount}×)`
        : `${snapshot.driverScore} b.`;
    this.scoreEl.style.color = snapshot.violationsCount > 0 ? '#fca5a5' : '#2dd4bf';

    // 4. Collapsible utility controls
    const isNav = snapshot.driveMode === 'navigation';
    this.modeFreeBtn.style.borderColor = !isNav ? 'rgba(45, 212, 191, 0.7)' : 'rgba(148, 163, 184, 0.28)';
    this.modeFreeBtn.style.background = !isNav ? 'rgba(13, 148, 136, 0.35)' : 'rgba(15, 23, 42, 0.78)';
    this.modeNavBtn.style.borderColor = isNav ? 'rgba(45, 212, 191, 0.7)' : 'rgba(148, 163, 184, 0.28)';
    this.modeNavBtn.style.background = isNav ? 'rgba(13, 148, 136, 0.35)' : 'rgba(15, 23, 42, 0.78)';
    this.navPanelEl.style.display = isNav ? 'inline-flex' : 'none';
    if (isNav && snapshot.navigationTarget && this.destSelectEl.value !== snapshot.navigationTarget) {
      this.destSelectEl.value = snapshot.navigationTarget;
    }

    const keyMap = this.keyBindings;
    this.mapBtn.textContent = snapshot.minimapVisible
      ? `Mapa ON (${formatKeyCodeLabel(keyMap.toggleMinimap)})`
      : `Mapa OFF (${formatKeyCodeLabel(keyMap.toggleMinimap)})`;
    this.timeBtn.textContent = `${ATMOSPHERE_PRESETS[snapshot.atmosphere].label} (${formatKeyCodeLabel(keyMap.cycleTimeOfDay)})`;
    this.lightsBtn.textContent = `${formatHeadlightLabel(snapshot.headlightMode)} (${formatKeyCodeLabel(keyMap.cycleHeadlights)})`;
    const camLabel =
      snapshot.cameraMode === 'cab'
        ? 'Kabina řidiče'
        : snapshot.cameraMode === 'chase'
          ? 'Sledovací kamera'
          : 'Volná kamera';
    this.metaStatusEl.textContent = `${camLabel} • ${GRAPHICS_PRESETS[snapshot.graphicsPreset].shortLabel} • Chunky: ${snapshot.loadedChunks}`;

    for (const [gid, btn] of this.graphicsPresetButtons.entries()) {
      const active = gid === snapshot.graphicsPreset;
      btn.style.borderColor = active ? 'rgba(56, 189, 248, 0.85)' : 'rgba(148, 163, 184, 0.28)';
      btn.style.background = active ? 'rgba(14, 116, 144, 0.4)' : 'rgba(15, 23, 42, 0.78)';
      btn.style.color = active ? '#ffffff' : '#cbd5e1';
    }

    // 5. Touch controls live state sync
    if (this.touchMode) {
      const notch = getControllerNotchSpec(snapshot.controllerNotchIndex);
      this.touchNotchEl.textContent =
        notch.index === 0 ? '0 (Výběh)' : notch.code;
      this.touchNotchEl.style.color =
        notch.index > 0 ? '#4ade80' : notch.index < 0 ? '#fbbf24' : '#2dd4bf';

      this.touchStopBtn.classList.toggle('is-engaged', snapshot.emergencyBrake);

      const doorsSub = this.touchDoorsBtn.querySelector('[data-role="touch-doors-sub"]');
      if (snapshot.doorPhase === 'closing') {
        this.touchDoorsBtn.style.background = 'rgba(245, 158, 11, 0.34)';
        this.touchDoorsBtn.style.borderColor = 'rgba(251, 191, 36, 0.8)';
        if (doorsSub) doorsSub.textContent = 'Zavírání';
      } else if (snapshot.doorsOpen) {
        this.touchDoorsBtn.style.background = 'rgba(22, 163, 74, 0.38)';
        this.touchDoorsBtn.style.borderColor = 'rgba(74, 222, 128, 0.85)';
        if (doorsSub) doorsSub.textContent = 'Otevřeno';
      } else if (snapshot.stopCyclePhase === 'in_zone_ready') {
        this.touchDoorsBtn.style.background = 'rgba(14, 116, 144, 0.45)';
        this.touchDoorsBtn.style.borderColor = 'rgba(34, 211, 238, 0.85)';
        if (doorsSub) doorsSub.textContent = 'Otevřít!';
      } else {
        this.touchDoorsBtn.style.background = 'rgba(15, 28, 42, 0.82)';
        this.touchDoorsBtn.style.borderColor = 'rgba(148, 163, 184, 0.35)';
        if (doorsSub) doorsSub.textContent = 'Zavřeno';
      }

      const switchSub = this.touchSwitchBtn.querySelector('[data-role="touch-switch-sub"]');
      if (snapshot.upcomingSwitch) {
        const arrow = formatSwitchDirectionArrow(snapshot.upcomingSwitch.direction);
        if (switchSub) {
          switchSub.textContent = `${arrow} ${Math.round(snapshot.upcomingSwitch.distanceMeters)}m`;
        }
        this.touchSwitchBtn.style.borderColor = snapshot.upcomingSwitch.locked
          ? 'rgba(245, 158, 11, 0.7)'
          : 'rgba(45, 212, 191, 0.7)';
      } else {
        if (switchSub) switchSub.textContent = 'Žádná';
        this.touchSwitchBtn.style.borderColor = 'rgba(148, 163, 184, 0.35)';
      }

      const camSub = this.touchCamBtn.querySelector('[data-role="touch-cam-sub"]');
      if (camSub) {
        camSub.textContent =
          snapshot.cameraMode === 'cab'
            ? 'Kabina'
            : snapshot.cameraMode === 'chase'
              ? 'Sledovací'
              : 'Volná';
      }
    }
  }

  toggleDevOverlay(): boolean {
    this.devOverlayVisible = !this.devOverlayVisible;
    this.devOverlayEl.style.display = this.devOverlayVisible ? 'block' : 'none';
    return this.devOverlayVisible;
  }

  isDevOverlayVisible(): boolean {
    return this.devOverlayVisible;
  }

  setTouchMode(enabled: boolean): void {
    this.touchMode = enabled;
    this.touchToggleBtn.classList.toggle('is-active', enabled);
    this.touchToggleBtn.style.display = this.isTouchCapableDevice || enabled ? 'inline-flex' : 'none';
    this.helpTouchToggleBtn.textContent = enabled ? 'Dotyk ON' : 'Dotyk OFF';
    this.touchDrivePadEl.style.display = enabled ? 'flex' : 'none';
    this.touchActionPadEl.style.display = enabled ? 'flex' : 'none';
  }

  isTouchModeEnabled(): boolean {
    return this.touchMode;
  }

  setVisible(show: boolean): void {
    this.root.style.display = show ? 'block' : 'none';
  }

  dispose(): void {
    this.root.remove();
  }
}
