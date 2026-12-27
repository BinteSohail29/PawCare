'use strict';
/** Authentication: login, refresh rotation, logout, profile, password change. */
const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const config = require('../config');
const { get, run, insert, tx } = require('../db');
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

/* ----------------------------------------------------------- first admin -- */
/**
 * The very first admin is created with a one-time code that only the database
 * owner can read (app_meta, key "setup_code"). Once any user exists the code
 * is gone and this endpoint refuses for good.
 */
router.get('/setup', asyncH(async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  return ok(res, { needed: (await get('SELECT COUNT(*) c FROM users')).c === 0 });
}));

router.post('/setup',
  limiters.auth,
  validate({
    body: z.object({
      code: z.string().trim().toUpperCase().min(8).max(64),
      email: z.string().trim().toLowerCase().email().max(160),
      password: z.string().min(10, 'use at least 10 characters').max(200),
      name: z.string().trim().max(120).optional(),
    }),
  }),
  asyncH(async (req, res) => {
    const { code, email, password, name } = req.body;
    const hash = await bcrypt.hash(password, config.auth.bcryptRounds);
    const id = await tx(async () => {
      // Deleting the code is the lock: only one request can ever succeed.
      const used = await run("DELETE FROM app_meta WHERE key = 'setup_code' AND value = ?", [code]);
      const users = (await get('SELECT COUNT(*) c FROM users')).c;
      if (!used.changes || users > 0) throw ApiError.forbidden('That setup code is not valid.');
      return insert(
        "INSERT INTO users (email, password_hash, name, role) VALUES (?,?,?,'admin')",
        [email, hash, name || null]
      );
    });
    await audit.log({ userId: id, action: 'auth.setup', entity: 'user', entityId: id, ipHash: ipHashOf(req) });
    return res.status(201).json({ ok: true, data: { created: true, email } });
  })
);

const isLocked = (user) =>
  user.locked_until && new Date(user.locked_until).getTime() > Date.now();

/* ----------------------------------------------------------------- login -- */

router.post('/login',
  limiters.auth,
  validate({ body: loginBody }),
  asyncH(async (req, res) => {
    const { email, password } = req.body;
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);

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
        await run('UPDATE users SET failed_logins = ?, locked_until = COALESCE(?, locked_until) WHERE id = ?',
          [failed, lock, user.id]);
      }
      throw ApiError.unauthorized('Email or password is incorrect.');
    }

    if (isLocked(user)) {
      throw ApiError.tooMany(
        `This account is temporarily locked. Try again after ${new Date(user.locked_until).toISOString()}.`
      );
    }

    await run(`UPDATE users
            SET failed_logins = 0, locked_until = NULL,
                last_login_at = pc_now()
          WHERE id = ?`, [user.id]);

    const accessToken = auth.signAccessToken(user);
    const refresh = await auth.issueRefreshToken(user.id, userAgentOf(req));

    await audit.log({ userId: user.id, action: 'auth.login', entity: 'user', entityId: user.id, ipHash: ipHashOf(req) });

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
  asyncH(async (req, res) => {
    const presented = req.cookies?.[config.auth.cookieName] || req.body?.refresh_token;
    const row = await auth.findRefreshToken(presented);

    if (!row || !row.is_active) {
      res.clearCookie(config.auth.cookieName, auth.cookieOptions());
      throw ApiError.unauthorized('Refresh token is invalid or has expired. Please sign in again.');
    }

    await auth.revokeRefreshToken(presented);
    const rotated = await auth.issueRefreshToken(row.user_id, userAgentOf(req));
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

router.post('/logout', asyncH(async (req, res) => {
  const presented = req.cookies?.[config.auth.cookieName] || req.body?.refresh_token;
  await auth.revokeRefreshToken(presented);
  res.clearCookie(config.auth.cookieName, auth.cookieOptions());
  res.set('Cache-Control', 'no-store');
  return ok(res, { signed_out: true });
}));

/** Revoke every session for the signed-in user. */
router.post('/logout-all', auth.requireAuth, asyncH(async (req, res) => {
  await auth.revokeAllForUser(req.user.id);
  res.clearCookie(config.auth.cookieName, auth.cookieOptions());
  await audit.log({ userId: req.user.id, action: 'auth.logout_all', ipHash: ipHashOf(req) });
  return ok(res, { signed_out_everywhere: true });
}));

/* -------------------------------------------------------------- profile -- */

router.get('/me', auth.requireAuth, asyncH(async (req, res) => {
  const u = await get(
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
    const user = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const valid = await bcrypt.compare(req.body.current_password, user.password_hash);
    if (!valid) throw ApiError.unauthorized('Current password is incorrect.');

    const hash = await bcrypt.hash(req.body.new_password, config.auth.bcryptRounds);
    await run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, user.id]);

    // Every existing session is invalidated after a password change.
    await auth.revokeAllForUser(user.id);
    await audit.log({ userId: user.id, action: 'auth.password_changed', ipHash: ipHashOf(req) });

    res.clearCookie(config.auth.cookieName, auth.cookieOptions());
    return ok(res, { changed: true, sessions_revoked: true });
  })
);

module.exports = router;
