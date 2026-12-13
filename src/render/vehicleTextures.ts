import * as THREE from 'three';
import type { TramModelId } from '../core/index.ts';

export interface TramLiveryTextureSet {
  readonly sideMap: THREE.CanvasTexture | null;
  readonly roofMap: THREE.CanvasTexture | null;
  readonly bellowsMap: THREE.CanvasTexture | null;
}

export interface AiVehicleTextureSet {
  readonly sedanSide: THREE.CanvasTexture | null;
  readonly vanSide: THREE.CanvasTexture | null;
  readonly busSide: THREE.CanvasTexture | null;
  readonly ambulanceSide: THREE.CanvasTexture | null;
  readonly policeSide: THREE.CanvasTexture | null;
  readonly wheelSide: THREE.CanvasTexture | null;
}

export interface HazardTextureSet {
  readonly coneStripe: THREE.CanvasTexture | null;
  readonly barrierHatch: THREE.CanvasTexture | null;
  readonly signSlow15: THREE.CanvasTexture | null;
  readonly signSlowEnd: THREE.CanvasTexture | null;
  readonly signTramWarning: THREE.CanvasTexture | null;
  readonly signRoadwork: THREE.CanvasTexture | null;
  readonly firstAidKit: THREE.CanvasTexture | null;
  readonly coffeeCup: THREE.CanvasTexture | null;
  readonly switchBox: THREE.CanvasTexture | null;
}

const createdTextures: THREE.CanvasTexture[] = [];

function makeCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(
  canvas: HTMLCanvasElement | null,
  anisotropy = 4,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture | null {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  createdTextures.push(tex);
  return tex;
}

function drawCzechLicensePlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  plateText: string
): void {
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1, Math.round(h * 0.08));
  ctx.strokeRect(x, y, w, h);

  // EU blue band
  const bandW = Math.max(4, Math.round(w * 0.14));
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(x + 1, y + 1, bandW, h - 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(x + 2, y + 3, Math.max(2, bandW - 3), Math.max(2, Math.round(h * 0.25)));

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${Math.max(7, Math.round(h * 0.68))}px ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText, x + bandW + (w - bandW) * 0.5, y + h * 0.54);
}

function buildTramSideTexture(modelId: TramModelId): THREE.CanvasTexture | null {
  const c = makeCanvas(512, 256);
  if (!c) return null;
  const ctx = c.getContext('2d')!;

  if (modelId === 't3_solo' || modelId === 't3_pair') {
    // Classic Ostrava Tatra T3 DPO livery (blue skirt, white upper, yellow waist stripe)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 132);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 146, 512, 110);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 132, 512, 14);

    // Classic rounded-corner rubber-gasketed windows
    for (let x = 22; x < 470; x += 68) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 28, 52, 82);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, 28, 52, 82);
      // Sliding top vent pane
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 4, 32, 44, 18);
    }

    // Folding doors with yellow/black warning bands
    for (const dx of [90, 294]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dx, 24, 58, 224);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(dx + 4, 210, 50, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(dx + 6, 36, 20, 74);
      ctx.fillRect(dx + 32, 36, 20, 74);
    }

    // Cooling louvers & fleet number + DPO logo
    ctx.fillStyle = '#1e3a8a';
    for (let gx = 175; gx < 255; gx += 8) {
      ctx.fillRect(gx, 168, 4, 48);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText('DPO', 22, 182);
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.fillStyle = '#fde047';
    ctx.fillText(modelId === 't3_pair' ? '1015' : '988', 415, 184);
    // ODIS sticker
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(24, 204, 42, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText('ODIS', 32, 216);
  } else if (modelId === 'vario_lf') {
    // Modern DPO VarioLF turquoise + white + dark window band
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 128, 512, 128);
    ctx.fillStyle = '#0099b8';
    ctx.fillRect(0, 128, 512, 24);

    // Continuous dark window mask
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(16, 26, 480, 92);
    for (let x = 28; x < 470; x += 72) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 34, 58, 76);
    }
    // Sliding doors
    for (const dx of [98, 314]) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(dx, 26, 60, 224);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(dx + 6, 224, 48, 8);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText('DPO OSTRAVA', 180, 182);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 18px ui-monospace, monospace';
    ctx.fillText('VarioLF', 410, 182);
  } else {
    // Stadler Tango NF2 "nOVA" authentic Ostrava livery
    ctx.fillStyle = '#0099b8';
    ctx.fillRect(0, 0, 512, 256);
    // Crisp white lower & shoulder panels
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 134, 512, 92);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 226, 512, 30);

    // Anthracite continuous window mask
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 22, 512, 108);
    for (let x = 18; x < 480; x += 78) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, 30, 64, 92);
    }

    // Double plug doors
    for (const dx of [104, 326]) {
      ctx.fillStyle = '#0b1322';
      ctx.fillRect(dx, 24, 62, 212);
      ctx.strokeStyle = '#0099b8';
      ctx.lineWidth = 3;
      ctx.strokeRect(dx, 24, 62, 212);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(dx + 6, 214, 50, 7);
    }

    // Panel joints & amber side reflectors
    ctx.strokeStyle = 'rgba(15,23,42,0.22)';
    ctx.lineWidth = 2;
    for (let px = 64; px < 512; px += 128) {
      ctx.beginPath();
      ctx.moveTo(px, 134);
      ctx.lineTo(px, 226);
      ctx.stroke();
    }
    for (let rx = 32; rx < 490; rx += 110) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(rx, 214, 14, 5);
    }

    // nOVA & DPO branding
    ctx.fillStyle = '#0099b8';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText('nOVA', 196, 178);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('DPO', 28, 176);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(28, 188, 36, 13);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText('ODIS', 34, 198);
  }

  return finalizeTexture(c, 4);
}

function buildTramRoofTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 256);

  // HVAC pods, resistor grilles & equipment hatches
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(36, 24, 184, 68);
  ctx.fillRect(36, 140, 184, 82);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 24, 184, 68);
  ctx.strokeRect(36, 140, 184, 82);

  // Louver vents
  ctx.fillStyle = '#334155';
  for (let y = 34; y < 84; y += 9) {
    ctx.fillRect(52, y, 152, 4);
  }
  for (let y = 152; y < 214; y += 9) {
    ctx.fillRect(52, y, 152, 4);
  }
  return finalizeTexture(c, 4);
}

function buildBellowsTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(256, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181c24';
  ctx.fillRect(0, 0, 256, 128);

  // Accordion fold ribs
  for (let x = 0; x < 256; x += 16) {
    const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, '#0b0e14');
    grad.addColorStop(0.45, '#333b48');
    grad.addColorStop(0.55, '#3b4454');
    grad.addColorStop(1, '#0b0e14');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 16, 128);
  }
  return finalizeTexture(c, 4, 2, 1);
}

function buildSedanSideTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(256, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  // Neutral bright metallic body so instanceColor tints cleanly
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 256, 128);

  // Lower rocker trim & bumper crease
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 112, 256, 16);
  ctx.strokeStyle = 'rgba(15,23,42,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 24, 72, 86);
  ctx.strokeRect(126, 24, 72, 86);

  // Door handles & side indicators
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(102, 54, 14, 5);
  ctx.fillRect(174, 54, 14, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(28, 56, 10, 5);

  // Czech plate strip on bumper preview
  drawCzechLicensePlate(ctx, 198, 92, 50, 14, '8T4 1234');
  return finalizeTexture(c, 4);
}

function buildVanSideTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(256, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 128);

  // Pressed panel ribs & sliding cargo door seam
  ctx.strokeStyle = 'rgba(30,41,59,0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 22, 138, 86);
  ctx.strokeRect(160, 22, 72, 86);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(168, 28, 48, 36); // front cab window
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 110, 256, 18);
  drawCzechLicensePlate(ctx, 196, 92, 50, 14, '8T9 4521');
  return finalizeTexture(c, 4);
}

function buildBusSideTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(512, 256);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 136);
  ctx.fillStyle = '#0099b8';
  ctx.fillRect(0, 136, 512, 120);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 126, 512, 10);

  // Continuous bus window band + doors
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(16, 24, 480, 96);
  for (const dx of [72, 232, 392]) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(dx, 26, 54, 224);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillText('DPO', 142, 196);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('OSTRAVA', 300, 194);
  return finalizeTexture(c, 4);
}

function buildAmbulanceTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(512, 256);
  if (!c) return null;
  const ctx = c.getContext('2d')!;

  // ZZS Ostrava high-vis yellow body
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 512, 256);

  // Red-yellow Battenburg reflective checkerboard belt
  const cell = 32;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 16; col++) {
      const isRed = (row + col) % 2 === 0;
      ctx.fillStyle = isRed ? '#dc2626' : '#fde047';
      ctx.fillRect(col * cell, 152 + row * 28, cell, 28);
    }
  }

  // Dark cab window + green/blue medical stripe
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(360, 26, 122, 74);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 132, 512, 14);

  // Text & Star of Life
  ctx.fillStyle = '#dc2626';
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('ZÁCHRANNÁ SLUŽBA', 24, 62);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText('155', 24, 114);

  // Blue Star of Life badge
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(308, 72, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(303, 52, 10, 40);
  ctx.fillRect(288, 67, 40, 10);

  return finalizeTexture(c, 4);
}

function buildPoliceTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(512, 256);
  if (!c) return null;
  const ctx = c.getContext('2d')!;

  // Silver metallic Czech Police body
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 512, 256);

  // Windows
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(92, 26, 310, 74);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.strokeRect(92, 26, 310, 74);

  // Blue & fluorescent yellow reflective side stripes
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 116, 512, 20);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 136, 512, 42);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 178, 512, 14);

  // POLICIE + 158
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText('POLICIE', 140, 168);
  ctx.fillStyle = '#fde047';
  ctx.font = '900 32px ui-monospace, monospace';
  ctx.fillText('158', 355, 168);

  drawCzechLicensePlate(ctx, 24, 214, 92, 24, '8T0 0158');
  return finalizeTexture(c, 4);
}

function buildWheelSideTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(64, 64, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(64 + Math.cos(a) * 18, 64 + Math.sin(a) * 18, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, 4);
}

function buildConeStripeTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 30, 128, 22);
  ctx.fillRect(0, 74, 128, 22);
  return finalizeTexture(c, 4);
}

function buildBarrierHatchTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(256, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#dc2626';
  for (let x = -128; x < 384; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x - 40, 128);
    ctx.lineTo(x - 64, 128);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 124);
  return finalizeTexture(c, 4);
}

function buildSignSlow15Texture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('15', 64, 68);
  return finalizeTexture(c, 4);
}

function buildSignSlowEndTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(256, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);
  // Black diagonal end-of-restriction bars
  ctx.strokeStyle = 'rgba(15,23,42,0.22)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(28, 114);
  ctx.lineTo(228, 14);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KONEC', 128, 44);
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('POMALÉ JÍZDY', 128, 86);
  return finalizeTexture(c, 4);
}

function buildSignTramWarningTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(116, 110);
  ctx.lineTo(12, 110);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(52, 58, 24, 34);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(56, 63, 16, 14);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(58, 46, 12, 12);
  return finalizeTexture(c, 4);
}

function buildSignRoadworkTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(116, 110);
  ctx.lineTo(12, 110);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(42, 86, 44, 14);
  ctx.beginPath();
  ctx.arc(62, 58, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(56, 66, 12, 22);
  return finalizeTexture(c, 4);
}

function buildFirstAidKitTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(52, 24, 24, 80);
  ctx.fillRect(24, 52, 80, 24);
  return finalizeTexture(c, 4);
}

function buildCoffeeCupTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 38, 128, 48);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KÁVA', 64, 69);
  return finalizeTexture(c, 4);
}

function buildSwitchBoxTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(16, 16, 96, 96);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VÝH.', 64, 74);
  return finalizeTexture(c, 4);
}

const tramCache = new Map<TramModelId, TramLiveryTextureSet>();
let sharedBellows: THREE.CanvasTexture | null | undefined;
let sharedRoof: THREE.CanvasTexture | null | undefined;
let sharedAiSet: AiVehicleTextureSet | null = null;
let sharedHazardSet: HazardTextureSet | null = null;

export function getTramLiveryTextures(modelId: TramModelId): TramLiveryTextureSet {
  let entry = tramCache.get(modelId);
  if (!entry) {
    if (sharedRoof === undefined) sharedRoof = buildTramRoofTexture();
    if (sharedBellows === undefined) sharedBellows = buildBellowsTexture();
    entry = {
      sideMap: buildTramSideTexture(modelId),
      roofMap: sharedRoof,
      bellowsMap: sharedBellows,
    };
    tramCache.set(modelId, entry);
  }
  return entry;
}

export function getAiVehicleTextures(): AiVehicleTextureSet {
  if (!sharedAiSet) {
    sharedAiSet = {
      sedanSide: buildSedanSideTexture(),
      vanSide: buildVanSideTexture(),
      busSide: buildBusSideTexture(),
      ambulanceSide: buildAmbulanceTexture(),
      policeSide: buildPoliceTexture(),
      wheelSide: buildWheelSideTexture(),
    };
  }
  return sharedAiSet;
}

export function getHazardTextures(): HazardTextureSet {
  if (!sharedHazardSet) {
    sharedHazardSet = {
      coneStripe: buildConeStripeTexture(),
      barrierHatch: buildBarrierHatchTexture(),
      signSlow15: buildSignSlow15Texture(),
      signSlowEnd: buildSignSlowEndTexture(),
      signTramWarning: buildSignTramWarningTexture(),
      signRoadwork: buildSignRoadworkTexture(),
      firstAidKit: buildFirstAidKitTexture(),
      coffeeCup: buildCoffeeCupTexture(),
      switchBox: buildSwitchBoxTexture(),
    };
  }
  return sharedHazardSet;
}

export function disposeVehicleTextures(): void {
  for (const t of createdTextures) {
    t.dispose();
  }
  createdTextures.length = 0;
  tramCache.clear();
  sharedBellows = undefined;
  sharedRoof = undefined;
  sharedAiSet = null;
  sharedHazardSet = null;
}
