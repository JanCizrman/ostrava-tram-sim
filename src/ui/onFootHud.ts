const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export class OnFootHud {
  private readonly root: HTMLDivElement;
  private readonly promptEl: HTMLDivElement;
  private readonly blockedEl: HTMLDivElement;
  private readonly progressWrap: HTMLDivElement;
  private readonly progressCircle: SVGCircleElement;
  private readonly progressLabelEl: HTMLDivElement;
  private readonly distancePillEl: HTMLDivElement;
  private readonly firstAidCardEl: HTMLDivElement;
  private readonly firstAidListEl: HTMLDivElement;
  private readonly modeHintEl: HTMLDivElement;

  constructor(container: HTMLElement) {
    this.root = document.createElement('div');
    this.root.setAttribute('data-role', 'onfoot-hud');
    this.root.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:128',
      'pointer-events:none',
      'display:none',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#f8fafc',
    ].join(';');

    this.root.innerHTML = `
      <!-- Center crosshair reticle -->
      <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:8px;height:8px;border-radius:999px;background:rgba(248,250,252,0.92);box-shadow:0 0 0 2px rgba(15,23,42,0.75);"></div>

      <!-- Context prompt + hold ring -->
      <div style="position:absolute;left:50%;top:55%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;">
        <div data-role="of-progress-wrap" style="display:none;align-items:center;justify-content:center;position:relative;width:46px;height:46px;">
          <svg width="46" height="46" viewBox="0 0 46 46" style="transform:rotate(-90deg);">
            <circle cx="23" cy="23" r="${RING_RADIUS}" fill="rgba(15,23,42,0.75)" stroke="rgba(148,163,184,0.35)" stroke-width="4" />
            <circle data-role="of-progress-circle" cx="23" cy="23" r="${RING_RADIUS}" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" stroke-dasharray="${RING_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${RING_CIRCUMFERENCE.toFixed(2)}" />
          </svg>
          <span data-role="of-progress-label" style="position:absolute;font-size:10px;font-weight:800;color:#e0f2fe;">0%</span>
        </div>
        <div data-role="of-prompt" style="display:none;padding:6px 13px;border-radius:10px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.6);font-size:0.82rem;font-weight:700;color:#f8fafc;box-shadow:0 6px 18px rgba(0,0,0,0.45);"></div>
        <div data-role="of-blocked" style="display:none;padding:4px 10px;border-radius:8px;background:rgba(153,27,27,0.9);border:1px solid rgba(248,113,113,0.7);font-size:0.74rem;font-weight:700;color:#fecaca;"></div>
      </div>

      <!-- Outside distance back to tram indicator -->
      <div data-role="of-distance-pill" style="display:none;position:fixed;bottom:20px;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:999px;background:rgba(15,23,42,0.85);border:1px solid rgba(250,204,21,0.5);font-size:0.78rem;font-weight:700;color:#fef08a;">
        ↩ Tramvaj: 0 m
      </div>

      <!-- First aid checklist -->
      <div data-role="of-firstaid-card" style="display:none;position:fixed;left:20px;bottom:20px;max-width:300px;padding:10px 13px;border-radius:12px;background:rgba(15,23,42,0.88);border:1px solid rgba(248,113,113,0.65);box-shadow:0 10px 28px rgba(0,0,0,0.45);">
        <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;font-weight:800;color:#fca5a5;margin-bottom:6px;">✚ První pomoc cestujícímu</div>
        <div data-role="of-firstaid-list" style="display:flex;flex-direction:column;gap:4px;font-size:0.76rem;color:#e2e8f0;"></div>
      </div>

      <!-- Controls reminder -->
      <div data-role="of-mode-hint" style="position:fixed;bottom:58px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:6px 12px;border-radius:10px;background:rgba(15,23,42,0.82);border:1px solid rgba(148,163,184,0.3);font-size:0.74rem;font-weight:600;color:#cbd5e1;">
        Pěší režim • <b>WASD</b> pohyb • <b>Shift</b> běh • <b>Myš</b> rozhlížení • <b>C</b> kamera • <b>F</b> interakce / kabina
      </div>
    `;

    this.promptEl = this.root.querySelector('[data-role="of-prompt"]')!;
    this.blockedEl = this.root.querySelector('[data-role="of-blocked"]')!;
    this.progressWrap = this.root.querySelector('[data-role="of-progress-wrap"]')!;
    this.progressCircle = this.root.querySelector('[data-role="of-progress-circle"]')!;
    this.progressLabelEl = this.root.querySelector('[data-role="of-progress-label"]')!;
    this.distancePillEl = this.root.querySelector('[data-role="of-distance-pill"]')!;
    this.firstAidCardEl = this.root.querySelector('[data-role="of-firstaid-card"]')!;
    this.firstAidListEl = this.root.querySelector('[data-role="of-firstaid-list"]')!;
    this.modeHintEl = this.root.querySelector('[data-role="of-mode-hint"]')!;

    container.appendChild(this.root);
  }

  show(): void {
    this.root.style.display = 'block';
  }

  hide(): void {
    this.root.style.display = 'none';
    this.setPrompt(null);
    this.setHoldProgress(null);
    this.setOutsideDistance(null);
    this.setFirstAidSteps(null);
  }

  setModeHint(cameraModeLabel: string): void {
    this.modeHintEl.innerHTML = `Pěší režim (${cameraModeLabel}) • <b>WASD</b> pohyb • <b>Shift</b> běh • <b>Myš</b> rozhlížení • <b>C</b> kamera • <b>F</b> interakce`;
  }

  setPrompt(text: string | null, blockedReason?: string | null): void {
    if (!text) {
      this.promptEl.style.display = 'none';
    } else {
      this.promptEl.textContent = text;
      this.promptEl.style.display = 'block';
    }
    if (!blockedReason) {
      this.blockedEl.style.display = 'none';
    } else {
      this.blockedEl.textContent = blockedReason;
      this.blockedEl.style.display = 'block';
    }
  }

  setHoldProgress(progress01: number | null): void {
    if (progress01 === null) {
      this.progressWrap.style.display = 'none';
      return;
    }
    const clamped = Math.max(0, Math.min(1, progress01));
    this.progressWrap.style.display = 'flex';
    const offset = RING_CIRCUMFERENCE * (1 - clamped);
    this.progressCircle.setAttribute('stroke-dashoffset', offset.toFixed(2));
    this.progressLabelEl.textContent = `${Math.round(clamped * 100)}%`;
  }

  setOutsideDistance(meters: number | null): void {
    if (meters === null) {
      this.distancePillEl.style.display = 'none';
      return;
    }
    this.distancePillEl.style.display = 'block';
    this.distancePillEl.textContent = `↩ Tramvaj: ${Math.round(meters)} m`;
  }

  setFirstAidSteps(steps: readonly { readonly label: string; readonly done: boolean }[] | null): void {
    if (!steps || steps.length === 0) {
      this.firstAidCardEl.style.display = 'none';
      return;
    }
    this.firstAidCardEl.style.display = 'block';
    this.firstAidListEl.innerHTML = steps
      .map(
        (s) =>
          `<div style="color:${s.done ? '#86efac' : '#f8fafc'};">${s.done ? '✓' : '○'} ${s.label}</div>`
      )
      .join('');
  }

  dispose(): void {
    this.root.remove();
  }
}
