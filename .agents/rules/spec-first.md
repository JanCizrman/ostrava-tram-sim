---
trigger: always_on
---

# Spec-First a udržování čistého kontextu

1. **Plán před zásahem:** Před úpravou více než 2 souborů nejprve stručně vypiš plán změn (dotčené soubory, cíl a způsob ověření).
2. **Úsporný kontext:** Cituj pouze relevantní názvy symbolů a čísla řádků — nevkládej do odpovědí ani poznámek dlouhé pasáže nezměněného kódu.
3. **Cílené testování:** Vždy spouštěj testy cíleně na dotčené soubory s `--bail 1` (`npx vitest run <soubor> --bail 1`), nikoliv opakované plošné běhy bez důvodu.
4. **Přísný rozsah změn:** Opravuj a měň výhradně soubory přímo související s aktuálním úkolem; nesouvisející moduly nech nedotčené.
