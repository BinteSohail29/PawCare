'use strict';
/**
 * Single shared SQLite connection, configured for a web workload:
 *   WAL           concurrent readers while a writer is active
 *   foreign_keys  referential integrity actually enforced
 *   busy_timeout  short waits instead of immediate SQLITE_BUSY
 *
 * better-sqlite3 is synchronous, which for a read-mostly content API is a
 * feature: no connection pool, no await noise, and every statement is
 * prepared once and cached.
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('./config');

fs.mkdirSync(path.dirname(config.paths.db), { recursive: true });

const db = new Database(config.paths.db);

db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

/** Prepared-statement cache keyed by SQL text. */
const cache = new Map();
function prep(sql) {
  let stmt = cache.get(sql);
  if (!stmt) {
    stmt = db.prepare(sql);
    cache.set(sql, stmt);
  }
  return stmt;
}

const all = (sql, params = []) => prep(sql).all(params);
const get = (sql, params = []) => prep(sql).get(params);
const run = (sql, params = []) => prep(sql).run(params);

/** Wrap a function in a transaction. Nested calls reuse the outer one. */
const tx = (fn) => db.transaction(fn);

/** True when the FTS5 search table exists and is usable. */
let ftsChecked = false;
let ftsOk = false;
function hasFts() {
  if (!ftsChecked) {
    try {
      db.prepare('SELECT count(*) FROM diseases_fts').get();
      ftsOk = true;
    } catch {
      ftsOk = false;
    }
    ftsChecked = true;
  }
  return ftsOk;
}

/** Rebuild the full-text index from the content tables. */
function rebuildFts() {
  if (!hasFts()) return 0;
  const rows = all(`
    SELECT d.id, d.slug, d.name_en, d.name_ur, d.cause_en, d.cause_ur,
           (SELECT group_concat(s.name_en, ' ') FROM disease_symptoms ds
              JOIN symptoms s ON s.id = ds.symptom_id
             WHERE ds.disease_id = d.id) AS sy_en,
           (SELECT group_concat(COALESCE(s.name_ur, s.name_en), ' ') FROM disease_symptoms ds
              JOIN symptoms s ON s.id = ds.symptom_id
             WHERE ds.disease_id = d.id) AS sy_ur
      FROM diseases d`);

  const wipe = db.prepare('DELETE FROM diseases_fts');
  const ins = db.prepare(`
    INSERT INTO diseases_fts
      (name_en, name_ur, symptoms_en, symptoms_ur, cause_en, cause_ur, slug, disease_id)
    VALUES (?,?,?,?,?,?,?,?)`);

  db.transaction(() => {
    wipe.run();
    for (const r of rows) {
      ins.run(
        r.name_en || '', r.name_ur || '',
        r.sy_en || '', r.sy_ur || '',
        r.cause_en || '', r.cause_ur || '',
        r.slug, r.id
      );
    }
  })();

  return rows.length;
}

function close() {
  try { db.close(); } catch { /* already closed */ }
}

module.exports = { db, all, get, run, tx, prep, hasFts, rebuildFts, close };
