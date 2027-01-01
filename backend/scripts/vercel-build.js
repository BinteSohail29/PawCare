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
const { buildPages, fromSeed, fromDatabase } = require('./build-pages');

// Follows the project's own domain as soon as one is connected in Vercel.
const site = 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'pawcare-kappa-six.vercel.app');

function writePages(content, source) {
  console.log(`[build] ${buildPages({ dist, site, content })} disease pages written from the ${source}`);
}

function buildSite() {
  const html = fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8');
  const at = html.toLowerCase().lastIndexOf('</head>');
  if (at === -1) throw new Error('index.html has no </head>');
  // The bridge must exist before the page's own script asks for its database.
  // Search results and shared links take their text and picture from here.
  const about = 'Spot early signs of disease in pets and farm animals, learn safe first care, ' +
    'and find a vet near you. Free, in English and Urdu.';
  const title = 'PawCare – Animal Health & Care'.replace('&', '&amp;');
  const tag = `<meta name="description" content="${about}">
<link rel="canonical" href="${site}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PawCare">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:url" content="${site}/">
<meta property="og:image" content="${site}/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta name="twitter:card" content="summary_large_image">
<script src="/pawcare-api-bridge.js"></script>
`;
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });
  // Plain links, so visitors and search engines can reach the disease pages.
  const links = '<br><a href="/diseases" style="color:inherit">All disease pages</a> · ' +
    '<a href="/ur/diseases" lang="ur" style="color:inherit">بیماریوں کے صفحات</a>';
  const out = html.slice(0, at) + tag + html.slice(at);
  const foot = out.lastIndexOf('</footer>');
  if (foot === -1) throw new Error('index.html has no </footer>');
  fs.writeFileSync(path.join(dist, 'index.html'), out.slice(0, foot) + links + out.slice(foot));
  for (const f of ['pawcare-api-bridge.js', 'admin.html', 'share.jpg']) {
    fs.copyFileSync(path.join(pub, f), path.join(dist, f));
  }
  console.log('[build] site written to dist/');
  // Always present, even without a database; replaced below by the live content.
  writePages(fromSeed(require('../data/seed.json')), 'seed file');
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
  const { all, get, run, close } = require('../src/db');
  try {
    await require('../src/seed/migrate').migrate();
    // Seeding again would undo edits made through the admin API, so it runs
    // only on an empty database.
    if ((await get('SELECT COUNT(*) c FROM diseases')).c === 0) await require('../src/seed/seed').seed();
    else console.log('[build] content already loaded');
    // Start clean, so a disease taken offline in the database loses its pages.
    for (const dir of ['diseases', 'ur']) fs.rmSync(path.join(dist, dir), { recursive: true, force: true });
    writePages(await fromDatabase({ all }), 'database');
    await buildClinics({ get, run });
  } finally { await close(); }
}

(async () => { buildSite(); await updateDatabase(); })()
  .catch((err) => { console.error('[build] failed:', err.message); process.exit(1); });
