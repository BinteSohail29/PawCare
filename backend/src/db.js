'use strict';
/**
 * PostgreSQL access (Supabase, Neon, or any Postgres 13+).
 *
 * The rest of the code writes SQL with `?` or `@name` placeholders and calls
 * all / get / run / insert. Inside tx(), those same calls automatically use
 * the transaction's connection, so services need no connection argument.
 */
const { AsyncLocalStorage } = require('async_hooks');
const { Pool, types } = require('pg');
const config = require('./config');

// COUNT(*) and BIGINT ids arrive as strings by default. Every value here is
// far below 2^53, so plain numbers are safe and match what clients expect.
types.setTypeParser(20, Number);
types.setTypeParser(1700, Number);

let pool;
function getPool() {
  if (pool) return pool;
  if (!config.database.url) {
    throw new Error('No database configured. Set DATABASE_URL (or POSTGRES_URL).');
  }
  const url = new URL(config.database.url);
  const local = ['localhost', '127.0.0.1', '::1'].includes(url.hostname) || url.searchParams.has('host');
  // pg reads sslmode from the URL and would override the options below.
  url.searchParams.delete('sslmode');
  url.searchParams.delete('supa');

  pool = new Pool({
    connectionString: url.toString(),
    // Serverless instances multiply; the provider's pooler does the real work.
    max: config.database.poolMax,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    // Always encrypted. Set DATABASE_CA_CERT to also verify the certificate.
    ssl: local ? false
      : config.database.caCert ? { ca: config.database.caCert }
        : { rejectUnauthorized: false },
  });
  pool.on('error', (err) => console.error('[db] idle connection error:', err.message));
  return pool;
}

const txStore = new AsyncLocalStorage();

/** Turn `?` / `@name` placeholders into $1..$n. Quoted text is left alone. */
const compiled = new Map();
function compile(sql) {
  let c = compiled.get(sql);
  if (c) return c;
  const names = [];
  let n = 0;
  const text = sql.replace(/'(?:[^']|'')*'|"[^"]*"|\?|@([a-zA-Z_]\w*)/g, (m, name) => {
    if (m === '?') return '$' + (++n);
    if (!name) return m;
    let i = names.indexOf(name);
    if (i === -1) i = names.push(name) - 1;
    return '$' + (i + 1);
  });
  c = { text, names };
  if (compiled.size < 500) compiled.set(sql, c);
  return c;
}

function query(sql, params = []) {
  const { text, names } = compile(sql);
  const values = Array.isArray(params) ? params : names.map((k) => params[k] ?? null);
  return (txStore.getStore() || getPool()).query(text, values.map((v) => (v === undefined ? null : v)));
}

const all = async (sql, params) => (await query(sql, params)).rows;
const get = async (sql, params) => (await query(sql, params)).rows[0];
const run = async (sql, params) => ({ changes: (await query(sql, params)).rowCount });
/** INSERT into a table with an `id` column; resolves to the new id. */
const insert = async (sql, params) => (await query(sql + ' RETURNING id', params)).rows[0]?.id;

/** Run fn in a transaction. Nested calls reuse the outer one. */
async function tx(fn) {
  if (txStore.getStore()) return fn();
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await txStore.run(client, fn);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/** Execute a multi-statement script exactly as written (migrations). */
const exec = (sql) => (txStore.getStore() || getPool()).query(sql);

/**
 * Rebuild the bilingual search text: one lower-cased document per disease
 * holding names, symptoms and causes in English and Urdu.
 */
async function rebuildSearch() {
  return tx(async () => {
    await run('DELETE FROM disease_search');
    const { changes } = await run(`
      INSERT INTO disease_search (disease_id, doc)
      SELECT v.id, lower(concat_ws(' ', v.name_en, v.name_ur, v.symptom_names_en,
                                   v.symptom_names_ur, v.cause_en, v.cause_ur))
        FROM v_disease_full v`);
    return changes;
  });
}

async function close() {
  if (pool) await pool.end().catch(() => {});
  pool = undefined;
}

module.exports = { all, get, run, insert, tx, exec, rebuildSearch, close, compile };
