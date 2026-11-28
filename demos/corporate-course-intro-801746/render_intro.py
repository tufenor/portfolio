from __future__ import annotations

import json
import math
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent
CONFIG = json.loads((ROOT / "brand-config.json").read_text(encoding="utf-8"))
WIDTH = int(CONFIG.get("width", 1280))
HEIGHT = int(CONFIG.get("height", 720))
FPS = int(CONFIG.get("fps", 30))
DURATION = float(CONFIG.get("duration_seconds", 4))
BRAND = str(CONFIG.get("brand", "SUA MARCA")).strip()[:24].upper() or "SUA MARCA"
TAGLINE = str(CONFIG.get("tagline", "SUA ASSINATURA")).strip()[:32].upper() or "SUA ASSINATURA"
ACCENT = str(CONFIG.get("accent", "#C7A36B"))
BACKGROUND = str(CONFIG.get("background", "#101923"))


def rgb(hex_color: str) -> tuple[int, int, int]:
    value = hex_color.lstrip("#")
    return tuple(int(value[index:index + 2], 16) for index in (0, 2, 4))


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = Path("C:/Windows/Fonts/seguisb.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf")
    if path.exists():
        return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def make_base() -> Image.Image:
    base = Image.new("RGB", (WIDTH, HEIGHT), rgb(BACKGROUND))
    glow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(glow)
    draw.ellipse((WIDTH * .27, HEIGHT * .11, WIDTH * .73, HEIGHT * .89), fill=(*rgb(ACCENT), 29))
    glow = glow.filter(ImageFilter.GaussianBlur(100))
    base = Image.alpha_composite(base.convert("RGBA"), glow)
    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    accent = rgb(ACCENT)
    for x in range(32, WIDTH, 64):
        d.line((x, 0, x, HEIGHT), fill=(210, 220, 225, 12), width=1)
    for y in range(32, HEIGHT, 64):
        d.line((0, y, WIDTH, y), fill=(210, 220, 225, 12), width=1)
    d.rectangle((70, 64, WIDTH - 70, HEIGHT - 64), outline=(211, 220, 224, 22), width=1)
    d.text((96, 84), "LEARNING / OPENING 01", font=font(14), fill=(183, 193, 197, 170))
    d.text((WIDTH - 250, HEIGHT - 92), "STUDY · 2026", font=font(13), fill=(183, 193, 197, 155))
    # An original monogram built from lines; no client logo or stock asset.
    cx, cy = WIDTH // 2, HEIGHT // 2 - 16
    d.line((cx - 34, cy + 30, cx - 34, cy - 30, cx + 34, cy + 30, cx + 34, cy - 30), fill=(*accent, 170), width=2)
    return Image.alpha_composite(base, overlay)


def smooth(value: float) -> float:
    value = max(0.0, min(1.0, value))
    return value * value * (3 - 2 * value)


def render_frame(base: Image.Image, frame: int) -> Image.Image:
    t = frame / FPS
    image = base.copy()
    layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    accent = rgb(ACCENT)
    opacity = round(255 * smooth(t / .75))
    fade_out = 1.0 - smooth((t - DURATION + .4) / .4) if t > DURATION - .4 else 1.0
    opacity = int(opacity * fade_out)
    cx, cy = WIDTH // 2, HEIGHT // 2 - 22
    pulse = 1 + .035 * math.sin(t * math.pi * 1.15)
    radius = int(88 * pulse)
    d.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), outline=(*accent, int(opacity * .58)), width=2)
    d.ellipse((cx - radius + 11, cy - radius + 11, cx + radius - 11, cy + radius - 11), outline=(*accent, int(opacity * .18)), width=1)
    bar_w = int(WIDTH * .26 * smooth((t - .2) / .8))
    d.line((cx - bar_w, cy + 118, cx + bar_w, cy + 118), fill=(*accent, int(opacity * .72)), width=2)
    word_font = font(39, bold=True)
    sub_font = font(14)
    bbox = d.textbbox((0, 0), BRAND, font=word_font)
    text_w = bbox[2] - bbox[0]
    word_y = cy - 23 + int((1 - smooth((t - .1) / .7)) * 20)
    d.text((cx - text_w / 2, word_y), BRAND, font=word_font, fill=(245, 243, 237, opacity))
    sub_bbox = d.textbbox((0, 0), TAGLINE, font=sub_font)
    sub_w = sub_bbox[2] - sub_bbox[0]
    d.text((cx - sub_w / 2, cy + 29), TAGLINE, font=sub_font, fill=(*accent, opacity))
    image = Image.alpha_composite(image, layer)
    return image.convert("RGB")


def write_original_audio(path: Path) -> None:
    sample_rate = 48000
    total = int(sample_rate * DURATION)
    notes = [(130.81, .35, .95), (196.00, .72, .85), (261.63, 1.08, .7), (329.63, 1.44, .52)]
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(sample_rate)
        frames = bytearray()
        for index in range(total):
            t = index / sample_rate
            value = 0.0
            for frequency, start, level in notes:
                elapsed = t - start
                if elapsed >= 0:
                    attack = min(1.0, elapsed / .045)
                    decay = math.exp(-elapsed * 2.6)
                    value += level * attack * decay * (math.sin(2 * math.pi * frequency * elapsed) * .55 + math.sin(2 * math.pi * frequency * 2 * elapsed) * .12)
            fade = min(1.0, t / .12, max(0.0, (DURATION - t) / .3))
            sample = max(-1.0, min(1.0, value * .15 * fade))
            packed = int(sample * 32767).to_bytes(2, "little", signed=True)
            frames.extend(packed)
            frames.extend(packed)
        wav.writeframes(frames)


def main() -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise SystemExit("FFmpeg não encontrado no PATH; instale-o para gerar a amostra.")
    base = make_base()
    frame_count = round(FPS * DURATION)
    with tempfile.TemporaryDirectory(prefix="northline-intro-") as temp:
        work = Path(temp)
        frame_dir = work / "frames"
        frame_dir.mkdir()
        for number in range(frame_count):
            render_frame(base, number).save(frame_dir / f"frame-{number:04d}.png", optimize=True)
        audio_path = work / "original-demo-audio.wav"
        write_original_audio(audio_path)
        out_path = ROOT / "intro-demo.mp4"
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-framerate", str(FPS), "-i", str(frame_dir / "frame-%04d.png"),
            "-i", str(audio_path), "-t", str(DURATION),
            "-c:v", "libx264", "-crf", "19", "-preset", "medium",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
            "-movflags", "+faststart", str(out_path),
        ]
        subprocess.run(command, check=True)
    print(f"Rendered {out_path.name} · {WIDTH}x{HEIGHT} · {FPS} fps · {DURATION:.1f}s")


if __name__ == "__main__":
    main()
