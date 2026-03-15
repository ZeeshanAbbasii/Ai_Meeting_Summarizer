from pydantic import BaseModel
from typing import Optional
from enum import Enum


class JobStatus(str, Enum):
    pending      = "pending"
    transcribing = "transcribing"
    summarizing  = "summarizing"
    done         = "done"
    failed       = "failed"


class TranscriptSegment(BaseModel):
    start: float
    end: float
    text: str


class MeetingJob(BaseModel):
    job_id: str
    status: JobStatus
    filename: Optional[str] = None
    transcript: Optional[str] = None
    segments: Optional[list[dict]] = None
    language: Optional[str] = None
    summary: Optional[str] = None
    decisions: Optional[list[str]] = None
    action_items: Optional[list[dict]] = None
    key_topics: Optional[list[str]] = None
    error: Optional[str] = None


class UploadResponse(BaseModel):
    job_id: str
    message: str


class StatusResponse(BaseModel):
    job_id: str
    status: JobStatus
    error: Optional[str] = None


class ResultResponse(BaseModel):
    job_id: str
    status: JobStatus
    filename: Optional[str] = None
    transcript: Optional[str] = None
    segments: Optional[list[dict]] = None
    language: Optional[str] = None
    summary: Optional[str] = None
    decisions: Optional[list[str]] = None
    action_items: Optional[list[dict]] = None
    key_topics: Optional[list[str]] = None
