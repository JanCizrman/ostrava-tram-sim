# Simulátor ostravské tramvaje (DPO) — Hlavní příručka

Tento dokument definuje architekturu, pracovní příkazy a pravidla úspory kvót pro celý repozitář.

## Cíl a rozsah projektu

- **Engine:** Three.js + WebGPU + TypeScript + Vite (60 FPS v prohlížeči, vizuální kontrola přes `/browser`).
- **Svět:** Celá tramvajová síť Ostravy (DPO) postavená na **chunkovaném (dlaždicovém) streamování** terénu, kolejí a budov podle polohy tramvaje.
- **MVP koridor:** `Hlavní nádraží -> Stodolní -> Náměstí Republiky -> Nová Karolina -> Dolní Vítkovice` (~4 km).
- **Vozidla:** Nejprve **Stadler Tango NF2 („nOVA“)**, následně **T3R.P**.

## Architektura a striktní oddělení vrstev

- `src/core/` — čistá TypeScript fyzika tramvaje, jízda po spline křivkách, výhybky, semafory a jízdní řád. **ZÁKAZ** importů `three`, DOM, `window` nebo `document` (rychlé unit testy v Node).
- `src/world/` — chunkovaný loader mapy Ostravy (`512 m` dlaždice), převod WGS84 -> lokální metrický systém (počátek `Náměstí Republiky`), generátor kolejí, trolejí, zastávek a budov.
- `src/render/` — Three.js / WebGPU scéna, PBR materiály, denní/noční nasvícení, kabina, kamera a instancování (`InstancedMesh`).
- `data/osm/` — stažená a na chunky rozdělená geodata Ostravy (`manifest.json` + `chunks/chunk_<cx>_<cz>.json`).
- `tools/` — Python skripty pro stahování dat z Overpass API a dělení na mapové chunky.
- `public/assets/` — `models/`, `textures/`, `audio/` (binární assety pod Git LFS).
- `tests/` — deterministické Vitest testy fyziky, kolejové topologie a výhybek.
- `scripts/` — deterministické lifecycle hooky a pomocné skripty.

## Příkazy pro vývoj a testování

- **Dev server:** `npm run dev`
- **Typecheck:** `npx tsc --noEmit`
- **Build:** `npm run build` (s RTK: `rtk npm run build`)
- **Desktop release & zástupce na Ploše:** `npm run release:desktop` — po každém dokončeném milníku nebo viditelné změně hry vždy přestav Electron aplikaci (`release/`) a aktualizuj zástupce na Ploše (`Ostrava Tram Simulator (DPO).lnk`)!
- **Cílené unit testy:** `npx vitest run <soubor> --bail 1` (s RTK: `rtk npx vitest run <soubor> --bail 1`)
- **Stažení OSM dat:** `python tools/fetch_ostrava_osm.py` (přidej `--full-ostrava` pro celou síť DPO)

## 5 tvrdých invariantů šetření kvót

1. **Žádné čtení celých velkých souborů:** Vždy preferuj symbolický nástroj (`jcodemunch` MCP) nebo cílený rozsah řádků (`StartLine`/`EndLine`).
2. **Průzkum přes subagenta:** Pro mapování souborů, hledání definic a analýzu dopadu změn vždy deleguj úkol na subagenta `explorer` (`model: flash`).
3. **Komprese výstupů přes RTK:** U shell příkazů (`git`, testy, lintery, výpisy) preferuj prefix `rtk` (pokud je RTK nainstalováno), aby se výstup zkrátil před vstupem do kontextu.
4. **Žádné vedlejší úpravy:** Nikdy neupravuj dříve dokončené moduly mimo rozsah aktuálního úkolu.
5. **Deterministické testy jako povinnost:** Každá změna v `src/core/`, `src/world/` nebo `tools/` musí obsahovat deterministický unit test.
