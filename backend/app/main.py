from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.meetings import router as meetings_router
from database.database import init_db

app = FastAPI(title="AI Meeting Summarizer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allows all origins during development
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

app.include_router(meetings_router)

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "Backend is running"}
