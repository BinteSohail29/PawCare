'use strict';
/**
 * Stateless access tokens (short-lived JWT in the Authorization header) paired
 * with a rotating refresh token stored hashed in the database and handed to
 * the browser as an httpOnly cookie.
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { get, run } = require('../db');
const { ApiError } = require('../utils/http');

const ROLE_RANK = { viewer: 1, editor: 2, admin: 3 };

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, name: user.name || null },
    config.auth.jwtSecret,
    { expiresIn: config.auth.accessTtl, issuer: 'pawcare-api' }
  );
}

/** Issue a refresh token: random secret to the client, SHA-256 to the table. */
async function issueRefreshToken(userId, userAgent) {
  const token = crypto.randomBytes(48).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expires = new Date(Date.now() + config.auth.refreshTtlDays * 86400000);

  await run(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, user_agent)
     VALUES (?,?,?,?)`,
    [userId, tokenHash, expires.toISOString(), userAgent || null]
  );
  return { token, expires };
}

async function findRefreshToken(token) {
  if (!token) return null;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return await get(
    `SELECT rt.*, u.email, u.role, u.name, u.is_active
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
      WHERE rt.token_hash = ?
        AND rt.revoked_at IS NULL
        AND rt.expires_at > pc_now()`,
    [tokenHash]
  );
}

async function revokeRefreshToken(token) {
  if (!token) return;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  await run(
    `UPDATE refresh_tokens
        SET revoked_at = pc_now()
      WHERE token_hash = ? AND revoked_at IS NULL`,
    [tokenHash]
  );
}

async function revokeAllForUser(userId) {
  await run(
    `UPDATE refresh_tokens
        SET revoked_at = pc_now()
      WHERE user_id = ? AND revoked_at IS NULL`,
    [userId]
  );
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: config.auth.refreshTtlDays * 86400000,
  };
}

/** Populate req.user from a bearer token; 401 when absent or invalid. */
async function requireAuth(req, _res, next) {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');

  if (!token || !/^bearer$/i.test(scheme)) {
    return next(ApiError.unauthorized('Provide a bearer access token.'));
  }
  try {
    const claims = jwt.verify(token, config.auth.jwtSecret, { issuer: 'pawcare-api' });
    const user = await get('SELECT id, email, role, name, is_active FROM users WHERE id = ?', [claims.sub]);

    if (!user || !user.is_active) {
      return next(ApiError.unauthorized('This account is no longer active.'));
    }
    req.user = user;
    next();
  } catch (err) {
    // A database failure is our fault, not a bad token.
    if (!(err instanceof jwt.JsonWebTokenError)) return next(err);
    const expired = err.name === 'TokenExpiredError';
    next(ApiError.unauthorized(expired ? 'Access token has expired.' : 'Invalid access token.'));
  }
}

/** Gate a route behind a minimum role. */
function requireRole(minRole) {
  const needed = ROLE_RANK[minRole] || 99;
  return (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if ((ROLE_RANK[req.user.role] || 0) < needed) {
      return next(ApiError.forbidden(`Requires ${minRole} access.`));
    }
    next();
  };
}

module.exports = {
  signAccessToken, issueRefreshToken, findRefreshToken,
  revokeRefreshToken, revokeAllForUser, cookieOptions,
  requireAuth, requireRole, ROLE_RANK,
};
