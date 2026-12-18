import * as THREE from 'three';

export type PbrTextureSlot = 'asphalt' | 'ballast' | 'pavement' | 'plaster' | 'brick' | 'grass';

export interface LoadedPbrTextureSet {
  readonly slot: PbrTextureSlot;
  readonly map: THREE.Texture;
  readonly normalMap: THREE.Texture;
  readonly roughnessMap: THREE.Texture;
}

const SLOT_BASE_URL = './assets/textures';

const slotCache = new Map<PbrTextureSlot, LoadedPbrTextureSet>();
const slotInFlight = new Map<PbrTextureSlot, Promise<LoadedPbrTextureSet | null>>();
const trackedTextures = new Set<THREE.Texture>();
let currentAnisotropy = 8;
let sharedLoader: THREE.TextureLoader | null = null;

function getLoader(): THREE.TextureLoader | null {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  if (!sharedLoader) {
    sharedLoader = new THREE.TextureLoader();
  }
  return sharedLoader;
}

function configureTexture(
  tex: THREE.Texture,
  colorSpace: THREE.ColorSpace,
  repeatX = 1,
  repeatY = 1
): THREE.Texture {
  tex.colorSpace = colorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = currentAnisotropy;
  tex.needsUpdate = true;
  trackedTextures.add(tex);
  return tex;
}

function loadTextureSafe(
  loader: THREE.TextureLoader,
  url: string,
  colorSpace: THREE.ColorSpace
): Promise<THREE.Texture | null> {
  return new Promise((resolve) => {
    loader.load(
      url,
      (tex) => resolve(configureTexture(tex, colorSpace)),
      undefined,
      () => resolve(null)
    );
  });
}

async function loadTextureWithFallback(
  loader: THREE.TextureLoader,
  urls: readonly string[],
  colorSpace: THREE.ColorSpace
): Promise<THREE.Texture | null> {
  for (const url of urls) {
    const tex = await loadTextureSafe(loader, url, colorSpace);
    if (tex) return tex;
  }
  return null;
}

async function loadSlotInternal(slot: PbrTextureSlot): Promise<LoadedPbrTextureSet | null> {
  const loader = getLoader();
  if (!loader) return null;

  const base = `${SLOT_BASE_URL}/${slot}`;
  const [map, normalMap, rough] = await Promise.all([
    loadTextureWithFallback(
      loader,
      [`${base}/diffuse.jpg`, `${base}/diffuse_2k.jpg`, `${base}/diffuse_1k.jpg`],
      THREE.SRGBColorSpace
    ),
    loadTextureWithFallback(
      loader,
      [`${base}/nor_gl.jpg`, `${base}/nor_gl_2k.jpg`, `${base}/nor_gl_1k.jpg`],
      THREE.NoColorSpace
    ),
    loadTextureWithFallback(
      loader,
      [`${base}/rough.jpg`, `${base}/rough_2k.jpg`, `${base}/rough_1k.jpg`],
      THREE.NoColorSpace
    ),
  ]);

  let roughnessMap = rough;
  if (!roughnessMap) {
    // Poly Haven ARM fallback: Green channel holds roughness
    roughnessMap = await loadTextureWithFallback(
      loader,
      [`${base}/arm.jpg`, `${base}/arm_2k.jpg`, `${base}/arm_1k.jpg`],
      THREE.NoColorSpace
    );
  }

  if (!map || !normalMap || !roughnessMap) {
    map?.dispose();
    normalMap?.dispose();
    roughnessMap?.dispose();
    if (map) trackedTextures.delete(map);
    if (normalMap) trackedTextures.delete(normalMap);
    if (roughnessMap) trackedTextures.delete(roughnessMap);
    return null;
  }

  const set: LoadedPbrTextureSet = { slot, map, normalMap, roughnessMap };
  slotCache.set(slot, set);
  return set;
}

/**
 * Loads and caches a 1K/2K CC0 PBR texture set once across all chunks.
 * Returns null safely in headless/Node environments or on load failure.
 */
export function loadCachedPbrTextureSet(
  slot: PbrTextureSlot
): Promise<LoadedPbrTextureSet | null> {
  const cached = slotCache.get(slot);
  if (cached) {
    return Promise.resolve(cached);
  }
  const existing = slotInFlight.get(slot);
  if (existing) {
    return existing;
  }
  const promise = loadSlotInternal(slot).finally(() => {
    slotInFlight.delete(slot);
  });
  slotInFlight.set(slot, promise);
  return promise;
}

/**
 * Creates a lightweight Texture wrapper sharing the same GPU image source
 * with an independent UV repeat factor (zero image duplication).
 */
export function cloneTextureWithRepeat(
  sourceTex: THREE.Texture,
  repeatX: number,
  repeatY: number
): THREE.Texture {
  const cloned = sourceTex.clone();
  cloned.repeat.set(repeatX, repeatY);
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.anisotropy = currentAnisotropy;
  cloned.needsUpdate = true;
  trackedTextures.add(cloned);
  return cloned;
}

export function setPbrTexturesAnisotropy(maxAnisotropy: number): void {
  const clamped = Math.max(1, Math.min(16, Math.round(maxAnisotropy)));
  currentAnisotropy = clamped;
  for (const tex of trackedTextures) {
    tex.anisotropy = clamped;
    tex.needsUpdate = true;
  }
}

export function getCachedPbrTextureSet(slot: PbrTextureSlot): LoadedPbrTextureSet | null {
  return slotCache.get(slot) ?? null;
}

export function clearPbrTextureCacheForTests(): void {
  for (const tex of trackedTextures) {
    tex.dispose();
  }
  trackedTextures.clear();
  slotCache.clear();
  slotInFlight.clear();
}
