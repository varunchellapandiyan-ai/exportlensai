# ExportLens AI

> AI-powered export readiness assistant for Indian artisans, small manufacturers, and first-time exporters.

Built for the **Kiroween 2026 Hackathon**.

---

## Features

| Feature | Description |
|---|---|
| 📦 Product Intelligence | Generate professional international product descriptions with HS code hints |
| 🌍 Global Market Assistant | AI market research brief for a chosen destination country |
| ✅ Export Readiness Checklist | Step-by-step checklist with official government resource links |
| ✉️ Buyer Outreach Generator | Personalised cold-outreach email drafts for international buyers |

---

## Architecture

```
frontend/   React SPA (Vite + Tailwind CSS)   → port 5173
backend/    Node.js + Express REST API         → port 3001
```

The frontend never holds an API key. All AI calls are made from the backend. The Vite dev proxy routes `/api/*` requests from the browser to `http://localhost:3001` during development.

---

## Prerequisites

| Requirement | Minimum version |
|---|---|
| Node.js | 18.x |
| npm | 9.x |
| Git | any recent version |

No paid services are required for the base application to run. AI generation features additionally require an OpenAI-compatible API key.

---

## Local Setup

### 1 · Clone the repository

```bash
git clone <repo-url> exportlensai
cd exportlensai
```

### 2 · Configure the backend

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and set at minimum:

```
AI_API_KEY=sk-...        # Your OpenAI API key (or compatible provider key)
AI_MODEL=gpt-4o-mini     # Recommended default
```

Leave `AI_API_KEY` blank to run in **unconfigured mode** — the server starts and all static endpoints work, but AI generation returns a 503 until a key is added.

### 3 · Configure the frontend

```bash
cd ../frontend
cp .env.example .env
```

Leave `VITE_API_BASE_URL` blank for local development. The Vite proxy handles routing.

### 4 · Install dependencies

From the project root:

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

---

## Running the Application

Open **two terminal windows** (or tabs).

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

Expected output:
```
ExportLens AI backend listening on http://localhost:3001
AI configured: NO — set AI_API_KEY in .env
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v6.x.x  ready in Xms
  ➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173` in your browser.

---

## Verify the Backend is Healthy

```bash
curl http://localhost:3001/api/health
```

Expected response (before API key is set):
```json
{ "success": true, "data": { "status": "ok", "configured": false, "model": null } }
```

After setting `AI_API_KEY`:
```json
{ "success": true, "data": { "status": "ok", "configured": true, "model": "gpt-4o-mini" } }
```

---

## Running Tests

```bash
cd backend
npm test
```

---

## Environment Variable Reference

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3001` | Port the Express server listens on |
| `ALLOWED_ORIGINS` | No | `http://localhost:5173` | Comma-separated CORS allowed origins |
| `AI_PROVIDER` | No | `openai` | `openai` or `openai-compatible` |
| `AI_API_KEY` | Yes (for AI features) | — | Provider API key |
| `AI_BASE_URL` | No | — | Override base URL for compatible providers |
| `AI_MODEL` | No | `gpt-4o-mini` | Model name |
| `AI_MAX_TOKENS` | No | `1024` | Max tokens per AI response |
| `RATE_LIMIT_MAX` | No | `20` | Max AI requests per IP per 15 minutes |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `""` | Backend base URL (blank = Vite proxy in dev) |

---

## Project Structure

```
exportlensai/
├── .kiro/                    # Kiro IDE specs, steering, and hooks
│   ├── specs/exportlens/     # requirements.md, design.md, tasks.md
│   ├── steering/             # architecture.md, coding-standards.md
│   └── hooks/                # validate-on-save.json
├── backend/
│   ├── src/
│   │   ├── routes/           # health.js, static.js (+ feature routes in Stage 2)
│   │   ├── services/         # aiService.js, promptBuilder.js (Stage 1)
│   │   ├── data/             # staticData.js
│   │   ├── middleware/       # errorHandler.js, inputValidator.js, rateLimiter.js
│   │   └── app.js
│   ├── tests/                # Vitest test files
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/            # Home.jsx (+ feature pages in Stage 5)
│   │   ├── components/       # layout/, ui/, forms/ (Stage 4)
│   │   ├── services/         # api.js
│   │   ├── hooks/            # useGenerate.js (Stage 4)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css         # Tailwind + design tokens
│   ├── index.html
│   └── vite.config.js
└── README.md
```

---

## AI Provider Compatibility

The backend is designed to work with any OpenAI-compatible API:

| Provider | `AI_BASE_URL` | Notes |
|---|---|---|
| OpenAI | *(leave blank)* | Default |
| Groq | `https://api.groq.com/openai/v1` | Fast inference, free tier available |
| Together AI | `https://api.together.xyz/v1` | Wide model selection |
| Ollama (local) | `http://localhost:11434/v1` | Fully offline, no key needed |

For Ollama set `AI_API_KEY=ollama` (non-empty placeholder) and choose a local model for `AI_MODEL`.

---

## Hackathon

This project was built for the **Kiroween 2026 Hackathon** using Kiro IDE's spec-driven development workflow.

Specs: `.kiro/specs/exportlens/`  
Steering: `.kiro/steering/`  
Hooks: `.kiro/hooks/`
