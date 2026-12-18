import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AI_VEHICLE_SPECS } from '../core/aiTraffic.ts';
import {
  KENNEY_CAR_KIT_FORWARD_AXIS,
  classifyKenneyTexelBucket,
  classifyVehicleMaterialBucket,
  computeVehicleNormalizationTransform,
  type VehicleMaterialBucket,
  type VehicleModelSlot,
} from '../core/vehicleModelsMath.ts';

export interface NormalizedVehicleModel {
  readonly slot: VehicleModelSlot;
  readonly paintGeom: THREE.BufferGeometry;
  readonly glassGeom: THREE.BufferGeometry | null;
  readonly trimGeom: THREE.BufferGeometry | null;
  readonly width: number;
  readonly height: number;
  readonly length: number;
  readonly lampY: number;
  readonly roofY: number;
}

export interface VehicleModelLibrary {
  readonly slots: Readonly<Record<VehicleModelSlot, NormalizedVehicleModel>>;
  readonly trimTexture: THREE.Texture | null;
}

const VEHICLE_SLOT_SPECS: readonly { slot: VehicleModelSlot; targetLength: number }[] = [
  { slot: 'sedan', targetLength: AI_VEHICLE_SPECS.sedan.length },
  { slot: 'hatchback', targetLength: AI_VEHICLE_SPECS.hatchback.length },
  { slot: 'van', targetLength: AI_VEHICLE_SPECS.van.length },
  { slot: 'police', targetLength: AI_VEHICLE_SPECS.sedan.length },
  { slot: 'ambulance', targetLength: AI_VEHICLE_SPECS.van.length },
];

const VEHICLE_MODELS_BASE_URL = './assets/models/vehicles';

let cachedLibrary: VehicleModelLibrary | null = null;
let inflightPromise: Promise<VehicleModelLibrary | null> | null = null;

interface PixelBuffer {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

interface BucketAccumulator {
  positions: number[];
  normals: number[];
  uvs: number[];
}

function createAccumulator(): BucketAccumulator {
  return { positions: [], normals: [], uvs: [] };
}

function buildGeometryFromAccumulator(acc: BucketAccumulator, includeUv: boolean): THREE.BufferGeometry | null {
  if (acc.positions.length === 0) return null;
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(acc.positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(acc.normals, 3));
  if (includeUv) {
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uvs, 2));
  }
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  geom.userData.sharedGeometry = true;
  return geom;
}

function extractPixelBuffer(tex: THREE.Texture | null): PixelBuffer | null {
  if (!tex || !tex.image || typeof document === 'undefined') return null;
  const img = tex.image as { width?: number; height?: number };
  const w = Number(img.width ?? 0);
  const h = Number(img.height ?? 0);
  if (w <= 0 || h <= 0) return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(tex.image as CanvasImageSource, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    return { width: w, height: h, data: imgData.data };
  } catch {
    return null;
  }
}

function sampleTexelRgb(
  pixels: PixelBuffer,
  u: number,
  v: number
): [number, number, number] {
  const wu = ((u % 1) + 1) % 1;
  const wv = ((v % 1) + 1) % 1;
  const px = Math.max(0, Math.min(pixels.width - 1, Math.floor(wu * pixels.width)));
  const py = Math.max(0, Math.min(pixels.height - 1, Math.floor(wv * pixels.height)));
  const idx = (py * pixels.width + px) * 4;
  return [pixels.data[idx], pixels.data[idx + 1], pixels.data[idx + 2]];
}

function buildNormalizedModel(
  slot: VehicleModelSlot,
  targetLength: number,
  root: THREE.Object3D,
  sharedTexOut: { tex: THREE.Texture | null; pixels: PixelBuffer | null }
): NormalizedVehicleModel | null {
  root.updateMatrixWorld(true);
  const bbox = new THREE.Box3().setFromObject(root);
  if (bbox.isEmpty()) return null;

  const norm = computeVehicleNormalizationTransform(
    bbox.min,
    bbox.max,
    targetLength,
    KENNEY_CAR_KIT_FORWARD_AXIS
  );

  const normMatrix = new THREE.Matrix4()
    .makeTranslation(norm.offsetX, norm.offsetY, norm.offsetZ)
    .multiply(new THREE.Matrix4().makeScale(norm.scale, norm.scale, norm.scale))
    .multiply(new THREE.Matrix4().makeRotationY(norm.rotationY));

  const paintAcc = createAccumulator();
  const glassAcc = createAccumulator();
  const trimAcc = createAccumulator();
  const buckets: Record<VehicleMaterialBucket, BucketAccumulator> = {
    paint: paintAcc,
    glass: glassAcc,
    trim: trimAcc,
  };

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;

    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const stdMat = mat as THREE.MeshStandardMaterial | undefined;
    if (stdMat?.map && !sharedTexOut.tex) {
      sharedTexOut.tex = stdMat.map;
      sharedTexOut.tex.colorSpace = THREE.SRGBColorSpace;
      sharedTexOut.pixels = extractPixelBuffer(stdMat.map);
    }

    const work = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    const combinedMatrix = new THREE.Matrix4().multiplyMatrices(normMatrix, mesh.matrixWorld);
    work.applyMatrix4(combinedMatrix);
    if (!work.getAttribute('normal')) {
      work.computeVertexNormals();
    }

    const posAttr = work.getAttribute('position');
    const normAttr = work.getAttribute('normal');
    const uvAttr = work.getAttribute('uv');
    const matName = stdMat?.name ?? '';
    const isColormap = /colormap/i.test(matName) || Boolean(stdMat?.map && sharedTexOut.pixels);

    for (let i = 0; i + 2 < posAttr.count; i += 3) {
      let bucket: VehicleMaterialBucket = 'trim';
      if (isColormap && uvAttr && sharedTexOut.pixels) {
        const cu = (uvAttr.getX(i) + uvAttr.getX(i + 1) + uvAttr.getX(i + 2)) / 3;
        const cv = (uvAttr.getY(i) + uvAttr.getY(i + 1) + uvAttr.getY(i + 2)) / 3;
        const [r, g, b] = sampleTexelRgb(sharedTexOut.pixels, cu, cv);
        bucket = classifyKenneyTexelBucket(slot, r, g, b);
      } else {
        bucket = classifyVehicleMaterialBucket(matName);
      }

      const target = buckets[bucket];
      for (let k = 0; k < 3; k++) {
        const vi = i + k;
        target.positions.push(posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi));
        target.normals.push(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi));
        if (uvAttr) {
          target.uvs.push(uvAttr.getX(vi), uvAttr.getY(vi));
        } else {
          target.uvs.push(0, 0);
        }
      }
    }

    work.dispose();
  });

  // Fallback: if paint bucket happened to be empty, promote trim so vehicle still renders.
  let paintGeom = buildGeometryFromAccumulator(paintAcc, false);
  let glassGeom = buildGeometryFromAccumulator(glassAcc, false);
  let trimGeom = buildGeometryFromAccumulator(trimAcc, true);

  if (!paintGeom && trimGeom) {
    paintGeom = trimGeom;
    trimGeom = null;
  } else if (!paintGeom) {
    const box = new THREE.BoxGeometry(norm.width, norm.height, norm.length);
    box.translate(0, norm.height * 0.5, 0);
    box.userData.sharedGeometry = true;
    paintGeom = box;
  }

  return {
    slot,
    paintGeom,
    glassGeom,
    trimGeom,
    width: norm.width,
    height: norm.height,
    length: norm.length,
    lampY: Math.max(0.45, Math.min(0.92, norm.height * 0.42)),
    roofY: norm.height + 0.05,
  };
}

export function getCachedVehicleModelLibrary(): VehicleModelLibrary | null {
  return cachedLibrary;
}

export async function initVehicleModels(): Promise<VehicleModelLibrary | null> {
  if (cachedLibrary) return cachedLibrary;
  if (typeof window === 'undefined') return null;
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async () => {
    try {
      const loader = new GLTFLoader();
      const sharedTexOut: { tex: THREE.Texture | null; pixels: PixelBuffer | null } = {
        tex: null,
        pixels: null,
      };

      const entries = await Promise.all(
        VEHICLE_SLOT_SPECS.map(async ({ slot, targetLength }) => {
          const gltf = await loader.loadAsync(`${VEHICLE_MODELS_BASE_URL}/${slot}.glb`);
          const normalized = buildNormalizedModel(slot, targetLength, gltf.scene, sharedTexOut);
          return [slot, normalized] as const;
        })
      );

      const slots = {} as Record<VehicleModelSlot, NormalizedVehicleModel>;
      for (const [slot, model] of entries) {
        if (!model) {
          return null;
        }
        slots[slot] = model;
      }

      cachedLibrary = {
        slots,
        trimTexture: sharedTexOut.tex,
      };
      return cachedLibrary;
    } catch {
      return null;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}
