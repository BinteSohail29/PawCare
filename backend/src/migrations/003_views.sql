-- ===========================================================================
-- PawCare :: 003_views
-- Read-side helpers. Views keep the route handlers free of repeated joins.
-- ===========================================================================

-- One row per disease with its animals and symptoms pre-aggregated.
CREATE VIEW IF NOT EXISTS v_disease_full AS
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
  (SELECT group_concat(a.slug,     '|') FROM disease_animals da
     JOIN animals a ON a.id = da.animal_id
    WHERE da.disease_id = d.id)                          AS animal_slugs,
  (SELECT group_concat(a.name_en,  '|') FROM disease_animals da
     JOIN animals a ON a.id = da.animal_id
    WHERE da.disease_id = d.id)                          AS animal_names_en,
  (SELECT group_concat(COALESCE(a.name_ur, a.name_en), '|') FROM disease_animals da
     JOIN animals a ON a.id = da.animal_id
    WHERE da.disease_id = d.id)                          AS animal_names_ur,
  (SELECT group_concat(s.slug,     '|') FROM disease_symptoms ds
     JOIN symptoms s ON s.id = ds.symptom_id
    WHERE ds.disease_id = d.id)                          AS symptom_slugs,
  (SELECT group_concat(s.name_en,  '|') FROM disease_symptoms ds
     JOIN symptoms s ON s.id = ds.symptom_id
    WHERE ds.disease_id = d.id)                          AS symptom_names_en,
  (SELECT group_concat(COALESCE(s.name_ur, s.name_en), '|') FROM disease_symptoms ds
     JOIN symptoms s ON s.id = ds.symptom_id
    WHERE ds.disease_id = d.id)                          AS symptom_names_ur
FROM diseases d;

-- Disease counts per animal, for the category tiles on the home page.
CREATE VIEW IF NOT EXISTS v_animal_counts AS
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
CREATE VIEW IF NOT EXISTS v_symptom_popularity AS
SELECT
  s.slug, s.name_en, s.name_ur,
  (SELECT COUNT(*) FROM disease_symptoms ds WHERE ds.symptom_id = s.id) AS disease_links
FROM symptoms s
ORDER BY disease_links DESC;
