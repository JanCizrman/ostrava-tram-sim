import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const USED_CUSTOM_VEHICLES = new Set([
  'generic_passenger_car_pack.glb',
  'porsche_911_gt3_rs_weissach.glb',
]);

function run(cmd, args, cwd = ROOT) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
}

function getRemoteUrl() {
  return execFileSync('git', ['config', '--get', 'remote.origin.url'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
}

function main() {
  const remoteUrl = getRemoteUrl();
  if (!remoteUrl) {
    throw new Error('Could not determine remote.origin.url');
  }

  console.log('1) Building production bundle (vite build)...');
  run(process.execPath, [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build'], ROOT);

  const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ostrava-gh-pages-'));
  try {
    console.log(`2) Staging dist/ into ${stageDir}...`);
    fs.cpSync(DIST_DIR, stageDir, { recursive: true });

    // Remove unused local custom GLBs from the web deploy to keep gh-pages lean
    const customDir = path.join(stageDir, 'assets', 'models', 'vehicles_custom');
    if (fs.existsSync(customDir)) {
      for (const entry of fs.readdirSync(customDir)) {
        if (!USED_CUSTOM_VEHICLES.has(entry)) {
          fs.rmSync(path.join(customDir, entry), { force: true });
        }
      }
    }

    // Ensure GitHub Pages serves real binary assets instead of Git LFS pointers
    fs.writeFileSync(
      path.join(stageDir, '.gitattributes'),
      [
        '*.glb -filter -diff -merge -text',
        '*.gltf -filter -diff -merge -text',
        '*.wav -filter -diff -merge -text',
        '*.ogg -filter -diff -merge -text',
        '*.mp3 -filter -diff -merge -text',
        '*.png -filter -diff -merge -text',
        '*.jpg -filter -diff -merge -text',
        '*.hdr -filter -diff -merge -text',
        '',
      ].join('\n'),
      'utf8'
    );

    // Ensure Jekyll does not hide dotfiles/underscored paths
    fs.writeFileSync(path.join(stageDir, '.nojekyll'), '', 'utf8');

    // Sanity check: confirm staged GLBs are real binaries, not LFS pointers
    for (const file of [
      path.join(stageDir, 'assets', 'models', 'vehicles', 'sedan.glb'),
      path.join(stageDir, 'assets', 'models', 'vehicles_custom', 'generic_passenger_car_pack.glb'),
      path.join(stageDir, 'assets', 'models', 'vehicles_custom', 'porsche_911_gt3_rs_weissach.glb'),
    ]) {
      const size = fs.existsSync(file) ? fs.statSync(file).size : 0;
      if (size < 1024) {
        throw new Error(`Expected real binary GLB (not LFS pointer) at ${file}, got ${size} bytes`);
      }
      console.log(`   OK ${path.relative(stageDir, file)} (${(size / 1024 / 1024).toFixed(2)} MB)`);
    }

    console.log('3) Committing & force-pushing gh-pages without LFS filters...');
    const userName = execFileSync('git', ['config', 'user.name'], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim() || 'Ostrava Tram Deploy';
    const userEmail = execFileSync('git', ['config', 'user.email'], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim() || 'deploy@localhost';
    const gitNoLfs = [
      '-c',
      'filter.lfs.clean=cat',
      '-c',
      'filter.lfs.smudge=cat',
      '-c',
      'filter.lfs.process=',
      '-c',
      'filter.lfs.required=false',
      '-c',
      `user.name=${userName}`,
      '-c',
      `user.email=${userEmail}`,
    ];
    run('git', [...gitNoLfs, 'init', '-b', 'gh-pages'], stageDir);
    run('git', [...gitNoLfs, 'add', '-A'], stageDir);
    run('git', [...gitNoLfs, 'commit', '-m', 'Deploy web build with real binary GLB/WAV/PNG assets (no LFS)'], stageDir);
    run('git', ['remote', 'add', 'origin', remoteUrl], stageDir);
    run('git', ['push', '--force', 'origin', 'gh-pages'], stageDir);
    console.log('Published cleanly to gh-pages!');
  } finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}

main();
