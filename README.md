# AI Meeting Summarizer

A full-stack AI application that converts meeting audio recordings into 
structured summaries, decisions, and action items — running 100% locally.

## Demo

Upload any meeting audio → get a timestamped transcript, summary, 
decisions made, action items with owners, and key topics.

## Tech Stack

| Layer | Technology |
|---|---|
| Speech-to-text | OpenAI Whisper (local) |
| LLM | Llama 3 via Ollama (local) |
| Backend | Python + FastAPI |
| Database | SQLite + SQLAlchemy |
| Frontend | React + Vite |

## Architecture
```
Audio File
    ↓
FastAPI (BackgroundTasks)
    ↓
Whisper → timestamped transcript
    ↓
Llama 3 (Ollama) → structured JSON
    ↓
SQLite → persistent job storage
    ↓
React UI → results dashboard
```

## Features

- Drag and drop audio upload (MP3, WAV, M4A, MP4)
- Real-time progress tracking (pending → transcribing → summarizing → done)
- Timestamped transcript with segment-level timing
- AI-extracted summary, decisions, action items, and key topics
- Persistent job history (survives server restarts)
- 100% local — no data leaves your machine

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com) installed with `llama3` pulled
- `ffmpeg` installed

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:16000` 

### Pull LLM
```bash
ollama pull llama3
ollama serve
```

## Project Structure
```
ai-meeting-summarizer/
├── backend/
│   ├── app/
│   │   ├── api/meetings.py        # Upload, status, result endpoints
│   │   ├── core/job_manager.py    # Job lifecycle management
│   │   ├── models/meeting.py      # Pydantic schemas
│   │   ├── services/
│   │   │   ├── whisper_service.py # Speech-to-text
│   │   │   └── summarizer_service.py # LLM summarization
│   │   └── main.py
│   ├── database/                  # SQLite
│   └── uploads/                   # Temporary audio files
└── frontend/
    └── src/
        ├── api/meetingApi.js      # Backend calls
        ├── components/            # UI components
        └── App.jsx
```

## Skills Demonstrated

- AI pipeline design (STT → LLM → structured output)
- Prompt engineering for reliable JSON extraction
- Async backend with background task processing
- REST API design with FastAPI
- Persistent storage with SQLAlchemy ORM
- React frontend with real-time polling

## Portfolio Highlights

✅ **Real Engineering Team Meeting**: Successfully processed actual meeting audio with:
- Accurate transcription (Whisper)
- Extracted decisions ("Alan welcomed as acting manager")
- Action items with owners/deadlines
- Key topics identification
- Professional dark theme UI

✅ **Technical Excellence**:
- Robust error handling and JSON parsing
- Async background task processing
- CORS configuration for development
- Database persistence with job tracking
- Modern React frontend with Vite

✅ **Production-Ready Features**:
- Input validation and sanitization
- Comprehensive error handling
- Scalable architecture
- Clean project structure
- Professional documentation
