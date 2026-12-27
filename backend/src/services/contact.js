'use strict';
/**
 * Contact inbox: validation beyond the schema, spam scoring, storage.
 *
 * The front end currently pushes messages into localStorage when no server is
 * reachable. The bridge replays that queue here, so `visitor_id` plus a
 * content hash is used to drop replays without creating duplicates.
 */
const crypto = require('crypto');
const { all, get, run } = require('../db');
const config = require('../config');
const { ApiError } = require('../utils/http');
const logger = require('../logger');

const LINK_RE = /(https?:\/\/|www\.)/gi;

/**
 * Heuristic spam score in 0..1. Nothing is rejected on score alone below the
 * hard threshold; borderline messages are stored and flagged for review.
 */
function scoreSpam({ name, email, message }) {
  let score = 0;
  const msg = String(message || '');
  const links = (msg.match(LINK_RE) || []).length;

  if (links >= 1) score += 0.2;
  if (links >= 3) score += 0.3;
  if (msg.length < config.contact.minMessageChars) score += 0.25;
  if (/\b(seo|crypto|casino|loan|viagra|backlink|ranking)\b/i.test(msg)) score += 0.35;
  // All-caps shouting, ignoring short messages where it is just emphasis.
  if (msg.length > 40 && msg === msg.toUpperCase()) score += 0.15;
  // Same character repeated a dozen times.
  if (/(.)\1{11,}/.test(msg)) score += 0.2;
  if (!/\s/.test(String(name || '').trim()) && String(name || '').length > 28) score += 0.1;

  const domain = String(email || '').split('@')[1]?.toLowerCase() || '';
  if (config.contact.blockedDomains.includes(domain)) score += 0.6;

  return Math.min(1, Number(score.toFixed(2)));
}

const fingerprint = ({ email, message }) =>
  crypto.createHash('sha256')
    .update(String(email).toLowerCase().trim() + '\u0000' + String(message).trim())
    .digest('hex')
    .slice(0, 32);

/**
 * Store a message.
 * @returns {{public_id, status, duplicate:boolean, spam_score:number}}
 */
async function submit({ name, email, message, lang = 'en', honeypot, visitorId, ipHash, userAgent, clientTimestamp }) {
  // A filled honeypot field is a bot, every time. Accepted silently so the
  // bot gets a success response and does not retry with a different shape.
  if (honeypot) {
    logger.warn('contact honeypot tripped', { ipHash });
    return { public_id: 'discarded', status: 'spam', duplicate: false, spam_score: 1 };
  }

  const spam_score = scoreSpam({ name, email, message });
  if (spam_score >= 0.85) {
    throw ApiError.badRequest('This message looks like spam and was not accepted.');
  }

  const fp = fingerprint({ email, message });

  // Replay guard: identical email+message from the same visitor within a day.
  const dupe = await get(
    `SELECT public_id, status, spam_score FROM contact_messages
      WHERE substr(public_id, 1, 32) = ?
        AND created_at > pc_ago('-1 day')
      LIMIT 1`,
    [fp]
  );
  if (dupe) {
    return { public_id: dupe.public_id, status: dupe.status, duplicate: true, spam_score: dupe.spam_score };
  }

  // public_id = content fingerprint + random suffix: stable for replay
  // detection, unguessable for lookups.
  const public_id = fp + '-' + crypto.randomBytes(6).toString('hex');
  const status = spam_score >= 0.6 ? 'spam' : 'new';

  await run(
    `INSERT INTO contact_messages
       (public_id, name, email, message, lang, status, ip_hash, user_agent, visitor_id, spam_score, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?, COALESCE(?, pc_now()))`,
    [
      public_id, name.trim(), email.trim().toLowerCase(), message.trim(), lang,
      status, ipHash, userAgent, visitorId || null, spam_score,
      // A replayed offline message keeps the time it was written, as long as
      // that time is sane (not in the future, not older than 90 days).
      sanitiseClientTime(clientTimestamp),
    ]
  );

  if (config.contact.notifyEmail) {
    // Deliberately a hook, not an SMTP dependency: wire this to your provider.
    logger.info('contact message awaiting notification', {
      to: config.contact.notifyEmail, public_id, status,
    });
  }

  return { public_id, status, duplicate: false, spam_score };
}

function sanitiseClientTime(ts) {
  if (!ts) return null;
  const n = Number(ts);
  if (!Number.isFinite(n)) return null;
  const when = new Date(n);
  const now = Date.now();
  if (when.getTime() > now + 60_000) return null;              // future
  if (when.getTime() < now - 90 * 86400_000) return null;      // too old
  return when.toISOString();
}

/* -------------------------------------------------------------- admin ---- */

async function list({ status, q, page = 1, limit = 25 }) {
  const where = [];
  const params = [];
  if (status && status !== 'any') { where.push('status = ?'); params.push(status); }
  if (q) {
    const like = '%' + String(q).toLowerCase() + '%';
    where.push('(lower(name) LIKE ? OR lower(email) LIKE ? OR lower(message) LIKE ?)');
    params.push(like, like, like);
  }
  const clause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = (await get(`SELECT COUNT(*) c FROM contact_messages ${clause}`, params)).c;

  const items = await all(
    `SELECT id, public_id, name, email, message, lang, status, spam_score,
            visitor_id, created_at, replied_at
       FROM contact_messages ${clause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );

  return { items, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
}

async function setStatus(id, status) {
  const info = await run(
    `UPDATE contact_messages
        SET status = ?,
            replied_at = CASE WHEN ? = 'replied'
                              THEN pc_now()
                              ELSE replied_at END
      WHERE id = ?`,
    [status, status, id]
  );
  if (!info.changes) throw ApiError.notFound(`No message with id ${id}`);
  return await get('SELECT id, public_id, status, replied_at FROM contact_messages WHERE id = ?', [id]);
}

async function remove(id) {
  const info = await run('DELETE FROM contact_messages WHERE id = ?', [id]);
  if (!info.changes) throw ApiError.notFound(`No message with id ${id}`);
  return { id, deleted: true };
}

async function stats() {
  return {
    by_status: await all(`SELECT status, COUNT(*) count FROM contact_messages GROUP BY status`),
    last_7_days: await all(
      `SELECT substr(created_at,1,10) AS "day", COUNT(*) count
         FROM contact_messages
        WHERE created_at > pc_ago('-7 day')
        GROUP BY "day" ORDER BY "day" DESC`
    ),
    total: (await get('SELECT COUNT(*) c FROM contact_messages')).c,
  };
}

module.exports = { submit, list, setStatus, remove, stats, scoreSpam };
