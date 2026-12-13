#!/usr/bin/env python3
"""
Generates natural Czech female DPO Ostrava voice announcement .mp3 clips
using Microsoft Edge Neural TTS (`cs-CZ-VlastaNeural`) and writes a drop-in
`public/assets/audio/announcements/manifest.json`.
"""

import argparse
import asyncio
import json
import re
import unicodedata
from pathlib import Path

import edge_tts

VOICE = "cs-CZ-VlastaNeural"
RATE = "-4%"

PHRASES = {
    "next_stop": ("phrase_next_stop.mp3", "Příští zastávka."),
    "request_stop": ("phrase_request_stop.mp3", "Zastávka na znamení."),
    "doors_closing": ("phrase_doors_closing.mp3", "Ukončete výstup a nástup, dveře se zavírají."),
    "terminus": ("phrase_terminus.mp3", "Konečná zastávka, prosíme vystupte."),
    "transfer": ("phrase_transfer.mp3", "Přestup na další linky em há dé."),
}


def normalize_stop_slug(name: str) -> str:
    nfd = unicodedata.normalize("NFD", name)
    no_diacritics = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")
    lowered = no_diacritics.lower().strip()
    slug = re.sub(r"[^a-z0-9]+", "_", lowered).strip("_")
    return slug or "zastavka"


def format_spoken_stop_name(raw_name: str) -> str:
    text = raw_name.strip()
    text = re.sub(r"\(St\.\s*(\d+)\)", r"stanoviště \1", text, flags=re.IGNORECASE)
    text = re.sub(r",\s*OC\b", ", obchodní centrum", text)
    text = text.replace("VŠB-TUO", "VŠB Technická univerzita Ostrava")
    text = text.replace("ÚMOb Jih", "Úřad městského obvodu Jih")
    text = text.replace("Mor. Ostrava", "Moravská Ostrava")
    text = text.replace("Náměstí S.Čecha", "Náměstí Svatopluka Čecha")
    text = text.replace("Náměstí republiky", "Náměstí Republiky")
    return text


def collect_unique_stops(repo_root: Path) -> dict[str, str]:
    stops_by_slug: dict[str, str] = {}

    manifest_path = repo_root / "data" / "osm" / "manifest.json"
    if manifest_path.exists():
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        for stop in data.get("stopsSummary", []):
            name = str(stop.get("name", "")).strip()
            if not name:
                continue
            slug = normalize_stop_slug(name)
            stops_by_slug.setdefault(slug, name)

    # Also ensure all stops referenced in src/core/dpoLines.ts are included
    dpo_lines_path = repo_root / "src" / "core" / "dpoLines.ts"
    if dpo_lines_path.exists():
        src = dpo_lines_path.read_text(encoding="utf-8")
        block_matches = re.findall(r"stopNames:\s*\[(.*?)\]", src, flags=re.DOTALL)
        for block in block_matches:
            for item in re.findall(r"'([^']+)'", block):
                slug = normalize_stop_slug(item)
                stops_by_slug.setdefault(slug, item)

    return dict(sorted(stops_by_slug.items()))


async def synth_one(
    sem: asyncio.Semaphore,
    text: str,
    out_path: Path,
    force: bool,
) -> tuple[str, bool, str | None]:
    if not force and out_path.exists() and out_path.stat().st_size > 256:
        return (out_path.name, False, None)
    async with sem:
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
                await communicate.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 128:
                    return (out_path.name, True, None)
            except Exception as exc:
                if attempt == 2:
                    return (out_path.name, False, str(exc))
                await asyncio.sleep(0.8 * (attempt + 1))
    return (out_path.name, False, "empty output")


async def main_async(force: bool) -> int:
    repo_root = Path(__file__).resolve().parent.parent
    out_dir = repo_root / "public" / "assets" / "audio" / "announcements"
    out_dir.mkdir(parents=True, exist_ok=True)

    stops_by_slug = collect_unique_stops(repo_root)
    sem = asyncio.Semaphore(4)
    tasks = []

    phrase_manifest: dict[str, str] = {}
    for phrase_id, (filename, text) in PHRASES.items():
        phrase_manifest[phrase_id] = filename
        tasks.append(synth_one(sem, text, out_dir / filename, force))

    stop_manifest: dict[str, str] = {}
    for slug, raw_name in stops_by_slug.items():
        filename = f"stop_{slug}.mp3"
        stop_manifest[slug] = filename
        spoken = format_spoken_stop_name(raw_name)
        tasks.append(synth_one(sem, spoken, out_dir / filename, force))

    results = await asyncio.gather(*tasks)
    generated_count = sum(1 for _, gen, err in results if gen and err is None)
    errors = [(name, err) for name, _, err in results if err is not None]

    manifest_obj = {
        "version": 1,
        "voice": VOICE,
        "rate": RATE,
        "phrases": phrase_manifest,
        "stops": stop_manifest,
        "stopDisplayNames": stops_by_slug,
    }
    (out_dir / "manifest.json").write_text(
        json.dumps(manifest_obj, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        f"DPO announcements ready: {len(phrase_manifest)} phrases, "
        f"{len(stop_manifest)} stops ({generated_count} newly synthesized, {len(errors)} errors)."
    )
    if errors:
        for name, err in errors[:10]:
            print(f"  ERROR {name}: {err}")
        return 1
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Ostrava DPO voice announcements")
    parser.add_argument("--force", action="store_true", help="Regenerate existing mp3 files")
    args = parser.parse_args()
    return asyncio.run(main_async(args.force))


if __name__ == "__main__":
    raise SystemExit(main())
