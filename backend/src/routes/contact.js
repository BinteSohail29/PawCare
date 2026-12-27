'use strict';
/** Public contact form endpoint. */
const express = require('express');
const { z } = require('zod');
const contact = require('../services/contact');
const analytics = require('../services/analytics');
const limiters = require('../middleware/ratelimit');
const config = require('../config');
const { validate } = require('../middleware/validate');
const { asyncH, ok } = require('../utils/http');
const { ipHashOf, userAgentOf } = require('../utils/privacy');

const router = express.Router();

/**
 * Field limits mirror the maxlength attributes already on the page's inputs
 * (name 80, email 120, message 1000) so the browser and the server agree.
 */
const body = z.object({
  name: z.string().trim().min(2, 'name is too short').max(80),
  email: z.string().trim().toLowerCase().email('enter a valid email address').max(120),
  message: z.string().trim()
    .min(config.contact.minMessageChars, `message must be at least ${config.contact.minMessageChars} characters`)
    .max(1000),
  lang: z.enum(['en', 'ur']).default('en'),
  // Honeypot: a real user never sees or fills this.
  company: z.string().max(200).optional(),
  // Set when the bridge replays a message queued offline.
  client_timestamp: z.coerce.number().int().optional(),
  visitor_id: z.string().trim().max(64).optional(),
});

/**
 * POST /api/contact
 * Rate limited per hashed IP, spam scored, and de-duplicated so the
 * offline queue in localStorage can be replayed safely.
 */
router.post('/contact',
  limiters.contact,
  validate({ body }),
  asyncH(async (req, res) => {
    const b = req.body;

    const result = await contact.submit({
      name: b.name,
      email: b.email,
      message: b.message,
      lang: b.lang,
      honeypot: b.company,
      visitorId: b.visitor_id || req.get('x-visitor-id'),
      ipHash: ipHashOf(req),
      userAgent: userAgentOf(req),
      clientTimestamp: b.client_timestamp,
    });

    if (!result.duplicate && result.status !== 'spam') {
      await analytics.record({
        type: 'contact_submit', lang: b.lang,
        visitorId: b.visitor_id || req.get('x-visitor-id'),
        ipHash: ipHashOf(req),
      });
    }

    res.set('Cache-Control', 'no-store');
    return ok(res, {
      reference: result.public_id,
      duplicate: result.duplicate,
      // The front end shows a thank-you on success; spam-scored messages are
      // stored for review and still reported as received, so a false positive
      // never tells a real person their message was rejected.
      received: true,
      message: {
        en: result.duplicate
          ? 'We already have this message — no need to send it again.'
          : 'Thank you! Your message was received.',
        ur: result.duplicate
          ? 'یہ پیغام ہمیں پہلے ہی موصول ہو چکا ہے۔'
          : 'شکریہ! آپ کا پیغام موصول ہو گیا ہے۔',
      },
    });
  })
);

module.exports = router;
