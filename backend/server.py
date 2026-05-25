"""
server.py — WatermarkPro Web Backend
─────────────────────────────────────
FastAPI server exposing:
  POST /upload/watermark      — upload the PNG watermark
  POST /upload/videos         — upload one or more video files
  GET  /jobs                  — list current job queue
  POST /process               — start processing (config in body)
  POST /cancel                — cancel all running jobs
  DELETE /jobs/{job_id}       — remove a waiting job
  GET  /download/{job_id}     — download a processed video
  WS   /ws                    — real-time job updates (JSON frames)
  GET  /thumbnail/{job_id}    — serve job thumbnail JPEG
  GET  /                      — serve the SPA (index.html)
"""

from __future__ import annotations

import asyncio
import contextlib
import json
import os
import shutil
import tempfile
import uuid
from pathlib import Path
from typing import Any

import aiofiles
import uvicorn
from fastapi import (
    FastAPI, File, Form, HTTPException, UploadFile, WebSocket,
    WebSocketDisconnect,
)
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from core.processor import SUPPORTED_EXTENSIONS, find_ffmpeg
from core.queue_manager import JobStatus, QueueManager, VideoJob

# ─── App setup ───────────────────────────────────────────────────────────────

_event_loop: asyncio.AbstractEventLoop | None = None


@contextlib.asynccontextmanager
async def lifespan(application: FastAPI):
    global _event_loop
    _event_loop = asyncio.get_running_loop()
    yield
    # cleanup on shutdown (optional)


app = FastAPI(title="WatermarkPro", version="1.0.0", lifespan=lifespan)

# Directories
UPLOAD_DIR = Path(tempfile.gettempdir()) / "watermarkpro_uploads"
THUMB_DIR  = Path(tempfile.gettempdir()) / "watermarkpro_thumbs"
OUTPUT_DIR = Path.home() / "Downloads" / "WatermarkPro"  # default: ~/Downloads/WatermarkPro

for d in (UPLOAD_DIR, THUMB_DIR, OUTPUT_DIR):
    d.mkdir(parents=True, exist_ok=True)

# Global state
_watermark_path:   Path | None = None
_queue_manager:    QueueManager | None = None
_jobs:             list[VideoJob] = []
_ws_clients:       set[WebSocket] = set()
_current_output_dir: str = ""   # set when /process is called

# ─── Static files ─────────────────────────────────────────────────────────────

app.mount("/assets", StaticFiles(directory="../frontend/dist/assets"), name="assets")
app.mount("/static", StaticFiles(directory="../static"), name="static_fallback")


@app.get("/", response_class=HTMLResponse)
async def serve_spa() -> FileResponse:
    return FileResponse("../frontend/dist/index.html")


# ─── WebSocket broadcast ─────────────────────────────────────────────────────

async def broadcast(payload: dict[str, Any]) -> None:
    """Send a JSON message to all connected WebSocket clients."""
    data = json.dumps(payload)
    dead: set[WebSocket] = set()
    for ws in list(_ws_clients):
        try:
            await ws.send_text(data)
        except Exception:
            dead.add(ws)
    _ws_clients.difference_update(dead)


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket) -> None:
    await ws.accept()
    _ws_clients.add(ws)
    # Send current state immediately on connect
    await ws.send_text(json.dumps({"type": "snapshot", "jobs": _serialize_jobs()}))
    try:
        while True:
            await ws.receive_text()  # keep connection alive (ignore pings)
    except WebSocketDisconnect:
        _ws_clients.discard(ws)


# ─── Upload endpoints ─────────────────────────────────────────────────────────

@app.post("/upload/watermark")
async def upload_watermark(file: UploadFile = File(...)) -> JSONResponse:
    global _watermark_path
    if not file.filename or not file.filename.lower().endswith(".png"):
        raise HTTPException(400, "Only PNG files are accepted for the watermark.")
    dest = UPLOAD_DIR / f"watermark_{uuid.uuid4().hex}.png"
    async with aiofiles.open(dest, "wb") as f:
        await f.write(await file.read())
    _watermark_path = dest
    return JSONResponse({"ok": True, "filename": file.filename, "size": dest.stat().st_size})


@app.delete("/watermark")
async def clear_watermark() -> JSONResponse:
    global _watermark_path
    _watermark_path = None
    return JSONResponse({"ok": True})


@app.post("/upload/videos")
async def upload_videos(files: list[UploadFile] = File(...)) -> JSONResponse:
    global _jobs
    added = []
    for file in files:
        suffix = Path(file.filename or "").suffix.lower()
        if suffix not in SUPPORTED_EXTENSIONS:
            continue
        dest = UPLOAD_DIR / f"{uuid.uuid4().hex}{suffix}"
        async with aiofiles.open(dest, "wb") as f:
            await f.write(await file.read())
        job = VideoJob(video_path=dest)
        # Store original filename for display
        job._display_name = file.filename  # type: ignore[attr-defined]
        _jobs.append(job)
        added.append({
            "id": job.id,
            "name": file.filename,
            "status": job.status.value,
            "progress": job.progress,
            "has_output": False,
            "has_thumb": False,
            "error": None,
        })
        # Extract thumbnail in background
        asyncio.create_task(_extract_thumb(job))
    return JSONResponse({"ok": True, "added": len(added), "jobs": added})


async def _extract_thumb(job: VideoJob) -> None:
    """Extract a thumbnail for a job and broadcast the update."""
    loop = asyncio.get_event_loop()
    try:
        from core.thumbnail import extract_thumbnail
        thumb = await loop.run_in_executor(None, extract_thumbnail, job.video_path, 200)
        if thumb:
            job.thumbnail_path = thumb
            await broadcast({"type": "thumbnail", "id": job.id, "url": f"/thumbnail/{job.id}"})
    except Exception:
        pass


# ─── Job management ───────────────────────────────────────────────────────────

@app.get("/jobs")
async def list_jobs() -> JSONResponse:
    return JSONResponse({"jobs": _serialize_jobs()})


@app.delete("/jobs/{job_id}")
async def remove_job(job_id: str) -> JSONResponse:
    global _jobs
    _jobs = [j for j in _jobs if j.id != job_id]
    await broadcast({"type": "removed", "id": job_id})
    return JSONResponse({"ok": True})


@app.post("/jobs/clear-completed")
async def clear_completed() -> JSONResponse:
    global _jobs
    _jobs = [j for j in _jobs if j.status in (JobStatus.WAITING, JobStatus.PROCESSING)]
    await broadcast({"type": "snapshot", "jobs": _serialize_jobs()})
    return JSONResponse({"ok": True})


@app.post("/jobs/clear-all")
async def clear_all_jobs() -> JSONResponse:
    global _jobs
    if _queue_manager and _queue_manager.is_running:
        _queue_manager.cancel()
    _jobs = []
    await broadcast({"type": "snapshot", "jobs": []})
    return JSONResponse({"ok": True})


# ─── Processing ───────────────────────────────────────────────────────────────

@app.post("/process")
async def start_processing(
    output_dir: str = Form(""),
    workers: int = Form(4),
    wm_scale: int = Form(20),
    wm_opacity: int = Form(100),
) -> JSONResponse:
    global _queue_manager, _current_output_dir

    if not _jobs:
        raise HTTPException(400, "Nenhum vídeo na fila.")
    if not _watermark_path or not _watermark_path.exists():
        raise HTTPException(400, "Nenhuma marca d'água selecionada.")
    if _queue_manager and _queue_manager.is_running:
        raise HTTPException(400, "Processamento já em andamento.")

    try:
        find_ffmpeg()
    except RuntimeError as e:
        raise HTTPException(500, str(e))

    out = Path(output_dir).expanduser() if output_dir.strip() else OUTPUT_DIR
    out.mkdir(parents=True, exist_ok=True)
    _current_output_dir = str(out)

    _queue_manager = QueueManager(
        watermark_path=_watermark_path,
        output_dir=out,
        max_workers=max(1, min(workers, 8)),
        watermark_scale=wm_scale / 100.0,
        watermark_opacity=wm_opacity / 100.0,
        margin_fraction=0.06,
        on_job_update=_on_job_update,
        on_queue_complete=_on_queue_complete,
    )
    _queue_manager._jobs = _jobs
    _queue_manager.start()

    return JSONResponse({"ok": True, "output_dir": str(out)})


@app.post("/cancel")
async def cancel_processing() -> JSONResponse:
    if _queue_manager:
        _queue_manager.cancel()
    return JSONResponse({"ok": True})


@app.get("/output-dir")
async def get_output_dir() -> JSONResponse:
    """Return the current effective output directory path."""
    out = Path(_current_output_dir) if _current_output_dir else OUTPUT_DIR
    return JSONResponse({"path": str(out)})


@app.post("/open-output")
async def open_output_folder() -> JSONResponse:
    """Open the output folder in the OS file manager (macOS Finder / Windows Explorer)."""
    import subprocess as sp
    import sys
    out = Path(_current_output_dir) if _current_output_dir else OUTPUT_DIR
    out.mkdir(parents=True, exist_ok=True)
    try:
        if sys.platform == "darwin":
            sp.Popen(["open", str(out)])
        elif sys.platform == "win32":
            sp.Popen(["explorer", str(out)])
        else:
            sp.Popen(["xdg-open", str(out)])
    except Exception as e:
        raise HTTPException(500, str(e))
    return JSONResponse({"ok": True, "path": str(out)})


# ─── Download ─────────────────────────────────────────────────────────────────

@app.get("/download/{job_id}")
async def download_video(job_id: str) -> FileResponse:
    job = _find_job(job_id)
    if not job or not job.output_path or not job.output_path.exists():
        raise HTTPException(404, "Output file not found.")
    return FileResponse(
        str(job.output_path),
        filename=job.output_path.name,
        media_type="video/mp4",
    )


@app.get("/thumbnail/{job_id}")
async def get_thumbnail(job_id: str) -> FileResponse:
    job = _find_job(job_id)
    if job and job.thumbnail_path and job.thumbnail_path.exists():
        return FileResponse(str(job.thumbnail_path), media_type="image/jpeg")
    raise HTTPException(404, "Thumbnail not available.")


# ─── Queue callbacks (called from worker threads) ────────────────────────────

def _on_job_update(job: VideoJob) -> None:
    """Called from worker thread — schedule async broadcast safely."""
    loop = _get_event_loop()
    if loop and not loop.is_closed():
        asyncio.run_coroutine_threadsafe(
            broadcast({
                "type": "update",
                "job": _serialize_job(job),
            }),
            loop,
        )


def _on_queue_complete(done: int, errors: int) -> None:
    loop = _get_event_loop()
    if loop and not loop.is_closed():
        asyncio.run_coroutine_threadsafe(
            broadcast({"type": "complete", "done": done, "errors": errors}),
            loop,
        )



def _get_event_loop() -> asyncio.AbstractEventLoop | None:
    return _event_loop


# ─── Helpers ─────────────────────────────────────────────────────────────────

def _find_job(job_id: str) -> VideoJob | None:
    return next((j for j in _jobs if j.id == job_id), None)


def _serialize_job(job: VideoJob) -> dict[str, Any]:
    display = getattr(job, "_display_name", None) or job.video_path.name
    return {
        "id": job.id,
        "name": display,
        "status": job.status.value,
        "progress": round(job.progress, 3),
        "error": job.error_message,
        "has_output": bool(job.output_path and job.output_path.exists()),
        "has_thumb": bool(job.thumbnail_path and job.thumbnail_path.exists()),
    }


def _serialize_jobs() -> list[dict[str, Any]]:
    return [_serialize_job(j) for j in _jobs]


# ─── Entry point ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import webbrowser
    import threading
    import socket

    def get_local_ip() -> str:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            s.connect(('10.255.255.255', 1))
            IP = s.getsockname()[0]
        except Exception:
            IP = '127.0.0.1'
        finally:
            s.close()
        return IP

    local_ip = get_local_ip()

    def open_browser() -> None:
        import time; time.sleep(1.2)
        webbrowser.open("http://localhost:8000")

    threading.Thread(target=open_browser, daemon=True).start()
    print("\n  🎬  WatermarkPro — Web Dashboard")
    print("  💻  Acesso local: http://localhost:8000")
    if local_ip != "127.0.0.1":
        print(f"  📱  Acesso no iPhone/Rede: http://{local_ip}:8000")
    print("\n")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="warning")
