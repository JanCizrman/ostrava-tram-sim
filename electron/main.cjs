'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, Menu, protocol } = require('electron');

const APP_SCHEME = 'app';
const APP_HOST = 'ostrava-tram-sim';
const WINDOW_TITLE = 'Ostrava Tram Simulator (DPO)';
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
};

// Enable hardware-accelerated WebGL and GPU rasterization (GTX 1650 / Windows D3D11 safe defaults).
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-webgl');
app.commandLine.appendSwitch('enable-gpu-rasterization');
if (process.platform === 'win32') {
  app.commandLine.appendSwitch('use-angle', 'd3d11');
}
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

const smokeTestEnv = process.env.OSTRAVA_SMOKE_TEST_MS;
const smokeTestActive = typeof smokeTestEnv === 'string' && smokeTestEnv.trim() !== '';
const smokeWaitMs = smokeTestActive
  ? Math.min(30000, Math.max(1500, Number(smokeTestEnv) || 6000))
  : 0;

const smokeState = {
  consoleErrors: [],
  failedLoads: [],
  renderProcessGone: [],
  protocol404s: [],
  servedCount: 0,
};

let mainWindow = null;

if (process.env.ELECTRON_ALLOW_MULTI_INSTANCE !== '1') {
  const gotLock = app.requestSingleInstanceLock();
  if (!gotLock) {
    app.quit();
  }
}

app.on('second-instance', () => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.focus();
});

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    let parsedUrl;
    try {
      parsedUrl = new URL(request.url);
    } catch {
      return new Response('Bad Request', { status: 400 });
    }

    if (parsedUrl.host !== APP_HOST) {
      return new Response('Forbidden', { status: 403 });
    }

    let decodedPath;
    try {
      decodedPath = decodeURIComponent(parsedUrl.pathname);
    } catch {
      return new Response('Bad Request', { status: 400 });
    }

    const trimmed = decodedPath.replace(/^\/+/, '');
    const relPath = trimmed === '' ? 'index.html' : trimmed;
    const targetPath = path.resolve(DIST_DIR, relPath);
    const relativeToDist = path.relative(DIST_DIR, targetPath);

    if (
      relativeToDist.startsWith('..') ||
      path.isAbsolute(relativeToDist)
    ) {
      return new Response('Forbidden', { status: 403 });
    }

    try {
      const data = await fs.promises.readFile(targetPath);
      smokeState.servedCount += 1;
      return new Response(request.method === 'HEAD' ? null : data, {
        status: 200,
        headers: {
          'Content-Type': getMimeType(targetPath),
          'Content-Length': String(data.byteLength),
          'Cache-Control': 'no-cache',
        },
      });
    } catch {
      smokeState.protocol404s.push(request.url);
      return new Response('Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  });
}

function writeSmokeReportAndExit(report) {
  const reportPath = process.env.OSTRAVA_SMOKE_REPORT;
  const serialized = JSON.stringify(report, null, 2);
  if (reportPath) {
    try {
      fs.writeFileSync(reportPath, serialized, 'utf8');
    } catch (err) {
      console.error('Failed to write smoke report:', err);
    }
  }
  console.log(serialized);
  app.exit(report.ok ? 0 : 1);
}

function attachSmokeListeners(win) {
  let finished = false;
  const safetyTimer = setTimeout(() => {
    if (finished) return;
    finished = true;
    writeSmokeReportAndExit({
      ok: false,
      reason: 'smoke_timeout',
      windowTitle: WINDOW_TITLE,
      consoleErrors: smokeState.consoleErrors,
      failedLoads: smokeState.failedLoads,
      renderProcessGone: smokeState.renderProcessGone,
      protocol404s: smokeState.protocol404s,
      servedCount: smokeState.servedCount,
    });
  }, smokeWaitMs + 15000);

  win.webContents.on('console-message', (details) => {
    if (details && details.level === 'error') {
      smokeState.consoleErrors.push({
        message: details.message,
        lineNumber: details.lineNumber,
        sourceId: details.sourceId,
      });
    }
  });

  win.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    smokeState.failedLoads.push({
      errorCode,
      errorDescription,
      validatedURL,
    });
  });

  win.webContents.on('render-process-gone', (_event, details) => {
    smokeState.renderProcessGone.push(details);
  });

  win.webContents.once('did-finish-load', () => {
    setTimeout(async () => {
      if (finished || win.isDestroyed()) return;
      finished = true;
      clearTimeout(safetyTimer);
      try {
        const probe = await win.webContents.executeJavaScript(`
          (async () => {
            const canvas = document.querySelector('#app canvas');
            let webglOk = false;
            try {
              const probeCanvas = canvas || document.createElement('canvas');
              const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
              webglOk = Boolean(gl);
            } catch {
              webglOk = false;
            }
            const osmRes = await fetch('./data/osm/manifest.json');
            const annRes = await fetch('./assets/audio/announcements/manifest.json');
            const shopRes = await fetch('./assets/shop/stadler-nova.png');
            return {
              origin: window.location.origin,
              title: document.title,
              hasCanvas: Boolean(canvas),
              webglOk,
              osmManifestStatus: osmRes.status,
              announcementsManifestStatus: annRes.status,
              shopImageOk: shopRes.status,
            };
          })()
        `);

        const ok =
          smokeState.consoleErrors.length === 0 &&
          smokeState.failedLoads.length === 0 &&
          smokeState.renderProcessGone.length === 0 &&
          smokeState.protocol404s.length === 0 &&
          smokeState.servedCount > 0 &&
          Boolean(probe.hasCanvas) &&
          Boolean(probe.webglOk) &&
          probe.osmManifestStatus === 200 &&
          probe.announcementsManifestStatus === 200 &&
          probe.shopImageOk === 200;

        writeSmokeReportAndExit({
          ok,
          windowTitle: win.getTitle(),
          origin: probe.origin,
          documentTitle: probe.title,
          hasCanvas: probe.hasCanvas,
          webglOk: probe.webglOk,
          osmManifestStatus: probe.osmManifestStatus,
          announcementsManifestStatus: probe.announcementsManifestStatus,
          shopImageOk: probe.shopImageOk,
          servedCount: smokeState.servedCount,
          consoleErrors: smokeState.consoleErrors,
          failedLoads: smokeState.failedLoads,
          renderProcessGone: smokeState.renderProcessGone,
          protocol404s: smokeState.protocol404s,
        });
      } catch (err) {
        writeSmokeReportAndExit({
          ok: false,
          reason: 'probe_error',
          error: err instanceof Error ? err.message : String(err),
          consoleErrors: smokeState.consoleErrors,
          failedLoads: smokeState.failedLoads,
          renderProcessGone: smokeState.renderProcessGone,
          protocol404s: smokeState.protocol404s,
          servedCount: smokeState.servedCount,
        });
      }
    }, smokeWaitMs);
  });
}

function createMainWindow() {
  Menu.setApplicationMenu(null);

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1280,
    minHeight: 720,
    title: WINDOW_TITLE,
    backgroundColor: '#0f172a',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow = win;

  win.on('page-title-updated', (event) => {
    event.preventDefault();
  });

  win.once('ready-to-show', () => {
    if (!win.isDestroyed()) {
      win.show();
    }
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11' && !input.isAutoRepeat) {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });

  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  if (smokeTestActive) {
    attachSmokeListeners(win);
  }

  const rendererUrl = process.env.ELECTRON_RENDERER_URL;
  if (typeof rendererUrl === 'string' && rendererUrl.trim() !== '') {
    win.loadURL(rendererUrl.trim());
  } else {
    win.loadURL(`${APP_SCHEME}://${APP_HOST}/index.html`);
  }
}

app.whenReady().then(() => {
  registerAppProtocol();
  createMainWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});
