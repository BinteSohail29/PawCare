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
const { all, get, run, exec, tx } = require('../db');

async function migrate() {
  return tx(async () => {
    // Two deployments starting together must not both migrate.
    await get('SELECT pg_advisory_xact_lock(727001)');
    await exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      checksum   TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`);

    const dir = config.paths.migrations;
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
    const applied = new Map(
      (await all('SELECT name, checksum FROM schema_migrations')).map((r) => [r.name, r.checksum])
    );

    let count = 0;
    for (const file of files) {
      const sql = fs.readFileSync(path.join(dir, file), 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex').slice(0, 16);
      if (applied.has(file)) {
        if (applied.get(file) !== checksum) {
          console.warn(`[migrate] ! ${file} changed since it was applied. Add a new migration instead.`);
        }
        continue;
      }
      await exec(sql);
      await run('INSERT INTO schema_migrations (name, checksum) VALUES (?,?)', [file, checksum]);
      console.log(`[migrate] + ${file}`);
      count++;
    }
    console.log(`[migrate] done: ${count} new, ${files.length} total`);
  });
}

module.exports = { migrate };

if (require.main === module) {
  migrate()
    .catch((err) => { console.error('[migrate] failed:', err.message); process.exitCode = 1; })
    .finally(require('../db').close);
}
