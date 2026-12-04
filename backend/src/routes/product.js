import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/inputValidator.js';
import { generateCompletion, parseJSONResponse } from '../services/aiService.js';
import { buildProductPrompt } from '../services/promptBuilder.js';

const router = Router();

const schema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
  materials: Joi.string().trim().min(2).max(300).required(),
  targetCustomer: Joi.string().trim().max(200).allow('', null).optional(),
  targetCountry: Joi.string().trim().min(2).max(100).required(),
});

router.post('/analyze', validate(schema), async (req, res, next) => {
  try {
    const { systemPrompt, userPrompt } = buildProductPrompt(req.body);
    const raw = await generateCompletion(systemPrompt, userPrompt);
    const data = parseJSONResponse(raw);

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
