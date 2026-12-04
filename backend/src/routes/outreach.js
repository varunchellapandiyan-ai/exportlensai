import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/inputValidator.js';
import { generateCompletion, parseJSONResponse } from '../services/aiService.js';
import { buildOutreachPrompt } from '../services/promptBuilder.js';
import { COUNTRY_CODES, COUNTRIES } from '../data/staticData.js';

const router = Router();

const schema = Joi.object({
  productName: Joi.string().trim().min(2).max(100).required(),
  productDescription: Joi.string().trim().min(10).max(600).required(),
  targetCountry: Joi.string().trim().uppercase().length(2).required(),
  buyerType: Joi.string().trim().max(100).allow('', null).optional(),
  preferredTone: Joi.string().trim().max(50).allow('', null).optional(),
});

router.post('/generate', validate(schema), async (req, res, next) => {
  try {
    const { targetCountry } = req.body;

    if (!COUNTRY_CODES.has(targetCountry)) {
      const err = new Error(`Country code "${targetCountry}" is not in the supported list.`);
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }

    const countryName = COUNTRIES.find((c) => c.code === targetCountry)?.name || targetCountry;
    const { systemPrompt, userPrompt } = buildOutreachPrompt({
      ...req.body,
      targetCountry: countryName,
    });

    const raw = await generateCompletion(systemPrompt, userPrompt);
    const data = parseJSONResponse(raw);

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
