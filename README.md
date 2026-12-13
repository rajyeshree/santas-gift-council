# Santa's Workshop — The Gift Council

> **"Three Elves. Three Opinions. One Perfect Gift."**

Built for the **AI Sprouts Winter Hackathon**, **Santa's Workshop — The Gift Council** is an interactive, AI-powered Christmas gift recommendation web application. Instead of giving users a flat list of links, the app invites them into Santa's workshop where three distinct AI elves debate gift candidates tailored to a recipient's interests and Indian Rupee (₹) budget before Santa makes an explainable final choice.

---

## Problem & Solution

**Problem:** Holiday gift shopping often feels overwhelming—generic "top 10 gifts" lists ignore the recipient's personality, miss budget constraints, and force buyers to guess between practical utility, emotional warmth, and surprise value.

**Solution:** Santa's Gift Council models gift selection as a multi-agent debate:
1. **Gift Candidate Engine** generates structured gift candidates tailored to the recipient's interests and INR budget.
2. **Three Distinct Elf Advisors** evaluate and debate the options from competing philosophies:
   - **Barnaby (The Practical Elf):** Durability, everyday usefulness, and rupee-for-rupee value.
   - **Rosie (The Sentimental Elf):** Emotional resonance, personal meaning, and shared memories.
   - **Jinx (The Chaotic Elf):** Originality, delight, and unexpected holiday plot twists.
3. **Santa's Decision Engine** weighs all three pitches across a transparent 5-criterion framework (Budget Fit, Personal Relevance, Practical Value, Emotional Significance, Originality) and explains why the winning gift beat the others.

---

## Key Features

- **Santa's Gift Finder (Screen 1):** Split-screen winter workshop interface with INR (`₹`) budget slider + numeric input, required interest validation, quick-start presets, and optional recipient context (name, age group, relationship, occasion, preferred category).
- **The Elves' Debate (Screen 2):** Live speaking indicators, typewriter dialogue reveals, character-specific cards, estimated prices, and council banter referencing the other elves—plus **"Ask the Elves Again"** with optional direction notes.
- **Santa's Final Choice (Screen 3):** Golden verdict card with Santa's quote, interest & budget fit explanations, debate comparison, 5-point evaluation breakdown, and explicit price-estimate disclaimer.
- **Multi-Recipient Gift Dashboard (Screen 4):** Save gifts for multiple recipients, filter by recipient, search history, inspect full debate details in a modal, and delete entries—persisted across refreshes in SQLite.
- **Transparent Demo Workshop Mode:** When `GEMINI_API_KEY` is not configured, the backend activates an explicitly labelled **Demo Workshop Mode** (never masquerading simulated output as live Gemini AI).

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend:** Python, FastAPI, Pydantic v2, Uvicorn, SQLite (`backend/data/workshop.db`)
- **AI Integration:** Google Gemini API (`google-genai`) with structured JSON outputs (`response_schema`) and per-character system instructions

---

## Architecture Overview

```text
User Input (Interests + INR Budget + Optional Context)
        │
        ▼
POST /api/council/convene (FastAPI)
        │
        ├──► Stage 1: Gift Recommendation Engine (Gemini Structured JSON -> 4 Candidates)
        │
        ├──► Stage 2: Parallel 3-Elf Debate (asyncio.gather)
        │       ├── Practical Elf (Barnaby)  — value, durability, utility
        │       ├── Sentimental Elf (Rosie)  — emotion, meaning, memories
        │       └── Chaotic Elf (Jinx)       — surprise, novelty, delight
        │
        └──► Stage 3: Santa's Decision Engine
                └── Evaluates candidates + 3 elf arguments -> Winning Gift + Breakdown
```

---

## Installation & Local Setup

### Prerequisites
- Node.js 20+ and npm
- Python 3.11+ (with `uv` or `pip`)
- Optional for live AI: a Google Gemini API key (`GEMINI_API_KEY`)

### 1. Backend Setup

```powershell
cd backend
copy .env.example .env
# Edit .env and add your GEMINI_API_KEY (leave blank to test explicitly labelled Demo Mode)
uv venv .venv
.venv\Scripts\activate
uv pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://127.0.0.1:8000`.

---

## Environment Variables

Configure `backend/.env` (see `backend/.env.example`):

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (keep secret; never put in frontend) | *(empty -> Demo Mode)* |
| `GEMINI_MODEL` | Gemini model ID | `gemini-2.5-flash` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `DATABASE_PATH` | SQLite file path for saved gifts & history | `./data/workshop.db` |
| `AI_TIMEOUT_SECONDS` | Per-stage AI timeout in seconds | `35` |

Optional frontend environment variable (`frontend/.env.example`):
- `VITE_API_BASE_URL` — set in production when deploying frontend (e.g. Vercel) separately from backend (e.g. Render).

---

## Deployment Notes

- **Frontend (Vercel):** Root directory `frontend`, build command `npm run build`, output directory `dist`, set `VITE_API_BASE_URL` to your deployed FastAPI URL.
- **Backend (Render):** Root directory `backend`, build command `pip install -r requirements.txt`, start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, set `GEMINI_API_KEY` and `ALLOWED_ORIGINS`.

---

## Limitations & Responsible AI Notes

- **Estimated Prices Only:** All INR (`₹`) prices are AI-generated planning estimates and are not live retail or marketplace quotes.
- **Demo Mode Transparency:** Without a configured `GEMINI_API_KEY`, the server runs a deterministic Demo Workshop Engine and displays an explicit Demo Mode banner in the UI.
- **Privacy:** Built for fictional/gift-planning descriptions; users should avoid entering sensitive personal data.
- **Assets:** Character illustrations in `frontend/public/images/` were custom-generated for this hackathon project; UI icons are provided by `lucide-react`.
