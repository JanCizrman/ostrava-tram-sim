import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

function osmDataPlugin(): Plugin {
  let rootDir = process.cwd();

  const attachMiddleware = (middlewares: {
    use: (
      prefix: string,
      handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
    ) => void;
  }) => {
    const osmRoot = path.resolve(rootDir, 'data', 'osm');
    middlewares.use('/data/osm', (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const rawUrl = (req.url ?? '/').split('?')[0];
      const relPath = decodeURIComponent(rawUrl).replace(/^\/+/, '');
      const resolved = path.resolve(osmRoot, relPath);
      if (!resolved.startsWith(osmRoot + path.sep) && resolved !== osmRoot) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      fs.createReadStream(resolved).pipe(res);
    });
  };

  return {
    name: 'ostrava-osm-data',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
    closeBundle() {
      const srcDir = path.resolve(rootDir, 'data', 'osm');
      const outDir = path.resolve(rootDir, 'dist', 'data', 'osm');
      if (fs.existsSync(srcDir)) {
        fs.mkdirSync(path.dirname(outDir), { recursive: true });
        fs.cpSync(srcDir, outDir, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [osmDataPlugin()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
