'use strict';
/** Small helpers shared by every route. */

/** An error with an HTTP status attached, thrown from services and routes. */
class ApiError extends Error {
  constructor(status, message, code = undefined, details = undefined) {
    super(message);
    this.status = status;
    this.code = code || (status === 404 ? 'not_found' : 'error');
    this.details = details;
  }
  static badRequest(m, d)   { return new ApiError(400, m, 'bad_request', d); }
  static unauthorized(m)    { return new ApiError(401, m || 'Authentication required', 'unauthorized'); }
  static forbidden(m)       { return new ApiError(403, m || 'Not permitted', 'forbidden'); }
  static notFound(m)        { return new ApiError(404, m || 'Not found', 'not_found'); }
  static conflict(m, d)     { return new ApiError(409, m, 'conflict', d); }
  static tooMany(m)         { return new ApiError(429, m || 'Too many requests', 'rate_limited'); }
}

/** Wrap an async handler so a rejected promise reaches the error middleware. */
const asyncH = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Consistent success envelope. */
function ok(res, data, meta) {
  const body = { ok: true, data };
  if (meta) body.meta = meta;
  return res.json(body);
}

/** Clamp and normalise ?page / ?limit. */
function pagination(query, maxLimit) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || 24));
  return { page, limit, offset: (page - 1) * limit };
}

/** Split a group_concat('|') column back into an array. */
const splitList = (s) => (s ? String(s).split('|').filter(Boolean) : []);

module.exports = { ApiError, asyncH, ok, pagination, splitList };
