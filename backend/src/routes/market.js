import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/inputValidator.js';
import { generateCompletion, parseJSONResponse } from '../services/aiService.js';
import { buildMarketPrompt } from '../services/promptBuilder.js';
import { COUNTRY_CODES, COUNTRIES } from '../data/staticData.js';

const router = Router();

const schema = Joi.object({
  productName: Joi.string().trim().min(2).max(100).required(),
  productCategory: Joi.string().trim().min(2).max(100).required(),
  targetCountry: Joi.string().trim().uppercase().length(2).required(),
});

router.post('/analyze', validate(schema), async (req, res, next) => {
  try {
    const { targetCountry } = req.body;

    if (!COUNTRY_CODES.has(targetCountry)) {
      const err = new Error(
        `Country code "${targetCountry}" is not in the supported list. Supported: ${[...COUNTRY_CODES].join(', ')}`
      );
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }

    const countryName = COUNTRIES.find((c) => c.code === targetCountry)?.name || targetCountry;
    const { systemPrompt, userPrompt } = buildMarketPrompt({
      ...req.body,
      targetCountry: countryName,
    });

    const raw = await generateCompletion(systemPrompt, userPrompt);
    const data = parseJSONResponse(raw);

    res.json({ success: true, data, meta: { countryCode: targetCountry, countryName } });
  } catch (err) {
    next(err);
  }
});

export default router;
