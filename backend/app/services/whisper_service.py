import whisper
import os
import subprocess
import tempfile

# Load once at module level — avoids reloading model on every request
# Options: "tiny", "base", "small", "medium", "large"
# For local dev: "base" is best balance of speed vs accuracy
# If your machine is slow, use "tiny"
_model = whisper.load_model("base")


def preprocess_audio(input_path: str) -> str:
    """
    Convert any audio format to 16kHz mono WAV.
    Whisper works best with this format regardless of input.
    Returns path to converted temp file.
    """
    tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    tmp_path = tmp.name
    tmp.close()

    command = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-ar", "16000",    # 16kHz sample rate
        "-ac", "1",        # mono channel
        "-f", "wav",
        tmp_path
    ]

    result = subprocess.run(
        command,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )

    if result.returncode != 0:
        raise RuntimeError(
            f"ffmpeg preprocessing failed: {result.stderr.decode()}"
        )

    return tmp_path


def transcribe(audio_path: str) -> dict:
    """
    Transcribe audio file using Whisper.
    Returns dict with:
      - text: full transcript string
      - segments: list of timed segments (for meeting timeline feature)
      - language: detected language
    """
    preprocessed_path = preprocess_audio(audio_path)

    try:
        result = _model.transcribe(
            preprocessed_path,
            verbose=False,
            word_timestamps=False
        )
    finally:
        # Clean up temp file
        if os.path.exists(preprocessed_path):
            os.remove(preprocessed_path)

    segments = [
        {
            "start": round(seg["start"], 2),
            "end": round(seg["end"], 2),
            "text": seg["text"].strip()
        }
        for seg in result.get("segments", [])
    ]

    return {
        "text": result["text"].strip(),
        "segments": segments,
        "language": result.get("language", "unknown")
    }


def format_transcript_with_timestamps(segments: list[dict]) -> str:
    """
    Format segments into a readable timestamped transcript.
    Example output:
      [00:00] Hello everyone, welcome to meeting.
      [00:05] Today we will discuss the Q3 roadmap.
    """
    lines = []
    for seg in segments:
        minutes = int(seg["start"]) // 60
        seconds = int(seg["start"]) % 60
        timestamp = f"[{minutes:02d}:{seconds:02d}]"
        lines.append(f"{timestamp} {seg['text']}")
    return "\n".join(lines)
