import {
  ATMOSPHERE_ORDER,
  ATMOSPHERE_PRESETS,
  DEFAULT_KEY_BINDINGS,
  GRAPHICS_PRESET_ORDER,
  GRAPHICS_PRESETS,
  classifyScheduleDeviation,
  formatCzkAmount,
  formatHeadlightLabel,
  formatKeyCodeLabel,
  formatSwitchDirectionArrow,
  formatTramSignalLabel,
  getControllerNotchSpec,
  getGraphicsPreset,
  type AtmosphereId,
  type DispatchRadioState,
  type DoorPhase,
  type FrameProfilerSnapshot,
  type GraphicsPresetId,
  type HeadlightMode,
  type KeyBindingMap,
  type RouteScheduleRow,
  type StopCyclePhase,
  type TimeOfDay,
  type UpcomingSpeedLimitInfo,
  type UpcomingSwitchInfo,
  type UpcomingTramSignal,
} from '../core/index.ts';
import type { CameraMode } from '../render/cameraController.ts';

export type DriveMode = 'free' | 'navigation';
export type BlinkerState = 'none' | 'left' | 'right' | 'hazard';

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
  readonly frameProfiler?: FrameProfilerSnapshot;
  readonly headlightMode: HeadlightMode;
  readonly minimapVisible: boolean;
  readonly tramDisplayName?: string;
  readonly cruiseControlActive?: boolean;
  readonly cruiseSupported?: boolean;
  readonly cruiseTargetKmh?: number | null;
  readonly mirrorActive?: boolean;
  readonly sandLevel01?: number;
  readonly sandingActive?: boolean;
  readonly wheelSlipActive?: boolean;
  readonly blinkerState?: BlinkerState;
  readonly slowZoneActive?: boolean;
  readonly izsWarningActive?: boolean;
  readonly hazardWarningActive?: boolean;
  readonly dynamicTimeOfDay?: boolean;
  readonly realismMode?: 'standard' | 'simulation';
  readonly dispatchRadio?: DispatchRadioState;
  readonly dispatchEnabled?: boolean;
  readonly routeScheduleRows?: readonly RouteScheduleRow[];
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
  readonly onToggleCruiseControl?: () => void;
  readonly onToggleMirror?: () => void;
  readonly onActivateSand?: () => void;
  readonly onToggleBlinker?: (mode: 'left' | 'right' | 'hazard') => void;
  readonly onToggleDynamicTime?: () => void;
  readonly onToggleDevOverlay?: () => void;
  readonly onToggleDispatch?: () => void;
}

const HUD_STYLE_ID = 'tsw-hud-styles';
const SPEEDO_RADIUS = 38;
const SPEEDO_CIRC = 2 * Math.PI * SPEEDO_RADIUS;
const SPEEDO_ARC = SPEEDO_CIRC * 0.75; // 270 deg sweep
const SPEEDO_MAX_KMH = 80;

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
    .tsw-hud-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      transition: opacity 220ms ease;
    }
    .tsw-hud-layer.is-hidden-cab {
      opacity: 0;
    }
    .tsw-hud-layer.is-hidden-cab * {
      pointer-events: none !important;
    }
    .tsw-glass {
      background: rgba(8, 15, 25, 0.78);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(56, 189, 248, 0.22);
      border-radius: 12px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
      box-sizing: border-box;
    }

    /* Clean Cab 2s hint toast */
    .tsw-clean-cab-toast {
      position: fixed;
      left: 16px;
      bottom: 16px;
      padding: 7px 12px;
      border-radius: 9px;
      background: rgba(8, 15, 25, 0.84);
      border: 1px solid rgba(45, 212, 191, 0.45);
      color: #ccfbf1;
      font-size: 11.5px;
      font-weight: 700;
      opacity: 0;
      transform: translateY(6px);
      transition: opacity 180ms ease, transform 180ms ease;
      pointer-events: none;
      z-index: 125;
    }
    .tsw-clean-cab-toast.is-visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* Dispatch DPO Radio Banner (top-center unobtrusive subtitles, clear of all HUD panels) */
    @keyframes tsw-radio-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.82); }
    }
    .tsw-radio-banner {
      position: fixed;
      left: 50%;
      top: 14px;
      transform: translateX(-50%) translateY(-10px);
      width: min(480px, max(280px, calc(100vw - 660px)));
      padding: 8px 13px 9px;
      border-radius: 12px;
      border: 1px solid rgba(56, 189, 248, 0.45);
      background: rgba(8, 15, 25, 0.88);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
      opacity: 0;
      pointer-events: none;
      transition: opacity 240ms ease, transform 240ms ease;
      z-index: 105;
    }
    .tsw-radio-banner.is-visible {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .tsw-radio-banner.is-critical {
      border-color: rgba(248, 113, 113, 0.78);
      background: rgba(38, 10, 14, 0.9);
    }
    .tsw-radio-head {
      display: flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 4px;
    }
    .tsw-radio-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #38bdf8;
      box-shadow: 0 0 8px rgba(56, 189, 248, 0.9);
      animation: tsw-radio-pulse 1.2s ease-in-out infinite;
      flex-shrink: 0;
    }
    .tsw-radio-banner.is-critical .tsw-radio-dot {
      background: #f87171;
      box-shadow: 0 0 8px rgba(248, 113, 113, 0.95);
    }
    .tsw-radio-badge {
      font-size: 10.5px;
      font-weight: 900;
      letter-spacing: 0.09em;
      color: #7dd3fc;
      text-transform: uppercase;
    }
    .tsw-radio-banner.is-critical .tsw-radio-badge {
      color: #fca5a5;
    }
    .tsw-radio-text {
      font-size: 12.5px;
      line-height: 1.42;
      font-weight: 600;
      color: #f1f5f9;
    }

    /* Dev F3 Overlay (top-left, hidden by default) */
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
      background: rgba(8, 13, 24, 0.86);
      border: 1px solid rgba(56, 189, 248, 0.45);
      display: none;
      pointer-events: none;
      white-space: pre;
      z-index: 120;
    }

    /* 1. Top-Right Unified DPO OIS / BUSE Computer */
    .tsw-ois-wrap {
      position: fixed;
      top: 14px;
      right: 16px;
      width: 288px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      z-index: 112;
      transform-origin: top right;
    }
    .tsw-ois-card {
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      border-top: 2.5px solid #2dd4bf;
    }
    .tsw-schedule-drawer {
      display: none;
      margin-top: 6px;
      padding: 8px 10px;
      max-height: 175px;
      overflow-y: auto;
      border-top: 2px solid #38bdf8;
    }
    .tsw-schedule-drawer.is-open {
      display: block;
    }
    .tsw-schedule-title {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #7dd3fc;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
    }
    .tsw-schedule-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      padding: 3px 6px;
      border-radius: 5px;
      color: #cbd5e1;
    }
    .tsw-schedule-row.is-serviced {
      color: #64748b;
      text-decoration: line-through;
    }
    .tsw-schedule-row.is-current {
      background: rgba(45, 212, 191, 0.18);
      color: #5eead4;
      font-weight: 800;
    }
    .tsw-ois-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .tsw-ois-line {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }
    .tsw-ois-badge {
      padding: 2px 7px;
      border-radius: 6px;
      background: rgba(45, 212, 191, 0.2);
      border: 1px solid rgba(45, 212, 191, 0.55);
      color: #5eead4;
      font-size: 11.5px;
      font-weight: 900;
      letter-spacing: 0.03em;
      flex-shrink: 0;
    }
    .tsw-ois-dest {
      font-size: 12.5px;
      font-weight: 800;
      color: #f8fafc;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tsw-ois-head-actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .tsw-icon-btn {
      pointer-events: auto;
      cursor: pointer;
      height: 24px;
      padding: 0 7px;
      border-radius: 6px;
      border: 1px solid rgba(148, 163, 184, 0.28);
      background: rgba(15, 23, 42, 0.78);
      color: #cbd5e1;
      font-size: 11px;
      font-weight: 700;
      font-family: inherit;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
    }
    .tsw-icon-btn:hover {
      background: rgba(30, 41, 59, 0.95);
      border-color: rgba(45, 212, 191, 0.65);
      color: #ffffff;
    }
    .tsw-icon-btn.is-active {
      background: rgba(13, 148, 136, 0.42);
      border-color: rgba(45, 212, 191, 0.85);
      color: #f0fdfa;
    }

    .tsw-ois-stop-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 8px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.14);
    }
    .tsw-ois-stop-left {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .tsw-ois-stop-kicker {
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #94a3b8;
      font-weight: 700;
    }
    .tsw-ois-stop-name {
      font-size: 12px;
      font-weight: 700;
      color: #f8fafc;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tsw-ois-dev-badge {
      padding: 3px 7px;
      border-radius: 6px;
      background: rgba(2, 6, 23, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.22);
      font-size: 11.5px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .tsw-ois-boarding {
      display: none;
      flex-direction: column;
      gap: 4px;
      padding: 5px 8px;
      border-radius: 7px;
      background: rgba(13, 148, 136, 0.16);
      border: 1px solid rgba(45, 212, 191, 0.35);
      font-size: 11px;
      font-weight: 700;
      color: #ccfbf1;
    }
    .tsw-ctx-bar {
      width: 100%;
      height: 4px;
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

    .tsw-ois-sig-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .tsw-ois-switch-btn {
      pointer-events: auto;
      cursor: pointer;
      flex: 1;
      min-width: 0;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 5px 8px;
      border-radius: 7px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(15, 23, 42, 0.72);
      color: #cbd5e1;
      font-size: 11px;
      font-weight: 700;
      font-family: inherit;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: border-color 120ms ease, background 120ms ease;
    }
    .tsw-ois-switch-btn:hover {
      border-color: rgba(45, 212, 191, 0.65);
      background: rgba(13, 148, 136, 0.22);
    }
    .tsw-ois-cocky {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 7px;
      border-radius: 7px;
      background: rgba(2, 6, 23, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.2);
      flex-shrink: 0;
    }
    .tsw-ois-cocky-lbl {
      font-size: 10.5px;
      font-weight: 700;
      color: #cbd5e1;
      font-variant-numeric: tabular-nums;
      max-width: 78px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tsw-ois-metrics {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding-top: 6px;
      border-top: 1px solid rgba(148, 163, 184, 0.14);
      font-size: 10.5px;
      font-variant-numeric: tabular-nums;
      color: #94a3b8;
    }
    .tsw-ois-metrics b {
      color: #f8fafc;
      font-weight: 800;
    }

    .tsw-ois-takeover-footer {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid rgba(56, 189, 248, 0.25);
      font-size: 11px;
      font-weight: 700;
      color: #bae6fd;
    }
    .tsw-ois-takeover-btn {
      pointer-events: auto;
      cursor: pointer;
      padding: 3px 8px;
      border-radius: 6px;
      border: 1px solid rgba(45, 212, 191, 0.65);
      background: rgba(13, 148, 136, 0.34);
      color: #99f6e4;
      font-size: 10.5px;
      font-weight: 800;
      font-family: inherit;
    }

    /* Corner settings popover under OIS */
    .tsw-corner-popover {
      display: none;
      flex-direction: column;
      gap: 8px;
      padding: 10px 11px;
      font-size: 11px;
      pointer-events: auto;
      max-height: calc(100vh - 220px);
      overflow-y: auto;
    }
    .tsw-pop-title {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #94a3b8;
      margin-bottom: 4px;
    }
    .tsw-pop-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      align-items: center;
    }
    .tsw-chip-btn {
      pointer-events: auto;
      cursor: pointer;
      padding: 3px 7px;
      border-radius: 6px;
      border: 1px solid rgba(148, 163, 184, 0.26);
      background: rgba(15, 23, 42, 0.72);
      color: #cbd5e1;
      font-size: 10.5px;
      font-weight: 700;
      font-family: inherit;
    }
    .tsw-chip-btn:hover {
      border-color: rgba(56, 189, 248, 0.65);
      color: #f8fafc;
    }
    .tsw-chip-btn.is-active {
      background: rgba(14, 116, 144, 0.45);
      border-color: rgba(45, 212, 191, 0.85);
      color: #ffffff;
    }
    .tsw-select {
      pointer-events: auto;
      padding: 4px 6px;
      border-radius: 6px;
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(45, 212, 191, 0.4);
      font-size: 11px;
      font-family: inherit;
      width: 100%;
    }

    /* 2. Bottom-Left Slim Driver Block + Contextual Warnings */
    .tsw-bottom-left-wrap {
      position: fixed;
      left: 16px;
      bottom: 16px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 7px;
      z-index: 110;
      transform-origin: bottom left;
    }
    .tsw-warnings-stack {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      max-width: 390px;
    }
    .tsw-warn-pill {
      display: none;
      padding: 4px 9px;
      border-radius: 7px;
      font-size: 11px;
      font-weight: 800;
      backdrop-filter: blur(8px);
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
    }

    .tsw-driver-card {
      padding: 10px 12px 9px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .tsw-driver-top {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .tsw-slider-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding-right: 10px;
      border-right: 1px solid rgba(148, 163, 184, 0.16);
      min-width: 44px;
    }
    .tsw-slider-rail {
      position: relative;
      width: 8px;
      height: 76px;
      border-radius: 99px;
      background: linear-gradient(180deg, rgba(45, 212, 191, 0.22) 0%, rgba(148, 163, 184, 0.16) 50%, rgba(249, 115, 22, 0.25) 100%);
      border: 1px solid rgba(148, 163, 184, 0.24);
    }
    .tsw-slider-thumb {
      position: absolute;
      left: 50%;
      width: 15px;
      height: 8px;
      border-radius: 4px;
      transform: translate(-50%, -50%);
      background: #f8fafc;
      box-shadow: 0 0 8px rgba(45, 212, 191, 0.65);
      transition: top 65ms ease-out, background 120ms ease;
    }
    .tsw-notch-badge {
      font-size: 11px;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
      color: #f8fafc;
      min-width: 34px;
      text-align: center;
    }

    .tsw-speedo-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .tsw-speedo-box {
      position: relative;
      width: 96px;
      height: 86px;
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
      font-size: 28px;
      font-weight: 900;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      color: #f8fafc;
      margin-top: 5px;
    }
    .tsw-speed-unit {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      margin-top: 1px;
    }
    .tsw-limit-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      min-width: 48px;
    }
    .tsw-limit-sign {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 13.5px;
      font-weight: 900;
      font-variant-numeric: tabular-nums;
      background: #f8fafc;
      color: #0f172a;
      border: 3.5px solid #ef4444;
      box-sizing: border-box;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }
    .tsw-limit-tag {
      font-size: 9.5px;
      font-weight: 700;
      color: #94a3b8;
      white-space: nowrap;
    }
    .tsw-next-limit {
      display: none;
      padding: 1px 5px;
      border-radius: 4px;
      background: rgba(245, 158, 11, 0.2);
      border: 1px solid rgba(251, 191, 36, 0.55);
      color: #fde68a;
      font-size: 9.5px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .tsw-tram-meta {
      font-size: 9.5px;
      font-weight: 700;
      color: #64748b;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    /* Compact single indicator row under speedometer */
    .tsw-ind-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
      padding-top: 6px;
      border-top: 1px solid rgba(148, 163, 184, 0.14);
    }
    .tsw-ind-btn {
      pointer-events: auto;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      padding: 3px 6px;
      border-radius: 6px;
      border: 1px solid rgba(148, 163, 184, 0.24);
      background: rgba(15, 23, 42, 0.72);
      color: #cbd5e1;
      font-size: 10px;
      font-weight: 700;
      font-family: inherit;
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
    }
    .tsw-ind-btn:hover {
      border-color: rgba(45, 212, 191, 0.6);
      color: #ffffff;
    }
    .tsw-ind-btn.is-on {
      background: rgba(13, 148, 136, 0.38);
      border-color: rgba(45, 212, 191, 0.85);
      color: #f0fdfa;
    }
    .tsw-ind-btn.is-warn {
      background: rgba(217, 119, 6, 0.38);
      border-color: rgba(251, 191, 36, 0.85);
      color: #fef3c7;
    }
    .tsw-ind-btn.is-disabled {
      opacity: 0.48;
    }
    .tsw-sand-bar {
      display: inline-block;
      width: 18px;
      height: 4px;
      border-radius: 99px;
      background: rgba(148, 163, 184, 0.25);
      overflow: hidden;
      vertical-align: middle;
    }
    .tsw-sand-fill {
      height: 100%;
      width: 100%;
      background: #fbbf24;
    }

    /* Tablet / touch controls */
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
      bottom: 196px;
      min-width: 158px;
    }
    .tsw-touch-action-pad {
      right: 16px;
      bottom: 196px;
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
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 46px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(15, 28, 42, 0.82);
      color: #f8fafc;
      font-family: inherit;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }
    .tsw-touch-btn small {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
    }
    .tsw-touch-stop {
      grid-column: span 3;
      min-height: 38px;
      background: linear-gradient(180deg, rgba(220, 38, 38, 0.86), rgba(153, 27, 27, 0.92));
      border-color: rgba(252, 165, 165, 0.65);
      color: #ffffff;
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
      text-transform: uppercase;
    }

    @media (max-height: 780px) {
      .tsw-ois-wrap {
        transform: scale(0.9);
      }
      .tsw-bottom-left-wrap {
        transform: scale(0.9);
      }
    }
  `;
  document.head.appendChild(style);
}

export class TramHud {
  private readonly root: HTMLDivElement;
  private readonly hudLayerEl: HTMLElement;
  private readonly cleanCabToastEl: HTMLElement;
  private readonly devOverlayEl: HTMLElement;

  // Top-right OIS / BUSE terminal
  private readonly oisLineNumEl: HTMLElement;
  private readonly oisDestEl: HTMLElement;
  private readonly settingsToggleBtn: HTMLButtonElement;
  private readonly menuBtn: HTMLButtonElement;
  private readonly nextStopEl: HTMLElement;
  private readonly nextStopDistEl: HTMLElement;
  private readonly deviationBadgeEl: HTMLElement;
  private readonly boardingPanelEl: HTMLElement;
  private readonly stopCycleMsgEl: HTMLElement;
  private readonly boardingBarWrapEl: HTMLElement;
  private readonly boardingBarFillEl: HTMLElement;
  private readonly switchBtn: HTMLButtonElement;
  private readonly cockyTlEl: SVGCircleElement;
  private readonly cockyTcEl: SVGCircleElement;
  private readonly cockyTrEl: SVGCircleElement;
  private readonly cockyBcEl: SVGCircleElement;
  private readonly signalLabelEl: HTMLElement;
  private readonly comfortEl: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly passengersEl: HTMLElement;
  private readonly takeoverFooterEl: HTMLElement;
  private readonly takeoverStatusTextEl: HTMLElement;
  private readonly returnToDispecerBtn: HTMLButtonElement;

  // Corner quick-settings popover
  private readonly cornerPopoverEl: HTMLElement;
  private readonly atmosphereButtons = new Map<AtmosphereId, HTMLButtonElement>();
  private readonly dynamicTimeBtn: HTMLButtonElement;
  private readonly christmasToggleBtn: HTMLButtonElement;
  private readonly lightsBtn: HTMLButtonElement;
  private readonly muteToggleBtn: HTMLButtonElement;
  private readonly dispatchToggleBtn: HTMLButtonElement;
  private readonly mapBtn: HTMLButtonElement;
  private readonly f3ToggleBtn: HTMLButtonElement;
  private readonly modeFreeBtn: HTMLButtonElement;
  private readonly modeNavBtn: HTMLButtonElement;
  private readonly navPanelEl: HTMLElement;
  private readonly destSelectEl: HTMLSelectElement;
  private readonly graphicsPresetButtons = new Map<GraphicsPresetId, HTMLButtonElement>();
  private readonly touchToggleBtn: HTMLButtonElement;

  // Bottom-left driver block & contextual warnings
  private readonly warnOverspeedEl: HTMLElement;
  private readonly warnSignalEl: HTMLElement;
  private readonly warnSlowZoneEl: HTMLElement;
  private readonly warnSlipEl: HTMLElement;
  private readonly warnIzsEl: HTMLElement;
  private readonly warnHazardEl: HTMLElement;
  private readonly warnNavEl: HTMLElement;
  private readonly warnHintEl: HTMLElement;
  private readonly dispatchRadioBannerEl: HTMLElement;
  private readonly dispatchRadioTextEl: HTMLElement;
  private lastDispatchRenderKey = '';

  private readonly sliderThumbEl: HTMLElement;
  private readonly notchBadgeEl: HTMLElement;
  private readonly speedArcEl: SVGCircleElement;
  private readonly speedEl: HTMLElement;
  private readonly speedLimitEl: HTMLElement;
  private readonly speedLimitTagEl: HTMLElement;
  private readonly upcomingLimitEl: HTMLElement;
  private readonly tramMetaEl: HTMLElement;

  // Compact indicator row
  private readonly indDoorsBtn: HTMLButtonElement;
  private readonly indBellBtn: HTMLButtonElement;
  private readonly indSwitchBtn: HTMLButtonElement;
  private readonly indCruiseBtn: HTMLButtonElement;
  private readonly indMirrorBtn: HTMLButtonElement;
  private readonly indSandBtn: HTMLButtonElement;
  private readonly sandFillEl: HTMLElement;
  private readonly indBlinkerLeftBtn: HTMLButtonElement;
  private readonly indBlinkerRightBtn: HTMLButtonElement;
  private readonly indBlinkerHazardBtn: HTMLButtonElement;
  private readonly indCamBtn: HTMLButtonElement;

  // Tablet touch controls
  private readonly touchDrivePadEl: HTMLElement;
  private readonly touchActionPadEl: HTMLElement;
  private readonly touchNotchEl: HTMLElement;
  private readonly touchStepUpBtn: HTMLButtonElement;
  private readonly touchNeutralBtn: HTMLButtonElement;
  private readonly touchStepDownBtn: HTMLButtonElement;
  private readonly touchStopBtn: HTMLButtonElement;
  private readonly oisCardEl: HTMLElement;
  private readonly driverCardEl: HTMLElement;
  private readonly touchDoorsBtn: HTMLButtonElement;
  private readonly touchSwitchBtn: HTMLButtonElement;
  private readonly touchBellBtn: HTMLButtonElement;
  private readonly touchCamBtn: HTMLButtonElement;

  private readonly isTouchCapableDevice: boolean;
  private keyBindings: KeyBindingMap = { ...DEFAULT_KEY_BINDINGS };
  private settingsOpen = false;
  private scheduleOpen = false;
  private readonly scheduleDrawerEl: HTMLElement;
  private readonly scheduleListEl: HTMLElement;
  private readonly scheduleToggleBtn: HTMLButtonElement;
  private lastScheduleSignature = '';
  private devOverlayVisible = false;
  private lastDevOverlayUpdateMs = -Infinity;
  private cleanCabMode = false;
  private cleanCabToastTimer: ReturnType<typeof setTimeout> | null = null;
  private touchMode = false;

  constructor(container: HTMLElement, callbacks: TramHudCallbacks) {
    ensureHudStyles();

    this.isTouchCapableDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));

    this.root = document.createElement('div');
    this.root.className = 'tsw-hud-root';

    const atmosphereButtonsHtml = ATMOSPHERE_ORDER.map((id) => {
      const preset = ATMOSPHERE_PRESETS[id];
      return `<button type="button" class="tsw-chip-btn" data-atmosphere="${id}">${preset.label}</button>`;
    }).join('');

    const graphicsButtonsHtml = GRAPHICS_PRESET_ORDER.map((id) => {
      const g = GRAPHICS_PRESETS[id];
      return `<button type="button" class="tsw-chip-btn" data-graphics-preset="${id}">${g.shortLabel}</button>`;
    }).join('');

    this.root.innerHTML = `
      <div class="tsw-clean-cab-toast" data-role="clean-cab-toast">
        Režim čisté kabiny — stiskni H pro zobrazení HUD
      </div>

      <div class="tsw-hud-layer" data-role="hud-layer">
        <!-- TOP-LEFT: F3 DEV OVERLAY (hidden by default) -->
        <div class="tsw-dev-overlay" data-role="dev-overlay"></div>

        <!-- TOP-RIGHT: UNIFIED PALUBNÍ POČÍTAČ DPO (OIS / BUSE) -->
        <div class="tsw-ois-wrap">
          <div class="tsw-glass tsw-ois-card" data-role="ois-card">
            <div class="tsw-ois-head">
              <div class="tsw-ois-line">
                <span class="tsw-ois-badge" data-role="ois-line-num">L1</span>
                <span class="tsw-ois-dest" data-role="ois-dest">Dubina</span>
              </div>
              <div class="tsw-ois-head-actions">
                <button type="button" class="tsw-icon-btn" data-role="schedule-toggle-btn" title="Jízdní řád linky (J)">JŘ [J]</button>
                <button type="button" class="tsw-icon-btn" data-role="corner-settings-btn" title="Rychlé nastavení (počasí, grafika, navigace)">⚙</button>
                <button type="button" class="tsw-icon-btn" data-role="menu-btn" title="Hlavní menu / Pauza (Esc)">Menu</button>
              </div>
            </div>

            <div class="tsw-ois-stop-row">
              <div class="tsw-ois-stop-left">
                <span class="tsw-ois-stop-kicker">Příští zastávka</span>
                <span class="tsw-ois-stop-name">
                  <span data-role="next-stop">—</span>
                  <span data-role="next-stop-dist" style="color:#5eead4;font-weight:800;margin-left:4px;"></span>
                </span>
              </div>
              <span class="tsw-ois-dev-badge" data-role="deviation">0:00</span>
            </div>

            <div class="tsw-ois-boarding" data-role="boarding-panel">
              <span data-role="stop-cycle-msg"></span>
              <div class="tsw-ctx-bar" data-role="boarding-wrap" style="display:none;">
                <div class="tsw-ctx-fill" data-role="boarding-fill"></div>
              </div>
            </div>

            <div class="tsw-ois-sig-row">
              <button type="button" class="tsw-ois-switch-btn" data-role="switch-top-btn" title="Přehodit nejbližší výhybku">
                <span>Výhybka —</span>
              </button>
              <div class="tsw-ois-cocky" title="Nejbližší tramvajové čočky">
                <svg width="28" height="20" viewBox="0 0 38 28" aria-label="Čočky">
                  <rect x="1" y="1" width="36" height="26" rx="6" fill="#060c14" stroke="rgba(148,163,184,0.35)" stroke-width="1.4"/>
                  <circle data-role="cocky-tl" cx="9.5" cy="9" r="3.4" fill="#1e293b"/>
                  <circle data-role="cocky-tc" cx="19" cy="9" r="3.4" fill="#1e293b"/>
                  <circle data-role="cocky-tr" cx="28.5" cy="9" r="3.4" fill="#1e293b"/>
                  <circle data-role="cocky-bc" cx="19" cy="19.5" r="3.4" fill="#1e293b"/>
                </svg>
                <span class="tsw-ois-cocky-lbl" data-role="signal-label">Volno</span>
              </div>
            </div>

            <div class="tsw-ois-metrics">
              <span>Komfort <b data-role="comfort">100 %</b></span>
              <span>Cestující <b data-role="passengers">0</b></span>
              <span>Skóre <b data-role="score" style="color:#2dd4bf;">100 b.</b></span>
            </div>

            <div class="tsw-ois-takeover-footer" data-role="dispecer-takeover-bar">
              <span data-role="takeover-status-text">Dispečer: +0 Kč</span>
              <button type="button" class="tsw-ois-takeover-btn" data-role="return-to-dispecer-btn">Zpět</button>
            </div>
          </div>

          <!-- COLLAPSIBLE CORNER QUICK SETTINGS POPOVER -->
          <div class="tsw-glass tsw-corner-popover" data-role="corner-popover">
            <div>
              <div class="tsw-pop-title">Počasí a denní doba</div>
              <div class="tsw-pop-row">
                ${atmosphereButtonsHtml}
              </div>
              <div class="tsw-pop-row" style="margin-top:5px;">
                <button type="button" class="tsw-chip-btn" data-role="dynamic-time-btn">Dynamický čas</button>
                <button type="button" class="tsw-chip-btn" data-role="lights-btn">Světla</button>
                <button type="button" class="tsw-chip-btn" data-role="christmas-toggle-btn">🎄 Vánoční</button>
              </div>
            </div>

            <div>
              <div class="tsw-pop-title">Trasa a zobrazení</div>
              <div class="tsw-pop-row">
                <button type="button" class="tsw-chip-btn" data-role="mode-nav">Navigace</button>
                <button type="button" class="tsw-chip-btn" data-role="mode-free">Volná jízda</button>
                <button type="button" class="tsw-chip-btn" data-role="map-btn">Mapa</button>
                <button type="button" class="tsw-chip-btn" data-role="mute-toggle-btn">Zvuk</button>
                <button type="button" class="tsw-chip-btn" data-role="dispatch-toggle-btn">Vysílačka</button>
              </div>
              <div data-role="nav-panel" style="display:none;margin-top:5px;">
                <select class="tsw-select" data-role="dest-select"></select>
              </div>
            </div>

            <div>
              <div class="tsw-pop-title">VÝKON A LADĚNÍ</div>
              <div class="tsw-pop-row">
                ${graphicsButtonsHtml}
                <button type="button" class="tsw-chip-btn" data-role="f3-toggle-btn">F3 FPS/Draw</button>
                <button type="button" class="tsw-chip-btn" data-role="touch-toggle-btn" style="${this.isTouchCapableDevice ? '' : 'display:none;'}">Dotyk</button>
              </div>
            </div>
          </div>

          <div class="tsw-glass tsw-schedule-drawer" data-role="schedule-drawer">
            <div class="tsw-schedule-title">
              <span>Jízdní řád linky</span>
              <span>[J]</span>
            </div>
            <div data-role="schedule-list"></div>
          </div>
        </div>

        <!-- BOTTOM-LEFT: CONTEXTUAL WARNINGS + SLIM DRIVER BLOCK -->
        <div class="tsw-bottom-left-wrap">
          <div class="tsw-warnings-stack">
            <div class="tsw-warn-pill" data-role="warn-overspeed" style="background:rgba(153,27,27,0.88);border:1px solid rgba(248,113,113,0.8);color:#fecaca;"></div>
            <div class="tsw-warn-pill" data-role="warn-signal" style="background:rgba(153,27,27,0.88);border:1px solid rgba(248,113,113,0.8);color:#fecaca;"></div>
            <div class="tsw-warn-pill" data-role="warn-slowzone" style="background:rgba(161,98,7,0.88);border:1px solid rgba(250,204,21,0.8);color:#fef08a;"></div>
            <div class="tsw-warn-pill" data-role="warn-slip" style="background:rgba(161,98,7,0.88);border:1px solid rgba(250,204,21,0.85);color:#fef08a;"></div>
            <div class="tsw-warn-pill" data-role="warn-izs" style="background:rgba(30,58,138,0.9);border:1px solid rgba(96,165,250,0.85);color:#dbeafe;"></div>
            <div class="tsw-warn-pill" data-role="warn-hazard" style="background:rgba(154,52,18,0.9);border:1px solid rgba(251,146,60,0.85);color:#ffedd5;"></div>
            <div class="tsw-warn-pill" data-role="warn-nav" style="background:rgba(13,148,136,0.28);border:1px solid rgba(45,212,191,0.5);color:#99f6e4;"></div>
            <div class="tsw-warn-pill" data-role="warn-hint" style="background:rgba(15,23,42,0.84);border:1px solid rgba(148,163,184,0.4);color:#e2e8f0;"></div>
          </div>

          <div class="tsw-glass tsw-driver-card" data-role="driver-card">
            <div class="tsw-driver-top">
              <div class="tsw-slider-col" title="Stupňový řadič (J4..0..B4)">
                <span style="font-size:9px;font-weight:800;color:#5eead4;">J4</span>
                <div class="tsw-slider-rail">
                  <div class="tsw-slider-thumb" data-role="lever-thumb" style="top:50%;"></div>
                </div>
                <span style="font-size:9px;font-weight:800;color:#fb923c;">B4</span>
                <div class="tsw-notch-badge" data-role="lever-caption">N</div>
              </div>

              <div class="tsw-speedo-row">
                <div class="tsw-speedo-box">
                  <svg class="tsw-speedo-svg" viewBox="0 0 100 90" aria-hidden="true">
                    <circle
                      cx="50" cy="46" r="${SPEEDO_RADIUS}"
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.2)"
                      stroke-width="7"
                      stroke-linecap="round"
                      stroke-dasharray="${SPEEDO_ARC.toFixed(2)} ${SPEEDO_CIRC.toFixed(2)}"
                      transform="rotate(135 50 46)"
                    />
                    <circle
                      data-role="speed-arc"
                      cx="50" cy="46" r="${SPEEDO_RADIUS}"
                      fill="none"
                      stroke="#2dd4bf"
                      stroke-width="7"
                      stroke-linecap="round"
                      stroke-dasharray="0 ${SPEEDO_CIRC.toFixed(2)}"
                      transform="rotate(135 50 46)"
                    />
                  </svg>
                  <div class="tsw-speed-val" data-role="speed">0</div>
                  <div class="tsw-speed-unit">km/h</div>
                </div>

                <div class="tsw-limit-col">
                  <div class="tsw-limit-sign" data-role="speed-limit">50</div>
                  <div class="tsw-limit-tag" data-role="speed-limit-tag">Limit</div>
                  <div class="tsw-next-limit" data-role="upcoming-limit">↓ 30</div>
                  <div class="tsw-tram-meta" data-role="tram-footer">nOVA</div>
                </div>
              </div>
            </div>

            <div class="tsw-ind-row">
              <button type="button" class="tsw-ind-btn" data-role="ind-doors">Dveře [E]</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-bell">Zvonek [B]</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-switch">Výhybka [G]</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-cruise">Tempomat [T]</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-mirror">Zrcátko [R]</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-sand">
                <span>Písek [P]</span>
                <span class="tsw-sand-bar"><span class="tsw-sand-fill" data-role="sand-fill"></span></span>
              </button>
              <button type="button" class="tsw-ind-btn" data-role="ind-blinker-l" title="Levý blinkr">◀</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-blinker-h" title="Výstražná světla">⚠</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-blinker-r" title="Pravý blinkr">▶</button>
              <button type="button" class="tsw-ind-btn" data-role="ind-cam">Kamera [C]</button>
            </div>
          </div>
        </div>

        <!-- DISPATCH RADIO BANNER (BOTTOM-CENTER SUBTITLES) -->
        <div class="tsw-glass tsw-radio-banner" data-role="dispatch-radio-banner" aria-live="polite">
          <div class="tsw-radio-head">
            <span class="tsw-radio-dot"></span>
            <span class="tsw-radio-badge">DISPEČINK DPO</span>
          </div>
          <div class="tsw-radio-text" data-role="dispatch-radio-text"></div>
        </div>

        <!-- TABLET TOUCH CONTROLS -->
        <div class="tsw-glass tsw-touch-pad tsw-touch-drive-pad" data-role="touch-drive-pad">
          <div class="tsw-touch-head">
            <span>Řadič</span>
            <span data-role="touch-notch-badge" style="color:#2dd4bf;font-weight:800;">0 (Výběh)</span>
          </div>
          <div class="tsw-touch-drive-grid">
            <button type="button" class="tsw-touch-btn" data-touch-btn="step-down">−<small>Brzda</small></button>
            <button type="button" class="tsw-touch-btn" data-touch-btn="neutral">0<small>Výběh</small></button>
            <button type="button" class="tsw-touch-btn" data-touch-btn="step-up">+<small>Jízda</small></button>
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
      </div>
    `;

    container.appendChild(this.root);

    this.hudLayerEl = this.root.querySelector('[data-role="hud-layer"]')!;
    this.cleanCabToastEl = this.root.querySelector('[data-role="clean-cab-toast"]')!;
    this.devOverlayEl = this.root.querySelector('[data-role="dev-overlay"]')!;

    this.oisLineNumEl = this.root.querySelector('[data-role="ois-line-num"]')!;
    this.oisDestEl = this.root.querySelector('[data-role="ois-dest"]')!;
    this.scheduleToggleBtn = this.root.querySelector('[data-role="schedule-toggle-btn"]')!;
    this.scheduleDrawerEl = this.root.querySelector('[data-role="schedule-drawer"]')!;
    this.scheduleListEl = this.root.querySelector('[data-role="schedule-list"]')!;
    this.settingsToggleBtn = this.root.querySelector('[data-role="corner-settings-btn"]')!;
    this.menuBtn = this.root.querySelector('[data-role="menu-btn"]')!;
    this.nextStopEl = this.root.querySelector('[data-role="next-stop"]')!;
    this.nextStopDistEl = this.root.querySelector('[data-role="next-stop-dist"]')!;
    this.deviationBadgeEl = this.root.querySelector('[data-role="deviation"]')!;
    this.boardingPanelEl = this.root.querySelector('[data-role="boarding-panel"]')!;
    this.stopCycleMsgEl = this.root.querySelector('[data-role="stop-cycle-msg"]')!;
    this.boardingBarWrapEl = this.root.querySelector('[data-role="boarding-wrap"]')!;
    this.boardingBarFillEl = this.root.querySelector('[data-role="boarding-fill"]')!;
    this.switchBtn = this.root.querySelector('[data-role="switch-top-btn"]')!;
    this.cockyTlEl = this.root.querySelector('[data-role="cocky-tl"]')!;
    this.cockyTcEl = this.root.querySelector('[data-role="cocky-tc"]')!;
    this.cockyTrEl = this.root.querySelector('[data-role="cocky-tr"]')!;
    this.cockyBcEl = this.root.querySelector('[data-role="cocky-bc"]')!;
    this.signalLabelEl = this.root.querySelector('[data-role="signal-label"]')!;
    this.comfortEl = this.root.querySelector('[data-role="comfort"]')!;
    this.scoreEl = this.root.querySelector('[data-role="score"]')!;
    this.passengersEl = this.root.querySelector('[data-role="passengers"]')!;
    this.takeoverFooterEl = this.root.querySelector('[data-role="dispecer-takeover-bar"]')!;
    this.takeoverStatusTextEl = this.root.querySelector('[data-role="takeover-status-text"]')!;
    this.returnToDispecerBtn = this.root.querySelector('[data-role="return-to-dispecer-btn"]')!;

    this.cornerPopoverEl = this.root.querySelector('[data-role="corner-popover"]')!;
    this.dynamicTimeBtn = this.root.querySelector('[data-role="dynamic-time-btn"]')!;
    this.christmasToggleBtn = this.root.querySelector('[data-role="christmas-toggle-btn"]')!;
    this.lightsBtn = this.root.querySelector('[data-role="lights-btn"]')!;
    this.muteToggleBtn = this.root.querySelector('[data-role="mute-toggle-btn"]')!;
    this.dispatchToggleBtn = this.root.querySelector('[data-role="dispatch-toggle-btn"]')!;
    this.mapBtn = this.root.querySelector('[data-role="map-btn"]')!;
    this.f3ToggleBtn = this.root.querySelector('[data-role="f3-toggle-btn"]')!;
    this.modeFreeBtn = this.root.querySelector('[data-role="mode-free"]')!;
    this.modeNavBtn = this.root.querySelector('[data-role="mode-nav"]')!;
    this.navPanelEl = this.root.querySelector('[data-role="nav-panel"]')!;
    this.destSelectEl = this.root.querySelector('[data-role="dest-select"]')!;
    this.touchToggleBtn = this.root.querySelector('[data-role="touch-toggle-btn"]')!;

    this.oisCardEl = this.root.querySelector('[data-role="ois-card"]')!;
    this.driverCardEl = this.root.querySelector('[data-role="driver-card"]')!;
    this.warnOverspeedEl = this.root.querySelector('[data-role="warn-overspeed"]')!;
    this.warnSignalEl = this.root.querySelector('[data-role="warn-signal"]')!;
    this.warnSlowZoneEl = this.root.querySelector('[data-role="warn-slowzone"]')!;
    this.warnSlipEl = this.root.querySelector('[data-role="warn-slip"]')!;
    this.warnIzsEl = this.root.querySelector('[data-role="warn-izs"]')!;
    this.warnHazardEl = this.root.querySelector('[data-role="warn-hazard"]')!;
    this.warnNavEl = this.root.querySelector('[data-role="warn-nav"]')!;
    this.warnHintEl = this.root.querySelector('[data-role="warn-hint"]')!;
    this.dispatchRadioBannerEl = this.root.querySelector('[data-role="dispatch-radio-banner"]')!;
    this.dispatchRadioTextEl = this.root.querySelector('[data-role="dispatch-radio-text"]')!;

    this.sliderThumbEl = this.root.querySelector('[data-role="lever-thumb"]')!;
    this.notchBadgeEl = this.root.querySelector('[data-role="lever-caption"]')!;
    this.speedArcEl = this.root.querySelector('[data-role="speed-arc"]')!;
    this.speedEl = this.root.querySelector('[data-role="speed"]')!;
    this.speedLimitEl = this.root.querySelector('[data-role="speed-limit"]')!;
    this.speedLimitTagEl = this.root.querySelector('[data-role="speed-limit-tag"]')!;
    this.upcomingLimitEl = this.root.querySelector('[data-role="upcoming-limit"]')!;
    this.tramMetaEl = this.root.querySelector('[data-role="tram-footer"]')!;

    this.indDoorsBtn = this.root.querySelector('[data-role="ind-doors"]')!;
    this.indBellBtn = this.root.querySelector('[data-role="ind-bell"]')!;
    this.indSwitchBtn = this.root.querySelector('[data-role="ind-switch"]')!;
    this.indCruiseBtn = this.root.querySelector('[data-role="ind-cruise"]')!;
    this.indMirrorBtn = this.root.querySelector('[data-role="ind-mirror"]')!;
    this.indSandBtn = this.root.querySelector('[data-role="ind-sand"]')!;
    this.sandFillEl = this.root.querySelector('[data-role="sand-fill"]')!;
    this.indBlinkerLeftBtn = this.root.querySelector('[data-role="ind-blinker-l"]')!;
    this.indBlinkerRightBtn = this.root.querySelector('[data-role="ind-blinker-r"]')!;
    this.indBlinkerHazardBtn = this.root.querySelector('[data-role="ind-blinker-h"]')!;
    this.indCamBtn = this.root.querySelector('[data-role="ind-cam"]')!;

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

    this.settingsToggleBtn.addEventListener('click', () => {
      this.settingsOpen = !this.settingsOpen;
      this.cornerPopoverEl.style.display = this.settingsOpen ? 'flex' : 'none';
      this.settingsToggleBtn.classList.toggle('is-active', this.settingsOpen);
    });
    this.menuBtn.addEventListener('click', callbacks.onOpenMenu);
    this.switchBtn.addEventListener('click', callbacks.onToggleSwitch);
    this.returnToDispecerBtn.addEventListener('click', () => callbacks.onReturnToDispecer?.());

    this.dynamicTimeBtn.addEventListener('click', () => callbacks.onToggleDynamicTime?.());
    this.christmasToggleBtn.addEventListener('click', callbacks.onToggleChristmasLights);
    this.lightsBtn.addEventListener('click', callbacks.onCycleHeadlights);
    this.muteToggleBtn.addEventListener('click', callbacks.onToggleMute);
    this.dispatchToggleBtn.addEventListener('click', () => callbacks.onToggleDispatch?.());
    this.mapBtn.addEventListener('click', callbacks.onToggleMinimap);
    this.f3ToggleBtn.addEventListener('click', () => {
      if (callbacks.onToggleDevOverlay) {
        callbacks.onToggleDevOverlay();
      } else {
        this.toggleDevOverlay();
      }
    });
    this.modeFreeBtn.addEventListener('click', () => callbacks.onDriveModeChange('free'));
    this.modeNavBtn.addEventListener('click', () => callbacks.onDriveModeChange('navigation'));
    this.destSelectEl.addEventListener('change', () => {
      callbacks.onSelectDestination(this.destSelectEl.value);
      this.destSelectEl.blur();
    });
    this.touchToggleBtn.addEventListener('click', () => {
      this.setTouchMode(!this.touchMode);
      callbacks.onTouchModeChange?.(this.touchMode);
    });

    this.scheduleToggleBtn.addEventListener('click', () => this.toggleScheduleDrawer());
    this.indDoorsBtn.addEventListener('click', callbacks.onToggleDoors);
    this.indBellBtn.addEventListener('click', callbacks.onRingBell);
    this.indSwitchBtn.addEventListener('click', callbacks.onToggleSwitch);
    this.indCruiseBtn.addEventListener('click', () => callbacks.onToggleCruiseControl?.());
    this.indMirrorBtn.addEventListener('click', () => callbacks.onToggleMirror?.());
    this.indSandBtn.addEventListener('click', () => callbacks.onActivateSand?.());
    this.indBlinkerLeftBtn.addEventListener('click', () => callbacks.onToggleBlinker?.('left'));
    this.indBlinkerRightBtn.addEventListener('click', () => callbacks.onToggleBlinker?.('right'));
    this.indBlinkerHazardBtn.addEventListener('click', () => callbacks.onToggleBlinker?.('hazard'));
    this.indCamBtn.addEventListener('click', callbacks.onToggleCamera);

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

    this.setTouchMode(this.isTouchCapableDevice);
    this.setKeyBindings(this.keyBindings);
  }

  toggleScheduleDrawer(): boolean {
    this.scheduleOpen = !this.scheduleOpen;
    this.scheduleDrawerEl.classList.toggle('is-open', this.scheduleOpen);
    this.scheduleToggleBtn.classList.toggle('is-active', this.scheduleOpen);
    return this.scheduleOpen;
  }

  isScheduleDrawerOpen(): boolean {
    return this.scheduleOpen;
  }

  setKeyBindings(bindings: KeyBindingMap): void {
    this.keyBindings = { ...bindings };
    const k = (id: keyof KeyBindingMap): string => formatKeyCodeLabel(this.keyBindings[id]);
    this.indDoorsBtn.textContent = `Dveře [${k('toggleDoors')}]`;
    this.indBellBtn.textContent = `Zvonek [${k('ringBell')}]`;
    this.indSwitchBtn.textContent = `Výhybka [${k('toggleSwitch')}]`;
    this.indCruiseBtn.textContent = `Tempomat [${k('toggleCruiseControl')}]`;
    this.indMirrorBtn.textContent = `Zrcátko [${k('toggleMirror')}]`;
    const sandLabel = this.indSandBtn.querySelector('span');
    if (sandLabel) sandLabel.textContent = `Písek [${k('activateSand')}]`;
    this.indBlinkerLeftBtn.title = `Levý blinkr (${k('blinkerLeft')})`;
    this.indBlinkerHazardBtn.title = `Výstražná světla (${k('blinkerHazard')})`;
    this.indBlinkerRightBtn.title = `Pravý blinkr (${k('blinkerRight')})`;
    this.indCamBtn.textContent = `Kamera [${k('toggleCamera')}]`;
    this.cleanCabToastEl.textContent = `Režim čisté kabiny — stiskni ${k('toggleHud')} pro zobrazení HUD`;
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

  toggleCleanCabMode(): boolean {
    this.cleanCabMode = !this.cleanCabMode;
    this.hudLayerEl.classList.toggle('is-hidden-cab', this.cleanCabMode);
    if (this.cleanCabToastTimer !== null) {
      clearTimeout(this.cleanCabToastTimer);
      this.cleanCabToastTimer = null;
    }
    if (this.cleanCabMode) {
      this.cleanCabToastEl.classList.add('is-visible');
      this.cleanCabToastTimer = setTimeout(() => {
        this.cleanCabToastEl.classList.remove('is-visible');
        this.cleanCabToastTimer = null;
      }, 2000);
    } else {
      this.cleanCabToastEl.classList.remove('is-visible');
    }
    return this.cleanCabMode;
  }

  isCleanCabMode(): boolean {
    return this.cleanCabMode;
  }

  toggleDevOverlay(): boolean {
    this.devOverlayVisible = !this.devOverlayVisible;
    this.devOverlayEl.style.display = this.devOverlayVisible ? 'block' : 'none';
    this.f3ToggleBtn.classList.toggle('is-active', this.devOverlayVisible);
    if (this.devOverlayVisible) {
      this.lastDevOverlayUpdateMs = -Infinity;
    }
    return this.devOverlayVisible;
  }

  isDevOverlayVisible(): boolean {
    return this.devOverlayVisible;
  }

  setTouchMode(enabled: boolean): void {
    this.touchMode = enabled;
    this.touchToggleBtn.classList.toggle('is-active', enabled);
    this.touchToggleBtn.style.display = this.isTouchCapableDevice || enabled ? 'inline-flex' : 'none';
    this.touchDrivePadEl.style.display = enabled ? 'flex' : 'none';
    this.touchActionPadEl.style.display = enabled ? 'flex' : 'none';
  }

  update(snapshot: HudSnapshot): void {
    // 1. Unified Top-Right OIS / BUSE Terminal
    if (snapshot.driveMode === 'free') {
      this.oisLineNumEl.textContent = 'VOLNÁ';
      this.oisDestEl.textContent = snapshot.navigationTarget ?? 'Ostrava DPO';
    } else {
      const parts = snapshot.lineLabel.split('•').map((p) => p.trim());
      const badgeText = (parts[0] ?? 'DPO').replace(/^LINKA\s*/i, 'L');
      this.oisLineNumEl.textContent = badgeText;
      this.oisDestEl.textContent = parts.slice(1).join(' → ') || snapshot.stopName;
    }

    const nextStop = snapshot.nextScheduledStopName ?? snapshot.stopName;
    const nextDist = snapshot.nextScheduledStopName
      ? snapshot.nextScheduledStopDistanceMeters
      : snapshot.stopDistanceMeters;
    this.nextStopEl.textContent = nextStop;
    this.nextStopDistEl.textContent =
      nextDist !== null && nextDist !== undefined ? `${Math.round(nextDist)} m` : '';

    const scheduleStatus = classifyScheduleDeviation(snapshot.scheduleDeviationSec);
    this.deviationBadgeEl.textContent = snapshot.formattedDeviation || scheduleStatus.displayText;
    this.deviationBadgeEl.style.color = scheduleStatus.color;

    if (snapshot.stopCyclePhase !== 'driving' && snapshot.stopCycleMessage) {
      this.boardingPanelEl.style.display = 'flex';
      this.stopCycleMsgEl.textContent = snapshot.stopCycleMessage;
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
      this.boardingPanelEl.style.display = 'none';
    }

    if (snapshot.upcomingSwitch) {
      const sw = snapshot.upcomingSwitch;
      const arrow = formatSwitchDirectionArrow(sw.direction);
      const dist = `${Math.round(sw.distanceMeters)} m`;
      this.switchBtn.innerHTML = `<span>Výhybka ${arrow} ${sw.locked ? '🔒' : ''}</span><span style="color:#5eead4;">${dist}</span>`;
      this.switchBtn.style.borderColor = sw.locked
        ? 'rgba(239, 68, 68, 0.7)'
        : sw.direction === 'straight'
          ? 'rgba(45, 212, 191, 0.45)'
          : 'rgba(245, 158, 11, 0.65)';
    } else {
      this.switchBtn.innerHTML = '<span>Výhybka —</span>';
      this.switchBtn.style.borderColor = 'rgba(148, 163, 184, 0.25)';
    }

    const setDot = (el: SVGCircleElement, on: boolean): void => {
      el.setAttribute('fill', on ? '#fef9c3' : '#1e293b');
      el.style.filter = on ? 'drop-shadow(0 0 3px #fde047)' : 'none';
    };
    if (snapshot.upcomingSignal) {
      const sig = snapshot.upcomingSignal;
      setDot(this.cockyTlEl, sig.dots.topLeft);
      setDot(this.cockyTcEl, sig.dots.topCenter);
      setDot(this.cockyTrEl, sig.dots.topRight);
      setDot(this.cockyBcEl, sig.dots.bottomCenter);
      this.signalLabelEl.textContent = `${formatTramSignalLabel(sig.aspect)} ${sig.distanceMeters}m`;
      this.signalLabelEl.style.color = sig.aspect === 'stop' ? '#fca5a5' : '#e2e8f0';
    } else {
      setDot(this.cockyTlEl, false);
      setDot(this.cockyTcEl, false);
      setDot(this.cockyTrEl, false);
      setDot(this.cockyBcEl, false);
      this.signalLabelEl.textContent = 'Volná';
      this.signalLabelEl.style.color = '#94a3b8';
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

    if (snapshot.dispecerTakeover?.active) {
      this.takeoverFooterEl.style.display = 'flex';
      this.takeoverStatusTextEl.textContent = `Dispečer: +${formatCzkAmount(snapshot.dispecerTakeover.earningsCzk)}`;
    } else {
      this.takeoverFooterEl.style.display = 'none';
    }

    // Corner popover state
    for (const [id, btn] of this.atmosphereButtons.entries()) {
      btn.classList.toggle('is-active', id === snapshot.atmosphere);
    }
    this.dynamicTimeBtn.classList.toggle('is-active', Boolean(snapshot.dynamicTimeOfDay));
    this.christmasToggleBtn.classList.toggle('is-active', snapshot.christmasLights);
    this.lightsBtn.textContent = formatHeadlightLabel(snapshot.headlightMode);
    this.muteToggleBtn.textContent = snapshot.audioMuted ? '🔇 Ztlumeno' : '🔊 Zvuk';
    this.muteToggleBtn.classList.toggle('is-active', !snapshot.audioMuted);
    const dispatchOn = snapshot.dispatchEnabled !== false;
    this.dispatchToggleBtn.textContent = dispatchOn ? '📻 Vysílačka' : '📻 Vys. VYP';
    this.dispatchToggleBtn.classList.toggle('is-active', dispatchOn);
    this.mapBtn.classList.toggle('is-active', snapshot.minimapVisible);

    const isNav = snapshot.driveMode === 'navigation';
    this.modeNavBtn.classList.toggle('is-active', isNav);
    this.modeFreeBtn.classList.toggle('is-active', !isNav);
    this.navPanelEl.style.display = isNav ? 'block' : 'none';
    if (isNav && snapshot.navigationTarget && this.destSelectEl.value !== snapshot.navigationTarget) {
      this.destSelectEl.value = snapshot.navigationTarget;
    }

    for (const [gid, btn] of this.graphicsPresetButtons.entries()) {
      btn.classList.toggle('is-active', gid === snapshot.graphicsPreset);
    }

    // F3 dev overlay (throttled to ~10 Hz to avoid per-frame DOM relayout)
    if (this.devOverlayVisible) {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (nowMs - this.lastDevOverlayUpdateMs >= 100) {
        this.lastDevOverlayUpdateMs = nowMs;
        const trisK = (snapshot.triangles / 1000).toFixed(1);
        const g = getGraphicsPreset(snapshot.graphicsPreset);
        const dcBudget = g.id === 'low' ? 260 : g.id === 'medium' ? 400 : 550;
        const dcColor = snapshot.drawCalls <= dcBudget ? 'OK' : 'HIGH';
        const shadowTag = g.shadowsEnabled ? `${g.shadowMapSize}px PCF` : 'stíny VYP';
        const bloomTag = g.bloomEnabled ? 'Bloom' : 'přímý';
        const fp = snapshot.frameProfiler;
        const profilerBlock = fp
          ? `FPS:        ${Math.round(fp.fps)} (${fp.avgFrameMs.toFixed(1)} ms avg)\n` +
            `Max (3s):   ${fp.maxFrameMs3s.toFixed(1)} ms | P95: ${fp.p95FrameMs3s.toFixed(1)} ms\n` +
            `Hitches:    ${fp.hitches10s} (>33ms / 10s)\n` +
            `CPU (ms):   build ${fp.chunkBuildMs.toFixed(2)} (pk ${fp.peakChunkBuildMs.toFixed(2)}) | disp ${fp.chunkDisposeMs.toFixed(2)} (pk ${fp.peakChunkDisposeMs.toFixed(2)})\n` +
            `            ai ${fp.aiMs.toFixed(2)} | render ${fp.renderMs.toFixed(2)}\n` +
            `ChunkQueue: build ${fp.chunkQueue.build} / dispose ${fp.chunkQueue.dispose}\n`
          : `FPS:        ${Math.round(snapshot.fps)}\n`;
        this.devOverlayEl.textContent =
          profilerBlock +
          `Draw Calls: ${snapshot.drawCalls} / ${dcBudget} (${dcColor})\n` +
          `Triangles:  ${trisK}k\n` +
          `Profil:     ${g.label} [${shadowTag}, ${bloomTag}, ${g.maxAnisotropy}x]\n` +
          `Počasí:     ${ATMOSPHERE_PRESETS[snapshot.atmosphere].label}\n` +
          `Chunky:     ${snapshot.loadedChunks} (LOD ${g.chunkVisibilityDistance}m)`;
      }
    }

    // 2. Contextual warnings above bottom-left speedometer (zero center clutter)
    const setPill = (el: HTMLElement, visible: boolean, text?: string): void => {
      el.style.display = visible ? 'block' : 'none';
      if (visible && text !== undefined) {
        el.textContent = text;
      }
    };

    const overspeedWarn = Boolean(snapshot.lastViolationText || snapshot.overspeed);
    setPill(
      this.warnOverspeedEl,
      overspeedWarn,
      snapshot.lastViolationText
        ? `⚠ ${snapshot.lastViolationText}`
        : `⚠ Překročení rychlosti (${Math.round(snapshot.speedKmh)} / ${Math.round(snapshot.speedLimitKmh)} km/h)`
    );

    const stopSignalWarn =
      snapshot.upcomingSignal?.aspect === 'stop' && snapshot.upcomingSignal.distanceMeters <= 45;
    setPill(
      this.warnSignalEl,
      Boolean(stopSignalWarn),
      stopSignalWarn
        ? `⛔ Stůj! Čočky za ${snapshot.upcomingSignal!.distanceMeters} m`
        : ''
    );

    setPill(
      this.warnSlowZoneEl,
      Boolean(snapshot.slowZoneActive),
      '🚧 Pomalá jízda 15 km/h (oprava tratě)'
    );

    setPill(
      this.warnSlipEl,
      Boolean(snapshot.wheelSlipActive || (snapshot.isSlippery && Math.abs(snapshot.speedKmh) > 35)),
      snapshot.wheelSlipActive
        ? `⚠ SKLUZ KOL — použij písek [${formatKeyCodeLabel(this.keyBindings.activateSand)}]!`
        : '⚠ Kluzké koleje (snížená adheze)'
    );

    setPill(
      this.warnIzsEl,
      Boolean(snapshot.izsWarningActive),
      '🚨 Pozor IZS — dej přednost!'
    );

    setPill(
      this.warnHazardEl,
      Boolean(snapshot.hazardWarningActive),
      `⚠ Překážka na trati — zpomal a zacinkej [${formatKeyCodeLabel(this.keyBindings.ringBell)}]`
    );

    setPill(
      this.warnNavEl,
      snapshot.driveMode === 'navigation' && Boolean(snapshot.navigationInstruction),
      snapshot.navigationInstruction
    );
    if (this.warnNavEl.style.display === 'block') {
      this.warnNavEl.style.color = snapshot.navigationAligned ? '#99f6e4' : '#fde68a';
    }

    setPill(this.warnHintEl, Boolean(snapshot.hintText), snapshot.hintText);

    // 2b. DPO Dispatch radio banner / subtitles
    const radio = snapshot.dispatchRadio;
    const radioActive = Boolean(radio?.active && radio.text && !snapshot.audioMuted);
    const renderKey = radioActive
      ? `1|${radio!.entryId ?? ''}|${radio!.priority}|${radio!.text}`
      : '0';
    if (renderKey !== this.lastDispatchRenderKey) {
      this.lastDispatchRenderKey = renderKey;
      this.dispatchRadioBannerEl.classList.toggle('is-visible', radioActive);
      this.dispatchRadioBannerEl.classList.toggle(
        'is-critical',
        radioActive && radio?.priority === 'critical'
      );
      if (radioActive && radio) {
        this.dispatchRadioTextEl.textContent = radio.text;
      }
    }

    // 3. Slim Bottom-Left Driver Block
    const notch = getControllerNotchSpec(snapshot.controllerNotchIndex);
    const activeIdx = snapshot.magneticBrakeActive ? -4 : notch.index;
    const thumbPct = ((4 - activeIdx) / 8) * 100;
    this.sliderThumbEl.style.top = `${thumbPct.toFixed(1)}%`;
    this.sliderThumbEl.style.background = snapshot.magneticBrakeActive
      ? '#ef4444'
      : activeIdx > 0
        ? '#2dd4bf'
        : activeIdx < 0
          ? '#fb923c'
          : '#f8fafc';

    if (snapshot.magneticBrakeActive) {
      this.notchBadgeEl.textContent = 'MAG';
      this.notchBadgeEl.style.color = '#fca5a5';
    } else if (notch.index > 0) {
      this.notchBadgeEl.textContent = notch.code;
      this.notchBadgeEl.style.color = '#5eead4';
    } else if (notch.index < 0) {
      this.notchBadgeEl.textContent = notch.code;
      this.notchBadgeEl.style.color = '#fdba74';
    } else {
      this.notchBadgeEl.textContent = 'N';
      this.notchBadgeEl.style.color = '#f8fafc';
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
    } else if (snapshot.slowZoneActive) {
      this.speedLimitEl.style.background = '#fef08a';
      this.speedLimitEl.style.color = '#0f172a';
      this.speedLimitEl.style.borderColor = '#d97706';
      this.speedLimitTagEl.textContent = 'Oprava 15';
      this.speedLimitTagEl.style.color = '#fde047';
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

    if (snapshot.tramDisplayName) {
      this.tramMetaEl.textContent = snapshot.tramDisplayName;
    }

    if (this.scheduleOpen && snapshot.routeScheduleRows) {
      const sig = snapshot.routeScheduleRows
        .map((r) => `${r.stopName}:${r.status}`)
        .join('|');
      if (sig !== this.lastScheduleSignature) {
        this.lastScheduleSignature = sig;
        this.scheduleListEl.innerHTML = snapshot.routeScheduleRows
          .map((r) => {
            const cls =
              r.status === 'serviced'
                ? 'tsw-schedule-row is-serviced'
                : r.status === 'current'
                  ? 'tsw-schedule-row is-current'
                  : 'tsw-schedule-row';
            const badge = r.status === 'serviced' ? '✓' : r.status === 'current' ? '▶' : '•';
            return `<div class="${cls}"><span>${badge} ${r.stopName}</span></div>`;
          })
          .join('');
      }
    }

    // 4. Compact Indicator Row
    this.indDoorsBtn.classList.toggle('is-on', snapshot.doorsOpen);
    this.indDoorsBtn.classList.toggle('is-warn', snapshot.doorPhase === 'closing');

    this.indSwitchBtn.classList.toggle(
      'is-on',
      Boolean(snapshot.upcomingSwitch && snapshot.upcomingSwitch.distanceMeters < 65)
    );
    this.indSwitchBtn.classList.toggle('is-warn', Boolean(snapshot.upcomingSwitch?.locked));

    const cruiseSupported = snapshot.cruiseSupported ?? true;
    this.indCruiseBtn.classList.toggle('is-disabled', !cruiseSupported);
    this.indCruiseBtn.classList.toggle('is-on', Boolean(snapshot.cruiseControlActive));

    this.indMirrorBtn.classList.toggle('is-on', Boolean(snapshot.mirrorActive));

    const sandPct = Math.max(0, Math.min(1, snapshot.sandLevel01 ?? 1)) * 100;
    this.sandFillEl.style.width = `${sandPct.toFixed(0)}%`;
    this.indSandBtn.classList.toggle('is-on', Boolean(snapshot.sandingActive));
    this.indSandBtn.classList.toggle('is-warn', Boolean(snapshot.wheelSlipActive));

    const blinker = snapshot.blinkerState ?? 'none';
    this.indBlinkerLeftBtn.classList.toggle('is-warn', blinker === 'left' || blinker === 'hazard');
    this.indBlinkerRightBtn.classList.toggle('is-warn', blinker === 'right' || blinker === 'hazard');
    this.indBlinkerHazardBtn.classList.toggle('is-warn', blinker === 'hazard');

    const camShort =
      snapshot.cameraMode === 'cab'
        ? 'Kabina'
        : snapshot.cameraMode === 'chase'
          ? 'Vnější'
          : 'Volná';
    this.indCamBtn.textContent = `${camShort} [${formatKeyCodeLabel(this.keyBindings.toggleCamera)}]`;

    // 5. Touch controls live state sync
    if (this.touchMode) {
      this.touchNotchEl.textContent = notch.index === 0 ? '0 (Výběh)' : notch.code;
      this.touchStopBtn.classList.toggle('is-engaged', snapshot.emergencyBrake);
      const doorsSub = this.touchDoorsBtn.querySelector('[data-role="touch-doors-sub"]');
      if (doorsSub) {
        doorsSub.textContent =
          snapshot.doorPhase === 'closing'
            ? 'Zavírání'
            : snapshot.doorsOpen
              ? 'Otevřeno'
              : 'Zavřeno';
      }
      const switchSub = this.touchSwitchBtn.querySelector('[data-role="touch-switch-sub"]');
      if (switchSub) {
        switchSub.textContent = snapshot.upcomingSwitch
          ? `${formatSwitchDirectionArrow(snapshot.upcomingSwitch.direction)} ${Math.round(snapshot.upcomingSwitch.distanceMeters)}m`
          : 'Žádná';
      }
      const camSub = this.touchCamBtn.querySelector('[data-role="touch-cam-sub"]');
      if (camSub) camSub.textContent = camShort;
    }
  }

  getOisCardElement(): HTMLElement {
    return this.oisCardEl;
  }

  setOnFootMode(on: boolean): void {
    this.driverCardEl.style.display = on ? 'none' : '';
    if (on) {
      this.touchDrivePadEl.style.display = 'none';
      this.touchActionPadEl.style.display = 'none';
    } else {
      this.setTouchMode(this.touchMode);
    }
  }

  setVisible(visible: boolean): void {
    this.root.style.display = visible ? 'block' : 'none';
  }

  dispose(): void {
    if (this.cleanCabToastTimer !== null) {
      clearTimeout(this.cleanCabToastTimer);
      this.cleanCabToastTimer = null;
    }
    this.root.remove();
  }
}
