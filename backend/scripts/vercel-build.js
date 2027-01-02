#!/usr/bin/env node
'use strict';
/**
 * Deployment build: writes the public site to dist/ and brings the production
 * database up to date. The root index.html is only read, never changed.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const pub = path.join(root, 'public');
const { buildPages, fromSeed, fromDatabase } = require('./build-pages');

// Follows the project's own domain as soon as one is connected in Vercel.
const site = 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'pawcare-kappa-six.vercel.app');

const TITLE = 'PawCare: pet and farm animal diseases, signs and vet finder (English, Urdu)';
const ABOUT = 'Spot early signs of disease in pets and farm animals, learn safe first care, ' +
  'and find a vet near you. Free, in English and Urdu.';

/** Replaces text that must be there exactly once, so a changed page fails loudly. */
function swap(html, from, to) {
  if (html.split(from).length !== 2) throw new Error('index.html: expected exactly one ' + from.slice(0, 60));
  return html.replace(from, () => to);
}

/** The home page: index.html plus what search engines and sharing need. */
function buildHome(diseases) {
  let html = fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8');

  // The hero photo is most of the page's weight. As a file it loads beside the
  // text instead of before it, and the browser keeps it for the next visit.
  const photo = html.match(/url\(data:image\/jpeg;base64,([A-Za-z0-9+/=]+)\)/);
  if (!photo) throw new Error('index.html has no embedded hero photo');
  const bytes = Buffer.from(photo[1], 'base64');
  const hero = `/hero-${crypto.createHash('sha1').update(bytes).digest('hex').slice(0, 10)}.jpg`;
  fs.writeFileSync(path.join(dist, hero), bytes);
  html = swap(html, photo[0], `url(${hero})`);

  html = swap(html, '<title>PawCare – Animal Health & Care</title>', `<title>${TITLE}</title>`);
  // Plain links that exist before any script runs. The page's own script
  // replaces them with its cards.
  html = swap(html, '<div class="grid" id="list"></div>', '<div class="grid" id="list">' +
    diseases.map((d) => `<a class="glass card" href="/diseases/${d.slug}">${d.name_en.replace(/&/g, '&amp;')}</a>`).join('') + '</div>');
  const a = (href, text, more = '') => `<a href="${href}" style="color:inherit"${more}>${text}</a>`;
  html = swap(html, '</footer>', '<br>' + [a('/diseases', 'All disease pages'), a('/ur/diseases', 'بیماریوں کے صفحات', ' lang="ur"'),
    a('/about', 'About'), a('/privacy', 'Privacy'), a('#feedback', 'Give feedback', ' id="feedback-link"')].join(' · ') + '</footer>');

  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': site + '/#org', name: 'PawCare', url: site + '/', logo: site + '/share.jpg', description: ABOUT },
    { '@type': 'WebSite', name: 'PawCare', url: site + '/', inLanguage: ['en', 'ur'], description: ABOUT, publisher: { '@id': site + '/#org' } },
  ] };
  // The bridge must exist before the page's own script asks for its database.
  return swap(html, '</head>', `<meta name="description" content="${ABOUT}">
<link rel="canonical" href="${site}/">
<link rel="preload" as="image" href="${hero}" fetchpriority="high">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PawCare">
<meta property="og:title" content="PawCare – Animal Health &amp; Care">
<meta property="og:description" content="${ABOUT}">
<meta property="og:url" content="${site}/">
<meta property="og:image" content="${site}/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/pawcare-api-bridge.js"></script>
<script src="/pawcare-feedback.js" defer></script>
</head>`);
}

/** Writes every page from one set of content. */
function writeSite(content, source) {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });
  fs.writeFileSync(path.join(dist, 'index.html'), buildHome(content.diseases));
  for (const f of ['pawcare-api-bridge.js', 'pawcare-feedback.js', 'admin.html', 'share.jpg']) {
    fs.copyFileSync(path.join(pub, f), path.join(dist, f));
  }
  console.log(`[build] home page and ${buildPages({ dist, site, content })} pages written from the ${source}`);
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
    // Again from the live content, so edits show and a disease taken offline loses its page.
    writeSite(await fromDatabase({ all }), 'database');
    await buildClinics({ get, run });
  } finally { await close(); }
}

// The seed copy comes first, so the site is complete even without a database.
(async () => { writeSite(fromSeed(require('../data/seed.json')), 'seed file'); await updateDatabase(); })()
  .catch((err) => { console.error('[build] failed:', err.message); process.exit(1); });
