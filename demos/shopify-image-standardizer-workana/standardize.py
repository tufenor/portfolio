#!/usr/bin/env python3
"""Batch-fit product images into square canvases, preserving source files."""
from __future__ import annotations
import argparse
import csv
from pathlib import Path
from PIL import Image, ImageOps, UnidentifiedImageError

SUPPORTED = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".bmp"}

def process(source: Path, destination: Path, size: int, padding: int, background: str, mode: str) -> list[dict[str, str]]:
    records: list[dict[str, str]] = []
    for path in sorted(p for p in source.rglob("*") if p.is_file() and p.suffix.lower() in SUPPORTED):
        relative = path.relative_to(source)
        # Include source extension so e.g. item.jpg and item.webp never collide.
        target = (destination / relative).with_name(f"{path.stem}-{path.suffix.lower().lstrip('.')}" + ".png")
        target.parent.mkdir(parents=True, exist_ok=True)
        try:
            with Image.open(path) as opened:
                image = ImageOps.exif_transpose(opened).convert("RGBA")
                available = size - 2 * round(size * padding / 100)
                scale = max(available / image.width, available / image.height) if mode == "cover" else min(available / image.width, available / image.height)
                fitted = image.resize((max(1, round(image.width * scale)), max(1, round(image.height * scale))), Image.Resampling.LANCZOS)
                canvas = Image.new("RGBA", (size, size), f"#{background.upper()}")
                x, y = (size - fitted.width) // 2, (size - fitted.height) // 2
                canvas.alpha_composite(fitted, (x, y))
                canvas.convert("RGB").save(target, "PNG", optimize=True)
            records.append({"source": str(relative), "output": str(target.relative_to(destination)), "status": "ok", "size": f"{size}x{size}", "mode": mode, "error": ""})
        except (OSError, UnidentifiedImageError, ValueError) as exc:
            records.append({"source": str(relative), "output": "", "status": "error", "size": "", "mode": mode, "error": str(exc)[:240]})
    return records

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--size", type=int, default=2048, help="square side in pixels (256–4096)")
    parser.add_argument("--padding", type=int, default=12, help="inner whitespace percentage (0–30)")
    parser.add_argument("--background", default="FFFFFF", help="hex RGB color, without #")
    parser.add_argument("--mode", choices=("contain", "cover"), default="contain")
    args = parser.parse_args()
    if not args.source.is_dir():
        parser.error("source must be an existing directory")
    if not 256 <= args.size <= 4096 or not 0 <= args.padding <= 30 or len(args.background) != 6 or any(c not in "0123456789abcdefABCDEF" for c in args.background):
        parser.error("size, padding or color is outside the supported range")
    args.destination.mkdir(parents=True, exist_ok=True)
    records = process(args.source, args.destination, args.size, args.padding, args.background, args.mode)
    manifest = args.destination / "manifest.csv"
    with manifest.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=("source", "output", "status", "size", "mode", "error"))
        writer.writeheader(); writer.writerows(records)
    ok = sum(row["status"] == "ok" for row in records)
    print(f"Done: {ok}/{len(records)} processed; manifest: {manifest}")
    return 0 if ok == len(records) else 1

if __name__ == "__main__":
    raise SystemExit(main())
