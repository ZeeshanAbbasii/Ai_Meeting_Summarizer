import uuid
from sqlalchemy.orm import Session
from database.database import MeetingJobDB
from app.models.meeting import MeetingJob, JobStatus


def create_job(db: Session, filename: str) -> str:
    job_id = str(uuid.uuid4())
    db_job = MeetingJobDB(
        job_id=job_id,
        status=JobStatus.pending,
        filename=filename
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return job_id


def get_job(db: Session, job_id: str) -> MeetingJob | None:
    db_job = db.query(MeetingJobDB).filter(
        MeetingJobDB.job_id == job_id
    ).first()
    if not db_job:
        return None
    return _to_pydantic(db_job)


def update_job(db: Session, job_id: str, **kwargs):
    db_job = db.query(MeetingJobDB).filter(
        MeetingJobDB.job_id == job_id
    ).first()
    if not db_job:
        return
    for key, value in kwargs.items():
        setattr(db_job, key, value)
    db.commit()


def get_all_jobs(db: Session) -> list[MeetingJob]:
    rows = db.query(MeetingJobDB).all()
    return [_to_pydantic(r) for r in rows]


def _to_pydantic(db_job: MeetingJobDB) -> MeetingJob:
    return MeetingJob(
        job_id=db_job.job_id,
        status=db_job.status,
        filename=db_job.filename,
        transcript=db_job.transcript,
        segments=db_job.segments,
        language=db_job.language,
        summary=db_job.summary,
        decisions=db_job.decisions,
        action_items=db_job.action_items,
        key_topics=db_job.key_topics,
        error=db_job.error
    )
