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
  getShopCardImageHtml,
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

function ensureShopStylesInjected(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById('dpo-shop-aaa-styles')) return;
  const style = document.createElement('style');
  style.id = 'dpo-shop-aaa-styles';
  style.textContent = `
    .dpo-shop-panel * { box-sizing: border-box; }
    .dpo-shop-nav {
      display: flex;
      gap: 6px;
      padding: 0 22px;
      background: rgba(16, 28, 40, 0.88);
      border-bottom: 1px solid rgba(140, 175, 205, 0.2);
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .dpo-shop-tab {
      position: relative;
      padding: 11px 16px;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      color: #94a3b8;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      cursor: pointer;
      transition: color 0.16s ease, border-color 0.16s ease, background 0.16s ease;
    }
    .dpo-shop-tab:hover {
      color: #e2e8f0;
      background: rgba(56, 189, 248, 0.08);
    }
    .dpo-shop-tab.is-active {
      color: #ffffff;
      border-bottom-color: #22d3ee;
      background: linear-gradient(180deg, rgba(14, 165, 233, 0.16), rgba(34, 211, 238, 0.06));
    }
    .dpo-shop-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
    @media (max-width: 980px) {
      .dpo-shop-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 640px) {
      .dpo-shop-grid { grid-template-columns: minmax(0, 1fr); }
    }
    .dpo-shop-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 13px 15px 12px;
      border-radius: 12px;
      background: linear-gradient(175deg, rgba(34, 51, 66, 0.94) 0%, rgba(25, 38, 50, 0.96) 100%);
      border: 1px solid rgba(140, 175, 205, 0.25);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 10px 24px rgba(2, 6, 23, 0.35);
      gap: 8px;
      min-width: 0;
      transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .dpo-shop-card:hover {
      transform: translateY(-2px);
      border-color: rgba(56, 189, 248, 0.5);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 14px 30px rgba(2, 6, 23, 0.5);
    }
    .dpo-shop-card.is-locked {
      border-color: rgba(245, 158, 11, 0.34);
    }
    .dpo-shop-visual {
      width: 100%;
      height: 118px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #1f2c38;
      border-radius: 9px;
      overflow: hidden;
      padding: 4px;
    }
    .dpo-shop-visual img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      mask-image: radial-gradient(ellipse 92% 88% at 50% 50%, #000 72%, transparent 100%);
      -webkit-mask-image: radial-gradient(ellipse 92% 88% at 50% 50%, #000 72%, transparent 100%);
    }
    .dpo-btn-buy {
      padding: 7px 14px;
      border-radius: 7px;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      border: 1px solid rgba(134, 239, 172, 0.45);
      background: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35);
      box-shadow: 0 3px 10px rgba(21, 128, 61, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      cursor: pointer;
      white-space: nowrap;
      transition: filter 0.14s ease, transform 0.1s ease;
    }
    .dpo-btn-buy:hover:not(:disabled) { filter: brightness(1.1); }
    .dpo-btn-buy:active:not(:disabled) { transform: translateY(1px); }
    .dpo-btn-upgrade {
      padding: 7px 14px;
      border-radius: 7px;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      border: 1px solid rgba(253, 186, 116, 0.45);
      background: linear-gradient(180deg, #f59e0b 0%, #c2410c 100%);
      color: #ffffff;
      text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35);
      box-shadow: 0 3px 10px rgba(194, 65, 12, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
      cursor: pointer;
      white-space: nowrap;
      transition: filter 0.14s ease, transform 0.1s ease;
    }
    .dpo-btn-upgrade:hover:not(:disabled) { filter: brightness(1.1); }
    .dpo-btn-buy:disabled, .dpo-btn-upgrade:disabled {
      cursor: not-allowed;
      background: linear-gradient(180deg, rgba(51, 65, 85, 0.85), rgba(30, 41, 59, 0.9));
      border-color: rgba(148, 163, 184, 0.25);
      color: #94a3b8;
      box-shadow: none;
      text-shadow: none;
    }
  `;
  document.head.appendChild(style);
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
    ensureShopStylesInjected();

    this.backdrop = document.createElement('div');
    this.backdrop.dataset.role = 'dispecer-shop-modal';
    this.backdrop.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:260',
      'display:none',
      'align-items:center',
      'justify-content:center',
      'padding:16px',
      'box-sizing:border-box',
      'background:rgba(4,10,18,0.72)',
      'backdrop-filter:blur(12px)',
      'font-family:"Inter","Segoe UI",system-ui,sans-serif',
      'color:#f8fafc',
    ].join(';');

    this.backdrop.innerHTML = `
      <div class="dpo-shop-panel" style="width:min(94vw,1220px);max-width:1220px;max-height:90vh;box-sizing:border-box;display:flex;flex-direction:column;border-radius:16px;background:linear-gradient(175deg,rgba(24,38,52,0.97),rgba(15,24,35,0.98));border:1px solid rgba(140,175,205,0.34);box-shadow:0 28px 72px rgba(0,0,0,0.75);overflow:hidden;">
        <header style="flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px 22px;background:linear-gradient(180deg,rgba(32,50,68,0.95),rgba(20,34,48,0.92));border-bottom:1px solid rgba(140,175,205,0.22);flex-wrap:wrap;">
          <div style="min-width:0;">
            <div style="font-size:1.22rem;font-weight:800;letter-spacing:0.03em;color:#f8fafc;">DPO OSTRAVA • OBCHOD &amp; VOZOVNA</div>
            <div style="font-size:0.72rem;color:#94a3b8;letter-spacing:0.06em;font-weight:700;">VOZOVÝ PARK &amp; UPGRADY</div>
          </div>
          <div style="text-align:right;min-width:0;">
            <div style="font-size:1.1rem;font-weight:800;color:#4ade80;font-variant-numeric:tabular-nums;" data-role="shop-budget">ROZPOČET: 10 000 000 Kč</div>
            <div style="font-size:0.74rem;color:#cbd5e1;" data-role="shop-depot-meta">VOZOVNA KŘIVÁ (Úroveň 1 • Kapacita: 2/5 vozů)</div>
          </div>
        </header>

        <nav class="dpo-shop-nav">
          <button type="button" class="dpo-shop-tab" data-shop-tab="trams">TRAMVAJE</button>
          <button type="button" class="dpo-shop-tab" data-shop-tab="depot">VOZOVNY &amp; BUDOVY</button>
          <button type="button" class="dpo-shop-tab" data-shop-tab="stops">ZASTÁVKY</button>
          <button type="button" class="dpo-shop-tab" data-shop-tab="lines">SPRÁVA LINEK</button>
        </nav>

        <div data-role="shop-body" style="flex:1;min-height:0;overflow-y:auto;padding:16px 22px;"></div>

        <footer style="flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 22px;background:rgba(12,20,30,0.94);border-top:1px solid rgba(140,175,205,0.2);flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;min-width:0;">
            <button type="button" data-role="shop-close" style="padding:7px 14px;border-radius:8px;border:1px solid rgba(140,175,205,0.35);background:rgba(36,52,69,0.92);color:#f8fafc;font-size:0.8rem;font-weight:700;cursor:pointer;">Zpět na mapu [Esc]</button>
            <span data-role="shop-fleet-footer" style="font-size:0.8rem;color:#cbd5e1;font-weight:600;"></span>
          </div>
          <span style="font-size:0.73rem;color:#94a3b8;">Kliknutím na zastávku/kolej na mapě lze také stavět přímo.</span>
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
      btn.classList.toggle('is-active', active);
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
        ? `KOUPIT (Vyžaduje Vozovnu úr. ${spec.requiredDepotLevel})`
        : depotFull
          ? 'Vozovna plná'
          : 'KOUPIT';

      return `
        <div class="dpo-shop-card ${locked ? 'is-locked' : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">${spec.name}</div>
            ${locked ? '<span style="font-size:0.66rem;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,0.2);border:1px solid rgba(245,158,11,0.45);color:#fde68a;font-weight:700;white-space:nowrap;">Zamčeno</span>' : ''}
          </div>
          ${getShopCardImageHtml(id, spec.name)}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">
            Kapacita: <b>${spec.capacity}</b> cestujících • Spolehlivost: <b>${spec.reliabilityPct}%</b> • Provoz: <b>${formatCzk(spec.dailyCostCzk)}/den</b>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${formatCzk(spec.priceCzk)}</div>
            <button type="button" class="dpo-btn-buy" data-buy-tram="${id}" ${disabled ? 'disabled' : ''}>${btnLabel}</button>
          </div>
        </div>
      `;
    }).join('');

    const depotUpgraded = snap.depot.level >= 2;
    const canAffordDepot = snap.budgetCzk >= DEPOT_UPGRADE_COST_CZK;
    const nextUpgradableStop = snap.stops.find((s) => s.built && !s.upgraded);

    this.bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
        <div style="font-size:0.78rem;color:#cbd5e1;">Vypravit nově zakoupený vůz na linku:</div>
        <select data-role="shop-target-line" style="padding:5px 10px;border-radius:7px;background:#162433;color:#f8fafc;border:1px solid rgba(56,189,248,0.45);font-size:0.78rem;font-weight:600;">
          ${lineOptions}
        </select>
      </div>
      <div class="dpo-shop-grid">
        ${tramCards}
        <div class="dpo-shop-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">Vozovna Křivá • Úroveň 2</div>
          </div>
          ${getShopCardImageHtml('depot_lv2', 'Vozovna Křivá Úroveň 2')}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">+5 slotů pro vozy • Odemyká Stadler • Rychlejší údržba</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${formatCzk(DEPOT_UPGRADE_COST_CZK)}</div>
            <button type="button" class="dpo-btn-upgrade" data-role="shop-upgrade-depot" ${depotUpgraded || !canAffordDepot ? 'disabled' : ''}>${depotUpgraded ? 'VYLEPŠENO (Úr. 2)' : 'VYLEPŠIT'}</button>
          </div>
        </div>
        <div class="dpo-shop-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;">Moderní zastávka s přístřeškem</div>
          </div>
          ${getShopCardImageHtml('modern_stop', 'Moderní zastávka s přístřeškem')}
          <div style="font-size:0.74rem;color:#cbd5e1;line-height:1.35;">Kapacita: +35 cestujících • Nástup +20% (${nextUpgradableStop ? `cíl: ${nextUpgradableStop.name}` : 'všechny modernizovány'})</div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid rgba(140,175,205,0.16);">
            <div style="font-size:1rem;font-weight:800;color:#facc15;font-variant-numeric:tabular-nums;">${formatCzk(STOP_UPGRADE_COST_CZK)}</div>
            <button type="button" class="dpo-btn-buy" data-role="shop-quick-stop-upgrade" ${!nextUpgradableStop || snap.budgetCzk < STOP_UPGRADE_COST_CZK ? 'disabled' : ''}>${nextUpgradableStop ? 'KOUPIT' : 'HOTOVO'}</button>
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
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:9px;">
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
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:9px;">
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
