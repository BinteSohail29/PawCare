'use strict';
/**
 * Transport and browser-level hardening.
 *
 * The CSP is deliberately tuned for the PawCare page as it exists today:
 * it loads Google Fonts, embeds base64 images inline, and uses inline
 * <style>/<script> blocks. Blocking those would break the front end, which is
 * off limits, so inline is permitted for style/script while everything else
 * stays locked to self.
 */
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const config = require('../config');
const { ApiError } = require('../utils/http');

const csp = {
  useDefaults: false,
  directives: {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    objectSrc: ["'none'"],
    frameAncestors: ["'self'"],
    formAction: ["'self'"],
    // The page ships inline <script> and <style>; keeping them working is a
    // hard requirement, so 'unsafe-inline' is scoped to just those two.
    // unpkg serves Leaflet for the vet finder's map.
    scriptSrc: ["'self'", "'unsafe-inline'", 'https://unpkg.com', 'https://cdnjs.cloudflare.com'],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com',
               'https://unpkg.com', 'https://cdnjs.cloudflare.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
    // OpenStreetMap raster tiles are plain images fetched by Leaflet.
    imgSrc: ["'self'", 'data:', 'blob:',
             'https://tile.openstreetmap.org', 'https://*.tile.openstreetmap.org',
             'https://unpkg.com'],
    // Our own API, plus the two Overpass endpoints the vet finder queries
    // for live clinic data.
    connectSrc: ["'self'", 'https://overpass-api.de', 'https://overpass.kumi.systems',
                 'https://overpass.private.coffee'],
    // The vet finder links out to map providers in a new tab.
    ...(config.isProd ? { upgradeInsecureRequests: [] } : {}),
  },
};

function corsOptions(req) {
  const own = req.get('host');
  const list = config.cors.origins;
  const allowAny = list.includes('*');
  return {
    origin(origin, cb) {
      // Same-origin requests and server-to-server calls send no Origin header.
      if (!origin || allowAny || list.includes(origin)) return cb(null, true);
      try { if (new URL(origin).host === own) return cb(null, true); } catch { /* 'null' origin */ }
      cb(ApiError.forbidden(`Origin ${origin} is not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Visitor-Id', 'If-None-Match'],
    exposedHeaders: ['ETag', 'RateLimit-Remaining', 'Retry-After'],
    maxAge: 600,
  };
}

function apply(app) {
  if (config.trustProxy) app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet({
    contentSecurityPolicy: csp,
    crossOriginEmbedderPolicy: false,          // inline base64 media
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: config.isProd ? { maxAge: 15552000, includeSubDomains: true } : false,
  }));

  app.use(cors((req, cb) => cb(null, corsOptions(req))));
  app.use(compression());

  if (!config.logging.silent) {
    app.use(morgan(config.logging.format, {
      skip: (req) => req.path === '/api/health',
    }));
  }
}

module.exports = { apply, corsOptions };
