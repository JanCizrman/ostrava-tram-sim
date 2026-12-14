# Simulátor ostravské tramvaje (DPO) — Stav projektu

Tento dokument shrnuje aktuální architekturu repozitáře, dokončené milníky a hlavní vstupní body.

## Architektura vrstev

- **`src/core/`** — Čistá TypeScript fyzika, kinematika a herní simulace (žádné importy `three` nebo DOM):
  - `tramPhysics.ts`, `articulatedKinematics.ts` — fyzika tramvají DPO, adheze na mokru/sněhu, skluz kol, pískování (`sandLevel01`), elektromagnetická kolejnicová brzda (bez penalizace komfortu při odvrácení hrozící kolize do 25 m) a tempomat (`computeCruiseControllerTarget`).
  - `collision.ts` — 2D OBB/SAT detekce kolizí pro jednotlivé články souprav (`buildTramSectionObbs`), AI auta a tramvaje + vyhodnocení vykolejení na výhybkách/obloucích (`Standard` | `Simulace`).
  - `hazards.ts` — generátor zón pomalé jízdy (`15 km/h`), dynamické překážky na trati (auto zasahující do profilu, nepozorný chodec; uvolnění zvonkem) a kotvy ostravských dominant (`resolveLandmarkAnchors`).
  - `driverReport.ts` — Karta řidiče DPO (`computeDriverReport`, známka `A`–`F`, výplata do Dispečera a rekordy linek).
  - `trackGraph.ts`, `trackNetwork.ts`, `platformSpawn.ts` — graf kolejové sítě DPO, výhybky, směrování, omezení rychlosti včetně dočasných pomalých jízd a přesný spawn na startovním nástupišti (`spawnS`).
  - `timetable.ts`, `dpoLines.ts` — jízdní řád, obsluha zastávek s násobičem doby nástupu dle typu vozu, otevírání dveří (`E`), skóre řidiče, bonusy a `grantDelayAllowanceSec` při první pomoci.
  - `pedestrians.ts` — deterministický stavový automat chodců (`waiting` → `walking_to_door` / `running_to_door` → `boarded` + `missed_stopped` + `alighting` → `leaving`).
  - `aiTraffic.ts` — IDM car-following (`computeIdmAcceleration`), blinkry, dávání přednosti tramvajím, vozidla IZS (`Sanitka` / `Policie ČR` + `evaluatePlayerIzsInteraction`), AI tramvaje DPO (`T3` / `VarioLF` / `Stadler`) zastavující na zastávkách a zdravící hráče do 35 m.
  - `audio.ts` — procedurální Web Audio API syntéza (trakce s laděním dle vozu, skřípání v oblouku, zvonek i odpověď AI tramvaje, dveře, DPO hlášení `cs-CZ`, náraz, kolejnicová brzda, syčení písku, skluz kol, cvakání blinkrů, jiskry pantografu, dvoutónová siréna IZS s Dopplerovým efektem, `playCleaningSwish` a `playSwitchClank`).
  - `graphicsPresets.ts`, `lightingPresets.ts` — grafické presety (`Střední` | `Vysoké (GTX 1650)` | `Ultra`), 5 atmosfér (`Den`, `Podvečer`, `Noc`, `Déšť`, `Zima`) a plynulý dynamický čas dne (`interpolateAtmosphereByClock`).
  - `trafficSignals.ts`, `minimapMath.ts`, `keybindings.ts` (`ostrava_tram_keybinds_v3` s migrací z `v2`), `tramProfiles.ts`, `saveManager.ts` (`ostrava_tram_sim_save_v1` včetně rekordů linek, nastavení vozu/realismu a volitelné sekce `career`).
  - `derailmentPhysics.ts` — kluzná 2D/3D rigid-body fyzika vykolejené soupravy se spojením článků, třením a nakolejením.
  - `wipers.ts` — stavový automat stěračů čelního skla (vypnuto / cyklovač / rychle).
  - `playerController.ts`, `onFootTasks.ts` — pěší režim řidiče v salonu i venku (okruh ~35 m od vozu) a interaktivní úkoly (úklid nepořádku, 3kroková první pomoc s příjezdem IZS, ruční přehození zamrzlé výhybky, záchranná brzda / zapomenuté zavazadlo).
  - `career.ts`, `missions.ts` — kariérní profil DPO (6 hodností, XP, odemykání vozů a linek v kariéře při zachování volného Sandboxu), 6 scénářových misí (0–3 hvězdičky) a 3 denní směnové výzvy.
  - `dispecer/` (`types.ts`, `ostravaMapData.ts`, `dispecerEngine.ts`, `takeoverReward.ts`) — tycoon simulace DPO Ostrava, převzetí řízení v 3D a sdílená ekonomika.
- **`src/world/`** — OSM loader, chunkované streamování Ostravy (`512 m`), AI provoz a dominanty:
  - `chunkManager.ts`, `stopPlacement.ts`, `osmTypes.ts`, `traffic.ts`, `aiTrams.ts`, `hazards.ts`, `landmarks.ts`.
- **`src/render/`** — Three.js 3D scéna & 2.5D Canvas Dispečer:
  - `sceneManager.ts`, `tramModel.ts`, `tramInterior.ts` (detailní 1st person kabiny Tatra T3 / VarioLF / Stadler Tango NF2 se stěrači a animovaným řadičem + průchozí 3D salon s validátory ODIS, tlačítky STOP a DPO sedačkami), `sandParticles.ts` (proud písku pod podvozky a 15s stopa posypu na kolejích), `derailmentController.ts`, `playerModel.ts`, `onFootMode.ts`, `onFootTaskVisuals.ts`, `gameplaySession.ts`, `sideMirror.ts` (živé boční zrcátko `360×220` @ 30 Hz), `pantographSparks.ts`, `elpBoards.ts` (živé jantarové LED tabule DPO), `textures.ts`, `environment.ts`, `postProcessing.ts` (`UnrealBloomPass` + `SMAAPass`), `weatherParticles.ts`, `chunkMeshBuilder.ts` (mokrý odrazivý asfalt v dešti, vícelaločné koruny stromů, instancovaná zaparkovaná auta a přechodové semafory), `cameraController.ts` (3 režimy, rozhlížení v kabině s návratem a otřesy při kolizi/vykolejení), `switchVisuals.ts`, `trafficSignalVisuals.ts`, `aiTrafficVisuals.ts` (AI tramvaje T3/VarioLF/Stadler, IDM auta s brzdovými/směrovými světly, IZS majáky), `pedestrians.ts`.
  - `dispecer/` (`isometricMapRenderer.ts`, `isoProjection.ts`, `ostravaCityProps.ts`, `ostravaLandmarks.ts`).
- **`src/ui/`** — Minimalistický PC HUD, menu a modální okna:
  - `hud.ts` (prázdný střed a horní hrana, pravý horní OIS/BUSE terminál + rohové rychlé nastavení, levý dolní štíhlý řidičský blok s posuvníkem a řadou indikátorů, kontextová varování, režim čisté kabiny `H`, `F3` overlay), `onFootHud.ts`, `missionTracker.ts`, `mainMenu.ts` (3-kartový výběr vozu `Tatra T3` / `VarioLF` / `Stadler Tango NF2`, přepínač realismu `Standard` | `Simulace`, záložka `Kariéra & Mise DPO`), `careerModal.ts`, `driverReportModal.ts` (Karta řidiče `A`–`F`), `incidentModal.ts` (Mimořádná událost — odklizení nehody / vykolejená vzdálenost a nakolejení), `minimap.ts`, `dispecer/`.

## Stav milníků

- **Milníky 1–12:** Kompletní 3D koridor Ostravy DPO, chunkované streamování, výhybky a čočky, režim Dispečer DPO (2.5D izometrická mapa + Obchod), živí chodci, propojení Dispečer ↔ 3D s `localStorage` autosave, PC PBR/Bloom overhaul (`GTX 1650`) a DPO audio.
- **Mega Release (Milníky 13–15 + Grafický polish):**
  - **Minimalistický PC HUD & Čistá kabina (`H`):** Sjednocený palubní počítač DPO vpravo nahoře, štíhlý řidičský blok vlevo dole, kontextová varování bez středových bannerů.
  - **Protijedoucí AI tramvaje DPO & Živé boční zrcátko (`R`):** Tramvaje `T3` / `VarioLF` / `Stadler` se zastavováním na zastávkách a odpovědí na zvonek (`Space`) do 35 m; živá kamera dveří (`360×220` @ 30 Hz) s automatickým vysunutím u zastávky.
  - **Dopravní události, Ostravské dominanty & ELP tabule:** Úseky pomalé jízdy `15 km/h`, dynamické překážky uvolnitelné zvonkem, jiskření pantografu v dešti/sněhu, 4 osvětlené 3D dominanty (Dolní Vítkovice + Bolt Tower + Gong, Nová Karolina & Trojhalí, Hlavní nádraží, Centrum / Elektra) a živé ELP odjezdové tabule.
  - **Výběr vozu v 3D, Tempomat (`T`) & Karta řidiče DPO:** Volba `Tatra T3` / `VarioLF` / `Stadler Tango NF2` s odlišnou kabinou, zvukem a tempomatem, vyhodnocení směny známkou `A`–`F`, výplatou do Dispečera a rekordy linek v `localStorage`.
  - **OBB/SAT kolize, vykolejení & Chytrá AI doprava s IZS:** Přesná detekce kolizí po článcích, vykolejení při vysokém překročení rychlosti ve výhybkách/obloucích, IDM kolony bez prolínání, brzdová světla, blinkry a vozidla IZS (Sanitka / Policie) s Dopplerovou sirénou.
  - **Krizová fyzika & Web Audio:** Skluz kol na mokru/sněhu (`SKLUZ`), pískování (`P`), magnetická kolejnicová brzda (`Backspace`) s ochranou komfortu při odvrácení kolize do 25 m, blinkry (`A`/`D`/`F`) s bonusem před výhybkou.
  - **PC Grafický Polish (GTX 1650 @ 1080p, Draw Calls < 260):** 3D interiéry tramvají s cestujícími dle obsazenosti, mokrý odrazivý asfalt v dešti, dynamický čas dne, vícelaločné koruny stromů, zaparkovaná auta a přechodové semafory.

- **Milník 16 (Kariéra & Mise DPO, pěší režim, 1st Person interiér, pískování a fyzika vykolejení):**
  - Přemapované výchozí klávesy (`ostrava_tram_keybinds_v3` s migrací z `v2`): `Space` (magnetická brzda), `B`/`V` (zvonek), `F` (vystoupit/nastoupit/interakce), `U` (stěrače), `A`/`D`/`X` (blinkry / výstražná světla).
  - Viditelné pískování (`sandParticles.ts`) pod předními podvozky se stopou na kolejích (~15 s) a kluzná rigid-body fyzika vykolejení článkové soupravy (`derailmentPhysics.ts`, `derailmentController.ts`).
  - Vylepšené 1st person kabiny pro `Tatra T3`, `VarioLF` a `Stadler Tango NF2` (`tramInterior.ts`) s animovaným řadičem, stěrači, kapkami na skle, rozhlížením myší a průchozím 3D salonem.
  - Stylizovaný 3D model řidiče DPO (`playerModel.ts`), pěší režim uvnitř salonu i venku (`playerController.ts`, `onFootMode.ts`, `onFootHud.ts`) a 4 interaktivní úkoly (`onFootTasks.ts`, `onFootTaskVisuals.ts`: čištění, 3kroková první pomoc s příjezdem IZS, ruční přehození výhybky, záchranná brzda / zavazadlo).
  - Kariéra řidiče DPO (`career.ts`: 6 hodností, XP, odemykání v Kariéře vs. volný Sandbox), 6 scénářových misí a 3 denní výzvy (`missions.ts`, `careerModal.ts`, `missionTracker.ts`, `gameplaySession.ts`).

- **Milník 17 (Zákaz kolizí na kolejích, nulový Z-fighting, tenké troleje, textury vozidel/překážek, lidský ostravský hlas DPO, oprava Dopplera IZS, Bloom, budovy & Photo Mode `F9`):**
  - `src/world/corridorClearance.ts`: striktní 2D OBB/polygonová kontrola všech 4 ostravských dominant (min. 10 m od kolejí, 6 m od nástupišť, 5 m od silnic, spirálový posun nebo potlačení kolizní dominanty) i všech OSM budov.
  - `src/render/surfaceLayers.ts` + `src/render/chunkMeshBuilder.ts`: deterministická Y-hierarchie vrstev (`0.00` až `0.28 m`) s `polygonOffset` a deduplikací hranic chunků, oříznuté levé/pravé chodníky mimo křižovatky/koleje/nástupiště, BKP přejezdové panely, tenké dráty troleje (`4.54 m`), sloupy mimo nástupiště a přesné ukotvení chodců na dlažbě (`Y_PLATFORM_TOP`/`Y_SIDEWALK`).
  - Kalibrace Bloomu (`lightingPresets.ts`, `graphicsPresets.ts`, `postProcessing.ts`: denní `threshold >= 1.0`, `strength 0.20–0.24`), bezešvé PBR textury (`textures.ts`) a kontaktní stíny (AO) pod tramvajemi, AI auty, chodci a sokly budov.
  - `src/render/vehicleTextures.ts` + `tramModel.ts` + `aiTrafficVisuals.ts` + `world/hazards.ts`: nátěry DPO (`T3`/`VarioLF`/`Stadler nOVA`), pružný kloubový měch a spřáhlo `T3+T3`, texturovaná AI auta s českou SPZ, autobus DPO, sanitka ZZS 155 (Battenburg) a Policie ČR 158, 3,5m ochrana přejezdů a texturované dopravní překážky/značky.
  - `src/core/announcements.ts` + `tools/generate_dpo_announcements.py` + `src/core/audio.ts`: přirozený český ženský hlas `cs-CZ-VlastaNeural` (`public/assets/audio/announcements/` + `manifest.json`) přes tramvajový PA filtr s gongem DPO a fallbackem na Web Speech, opravený Dopplerův efekt sirén IZS (`c_eff = 180 m/s`, `setTargetAtTime`) a městský ambient.
  - Členité přepracované ostravské dominanty (`landmarks.ts`), 4 architektonické styly budov s metrickými UV, městský mobiliář (`InstancedMesh`) a `Photo Mode` (`F9`, `src/render/photoMode.ts` s PNG snímky).

- **Hotfix Release (Milník 17.5 — 8 chirurgických oprav):**
  - **Bez výpadků kolejí a silnic (`sceneManager.ts`, `chunkMeshBuilder.ts`, `tools/fetch_ostrava_osm.py`):** 5×5 aktivní mřížka chunků (`loadRadius = 2`, `unloadRadius = 3`), průnik bounding boxů v `filterNearChunk`, deduplikované tratě/silnice napříč hranicemi chunků, přesné `computeBoundingBox()` + rozšířené `computeBoundingSphere()` a distanční LOD (`nearDetail <= 360 m`, `midDetail <= 580 m`, `chunkGrp <= 950 m`).
  - **Čisté přejezdy, výhybky a zóna opravy `15 km/h` (`surfaceLayers.ts`, `chunkMeshBuilder.ts`, `switchVisuals.ts`, `textures.ts`, `core/hazards.ts`, `world/hazards.ts`, `vehicleTextures.ts`):** úhlová detekce `isTransverseRoadCrossing` (`Y_TRACK_CROSSING_PANEL = 0.072`, bez obřích desek u souběžných silnic a bez kulatých pahýlů na koncích cest), deterministický výškový odstup štěrku a ořez vedlejší větve u výhybek, nízkoprofilová deska jazyků (`y = 0.098`) a rekonstruovaná stavba pomalé jízdy podle spline tratě (souvislé zábrany s nohami mimo profil, tabule `15` a `KONEC POMALÉ JÍZDY`, blikající majáky a odkrytý tmavý štěrk).
  - **Zákaz nouzové brzdy na `Shift` & oddělený zvuk brzdy/písku (`keybindings.ts`, `sceneManager.ts`, `audio.ts`):** `isEmergencyBrakeKey` reaguje výhradně na `Space` (namapovanou klávesu), odstraněn hardcoded fallback `ShiftLeft`; magnetická brzda má hluboký kovový ráz (`115→62 Hz` + `900 Hz`) a spojité kovové skřípění (`420–1380 Hz`) úměrné rychlosti, zatímco pískování (`P`) hraje samostatné vysokofrekvenční syčení (`2,6–6 kHz`).
  - **Viditelné pískování (`P`) & čistá noc (`sandParticles.ts`, `tramModel.ts`, `textures.ts`, `environment.ts`, `aiTrafficVisuals.ts`):** hustší okrový proud písku z předního podvozku a výrazná písková stopa nad temenem obou kolejnic (`SAND_DECAL_Y = Y_RAIL_TOP + 0.018`, šířka `0.16 m`, `15 s`); odstraněn obrácený zadní světelný kužel tramvaje a nahrazen měkkým předním aditivním glow halo, opraveno *shadow acne* v noci a vylepšeny noční materiály/brzdová světla AI vozidel.
  - **Kolize po nehodě/vykolejení & couvání přes výhybku (`aiTraffic.ts`, `world/traffic.ts`, `collision.ts`, `trackNetwork.ts`, `sceneManager.ts`):** `clearNearbyTrafficForRecovery` odsouvá AI tramvaje i auta v okruhu `35 m` na `>= 45 m` při odklizení nehody i nakolejení, AI tramvaje plynule brzdí za hráčem na téže koleji (`>= 8 m` odstup), hláška *„Nehoda odvrácena“* je potlačena při skutečném nárazu (`shouldShowCollisionAvertedHint`) a `commitAheadPath` uvolňuje starou větev při vycouvání za výhybku (`COMMIT_AHEAD_METERS = 12 m`) pro bezchybné přehození (`G`) a odbočení.

## Příkazy pro vývoj a ověření

- Dev server: `npm run dev`
- Typecheck a produkční build: `npx tsc --noEmit && npm run build`
- Jednotkové testy (33 souborů, 136 testů): `npx vitest run --bail 1`
