-- ===========================================================================
-- PawCare :: 001_init
-- Core content, people, messaging, telemetry and audit tables.
-- SQLite dialect, written to port to PostgreSQL with minimal edits
-- (INTEGER PRIMARY KEY -> BIGSERIAL, strftime -> now()).
-- ===========================================================================

-- ---------------------------------------------------------------- animals --
CREATE TABLE IF NOT EXISTS animals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT    NOT NULL UNIQUE,
  name_en     TEXT    NOT NULL,
  name_ur     TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_animals_sort ON animals (sort_order);

-- --------------------------------------------------------------- symptoms --
CREATE TABLE IF NOT EXISTS symptoms (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT    NOT NULL UNIQUE,
  name_en     TEXT    NOT NULL,
  name_ur     TEXT,
  -- 0 = ordinary sign, 1 = red-flag sign that should escalate a match
  is_red_flag INTEGER NOT NULL DEFAULT 0 CHECK (is_red_flag IN (0,1)),
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_symptoms_name_en ON symptoms (name_en);

-- --------------------------------------------------------------- diseases --
CREATE TABLE IF NOT EXISTS diseases (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  slug            TEXT    NOT NULL UNIQUE,
  name_en         TEXT    NOT NULL,
  name_ur         TEXT,
  urgent          INTEGER NOT NULL DEFAULT 0 CHECK (urgent IN (0,1)),
  cause_en        TEXT,
  cause_ur        TEXT,
  prevention_en   TEXT,
  prevention_ur   TEXT,
  care_en         TEXT,
  care_ur         TEXT,
  vet_advice_en   TEXT,
  vet_advice_ur   TEXT,
  -- editorial workflow so an admin can stage content before it goes live
  status          TEXT    NOT NULL DEFAULT 'published'
                  CHECK (status IN ('draft','published','archived')),
  view_count      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_diseases_status ON diseases (status);
CREATE INDEX IF NOT EXISTS idx_diseases_urgent ON diseases (urgent);

-- ------------------------------------------------------- join: animals ↔ --
CREATE TABLE IF NOT EXISTS disease_animals (
  disease_id INTEGER NOT NULL REFERENCES diseases(id) ON DELETE CASCADE,
  animal_id  INTEGER NOT NULL REFERENCES animals(id)  ON DELETE CASCADE,
  PRIMARY KEY (disease_id, animal_id)
);
CREATE INDEX IF NOT EXISTS idx_da_animal ON disease_animals (animal_id);

-- ------------------------------------------------------ join: symptoms ↔ --
CREATE TABLE IF NOT EXISTS disease_symptoms (
  disease_id INTEGER NOT NULL REFERENCES diseases(id) ON DELETE CASCADE,
  symptom_id INTEGER NOT NULL REFERENCES symptoms(id) ON DELETE CASCADE,
  -- relative diagnostic weight, used by the symptom matcher
  weight     REAL    NOT NULL DEFAULT 1.0 CHECK (weight > 0),
  PRIMARY KEY (disease_id, symptom_id)
);
CREATE INDEX IF NOT EXISTS idx_ds_symptom ON disease_symptoms (symptom_id);

-- ------------------------------------------------------------ ui strings --
-- Mirrors the page's U / PH translation maps so copy is editable server-side.
CREATE TABLE IF NOT EXISTS ui_strings (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  string_key  TEXT    NOT NULL,
  lang        TEXT    NOT NULL CHECK (lang IN ('en','ur')),
  value       TEXT    NOT NULL,
  kind        TEXT    NOT NULL DEFAULT 'label'
              CHECK (kind IN ('label','placeholder')),
  updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (string_key, lang, kind)
);

-- ------------------------------------------------------------------ vets --
CREATE TABLE IF NOT EXISTS vets (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  clinic_type   TEXT    NOT NULL DEFAULT 'clinic'
                CHECK (clinic_type IN ('clinic','hospital','mobile','livestock')),
  address       TEXT,
  city          TEXT,
  region        TEXT,
  country       TEXT    NOT NULL DEFAULT 'PK',
  phone         TEXT,
  whatsapp      TEXT,
  email         TEXT,
  lat           REAL    NOT NULL CHECK (lat BETWEEN -90  AND 90),
  lng           REAL    NOT NULL CHECK (lng BETWEEN -180 AND 180),
  open_24h      INTEGER NOT NULL DEFAULT 0 CHECK (open_24h IN (0,1)),
  treats_large_animals INTEGER NOT NULL DEFAULT 0 CHECK (treats_large_animals IN (0,1)),
  is_verified   INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0,1)),
  is_active     INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  notes         TEXT,
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
-- Coarse bounding-box prefilter before the exact haversine pass.
CREATE INDEX IF NOT EXISTS idx_vets_bbox   ON vets (lat, lng);
CREATE INDEX IF NOT EXISTS idx_vets_active ON vets (is_active);

-- ------------------------------------------------------- contact inbox ----
CREATE TABLE IF NOT EXISTS contact_messages (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  public_id    TEXT    NOT NULL UNIQUE,
  name         TEXT    NOT NULL,
  email        TEXT    NOT NULL,
  message      TEXT    NOT NULL,
  lang         TEXT    NOT NULL DEFAULT 'en' CHECK (lang IN ('en','ur')),
  status       TEXT    NOT NULL DEFAULT 'new'
               CHECK (status IN ('new','read','replied','spam','archived')),
  -- the raw IP is never stored, only a salted one-way hash for rate limiting
  ip_hash      TEXT,
  user_agent   TEXT,
  visitor_id   TEXT,
  spam_score   REAL    NOT NULL DEFAULT 0,
  replied_at   TEXT,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_msg_status  ON contact_messages (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_msg_created ON contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_msg_iphash  ON contact_messages (ip_hash, created_at);

-- ----------------------------------------------------------------- users --
CREATE TABLE IF NOT EXISTS users (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  email          TEXT    NOT NULL UNIQUE,
  password_hash  TEXT    NOT NULL,
  name           TEXT,
  role           TEXT    NOT NULL DEFAULT 'editor'
                 CHECK (role IN ('admin','editor','viewer')),
  is_active      INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  failed_logins  INTEGER NOT NULL DEFAULT 0,
  locked_until   TEXT,
  last_login_at  TEXT,
  created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Refresh tokens are stored hashed; the plaintext only ever lives in a cookie.
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT    NOT NULL UNIQUE,
  expires_at  TEXT    NOT NULL,
  revoked_at  TEXT,
  user_agent  TEXT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_rt_user ON refresh_tokens (user_id);

-- ------------------------------------------------------------ telemetry ---
-- Every symptom check, so the most-searched signs can be reported on.
CREATE TABLE IF NOT EXISTS symptom_checks (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  animal_id       INTEGER REFERENCES animals(id) ON DELETE SET NULL,
  symptom_slugs   TEXT    NOT NULL,          -- JSON array
  symptom_count   INTEGER NOT NULL DEFAULT 0,
  top_disease_id  INTEGER REFERENCES diseases(id) ON DELETE SET NULL,
  match_count     INTEGER NOT NULL DEFAULT 0,
  had_urgent      INTEGER NOT NULL DEFAULT 0 CHECK (had_urgent IN (0,1)),
  lang            TEXT    NOT NULL DEFAULT 'en',
  visitor_id      TEXT,
  created_at      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_sc_created ON symptom_checks (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sc_animal  ON symptom_checks (animal_id);

CREATE TABLE IF NOT EXISTS page_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type  TEXT    NOT NULL,
  path        TEXT,
  ref         TEXT,
  lang        TEXT,
  entity      TEXT,
  entity_id   TEXT,
  visitor_id  TEXT,
  ip_hash     TEXT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_pe_type    ON page_events (event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pe_created ON page_events (created_at DESC);

-- ------------------------------------------------------------ audit log ---
CREATE TABLE IF NOT EXISTS audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action     TEXT    NOT NULL,
  entity     TEXT,
  entity_id  TEXT,
  meta       TEXT,
  ip_hash    TEXT,
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log (created_at DESC);

-- ----------------------------------------------------------- app metadata --
CREATE TABLE IF NOT EXISTS app_meta (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
