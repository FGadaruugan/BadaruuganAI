# BadaruuganAI

A friendly, intelligent, Mongolian-first AI chatbot.

## Project structure

- `index.html` — main chat page in the repository root.
- `frontend/style.css` and `frontend/script.js` — chat design and browser interactions.
- `backend/app.py` — Flask server and OpenAI Responses API connection.
- `.env.example` — safe environment-variable template. Never put a real key here.

## Run locally

1. Install Python 3.10 or newer.
2. From the repository root, create and activate a virtual environment:

   ```bash
   python -m venv .venv
   # Windows PowerShell: .venv\\Scripts\\Activate.ps1
   # macOS/Linux: source .venv/bin/activate
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Copy `.env.example` to `.env`, then set `OPENAI_API_KEY` in the local `.env` file.
5. Start the app:

   ```bash
   python backend/app.py
   ```

6. Open http://127.0.0.1:5000

## Environment variables

- `OPENAI_API_KEY` — secret API key. Keep it on the backend only.
- `OPENAI_MODEL` — model enabled for your API account (default: `gpt-6.3-astra`).
- `ALLOWED_ORIGINS` — comma-separated browser origins allowed to call the API.

## Deployment

The app includes a `render.yaml` blueprint for a Python web service. Deploy the repository as a web service and add your API key as a private environment variable in the hosting dashboard. Do not commit `.env` or any real API key.

GitHub Pages only serves static files; it cannot run this Python backend. This project is designed to run as one Flask web service so the browser never receives the API key.

API usage may cost money and requires an eligible account. As the project owner is under 18, ask a parent or guardian to handle account setup, billing, and API key management where required.
