"""Configuration for Memi Communication App backend."""

import os

# Server settings
HOST = "0.0.0.0"
PORT = 8000

# CORS - allowed origins
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost",
    "http://127.0.0.1",
    "*",
]

# Voice Monkey Configuration (Alexa TTS via API)
VOICE_MONKEY_TOKEN = os.getenv("VOICE_MONKEY_TOKEN", "")
VOICE_MONKEY_DEVICE = os.getenv("VOICE_MONKEY_DEVICE", "")
VOICE_MONKEY_API_URL = "https://api-v3.voicemonkey.io/announce"
VOICE_MONKEY_VOICE_ES = os.getenv("VOICE_MONKEY_VOICE_ES", "Mia")
VOICE_MONKEY_VOICE_EN = os.getenv("VOICE_MONKEY_VOICE_EN", "Joanna")

# Joke / Routine Trigger
VOICE_MONKEY_JOKE_TRIGGER_DEVICE = os.getenv("VOICE_MONKEY_JOKE_TRIGGER_DEVICE", "")

# App personalization
KID_NAME = os.getenv("KID_NAME", "Memi")
DEFAULT_RECIPIENT = os.getenv("DEFAULT_RECIPIENT", "mama")  # "mama" or "papa"

# Logging
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
