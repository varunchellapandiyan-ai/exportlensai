/**
 * Frontend API client.
 *
 * All requests go through the Vite dev proxy (/api → http://localhost:3001).
 * In production, VITE_API_BASE_URL should be set to the backend origin.
 *
 * Full endpoint implementations will be wired in Stage 5.
 */

const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function request(path, options = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    const message = json?.error?.message ?? `Request failed (${res.status})`;
    const err = new Error(message);
    err.code = json?.error?.code ?? 'REQUEST_ERROR';
    throw err;
  }

  return json.data;
}

export const api = {
  health: () => request('/api/health'),
  countries: () => request('/api/static/countries'),
  categories: () => request('/api/static/categories'),

  // Generation endpoints — implemented in Stage 5
  describeProduct: (body) =>
    request('/api/product/describe', { method: 'POST', body: JSON.stringify(body) }),

  marketBrief: (body) =>
    request('/api/market/brief', { method: 'POST', body: JSON.stringify(body) }),

  generateChecklist: (body) =>
    request('/api/checklist/generate', { method: 'POST', body: JSON.stringify(body) }),

  generateEmail: (body) =>
    request('/api/outreach/email', { method: 'POST', body: JSON.stringify(body) }),
};
