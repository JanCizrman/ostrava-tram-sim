# Kredity a licence assetů

Tento dokument uvádí zdroje, autory a licence 3D modelů, textur, prostředí a mapových dat použitých v projektu **Ostrava Tram Simulator (DPO)**.

## 3D modely vozidel — aktivně použité

### Civilní osobní vozidla (`public/assets/models/vehicles_custom/generic_passenger_car_pack.glb`)
- **Název:** *Generic passenger car pack*
- **Autor:** Comrade1280 (`https://sketchfab.com/comrade1280`)
- **Licence:** CC-BY-4.0 (`http://creativecommons.org/licenses/by/4.0/`)
- **Použité extrahované varianty (7):** `sedan`, `wagon`, `hatchback`, `compact`, `suv`, `minivan`, `coupe` (rozdělené z packu do sdílených `InstancedMesh` poolů pro AI provoz i zaparkovaná auta).

### Unikátní hero / exotic vozidlo (`public/assets/models/vehicles_custom/porsche_911_gt3_rs_weissach.glb`)
- **Název:** *Porsche 911 GT3 RS Weissach*
- **Autor:** VTDAT23 (`https://sketchfab.com/VTDAT23`)
- **Licence:** CC-BY-4.0 (`http://creativecommons.org/licenses/by/4.0/`)
- **Poznámka:** Načítáno výhradně jako max. 1 raritní kus na celé mapě mimo `InstancedMesh` a mimo profil `Nízká` (`Low`), s `castShadow = false` a vzdálenostním ořezem `<= 200 m`. Soubor má `38.55 MB` a `824 888` trojúhelníků.

### Fallback & vozidla IZS (`public/assets/models/vehicles/`)
- **Název:** Kenney Car Kit 3.1 (`sedan.glb`, `hatchback.glb`, `van.glb`, `police.glb`, `ambulance.glb` + `Textures/colormap.png`)
- **Autor:** Kenney (`https://kenney.nl/`)
- **Licence:** CC0 1.0 Universal (`public/assets/models/vehicles/LICENSE.txt`)
- **Použití:** Vozidla IZS s českými nátěry (Policie ČR 158, ZZS 155) a čistý fallback v případě nedostupnosti custom packu.

## Další soubory ve složce `public/assets/models/vehicles_custom/` (přeskočené / nepoužité v runtime)

Tyto modely zůstaly ve složce uživatele nedotčené, ale nejsou načítány do běžného AI poolu kvůli rozpočtu výkonu (`> 60k` trojúhelníků, vysokému počtu materiálů = vysoké Draw Calls nebo nekompatibilní orientaci/unlit materiálu):

| Soubor | Název | Autor | Licence | Důvod přeskočení |
| --- | --- | --- | --- | --- |
| `1976_volkswagen_golf_gti_mk1.glb` | 1976 Volkswagen Golf GTI Mk1 | Ddiaz Design (`https://sketchfab.com/ddiaz-design`) | CC-BY-NC-SA-4.0 | 48 825 tris, 25 materiálů (25 Draw Calls) |
| `2002_volkswagen_golf_r32_mk4.glb` | 2002 Volkswagen Golf R32 Mk4 | Ddiaz Design (`https://sketchfab.com/ddiaz-design`) | CC-BY-NC-SA-4.0 | 81 853 tris (`> 60k` limit) |
| `2007_porsche_cayman_s.glb` | 2007 Porsche Cayman S | Ddiaz Design (`https://sketchfab.com/ddiaz-design`) | CC-BY-NC-SA-4.0 | 51 216 tris, 23 materiálů (23 Draw Calls) |
| `2014_toyota_corolla_e180_eu_with_interior.glb` | 2014 Toyota Corolla E180 EU (with interior) | Armored Wave (`https://sketchfab.com/armoredwave`) | CC-BY-4.0 | 84 398 tris, 17.64 MB (`> 60k` limit) |
| `2016_volkswagen_golf_gti_clubsport_mk7.glb` | 2016 Volkswagen Golf GTI Clubsport Mk7 | Ddiaz Design (`https://sketchfab.com/ddiaz-design`) | CC-BY-NC-SA-4.0 | 92 565 tris (`> 60k` limit) |
| `2020_skoda_rapid.glb` | 2020 Skoda Rapid | Ddiaz Design (`https://sketchfab.com/ddiaz-design`) | CC-BY-NC-SA-4.0 | 107 253 tris (`> 60k` limit) |
| `mercedes_amg_one.glb` | Mercedes Amg One | 3dblender_1 (`https://sketchfab.com/3dblender_1`) | CC-BY-4.0 | 28 749 tris, 23 materiálů (23 Draw Calls) |
| `porsche_911_20k.glb` | Porsche_911_(20k) | romanvisio (`https://sketchfab.com/romanvisio`) | CC-BY-4.0 | `KHR_materials_unlit`, diagonální orientace |

## Prostředí, textury a mapová data
- **HDRI a PBR textury (`public/assets/env/`, `public/assets/textures/`):** Poly Haven (`https://polyhaven.com/`, CC0) — `clarens_midday` (HDRI), `asphalt_pit_lane`, `rocks_ground_05`, `square_concrete_pavers`, `white_stucco`, `brick_wall_006`, `leafy_grass`.
- **Mapová geodata (`data/osm/`):** © přispěvatelé OpenStreetMap (`https://www.openstreetmap.org/`, ODbL).
