import * as THREE from 'three';

export interface PbrTextureSet {
  readonly map: THREE.CanvasTexture | null;
  readonly roughnessMap: THREE.CanvasTexture | null;
  readonly normalMap: THREE.CanvasTexture | null;
  readonly emissiveMap?: THREE.CanvasTexture | null;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function wrapTexture(
  canvas: HTMLCanvasElement | null,
  repeatX: number,
  repeatY: number,
  srgb: boolean,
  anisotropy: number
): THREE.CanvasTexture | null {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a tangent-space normal map from a grayscale height canvas using a Sobel filter.
 */
function buildNormalCanvasFromHeight(
  heightCanvas: HTMLCanvasElement,
  strength = 2.2
): HTMLCanvasElement | null {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const outCanvas = makeCanvas(w);
  const dstCtx = outCanvas?.getContext('2d');
  if (!srcCtx || !outCanvas || !dstCtx) return null;

  const src = srcCtx.getImageData(0, 0, w, h).data;
  const dst = dstCtx.createImageData(w, h);
  const d = dst.data;

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  dstCtx.putImageData(dst, 0, 0);
  return outCanvas;
}

function buildRoughnessCanvasFromHeight(
  heightCanvas: HTMLCanvasElement,
  baseRoughness01: number,
  variance01: number
): HTMLCanvasElement | null {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const outCanvas = makeCanvas(w);
  const dstCtx = outCanvas?.getContext('2d');
  if (!srcCtx || !outCanvas || !dstCtx) return null;

  const src = srcCtx.getImageData(0, 0, w, h).data;
  const dst = dstCtx.createImageData(w, h);
  const d = dst.data;

  for (let i = 0; i < src.length; i += 4) {
    const h01 = src[i] / 255;
    const r = Math.max(0.05, Math.min(1.0, baseRoughness01 + (0.5 - h01) * variance01));
    const v = Math.round(r * 255);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  dstCtx.putImageData(dst, 0, 0);
  return outCanvas;
}

function drawWrappedCircle(
  ctx: CanvasRenderingContext2D,
  size: number,
  x: number,
  y: number,
  r: number
): void {
  for (let ox = -size; ox <= size; ox += size) {
    if (x + ox + r < 0 || x + ox - r > size) continue;
    for (let oy = -size; oy <= size; oy += size) {
      if (y + oy + r < 0 || y + oy - r > size) continue;
      ctx.beginPath();
      ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function generateAsphaltSet(aniso: number): PbrTextureSet {
  const size = 512;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(101);

  actx.fillStyle = '#383e47';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  // Smooth, subtle tire wear tracks along U (periodic at edges: 0 and 1 match)
  const grad = actx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, 'rgba(24,28,34,0.16)');
  grad.addColorStop(0.25, 'rgba(18,22,28,0.28)');
  grad.addColorStop(0.5, 'rgba(46,52,62,0.10)');
  grad.addColorStop(0.75, 'rgba(18,22,28,0.28)');
  grad.addColorStop(1, 'rgba(24,28,34,0.16)');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, size, size);

  // Soft seamless bitumen patches (wrapped across tile borders)
  for (let i = 0; i < 60; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 16 + rand() * 28;
    const dark = rand() < 0.5;
    actx.fillStyle = dark ? 'rgba(22,25,30,0.08)' : 'rgba(72,79,89,0.07)';
    drawWrappedCircle(actx, size, x, y, r);
  }

  // Fine mineral aggregate grit (no jagged black cracks)
  for (let i = 0; i < 16000; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const s = rand() < 0.78 ? 1 : 2;
    const tone = 48 + Math.floor(rand() * 34);
    actx.fillStyle = `rgb(${tone},${tone + 2},${tone + 5})`;
    actx.fillRect(x, y, s, s);
    const hv = 112 + Math.floor(rand() * 36);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x, y, s, s);
  }

  const normal = buildNormalCanvasFromHeight(height, 1.55);
  const rough = buildRoughnessCanvasFromHeight(height, 0.84, 0.18);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
  };
}

function generateBallastSet(aniso: number): PbrTextureSet {
  const size = 512;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(202);

  actx.fillStyle = '#534d45';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#707070';
  hctx.fillRect(0, 0, size, size);

  // Crushed granite gravel stones
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 2.2 + rand() * 3.8;
    const ry = 1.8 + rand() * 3.2;
    const lum = 68 + Math.floor(rand() * 52);
    const warm = Math.floor(rand() * 10);
    actx.fillStyle = `rgb(${lum + warm},${lum + Math.floor(warm * 0.5)},${lum - 4})`;
    actx.beginPath();
    actx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    actx.fill();

    const hv = 95 + Math.floor(rand() * 120);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.beginPath();
    hctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    hctx.fill();
  }

  const normal = buildNormalCanvasFromHeight(height, 1.35);
  const rough = buildRoughnessCanvasFromHeight(height, 0.94, 0.14);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
  };
}

function generateRailSet(aniso: number): PbrTextureSet {
  const size = 256;
  const albedo = makeCanvas(size);
  const rough = makeCanvas(size);
  if (!albedo || !rough) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const rctx = rough.getContext('2d')!;
  const rand = mulberry32(303);

  // Polished steel rail head in center, oxidized dark flange on edges
  const grad = actx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, '#4a3d35');
  grad.addColorStop(0.22, '#64748b');
  grad.addColorStop(0.35, '#e2e8f0');
  grad.addColorStop(0.65, '#f1f5f9');
  grad.addColorStop(0.78, '#64748b');
  grad.addColorStop(1, '#4a3d35');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, size, size);

  const rGrad = rctx.createLinearGradient(0, 0, size, 0);
  rGrad.addColorStop(0, '#d8d8d8');
  rGrad.addColorStop(0.28, '#454545');
  rGrad.addColorStop(0.5, '#282828');
  rGrad.addColorStop(0.72, '#454545');
  rGrad.addColorStop(1, '#d8d8d8');
  rctx.fillStyle = rGrad;
  rctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    const x = size * (0.3 + rand() * 0.4);
    const y = rand() * size;
    actx.fillStyle = 'rgba(255,255,255,0.14)';
    actx.fillRect(x, y, 1, 18);
  }

  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: null,
  };
}

function generateGrassSet(aniso: number, snow: boolean): PbrTextureSet {
  const size = 512;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(snow ? 405 : 404);

  actx.fillStyle = snow ? '#dbe6f2' : '#4b5f3d';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#7e7e7e';
  hctx.fillRect(0, 0, size, size);

  // Multi-octave periodic meadow / snow drift blotches (wrapped across borders for zero seams)
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 18 + rand() * 44;
    if (snow) {
      const shade = 214 + Math.floor(rand() * 34);
      actx.fillStyle = `rgba(${shade},${shade + 5},${Math.min(255, shade + 12)},0.18)`;
    } else {
      const g = 74 + Math.floor(rand() * 38);
      const warmShift = Math.floor((rand() - 0.4) * 14);
      actx.fillStyle = `rgba(${g - 16 + warmShift},${g},${g - 24},0.08)`;
    }
    drawWrappedCircle(actx, size, x, y, rad);
  }

  // Fine blades / snow grain wrapped safely
  for (let i = 0; i < 8500; i++) {
    const x = rand() * (size - 4) + 2;
    const y = rand() * (size - 6) + 3;
    if (snow) {
      const v = 225 + Math.floor(rand() * 30);
      actx.fillStyle = `rgba(${v},${v + 2},255,0.4)`;
      actx.fillRect(x, y, 2, 2);
    } else {
      const g = 76 + Math.floor(rand() * 46);
      actx.fillStyle = `rgb(${g - 16},${g},${g - 26})`;
      actx.fillRect(x, y, 1.5, 3.5);
    }
    const hv = 104 + Math.floor(rand() * 54);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x, y, 2, 3);
  }

  const normal = buildNormalCanvasFromHeight(height, snow ? 0.65 : 0.55);
  const rough = buildRoughnessCanvasFromHeight(height, snow ? 0.74 : 0.93, 0.14);
  const rep = 200;
  return {
    map: wrapTexture(albedo, rep, rep, true, aniso),
    roughnessMap: wrapTexture(rough, rep, rep, false, aniso),
    normalMap: wrapTexture(normal, rep, rep, false, aniso),
  };
}

function generateTileSet(
  aniso: number,
  seed: number,
  baseHex: string,
  groutHex: string,
  cols: number,
  rows: number,
  roughBase: number
): PbrTextureSet {
  const size = 512;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(seed);

  actx.fillStyle = baseHex;
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#b4b4b4';
  hctx.fillRect(0, 0, size, size);

  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    const offsetX = r % 2 === 1 ? cw * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const shade = Math.floor((rand() - 0.5) * 18);
      actx.fillStyle = shade >= 0 ? `rgba(255,255,255,${shade / 255})` : `rgba(0,0,0,${-shade / 255})`;
      actx.fillRect(c * cw + offsetX + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }

  // Grout lines
  actx.strokeStyle = groutHex;
  actx.lineWidth = 2.5;
  hctx.strokeStyle = '#404040';
  hctx.lineWidth = 3;
  for (let r = 0; r <= rows; r++) {
    const y = r * ch;
    actx.beginPath();
    actx.moveTo(0, y);
    actx.lineTo(size, y);
    actx.stroke();
    hctx.beginPath();
    hctx.moveTo(0, y);
    hctx.lineTo(size, y);
    hctx.stroke();

    if (r < rows) {
      const offsetX = r % 2 === 1 ? cw * 0.5 : 0;
      for (let c = 0; c <= cols; c++) {
        const x = (c * cw + offsetX) % size;
        actx.beginPath();
        actx.moveTo(x, y);
        actx.lineTo(x, y + ch);
        actx.stroke();
        hctx.beginPath();
        hctx.moveTo(x, y);
        hctx.lineTo(x, y + ch);
        hctx.stroke();
      }
    }
  }

  for (let i = 0; i < 4000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    actx.fillStyle = v;
    actx.fillRect(x, y, 2, 2);
  }

  const normal = buildNormalCanvasFromHeight(height, 2.2);
  const rough = buildRoughnessCanvasFromHeight(height, roughBase, 0.16);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
  };
}

function generatePlatformYellowSet(aniso: number): PbrTextureSet {
  const size = 256;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  actx.fillStyle = '#facc15';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#707070';
  hctx.fillRect(0, 0, size, size);

  // Tactile raised bumps
  for (let y = 16; y < size; y += 32) {
    for (let x = 16; x < size; x += 32) {
      actx.fillStyle = '#eab308';
      actx.beginPath();
      actx.arc(x, y, 7, 0, Math.PI * 2);
      actx.fill();
      hctx.fillStyle = '#ffffff';
      hctx.beginPath();
      hctx.arc(x, y, 7, 0, Math.PI * 2);
      hctx.fill();
    }
  }

  const normal = buildNormalCanvasFromHeight(height, 2.6);
  const rough = buildRoughnessCanvasFromHeight(height, 0.68, 0.18);
  return {
    map: wrapTexture(albedo, 1, 8, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 8, false, aniso),
    normalMap: wrapTexture(normal, 1, 8, false, aniso),
  };
}

function generateStyledFacadeSet(
  aniso: number,
  style: 'historic' | 'panelak' | 'modern' | 'industrial'
): PbrTextureSet {
  const size = 512;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  const emissive = makeCanvas(size);
  if (!albedo || !height || !emissive) {
    return { map: null, roughnessMap: null, normalMap: null, emissiveMap: null };
  }

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const ectx = emissive.getContext('2d')!;
  const seed = style === 'historic' ? 707 : style === 'panelak' ? 717 : style === 'modern' ? 727 : 737;
  const rand = mulberry32(seed);

  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, size, size);

  if (style === 'modern') {
    // Sleek glass curtain wall with anodized aluminum mullions
    actx.fillStyle = '#334155';
    actx.fillRect(0, 0, size, size);
    hctx.fillStyle = '#909090';
    hctx.fillRect(0, 0, size, size);

    const cols = 4;
    const rows = 4;
    const cw = size / cols;
    const ch = size / rows;
    for (let r = 0; r < rows; r++) {
      // Spandrel aluminum floor band
      actx.fillStyle = '#64748b';
      actx.fillRect(0, r * ch, size, 26);
      hctx.fillStyle = '#d4d4d4';
      hctx.fillRect(0, r * ch, size, 26);
      for (let c = 0; c < cols; c++) {
        const wx = c * cw + 6;
        const wy = r * ch + 28;
        const ww = cw - 12;
        const wh = ch - 32;
        const grad = actx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        grad.addColorStop(0, '#1e3a5f');
        grad.addColorStop(0.5, '#0f2942');
        grad.addColorStop(1, '#1e293b');
        actx.fillStyle = grad;
        actx.fillRect(wx, wy, ww, wh);
        hctx.fillStyle = '#505050';
        hctx.fillRect(wx, wy, ww, wh);

        if (rand() < 0.5) {
          ectx.fillStyle = rand() < 0.45 ? '#bae6fd' : '#fde68a';
          ectx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
        }
      }
    }
    const normal = buildNormalCanvasFromHeight(height, 1.8);
    const rough = buildRoughnessCanvasFromHeight(height, 0.24, 0.16);
    return {
      map: wrapTexture(albedo, 1, 1, true, aniso),
      roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
      normalMap: wrapTexture(normal, 1, 1, false, aniso),
      emissiveMap: wrapTexture(emissive, 1, 1, true, aniso),
    };
  }

  if (style === 'industrial') {
    // Ostrava brick / steel-clad industrial hall with high clerestory windows
    actx.fillStyle = '#b4533c';
    actx.fillRect(0, 0, size, size);
    hctx.fillStyle = '#b4b4b4';
    hctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 16) {
      actx.fillStyle = 'rgba(20,14,12,0.12)';
      actx.fillRect(0, y, size, 2);
      hctx.fillStyle = '#888888';
      hctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 128) {
      actx.fillStyle = 'rgba(15,23,42,0.22)';
      actx.fillRect(x, 0, 5, size);
      hctx.fillStyle = '#dadada';
      hctx.fillRect(x, 0, 5, size);
    }

    // High factory clerestory window bands (upper two rows)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const wx = c * 128 + 16;
        const wy = r * 128 + 26;
        const ww = 96;
        const wh = 72;
        actx.fillStyle = '#334155';
        actx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        actx.fillStyle = '#1e293b';
        actx.fillRect(wx, wy, ww, wh);
        hctx.fillStyle = '#555555';
        hctx.fillRect(wx, wy, ww, wh);
        if (rand() < 0.4) {
          ectx.fillStyle = '#fef08a';
          ectx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
        }
      }
    }
    const normal = buildNormalCanvasFromHeight(height, 2.2);
    const rough = buildRoughnessCanvasFromHeight(height, 0.86, 0.16);
    return {
      map: wrapTexture(albedo, 1, 1, true, aniso),
      roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
      normalMap: wrapTexture(normal, 1, 1, false, aniso),
      emissiveMap: wrapTexture(emissive, 1, 1, true, aniso),
    };
  }

  // 'historic' or 'panelak'
  const isPanelak = style === 'panelak';
  actx.fillStyle = isPanelak ? '#d6d8dc' : '#e2d7c5';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#c8c8c8';
  hctx.fillRect(0, 0, size, size);

  // Panel joints or historic cornice courses
  const rows = isPanelak ? 16 : 32;
  for (let r = 0; r < rows; r++) {
    const y = (r / rows) * size;
    actx.fillStyle = r % 4 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.04)';
    actx.fillRect(0, y, size, isPanelak ? 3 : 2);
    hctx.fillStyle = r % 4 === 0 ? '#787878' : '#b2b2b2';
    hctx.fillRect(0, y, size, 2);
  }
  if (isPanelak) {
    for (let c = 0; c < 4; c++) {
      const x = (c / 4) * size;
      actx.fillStyle = 'rgba(0,0,0,0.12)';
      actx.fillRect(x, 0, 3, size);
      hctx.fillStyle = '#888888';
      hctx.fillRect(x, 0, 3, size);
    }
  }

  const winCols = 4;
  const winRows = 4;
  const cellW = size / winCols;
  const cellH = size / winRows;

  for (let wr = 0; wr < winRows; wr++) {
    for (let wc = 0; wc < winCols; wc++) {
      const wx = wc * cellW + 24;
      const wy = wr * cellH + 22;
      const ww = cellW - 48;
      const wh = cellH - 48;

      if (isPanelak && wc % 2 === 1) {
        // Recessed Ostrava panelák loggia / balcony balustrade
        actx.fillStyle = '#94a3b8';
        actx.fillRect(wx - 8, wy + wh * 0.56, ww + 16, wh * 0.44 + 8);
        hctx.fillStyle = '#e5e5e5';
        hctx.fillRect(wx - 8, wy + wh * 0.56, ww + 16, wh * 0.44 + 8);
      }

      actx.fillStyle = isPanelak ? '#64748b' : '#f1ebe0';
      actx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
      hctx.fillStyle = '#555555';
      hctx.fillRect(wx, wy, ww, wh);

      const glassGrad = actx.createLinearGradient(wx, wy, wx, wy + wh);
      glassGrad.addColorStop(0, '#1e293b');
      glassGrad.addColorStop(0.55, '#334155');
      glassGrad.addColorStop(1, '#0f172a');
      actx.fillStyle = glassGrad;
      actx.fillRect(wx, wy, ww, wh);

      actx.fillStyle = '#94a3b8';
      actx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
      actx.fillRect(wx, wy + wh * 0.42, ww, 3);

      actx.fillStyle = '#cbd5e1';
      actx.fillRect(wx - 6, wy + wh + 2, ww + 12, 7);
      hctx.fillStyle = '#f2f2f2';
      hctx.fillRect(wx - 6, wy + wh + 2, ww + 12, 7);

      if (rand() < 0.45) {
        const warm = rand() < 0.8;
        ectx.fillStyle = warm ? '#ffd88a' : '#bae6fd';
        ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        ectx.fillStyle = 'rgba(20,16,12,0.55)';
        ectx.fillRect(wx + ww * 0.5 - 2, wy + 2, 4, wh - 4);
        ectx.fillRect(wx + 2, wy + wh * 0.42, ww - 4, 3);
      }
    }
  }

  const normal = buildNormalCanvasFromHeight(height, 2.3);
  const rough = buildRoughnessCanvasFromHeight(height, 0.82, 0.22);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
    emissiveMap: wrapTexture(emissive, 1, 1, true, aniso),
  };
}

function generateDpoTotemSignTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0099b8';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(42, 22, 44, 48);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(48, 28, 32, 20);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(22, 82, 84, 28);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DPO', 64, 103);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function generateDpoTimetableTexture(): THREE.CanvasTexture | null {
  const c = makeCanvas(128);
  if (!c) return null;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 122, 122);
  ctx.fillStyle = '#0099b8';
  ctx.fillRect(10, 10, 108, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JÍZDNÍ ŘÁD', 64, 24);
  ctx.fillStyle = '#1e293b';
  for (let y = 38; y < 116; y += 10) {
    ctx.fillRect(14, y, 100, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function generateRoofSet(aniso: number, snow: boolean): PbrTextureSet {
  const size = 256;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(snow ? 809 : 808);

  // Neutral mid-light base for non-snow so vertexColors (terracotta, slate, gravel) render accurately
  actx.fillStyle = snow ? '#e2e8f0' : '#bfc4cc';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#909090';
  hctx.fillRect(0, 0, size, size);

  if (!snow) {
    // Subtle roof tile courses & standing seams
    for (let y = 0; y < size; y += 16) {
      actx.fillStyle = 'rgba(0,0,0,0.11)';
      actx.fillRect(0, y, size, 2);
      hctx.fillStyle = '#606060';
      hctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 32) {
      actx.fillStyle = 'rgba(0,0,0,0.08)';
      actx.fillRect(x, 0, 2, size);
      hctx.fillStyle = '#707070';
      hctx.fillRect(x, 0, 2, size);
    }
  }

  for (let i = 0; i < 2800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const tone = snow ? 215 + Math.floor(rand() * 38) : 165 + Math.floor(rand() * 52);
    actx.fillStyle = `rgb(${tone},${tone},${snow ? tone + 6 : tone})`;
    actx.fillRect(x, y, 3, 3);
    const hv = 105 + Math.floor(rand() * 65);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x, y, 3, 3);
  }

  const normal = buildNormalCanvasFromHeight(height, 1.6);
  const rough = buildRoughnessCanvasFromHeight(height, snow ? 0.72 : 0.85, 0.16);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
  };
}

function generateTreeFoliageSet(aniso: number): PbrTextureSet {
  const size = 256;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(944);

  // Neutral sage-white base so material color + per-instance HSL tint + winter snow multiply cleanly
  actx.fillStyle = '#9aa88c';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#707070';
  hctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 5 + rand() * 8;
    const ry = 3 + rand() * 5;
    const ang = rand() * Math.PI * 2;
    const bright = 148 + Math.floor(rand() * 92);
    const gBoost = Math.min(255, bright + 14);
    const bDrop = Math.max(80, bright - 16);

    actx.save();
    actx.translate(x, y);
    actx.rotate(ang);
    actx.fillStyle = `rgb(${bright},${gBoost},${bDrop})`;
    actx.beginPath();
    actx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    actx.fill();
    actx.restore();

    const hv = 100 + Math.floor(rand() * 140);
    hctx.save();
    hctx.translate(x, y);
    hctx.rotate(ang);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.beginPath();
    hctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    hctx.fill();
    hctx.restore();
  }

  const normal = buildNormalCanvasFromHeight(height, 2.4);
  const rough = buildRoughnessCanvasFromHeight(height, 0.84, 0.14);
  return {
    map: wrapTexture(albedo, 2, 2, true, aniso),
    roughnessMap: wrapTexture(rough, 2, 2, false, aniso),
    normalMap: wrapTexture(normal, 2, 2, false, aniso),
  };
}

function generateTreeBarkSet(aniso: number): PbrTextureSet {
  const size = 128;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(955);

  actx.fillStyle = '#a89a8e';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#888888';
  hctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const w = 1.5 + rand() * 3.5;
    const dark = rand() < 0.55;
    actx.fillStyle = dark ? 'rgba(38,28,20,0.34)' : 'rgba(215,205,192,0.22)';
    actx.fillRect(x, 0, w, size);
    hctx.fillStyle = dark ? '#454545' : '#c8c8c8';
    hctx.fillRect(x, 0, w, size);
  }

  const normal = buildNormalCanvasFromHeight(height, 2.2);
  const rough = buildRoughnessCanvasFromHeight(height, 0.92, 0.1);
  return {
    map: wrapTexture(albedo, 2, 3, true, aniso),
    roughnessMap: wrapTexture(rough, 2, 3, false, aniso),
    normalMap: wrapTexture(normal, 2, 3, false, aniso),
  };
}

function generateCrossingPanelSet(aniso: number): PbrTextureSet {
  const size = 256;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(909);

  // Concrete outer frames + neutral dark vulcanized rubber inner BKP panels
  actx.fillStyle = '#52565c';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#b4b4b4';
  hctx.fillRect(0, 0, size, size);

  // Rubber central panels
  actx.fillStyle = '#383b40';
  actx.fillRect(18, 0, size - 36, size);
  hctx.fillStyle = '#a0a0a0';
  hctx.fillRect(18, 0, size - 36, size);

  // Longitudinal anti-slip ribs
  for (let x = 26; x < size - 26; x += 12) {
    actx.fillStyle = '#26292d';
    actx.fillRect(x, 0, 4, size);
    hctx.fillStyle = '#707070';
    hctx.fillRect(x, 0, 4, size);
  }

  // Transverse panel seams
  for (let y = 0; y < size; y += 64) {
    actx.fillStyle = '#45494f';
    actx.fillRect(0, y, size, 3);
    hctx.fillStyle = '#4a4a4a';
    hctx.fillRect(0, y, size, 3);
  }

  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    actx.fillStyle = rand() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
    actx.fillRect(x, y, 2, 2);
  }

  const normal = buildNormalCanvasFromHeight(height, 2.2);
  const rough = buildRoughnessCanvasFromHeight(height, 0.82, 0.16);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
  };
}

function generateContactShadowTexture(): THREE.CanvasTexture | null {
  const size = 128;
  const canvas = makeCanvas(size);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    const ny = (y / (size - 1)) * 2 - 1;
    for (let x = 0; x < size; x++) {
      const nx = (x / (size - 1)) * 2 - 1;
      // Superellipse footprint so contact shadow hugs chassis/bogies cleanly without hard quad edges
      const d = Math.pow(
        Math.pow(Math.abs(nx), 3.2) + Math.pow(Math.abs(ny), 3.2),
        1 / 3.2
      );
      const t = Math.max(0, Math.min(1, (1 - d) / 0.56));
      const smooth = t * t * (3 - 2 * t);
      const idx = (y * size + x) * 4;
      data[idx] = 6;
      data[idx + 1] = 10;
      data[idx + 2] = 18;
      data[idx + 3] = Math.round(smooth * 210);
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class ProceduralTextureLibrary {
  readonly asphalt: PbrTextureSet;
  readonly ballast: PbrTextureSet;
  readonly crossingPanel: PbrTextureSet;
  readonly rail: PbrTextureSet;
  readonly grass: PbrTextureSet;
  readonly snowGround: PbrTextureSet;
  readonly sidewalk: PbrTextureSet;
  readonly platformTile: PbrTextureSet;
  readonly platformYellow: PbrTextureSet;
  readonly buildingFacade: PbrTextureSet;
  readonly facadeHistoric: PbrTextureSet;
  readonly facadePanelak: PbrTextureSet;
  readonly facadeModern: PbrTextureSet;
  readonly facadeIndustrial: PbrTextureSet;
  readonly buildingRoof: PbrTextureSet;
  readonly snowRoof: PbrTextureSet;
  readonly treeFoliage: PbrTextureSet;
  readonly treeBark: PbrTextureSet;
  readonly contactShadow: THREE.CanvasTexture | null;
  readonly dpoTotemSign: THREE.CanvasTexture | null;
  readonly dpoTimetable: THREE.CanvasTexture | null;
  private readonly allTextures: THREE.CanvasTexture[] = [];

  constructor(maxAnisotropy = 8) {
    this.asphalt = generateAsphaltSet(maxAnisotropy);
    this.ballast = generateBallastSet(maxAnisotropy);
    this.crossingPanel = generateCrossingPanelSet(maxAnisotropy);
    this.rail = generateRailSet(maxAnisotropy);
    this.grass = generateGrassSet(maxAnisotropy, false);
    this.snowGround = generateGrassSet(maxAnisotropy, true);
    this.sidewalk = generateTileSet(maxAnisotropy, 505, '#949aa3', '#6b7280', 8, 8, 0.88);
    this.platformTile = generateTileSet(maxAnisotropy, 606, '#a8b0ba', '#6b7280', 10, 10, 0.82);
    this.platformYellow = generatePlatformYellowSet(maxAnisotropy);
    this.facadeHistoric = generateStyledFacadeSet(maxAnisotropy, 'historic');
    this.facadePanelak = generateStyledFacadeSet(maxAnisotropy, 'panelak');
    this.facadeModern = generateStyledFacadeSet(maxAnisotropy, 'modern');
    this.facadeIndustrial = generateStyledFacadeSet(maxAnisotropy, 'industrial');
    this.buildingFacade = this.facadeHistoric;
    this.buildingRoof = generateRoofSet(maxAnisotropy, false);
    this.snowRoof = generateRoofSet(maxAnisotropy, true);
    this.treeFoliage = generateTreeFoliageSet(maxAnisotropy);
    this.treeBark = generateTreeBarkSet(maxAnisotropy);
    this.contactShadow = generateContactShadowTexture();
    this.dpoTotemSign = generateDpoTotemSignTexture();
    this.dpoTimetable = generateDpoTimetableTexture();

    const sets = [
      this.asphalt,
      this.ballast,
      this.crossingPanel,
      this.rail,
      this.grass,
      this.snowGround,
      this.sidewalk,
      this.platformTile,
      this.platformYellow,
      this.facadeHistoric,
      this.facadePanelak,
      this.facadeModern,
      this.facadeIndustrial,
      this.buildingRoof,
      this.snowRoof,
      this.treeFoliage,
      this.treeBark,
    ];
    for (const s of sets) {
      if (s.map) this.allTextures.push(s.map);
      if (s.roughnessMap) this.allTextures.push(s.roughnessMap);
      if (s.normalMap) this.allTextures.push(s.normalMap);
      if (s.emissiveMap) this.allTextures.push(s.emissiveMap);
    }
    for (const extra of [this.contactShadow, this.dpoTotemSign, this.dpoTimetable]) {
      if (extra) this.allTextures.push(extra);
    }
  }

  setMaxAnisotropy(anisotropy: number): void {
    const a = Math.max(1, anisotropy);
    for (const tex of this.allTextures) {
      tex.anisotropy = a;
      tex.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const tex of this.allTextures) {
      tex.dispose();
    }
    this.allTextures.length = 0;
  }
}

let sharedLib: ProceduralTextureLibrary | null = null;

export function getSharedTextureLibrary(): ProceduralTextureLibrary {
  if (!sharedLib) {
    sharedLib = new ProceduralTextureLibrary(8);
  }
  return sharedLib;
}
