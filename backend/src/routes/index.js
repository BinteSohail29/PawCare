'use strict';
/** Mounts every API router under /api. */
const express = require('express');
const config = require('../config');
const { get } = require('../db');
const { ok, asyncH } = require('../utils/http');

const router = express.Router();

/* --------------------------------------------------------------- health -- */
/**
 * GET /api/health
 * Liveness plus a real database round-trip, so a load balancer learns about a
 * broken data layer rather than just a listening socket.
 */
router.get('/health', asyncH(async (_req, res) => {
  const started = process.hrtime.bigint();
  const dbRow = await get('SELECT COUNT(*) c FROM diseases');
  const dbMs = Number(process.hrtime.bigint() - started) / 1e6;

  return ok(res, {
    status: 'ok',
    env: config.env,
    uptime_seconds: Math.round(process.uptime()),
    database: {
      reachable: true,
      diseases: dbRow.c,
      query_ms: Number(dbMs.toFixed(2)),
      full_text_search: true,
    },
    timestamp: new Date().toISOString(),
  });
}));

/** GET /api/version — build and content identity. */
router.get('/version', asyncH(async (_req, res) => ok(res, {
  api: require('../../package.json').version,
  node: process.version,
  content_version: (await get('SELECT value FROM app_meta WHERE key = ?', ['content_version']) || {}).value || null,
})));

router.use(require('./content'));
router.use(require('./checks'));
router.use(require('./vets'));
router.use(require('./contact'));
router.use(require('./events'));
router.use(require('./feedback'));
router.use('/auth', require('./auth'));
router.use('/admin', require('./admin'));

module.exports = router;
