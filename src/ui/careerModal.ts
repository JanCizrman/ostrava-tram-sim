import {
  ATMOSPHERE_ORDER,
  ATMOSPHERE_PRESETS,
  DPO_LINES,
  MISSIONS,
  SELECTABLE_3D_TRAM_MODELS,
  TRAM_DRIVE_PROFILES,
  getRankProgress,
  isAtmosphereUnlocked,
  isLineUnlocked,
  isTramUnlocked,
  type AtmosphereId,
  type CareerRankDefinition,
  type CareerState,
  type ChallengeDefinition,
  type MissionId,
  type TramModelId,
} from '../core/index.ts';
import type { MainMenuStartSelection } from './mainMenu.ts';

export interface CareerPanelCallbacks {
  readonly onStartCareerShift: (selection: MainMenuStartSelection, atmosphere: AtmosphereId) => void;
  readonly onStartMission: (missionId: MissionId, chosenTramModel?: TramModelId) => void;
}

export class CareerPanel {
  private readonly mount: HTMLElement;
  private readonly callbacks: CareerPanelCallbacks;

  private selectedLineId = '1';
  private selectedTramId: TramModelId = 't3_solo';
  private selectedAtm: AtmosphereId = 'day';
  private lastCareer: CareerState | null = null;
  private lastChallenges: readonly ChallengeDefinition[] = [];

  constructor(mount: HTMLElement, callbacks: CareerPanelCallbacks) {
    this.mount = mount;
    this.callbacks = callbacks;
  }

  render(career: CareerState, activeChallenges: readonly ChallengeDefinition[]): void {
    this.lastCareer = career;
    this.lastChallenges = activeChallenges;

    const prog = getRankProgress(career.xp);
    const rank = prog.rank;
    const pct = Math.round(prog.progress01 * 100);

    if (!isLineUnlocked(this.selectedLineId, career, 'career')) {
      this.selectedLineId = '1';
    }
    if (!isTramUnlocked(this.selectedTramId, career, 'career')) {
      this.selectedTramId = 't3_solo';
    }
    if (!isAtmosphereUnlocked(this.selectedAtm, career, 'career')) {
      this.selectedAtm = 'day';
    }

    const bestGradesText =
      Object.entries(career.stats.bestGrades)
        .map(([lid, g]) => `L${lid}:${g}`)
        .join(' • ') || '—';

    const badgeBg = rank.goldBadge
      ? 'linear-gradient(135deg,#facc15,#d97706);color:#0f172a;border:1px solid #fef08a'
      : 'rgba(14,116,144,0.35);color:#7dd3fc;border:1px solid rgba(56,189,248,0.5)';

    const lineButtonsHtml = DPO_LINES.map((line) => {
      const unlocked = isLineUnlocked(line.id, career, 'career');
      const active = this.selectedLineId === line.id;
      return `<button type="button" data-career-line="${line.id}" ${unlocked ? '' : 'disabled'} style="cursor:${unlocked ? 'pointer' : 'not-allowed'};padding:5px 10px;border-radius:8px;font-size:0.74rem;font-weight:700;opacity:${unlocked ? '1' : '0.45'};border:1px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.3)'};background:${active ? 'rgba(2,132,199,0.35)' : 'rgba(15,23,42,0.75)'};color:#f8fafc;">${unlocked ? `Linka ${line.number}` : `🔒 L${line.number} (Lvl 3)`}</button>`;
    }).join('');

    const tramButtonsHtml = SELECTABLE_3D_TRAM_MODELS.map((id) => {
      const unlocked = isTramUnlocked(id, career, 'career');
      const active = this.selectedTramId === id;
      const name = TRAM_DRIVE_PROFILES[id].footerLabel;
      const req = id === 'vario_lf' ? 2 : id === 'stadler_nova' ? 4 : 1;
      return `<button type="button" data-career-tram="${id}" ${unlocked ? '' : 'disabled'} style="cursor:${unlocked ? 'pointer' : 'not-allowed'};padding:5px 10px;border-radius:8px;font-size:0.74rem;font-weight:700;opacity:${unlocked ? '1' : '0.45'};border:1px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.3)'};background:${active ? 'rgba(2,132,199,0.35)' : 'rgba(15,23,42,0.75)'};color:#f8fafc;">${unlocked ? name : `🔒 ${name} (Lvl ${req})`}</button>`;
    }).join('');

    const atmButtonsHtml = ATMOSPHERE_ORDER.map((id) => {
      const unlocked = isAtmosphereUnlocked(id, career, 'career');
      const active = this.selectedAtm === id;
      const label = ATMOSPHERE_PRESETS[id].label;
      const req = id === 'night' ? 2 : id === 'winter' ? 3 : 1;
      return `<button type="button" data-career-atm="${id}" ${unlocked ? '' : 'disabled'} style="cursor:${unlocked ? 'pointer' : 'not-allowed'};padding:5px 9px;border-radius:8px;font-size:0.72rem;font-weight:700;opacity:${unlocked ? '1' : '0.45'};border:1px solid ${active ? '#38bdf8' : 'rgba(148,163,184,0.3)'};background:${active ? 'rgba(2,132,199,0.35)' : 'rgba(15,23,42,0.75)'};color:#f8fafc;">${unlocked ? label : `🔒 ${label} (Lvl ${req})`}</button>`;
    }).join('');

    const missionsHtml = MISSIONS.map((m) => {
      const unlocked = rank.level >= m.requiredLevel;
      const stars = career.missionStars[m.id] ?? 0;
      const starStr = [1, 2, 3].map((i) => (i <= stars ? '★' : '☆')).join('');
      const objList = m.objectives
        .map((o) => `<li style="margin:2px 0;">${o.label}</li>`)
        .join('');
      return `
        <div style="padding:11px 13px;border-radius:11px;background:rgba(2,6,23,0.68);border:1px solid ${unlocked ? 'rgba(56,189,248,0.38)' : 'rgba(148,163,184,0.2)'};display:flex;flex-direction:column;gap:6px;opacity:${unlocked ? '1' : '0.62'};">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <div style="font-size:0.68rem;font-weight:800;color:#38bdf8;text-transform:uppercase;">Mise ${m.number} • ${m.subtitle}</div>
              <div style="font-size:0.88rem;font-weight:800;color:#f8fafc;">${m.title}</div>
            </div>
            <span style="font-size:0.9rem;font-weight:900;color:#facc15;letter-spacing:1px;">${starStr}</span>
          </div>
          <ul style="margin:0;padding-left:16px;font-size:0.72rem;color:#cbd5e1;line-height:1.35;">${objList}</ul>
          <div style="margin-top:auto;padding-top:4px;display:flex;justify-content:flex-end;">
            <button type="button" data-mission-start="${m.id}" ${unlocked ? '' : 'disabled'} style="cursor:${unlocked ? 'pointer' : 'not-allowed'};padding:6px 12px;border-radius:8px;font-size:0.75rem;font-weight:800;border:none;background:${unlocked ? '#0284c7' : '#334155'};color:#ffffff;">
              ${unlocked ? 'Spustit misi' : `🔒 Od úrovně ${m.requiredLevel}`}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const doneChalSet = new Set(career.challenges.completedIds);
    const challengesHtml = activeChallenges
      .map((c) => {
        const done = doneChalSet.has(c.id);
        return `
          <div style="padding:8px 10px;border-radius:9px;background:rgba(15,23,42,0.78);border:1px solid ${done ? 'rgba(74,222,128,0.55)' : 'rgba(148,163,184,0.24)'};display:flex;flex-direction:column;gap:3px;">
            <div style="font-size:0.74rem;font-weight:700;color:${done ? '#86efac' : '#f8fafc'};">${done ? '✓ ' : '○ '}${c.title}</div>
            <div style="font-size:0.68rem;color:#94a3b8;">Odměna: +${c.xp} XP • +${c.czk} Kč</div>
          </div>
        `;
      })
      .join('');

    this.mount.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <!-- Rank & XP header -->
        <div style="padding:12px 15px;border-radius:12px;background:rgba(2,6,23,0.72);border:1px solid rgba(56,189,248,0.42);display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="padding:4px 10px;border-radius:999px;font-size:0.74rem;font-weight:900;background:${badgeBg};">Lvl ${rank.level} • ${rank.title}</span>
              <span style="font-size:0.8rem;font-weight:800;color:#fef08a;">${career.xp} XP</span>
              ${rank.level >= 5 ? '<span style="font-size:0.72rem;font-weight:700;color:#86efac;">+25 % výdělek aktivní</span>' : ''}
            </div>
            <span style="font-size:0.74rem;color:#94a3b8;">${prog.next ? `Další hodnost: ${prog.next.title} (${prog.next.minXp} XP)` : 'Nejvyšší dosažená hodnost DPO!'}</span>
          </div>
          <div style="height:8px;border-radius:999px;background:rgba(30,41,59,0.9);overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#0284c7,#38bdf8,#facc15);"></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;font-size:0.72rem;color:#cbd5e1;">
            <div style="padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.7);">Ujeto: <b>${career.stats.kmDriven.toFixed(1)} km</b></div>
            <div style="padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.7);">Cestujících: <b>${career.stats.passengersCarried}</b></div>
            <div style="padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.7);">1. pomoc: <b>${career.stats.firstAidCount}×</b></div>
            <div style="padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.7);">Pěší úkoly: <b>${career.stats.tasksCompleted}</b></div>
            <div style="padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.7);">Známky: <b>${bestGradesText}</b></div>
          </div>
        </div>

        <!-- Career Shift Launcher & Daily Challenges -->
        <div style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:12px;">
          <div style="padding:11px 13px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.24);display:flex;flex-direction:column;gap:8px;">
            <div style="font-size:0.78rem;font-weight:800;color:#7dd3fc;">Kariérní směna DPO (postupné odemykání)</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">${lineButtonsHtml}</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">${tramButtonsHtml}</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">${atmButtonsHtml}</div>
            <button type="button" data-career-start-shift style="margin-top:auto;cursor:pointer;padding:8px 14px;border-radius:8px;border:none;background:#0ea5e9;color:#ffffff;font-size:0.8rem;font-weight:800;">
              Vyjet na kariérní směnu
            </button>
          </div>

          <div style="padding:11px 13px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(148,163,184,0.24);display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:0.78rem;font-weight:800;color:#fde047;">Směnové výzvy dne</div>
            ${challengesHtml}
          </div>
        </div>

        <!-- 6 Handcrafted Missions -->
        <div>
          <div style="font-size:0.82rem;font-weight:800;color:#f8fafc;margin-bottom:7px;">Scénářové mise DPO Ostrava (6 misí)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:10px;">
            ${missionsHtml}
          </div>
        </div>
      </div>
    `;

    this.mount.querySelectorAll<HTMLButtonElement>('[data-career-line]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!btn.disabled && btn.dataset.careerLine) {
          this.selectedLineId = btn.dataset.careerLine;
          this.rerender();
        }
      });
    });
    this.mount.querySelectorAll<HTMLButtonElement>('[data-career-tram]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!btn.disabled && btn.dataset.careerTram) {
          this.selectedTramId = btn.dataset.careerTram as TramModelId;
          this.rerender();
        }
      });
    });
    this.mount.querySelectorAll<HTMLButtonElement>('[data-career-atm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!btn.disabled && btn.dataset.careerAtm) {
          this.selectedAtm = btn.dataset.careerAtm as AtmosphereId;
          this.rerender();
        }
      });
    });
    this.mount.querySelector('[data-career-start-shift]')?.addEventListener('click', () => {
      const timeOfDay =
        this.selectedAtm === 'night' ? 'night' : this.selectedAtm === 'dusk' ? 'dusk' : 'day';
      this.callbacks.onStartCareerShift(
        {
          lineId: this.selectedLineId,
          direction: 'forward',
          timeOfDay,
          driveMode: 'navigation',
          tramModelId: this.selectedTramId,
          realismMode: 'standard',
        },
        this.selectedAtm
      );
    });
    this.mount.querySelectorAll<HTMLButtonElement>('[data-mission-start]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!btn.disabled && btn.dataset.missionStart) {
          this.callbacks.onStartMission(
            btn.dataset.missionStart as MissionId,
            this.selectedTramId
          );
        }
      });
    });
  }

  private rerender(): void {
    if (this.lastCareer) {
      this.render(this.lastCareer, this.lastChallenges);
    }
  }
}

export function showPromotion(
  container: HTMLElement,
  rank: CareerRankDefinition,
  unlocked: readonly string[]
): void {
  const overlay = document.createElement('div');
  overlay.setAttribute('data-role', 'career-promotion-modal');
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:295',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'padding:16px',
    'background:rgba(2,6,23,0.78)',
    'backdrop-filter:blur(8px)',
    'font-family:system-ui,-apple-system,sans-serif',
    'color:#f8fafc',
  ].join(';');

  const unlockItems =
    unlocked.length > 0
      ? unlocked.map((u) => `<li>✓ ${u}</li>`).join('')
      : '<li>Další postup v kariéře řidiče DPO!</li>';

  overlay.innerHTML = `
    <div style="width:min(420px,92vw);padding:20px;border-radius:16px;background:rgba(15,23,42,0.98);border:2px solid rgba(250,204,21,0.75);box-shadow:0 24px 60px rgba(0,0,0,0.8);text-align:center;">
      <div style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#fde047;">Povýšení v kariéře DPO</div>
      <h2 style="margin:6px 0 4px;font-size:1.3rem;font-weight:900;color:#ffffff;">Úroveň ${rank.level}: ${rank.title}</h2>
      <p style="margin:0 0 12px;font-size:0.8rem;color:#cbd5e1;">Gratulujeme! Odemkl(a) jsi nový obsah:</p>
      <ul style="margin:0 0 16px;padding:10px 14px;list-style:none;border-radius:10px;background:rgba(2,6,23,0.65);border:1px solid rgba(56,189,248,0.35);font-size:0.84rem;font-weight:700;color:#7dd3fc;display:flex;flex-direction:column;gap:4px;">
        ${unlockItems}
      </ul>
      <button type="button" data-role="promo-ok" style="cursor:pointer;padding:9px 24px;border-radius:9px;border:none;background:#0284c7;color:#ffffff;font-size:0.86rem;font-weight:800;">Pokračovat</button>
    </div>
  `;

  overlay.querySelector('[data-role="promo-ok"]')?.addEventListener('click', () => {
    overlay.remove();
  });
  container.appendChild(overlay);
}
