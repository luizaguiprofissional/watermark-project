"""
core/thumbnail.py
─────────────────
Lazy thumbnail extractor using FFmpeg.

Extracts a single frame at t=0 from a video and saves it as a JPEG
in a system temp directory. Called from the UI thread pool so the
main UI never blocks.
"""

from __future__ import annotations

import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Optional


_THUMB_DIR = Path(tempfile.gettempdir()) / "watermarkpro_thumbs"
_THUMB_DIR.mkdir(exist_ok=True)

_ffmpeg_bin: Optional[str] = None


def _get_ffmpeg() -> str:
    global _ffmpeg_bin
    if _ffmpeg_bin:
        return _ffmpeg_bin
    path = shutil.which("ffmpeg")
    if path:
        _ffmpeg_bin = path
        return path
    for c in ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]:
        if Path(c).is_file():
            _ffmpeg_bin = c
            return c
    return "ffmpeg"  # best-effort fallback


def extract_thumbnail(video_path: Path, size: int = 160) -> Optional[Path]:
    """
    Extract a JPEG thumbnail from the first second of `video_path`.

    Returns the Path to the generated JPEG, or None on failure.
    The thumbnail is cached — calling this again for the same video
    returns the cached file immediately.
    """
    thumb_name = f"{video_path.stem}_{video_path.stat().st_size}.jpg"
    thumb_path = _THUMB_DIR / thumb_name

    if thumb_path.exists():
        return thumb_path

    ffmpeg = _get_ffmpeg()
    cmd = [
        ffmpeg,
        "-y",
        "-ss", "0",          # seek to start
        "-i", str(video_path),
        "-vframes", "1",     # extract one frame
        "-vf", f"scale={size}:-1",  # resize preserving aspect ratio
        "-q:v", "4",         # JPEG quality
        str(thumb_path),
    ]

    try:
        result = subprocess.run(
            cmd,
            capture_output=True,
            timeout=15,
        )
        if result.returncode == 0 and thumb_path.exists():
            return thumb_path
    except Exception:
        pass

    return None


def clear_thumbnail_cache() -> None:
    """Remove all cached thumbnails (call on app exit)."""
    try:
        shutil.rmtree(_THUMB_DIR, ignore_errors=True)
    except Exception:
        pass
