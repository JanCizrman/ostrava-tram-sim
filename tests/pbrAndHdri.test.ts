import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAtmospherePreset } from '../src/core/lightingPresets.ts';
import { initRealPbrMaterials } from '../src/render/chunkMeshBuilder.ts';
import { computeEnvironmentIntensity } from '../src/render/environment.ts';
import {
  clearPbrTextureCacheForTests,
  loadCachedPbrTextureSet,
  setPbrTexturesAnisotropy,
} from '../src/render/pbrTextures.ts';

describe('Milník 18B: HDRI IBL & CC0 PBR Assets', () => {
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
  });

  it('safely falls back in headless Node without throwing or console errors', async () => {
    clearPbrTextureCacheForTests();
    setPbrTexturesAnisotropy(16);
    const result = await loadCachedPbrTextureSet('asphalt');
    expect(result).toBeNull();
    await expect(initRealPbrMaterials(8)).resolves.toBeUndefined();
  });

  it('has valid 1K CC0 HDRI and 5 PBR texture sets on disk within 15 MB budget', () => {
    const root = process.cwd();
    const hdrPath = path.join(root, 'public/assets/env/ostrava_day_1k.hdr');
    expect(fs.existsSync(hdrPath)).toBe(true);
    const hdrBuf = fs.readFileSync(hdrPath);
    const hdrHead = hdrBuf.subarray(0, 16).toString('ascii');
    expect(hdrHead.startsWith('#?RADIANCE') || hdrHead.startsWith('#?RGBE')).toBe(true);

    let totalBytes = hdrBuf.length;
    for (const slot of ['asphalt', 'ballast', 'pavement', 'plaster', 'brick']) {
      const dir = path.join(root, 'public/assets/textures', slot);
      for (const mapName of ['diffuse.jpg', 'nor_gl.jpg']) {
        const filePath = path.join(dir, mapName);
        expect(fs.existsSync(filePath)).toBe(true);
        const buf = fs.readFileSync(filePath);
        expect(buf[0]).toBe(0xff);
        expect(buf[1]).toBe(0xd8);
        expect(buf[2]).toBe(0xff);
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
      totalBytes += rBuf.length;
    }

    expect(totalBytes).toBeLessThan(15 * 1024 * 1024);
  });
});
