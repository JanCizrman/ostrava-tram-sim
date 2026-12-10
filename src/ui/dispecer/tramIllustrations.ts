import type { TramModelId } from '../../core/index.ts';

export type ShopCardAssetKey = TramModelId | 'depot_lv2' | 'modern_stop';

export const SHOP_CARD_ASSETS: Record<ShopCardAssetKey, string> = {
  t3_solo: './assets/shop/t3-solo.png',
  t3_pair: './assets/shop/t3-souprava.png',
  vario_lf: './assets/shop/variolf.png',
  stadler_nova: './assets/shop/stadler-nova.png',
  depot_lv2: './assets/shop/vozovna-lv2.png',
  modern_stop: './assets/shop/zastavka-modern.png',
};

export function getShopCardImageHtml(assetKey: ShopCardAssetKey, alt: string): string {
  const src = SHOP_CARD_ASSETS[assetKey];
  return `
    <div class="dpo-shop-visual">
      <img src="${src}" alt="${alt}" loading="eager" decoding="async" />
    </div>
  `;
}

function renderSingleOstravaT3Svg(xOffset = 0, yOffset = 0, scale = 1): string {
  return `
    <g transform="translate(${xOffset}, ${yOffset}) scale(${scale})">
      <!-- Shadow -->
      <ellipse cx="105" cy="84" rx="80" ry="10" fill="rgba(2,6,23,0.55)" />
      <!-- Bogies -->
      <rect x="44" y="72" width="32" height="8" rx="3" fill="#1e293b" />
      <rect x="132" y="72" width="32" height="8" rx="3" fill="#1e293b" />
      <circle cx="52" cy="79" r="5" fill="#475569" />
      <circle cx="68" cy="79" r="5" fill="#475569" />
      <circle cx="140" cy="79" r="5" fill="#475569" />
      <circle cx="156" cy="79" r="5" fill="#475569" />
      <!-- Pantograph -->
      <path d="M78 24 L94 10 L110 24 M85 10 L103 10" stroke="#facc15" stroke-width="2.4" fill="none" stroke-linecap="round" />
      <!-- Roof & White Upper Band (Ostrava DPO Blue-White-Yellow livery) -->
      <path d="M24 38 Q26 24 44 24 L170 24 Q186 24 188 38 L188 48 L24 48 Z" fill="#f8fafc" />
      <!-- DPO Ostrava Blue Lower Body -->
      <path d="M22 48 L188 48 L188 68 Q188 74 176 74 L32 74 Q22 74 22 68 Z" fill="#0284c7" />
      <!-- DPO Ostrava Yellow Waist Stripe -->
      <rect x="22" y="47" width="166" height="4.5" fill="#facc15" />
      <!-- Windows -->
      <rect x="30" y="30" width="22" height="14" rx="2.5" fill="#0f172a" />
      <rect x="58" y="30" width="22" height="14" rx="2.5" fill="#0f172a" />
      <rect x="86" y="30" width="22" height="14" rx="2.5" fill="#0f172a" />
      <rect x="114" y="30" width="22" height="14" rx="2.5" fill="#0f172a" />
      <rect x="142" y="30" width="20" height="14" rx="2.5" fill="#0f172a" />
      <path d="M167 30 L183 32 L185 44 L167 44 Z" fill="#0f172a" />
      <!-- BUSE & Headlight -->
      <rect x="169" y="25.5" width="14" height="5" rx="1" fill="#020617" />
      <rect x="171" y="26.8" width="10" height="2.4" fill="#facc15" />
      <circle cx="183" cy="61" r="3.5" fill="#fef08a" />
      <rect x="22" y="69" width="166" height="3" fill="#0369a1" />
    </g>
  `;
}

export function getTramModelSvg(modelId: TramModelId): string {
  if (modelId === 't3_solo') {
    return `<svg viewBox="0 0 215 96" width="100%" height="96" aria-hidden="true">${renderSingleOstravaT3Svg(4, 2, 1)}</svg>`;
  }

  if (modelId === 't3_pair') {
    return `<svg viewBox="0 0 245 96" width="100%" height="96" aria-hidden="true">
      ${renderSingleOstravaT3Svg(-12, 10, 0.68)}
      <line x1="112" y1="54" x2="126" y2="54" stroke="#94a3b8" stroke-width="3" />
      ${renderSingleOstravaT3Svg(114, 10, 0.68)}
    </svg>`;
  }

  if (modelId === 'vario_lf') {
    return `<svg viewBox="0 0 220 96" width="100%" height="96" aria-hidden="true">
      <ellipse cx="110" cy="84" rx="84" ry="9" fill="rgba(2,6,23,0.55)" />
      <rect x="42" y="72" width="34" height="8" rx="3" fill="#1e293b" />
      <rect x="142" y="72" width="34" height="8" rx="3" fill="#1e293b" />
      <path d="M84 24 L100 10 L116 24 M91 10 L109 10" stroke="#facc15" stroke-width="2.4" fill="none" stroke-linecap="round" />
      <!-- VarioLF DPO Blue & White -->
      <path d="M22 32 L182 30 L196 48 L194 72 L22 72 Z" fill="#0369a1" />
      <path d="M22 46 L186 46 L192 56 L22 56 Z" fill="#f8fafc" />
      <rect x="30" y="34" width="26" height="15" rx="2" fill="#0f172a" />
      <rect x="62" y="34" width="32" height="19" rx="2" fill="#0f172a" />
      <rect x="100" y="34" width="32" height="19" rx="2" fill="#0f172a" />
      <rect x="138" y="34" width="28" height="15" rx="2" fill="#0f172a" />
      <path d="M170 33 L187 38 L193 52 L170 52 Z" fill="#0f172a" />
      <circle cx="190" cy="64" r="3.2" fill="#fef08a" />
    </svg>`;
  }

  // Stadler Tango NF2 (nOVA)
  return `<svg viewBox="0 0 230 96" width="100%" height="96" aria-hidden="true">
    <ellipse cx="115" cy="84" rx="92" ry="9" fill="rgba(2,6,23,0.55)" />
    <rect x="36" y="72" width="30" height="8" rx="3" fill="#1e293b" />
    <rect x="102" y="72" width="26" height="8" rx="3" fill="#1e293b" />
    <rect x="164" y="72" width="30" height="8" rx="3" fill="#1e293b" />
    <path d="M62 24 L76 10 L90 24 M69 10 L83 10" stroke="#facc15" stroke-width="2.4" fill="none" stroke-linecap="round" />
    <!-- Articulated turquoise DPO nOVA body -->
    <path d="M18 32 L106 30 L106 72 L18 72 Z" fill="#0d9488" />
    <rect x="106" y="32" width="12" height="40" fill="#1e293b" />
    <path d="M118 30 L196 30 L212 52 L208 72 L118 72 Z" fill="#0d9488" />
    <!-- Continuous dark glass band -->
    <rect x="24" y="34" width="78" height="22" rx="3" fill="#0f172a" />
    <path d="M122 34 L196 34 L208 54 L122 54 Z" fill="#0f172a" />
    <rect x="24" y="64" width="182" height="4" fill="#14b8a6" />
    <circle cx="205" cy="63" r="3.2" fill="#e0f2fe" />
  </svg>`;
}

export function getDepotUpgradeSvg(): string {
  return `<svg viewBox="0 0 220 96" width="100%" height="96" aria-hidden="true">
    <ellipse cx="110" cy="85" rx="90" ry="8" fill="rgba(2,6,23,0.5)" />
    <polygon points="24,42 110,22 196,42 196,76 24,76" fill="#334155" stroke="#64748b" stroke-width="1.5" />
    <polygon points="20,42 110,18 200,42 192,46 110,24 28,46" fill="#475569" />
    <rect x="40" y="48" width="28" height="28" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />
    <rect x="78" y="48" width="28" height="28" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />
    <rect x="116" y="48" width="28" height="28" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2" />
    <rect x="154" y="48" width="28" height="28" fill="#0f172a" stroke="#f59e0b" stroke-width="1.2" />
    <rect x="46" y="62" width="16" height="14" fill="#0284c7" />
    <rect x="122" y="62" width="16" height="14" fill="#0d9488" />
    <rect x="74" y="30" width="72" height="9" rx="3" fill="#1e293b" />
    <text x="110" y="36.5" text-anchor="middle" fill="#f8fafc" font-size="6.5" font-weight="800" font-family="system-ui">VOZOVNA KŘIVÁ II</text>
  </svg>`;
}

export function getModernStopSvg(): string {
  return `<svg viewBox="0 0 220 96" width="100%" height="96" aria-hidden="true">
    <ellipse cx="110" cy="84" rx="78" ry="8" fill="rgba(2,6,23,0.5)" />
    <rect x="34" y="72" width="152" height="8" rx="3" fill="#475569" />
    <!-- Glass shelter -->
    <polygon points="48,26 164,20 170,30 44,34" fill="#64748b" />
    <rect x="52" y="32" width="108" height="40" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5" />
    <rect x="52" y="32" width="4" height="40" fill="#94a3b8" />
    <rect x="104" y="30" width="4" height="42" fill="#94a3b8" />
    <rect x="156" y="28" width="4" height="44" fill="#94a3b8" />
    <!-- Bench & digital timetable display -->
    <rect x="66" y="58" width="32" height="5" rx="2" fill="#d97706" />
    <rect x="166" y="36" width="22" height="16" rx="2" fill="#0f172a" stroke="#2dd4bf" stroke-width="1.2" />
    <rect x="169" y="40" width="16" height="3" fill="#facc15" />
    <rect x="169" y="45" width="12" height="2.5" fill="#4ade80" />
  </svg>`;
}
