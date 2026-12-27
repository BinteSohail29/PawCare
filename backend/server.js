#!/usr/bin/env node
'use strict';
/**
 * PawCare API server.
 *
 * Serves the REST API under /api and, optionally, the front-end page itself
 * from ./public so the whole thing runs as one process in development.
 * The original HTML file is never written to by this server.
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const cookieParser = require('cookie-parser');

const config = require('./src/config');
const logger = require('./src/logger');
const security = require('./src/middleware/security');
const limiters = require('./src/middleware/ratelimit');
const { notFound, errorHandler } = require('./src/middleware/errors');
const { get, close: closeDb } = require('./src/db');

const app = express();

/* -------------------------------------------------------- base pipeline -- */

security.apply(app);
app.use(express.json({ limit: config.limits.jsonBodyBytes }));
app.use(express.urlencoded({ extended: false, limit: config.limits.jsonBodyBytes }));
app.use(cookieParser());

/* ------------------------------------------------------------------ api -- */

app.use('/api', limiters.general, require('./src/routes'));

/* ------------------------------------------------------------ front end -- */
/**
 * Static hosting is a convenience, not a requirement: point a CDN or nginx at
 * ./public in production and this still only answers /api.
 */
app.use(express.static(config.paths.public, {
  extensions: ['html'],
  etag: true,
  maxAge: config.isProd ? '1h' : 0,
  setHeaders(res, filePath) {
    // The page embeds its own content; never let a stale copy pin a user to
    // an old bundle for long.
    if (filePath.endsWith('.html')) res.set('Cache-Control', 'no-cache');
  },
}));

/** `/` serves the backend-wired copy of the page when it has been generated. */
app.get('/', (req, res, next) => {
  const candidates = ['PawCare_with_backend.html'];
  for (const name of candidates) {
    const full = path.join(config.paths.public, name);
    if (fs.existsSync(full)) return res.sendFile(full);
  }
  next();
});

/* ---------------------------------------------------------------- errors -- */

app.use('/api', notFound);
app.use(errorHandler);

/* ----------------------------------------------------------- lifecycle --- */

let server;

async function start() {
  // Fail fast if the database is unreachable or the schema was never applied.
  try {
    await get('SELECT 1 FROM diseases LIMIT 1');
  } catch (err) {
    logger.error('database is not ready — check DATABASE_URL, then run:  npm run setup', { err: err.message });
    process.exit(1);
  }

  server = app.listen(config.port, config.host, () => {
    logger.info('PawCare API listening', {
      url: `http://${config.host === '0.0.0.0' ? 'localhost' : config.host}:${config.port}`,
      env: config.env,
    });
  });

  server.headersTimeout = 20_000;
  server.requestTimeout = 30_000;
}

/** Finish in-flight requests, then close the database cleanly. */
function shutdown(signal) {
  logger.info(`received ${signal}, shutting down`);
  if (!server) { closeDb().finally(() => process.exit(0)); return; }

  server.close(async () => {
    await closeDb();
    logger.info('shutdown complete');
    process.exit(0);
  });

  setTimeout(() => {
    logger.warn('forced shutdown after timeout');
    closeDb();
    process.exit(1);
  }, 10_000).unref();
}

// Lifecycle hooks belong to the long-running server, not to a serverless import.
if (require.main === module) {
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (err) => logger.error('unhandled rejection', { err: String(err) }));
process.on('uncaughtException', (err) => {
  logger.error('uncaught exception', { err: err.message, stack: err.stack });
  shutdown('uncaughtException');
});

start();
}

module.exports = { app, start };
