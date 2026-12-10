import * as THREE from 'three';
import type { OsmBuilding, OsmChunk, OsmRoad, OsmStop, OsmTrack } from '../world/osmTypes.ts';

const TRACK_GAUGE = 1.435;
const HALF_GAUGE = TRACK_GAUGE * 0.5;
const SLEEPER_SPACING = 0.68;

// Shared materials per renderer lifetime so chunk unload never breaks other chunks
const sharedMaterials = {
  ballast: new THREE.MeshStandardMaterial({
    color: 0x57524b,
    roughness: 0.96,
    metalness: 0.04,
  }),
  rail: new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.34,
    metalness: 0.86,
  }),
  sleeper: new THREE.MeshStandardMaterial({
    color: 0x7c7870,
    roughness: 0.9,
    metalness: 0.05,
  }),
  road: new THREE.MeshStandardMaterial({
    color: 0x2c323b,
    roughness: 0.92,
    metalness: 0.05,
  }),
  building: new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.08,
  }),
  platform: new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.85,
    metalness: 0.05,
  }),
  shelterAccent: new THREE.MeshStandardMaterial({
    color: 0x0099b8,
    roughness: 0.4,
    metalness: 0.35,
  }),
  shelterGlass: new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.45,
  }),
};

interface RibbonSpec {
  readonly points: readonly (readonly [number, number])[];
  readonly halfWidth: number;
  readonly bottomY: number;
  readonly topY: number;
  readonly offsetLateral?: number;
}

function appendBoxRibbon(
  positions: number[],
  normals: number[],
  spec: RibbonSpec
): void {
  const { points, halfWidth, bottomY, topY, offsetLateral = 0 } = spec;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) {
      continue;
    }
    // Right-hand perpendicular in XZ plane
    const nx = -dz / len;
    const nz = dx / len;

    const cxA = ax + nx * offsetLateral;
    const czA = az + nz * offsetLateral;
    const cxB = bx + nx * offsetLateral;
    const czB = bz + nz * offsetLateral;

    const alx = cxA - nx * halfWidth;
    const alz = czA - nz * halfWidth;
    const arx = cxA + nx * halfWidth;
    const arz = czA + nz * halfWidth;

    const blx = cxB - nx * halfWidth;
    const blz = czB - nz * halfWidth;
    const brx = cxB + nx * halfWidth;
    const brz = czB + nz * halfWidth;

    const pushTri = (
      x1: number, y1: number, z1: number,
      x2: number, y2: number, z2: number,
      x3: number, y3: number, z3: number,
      unx: number, uny: number, unz: number
    ) => {
      positions.push(x1, y1, z1, x2, y2, z2, x3, y3, z3);
      normals.push(unx, uny, unz, unx, uny, unz, unx, uny, unz);
    };

    // Top face (+Y)
    pushTri(alx, topY, alz, blx, topY, blz, brx, topY, brz, 0, 1, 0);
    pushTri(alx, topY, alz, brx, topY, brz, arx, topY, arz, 0, 1, 0);

    // Left side (-N)
    pushTri(alx, bottomY, alz, blx, bottomY, blz, blx, topY, blz, -nx, 0, -nz);
    pushTri(alx, bottomY, alz, blx, topY, blz, alx, topY, alz, -nx, 0, -nz);

    // Right side (+N)
    pushTri(arx, topY, arz, brx, topY, brz, brx, bottomY, brz, nx, 0, nz);
    pushTri(arx, topY, arz, brx, bottomY, brz, arx, bottomY, arz, nx, 0, nz);
  }
}

function makeGeometryFromBuffers(positions: number[], normals: number[]): THREE.BufferGeometry | null {
  if (positions.length === 0) {
    return null;
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.computeBoundingSphere();
  return geom;
}

function buildTrackMeshes(tracks: readonly OsmTrack[], group: THREE.Group): void {
  if (tracks.length === 0) {
    return;
  }

  const ballastPos: number[] = [];
  const ballastNorm: number[] = [];
  const railPos: number[] = [];
  const railNorm: number[] = [];
  const sleeperTransforms: { x: number; z: number; angle: number }[] = [];

  for (const track of tracks) {
    appendBoxRibbon(ballastPos, ballastNorm, {
      points: track.points,
      halfWidth: 1.3,
      bottomY: 0.0,
      topY: 0.08,
    });
    appendBoxRibbon(railPos, railNorm, {
      points: track.points,
      halfWidth: 0.045,
      bottomY: 0.08,
      topY: 0.22,
      offsetLateral: -HALF_GAUGE,
    });
    appendBoxRibbon(railPos, railNorm, {
      points: track.points,
      halfWidth: 0.045,
      bottomY: 0.08,
      topY: 0.22,
      offsetLateral: HALF_GAUGE,
    });

    for (let i = 0; i < track.points.length - 1; i++) {
      const [ax, az] = track.points[i];
      const [bx, bz] = track.points[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 0.2) {
        continue;
      }
      const angle = Math.atan2(dx, dz);
      const count = Math.max(1, Math.floor(segLen / SLEEPER_SPACING));
      for (let s = 0; s < count; s++) {
        const t = (s + 0.5) / count;
        sleeperTransforms.push({
          x: ax + dx * t,
          z: az + dz * t,
          angle,
        });
      }
    }
  }

  const ballastGeom = makeGeometryFromBuffers(ballastPos, ballastNorm);
  if (ballastGeom) {
    const mesh = new THREE.Mesh(ballastGeom, sharedMaterials.ballast);
    mesh.receiveShadow = true;
    mesh.name = 'chunk-ballast';
    group.add(mesh);
  }

  const railGeom = makeGeometryFromBuffers(railPos, railNorm);
  if (railGeom) {
    const mesh = new THREE.Mesh(railGeom, sharedMaterials.rail);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'chunk-rails';
    group.add(mesh);
  }

  if (sleeperTransforms.length > 0) {
    const sleeperGeom = new THREE.BoxGeometry(2.15, 0.09, 0.22);
    const instanced = new THREE.InstancedMesh(
      sleeperGeom,
      sharedMaterials.sleeper,
      sleeperTransforms.length
    );
    instanced.receiveShadow = true;
    instanced.name = 'chunk-sleepers';
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperTransforms.length; i++) {
      const tr = sleeperTransforms[i];
      dummy.position.set(tr.x, 0.085, tr.z);
      dummy.rotation.set(0, tr.angle, 0);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
    group.add(instanced);
  }
}

function getRoadHalfWidth(highway: string): number {
  switch (highway) {
    case 'primary':
      return 4.2;
    case 'secondary':
      return 3.5;
    case 'tertiary':
      return 3.0;
    case 'pedestrian':
      return 2.2;
    default:
      return 2.6;
  }
}

function buildRoadMesh(roads: readonly OsmRoad[], group: THREE.Group): void {
  if (roads.length === 0) {
    return;
  }
  const pos: number[] = [];
  const norm: number[] = [];
  for (const road of roads) {
    appendBoxRibbon(pos, norm, {
      points: road.points,
      halfWidth: getRoadHalfWidth(road.highway),
      bottomY: 0.0,
      topY: 0.025,
    });
  }
  const geom = makeGeometryFromBuffers(pos, norm);
  if (geom) {
    const mesh = new THREE.Mesh(geom, sharedMaterials.road);
    mesh.receiveShadow = true;
    mesh.name = 'chunk-roads';
    group.add(mesh);
  }
}

function pickBuildingColor(building: OsmBuilding): THREE.Color {
  const btype = building.buildingType;
  const h = building.heightMeters;
  if (btype === 'industrial' || btype === 'warehouse' || btype === 'manufacture') {
    return new THREE.Color().setHSL(0.06, 0.14, 0.34 + (building.id % 4) * 0.03);
  }
  if (btype === 'commercial' || btype === 'retail' || btype === 'office' || h > 22) {
    // Modern Karolina glass & steel tone
    return new THREE.Color().setHSL(0.56, 0.18, 0.56 + (building.id % 3) * 0.04);
  }
  // Historic / urban Ostrava facades
  const palette = [0xd6c7b2, 0xcab8a2, 0xb8ab9b, 0xd4b698, 0xa8b3bd];
  return new THREE.Color(palette[building.id % palette.length]);
}

function polygonSignedArea(points: readonly (readonly [number, number])[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[(i + 1) % points.length];
    area += x1 * z2 - x2 * z1;
  }
  return area * 0.5;
}

function buildBuildingsMesh(buildings: readonly OsmBuilding[], group: THREE.Group): void {
  if (buildings.length === 0) {
    return;
  }
  const posList: number[] = [];
  const normList: number[] = [];
  const colorList: number[] = [];

  for (const b of buildings) {
    if (b.points.length < 3) {
      continue;
    }
    // Remove closing duplicate if present
    const ring =
      b.points.length > 3 &&
      Math.hypot(
        b.points[0][0] - b.points[b.points.length - 1][0],
        b.points[0][1] - b.points[b.points.length - 1][1]
      ) < 0.05
        ? b.points.slice(0, -1)
        : b.points;

    if (ring.length < 3 || Math.abs(polygonSignedArea(ring)) < 4) {
      continue;
    }

    const shape = new THREE.Shape();
    shape.moveTo(ring[0][0], -ring[0][1]);
    for (let i = 1; i < ring.length; i++) {
      shape.lineTo(ring[i][0], -ring[i][1]);
    }
    shape.closePath();

    const extrudeDepth = Math.max(3, b.heightMeters) + 0.6;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: false,
      steps: 1,
    });
    // Map Shape (x, -z) + Extrude (0..depth) -> World (x, -0.6..height, z)
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, -0.6, 0);

    const nonIdx = geom.index ? geom.toNonIndexed() : geom;
    const posAttr = nonIdx.getAttribute('position');
    const normAttr = nonIdx.getAttribute('normal');
    if (posAttr && normAttr) {
      const col = pickBuildingColor(b);
      for (let i = 0; i < posAttr.count; i++) {
        posList.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
        normList.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
        colorList.push(col.r, col.g, col.b);
      }
    }
    geom.dispose();
    if (nonIdx !== geom) {
      nonIdx.dispose();
    }
  }

  if (posList.length === 0) {
    return;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(posList, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normList, 3));
  merged.setAttribute('color', new THREE.Float32BufferAttribute(colorList, 3));
  merged.computeBoundingSphere();

  const mesh = new THREE.Mesh(merged, sharedMaterials.building);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'chunk-buildings';
  group.add(mesh);
}

function findStopTrackTangent(stop: OsmStop, tracks: readonly OsmTrack[]): { angle: number; nx: number; nz: number } {
  let bestDistSq = Infinity;
  let bestAngle = 0;
  let bestNx = 1;
  let bestNz = 0;

  for (const track of tracks) {
    for (let i = 0; i < track.points.length - 1; i++) {
      const [ax, az] = track.points[i];
      const [bx, bz] = track.points[i + 1];
      const abx = bx - ax;
      const abz = bz - az;
      const lenSq = abx * abx + abz * abz;
      if (lenSq < 1e-4) {
        continue;
      }
      const t = Math.max(0, Math.min(1, ((stop.x - ax) * abx + (stop.z - az) * abz) / lenSq));
      const px = ax + abx * t;
      const pz = az + abz * t;
      const dSq = (stop.x - px) ** 2 + (stop.z - pz) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        const len = Math.sqrt(lenSq);
        bestAngle = Math.atan2(abx, abz);
        bestNx = -abz / len;
        bestNz = abx / len;
      }
    }
  }
  return { angle: bestAngle, nx: bestNx, nz: bestNz };
}

function buildStopMeshes(stops: readonly OsmStop[], tracks: readonly OsmTrack[], group: THREE.Group): void {
  const seenPos: OsmStop[] = [];
  for (const stop of stops) {
    if (!stop.name) {
      continue;
    }
    const tooClose = seenPos.some(
      (other) => Math.hypot(other.x - stop.x, other.z - stop.z) < 8
    );
    if (tooClose) {
      continue;
    }
    seenPos.push(stop);

    const { angle } = findStopTrackTangent(stop, tracks);
    const stopGroup = new THREE.Group();
    stopGroup.position.set(stop.x, 0, stop.z);
    stopGroup.rotation.y = angle;

    // Platform anchored below ground (y = -0.15..+0.28)
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.43, 24),
      sharedMaterials.platform
    );
    platform.position.set(0, 0.065, 0);
    platform.receiveShadow = true;
    stopGroup.add(platform);

    // DPO shelter roof + back glass
    const shelterRoof = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.1, 4.2),
      sharedMaterials.shelterAccent
    );
    shelterRoof.position.set(0, 2.55, 0);
    shelterRoof.castShadow = true;
    stopGroup.add(shelterRoof);

    const shelterGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 2.25, 4.0),
      sharedMaterials.shelterGlass
    );
    shelterGlass.position.set(0.6, 1.4, 0);
    stopGroup.add(shelterGlass);

    // Stop totem post
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.8, 0.14),
      sharedMaterials.shelterAccent
    );
    post.position.set(0, 1.4, 9.5);
    stopGroup.add(post);

    group.add(stopGroup);
  }
}

export function buildChunkGroup(key: string, chunk: OsmChunk): THREE.Group {
  const group = new THREE.Group();
  group.name = `chunk-${key}`;
  buildRoadMesh(chunk.roads, group);
  buildTrackMeshes(chunk.tracks, group);
  buildStopMeshes(chunk.stops, chunk.tracks, group);
  buildBuildingsMesh(chunk.buildings, group);
  return group;
}

export function disposeChunkGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry.dispose();
    }
  });
}
