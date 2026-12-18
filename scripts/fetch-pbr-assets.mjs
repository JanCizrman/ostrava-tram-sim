import fs from 'node:fs/promises';
import path from 'node:path';

const USER_AGENT = 'OstravaTramSim-AssetFetcher/1.0';
const ROOT = process.cwd();

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, buf);
  return buf;
}

function validateHdr(buf, filePath) {
  const head = buf.subarray(0, 32).toString('ascii');
  if (!head.startsWith('#?RADIANCE') && !head.startsWith('#?RGBE')) {
    throw new Error(`Invalid HDR header in ${filePath}: ${JSON.stringify(head.slice(0, 20))}`);
  }
  if (buf.length < 50_000) {
    throw new Error(`HDR too small (${buf.length} B): ${filePath}`);
  }
}

function validateJpg(buf, filePath, minBytes = 10_000) {
  if (buf.length < minBytes || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) {
    throw new Error(`Invalid JPEG in ${filePath} (size=${buf.length}, min=${minBytes})`);
  }
}

function pickBestAsset(assets, matcher) {
  const candidates = Object.entries(assets)
    .map(([id, meta]) => ({ id, meta, score: matcher(id, meta) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (b.meta.download_count ?? 0) - (a.meta.download_count ?? 0));
  if (candidates.length === 0) {
    throw new Error('No matching Poly Haven asset found');
  }
  return candidates[0];
}

function scoreHdri(id, meta) {
  const cats = (meta.categories ?? []).map((c) => c.toLowerCase());
  const tags = (meta.tags ?? []).map((t) => t.toLowerCase());
  const name = `${id} ${meta.name ?? ''}`.toLowerCase();
  if (cats.includes('indoor') || cats.includes('studio') || cats.includes('night')) return 0;
  if (!cats.includes('outdoor') && !cats.includes('skies')) return 0;
  let score = 0;
  if (cats.includes('partly cloudy') || tags.includes('partly cloudy') || name.includes('partly')) score += 50;
  if (cats.includes('day') || tags.includes('day') || tags.includes('daylight') || name.includes('day')) score += 30;
  if (tags.includes('clouds') || tags.includes('cloud')) score += 20;
  if (cats.includes('clear') || cats.includes('midday')) score += 15;
  if (tags.includes('sunset') || tags.includes('sunrise') || tags.includes('dusk') || tags.includes('overcast')) score -= 25;
  if (name.includes('meadow') || name.includes('park') || name.includes('kloofendal') || name.includes('symmetrical')) score += 10;
  return score;
}

function makeTextureScorer({ includeCats = [], includeTags = [], includeWords = [], excludeWords = [] }) {
  return (id, meta) => {
    const cats = (meta.categories ?? []).map((c) => c.toLowerCase());
    const tags = (meta.tags ?? []).map((t) => t.toLowerCase());
    const text = `${id} ${meta.name ?? ''} ${tags.join(' ')} ${cats.join(' ')}`.toLowerCase();
    for (const ex of excludeWords) {
      if (text.includes(ex)) return 0;
    }
    let score = 0;
    for (const c of includeCats) {
      if (cats.includes(c)) score += 30;
    }
    for (const t of includeTags) {
      if (tags.includes(t)) score += 20;
    }
    for (const w of includeWords) {
      if (text.includes(w)) score += 15;
    }
    return score;
  };
}

function extractJpgMap(files, keys, resolution = '1k') {
  for (const key of keys) {
    const entry = files[key]?.[resolution]?.jpg;
    if (entry?.url) return { key, url: entry.url };
  }
  return null;
}

async function main() {
  console.log('Fetching Poly Haven asset catalogs...');
  const [hdris, textures] = await Promise.all([
    fetchJson('https://api.polyhaven.com/assets?t=hdris'),
    fetchJson('https://api.polyhaven.com/assets?t=textures'),
  ]);

  const selectedHdri = pickBestAsset(hdris, scoreHdri);
  const textureTargets = [
    {
      slot: 'asphalt',
      pinnedId: 'asphalt_pit_lane',
      resolution: '2k',
      scorer: makeTextureScorer({
        includeCats: ['asphalt', 'roads'],
        includeTags: ['asphalt', 'road', 'tarmac'],
        includeWords: ['asphalt', 'tarmac'],
        excludeWords: ['snow', 'wet', 'damaged', 'pothole', 'yellow', 'line'],
      }),
    },
    {
      slot: 'ballast',
      pinnedId: 'rocks_ground_05',
      resolution: '2k',
      scorer: makeTextureScorer({
        includeCats: ['ground', 'rock', 'gravel'],
        includeTags: ['gravel', 'ballast', 'pebbles', 'crushed'],
        includeWords: ['gravel', 'ballast', 'stone'],
        excludeWords: ['snow', 'mud', 'sand', 'moss', 'leaf', 'leaves'],
      }),
    },
    {
      slot: 'pavement',
      pinnedId: 'square_concrete_pavers',
      resolution: '1k',
      scorer: makeTextureScorer({
        includeCats: ['pavement', 'stone', 'concrete', 'floor'],
        includeTags: ['pavement', 'cobble', 'sidewalk', 'tiles', 'concrete'],
        includeWords: ['pavement', 'sidewalk', 'paving', 'concrete_tile', 'cobble'],
        excludeWords: ['snow', 'moss', 'damaged', 'mud'],
      }),
    },
    {
      slot: 'plaster',
      pinnedId: 'white_stucco',
      resolution: '1k',
      scorer: makeTextureScorer({
        includeCats: ['plaster', 'wall'],
        includeTags: ['plaster', 'stucco', 'wall', 'facade'],
        includeWords: ['plaster', 'stucco'],
        excludeWords: ['peeling', 'damaged', 'dirty', 'moss', 'brick'],
      }),
    },
    {
      slot: 'brick',
      pinnedId: 'brick_wall_006',
      resolution: '1k',
      scorer: makeTextureScorer({
        includeCats: ['brick', 'wall'],
        includeTags: ['brick', 'red', 'masonry'],
        includeWords: ['red_brick', 'brick_wall', 'brick'],
        excludeWords: ['white', 'painted', 'grey', 'gray', 'yellow', 'moss', 'snow'],
      }),
    },
    {
      slot: 'grass',
      pinnedId: 'leafy_grass',
      resolution: '1k',
      scorer: makeTextureScorer({
        includeCats: ['floor', 'terrain', 'natural', 'outdoor'],
        includeTags: ['grass', 'green', 'nature', 'ground'],
        includeWords: ['leafy_grass', 'grass'],
        excludeWords: ['snow', 'dead', 'withered', 'burned', 'dry', 'rock', 'cliff'],
      }),
    },
  ];

  const onlyArg = process.argv.find((arg) => arg.startsWith('--only='));
  const onlySlot = onlyArg ? onlyArg.slice('--only='.length).trim() : '';

  let totalBytes = 0;
  const manifest = {
    hdri: { id: selectedHdri.id, name: selectedHdri.meta.name },
    textures: {},
  };

  if (!onlySlot || onlySlot === 'hdri') {
    // Download 1K HDRI
    const hdriFiles = await fetchJson(`https://api.polyhaven.com/files/${selectedHdri.id}`);
    const hdri1kUrl = hdriFiles.hdri?.['1k']?.hdr?.url;
    if (!hdri1kUrl) {
      throw new Error(`No 1k .hdr URL for ${selectedHdri.id}`);
    }
    const hdriDest = path.join(ROOT, 'public/assets/env/ostrava_day_1k.hdr');
    const hdriBuf = await downloadFile(hdri1kUrl, hdriDest);
    validateHdr(hdriBuf, hdriDest);
    totalBytes += hdriBuf.length;
    console.log(`HDRI ${selectedHdri.id} -> ostrava_day_1k.hdr (${(hdriBuf.length / 1024).toFixed(1)} KB)`);
  }

  // Download PBR texture sets (2K for asphalt & ballast, 1K for pavement/plaster/brick/grass)
  const filteredTargets = onlySlot
    ? textureTargets.filter((t) => t.slot === onlySlot)
    : textureTargets;
  for (const target of filteredTargets) {
    const picked =
      target.pinnedId && textures[target.pinnedId]
        ? { id: target.pinnedId, meta: textures[target.pinnedId] }
        : pickBestAsset(textures, target.scorer);
    const res = target.resolution ?? '1k';
    const minBytes = res === '2k' ? 50_000 : 10_000;
    const files = await fetchJson(`https://api.polyhaven.com/files/${picked.id}`);
    const diff = extractJpgMap(files, ['Diffuse', 'diff', 'col'], res);
    const nor = extractJpgMap(files, ['nor_gl'], res);
    const rough = extractJpgMap(files, ['Rough', 'rough'], res);
    const arm = extractJpgMap(files, ['arm'], res);

    if (!diff || !nor || (!rough && !arm)) {
      throw new Error(`Missing required ${res} jpg maps for ${picked.id} (${target.slot})`);
    }

    const dir = path.join(ROOT, 'public/assets/textures', target.slot);
    const diffBuf = await downloadFile(diff.url, path.join(dir, 'diffuse.jpg'));
    validateJpg(diffBuf, path.join(dir, 'diffuse.jpg'), minBytes);
    const norBuf = await downloadFile(nor.url, path.join(dir, 'nor_gl.jpg'));
    validateJpg(norBuf, path.join(dir, 'nor_gl.jpg'), minBytes);

    let roughFileName = 'rough.jpg';
    let roughBuf;
    if (rough) {
      roughBuf = await downloadFile(rough.url, path.join(dir, 'rough.jpg'));
      validateJpg(roughBuf, path.join(dir, 'rough.jpg'), minBytes);
    } else {
      roughFileName = 'arm.jpg';
      roughBuf = await downloadFile(arm.url, path.join(dir, 'arm.jpg'));
      validateJpg(roughBuf, path.join(dir, 'arm.jpg'), minBytes);
    }

    const setBytes = diffBuf.length + norBuf.length + roughBuf.length;
    totalBytes += setBytes;
    manifest.textures[target.slot] = {
      id: picked.id,
      name: picked.meta.name,
      resolution: res,
      roughnessMode: rough ? 'rough' : 'arm',
      files: ['diffuse.jpg', 'nor_gl.jpg', roughFileName],
      sizeKB: Number((setBytes / 1024).toFixed(1)),
    };
    console.log(
      `Texture [${target.slot}] ${picked.id} (${res}, ${rough ? 'Rough' : 'ARM'}) -> ${(setBytes / 1024).toFixed(1)} KB`,
    );
  }

  const totalMB = totalBytes / (1024 * 1024);
  console.log(`Total downloaded size: ${totalMB.toFixed(2)} MB`);
  if (totalMB > 40) {
    throw new Error(`Total downloaded size ${totalMB.toFixed(2)} MB exceeds 40 MB budget`);
  }
  console.log('MANIFEST_JSON=' + JSON.stringify(manifest));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
