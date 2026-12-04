import rateLimit from 'express-rate-limit';

const max = parseInt(process.env.RATE_LIMIT_MAX || '20', 10);

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT',
        message: `Too many requests. You may make up to ${max} requests every 15 minutes.`,
      },
    });
  },
});
