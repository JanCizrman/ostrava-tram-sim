import {
  autocompleteDevCommand,
  hasActiveCheat,
  type CheatState,
} from '../core/devConsole.ts';

export type DevConsoleQuickAction =
  | 'next_stop'
  | 'toggle_god'
  | 'toggle_noderail'
  | 'toggle_fast150'
  | 'toggle_day_night'
  | 'toggle_traffic'
  | 'porsche_add_1'
  | 'porsche_add_5'
  | 'porsche_clear'
  | 'reset';

export interface DevConsoleOverlayCallbacks {
  readonly onExecute: (command: string) => void | Promise<void>;
  readonly onQuickAction: (action: DevConsoleQuickAction) => void | Promise<void>;
  readonly getStopNames: () => readonly string[];
  readonly onOpenChange?: (open: boolean) => void;
}

const MAX_HISTORY = 50;
const MAX_LOG_LINES = 140;

const QUICK_CHIPS: readonly { id: DevConsoleQuickAction; label: string }[] = [
  { id: 'next_stop', label: 'Další zastávka' },
  { id: 'toggle_god', label: 'God Mode' },
  { id: 'toggle_noderail', label: 'Bez vykolejení' },
  { id: 'toggle_fast150', label: '200 / -150 km/h + Boost' },
  { id: 'toggle_day_night', label: 'Den / Noc' },
  { id: 'toggle_traffic', label: 'Provoz ON/OFF' },
  { id: 'porsche_add_1', label: 'Porsche +1' },
  { id: 'porsche_add_5', label: 'Porsche +5' },
  { id: 'porsche_clear', label: 'Smazat Porsche' },
  { id: 'reset', label: 'Reset' },
];

/**
 * Minimalist DPO-styled in-game developer console overlay (Sandbox / QA).
 * Opens with Backquote (`~` under Esc) or `Ctrl+Shift+C`; closes with `Esc`.
 */
export class DevConsoleOverlay {
  private readonly panelEl: HTMLDivElement;
  private readonly logEl: HTMLDivElement;
  private readonly inputEl: HTMLInputElement;
  private readonly badgeEl: HTMLDivElement;
  private readonly chipEls = new Map<DevConsoleQuickAction, HTMLButtonElement>();
  private readonly callbacks: DevConsoleOverlayCallbacks;

  private opened = false;
  private history: string[] = [];
  private historyCursor = -1;
  private lastDraft = '';

  constructor(container: HTMLElement, callbacks: DevConsoleOverlayCallbacks) {
    this.callbacks = callbacks;

    // Compact top-right indicator shown whenever a cheat is active or used this shift
    this.badgeEl = document.createElement('div');
    this.badgeEl.setAttribute('data-role', 'dev-cheat-badge');
    this.badgeEl.textContent = 'DEV/CHEAT';
    this.badgeEl.title = 'Aktivní vývojářský / cheat režim (rekordy a XP vypnuty)';
    this.badgeEl.style.cssText = [
      'position:fixed',
      'top:10px',
      'right:12px',
      'z-index:126',
      'display:none',
      'padding:2px 8px',
      'border-radius:999px',
      'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
      'font-size:0.66rem',
      'font-weight:800',
      'letter-spacing:0.06em',
      'color:#fed7aa',
      'background:rgba(124,45,18,0.78)',
      'border:1px solid rgba(251,146,60,0.72)',
      'pointer-events:none',
      'user-select:none',
    ].join(';');
    container.appendChild(this.badgeEl);

    // Main terminal panel docked in the top half so the track remains visible below
    this.panelEl = document.createElement('div');
    this.panelEl.setAttribute('data-role', 'dev-console');
    this.panelEl.style.cssText = [
      'position:fixed',
      'top:10px',
      'left:50%',
      'transform:translateX(-50%)',
      'width:min(780px,94vw)',
      'max-height:46vh',
      'z-index:310',
      'display:none',
      'flex-direction:column',
      'border-radius:10px',
      'background:rgba(8,15,25,0.90)',
      'backdrop-filter:blur(10px)',
      '-webkit-backdrop-filter:blur(10px)',
      'border:1px solid rgba(56,189,248,0.35)',
      'box-shadow:0 16px 42px rgba(0,0,0,0.62)',
      'color:#e2e8f0',
      'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
      'font-size:12px',
      'overflow:hidden',
      'box-sizing:border-box',
    ].join(';');

    const header = document.createElement('div');
    header.style.cssText = [
      'display:flex',
      'align-items:center',
      'justify-content:space-between',
      'gap:8px',
      'padding:7px 12px',
      'background:rgba(2,6,23,0.65)',
      'border-bottom:1px solid rgba(56,189,248,0.22)',
      'user-select:none',
    ].join(';');

    const title = document.createElement('div');
    title.style.cssText = 'display:flex;align-items:center;gap:8px;';
    title.innerHTML =
      '<span style="font-weight:800;font-size:11px;letter-spacing:0.06em;color:#38bdf8;">DPO DEV KONZOLE (SANDBOX / QA)</span>' +
      '<span style="font-size:10px;color:#94a3b8;border:1px solid rgba(148,163,184,0.3);border-radius:4px;padding:1px 5px;">~ / Esc</span>';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.title = 'Zavřít konzoli (Esc)';
    closeBtn.setAttribute('data-role', 'dev-console-close');
    closeBtn.style.cssText = [
      'cursor:pointer',
      'width:22px',
      'height:22px',
      'border-radius:5px',
      'border:1px solid rgba(148,163,184,0.35)',
      'background:rgba(30,41,59,0.75)',
      'color:#e2e8f0',
      'font-size:14px',
      'line-height:1',
      'display:flex',
      'align-items:center',
      'justify-content:center',
    ].join(';');
    closeBtn.addEventListener('click', () => this.close());
    header.append(title, closeBtn);

    const chipsBar = document.createElement('div');
    chipsBar.style.cssText = [
      'display:flex',
      'flex-wrap:wrap',
      'gap:5px',
      'padding:7px 12px',
      'border-bottom:1px solid rgba(148,163,184,0.16)',
      'background:rgba(15,23,42,0.5)',
    ].join(';');

    for (const chip of QUICK_CHIPS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = chip.label;
      btn.setAttribute('data-role', `dev-chip-${chip.id}`);
      btn.style.cssText = this.getChipStyle(false, chip.id === 'reset');
      btn.addEventListener('click', () => {
        void this.callbacks.onQuickAction(chip.id);
        this.inputEl.focus();
      });
      this.chipEls.set(chip.id, btn);
      chipsBar.appendChild(btn);
    }

    this.logEl = document.createElement('div');
    this.logEl.setAttribute('data-role', 'dev-console-log');
    this.logEl.style.cssText = [
      'flex:1 1 auto',
      'min-height:68px',
      'max-height:22vh',
      'overflow-y:auto',
      'padding:7px 12px',
      'display:flex',
      'flex-direction:column',
      'gap:2px',
      'line-height:1.38',
      'white-space:pre-wrap',
      'word-break:break-word',
      'color:#cbd5e1',
    ].join(';');

    const inputRow = document.createElement('div');
    inputRow.style.cssText = [
      'display:flex',
      'align-items:center',
      'gap:6px',
      'padding:7px 12px',
      'background:rgba(2,6,23,0.72)',
      'border-top:1px solid rgba(56,189,248,0.22)',
    ].join(';');

    const prompt = document.createElement('span');
    prompt.textContent = '>';
    prompt.style.cssText = 'color:#38bdf8;font-weight:900;user-select:none;';

    this.inputEl = document.createElement('input');
    this.inputEl.type = 'text';
    this.inputEl.autocomplete = 'off';
    this.inputEl.spellcheck = false;
    this.inputEl.setAttribute('data-role', 'dev-console-input');
    this.inputEl.placeholder =
      'Zadej příkaz (help, tp Mírové náměstí, vmax 200 150, vrev 150, god on)...';
    this.inputEl.style.cssText = [
      'flex:1 1 auto',
      'background:transparent',
      'border:none',
      'outline:none',
      'color:#f8fafc',
      'font-family:inherit',
      'font-size:12px',
    ].join(';');

    this.inputEl.addEventListener('keydown', this.handleInputKeyDown);
    this.inputEl.addEventListener('keyup', (ev) => {
      ev.stopPropagation();
    });
    this.panelEl.addEventListener('keydown', (ev) => {
      if (ev.code === 'Escape' || ev.code === 'Backquote' || (ev.ctrlKey && ev.shiftKey && ev.code === 'KeyC')) {
        ev.preventDefault();
        ev.stopPropagation();
        this.close();
        return;
      }
      ev.stopPropagation();
    });
    this.panelEl.addEventListener('keyup', (ev) => {
      ev.stopPropagation();
    });

    inputRow.append(prompt, this.inputEl);
    this.panelEl.append(header, chipsBar, this.logEl, inputRow);
    container.appendChild(this.panelEl);

    this.appendLog([
      'DPO vývojářská konzole připravena. Napiš "help" pro seznam příkazů, Tab pro doplnění.',
    ]);
  }

  private getChipStyle(active: boolean, isDanger = false): string {
    if (isDanger) {
      return [
        'cursor:pointer',
        'padding:3px 8px',
        'border-radius:999px',
        'font-family:inherit',
        'font-size:11px',
        'font-weight:700',
        'border:1px solid rgba(248,113,113,0.45)',
        'background:rgba(127,29,29,0.35)',
        'color:#fecaca',
      ].join(';');
    }
    if (active) {
      return [
        'cursor:pointer',
        'padding:3px 8px',
        'border-radius:999px',
        'font-family:inherit',
        'font-size:11px',
        'font-weight:800',
        'border:1px solid rgba(56,189,248,0.85)',
        'background:rgba(2,132,199,0.45)',
        'color:#f0f9ff',
      ].join(';');
    }
    return [
      'cursor:pointer',
      'padding:3px 8px',
      'border-radius:999px',
      'font-family:inherit',
      'font-size:11px',
      'font-weight:600',
      'border:1px solid rgba(148,163,184,0.30)',
      'background:rgba(30,41,59,0.72)',
      'color:#cbd5e1',
    ].join(';');
  }

  private readonly handleInputKeyDown = (ev: KeyboardEvent): void => {
    if (
      ev.code === 'Escape' ||
      ev.code === 'Backquote' ||
      (ev.ctrlKey && ev.shiftKey && ev.code === 'KeyC')
    ) {
      ev.preventDefault();
      ev.stopPropagation();
      this.close();
      return;
    }

    // Prevent typing commands from driving the tram or triggering game hotkeys
    ev.stopPropagation();

    if (ev.key === 'Tab') {
      ev.preventDefault();
      const completed = autocompleteDevCommand(this.inputEl.value, this.callbacks.getStopNames());
      if (completed !== null) {
        this.inputEl.value = completed;
      }
      return;
    }

    if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (this.history.length === 0) return;
      if (this.historyCursor === -1) {
        this.lastDraft = this.inputEl.value;
        this.historyCursor = this.history.length - 1;
      } else if (this.historyCursor > 0) {
        this.historyCursor--;
      }
      this.inputEl.value = this.history[this.historyCursor] ?? '';
      return;
    }

    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      if (this.historyCursor === -1) return;
      if (this.historyCursor < this.history.length - 1) {
        this.historyCursor++;
        this.inputEl.value = this.history[this.historyCursor] ?? '';
      } else {
        this.historyCursor = -1;
        this.inputEl.value = this.lastDraft;
      }
      return;
    }

    if (ev.key === 'Enter') {
      ev.preventDefault();
      const cmd = this.inputEl.value.trim();
      this.inputEl.value = '';
      this.historyCursor = -1;
      this.lastDraft = '';
      if (!cmd) return;
      if (this.history[this.history.length - 1] !== cmd) {
        this.history.push(cmd);
        if (this.history.length > MAX_HISTORY) {
          this.history.shift();
        }
      }
      this.appendEcho(cmd);
      void this.callbacks.onExecute(cmd);
    }
  };

  appendEcho(command: string): void {
    const line = document.createElement('div');
    line.style.color = '#38bdf8';
    line.textContent = `> ${command}`;
    this.appendLogNode(line);
  }

  appendLog(lines: readonly string[], isError = false): void {
    for (const text of lines) {
      const line = document.createElement('div');
      line.style.color = isError ? '#fca5a5' : '#e2e8f0';
      line.textContent = text;
      this.appendLogNode(line);
    }
  }

  private appendLogNode(node: HTMLDivElement): void {
    this.logEl.appendChild(node);
    while (this.logEl.childElementCount > MAX_LOG_LINES) {
      this.logEl.firstElementChild?.remove();
    }
    this.logEl.scrollTop = this.logEl.scrollHeight;
  }

  clearLog(): void {
    this.logEl.innerHTML = '';
  }

  open(): void {
    if (this.opened) return;
    this.opened = true;
    this.panelEl.style.display = 'flex';
    this.callbacks.onOpenChange?.(true);
    window.setTimeout(() => {
      if (this.opened) {
        this.inputEl.focus();
      }
    }, 0);
  }

  close(): void {
    if (!this.opened) return;
    this.opened = false;
    this.inputEl.blur();
    this.panelEl.style.display = 'none';
    this.callbacks.onOpenChange?.(false);
  }

  toggle(): void {
    if (this.opened) {
      this.close();
    } else {
      this.open();
    }
  }

  isOpen(): boolean {
    return this.opened;
  }

  updateState(cheats: CheatState, cleanCab: boolean): void {
    const showBadge =
      (hasActiveCheat(cheats) || cheats.cheatedThisShift) && (this.opened || !cleanCab);
    this.badgeEl.style.display = showBadge ? 'inline-flex' : 'none';

    const setActive = (id: DevConsoleQuickAction, active: boolean): void => {
      const btn = this.chipEls.get(id);
      if (btn) {
        btn.style.cssText = this.getChipStyle(active, id === 'reset');
      }
    };

    setActive('toggle_god', cheats.godMode);
    setActive('toggle_noderail', cheats.noDerail);
    setActive(
      'toggle_fast150',
      cheats.customMaxSpeedKmh === 200 &&
        cheats.customMaxReverseSpeedKmh === 150 &&
        cheats.powerBoost
    );
    setActive('toggle_traffic', !cheats.trafficEnabled);
    const trafficBtn = this.chipEls.get('toggle_traffic');
    if (trafficBtn) {
      trafficBtn.textContent = cheats.trafficEnabled ? 'Provoz: ON' : 'Provoz: OFF';
    }
  }

  dispose(): void {
    this.inputEl.removeEventListener('keydown', this.handleInputKeyDown);
    this.panelEl.remove();
    this.badgeEl.remove();
  }
}
