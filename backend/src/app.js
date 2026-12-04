import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import healthRouter from './routes/health.js';
import staticRouter from './routes/static.js';
import productRouter from './routes/product.js';
import marketRouter from './routes/market.js';
import checklistRouter from './routes/checklist.js';
import outreachRouter from './routes/outreach.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ── Allowed origins ───────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} is not allowed`));
      }
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '32kb' }));

// ── Rate limiting (applied to all /api/ routes) ───────────────────────────────
app.use('/api/', rateLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api', healthRouter);
app.use('/api/static', staticRouter);
app.use('/api/product', productRouter);
app.use('/api/market', marketRouter);
app.use('/api/checklist', checklistRouter);
app.use('/api/outreach', outreachRouter);

// ── Catch-all for unmatched routes ────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found.' },
  });
});

// ── Centralised error handler ─────────────────────────────────────────────────
app.use(errorHandler);

// ── Start server (only when this file is run directly) ───────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    const aiConfigured = Boolean(process.env.AI_API_KEY);
    console.log(`ExportLens AI backend listening on http://localhost:${PORT}`);
    console.log(`AI configured: ${aiConfigured ? 'yes (' + (process.env.AI_MODEL || 'gpt-4o-mini') + ')' : 'NO — set AI_API_KEY in .env'}`);
  });
}

export default app;
