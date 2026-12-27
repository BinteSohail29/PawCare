#!/usr/bin/env node
'use strict';
/**
 * Deployment build: writes the public site to dist/ and brings the production
 * database up to date. The root index.html is only read, never changed.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const pub = path.join(root, 'public');

function buildSite() {
  const html = fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8');
  const at = html.toLowerCase().lastIndexOf('</head>');
  if (at === -1) throw new Error('index.html has no </head>');
  // The bridge must exist before the page's own script asks for its database.
  const tag = `<script src="/pawcare-api-bridge.js"></script>
`;
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });
  fs.writeFileSync(path.join(dist, 'index.html'), html.slice(0, at) + tag + html.slice(at));
  for (const f of ['pawcare-api-bridge.js', 'admin.html']) {
    fs.copyFileSync(path.join(pub, f), path.join(dist, f));
  }
  console.log('[build] site written to dist/');
}

async function updateDatabase() {
  if (process.env.VERCEL && process.env.VERCEL_ENV !== 'production') {
    return console.log('[build] preview deployment: database left alone');
  }
  // Checked before loading the config, which refuses to run without secrets.
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    return console.warn('[build] no database connected yet: the site works, /api does not');
  }
  const { get, close } = require('../src/db');
  try {
    await require('../src/seed/migrate').migrate();
    // Seeding again would undo edits made through the admin API, so it runs
    // only on an empty database.
    if ((await get('SELECT COUNT(*) c FROM diseases')).c === 0) await require('../src/seed/seed').seed();
    else console.log('[build] content already loaded');
  } finally { await close(); }
}

(async () => { buildSite(); await updateDatabase(); })()
  .catch((err) => { console.error('[build] failed:', err.message); process.exit(1); });
