/**
 * AI Service — wraps any OpenAI-compatible chat completions API.
 *
 * Configuration via environment variables:
 *   AI_PROVIDER   — 'openai' | 'ollama' | 'openai-compatible'
 *   AI_API_KEY    — provider key (use 'ollama' for local Ollama)
 *   AI_BASE_URL   — override base URL
 *   AI_MODEL      — model name
 *   AI_MAX_TOKENS — max tokens per response
 */

const DEFAULT_BASE_URL = 'https://api.openai.com/v1';
const DEFAULT_MODEL = 'gpt-4o-mini';
const DEFAULT_MAX_TOKENS = 2048;
const TIMEOUT_MS = 60_000;

function getConfig() {
  const apiKey = process.env.AI_API_KEY || '';
  const baseUrl = (process.env.AI_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
  const model = process.env.AI_MODEL || DEFAULT_MODEL;
  const maxTokens = parseInt(process.env.AI_MAX_TOKENS || String(DEFAULT_MAX_TOKENS), 10);
  return { apiKey, baseUrl, model, maxTokens };
}

export function isAIConfigured() {
  return Boolean(process.env.AI_API_KEY);
}

/**
 * generateCompletion
 *
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @param {object} [opts]
 * @param {number} [opts.maxTokens]
 * @returns {Promise<string>} Raw text response from the model
 */
export async function generateCompletion(systemPrompt, userPrompt, opts = {}) {
  if (!isAIConfigured()) {
    const err = new Error(
      'AI provider is not configured. Set AI_API_KEY in backend/.env to enable AI features.'
    );
    err.code = 'CONFIG_ERROR';
    throw err;
  }

  const { apiKey, baseUrl, model, maxTokens: defaultMax } = getConfig();
  const maxTokens = opts.maxTokens || defaultMax;

  const url = `${baseUrl}/chat/completions`;

  const body = JSON.stringify({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: maxTokens,
    temperature: 0.7,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body,
      signal: controller.signal,
    });
  } catch (fetchErr) {
    clearTimeout(timer);
    if (fetchErr.name === 'AbortError') {
      const err = new Error('AI provider request timed out after 60 seconds.');
      err.code = 'AI_ERROR';
      throw err;
    }
    const err = new Error(`Could not reach AI provider at ${baseUrl}: ${fetchErr.message}`);
    err.code = 'AI_ERROR';
    throw err;
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const json = await response.json();
      detail = json?.error?.message || detail;
    } catch {
      // ignore JSON parse failure
    }
    const err = new Error(`AI provider returned an error: ${detail}`);
    err.code = 'AI_ERROR';
    throw err;
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;

  if (typeof content !== 'string' || content.trim() === '') {
    const err = new Error('AI provider returned an empty or malformed response.');
    err.code = 'AI_ERROR';
    throw err;
  }

  return content.trim();
}

/**
 * parseJSONResponse
 *
 * Extracts a JSON object from the model's raw text. Models sometimes wrap
 * JSON in markdown code fences — this handles that case.
 *
 * @param {string} raw
 * @returns {object}
 */
export function parseJSONResponse(raw) {
  let cleaned = raw.trim();

  // Strip Qwen3 / DeepSeek-style <think>...</think> reasoning blocks
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  // If there is still non-JSON preamble before the first { or [, strip it
  const firstBrace = cleaned.search(/[{[]/);
  if (firstBrace > 0) cleaned = cleaned.slice(firstBrace);

  // Similarly strip anything after the last } or ]
  const lastBrace = Math.max(cleaned.lastIndexOf('}'), cleaned.lastIndexOf(']'));
  if (lastBrace !== -1 && lastBrace < cleaned.length - 1) {
    cleaned = cleaned.slice(0, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    const err = new Error(
      'AI returned a response that could not be parsed as JSON. Please try again.'
    );
    err.code = 'AI_ERROR';
    throw err;
  }
}
