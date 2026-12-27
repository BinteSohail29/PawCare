#!/usr/bin/env node
'use strict';
/**
 * Create or reset an admin user.
 *
 *   node scripts/create-admin.js <email> [password] [name]
 *
 * With no password a strong one is generated and printed once. The password is
 * never stored in plain text and never written to the log.
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../src/config');
const { get, run, close } = require('../src/db');

async function main() {
  const [email, passwordArg, ...nameParts] = process.argv.slice(2);

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    console.error('usage: node scripts/create-admin.js <email> [password] [name]');
    process.exit(2);
  }

  const password = passwordArg || crypto.randomBytes(12).toString('base64url');
  if (password.length < 10) {
    console.error('password must be at least 10 characters');
    process.exit(2);
  }

  const name = nameParts.join(' ') || null;
  const hash = await bcrypt.hash(password, config.auth.bcryptRounds);
  const existing = await get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);

  if (existing) {
    await run(`UPDATE users SET password_hash = ?, role = 'admin', is_active = 1,
            failed_logins = 0, locked_until = NULL, name = COALESCE(?, name)
          WHERE id = ?`, [hash, name, existing.id]);
    console.log(`updated existing admin: ${email}`);
  } else {
    await run(`INSERT INTO users (email, password_hash, name, role) VALUES (?,?,?,'admin')`,
      [email.toLowerCase(), hash, name]);
    console.log(`created admin: ${email}`);
  }

  if (!passwordArg) {
    console.log('\n  generated password: ' + password);
    console.log('  Store it in a password manager now — it is not shown again.\n');
  }
}

main().catch((err) => { console.error(err.message); process.exitCode = 1; }).finally(close);
