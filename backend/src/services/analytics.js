'use strict';
/**
 * Lightweight first-party analytics. No cookies, no third parties: a random
 * visitor id generated in the browser plus a hashed IP, both of which can be
 * dropped by setting STORE_USER_AGENT=false and rotating IP_HASH_SALT.
 */
const { all, get, run } = require('../db');

const ALLOWED = new Set([
  'page_view', 'disease_view', 'symptom_check', 'vet_lookup',
  'language_switch', 'search', 'contact_submit',
]);

async function record({ type, path, ref, lang, entity, entityId, visitorId, ipHash }) {
  if (!ALLOWED.has(type)) return { recorded: false, reason: 'unknown_event_type' };

  await run(
    `INSERT INTO page_events (event_type, path, ref, lang, entity, entity_id, visitor_id, ip_hash)
     VALUES (?,?,?,?,?,?,?,?)`,
    [
      type,
      path ? String(path).slice(0, 255) : null,
      ref ? String(ref).slice(0, 255) : null,
      lang || null,
      entity ? String(entity).slice(0, 64) : null,
      entityId ? String(entityId).slice(0, 128) : null,
      visitorId || null,
      ipHash || null,
    ]
  );
  // The page reports the name it showed, in either language; pages of their
  // own report the slug. Without this the admin's "most opened" list stays empty.
  if (type === 'disease_view' && path && entityId) {
    await run('UPDATE diseases SET view_count = view_count + 1 WHERE ? IN (slug, name_en, name_ur)', [String(entityId)]);
  }
  return { recorded: true };
}

/** Persist a symptom check for reporting on what people actually look up. */
async function recordSymptomCheck({ animalSlug, symptomSlugs, result, lang, visitorId }) {
  const animal = animalSlug
    ? await get('SELECT id FROM animals WHERE slug = ?', [animalSlug])
    : null;
  const top = result.matches?.[0]
    ? await get('SELECT id FROM diseases WHERE slug = ?', [result.matches[0].slug])
    : null;

  await run(
    `INSERT INTO symptom_checks
       (animal_id, symptom_slugs, symptom_count, top_disease_id, match_count, had_urgent, lang, visitor_id)
     VALUES (?,?,?,?,?,?,?,?)`,
    [
      animal?.id || null,
      JSON.stringify(symptomSlugs),
      symptomSlugs.length,
      top?.id || null,
      result.match_count || 0,
      result.urgent_present ? 1 : 0,
      lang || 'en',
      visitorId || null,
    ]
  );
}

/** Readable name of where a visit came from: the shared link's own tag, else the referring site. */
const SOURCE = `CASE
  WHEN ref IS NULL OR ref = '' THEN 'direct'
  WHEN ref ILIKE '%linkedin%' OR ref ILIKE '%lnkd.in%' THEN 'linkedin'
  WHEN ref LIKE 'utm:%' THEN lower(substr(ref, 5))
  ELSE COALESCE(regexp_replace(lower(substring(ref from '^[a-z-]+://([^/:#]+)')), '^www\\.', ''), 'other')
END`;

async function visitors(since) {
  const uniq = 'COUNT(DISTINCT visitor_id)';
  const where = 'visitor_id IS NOT NULL AND created_at > pc_ago(?)';
  return {
    by_day: await all(
      `SELECT to_char(created_at::timestamptz AT TIME ZONE 'Asia/Karachi', 'YYYY-MM-DD') AS "day", ${uniq} count
         FROM page_events WHERE ${where} GROUP BY "day" ORDER BY "day" DESC LIMIT 14`, [since]),
    by_source: await all(
      `SELECT ${SOURCE} AS source, ${uniq} count FROM page_events
        WHERE ${where} AND event_type = 'page_view'
        GROUP BY source ORDER BY count DESC, source LIMIT 10`, [since]),
    returning: (await get(
      `SELECT COUNT(*) c FROM (
         SELECT visitor_id FROM page_events WHERE ${where}
          GROUP BY visitor_id HAVING COUNT(DISTINCT substr(created_at,1,10)) > 1) v`, [since])).c,
  };
}

async function dashboard({ days = 30 } = {}) {
  const since = `-${Math.max(1, Math.min(365, days))} day`;

  return {
    window_days: days,
    visitors: await visitors(since),
    totals: {
      events: (await get(`SELECT COUNT(*) c FROM page_events WHERE created_at > pc_ago(?)`, [since])).c,
      symptom_checks: (await get(`SELECT COUNT(*) c FROM symptom_checks WHERE created_at > pc_ago(?)`, [since])).c,
      messages: (await get(`SELECT COUNT(*) c FROM contact_messages WHERE created_at > pc_ago(?)`, [since])).c,
      unique_visitors: (await get(
        `SELECT COUNT(DISTINCT visitor_id) c FROM page_events
          WHERE visitor_id IS NOT NULL AND created_at > pc_ago(?)`, [since])).c,
    },
    events_by_type: await all(
      `SELECT event_type, COUNT(*) count FROM page_events
        WHERE created_at > pc_ago(?)
        GROUP BY event_type ORDER BY count DESC`, [since]),
    events_by_day: await all(
      `SELECT substr(created_at,1,10) AS "day", COUNT(*) count FROM page_events
        WHERE created_at > pc_ago(?)
        GROUP BY "day" ORDER BY "day" DESC LIMIT 60`, [since]),
    language_split: await all(
      `SELECT COALESCE(lang,'unknown') lang, COUNT(*) count FROM page_events
        WHERE created_at > pc_ago(?)
        GROUP BY lang ORDER BY count DESC`, [since]),
    top_diseases: await all(
      `SELECT slug, name_en, view_count FROM diseases
        ORDER BY view_count DESC, name_en LIMIT 15`),
    top_checked_animals: await all(
      `SELECT COALESCE(a.slug,'unspecified') slug, COUNT(*) count
         FROM symptom_checks sc
         LEFT JOIN animals a ON a.id = sc.animal_id
        WHERE sc.created_at > pc_ago(?)
        GROUP BY a.slug ORDER BY count DESC LIMIT 10`, [since]),
    urgent_check_rate: await (async () => {
      const r = await get(
        `SELECT COUNT(*) total, SUM(had_urgent) urgent FROM symptom_checks
          WHERE created_at > pc_ago(?)`, [since]);
      return r.total ? Number(((r.urgent || 0) / r.total).toFixed(3)) : 0;
    })(),
  };
}

module.exports = { record, recordSymptomCheck, dashboard, ALLOWED };
