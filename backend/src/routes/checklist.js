import { Router } from 'express';
import Joi from 'joi';
import { validate } from '../middleware/inputValidator.js';
import { generateCompletion, parseJSONResponse } from '../services/aiService.js';
import { buildChecklistPrompt } from '../services/promptBuilder.js';
import { COUNTRY_CODES, COUNTRIES, OFFICIAL_LINKS } from '../data/staticData.js';

const router = Router();

const schema = Joi.object({
  productCategory: Joi.string().trim().min(2).max(100).required(),
  destinationCountry: Joi.string().trim().uppercase().length(2).required(),
  businessType: Joi.string().trim().max(100).allow('', null).optional(),
});

/**
 * Inject official links from staticData into checklist items.
 * AI-generated URLs are never used.
 */
function injectOfficialLinks(groups) {
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      const link = item.officialLinkKey ? OFFICIAL_LINKS[item.officialLinkKey] : null;
      const { officialLinkKey, ...rest } = item;
      return { ...rest, officialLink: link || null };
    }),
  }));
}

router.post('/generate', validate(schema), async (req, res, next) => {
  try {
    const { destinationCountry } = req.body;

    if (!COUNTRY_CODES.has(destinationCountry)) {
      const err = new Error(
        `Country code "${destinationCountry}" is not in the supported list.`
      );
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }

    const countryName = COUNTRIES.find((c) => c.code === destinationCountry)?.name || destinationCountry;
    const { systemPrompt, userPrompt } = buildChecklistPrompt({
      ...req.body,
      destinationCountry: countryName,
    });

    const raw = await generateCompletion(systemPrompt, userPrompt);
    const parsed = parseJSONResponse(raw);

    if (!Array.isArray(parsed?.groups)) {
      const err = new Error('AI returned an unexpected checklist format. Please try again.');
      err.code = 'AI_ERROR';
      return next(err);
    }

    const groups = injectOfficialLinks(parsed.groups);

    res.json({
      success: true,
      data: { groups, countryName, productCategory: req.body.productCategory },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
