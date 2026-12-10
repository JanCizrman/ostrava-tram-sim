import { OstravaSceneManager } from './render/sceneManager.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('Root element #app not found.');
}

const sceneManager = new OstravaSceneManager(app);
sceneManager.start().catch((err: unknown) => {
  console.error('Failed to start Ostrava Tram Simulator:', err);
  app.innerHTML = `
    <main style="display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center;color:#fca5a5;">
      <div>
        <h1 style="margin:0 0 8px;">Chyba spuštění simulátoru</h1>
        <p style="margin:0;opacity:0.85;">${err instanceof Error ? err.message : String(err)}</p>
      </div>
    </main>
  `;
});
