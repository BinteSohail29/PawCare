#!/usr/bin/env node
'use strict';
/**
 * Forward-only migration runner. Every .sql file in src/migrations is applied
 * once, in filename order, inside a transaction, and recorded in
 * schema_migrations so a rerun is a no-op.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('../config');
const { db } = require('../db');

db.exec(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    name        TEXT PRIMARY KEY,
    checksum    TEXT NOT NULL,
    applied_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`);

function run() {
  const dir = config.paths.migrations;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();

  const applied = new Map(
    db.prepare('SELECT name, checksum FROM schema_migrations').all().map((r) => [r.name, r.checksum])
  );
  const record = db.prepare('INSERT INTO schema_migrations (name, checksum) VALUES (?,?)');

  let count = 0;
  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    const checksum = crypto.createHash('sha256').update(sql).digest('hex').slice(0, 16);

    if (applied.has(file)) {
      if (applied.get(file) !== checksum) {
        console.warn(`[migrate] ! ${file} changed since it was applied (checksum drift).`);
        console.warn('[migrate]   Add a new migration instead of editing an applied one.');
      } else {
        console.log(`[migrate] = ${file} (already applied)`);
      }
      continue;
    }

    try {
      db.transaction(() => {
        db.exec(sql);
        record.run(file, checksum);
      })();
      console.log(`[migrate] + ${file}`);
      count++;
    } catch (err) {
      // A single optional migration (e.g. FTS5 on a stripped SQLite build)
      // must not block the rest of the schema.
      if (/fts5|no such module/i.test(err.message)) {
        console.warn(`[migrate] ~ ${file} skipped: ${err.message}`);
        console.warn('[migrate]   Search will fall back to LIKE scanning.');
        continue;
      }
      console.error(`[migrate] x ${file} failed: ${err.message}`);
      process.exitCode = 1;
      return;
    }
  }

  console.log(`[migrate] done — ${count} new, ${files.length} total, db at ${config.paths.db}`);
}

run();
