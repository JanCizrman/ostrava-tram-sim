# Simulátor ostravské tramvaje (DPO) — Stav projektu

Tento dokument shrnuje aktuální architekturu repozitáře, dokončené milníky a hlavní vstupní body.

## Architektura vrstev

- **`src/core/`** — Čistá TypeScript fyzika, kinematika a herní simulace (žádné importy `three` nebo DOM):
  - `tramPhysics.ts`, `articulatedKinematics.ts` — jízda soupravy Stadler Tango NF2 (nOVA), adheze (včetně mokrých/zasněžených kolejí), dynamika brzd, komfort.
  - `trackGraph.ts`, `trackNetwork.ts`, `platformSpawn.ts` — graf kolejové sítě DPO, výhybky, směrování, hlášení zastávek a přesný výpočet spawnu `spawnS` na startovním nástupišti (`computePlatformSpawnS`, `findPlatformAlignedSpawnForCandidates`).
  - `timetable.ts`, `dpoLines.ts` — jízdní řád, obsluha zastávek, otevírání dveří (`E`), skóre řidiče a bonusy.
  - `pedestrians.ts` — deterministický stavový automat chodců (`waiting` → `walking_to_door` / `running_to_door` → `boarded` + `missed_stopped` + `alighting` → `leaving`) s bezpečnostním přerušením při zavření dveří.
  - `audio.ts` — procedurální Web Audio API syntéza (trakční měnič, klepání podvozků, pískání v ostrých obloucích, zvonek, dveře) a DPO hlášení zastávek (dvoutónový gong + `speechSynthesis` `cs-CZ`, ztlumení `M`).
  - `graphicsPresets.ts`, `lightingPresets.ts` — grafické presety (`Střední` | `Vysoké (GTX 1650)` | `Ultra`) a 5 atmosférických režimů (`Den`, `Podvečer`, `Noc`, `Déšť`, `Zima`).
  - `trafficSignals.ts`, `aiTraffic.ts`, `minimapMath.ts`, `keybindings.ts`, `tramProfiles.ts`, `saveManager.ts` — čočky, AI doprava, minimapa, klávesové zkratky, jízdní/DPO profily vozů a verzované ukládání (`ostrava_tram_sim_save_v1`).
  - `dispecer/` (`types.ts`, `ostravaMapData.ts`, `dispecerEngine.ts`, `takeoverReward.ts`) — tycoon simulace DPO Ostrava (ekonomika, špičky, eventy, zpomalený plynulý provoz, export/import stavu a výpočet odměny z 3D jízdy).
- **`src/world/`** — OSM loader a chunkované streamování Ostravy (`512 m` dlaždice):
  - `chunkManager.ts`, `stopPlacement.ts`, `traffic.ts`, `osmTypes.ts`, `coordinateSystem.ts`.
- **`src/render/`** — Three.js 3D scéna & 2.5D Canvas Dispečer:
  - `sceneManager.ts`, `tramModel.ts` (`clearcoat` PBR + detailní 3D kabina + vánoční řetěz + instancované dveře), `textures.ts` (procedurální PBR sady albedo/roughness/normal + noční okna), `environment.ts` (`PMREMGenerator` + `SkyDome`), `postProcessing.ts` (`EffectComposer` + selektivní `UnrealBloomPass` + `SMAAPass`), `weatherParticles.ts`, `chunkMeshBuilder.ts` (sloučené/instancované chunky + stromy), `cameraController.ts` (3 režimy `cab` / `chase` / `free` + pohupování kabiny), `switchVisuals.ts`, `trafficSignalVisuals.ts`, `aiTrafficVisuals.ts` (instancovaná auta a modro-bílé autobusy DPO), `pedestrians.ts` (8× `InstancedMesh` pro až 128 chodců).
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
- **Milník 12:** **Oprava spawnu na nástupišti + PC grafický overhaul (GTX 1650 @ 60 FPS), 3D kabina, atmosféra a zvuky DPO** — přesné zarovnání spawnu tramvaje u označníku startovního nástupiště (`spawnS`), `ACESFilmicToneMapping` + `PCFSoftShadowMap` (90×90 m posuvné stíny) + `PMREMGenerator` odlesky, procedurální PBR textury (`CanvasTexture` albedo/roughness/normal + svítící noční okna), selektivní `UnrealBloomPass` + `SMAAPass`, grafické presety (`Střední` / `Vysoké` / `Ultra`) a `F3` overlay (`Draw Calls < 200`), 3D kabina s pohyblivou pákou, 4 kontrolkami, stěrači, zrcátky, střešním panelem a 3 režimy kamery (`C`), 5 atmosfér (`Den`, `Podvečer`, `Noc`, `Déšť`, `Zima` + vánoční řetěz a kluzké koleje), modro-bílé autobusy DPO, dobíhající cestující (`+15 b.`), a procedurální DPO audio s hlášením zastávek (`cs-CZ`) a ztlumením (`M`).

## Příkazy pro vývoj a ověření

- Dev server: `npm run dev`
- Typecheck a produkční build: `npx tsc --noEmit && npm run build`
- Jednotkové testy: `npx vitest run --bail 1`
- Cílené testy Milníku 12: `npx vitest run tests/platformSpawn.test.ts tests/weatherAndGraphics.test.ts tests/runnersAndAudio.test.ts --bail 1`
