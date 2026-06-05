[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) [![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/meetmind/pulls)

# MeetMind — AI Meeting Intelligence System

> Every meeting transcribed, summarized, and made searchable. Ask what you decided 6 months ago.

MeetMind automatically processes meeting audio to extract transcripts, action items, decisions, and deadlines — then makes your entire meeting history semantically searchable.

## Features

- **Record-Accuracy Transcription** — Parakeet-CTC-1.1B ASR
- **Speaker Identification** — Active Speaker Detection labels every utterance
- **Audio Enhancement** — Background Noise Removal + Studio Voice preprocessing
- **Action Item Extraction** — Nemotron-Nano extracts tasks, owners, deadlines
- **PII Protection** — GLiNER strips personal information before storage
- **Semantic Search** — Ask "what did we decide about X?" across all meetings
- **Multilingual** — RIVA translation for international teams
- **Audio Summaries** — Magpie TTS sends post-meeting briefs to your phone

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite for meeting storage
- **Audio**: Web Audio API for browser recording
- **AI**: 10 NVIDIA NIM endpoints

## Quick Start

```bash
git clone https://github.com/HayreBuilds/meetmind.git
cd meetmind
cp .env.example .env

cd backend && npm install
cd ../frontend && npm install

cd backend && npm run dev
cd ../frontend && npm run dev
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/meetings/upload` | Upload meeting audio file |
| POST | `/api/meetings/transcribe` | Transcribe and process meeting |
| GET | `/api/meetings` | List all meetings |
| GET | `/api/meetings/:id` | Get meeting details |
| POST | `/api/search` | Semantic search across meetings |
| GET | `/api/meetings/:id/summary` | Get meeting summary |
| GET | `/api/meetings/:id/actions` | Get action items |

## NVIDIA Endpoints Used

- `parakeet-ctc-1.1b-asr` — Primary transcription
- `Background Noise Removal` — Audio preprocessing
- `Studio Voice` — Microphone quality enhancement
- `Active Speaker Detection` — Speaker labeling
- `nemotron-3-nano-30b-a3b` — Action item + decision extraction
- `gliner-pii` — PII scrubbing
- `nv-embedqa-e5-v5` — Meeting transcript embeddings
- `llama-3.1-nemotron-nano-8b-v1` — Meeting Q&A
- `riva-translate-4b-instruct` — Multilingual summaries
- `magpie-tts-zeroshot` — Audio brief generation

## License

MIT
