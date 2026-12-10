"""Extract clean 3D card renders from public/assets/shop_sheet.png into public/assets/shop/."""
from pathlib import Path
import subprocess
import sys

CROPS = {
    "t3-solo.png": (48, 143, 286, 111),
    "t3-souprava.png": (368, 143, 286, 111),
    "variolf.png": (688, 143, 288, 111),
    "stadler-nova.png": (48, 357, 286, 106),
    "vozovna-lv2.png": (368, 357, 286, 106),
    "zastavka-modern.png": (688, 357, 288, 106),
}


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    sheet = root / "public" / "assets" / "shop_sheet.png"
    out_dir = root / "public" / "assets" / "shop"
    if not sheet.exists():
        print(f"Missing {sheet}", file=sys.stderr)
        return 1
    out_dir.mkdir(parents=True, exist_ok=True)

    try:
        from PIL import Image  # type: ignore
    except ImportError:
        ps1 = Path(__file__).with_suffix(".ps1")
        return subprocess.call(
            ["powershell", "-ExecutionPolicy", "Bypass", "-File", str(ps1), "-SourcePath", str(sheet), "-OutDir", str(out_dir)]
        )

    with Image.open(sheet).convert("RGBA") as img:
        for name, (x, y, w, h) in CROPS.items():
            crop = img.crop((x, y, x + w, y + h))
            crop.save(out_dir / name)
            print(f"Extracted {out_dir / name} ({w}x{h})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
