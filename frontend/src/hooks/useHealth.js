import { useState, useEffect } from 'react';
import { api } from '../services/api.js';

export function useHealth() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.health()
      .then(setHealth)
      .catch(() => setHealth({ status: 'error', configured: false }))
      .finally(() => setChecking(false));
  }, []);

  return { health, checking };
}
