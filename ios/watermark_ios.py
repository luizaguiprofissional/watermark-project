#!/usr/bin/env python3
"""
ios/watermark_ios.py
─────────────────────
WatermarkPro — iOS Edition

Compatible with:
  • a-Shell (App Store, free) — has ffmpeg built-in ✓
  • Pythonista 3 (App Store) — use MoviePy fallback (see comments)

Usage in a-Shell:
  python watermark_ios.py --watermark watermark.png --output ~/Documents/Output ~/Documents/Videos/*.mp4

Arguments:
  --watermark   PNG image with transparency (marca d'água)
  --output      Output directory (will be created if missing)
  [files...]    One or more video files to process

Example:
  python watermark_ios.py \
      --watermark ~/Documents/logo.png \
      --output ~/Documents/Processed \
      ~/Documents/clip1.mp4 ~/Documents/clip2.mp4
"""

import argparse
import os
import subprocess
import sys
from pathlib import Path


# ─── Config ───────────────────────────────────────────────────────────────────

WM_SCALE     = 0.20   # 20% of min(W, H)
MARGIN_FRAC  = 0.06   # 6% margin from edges
FFMPEG_ARGS  = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "fast", "-crf", "18", "-an", "-movflags", "+faststart"]


# ─── Helpers ──────────────────────────────────────────────────────────────────

def find_ffmpeg() -> str:
    import shutil
    for name in ["ffmpeg", "ffmpeg-mobile"]:
        p = shutil.which(name)
        if p:
            return p
    raise RuntimeError("ffmpeg não encontrado. No a-Shell, rode: pkg install ffmpeg")


def get_dimensions(video: Path, ffmpeg: str) -> tuple[int, int]:
    import shutil
    probe = shutil.which("ffprobe") or ffmpeg.replace("ffmpeg", "ffprobe")
    try:
        out = subprocess.check_output(
            [probe, "-v", "error", "-select_streams", "v:0",
             "-show_entries", "stream=width,height", "-of", "csv=s=x:p=0", str(video)],
            stderr=subprocess.DEVNULL, text=True, timeout=10,
        ).strip()
        w, h = out.split("x")
        return int(w), int(h)
    except Exception:
        return 1080, 1080


def make_output(video: Path, out_dir: Path) -> Path:
    base = out_dir / f"{video.stem}_wm.mp4"
    if not base.exists():
        return base
    i = 2
    while True:
        c = out_dir / f"{video.stem}_wm_{i}.mp4"
        if not c.exists():
            return c
        i += 1


# ─── Core ─────────────────────────────────────────────────────────────────────

def process(video: Path, watermark: Path, out_dir: Path, ffmpeg: str) -> None:
    out = make_output(video, out_dir)
    w, h = get_dimensions(video, ffmpeg)
    wm_size = int(min(w, h) * WM_SCALE)
    mx = int(w * MARGIN_FRAC)
    my = int(h * MARGIN_FRAC)

    flt = f"[1:v]scale={wm_size}:-1[wm];[0:v][wm]overlay=W-w-{mx}:H-h-{my}"

    cmd = [ffmpeg, "-y", "-i", str(video), "-i", str(watermark),
           "-filter_complex", flt, *FFMPEG_ARGS, str(out)]

    print(f"  ▶ {video.name} → {out.name}")
    result = subprocess.run(cmd, capture_output=True)
    if result.returncode == 0:
        print(f"  ✓ Concluído: {out.name}")
    else:
        print(f"  ✗ Erro: {result.stderr.decode()[-300:]}", file=sys.stderr)


# ─── CLI ──────────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description="WatermarkPro iOS — Adiciona marca d'água e remove áudio"
    )
    parser.add_argument("--watermark", required=True, help="Caminho para o PNG da marca d'água")
    parser.add_argument("--output", required=True, help="Pasta de saída")
    parser.add_argument("files", nargs="+", help="Arquivos de vídeo a processar")
    args = parser.parse_args()

    watermark = Path(args.watermark).expanduser()
    out_dir   = Path(args.output).expanduser()
    videos    = [Path(f).expanduser() for f in args.files]

    if not watermark.exists():
        print(f"ERRO: Marca d'água não encontrada: {watermark}", file=sys.stderr)
        sys.exit(1)

    out_dir.mkdir(parents=True, exist_ok=True)

    try:
        ffmpeg = find_ffmpeg()
    except RuntimeError as e:
        print(f"ERRO: {e}", file=sys.stderr)
        sys.exit(1)

    total = len(videos)
    print(f"\n🎬 WatermarkPro iOS — {total} vídeo{'s' if total != 1 else ''}\n")

    for i, video in enumerate(videos, 1):
        if not video.exists():
            print(f"  ! Arquivo não encontrado, ignorando: {video.name}")
            continue
        print(f"[{i}/{total}]", end=" ")
        try:
            process(video, watermark, out_dir, ffmpeg)
        except Exception as e:
            print(f"  ✗ Falha: {e}", file=sys.stderr)

    print(f"\n✅ Processamento concluído! Arquivos em: {out_dir}\n")


if __name__ == "__main__":
    main()
