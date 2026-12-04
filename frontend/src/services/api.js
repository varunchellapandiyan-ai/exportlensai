const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function request(path, options = {}) {
  const url = `${BASE}${path}`;
  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkErr) {
    const err = new Error('Cannot reach the server. Make sure the backend is running on port 3001.');
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  const json = await res.json();

  if (!res.ok || !json.success) {
    const message = json?.error?.message ?? `Request failed (${res.status})`;
    const err = new Error(message);
    err.code = json?.error?.code ?? 'REQUEST_ERROR';
    throw err;
  }

  return json;
}

export const api = {
  health: () => request('/api/health').then((r) => r.data),
  countries: () => request('/api/static/countries').then((r) => r.data),
  categories: () => request('/api/static/categories').then((r) => r.data),

  analyzeProduct: (body) =>
    request('/api/product/analyze', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.data),

  analyzeMarket: (body) =>
    request('/api/market/analyze', { method: 'POST', body: JSON.stringify(body) }),

  generateChecklist: (body) =>
    request('/api/checklist/generate', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.data),

  generateOutreach: (body) =>
    request('/api/outreach/generate', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.data),
};
