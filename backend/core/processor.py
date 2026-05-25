"""
core/processor.py
─────────────────
FFmpeg-based video processing engine.

Handles:
  - Watermark overlay (bottom-right, 20% of min(W,H), 6% dynamic margin)
  - Audio removal (-an)
  - Codec enforcement: libx264 + yuv420p (iPhone Camera Roll / QuickTime / WMP compatible)
  - Auto-rename output if file already exists (_wm_2, _wm_3, ...)
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Callable, Optional


# ─── Codec constants ──────────────────────────────────────────────────────────

FFMPEG_VIDEO_ARGS = [
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-preset", "fast",
    "-crf", "18",          # high quality, near-lossless
    "-movflags", "+faststart",  # streaming-optimised MP4
    "-an",                 # strip audio
]

SUPPORTED_EXTENSIONS = {".mp4", ".mov", ".avi", ".mkv", ".m4v", ".wmv", ".flv", ".webm"}

# ─── Helpers ──────────────────────────────────────────────────────────────────

def find_ffmpeg() -> str:
    """Locate the ffmpeg binary, raising RuntimeError if not found."""
    path = shutil.which("ffmpeg")
    if path:
        return path
    # Common Homebrew / manual install paths on macOS
    candidates = [
        "/opt/homebrew/bin/ffmpeg",
        "/usr/local/bin/ffmpeg",
        "/usr/bin/ffmpeg",
    ]
    for c in candidates:
        if os.path.isfile(c):
            return c
    raise RuntimeError(
        "ffmpeg not found. Install it with:  brew install ffmpeg\n"
        "Or download from https://ffmpeg.org/download.html"
    )


def get_video_dimensions(video_path: Path, ffmpeg: str) -> tuple[int, int]:
    """Return (width, height) of a video file via ffprobe."""
    probe = shutil.which("ffprobe") or ffmpeg.replace("ffmpeg", "ffprobe")
    cmd = [
        probe,
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height",
        "-of", "csv=s=x:p=0",
        str(video_path),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
    if result.returncode != 0:
        return (1080, 1080)  # safe fallback
    parts = result.stdout.strip().split("x")
    return int(parts[0]), int(parts[1])


def make_output_path(video_path: Path, output_dir: Path) -> Path:
    """
    Compute the output path, auto-incrementing if the file already exists.
    video1.mp4  →  video1_wm.mp4  (or video1_wm_2.mp4, etc.)
    """
    stem = video_path.stem
    base = output_dir / f"{stem}_wm.mp4"
    if not base.exists():
        return base
    # Auto-rename
    counter = 2
    while True:
        candidate = output_dir / f"{stem}_wm_{counter}.mp4"
        if not candidate.exists():
            return candidate
        counter += 1


# ─── Main processing function ─────────────────────────────────────────────────

def process_video(
    video_path: Path,
    watermark_path: Path,
    output_dir: Path,
    *,
    ffmpeg_bin: Optional[str] = None,
    watermark_scale: float = 0.20,   # fraction of min(width, height)
    watermark_opacity: float = 1.0,  # 0.0 to 1.0
    margin_fraction: float = 0.06,   # fraction of video dimension for padding
    progress_callback: Optional[Callable[[float], None]] = None,
    log_callback: Optional[Callable[[str], None]] = None,
) -> Path:
    """
    Process a single video: apply watermark + remove audio → output MP4.

    Parameters
    ----------
    video_path        : source video file
    watermark_path    : PNG with transparency
    output_dir        : destination folder
    ffmpeg_bin        : path to ffmpeg binary (auto-detected if None)
    watermark_scale   : watermark size as fraction of min(W, H) — default 20%
    watermark_opacity : watermark opacity (0.0 to 1.0) — default 1.0
    margin_fraction   : padding from edges as fraction of video dimension — default 6%
    progress_callback : called with float 0.0–1.0 during encode
    log_callback      : called with text log lines

    Returns
    -------
    Path to the output file.
    """
    ffmpeg = ffmpeg_bin or find_ffmpeg()
    output_path = make_output_path(video_path, output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    width, height = get_video_dimensions(video_path, ffmpeg)
    shortest = min(width, height)

    # Watermark scale: 20% of shortest side, preserve aspect ratio
    wm_size = int(shortest * watermark_scale)

    # Margin: 6% of each axis
    margin_x = int(width * margin_fraction)
    margin_y = int(height * margin_fraction)

    # FFmpeg filter_complex:
    #   Scale the watermark PNG, apply alpha (opacity), then overlay at bottom-right with dynamic margin
    filter_complex = (
        f"[1:v]scale={wm_size}:-1,format=argb,colorchannelmixer=aa={watermark_opacity}[wm];"
        f"[0:v][wm]overlay=W-w-{margin_x}:H-h-{margin_y}"
    )

    cmd = [
        ffmpeg,
        "-y",                    # overwrite temp files silently
        "-progress", "pipe:2",   # write machine-readable progress to stderr
        "-i", str(video_path),   # input 0: source video
        "-i", str(watermark_path),  # input 1: watermark PNG
        "-filter_complex", filter_complex,
        *FFMPEG_VIDEO_ARGS,
        str(output_path),
    ]

    if log_callback:
        log_callback(f"▶ Starting: {video_path.name}")
        log_callback(f"  → Output: {output_path.name}")
        log_callback(f"  → WM size: {wm_size}px | Margin: {margin_x}×{margin_y}px")

    # ── Run FFmpeg, parse progress ──
    duration_sec = _get_duration(video_path, ffmpeg)

    process = subprocess.Popen(
        cmd,
        stderr=subprocess.PIPE,
        text=True,
        bufsize=1,
    )

    time_pattern = re.compile(r"out_time_ms=(\d+)")
    progress_pattern = re.compile(r"progress=(\w+)")

    if progress_callback:
        progress_callback(0.0)

    for line in process.stderr:  # type: ignore[union-attr]
        line = line.rstrip()
        # FFmpeg -progress pipe parsing
        t_match = time_pattern.search(line)
        if t_match and duration_sec > 0:
            elapsed_ms = int(t_match.group(1))
            pct = min(elapsed_ms / (duration_sec * 1_000_000), 1.0)
            if progress_callback:
                progress_callback(pct)
        p_match = progress_pattern.search(line)
        if p_match and p_match.group(1) == "end":
            if progress_callback:
                progress_callback(1.0)

    process.wait()

    if process.returncode != 0:
        raise subprocess.CalledProcessError(process.returncode, cmd)

    if log_callback:
        log_callback(f"  ✓ Done: {output_path.name}")

    return output_path


def _get_duration(video_path: Path, ffmpeg: str) -> float:
    """Return video duration in seconds (0 if unknown)."""
    probe = shutil.which("ffprobe") or ffmpeg.replace("ffmpeg", "ffprobe")
    cmd = [
        probe, "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(video_path),
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        return float(result.stdout.strip())
    except Exception:
        return 0.0


# ─── FFmpeg progress mode helper ─────────────────────────────────────────────

def build_cmd_with_progress(base_cmd: list[str]) -> list[str]:
    """Insert -progress pipe:1 into an ffmpeg command for real-time progress."""
    return [base_cmd[0], "-progress", "pipe:2"] + base_cmd[1:]
