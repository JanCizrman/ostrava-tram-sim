import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AI_VEHICLE_SPECS } from '../core/aiTraffic.ts';
import {
  CUSTOM_PACK_FORWARD_AXIS,
  CUSTOM_VEHICLE_TARGET_LENGTHS,
  DEFAULT_CUSTOM_POOL_VARIANTS,
  KENNEY_CAR_KIT_FORWARD_AXIS,
  classifyKenneyTexelBucket,
  classifyVehicleMaterialBucket,
  computeVehicleNormalizationTransform,
  type CustomCivilianVehicleVariant,
  type VehicleMaterialBucket,
  type VehicleModelSlot,
} from '../core/vehicleModelsMath.ts';

export interface NormalizedVehicleModel {
  readonly slot: VehicleModelSlot | CustomCivilianVehicleVariant;
  readonly paintGeom: THREE.BufferGeometry;
  readonly glassGeom: THREE.BufferGeometry | null;
  readonly trimGeom: THREE.BufferGeometry | null;
  readonly bodyTexture?: THREE.Texture | null;
  readonly trimTexture?: THREE.Texture | null;
  readonly source: 'custom' | 'kenney';
  readonly triangleCount: number;
  readonly width: number;
  readonly height: number;
  readonly length: number;
  readonly lampY: number;
  readonly roofY: number;
}

export interface VehicleModelLibrary {
  readonly slots: Readonly<Record<VehicleModelSlot, NormalizedVehicleModel>>;
  readonly customVariants: Readonly<Record<string, NormalizedVehicleModel>>;
  readonly availableCivilianVariants: readonly string[];
  readonly trimTexture: THREE.Texture | null;
}

export interface HeroVehicleAsset {
  readonly group: THREE.Group;
  readonly width: number;
  readonly height: number;
  readonly length: number;
  readonly lampY: number;
  readonly roofY: number;
  readonly meshCount: number;
  readonly materialCount: number;
  readonly triangleCount: number;
  readonly fileSizeMb: number;
}

const VEHICLE_SLOT_SPECS: readonly { slot: VehicleModelSlot; targetLength: number }[] = [
  { slot: 'sedan', targetLength: AI_VEHICLE_SPECS.sedan.length },
  { slot: 'hatchback', targetLength: AI_VEHICLE_SPECS.hatchback.length },
  { slot: 'van', targetLength: AI_VEHICLE_SPECS.van.length },
  { slot: 'police', targetLength: AI_VEHICLE_SPECS.sedan.length },
  { slot: 'ambulance', targetLength: AI_VEHICLE_SPECS.van.length },
];

const VEHICLE_MODELS_BASE_URL = './assets/models/vehicles';
const CUSTOM_PACK_URL = './assets/models/vehicles_custom/generic_passenger_car_pack.glb';
const HERO_EXOTIC_URL = './assets/models/vehicles_custom/porsche_911_gt3_rs_weissach.glb';
const HERO_EXOTIC_FILE_SIZE_MB = 38.55;
const HERO_EXOTIC_TARGET_LENGTH = 4.57;

const PACK_BODY_TO_VARIANT: Readonly<Record<string, CustomCivilianVehicleVariant>> = {
  'compact body': 'compact',
  'coupe body': 'coupe',
  'hatchback body': 'hatchback',
  'minivan body': 'minivan',
  'offroad body': 'offroad',
  'pickup body': 'pickup',
  'sedan body': 'sedan',
  'sport body': 'sport',
  'suv body': 'suv',
  'wagon body': 'wagon',
};

let cachedLibrary: VehicleModelLibrary | null = null;
let inflightPromise: Promise<VehicleModelLibrary | null> | null = null;
let cachedHero: HeroVehicleAsset | null = null;
let inflightHeroPromise: Promise<HeroVehicleAsset | null> | null = null;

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

  const triangleCount = Math.floor(
    (paintAcc.positions.length + glassAcc.positions.length + trimAcc.positions.length) / 9
  );

  return {
    slot,
    paintGeom,
    glassGeom,
    trimGeom,
    bodyTexture: null,
    trimTexture: sharedTexOut.tex,
    source: 'kenney',
    triangleCount,
    width: norm.width,
    height: norm.height,
    length: norm.length,
    lampY: Math.max(0.45, Math.min(0.92, norm.height * 0.42)),
    roofY: norm.height + 0.05,
  };
}

function appendMeshToAccumulator(
  acc: BucketAccumulator,
  mesh: THREE.Mesh,
  matrix: THREE.Matrix4
): void {
  const work = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  work.applyMatrix4(matrix);
  if (!work.getAttribute('normal')) {
    work.computeVertexNormals();
  }
  const posAttr = work.getAttribute('position');
  const normAttr = work.getAttribute('normal');
  const uvAttr = work.getAttribute('uv');
  for (let i = 0; i < posAttr.count; i++) {
    acc.positions.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    acc.normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
    if (uvAttr) {
      acc.uvs.push(uvAttr.getX(i), uvAttr.getY(i));
    } else {
      acc.uvs.push(0, 0);
    }
  }
  work.dispose();
}

function findRootNode(scene: THREE.Object3D): THREE.Object3D {
  let found: THREE.Object3D | null = null;
  scene.traverse((obj) => {
    if (!found && obj.name === 'RootNode') {
      found = obj;
    }
  });
  return found ?? scene;
}

function getMeshTexture(mesh: THREE.Mesh): THREE.Texture | null {
  const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const stdMat = mat as THREE.MeshStandardMaterial | undefined;
  const tex = stdMat?.map ?? null;
  if (tex) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  return tex;
}

function computeBoundingBoxInSpace(
  objects: readonly THREE.Mesh[],
  toLocalMat: THREE.Matrix4
): THREE.Box3 {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const m = new THREE.Matrix4();
  for (const mesh of objects) {
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) continue;
    m.multiplyMatrices(toLocalMat, mesh.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m);
      box.expandByPoint(v);
    }
  }
  return box;
}

/**
 * Splits `generic_passenger_car_pack.glb` into individual normalized prototypes.
 * Each car uses its Body node + 4 nearest Wheel_* nodes transformed into a local Y-up frame.
 */
function extractCustomPackVariants(
  scene: THREE.Object3D
): Record<string, NormalizedVehicleModel> {
  scene.updateMatrixWorld(true);
  const rootNode = findRootNode(scene);
  const rootWorldInv = new THREE.Matrix4().copy(rootNode.matrixWorld).invert();

  interface BodyEntry {
    variant: CustomCivilianVehicleVariant;
    node: THREE.Object3D;
    centerInRoot: THREE.Vector3;
  }
  interface WheelEntry {
    node: THREE.Object3D;
    centerInRoot: THREE.Vector3;
    assigned: boolean;
  }

  const bodies: BodyEntry[] = [];
  const wheels: WheelEntry[] = [];
  const tmpBox = new THREE.Box3();
  const tmpCenter = new THREE.Vector3();

  for (const child of rootNode.children) {
    const lowerName = child.name.toLowerCase();
    if (lowerName.includes('cylinder')) continue;

    // GLTFLoader sanitizes spaces into underscores (`Compact Body` -> `Compact_Body`).
    const normalizedName = lowerName.replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
    const variant = PACK_BODY_TO_VARIANT[normalizedName];
    if (variant) {
      tmpBox.setFromObject(child);
      tmpBox.getCenter(tmpCenter).applyMatrix4(rootWorldInv);
      bodies.push({ variant, node: child, centerInRoot: tmpCenter.clone() });
      continue;
    }

    if (lowerName.startsWith('wheel_') || normalizedName.startsWith('wheel ')) {
      tmpBox.setFromObject(child);
      tmpBox.getCenter(tmpCenter).applyMatrix4(rootWorldInv);
      wheels.push({ node: child, centerInRoot: tmpCenter.clone(), assigned: false });
    }
  }

  const poolSet = new Set<string>(DEFAULT_CUSTOM_POOL_VARIANTS);
  const variants: Record<string, NormalizedVehicleModel> = {};

  for (const body of bodies) {
    // Pair 4 closest unassigned wheels in RootNode XZ plane (y is up in RootNode? Actually FBX -> glTF puts car ring in XZ!)
    const candidates = wheels
      .filter((w) => !w.assigned)
      .map((w) => ({
        wheel: w,
        dist: Math.hypot(
          w.centerInRoot.x - body.centerInRoot.x,
          w.centerInRoot.z - body.centerInRoot.z
        ),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 4);

    for (const c of candidates) {
      c.wheel.assigned = true;
    }

    if (!poolSet.has(body.variant)) {
      continue;
    }

    const bodyMeshes: THREE.Mesh[] = [];
    const glassMeshes: THREE.Mesh[] = [];
    const opticsMeshes: THREE.Mesh[] = [];
    const wheelMeshes: THREE.Mesh[] = [];

    body.node.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (!m.isMesh || !m.geometry) return;
      const n = (m.name || '').toLowerCase();
      if (n.includes('glass')) glassMeshes.push(m);
      else if (n.includes('optics')) opticsMeshes.push(m);
      else bodyMeshes.push(m);
    });

    for (const c of candidates) {
      c.wheel.node.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (!m.isMesh || !m.geometry) return;
        wheelMeshes.push(m);
      });
    }

    // Build a clean Y-up rigid reference matrix for this car.
    // Note: `Coupe Body` node has identity rotation in the pack while its 4 Wheel_F* nodes carry the car rotation.
    const refNode = body.variant === 'coupe' && candidates.length > 0 ? candidates[0].wheel.node : body.node;
    const posTmp = new THREE.Vector3();
    const quatTmp = new THREE.Quaternion();
    const scaleTmp = new THREE.Vector3();
    // Decompose relative to rootNode: in glTF, rootNode's children are Z-up inside RootNode -> Y-up in world.
    const worldM = new THREE.Matrix4().copy(refNode.matrixWorld);
    worldM.decompose(posTmp, quatTmp, scaleTmp);
    const bodyPos = new THREE.Vector3();
    body.node.getWorldPosition(bodyPos);
    const refWorld = new THREE.Matrix4().compose(bodyPos, quatTmp, new THREE.Vector3(1, 1, 1));
    const rawToLocal = new THREE.Matrix4().copy(refWorld).invert();
    // In raw FBX local frame, +Z is up and +Y is rear (front is -Y).
    // Map raw (x, y, z) -> Y-up (x, z, y) so front is -Z (rotated to +Z by CUSTOM_PACK_FORWARD_AXIS).
    // Rotating by -90° around X maps (x, y, z) -> (x, z, -y), so we rotate -90° around X then inspect with +z.
    // Wait: using +90° around X maps (x, y, z) -> (x, -z, y) (upside down!).
    // Instead, construct explicit orthonormal basis matrix: x' = x, y' = z, z' = +y (note det = -1, flips winding),
    // OR rotate -90° around X AND +180° around Y:
    // Rx(-90): (x, y, z) -> (x, z, -y). Wait: front is -y_raw -> +z! NO extra flip needed!
    // Check: (0, -1, 0) under Rx(-90) -> (0, 0, +1)! (0, 0, +1) under Rx(-90) -> (0, +1, 0)!
    // And det(Rx(-90)) = +1 (right-handed, preserves face winding!).
    const zUpToYUpFrontPlusZ = new THREE.Matrix4().makeRotationX(-Math.PI * 0.5);
    const toLocalYUp = new THREE.Matrix4().multiplyMatrices(zUpToYUpFrontPlusZ, rawToLocal);

    const allMeshes = [...bodyMeshes, ...glassMeshes, ...opticsMeshes, ...wheelMeshes];
    if (allMeshes.length === 0) continue;

    const bbox = computeBoundingBoxInSpace(allMeshes, toLocalYUp);
    if (bbox.isEmpty()) continue;

    const targetLength = CUSTOM_VEHICLE_TARGET_LENGTHS[body.variant] ?? 4.55;
    // Since Rx(-90) already mapped front (-Y_raw) -> +Z, forwardAxis here is '+z'.
    // Note: if visual QA shows reversed direction, switch to CUSTOM_PACK_FORWARD_AXIS.
    const forwardAxis = CUSTOM_PACK_FORWARD_AXIS === '-z' ? '+z' : '-z';
    const norm = computeVehicleNormalizationTransform(bbox.min, bbox.max, targetLength, forwardAxis);

    const normMatrix = new THREE.Matrix4()
      .makeTranslation(norm.offsetX, norm.offsetY, norm.offsetZ)
      .multiply(new THREE.Matrix4().makeScale(norm.scale, norm.scale, norm.scale))
      .multiply(new THREE.Matrix4().makeRotationY(norm.rotationY))
      .multiply(toLocalYUp);

    const paintAcc = createAccumulator();
    const glassAcc = createAccumulator();
    const trimAcc = createAccumulator();
    const mCombined = new THREE.Matrix4();

    let bodyTexture: THREE.Texture | null = null;
    let trimTexture: THREE.Texture | null = null;

    for (const m of bodyMeshes) {
      if (!bodyTexture) bodyTexture = getMeshTexture(m);
      mCombined.multiplyMatrices(normMatrix, m.matrixWorld);
      appendMeshToAccumulator(paintAcc, m, mCombined);
    }
    for (const m of glassMeshes) {
      mCombined.multiplyMatrices(normMatrix, m.matrixWorld);
      appendMeshToAccumulator(glassAcc, m, mCombined);
    }
    // Keep wheels in trim bucket with original wheel texture; optics stay subtle dark/metallic or merged if small.
    for (const m of wheelMeshes) {
      if (!trimTexture) trimTexture = getMeshTexture(m);
      mCombined.multiplyMatrices(normMatrix, m.matrixWorld);
      appendMeshToAccumulator(trimAcc, m, mCombined);
    }
    // Merge optics into paintGeom if it shares texture or into glassAcc for glossy headlight lenses (keeps <= 3 draw calls per variant).
    for (const m of opticsMeshes) {
      mCombined.multiplyMatrices(normMatrix, m.matrixWorld);
      appendMeshToAccumulator(glassAcc, m, mCombined);
    }

    const paintGeom = buildGeometryFromAccumulator(paintAcc, true);
    if (!paintGeom) continue;
    const glassGeom = buildGeometryFromAccumulator(glassAcc, false);
    const trimGeom = buildGeometryFromAccumulator(trimAcc, true);
    const triangleCount = Math.floor(
      (paintAcc.positions.length + glassAcc.positions.length + trimAcc.positions.length) / 9
    );

    variants[body.variant] = {
      slot: body.variant,
      paintGeom,
      glassGeom,
      trimGeom,
      bodyTexture,
      trimTexture,
      source: 'custom',
      triangleCount,
      width: norm.width,
      height: norm.height,
      length: norm.length,
      lampY: Math.max(0.45, Math.min(0.88, norm.height * 0.42)),
      roofY: norm.height + 0.05,
    };
  }

  return variants;
}

export function getCachedVehicleModelLibrary(): VehicleModelLibrary | null {
  return cachedLibrary;
}

export function getCachedHeroVehicleAsset(): HeroVehicleAsset | null {
  return cachedHero;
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

      const [kenneyEntries, customPackGltf] = await Promise.all([
        Promise.all(
          VEHICLE_SLOT_SPECS.map(async ({ slot, targetLength }) => {
            const gltf = await loader.loadAsync(`${VEHICLE_MODELS_BASE_URL}/${slot}.glb`);
            const normalized = buildNormalizedModel(slot, targetLength, gltf.scene, sharedTexOut);
            return [slot, normalized] as const;
          })
        ),
        loader.loadAsync(CUSTOM_PACK_URL).catch(() => null),
      ]);

      const slots = {} as Record<VehicleModelSlot, NormalizedVehicleModel>;
      for (const [slot, model] of kenneyEntries) {
        if (!model) {
          return null;
        }
        slots[slot] = model;
      }

      const customVariants = customPackGltf
        ? extractCustomPackVariants(customPackGltf.scene)
        : {};
      const availableCivilianVariants = DEFAULT_CUSTOM_POOL_VARIANTS.filter(
        (v) => Boolean(customVariants[v])
      );

      cachedLibrary = {
        slots,
        customVariants,
        availableCivilianVariants,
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

/**
 * Loads the unique high-poly hero vehicle (`porsche_911_gt3_rs_weissach.glb`)
 * strictly outside the InstancedMesh pool. Caller must skip on Low preset.
 * All raw high-poly meshes have `castShadow = false` to protect RTX 3050 shadow map budget.
 */
export async function initHeroVehicleModel(): Promise<HeroVehicleAsset | null> {
  if (cachedHero) return cachedHero;
  if (typeof window === 'undefined') return null;
  if (inflightHeroPromise) return inflightHeroPromise;

  inflightHeroPromise = (async () => {
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(HERO_EXOTIC_URL);
      const modelRoot = gltf.scene;
      modelRoot.updateMatrixWorld(true);

      const bbox = new THREE.Box3().setFromObject(modelRoot);
      if (bbox.isEmpty()) return null;

      // Verified via JSON node bounds: spoiler at z=-2.41..-2.11, hood at z=+0.55..+1.61 -> faces +Z.
      const norm = computeVehicleNormalizationTransform(
        bbox.min,
        bbox.max,
        HERO_EXOTIC_TARGET_LENGTH,
        '+z'
      );

      const wrapper = new THREE.Group();
      wrapper.name = 'hero-exotic-porsche-911-gt3-rs';
      wrapper.userData.isHeroExotic = true;
      wrapper.visible = false;

      modelRoot.scale.setScalar(norm.scale);
      modelRoot.rotation.y = norm.rotationY;
      modelRoot.position.set(norm.offsetX, norm.offsetY, norm.offsetZ);
      wrapper.add(modelRoot);

      let meshCount = 0;
      let triangleCount = 0;
      const seenMaterials = new Set<string>();

      modelRoot.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;
        meshCount++;

        // Critical RTX 3050 protection: never draw ~825k tris into the shadow map!
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        mesh.geometry.userData.sharedGeometry = true;

        const index = mesh.geometry.index;
        const pos = mesh.geometry.getAttribute('position');
        if (index) {
          triangleCount += Math.floor(index.count / 3);
        } else if (pos) {
          triangleCount += Math.floor(pos.count / 3);
        }

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (!mat) continue;
          seenMaterials.add(mat.uuid);
          const std = mat as THREE.MeshStandardMaterial;
          if ('envMapIntensity' in std && typeof std.envMapIntensity === 'number') {
            std.envMapIntensity = Math.max(std.envMapIntensity, 1.15);
          }
        }
      });

      cachedHero = {
        group: wrapper,
        width: norm.width,
        height: norm.height,
        length: norm.length,
        lampY: Math.max(0.42, Math.min(0.75, norm.height * 0.44)),
        roofY: norm.height + 0.04,
        meshCount,
        materialCount: seenMaterials.size,
        triangleCount,
        fileSizeMb: HERO_EXOTIC_FILE_SIZE_MB,
      };
      return cachedHero;
    } catch {
      return null;
    } finally {
      inflightHeroPromise = null;
    }
  })();

  return inflightHeroPromise;
}
