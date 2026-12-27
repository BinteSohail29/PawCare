'use strict';
/**
 * Symptom matching engine.
 *
 * The front end ranks by raw match count, then by the urgent flag. This does
 * the same ordering so results stay familiar, and adds the detail a server can
 * afford: red-flag weighting, coverage ratios and a confidence band.
 *
 * Scoring
 *   weighted  sum of matched symptom weights (red-flag signs weigh 1.6)
 *   coverage  matched / symptoms the disease has        "how complete a picture"
 *   precision matched / symptoms the user selected      "how much we explained"
 *   score     harmonic-ish blend, nudged up for urgent conditions
 *
 * This ranks reference material. It is not a diagnosis, and every response
 * says so.
 */
const { all, get } = require('../db');
const { splitList } = require('../utils/http');

const DISCLAIMER = {
  en: 'Information only, not a veterinary diagnosis. If the animal is in distress, contact a vet right away.',
  ur: 'صرف معلومات، یہ ویٹرنری تشخیص نہیں۔ اگر جانور تکلیف میں ہے تو فوراً ڈاکٹر سے رابطہ کریں۔',
};

function confidenceBand(score, matched) {
  if (matched >= 3 && score >= 0.55) return 'strong';
  if (matched >= 2 && score >= 0.3) return 'moderate';
  return 'weak';
}

/**
 * @param {string}   animalSlug
 * @param {string[]} symptomSlugs
 * @param {object}   opts { limit }
 */
async function match(animalSlug, symptomSlugs, { limit = 20 } = {}) {
  const selected = [...new Set(symptomSlugs.filter(Boolean))];
  if (!selected.length) {
    return { animal: animalSlug, selected: [], matches: [], urgent_present: false, disclaimer: DISCLAIMER };
  }

  const animal = animalSlug
    ? await get('SELECT id, slug, name_en, name_ur FROM animals WHERE slug = ?', [animalSlug])
    : null;

  const placeholders = selected.map(() => '?').join(',');

  // One pass: candidate diseases for this animal, with matched-symptom
  // aggregates computed in SQL rather than row-by-row in JS.
  const rows = await all(
    `SELECT
        v.id, v.slug, v.name_en, v.name_ur, v.urgent,
        v.care_en, v.care_ur, v.vet_advice_en, v.vet_advice_ur,
        v.symptom_slugs, v.symptom_names_en, v.symptom_names_ur,
        m.matched,
        m.weighted,
        m.red_flags,
        m.matched_slugs
     FROM v_disease_full v
     JOIN (
        SELECT ds.disease_id                       AS disease_id,
               COUNT(*)                            AS matched,
               SUM(ds.weight)                      AS weighted,
               SUM(s.is_red_flag)                  AS red_flags,
               string_agg(s.slug, '|')           AS matched_slugs
          FROM disease_symptoms ds
          JOIN symptoms s ON s.id = ds.symptom_id
         WHERE s.slug IN (${placeholders})
         GROUP BY ds.disease_id
     ) m ON m.disease_id = v.id
     WHERE v.status = 'published'
       ${animal ? `AND EXISTS (SELECT 1 FROM disease_animals da
                                 WHERE da.disease_id = v.id AND da.animal_id = ?)` : ''}
     `,
    animal ? [...selected, animal.id] : selected
  );

  const matches = rows.map((r) => {
    const total = splitList(r.symptom_slugs).length || 1;
    const coverage = r.matched / total;
    const precision = r.matched / selected.length;

    // Blend both directions so a 2-of-2 hit does not automatically beat a
    // 4-of-5 hit, then give urgent conditions a small lift so a possible
    // emergency is not buried below a benign match of equal strength.
    let score = (0.6 * coverage + 0.4 * precision) * (1 + 0.08 * (r.red_flags || 0));
    if (r.urgent) score *= 1.12;
    score = Math.min(1, Number(score.toFixed(4)));

    return {
      slug: r.slug,
      name: { en: r.name_en, ur: r.name_ur || r.name_en },
      urgent: !!r.urgent,
      matched: r.matched,
      symptom_total: total,
      matched_symptoms: splitList(r.matched_slugs),
      red_flags: r.red_flags || 0,
      weighted_score: Number((r.weighted || 0).toFixed(2)),
      coverage: Number(coverage.toFixed(3)),
      precision: Number(precision.toFixed(3)),
      score,
      confidence: confidenceBand(score, r.matched),
      care: { en: r.care_en, ur: r.care_ur },
      vet_advice: { en: r.vet_advice_en, ur: r.vet_advice_ur },
    };
  });

  // Primary ordering mirrors the page: most symptoms matched, urgent first.
  matches.sort((a, b) =>
    b.matched - a.matched ||
    Number(b.urgent) - Number(a.urgent) ||
    b.score - a.score ||
    a.name.en.localeCompare(b.name.en)
  );

  const trimmed = matches.slice(0, limit);

  return {
    animal: animal ? { slug: animal.slug, name: { en: animal.name_en, ur: animal.name_ur } } : null,
    selected,
    selected_count: selected.length,
    match_count: matches.length,
    matches: trimmed,
    urgent_present: trimmed.some((m) => m.urgent),
    red_flag_selected: (await get(
      `SELECT COUNT(*) c FROM symptoms WHERE is_red_flag = 1 AND slug IN (${placeholders})`,
      selected
    )).c,
    disclaimer: DISCLAIMER,
  };
}

module.exports = { match, DISCLAIMER };
