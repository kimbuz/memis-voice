"""Memi Communication App - Backend API.

FastAPI server that receives communication requests from the frontend
and sends text-to-speech announcements to Alexa via Voice Monkey.
"""

import logging
from datetime import datetime

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import (
    ALLOWED_ORIGINS,
    VOICE_MONKEY_TOKEN,
    VOICE_MONKEY_DEVICE,
    VOICE_MONKEY_API_URL,
    VOICE_MONKEY_VOICE_ES,
    VOICE_MONKEY_VOICE_EN,
    VOICE_MONKEY_JOKE_TRIGGER_DEVICE,
    KID_NAME,
    DEFAULT_RECIPIENT,
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("memi-app")

# Initialize FastAPI app
app = FastAPI(
    title="Memi Communication App",
    description="Backend API for Memi's communication tablet app",
    version="1.0.0",
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Models ---

class CommunicationRequest(BaseModel):
    """A communication request from Memi."""
    category: str
    message: str
    lang: str = "es"


class CommunicationResponse(BaseModel):
    """Response after processing a communication request."""
    success: bool
    message: str
    alexa_sent: bool
    timestamp: str


# --- Alexa / Voice Monkey ---

async def send_to_alexa(message: str, lang: str = "es") -> bool:
    """
    Send a text-to-speech announcement to Alexa via Voice Monkey API.
    Uses Mia voice for Spanish, Joanna for English.
    Returns True if successful, False otherwise.
    """
    if not VOICE_MONKEY_TOKEN or not VOICE_MONKEY_DEVICE:
        logger.warning(
            "⚠️  Voice Monkey not configured. Set VOICE_MONKEY_TOKEN and "
            "VOICE_MONKEY_DEVICE in .env"
        )
        return False

    voice = VOICE_MONKEY_VOICE_ES if lang == "es" else VOICE_MONKEY_VOICE_EN

    payload = {
        "token": VOICE_MONKEY_TOKEN,
        "device": VOICE_MONKEY_DEVICE,
        "speech": message,
    }

    if voice:
        payload["voice"] = voice

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(VOICE_MONKEY_API_URL, json=payload)

        if response.status_code == 200:
            logger.info(f"🔊 Alexa announcement sent: '{message}'")
            return True
        else:
            logger.error(
                f"❌ Voice Monkey error {response.status_code}: {response.text}"
            )
            return False

    except Exception as e:
        logger.error(f"❌ Failed to reach Voice Monkey: {e}")
        return False


# --- Joke System ---

import json
import random
from pathlib import Path

_jokes_file = Path(__file__).parent / "jokes.json"
with open(_jokes_file, "r", encoding="utf-8") as f:
    _jokes_data = json.load(f)

JOKES_ES = _jokes_data["es"]
JOKES_EN = _jokes_data["en"]


async def trigger_joke_routine() -> bool:
    """Trigger an Alexa Routine that tells a joke."""
    if not VOICE_MONKEY_TOKEN or not VOICE_MONKEY_JOKE_TRIGGER_DEVICE:
        return False

    payload = {
        "token": VOICE_MONKEY_TOKEN,
        "device": VOICE_MONKEY_JOKE_TRIGGER_DEVICE,
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                "https://api-v3.voicemonkey.io/trigger", json=payload
            )
        if response.status_code == 200:
            logger.info("🤡 Joke routine triggered!")
            return True
        else:
            logger.error(f"❌ Joke trigger error: {response.status_code}")
            return False
    except Exception as e:
        logger.error(f"❌ Failed to trigger joke routine: {e}")
        return False


async def send_random_joke(lang: str = "es") -> bool:
    """Send a random joke via TTS if no routine trigger is configured."""
    jokes = JOKES_ES if lang == "es" else JOKES_EN
    joke = random.choice(jokes)
    return await send_to_alexa(joke, lang)


# --- Endpoints ---

@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "service": "memi-app-backend",
        "alexa_configured": bool(VOICE_MONKEY_TOKEN and VOICE_MONKEY_DEVICE),
        "timestamp": datetime.now().isoformat(),
    }


@app.get("/api/config")
async def get_config():
    """Public config for the frontend (no secrets)."""
    return {
        "kidName": KID_NAME,
        "defaultRecipient": DEFAULT_RECIPIENT,
    }


@app.post("/api/request", response_model=CommunicationResponse)
async def handle_request(request: CommunicationRequest):
    """
    Handle a communication request from Memi.

    1. Logs the request
    2. Sends the message as a TTS announcement to Alexa via Voice Monkey
    3. For jokes: triggers a routine or sends a random joke
    4. Returns success/failure status
    """
    timestamp = datetime.now().isoformat()

    logger.info(
        f"📬 Memi request! Category: '{request.category}', "
        f"Message: '{request.message}'"
    )

    # Special handling for jokes
    if request.category == "joke":
        if request.message == "joke-alexa":
            # Trigger Alexa routine to tell a joke
            alexa_sent = await trigger_joke_routine()
        else:
            # Send a random joke from our list via TTS
            alexa_sent = await send_random_joke(request.lang)
            logger.info("🤡 Sent random local joke via TTS")

        return CommunicationResponse(
            success=True,
            message="Joke sent!",
            alexa_sent=alexa_sent,
            timestamp=timestamp,
        )

    # Skip sending if message is empty or just a category name
    if not request.message or request.message in ("chiste", "joke"):
        logger.warning(f"⚠️ Empty or generic message, skipping TTS")
        return CommunicationResponse(
            success=True,
            message="Received but no TTS sent.",
            alexa_sent=False,
            timestamp=timestamp,
        )

    # Normal flow: send message via TTS
    alexa_sent = await send_to_alexa(request.message, request.lang)

    return CommunicationResponse(
        success=True,
        message=f"Got it! Memi's request for '{request.category}' has been received.",
        alexa_sent=alexa_sent,
        timestamp=timestamp,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
