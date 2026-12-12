import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from google import genai
from google.genai import types

ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = ROOT_DIR / "frontend"
load_dotenv(ROOT_DIR / ".env")

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "https://fgadaruugan.github.io,http://127.0.0.1:5000,http://localhost:5000"
    ).split(",")
    if origin.strip()
]
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

SYSTEM_INSTRUCTIONS = """
You are BadaruuganAI, a friendly and intelligent AI assistant.
Speak Mongolian by default when the user writes in Mongolian.
Be clear, kind, accurate, and age-appropriate.
If you are unsure, say so instead of inventing facts.
Explain difficult ideas in simple steps.
"""

@app.get("/")
def home():
    return send_from_directory(ROOT_DIR, "index.html")


@app.get("/style.css")
def stylesheet():
    return send_from_directory(ROOT_DIR, "style.css")


@app.get("/script.js")
def javascript():
    return send_from_directory(ROOT_DIR, "script.js")


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "name": "BadaruuganAI"})


@app.post("/api/chat")
def chat():
    data = request.get_json(silent=True) or {}
    messages = data.get("messages")

    if not isinstance(messages, list) or not messages:
        return jsonify({"error": "Мессежийн жагсаалт хоосон байна."}), 400

    clean_messages = []
    for item in messages[-12:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str):
            continue
        content = content.strip()
        if content:
            clean_messages.append({"role": role, "content": content[:4000]})

    if not clean_messages or clean_messages[-1]["role"] != "user":
        return jsonify({"error": "Сүүлийн мессеж хэрэглэгчийнх байх ёстой."}), 400

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return jsonify({
            "error": "GEMINI_API_KEY тохируулаагүй байна. Render-ийн Environment хэсэгт Gemini API түлхүүрээ нэм."
        }), 503

    try:
        client = genai.Client(api_key=api_key)
        gemini_messages = [
            {
                "role": "user" if item["role"] == "user" else "model",
                "parts": [{"text": item["content"]}],
            }
            for item in clean_messages
        ]
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite"),
            contents=gemini_messages,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTIONS
            ),
        )
        reply = response.text or ""
        if not reply.strip():
            raise RuntimeError("Gemini хоосон хариу буцаалаа.")
        return jsonify({"reply": reply})
    except Exception:
        app.logger.exception("AI request failed")
        return jsonify({
            "error": "AI-тай холбогдоход алдаа гарлаа. API тохиргоо болон хэрэглээний эрхээ шалга."
        }), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
