/**
 * Validation middleware factory.
 *
 * Usage in a route file:
 *   import { validate } from '../middleware/inputValidator.js';
 *   import Joi from 'joi';
 *
 *   const schema = Joi.object({ name: Joi.string().required() });
 *   router.post('/endpoint', validate(schema), handler);
 */
import Joi from 'joi';

export function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,  // collect all errors, not just the first
      stripUnknown: true, // remove any extra fields silently
    });

    if (error) {
      const message = error.details.map((d) => d.message).join('; ');
      const err = new Error(message);
      err.code = 'VALIDATION_ERROR';
      return next(err);
    }

    // Replace req.body with the validated (and stripped) value.
    req.body = value;
    next();
  };
}
