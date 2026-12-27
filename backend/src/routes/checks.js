'use strict';
/** Symptom checker. */
const express = require('express');
const { z } = require('zod');
const matcher = require('../services/matcher');
const analytics = require('../services/analytics');
const { validate } = require('../middleware/validate');
const { asyncH, ok } = require('../utils/http');

const router = express.Router();

const slug = z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/);

const body = z.object({
  animal: slug.optional(),
  // Accept slugs; a client sending display names should map them first via
  // /api/symptoms, which returns both.
  symptoms: z.array(slug).min(1, 'select at least one symptom').max(40),
  lang: z.enum(['en', 'ur']).default('en'),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

/**
 * POST /api/symptom-check
 * Ranked possible conditions for an animal and a set of observed signs.
 * Always returns the disclaimer; this is reference material, not a diagnosis.
 */
router.post('/symptom-check',
  validate({ body }),
  asyncH(async (req, res) => {
    const { animal, symptoms, lang, limit } = req.body;
    const result = await matcher.match(animal, symptoms, { limit });

    await analytics.recordSymptomCheck({
      animalSlug: animal, symptomSlugs: symptoms, result, lang,
      visitorId: req.get('x-visitor-id'),
    });

    // No caching: the result depends entirely on the posted body.
    res.set('Cache-Control', 'no-store');
    return ok(res, result);
  })
);

module.exports = router;
