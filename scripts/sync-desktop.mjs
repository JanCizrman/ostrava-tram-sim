import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const shortcutOnly = process.argv.includes('--shortcut-only');

if (!shortcutOnly) {
  const isWin = process.platform === 'win32';
  const res = spawnSync(
    isWin ? 'cmd.exe' : 'npm',
    isWin ? ['/d', '/s', '/c', 'npm run electron:build'] : ['run', 'electron:build'],
    { cwd: ROOT, stdio: 'inherit' }
  );
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

const unpackedExe = path.join(ROOT, 'release', 'win-unpacked', 'Ostrava Tram Simulator (DPO).exe');
const portableExe = path.join(ROOT, 'release', 'Ostrava-Tram-Simulator-DPO-0.1.0-portable.exe');
const targetExe = fs.existsSync(unpackedExe) ? unpackedExe : portableExe;

if (!fs.existsSync(targetExe)) {
  console.error(`Desktop executable not found in release/: checked ${unpackedExe} and ${portableExe}`);
  process.exit(1);
}

if (process.platform === 'win32') {
  const workingDir = path.dirname(targetExe);
  const psScript = [
    "$desktop = [Environment]::GetFolderPath('Desktop');",
    "if (-not $desktop) { $desktop = Join-Path $env:USERPROFILE 'Desktop' }",
    "$lnkPath = Join-Path $desktop 'Ostrava Tram Simulator (DPO).lnk';",
    "$ws = New-Object -ComObject WScript.Shell;",
    '$sc = $ws.CreateShortcut($lnkPath);',
    `$sc.TargetPath = '${targetExe.replace(/'/g, "''")}';`,
    `$sc.WorkingDirectory = '${workingDir.replace(/'/g, "''")}';`,
    "$sc.Description = 'Ostrava Tram Simulator (DPO) — nejnovější desktopová verze';",
    `$sc.IconLocation = '${targetExe.replace(/'/g, "''")},0';`,
    '$sc.Save();',
    'Write-Output $lnkPath;',
  ].join(' ');

  const lnkOut = execFileSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psScript],
    { encoding: 'utf8' }
  ).trim();
  console.log(`Desktop shortcut updated: ${lnkOut} -> ${targetExe}`);
} else {
  console.log(`Non-Windows host (${os.platform()}): built desktop binary at ${targetExe}`);
}
