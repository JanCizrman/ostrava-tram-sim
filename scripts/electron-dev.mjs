import { spawn } from 'node:child_process';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const electronBinary = require('electron');

const DEV_URL = 'http://127.0.0.1:5173';
const viteBin = path.resolve(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');

const viteProc = spawn(
  process.execPath,
  [viteBin, '--host', '127.0.0.1', '--port', '5173', '--strictPort'],
  {
    cwd: rootDir,
    stdio: 'inherit',
  }
);

let electronProc = null;
let shuttingDown = false;

function cleanup(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (electronProc && !electronProc.killed) {
    electronProc.kill();
  }
  if (!viteProc.killed) {
    viteProc.kill();
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => cleanup(130));
process.on('SIGTERM', () => cleanup(143));

viteProc.on('exit', (code) => {
  if (!shuttingDown) {
    cleanup(code ?? 1);
  }
});

function checkServerReady() {
  return new Promise((resolve) => {
    const req = http.get(`${DEV_URL}/`, (res) => {
      res.resume();
      resolve((res.statusCode ?? 500) < 500);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForVite(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (shuttingDown) return false;
    if (await checkServerReady()) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

const ready = await waitForVite();
if (!ready) {
  console.error(`Timed out waiting for Vite dev server at ${DEV_URL}`);
  cleanup(1);
}

electronProc = spawn(electronBinary, ['.'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    ELECTRON_RENDERER_URL: DEV_URL,
  },
});

electronProc.on('exit', (code) => {
  cleanup(code ?? 0);
});
