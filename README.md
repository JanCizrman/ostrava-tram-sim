# Ostrava Tram Simulator (DPO)

3D tramvajový simulátor dopravní sítě Dopravního podniku Ostrava (DPO) postavený na **Three.js**, **TypeScript**, **Vite** a **Electron**.

## Hlavní dokumentace
- [PROJECT_STATE.md](./PROJECT_STATE.md) — architektura vrstev, dokončené milníky a technické detaily.
- [CREDITS.md](./CREDITS.md) — autoři a licence 3D modelů, textur, HDRI a mapových dat.
- [AGENTS.md](./AGENTS.md) — pravidla projektu a pracovní příkazy.

## Rychlé příkazy
- Vývojový server: `npm run dev`
- Typecheck: `npx tsc --noEmit`
- Unit testy: `npx vitest run`
- Produkční build: `npm run build`
- Desktop portable build (`.exe` + zástupce na Ploše): `npm run release:desktop`
