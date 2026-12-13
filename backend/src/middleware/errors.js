'use strict';
const { ApiError } = require('../utils/http');
const logger = require('../logger');
const config = require('../config');

/** 404 for any unmatched /api route. */
function notFound(req, res, next) {
  next(ApiError.notFound(`No route for ${req.method} ${req.originalUrl}`));
}

/** Terminal error handler. Never leaks a stack trace to the client. */
function errorHandler(err, req, res, _next) {
  const status = err.status || err.statusCode || 500;

  // Body parser and CORS errors arrive here without our shape.
  const code = err.code || (status === 500 ? 'internal_error' : 'error');
  const message =
    status === 500 && config.isProd
      ? 'Something went wrong on our side.'
      : err.message || 'Request failed';

  if (status >= 500) {
    logger.error('request failed', {
      method: req.method, path: req.originalUrl, status,
      err: err.message, stack: err.stack?.split('\n').slice(0, 4).join(' | '),
    });
  }

  const body = { ok: false, error: { code, message } };
  if (err.details) body.error.details = err.details;
  if (!config.isProd && status >= 500) body.error.stack = err.stack;

  res.status(status).json(body);
}

module.exports = { notFound, errorHandler };
