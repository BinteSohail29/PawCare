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

const OVERPASS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const CLINIC_TAGS = ['name', 'name:en', 'phone', 'contact:phone', 'website', 'contact:website',
  'opening_hours', 'emergency', 'addr:street', 'addr:city'];

/** Every veterinary clinic OpenStreetMap has in Pakistan, trimmed to what the page shows. */
async function downloadClinics() {
  const query = '[out:json][timeout:60];area["ISO3166-1"="PK"]["admin_level"="2"]->.pk;' +
    'nwr["amenity"="veterinary"](area.pk);out center tags;';
  const deadline = Date.now() + 150_000;
  for (let i = 0; Date.now() < deadline; i++) {
    const url = OVERPASS[i % OVERPASS.length];
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'User-Agent': 'PawCare/1.0 (https://github.com/BinteSohail29/PawCare)' },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(65_000),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const elements = (await res.json()).elements.map((e) => ({
        lat: e.lat ?? e.center?.lat,
        lon: e.lon ?? e.center?.lon,
        tags: Object.fromEntries(CLINIC_TAGS.filter((k) => e.tags?.[k]).map((k) => [k, e.tags[k]])),
      })).filter((e) => e.lat != null && e.lon != null);
      if (elements.length < 10) throw new Error('only ' + elements.length + ' results');
      return elements;
    } catch (err) {
      console.log('[build] clinics: ' + new URL(url).host + ': ' + err.message);
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
  return null;
}

/** Writes dist/clinics-pk.json, reusing the last good copy when the map servers are busy. */
async function buildClinics(db) {
  const fresh = await downloadClinics();
  let json = fresh && JSON.stringify({ source: 'OpenStreetMap contributors, ODbL', elements: fresh });
  if (json) {
    await db.run(`INSERT INTO app_meta (key, value) VALUES ('clinics_pk', ?)
      ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = pc_now()`, [json]);
  } else {
    json = (await db.get("SELECT value FROM app_meta WHERE key = 'clinics_pk'"))?.value;
  }
  if (!json) return console.warn('[build] no clinic list this time; the page will look clinics up live');
  fs.writeFileSync(path.join(dist, 'clinics-pk.json'), json);
  console.log(`[build] clinics: ${JSON.parse(json).elements.length} saved${fresh ? '' : ' (previous copy)'}`);
}

async function updateDatabase() {
  if (process.env.VERCEL && process.env.VERCEL_ENV !== 'production') {
    return console.log('[build] preview deployment: database left alone');
  }
  // Checked before loading the config, which refuses to run without secrets.
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    return console.warn('[build] no database connected yet: the site works, /api does not');
  }
  const { get, run, close } = require('../src/db');
  try {
    await require('../src/seed/migrate').migrate();
    // Seeding again would undo edits made through the admin API, so it runs
    // only on an empty database.
    if ((await get('SELECT COUNT(*) c FROM diseases')).c === 0) await require('../src/seed/seed').seed();
    else console.log('[build] content already loaded');
    await buildClinics({ get, run });
  } finally { await close(); }
}

(async () => { buildSite(); await updateDatabase(); })()
  .catch((err) => { console.error('[build] failed:', err.message); process.exit(1); });
