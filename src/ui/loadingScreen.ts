import type { LoadingState } from '../core/loadingState.ts';

const LOADING_STYLE_ID = 'dpo-loading-screen-styles';
const FADE_OUT_MS = 380;
const DEFAULT_FALLBACK_TIMEOUT_MS = 12_000;

function ensureLoadingStyles(): void {
  if (typeof document === 'undefined' || document.getElementById(LOADING_STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = LOADING_STYLE_ID;
  style.textContent = `
    .dpo-loading-overlay {
      position: fixed;
      inset: 0;
      z-index: 400;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      box-sizing: border-box;
      background:
        radial-gradient(circle at 20% 20%, rgba(14, 116, 144, 0.24), transparent 52%),
        radial-gradient(circle at 80% 80%, rgba(45, 212, 191, 0.14), transparent 48%),
        rgba(2, 6, 23, 0.96);
      backdrop-filter: blur(10px);
      color: #e2e8f0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      opacity: 1;
      transition: opacity ${FADE_OUT_MS}ms ease;
      pointer-events: auto;
    }
    .dpo-loading-overlay.is-hidden {
      opacity: 0;
      pointer-events: none;
    }
    .dpo-loading-card {
      width: min(520px, 92vw);
      background: rgba(15, 23, 42, 0.94);
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-top: 3px solid #2dd4bf;
      border-radius: 14px;
      padding: 26px 28px 22px;
      box-sizing: border-box;
      box-shadow: 0 24px 64px rgba(2, 6, 23, 0.72);
    }
    .dpo-loading-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 18px;
    }
    .dpo-loading-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #5eead4;
      background: rgba(45, 212, 191, 0.18);
      border: 1px solid rgba(45, 212, 191, 0.38);
    }
    .dpo-loading-title {
      font-size: clamp(16px, 2.2vw, 20px);
      font-weight: 700;
      color: #f8fafc;
      letter-spacing: -0.01em;
    }
    .dpo-loading-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }
    .dpo-loading-phase {
      font-size: 14px;
      font-weight: 600;
      color: #cbd5e1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .dpo-loading-pct {
      font-size: 14px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #38bdf8;
      flex-shrink: 0;
    }
    .dpo-loading-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: rgba(30, 41, 59, 0.95);
      border: 1px solid rgba(56, 189, 248, 0.18);
      overflow: hidden;
    }
    .dpo-loading-fill {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, #0284c7, #38bdf8 55%, #2dd4bf);
      transition: width 180ms ease-out;
    }
    .dpo-loading-detail {
      margin-top: 8px;
      min-height: 18px;
      font-size: 12px;
      color: #94a3b8;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .dpo-loading-tip {
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1px solid rgba(148, 163, 184, 0.18);
      font-size: 12.5px;
      line-height: 1.45;
      color: #7dd3fc;
    }
  `;
  document.head.appendChild(style);
}

export class LoadingScreen {
  private readonly root: HTMLDivElement;
  private readonly titleEl: HTMLDivElement;
  private readonly phaseEl: HTMLDivElement;
  private readonly pctEl: HTMLDivElement;
  private readonly fillEl: HTMLDivElement;
  private readonly detailEl: HTMLDivElement;
  private readonly tipEl: HTMLDivElement;
  private hideTimer: number | null = null;
  private fallbackTimer: number | null = null;
  private disposed = false;

  constructor(
    container: HTMLElement,
    private readonly fallbackTimeoutMs = DEFAULT_FALLBACK_TIMEOUT_MS
  ) {
    ensureLoadingStyles();

    this.root = document.createElement('div');
    this.root.className = 'dpo-loading-overlay';
    this.root.setAttribute('role', 'status');
    this.root.setAttribute('aria-live', 'polite');

    const card = document.createElement('div');
    card.className = 'dpo-loading-card';

    const brand = document.createElement('div');
    brand.className = 'dpo-loading-brand';

    const badge = document.createElement('span');
    badge.className = 'dpo-loading-badge';
    badge.textContent = 'DPO Ostrava';

    this.titleEl = document.createElement('div');
    this.titleEl.className = 'dpo-loading-title';
    this.titleEl.textContent = 'Simulátor ostravské tramvaje';

    brand.append(badge, this.titleEl);

    const row = document.createElement('div');
    row.className = 'dpo-loading-row';

    this.phaseEl = document.createElement('div');
    this.phaseEl.className = 'dpo-loading-phase';
    this.phaseEl.textContent = 'Načítání tramvajové sítě';

    this.pctEl = document.createElement('div');
    this.pctEl.className = 'dpo-loading-pct';
    this.pctEl.textContent = '0 %';

    row.append(this.phaseEl, this.pctEl);

    const track = document.createElement('div');
    track.className = 'dpo-loading-track';
    this.fillEl = document.createElement('div');
    this.fillEl.className = 'dpo-loading-fill';
    track.appendChild(this.fillEl);

    this.detailEl = document.createElement('div');
    this.detailEl.className = 'dpo-loading-detail';

    this.tipEl = document.createElement('div');
    this.tipEl.className = 'dpo-loading-tip';

    card.append(brand, row, track, this.detailEl, this.tipEl);
    this.root.appendChild(card);
    container.appendChild(this.root);

    this.armFallbackTimer();
  }

  private clearTimers(): void {
    if (this.hideTimer !== null) {
      window.clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  private armFallbackTimer(): void {
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
    }
    this.fallbackTimer = window.setTimeout(() => {
      this.complete();
    }, this.fallbackTimeoutMs);
  }

  show(title?: string, initialState?: LoadingState): void {
    if (this.disposed) return;
    this.clearTimers();
    if (title) {
      this.titleEl.textContent = title;
    }
    this.root.style.display = 'flex';
    // Force reflow so subsequent fade-in/out transitions behave reliably.
    void this.root.offsetWidth;
    this.root.classList.remove('is-hidden');
    if (initialState) {
      this.update(initialState);
    }
    this.armFallbackTimer();
  }

  update(state: LoadingState): void {
    if (this.disposed) return;
    const pct = Math.max(0, Math.min(100, Math.round(state.progress)));
    this.phaseEl.textContent = state.label;
    this.pctEl.textContent = `${pct} %`;
    this.fillEl.style.width = `${pct}%`;
    this.detailEl.textContent = state.detail;
    this.tipEl.textContent = state.tip;

    if (state.completed) {
      this.complete();
    }
  }

  complete(): void {
    if (this.disposed) return;
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    this.pctEl.textContent = '100 %';
    this.fillEl.style.width = '100%';
    this.root.classList.add('is-hidden');

    if (this.hideTimer !== null) {
      window.clearTimeout(this.hideTimer);
    }
    this.hideTimer = window.setTimeout(() => {
      if (!this.disposed) {
        this.root.style.display = 'none';
      }
      this.hideTimer = null;
    }, FADE_OUT_MS + 40);
  }

  isVisible(): boolean {
    return !this.disposed && this.root.style.display !== 'none' && !this.root.classList.contains('is-hidden');
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clearTimers();
    this.root.remove();
  }
}
