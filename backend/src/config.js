'use strict';
/**
 * Central configuration. Everything is read from the environment exactly once
 * so the rest of the codebase never touches process.env directly.
 */
require('dotenv').config();
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const bool = (v, d = false) =>
  v === undefined ? d : ['1', 'true', 'yes', 'on'].includes(String(v).toLowerCase());
const int = (v, d) => (Number.isFinite(parseInt(v, 10)) ? parseInt(v, 10) : d);

/** Accepts our own name first, then the names the Supabase/Neon integrations set. */
const databaseUrl =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || '';

const env = process.env.NODE_ENV || 'development';
const isProd = env === 'production' || !!process.env.VERCEL;

function passwordOf(url) {
  try { return decodeURIComponent(new URL(url).password); } catch { return ''; }
}

/**
 * In production a missing secret is fatal — an ephemeral key would silently
 * invalidate every token on restart. In development one is generated.
 */
function secret(name) {
  const v = process.env[name];
  if (v && v.length >= 32) return v;
  // With no explicit value, derive one from the database password. It is
  // secret, stable across restarts and different per purpose. Changing the
  // database password signs everyone out, which is what you would want.
  const dbPassword = passwordOf(databaseUrl);
  if (dbPassword.length >= 12) {
    return Buffer.from(
      crypto.hkdfSync('sha256', dbPassword, 'pawcare', name, 48)
    ).toString('hex');
  }
  if (isProd) {
    throw new Error(
      `${name} must be set to at least 32 characters in production. ` +
      `Generate one with:  node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"`
    );
  }
  if (v) console.warn(`[config] ${name} is shorter than 32 chars — development only.`);
  return v || crypto.randomBytes(48).toString('hex');
}

const config = {
  env,
  isProd,
  port: int(process.env.PORT, 3000),
  host: process.env.HOST || '0.0.0.0',
  trustProxy: bool(process.env.TRUST_PROXY, !!process.env.VERCEL),

  paths: {
    root,
    migrations: path.join(root, 'src', 'migrations'),
    seed: process.env.SEED_PATH || path.join(root, 'data', 'seed.json'),
    public: path.join(root, 'public'),
  },

  database: {
    url: databaseUrl,
    caCert: process.env.DATABASE_CA_CERT || '',
    poolMax: int(process.env.DATABASE_POOL_MAX, 3),
  },

  auth: {
    jwtSecret: secret('JWT_SECRET'),
    accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
    refreshTtlDays: int(process.env.REFRESH_TOKEN_TTL_DAYS, 30),
    bcryptRounds: int(process.env.BCRYPT_ROUNDS, 12),
    maxFailedLogins: int(process.env.MAX_FAILED_LOGINS, 8),
    lockMinutes: int(process.env.LOGIN_LOCK_MINUTES, 15),
    cookieName: 'pawcare_rt',
  },

  /** Salt for one-way IP hashing. Raw IPs are never written to the database. */
  privacy: {
    ipSalt: secret('IP_HASH_SALT'),
    storeUserAgent: bool(process.env.STORE_USER_AGENT, true),
  },

  cors: {
    // The page and API share an origin, so production needs no list. Add other
    // sites that may call the API as a comma-separated list. Dev allows any.
    origins: (process.env.CORS_ORIGINS || (isProd ? '' : '*'))
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  },

  limits: {
    jsonBodyBytes: process.env.MAX_JSON_BODY || '64kb',
    // window (minutes) / max requests
    generalWindowMin: int(process.env.RL_GENERAL_WINDOW_MIN, 1),
    generalMax: int(process.env.RL_GENERAL_MAX, 240),
    contactWindowMin: int(process.env.RL_CONTACT_WINDOW_MIN, 60),
    contactMax: int(process.env.RL_CONTACT_MAX, 5),
    feedbackWindowMin: int(process.env.RL_FEEDBACK_WINDOW_MIN, 60),
    feedbackMax: int(process.env.RL_FEEDBACK_MAX, 12),
    authWindowMin: int(process.env.RL_AUTH_WINDOW_MIN, 15),
    authMax: int(process.env.RL_AUTH_MAX, 10),
    eventsWindowMin: int(process.env.RL_EVENTS_WINDOW_MIN, 1),
    eventsMax: int(process.env.RL_EVENTS_MAX, 60),
    maxPageSize: int(process.env.MAX_PAGE_SIZE, 100),
  },

  contact: {
    // Messages shorter than this are almost always bot noise.
    minMessageChars: int(process.env.CONTACT_MIN_CHARS, 10),
    blockedDomains: (process.env.CONTACT_BLOCKED_DOMAINS || '')
      .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
    notifyEmail: process.env.CONTACT_NOTIFY_EMAIL || '',
  },

  vets: {
    defaultRadiusKm: int(process.env.VET_DEFAULT_RADIUS_KM, 25),
    maxRadiusKm: int(process.env.VET_MAX_RADIUS_KM, 300),
  },

  logging: {
    format: process.env.LOG_FORMAT || (isProd ? 'combined' : 'dev'),
    silent: bool(process.env.LOG_SILENT, false),
  },
};

module.exports = config;
