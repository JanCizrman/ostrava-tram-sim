import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAtmospherePreset } from '../src/core/lightingPresets.ts';
import { initRealPbrMaterials } from '../src/render/chunkMeshBuilder.ts';
import { computeEnvironmentIntensity, computeSkyBackgroundSettings } from '../src/render/environment.ts';
import {
  clearPbrTextureCacheForTests,
  loadCachedPbrTextureSet,
  setPbrTexturesAnisotropy,
} from '../src/render/pbrTextures.ts';

function readJpegDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset++;
      continue;
    }
    const marker = buf[offset + 1];
    // SOF0..SOF3 (baseline / progressive / etc.)
    if (marker >= 0xc0 && marker <= 0xc3 && offset + 8 < buf.length) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      return { width, height };
    }
    if (marker === 0xd9 || marker === 0xda) break;
    if (offset + 3 >= buf.length) break;
    const segLen = buf.readUInt16BE(offset + 2);
    if (segLen < 2) break;
    offset += 2 + segLen;
  }
  return null;
}

describe('Milník 18B / 18B-2: HDRI IBL & CC0 PBR Assets (2K asphalt & ballast)', () => {
  it('scales environmentIntensity smoothly from day to dark night', () => {
    const day = computeEnvironmentIntensity(getAtmospherePreset('day'));
    const winter = computeEnvironmentIntensity(getAtmospherePreset('winter'));
    const rain = computeEnvironmentIntensity(getAtmospherePreset('rain'));
    const dusk = computeEnvironmentIntensity(getAtmospherePreset('dusk'));
    const night = computeEnvironmentIntensity(getAtmospherePreset('night'));

    expect(day).toBeGreaterThan(0.8);
    expect(day).toBeLessThanOrEqual(1.0);
    expect(winter).toBeLessThan(day);
    expect(rain).toBeLessThan(day);
    expect(dusk).toBeLessThan(rain);
    expect(night).toBeLessThanOrEqual(0.12);
    expect(night).toBeGreaterThan(0.05);
    expect(computeEnvironmentIntensity(getAtmospherePreset('day'), 0.55)).toBeLessThan(day);
  });

  it('safely falls back in headless Node without throwing or console errors', async () => {
    clearPbrTextureCacheForTests();
    setPbrTexturesAnisotropy(16);
    const result = await loadCachedPbrTextureSet('asphalt');
    expect(result).toBeNull();
    await expect(initRealPbrMaterials(16)).resolves.toBeUndefined();
  });

  it('switches visible HDRI sky background in daytime/dusk/rain/winter and dark sky at night', () => {
    const daySky = computeSkyBackgroundSettings(getAtmospherePreset('day'));
    expect(daySky.useHdri).toBe(true);
    expect(daySky.blurriness).toBeGreaterThanOrEqual(0.02);
    expect(daySky.blurriness).toBeLessThanOrEqual(0.05);
    expect(daySky.intensity).toBeGreaterThan(0.75);

    const rainSky = computeSkyBackgroundSettings(getAtmospherePreset('rain'));
    expect(rainSky.useHdri).toBe(true);
    expect(rainSky.intensity).toBeLessThan(daySky.intensity);

    const nightSky = computeSkyBackgroundSettings(getAtmospherePreset('night'));
    expect(nightSky.useHdri).toBe(false);
  });

  it('has valid 1K HDRI, 2K asphalt/ballast and 1K pavement/plaster/brick/grass PBR sets without duplicates', () => {
    const root = process.cwd();
    const hdrPath = path.join(root, 'public/assets/env/ostrava_day_1k.hdr');
    expect(fs.existsSync(hdrPath)).toBe(true);
    const hdrBuf = fs.readFileSync(hdrPath);
    const hdrHead = hdrBuf.subarray(0, 16).toString('ascii');
    expect(hdrHead.startsWith('#?RADIANCE') || hdrHead.startsWith('#?RGBE')).toBe(true);

    let totalBytes = hdrBuf.length;
    const expectedResolution: Record<
      'asphalt' | 'ballast' | 'pavement' | 'plaster' | 'brick' | 'grass',
      number
    > = {
      asphalt: 2048,
      ballast: 2048,
      pavement: 1024,
      plaster: 1024,
      brick: 1024,
      grass: 1024,
    };

    for (const slot of ['asphalt', 'ballast', 'pavement', 'plaster', 'brick', 'grass'] as const) {
      const dir = path.join(root, 'public/assets/textures', slot);
      const files = fs.readdirSync(dir);
      // Ensure no duplicate 1K/2K files exist alongside canonical files
      expect(files.filter((f) => f.endsWith('.jpg')).length).toBe(3);

      for (const mapName of ['diffuse.jpg', 'nor_gl.jpg']) {
        const filePath = path.join(dir, mapName);
        expect(fs.existsSync(filePath)).toBe(true);
        const buf = fs.readFileSync(filePath);
        expect(buf[0]).toBe(0xff);
        expect(buf[1]).toBe(0xd8);
        expect(buf[2]).toBe(0xff);
        const dims = readJpegDimensions(buf);
        expect(dims).toEqual({
          width: expectedResolution[slot],
          height: expectedResolution[slot],
        });
        totalBytes += buf.length;
      }
      const roughPath = path.join(dir, 'rough.jpg');
      const armPath = path.join(dir, 'arm.jpg');
      const roughOrArm = fs.existsSync(roughPath) ? roughPath : armPath;
      expect(fs.existsSync(roughOrArm)).toBe(true);
      const rBuf = fs.readFileSync(roughOrArm);
      expect(rBuf[0]).toBe(0xff);
      expect(rBuf[1]).toBe(0xd8);
      expect(rBuf[2]).toBe(0xff);
      const rDims = readJpegDimensions(rBuf);
      expect(rDims).toEqual({
        width: expectedResolution[slot],
        height: expectedResolution[slot],
      });
      totalBytes += rBuf.length;
    }

    expect(totalBytes).toBeLessThan(35 * 1024 * 1024);
  });
});
