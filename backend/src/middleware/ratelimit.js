'use strict';
/**
 * Rate limiters, keyed by hashed IP so the limiter store holds no raw
 * addresses either.
 */
const rateLimit = require('express-rate-limit');
const config = require('../config');
const { ipHashOf } = require('../utils/privacy');
const { get, run } = require('../db');

/** express-rate-limit store shared by every instance through the database. */
class DbStore {
  constructor(prefix) { this.prefix = prefix + ':'; }
  init(options) { this.windowMs = options.windowMs; }
  async increment(key) {
    const row = await get(
      `INSERT INTO rate_limits AS r (key, hits, reset_at)
       VALUES (@key, 1, now() + @ms * interval '1 millisecond')
       ON CONFLICT (key) DO UPDATE SET
         hits     = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.hits + 1 END,
         reset_at = CASE WHEN r.reset_at <= now() THEN excluded.reset_at ELSE r.reset_at END
       RETURNING hits, reset_at`,
      { key: this.prefix + key, ms: this.windowMs }
    );
    // Now and then, clear out counters nobody will read again.
    if (Math.random() < 0.02) await run("DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day'");
    return { totalHits: row.hits, resetTime: new Date(row.reset_at) };
  }
  async decrement(key) {
    await run('UPDATE rate_limits SET hits = GREATEST(hits - 1, 0) WHERE key = ?', [this.prefix + key]);
  }
  async resetKey(key) { await run('DELETE FROM rate_limits WHERE key = ?', [this.prefix + key]); }
}

const make = ({ windowMin, max, message, skipSuccess = false, shared }) =>
  rateLimit({
    windowMs: windowMin * 60 * 1000,
    max,
    ...(shared ? { store: new DbStore(shared) } : {}),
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
    shared: 'contact',
    windowMin: L.contactWindowMin, max: L.contactMax,
    message: 'You have sent several messages already. Please try again later.',
  }),
  feedback: make({
    shared: 'feedback',
    windowMin: L.feedbackWindowMin, max: L.feedbackMax,
    message: 'Thank you, we already have your feedback. Please try again later.',
  }),
  auth: make({
    shared: 'auth',
    windowMin: L.authWindowMin, max: L.authMax, skipSuccess: true,
    message: 'Too many sign-in attempts. Please wait before trying again.',
  }),
  events: make({
    windowMin: L.eventsWindowMin, max: L.eventsMax,
    message: 'Too many events.',
  }),
};
