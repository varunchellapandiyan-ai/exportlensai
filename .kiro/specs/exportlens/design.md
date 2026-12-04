# ExportLens AI — Design Document

## Architecture Overview

ExportLens AI uses a **two-tier web architecture**: a React single-page application (frontend) communicates with an Express.js REST API (backend). The backend is the only tier that holds the AI provider API key and makes outbound AI calls.

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│                                                             │
│   React SPA (Vite)                                          │
│   ├── React Router (page routing)                           │
│   ├── Tailwind CSS (styling)                                │
│   └── Fetch API (HTTP calls to backend)                     │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP/JSON  (localhost:3001)
┌───────────────────────▼─────────────────────────────────────┐
│                     Node.js / Express                        │
│                                                             │
│   Routes                                                    │
│   ├── POST /api/product/describe                            │
│   ├── POST /api/market/brief                                │
│   ├── POST /api/checklist/generate                          │
│   └── POST /api/outreach/email                             │
│                                                             │
│   Services                                                  │
│   ├── aiService.js  (OpenAI-compatible completions)         │
│   ├── promptBuilder.js  (all prompt templates)              │
│   └── staticData.js  (countries, official links, HS hints)  │
│                                                             │
│   Middleware                                                │
│   ├── inputValidator.js  (joi schemas)                      │
│   ├── rateLimiter.js  (express-rate-limit)                  │
│   └── errorHandler.js  (centralised error responses)        │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTPS
            ┌───────────▼───────────┐
            │  AI Provider          │
            │  (OpenAI-compatible   │
            │   completions API)    │
            └───────────────────────┘
```

---

## Directory Structure

```
exportlensai/
├── .kiro/
│   ├── specs/exportlens/
│   │   ├── requirements.md
│   │   ├── design.md
│   │   └── tasks.md
│   ├── steering/
│   │   ├── architecture.md
│   │   └── coding-standards.md
│   └── hooks/
│       └── validate-on-save.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── product.js
│   │   │   ├── market.js
│   │   │   ├── checklist.js
│   │   │   └── outreach.js
│   │   ├── services/
│   │   │   ├── aiService.js
│   │   │   └── promptBuilder.js
│   │   ├── data/
│   │   │   └── staticData.js
│   │   ├── middleware/
│   │   │   ├── inputValidator.js
│   │   │   ├── rateLimiter.js
│   │   │   └── errorHandler.js
│   │   └── app.js
│   ├── tests/
│   │   ├── product.test.js
│   │   ├── market.test.js
│   │   ├── checklist.test.js
│   │   └── outreach.test.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── Footer.jsx
│   │   │   ├── ui/
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Badge.jsx
│   │   │   │   ├── Spinner.jsx
│   │   │   │   ├── Alert.jsx
│   │   │   │   └── CopyButton.jsx
│   │   │   └── forms/
│   │   │       ├── FormField.jsx
│   │   │       └── SelectField.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── ProductIntelligence.jsx
│   │   │   ├── MarketAssistant.jsx
│   │   │   ├── ExportChecklist.jsx
│   │   │   └── BuyerOutreach.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── hooks/
│   │   │   └── useGenerate.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## API Contract

All endpoints accept and return `application/json`. All AI generation endpoints share this response envelope:

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "generatedAt": "ISO-8601 timestamp",
    "disclaimer": "optional — present on market brief endpoint"
  }
}
```

Error response:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR | AI_ERROR | CONFIG_ERROR | RATE_LIMIT",
    "message": "Human-readable description"
  }
}
```

### POST /api/product/describe
**Request**
```json
{
  "name": "string, required",
  "description": "string, required, max 500 chars",
  "materials": "string, required",
  "category": "string, required"
}
```
**Response `data`**
```json
{
  "headline": "string",
  "body": "string",
  "keyMaterials": ["string"],
  "suggestedHsRange": "string",
  "hsDisclaimer": "string"
}
```

### POST /api/market/brief
**Request**
```json
{
  "country": "string, required (ISO-3166 code)",
  "productName": "string, optional",
  "productCategory": "string, optional"
}
```
**Response `data`**
```json
{
  "countryName": "string",
  "overview": "string",
  "demandSignals": ["string"],
  "tradeConsiderations": ["string"],
  "buyerSegments": ["string"]
}
```

### POST /api/checklist/generate
**Request**
```json
{
  "productCategory": "string, required",
  "destinationCountry": "string, required (ISO-3166 code)"
}
```
**Response `data`**
```json
{
  "items": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "effort": "Low | Medium | High",
      "officialLink": "string | null"
    }
  ]
}
```

### POST /api/outreach/email
**Request**
```json
{
  "companyName": "string, required",
  "productName": "string, required",
  "productCategory": "string, required",
  "destinationCountry": "string, required (ISO-3166 code)",
  "personalNote": "string, optional, max 300 chars"
}
```
**Response `data`**
```json
{
  "subject": "string",
  "body": "string"
}
```

---

## Frontend Page Structure

### Home (`/`)
Landing page. Headline, four feature cards, and a "Get Started" CTA.

### Product Intelligence (`/product`)
Two-column layout: input form on the left, generated output card on the right. Output appears after generation and includes a copy button.

### Market Assistant (`/market`)
Country selector at the top, optional product context fields, generate button. Output renders in a structured card with clearly labelled sections and a disclaimer banner.

### Export Checklist (`/checklist`)
Category and country inputs at the top. Generated checklist renders as an interactive list with checkboxes. Progress bar at the top. Items with official links show a small external-link badge.

### Buyer Outreach (`/outreach`)
Input form with company name, product, category, country, and optional personal note. Output renders as a formatted email preview with copy and download buttons.

---

## AI Integration Design

The backend `aiService.js` abstracts the AI provider behind a single function:

```js
async function generateCompletion(systemPrompt, userPrompt, options = {})
```

Configuration via environment variables:
- `AI_PROVIDER` — `openai` (default) or `openai-compatible`
- `AI_API_KEY` — provider API key
- `AI_BASE_URL` — override base URL for compatible providers
- `AI_MODEL` — model name (default: `gpt-4o-mini`)
- `AI_MAX_TOKENS` — cap per request (default: 1024)

If `AI_API_KEY` is absent, the service throws a `CONFIG_ERROR` that the error handler converts to a 503 response.

All prompts are defined in `promptBuilder.js` as named functions that accept structured inputs and return `{ systemPrompt, userPrompt }` objects. No prompt logic lives in route handlers.

---

## State Management

No global state library. Each page manages its own form state via React's `useState`. The `useGenerate` custom hook encapsulates the loading/error/result pattern shared across all four generation pages:

```js
const { generate, result, loading, error } = useGenerate(apiEndpoint);
```

Checklist completion state is stored in `localStorage` keyed by a hash of the checklist parameters, so state survives page refresh.

---

## Styling System

- **Tailwind CSS** for utility-first styling.
- **Design tokens** (colours, spacing, typography) are configured in `tailwind.config.js`.
- **Colour palette**: deep navy (`#0F172A`) primary, gold accent (`#F59E0B`), clean white surfaces, with India-inspired subtle textile texture used sparingly as a background detail on the landing page.
- **Typography**: Inter (system font stack fallback) — no external font CDN dependency.
- All components use the shared design token system; no inline `style` props.

---

## Testing Strategy

- **Backend unit tests** using Vitest. Each route handler is tested with mocked AI service responses.
- Tests cover: valid input → success path, missing required fields → 400 validation error, AI service error → 503 response, rate limit exceeded → 429 response.
- Frontend testing is out of scope for v1 (spec lists this as a future task).
