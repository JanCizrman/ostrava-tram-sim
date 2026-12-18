import {
  DEFAULT_GRAPHICS_PRESET_ID,
  DPO_LINES,
  GRAPHICS_PRESET_ORDER,
  GRAPHICS_PRESETS,
  KEY_ACTION_DEFINITIONS,
  LIGHTING_PRESETS,
  SELECTABLE_3D_TRAM_MODELS,
  TRAM_DRIVE_PROFILES,
  assignKeyBinding,
  formatCzkAmount,
  formatKeyCodeLabel,
  getGraphicsPreset,
  normalizeGraphicsPresetId,
  resetKeyBindings,
  saveKeyBindings,
  type DpoLineDirection,
  type GraphicsPresetId,
  type KeyActionId,
  type KeyBindingMap,
  type RealismMode,
  type SavedLineRecord,
  type SavedProgressSummary,
  type TimeOfDay,
  type TramModelId,
} from '../core/index.ts';

export type MainMenuTab = 'modes' | 'career' | 'controls' | 'tutorial' | 'settings';
export type MenuDriveMode = 'free' | 'navigation';

export interface MainMenuStartSelection {
  readonly lineId: string;
  readonly direction: DpoLineDirection;
  readonly timeOfDay: TimeOfDay;
  readonly driveMode: MenuDriveMode;
  readonly tramModelId: TramModelId;
  readonly realismMode?: RealismMode;
}

export interface MainMenuCallbacks {
  readonly onStartShift: (selection: MainMenuStartSelection) => void;
  readonly onStartDispecer: () => void;
  readonly onResume: () => void;
  readonly onFinishShift?: () => void;
  readonly onSelectTimeOfDay: (time: TimeOfDay) => void;
  readonly onSelectGraphicsPreset?: (preset: GraphicsPresetId) => void;
  readonly onSelectRealismMode?: (mode: RealismMode) => void;
  readonly onKeyBindingsChange: (bindings: KeyBindingMap) => void;
  readonly onVolumeChange: (volume01: number) => void;
  readonly onTestBell: () => void;
  readonly onDispatchVolumeChange?: (volume01: number) => void;
  readonly onDispatchEnabledChange?: (enabled: boolean) => void;
  readonly onTestDispatch?: () => void;
  readonly onResetProgress: () => void;
}

export interface MainMenuInitialState {
  readonly keyBindings: KeyBindingMap;
  readonly volume01: number;
  readonly dispatchVolume01?: number;
  readonly dispatchEnabled?: boolean;
  readonly timeOfDay?: TimeOfDay;
  readonly graphicsPreset?: GraphicsPresetId;
  readonly selectedTramModel?: TramModelId;
  readonly realismMode?: RealismMode;
  readonly lineRecords?: Record<string, SavedLineRecord>;
  readonly savedProgress?: SavedProgressSummary;
}

function renderCockySvg(
  dots: { tl: boolean; tc: boolean; tr: boolean; bc: boolean },
  label: string,
  accent: string
): string {
  const dot = (cx: number, cy: number, on: boolean): string =>
    `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${on ? '#fef08a' : '#1e293b'}" ${
      on ? 'stroke="#fde047" stroke-width="1"' : ''
    }/>`;
  return `
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 6px;border-radius:8px;background:rgba(2,6,23,0.72);border:1px solid rgba(148,163,184,0.22);">
      <svg width="56" height="44" viewBox="0 0 56 44" aria-hidden="true">
        <rect x="3" y="2" width="50" height="40" rx="7" fill="#090d16" stroke="${accent}" stroke-width="1.8"/>
        ${dot(15, 14, dots.tl)}
        ${dot(28, 14, dots.tc)}
        ${dot(41, 14, dots.tr)}
        ${dot(28, 30, dots.bc)}
      </svg>
      <span style="font-size:0.71rem;font-weight:700;color:#e2e8f0;text-align:center;">${label}</span>
    </div>
  `;
}

function renderSpeedSignSvg(value: string, subtitle: string): string {
  return `
    <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
      <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true">
        <circle cx="23" cy="23" r="19" fill="#f8fafc" stroke="#ef4444" stroke-width="4.5"/>
        <text x="23" y="24.5" text-anchor="middle" dominant-baseline="middle" font-family="system-ui,sans-serif" font-size="15" font-weight="900" fill="#0f172a">${value}</text>
      </svg>
      <span style="font-size:0.68rem;color:#cbd5e1;text-align:center;">${subtitle}</span>
    </div>
  `;
}

export class MainMenu {
  private readonly backdrop: HTMLDivElement;
  private readonly tabButtons = new Map<MainMenuTab, HTMLButtonElement>();
  private readonly tabPanels = new Map<MainMenuTab, HTMLElement>();
  private readonly careerPanelEl: HTMLElement;
  private readonly lineCardsEl: HTMLElement;
  private readonly tramCardsEl: HTMLElement;
  private readonly lineRecordBadgeEl: HTMLElement;
  private readonly stopsListEl: HTMLElement;
  private readonly dirForwardBtn: HTMLButtonElement;
  private readonly dirReverseBtn: HTMLButtonElement;
  private readonly modeNavBtn: HTMLButtonElement;
  private readonly modeFreeBtn: HTMLButtonElement;
  private readonly realismStandardBtn: HTMLButtonElement;
  private readonly realismSimBtn: HTMLButtonElement;
  private readonly timeButtons = new Map<TimeOfDay, HTMLButtonElement>();
  private readonly startBtn: HTMLButtonElement;
  private readonly startDispecerBtn: HTMLButtonElement;
  private readonly dispecerSaveBadgeEl: HTMLElement;
  private readonly resetProgressBtn: HTMLButtonElement;
  private readonly bestScoreBadgeEl: HTMLElement;
  private readonly resetConfirmModalEl: HTMLElement;
  private readonly resumeBtn: HTMLButtonElement;
  private readonly finishShiftBtn: HTMLButtonElement;
  private readonly keybindRowsEl: HTMLElement;
  private readonly keybindNoticeEl: HTMLElement;
  private readonly resetKeybindsBtn: HTMLButtonElement;
  private readonly volumeSliderEl: HTMLInputElement;
  private readonly volumePctEl: HTMLElement;
  private readonly testBellBtn: HTMLButtonElement;
  private readonly dispatchEnabledBtn: HTMLButtonElement;
  private readonly dispatchVolumeSliderEl: HTMLInputElement;
  private readonly dispatchVolumePctEl: HTMLElement;
  private readonly testDispatchBtn: HTMLButtonElement;
  private dispatchEnabledState: boolean;
  private readonly graphicsButtons = new Map<GraphicsPresetId, HTMLButtonElement>();
  private readonly graphicsDescEl: HTMLElement;

  private readonly callbacks: MainMenuCallbacks;
  private activeTab: MainMenuTab = 'modes';
  private selectedLineId = '1';
  private selectedTramModel: TramModelId;
  private selectedRealismMode: RealismMode;
  private lineRecords: Record<string, SavedLineRecord>;
  private selectedDirection: DpoLineDirection = 'forward';
  private selectedDriveMode: MenuDriveMode = 'navigation';
  private selectedTime: TimeOfDay;
  private selectedGraphicsPreset: GraphicsPresetId;
  private keyBindings: KeyBindingMap;
  private listeningAction: KeyActionId | null = null;
  private visible = true;
  private hasStartedOnce = false;
  private savedProgress: SavedProgressSummary;

  constructor(
    container: HTMLElement,
    initial: MainMenuInitialState,
    callbacks: MainMenuCallbacks
  ) {
    this.callbacks = callbacks;
    this.keyBindings = { ...initial.keyBindings };
    this.selectedTime = initial.timeOfDay ?? 'day';
    this.selectedGraphicsPreset = normalizeGraphicsPresetId(
      initial.graphicsPreset ?? DEFAULT_GRAPHICS_PRESET_ID
    );
    this.selectedTramModel = initial.selectedTramModel ?? 'stadler_nova';
    this.selectedRealismMode = initial.realismMode ?? 'standard';
    this.dispatchEnabledState = initial.dispatchEnabled ?? true;
    const initialDispatchVolPct = Math.round(
      Math.max(0, Math.min(1, initial.dispatchVolume01 ?? 0.9)) * 100
    );
    this.lineRecords = initial.lineRecords ? { ...initial.lineRecords } : {};
    this.savedProgress = initial.savedProgress ?? {
      hasDispecerSave: false,
      budgetCzk: 0,
      day: 1,
      best3DScore: 0,
    };

    this.backdrop = document.createElement('div');
    this.backdrop.setAttribute('data-role', 'main-menu');
    this.backdrop.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:285',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'padding:16px',
      'background:rgba(2,6,23,0.78)',
      'backdrop-filter:blur(10px)',
      'font-family:system-ui,-apple-system,sans-serif',
      'color:#f8fafc',
      'box-sizing:border-box',
    ].join(';');

    this.backdrop.innerHTML = `
      <div style="width:900px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;border-radius:16px;background:rgba(15,23,42,0.97);border:1px solid rgba(56,189,248,0.45);box-shadow:0 24px 70px rgba(0,0,0,0.72);overflow:hidden;box-sizing:border-box;">
        <div style="padding:16px 22px;border-bottom:1px solid rgba(148,163,184,0.2);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:rgba(2,6,23,0.45);">
          <div>
            <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.09em;color:#38bdf8;font-weight:700;">Dopravní podnik Ostrava a.s. • Simulátor tramvaje</div>
            <h1 style="margin:2px 0 0;font-size:1.3rem;font-weight:800;color:#f8fafc;">Hlavní menu • Stadler Tango NF2 „nOVA“</h1>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button type="button" data-role="menu-finish-shift" style="display:none;cursor:pointer;padding:7px 12px;border-radius:9px;font-size:0.78rem;font-weight:700;border:1px solid rgba(250,204,21,0.55);background:rgba(161,98,7,0.32);color:#fef08a;">Ukončit směnu (Karta řidiče)</button>
            <button type="button" data-role="menu-resume" style="display:none;cursor:pointer;padding:7px 14px;border-radius:9px;font-size:0.82rem;font-weight:700;border:1px solid rgba(74,222,128,0.6);background:rgba(22,163,74,0.28);color:#dcfce7;">Pokračovat v jízdě (Esc)</button>
            <span style="padding:4px 10px;border-radius:999px;font-size:0.72rem;font-weight:700;background:rgba(0,153,184,0.22);border:1px solid rgba(56,189,248,0.45);color:#7dd3fc;">DPO Ostrava</span>
          </div>
        </div>

        <div style="display:flex;gap:6px;padding:10px 22px;border-bottom:1px solid rgba(148,163,184,0.16);background:rgba(15,23,42,0.9);flex-wrap:wrap;">
          <button type="button" data-menu-tab="modes" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Herní režimy</button>
          <button type="button" data-menu-tab="career" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Kariéra &amp; Mise DPO</button>
          <button type="button" data-menu-tab="controls" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Ovládání (Keybinds)</button>
          <button type="button" data-menu-tab="tutorial" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Tutoriál — Značky a signály</button>
          <button type="button" data-menu-tab="settings" style="cursor:pointer;padding:7px 13px;border-radius:8px;font-size:0.8rem;font-weight:700;">Obraz a zvuk</button>
        </div>

        <div style="padding:18px 22px;overflow-y:auto;flex:1;box-sizing:border-box;">
          <!-- TAB 1: MODES -->
          <section data-menu-panel="modes">
            <div style="display:grid;grid-template-columns:minmax(0,1.55fr) minmax(240px,1fr);gap:14px;align-items:start;">
              <div style="padding:14px 16px;border-radius:12px;background:rgba(2,6,23,0.62);border:1px solid rgba(56,189,248,0.45);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                  <div>
                    <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;">Režim 1 • Aktivní</div>
                    <h2 style="margin:2px 0 0;font-size:1.05rem;font-weight:800;color:#f8fafc;">Směna DPO &amp; Volná jízda</h2>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span data-role="menu-best-score" style="display:none;padding:3px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(250,204,21,0.18);border:1px solid rgba(250,204,21,0.45);color:#fde047;"></span>
                    <span style="padding:3px 9px;border-radius:999px;font-size:0.7rem;font-weight:700;background:rgba(34,197,94,0.2);border:1px solid rgba(74,222,128,0.5);color:#86efac;">Hratelné</span>
                  </div>
                </div>

                <div data-role="line-cards" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px;"></div>

                <div style="margin-bottom:10px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;">
                    <span style="font-size:0.71rem;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Výběr vozu DPO</span>
                    <span data-role="line-record-badge" style="display:none;padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:800;background:rgba(16,185,129,0.2);border:1px solid rgba(52,211,153,0.45);color:#6ee7b7;"></span>
                  </div>
                  <div data-role="tram-cards" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;"></div>
                </div>

                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:9px 11px;border-radius:9px;background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.2);margin-bottom:10px;">
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Režim:</span>
                    <button type="button" data-role="mode-nav" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Směna (navigace)</button>
                    <button type="button" data-role="mode-free" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Volná jízda</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Směr:</span>
                    <button type="button" data-role="dir-forward" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Tam</button>
                    <button type="button" data-role="dir-reverse" style="cursor:pointer;padding:4px 9px;border-radius:6px;font-size:0.74rem;font-weight:700;">Zpět</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Doba:</span>
                    <button type="button" data-time="day" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Den</button>
                    <button type="button" data-time="dusk" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Soumrak</button>
                    <button type="button" data-time="night" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Noc</button>
                  </div>
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                    <span style="font-size:0.74rem;color:#94a3b8;font-weight:600;">Realismus:</span>
                    <button type="button" data-role="realism-standard" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Standard</button>
                    <button type="button" data-role="realism-sim" style="cursor:pointer;padding:4px 8px;border-radius:6px;font-size:0.73rem;font-weight:700;">Simulace</button>
                  </div>
                </div>

                <div style="padding:8px 10px;border-radius:9px;background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.18);margin-bottom:12px;">
                  <div style="font-size:0.71rem;color:#94a3b8;margin-bottom:5px;font-weight:600;">Trasa a zastávky linky:</div>
                  <div data-role="stops-list" style="display:flex;flex-wrap:wrap;gap:4px;font-size:0.72rem;line-height:1.4;"></div>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <span style="font-size:0.73rem;color:#94a3b8;">Ovládání: stupňový řadič <b>B4..0..J4</b> • <b>Esc</b> pauza &amp; menu</span>
                  <button type="button" data-role="menu-start" style="cursor:pointer;padding:9px 20px;border-radius:9px;font-size:0.88rem;font-weight:800;border:1px solid rgba(56,189,248,0.85);background:#0284c7;color:#ffffff;">Zahájit jízdu</button>
                </div>
              </div>

              <!-- MODE 2: DISPECER DPO (OSTRAVA TYCOON) -->
              <div data-role="mode-dispecer" style="padding:14px 16px;border-radius:12px;background:linear-gradient(155deg,rgba(14,116,144,0.22),rgba(2,6,23,0.65));border:1px solid rgba(56,189,248,0.5);display:flex;flex-direction:column;gap:10px;">
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                  <div>
                    <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;">Režim 2 • Tycoon</div>
                    <h2 style="margin:2px 0 0;font-size:1.05rem;font-weight:800;color:#f8fafc;">Dispečer DPO (Ostrava Tycoon)</h2>
                  </div>
                  <span data-role="dispecer-save-badge" style="padding:3px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(16,185,129,0.2);border:1px solid rgba(52,211,153,0.5);color:#6ee7b7;white-space:nowrap;">Nový režim</span>
                </div>
                <p style="margin:0;font-size:0.78rem;line-height:1.45;color:#cbd5e1;">
                  Řiďte celý tramvajový provoz Ostravy z dispečinku na 2.5D izometrické mapě. Stavějte nové tratě a zastávky, nakupujte tramvaje T3, VarioLF a Stadler nOVA a zvládejte špičky i velké ostravské akce.
                </p>
                <div style="display:flex;flex-direction:column;gap:6px;font-size:0.74rem;color:#cbd5e1;">
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.22);">
                    <b style="color:#f8fafc;">Rozpočet 10 000 000 Kč • Vozovna Křivá</b><br/>2× Tatra T3 v DPO nátěru + základní koridor v provozu
                  </div>
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.22);">
                    <b style="color:#f8fafc;">Špičky &amp; Ostravské eventy</b><br/>Hokej v Ostravar Aréně, koncerty v DOV a ranní nápor
                  </div>
                  <div style="padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.22);">
                    <b style="color:#f8fafc;">Obchod, vozovna a správa linek</b><br/>Rozšiřování vozového parku a vypravování posil
                  </div>
                </div>
                <div style="margin-top:auto;display:flex;flex-direction:column;gap:7px;">
                  <button type="button" data-role="menu-start-dispecer" style="padding:10px 14px;border-radius:9px;border:none;font-size:0.84rem;font-weight:800;background:linear-gradient(135deg,#0284c7,#2563eb);color:#ffffff;cursor:pointer;box-shadow:0 6px 18px rgba(2,132,199,0.35);">
                    Spustit Dispečer DPO
                  </button>
                  <button type="button" data-role="menu-reset-progress" style="padding:7px 12px;border-radius:8px;border:1px solid rgba(248,113,113,0.45);background:rgba(127,29,29,0.28);color:#fecaca;font-size:0.76rem;font-weight:700;cursor:pointer;">
                    Nová hra / Reset postupu
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- TAB 1B: CAREER & MISSIONS -->
          <section data-menu-panel="career" style="display:none;"></section>

          <!-- TAB 2: CONTROLS / KEYBINDS -->
          <section data-menu-panel="controls" style="display:none;">
            <div style="margin-bottom:10px;padding:8px 12px;border-radius:9px;background:rgba(14,116,144,0.22);border:1px solid rgba(56,189,248,0.38);font-size:0.76rem;color:#bae6fd;">
              <b>Pěší režim (po zastavení):</b> <b>F</b> vystoupit / nastoupit / interakce • <b>WASD</b> pohyb v salonu a venku • <b>Shift</b> běh • <b>Myš</b> rozhlížení • <b>C</b> 1./3. osoba
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <h2 style="margin:0;font-size:1rem;font-weight:800;color:#f8fafc;">Nastavení ovládání — přebindování kláves</h2>
                <div style="font-size:0.76rem;color:#94a3b8;">Klikněte na klávesu a stiskněte novou. Duplicitní klávesa se automaticky bezpečně prohodí.</div>
              </div>
              <button type="button" data-role="reset-keybinds" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;border:1px solid rgba(248,113,113,0.45);background:rgba(127,29,29,0.35);color:#fecaca;">Obnovit výchozí</button>
            </div>
            <div data-role="keybind-notice" style="display:none;margin-bottom:10px;padding:7px 10px;border-radius:8px;background:rgba(14,116,144,0.32);border:1px solid rgba(56,189,248,0.45);font-size:0.76rem;color:#bae6fd;"></div>
            <div data-role="keybind-rows" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;"></div>
          </section>

          <!-- TAB 3: TUTORIAL -->
          <section data-menu-panel="tutorial" style="display:none;">
            <h2 style="margin:0 0 10px;font-size:1rem;font-weight:800;color:#f8fafc;">Tutoriál — Dopravní značky, čočky a ovládání tramvaje</h2>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:12px;">
              <!-- Card 1: Czech tram signals -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#7dd3fc;margin-bottom:8px;">1. České tramvajové čočky</div>
                <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;">
                  ${renderCockySvg({ tl: true, tc: false, tr: true, bc: false }, 'Stůj (čekejte)', '#ef4444')}
                  ${renderCockySvg({ tl: false, tc: true, tr: false, bc: true }, 'Jízda přímo', '#22c55e')}
                  ${renderCockySvg({ tl: true, tc: false, tr: false, bc: true }, 'Jízda vlevo', '#22c55e')}
                  ${renderCockySvg({ tl: false, tc: false, tr: true, bc: true }, 'Jízda vpravo', '#22c55e')}
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Dvě horní krajní tečky znamenají <b>Stůj</b> — zastavte před bílou stop čárou. Pokuta se uděluje až při projetí více než <b>6,5 m</b> za stop čáru rychlostí nad 5 km/h nebo při vjetí do křižovatky.
                </p>
              </div>

              <!-- Card 2: Switch signals -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#fde68a;margin-bottom:8px;">2. Výhybkové návěstidlo (15 km/h)</div>
                <div style="display:flex;align-items:center;justify-content:center;gap:14px;padding:10px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.18);margin-bottom:8px;">
                  <svg width="86" height="54" viewBox="0 0 86 54" aria-hidden="true">
                    <rect x="4" y="4" width="78" height="46" rx="7" fill="#090d16" stroke="#f59e0b" stroke-width="2"/>
                    <path d="M22 36 L22 18 M22 18 L15 25 M22 18 L29 25" stroke="#64748b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                    <path d="M43 38 L43 16 M43 16 L37 22 M43 16 L49 22" stroke="#fef08a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                    <path d="M64 36 L64 24 Q64 18 72 18 M72 18 L66 13 M72 18 L66 23" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                  </svg>
                  ${renderSpeedSignSvg('15', 'Výhybka')}
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Výhybku před tramvají přehazujete klávesou <b>G</b> (lze přebindovat). Jakmile na výhybku najede podvozek, automaticky se <b>uzamkne (🔒)</b>. Přes výhybku jezděte max. <b>15 km/h</b>.
                </p>
              </div>

              <!-- Card 3: Speed limits, stepped controller, stop cycle -->
              <div style="padding:12px 14px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.22);">
                <div style="font-size:0.84rem;font-weight:800;color:#86efac;margin-bottom:8px;">3. Limity, stupňový řadič a zastávky</div>
                <div style="display:flex;align-items:center;justify-content:space-around;gap:8px;padding:8px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.18);margin-bottom:8px;">
                  ${renderSpeedSignSvg('50', 'Rovinka')}
                  ${renderSpeedSignSvg('30', 'Oblouk <70 m')}
                  ${renderSpeedSignSvg('15', 'Smyčka <30 m')}
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:2px;padding:5px 7px;border-radius:6px;background:#090d16;border:1px solid rgba(56,189,248,0.28);font-size:0.68rem;font-weight:700;margin-bottom:8px;">
                  <span style="color:#f59e0b;">B4..B1</span>
                  <span style="color:#94a3b8;">← S | Q →</span>
                  <span style="color:#f8fafc;">0 % Výběh</span>
                  <span style="color:#94a3b8;">← | W →</span>
                  <span style="color:#38bdf8;">J1..J4</span>
                </div>
                <p style="margin:0;font-size:0.74rem;line-height:1.45;color:#cbd5e1;">
                  Každý stisk <b>W/S</b> posune řadič o 1 stupeň a drží ho. <b>Q</b> skočí na 0 % Výběh, <b>Mezerník</b> je kolejnicová brzda, <b>B</b> zvonek, <b>F</b> vystoupení/interakce, <b>U</b> stěrače, <b>T</b> tempomat, <b>R</b> zrcátko, <b>P</b> pískování, <b>O</b> vysílačka dispečinku, <b>A/D/X</b> blinkry, <b>H</b> skryje 2D HUD, <b>C</b> přepíná 3 kamery, <b>F3</b> zobrazí FPS a Draw Calls.
                </p>
              </div>
            </div>
          </section>

          <!-- TAB 4: SETTINGS -->
          <section data-menu-panel="settings" style="display:none;">
            <h2 style="margin:0 0 12px;font-size:1rem;font-weight:800;color:#f8fafc;">Nastavení obrazu a zvuku</h2>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
              <div style="padding:14px 16px;border-radius:12px;background:rgba(2,6,23,0.62);border:1px solid rgba(56,189,248,0.35);">
                <div style="font-size:0.86rem;font-weight:800;color:#7dd3fc;margin-bottom:8px;">Zvukový engine (Web Audio API)</div>
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.78rem;color:#cbd5e1;margin-bottom:6px;">
                  <span>Celková hlasitost simulátoru</span>
                  <span data-role="volume-pct" style="font-weight:800;color:#38bdf8;font-variant-numeric:tabular-nums;">${Math.round(initial.volume01 * 100)} %</span>
                </div>
                <input data-role="volume-slider" type="range" min="0" max="100" step="1" value="${Math.round(initial.volume01 * 100)}" style="width:100%;accent-color:#0284c7;cursor:pointer;margin-bottom:10px;" />

                <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.2);">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                    <span style="font-size:0.78rem;font-weight:700;color:#cbd5e1;">Vysílačka dispečinku DPO</span>
                    <button type="button" data-role="dispatch-enabled-btn" style="cursor:pointer;padding:3px 10px;border-radius:999px;font-size:0.72rem;font-weight:800;border:1px solid rgba(56,189,248,0.5);background:${this.dispatchEnabledState ? 'rgba(14,116,144,0.42)' : 'rgba(30,41,59,0.75)'};color:${this.dispatchEnabledState ? '#e0f2fe' : '#94a3b8'};">
                      ${this.dispatchEnabledState ? 'Zapnuta' : 'Vypnuta'}
                    </button>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.76rem;color:#94a3b8;margin-bottom:4px;">
                    <span>Hlasitost vysílačky</span>
                    <span data-role="dispatch-volume-pct" style="font-weight:800;color:#38bdf8;font-variant-numeric:tabular-nums;">${initialDispatchVolPct} %</span>
                  </div>
                  <input data-role="dispatch-volume-slider" type="range" min="0" max="100" step="1" value="${initialDispatchVolPct}" style="width:100%;accent-color:#0284c7;cursor:pointer;margin-bottom:10px;" />
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" data-role="test-bell-btn" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;border:1px solid rgba(56,189,248,0.5);background:rgba(14,116,144,0.32);color:#e0f2fe;">
                    Vyzkoušet zvonek
                  </button>
                  <button type="button" data-role="test-dispatch-btn" style="cursor:pointer;padding:6px 12px;border-radius:8px;font-size:0.78rem;font-weight:700;border:1px solid rgba(56,189,248,0.5);background:rgba(14,116,144,0.32);color:#e0f2fe;">
                    Zkouška vysílačky
                  </button>
                </div>
              </div>

              <div style="padding:14px 16px;border-radius:12px;background:rgba(2,6,23,0.62);border:1px solid rgba(56,189,248,0.35);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                  <div style="font-size:0.86rem;font-weight:800;color:#7dd3fc;">VÝKON A LADĚNÍ (PBR + Stíny + Bloom)</div>
                  <span style="padding:2px 8px;border-radius:999px;font-size:0.68rem;font-weight:700;background:rgba(16,185,129,0.2);color:#6ee7b7;">Výchozí: Střední (RTX 3050)</span>
                </div>
                <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px;">
                  ${GRAPHICS_PRESET_ORDER.map(
                    (id) =>
                      `<button type="button" data-menu-graphics="${id}" style="cursor:pointer;padding:6px 11px;border-radius:8px;font-size:0.76rem;font-weight:700;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.8);color:#cbd5e1;">${GRAPHICS_PRESETS[id].label}</button>`
                  ).join('')}
                </div>
                <p data-role="menu-graphics-desc" style="margin:0 0 10px;font-size:0.74rem;line-height:1.4;color:#cbd5e1;">
                  ${getGraphicsPreset(this.selectedGraphicsPreset).description}
                </p>
                <div style="display:flex;flex-direction:column;gap:5px;font-size:0.73rem;color:#94a3b8;">
                  <div style="display:flex;justify-content:space-between;padding:5px 9px;border-radius:7px;background:rgba(15,23,42,0.7);">
                    <span>Tone Mapping</span><span>ACESFilmic • sRGB (bez dvojité konverze)</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;padding:5px 9px;border-radius:7px;background:rgba(15,23,42,0.7);">
                    <span>Stínová mapa</span><span>PCFSoft + Texel Snapping + Kontaktní stíny</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;padding:5px 9px;border-radius:7px;background:rgba(15,23,42,0.7);">
                    <span>Textury &amp; Opar</span><span>2K asfalt/štěrk • FogExp2 dle dne a počasí</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div data-role="menu-reset-confirm" style="position:fixed;inset:0;z-index:290;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,0.8);backdrop-filter:blur(6px);padding:16px;">
        <div style="width:min(420px,92vw);padding:20px;border-radius:14px;background:#0f172a;border:1px solid rgba(248,113,113,0.55);box-shadow:0 20px 50px rgba(0,0,0,0.72);">
          <h3 style="margin:0 0 8px;font-size:1rem;font-weight:800;color:#f8fafc;">Nová hra / Reset postupu</h3>
          <p style="margin:0 0 16px;font-size:0.82rem;line-height:1.45;color:#cbd5e1;">Opravdu chcete smazat uložený postup a začít novou hru?</p>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" data-role="menu-reset-cancel" style="padding:8px 14px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.85);color:#e2e8f0;font-weight:700;cursor:pointer;">Zrušit</button>
            <button type="button" data-role="menu-reset-confirm-btn" style="padding:8px 14px;border-radius:8px;border:none;background:#dc2626;color:#ffffff;font-weight:800;cursor:pointer;">Ano, resetovat</button>
          </div>
        </div>
      </div>
    `;

    container.appendChild(this.backdrop);

    for (const tab of ['modes', 'career', 'controls', 'tutorial', 'settings'] as MainMenuTab[]) {
      const btn = this.backdrop.querySelector<HTMLButtonElement>(`[data-menu-tab="${tab}"]`)!;
      const panel = this.backdrop.querySelector<HTMLElement>(`[data-menu-panel="${tab}"]`)!;
      this.tabButtons.set(tab, btn);
      this.tabPanels.set(tab, panel);
      btn.addEventListener('click', () => this.setActiveTab(tab));
    }
    this.careerPanelEl = this.tabPanels.get('career')!;

    this.lineCardsEl = this.backdrop.querySelector('[data-role="line-cards"]')!;
    this.tramCardsEl = this.backdrop.querySelector('[data-role="tram-cards"]')!;
    this.lineRecordBadgeEl = this.backdrop.querySelector('[data-role="line-record-badge"]')!;
    this.stopsListEl = this.backdrop.querySelector('[data-role="stops-list"]')!;
    this.dirForwardBtn = this.backdrop.querySelector('[data-role="dir-forward"]')!;
    this.dirReverseBtn = this.backdrop.querySelector('[data-role="dir-reverse"]')!;
    this.modeNavBtn = this.backdrop.querySelector('[data-role="mode-nav"]')!;
    this.modeFreeBtn = this.backdrop.querySelector('[data-role="mode-free"]')!;
    this.realismStandardBtn = this.backdrop.querySelector('[data-role="realism-standard"]')!;
    this.realismSimBtn = this.backdrop.querySelector('[data-role="realism-sim"]')!;
    this.startBtn = this.backdrop.querySelector('[data-role="menu-start"]')!;
    this.startDispecerBtn = this.backdrop.querySelector('[data-role="menu-start-dispecer"]')!;
    this.dispecerSaveBadgeEl = this.backdrop.querySelector('[data-role="dispecer-save-badge"]')!;
    this.resetProgressBtn = this.backdrop.querySelector('[data-role="menu-reset-progress"]')!;
    this.bestScoreBadgeEl = this.backdrop.querySelector('[data-role="menu-best-score"]')!;
    this.resetConfirmModalEl = this.backdrop.querySelector('[data-role="menu-reset-confirm"]')!;
    this.resumeBtn = this.backdrop.querySelector('[data-role="menu-resume"]')!;
    this.finishShiftBtn = this.backdrop.querySelector('[data-role="menu-finish-shift"]')!;
    this.keybindRowsEl = this.backdrop.querySelector('[data-role="keybind-rows"]')!;
    this.keybindNoticeEl = this.backdrop.querySelector('[data-role="keybind-notice"]')!;
    this.resetKeybindsBtn = this.backdrop.querySelector('[data-role="reset-keybinds"]')!;
    this.volumeSliderEl = this.backdrop.querySelector('[data-role="volume-slider"]')!;
    this.volumePctEl = this.backdrop.querySelector('[data-role="volume-pct"]')!;
    this.testBellBtn = this.backdrop.querySelector('[data-role="test-bell-btn"]')!;
    this.dispatchEnabledBtn = this.backdrop.querySelector('[data-role="dispatch-enabled-btn"]')!;
    this.dispatchVolumeSliderEl = this.backdrop.querySelector('[data-role="dispatch-volume-slider"]')!;
    this.dispatchVolumePctEl = this.backdrop.querySelector('[data-role="dispatch-volume-pct"]')!;
    this.testDispatchBtn = this.backdrop.querySelector('[data-role="test-dispatch-btn"]')!;
    this.graphicsDescEl = this.backdrop.querySelector('[data-role="menu-graphics-desc"]')!;

    for (const id of GRAPHICS_PRESET_ORDER) {
      const btn = this.backdrop.querySelector<HTMLButtonElement>(`[data-menu-graphics="${id}"]`);
      if (btn) {
        this.graphicsButtons.set(id, btn);
        btn.addEventListener('click', () => {
          this.setGraphicsPreset(id);
          this.callbacks.onSelectGraphicsPreset?.(id);
        });
      }
    }
    this.renderGraphicsSetting();

    for (const t of ['day', 'dusk', 'night'] as TimeOfDay[]) {
      const btn = this.backdrop.querySelector<HTMLButtonElement>(`[data-time="${t}"]`)!;
      this.timeButtons.set(t, btn);
      btn.addEventListener('click', () => {
        this.selectedTime = t;
        this.renderModesTab();
        this.callbacks.onSelectTimeOfDay(t);
      });
    }

    this.dirForwardBtn.addEventListener('click', () => {
      this.selectedDirection = 'forward';
      this.renderModesTab();
    });
    this.dirReverseBtn.addEventListener('click', () => {
      this.selectedDirection = 'reverse';
      this.renderModesTab();
    });
    this.modeNavBtn.addEventListener('click', () => {
      this.selectedDriveMode = 'navigation';
      this.renderModesTab();
    });
    this.modeFreeBtn.addEventListener('click', () => {
      this.selectedDriveMode = 'free';
      this.renderModesTab();
    });
    this.realismStandardBtn.addEventListener('click', () => {
      this.selectedRealismMode = 'standard';
      this.renderModesTab();
      this.callbacks.onSelectRealismMode?.('standard');
    });
    this.realismSimBtn.addEventListener('click', () => {
      this.selectedRealismMode = 'simulation';
      this.renderModesTab();
      this.callbacks.onSelectRealismMode?.('simulation');
    });

    this.startBtn.addEventListener('click', () => {
      this.hasStartedOnce = true;
      this.setVisible(false);
      this.callbacks.onStartShift({
        lineId: this.selectedLineId,
        direction: this.selectedDirection,
        timeOfDay: this.selectedTime,
        driveMode: this.selectedDriveMode,
        tramModelId: this.selectedTramModel,
        realismMode: this.selectedRealismMode,
      });
    });

    this.startDispecerBtn.addEventListener('click', () => {
      this.hasStartedOnce = true;
      this.setVisible(false);
      this.callbacks.onStartDispecer();
    });

    this.resetProgressBtn.addEventListener('click', () => {
      this.resetConfirmModalEl.style.display = 'flex';
    });
    this.backdrop
      .querySelector<HTMLButtonElement>('[data-role="menu-reset-cancel"]')!
      .addEventListener('click', () => {
        this.resetConfirmModalEl.style.display = 'none';
      });
    this.backdrop
      .querySelector<HTMLButtonElement>('[data-role="menu-reset-confirm-btn"]')!
      .addEventListener('click', () => {
        this.resetConfirmModalEl.style.display = 'none';
        this.callbacks.onResetProgress();
      });

    this.resumeBtn.addEventListener('click', () => {
      this.setVisible(false);
      this.callbacks.onResume();
    });
    this.finishShiftBtn.addEventListener('click', () => {
      this.setVisible(false);
      this.callbacks.onFinishShift?.();
    });

    this.resetKeybindsBtn.addEventListener('click', () => {
      this.listeningAction = null;
      this.keyBindings = resetKeyBindings(this.getStorage());
      this.showKeybindNotice('Výchozí rozložení kláves bylo obnoveno.');
      this.renderControlsTab();
      this.callbacks.onKeyBindingsChange({ ...this.keyBindings });
    });

    this.volumeSliderEl.addEventListener('input', () => {
      const pct = Math.max(0, Math.min(100, Number(this.volumeSliderEl.value) || 0));
      this.volumePctEl.textContent = `${pct} %`;
      this.callbacks.onVolumeChange(pct / 100);
    });

    this.testBellBtn.addEventListener('click', () => {
      this.callbacks.onTestBell();
    });

    this.dispatchEnabledBtn.addEventListener('click', () => {
      this.dispatchEnabledState = !this.dispatchEnabledState;
      this.dispatchEnabledBtn.textContent = this.dispatchEnabledState ? 'Zapnuta' : 'Vypnuta';
      this.dispatchEnabledBtn.style.background = this.dispatchEnabledState
        ? 'rgba(14,116,144,0.42)'
        : 'rgba(30,41,59,0.75)';
      this.dispatchEnabledBtn.style.color = this.dispatchEnabledState ? '#e0f2fe' : '#94a3b8';
      this.callbacks.onDispatchEnabledChange?.(this.dispatchEnabledState);
    });

    this.dispatchVolumeSliderEl.addEventListener('input', () => {
      const pct = Math.max(0, Math.min(100, Number(this.dispatchVolumeSliderEl.value) || 0));
      this.dispatchVolumePctEl.textContent = `${pct} %`;
      this.callbacks.onDispatchVolumeChange?.(pct / 100);
    });

    this.testDispatchBtn.addEventListener('click', () => {
      this.callbacks.onTestDispatch?.();
    });

    window.addEventListener('keydown', this.handleCaptureKeyDown, true);

    this.setActiveTab('modes');
    this.renderModesTab();
    this.renderSavedProgress();
    this.renderControlsTab();
  }

  private getStorage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  private readonly handleCaptureKeyDown = (ev: KeyboardEvent): void => {
    if (!this.visible || !this.listeningAction) {
      return;
    }
    ev.preventDefault();
    ev.stopPropagation();

    const action = this.listeningAction;
    this.listeningAction = null;

    if (ev.code === 'Escape') {
      this.showKeybindNotice('Změna klávesy zrušena.');
      this.renderControlsTab();
      return;
    }

    const res = assignKeyBinding(this.keyBindings, action, ev.code);
    this.keyBindings = res.bindings;
    saveKeyBindings(this.keyBindings, this.getStorage());

    const actionDef = KEY_ACTION_DEFINITIONS.find((d) => d.id === action);
    if (res.swappedWith) {
      const otherDef = KEY_ACTION_DEFINITIONS.find((d) => d.id === res.swappedWith);
      this.showKeybindNotice(
        `Klávesa ${formatKeyCodeLabel(ev.code)} přiřazena akci „${actionDef?.label ?? action}“ (prohozena s „${otherDef?.label ?? res.swappedWith}“).`
      );
    } else {
      this.showKeybindNotice(
        `Klávesa ${formatKeyCodeLabel(ev.code)} uložena pro „${actionDef?.label ?? action}“.`
      );
    }

    this.renderControlsTab();
    this.callbacks.onKeyBindingsChange({ ...this.keyBindings });
  };

  private showKeybindNotice(text: string): void {
    this.keybindNoticeEl.style.display = 'block';
    this.keybindNoticeEl.textContent = text;
  }

  getCareerPanelElement(): HTMLElement {
    return this.careerPanelEl;
  }

  isVisible(): boolean {
    return this.visible;
  }

  isListeningForKey(): boolean {
    return this.visible && this.listeningAction !== null;
  }

  setVisible(open: boolean): void {
    this.visible = open;
    if (!open) {
      this.listeningAction = null;
      this.renderControlsTab();
    }
    this.backdrop.style.display = open ? 'flex' : 'none';
    this.resumeBtn.style.display = this.hasStartedOnce ? 'inline-block' : 'none';
  }

  setActiveTab(tab: MainMenuTab): void {
    this.activeTab = tab;
    if (tab !== 'controls') {
      this.listeningAction = null;
      this.renderControlsTab();
    }
    for (const [t, btn] of this.tabButtons.entries()) {
      const active = t === this.activeTab;
      btn.style.border = active
        ? '1px solid rgba(56,189,248,0.8)'
        : '1px solid rgba(148,163,184,0.28)';
      btn.style.background = active ? 'rgba(14,116,144,0.45)' : 'rgba(30,41,59,0.65)';
      btn.style.color = active ? '#ffffff' : '#cbd5e1';
    }
    for (const [t, panel] of this.tabPanels.entries()) {
      panel.style.display = t === this.activeTab ? 'block' : 'none';
    }
  }

  setTimeOfDay(time: TimeOfDay): void {
    this.selectedTime = time;
    this.renderModesTab();
  }

  setGraphicsPreset(preset: GraphicsPresetId): void {
    this.selectedGraphicsPreset = normalizeGraphicsPresetId(preset);
    this.renderGraphicsSetting();
  }

  private renderGraphicsSetting(): void {
    for (const [id, btn] of this.graphicsButtons.entries()) {
      const active = id === this.selectedGraphicsPreset;
      btn.style.border = `1px solid ${active ? 'rgba(56,189,248,0.88)' : 'rgba(148,163,184,0.3)'}`;
      btn.style.background = active ? 'rgba(14,116,144,0.45)' : 'rgba(15,23,42,0.8)';
      btn.style.color = active ? '#ffffff' : '#cbd5e1';
    }
    this.graphicsDescEl.textContent = getGraphicsPreset(this.selectedGraphicsPreset).description;
  }

  markStarted(): void {
    this.hasStartedOnce = true;
    this.resumeBtn.style.display = 'inline-block';
    this.finishShiftBtn.style.display = 'inline-block';
  }

  setLineRecords(records: Record<string, SavedLineRecord>): void {
    this.lineRecords = { ...records };
    this.renderModesTab();
  }

  setSavedProgress(summary: SavedProgressSummary): void {
    this.savedProgress = summary;
    this.renderSavedProgress();
  }

  private renderSavedProgress(): void {
    if (this.savedProgress.hasDispecerSave) {
      const budgetText = formatCzkAmount(this.savedProgress.budgetCzk);
      this.dispecerSaveBadgeEl.textContent = `Pokračovat (Rozpočet ${budgetText})`;
      this.dispecerSaveBadgeEl.style.background = 'rgba(14,116,144,0.38)';
      this.dispecerSaveBadgeEl.style.borderColor = 'rgba(56,189,248,0.65)';
      this.dispecerSaveBadgeEl.style.color = '#bae6fd';
      this.startDispecerBtn.textContent = `Pokračovat (Rozpočet ${budgetText})`;
    } else {
      this.dispecerSaveBadgeEl.textContent = 'Nový režim';
      this.dispecerSaveBadgeEl.style.background = 'rgba(16,185,129,0.2)';
      this.dispecerSaveBadgeEl.style.borderColor = 'rgba(52,211,153,0.5)';
      this.dispecerSaveBadgeEl.style.color = '#6ee7b7';
      this.startDispecerBtn.textContent = 'Spustit Dispečer DPO';
    }

    if (this.savedProgress.best3DScore > 0) {
      this.bestScoreBadgeEl.style.display = 'inline-block';
      this.bestScoreBadgeEl.textContent = `Nejlepší skóre: ${this.savedProgress.best3DScore} b.`;
    } else {
      this.bestScoreBadgeEl.style.display = 'none';
    }
  }

  private renderModesTab(): void {
    this.lineCardsEl.innerHTML = '';
    for (const line of DPO_LINES) {
      const active = line.id === this.selectedLineId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-line-id', line.id);
      btn.style.cssText = [
        'cursor:pointer',
        'text-align:left',
        'padding:9px 11px',
        'border-radius:9px',
        `border:1px solid ${active ? 'rgba(56,189,248,0.85)' : 'rgba(148,163,184,0.24)'}`,
        `background:${active ? 'rgba(14,116,144,0.34)' : 'rgba(15,23,42,0.75)'}`,
        'color:#f8fafc',
        'display:flex',
        'align-items:center',
        'gap:9px',
      ].join(';');
      btn.innerHTML = `
        <span style="width:30px;height:30px;border-radius:8px;background:${line.badgeColor};display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:0.95rem;color:#ffffff;flex-shrink:0;">${line.number}</span>
        <span style="min-width:0;">
          <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;">Linka ${line.number}</div>
          <div style="font-size:0.7rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${line.reverseDestination} ↔ ${line.forwardDestination}</div>
        </span>
      `;
      btn.addEventListener('click', () => {
        this.selectedLineId = line.id;
        this.renderModesTab();
      });
      this.lineCardsEl.appendChild(btn);
    }

    // 3D Tram Model Selector
    this.tramCardsEl.innerHTML = '';
    for (const modelId of SELECTABLE_3D_TRAM_MODELS) {
      const prof = TRAM_DRIVE_PROFILES[modelId];
      const active = modelId === this.selectedTramModel;
      const swatchHex = `#${prof.livery.bodyHex.toString(16).padStart(6, '0')}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-tram-model', modelId);
      btn.style.cssText = [
        'cursor:pointer',
        'text-align:left',
        'padding:8px 9px',
        'border-radius:9px',
        `border:1px solid ${active ? 'rgba(45,212,191,0.9)' : 'rgba(148,163,184,0.22)'}`,
        `background:${active ? 'rgba(13,148,136,0.28)' : 'rgba(15,23,42,0.72)'}`,
        'color:#f8fafc',
        'display:flex',
        'flex-direction:column',
        'gap:4px',
      ].join(';');
      btn.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;">
          <span style="font-size:0.76rem;font-weight:800;color:#f8fafc;">${prof.displayName}</span>
          <span style="width:11px;height:11px;border-radius:3px;background:${swatchHex};border:1px solid rgba(255,255,255,0.45);flex-shrink:0;"></span>
        </div>
        <div style="font-size:0.65rem;line-height:1.3;color:#cbd5e1;">${prof.shortSummary}</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:auto;">
          <span style="padding:1px 5px;border-radius:4px;font-size:0.62rem;font-weight:800;background:${
            prof.hasCruiseControl ? 'rgba(56,189,248,0.22)' : 'rgba(148,163,184,0.18)'
          };color:${prof.hasCruiseControl ? '#7dd3fc' : '#94a3b8'};">${
            prof.hasCruiseControl ? 'Tempomat [T]' : 'Bez tempomatu'
          }</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        this.selectedTramModel = modelId;
        this.renderModesTab();
      });
      this.tramCardsEl.appendChild(btn);
    }

    const rec = this.lineRecords[this.selectedLineId];
    if (rec) {
      this.lineRecordBadgeEl.style.display = 'inline-block';
      this.lineRecordBadgeEl.textContent = `Rekord linky: ${rec.bestGrade} (${rec.bestScore}/100)`;
    } else {
      this.lineRecordBadgeEl.style.display = 'none';
    }

    const activeLine = DPO_LINES.find((l) => l.id === this.selectedLineId) ?? DPO_LINES[1];
    this.dirForwardBtn.textContent = `→ ${activeLine.forwardDestination}`;
    this.dirReverseBtn.textContent = `← ${activeLine.reverseDestination}`;

    const styleToggle = (
      btn: HTMLButtonElement,
      isActive: boolean,
      activeBorder = 'rgba(56,189,248,0.78)',
      activeBg = 'rgba(14,116,144,0.45)',
      activeColor = '#ffffff'
    ): void => {
      btn.style.border = `1px solid ${isActive ? activeBorder : 'rgba(148,163,184,0.3)'}`;
      btn.style.background = isActive ? activeBg : 'rgba(30,41,59,0.7)';
      btn.style.color = isActive ? activeColor : '#cbd5e1';
    };

    styleToggle(this.dirForwardBtn, this.selectedDirection === 'forward');
    styleToggle(this.dirReverseBtn, this.selectedDirection === 'reverse');
    styleToggle(
      this.modeNavBtn,
      this.selectedDriveMode === 'navigation',
      'rgba(52,211,153,0.75)',
      'rgba(16,185,129,0.32)',
      '#ecfdf5'
    );
    styleToggle(this.modeFreeBtn, this.selectedDriveMode === 'free');
    styleToggle(this.realismStandardBtn, this.selectedRealismMode === 'standard');
    styleToggle(
      this.realismSimBtn,
      this.selectedRealismMode === 'simulation',
      'rgba(251,146,60,0.85)',
      'rgba(194,65,12,0.34)',
      '#ffedd5'
    );

    for (const [t, btn] of this.timeButtons.entries()) {
      const isActive = t === this.selectedTime;
      btn.textContent = LIGHTING_PRESETS[t].label;
      styleToggle(
        btn,
        isActive,
        'rgba(250,204,21,0.85)',
        'rgba(202,138,4,0.34)',
        '#fef08a'
      );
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
        return `<span style="padding:2px 6px;border-radius:6px;${badge}">${s}</span>${arrow}`;
      })
      .join(' ');
  }

  private renderControlsTab(): void {
    this.keybindRowsEl.innerHTML = '';
    for (const def of KEY_ACTION_DEFINITIONS) {
      const isListening = this.listeningAction === def.id;
      const row = document.createElement('div');
      row.style.cssText = [
        'display:flex',
        'align-items:center',
        'justify-content:space-between',
        'gap:10px',
        'padding:8px 11px',
        'border-radius:9px',
        'background:rgba(2,6,23,0.62)',
        `border:1px solid ${isListening ? 'rgba(250,204,21,0.8)' : 'rgba(148,163,184,0.22)'}`,
      ].join(';');

      const info = document.createElement('div');
      info.style.cssText = 'min-width:0;';
      info.innerHTML = `
        <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;">${def.label}</div>
        <div style="font-size:0.69rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${def.description}</div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-keybind-action', def.id);
      btn.style.cssText = [
        'cursor:pointer',
        'padding:5px 11px',
        'border-radius:7px',
        'font-size:0.76rem',
        'font-weight:800',
        'white-space:nowrap',
        'flex-shrink:0',
        `border:1px solid ${isListening ? 'rgba(250,204,21,0.9)' : 'rgba(56,189,248,0.5)'}`,
        `background:${isListening ? 'rgba(202,138,4,0.35)' : 'rgba(14,116,144,0.32)'}`,
        `color:${isListening ? '#fef08a' : '#e0f2fe'}`,
      ].join(';');
      btn.textContent = isListening
        ? 'Stiskni novou klávesu…'
        : formatKeyCodeLabel(this.keyBindings[def.id]);

      btn.addEventListener('click', () => {
        this.listeningAction = this.listeningAction === def.id ? null : def.id;
        this.renderControlsTab();
      });

      row.appendChild(info);
      row.appendChild(btn);
      this.keybindRowsEl.appendChild(row);
    }
  }

  dispose(): void {
    window.removeEventListener('keydown', this.handleCaptureKeyDown, true);
    this.backdrop.remove();
  }
}
