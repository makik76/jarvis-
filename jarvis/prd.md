Product Requirements Document
J.A.R.V.I.S — PC Voice Assistant
An intelligent, offline-capable voice assistant for Windows, inspired by the Iron Man AI — built with Python & Java.
Version: 1.0 Draft
Owner: Makki
Date: April 2026
Status: Planning
Overview & Problem Statement
Windows users lack a fully customizable, locally-running voice assistant that can control their PC, answer queries, open apps, and execute code without relying entirely on cloud services. JARVIS solves this by providing a smart, voice-activated assistant that runs primarily on the local machine with optional cloud enhancements.

Goals
Respond to voice commands in real-time with <1.5s latency · Work offline for core features · Control PC system functions · Be extensible with plugins/modules · Support Urdu and English commands

Functional Requirements
FR-01
Wake Word Detection
Always-listening mode. Activates on saying "Hey JARVIS". Uses Porcupine or Vosk locally.

FR-02
Speech-to-Text (STT)
Convert voice to text using Vosk (offline) or Whisper (OpenAI). Supports English and Urdu input.

FR-03
Text-to-Speech (TTS)
JARVIS speaks responses using pyttsx3 offline or ElevenLabs for natural voice output.

FR-04
PC System Control
Open/close apps, adjust volume, take screenshots, lock/shutdown PC, manage files via voice.

FR-05
Web & Search
Search Google/YouTube, open URLs, read webpage summaries, fetch weather and news.

FR-06
AI Brain (NLP)
Understand commands using intent recognition. Integrate Claude API or local LLM (Ollama) for smart replies.

FR-07
Alarm & Reminders
Set alarms, reminders, and timers. Read back scheduled tasks on demand.

FR-08
Code Execution
Run Python/Java scripts by voice command. Show output in terminal or GUI panel.

FR-09
Clipboard & Notes
Dictate text, copy to clipboard, save notes to file, read notes back on request.

FR-10
GUI Dashboard (Optional)
A minimal HUD (PyQt6 or JavaFX) showing status, last command, and quick settings toggle.

FR-11
Plugin System
Each feature is a separate module/plugin. New skills can be added without touching core code.

FR-12
Conversation Memory
JARVIS remembers context within a session — "play that again", "remind me at 5" works naturally.

Tech Stack
Python (Core Engine)
SpeechRecognition, Vosk, Whisper, pyttsx3, pyautogui, subprocess, schedule, requests, Claude API, Ollama

Java (Optional Module)
JavaFX GUI overlay, Spring Boot for REST API bridge, Java-based plugin runner, cross-platform JVM tasks

AI / ML
Anthropic Claude API for smart responses · Whisper for STT · Porcupine wake word · Ollama for local LLM

Storage & Config
SQLite for reminders/notes · JSON for settings · YAML for plugin config · .env for API keys

Non-Functional Requirements
Performance: Wake word + STT + response must complete in under 2 seconds on a mid-range PC (i5/Ryzen 5, 8GB RAM).

Offline-first: Core features (STT, TTS, PC control, notes) must work without internet. Cloud features (AI brain, weather) are optional enhancements.

Security: API keys stored in .env, never hardcoded. Microphone access controlled by OS permissions only.

Extensibility: Adding a new command requires only creating a new plugin file — no modification to the core engine.

Compatibility: Must run on Windows 10/11 (primary). Linux support in Phase 3. Python 3.10+ required.

Development Phases & Roadmap
1
Foundation (Weeks 1–3)
Core voice loop · Offline STT + TTS · Basic PC commands
Set up Python project structure with plugin architecture
Integrate Vosk for offline STT and pyttsx3 for TTS
Implement wake word with Porcupine or custom keyword
Build commands: open app, close app, volume control, screenshot, lock PC
2
Intelligence (Weeks 4–6)
AI brain · Web search · Reminders · Notes
Integrate Claude API for natural conversation and smart replies
Add Google/YouTube search, weather fetch, news summary
Build reminder/alarm system with SQLite storage
Implement clipboard dictation and note-saving
3
Power Features (Weeks 7–9)
Code execution · Java integration · GUI dashboard
Voice-triggered Python/Java script runner
JavaFX or PyQt6 HUD overlay (always-on-top mini panel)
Java Spring Boot REST bridge for advanced modules
Conversation memory within sessions
4
Polish & Ship (Weeks 10–12)
Testing · Packaging · Documentation
Unit tests for all plugins (pytest)
Package as .exe using PyInstaller
Write README + plugin development guide
Optional: Urdu voice commands via ElevenLabs TTS
Risks & Mitigations
Risk	Impact	Mitigation
STT accuracy in noisy environments	High	Use a headset mic; add noise-cancellation preprocessing (noisereduce library)
Wake word false positives	Medium	Tune Porcupine sensitivity; add PTT (push-to-talk) fallback button
API key exposure	High	Store in .env file; add .env to .gitignore from day one
High RAM usage with local LLM	Medium	Use Claude API by default; Ollama only as optional offline mode
Java–Python IPC complexity	Low	Use simple REST API bridge via localhost; keep Java layer optional
Out of Scope (v1)
Mobile app · Multi-user support · Smart home / IoT integration · Real-time translation · Vision / camera input · Custom voice cloning

