# ExportLens AI — Implementation Tasks

Tasks are ordered by dependency. Complete each stage before moving to the next. Each stage produces something runnable or testable.

---

## Stage 0 · Project Scaffolding

- [ ] **T-00-01** Initialise Git repository at the project root. Add `.gitignore` covering `node_modules`, `.env`, `dist`, and `.DS_Store`.
- [ ] **T-00-02** Create `backend/` package with `package.json`, install Express, dotenv, cors, express-rate-limit, joi, and vitest.
- [ ] **T-00-03** Create `frontend/` package with Vite + React template, install Tailwind CSS, postcss, and autoprefixer.
- [ ] **T-00-04** Configure Tailwind with the design token palette defined in `design.md`.
- [ ] **T-00-05** Add `README.md` at root with project overview, prerequisites, local setup instructions, and environment variable reference.
- [ ] **T-00-06** Create `backend/.env.example` listing all required and optional environment variables with descriptions.

---

## Stage 1 · Backend Core

- [ ] **T-01-01** Implement `backend/src/app.js` — Express app with CORS, JSON body parser, and route mounting.
- [ ] **T-01-02** Implement `backend/src/middleware/errorHandler.js` — centralised error middleware returning the standard error envelope.
- [ ] **T-01-03** Implement `backend/src/middleware/inputValidator.js` — Joi-based validation factory used by all routes.
- [ ] **T-01-04** Implement `backend/src/middleware/rateLimiter.js` — rate limiter applied to all `/api/` routes.
- [ ] **T-01-05** Implement `backend/src/services/aiService.js` — `generateCompletion(systemPrompt, userPrompt, options)` function that calls the configured AI provider. Throws `CONFIG_ERROR` when no API key is set.
- [ ] **T-01-06** Implement `backend/src/services/promptBuilder.js` — four named prompt builder functions (one per feature), each returning `{ systemPrompt, userPrompt }`.
- [ ] **T-01-07** Implement `backend/src/data/staticData.js` — supported countries list (ISO-3166 code + display name), official resource links keyed by topic, and HS code category hints.

---

## Stage 2 · Backend Routes

- [ ] **T-02-01** Implement `POST /api/product/describe` route. Validate inputs, call prompt builder, call AI service, return structured response.
- [ ] **T-02-02** Implement `POST /api/market/brief` route. Validate country against the supported list in staticData. Attach disclaimer to response meta.
- [ ] **T-02-03** Implement `POST /api/checklist/generate` route. AI generates the step list; official links are injected server-side from staticData (never from AI output).
- [ ] **T-02-04** Implement `POST /api/outreach/email` route. Validate inputs, generate email with subject line and body.
- [ ] **T-02-05** Add a `GET /api/health` endpoint returning `{ status: "ok", configured: boolean }` where `configured` reflects whether an AI key is present.
- [ ] **T-02-06** Add `GET /api/static/countries` and `GET /api/static/categories` endpoints that return the supported lists from staticData for use by frontend dropdowns.

---

## Stage 3 · Backend Tests

- [ ] **T-03-01** Write Vitest tests for the Product route: success path, validation error (missing fields), AI service failure mock.
- [ ] **T-03-02** Write Vitest tests for the Market route: success path, unsupported country, AI service failure mock.
- [ ] **T-03-03** Write Vitest tests for the Checklist route: success path, official link injection correctness, validation error.
- [ ] **T-03-04** Write Vitest tests for the Outreach route: success path, validation error, AI service failure mock.
- [ ] **T-03-05** Confirm all tests pass with `npm test` in the `backend/` directory.

---

## Stage 4 · Frontend Shell

- [ ] **T-04-01** Implement `src/App.jsx` with React Router routes for all five pages (`/`, `/product`, `/market`, `/checklist`, `/outreach`).
- [ ] **T-04-02** Implement the `Header` component with app logo, nav links for all four features, and a mobile-responsive hamburger menu.
- [ ] **T-04-03** Implement the `Footer` component with project name, hackathon credit, and disclaimer text.
- [ ] **T-04-04** Implement shared UI primitives: `Button`, `Card`, `Badge`, `Spinner`, `Alert`, `CopyButton`.
- [ ] **T-04-05** Implement shared form primitives: `FormField` (label + input + inline error) and `SelectField` (label + select + inline error).
- [ ] **T-04-06** Implement `src/services/api.js` — thin fetch wrapper for all four backend endpoints. Reads `VITE_API_BASE_URL` from env.
- [ ] **T-04-07** Implement `src/hooks/useGenerate.js` — shared hook encapsulating loading/error/result state.

---

## Stage 5 · Frontend Pages

- [ ] **T-05-01** Implement `Home.jsx` — hero section with tagline, four feature cards (each linking to its page), and a "Get Started" CTA.
- [ ] **T-05-02** Implement `ProductIntelligence.jsx` — form + output layout. Output card shows headline, body, key materials, and HS code suggestion with disclaimer.
- [ ] **T-05-03** Implement `MarketAssistant.jsx` — country selector, optional product context, output card with structured sections and AI disclaimer banner.
- [ ] **T-05-04** Implement `ExportChecklist.jsx` — inputs, interactive checklist with checkboxes, progress bar, effort badges, and official resource links.
- [ ] **T-05-05** Implement `BuyerOutreach.jsx` — form, email preview card, copy button, download as `.txt`.
- [ ] **T-05-06** Wire frontend to backend: start both servers, verify all four generation features work end-to-end.

---

## Stage 6 · Polish & Finalisation

- [ ] **T-06-01** Add `ConfigNotice` component displayed when `GET /api/health` returns `configured: false`, disabling all generate buttons.
- [ ] **T-06-02** Implement checklist completion persistence in `localStorage` (keyed by category + country).
- [ ] **T-06-03** Add page-level loading and error states; ensure retry is possible without refreshing.
- [ ] **T-06-04** Accessibility pass: verify all inputs have labels, all interactive elements are keyboard-navigable, contrast ratios pass WCAG AA.
- [ ] **T-06-05** Responsive layout pass: test at 375px, 768px, and 1280px breakpoints. Fix any overflow or layout issues.
- [ ] **T-06-06** Final README review — confirm setup instructions are accurate end-to-end.
- [ ] **T-06-07** Verify `.kiro/` directory is tracked in Git and all spec, steering, and hook files are committed.

---

## Dependency Order

```
Stage 0  →  Stage 1  →  Stage 2  →  Stage 3
                              ↓
                         Stage 4  →  Stage 5  →  Stage 6
```

Stages 3 and 4 can begin in parallel once Stage 2 is complete.
