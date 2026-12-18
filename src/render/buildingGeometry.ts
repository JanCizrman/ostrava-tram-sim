import * as THREE from 'three';
import type { OsmBuilding } from '../world/osmTypes.ts';
import type { BuildingFacadeStyle } from './buildingFacadeShader.ts';

export interface BuildingStyleBuffers {
  pos: number[];
  norm: number[];
  col: number[];
  uv: number[];
  meta: number[];
}

export function createBuildingStyleBuffers(): BuildingStyleBuffers {
  return { pos: [], norm: [], col: [], uv: [], meta: [] };
}

export function polygonSignedArea(points: readonly (readonly [number, number])[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[(i + 1) % points.length];
    area += x1 * z2 - x2 * z1;
  }
  return area * 0.5;
}

export function computeBuildingMicroInset(buildingId: number, buildingHeight: number): number {
  const hashBucket = ((Math.abs(buildingId) * 2654435761) >>> 0) % 97;
  const hBucket = Math.round(buildingHeight * 10) % 11;
  return 0.015 + hashBucket * 0.0011 + hBucket * 0.0022;
}

/**
 * Applies a deterministic sub-decimeter inward micro-inset (1.5 cm – 16.5 cm) per building ID
 * so coplanar OSM building / building:part walls never Z-fight in the depth buffer.
 * Prunes sub-30cm OSM micro-edges first so chamfered corners never skip separation.
 */
export function applyBuildingMicroInset(
  ring: readonly (readonly [number, number])[],
  signedArea: number,
  buildingId: number,
  buildingHeight: number,
  insetOverride?: number
): readonly (readonly [number, number])[] {
  if (ring.length < 3 || Math.abs(signedArea) < 10) {
    return ring;
  }

  // Prune consecutive near-duplicate vertices (< 0.30 m) common in OSM building:part joins
  const cleaned: [number, number][] = [];
  for (let i = 0; i < ring.length; i++) {
    const pt = ring[i];
    if (cleaned.length === 0) {
      cleaned.push([pt[0], pt[1]]);
      continue;
    }
    const prev = cleaned[cleaned.length - 1];
    if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= 0.3) {
      cleaned.push([pt[0], pt[1]]);
    }
  }
  if (cleaned.length >= 3) {
    const first = cleaned[0];
    const last = cleaned[cleaned.length - 1];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.3) {
      cleaned.pop();
    }
  }
  const src = cleaned.length >= 3 ? cleaned : ring;
  const n = src.length;

  const inset = insetOverride ?? computeBuildingMicroInset(buildingId, buildingHeight);
  const outSign = signedArea >= 0 ? 1 : -1;

  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const prev = src[(i - 1 + n) % n];
    const curr = src[i];
    const next = src[(i + 1) % n];

    const d1x = curr[0] - prev[0];
    const d1z = curr[1] - prev[1];
    const l1 = Math.hypot(d1x, d1z);
    const in1x = l1 > 1e-4 ? -(d1z / l1) * outSign : 0;
    const in1z = l1 > 1e-4 ? (d1x / l1) * outSign : 0;

    const d2x = next[0] - curr[0];
    const d2z = next[1] - curr[1];
    const l2 = Math.hypot(d2x, d2z);
    const in2x = l2 > 1e-4 ? -(d2z / l2) * outSign : in1x;
    const in2z = l2 > 1e-4 ? (d2x / l2) * outSign : in1z;

    let mx = in1x + in2x;
    let mz = in1z + in2z;
    const mLen = Math.hypot(mx, mz);
    if (mLen < 0.35) {
      mx = l1 >= l2 ? in1x : in2x;
      mz = l1 >= l2 ? in1z : in2z;
      const fbLen = Math.hypot(mx, mz);
      if (fbLen > 1e-4) {
        mx /= fbLen;
        mz /= fbLen;
      }
    } else {
      mx /= mLen;
      mz /= mLen;
    }
    const shift = Math.min(0.15, inset);
    out.push([curr[0] + mx * shift, curr[1] + mz * shift]);
  }
  return out;
}

export function classifyBuildingStyle(b: OsmBuilding): BuildingFacadeStyle {
  const t = b.buildingType;
  const h = b.heightMeters;
  if (t === 'industrial' || t === 'warehouse' || t === 'manufacture' || t === 'garage') {
    return 'industrial';
  }
  if (t === 'commercial' || t === 'retail' || t === 'office' || t === 'mall' || t === 'hotel') {
    return 'modern';
  }
  if (h >= 15.5 || (t === 'apartments' && b.id % 3 !== 0)) {
    return h >= 13.5 ? 'panelak' : 'historic';
  }
  return b.id % 7 === 0 && h > 11 ? 'modern' : 'historic';
}

/**
 * Natural Central European / Ostrava facade color palette calibrated to avoid
 * daytime highlight clipping under ACES Filmic tone mapping + HDRI IBL.
 */
export function pickBuildingColor(b: OsmBuilding, style: BuildingFacadeStyle): THREE.Color {
  if (style === 'industrial') {
    const industrialPalette = [0x9e5645, 0x8b4c3d, 0x7d554b, 0xa8644f];
    return new THREE.Color(industrialPalette[b.id % industrialPalette.length]);
  }
  if (style === 'modern') {
    const modernPalette = [0x82909e, 0x939ba4, 0x8e867e, 0x748494];
    return new THREE.Color(modernPalette[b.id % modernPalette.length]);
  }
  if (style === 'panelak') {
    const panelPalette = [0x9fa5ab, 0x919aa4, 0xbba482, 0x8fa193, 0x8b99a8, 0xb18779, 0xa69d92];
    return new THREE.Color(panelPalette[b.id % panelPalette.length]);
  }
  // Historic Ostrava: warm ochre, red-terracotta brick, dusty cream, sage, slate-taupe
  if (b.heightMeters < 6) {
    const smallPalette = [0xb3a592, 0xa48c78, 0x959994, 0xb59578];
    return new THREE.Color(smallPalette[b.id % smallPalette.length]);
  }
  const historicPalette = [
    0xaa5e4b, // Ostrava brick terracotta
    0xb97c57, // Warm red-ochre
    0xc4a06b, // Mustard ochre
    0xbdb098, // Dusty warm cream
    0x9b9288, // Warm taupe grey
    0x8f9c92, // Muted sage plaster
    0xb27b6f, // Dusty rose terracotta
  ];
  return new THREE.Color(historicPalette[b.id % historicPalette.length]);
}

export function pickRoofColor(b: OsmBuilding, style: BuildingFacadeStyle): THREE.Color {
  if (style === 'historic') {
    const roofPalette = [0x8f4432, 0x793c2e, 0x434a54, 0x99503b, 0x4d635b];
    return new THREE.Color(roofPalette[b.id % roofPalette.length]);
  }
  if (style === 'industrial') {
    return new THREE.Color(b.id % 2 === 0 ? 0x414750 : 0x4e4844);
  }
  // Panelak & modern: dark tar/gravel membrane
  return new THREE.Color(b.id % 2 === 0 ? 0x4b515a : 0x575e68);
}

function isPointInPolygon2D(
  px: number,
  pz: number,
  ring: readonly (readonly [number, number])[]
): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    const intersect =
      zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function simplifyCollinearRing(
  ring: readonly (readonly [number, number])[]
): [number, number][] {
  const out: [number, number][] = [];
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const prev = ring[(i - 1 + n) % n];
    const curr = ring[i];
    const next = ring[(i + 1) % n];
    const ax = curr[0] - prev[0];
    const az = curr[1] - prev[1];
    const bx = next[0] - curr[0];
    const bz = next[1] - curr[1];
    const la = Math.hypot(ax, az);
    const lb = Math.hypot(bx, bz);
    if (la < 0.35 || lb < 0.35) continue;
    const dot = (ax * bx + az * bz) / (la * lb);
    if (dot > 0.992) continue; // Nearly collinear (< ~7 deg)
    out.push([curr[0], curr[1]]);
  }
  return out.length >= 3 ? out : ring.map((p) => [p[0], p[1]]);
}

function isStrictlyConvexRing(ring: readonly (readonly [number, number])[]): boolean {
  if (ring.length < 3) return false;
  let sign = 0;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % n];
    const [x2, z2] = ring[(i + 2) % n];
    const cross = (x1 - x0) * (z2 - z1) - (z1 - z0) * (x2 - x1);
    if (Math.abs(cross) < 1e-4) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (sign !== s) return false;
  }
  return sign !== 0;
}

function pushTriWithNormalCheck(
  buf: BuildingStyleBuffers,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  expectedNySign: number,
  col: THREE.Color,
  uvScaleX: number,
  uvScaleY: number,
  meta: readonly [number, number, number]
): void {
  const e1x = bx - ax;
  const e1y = by - ay;
  const e1z = bz - az;
  const e2x = cx - ax;
  const e2y = cy - ay;
  const e2z = cz - az;
  let nx = e1y * e2z - e1z * e2y;
  let ny = e1z * e2x - e1x * e2z;
  let nz = e1x * e2y - e1y * e2x;
  const len = Math.hypot(nx, ny, nz);
  if (len < 1e-6) return;
  nx /= len;
  ny /= len;
  nz /= len;

  let p2x = bx;
  let p2y = by;
  let p2z = bz;
  let p3x = cx;
  let p3y = cy;
  let p3z = cz;
  if (expectedNySign !== 0 && ny * expectedNySign < 0) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
    p2x = cx;
    p2y = cy;
    p2z = cz;
    p3x = bx;
    p3y = by;
    p3z = bz;
  }

  buf.pos.push(ax, ay, az, p2x, p2y, p2z, p3x, p3y, p3z);
  buf.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  const shade = 0.88 + 0.12 * Math.max(-0.5, nx * 0.55 + nz * 0.75 + ny * 0.35);
  const r = Math.min(1, col.r * shade);
  const g = Math.min(1, col.g * shade);
  const b = Math.min(1, col.b * shade);
  buf.col.push(r, g, b, r, g, b, r, g, b);
  buf.uv.push(
    ax * uvScaleX,
    az * uvScaleY,
    p2x * uvScaleX,
    p2z * uvScaleY,
    p3x * uvScaleX,
    p3z * uvScaleY
  );
  buf.meta.push(meta[0], meta[1], meta[2], meta[0], meta[1], meta[2], meta[0], meta[1], meta[2]);
}

function appendVerticalQuad(
  buf: BuildingStyleBuffers,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  y0: number,
  y1: number,
  outNx: number,
  outNz: number,
  col: THREE.Color,
  meta: readonly [number, number, number]
): void {
  const dx = bx - ax;
  const dz = bz - az;
  const len = Math.hypot(dx, dz);
  if (len < 0.05 || y1 <= y0) return;

  // Ensure (P1 - P0) x +Y aligns with (outNx, outNz)
  const align = dx * outNz - dz * outNx;
  const x0 = align >= 0 ? ax : bx;
  const z0 = align >= 0 ? az : bz;
  const x1 = align >= 0 ? bx : ax;
  const z1 = align >= 0 ? bz : az;

  const u0 = 0;
  const u1 = len / 12.0;
  const v0 = y0 / 12.8;
  const v1 = y1 / 12.8;

  buf.pos.push(x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z0);
  for (let k = 0; k < 6; k++) {
    buf.norm.push(outNx, 0, outNz);
    buf.meta.push(meta[0], meta[1], meta[2]);
  }
  const shade = 0.92 + 0.08 * (outNx * 0.6 + outNz * 0.8);
  const r = Math.min(1, col.r * shade);
  const g = Math.min(1, col.g * shade);
  const b = Math.min(1, col.b * shade);
  for (let k = 0; k < 6; k++) {
    buf.col.push(r, g, b);
  }
  buf.uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
}

function appendSolidBox(
  wallBuf: BuildingStyleBuffers,
  roofBuf: BuildingStyleBuffers,
  cx: number,
  cz: number,
  halfW: number,
  halfD: number,
  y0: number,
  y1: number,
  wallCol: THREE.Color,
  roofCol: THREE.Color,
  meta: readonly [number, number, number]
): void {
  const xMin = cx - halfW;
  const xMax = cx + halfW;
  const zMin = cz - halfD;
  const zMax = cz + halfD;
  appendVerticalQuad(wallBuf, xMin, zMax, xMax, zMax, y0, y1, 0, 1, wallCol, meta);
  appendVerticalQuad(wallBuf, xMax, zMin, xMin, zMin, y0, y1, 0, -1, wallCol, meta);
  appendVerticalQuad(wallBuf, xMax, zMax, xMax, zMin, y0, y1, 1, 0, wallCol, meta);
  appendVerticalQuad(wallBuf, xMin, zMin, xMin, zMax, y0, y1, -1, 0, wallCol, meta);
  // Top cap
  pushTriWithNormalCheck(
    roofBuf,
    xMin,
    y1,
    zMin,
    xMax,
    y1,
    zMax,
    xMax,
    y1,
    zMin,
    1,
    roofCol,
    0.12,
    0.12,
    meta
  );
  pushTriWithNormalCheck(
    roofBuf,
    xMin,
    y1,
    zMin,
    xMin,
    y1,
    zMax,
    xMax,
    y1,
    zMax,
    1,
    roofCol,
    0.12,
    0.12,
    meta
  );
}

function appendPerimeterParapetOrCornice(
  ring: readonly (readonly [number, number])[],
  signedArea: number,
  y0: number,
  y1: number,
  innerOffset: number,
  outerOffset: number,
  wallBuf: BuildingStyleBuffers,
  roofBuf: BuildingStyleBuffers,
  trimCol: THREE.Color,
  capCol: THREE.Color,
  meta: readonly [number, number, number]
): void {
  const outSign = signedArea >= 0 ? 1 : -1;
  const n = ring.length;

  for (let i = 0; i < n; i++) {
    const [ax, az] = ring[i];
    const [bx, bz] = ring[(i + 1) % n];
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 1.2) continue;

    const nx = (dz / len) * outSign;
    const nz = (-dx / len) * outSign;

    const oAx = ax + nx * outerOffset;
    const oAz = az + nz * outerOffset;
    const oBx = bx + nx * outerOffset;
    const oBz = bz + nz * outerOffset;

    const iAx = ax - nx * innerOffset;
    const iAz = az - nz * innerOffset;
    const iBx = bx - nx * innerOffset;
    const iBz = bz - nz * innerOffset;

    // Outer face, inner face, and top coping
    appendVerticalQuad(wallBuf, oAx, oAz, oBx, oBz, y0, y1, nx, nz, trimCol, meta);
    appendVerticalQuad(wallBuf, iBx, iBz, iAx, iAz, y0, y1, -nx, -nz, trimCol, meta);
    pushTriWithNormalCheck(
      roofBuf,
      oAx,
      y1,
      oAz,
      iBx,
      y1,
      iBz,
      oBx,
      y1,
      oBz,
      1,
      capCol,
      0.12,
      0.12,
      meta
    );
    pushTriWithNormalCheck(
      roofBuf,
      oAx,
      y1,
      oAz,
      iAx,
      y1,
      iAz,
      iBx,
      y1,
      iBz,
      1,
      capCol,
      0.12,
      0.12,
      meta
    );
  }
}

function appendHistoricPitchedRoof(
  ring: readonly (readonly [number, number])[],
  signedArea: number,
  buildingHeight: number,
  roofBuf: BuildingStyleBuffers,
  wallBuf: BuildingStyleBuffers,
  roofCol: THREE.Color,
  chimneyCol: THREE.Color,
  seed: number
): boolean {
  const simplified = simplifyCollinearRing(ring);
  if (simplified.length < 3 || simplified.length > 8 || !isStrictlyConvexRing(simplified)) {
    return false;
  }

  const outSign = signedArea >= 0 ? 1 : -1;
  const n = simplified.length;
  const eavePts: [number, number][] = [];
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < n; i++) {
    cx += simplified[i][0];
    cz += simplified[i][1];
    const prev = simplified[(i - 1 + n) % n];
    const curr = simplified[i];
    const next = simplified[(i + 1) % n];

    const d1x = curr[0] - prev[0];
    const d1z = curr[1] - prev[1];
    const l1 = Math.hypot(d1x, d1z) || 1;
    const n1x = (d1z / l1) * outSign;
    const n1z = (-d1x / l1) * outSign;

    const d2x = next[0] - curr[0];
    const d2z = next[1] - curr[1];
    const l2 = Math.hypot(d2x, d2z) || 1;
    const n2x = (d2z / l2) * outSign;
    const n2z = (-d2x / l2) * outSign;

    let mx = n1x + n2x;
    let mz = n1z + n2z;
    const mLen = Math.hypot(mx, mz);
    if (mLen > 0.25) {
      mx /= mLen;
      mz /= mLen;
    } else {
      mx = n1x;
      mz = n1z;
    }
    eavePts.push([curr[0] + mx * 0.34, curr[1] + mz * 0.34]);
  }
  cx /= n;
  cz /= n;

  const eaveY = buildingHeight + 0.02;
  const metaZero: readonly [number, number, number] = [0, seed, 0];

  // For 4-vertex quads, build a true ridge + hipped roof along the longest edge
  if (n === 4) {
    let bestEdge = 0;
    let bestLen = 0;
    for (let i = 0; i < 4; i++) {
      const a = eavePts[i];
      const b = eavePts[(i + 1) % 4];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l > bestLen) {
        bestLen = l;
        bestEdge = i;
      }
    }
    const pA = eavePts[bestEdge];
    const pB = eavePts[(bestEdge + 1) % 4];
    const ux = (pB[0] - pA[0]) / (bestLen || 1);
    const uz = (pB[1] - pA[1]) / (bestLen || 1);
    const vx = -uz;
    const vz = ux;

    let minU = Infinity;
    let maxU = -Infinity;
    let minV = Infinity;
    let maxV = -Infinity;
    for (const [px, pz] of eavePts) {
      const du = (px - cx) * ux + (pz - cz) * uz;
      const dv = (px - cx) * vx + (pz - cz) * vz;
      if (du < minU) minU = du;
      if (du > maxU) maxU = du;
      if (dv < minV) minV = dv;
      if (dv > maxV) maxV = dv;
    }
    const spanU = maxU - minU;
    const spanV = maxV - minV;
    if (spanU >= 4.5 && spanV >= 4.0) {
      const ridgeH = Math.max(1.35, Math.min(3.6, spanV * 0.25));
      const ridgeY = eaveY + ridgeH;
      const inset = Math.min(spanU * 0.34, spanV * 0.42);
      if (spanU - 2 * inset > 1.2) {
        const r1x = cx + ux * (minU + inset);
        const r1z = cz + uz * (minU + inset);
        const r2x = cx + ux * (maxU - inset);
        const r2z = cz + uz * (maxU - inset);

        // Sort corners around the ridge into 2 long-side quads and 2 end hip triangles
        const c0 = eavePts[bestEdge];
        const c1 = eavePts[(bestEdge + 1) % 4];
        const c2 = eavePts[(bestEdge + 2) % 4];
        const c3 = eavePts[(bestEdge + 3) % 4];

        // Determine which ridge endpoint is closer to c0 vs c1
        const d01 = Math.hypot(c0[0] - r1x, c0[1] - r1z);
        const d02 = Math.hypot(c0[0] - r2x, c0[1] - r2z);
        const [raX, raZ, rbX, rbZ] = d01 <= d02 ? [r1x, r1z, r2x, r2z] : [r2x, r2z, r1x, r1z];

        // Long side 1: c0 - c1 - rb - ra
        pushTriWithNormalCheck(roofBuf, c0[0], eaveY, c0[1], c1[0], eaveY, c1[1], rbX, ridgeY, rbZ, 1, roofCol, 0.14, 0.14, metaZero);
        pushTriWithNormalCheck(roofBuf, c0[0], eaveY, c0[1], rbX, ridgeY, rbZ, raX, ridgeY, raZ, 1, roofCol, 0.14, 0.14, metaZero);
        // End hip 1: c1 - c2 - rb
        pushTriWithNormalCheck(roofBuf, c1[0], eaveY, c1[1], c2[0], eaveY, c2[1], rbX, ridgeY, rbZ, 1, roofCol, 0.14, 0.14, metaZero);
        // Long side 2: c2 - c3 - ra - rb
        pushTriWithNormalCheck(roofBuf, c2[0], eaveY, c2[1], c3[0], eaveY, c3[1], raX, ridgeY, raZ, 1, roofCol, 0.14, 0.14, metaZero);
        pushTriWithNormalCheck(roofBuf, c2[0], eaveY, c2[1], raX, ridgeY, raZ, rbX, ridgeY, rbZ, 1, roofCol, 0.14, 0.14, metaZero);
        // End hip 2: c3 - c0 - ra
        pushTriWithNormalCheck(roofBuf, c3[0], eaveY, c3[1], c0[0], eaveY, c0[1], raX, ridgeY, raZ, 1, roofCol, 0.14, 0.14, metaZero);

        // Brick chimney near ridge
        const chX = raX * 0.65 + rbX * 0.35;
        const chZ = raZ * 0.65 + rbZ * 0.35;
        appendSolidBox(
          wallBuf,
          roofBuf,
          chX,
          chZ,
          0.32,
          0.32,
          eaveY + ridgeH * 0.45,
          ridgeY + 0.75,
          chimneyCol,
          chimneyCol,
          metaZero
        );
        return true;
      }
    }
  }

  // General convex polygon (3..8 vertices): hipped roof meeting at interior centroid
  let minRadius = Infinity;
  for (const [px, pz] of eavePts) {
    const r = Math.hypot(px - cx, pz - cz);
    if (r < minRadius) minRadius = r;
  }
  const apexH = Math.max(1.2, Math.min(3.4, minRadius * 0.34));
  const apexY = eaveY + apexH;
  for (let i = 0; i < n; i++) {
    const a = eavePts[i];
    const b = eavePts[(i + 1) % n];
    pushTriWithNormalCheck(roofBuf, a[0], eaveY, a[1], b[0], eaveY, b[1], cx, apexY, cz, 1, roofCol, 0.14, 0.14, metaZero);
  }
  appendSolidBox(
    wallBuf,
    roofBuf,
    cx,
    cz,
    0.3,
    0.3,
    eaveY + apexH * 0.5,
    apexY + 0.65,
    chimneyCol,
    chimneyCol,
    metaZero
  );
  return true;
}

/**
 * Adds style-appropriate 3D architectural roofline details (pitched/hipped roofs,
 * eave cornices, flat-roof attic parapets, rooftop elevator penthouses, and chimneys)
 * directly into the merged per-chunk wall and roof buffers (0 extra draw calls).
 * Returns true if a pitched roof replaced the flat top cap.
 */
export function appendBuildingArchitecture(
  ring: readonly (readonly [number, number])[],
  signedArea: number,
  style: BuildingFacadeStyle,
  buildingHeight: number,
  wallBuf: BuildingStyleBuffers,
  roofBuf: BuildingStyleBuffers,
  baseWallCol: THREE.Color,
  roofCol: THREE.Color,
  seed: number
): boolean {
  const metaZero: readonly [number, number, number] = [0, seed, 0];

  if (style === 'historic') {
    const trimCol = baseWallCol.clone().multiplyScalar(0.86);
    // Projecting eave cornice under the roof
    appendPerimeterParapetOrCornice(
      ring,
      signedArea,
      Math.max(0.4, buildingHeight - 0.32),
      buildingHeight + 0.04,
      0.04,
      0.26,
      wallBuf,
      roofBuf,
      trimCol,
      roofCol,
      metaZero
    );
    const chimneyCol = new THREE.Color(0x88493b);
    return appendHistoricPitchedRoof(
      ring,
      signedArea,
      buildingHeight,
      roofBuf,
      wallBuf,
      roofCol,
      chimneyCol,
      seed
    );
  }

  if (style === 'panelak' || style === 'modern') {
    // Raised rooftop attic parapet (atika) around flat roof perimeter
    const atticCol = baseWallCol.clone().multiplyScalar(style === 'modern' ? 0.78 : 0.88);
    const capCol = roofCol.clone().multiplyScalar(1.08);
    appendPerimeterParapetOrCornice(
      ring,
      signedArea,
      buildingHeight - 0.05,
      buildingHeight + (style === 'modern' ? 0.52 : 0.44),
      0.34,
      0.04,
      wallBuf,
      roofBuf,
      atticCol,
      capCol,
      metaZero
    );

    // Rooftop elevator machine room / HVAC unit inside polygon bounds
    if (buildingHeight >= 10) {
      let cx = 0;
      let cz = 0;
      for (const [px, pz] of ring) {
        cx += px;
        cz += pz;
      }
      cx /= ring.length;
      cz /= ring.length;
      const hw = style === 'panelak' ? 1.5 : 1.7;
      const hd = style === 'panelak' ? 1.3 : 1.5;
      const cornersInside =
        isPointInPolygon2D(cx - hw - 0.5, cz - hd - 0.5, ring) &&
        isPointInPolygon2D(cx + hw + 0.5, cz - hd - 0.5, ring) &&
        isPointInPolygon2D(cx + hw + 0.5, cz + hd + 0.5, ring) &&
        isPointInPolygon2D(cx - hw - 0.5, cz + hd + 0.5, ring);
      if (cornersInside) {
        const mechH = style === 'panelak' ? 2.1 : 1.7;
        const mechCol = baseWallCol.clone().multiplyScalar(0.8);
        appendSolidBox(
          wallBuf,
          roofBuf,
          cx,
          cz,
          hw,
          hd,
          buildingHeight - 0.05,
          buildingHeight + mechH,
          mechCol,
          roofCol,
          metaZero
        );
      }
    }
    return false;
  }

  return false;
}
