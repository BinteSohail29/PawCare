'use strict';
/** Public feedback box. */
const express = require('express');
const { z } = require('zod');
const feedback = require('../services/feedback');
const limiters = require('../middleware/ratelimit');
const { validate } = require('../middleware/validate');
const { asyncH, ok } = require('../utils/http');
const { ipHashOf } = require('../utils/privacy');

const router = express.Router();

const body = z.object({
  submission: z.string().regex(/^[\w-]{16,64}$/),
  helpful: z.boolean(),
  message: z.string().trim().max(1000).optional(),
  page: z.string().max(200).regex(/^\//).optional(),
  lang: z.enum(['en', 'ur']).default('en'),
  // Honeypot: a real user never sees or fills this.
  company: z.string().max(200).optional(),
});

router.post('/feedback', limiters.feedback, validate({ body }), asyncH(async (req, res) => {
  const b = req.body;
  if (!b.company) {
    await feedback.save({ ...b, visitorId: (req.get('x-visitor-id') || '').slice(0, 64), ipHash: ipHashOf(req) });
  }
  res.set('Cache-Control', 'no-store');
  return ok(res, { received: true });
}));

module.exports = router;
