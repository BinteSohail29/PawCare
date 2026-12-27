-- ===========================================================================
-- PawCare :: 003_views
-- Read-side helpers. Views keep the route handlers free of repeated joins.
-- ===========================================================================

-- One row per disease with its animals and symptoms pre-aggregated.
CREATE OR REPLACE VIEW v_disease_full WITH (security_invoker = true) AS
SELECT
  d.id,
  d.slug,
  d.name_en,
  d.name_ur,
  d.urgent,
  d.status,
  d.cause_en,      d.cause_ur,
  d.prevention_en, d.prevention_ur,
  d.care_en,       d.care_ur,
  d.vet_advice_en, d.vet_advice_ur,
  d.view_count,
  d.created_at,
  d.updated_at,
  (SELECT string_agg(a.slug, '|' ORDER BY a.sort_order, a.id) FROM disease_animals da
     JOIN animals a ON a.id = da.animal_id
    WHERE da.disease_id = d.id)                          AS animal_slugs,
  (SELECT string_agg(a.name_en, '|' ORDER BY a.sort_order, a.id) FROM disease_animals da
     JOIN animals a ON a.id = da.animal_id
    WHERE da.disease_id = d.id)                          AS animal_names_en,
  (SELECT string_agg(COALESCE(a.name_ur, a.name_en), '|' ORDER BY a.sort_order, a.id) FROM disease_animals da
     JOIN animals a ON a.id = da.animal_id
    WHERE da.disease_id = d.id)                          AS animal_names_ur,
  (SELECT string_agg(s.slug, '|' ORDER BY s.id) FROM disease_symptoms ds
     JOIN symptoms s ON s.id = ds.symptom_id
    WHERE ds.disease_id = d.id)                          AS symptom_slugs,
  (SELECT string_agg(s.name_en, '|' ORDER BY s.id) FROM disease_symptoms ds
     JOIN symptoms s ON s.id = ds.symptom_id
    WHERE ds.disease_id = d.id)                          AS symptom_names_en,
  (SELECT string_agg(COALESCE(s.name_ur, s.name_en), '|' ORDER BY s.id) FROM disease_symptoms ds
     JOIN symptoms s ON s.id = ds.symptom_id
    WHERE ds.disease_id = d.id)                          AS symptom_names_ur
FROM diseases d;

-- Disease counts per animal, for the category tiles on the home page.
CREATE OR REPLACE VIEW v_animal_counts WITH (security_invoker = true) AS
SELECT
  a.id, a.slug, a.name_en, a.name_ur, a.sort_order,
  COUNT(da.disease_id) AS disease_count,
  SUM(CASE WHEN d.urgent = 1 THEN 1 ELSE 0 END) AS urgent_count
FROM animals a
LEFT JOIN disease_animals da ON da.animal_id = a.id
LEFT JOIN diseases d        ON d.id = da.disease_id AND d.status = 'published'
WHERE a.is_active = 1
GROUP BY a.id
ORDER BY a.sort_order;

-- Most-reported symptoms across logged symptom checks.
CREATE OR REPLACE VIEW v_symptom_popularity WITH (security_invoker = true) AS
SELECT
  s.slug, s.name_en, s.name_ur,
  (SELECT COUNT(*) FROM disease_symptoms ds WHERE ds.symptom_id = s.id) AS disease_links
FROM symptoms s
ORDER BY disease_links DESC;
