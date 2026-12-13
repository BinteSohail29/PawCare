'use strict';
/** Authentication: login, refresh rotation, logout, profile, password change. */
const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const config = require('../config');
const { get, run } = require('../db');
const auth = require('../middleware/auth');
const limiters = require('../middleware/ratelimit');
const audit = require('../services/audit');
const { validate } = require('../middleware/validate');
const { asyncH, ok, ApiError } = require('../utils/http');
const { ipHashOf, userAgentOf } = require('../utils/privacy');

const router = express.Router();

const loginBody = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(8).max(200),
});

const isLocked = (user) =>
  user.locked_until && new Date(user.locked_until).getTime() > Date.now();

/* ----------------------------------------------------------------- login -- */

router.post('/login',
  limiters.auth,
  validate({ body: loginBody }),
  asyncH(async (req, res) => {
    const { email, password } = req.body;
    const user = get('SELECT * FROM users WHERE email = ?', [email]);

    // Same response for "no such user" and "wrong password" so the endpoint
    // cannot be used to enumerate accounts. A dummy compare keeps the timing
    // of both paths comparable.
    const hash = user ? user.password_hash : '$2a$12$' + 'x'.repeat(53);
    const valid = await bcrypt.compare(password, hash);

    if (!user || !valid || !user.is_active) {
      if (user && !valid) {
        const failed = user.failed_logins + 1;
        const lock = failed >= config.auth.maxFailedLogins
          ? new Date(Date.now() + config.auth.lockMinutes * 60000).toISOString()
          : null;
        run('UPDATE users SET failed_logins = ?, locked_until = COALESCE(?, locked_until) WHERE id = ?',
          [failed, lock, user.id]);
      }
      throw ApiError.unauthorized('Email or password is incorrect.');
    }

    if (isLocked(user)) {
      throw ApiError.tooMany(
        `This account is temporarily locked. Try again after ${new Date(user.locked_until).toISOString()}.`
      );
    }

    run(`UPDATE users
            SET failed_logins = 0, locked_until = NULL,
                last_login_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
          WHERE id = ?`, [user.id]);

    const accessToken = auth.signAccessToken(user);
    const refresh = auth.issueRefreshToken(user.id, userAgentOf(req));

    audit.log({ userId: user.id, action: 'auth.login', entity: 'user', entityId: user.id, ipHash: ipHashOf(req) });

    res.cookie(config.auth.cookieName, refresh.token, auth.cookieOptions());
    res.set('Cache-Control', 'no-store');

    return ok(res, {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: config.auth.accessTtl,
      // Also returned in the body for non-browser clients that cannot use the cookie.
      refresh_token: refresh.token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  })
);

/* --------------------------------------------------------------- refresh -- */
/**
 * POST /api/auth/refresh
 * Rotating refresh tokens: the presented token is revoked and a new one
 * issued, so a stolen token is usable at most once.
 */
router.post('/refresh',
  limiters.auth,
  asyncH((req, res) => {
    const presented = req.cookies?.[config.auth.cookieName] || req.body?.refresh_token;
    const row = auth.findRefreshToken(presented);

    if (!row || !row.is_active) {
      res.clearCookie(config.auth.cookieName, auth.cookieOptions());
      throw ApiError.unauthorized('Refresh token is invalid or has expired. Please sign in again.');
    }

    auth.revokeRefreshToken(presented);
    const rotated = auth.issueRefreshToken(row.user_id, userAgentOf(req));
    const accessToken = auth.signAccessToken({
      id: row.user_id, email: row.email, role: row.role, name: row.name,
    });

    res.cookie(config.auth.cookieName, rotated.token, auth.cookieOptions());
    res.set('Cache-Control', 'no-store');

    return ok(res, {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: config.auth.accessTtl,
      refresh_token: rotated.token,
    });
  })
);

/* ---------------------------------------------------------------- logout -- */

router.post('/logout', asyncH((req, res) => {
  const presented = req.cookies?.[config.auth.cookieName] || req.body?.refresh_token;
  auth.revokeRefreshToken(presented);
  res.clearCookie(config.auth.cookieName, auth.cookieOptions());
  res.set('Cache-Control', 'no-store');
  return ok(res, { signed_out: true });
}));

/** Revoke every session for the signed-in user. */
router.post('/logout-all', auth.requireAuth, asyncH((req, res) => {
  auth.revokeAllForUser(req.user.id);
  res.clearCookie(config.auth.cookieName, auth.cookieOptions());
  audit.log({ userId: req.user.id, action: 'auth.logout_all', ipHash: ipHashOf(req) });
  return ok(res, { signed_out_everywhere: true });
}));

/* -------------------------------------------------------------- profile -- */

router.get('/me', auth.requireAuth, asyncH((req, res) => {
  const u = get(
    `SELECT id, email, name, role, last_login_at, created_at FROM users WHERE id = ?`,
    [req.user.id]
  );
  res.set('Cache-Control', 'no-store');
  return ok(res, u);
}));

router.post('/change-password',
  auth.requireAuth,
  validate({
    body: z.object({
      current_password: z.string().min(8).max(200),
      new_password: z.string().min(10, 'use at least 10 characters').max(200),
    }),
  }),
  asyncH(async (req, res) => {
    const user = get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const valid = await bcrypt.compare(req.body.current_password, user.password_hash);
    if (!valid) throw ApiError.unauthorized('Current password is incorrect.');

    const hash = await bcrypt.hash(req.body.new_password, config.auth.bcryptRounds);
    run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, user.id]);

    // Every existing session is invalidated after a password change.
    auth.revokeAllForUser(user.id);
    audit.log({ userId: user.id, action: 'auth.password_changed', ipHash: ipHashOf(req) });

    res.clearCookie(config.auth.cookieName, auth.cookieOptions());
    return ok(res, { changed: true, sessions_revoked: true });
  })
);

module.exports = router;
