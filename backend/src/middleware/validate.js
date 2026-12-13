'use strict';
/**
 * Zod-backed request validation. Parsed, coerced output replaces the raw
 * input, so handlers can trust types without re-checking.
 */
const { ApiError } = require('../utils/http');

const flatten = (zerr) =>
  zerr.issues.map((i) => ({
    field: i.path.join('.') || '(root)',
    message: i.message,
  }));

function validate(schemas) {
  return (req, _res, next) => {
    try {
      for (const part of ['body', 'query', 'params']) {
        if (!schemas[part]) continue;
        const result = schemas[part].safeParse(req[part]);
        if (!result.success) {
          return next(
            ApiError.badRequest(`Invalid request ${part}`, flatten(result.error))
          );
        }
        // req.query is a getter on Express 5; assign defensively.
        try { req[part] = result.data; }
        catch { Object.defineProperty(req, part, { value: result.data, writable: true }); }
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { validate };
