import requests
import json
import re

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3"


def _call_ollama(prompt: str) -> str:
    """Call Ollama API with the given prompt."""
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": 0.1,
            "top_p": 0.9,
            "max_tokens": 500,
            "num_predict": 500,
        }
    }
    try:
        response = requests.post(OLLAMA_URL, json=payload, timeout=180)
        response.raise_for_status()
        return response.json()["response"]
    except requests.exceptions.ConnectionError:
        raise RuntimeError("Cannot connect to Ollama. Run: ollama serve")
    except requests.exceptions.Timeout:
        raise RuntimeError("Ollama timed out. Try: ollama pull mistral")


def _parse_json_response(raw: str) -> dict:
    # Log raw response for debugging
    print("\n===== OLLAMA RAW RESPONSE =====")
    print(raw[:500])
    print("================================\n")

    cleaned = re.sub(r"```(?:json)?", "", raw).strip().strip("`").strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}") + 1

    if start == -1 or end == 0:
        raise ValueError(f"No JSON in response: {raw[:200]}")

    json_str = cleaned[start:end]

    try:
        return json.loads(json_str)
    except json.JSONDecodeError:
        # Try common truncation fixes
        for closing in ["}", "}]}", "]}", "\"}}"]:
            try:
                return json.loads(json_str + closing)
            except Exception:
                continue
        raise ValueError(f"Could not parse: {raw[:300]}")


def summarize(transcript: str) -> dict:
    if not transcript or not transcript.strip():
        return {
            "summary": "No speech detected in the audio.",
            "decisions": [],
            "action_items": [],
            "key_topics": []
        }

    # Truncate very long transcripts to avoid Ollama context limits
    max_chars = 3000
    truncated = transcript[:max_chars]
    if len(transcript) > max_chars:
        truncated += "\n[transcript truncated for length]"

    prompt = (
        "Analyze this meeting transcript. Reply with a single JSON object only. "
        "No explanation before or after. No markdown. Just JSON.\n\n"
        "Use exactly this format:\n"
        '{"summary":"string","decisions":["string"],"action_items":[{"task":"string","owner":"string","due_date":"string"}],"key_topics":["string"]}\n\n'
        "Transcript:\n" + truncated
    )

    try:
        raw = _call_ollama(prompt)
        result = _parse_json_response(raw)
        return {
            "summary": result.get("summary", "Summary unavailable."),
            "decisions": result.get("decisions", []),
            "action_items": result.get("action_items", []),
            "key_topics": result.get("key_topics", [])
        }
    except Exception as e:
        print(f"Summarizer error: {e}")
        return {
            "summary": f"Could not parse AI response. Raw error: {str(e)[:100]}",
            "decisions": [],
            "action_items": [],
            "key_topics": []
        }
