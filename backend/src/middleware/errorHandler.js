/**
 * Centralised Express error handler.
 *
 * All errors thrown in route handlers and services should include a `code`
 * property drawn from the standard set:
 *   VALIDATION_ERROR | AI_ERROR | CONFIG_ERROR | RATE_LIMIT | NOT_FOUND
 *
 * Errors without a recognised code are treated as internal server errors.
 */

const HTTP_STATUS = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  RATE_LIMIT: 429,
  CONFIG_ERROR: 503,
  AI_ERROR: 502,
};

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const code = err.code || 'INTERNAL_ERROR';
  const status = HTTP_STATUS[code] || 500;
  const message = err.message || 'An unexpected error occurred.';

  if (status >= 500) {
    // Log server-side errors but never expose internal details to the client.
    console.error(`[${code}]`, err);
  }

  res.status(status).json({
    success: false,
    error: { code, message },
  });
}
