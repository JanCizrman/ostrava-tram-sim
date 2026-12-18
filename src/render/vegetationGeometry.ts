import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type TreeArchetype = 'broadleaf' | 'columnar';

function jitterSphereVertices(geom: THREE.BufferGeometry, seed: number, amp = 0.18): THREE.BufferGeometry {
  const pos = geom.getAttribute('position');
  if (!pos) return geom;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const h = Math.sin(x * 7.3 + y * 11.7 + z * 5.9 + seed * 3.1);
    const k = 1 + h * amp;
    pos.setXYZ(i, x * k, y * (1 + h * amp * 0.65), z * k);
  }
  geom.computeVertexNormals();
  return geom;
}

function makeBranch(
  rTop: number,
  rBot: number,
  len: number,
  tiltX: number,
  rotY: number,
  baseY: number
): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, 5);
  g.translate(0, len * 0.5, 0);
  g.rotateX(tiltX);
  g.rotateY(rotY);
  g.translate(0, baseY, 0);
  return g;
}

export function createTreeTrunkGeometry(archetype: TreeArchetype): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  if (archetype === 'broadleaf') {
    const main = new THREE.CylinderGeometry(0.11, 0.23, 2.75, 6);
    main.translate(0, 1.32, 0);
    parts.push(main);
    parts.push(makeBranch(0.045, 0.095, 1.6, 0.58, 0.2, 2.05));
    parts.push(makeBranch(0.045, 0.095, 1.5, 0.62, 2.3, 2.15));
    parts.push(makeBranch(0.04, 0.085, 1.4, 0.52, 4.35, 2.25));
  } else {
    const main = new THREE.CylinderGeometry(0.085, 0.17, 3.25, 6);
    main.translate(0, 1.58, 0);
    parts.push(main);
    parts.push(makeBranch(0.035, 0.075, 1.35, 0.42, 0.9, 2.2));
    parts.push(makeBranch(0.035, 0.075, 1.3, 0.44, 4.0, 2.45));
  }
  const merged = mergeGeometries(parts, false) ?? parts[0];
  for (const p of parts) {
    if (p !== merged) p.dispose();
  }
  return merged;
}

export function createTreeCrownGeometry(archetype: TreeArchetype): THREE.BufferGeometry {
  const lobes: THREE.BufferGeometry[] = [];

  if (archetype === 'broadleaf') {
    const specs: readonly [number, number, number, number, number, number, number][] = [
      // [radius, sx, sy, sz, x, y, z]
      [1.35, 1.25, 0.85, 1.2, 0.0, 3.65, 0.0],
      [1.12, 1.18, 0.78, 1.1, -1.05, 3.15, 0.55],
      [1.15, 1.15, 0.82, 1.15, 1.02, 3.3, -0.48],
      [1.02, 1.2, 0.76, 1.08, 0.28, 3.05, 1.02],
      [0.98, 1.12, 0.78, 1.15, -0.42, 3.35, -0.95],
      [0.95, 1.1, 0.85, 1.1, 0.15, 4.35, 0.08],
    ];
    specs.forEach(([r, sx, sy, sz, x, y, z], idx) => {
      const g = new THREE.IcosahedronGeometry(r, 1);
      g.scale(sx, sy, sz);
      jitterSphereVertices(g, idx + 1, 0.19);
      g.translate(x, y, z);
      lobes.push(g);
    });
  } else {
    const specs: readonly [number, number, number, number, number, number, number][] = [
      [1.12, 1.05, 0.95, 1.05, 0.0, 2.75, 0.0],
      [0.98, 1.02, 1.05, 0.98, 0.18, 3.55, -0.14],
      [0.84, 0.95, 1.08, 0.95, -0.15, 4.35, 0.16],
      [0.64, 0.9, 1.15, 0.9, 0.04, 5.1, -0.04],
    ];
    specs.forEach(([r, sx, sy, sz, x, y, z], idx) => {
      const g = new THREE.IcosahedronGeometry(r, 1);
      g.scale(sx, sy, sz);
      jitterSphereVertices(g, idx + 11, 0.2);
      g.translate(x, y, z);
      lobes.push(g);
    });
  }

  const merged = mergeGeometries(lobes, false) ?? lobes[0];
  for (const l of lobes) {
    if (l !== merged) l.dispose();
  }
  return merged;
}

export function createShrubGeometry(): THREE.BufferGeometry {
  const lobes: THREE.BufferGeometry[] = [];
  const specs: readonly [number, number, number, number, number, number][] = [
    [0.52, 1.25, 0.72, 0.0, 0.34, 0.0],
    [0.44, 1.15, 0.68, -0.45, 0.26, 0.24],
    [0.42, 1.18, 0.65, 0.44, 0.25, -0.2],
    [0.36, 1.1, 0.7, 0.1, 0.28, 0.38],
  ];
  specs.forEach(([r, sx, sy, x, y, z], idx) => {
    const g = new THREE.IcosahedronGeometry(r, 0);
    g.scale(sx, sy, sx);
    jitterSphereVertices(g, idx + 25, 0.16);
    g.translate(x, y, z);
    lobes.push(g);
  });
  const merged = mergeGeometries(lobes, false) ?? lobes[0];
  for (const l of lobes) {
    if (l !== merged) l.dispose();
  }
  return merged;
}

/**
 * Adds subtle vertical self-shadowing / canopy top highlight so tree crowns
 * look layered and grounded instead of uniformly lit spheres.
 */
export function applyTreeCrownShader(material: THREE.MeshStandardMaterial): void {
  material.customProgramCacheKey = () => 'ostrava-tree-crown-v1';
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vCrownLocalY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrownLocalY = position.y;');

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vCrownLocalY;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float crownShade = mix(0.66, 1.14, smoothstep(0.15, 4.6, vCrownLocalY));
diffuseColor.rgb *= crownShade;`
      );
  };
}
