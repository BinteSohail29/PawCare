'use strict';
/** Public vet directory and proximity search. */
const express = require('express');
const { z } = require('zod');
const vets = require('../services/vets');
const analytics = require('../services/analytics');
const config = require('../config');
const { validate } = require('../middleware/validate');
const { asyncH, ok } = require('../utils/http');
const { ipHashOf } = require('../utils/privacy');

const router = express.Router();

const query = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radius_km: z.coerce.number().min(1).max(config.vets.maxRadiusKm).optional(),
  city: z.string().trim().max(80).optional(),
  type: z.enum(['clinic', 'hospital', 'mobile', 'livestock']).optional(),
  open_24h: z.enum(['0', '1']).optional(),
  large_animals: z.enum(['0', '1']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
}).refine((v) => (v.lat === undefined) === (v.lng === undefined), {
  message: 'lat and lng must be supplied together',
  path: ['lat'],
});

/**
 * GET /api/vets
 * With lat/lng: nearest clinics inside the radius, sorted by true distance.
 * Without:      a filtered list, which backs the "search without location" path.
 *
 * Coordinates are used for the query only. They are never written to the
 * database — the analytics row records that a lookup happened, not where.
 */
router.get('/vets',
  validate({ query }),
  asyncH(async (req, res) => {
    const q = req.query;
    const result = await vets.search({
      lat: q.lat, lng: q.lng, radiusKm: q.radius_km,
      city: q.city, type: q.type,
      open24h: q.open_24h === '1',
      largeAnimals: q.large_animals === '1',
      limit: q.limit,
    });

    await analytics.record({
      type: 'vet_lookup',
      entity: 'vets',
      entityId: q.lat !== undefined ? 'geo' : (q.city || 'list'),
      visitorId: req.get('x-visitor-id'),
      ipHash: ipHashOf(req),
    });

    res.set('Cache-Control', 'no-store');
    return ok(res, result.items, {
      total: result.total,
      radius_km: result.radius_km,
      nearest_km: result.nearest_km ?? null,
      located: result.origin !== null,
    });
  })
);

router.get('/vets/:id',
  validate({ params: z.object({ id: z.coerce.number().int().positive() }) }),
  asyncH(async (req, res) => ok(res, await vets.byId(req.params.id)))
);

module.exports = router;
