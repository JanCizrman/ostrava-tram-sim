#!/usr/bin/env python3
"""Fetch OpenStreetMap geodata for Ostrava (DPO) and partition into metric chunks.

Origin (0, 0) is Náměstí Republiky, Ostrava (lat=49.8308, lon=18.2848).
Local coordinate convention for Three.js: +X = East (meters), -Z = North (meters).
"""

from __future__ import annotations

import argparse
import json
import math
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

ORIGIN_LAT = 49.8308
ORIGIN_LON = 18.2848
EARTH_RADIUS_M = 6_378_137.0

# (south, west, north, east)
MVP_BBOX = (49.8130, 18.2580, 49.8560, 18.3020)
FULL_OSTRAVA_BBOX = (49.7600, 18.1400, 49.8750, 18.3600)
DEFAULT_OVERPASS_URLS = (
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://lz4.overpass-api.de/api/interpreter",
)


def wgs84_to_local(lat: float, lon: float) -> tuple[float, float]:
    """Convert WGS84 degrees to local metric (x, z) relative to Náměstí Republiky."""
    lat0_rad = math.radians(ORIGIN_LAT)
    d_lat = math.radians(lat - ORIGIN_LAT)
    d_lon = math.radians(lon - ORIGIN_LON)
    x = round(EARTH_RADIUS_M * d_lon * math.cos(lat0_rad), 3) or 0.0
    z = round(-EARTH_RADIUS_M * d_lat, 3) or 0.0
    return x, z


def build_overpass_query(bbox: tuple[float, float, float, float]) -> str:
    """Build Overpass QL query for tram tracks, stops, roads, and buildings."""
    south, west, north, east = bbox
    box = f"{south},{west},{north},{east}"
    return (
        "[out:json][timeout:90];\n"
        "(\n"
        f'  way["railway"="tram"]({box});\n'
        f'  node["railway"="tram_stop"]({box});\n'
        f'  node["public_transport"="platform"]["tram"="yes"]({box});\n'
        f'  node["public_transport"="stop_position"]["tram"="yes"]({box});\n'
        f'  way["highway"~"^(primary|secondary|tertiary|residential|unclassified|pedestrian)$"]({box});\n'
        f'  way["building"]({box});\n'
        ");\n"
        "(._;>;);\n"
        "out body;\n"
    )


def fetch_overpass(query: str, endpoint: str | None = None) -> dict[str, Any]:
    """Execute Overpass QL query over HTTP POST with fallback mirrors."""
    endpoints = (endpoint,) if endpoint else DEFAULT_OVERPASS_URLS
    payload = urllib.parse.urlencode({"data": query}).encode("utf-8")
    last_error: Exception | None = None
    for url in endpoints:
        req = urllib.request.Request(
            url,
            data=payload,
            headers={
                "User-Agent": "ostrava-tram-sim/0.1 (https://github.com/JanCizrman/ostrava-tram-sim)",
                "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            last_error = exc
            print(f"Mirror failed ({url}): {exc}")
    raise RuntimeError(f"All Overpass API mirrors failed: {last_error}") from last_error


def chunk_coords_for_point(x: float, z: float, chunk_size: int) -> tuple[int, int]:
    """Return integer chunk indices (cx, cz) for local coordinates (x, z)."""
    return math.floor(x / chunk_size), math.floor(z / chunk_size)


def validate_track_connectivity(tracks: list[dict[str, Any]]) -> dict[str, Any]:
    """Analyze tram track graph connectivity, switches (degree>=3), and dead-ends."""
    adjacency: dict[int, set[int]] = defaultdict(set)
    for track in tracks:
        node_ids = track.get("nodeIds", [])
        for a, b in zip(node_ids, node_ids[1:]):
            if a != b:
                adjacency[a].add(b)
                adjacency[b].add(a)

    visited: set[int] = set()
    components = 0
    for node_id in adjacency:
        if node_id in visited:
            continue
        components += 1
        queue = deque([node_id])
        visited.add(node_id)
        while queue:
            curr = queue.popleft()
            for nxt in adjacency[curr]:
                if nxt not in visited:
                    visited.add(nxt)
                    queue.append(nxt)

    switches = [nid for nid, nbrs in adjacency.items() if len(nbrs) >= 3]
    dead_ends = [nid for nid, nbrs in adjacency.items() if len(nbrs) == 1]

    return {
        "trackSegments": len(tracks),
        "uniqueNodes": len(adjacency),
        "connectedComponents": components,
        "switchNodes": len(switches),
        "deadEndNodes": len(dead_ends),
    }


def parse_building_height(way_id: int, tags: dict[str, Any]) -> float:
    """Resolve building height in meters from OSM tags or deterministic fallback."""
    raw_height = tags.get("height")
    if isinstance(raw_height, str):
        cleaned = "".join(ch for ch in raw_height.replace(",", ".") if ch.isdigit() or ch == ".")
        if cleaned:
            try:
                val = float(cleaned)
                if 2.5 <= val <= 160.0:
                    return round(val, 2)
            except ValueError:
                pass

    raw_levels = tags.get("building:levels")
    if isinstance(raw_levels, str):
        try:
            levels = float(raw_levels.replace(",", "."))
            if 1.0 <= levels <= 50.0:
                return round(levels * 3.4 + 1.0, 2)
        except ValueError:
            pass

    btype = str(tags.get("building", "yes"))
    if btype in {"industrial", "warehouse", "manufacture", "works"}:
        return round(14.0 + (way_id % 6) * 2.5, 2)
    if btype in {"commercial", "retail", "office", "public"}:
        return round(13.5 + (way_id % 5) * 2.0, 2)
    return round(10.5 + (way_id % 7) * 1.5, 2)


def partition_into_chunks(
    osm_data: dict[str, Any], chunk_size: int
) -> tuple[dict[tuple[int, int], dict[str, Any]], dict[str, Any]]:
    """Convert raw Overpass elements into local metric chunks and connectivity report."""
    nodes: dict[int, tuple[float, float, dict[str, Any]]] = {}
    elements = osm_data.get("elements", [])

    for el in elements:
        if el.get("type") == "node" and "lat" in el and "lon" in el:
            x, z = wgs84_to_local(float(el["lat"]), float(el["lon"]))
            nodes[int(el["id"])] = (x, z, el.get("tags", {}))

    chunks: dict[tuple[int, int], dict[str, Any]] = {}

    def ensure_chunk(cx: int, cz: int) -> dict[str, Any]:
        key = (cx, cz)
        if key not in chunks:
            chunks[key] = {
                "cx": cx,
                "cz": cz,
                "chunkSize": chunk_size,
                "tracks": [],
                "stops": [],
                "roads": [],
                "buildings": [],
            }
        return chunks[key]

    all_tracks: list[dict[str, Any]] = []

    for el in elements:
        el_type = el.get("type")
        tags = el.get("tags", {})
        if not tags:
            continue

        if el_type == "node" and (
            tags.get("railway") == "tram_stop"
            or (
                tags.get("public_transport") in {"platform", "stop_position"}
                and tags.get("tram") == "yes"
            )
        ):
            nid = int(el["id"])
            if nid not in nodes:
                continue
            x, z, _ = nodes[nid]
            cx, cz = chunk_coords_for_point(x, z, chunk_size)
            ensure_chunk(cx, cz)["stops"].append(
                {
                    "id": nid,
                    "name": tags.get("name", ""),
                    "x": x,
                    "z": z,
                }
            )
            continue

        if el_type != "way":
            continue

        node_ids = [int(n) for n in el.get("nodes", []) if int(n) in nodes]
        if len(node_ids) < 2:
            continue
        points = [[nodes[n][0], nodes[n][1]] for n in node_ids]
        avg_x = sum(p[0] for p in points) / len(points)
        avg_z = sum(p[1] for p in points) / len(points)
        cx, cz = chunk_coords_for_point(avg_x, avg_z, chunk_size)
        chunk = ensure_chunk(cx, cz)

        if tags.get("railway") == "tram":
            track_obj = {
                "id": int(el["id"]),
                "nodeIds": node_ids,
                "points": points,
                "name": tags.get("name", ""),
                "oneway": tags.get("oneway", ""),
            }
            chunk["tracks"].append(track_obj)
            all_tracks.append(track_obj)
        elif "building" in tags:
            way_id = int(el["id"])
            chunk["buildings"].append(
                {
                    "id": way_id,
                    "points": points,
                    "heightMeters": parse_building_height(way_id, tags),
                    "buildingType": str(tags.get("building", "yes")),
                }
            )
        elif "highway" in tags:
            chunk["roads"].append(
                {
                    "id": int(el["id"]),
                    "highway": tags["highway"],
                    "points": points,
                    "name": tags.get("name", ""),
                }
            )

    connectivity = validate_track_connectivity(all_tracks)
    return chunks, connectivity


def write_chunks_and_manifest(
    chunks: dict[tuple[int, int], dict[str, Any]],
    connectivity: dict[str, Any],
    output_dir: Path,
    bbox: tuple[float, float, float, float],
    chunk_size: int,
    full_ostrava: bool,
) -> Path:
    """Write chunk JSON files and manifest.json into output_dir."""
    chunks_dir = output_dir / "chunks"
    chunks_dir.mkdir(parents=True, exist_ok=True)

    manifest_chunks = []
    stops_by_name: dict[str, dict[str, Any]] = {}
    for (cx, cz), payload in sorted(chunks.items()):
        filename = f"chunk_{cx}_{cz}.json"
        (chunks_dir / filename).write_text(
            json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        for stop in payload["stops"]:
            sname = str(stop.get("name", "")).strip()
            if sname and sname not in stops_by_name:
                stops_by_name[sname] = {
                    "id": stop["id"],
                    "name": sname,
                    "x": stop["x"],
                    "z": stop["z"],
                }
        manifest_chunks.append(
            {
                "cx": cx,
                "cz": cz,
                "file": f"chunks/{filename}",
                "tracks": len(payload["tracks"]),
                "stops": len(payload["stops"]),
                "roads": len(payload["roads"]),
                "buildings": len(payload["buildings"]),
            }
        )

    manifest = {
        "origin": {"name": "Náměstí Republiky, Ostrava", "lat": ORIGIN_LAT, "lon": ORIGIN_LON},
        "scope": "full-ostrava" if full_ostrava else "mvp-centrum",
        "bbox": list(bbox),
        "chunkSizeMeters": chunk_size,
        "chunkCount": len(manifest_chunks),
        "connectivity": connectivity,
        "stopsSummary": sorted(stops_by_name.values(), key=lambda s: s["name"]),
        "chunks": manifest_chunks,
    }
    manifest_path = output_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return manifest_path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Fetch & chunk Ostrava OSM data for ostrava-tram-sim.")
    parser.add_argument(
        "--full-ostrava",
        action="store_true",
        help="Use full Ostrava DPO network bounding box instead of the MVP centrum corridor.",
    )
    parser.add_argument(
        "--chunk-size",
        type=int,
        default=512,
        help="Square chunk size in meters (default: 512).",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("data/osm"),
        help="Output directory for manifest.json and chunks/ (default: data/osm).",
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=None,
        help="Optional local Overpass JSON file to process instead of querying Overpass API.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print selected bounding box, Overpass query, and origin projection check without network calls.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    bbox = FULL_OSTRAVA_BBOX if args.full_ostrava else MVP_BBOX
    query = build_overpass_query(bbox)

    if args.dry_run:
        origin_xz = wgs84_to_local(ORIGIN_LAT, ORIGIN_LON)
        print(f"Scope: {'full-ostrava' if args.full_ostrava else 'mvp-centrum'}")
        print(f"BBox (S,W,N,E): {bbox}")
        print(f"Chunk size: {args.chunk_size} m")
        print(f"Origin check (Náměstí Republiky): {origin_xz}")
        print("Overpass QL:\n" + query)
        return 0

    if args.input is not None:
        osm_data = json.loads(args.input.read_text(encoding="utf-8"))
    else:
        osm_data = fetch_overpass(query)

    chunks, connectivity = partition_into_chunks(osm_data, args.chunk_size)
    manifest_path = write_chunks_and_manifest(
        chunks, connectivity, args.output_dir, bbox, args.chunk_size, args.full_ostrava
    )
    print(f"Wrote {len(chunks)} chunks and manifest to {manifest_path}")
    print(f"Track connectivity: {json.dumps(connectivity)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
