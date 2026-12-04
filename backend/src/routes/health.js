import { Router } from 'express';

const router = Router();

/**
 * GET /api/health
 *
 * Returns the operational status of the backend and whether the AI
 * provider is configured. The frontend uses this to show a configuration
 * notice when no API key is set.
 */
router.get('/health', (_req, res) => {
  const configured = Boolean(process.env.AI_API_KEY);

  res.json({
    success: true,
    data: {
      status: 'ok',
      configured,
      model: configured ? (process.env.AI_MODEL || 'gpt-4o-mini') : null,
    },
  });
});

export default router;
