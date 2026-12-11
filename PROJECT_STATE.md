# Simulátor ostravské tramvaje (DPO) — Stav projektu

Tento dokument shrnuje aktuální architekturu repozitáře, dokončené milníky a hlavní vstupní body.

## Architektura vrstev

- **`src/core/`** — Čistá TypeScript fyzika, kinematika a herní simulace (žádné importy `three` nebo DOM):
  - `tramPhysics.ts`, `articulatedKinematics.ts` — jízda soupravy Stadler Tango NF2 (nOVA), adheze, dynamika brzd, komfort.
  - `trackGraph.ts`, `trackNetwork.ts` — graf kolejové sítě DPO, výhybky, směrování, hlášení zastávek.
  - `timetable.ts`, `dpoLines.ts` — jízdní řád, obsluha zastávek, otevírání dveří (`E`), skóre řidiče.
  - `pedestrians.ts` — deterministický stavový automat chodců (`waiting` → `walking_to_door` → `boarded` + `alighting` → `leaving`) s bezpečnostním přerušením při zavření dveří.
  - `trafficSignals.ts`, `aiTraffic.ts`, `minimapMath.ts`, `lightingPresets.ts`, `keybindings.ts`, `tramProfiles.ts`, `saveManager.ts` — čočky, AI doprava, minimapa, denní/noční režimy, klávesové zkratky, jízdní/DPO profily vozů a verzované ukládání (`ostrava_tram_sim_save_v1`).
  - `dispecer/` (`types.ts`, `ostravaMapData.ts`, `dispecerEngine.ts`, `takeoverReward.ts`) — tycoon simulace DPO Ostrava (ekonomika, špičky, eventy, zpomalený plynulý provoz, export/import stavu a výpočet odměny z 3D jízdy).
- **`src/world/`** — OSM loader a chunkované streamování Ostravy (`512 m` dlaždice):
  - `chunkManager.ts`, `stopPlacement.ts`, `osmTypes.ts`, `coordinateSystem.ts`.
- **`src/render/`** — Three.js 3D scéna & 2.5D Canvas Dispečer:
  - `sceneManager.ts`, `tramModel.ts`, `chunkMeshBuilder.ts`, `cameraController.ts`, `switchVisuals.ts`, `trafficSignalVisuals.ts`, `aiTrafficVisuals.ts`, `pedestrians.ts` (poolované 3D postavičky na nástupištích).
  - `dispecer/` (`isometricMapRenderer.ts`, `isoProjection.ts`, `ostravaCityProps.ts`, `ostravaLandmarks.ts`) — denní 2.5D izometrická mapa Ostravy s dominantami, minimapou, živým provozem a animovanými cestujícími na zastávkách.
- **`src/ui/`** — HUD, hlavní menu, minimapa a rozhraní Dispečera:
  - `hud.ts`, `mainMenu.ts`, `minimap.ts`.
  - `dispecer/` (`dispecerScreen.ts`, `dispecerShopModal.ts`, `tramIllustrations.ts`) — AAA glassmorphism Obchod & Vozovna se 3D rendery vozů a budov (`public/assets/shop/*.png`).
- **`tools/` & `data/osm/`** — Overpass OSM pipeline a skript extrakce obchodních renderů (`extract_shop_assets.py` / `.ps1`).

## Stav milníků

- **Milníky 1–9:** Základní fyzika a kinematika kloubové tramvaje Stadler Tango NF2, OSM mapa Ostravy (chunkované streamování), nástupiště a přístřešky, výhybky, semafory (čočky), AI silniční a kolejová doprava, kabinový i vnější pohled, HUD, den/noc a jízdní řád.
- **Milník 10:** Režim **Dispečer DPO (Ostrava Tycoon)** — správa linek, stavba tratí a zastávek, vozový park (T3 Solo, T3+T3, VarioLF, Stadler nOVA), upgrady vozovny a ostravské eventy.
- **Milník 10.5:** Kompletní přestavba mapy Dispečera na **světlé denní 2.5D izometrické město**, ostravské dominanty (DOV, Karolina, Hlavní nádraží, Ostravar Aréna), radarová minimapa, bezkolizní popisky a vyvážené tempo pohybu tramvají a času.
- **Milník 11:** **AAA redesign Obchodu & Vozovny** s 3D rendery (včetně ostravské modro-bílo-žluté Tatry T3) bez oříznutých okrajů + **živí animovaní chodci** čekající na zastávkách a nastupující/vystupující ze souprav v 3D simulátoru i 2.5D režimu Dispečer.
- **Milník 12A:** **Propojení Dispečer DPO ↔ 3D Simulátor + Automatické ukládání (`localStorage`)** — kliknutí na tramvaj na 2.5D mapě otevře kartu vozu s tlačítkem `Převzít řízení (3D)`, 3D simulátor převezme linku, DPO nátěr i jízdní profil (`Tatra T3`, `T3+T3`, `VarioLF`, `Stadler Tango NF2`), během jízdy zobrazuje horní ukazatel výdělku a tlačítko `Zpět do Dispečera`, po návratu připíše odměnu do rozpočtu DPO s toastem; kompletní stav Dispečera, nejlepší 3D skóre i nastavení se ukládají do `ostrava_tram_sim_save_v1` (po akcích, každých 30 s i při odchodu ze stránky) včetně štítku `Pokračovat` a potvrzeného resetu v menu i Dispečeru.

## Příkazy pro vývoj a ověření

- Dev server: `npm run dev`
- Typecheck a produkční build: `npx tsc --noEmit && npm run build`
- Jednotkové testy: `npx vitest run --bail 1`
- Cílené testy chodců, Dispečera, převzetí a ukládání: `npx vitest run tests/pedestrians.test.ts tests/dispecer.test.ts tests/timetable.test.ts tests/saveManager.test.ts tests/takeoverReward.test.ts --bail 1`
