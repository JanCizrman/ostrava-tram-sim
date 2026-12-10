---
name: osm-ostrava-pipeline
description: >-
  Fetches Ostrava OSM tram tracks, stops, roads, and building footprints from Overpass API,
  converts coordinates to local metric chunks around Náměstí Republiky, and validates track connectivity.
  Use when downloading or regenerating geodata for the Ostrava MVP corridor or the full DPO network.
---

# OSM Ostrava Pipeline

Pipeline pro stažení a chunkování geodat Ostravy (DPO) pomocí skriptu [fetch_ostrava_osm.py](../../../tools/fetch_ostrava_osm.py).

## Parametry souřadnicového systému

- **Počátek `(0, 0)`:** Náměstí Republiky, Ostrava (`lat = 49.8308`, `lon = 18.2848`)
- **Osy:** `+X` = východ (metry), `-Z` = sever (metry)
- **Výchozí MVP bounding box:** koridor `Hlavní nádraží -> Stodolní -> Náměstí Republiky -> Nová Karolina -> Dolní Vítkovice`
- **Plná síť DPO (`--full-ostrava`):** celá tramvajová síť Ostravy

## Postup

1. **Kontrola skriptu bez síťového volání (dry-run):**
   ```powershell
   python tools/fetch_ostrava_osm.py --dry-run
   ```
2. **Stažení a rozsekání MVP koridoru na 512m chunky:**
   ```powershell
   python tools/fetch_ostrava_osm.py
   ```
   Pro celou síť DPO přidej přepínač `--full-ostrava`:
   ```powershell
   python tools/fetch_ostrava_osm.py --full-ostrava
   ```
   Pro lokální zpracování již staženého JSON souboru použij `--input <cesta.json>`.
3. **Ověření výstupů:**
   - Zkontroluj `data/osm/manifest.json` (seznam chunků, počty kolejí, zastávek, silnic a budov, souhrn konektivity).
   - Zkontroluj soubory v `data/osm/chunks/chunk_<cx>_<cz>.json`.
   - Ověř v reportu konektivity počet komponent kolejové sítě a uzlů výhybek (`degree >= 3`).
