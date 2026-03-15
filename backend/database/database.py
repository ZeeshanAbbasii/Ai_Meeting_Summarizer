from sqlalchemy import create_engine, Column, String, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

DATABASE_URL = "sqlite:///./database/meetings.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class MeetingJobDB(Base):
    __tablename__ = "meeting_jobs"

    job_id       = Column(String, primary_key=True, index=True)
    status       = Column(String, default="pending")
    filename     = Column(String, nullable=True)
    transcript   = Column(Text, nullable=True)
    segments     = Column(JSON, nullable=True)
    language     = Column(String, nullable=True)
    summary      = Column(Text, nullable=True)
    decisions    = Column(JSON, nullable=True)
    action_items = Column(JSON, nullable=True)
    key_topics   = Column(JSON, nullable=True)
    error        = Column(Text, nullable=True)


def init_db():
    os.makedirs("database", exist_ok=True)
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
