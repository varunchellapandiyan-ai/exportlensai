# ExportLens AI

> **From Local Products to Global Markets**

AI-powered export readiness assistant for Indian artisans, small manufacturers, and first-time exporters.

Built for the **Kiroween 2026 Hackathon**.

---

## Problem

Small Indian businesses — artisans, weavers, food producers, craft manufacturers — have market-ready products but struggle to:
- Describe their products professionally for international buyers
- Understand market opportunities in target countries
- Know what export preparation steps are required
- Write credible cold-outreach emails to foreign buyers

## Solution

ExportLens AI provides four AI-powered tools in one clean web application:

| Tool | What it does |
|---|---|
| 📦 Product Intelligence | Generates professional international product descriptions, highlights, keywords, and HS code hints |
| 🌍 Market Assistant | Produces exploratory market research briefs covering opportunities, segments, and challenges |
| ✅ Export Checklist | Generates step-by-step export preparation checklists with official government resource links |
| ✉️ Buyer Outreach | Writes personalized cold-outreach emails to international buyers |

---

## Architecture

```
Browser (React SPA, Vite + Tailwind)   port 5173
         ↕  HTTP/JSON (Vite proxy in dev)
Node.js / Express REST API              port 3001
         ↕  HTTPS
AI Provider (OpenAI-compatible)
```

The API key **never leaves the backend**. All AI calls are proxied through Express.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 7 |
| Backend | Node.js 18+, Express 5, Joi, express-rate-limit |
| AI | OpenAI-compatible chat completions (OpenAI, Ollama, Groq, Together AI) |
| Testing | Vitest + Supertest |

---

## Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- An AI provider (OpenAI key, local Ollama, or free Groq account)

---

## Installation

```bash
# 1. Clone
git clone <repo-url> exportlensai
cd exportlensai

# 2. Install backend dependencies
cd backend && npm install

# 3. Install frontend dependencies
cd ../frontend && npm install
```

---

## Configuration

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set your AI provider details
```

**Minimum required for AI features:**
```env
AI_API_KEY=your-api-key-here
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Leave VITE_API_BASE_URL blank for local development
```

---

## Running the Application

Open **two separate terminal windows**:

**Terminal 1 — Backend (port 3001)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (port 5173)**
```bash
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## AI Provider Options

| Provider | Cost | Setup |
|---|---|---|
| **OpenAI** | Paid | `AI_API_KEY=sk-...` |
| **Ollama** (local) | Free | Install Ollama, set `AI_BASE_URL=http://127.0.0.1:11434/v1`, `AI_API_KEY=ollama`, `AI_MODEL=qwen2.5` |
| **Groq** | Free tier | `AI_BASE_URL=https://api.groq.com/openai/v1`, `AI_API_KEY=gsk_...`, `AI_MODEL=llama-3.1-8b-instant` |
| **Together AI** | Paid/Free tier | `AI_BASE_URL=https://api.together.xyz/v1` |

The application runs in **unconfigured mode** without an API key — all static endpoints work, but AI generation returns a clear error message.

---

## API Endpoints

### Static & Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend status and AI configuration state |
| GET | `/api/static/countries` | Supported destination countries |
| GET | `/api/static/categories` | Supported product categories |

### AI Generation (POST, JSON body)

| Method | Endpoint | Required fields |
|---|---|---|
| POST | `/api/product/analyze` | `name`, `category`, `description`, `materials`, `targetCountry` |
| POST | `/api/market/analyze` | `productName`, `productCategory`, `targetCountry` (ISO-2 code) |
| POST | `/api/checklist/generate` | `productCategory`, `destinationCountry` (ISO-2 code) |
| POST | `/api/outreach/generate` | `productName`, `productDescription`, `targetCountry` (ISO-2 code) |

**Success response:**
```json
{ "success": true, "data": { ... } }
```

**Error response:**
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

---

## Testing

```bash
cd backend
npm test
```

Tests cover: health/static endpoints, all 4 feature routes, validation errors, unsupported countries, and mocked AI failures. No real AI calls are made during testing.

---

## Production Build

```bash
cd frontend
npm run build
# Output in frontend/dist/
```

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3001` | Backend port |
| `ALLOWED_ORIGINS` | No | `http://localhost:5173` | CORS origins (comma-separated) |
| `AI_PROVIDER` | No | `openai` | Provider type |
| `AI_API_KEY` | Yes* | — | API key (*for AI features) |
| `AI_BASE_URL` | No | OpenAI default | Override for compatible providers |
| `AI_MODEL` | No | `gpt-4o-mini` | Model name |
| `AI_MAX_TOKENS` | No | `2048` | Max tokens per response |
| `RATE_LIMIT_MAX` | No | `20` | Max AI requests per IP per 15 min |

---

## Project Structure

```
exportlensai/
├── .kiro/
│   ├── specs/exportlens/     # requirements.md, design.md, tasks.md
│   ├── steering/             # architecture.md, coding-standards.md
│   └── hooks/                # validate-on-save.json
├── backend/
│   ├── src/
│   │   ├── routes/           # health, static, product, market, checklist, outreach
│   │   ├── services/         # aiService.js, promptBuilder.js
│   │   ├── data/             # staticData.js (countries, categories, official links)
│   │   ├── middleware/       # errorHandler, inputValidator, rateLimiter
│   │   └── app.js
│   ├── tests/                # Vitest + Supertest tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/            # Home, ProductIntelligence, MarketAssistant, ExportChecklist, BuyerOutreach, Settings
│   │   ├── components/       # layout (Sidebar, Header, AppLayout), ui (Button, Card...), forms
│   │   ├── contexts/         # ThemeContext (dark/light mode)
│   │   ├── hooks/            # useGenerate, useHealth
│   │   ├── services/         # api.js
│   │   ├── App.jsx
│   │   └── index.css         # Tailwind + design tokens
│   └── vite.config.js        # React, Tailwind, dev proxy to :3001
└── README.md
```

---

## Limitations (v1)

- No user authentication or saved history
- No real-time tariff or trade data (all market research is AI-generated exploratory content)
- Supported destination countries: 11 (expandable in `staticData.js`)
- AI responses depend on the quality and availability of the configured provider
- No offline mode

## Future Improvements

- User accounts with saved product profiles and history
- Integration with India's DGFT, APEDA, and EXIM Bank APIs
- PDF export for checklists and product profiles
- Multi-language support (Hindi, regional languages)
- Real tariff lookup via WTO Tariff Analysis API

---

*Kiroween 2026 Hackathon — Built with Kiro IDE spec-driven development*
