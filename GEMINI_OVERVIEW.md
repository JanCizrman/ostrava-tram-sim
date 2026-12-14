# Ostrava Tram Simulator (DPO) — Přehled projektu pro Gemini

Tento dokument slouží jako rychlý a kompletní kontextový přehled pro Gemini (nové chaty / agenty): co všechno v repozitáři existuje, jak jsou rozdělené moduly, jaké funkce jsou hotové a jaké invarianty se nesmí porušit.

---

## 1. Základní stack a architektura

- **Engine:** Three.js (`^0.175.0`) + TypeScript (`^5.8.2`) + Vite (`^6.2.0`) + Vitest (`^3.0.9`)
- **Svět:** Skutečná tramvajová síť Ostravy (DPO) z OSM dat (`data/osm/manifest.json` + `chunks/chunk_<cx>_<cz>.json`, `network.json`), převedená do lokálního metrického systému kolem **Náměstí Republiky** (`+X` = východ, `-Z` = sever, `+Y` = výška).
- **Přísné oddělení vrstev:**
  - `src/core/` — čistá TypeScript simulace, fyzika, graf kolejí, AI, audio a ekonomika. **ZÁKAZ** importů `three`, DOM, `window` nebo `document`.
  - `src/world/` — chunkované streamování (`512 m` dlaždice, aktivní okno `5×5`), koridorová kontrola kolizí budov/dominant, generování zastávek, překážek a AI provozu.
  - `src/render/` — Three.js scéna, PBR materiály, post-processing (`UnrealBloomPass` + `SMAAPass`), 3D modely tramvají/interiérů, částice a `2.5D` izometrický Dispečer.
  - `src/ui/` — HUD, OIS/BUSE terminál, minimapa, hlavní menu, Kariéra & Mise, Karta řidiče, hlášení nehod a Dispečer UI.
  - `tests/` — **33 testovacích souborů (136 deterministických Vitest testů)**.

---

## 2. Co všechno v projektu máme (Funkce a systémy)

### Vozidla a 3D kabiny
- **3 řiditelné vozy DPO** (`src/core/tramProfiles.ts`, `src/render/tramModel.ts`, `src/render/tramInterior.ts`):
  1. **Stadler Tango NF2 („nOVA“)** — moderní 2článková nízkopodlažní tramvaj s digitální kabinou.
  2. **VarioLF** — modernizovaný jednovozový typ s analogovo-digitálním pultem.
  3. **Tatra T3R.P (T3+T3)** — klasická souprava se spřáhlem a analogovou kabinou.
- Průchozí 3D salon s validátory ODIS, tlačítky STOP, sedačkami, cestujícími podle obsazenosti, animovaným řadičem, stěrači a kapkami na skle (`src/core/wipers.ts`), živým bočním zrcátkem `360×220` (`src/render/sideMirror.ts`).

### Kolejová síť, linky DPO, výhybky a semafory
- **Linky DPO 1, 2, 4, 8** v obou směrech (`src/core/dpoLines.ts`), přesný spawn u startovního nástupiště (`src/core/platformSpawn.ts`), jízdní řád a obsluha zastávek (`src/core/timetable.ts`).
- **Kolejový graf a výhybky** (`src/core/trackGraph.ts`, `src/core/trackNetwork.ts`, `src/render/switchVisuals.ts`):
  - Plynulá 4podvozková kloubová kinematika (`src/core/articulatedKinematics.ts`).
  - Dynamické přepojování výhybek (`G`), blokování pod vozem a funkční **couvání zpět přes přejetou výhybku** s možností jejího přehození a odbočení na druhou větev (`commitAheadPath` ořezán na `COMMIT_AHEAD_METERS = 12 m`).
- **České tramvajové signály (čočky)** a synchronizované silniční křižovatky (`src/core/trafficSignals.ts`, `src/render/trafficSignalVisuals.ts`).

### Fyzika, krizové situace, nehody a vykolejení
- **Fyzika tramvaje** (`src/core/tramPhysics.ts`): trakce, rekuperace/brzda, tempomat (`T`), skluz kol na mokru/sněhu (`SKLUZ`), zásoba písku (`sandLevel01`), magnetická kolejnicová brzda (`Space`, bez penalizace komfortu při odvrácení hrozící kolize do 25 m).
- **Viditelné pískování (`P`)** (`src/render/sandParticles.ts`): proud okrových částic pod předním podvozkem + 15s písková stopa na obou kolejnicích (`SAND_DECAL_Y = Y_RAIL_TOP + 0.018`).
- **OBB/SAT kolize a vykolejení** (`src/core/collision.ts`, `src/core/derailmentPhysics.ts`, `src/render/derailmentController.ts`):
  - Kolize po článcích s AI auty, AI tramvajemi i překážkami na trati.
  - Realistická kluzná rigid-body fyzika vykolejení na výhybkách a v ostrých obloucích (`Standard` | `Simulace`).
  - Bezpečné odklizení nehody / nakolejení (`clearNearbyTrafficForRecovery` odsune okolní AI tramvaje a auta min. 45 m daleko).

### Svět Ostravy, AI doprava, chodci a události
- **Chunkované streamování Ostravy** (`src/world/chunkManager.ts`, `src/render/chunkMeshBuilder.ts`): `5×5` mřížka `512 m` chunků, deduplikace tratí a silnic přes hranice chunků, BKP přejezdové panely (`isTransverseRoadCrossing`), 4 architektonické styly budov, městský mobiliář, zaparkovaná auta a ostravské dominanty (**Dolní Vítkovice + Bolt Tower + Gong**, **Nová Karolina & Trojhalí**, **Hlavní nádraží**, **Centrum / Elektra** v `src/world/landmarks.ts`) s koridorovou kontrolou kolizí (`src/world/corridorClearance.ts`).
- **AI doprava + IZS** (`src/core/aiTraffic.ts`, `src/world/traffic.ts`, `src/world/aiTrams.ts`, `src/render/aiTrafficVisuals.ts`):
  - IDM kolony aut, dodávek a autobusů DPO se směrovkami a brzdovými světly, dávající přednost tramvajím.
  - AI tramvaje DPO (`T3`, `VarioLF`, `Stadler`) zastavující na zastávkách, zdravící zvonkem a brzdící za hráčovou tramvají (`>= 8 m` odstup).
  - Vozidla IZS (**Sanitka ZZS 155**, **Policie ČR 158**) se sirénou a Dopplerovým efektem.
- **Zóny pomalé jízdy `15 km/h` a dynamické překážky** (`src/core/hazards.ts`, `src/world/hazards.ts`): stavba podél koleje se zábranami mimo profil, tabulemi `15` / `KONEC POMALÉ JÍZDY`, blikajícími oranžovými majáky a odkrytým štěrkem; auta a chodci na kolejích uvolnitelní zvonkem (`B`).
- **Živí chodci a pěší režim** (`src/core/pedestrians.ts`, `src/core/playerController.ts`, `src/render/onFootMode.ts`, `src/core/onFootTasks.ts`, `src/render/playerModel.ts`): vystoupení z kabiny (`F`), chůze/běh (`Shift`) po salonu i venku, úkoly (úklid vozu, 3kroková první pomoc s příjezdem IZS, ruční přehození zamrzlé výhybky, záchranná brzda / zapomenuté zavazadlo).

### Audio a české hlášení DPO
- **Procedurální Web Audio engine** (`src/core/audio.ts`): trakce dle profilu vozu, oddělený kovový ráz + spojité ocelové skřípění magnetické brzdy (`420–1380 Hz`) vs. vysokofrekvenční syčení písku (`2,6–6 kHz`), skřípání v obloucích, zvonek, dveře, skluz kol, blinkry, jiskření pantografu, Dopplerova siréna IZS a městský ambient.
- **Český ženský hlas DPO** (`src/core/announcements.ts` + `public/assets/audio/announcements/`): předgenerované hlášení `cs-CZ-VlastaNeural` s gongem DPO a PA filtrem.

### Atmosféra, grafika, Kariéra & Dispečer
- **5 atmosfér a dynamický denní cyklus** (`src/core/lightingPresets.ts`, `src/render/environment.ts`, `src/render/weatherParticles.ts`, `src/render/postProcessing.ts`): `Den`, `Podvečer`, `Noc`, `Déšť` (mokrý odrazivý asfalt, kapky, jiskření pantografu), `Zima` (sníh, vánoční osvětlení tramvaje).
- **3 grafické presety** (`src/core/graphicsPresets.ts`): `Střední`, `Vysoké (GTX 1650)`, `Ultra` + **Photo Mode (`F9`)** (`src/render/photoMode.ts`).
- **Kariéra, Mise a Karta řidiče** (`src/core/career.ts`, `src/core/missions.ts`, `src/core/driverReport.ts`, `src/core/saveManager.ts`): 6 hodností, XP, odemykání vozů a linek, 6 misí, 3 denní výzvy, známka `A`–`F` a autosave v `localStorage`.
- **Režim Dispečer DPO (2.5D)** (`src/core/dispecer/`, `src/render/dispecer/`, `src/ui/dispecer/`): izometrická správa sítě DPO, nákup/nasazení vozů a přímé převzetí řízení v 3D (`takeoverReward.ts`).

---

## 3. Výchozí ovládání (`src/core/keybindings.ts`)

| Klávesa | Akce |
| :--- | :--- |
| `W` / `S` / `Q` | Jízda (řadič nahoru) / Brzda–reverz / Nula |
| `Space` | Nouzová magnetická kolejnicová brzda *(nikdy `Shift`!)* |
| `P` | Pískování kolejnic |
| `G` | Přehození výhybky před tramvají |
| `E` | Otevřít / zavřít dveře |
| `B` | Zvonek tramvaje |
| `F` | Vystoupit / nastoupit / interakce v pěším režimu |
| `Shift` | Běh v pěším režimu / zrychlení ve volné kameře |
| `A` / `D` / `X` | Levý blinkr / Pravý blinkr / Výstražná světla |
| `T` / `R` / `U` | Tempomat / Boční zrcátko / Stěrače |
| `L` / `N` / `M` | Světla / Denní doba / Ztlumit zvuk |
| `C` / `V` / `H` | Kamera (`Kabina` / `Vnější` / `Volná`) / Minimapa / Čistá kabina |
| `F3` / `F9` | Výkonový overlay (FPS, Draw Calls) / Photo Mode |

---

## 4. Tvrdá pravidla a klíčové invarianty

1. **Čistota `src/core/`:** Žádné `three`, `window`, `document` ani DOM API.
2. **Y-hierarchie povrchů (`src/render/surfaceLayers.ts`):** `0.00` terén < `0.025` asfalt < `0.036` značení < `0.050` chodník < `0.062` štěrk < `0.072` BKP přejezd < `0.090` pražce < `0.150` kolejnice < `0.280` nástupiště (minimální rozestup `>= 0.008 m`).
3. **Optimalizace a Draw Calls (`< 270`):** Sloučené geometrie a `InstancedMesh` v chunku musí mít spočítané `boundingBox` + `boundingSphere` a využívat distanční LOD (`nearDetail`, `midDetail`).
4. **Výhybky a `aheadEdges`:** `commitAheadPath` drží jen úsek do `COMMIT_AHEAD_METERS` (`12 m`), aby couvání přes výhybku odemklo její přehození.
5. **Příkazy pro vývoj a nasazení:**
   - Dev server: `npm run dev`
   - Typecheck: `npx tsc --noEmit`
   - Testy (všech 33 souborů / 136 testů): `npx vitest run --bail 1`
   - Build: `npm run build`
   - Deploy na GitHub Pages: `npm run deploy`
   - Aktualizace OSM geodat: `python tools/fetch_ostrava_osm.py` (příp. `--full-ostrava`)
