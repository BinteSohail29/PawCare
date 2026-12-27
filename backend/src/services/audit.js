'use strict';
/** Append-only record of every write an authenticated user performs. */
const { all, run } = require('../db');

async function log({ userId, action, entity, entityId, meta, ipHash }) {
  await run(
    `INSERT INTO audit_log (user_id, action, entity, entity_id, meta, ip_hash)
     VALUES (?,?,?,?,?,?)`,
    [
      userId || null, action,
      entity || null,
      entityId !== undefined && entityId !== null ? String(entityId) : null,
      meta ? JSON.stringify(meta).slice(0, 2000) : null,
      ipHash || null,
    ]
  );
}

async function list({ limit = 100 } = {}) {
  return await all(
    `SELECT al.*, u.email AS user_email
       FROM audit_log al
       LEFT JOIN users u ON u.id = al.user_id
      ORDER BY al.created_at DESC
      LIMIT ?`,
    [Math.min(500, limit)]
  );
}

module.exports = { log, list };
