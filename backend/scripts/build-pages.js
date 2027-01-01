'use strict';
/**
 * Writes one plain HTML page per disease, in English and Urdu, plus the two
 * index pages, sitemap.xml and robots.txt. The home page shows diseases in a
 * pop-up, which search engines cannot list; these pages have their own address.
 *
 *   /diseases            /ur/diseases
 *   /diseases/<slug>     /ur/diseases/<slug>
 */
const fs = require('fs');
const path = require('path');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// "<" is escaped so no text can close the script tag around the JSON.
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const TEXT = {
  en: {
    dir: 'ltr', prefix: '', other: 'ur', otherName: 'اردو', sep: ', ',
    home: 'Home', library: 'Disease Library', symptomGuide: 'Symptom Guide', findVet: 'Find a vet',
    checkSymptoms: 'Check symptoms', symptoms: 'Symptoms', cause: 'Causes', prevention: 'Prevention',
    care: 'Initial care', vet: 'When to see a vet', urgent: 'Urgent',
    emergency: 'Emergency: contact a vet immediately.', related: 'Other diseases in the same animals',
    title: (d) => `${d.name}: symptoms, first care and when to see a vet | PawCare`,
    desc: (d) => `${d.name} in ${d.animalNames.join(', ').toLowerCase()}. Signs: ${d.symptomNames.join(', ').toLowerCase()}. First care, prevention and when to call a vet.`,
    listTitle: 'Animal diseases: symptoms and first care | PawCare',
    listDesc: (n) => `${n} common diseases of pets and farm animals, with symptoms, safe first care, prevention and when to see a vet. Free, in English and Urdu.`,
    listLead: 'Choose a disease to read its symptoms, first care and when to see a vet.',
    note: 'Information only, not a veterinary diagnosis. Always consult a licensed veterinarian.',
  },
  ur: {
    dir: 'rtl', prefix: '/ur', other: 'en', otherName: 'English', sep: '، ',
    home: 'ہوم', library: 'بیماریوں کی لائبریری', symptomGuide: 'علامات گائیڈ', findVet: 'ڈاکٹر تلاش کریں',
    checkSymptoms: 'علامات چیک کریں', symptoms: 'علامات', cause: 'وجوہات', prevention: 'احتیاط',
    care: 'ابتدائی دیکھ بھال', vet: 'ڈاکٹر کو کب دکھائیں', urgent: 'ہنگامی',
    emergency: 'ہنگامی حالت: فوراً ڈاکٹر سے رابطہ کریں۔', related: 'انہی جانوروں کی دوسری بیماریاں',
    title: (d) => `${d.name}: علامات، ابتدائی دیکھ بھال اور ڈاکٹر کو کب دکھائیں | PawCare`,
    desc: (d) => `${d.name} (${d.animalNames.join('، ')})۔ علامات: ${d.symptomNames.join('، ')}۔ ابتدائی دیکھ بھال، احتیاط اور ڈاکٹر کو کب دکھائیں۔`,
    listTitle: 'جانوروں کی بیماریاں: علامات اور ابتدائی دیکھ بھال | PawCare',
    listDesc: (n) => `پالتو اور فارمی جانوروں کی ${n} عام بیماریاں: علامات، محفوظ ابتدائی دیکھ بھال، احتیاط اور ڈاکٹر کو کب دکھائیں۔ مفت، اردو اور انگریزی میں۔`,
    listLead: 'علامات، ابتدائی دیکھ بھال اور ڈاکٹر کو کب دکھانا ہے، یہ جاننے کے لیے بیماری منتخب کریں۔',
    note: 'صرف معلومات، یہ ڈاکٹر کی تشخیص نہیں۔ ہمیشہ لائسنس یافتہ ڈاکٹر سے مشورہ کریں۔',
  },
};

const CSS = `:root{--bg:#0a0e0c;--card:#121915;--tx:#f3efe6;--mu:#b9b4a6;--ac:#e3b25b;--ac2:#f2cf8a;--wa:#ff8a78;--bd:rgba(255,255,255,.14);color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(120% 60% at 20% 0,#1d2a1f,var(--bg) 70%) no-repeat var(--bg);color:var(--tx);font:17px/1.7 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--ac2)}
nav{display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px;padding:12px 20px;border-bottom:1px solid var(--bd)}
nav a{color:var(--tx);text-decoration:none;font-size:15px;padding:8px 0}
nav a:hover{color:var(--ac2)}
nav .logo{font:700 20px "Playfair Display",Georgia,serif;color:var(--ac);margin-inline-end:auto}
main{max-width:760px;margin:0 auto;padding:28px 20px 60px}
.path{font-size:14px;color:var(--mu)}
h1{font:700 clamp(30px,6vw,44px)/1.2 "Playfair Display",Georgia,serif;margin:14px 0 12px;overflow-wrap:anywhere}
h2{font:600 22px/1.4 "Playfair Display",Georgia,serif;color:var(--ac2);margin:32px 0 6px}
p{margin:0 0 12px}ul{margin:0;padding-inline-start:22px}li{margin:4px 0}
.tag{display:inline-block;border:1px solid var(--bd);border-radius:99px;padding:2px 12px;font-size:14px;margin-inline-end:6px;color:var(--ac2)}
.urg{border-color:var(--wa);color:var(--wa)}
.alert{border:1px solid var(--wa);color:var(--wa);border-radius:10px;padding:12px 16px;margin:18px 0 0}
.btns{display:flex;flex-wrap:wrap;gap:12px;margin:34px 0 0}
.btn{background:var(--ac);color:#1b1608;font-weight:600;text-decoration:none;border-radius:99px;padding:11px 24px}
.btn.g{background:transparent;color:var(--tx);border:1px solid var(--bd)}
.note{color:var(--mu);font-size:15px;margin-top:28px;padding-top:18px;border-top:1px solid var(--bd)}
:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
[dir=rtl] body,[dir=rtl] h1,[dir=rtl] h2{font-family:"Noto Naskh Arabic",serif}
[dir=rtl] body{font-size:19px;line-height:1.9}[dir=rtl] h1,[dir=rtl] h2{line-height:1.6}`;

/** The seed file and the database name their fields alike; joins differ. */
function fromSeed(seed) {
  const by = (list) => new Map(list.map((x) => [x.slug, x]));
  const symptoms = by(seed.symptoms);
  return {
    animals: seed.animals,
    diseases: seed.diseases.map((d) => ({ ...d, symptoms: d.symptoms.map((s) => symptoms.get(s)) })),
  };
}

async function fromDatabase({ all }) {
  const split = (s) => (s ? s.split('|') : []);
  return {
    animals: await all('SELECT slug, name_en, name_ur FROM animals WHERE is_active = 1 ORDER BY sort_order'),
    diseases: (await all("SELECT * FROM v_disease_full WHERE status = 'published' ORDER BY id")).map((d) => ({
      ...d,
      animals: split(d.animal_slugs),
      symptoms: split(d.symptom_names_en).map((name_en, i) => ({ name_en, name_ur: split(d.symptom_names_ur)[i] })),
    })),
  };
}

function buildPages({ dist, site, content }) {
  const { animals } = content;
  // Slugs become folder names and addresses.
  const diseases = content.diseases.filter((d) => /^[a-z0-9-]+$/.test(d.slug));
  const pick = (row, field, lang) => row[`${field}_${lang}`] || row[`${field}_en`] || '';

  const view = (d, lang) => ({
    slug: d.slug,
    urgent: !!d.urgent,
    animals: d.animals,
    name: pick(d, 'name', lang),
    animalNames: animals.filter((a) => d.animals.includes(a.slug)).map((a) => pick(a, 'name', lang)),
    symptomNames: d.symptoms.map((s) => pick(s, 'name', lang)),
    cause: pick(d, 'cause', lang),
    prevention: pick(d, 'prevention', lang),
    care: pick(d, 'care', lang),
    vet: pick(d, 'vet_advice', lang),
  });

  function page({ lang, rest, title, desc, body, ld, slug }) {
    const t = TEXT[lang];
    const url = (l) => `${site}${TEXT[l].prefix}${rest}`;
    return `<!doctype html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(lang)}">
<link rel="alternate" hreflang="en" href="${url('en')}">
<link rel="alternate" hreflang="ur" href="${url('ur')}">
<link rel="alternate" hreflang="x-default" href="${url('en')}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="PawCare">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:image" content="${site}/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&amp;family=Inter:wght@400;600${lang === 'ur' ? '&amp;family=Noto+Naskh+Arabic:wght@400;700' : ''}&amp;display=swap">
<style>${CSS}</style>
${jsonLd(ld)}
<script>try{localStorage.setItem('pc_lang','${lang}')}catch(e){}</script>
<script src="/pawcare-api-bridge.js" defer></script>${slug ? `
<script>addEventListener('load',function(){window.PawCareAPI&&PawCareAPI.track('disease_view',{entity:'disease',entity_id:'${slug}'})})</script>` : ''}
</head>
<body>
<nav><a class="logo" href="/">🐾 PawCare</a><a href="${t.prefix}/diseases">${t.library}</a><a href="/#symptoms">${t.symptomGuide}</a><a href="/#vet">${t.findVet}</a><a href="${TEXT[t.other].prefix}${rest}" hreflang="${t.other}" lang="${t.other}">${t.otherName}</a></nav>
<main>
${body}
<p class="note">${t.note}</p>
</main>
</body>
</html>
`;
  }

  const crumbs = (items) => ({
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  });

  function diseasePage(row, lang) {
    const t = TEXT[lang];
    const d = view(row, lang);
    const rest = `/diseases/${d.slug}`;
    const title = t.title(d);
    const desc = t.desc(d);
    const related = diseases
      .filter((x) => x.slug !== d.slug && x.animals.some((a) => d.animals.includes(a)))
      .sort((a, b) => b.animals.filter((x) => d.animals.includes(x)).length
                    - a.animals.filter((x) => d.animals.includes(x)).length)
      .slice(0, 6);
    const part = (heading, text) => (text ? `<h2>${heading}</h2>\n<p>${esc(text)}</p>\n` : '');
    const body = `<p class="path"><a href="/">${t.home}</a> › <a href="${t.prefix}/diseases">${t.library}</a></p>
<h1>${esc(d.name)}</h1>
<div>${d.animalNames.map((a) => `<span class="tag">${esc(a)}</span>`).join('')}${d.urgent ? `<span class="tag urg">${t.urgent}</span>` : ''}</div>
${d.urgent ? `<p class="alert">${t.emergency}</p>\n` : ''}<h2>${t.symptoms}</h2>
<ul>${d.symptomNames.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
${part(t.vet, d.vet)}${part(t.care, d.care)}${part(t.cause, d.cause)}${part(t.prevention, d.prevention)}<div class="btns"><a class="btn" href="/#vet">${t.findVet}</a><a class="btn g" href="/#symptoms">${t.checkSymptoms}</a></div>
${related.length ? `<h2>${t.related}</h2>\n<ul>${related.map((r) => `<li><a href="${t.prefix}/diseases/${r.slug}">${esc(pick(r, 'name', lang))}</a></li>`).join('')}</ul>` : ''}`;
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', name: d.name, description: desc, inLanguage: lang, url: `${site}${t.prefix}${rest}`,
          isPartOf: { '@type': 'WebSite', name: 'PawCare', url: `${site}/` } },
        crumbs([[t.home, `${site}/`], [t.library, `${site}${t.prefix}/diseases`], [d.name, `${site}${t.prefix}${rest}`]]),
      ],
    };
    return page({ lang, rest, title, desc, body, ld, slug: d.slug });
  }

  function listPage(lang) {
    const t = TEXT[lang];
    const desc = t.listDesc(diseases.length);
    const body = `<h1>${t.library}</h1>
<p>${t.listLead}</p>
${animals.map((a) => {
    const rows = diseases.filter((d) => d.animals.includes(a.slug));
    return rows.length ? `<h2>${esc(pick(a, 'name', lang))}</h2>
<ul>${rows.map((d) => `<li><a href="${t.prefix}/diseases/${d.slug}">${esc(pick(d, 'name', lang))}</a>${d.urgent ? ` <span class="tag urg">${t.urgent}</span>` : ''}</li>`).join('')}</ul>` : '';
  }).join('\n')}`;
    const ld = { '@context': 'https://schema.org',
      ...crumbs([[t.home, `${site}/`], [t.library, `${site}${t.prefix}/diseases`]]) };
    return page({ lang, rest: '/diseases', title: t.listTitle, desc, body, ld });
  }

  const write = (rel, text) => {
    const file = path.join(dist, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  };

  for (const lang of ['en', 'ur']) {
    const base = TEXT[lang].prefix.slice(1);
    write(path.join(base, 'diseases', 'index.html'), listPage(lang));
    for (const d of diseases) write(path.join(base, 'diseases', d.slug, 'index.html'), diseasePage(d, lang));
  }

  const entry = (rest, lastmod) => ['en', 'ur'].map((lang) => `<url><loc>${site}${TEXT[lang].prefix}${rest}</loc>${
    lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${
    ['en', 'ur'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${site}${TEXT[l].prefix}${rest}"/>`).join('')
  }</url>`).join('\n');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${site}/</loc></url>
${entry('/diseases')}
${diseases.map((d) => entry(`/diseases/${d.slug}`, (d.updated_at || '').slice(0, 10))).join('\n')}
</urlset>
`);
  write('robots.txt', `User-agent: *\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
  return diseases.length * 2 + 2;
}

module.exports = { buildPages, fromSeed, fromDatabase };
