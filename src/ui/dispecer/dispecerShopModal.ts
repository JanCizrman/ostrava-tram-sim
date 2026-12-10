import {
  DEPOT_UPGRADE_COST_CZK,
  STOP_BUILD_COST_CZK,
  STOP_UPGRADE_COST_CZK,
  TRAM_CATALOG,
  TRAM_MODEL_ORDER,
  type ActionResult,
  type DispecerSnapshot,
  type TramModelId,
} from '../../core/index.ts';
import {
  getDepotUpgradeSvg,
  getModernStopSvg,
  getTramModelSvg,
} from './tramIllustrations.ts';

export type ShopModalTab = 'trams' | 'depot' | 'stops' | 'lines';

export interface DispecerShopCallbacks {
  readonly onBuyTram: (modelId: TramModelId, lineId: string | null) => ActionResult;
  readonly onUpgradeDepot: () => ActionResult;
  readonly onBuildTrack: (segmentId: string) => ActionResult;
  readonly onBuildStop: (stopId: string) => ActionResult;
  readonly onUpgradeStop: (stopId: string) => ActionResult;
  readonly onCreateLine: (numberLabel: string, name: string, color: string, stopIds: string[]) => ActionResult;
  readonly onUpdateLineStops: (lineId: string, stopIds: string[]) => ActionResult;
  readonly onAssignVehicle: (vehicleId: string, lineId: string | null) => ActionResult;
  readonly onDispatchReinforcement: (lineId: string) => ActionResult;
  readonly onNotify: (res: ActionResult) => void;
  readonly onClose: () => void;
}

export function formatCzk(value: number): string {
  return `${Math.round(value).toLocaleString('cs-CZ').replace(/\u00a0/g, ' ')} Kč`;
}

export class DispecerShopModal {
  private readonly backdrop: HTMLDivElement;
  private readonly budgetEl: HTMLElement;
  private readonly depotMetaEl: HTMLElement;
  private readonly bodyEl: HTMLElement;
  private readonly fleetFooterEl: HTMLElement;
  private readonly tabButtons = new Map<ShopModalTab, HTMLButtonElement>();
  private readonly callbacks: DispecerShopCallbacks;

  private visible = false;
  private activeTab: ShopModalTab = 'trams';
  private targetLineForPurchase = 'line_1';
  private editingLineId = 'line_1';
  private latestSnapshot: DispecerSnapshot | null = null;
  private lastBodySignature = '';

  constructor(container: HTMLElement, callbacks: DispecerShopCallbacks) {
    this.callbacks = callbacks;

    this.backdrop = document.createElement('div');
    this.backdrop.dataset.role = 'dispecer-shop-modal';
    this.backdrop.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:260',
      'display:none',
      'align-items:center',
      'justify-content:center',
      'padding:18px',
      'background:rgba(2,6,23,0.78)',
      'backdrop-filter:blur(10px)',
      'font-family:"Inter","Segoe UI",system-ui,sans-serif',
      'color:#f8fafc',
    ].join(';');

    this.backdrop.innerHTML = `
      <div style="width:min(1060px,96vw);max-height:min(760px,92vh);display:flex;flex-direction:column;border-radius:14px;background:linear-gradient(160deg,#0f172a,#0b1322);border:1px solid rgba(56,189,248,0.38);box-shadow:0 24px 64px rgba(0,0,0,0.7);overflow:hidden;">
        <header style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 20px;background:rgba(15,23,42,0.92);border-bottom:1px solid rgba(148,163,184,0.2);">
          <div>
            <div style="font-size:1.15rem;font-weight:800;letter-spacing:0.04em;color:#f8fafc;">DPO OSTRAVA • OBCHOD &amp; VOZOVNA</div>
            <div style="font-size:0.74rem;color:#94a3b8;letter-spacing:0.05em;">VOZOVÝ PARK, INFRASTRUKTURA &amp; SPRÁVA LINEK</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.05rem;font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;" data-role="shop-budget">ROZPOČET: 10 000 000 Kč</div>
            <div style="font-size:0.74rem;color:#cbd5e1;" data-role="shop-depot-meta">VOZOVNA KŘIVÁ (Úroveň 1 • Kapacita: 2/5 vozů)</div>
          </div>
        </header>

        <nav style="display:flex;gap:8px;padding:10px 20px;background:rgba(15,23,42,0.75);border-bottom:1px solid rgba(148,163,184,0.16);flex-wrap:wrap;">
          <button type="button" data-shop-tab="trams">Tramvaje</button>
          <button type="button" data-shop-tab="depot">Vozovny &amp; Upgrady</button>
          <button type="button" data-shop-tab="stops">Zastávky</button>
          <button type="button" data-shop-tab="lines">Správa linek</button>
        </nav>

        <div data-role="shop-body" style="flex:1;overflow-y:auto;padding:16px 20px;"></div>

        <footer style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 20px;background:rgba(2,6,23,0.85);border-top:1px solid rgba(148,163,184,0.18);">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <button type="button" data-role="shop-close" style="padding:7px 14px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(30,41,59,0.9);color:#f8fafc;font-size:0.8rem;font-weight:700;cursor:pointer;">Zpět na mapu [Esc]</button>
            <span data-role="shop-fleet-footer" style="font-size:0.8rem;color:#cbd5e1;"></span>
          </div>
          <span style="font-size:0.74rem;color:#64748b;">Kliknutím na zastávku/kolej na mapě lze také stavět přímo.</span>
        </footer>
      </div>
    `;

    container.appendChild(this.backdrop);

    this.budgetEl = this.backdrop.querySelector('[data-role="shop-budget"]')!;
    this.depotMetaEl = this.backdrop.querySelector('[data-role="shop-depot-meta"]')!;
    this.bodyEl = this.backdrop.querySelector('[data-role="shop-body"]')!;
    this.fleetFooterEl = this.backdrop.querySelector('[data-role="shop-fleet-footer"]')!;

    const tabs: ShopModalTab[] = ['trams', 'depot', 'stops', 'lines'];
    for (const t of tabs) {
      const btn = this.backdrop.querySelector<HTMLButtonElement>(`[data-shop-tab="${t}"]`)!;
      this.tabButtons.set(t, btn);
      btn.addEventListener('click', () => {
        this.activeTab = t;
        this.render();
      });
    }

    this.backdrop.querySelector('[data-role="shop-close"]')!.addEventListener('click', () => {
      this.callbacks.onClose();
    });
  }

  isVisible(): boolean {
    return this.visible;
  }

  open(tab: ShopModalTab, snapshot: DispecerSnapshot): void {
    this.activeTab = tab;
    this.latestSnapshot = snapshot;
    this.visible = true;
    this.backdrop.style.display = 'flex';
    this.render();
  }

  close(): void {
    this.visible = false;
    this.backdrop.style.display = 'none';
  }

  private computeBodySignature(snap: DispecerSnapshot): string {
    const affordFlags = [
      snap.budgetCzk >= 400_000 ? 1 : 0,
      snap.budgetCzk >= 500_000 ? 1 : 0,
      snap.budgetCzk >= 600_000 ? 1 : 0,
      snap.budgetCzk >= 1_500_000 ? 1 : 0,
      snap.budgetCzk >= 2_800_000 ? 1 : 0,
      snap.budgetCzk >= 3_200_000 ? 1 : 0,
      snap.budgetCzk >= 4_000_000 ? 1 : 0,
      snap.budgetCzk >= 5_000_000 ? 1 : 0,
    ].join('');
    const builtTracks = snap.tracks.filter((t) => t.built).length;
    const builtStops = snap.stops.filter((s) => s.built).length;
    const upgStops = snap.stops.filter((s) => s.upgraded).length;
    return `${this.activeTab}|${snap.depot.level}|${snap.vehicles.length}|${builtTracks}|${builtStops}|${upgStops}|${snap.lines.length}|${affordFlags}`;
  }

  updateSnapshot(snapshot: DispecerSnapshot): void {
    this.latestSnapshot = snapshot;
    if (this.visible) {
      this.renderHeaderAndFooter(snapshot);
      if (this.activeTab !== 'lines') {
        const sig = this.computeBodySignature(snapshot);
        if (sig !== this.lastBodySignature) {
          this.lastBodySignature = sig;
          this.renderBody(snapshot);
        }
      }
    }
  }

  private render(): void {
    if (!this.latestSnapshot) return;
    for (const [tab, btn] of this.tabButtons.entries()) {
      const active = tab === this.activeTab;
      btn.style.cssText = [
        'padding:7px 14px',
        'border-radius:8px',
        'font-size:0.8rem',
        'font-weight:700',
        'cursor:pointer',
        active
          ? 'border:1px solid rgba(45,212,191,0.85);background:rgba(14,116,144,0.55);color:#ffffff'
          : 'border:1px solid rgba(148,163,184,0.25);background:rgba(30,41,59,0.6);color:#cbd5e1',
      ].join(';');
    }
    this.renderHeaderAndFooter(this.latestSnapshot);
    this.lastBodySignature = this.computeBodySignature(this.latestSnapshot);
    this.renderBody(this.latestSnapshot);
  }

  private renderHeaderAndFooter(snap: DispecerSnapshot): void {
    this.budgetEl.textContent = `ROZPOČET: ${formatCzk(snap.budgetCzk)}`;
    this.budgetEl.style.color = snap.budgetCzk >= 1_000_000 ? '#4ade80' : '#facc15';
    this.depotMetaEl.textContent = `${snap.depot.name.toUpperCase()} (Úroveň ${snap.depot.level} • Kapacita: ${snap.vehicles.length}/${snap.depot.capacity} vozů)`;

    const counts = new Map<TramModelId, number>();
    for (const v of snap.vehicles) {
      counts.set(v.modelId, (counts.get(v.modelId) ?? 0) + 1);
    }
    const parts: string[] = [];
    for (const id of TRAM_MODEL_ORDER) {
      const c = counts.get(id) ?? 0;
      if (c > 0) parts.push(`${c}× ${TRAM_CATALOG[id].shortName}`);
    }
    this.fleetFooterEl.textContent = `${parts.join(', ') || 'Žádné vozy'} • Celkem ${snap.vehicles.length}/${snap.depot.capacity} vozů`;
  }

  private renderBody(snap: DispecerSnapshot): void {
    if (this.activeTab === 'trams') {
      this.renderTramsTab(snap);
    } else if (this.activeTab === 'depot') {
      this.renderDepotTab(snap);
    } else if (this.activeTab === 'stops') {
      this.renderStopsTab(snap);
    } else {
      this.renderLinesTab(snap);
    }
  }

  private renderTramsTab(snap: DispecerSnapshot): void {
    const lineOptions = snap.lines
      .map(
        (l) =>
          `<option value="${l.id}" ${l.id === this.targetLineForPurchase ? 'selected' : ''}>Linka ${l.numberLabel} (${l.stopIds.length} zast.)</option>`
      )
      .join('');

    const tramCards = TRAM_MODEL_ORDER.map((id) => {
      const spec = TRAM_CATALOG[id];
      const locked = snap.depot.level < spec.requiredDepotLevel;
      const depotFull = snap.vehicles.length >= snap.depot.capacity;
      const canAfford = snap.budgetCzk >= spec.priceCzk;
      const disabled = locked || depotFull || !canAfford;

      const btnLabel = locked
        ? `Vyžaduje Vozovnu úr. ${spec.requiredDepotLevel}`
        : depotFull
          ? 'Vozovna plná'
          : 'KOUPIT';

      return `
        <div style="display:flex;flex-direction:column;justify-content:space-between;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,0.86);border:1px solid ${locked ? 'rgba(245,158,11,0.35)' : 'rgba(148,163,184,0.22)'};gap:8px;">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="font-size:0.95rem;font-weight:800;color:#f8fafc;">${spec.name}</div>
              ${locked ? '<span style="font-size:0.68rem;padding:2px 7px;border-radius:999px;background:rgba(245,158,11,0.2);color:#fde68a;font-weight:700;">Zamčeno</span>' : ''}
            </div>
            <div style="font-size:0.7rem;color:#94a3b8;margin-top:2px;">${spec.liveryNote}</div>
          </div>
          <div style="background:rgba(2,6,23,0.45);border-radius:8px;padding:4px 6px;">
            ${getTramModelSvg(id)}
          </div>
          <div style="font-size:0.75rem;color:#cbd5e1;">
            Kapacita: <b>${spec.capacity}</b> cestujících • Spolehlivost: <b>${spec.reliabilityPct} %</b> • Provoz: <b>${formatCzk(spec.dailyCostCzk)}/den</b>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:4px;border-top:1px solid rgba(148,163,184,0.14);">
            <div style="font-size:0.95rem;font-weight:800;color:#facc15;">${formatCzk(spec.priceCzk)}</div>
            <button type="button" data-buy-tram="${id}" ${disabled ? 'disabled' : ''} style="padding:7px 14px;border-radius:7px;font-size:0.76rem;font-weight:800;border:none;cursor:${disabled ? 'not-allowed' : 'pointer'};background:${disabled ? 'rgba(51,65,85,0.75)' : '#16a34a'};color:${disabled ? '#94a3b8' : '#ffffff'};">${btnLabel}</button>
          </div>
        </div>
      `;
    }).join('');

    const depotUpgraded = snap.depot.level >= 2;
    const canAffordDepot = snap.budgetCzk >= DEPOT_UPGRADE_COST_CZK;
    const nextUpgradableStop = snap.stops.find((s) => s.built && !s.upgraded);

    this.bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
        <div style="font-size:0.8rem;color:#cbd5e1;">Vypravit nově zakoupený vůz na linku:</div>
        <select data-role="shop-target-line" style="padding:5px 10px;border-radius:7px;background:#0f172a;color:#f8fafc;border:1px solid rgba(56,189,248,0.45);font-size:0.8rem;">
          ${lineOptions}
        </select>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px;">
        ${tramCards}
        <div style="display:flex;flex-direction:column;justify-content:space-between;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,0.86);border:1px solid rgba(245,158,11,0.3);gap:8px;">
          <div style="font-size:0.95rem;font-weight:800;color:#f8fafc;">Vozovna Křivá • Úroveň 2</div>
          <div style="background:rgba(2,6,23,0.45);border-radius:8px;padding:4px 6px;">${getDepotUpgradeSvg()}</div>
          <div style="font-size:0.75rem;color:#cbd5e1;">+5 slotů pro vozy • Odemyká Stadler nOVA • Rychlejší údržba</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:4px;border-top:1px solid rgba(148,163,184,0.14);">
            <div style="font-size:0.95rem;font-weight:800;color:#facc15;">${formatCzk(DEPOT_UPGRADE_COST_CZK)}</div>
            <button type="button" data-role="shop-upgrade-depot" ${depotUpgraded || !canAffordDepot ? 'disabled' : ''} style="padding:7px 14px;border-radius:7px;font-size:0.76rem;font-weight:800;border:none;cursor:${depotUpgraded || !canAffordDepot ? 'not-allowed' : 'pointer'};background:${depotUpgraded ? 'rgba(51,65,85,0.75)' : canAffordDepot ? '#d97706' : 'rgba(51,65,85,0.75)'};color:${depotUpgraded || !canAffordDepot ? '#94a3b8' : '#ffffff'};">${depotUpgraded ? 'VYLEPŠENO (Úr. 2)' : 'VYLEPŠIT'}</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;justify-content:space-between;padding:12px 14px;border-radius:10px;background:rgba(15,23,42,0.86);border:1px solid rgba(56,189,248,0.28);gap:8px;">
          <div style="font-size:0.95rem;font-weight:800;color:#f8fafc;">Moderní zastávka s přístřeškem</div>
          <div style="background:rgba(2,6,23,0.45);border-radius:8px;padding:4px 6px;">${getModernStopSvg()}</div>
          <div style="font-size:0.75rem;color:#cbd5e1;">+35 cestujících kapacita • Nástup +20 % (${nextUpgradableStop ? `cíl: ${nextUpgradableStop.name}` : 'všechny modernizovány'})</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:4px;border-top:1px solid rgba(148,163,184,0.14);">
            <div style="font-size:0.95rem;font-weight:800;color:#facc15;">${formatCzk(STOP_UPGRADE_COST_CZK)}</div>
            <button type="button" data-role="shop-quick-stop-upgrade" ${!nextUpgradableStop || snap.budgetCzk < STOP_UPGRADE_COST_CZK ? 'disabled' : ''} style="padding:7px 14px;border-radius:7px;font-size:0.76rem;font-weight:800;border:none;cursor:${!nextUpgradableStop || snap.budgetCzk < STOP_UPGRADE_COST_CZK ? 'not-allowed' : 'pointer'};background:${nextUpgradableStop && snap.budgetCzk >= STOP_UPGRADE_COST_CZK ? '#16a34a' : 'rgba(51,65,85,0.75)'};color:${nextUpgradableStop && snap.budgetCzk >= STOP_UPGRADE_COST_CZK ? '#ffffff' : '#94a3b8'};">${nextUpgradableStop ? 'KOUPIT' : 'HOTOVO'}</button>
          </div>
        </div>
      </div>
    `;

    const sel = this.bodyEl.querySelector<HTMLSelectElement>('[data-role="shop-target-line"]');
    sel?.addEventListener('change', () => {
      this.targetLineForPurchase = sel.value;
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-buy-tram]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modelId = btn.dataset.buyTram as TramModelId;
        const res = this.callbacks.onBuyTram(modelId, this.targetLineForPurchase);
        this.callbacks.onNotify(res);
        this.render();
      });
    });

    this.bodyEl
      .querySelector<HTMLButtonElement>('[data-role="shop-upgrade-depot"]')
      ?.addEventListener('click', () => {
        const res = this.callbacks.onUpgradeDepot();
        this.callbacks.onNotify(res);
        this.render();
      });

    this.bodyEl
      .querySelector<HTMLButtonElement>('[data-role="shop-quick-stop-upgrade"]')
      ?.addEventListener('click', () => {
        if (!nextUpgradableStop) return;
        const res = this.callbacks.onUpgradeStop(nextUpgradableStop.id);
        this.callbacks.onNotify(res);
        this.render();
      });
  }

  private renderDepotTab(snap: DispecerSnapshot): void {
    const depotUpgraded = snap.depot.level >= 2;
    const tracksRows = snap.tracks
      .map((seg) => {
        const status = seg.built
          ? '<span style="color:#4ade80;font-weight:700;">Postaveno</span>'
          : `<button type="button" data-build-track="${seg.id}" style="padding:5px 11px;border-radius:6px;border:none;background:#0284c7;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer;">Postavit (${formatCzk(seg.buildCostCzk)})</button>`;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;border-radius:8px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.16);">
            <div>
              <div style="font-size:0.84rem;font-weight:700;color:#f8fafc;">${seg.label}</div>
              <div style="font-size:0.72rem;color:#94a3b8;">Délka koridoru: ${seg.lengthUnits.toFixed(1)} km</div>
            </div>
            ${status}
          </div>
        `;
      })
      .join('');

    this.bodyEl.innerHTML = `
      <div style="padding:14px;border-radius:10px;background:rgba(15,23,42,0.9);border:1px solid rgba(245,158,11,0.35);margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
        <div style="max-width:560px;">
          <div style="font-size:1rem;font-weight:800;color:#f8fafc;">${snap.depot.name} — Úroveň ${snap.depot.level}</div>
          <div style="font-size:0.78rem;color:#cbd5e1;margin-top:4px;">Aktuální kapacita: <b>${snap.vehicles.length}/${snap.depot.capacity} vozů</b>. Rozšíření na Úroveň 2 přidá +5 parkovacích slotů, zrychlí údržbu a odemkne moderní kloubové vozy <b>Stadler Tango NF2 (nOVA)</b>.</div>
        </div>
        <button type="button" data-role="depot-upgrade-btn" ${depotUpgraded ? 'disabled' : ''} style="padding:9px 16px;border-radius:8px;border:none;font-size:0.82rem;font-weight:800;cursor:${depotUpgraded ? 'not-allowed' : 'pointer'};background:${depotUpgraded ? 'rgba(51,65,85,0.75)' : '#d97706'};color:${depotUpgraded ? '#94a3b8' : '#ffffff'};">
          ${depotUpgraded ? 'Vozovna Úroveň 2 aktivní' : `Vylepšit (${formatCzk(DEPOT_UPGRADE_COST_CZK)})`}
        </button>
      </div>
      <div style="font-size:0.85rem;font-weight:800;color:#e2e8f0;margin-bottom:8px;">Stavitelné tramvajové koridory Ostrava</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:8px;">
        ${tracksRows}
      </div>
    `;

    this.bodyEl
      .querySelector<HTMLButtonElement>('[data-role="depot-upgrade-btn"]')
      ?.addEventListener('click', () => {
        this.callbacks.onNotify(this.callbacks.onUpgradeDepot());
        this.render();
      });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-build-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = this.callbacks.onBuildTrack(btn.dataset.buildTrack!);
        this.callbacks.onNotify(res);
        this.render();
      });
    });
  }

  private renderStopsTab(snap: DispecerSnapshot): void {
    const cards = snap.stops
      .map((s) => {
        let actionHtml = '';
        if (!s.built) {
          actionHtml = `<button type="button" data-build-stop="${s.id}" style="padding:6px 12px;border-radius:7px;border:none;background:#0284c7;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Postavit (${formatCzk(STOP_BUILD_COST_CZK)})</button>`;
        } else if (!s.upgraded) {
          actionHtml = `<button type="button" data-upgrade-stop="${s.id}" style="padding:6px 12px;border-radius:7px;border:none;background:#16a34a;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Přístřešek (${formatCzk(STOP_UPGRADE_COST_CZK)})</button>`;
        } else {
          actionHtml = '<span style="font-size:0.76rem;color:#38bdf8;font-weight:700;">★ Modernizováno</span>';
        }
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:9px;background:rgba(15,23,42,0.85);border:1px solid ${s.waiting > s.capacity ? 'rgba(248,113,113,0.65)' : 'rgba(148,163,184,0.2)'};">
            <div>
              <div style="font-size:0.86rem;font-weight:800;color:#f8fafc;">${s.name}</div>
              <div style="font-size:0.72rem;color:#94a3b8;">${s.district} • ${s.built ? `Čeká ${s.waiting}/${s.capacity} cestujících` : 'Zatím nepostaveno'}</div>
            </div>
            ${actionHtml}
          </div>
        `;
      })
      .join('');

    this.bodyEl.innerHTML = `
      <div style="font-size:0.8rem;color:#cbd5e1;margin-bottom:10px;">Moderní zastávka s přístřeškem zvýší kapacitu nástupiště o <b>+35 cestujících</b> a zrychlí nástup o <b>+20 %</b>.</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:9px;">
        ${cards}
      </div>
    `;

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-build-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onNotify(this.callbacks.onBuildStop(btn.dataset.buildStop!));
        this.render();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-upgrade-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.callbacks.onNotify(this.callbacks.onUpgradeStop(btn.dataset.upgradeStop!));
        this.render();
      });
    });
  }

  private renderLinesTab(snap: DispecerSnapshot): void {
    const selectedLine = snap.lines.find((l) => l.id === this.editingLineId) ?? snap.lines[0];
    if (selectedLine) {
      this.editingLineId = selectedLine.id;
    }

    const lineCards = snap.lines
      .map((line) => {
        const vehCount = snap.vehicles.filter((v) => v.lineId === line.id).length;
        const stopNames = line.stopIds
          .map((id) => snap.stops.find((s) => s.id === id)?.name ?? id)
          .join(' ↔ ');
        return `
          <div style="padding:10px 12px;border-radius:9px;background:rgba(15,23,42,0.88);border:1px solid ${line.id === this.editingLineId ? 'rgba(45,212,191,0.75)' : 'rgba(148,163,184,0.2)'};display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="display:inline-block;padding:2px 8px;border-radius:6px;background:${line.color};color:#0f172a;font-weight:900;font-size:0.78rem;">Linka ${line.numberLabel}</span>
                <span style="font-size:0.86rem;font-weight:700;color:#f8fafc;">${line.name}</span>
                <span style="font-size:0.74rem;color:#94a3b8;">(${vehCount} vozů)</span>
              </div>
              <div style="font-size:0.73rem;color:#cbd5e1;margin-top:4px;">${stopNames}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" data-edit-line="${line.id}" style="padding:5px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.8);color:#e2e8f0;font-size:0.74rem;font-weight:700;cursor:pointer;">Upravit trasu</button>
              <button type="button" data-reinforce-line="${line.id}" style="padding:5px 10px;border-radius:6px;border:none;background:#0284c7;color:#ffffff;font-size:0.74rem;font-weight:700;cursor:pointer;">+ Vypravit posilu</button>
            </div>
          </div>
        `;
      })
      .join('');

    const builtStops = snap.stops.filter((s) => s.built);
    const stopCheckboxes = selectedLine
      ? builtStops
          .map((s) => {
            const checked = selectedLine.stopIds.includes(s.id);
            return `
              <label style="display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:7px;background:rgba(2,6,23,0.65);border:1px solid ${checked ? 'rgba(45,212,191,0.6)' : 'rgba(148,163,184,0.2)'};font-size:0.75rem;cursor:pointer;">
                <input type="checkbox" data-line-stop="${s.id}" ${checked ? 'checked' : ''} />
                <span>${s.name}</span>
              </label>
            `;
          })
          .join('')
      : '';

    const fleetRows = snap.vehicles
      .map((v) => {
        const spec = TRAM_CATALOG[v.modelId];
        const lineOpts = [
          `<option value="">Vozovna (odstaveno)</option>`,
          ...snap.lines.map(
            (l) =>
              `<option value="${l.id}" ${v.lineId === l.id ? 'selected' : ''}>Linka ${l.numberLabel}</option>`
          ),
        ].join('');
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:7px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.16);">
            <div style="font-size:0.78rem;"><b>${v.name}</b> <span style="color:#94a3b8;">(${spec.name} • ${v.passengersOnBoard}/${spec.capacity} cest.)</span></div>
            <select data-assign-veh="${v.id}" style="padding:4px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid rgba(56,189,248,0.4);font-size:0.75rem;">${lineOpts}</select>
          </div>
        `;
      })
      .join('');

    this.bodyEl.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="font-size:0.86rem;font-weight:800;color:#e2e8f0;">Aktivní linky DPO Ostrava</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" data-role="new-line-num" placeholder="Číslo (např. 4)" style="width:110px;padding:5px 8px;border-radius:6px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);font-size:0.76rem;" />
            <button type="button" data-role="create-line-btn" style="padding:6px 11px;border-radius:6px;border:none;background:#16a34a;color:#fff;font-size:0.75rem;font-weight:700;cursor:pointer;">+ Nová linka</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">${lineCards}</div>

        ${
          selectedLine
            ? `<div style="padding:12px;border-radius:9px;background:rgba(15,23,42,0.88);border:1px solid rgba(45,212,191,0.35);">
                <div style="font-size:0.82rem;font-weight:800;color:#5eead4;margin-bottom:8px;">Zastávky pro Linku ${selectedLine.numberLabel} (vyberte alespoň 2 propojené koleji):</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">${stopCheckboxes}</div>
                <button type="button" data-role="save-line-stops" style="padding:6px 13px;border-radius:6px;border:none;background:#0d9488;color:#fff;font-size:0.76rem;font-weight:700;cursor:pointer;">Uložit trasu linky</button>
              </div>`
            : ''
        }

        <div>
          <div style="font-size:0.84rem;font-weight:800;color:#e2e8f0;margin-bottom:6px;">Přiřazení vozového parku</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:7px;">${fleetRows}</div>
        </div>
      </div>
    `;

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-edit-line]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.editingLineId = btn.dataset.editLine!;
        this.render();
      });
    });

    this.bodyEl.querySelectorAll<HTMLButtonElement>('[data-reinforce-line]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = this.callbacks.onDispatchReinforcement(btn.dataset.reinforceLine!);
        this.callbacks.onNotify(res);
        this.render();
      });
    });

    this.bodyEl
      .querySelector<HTMLButtonElement>('[data-role="save-line-stops"]')
      ?.addEventListener('click', () => {
        if (!selectedLine) return;
        const checkedIds = Array.from(
          this.bodyEl.querySelectorAll<HTMLInputElement>('[data-line-stop]:checked')
        ).map((el) => el.dataset.lineStop!);
        const res = this.callbacks.onUpdateLineStops(selectedLine.id, checkedIds);
        this.callbacks.onNotify(res);
        this.render();
      });

    this.bodyEl
      .querySelector<HTMLButtonElement>('[data-role="create-line-btn"]')
      ?.addEventListener('click', () => {
        const numInput = this.bodyEl.querySelector<HTMLInputElement>('[data-role="new-line-num"]');
        const num = numInput?.value.trim() || String(snap.lines.length + 1);
        const palette = ['#38bdf8', '#f59e0b', '#a855f7', '#ec4899', '#2dd4bf'];
        const color = palette[snap.lines.length % palette.length];
        const defaultStops = builtStops.slice(0, 2).map((s) => s.id);
        const res = this.callbacks.onCreateLine(num, `Linka ${num} • DPO Ostrava`, color, defaultStops);
        this.callbacks.onNotify(res);
        this.render();
      });

    this.bodyEl.querySelectorAll<HTMLSelectElement>('[data-assign-veh]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const vehId = sel.dataset.assignVeh!;
        const lineId = sel.value || null;
        const res = this.callbacks.onAssignVehicle(vehId, lineId);
        this.callbacks.onNotify(res);
        this.render();
      });
    });
  }

  dispose(): void {
    this.backdrop.remove();
  }
}
