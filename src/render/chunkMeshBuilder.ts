import * as THREE from 'three';
import type { OsmBuilding, OsmChunk, OsmRoad, OsmStop, OsmTrack } from '../world/osmTypes.ts';
import {
  computeCatenaryPoles,
  computeStopPlatforms,
  getRoadHalfWidth,
  minDistancePointToTracks,
  minRoadClearance,
  type PlacedCatenaryPole,
  type PlacedPlatform,
} from '../world/stopPlacement.ts';

const TRACK_GAUGE = 1.435;
const HALF_GAUGE = TRACK_GAUGE * 0.5;
const SLEEPER_SPACING = 0.68;

// Shared materials per renderer lifetime so chunk unload never breaks other chunks
const sharedMaterials = {
  ballast: new THREE.MeshStandardMaterial({
    color: 0x5d574f,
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
  roadAsphalt: new THREE.MeshStandardMaterial({
    color: 0x333a45,
    roughness: 0.9,
    metalness: 0.04,
  }),
  roadSidewalk: new THREE.MeshStandardMaterial({
    color: 0x878d96,
    roughness: 0.94,
    metalness: 0.02,
  }),
  roadPedestrian: new THREE.MeshStandardMaterial({
    color: 0x767c85,
    roughness: 0.92,
    metalness: 0.03,
  }),
  laneMarking: new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    roughness: 0.85,
    metalness: 0.02,
  }),
  building: new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.08,
    emissive: 0x1e1b14,
    emissiveIntensity: 0.0,
  }),
  buildingEdge: new THREE.LineBasicMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.28,
  }),
  platform: new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.85,
    metalness: 0.05,
  }),
  platformEdge: new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.72,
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
    emissive: 0xfef3c7,
    emissiveIntensity: 0.0,
  }),
  catenaryPole: new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.52,
    metalness: 0.55,
  }),
  catenaryWire: new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.7,
    side: THREE.DoubleSide,
  }),
  streetLampBulb: new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde047,
    emissiveIntensity: 0.1,
    roughness: 0.25,
  }),
};

export function setChunkNightFactor(factor: number): void {
  const n = Math.max(0, Math.min(1, factor));
  sharedMaterials.streetLampBulb.emissiveIntensity = 0.1 + n * 3.0;
  sharedMaterials.shelterGlass.emissiveIntensity = n * 0.42;
  sharedMaterials.building.emissiveIntensity = n * 0.35;
}

export interface RibbonSpec {
  readonly points: readonly (readonly [number, number])[];
  readonly halfWidth: number;
  readonly bottomY: number;
  readonly topY: number;
  readonly offsetLateral?: number;
  readonly includeBottom?: boolean;
}

export function appendBoxRibbon(
  positions: number[],
  normals: number[],
  spec: RibbonSpec
): void {
  const {
    points,
    halfWidth,
    bottomY,
    topY,
    offsetLateral = 0,
    includeBottom = false,
  } = spec;
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) {
      continue;
    }
    // Right-hand perpendicular in XZ plane: T x N = -Y, so N x T = +Y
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
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      x3: number,
      y3: number,
      z3: number,
      unx: number,
      uny: number,
      unz: number
    ) => {
      positions.push(x1, y1, z1, x2, y2, z2, x3, y3, z3);
      normals.push(unx, uny, unz, unx, uny, unz, unx, uny, unz);
    };

    // Top face (+Y, CCW viewed from above)
    pushTri(alx, topY, alz, brx, topY, brz, blx, topY, blz, 0, 1, 0);
    pushTri(alx, topY, alz, arx, topY, arz, brx, topY, brz, 0, 1, 0);

    if (includeBottom) {
      // Bottom face (-Y, CCW viewed from below)
      pushTri(alx, bottomY, alz, blx, bottomY, blz, brx, bottomY, brz, 0, -1, 0);
      pushTri(alx, bottomY, alz, brx, bottomY, brz, arx, bottomY, arz, 0, -1, 0);
    }

    // Left side (-N)
    pushTri(alx, bottomY, alz, blx, topY, blz, blx, bottomY, blz, -nx, 0, -nz);
    pushTri(alx, bottomY, alz, alx, topY, alz, blx, topY, blz, -nx, 0, -nz);

    // Right side (+N)
    pushTri(arx, bottomY, arz, brx, bottomY, brz, brx, topY, brz, nx, 0, nz);
    pushTri(arx, bottomY, arz, brx, topY, brz, arx, topY, arz, nx, 0, nz);
  }
}

function appendFlatDisc(
  positions: number[],
  normals: number[],
  cx: number,
  cz: number,
  radius: number,
  y: number,
  segments = 10
): void {
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    const x0 = cx + Math.cos(a0) * radius;
    const z0 = cz + Math.sin(a0) * radius;
    const x1 = cx + Math.cos(a1) * radius;
    const z1 = cz + Math.sin(a1) * radius;
    // CCW from +Y: (center, p1, p0)
    positions.push(cx, y, cz, x1, y, z1, x0, y, z0);
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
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

function buildCatenaryMeshes(
  chunkTracks: readonly OsmTrack[],
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  group: THREE.Group
): void {
  if (chunkTracks.length === 0) {
    return;
  }

  const wirePos: number[] = [];
  const wireNorm: number[] = [];

  for (const track of chunkTracks) {
    // Contact wire at pantograph bow height (bow top = 4.28 m)
    appendBoxRibbon(wirePos, wireNorm, {
      points: track.points,
      halfWidth: 0.025,
      bottomY: 4.3,
      topY: 4.35,
      includeBottom: true,
    });
    // Upper messenger wire
    appendBoxRibbon(wirePos, wireNorm, {
      points: track.points,
      halfWidth: 0.018,
      bottomY: 4.92,
      topY: 4.96,
      includeBottom: true,
    });
  }

  const wireGeom = makeGeometryFromBuffers(wirePos, wireNorm);
  if (wireGeom) {
    const mesh = new THREE.Mesh(wireGeom, sharedMaterials.catenaryWire);
    mesh.name = 'chunk-catenary-wires';
    group.add(mesh);
  }

  const poles: PlacedCatenaryPole[] = computeCatenaryPoles(chunkTracks, allTracks, allRoads);
  if (poles.length === 0) {
    return;
  }

  const mastGeom = new THREE.CylinderGeometry(0.085, 0.11, 5.7, 8);
  const mastInst = new THREE.InstancedMesh(mastGeom, sharedMaterials.catenaryPole, poles.length);
  mastInst.castShadow = true;
  mastInst.name = 'chunk-catenary-poles';

  const armGeom = new THREE.BoxGeometry(1, 0.06, 0.06);
  const armInst = new THREE.InstancedMesh(armGeom, sharedMaterials.catenaryPole, poles.length);
  armInst.name = 'chunk-catenary-arms';

  const strutGeom = new THREE.BoxGeometry(1, 0.04, 0.04);
  const strutInst = new THREE.InstancedMesh(strutGeom, sharedMaterials.catenaryPole, poles.length);
  strutInst.name = 'chunk-catenary-struts';

  const dummy = new THREE.Object3D();
  const strutEuler = new THREE.Euler();

  for (let i = 0; i < poles.length; i++) {
    const pole = poles[i];
    const dirX = Math.cos(pole.angle);
    const dirZ = -Math.sin(pole.angle);

    // Vertical pole mast anchored from y = -0.2 to y = +5.5
    dummy.position.set(pole.x, 2.65, pole.z);
    dummy.rotation.set(0, pole.angle, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mastInst.setMatrixAt(i, dummy.matrix);

    // Horizontal cantilever arm at y = 4.55 extending over track centerline
    dummy.position.set(
      pole.x + dirX * (pole.armLength * 0.5),
      4.55,
      pole.z + dirZ * (pole.armLength * 0.5)
    );
    dummy.rotation.set(0, pole.angle, 0);
    dummy.scale.set(pole.armLength, 1, 1);
    dummy.updateMatrix();
    armInst.setMatrixAt(i, dummy.matrix);

    // Diagonal tension strut from mast top (y = 5.25) to outer arm (y = 4.55)
    const span = Math.max(0.5, pole.armLength - 0.2);
    const drop = -0.7;
    const strutLen = Math.hypot(span, drop);
    const tiltAngle = Math.atan2(drop, span);
    dummy.position.set(
      pole.x + dirX * (span * 0.5),
      5.25 + drop * 0.5,
      pole.z + dirZ * (span * 0.5)
    );
    strutEuler.set(0, pole.angle, tiltAngle, 'YXZ');
    dummy.quaternion.setFromEuler(strutEuler);
    dummy.scale.set(strutLen, 1, 1);
    dummy.updateMatrix();
    strutInst.setMatrixAt(i, dummy.matrix);
  }

  mastInst.instanceMatrix.needsUpdate = true;
  armInst.instanceMatrix.needsUpdate = true;
  strutInst.instanceMatrix.needsUpdate = true;

  group.add(mastInst, armInst, strutInst);
}

function appendDashedCenterline(
  positions: number[],
  normals: number[],
  points: readonly (readonly [number, number])[]
): void {
  const dashLen = 4.0;
  const gapLen = 5.0;
  const period = dashLen + gapLen;
  let accum = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const segLen = Math.hypot(bx - ax, bz - az);
    if (segLen < 0.2) {
      continue;
    }

    let s = 0;
    while (s < segLen) {
      const phase = (accum + s) % period;
      if (phase < dashLen) {
        const stepEnd = Math.min(segLen, s + (dashLen - phase));
        if (stepEnd - s >= 0.4) {
          const t0 = s / segLen;
          const t1 = stepEnd / segLen;
          appendBoxRibbon(positions, normals, {
            points: [
              [ax + (bx - ax) * t0, az + (bz - az) * t0],
              [ax + (bx - ax) * t1, az + (bz - az) * t1],
            ],
            halfWidth: 0.08,
            bottomY: 0.045,
            topY: 0.052,
          });
        }
        s = stepEnd + gapLen;
      } else {
        s += period - phase;
      }
    }
    accum += segLen;
  }
}

function buildRoadMesh(roads: readonly OsmRoad[], group: THREE.Group): void {
  if (roads.length === 0) {
    return;
  }
  const asphaltPos: number[] = [];
  const asphaltNorm: number[] = [];
  const sidewalkPos: number[] = [];
  const sidewalkNorm: number[] = [];
  const pedestrianPos: number[] = [];
  const pedestrianNorm: number[] = [];
  const markingPos: number[] = [];
  const markingNorm: number[] = [];

  for (const road of roads) {
    const halfWidth = getRoadHalfWidth(road.highway);
    if (road.highway === 'pedestrian') {
      appendBoxRibbon(pedestrianPos, pedestrianNorm, {
        points: road.points,
        halfWidth,
        bottomY: -0.02,
        topY: 0.032,
      });
      for (const [px, pz] of road.points) {
        appendFlatDisc(pedestrianPos, pedestrianNorm, px, pz, halfWidth, 0.032, 8);
      }
    } else {
      appendBoxRibbon(sidewalkPos, sidewalkNorm, {
        points: road.points,
        halfWidth: halfWidth + 1.3,
        bottomY: -0.02,
        topY: 0.022,
      });
      appendBoxRibbon(asphaltPos, asphaltNorm, {
        points: road.points,
        halfWidth,
        bottomY: -0.02,
        topY: 0.045,
      });
      for (const [px, pz] of road.points) {
        appendFlatDisc(sidewalkPos, sidewalkNorm, px, pz, halfWidth + 1.3, 0.022, 8);
        appendFlatDisc(asphaltPos, asphaltNorm, px, pz, halfWidth, 0.045, 10);
      }
      if (road.highway === 'primary' || road.highway === 'secondary') {
        appendDashedCenterline(markingPos, markingNorm, road.points);
      }
    }
  }

  const addLayer = (
    pos: number[],
    norm: number[],
    mat: THREE.Material,
    name: string
  ): void => {
    const geom = makeGeometryFromBuffers(pos, norm);
    if (geom) {
      const mesh = new THREE.Mesh(geom, mat);
      mesh.receiveShadow = true;
      mesh.name = name;
      group.add(mesh);
    }
  };

  addLayer(sidewalkPos, sidewalkNorm, sharedMaterials.roadSidewalk, 'chunk-sidewalks');
  addLayer(pedestrianPos, pedestrianNorm, sharedMaterials.roadPedestrian, 'chunk-pedestrian');
  addLayer(asphaltPos, asphaltNorm, sharedMaterials.roadAsphalt, 'chunk-roads');
  addLayer(markingPos, markingNorm, sharedMaterials.laneMarking, 'chunk-road-markings');
}

function pickBuildingColor(building: OsmBuilding): THREE.Color {
  const btype = building.buildingType;
  const h = building.heightMeters;
  if (h < 6) {
    // Low garages, kiosks, sheds
    return new THREE.Color().setHSL(0.08, 0.1, 0.44 + (building.id % 3) * 0.03);
  }
  if (btype === 'industrial' || btype === 'warehouse' || btype === 'manufacture') {
    return new THREE.Color().setHSL(0.05, 0.16, 0.34 + (building.id % 4) * 0.03);
  }
  if (btype === 'commercial' || btype === 'retail' || btype === 'office' || btype === 'mall' || h > 22) {
    // Modern Karolina glass & steel tone
    return new THREE.Color().setHSL(0.57, 0.22, 0.56 + (building.id % 3) * 0.04);
  }
  if (h > 18) {
    // Taller urban residential / civic Ostrava blocks
    return new THREE.Color().setHSL(0.08, 0.14, 0.62 + (building.id % 4) * 0.03);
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
  const edgeList: number[] = [];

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

    const buildingHeight = Math.max(3, b.heightMeters);
    const extrudeDepth = buildingHeight + 0.6;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: extrudeDepth,
      bevelEnabled: false,
      steps: 1,
    });
    // Map Shape (x, -z) + Extrude (0..depth) -> World (x, -0.6..height, z)
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, -0.6, 0);

    const edgesGeom = new THREE.EdgesGeometry(geom, 24);
    const edgePosAttr = edgesGeom.getAttribute('position');
    if (edgePosAttr) {
      for (let i = 0; i < edgePosAttr.count; i++) {
        edgeList.push(edgePosAttr.getX(i), edgePosAttr.getY(i), edgePosAttr.getZ(i));
      }
    }
    edgesGeom.dispose();

    const nonIdx = geom.index ? geom.toNonIndexed() : geom;
    const posAttr = nonIdx.getAttribute('position');
    const normAttr = nonIdx.getAttribute('normal');
    if (posAttr && normAttr) {
      const baseCol = pickBuildingColor(b);
      const roofCol = baseCol.clone().multiplyScalar(0.68);
      for (let i = 0; i < posAttr.count; i++) {
        const py = posAttr.getY(i);
        const nx = normAttr.getX(i);
        const ny = normAttr.getY(i);
        const nz = normAttr.getZ(i);
        posList.push(posAttr.getX(i), py, posAttr.getZ(i));
        normList.push(nx, ny, nz);

        if (ny > 0.7) {
          colorList.push(roofCol.r, roofCol.g, roofCol.b);
        } else {
          // Subtle ground AO and directional wall contrast
          const hFactor = Math.max(0, Math.min(1, py / buildingHeight));
          const ao = 0.84 + 0.2 * hFactor;
          const dirShade = 0.96 + 0.05 * (nx * 0.6 + nz * 0.8);
          const shade = ao * dirShade;
          colorList.push(
            Math.min(1, baseCol.r * shade),
            Math.min(1, baseCol.g * shade),
            Math.min(1, baseCol.b * shade)
          );
        }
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

  if (edgeList.length > 0) {
    const edgeBuf = new THREE.BufferGeometry();
    edgeBuf.setAttribute('position', new THREE.Float32BufferAttribute(edgeList, 3));
    edgeBuf.computeBoundingSphere();
    const lines = new THREE.LineSegments(edgeBuf, sharedMaterials.buildingEdge);
    lines.name = 'chunk-building-edges';
    group.add(lines);
  }
}

function buildStopMeshes(
  stops: readonly OsmStop[],
  allTracks: readonly OsmTrack[],
  group: THREE.Group
): void {
  const platforms: PlacedPlatform[] = computeStopPlatforms(stops, allTracks);
  for (const p of platforms) {
    const stopGroup = new THREE.Group();
    stopGroup.name = `stop-${p.stopId}`;
    stopGroup.position.set(p.x, 0, p.z);
    stopGroup.rotation.y = p.angle;

    // Platform anchored below ground (y = -0.15..+0.28), local -X faces the track
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(p.width, 0.43, p.length),
      sharedMaterials.platform
    );
    platform.position.set(0, 0.065, 0);
    platform.receiveShadow = true;
    stopGroup.add(platform);

    // Tactile yellow safety edge along track-facing rim
    const safetyEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.02, p.length - 0.2),
      sharedMaterials.platformEdge
    );
    safetyEdge.position.set(-p.width * 0.5 + 0.16, 0.285, 0);
    stopGroup.add(safetyEdge);

    // DPO shelter roof + back glass + support posts (shifted toward outward +X edge)
    const shelterRoof = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.1, 4.2),
      sharedMaterials.shelterAccent
    );
    shelterRoof.position.set(0.18, 2.55, 0);
    shelterRoof.castShadow = true;
    stopGroup.add(shelterRoof);

    const shelterGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 2.25, 4.0),
      sharedMaterials.shelterGlass
    );
    shelterGlass.position.set(0.72, 1.4, 0);
    stopGroup.add(shelterGlass);

    for (const pz of [-1.9, 1.9]) {
      const shelterPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 2.5, 0.08),
        sharedMaterials.catenaryPole
      );
      shelterPost.position.set(0.72, 1.35, pz);
      stopGroup.add(shelterPost);
    }

    // Stop totem post + DPO sign plate
    const totemZ = Math.min(8.5, p.length * 0.42);
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 2.8, 0.14),
      sharedMaterials.shelterAccent
    );
    post.position.set(0.45, 1.4, totemZ);
    stopGroup.add(post);

    const signPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.55, 0.48),
      sharedMaterials.platformEdge
    );
    signPlate.position.set(0.45, 2.45, totemZ);
    stopGroup.add(signPlate);

    group.add(stopGroup);
  }
}

function buildStreetLampMeshes(
  chunkRoads: readonly OsmRoad[],
  allTracks: readonly OsmTrack[],
  allRoads: readonly OsmRoad[],
  group: THREE.Group
): void {
  const lamps: { x: number; z: number; angle: number }[] = [];
  const majorHighways = new Set(['primary', 'secondary', 'tertiary']);

  for (const road of chunkRoads) {
    if (!majorHighways.has(road.highway) || road.points.length < 2) continue;
    const curbOffset = getRoadHalfWidth(road.highway) + 0.85;
    let accum = 22;

    for (let i = 0; i < road.points.length - 1; i++) {
      const [ax, az] = road.points[i];
      const [bx, bz] = road.points[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 1) continue;
      const ux = dx / segLen;
      const uz = dz / segLen;
      const rightX = -uz;
      const rightZ = ux;

      let d = 0;
      while (d < segLen) {
        const stepNeed = 46 - accum;
        if (d + stepNeed <= segLen) {
          d += stepNeed;
          accum = 0;
          const side = lamps.length % 2 === 0 ? 1 : -1;
          const px = ax + ux * d + rightX * curbOffset * side;
          const pz = az + uz * d + rightZ * curbOffset * side;
          if (
            !lamps.some((l) => Math.hypot(l.x - px, l.z - pz) < 28) &&
            minDistancePointToTracks(px, pz, allTracks) >= 2.2 &&
            minRoadClearance(px, pz, allRoads) >= 0.35
          ) {
            lamps.push({
              x: px,
              z: pz,
              angle: Math.atan2(-rightX * side, -rightZ * side),
            });
          }
        } else {
          accum += segLen - d;
          break;
        }
      }
    }
  }

  group.userData.lampPositions = lamps.map((l) => ({ x: l.x, z: l.z }));
  if (lamps.length === 0) return;

  const mastGeom = new THREE.CylinderGeometry(0.055, 0.085, 6.2, 6);
  const armGeom = new THREE.BoxGeometry(0.07, 0.07, 1.35);
  const bulbGeom = new THREE.BoxGeometry(0.24, 0.1, 0.45);

  const masts = new THREE.InstancedMesh(mastGeom, sharedMaterials.catenaryPole, lamps.length);
  const arms = new THREE.InstancedMesh(armGeom, sharedMaterials.catenaryPole, lamps.length);
  const bulbs = new THREE.InstancedMesh(bulbGeom, sharedMaterials.streetLampBulb, lamps.length);
  masts.name = 'chunk-streetlamp-masts';
  arms.name = 'chunk-streetlamp-arms';
  bulbs.name = 'chunk-streetlamp-bulbs';

  const dummy = new THREE.Object3D();
  lamps.forEach((lamp, i) => {
    dummy.position.set(lamp.x, 3.0, lamp.z);
    dummy.rotation.set(0, lamp.angle, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    masts.setMatrixAt(i, dummy.matrix);

    const sinA = Math.sin(lamp.angle);
    const cosA = Math.cos(lamp.angle);
    dummy.position.set(lamp.x + sinA * 0.55, 6.08, lamp.z + cosA * 0.55);
    dummy.updateMatrix();
    arms.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lamp.x + sinA * 1.1, 5.98, lamp.z + cosA * 1.1);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });

  masts.instanceMatrix.needsUpdate = true;
  arms.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  group.add(masts, arms, bulbs);
}

export function buildChunkGroup(
  key: string,
  chunk: OsmChunk,
  allTracks: readonly OsmTrack[] = chunk.tracks,
  allRoads: readonly OsmRoad[] = chunk.roads
): THREE.Group {
  const group = new THREE.Group();
  group.name = `chunk-${key}`;
  buildRoadMesh(chunk.roads, group);
  buildTrackMeshes(chunk.tracks, group);
  buildCatenaryMeshes(chunk.tracks, allTracks, allRoads, group);
  buildStreetLampMeshes(chunk.roads, allTracks, allRoads, group);
  buildStopMeshes(chunk.stops, allTracks, group);
  buildBuildingsMesh(chunk.buildings, group);
  return group;
}

export function disposeChunkGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh ||
      obj instanceof THREE.InstancedMesh ||
      obj instanceof THREE.LineSegments
    ) {
      obj.geometry.dispose();
    }
  });
}
