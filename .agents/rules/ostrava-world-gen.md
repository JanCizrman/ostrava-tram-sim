---
trigger: model_decision
description: "Pravidla pro procedurální generátor mapy Ostravy, zpracování OSM dat, chunkování, spline křivky kolejí, výhybky, zastávky a osazení budov."
---

# Pravidla generátoru světa Ostravy (DPO)

1. **Lokální metrický souřadnicový systém:**
   - Převáděj souřadnice WGS84 na lokální metry vůči referenčnímu bodu **Náměstí Republiky, Ostrava** (`lat = 49.8308`, `lon = 18.2848`).
   - Konvence os pro Three.js: `+X` = východ, `-Z` = sever, `+Y` = nadmořská/relativní výška.
2. **Chunkovaná architektura pro celou Ostravu:**
   - Rozděluj data do pravidelných mapových chunků (`512 m` dlaždice) s indexem `data/osm/manifest.json` a soubory `data/osm/chunks/chunk_<cx>_<cz>.json`.
   - Loader v `src/world/` smí načítat a držet v paměti pouze aktivní okno chunků kolem tramvaje.
3. **Geometrie kolejí a výhybky:**
   - Kolejové úseky vytvářej pomocí plynulých spline křivek se zachováním tečné spojitosti (`C1`/`G1`) na napojeních.
   - Každou úpravu kolejového grafu validuj proti topologickým chybám (přerušené uzly výhybek, neplatné větvení, nulové délky segmentů).
4. **Budovy a zastávky:**
   - Nulové levitování budov: základna objektu (případně podzemní sokl) musí vždy lícovat s lokální výškou terénu (`y <= terrainHeight`).
   - Nástupiště a přístřešky zastávek zarovnávej podle tečny přilehlé koleje.
