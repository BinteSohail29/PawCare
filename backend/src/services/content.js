'use strict';
/**
 * Content repository: animals, symptoms, diseases, UI strings.
 *
 * Every read returns a shape the existing front end can consume directly —
 * bilingual fields side by side, slugs for keys, display names for humans.
 */
const { all, get, run, hasFts, splitList: _unused } = require('../db');
const { splitList, ApiError } = require('../utils/http');
const crypto = require('crypto');

/* ------------------------------------------------------------------ meta -- */

function meta(key, fallback = null) {
  const row = get('SELECT value FROM app_meta WHERE key = ?', [key]);
  return row ? row.value : fallback;
}

function contentVersion() {
  return meta('content_version', '0');
}

/* --------------------------------------------------------------- animals -- */

function listAnimals() {
  return all('SELECT * FROM v_animal_counts').map((a) => ({
    slug: a.slug,
    name: { en: a.name_en, ur: a.name_ur || a.name_en },
    sort_order: a.sort_order,
    disease_count: a.disease_count,
    urgent_count: a.urgent_count || 0,
  }));
}

/* -------------------------------------------------------------- symptoms -- */

/** All symptoms, or only those seen in a given animal's diseases. */
function listSymptoms({ animal } = {}) {
  const sql = animal
    ? `SELECT DISTINCT s.*
         FROM symptoms s
         JOIN disease_symptoms ds ON ds.symptom_id = s.id
         JOIN diseases d          ON d.id = ds.disease_id AND d.status = 'published'
         JOIN disease_animals da  ON da.disease_id = d.id
         JOIN animals a           ON a.id = da.animal_id
        WHERE a.slug = ?
        ORDER BY s.name_en`
    : `SELECT * FROM symptoms ORDER BY name_en`;

  return all(sql, animal ? [animal] : []).map((s) => ({
    slug: s.slug,
    name: { en: s.name_en, ur: s.name_ur || s.name_en },
    red_flag: !!s.is_red_flag,
  }));
}

/* -------------------------------------------------------------- diseases -- */

function shapeDisease(row, { includeBody = true } = {}) {
  const base = {
    slug: row.slug,
    name: { en: row.name_en, ur: row.name_ur || row.name_en },
    urgent: !!row.urgent,
    status: row.status,
    animals: splitList(row.animal_slugs),
    animal_names: {
      en: splitList(row.animal_names_en),
      ur: splitList(row.animal_names_ur),
    },
    symptoms: splitList(row.symptom_slugs),
    symptom_names: {
      en: splitList(row.symptom_names_en),
      ur: splitList(row.symptom_names_ur),
    },
    symptom_count: splitList(row.symptom_slugs).length,
  };

  if (!includeBody) return base;

  return {
    ...base,
    cause:      { en: row.cause_en,      ur: row.cause_ur },
    prevention: { en: row.prevention_en, ur: row.prevention_ur },
    care:       { en: row.care_en,       ur: row.care_ur },
    vet_advice: { en: row.vet_advice_en, ur: row.vet_advice_ur },
    view_count: row.view_count,
    updated_at: row.updated_at,
  };
}

/**
 * Paged, filtered disease search.
 * `q` goes through FTS5 when the index exists, otherwise a bilingual LIKE scan.
 */
function searchDiseases({ q, animal, urgent, status = 'published', page = 1, limit = 24, includeBody = false }) {
  const where = [];
  const params = [];

  if (status !== 'any') { where.push('v.status = ?'); params.push(status); }
  if (animal) {
    where.push(`EXISTS (SELECT 1 FROM disease_animals da
                          JOIN animals a ON a.id = da.animal_id
                         WHERE da.disease_id = v.id AND a.slug = ?)`);
    params.push(animal);
  }
  if (urgent !== undefined && urgent !== null) {
    where.push('v.urgent = ?'); params.push(urgent ? 1 : 0);
  }

  if (q) {
    const term = String(q).trim();
    if (hasFts() && term.length >= 2) {
      // Prefix-match every token so "fev" finds "fever"; quote to neutralise
      // FTS operator characters in user input.
      const match = term
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => '"' + t.replace(/"/g, '""') + '"*')
        .join(' OR ');
      where.push(`v.id IN (SELECT disease_id FROM diseases_fts WHERE diseases_fts MATCH ?)`);
      params.push(match);
    } else {
      const like = '%' + term.toLowerCase() + '%';
      where.push(`(
        lower(v.name_en) LIKE ? OR lower(COALESCE(v.name_ur,'')) LIKE ?
        OR lower(COALESCE(v.symptom_names_en,'')) LIKE ?
        OR lower(COALESCE(v.symptom_names_ur,'')) LIKE ?
        OR lower(COALESCE(v.cause_en,'')) LIKE ?
      )`);
      params.push(like, like, like, like, like);
    }
  }

  const clause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const total = get(`SELECT COUNT(*) c FROM v_disease_full v ${clause}`, params).c;

  const rows = all(
    `SELECT * FROM v_disease_full v
     ${clause}
     ORDER BY v.urgent DESC, v.name_en ASC
     LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]
  );

  return {
    items: rows.map((r) => shapeDisease(r, { includeBody })),
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

function getDisease(slug, { status = 'published' } = {}) {
  const row = get(
    `SELECT * FROM v_disease_full v WHERE v.slug = ?${status === 'any' ? '' : ' AND v.status = ?'}`,
    status === 'any' ? [slug] : [slug, status]
  );
  if (!row) throw ApiError.notFound(`No disease with slug "${slug}"`);
  return shapeDisease(row);
}

/** Fire-and-forget popularity counter. */
function bumpView(slug) {
  run('UPDATE diseases SET view_count = view_count + 1 WHERE slug = ?', [slug]);
}

/* ------------------------------------------------------------ ui strings -- */

function uiStrings() {
  const rows = all('SELECT string_key, lang, value, kind FROM ui_strings');
  const labels = {};
  const placeholders = {};
  for (const r of rows) {
    const bucket = r.kind === 'placeholder' ? placeholders : labels;
    bucket[r.string_key] = bucket[r.string_key] || {};
    bucket[r.string_key][r.lang] = r.value;
  }
  return { labels, placeholders };
}

/* ----------------------------------------------------------- the bundle -- */

/**
 * One payload containing everything the page needs to render offline-first.
 * Carries a strong ETag derived from the content version plus row counts, so
 * a browser can revalidate with a 304 instead of re-downloading.
 */
function bundle() {
  const animals = listAnimals();
  const symptoms = listSymptoms();
  const diseases = searchDiseases({ limit: 1000, page: 1, includeBody: true }).items;
  const strings = uiStrings();

  const payload = {
    content_version: contentVersion(),
    seeded_at: meta('content_seeded_at'),
    counts: {
      animals: animals.length,
      symptoms: symptoms.length,
      diseases: diseases.length,
    },
    animals,
    symptoms,
    diseases,
    ui: strings,
  };

  const etag = 'W/"' + crypto
    .createHash('sha1')
    .update(payload.content_version + ':' + diseases.length + ':' + symptoms.length +
            ':' + (get('SELECT MAX(updated_at) m FROM diseases').m || ''))
    .digest('hex')
    .slice(0, 24) + '"';

  return { payload, etag };
}

module.exports = {
  meta, contentVersion,
  listAnimals, listSymptoms,
  searchDiseases, getDisease, bumpView, shapeDisease,
  uiStrings, bundle,
};
