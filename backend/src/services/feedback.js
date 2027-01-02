'use strict';
/** Visitor feedback: a yes/no answer and, if they like, a suggestion. */
const { all, get, run } = require('../db');
const { ApiError } = require('../utils/http');

async function save({ submission, helpful, message, page, lang, visitorId, ipHash }) {
  await run(
    `INSERT INTO feedback AS f (submission, helpful, message, page, lang, visitor_id, ip_hash)
     VALUES (?,?,?,?,?,?,?)
     ON CONFLICT (submission) DO UPDATE SET
       helpful = excluded.helpful, message = COALESCE(excluded.message, f.message)`,
    [submission, helpful ? 1 : 0, message || null, page || null, lang, visitorId || null, ipHash || null]
  );
}

/** Totals, and the newest answers with suggestions first in line to be read. */
async function list() {
  const t = await get(`SELECT COUNT(*) total, COALESCE(SUM(helpful),0) helpful, COUNT(message) suggestions FROM feedback`);
  return {
    totals: { total: t.total, helpful: t.helpful, not_helpful: t.total - t.helpful, suggestions: t.suggestions },
    items: await all(`SELECT id, helpful, message, page, lang, created_at FROM feedback
                       WHERE message IS NOT NULL ORDER BY created_at DESC LIMIT 100`),
    not_helpful_pages: await all(`SELECT page, COUNT(*) count FROM feedback
                       WHERE helpful = 0 AND page IS NOT NULL GROUP BY page ORDER BY count DESC, page LIMIT 10`),
  };
}

async function remove(id) {
  if (!(await run('DELETE FROM feedback WHERE id = ?', [id])).changes) throw ApiError.notFound('No such feedback');
}

module.exports = { save, list, remove };
