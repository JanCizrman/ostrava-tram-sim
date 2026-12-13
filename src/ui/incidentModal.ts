import { formatCzkAmount } from '../core/index.ts';

export interface IncidentModalInfo {
  readonly kind: 'collision' | 'derailment';
  readonly title: string;
  readonly cause: string;
  readonly fineCzk: number;
  readonly distanceMeters?: number;
}

export interface IncidentModalCallbacks {
  readonly onClearAndContinue: () => void;
  readonly onRestartShift: () => void;
}

/**
 * Modal shown on OBB traffic collisions or switch/curve derailments ("Mimořádná událost — Dispečink DPO").
 */
export class IncidentModal {
  private readonly backdrop: HTMLDivElement;
  private readonly titleEl: HTMLElement;
  private readonly causeEl: HTMLElement;
  private readonly distanceRowEl: HTMLElement;
  private readonly distanceValEl: HTMLElement;
  private readonly fineEl: HTMLElement;
  private readonly clearBtn: HTMLButtonElement;
  private readonly restartBtn: HTMLButtonElement;

  constructor(container: HTMLElement, callbacks: IncidentModalCallbacks) {
    this.backdrop = document.createElement('div');
    this.backdrop.setAttribute('data-role', 'incident-modal');
    this.backdrop.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:278',
      'display:none',
      'align-items:center',
      'justify-content:center',
      'padding:16px',
      'background:rgba(15, 6, 6, 0.78)',
      'backdrop-filter:blur(8px)',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#f8fafc',
      'box-sizing:border-box',
    ].join(';');

    this.backdrop.innerHTML = `
      <div style="width:min(490px,94vw);border-radius:16px;background:rgba(15,23,42,0.98);border:2px solid rgba(239,68,68,0.72);box-shadow:0 24px 64px rgba(0,0,0,0.8);overflow:hidden;">
        <div style="padding:14px 18px;background:rgba(127,29,29,0.55);border-bottom:1px solid rgba(248,113,113,0.4);display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:#fecaca;font-weight:800;">Mimořádná událost • Dispečink DPO</div>
            <h2 data-role="incident-title" style="margin:2px 0 0;font-size:1.12rem;font-weight:900;color:#ffffff;">Dopravní nehoda</h2>
          </div>
          <span style="padding:3px 9px;border-radius:999px;font-size:0.72rem;font-weight:800;background:rgba(239,68,68,0.3);border:1px solid rgba(252,165,165,0.65);color:#fee2e2;">NOUZOVÉ ZASTAVENÍ</span>
        </div>

        <div style="padding:16px 18px;display:flex;flex-direction:column;gap:10px;">
          <div style="padding:10px 12px;border-radius:10px;background:rgba(2,6,23,0.65);border:1px solid rgba(148,163,184,0.22);">
            <div style="font-size:0.72rem;color:#94a3b8;font-weight:700;text-transform:uppercase;">Příčina události</div>
            <div data-role="incident-cause" style="font-size:0.9rem;font-weight:700;color:#f8fafc;margin-top:3px;">—</div>
          </div>
          <div data-role="incident-dist-row" style="display:none;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:10px;background:rgba(2,6,23,0.65);border:1px solid rgba(251,191,36,0.35);">
            <span style="font-size:0.8rem;font-weight:700;color:#fde68a;">Vykolejená vzdálenost</span>
            <span data-role="incident-dist-val" style="font-size:0.9rem;font-weight:900;color:#fef08a;">0 m</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:10px;background:rgba(127,29,29,0.24);border:1px solid rgba(248,113,113,0.38);">
            <span style="font-size:0.8rem;font-weight:700;color:#fecaca;">Škodní protokol / pokuta DPO</span>
            <span data-role="incident-fine" style="font-size:0.92rem;font-weight:900;color:#fca5a5;">-0 Kč</span>
          </div>
          <div style="font-size:0.74rem;color:#94a3b8;line-height:1.4;">
            Po odklizení události získá souprava krátkou 3s ochrannou imunitu pro bezpečný rozjezd.
          </div>
        </div>

        <div style="padding:12px 18px;border-top:1px solid rgba(148,163,184,0.18);background:rgba(2,6,23,0.45);display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
          <button type="button" data-role="incident-restart-btn" style="cursor:pointer;padding:8px 14px;border-radius:9px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#e2e8f0;font-size:0.8rem;font-weight:700;">Restartovat směnu</button>
          <button type="button" data-role="incident-clear-btn" style="cursor:pointer;padding:8px 16px;border-radius:9px;border:1px solid rgba(56,189,248,0.85);background:#0284c7;color:#ffffff;font-size:0.82rem;font-weight:800;">Odklidit nehodu a pokračovat</button>
        </div>
      </div>
    `;

    this.titleEl = this.backdrop.querySelector('[data-role="incident-title"]')!;
    this.causeEl = this.backdrop.querySelector('[data-role="incident-cause"]')!;
    this.distanceRowEl = this.backdrop.querySelector('[data-role="incident-dist-row"]')!;
    this.distanceValEl = this.backdrop.querySelector('[data-role="incident-dist-val"]')!;
    this.fineEl = this.backdrop.querySelector('[data-role="incident-fine"]')!;
    this.clearBtn = this.backdrop.querySelector('[data-role="incident-clear-btn"]')!;
    this.restartBtn = this.backdrop.querySelector('[data-role="incident-restart-btn"]')!;

    this.clearBtn.addEventListener('click', () => {
      this.hide();
      callbacks.onClearAndContinue();
    });
    this.backdrop.querySelector('[data-role="incident-restart-btn"]')!.addEventListener('click', () => {
      this.hide();
      callbacks.onRestartShift();
    });

    container.appendChild(this.backdrop);
  }

  show(info: IncidentModalInfo): void {
    this.titleEl.textContent = info.title;
    this.causeEl.textContent = info.cause;
    this.fineEl.textContent = `-${formatCzkAmount(info.fineCzk)}`;
    if (info.kind === 'derailment' && typeof info.distanceMeters === 'number') {
      this.distanceRowEl.style.display = 'flex';
      this.distanceValEl.textContent = `${info.distanceMeters.toFixed(1)} m`;
    } else {
      this.distanceRowEl.style.display = 'none';
    }
    this.clearBtn.textContent =
      info.kind === 'derailment'
        ? 'Nakolejit na nejbližší přímý úsek'
        : 'Odklidit nehodu a pokračovat';
    this.restartBtn.textContent = info.kind === 'derailment' ? 'Restartovat' : 'Restartovat směnu';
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
