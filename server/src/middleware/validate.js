const AppError = require('../utils/AppError');

// validate(schema, 'body' | 'query') parses the request part with Zod.
// On success the parsed (and coerced) values replace the originals.
module.exports = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new AppError('Validation failed', 400, details));
  }
  if (source === 'query') {
    req.validatedQuery = result.data;
  } else {
    req[source] = result.data;
  }
  next();
};
