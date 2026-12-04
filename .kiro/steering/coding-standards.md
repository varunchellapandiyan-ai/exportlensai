---
inclusion: always
---

# ExportLens AI — Coding Standards

This document is always included in agent context. Apply these standards to all code in this project.

## General

- Write clear, self-documenting code. Add a comment only when the *why* is not obvious from the code itself.
- Prefer explicit over clever. Avoid one-liners that trade readability for brevity.
- Do not add code that is not required by the current task (no YAGNI violations).
- Keep files focused. If a file grows beyond ~200 lines, consider whether it has more than one responsibility.

## JavaScript / Node.js (Backend)

- Use ES Modules (`import`/`export`) throughout. The backend `package.json` must include `"type": "module"`.
- Use `async/await`; do not mix with `.then()` chains.
- Validate all external inputs at the route level using Joi schemas before any business logic runs.
- Never `console.log` sensitive data (API keys, full request bodies in production).
- Export one primary thing per file (a router, a service object, a data object). Named exports are fine for utilities.

## React / Frontend

- Use functional components and hooks only. No class components.
- Each page component lives in `src/pages/`. Reusable UI lives in `src/components/`.
- Keep components under 150 lines. Extract sub-components when a component grows beyond that.
- Do not fetch data directly in components. Use the `useGenerate` hook or `src/services/api.js`.
- Do not use inline `style` props. All styling uses Tailwind utility classes.
- Prefix custom hook files with `use` (e.g., `useGenerate.js`).

## Styling

- Use the Tailwind design token palette defined in `tailwind.config.js`. Do not introduce arbitrary colour values.
- Mobile-first: write base styles for small screens, then add `md:` and `lg:` variants.
- Use semantic HTML elements (`<main>`, `<nav>`, `<section>`, `<article>`, `<button>`, etc.).

## API Design

- All backend routes are under the `/api/` prefix.
- Use POST for all generation endpoints (input bodies can be large and sensitive).
- Use GET only for static data retrieval and health checks.
- Return the standard response envelope for all responses (see `design.md`).

## Testing

- Tests live in `backend/tests/`. File names match `<feature>.test.js`.
- Mock the AI service in all tests — tests must not make real AI calls.
- Each route needs at minimum: a success-path test, a validation-failure test, and an AI-error test.
- Run tests with `npm test` from the `backend/` directory.

## Git

- Commit messages follow the pattern: `type(scope): short description`
  - Types: `feat`, `fix`, `chore`, `docs`, `test`, `refactor`
  - Examples: `feat(checklist): add official link injection`, `fix(market): handle unsupported country`
- The `.kiro/` directory is committed to the repository. Do not add it to `.gitignore`.
- Never commit `.env` files. `backend/.env.example` is committed; `backend/.env` is not.
