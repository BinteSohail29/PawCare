-- ===========================================================================
-- PawCare :: 002_search
-- Full-text search over disease content in BOTH languages, kept in sync with
-- the diseases table by triggers. The API falls back to LIKE scanning if this
-- migration could not be applied (older SQLite builds without FTS5).
-- ===========================================================================

CREATE VIRTUAL TABLE IF NOT EXISTS diseases_fts USING fts5(
  name_en,
  name_ur,
  symptoms_en,
  symptoms_ur,
  cause_en,
  cause_ur,
  slug UNINDEXED,
  disease_id UNINDEXED,
  tokenize = 'unicode61 remove_diacritics 2'
);

-- Rebuilt wholesale by the seeder and by admin writes, which keeps the
-- trigger surface small and avoids partial-row drift on multi-table edits.
CREATE TABLE IF NOT EXISTS fts_state (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TRIGGER IF NOT EXISTS trg_diseases_fts_delete
AFTER DELETE ON diseases BEGIN
  DELETE FROM diseases_fts WHERE disease_id = old.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_diseases_touch
AFTER UPDATE ON diseases BEGIN
  UPDATE diseases
     SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
   WHERE id = new.id AND old.updated_at = new.updated_at;
END;
