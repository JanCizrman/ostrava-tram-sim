import type { CameraMode } from './cameraController.ts';

export interface HudSnapshot {
  readonly speedKmh: number;
  readonly stopName: string;
  readonly stopDistanceMeters: number | null;
  readonly cameraMode: CameraMode;
  readonly throttle: number;
  readonly emergencyBrake: boolean;
  readonly loadedChunks: number;
}

export class TramHud {
  private readonly root: HTMLDivElement;
  private readonly speedEl: HTMLElement;
  private readonly stopEl: HTMLElement;
  private readonly cameraEl: HTMLElement;
  private readonly throttleFillEl: HTMLElement;
  private readonly camBtn: HTMLButtonElement;

  constructor(container: HTMLElement, onToggleCamera: () => void) {
    this.root = document.createElement('div');
    this.root.style.cssText =
      'position:fixed;inset:0;pointer-events:none;font-family:system-ui,-apple-system,sans-serif;z-index:10;color:#f8fafc;';

    this.root.innerHTML = `
      <div style="position:absolute;top:16px;left:16px;min-width:255px;padding:14px 16px;border-radius:12px;background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);border:1px solid rgba(56,189,248,0.28);box-shadow:0 8px 24px rgba(0,0,0,0.35);">
        <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
          <span style="font-size:0.75rem;letter-spacing:0.06em;text-transform:uppercase;color:#38bdf8;font-weight:600;">DPO Ostrava • nOVA NF2</span>
          <span data-role="camera" style="font-size:0.75rem;color:#cbd5e1;">Volná kamera</span>
        </div>
        <div style="margin:6px 0 8px;display:flex;align-items:baseline;gap:6px;">
          <span data-role="speed" style="font-size:2.1rem;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;">0</span>
          <span style="font-size:0.95rem;color:#94a3b8;">km/h</span>
        </div>
        <div style="height:4px;border-radius:99px;background:rgba(148,163,184,0.24);overflow:hidden;margin-bottom:10px;">
          <div data-role="bar" style="height:100%;width:0%;background:#00b4d8;transition:width 60ms linear;"></div>
        </div>
        <div data-role="stop" style="font-size:0.86rem;color:#e2e8f0;">
          Nejbližší zastávka: —
        </div>
      </div>

      <div style="position:absolute;bottom:16px;left:16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:9px 13px;border-radius:10px;background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);border:1px solid rgba(148,163,184,0.2);font-size:0.78rem;color:#cbd5e1;">
        <span><b>W / ↑</b> zrychlení</span>
        <span><b>S / ↓</b> brzda / couvání</span>
        <span><b>Mezerník</b> nouzová brzda</span>
        <span><b>C</b> kamera</span>
        <span><b>Myš</b> rozhlédnutí / zoom</span>
        <button type="button" data-role="cam-btn" style="pointer-events:auto;cursor:pointer;padding:4px 10px;border-radius:6px;border:1px solid rgba(56,189,248,0.45);background:rgba(0,153,184,0.25);color:#e0f2fe;font-size:0.76rem;font-weight:600;">
          Přepnout kameru (C)
        </button>
      </div>
    `;

    container.appendChild(this.root);
    this.speedEl = this.root.querySelector('[data-role="speed"]')!;
    this.stopEl = this.root.querySelector('[data-role="stop"]')!;
    this.cameraEl = this.root.querySelector('[data-role="camera"]')!;
    this.throttleFillEl = this.root.querySelector('[data-role="bar"]')!;
    this.camBtn = this.root.querySelector('[data-role="cam-btn"]')!;
    this.camBtn.addEventListener('click', onToggleCamera);
  }

  update(snapshot: HudSnapshot): void {
    this.speedEl.textContent = String(Math.round(snapshot.speedKmh));
    this.cameraEl.textContent =
      snapshot.cameraMode === 'cab' ? 'Kabina řidiče' : 'Volná kamera';

    if (snapshot.stopDistanceMeters !== null) {
      this.stopEl.textContent = `Nejbližší zastávka: ${snapshot.stopName} (${snapshot.stopDistanceMeters} m)`;
    } else {
      this.stopEl.textContent = `Nejbližší zastávka: ${snapshot.stopName}`;
    }

    const barPct = Math.min(100, Math.round(Math.abs(snapshot.throttle) * 100));
    this.throttleFillEl.style.width = `${barPct}%`;
    this.throttleFillEl.style.background = snapshot.emergencyBrake
      ? '#ef4444'
      : snapshot.throttle < 0
        ? '#f59e0b'
        : '#00b4d8';
  }

  dispose(): void {
    this.root.remove();
  }
}
