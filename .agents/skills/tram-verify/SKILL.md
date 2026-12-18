---
name: tram-verify
description: >-
  Runs targeted Vitest unit tests with --bail 1, verifies TypeScript build, starts the Vite dev server,
  and inspects the live 3D scene via /browser with zero console or 404 errors.
  Use after completing any milestone or modifying rendering, physics, or world generation code.
---

# Tram Verify — Ověření po milníku

Standardizovaný postup ověření po dokončení milníku nebo změně jádra simulátoru.

## Kroky ověření

1. **Cílené unit testy (`src/core/`, `src/world/`):**
   ```powershell
   rtk npx vitest run <dotčený_test.test.ts> --bail 1
   ```
2. **Typecheck a produkční build:**
   ```powershell
   rtk npm run build
   ```
3. **Vizuální a konzolová kontrola v prohlížeči (`/browser`):**
   - Spusť dev server (`npm run dev -- --port 5173`) na pozadí.
   - Deleguj kontrolu `http://localhost:5173` na subagenta `browser`:
     - Ověř **0 chyb v konzoli** a **0 HTTP 404 odpovědí** (včetně faviconu).
     - Ověř vykreslení plátna (`<canvas>` nebo očekávaného DOM stavu), orientaci kolejí/tramvaje a absenci levitujících objektů.
   - Po dokončení kontroly ukonči dev server na pozadí.
4. **Aktualizace desktopové aplikace a zástupce na Ploše:**
   ```powershell
   npm run release:desktop
   ```
   - Přestaví `release/` (`Ostrava-Tram-Simulator-DPO-0.1.0-portable.exe` i `release/win-unpacked/`) a aktualizuje zástupce na Ploše Windows.
