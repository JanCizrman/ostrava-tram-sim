import {
  formatCzkAmount,
  type DriverReportCard,
  type DriverReportGrade,
} from '../core/index.ts';

export interface DriverReportModalCallbacks {
  readonly onNewShift: () => void;
  readonly onOpenDispecer: () => void;
  readonly onOpenMenu: () => void;
}

const GRADE_COLORS: Record<DriverReportGrade, { bg: string; border: string; text: string }> = {
  A: { bg: 'rgba(22, 163, 74, 0.28)', border: '#4ade80', text: '#86efac' },
  B: { bg: 'rgba(13, 148, 136, 0.28)', border: '#2dd4bf', text: '#5eead4' },
  C: { bg: 'rgba(202, 138, 4, 0.28)', border: '#facc15', text: '#fde047' },
  D: { bg: 'rgba(234, 88, 12, 0.28)', border: '#fb923c', text: '#fed7aa' },
  E: { bg: 'rgba(220, 38, 38, 0.28)', border: '#f87171', text: '#fecaca' },
  F: { bg: 'rgba(153, 27, 27, 0.45)', border: '#ef4444', text: '#fca5a5' },
};

/**
 * End-of-shift DPO Driver Evaluation Card (`Karta řidiče DPO`).
 */
export class DriverReportModal {
  private readonly backdrop: HTMLDivElement;
  private readonly bodyEl: HTMLElement;

  constructor(container: HTMLElement, callbacks: DriverReportModalCallbacks) {
    this.backdrop = document.createElement('div');
    this.backdrop.setAttribute('data-role', 'driver-report-modal');
    this.backdrop.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:275',
      'display:none',
      'align-items:center',
      'justify-content:center',
      'padding:16px',
      'background:rgba(2,6,23,0.82)',
      'backdrop-filter:blur(10px)',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#f8fafc',
      'box-sizing:border-box',
    ].join(';');

    this.backdrop.innerHTML = `
      <div style="width:min(620px,95vw);border-radius:16px;background:rgba(15,23,42,0.98);border:1px solid rgba(56,189,248,0.48);box-shadow:0 24px 64px rgba(0,0,0,0.75);overflow:hidden;">
        <div style="padding:15px 20px;border-bottom:1px solid rgba(148,163,184,0.2);background:rgba(2,6,23,0.55);display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:#38bdf8;font-weight:800;">Dopravní podnik Ostrava • Vyhodnocení směny</div>
            <h2 style="margin:2px 0 0;font-size:1.18rem;font-weight:900;color:#f8fafc;">Karta řidiče DPO</h2>
          </div>
          <span style="padding:4px 10px;border-radius:999px;font-size:0.72rem;font-weight:800;background:rgba(0,153,184,0.25);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;">Konečná stanice</span>
        </div>

        <div data-role="report-body" style="padding:18px 20px;"></div>

        <div style="padding:13px 20px;border-top:1px solid rgba(148,163,184,0.18);background:rgba(2,6,23,0.45);display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;">
          <button type="button" data-role="report-menu-btn" style="cursor:pointer;padding:8px 14px;border-radius:9px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#e2e8f0;font-size:0.8rem;font-weight:700;">Hlavní menu</button>
          <button type="button" data-role="report-dispecer-btn" style="cursor:pointer;padding:8px 14px;border-radius:9px;border:1px solid rgba(45,212,191,0.65);background:rgba(13,148,136,0.34);color:#99f6e4;font-size:0.8rem;font-weight:800;">Do Dispečera DPO</button>
          <button type="button" data-role="report-new-btn" style="cursor:pointer;padding:8px 16px;border-radius:9px;border:1px solid rgba(56,189,248,0.85);background:#0284c7;color:#ffffff;font-size:0.82rem;font-weight:800;">Nová směna</button>
        </div>
      </div>
    `;

    this.bodyEl = this.backdrop.querySelector('[data-role="report-body"]')!;
    this.backdrop.querySelector('[data-role="report-new-btn"]')!.addEventListener('click', () => {
      this.hide();
      callbacks.onNewShift();
    });
    this.backdrop.querySelector('[data-role="report-dispecer-btn"]')!.addEventListener('click', () => {
      this.hide();
      callbacks.onOpenDispecer();
    });
    this.backdrop.querySelector('[data-role="report-menu-btn"]')!.addEventListener('click', () => {
      this.hide();
      callbacks.onOpenMenu();
    });

    container.appendChild(this.backdrop);
  }

  show(report: DriverReportCard, isNewRecord: boolean): void {
    const gc = GRADE_COLORS[report.grade];
    const m = report.metrics;
    const km = (m.distanceDrivenMeters / 1000).toFixed(2);
    const statRow = (label: string, value: string, sub?: string): string => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:8px;background:rgba(2,6,23,0.55);border:1px solid rgba(148,163,184,0.16);">
        <div>
          <div style="font-size:0.78rem;font-weight:700;color:#e2e8f0;">${label}</div>
          ${sub ? `<div style="font-size:0.68rem;color:#94a3b8;">${sub}</div>` : ''}
        </div>
        <div style="font-size:0.84rem;font-weight:800;color:#f8fafc;font-variant-numeric:tabular-nums;">${value}</div>
      </div>
    `;

    this.bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 14px;border-radius:12px;background:rgba(2,6,23,0.65);border:1px solid rgba(148,163,184,0.22);margin-bottom:12px;">
        <div style="min-width:0;">
          <div style="font-size:0.94rem;font-weight:800;color:#f8fafc;">${report.lineLabel}</div>
          <div style="font-size:0.76rem;color:#94a3b8;margin-top:2px;">Vůz: <b style="color:#cbd5e1;">${report.tramDisplayName}</b> • Ujeto ${km} km</div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px;">
            ${
              report.cheatedThisShift
                ? `<span style="padding:3px 9px;border-radius:999px;font-size:0.74rem;font-weight:900;background:rgba(234,88,12,0.28);border:1px solid rgba(251,146,60,0.75);color:#fed7aa;">CHEAT / SANDBOX</span>
                   <span style="padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:700;background:rgba(51,65,85,0.55);border:1px solid rgba(148,163,184,0.45);color:#cbd5e1;">Rekordy, XP a výplata pozastaveny (Cheat režim)</span>`
                : `<span style="padding:3px 9px;border-radius:999px;font-size:0.74rem;font-weight:800;background:rgba(16,185,129,0.2);border:1px solid rgba(52,211,153,0.5);color:#6ee7b7;">Výplata do Dispečera: +${formatCzkAmount(report.payoutCzk)}</span>
                   ${isNewRecord ? '<span style="padding:3px 9px;border-radius:999px;font-size:0.74rem;font-weight:800;background:rgba(250,204,21,0.22);border:1px solid rgba(250,204,21,0.6);color:#fef08a;">🏆 Nový rekord linky!</span>' : ''}`
            }
          </div>
        </div>
        <div style="width:76px;height:76px;border-radius:14px;flex-shrink:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${gc.bg};border:2px solid ${gc.border};">
          <span style="font-size:2.1rem;font-weight:900;line-height:1;color:${gc.text};">${report.grade}</span>
          <span style="font-size:0.68rem;font-weight:800;color:#e2e8f0;margin-top:2px;">${report.totalScore}/100</span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
        ${statRow('Přesnost JŘ', `${report.punctualityScore} %`, `${m.onTimeStopsServiced} včas / ${m.delayedStopsServiced} zpožděno (${m.stopsServiced} zast.)`)}
        ${statRow('Plynulost a komfort', `${report.comfortScore} %`, `Skóre jízdy: ${Math.round(m.driverScore)} b.`)}
        ${statRow('Zóny pomalé jízdy (15)', `${report.slowZoneScore} %`, `Překročení v zóně: ${m.slowZoneViolations}×`)}
        ${statRow('Vyřešené překážky', `${m.hazardsCleared}×`, `Kolize s překážkou: ${m.hazardsHit}×`)}
        ${statRow('Odbavení cestující', `${m.passengersBoarded} os.`, `Dobíhající: ${m.runnersBoarded}×`)}
        ${statRow('Bezpečnost & profesionalita', `${report.safetyScore} %`, `Blinkry +${m.blinkerBonuses}× • IZS +${m.izsYieldBonuses}× • Čočky -${m.redLightViolations}×`)}
      </div>
    `;
    this.backdrop.style.display = 'flex';
  }

  hide(): void {
    this.backdrop.style.display = 'none';
  }

  isVisible(): boolean {
    return this.backdrop.style.display === 'flex';
  }

  dispose(): void {
    this.backdrop.remove();
  }
}
