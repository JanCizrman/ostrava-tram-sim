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

function generateAsphaltSet(aniso: number): PbrTextureSet {
  const size = 512;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(101);

  actx.fillStyle = '#333942';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  // Subtle tire wear bands along U
  const grad = actx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, 'rgba(20,24,30,0.22)');
  grad.addColorStop(0.25, 'rgba(15,18,24,0.32)');
  grad.addColorStop(0.5, 'rgba(42,48,58,0.12)');
  grad.addColorStop(0.75, 'rgba(15,18,24,0.32)');
  grad.addColorStop(1, 'rgba(20,24,30,0.22)');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, size, size);

  // Mineral aggregate grit
  for (let i = 0; i < 14000; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const s = rand() < 0.8 ? 1 : 2;
    const tone = 42 + Math.floor(rand() * 38);
    actx.fillStyle = `rgb(${tone},${tone + 2},${tone + 5})`;
    actx.fillRect(x, y, s, s);
    const hv = 108 + Math.floor(rand() * 44);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x, y, s, s);
  }

  // Fine bitumen cracks
  actx.strokeStyle = 'rgba(16,18,22,0.55)';
  hctx.strokeStyle = 'rgb(65,65,65)';
  for (let c = 0; c < 6; c++) {
    let cx = rand() * size;
    let cy = rand() * size;
    actx.lineWidth = 1.2;
    hctx.lineWidth = 1.5;
    actx.beginPath();
    hctx.beginPath();
    actx.moveTo(cx, cy);
    hctx.moveTo(cx, cy);
    for (let seg = 0; seg < 10; seg++) {
      cx += (rand() - 0.5) * 34;
      cy += 14 + rand() * 24;
      actx.lineTo(cx, cy);
      hctx.lineTo(cx, cy);
    }
    actx.stroke();
    hctx.stroke();
  }

  const normal = buildNormalCanvasFromHeight(height, 2.0);
  const rough = buildRoughnessCanvasFromHeight(height, 0.86, 0.22);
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

  const normal = buildNormalCanvasFromHeight(height, 3.0);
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

  actx.fillStyle = snow ? '#dbe6f2' : '#4a5c3d';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#7e7e7e';
  hctx.fillRect(0, 0, size, size);

  // Soft natural blotches
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 14 + rand() * 34;
    if (snow) {
      const shade = 212 + Math.floor(rand() * 36);
      actx.fillStyle = `rgba(${shade},${shade + 5},${Math.min(255, shade + 12)},0.26)`;
    } else {
      const g = 78 + Math.floor(rand() * 38);
      actx.fillStyle = `rgba(${g - 18},${g},${g - 24},0.22)`;
    }
    actx.beginPath();
    actx.arc(x, y, rad, 0, Math.PI * 2);
    actx.fill();
  }

  // Fine blades / snow drift texture
  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    if (snow) {
      const v = 225 + Math.floor(rand() * 30);
      actx.fillStyle = `rgba(${v},${v + 2},255,0.45)`;
      actx.fillRect(x, y, 2, 2);
    } else {
      const g = 75 + Math.floor(rand() * 52);
      actx.fillStyle = `rgb(${g - 16},${g},${g - 26})`;
      actx.fillRect(x, y, 1.5, 4);
    }
    const hv = 100 + Math.floor(rand() * 65);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x, y, 2, 3);
  }

  const normal = buildNormalCanvasFromHeight(height, snow ? 1.1 : 1.9);
  const rough = buildRoughnessCanvasFromHeight(height, snow ? 0.72 : 0.92, 0.16);
  const rep = snow ? 140 : 180;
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

function generateBuildingFacadeSet(aniso: number): PbrTextureSet {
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
  const rand = mulberry32(707);

  // Neutral wall plaster/panel base (tinted per building via vertexColors!)
  actx.fillStyle = '#dedbd5';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#c8c8c8';
  hctx.fillRect(0, 0, size, size);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, size, size);

  // Subtle horizontal panel / brick courses
  const rows = 32;
  for (let r = 0; r < rows; r++) {
    const y = (r / rows) * size;
    actx.fillStyle = r % 8 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.04)';
    actx.fillRect(0, y, size, 2);
    hctx.fillStyle = r % 8 === 0 ? '#909090' : '#b2b2b2';
    hctx.fillRect(0, y, size, 2);
  }

  // Vertical panel joints
  for (let c = 0; c < 4; c++) {
    const x = (c / 4) * size;
    actx.fillStyle = 'rgba(0,0,0,0.08)';
    actx.fillRect(x, 0, 2, size);
    hctx.fillStyle = '#9a9a9a';
    hctx.fillRect(x, 0, 2, size);
  }

  // 4x4 grid of Ostrava apartment/commercial windows with recessed sills and night emissive lights
  const winCols = 4;
  const winRows = 4;
  const cellW = size / winCols;
  const cellH = size / winRows;

  for (let wr = 0; wr < winRows; wr++) {
    for (let wc = 0; wc < winCols; wc++) {
      const wx = wc * cellW + 24;
      const wy = wr * cellH + 22;
      const ww = cellW - 48;
      const wh = cellH - 46;

      // Window frame & recessed depth
      actx.fillStyle = '#475569';
      actx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      hctx.fillStyle = '#555555';
      hctx.fillRect(wx, wy, ww, wh);

      // Dark reflective glass during day
      const glassGrad = actx.createLinearGradient(wx, wy, wx, wy + wh);
      glassGrad.addColorStop(0, '#1e293b');
      glassGrad.addColorStop(0.55, '#334155');
      glassGrad.addColorStop(1, '#0f172a');
      actx.fillStyle = glassGrad;
      actx.fillRect(wx, wy, ww, wh);

      // Mullion crossbars
      actx.fillStyle = '#94a3b8';
      actx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
      actx.fillRect(wx, wy + wh * 0.42, ww, 3);

      // Stone window sill
      actx.fillStyle = '#cbd5e1';
      actx.fillRect(wx - 6, wy + wh + 2, ww + 12, 7);
      hctx.fillStyle = '#f2f2f2';
      hctx.fillRect(wx - 6, wy + wh + 2, ww + 12, 7);

      // ~45% of windows lit at night with warm tungsten or cool office glow
      if (rand() < 0.46) {
        const warm = rand() < 0.78;
        ectx.fillStyle = warm ? '#ffd88a' : '#bae6fd';
        ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        // Subtle curtain / mullion shadow in lit window
        ectx.fillStyle = 'rgba(20,16,12,0.55)';
        ectx.fillRect(wx + ww * 0.5 - 2, wy + 2, 4, wh - 4);
        ectx.fillRect(wx + 2, wy + wh * 0.42, ww - 4, 3);
      }
    }
  }

  const normal = buildNormalCanvasFromHeight(height, 2.4);
  const rough = buildRoughnessCanvasFromHeight(height, 0.8, 0.25);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
    emissiveMap: wrapTexture(emissive, 1, 1, true, aniso),
  };
}

function generateRoofSet(aniso: number, snow: boolean): PbrTextureSet {
  const size = 256;
  const albedo = makeCanvas(size);
  const height = makeCanvas(size);
  if (!albedo || !height) return { map: null, roughnessMap: null, normalMap: null };

  const actx = albedo.getContext('2d')!;
  const hctx = height.getContext('2d')!;
  const rand = mulberry32(snow ? 809 : 808);

  actx.fillStyle = snow ? '#e2e8f0' : '#4b5563';
  actx.fillRect(0, 0, size, size);
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const tone = snow ? 215 + Math.floor(rand() * 38) : 60 + Math.floor(rand() * 32);
    actx.fillStyle = `rgb(${tone},${tone},${snow ? tone + 6 : tone})`;
    actx.fillRect(x, y, 3, 3);
    const hv = 100 + Math.floor(rand() * 60);
    hctx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hctx.fillRect(x, y, 3, 3);
  }

  const normal = buildNormalCanvasFromHeight(height, 1.4);
  const rough = buildRoughnessCanvasFromHeight(height, snow ? 0.72 : 0.88, 0.14);
  return {
    map: wrapTexture(albedo, 1, 1, true, aniso),
    roughnessMap: wrapTexture(rough, 1, 1, false, aniso),
    normalMap: wrapTexture(normal, 1, 1, false, aniso),
  };
}

export class ProceduralTextureLibrary {
  readonly asphalt: PbrTextureSet;
  readonly ballast: PbrTextureSet;
  readonly rail: PbrTextureSet;
  readonly grass: PbrTextureSet;
  readonly snowGround: PbrTextureSet;
  readonly sidewalk: PbrTextureSet;
  readonly platformTile: PbrTextureSet;
  readonly platformYellow: PbrTextureSet;
  readonly buildingFacade: PbrTextureSet;
  readonly buildingRoof: PbrTextureSet;
  readonly snowRoof: PbrTextureSet;
  private readonly allTextures: THREE.CanvasTexture[] = [];

  constructor(maxAnisotropy = 8) {
    this.asphalt = generateAsphaltSet(maxAnisotropy);
    this.ballast = generateBallastSet(maxAnisotropy);
    this.rail = generateRailSet(maxAnisotropy);
    this.grass = generateGrassSet(maxAnisotropy, false);
    this.snowGround = generateGrassSet(maxAnisotropy, true);
    this.sidewalk = generateTileSet(maxAnisotropy, 505, '#949aa3', '#6b7280', 8, 8, 0.88);
    this.platformTile = generateTileSet(maxAnisotropy, 606, '#a8b0ba', '#6b7280', 10, 10, 0.82);
    this.platformYellow = generatePlatformYellowSet(maxAnisotropy);
    this.buildingFacade = generateBuildingFacadeSet(maxAnisotropy);
    this.buildingRoof = generateRoofSet(maxAnisotropy, false);
    this.snowRoof = generateRoofSet(maxAnisotropy, true);

    const sets = [
      this.asphalt,
      this.ballast,
      this.rail,
      this.grass,
      this.snowGround,
      this.sidewalk,
      this.platformTile,
      this.platformYellow,
      this.buildingFacade,
      this.buildingRoof,
      this.snowRoof,
    ];
    for (const s of sets) {
      if (s.map) this.allTextures.push(s.map);
      if (s.roughnessMap) this.allTextures.push(s.roughnessMap);
      if (s.normalMap) this.allTextures.push(s.normalMap);
      if (s.emissiveMap) this.allTextures.push(s.emissiveMap);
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
