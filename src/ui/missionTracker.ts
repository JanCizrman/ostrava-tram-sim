import type { TrackerViewData } from '../render/gameplaySession.ts';

export class MissionTracker {
  private readonly root: HTMLDivElement;
  private readonly titleEl: HTMLDivElement;
  private readonly listEl: HTMLDivElement;
  private lastSignature = '';

  constructor(oisCardElement: HTMLElement) {
    this.root = document.createElement('div');
    this.root.setAttribute('data-role', 'mission-tracker');
    this.root.style.cssText = [
      'display:none',
      'margin-top:6px',
      'padding-top:6px',
      'border-top:1px solid rgba(148,163,184,0.22)',
      'font-size:0.71rem',
      'line-height:1.35',
    ].join(';');

    this.root.innerHTML = `
      <div data-role="mt-title" style="font-weight:800;color:#fde047;margin-bottom:4px;"></div>
      <div data-role="mt-list" style="display:flex;flex-direction:column;gap:2px;"></div>
    `;

    this.titleEl = this.root.querySelector('[data-role="mt-title"]')!;
    this.listEl = this.root.querySelector('[data-role="mt-list"]')!;
    oisCardElement.appendChild(this.root);
  }

  setData(view: TrackerViewData | null): void {
    if (!view) {
      if (this.lastSignature !== 'none') {
        this.lastSignature = 'none';
        this.root.style.display = 'none';
      }
      return;
    }

    const sig = `${view.title}|${view.items.map((i) => `${i.done ? 1 : 0}${i.failed ? 1 : 0}:${i.label}`).join('|')}`;
    if (sig === this.lastSignature) return;
    this.lastSignature = sig;

    this.root.style.display = 'block';
    this.titleEl.textContent = view.title;
    this.listEl.innerHTML = view.items
      .map((item) => {
        const icon = item.failed ? '✗' : item.done ? '✓' : '○';
        const color = item.failed ? '#fca5a5' : item.done ? '#86efac' : '#cbd5e1';
        return `<div style="color:${color};">${icon} ${item.label}</div>`;
      })
      .join('');
  }

  dispose(): void {
    this.root.remove();
  }
}
