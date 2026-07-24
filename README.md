# La Voz de Memi 🦄

Communication app for kids who temporarily can't speak. Big colorful buttons let Memi tell her mom what she needs — and Alexa says it out loud.

Built with love for a 5-year-old who loves unicorns.

## Features

- 🎨 Unicorn-themed UI with rainbow animations
- 📱 Full-screen tablet app (installable as PWA)
- 🔊 Text-to-speech via Alexa (Voice Monkey API)
- 🤡 Joke button — random jokes or Alexa routine
- 🌐 Spanish/English toggle
- ✍️ Custom message input
- 📋 Submenus for Pain and Bathroom options
- ⚡ One-command Docker deployment

## Quick Start

### Prerequisites

- Docker & Docker Compose
- A Voice Monkey account (free) — [voicemonkey.io](https://voicemonkey.io)
- An Amazon Echo device

### 1. Clone and configure

```bash
git clone <your-repo-url>
cd MemiVoice
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your Voice Monkey credentials:

```env
VOICE_MONKEY_TOKEN=your-api-token
VOICE_MONKEY_DEVICE=your-speaker-device-id
VOICE_MONKEY_JOKE_TRIGGER_DEVICE=your-routine-trigger-id
VOICE_MONKEY_VOICE=Mia
```

### 2. Run

```bash
docker compose up --build -d
```

### 3. Open on tablet

Find your computer's local IP (`ipconfig` on Windows) and open:

```
http://<your-ip>:4000
```

Tap "Install" or "Add to Home Screen" for full-screen PWA mode.

## Architecture

```
┌─────────────┐       ┌───────────────┐       ┌──────────────┐
│   Tablet    │──────▶│  Nginx (:80)  │──────▶│   Frontend   │
│  Browser    │       │  port 4000    │       │  Express:3000│
└─────────────┘       │               │       └──────────────┘
                      │   /api/* ─────┼──────▶┌──────────────┐
                      └───────────────┘       │   Backend    │
                                              │ FastAPI:8000 │
                                              └──────┬───────┘
                                                     │
                                              ┌──────▼───────┐
                                              │ Voice Monkey │
                                              │     API      │
                                              └──────┬───────┘
                                                     │
                                              ┌──────▼───────┐
                                              │  Amazon Echo │
                                              │   Speaker    │
                                              └──────────────┘
```

## Buttons

| Button | Spanish | English |
|--------|---------|---------|
| 👍 Sí | SI! | YES! |
| 👎 No | NO! | NO! |
| 🤗 Abrazo | Mama!!! me das un abrazo! | Mommy!!! can you give me a hug! |
| ❤️ Te Amo | Mama!!! Te Amo! | Mommy!!! I Love You! |
| 💧 Jugo | Mama!!! tengo Sed, me traes Jugo! | Mommy!!! I'm thirsty, can you bring me juice! |
| 🍦 Helado | Mama!!! me traes Helado! | Mommy!!! can you bring me ice cream! |
| 🍽️ Comer | Mama!!! que hay para comer? | Mommy!!! what's there to eat? |
| 😢 Dolor | Submenu: cabeza, garganta, pansa, brazo, pierna, cola |
| 🚽 Baño | Submenu: hacer pis, hacer caca, bañarme |
| 📺 Tele | Mama!!! quiero ver la tele! | Mommy!!! I want to watch TV! |
| 🎮 Jugar | Mama!!! venis a jugar conmigo? | Mommy!!! will you come play with me? |
| 🎨 Pintar | Mama!!! quiero pintar! | Mommy!!! I want to paint! |
| 🤡 Chiste | Submenu: random joke (TTS) or Alexa routine |
| 😴 Cuento | Mama!!! tengo sueño, me contas un cuento? | Mommy!!! I'm sleepy, can you tell me a story? |
| 🆘 Ayuda | Mama!!! Mama!!! Mama!!! AYUDA! | Mommy!!! Mommy!!! Mommy!!! HELP! |

## Voice Monkey Setup

1. Install the **Voice Monkey** skill in your Alexa app
2. Sign in at [voicemonkey.io](https://voicemonkey.io)
3. Create a **Speaker** device and link it to your Echo
4. Create a **Routine Trigger** device for jokes
5. In the Alexa app, create a routine triggered by your Voice Monkey device with action "Tell me a joke"
6. Copy token + device IDs to `backend/.env`

## Development (without Docker)

### Backend

```bash
cd backend
pip install -r requirements.txt
# Set environment variables or create .env
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm start
```

Edit `frontend/public/app.js` and set `backendUrl: "http://localhost:8000"` for dev mode.

## Tech Stack

- **Frontend:** Node.js, Express, vanilla HTML/CSS/JS, PWA
- **Backend:** Python, FastAPI, httpx
- **Infrastructure:** Docker Compose, Nginx
- **Voice:** Voice Monkey API v3, Amazon Alexa

## License

MIT
