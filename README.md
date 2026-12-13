# Santa's Gift Council

> Three elves debate. Santa decides. One magical gift reveal — powered by AI.

An interactive, AI-powered Christmas gift recommendation application built for the **AI Sprouts Winter Hackathon**.

Santa's Gift Council turns gift selection into a playful council meeting. Users enter a recipient's interests and budget, three AI elves evaluate gift ideas from different perspectives, and Santa makes the final selection.

## Live Project

- **Live application:** https://santas-gift-council-yprj.vercel.app
- **Backend API:** https://santas-gift-council-1.onrender.com
- **API documentation:** https://santas-gift-council-1.onrender.com/docs

## How It Works

1. Enter the recipient's interests and spending budget.
2. Three elves evaluate gift ideas from their own perspectives.
3. Santa considers their recommendations and selects a final gift.
4. The experience ends with Santa's gift reveal.

## Meet the Council

| Elf | Personality | Perspective |
|---|---|---|
| Barnaby | Practical | Usefulness, quality, durability, and value |
| Rosie | Sentimental | Personal meaning, emotion, and memories |
| Jinx | Chaotic | Creativity, originality, and unexpected ideas |

Each elf brings a different perspective to the decision, making gift recommendations more engaging than a conventional list of products.

## Features

- Personalized gift recommendations based on recipient interests and budget.
- Three distinct AI elf personalities.
- Council debate with individual elf recommendations.
- Santa's final gift selection and reveal.
- Gift dashboard for managing saved recommendations.
- Persistent gift history using SQLite.
- Explicit Demo Workshop Mode when a Gemini API key is unavailable.
- Responsive, Christmas-themed user interface.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React

**Backend**
- Python
- FastAPI
- Pydantic
- SQLite

**AI**
- Google Gemini API
- Structured AI responses

**Deployment**
- Vercel — frontend
- Render — backend

## Architecture

```text
             User Input
                 |
                 v
         React Frontend
                 |
                 v
          FastAPI Backend
                 |
                 v
       Gift Recommendation Engine
                 |
                 v
          Three Elf Advisors
          /       |       \
     Barnaby    Rosie     Jinx
          \       |       /
                 |
                 v
        Santa's Decision Engine
                 |
                 v
          Final Gift Selection
                 |
                 v
             Gift Reveal
```

## Run Locally

### Prerequisites

- Node.js and npm
- Python 3.11 or newer
- A Google Gemini API key for live AI recommendations

### 1. Clone the repository

```bash
git clone https://github.com/rajyeshree/santas-gift-council.git
cd santas-gift-council
```

### 2. Set up the backend

```powershell
cd backend
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Add your Gemini API key to `backend/.env` if you want to use live AI recommendations.

Start the backend:

```powershell
uvicorn app.main:app --reload --port 8000
```

### 3. Set up the frontend

Open another terminal in the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in your terminal, usually:

http://localhost:5173

## Environment Variables

Configure the backend using `backend/.env.example`.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model identifier |
| `ALLOWED_ORIGINS` | Permitted frontend origins |
| `DATABASE_PATH` | SQLite database location |
| `AI_TIMEOUT_SECONDS` | AI request timeout |

For production, configure the frontend's `VITE_API_BASE_URL` to point to the deployed backend.

Never commit API keys or `.env` files.

## Deployment

The application uses separate frontend and backend deployments.

**Frontend — Vercel**
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL`

**Backend — Render**
- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Configure the required backend environment variables.

## Responsible AI and Limitations

- Gift prices are estimates, not verified live marketplace prices.
- Demo Workshop Mode uses simulated recommendations when live Gemini AI is not configured.
- Users should avoid entering sensitive personal information.

## Created For

**AI Sprouts Winter Hackathon**

Independently developed, from product concept and interface design to AI integration, implementation, testing, and deployment.

---

Made with curiosity, code, and Christmas spirit.