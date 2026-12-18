import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const KENNEY_PAGE_URL = 'https://kenney.nl/assets/car-kit';
const TARGET_DIR = path.resolve(process.cwd(), 'public', 'assets', 'models', 'vehicles');

/**
 * Mapping from simulator vehicle slots to Kenney Car Kit CC0 GLB filenames.
 */
const MODEL_MAP = [
  { slot: 'sedan', candidates: ['sedan.glb'] },
  { slot: 'hatchback', candidates: ['hatchback-sports.glb', 'sedan-sports.glb', 'suv.glb'] },
  { slot: 'van', candidates: ['van.glb', 'delivery.glb'] },
  { slot: 'police', candidates: ['police.glb'] },
  { slot: 'ambulance', candidates: ['ambulance.glb'] },
];

async function resolveZipUrl() {
  const res = await fetch(KENNEY_PAGE_URL, {
    headers: { 'User-Agent': 'ostrava-tram-sim-asset-fetcher/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${KENNEY_PAGE_URL}: HTTP ${res.status}`);
  }
  const html = await res.text();
  const directMatch = html.match(/https?:\/\/[^"'<>]+car-kit[^"'<>]*\.zip/i);
  if (directMatch) {
    return directMatch[0];
  }
  const idMatch = html.match(/data-download-id=['"]([a-f0-9]+)['"]/i);
  if (!idMatch) {
    throw new Error('Could not find Kenney Car Kit download link or data-download-id on kenney.nl');
  }
  const linkRes = await fetch(`https://kenney.nl/download-link/${idMatch[1]}`, {
    headers: {
      'User-Agent': 'ostrava-tram-sim-asset-fetcher/1.0',
      Referer: KENNEY_PAGE_URL,
    },
  });
  if (!linkRes.ok) {
    throw new Error(`Failed to resolve Kenney download link: HTTP ${linkRes.status}`);
  }
  const data = await linkRes.json();
  if (!data?.url) {
    throw new Error('Kenney download-link JSON did not contain a url field');
  }
  return data.url;
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

async function main() {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
  const zipUrl = await resolveZipUrl();
  console.log(`Downloading CC0 Kenney Car Kit from: ${zipUrl}`);

  const zipRes = await fetch(zipUrl, {
    headers: { 'User-Agent': 'ostrava-tram-sim-asset-fetcher/1.0' },
  });
  if (!zipRes.ok) {
    throw new Error(`Failed to download ZIP: HTTP ${zipRes.status}`);
  }

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'kenney-car-kit-'));
  const zipPath = path.join(tmpRoot, 'car-kit.zip');
  const extractDir = path.join(tmpRoot, 'extracted');
  try {
    const buf = Buffer.from(await zipRes.arrayBuffer());
    fs.writeFileSync(zipPath, buf);
    console.log(`Downloaded ${(buf.length / 1024 / 1024).toFixed(2)} MB, extracting...`);

    if (process.platform === 'win32') {
      execFileSync(
        'powershell.exe',
        [
          '-NoProfile',
          '-Command',
          `Expand-Archive -LiteralPath '${zipPath}' -DestinationPath '${extractDir}' -Force`,
        ],
        { stdio: 'inherit' }
      );
    } else {
      execFileSync('unzip', ['-q', zipPath, '-d', extractDir], { stdio: 'inherit' });
    }

    const allFiles = walkFiles(extractDir);
    const glbFiles = allFiles.filter((f) => f.toLowerCase().endsWith('.glb'));
    const byName = new Map(glbFiles.map((f) => [path.basename(f).toLowerCase(), f]));

    const copied = [];
    for (const item of MODEL_MAP) {
      let src = null;
      let pickedName = null;
      for (const candidate of item.candidates) {
        const hit = byName.get(candidate.toLowerCase());
        if (hit) {
          src = hit;
          pickedName = candidate;
          break;
        }
      }
      if (!src) {
        throw new Error(
          `Missing GLB for slot "${item.slot}". Available GLBs: ${[...byName.keys()].slice(0, 25).join(', ')}`
        );
      }
      const dst = path.join(TARGET_DIR, `${item.slot}.glb`);
      fs.copyFileSync(src, dst);
      const kb = (fs.statSync(dst).size / 1024).toFixed(1);
      copied.push({ slot: item.slot, source: pickedName, kb });
      console.log(`  ✓ ${item.slot}.glb <- ${pickedName} (${kb} KB)`);
    }

    const licenseSrc = allFiles.find((f) => /license/i.test(path.basename(f)));
    const licenseDst = path.join(TARGET_DIR, 'LICENSE.txt');
    if (licenseSrc) {
      fs.copyFileSync(licenseSrc, licenseDst);
    } else {
      fs.writeFileSync(
        licenseDst,
        'Kenney Car Kit — CC0 1.0 Universal (Public Domain)\nSource: https://kenney.nl/assets/car-kit\n',
        'utf8'
      );
    }

    const colormapSrc = allFiles.find((f) => path.basename(f).toLowerCase() === 'colormap.png');
    if (!colormapSrc) {
      throw new Error('Missing Textures/colormap.png in Kenney Car Kit archive');
    }
    const texDir = path.join(TARGET_DIR, 'Textures');
    fs.mkdirSync(texDir, { recursive: true });
    fs.copyFileSync(colormapSrc, path.join(texDir, 'colormap.png'));
    console.log('  ✓ Textures/colormap.png');

    console.log(`\nDone! Installed ${copied.length} CC0 vehicle GLB models into ${TARGET_DIR}`);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
