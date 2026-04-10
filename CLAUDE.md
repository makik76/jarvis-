# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Jarvis is a personal AI assistant with a sci-fi themed web dashboard. It uses Django as a backend, Google Gemini as the AI brain, and supports both typed and voice-based input. The listener can run either in the browser (Web Speech API) or as a background Python process using microphone + TTS.

## Running the Project

```bash
# Activate virtual environment (Windows)
.venv\Scripts\activate

# Run the Django development server
python manage.py runserver

# Apply database migrations
python manage.py migrate

# Run the standalone voice listener directly (optional — usually managed via the dashboard)
python listener.py
```

The dashboard is served at `http://127.0.0.1:8000/`. The listener process communicates with it over HTTP.

## Environment Setup

Create a `.env` file in the project root with:
```
AI_API_KEY=your_google_gemini_api_key
```

`api/utils.py` loads this via `python-dotenv`. Without it, `process_query()` returns an error string instead of calling the API.

## Architecture

### Request Flow
1. User types or speaks in the browser (`static/js/main.js`)
2. Browser POSTs to `POST /api/ask` → `api/views.assistant_api` → `api/utils.process_query()`
3. `process_query()` first checks for hardcoded system commands (open apps, search, volume, etc.) and handles them via `os`, `subprocess`, `webbrowser`, and `pyautogui` — no AI call is made for these
4. If no command matched, the prompt goes to Google Gemini (`gemini-2.5-flash` → `gemini-2.0-flash` → `gemini-1.5-flash` fallback chain)
5. Response is returned as JSON `{"response": "..."}` and spoken aloud via the Web Speech API

### Background Listener (`listener.py`)
- A standalone Python process using `speech_recognition` (Google STT) + `pyttsx3` (TTS)
- Wake word: "jarvis" — everything after it is extracted as the command
- Sends commands to `POST /api/ask` and speaks the response
- Managed via `POST /api/listener/toggle` with `{"enable": true/false}`; PID tracked in `listener_pid.txt`

### Key Files
- `api/utils.py` — all command routing logic and Gemini API calls; `conversation_history` is an in-memory list (not persisted)
- `api/views.py` — two endpoints: `assistant_api` and `toggle_listener`
- `static/js/main.js` — full frontend logic: boot sequence, Web Speech API recognition, always-on listening, TTS, settings persistence via `localStorage`
- `templates/index.html` — single-page app; the boot/biometric screen and main dashboard are both in this file, toggled by JS

### No Database Models
`api/models.py` is empty — no chat history is persisted to `db.sqlite3`. SQLite is only used for Django's built-in auth/session/admin apps.

## API Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| POST | `/api/ask` | Send a prompt, get a response |
| GET | `/api/listener/toggle` | Check if background listener is running |
| POST | `/api/listener/toggle` | Start (`{"enable": true}`) or stop (`{"enable": false}`) the listener |

CORS is open (`CORS_ALLOW_ALL_ORIGINS = True`) and all API views are `@csrf_exempt`.
