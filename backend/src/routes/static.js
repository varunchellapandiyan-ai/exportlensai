import { Router } from 'express';
import { COUNTRIES, CATEGORIES } from '../data/staticData.js';

const router = Router();

/**
 * GET /api/static/countries
 * Returns the list of supported destination countries for frontend dropdowns.
 */
router.get('/countries', (_req, res) => {
  res.json({ success: true, data: COUNTRIES });
});

/**
 * GET /api/static/categories
 * Returns the list of supported product categories for frontend dropdowns.
 */
router.get('/categories', (_req, res) => {
  res.json({ success: true, data: CATEGORIES });
});

export default router;
