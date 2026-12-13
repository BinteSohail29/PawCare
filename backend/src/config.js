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

const env = process.env.NODE_ENV || 'development';
const isProd = env === 'production';

/**
 * In production a missing secret is fatal — an ephemeral key would silently
 * invalidate every token on restart. In development one is generated.
 */
function secret(name) {
  const v = process.env[name];
  if (v && v.length >= 32) return v;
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
  trustProxy: bool(process.env.TRUST_PROXY, false),

  paths: {
    root,
    data: process.env.DATA_DIR || path.join(root, 'data'),
    db: process.env.DB_PATH || path.join(root, 'data', 'pawcare.db'),
    migrations: path.join(root, 'src', 'migrations'),
    seed: process.env.SEED_PATH || path.join(root, 'data', 'seed.json'),
    public: path.join(root, 'public'),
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
    // Comma-separated list, or "*" to reflect any origin (dev default).
    origins: (process.env.CORS_ORIGINS || '*')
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
