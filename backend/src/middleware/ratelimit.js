'use strict';
/**
 * Rate limiters, keyed by hashed IP so the limiter store holds no raw
 * addresses either.
 */
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { ipHashOf } = require('../utils/privacy');

const make = ({ windowMin, max, message, skipSuccess = false }) =>
  rateLimit({
    windowMs: windowMin * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => ipHashOf(req) || 'unknown',
    skipSuccessfulRequests: skipSuccess,
    handler: (req, res) => {
      const retry = Math.ceil((req.rateLimit?.resetTime - Date.now()) / 1000) || 60;
      res.set('Retry-After', String(retry));
      res.status(429).json({
        ok: false,
        error: { code: 'rate_limited', message, retry_after_seconds: retry },
      });
    },
  });

const L = config.limits;

module.exports = {
  general: make({
    windowMin: L.generalWindowMin, max: L.generalMax,
    message: 'Too many requests. Please slow down and try again shortly.',
  }),
  contact: make({
    windowMin: L.contactWindowMin, max: L.contactMax,
    message: 'You have sent several messages already. Please try again later.',
  }),
  auth: make({
    windowMin: L.authWindowMin, max: L.authMax, skipSuccess: true,
    message: 'Too many sign-in attempts. Please wait before trying again.',
  }),
  events: make({
    windowMin: L.eventsWindowMin, max: L.eventsMax,
    message: 'Too many events.',
  }),
};
