-- ===========================================================================
-- PawCare :: 002_search
-- One lower-cased document per disease (names, symptoms, causes, English and
-- Urdu), rebuilt by the seeder and after every admin edit. The library is a
-- few dozen rows, so a word scan over this is instant and, unlike a language
-- dictionary, treats Urdu and English the same.
-- ===========================================================================
CREATE TABLE IF NOT EXISTS disease_search (
  disease_id BIGINT PRIMARY KEY REFERENCES diseases(id) ON DELETE CASCADE,
  doc        TEXT NOT NULL
);
