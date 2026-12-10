import {
  DPO_LINES,
  LIGHTING_PRESETS,
  type DpoLineDirection,
  type TimeOfDay,
} from '../core/index.ts';

export interface LineMenuSelection {
  readonly lineId: string;
  readonly direction: DpoLineDirection;
  readonly timeOfDay: TimeOfDay;
}

export interface DpoLineMenuCallbacks {
  readonly onStartShift: (selection: LineMenuSelection) => void;
  readonly onResume: () => void;
  readonly onSelectTimeOfDay: (time: TimeOfDay) => void;
}

export class DpoLineMenu {
  private readonly backdrop: HTMLDivElement;
  private readonly lineCardsEl: HTMLElement;
  private readonly stopsListEl: HTMLElement;
  private readonly dirForwardBtn: HTMLButtonElement;
  private readonly dirReverseBtn: HTMLButtonElement;
  private readonly timeButtons = new Map<TimeOfDay, HTMLButtonElement>();
  private readonly startBtn: HTMLButtonElement;
  private readonly resumeBtn: HTMLButtonElement;

  private selectedLineId = '2';
  private selectedDirection: DpoLineDirection = 'forward';
  private selectedTime: TimeOfDay = 'day';
  private visible = true;
  private hasStartedOnce = false;

  constructor(container: HTMLElement, callbacks: DpoLineMenuCallbacks) {
    this.backdrop = document.createElement('div');
    this.backdrop.setAttribute('data-role', 'dpo-line-menu');
    this.backdrop.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:250',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:16px',
      'background:rgba(2,6,23,0.72)',
      'backdrop-filter:blur(8px)',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#f8fafc',
      'box-sizing:border-box',
    ].join(';');

    this.backdrop.innerHTML = `
      <div style="width:660px;max-width:100%;max-height:92vh;overflow-y:auto;padding:20px 22px;border-radius:16px;background:rgba(15,23,42,0.96);border:1px solid rgba(56,189,248,0.42);box-shadow:0 24px 60px rgba(0,0,0,0.65);box-sizing:border-box;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:0.74rem;text-transform:uppercase;letter-spacing:0.08em;color:#38bdf8;font-weight:700;">Dopravní podnik Ostrava a.s.</div>
            <h2 style="margin:2px 0 0;font-size:1.28rem;font-weight:800;color:#f8fafc;">Dispečink směn • Výběr linky</h2>
          </div>
          <span style="padding:4px 10px;border-radius:999px;font-size:0.74rem;font-weight:700;background:rgba(0,153,184,0.22);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;">Stadler Tango NF2</span>
        </div>

        <div data-role="line-cards" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:12px;"></div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(2,6,23,0.65);border:1px solid rgba(148,163,184,0.22);">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-size:0.76rem;color:#94a3b8;font-weight:600;">Směr:</span>
            <button type="button" data-role="dir-forward" style="cursor:pointer;padding:5px 11px;border-radius:7px;font-size:0.78rem;font-weight:700;border:1px solid rgba(56,189,248,0.6);background:rgba(14,116,144,0.45);color:#f8fafc;">Tam</button>
            <button type="button" data-role="dir-reverse" style="cursor:pointer;padding:5px 11px;border-radius:7px;font-size:0.78rem;font-weight:700;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.7);color:#cbd5e1;">Zpět</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-size:0.76rem;color:#94a3b8;font-weight:600;">Denní doba:</span>
            <button type="button" data-time="day" style="cursor:pointer;padding:5px 10px;border-radius:7px;font-size:0.76rem;font-weight:700;border:1px solid rgba(250,204,21,0.55);background:rgba(202,138,4,0.25);color:#fef08a;">Den</button>
            <button type="button" data-time="dusk" style="cursor:pointer;padding:5px 10px;border-radius:7px;font-size:0.76rem;font-weight:700;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.7);color:#cbd5e1;">Soumrak</button>
            <button type="button" data-time="night" style="cursor:pointer;padding:5px 10px;border-radius:7px;font-size:0.76rem;font-weight:700;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.7);color:#cbd5e1;">Noc</button>
          </div>
        </div>

        <div style="padding:10px 12px;border-radius:10px;background:rgba(2,6,23,0.65);border:1px solid rgba(148,163,184,0.22);margin-bottom:14px;">
          <div style="font-size:0.73rem;color:#94a3b8;margin-bottom:6px;font-weight:600;">Trasa a seznam zastávek:</div>
          <div data-role="stops-list" style="display:flex;flex-wrap:wrap;gap:5px;font-size:0.74rem;line-height:1.4;"></div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <span style="font-size:0.74rem;color:#94a3b8;">Tip: menu kdykoliv otevřete klávesou <b>Esc</b> • <b>M</b> minimapa • <b>N</b> den/noc • <b>L</b> světla</span>
          <div style="display:flex;gap:8px;margin-left:auto;">
            <button type="button" data-role="menu-resume" style="display:none;cursor:pointer;padding:8px 15px;border-radius:9px;font-size:0.84rem;font-weight:700;border:1px solid rgba(148,163,184,0.4);background:rgba(30,41,59,0.85);color:#e2e8f0;">Pokračovat v jízdě</button>
            <button type="button" data-role="menu-start" style="cursor:pointer;padding:8px 18px;border-radius:9px;font-size:0.86rem;font-weight:800;border:1px solid rgba(56,189,248,0.8);background:#0284c7;color:#ffffff;">Zahájit směnu</button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(this.backdrop);
    this.lineCardsEl = this.backdrop.querySelector('[data-role="line-cards"]')!;
    this.stopsListEl = this.backdrop.querySelector('[data-role="stops-list"]')!;
    this.dirForwardBtn = this.backdrop.querySelector('[data-role="dir-forward"]')!;
    this.dirReverseBtn = this.backdrop.querySelector('[data-role="dir-reverse"]')!;
    this.startBtn = this.backdrop.querySelector('[data-role="menu-start"]')!;
    this.resumeBtn = this.backdrop.querySelector('[data-role="menu-resume"]')!;

    for (const t of ['day', 'dusk', 'night'] as TimeOfDay[]) {
      const btn = this.backdrop.querySelector<HTMLButtonElement>(`[data-time="${t}"]`)!;
      this.timeButtons.set(t, btn);
      btn.addEventListener('click', () => {
        this.selectedTime = t;
        this.renderSelection();
        callbacks.onSelectTimeOfDay(t);
      });
    }

    this.dirForwardBtn.addEventListener('click', () => {
      this.selectedDirection = 'forward';
      this.renderSelection();
    });
    this.dirReverseBtn.addEventListener('click', () => {
      this.selectedDirection = 'reverse';
      this.renderSelection();
    });

    this.startBtn.addEventListener('click', () => {
      this.hasStartedOnce = true;
      this.setVisible(false);
      callbacks.onStartShift({
        lineId: this.selectedLineId,
        direction: this.selectedDirection,
        timeOfDay: this.selectedTime,
      });
    });

    this.resumeBtn.addEventListener('click', () => {
      this.setVisible(false);
      callbacks.onResume();
    });

    this.renderSelection();
  }

  isVisible(): boolean {
    return this.visible;
  }

  setVisible(open: boolean): void {
    this.visible = open;
    this.backdrop.style.display = open ? 'flex' : 'none';
    this.resumeBtn.style.display = this.hasStartedOnce ? 'inline-block' : 'none';
  }

  setTimeOfDay(time: TimeOfDay): void {
    this.selectedTime = time;
    this.renderSelection();
  }

  markStarted(): void {
    this.hasStartedOnce = true;
    this.resumeBtn.style.display = 'inline-block';
  }

  private renderSelection(): void {
    this.lineCardsEl.innerHTML = '';
    for (const line of DPO_LINES) {
      const active = line.id === this.selectedLineId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-line-id', line.id);
      btn.style.cssText = [
        'cursor:pointer',
        'text-align:left',
        'padding:10px 12px',
        'border-radius:10px',
        `border:1px solid ${active ? 'rgba(56,189,248,0.85)' : 'rgba(148,163,184,0.24)'}`,
        `background:${active ? 'rgba(14,116,144,0.34)' : 'rgba(2,6,23,0.68)'}`,
        'color:#f8fafc',
        'display:flex',
        'align-items:center',
        'gap:10px',
      ].join(';');
      btn.innerHTML = `
        <span style="width:32px;height:32px;border-radius:8px;background:${line.badgeColor};display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:1rem;color:#ffffff;flex-shrink:0;">${line.number}</span>
        <span style="min-width:0;">
          <div style="font-size:0.82rem;font-weight:700;color:#f8fafc;">Linka ${line.number}</div>
          <div style="font-size:0.72rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${line.reverseDestination} ↔ ${line.forwardDestination}</div>
        </span>
      `;
      btn.addEventListener('click', () => {
        this.selectedLineId = line.id;
        this.renderSelection();
      });
      this.lineCardsEl.appendChild(btn);
    }

    const activeLine = DPO_LINES.find((l) => l.id === this.selectedLineId) ?? DPO_LINES[1];
    this.dirForwardBtn.textContent = `→ ${activeLine.forwardDestination}`;
    this.dirReverseBtn.textContent = `← ${activeLine.reverseDestination}`;

    const setDirStyle = (btn: HTMLButtonElement, isActive: boolean): void => {
      btn.style.borderColor = isActive ? 'rgba(56,189,248,0.75)' : 'rgba(148,163,184,0.3)';
      btn.style.background = isActive ? 'rgba(14,116,144,0.45)' : 'rgba(30,41,59,0.7)';
      btn.style.color = isActive ? '#ffffff' : '#cbd5e1';
    };
    setDirStyle(this.dirForwardBtn, this.selectedDirection === 'forward');
    setDirStyle(this.dirReverseBtn, this.selectedDirection === 'reverse');

    for (const [t, btn] of this.timeButtons.entries()) {
      const isActive = t === this.selectedTime;
      btn.textContent = LIGHTING_PRESETS[t].label;
      btn.style.borderColor = isActive ? 'rgba(250,204,21,0.85)' : 'rgba(148,163,184,0.3)';
      btn.style.background = isActive ? 'rgba(202,138,4,0.34)' : 'rgba(30,41,59,0.7)';
      btn.style.color = isActive ? '#fef08a' : '#cbd5e1';
    }

    const stops =
      this.selectedDirection === 'forward'
        ? activeLine.stopNames
        : [...activeLine.stopNames].reverse();
    this.stopsListEl.innerHTML = stops
      .map((s, idx) => {
        const isEndpoint = idx === 0 || idx === stops.length - 1;
        const badge = isEndpoint
          ? 'background:rgba(56,189,248,0.22);border:1px solid rgba(56,189,248,0.45);color:#e0f2fe;font-weight:700;'
          : 'background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.22);color:#cbd5e1;';
        const arrow = idx < stops.length - 1 ? '<span style="color:#64748b;">›</span>' : '';
        return `<span style="padding:2px 7px;border-radius:6px;${badge}">${s}</span>${arrow}`;
      })
      .join(' ');
  }

  dispose(): void {
    this.backdrop.remove();
  }
}
