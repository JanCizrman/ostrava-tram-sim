---
trigger: glob
globs: "*.ts, *.js, *.py"
---

# Pravidla testování, architektury a výkonu (60 FPS)

1. **Izolace `src/core/`:** Moduly v `src/core/` nesmí importovat `three`, `vite`, DOM ani prohlížečová API (`window`, `document`, `fetch` bez injekce). Musí běžet čistě v Node pod Vitestem.
2. **Povinné unit testy:** Každý nový algoritmus fyziky, spline výpočtu, výhybky nebo parsování mapových chunků musí mít deterministický unit test v `tests/`.
3. **Nulové chyby v prohlížeči:** Žádné 404 chyby ani chyby v konzoli. V `index.html` vždy udržuj inline SVG favicon (`data:image/svg+xml,...`).
4. **Výkon 60 FPS a správa GPU paměti:**
   - Opakující se prvky (pražce, sloupy trolejového vedení, upevňovací prvky, opakovaná okna budov) povinně renderuj přes `InstancedMesh` nebo sloučené geometrie v rámci chunku.
   - Při odnačítání chunku z paměti vždy korektně uvolni jeho `BufferGeometry` a materiály (`dispose()`), aby při jízdě napříč Ostravou nerostla VRAM.
