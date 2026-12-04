import { useState, useCallback } from 'react';

/**
 * Shared hook for AI generation actions.
 * Encapsulates loading / error / result state for every feature page.
 */
export function useGenerate(apiFn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const generate = useCallback(async (body) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiFn(body);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { generate, loading, error, result, reset };
}
