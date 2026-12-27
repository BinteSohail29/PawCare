'use strict';
/** First-party analytics intake. */
const express = require('express');
const { z } = require('zod');
const analytics = require('../services/analytics');
const limiters = require('../middleware/ratelimit');
const { validate } = require('../middleware/validate');
const { asyncH, ok } = require('../utils/http');
const { ipHashOf } = require('../utils/privacy');

const router = express.Router();

const body = z.object({
  type: z.enum([...analytics.ALLOWED]),
  path: z.string().max(255).optional(),
  ref: z.string().max(255).optional(),
  lang: z.enum(['en', 'ur']).optional(),
  entity: z.string().max(64).optional(),
  entity_id: z.string().max(128).optional(),
  visitor_id: z.string().max(64).optional(),
});

/** POST /api/events — never fails the caller; telemetry must not break a page. */
router.post('/events',
  limiters.events,
  validate({ body }),
  asyncH(async (req, res) => {
    const b = req.body;
    const result = await analytics.record({
      type: b.type, path: b.path, ref: b.ref, lang: b.lang,
      entity: b.entity, entityId: b.entity_id,
      visitorId: b.visitor_id || req.get('x-visitor-id'),
      ipHash: ipHashOf(req),
    });
    res.set('Cache-Control', 'no-store');
    return ok(res, result);
  })
);

module.exports = router;
