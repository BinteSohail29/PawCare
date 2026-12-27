'use strict';
/** Public, cacheable content endpoints. */
const express = require('express');
const { z } = require('zod');
const content = require('../services/content');
const analytics = require('../services/analytics');
const config = require('../config');
const { validate } = require('../middleware/validate');
const { asyncH, ok, ApiError } = require('../utils/http');
const { ipHashOf } = require('../utils/privacy');

const router = express.Router();

const slug = z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/, 'must be a lowercase slug');
const lang = z.enum(['en', 'ur']).optional();

/** Public content may be cached by a CDN; it changes only when seeded. */
const publicCache = (seconds) => (req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 4}`);
  next();
};

/* ---------------------------------------------------------------- bundle -- */
/**
 * GET /api/content
 * Everything the page needs in one request, with an ETag so repeat visits
 * cost a 304 rather than a full download.
 */
router.get('/content', publicCache(300), asyncH(async (req, res) => {
  const { payload, etag } = await content.bundle();
  res.set('ETag', etag);
  if (req.get('if-none-match') === etag) return res.status(304).end();
  return ok(res, payload);
}));

/** GET /api/content/version — cheap poll for "is my cached bundle stale?" */
router.get('/content/version', asyncH(async (_req, res) =>
  ok(res, {
    content_version: await content.contentVersion(),
    seeded_at: await content.meta('content_seeded_at'),
    source: await content.meta('content_source'),
  })
));

/* --------------------------------------------------------------- animals -- */

router.get('/animals', publicCache(300), asyncH(async (_req, res) =>
  ok(res, await content.listAnimals())
));

/* -------------------------------------------------------------- symptoms -- */

router.get('/symptoms',
  publicCache(300),
  validate({ query: z.object({ animal: slug.optional() }) }),
  asyncH(async (req, res) => ok(res, await content.listSymptoms({ animal: req.query.animal })))
);

/* -------------------------------------------------------------- diseases -- */

const diseaseQuery = z.object({
  q: z.string().trim().max(120).optional(),
  animal: slug.optional(),
  urgent: z.enum(['0', '1', 'true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(config.limits.maxPageSize).default(24),
  full: z.enum(['0', '1']).optional(),
  lang,
});

router.get('/diseases',
  publicCache(120),
  validate({ query: diseaseQuery }),
  asyncH(async (req, res) => {
    const { q, animal, urgent, page, limit, full } = req.query;

    const result = await content.searchDiseases({
      q,
      animal,
      urgent: urgent === undefined ? undefined : ['1', 'true'].includes(urgent),
      page,
      limit,
      includeBody: full === '1',
    });

    if (q) {
      await analytics.record({
        type: 'search', entity: 'disease', entityId: q.slice(0, 80),
        lang: req.query.lang, visitorId: req.get('x-visitor-id'), ipHash: ipHashOf(req),
      });
    }

    return ok(res, result.items, {
      total: result.total, page: result.page,
      limit: result.limit, pages: result.pages,
      filters: { q: q || null, animal: animal || null, urgent: urgent ?? null },
    });
  })
);

router.get('/diseases/:slug',
  validate({ params: z.object({ slug }) }),
  asyncH(async (req, res) => {
    const disease = await content.getDisease(req.params.slug);

    await content.bumpView(req.params.slug);
    await analytics.record({
      type: 'disease_view', entity: 'disease', entityId: req.params.slug,
      lang: req.query.lang, visitorId: req.get('x-visitor-id'), ipHash: ipHashOf(req),
    });

    return ok(res, disease);
  })
);

/* ------------------------------------------------------------ ui strings -- */

router.get('/ui-strings', publicCache(600), asyncH(async (_req, res) =>
  ok(res, await content.uiStrings())
));

module.exports = router;
