import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const FACE_ATLAS_COLS = 4;
export const FACE_ATLAS_ROWS = 4;
export const FACE_ATLAS_COUNT = FACE_ATLAS_COLS * FACE_ATLAS_ROWS; // 16 unique faces

const scratchWhite = new THREE.Color(0xffffff);
const scratchShoeTint = new THREE.Color(0x3a3734);
const scratchSkinHandTint = new THREE.Color(0xe8c4a6);
const scratchHandleGripTint = new THREE.Color(0x1f1f23);
const scratchHandleShaftTint = new THREE.Color(0x9ca3af);

function markShared(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  geo.userData.sharedGeometry = true;
  return geo;
}

function toPlainNonIndexed(geo: THREE.BufferGeometry, keepUv = false): THREE.BufferGeometry {
  const out = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!keepUv) {
    out.deleteAttribute('uv');
  }
  if (!out.attributes.normal) {
    out.computeVertexNormals();
  }
  geo.dispose();
  return out;
}

function applyVertexColor(geo: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const count = geo.attributes.position.count;
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = color.r;
    arr[i * 3 + 1] = color.g;
    arr[i * 3 + 2] = color.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

function safeMerge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  for (let i = 0; i < parts.length; i++) parts[i].dispose();
  return markShared(merged ?? new THREE.BoxGeometry(0.1, 0.1, 0.1));
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a procedural 512x512 4x4 atlas (16 distinct faces) tinted at runtime
 * by per-instance `skinColor` via `instanceColor`.
 * White/neutral background multiplies cleanly to exact skin tone; darker strokes
 * draw eyes, brows, nose shadow, lips, blush, stubble/beard, and occasional glasses.
 */
function createFaceAtlasTexture(): THREE.CanvasTexture {
  const size = 512;
  const cell = size / FACE_ATLAS_COLS; // 128x128 per face
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Fill neutral white so non-face UV region multiplies cleanly with instanceColor (skin tone)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  const eyeColors = ['#2b1e16', '#3a556e', '#3f5a3e', '#4b5563', '#5c4028', '#222222'];
  const browColors = ['#3b2a20', '#2a1e17', '#543c2a', '#6b533b', '#44403c', '#201a16'];
  const lipColors = ['#c98276', '#b86f67', '#d18e84', '#a8645d', '#bd7a6f'];

  for (let idx = 0; idx < FACE_ATLAS_COUNT; idx++) {
    const col = idx % FACE_ATLAS_COLS;
    const row = Math.floor(idx / FACE_ATLAS_COLS);
    const ox = col * cell;
    const oy = row * cell;
    const cx = ox + cell * 0.5;
    const rng = seededRand(idx * 2654435761 + 17);

    // Subtle cheek & forehead shading on neutral white base
    const foreheadGrad = ctx.createRadialGradient(cx, oy + 46, 12, cx, oy + 64, 58);
    foreheadGrad.addColorStop(0, 'rgba(255,255,255,1)');
    foreheadGrad.addColorStop(0.75, 'rgba(244,234,228,1)');
    foreheadGrad.addColorStop(1, 'rgba(232,218,210,1)');
    ctx.fillStyle = foreheadGrad;
    ctx.fillRect(ox, oy, cell, cell);

    // Slight facial warmth / blush on cheeks
    const blushAlpha = 0.08 + rng() * 0.12;
    ctx.fillStyle = `rgba(218, 128, 120, ${blushAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(cx - 26, oy + 76, 15, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, oy + 76, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle temple / jaw contour shadows
    ctx.fillStyle = 'rgba(120, 88, 72, 0.10)';
    ctx.beginPath();
    ctx.ellipse(cx - 42, oy + 80, 10, 26, 0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + 42, oy + 80, 10, 26, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Eye geometry variation
    const eyeSpacing = 19 + rng() * 4.5;
    const eyeY = oy + 55 + (rng() - 0.5) * 4;
    const eyeRx = 6.5 + rng() * 2.5;
    const eyeRy = 4.0 + rng() * 2.0;
    const irisColor = eyeColors[Math.floor(rng() * eyeColors.length)];
    const browColor = browColors[Math.floor(rng() * browColors.length)];
    const browTilt = (rng() - 0.5) * 0.22;
    const browThickness = 2.6 + rng() * 2.0;
    const browLift = 10 + rng() * 4;

    // Optional eye socket soft shadow
    ctx.fillStyle = 'rgba(110, 78, 62, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx - eyeSpacing, eyeY + 1, eyeRx + 4, eyeRy + 4, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + eyeSpacing, eyeY + 1, eyeRx + 4, eyeRy + 4, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeSpacing;
      // Sclera
      ctx.fillStyle = '#f8f8f6';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      // Iris
      ctx.fillStyle = irisColor;
      ctx.beginPath();
      ctx.arc(ex, eyeY, Math.min(eyeRy * 0.92, 3.6), 0, Math.PI * 2);
      ctx.fill();
      // Pupil
      ctx.fillStyle = '#0d0d10';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 1.7, 0, Math.PI * 2);
      ctx.fill();
      // Eye catchlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.1, eyeY - 1.1, 0.9, 0, Math.PI * 2);
      ctx.fill();
      // Upper eyelid line
      ctx.strokeStyle = '#2e221b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeRx + 0.5, eyeRy + 0.3, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      // Eyebrow
      ctx.strokeStyle = browColor;
      ctx.lineWidth = browThickness;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const bx0 = ex - side * (eyeRx + 2.2);
      const bx1 = ex + side * (eyeRx + 3.2);
      const by0 = eyeY - browLift - browTilt * 8;
      const by1 = eyeY - browLift + browTilt * 8 + 1.5;
      ctx.moveTo(bx0, by0);
      ctx.quadraticCurveTo(ex, Math.min(by0, by1) - 2.4, bx1, by1);
      ctx.stroke();
    }

    // Nose bridge & nostrils shadow
    const noseY = eyeY + 19 + (rng() - 0.5) * 3;
    const noseW = 4.5 + rng() * 2.5;
    ctx.strokeStyle = 'rgba(115, 76, 58, 0.34)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - 1.5, eyeY + 4);
    ctx.lineTo(cx - 2.0, noseY - 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(98, 62, 46, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - noseW * 0.65, noseY + 2, 2.3, 1.4, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + noseW * 0.65, noseY + 2, 2.3, 1.4, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 244, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx + 0.8, noseY - 2, 2.6, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Optional stubble or light beard on ~30% of faces
    const beardRoll = rng();
    if (beardRoll < 0.24) {
      ctx.fillStyle = `rgba(68, 52, 42, ${beardRoll < 0.12 ? 0.34 : 0.16})`;
      ctx.beginPath();
      ctx.ellipse(cx, oy + 98, 24, 18, 0, 0, Math.PI);
      ctx.fill();
      // Mustache strip
      ctx.beginPath();
      ctx.ellipse(cx, noseY + 9, 13, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth / lips expression variety
    const mouthY = noseY + 17 + (rng() - 0.5) * 3;
    const mouthW = 10 + rng() * 5;
    const smileCurve = (rng() - 0.28) * 9; // mostly neutral to warm smile
    const lipCol = lipColors[Math.floor(rng() * lipColors.length)];
    ctx.strokeStyle = lipCol;
    ctx.lineWidth = 3.2 + rng() * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - mouthW, mouthY);
    ctx.quadraticCurveTo(cx, mouthY + smileCurve, cx + mouthW, mouthY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(72, 36, 32, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - mouthW + 1, mouthY);
    ctx.quadraticCurveTo(cx, mouthY + smileCurve * 0.85, cx + mouthW - 1, mouthY);
    ctx.stroke();

    // Chin dimple / highlight
    ctx.fillStyle = 'rgba(110, 78, 60, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, mouthY + 9, 7, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Optional stylish glasses on ~22% of faces
    if (rng() < 0.22) {
      ctx.strokeStyle = idx % 2 === 0 ? '#1f2937' : '#573b26';
      ctx.lineWidth = 2.4;
      for (const side of [-1, 1] as const) {
        const ex = cx + side * eyeSpacing;
        ctx.beginPath();
        ctx.roundRect(ex - 11.5, eyeY - 7.5, 23, 15, 4);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - eyeSpacing + 11.5, eyeY - 1);
      ctx.lineTo(cx + eyeSpacing - 11.5, eyeY - 1);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.flipY = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a sculpted anatomical low-poly human head + neck (~260 triangles total,
 * ~70+ triangles across the front face) with cheekbones, tapered chin, brow ridge,
 * sculpted 3D nose, subtle eye hollows, and ears.
 * UVs map the front face hemisphere cleanly onto tile (0,0) of the 4x4 face atlas,
 * while the back/neck maps to a clean white neutral corner so skinColor multiplies cleanly.
 */
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const neck = new THREE.CylinderGeometry(0.052, 0.062, 0.088, 10);
  neck.translate(0, 0.044, -0.004);
  const neckPlain = toPlainNonIndexed(neck, true);
  // Map neck UVs into clean neutral white corner of cell (0,0)
  const nUv = neckPlain.getAttribute('uv');
  for (let i = 0; i < nUv.count; i++) {
    nUv.setXY(i, 0.015, 0.985);
  }

  const cranium = new THREE.SphereGeometry(0.112, 14, 10);
  const pos = cranium.getAttribute('position');
  const uv = cranium.getAttribute('uv');

  const tmpV = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    tmpV.fromBufferAttribute(pos, i);
    const nx = tmpV.x / 0.112;
    const ny = tmpV.y / 0.112;
    const nz = tmpV.z / 0.112;

    // Overall oval human skull proportions
    let x = tmpV.x * 0.91;
    let y = tmpV.y * 1.16;
    let z = tmpV.z * 0.98;

    // Taper jaw & chin for lower front half
    if (ny < -0.1) {
      const jawT = Math.min(1, (-ny - 0.1) / 0.9);
      x *= 1 - jawT * 0.24;
      if (nz > 0) {
        z += jawT * (1 - Math.abs(nx)) * 0.018; // defined chin
      } else {
        z *= 1 - jawT * 0.14;
      }
    }

    // Slight temple flattening & subtle cheekbones
    if (ny > -0.25 && ny < 0.25 && nz > 0.15) {
      x += Math.sign(nx) * 0.006 * Math.abs(nx) * (1 - Math.abs(ny) * 3.0);
    }

    // Brow ridge protrusion
    if (ny > 0.12 && ny < 0.42 && nz > 0.45) {
      const browFactor = (1 - Math.abs(ny - 0.26) / 0.16) * (1 - Math.min(1, Math.abs(nx) / 0.72));
      z += Math.max(0, browFactor) * 0.011;
    }

    // Gentle eye socket indentation
    if (ny > -0.06 && ny < 0.22 && nz > 0.55) {
      for (const side of [-1, 1] as const) {
        const dx = nx - side * 0.34;
        const dy = ny - 0.08;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.06) {
          z -= (1 - d2 / 0.06) * 0.012;
        }
      }
    }

    // Sculpted 3D nose bridge + tip on center front (+Z)
    if (nz > 0.65 && Math.abs(nx) < 0.24 && ny > -0.30 && ny < 0.18) {
      const widthFade = 1 - Math.abs(nx) / 0.24;
      const heightProfile =
        ny > -0.18 ? (0.18 - ny) / 0.36 : Math.max(0, (ny + 0.30) / 0.12);
      z += widthFade * widthFade * heightProfile * 0.032;
    }

    // Slight mouth/lips mound
    if (nz > 0.65 && Math.abs(nx) < 0.28 && ny > -0.58 && ny < -0.28) {
      const mf = (1 - Math.abs(nx) / 0.28) * (1 - Math.abs(ny + 0.42) / 0.16);
      z += Math.max(0, mf) * 0.01;
    }

    pos.setXYZ(i, x, y + 0.175, z + 0.008);

    // Continuous cylindrical-ish UV projection for the entire cranium so triangles
    // along the cheek/jaw boundary NEVER jump across the face atlas tile.
    // Front face (+Z) fills the center [0.18..0.82], sides/back clamp smoothly to the clean white border [0.02..0.98].
    const clampedX = Math.max(-1, Math.min(1, nx));
    const uLinear = nz >= 0 ? 0.5 + clampedX * 0.34 : nx >= 0 ? 0.96 : 0.04;
    const vLinear = Math.max(0.06, Math.min(0.94, 0.5 + ny * 0.40));
    uv.setXY(i, uLinear / FACE_ATLAS_COLS, 1.0 - (1.0 - vLinear) / FACE_ATLAS_ROWS);
  }
  cranium.computeVertexNormals();
  const craniumPlain = toPlainNonIndexed(cranium, true);
  // Fix any triangle spanning across front-to-back seam so it never stretches across the face
  const cPos = craniumPlain.getAttribute('position');
  const cUv = craniumPlain.getAttribute('uv');
  for (let i = 0; i < cPos.count; i += 3) {
    const z0 = cPos.getZ(i);
    const z1 = cPos.getZ(i + 1);
    const z2 = cPos.getZ(i + 2);
    if (z0 < 0.01 || z1 < 0.01 || z2 < 0.01) {
      // Back/side triangle: map cleanly to solid neutral white corner of tile (0,0)
      cUv.setXY(i, 0.015, 0.985);
      cUv.setXY(i + 1, 0.015, 0.985);
      cUv.setXY(i + 2, 0.015, 0.985);
    } else {
      // Front face triangle: smooth planar projection onto tile (0,0) center
      for (let k = 0; k < 3; k++) {
        const idx = i + k;
        const px = cPos.getX(idx) / 0.102;
        const py = (cPos.getY(idx) - 0.175) / 0.130;
        const uCell = Math.max(0.10, Math.min(0.90, 0.5 + px * 0.38));
        const vCell = Math.max(0.10, Math.min(0.90, 0.5 + py * 0.40));
        cUv.setXY(idx, uCell / FACE_ATLAS_COLS, 1.0 - (1.0 - vCell) / FACE_ATLAS_ROWS);
      }
    }
  }

  // Subtle sculpted ears on left & right sides
  const earParts: THREE.BufferGeometry[] = [neckPlain, craniumPlain];
  for (const side of [-1, 1] as const) {
    const ear = new THREE.SphereGeometry(0.022, 6, 5);
    ear.scale(0.55, 1.25, 0.85);
    ear.translate(side * 0.102, 0.168, -0.002);
    const earPlain = toPlainNonIndexed(ear, true);
    const eUv = earPlain.getAttribute('uv');
    for (let i = 0; i < eUv.count; i++) {
      eUv.setXY(i, 0.015, 0.985);
    }
    earParts.push(earPlain);
  }

  return safeMerge(earParts);
}

/**
 * Hair style 0: short natural textured haircut tilted cleanly above brows & eyes.
 */
function createHairShortGeometry(): THREE.BufferGeometry {
  const cap = new THREE.SphereGeometry(0.118, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
  cap.scale(0.95, 1.15, 1.03);
  cap.rotateX(-0.34);
  cap.translate(0, 0.194, -0.014);

  const nape = new THREE.SphereGeometry(0.104, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55);
  nape.scale(0.92, 1.0, 0.88);
  nape.rotateX(-1.35);
  nape.translate(0, 0.172, -0.036);

  return safeMerge([toPlainNonIndexed(cap), toPlainNonIndexed(nape)]);
}

/**
 * Hair style 1: longer bob/shoulder-length hair framing cheeks and nape without covering eyes/brows.
 */
function createHairBobGeometry(): THREE.BufferGeometry {
  const crown = new THREE.SphereGeometry(0.121, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.53);
  crown.scale(0.99, 1.16, 1.06);
  crown.rotateX(-0.36);
  crown.translate(0, 0.198, -0.016);

  const backCurtain = new THREE.CylinderGeometry(0.116, 0.128, 0.24, 10, 1, false, Math.PI * 0.58, Math.PI * 0.84);
  backCurtain.scale(0.98, 1.0, 0.96);
  backCurtain.translate(0, 0.095, -0.022);

  const sideL = new THREE.BoxGeometry(0.032, 0.2, 0.08);
  sideL.rotateZ(-0.08);
  sideL.translate(-0.108, 0.112, -0.008);

  const sideR = new THREE.BoxGeometry(0.032, 0.2, 0.08);
  sideR.rotateZ(0.08);
  sideR.translate(0.108, 0.112, -0.008);

  return safeMerge([
    toPlainNonIndexed(crown),
    toPlainNonIndexed(backCurtain),
    toPlainNonIndexed(sideL),
    toPlainNonIndexed(sideR),
  ]);
}

/**
 * Hair style 2: knit winter beanie / cap with folded brim sitting cleanly above eyebrows.
 */
function createHairBeanieGeometry(): THREE.BufferGeometry {
  const dome = new THREE.SphereGeometry(0.121, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.54);
  dome.scale(0.98, 1.24, 1.05);
  dome.rotateX(-0.30);
  dome.translate(0, 0.206, -0.012);

  const brim = new THREE.TorusGeometry(0.112, 0.022, 6, 14);
  brim.scale(0.96, 1.05, 1.0);
  brim.rotateX(Math.PI * 0.5 - 0.30);
  brim.translate(0, 0.236, -0.014);

  const pom = new THREE.SphereGeometry(0.032, 7, 5);
  pom.translate(0, 0.352, -0.056);

  return safeMerge([toPlainNonIndexed(dome), toPlainNonIndexed(brim), toPlainNonIndexed(pom)]);
}

/**
 * Tapered coat/jacket torso WITH natural blended rounded shoulders (no protruding pads).
 * Origin at center of torso (~y = -0.30..+0.28).
 */
function createCharacterTorsoGeometry(): THREE.BufferGeometry {
  const chest = new THREE.CylinderGeometry(0.194, 0.152, 0.48, 12, 1);
  chest.scale(1.06, 1.0, 0.64);

  const hem = new THREE.CylinderGeometry(0.156, 0.174, 0.16, 12, 1);
  hem.scale(1.05, 1.0, 0.66);
  hem.translate(0, -0.24, 0);

  const collar = new THREE.CylinderGeometry(0.088, 0.12, 0.072, 10, 1);
  collar.translate(0, 0.264, 0);

  // Subtle blended rounded shoulder caps tucked neatly into the jacket line
  const shoulderL = new THREE.SphereGeometry(0.068, 8, 6);
  shoulderL.scale(0.98, 0.88, 0.96);
  shoulderL.translate(-0.174, 0.195, 0);

  const shoulderR = new THREE.SphereGeometry(0.068, 8, 6);
  shoulderR.scale(0.98, 0.88, 0.96);
  shoulderR.translate(0.174, 0.195, 0);

  return safeMerge([
    toPlainNonIndexed(chest),
    toPlainNonIndexed(hem),
    toPlainNonIndexed(collar),
    toPlainNonIndexed(shoulderL),
    toPlainNonIndexed(shoulderR),
  ]);
}

/**
 * Standing/walking leg geometry (pivot at hip y = 0, foot sole at y = -0.88).
 */
function createCharacterLegGeometry(): THREE.BufferGeometry {
  const upper = new THREE.CylinderGeometry(0.074, 0.058, 0.41, 8);
  upper.translate(0, -0.205, 0);
  const lower = new THREE.CylinderGeometry(0.056, 0.046, 0.37, 8);
  lower.translate(0, -0.585, 0);

  const shoe = new THREE.BoxGeometry(0.095, 0.095, 0.205);
  shoe.translate(0, -0.825, 0.042);

  return safeMerge([
    applyVertexColor(toPlainNonIndexed(upper), scratchWhite),
    applyVertexColor(toPlainNonIndexed(lower), scratchWhite),
    applyVertexColor(toPlainNonIndexed(shoe), scratchShoeTint),
  ]);
}

/**
 * Seated leg geometry (pivot at hip y = 0: thigh forward along +Z, shin straight down to floor).
 */
function createCharacterSeatedLegGeometry(): THREE.BufferGeometry {
  const thigh = new THREE.CylinderGeometry(0.074, 0.06, 0.38, 8);
  thigh.rotateX(Math.PI * 0.5);
  thigh.translate(0, -0.02, 0.19);

  const knee = new THREE.SphereGeometry(0.059, 7, 5);
  knee.translate(0, -0.03, 0.38);

  const shin = new THREE.CylinderGeometry(0.056, 0.046, 0.39, 8);
  shin.translate(0, -0.225, 0.38);

  const shoe = new THREE.BoxGeometry(0.094, 0.09, 0.2);
  shoe.translate(0, -0.445, 0.43);

  return safeMerge([
    applyVertexColor(toPlainNonIndexed(thigh), scratchWhite),
    applyVertexColor(toPlainNonIndexed(knee), scratchWhite),
    applyVertexColor(toPlainNonIndexed(shin), scratchWhite),
    applyVertexColor(toPlainNonIndexed(shoe), scratchShoeTint),
  ]);
}

/**
 * Arm geometry with rounded shoulder cap at pivot (y = 0), slight elbow bend, and skin hand.
 */
function createCharacterArmGeometry(): THREE.BufferGeometry {
  const shoulderCap = new THREE.SphereGeometry(0.056, 7, 5);

  const upper = new THREE.CylinderGeometry(0.054, 0.044, 0.28, 7);
  upper.translate(0, -0.14, 0);

  const elbow = new THREE.SphereGeometry(0.044, 6, 5);
  elbow.translate(0, -0.275, 0.004);

  const forearm = new THREE.CylinderGeometry(0.042, 0.036, 0.25, 7);
  forearm.rotateX(-0.14);
  forearm.translate(0, -0.39, 0.018);

  const hand = new THREE.SphereGeometry(0.037, 7, 5);
  hand.scale(0.9, 1.15, 0.9);
  hand.translate(0, -0.535, 0.036);

  return safeMerge([
    applyVertexColor(toPlainNonIndexed(shoulderCap), scratchWhite),
    applyVertexColor(toPlainNonIndexed(upper), scratchWhite),
    applyVertexColor(toPlainNonIndexed(elbow), scratchWhite),
    applyVertexColor(toPlainNonIndexed(forearm), scratchWhite),
    applyVertexColor(toPlainNonIndexed(hand), scratchSkinHandTint),
  ]);
}

function createBagGeometry(): THREE.BufferGeometry {
  const body = new THREE.BoxGeometry(0.24, 0.34, 0.12);
  const top = new THREE.CylinderGeometry(0.115, 0.12, 0.12, 7);
  top.rotateX(Math.PI * 0.5);
  top.translate(0, 0.14, 0);
  const pocket = new THREE.BoxGeometry(0.18, 0.15, 0.04);
  pocket.translate(0, -0.05, -0.075);
  return safeMerge([
    toPlainNonIndexed(body),
    toPlainNonIndexed(top),
    toPlainNonIndexed(pocket),
  ]);
}

function createUmbrellaCanopyGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.24),
    new THREE.Vector2(0.14, 0.20),
    new THREE.Vector2(0.32, 0.12),
    new THREE.Vector2(0.47, 0.04),
    new THREE.Vector2(0.54, -0.03),
  ];
  const dome = new THREE.LatheGeometry(pts, 10);
  dome.computeVertexNormals();
  const tip = new THREE.ConeGeometry(0.018, 0.07, 6);
  tip.translate(0, 0.265, 0);
  return safeMerge([toPlainNonIndexed(dome), toPlainNonIndexed(tip)]);
}

function createUmbrellaHandleGeometry(): THREE.BufferGeometry {
  const shaft = new THREE.CylinderGeometry(0.01, 0.01, 0.72, 6);
  shaft.translate(0, 0.36, 0);
  const grip = new THREE.CylinderGeometry(0.018, 0.018, 0.11, 6);
  grip.translate(0, -0.02, 0);
  return safeMerge([
    applyVertexColor(toPlainNonIndexed(shaft), scratchHandleShaftTint),
    applyVertexColor(toPlainNonIndexed(grip), scratchHandleGripTint),
  ]);
}

/**
 * Creates a MeshStandardMaterial wired to the 4x4 procedural face atlas, reading
 * a per-instance `aFaceIndex` attribute so every passenger/pedestrian displays a distinct face
 * inside a single draw call while still multiplying cleanly by `instanceColor` (skin tone).
 */
function createFaceAtlasMaterial(atlasTexture: THREE.CanvasTexture): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: atlasTexture,
    roughness: 0.72,
    metalness: 0.02,
  });
  mat.customProgramCacheKey = () => 'ostrava-char-face-atlas-v1';
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aFaceIndex;
varying float vFaceIndex;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vFaceIndex = aFaceIndex;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vFaceIndex;`
      )
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
  float faceIdx = floor(clamp(vFaceIndex, 0.0, 15.0) + 0.5);
  float faceCol = mod(faceIdx, 4.0);
  float faceRow = floor(faceIdx / 4.0);
  vec2 faceUv = vMapUv + vec2(faceCol * 0.25, -faceRow * 0.25);
  vec4 sampledDiffuseColor = texture2D(map, faceUv);
  diffuseColor *= sampledDiffuseColor;
#endif`
      );
  };
  return mat;
}

export interface SharedCharacterAssets {
  readonly torsoGeo: THREE.BufferGeometry;
  readonly headGeo: THREE.BufferGeometry;
  readonly hairShortGeo: THREE.BufferGeometry;
  readonly hairBobGeo: THREE.BufferGeometry;
  readonly hairBeanieGeo: THREE.BufferGeometry;
  readonly legGeo: THREE.BufferGeometry;
  readonly seatedLegGeo: THREE.BufferGeometry;
  readonly armGeo: THREE.BufferGeometry;
  readonly bagGeo: THREE.BufferGeometry;
  readonly umbrellaCanopyGeo: THREE.BufferGeometry;
  readonly umbrellaHandleGeo: THREE.BufferGeometry;
  readonly clothMat: THREE.MeshStandardMaterial;
  readonly limbVertexMat: THREE.MeshStandardMaterial;
  readonly headFaceMat: THREE.MeshStandardMaterial;
  readonly hairMat: THREE.MeshStandardMaterial;
  readonly umbrellaCanopyMat: THREE.MeshStandardMaterial;
  readonly umbrellaHandleMat: THREE.MeshStandardMaterial;
  readonly faceAtlasTexture: THREE.CanvasTexture;
}

let cachedAssets: SharedCharacterAssets | null = null;

/**
 * Returns singleton shared character geometries & materials used identically by
 * outdoor pedestrians and tram interior passengers (zero duplicate GPU buffers).
 */
export function getSharedCharacterAssets(): SharedCharacterAssets {
  if (cachedAssets) return cachedAssets;

  const faceAtlasTexture = createFaceAtlasTexture();
  cachedAssets = {
    torsoGeo: createCharacterTorsoGeometry(),
    headGeo: createSculptedHeadGeometry(),
    hairShortGeo: createHairShortGeometry(),
    hairBobGeo: createHairBobGeometry(),
    hairBeanieGeo: createHairBeanieGeometry(),
    legGeo: createCharacterLegGeometry(),
    seatedLegGeo: createCharacterSeatedLegGeometry(),
    armGeo: createCharacterArmGeometry(),
    bagGeo: createBagGeometry(),
    umbrellaCanopyGeo: createUmbrellaCanopyGeometry(),
    umbrellaHandleGeo: createUmbrellaHandleGeometry(),
    clothMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.04,
    }),
    limbVertexMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.04,
    }),
    headFaceMat: createFaceAtlasMaterial(faceAtlasTexture),
    hairMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    }),
    umbrellaCanopyMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    umbrellaHandleMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.45,
      metalness: 0.45,
    }),
    faceAtlasTexture,
  };
  return cachedAssets;
}
