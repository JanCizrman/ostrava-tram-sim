import { CHUNK_SIZE_METERS, OSTRAVA_ORIGIN } from './core/index.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (app) {
  app.innerHTML = `
    <main style="display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center;">
      <div>
        <h1 style="margin:0 0 8px;font-size:1.5rem;color:#38bdf8;">Simulátor ostravské tramvaje (DPO)</h1>
        <p style="margin:0;opacity:0.85;">Prostředí připraveno • Počátek: ${OSTRAVA_ORIGIN.name} (${OSTRAVA_ORIGIN.lat}, ${OSTRAVA_ORIGIN.lon}) • Chunk: ${CHUNK_SIZE_METERS} m</p>
      </div>
    </main>
  `;
}
