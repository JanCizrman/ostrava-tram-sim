# DEV CHEATSHEET — Simulátor ostravské tramvaje (DPO)

Rychlý tahák pro každodenní práci, synchronizaci mezi PC a notebookem a maximální úsporu kreditů v Google Antigravity.

---

## 1. Denní synchronizace (PC ↔ Notebook)

1. **Před začátkem práce:**
   ```powershell
   git pull --rebase origin main
   npm install   # pokud se změnil package-lock.json
   ```
2. **Kontrola změn před odchodem:**
   ```powershell
   rtk git status
   rtk git diff --stat
   ```
3. **Commit a push:**
   ```powershell
   git add -A
   git commit -m "feat(world): popis změny"
   git push origin main
   ```
4. **Poznámka pro macOS / Linux:**
   - Hooky v [`.agents/hooks.json`](.agents/hooks.json) jsou výchozí pro Windows (`.ps1`). Na macOS/Linuxu dočasně přepni příkazy na `../scripts/guard-command.sh` a `../scripts/post-edit-check.sh` (nebo používej na obou strojích PowerShell `pwsh`).

---

## 2. Šetření kvót a efektivní příkazy

| Nástroj / Příkaz | Kdy a proč použít |
| :--- | :--- |
| **`/compact`** | Jakmile vlákno nabobtná — shrne historii a uvolní kontextové okno. |
| **`/btw <dotaz>`** | Rychlá bokovka bez znečištění hlavního kontextu rozpracovaného úkolu. |
| **`/clear`** | Nové čisté vlákno po dokončení milníku (největší úspora tokenů). |
| **`rtk <příkaz>`** | Komprimuje výstupy `git`, `vitest`, `tsc`, `npm` před vstupem do kontextu. |
| **`rtk gain`** | Zobrazí kolik procent tokenů už RTK ušetřilo. |
| **Subagent `explorer`** | Mapování souborů, symbolů a dopadu změn na lehkém modelu `flash`. |
| **`jcodemunch` MCP** | Symbolické čtení AST (`tool_profile: "core"`, `compact_schemas: true`). |
| **`npx ctx7`** | Živá dokumentace knihoven (Three.js, WebGPU, Vite) na vyžádání v CLI. |
| **Cílené testy** | Vždy `rtk npx vitest run tests/<soubor>.test.ts --bail 1`. |
| **Build & typecheck** | `rtk npm run build` (spustí `tsc --noEmit && vite build`). |

> **Windows poznámka pro PowerShell:** Pokud máš zapnutou přísnou `ExecutionPolicy` pro `.ps1` skripty, spouštěj v PowerShellu `npm.cmd` / `npx.cmd` nebo příkazy zabal přes `rtk`.

---

## 3. Rozpis milníků (MVP centrum → celá Ostrava DPO)

- **Milník 1 — Geodata a první koleje (MVP koridor):**
  - Stažení OSM dat pro úsek `Hlavní nádraží -> Stodolní -> Náměstí Republiky -> Nová Karolina -> Dolní Vítkovice` (`python tools/fetch_ostrava_osm.py`), chunkovaný loader v `src/world/` (`512 m` dlaždice) a základní 3D scéna kolejí v `src/render/` + vizuální ověření přes `/browser`.
- **Milník 2 — Fyzika tramvaje a výhybky:**
  - Čistá fyzika v `src/core/` (zrychlení, elektrodynamická + mechanická brzda, průjezd oblouky, jízda po spline křivkách, přestavování výhybek) + kompletní Vitest unit testy.
- **Milník 3 — Stadler Tango NF2 („nOVA“):**
  - Proporční 3D model tramvaje (tyrkysovo-černé ostravské schéma), stanoviště řidiče, kamera (kabina / exteriér / volná) a plynulé ovládání.
- **Milník 4 — Městské prostředí a optimalizace 60 FPS:**
  - Zastávky, trolejové vedení, instancované pražce a sloupy (`InstancedMesh`), půdorysné budovy bez levitování, siluety vysokých pecí Dolních Vítkovic, denní/noční nasvícení a uvolňování GPU paměti při odnačítání chunků.
- **Milník 5 — Provoz DPO a expanze na celou Ostravu:**
  - Semafory (čočky), jízdní řád, druhá tramvaj **T3R.P** a přepnutí OSM pipeline na `--full-ostrava` (Poruba, Dubina, Výškovice, Hranečník, Martinov).
