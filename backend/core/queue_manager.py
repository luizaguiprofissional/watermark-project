"""
core/queue_manager.py
─────────────────────
Thread-safe job queue with ThreadPoolExecutor.

Each VideoJob flows through states:
  WAITING → PROCESSING → DONE
                       → ERROR

The manager exposes callbacks so the UI layer can refresh without polling.
"""

from __future__ import annotations

import os
import uuid
from concurrent.futures import Future, ThreadPoolExecutor
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from threading import Lock
from typing import Callable, Optional

from core.processor import find_ffmpeg, process_video


# ─── Job state ────────────────────────────────────────────────────────────────

class JobStatus(str, Enum):
    WAITING    = "waiting"
    PROCESSING = "processing"
    DONE       = "done"
    ERROR      = "error"
    SKIPPED    = "skipped"


@dataclass
class VideoJob:
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    video_path: Path = field(default_factory=Path)
    status: JobStatus = JobStatus.WAITING
    progress: float = 0.0          # 0.0 – 1.0 individual progress
    output_path: Optional[Path] = None
    error_message: Optional[str] = None
    thumbnail_path: Optional[Path] = None  # populated lazily


# ─── Queue Manager ────────────────────────────────────────────────────────────

class QueueManager:
    """
    Manages a list of VideoJob objects and executes them in a ThreadPoolExecutor.

    Parameters
    ----------
    watermark_path    : PNG watermark image
    output_dir        : destination folder for processed videos
    max_workers       : parallel threads (1–8, user-configurable)
    on_queue_complete : called when all jobs are finished
    watermark_scale   : fraction of min(W,H) for watermark size
    watermark_opacity : watermark opacity (0.0 to 1.0)
    margin_fraction   : padding fraction from video edges
    """

    def __init__(
        self,
        watermark_path: Path,
        output_dir: Path,
        max_workers: int = 4,
        on_job_update: Optional[Callable[[VideoJob], None]] = None,
        on_queue_complete: Optional[Callable[[int, int], None]] = None,
        watermark_scale: float = 0.20,
        watermark_opacity: float = 1.0,
        margin_fraction: float = 0.06,
    ) -> None:
        self.watermark_path = watermark_path
        self.output_dir = output_dir
        self.max_workers = max(1, min(max_workers, 8))
        self.on_job_update = on_job_update
        self.on_queue_complete = on_queue_complete
        self.watermark_scale = watermark_scale
        self.watermark_opacity = watermark_opacity
        self.margin_fraction = margin_fraction

        self._jobs: list[VideoJob] = []
        self._lock = Lock()
        self._executor: Optional[ThreadPoolExecutor] = None
        self._futures: dict[str, Future] = {}  # job.id → Future
        self._running = False
        self._ffmpeg_bin: Optional[str] = None

    # ── Public API ────────────────────────────────────────────────────────────

    def add_videos(self, paths: list[Path]) -> list[VideoJob]:
        """Add video files to the queue. Returns list of created VideoJob objects."""
        new_jobs = [VideoJob(video_path=p) for p in paths]
        with self._lock:
            self._jobs.extend(new_jobs)
        return new_jobs

    def remove_job(self, job_id: str) -> None:
        """Remove a waiting job from the queue."""
        with self._lock:
            self._jobs = [j for j in self._jobs if j.id != job_id]

    def clear_completed(self) -> None:
        """Remove all DONE / ERROR jobs from the list."""
        with self._lock:
            self._jobs = [j for j in self._jobs if j.status in (JobStatus.WAITING, JobStatus.PROCESSING)]

    def get_jobs(self) -> list[VideoJob]:
        """Return a shallow copy of the current job list."""
        with self._lock:
            return list(self._jobs)

    @property
    def total(self) -> int:
        return len(self._jobs)

    @property
    def completed(self) -> int:
        return sum(1 for j in self._jobs if j.status in (JobStatus.DONE, JobStatus.ERROR, JobStatus.SKIPPED))

    @property
    def is_running(self) -> bool:
        return self._running

    def start(self) -> None:
        """Submit all WAITING jobs to the thread pool."""
        if self._running:
            return
        try:
            self._ffmpeg_bin = find_ffmpeg()
        except RuntimeError as exc:
            if self.on_queue_complete:
                self.on_queue_complete(0, 0)
            raise exc

        self._running = True
        self._executor = ThreadPoolExecutor(max_workers=self.max_workers)
        with self._lock:
            waiting = [j for j in self._jobs if j.status == JobStatus.WAITING]
        for job in waiting:
            future = self._executor.submit(self._run_job, job)
            self._futures[job.id] = future

    def cancel(self) -> None:
        """Request cancellation. Running FFmpeg processes will finish naturally."""
        self._running = False
        if self._executor:
            self._executor.shutdown(wait=False, cancel_futures=True)
            self._executor = None

    # ── Internal ──────────────────────────────────────────────────────────────

    def _run_job(self, job: VideoJob) -> None:
        job.status = JobStatus.PROCESSING
        job.progress = 0.0
        self._notify(job)

        def _progress(pct: float) -> None:
            job.progress = pct
            self._notify(job)

        def _log(msg: str) -> None:
            pass  # could pipe to a log file if desired

        try:
            out = process_video(
                video_path=job.video_path,
                watermark_path=self.watermark_path,
                output_dir=self.output_dir,
                ffmpeg_bin=self._ffmpeg_bin,
                watermark_scale=self.watermark_scale,
                watermark_opacity=self.watermark_opacity,
                margin_fraction=self.margin_fraction,
                progress_callback=_progress,
                log_callback=_log,
            )
            job.output_path = out
            job.status = JobStatus.DONE
            job.progress = 1.0
        except Exception as exc:
            job.status = JobStatus.ERROR
            job.error_message = str(exc)
        finally:
            self._notify(job)
            self._check_completion()

    def _notify(self, job: VideoJob) -> None:
        if self.on_job_update:
            try:
                self.on_job_update(job)
            except Exception:
                pass  # UI thread safety — never crash the worker

    def _check_completion(self) -> None:
        with self._lock:
            all_done = all(
                j.status in (JobStatus.DONE, JobStatus.ERROR, JobStatus.SKIPPED)
                for j in self._jobs
            )
        if all_done:
            self._running = False
            if self._executor:
                self._executor.shutdown(wait=False)
                self._executor = None
            if self.on_queue_complete:
                done_count = sum(1 for j in self._jobs if j.status == JobStatus.DONE)
                err_count = sum(1 for j in self._jobs if j.status == JobStatus.ERROR)
                try:
                    self.on_queue_complete(done_count, err_count)
                except Exception:
                    pass
