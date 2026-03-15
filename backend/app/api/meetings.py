import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks, Depends
from sqlalchemy.orm import Session
from app.models.meeting import UploadResponse, StatusResponse, ResultResponse, JobStatus
from app.core.job_manager import create_job, get_job, update_job, get_all_jobs
from app.services.whisper_service import transcribe, format_transcript_with_timestamps
from app.services.summarizer_service import summarize
from database.database import get_db

router = APIRouter(prefix="/api", tags=["meetings"])

UPLOAD_DIR = "uploads"
ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".mp4"}


def _validate_file(filename: str) -> str:
    ext = os.path.splitext(filename)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Allowed: {ALLOWED_EXTENSIONS}"
        )
    return ext


async def _save_file(upload: UploadFile, job_id: str, ext: str) -> str:
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    dest_path = os.path.join(UPLOAD_DIR, f"{job_id}{ext}")
    with open(dest_path, "wb") as f:
        shutil.copyfileobj(upload.file, f)
    return dest_path


def _run_pipeline(job_id: str, file_path: str):
    from database.database import SessionLocal
    db = SessionLocal()
    try:
        # --- Step 1: Whisper transcription ---
        update_job(db, job_id, status=JobStatus.transcribing)
        whisper_result = transcribe(file_path)
        formatted_transcript = format_transcript_with_timestamps(
            whisper_result["segments"]
        )

        update_job(
            db, job_id,
            status=JobStatus.summarizing,
            transcript=formatted_transcript,
            segments=whisper_result["segments"],
            language=whisper_result["language"]
        )

        # --- Step 2: Ollama summarization ---
        summary_result = summarize(formatted_transcript)

        update_job(
            db, job_id,
            status=JobStatus.done,
            summary=summary_result["summary"],
            decisions=summary_result["decisions"],
            action_items=summary_result["action_items"],
            key_topics=summary_result["key_topics"]
        )

    except Exception as e:
        update_job(db, job_id, status=JobStatus.failed, error=str(e))
    finally:
        db.close()


@router.post("/upload", response_model=UploadResponse)
async def upload_meeting(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    ext = _validate_file(file.filename)
    job_id = create_job(db, file.filename)
    file_path = await _save_file(file, job_id, ext)
    background_tasks.add_task(_run_pipeline, job_id, file_path)
    return UploadResponse(
        job_id=job_id,
        message="File uploaded. Processing started."
    )


@router.get("/status/{job_id}", response_model=StatusResponse)
def get_status(job_id: str, db: Session = Depends(get_db)):
    job = get_job(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return StatusResponse(job_id=job.job_id, status=job.status, error=job.error)


@router.get("/result/{job_id}", response_model=ResultResponse)
def get_result(job_id: str, db: Session = Depends(get_db)):
    job = get_job(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status != JobStatus.done:
        raise HTTPException(
            status_code=400,
            detail=f"Job not ready. Current status: {job.status}"
        )
    return ResultResponse(**job.model_dump())


@router.get("/jobs", response_model=list[StatusResponse])
def list_jobs(db: Session = Depends(get_db)):
    from app.core.job_manager import get_all_jobs
    jobs = get_all_jobs(db)
    return [StatusResponse(job_id=j.job_id, status=j.status, error=j.error) for j in jobs]
