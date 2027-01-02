'use strict';
/**
 * Writes the plain HTML pages that search engines and AI assistants can read,
 * in English and, under /ur, in Urdu:
 *
 *   /diseases   /diseases/<slug>   /animals/<slug>   /about   /privacy
 *
 * plus sitemap.xml, robots.txt, llms.txt and 404.html. Headings are the
 * questions people ask, and the answer is always the first thing below them.
 */
const fs = require('fs');
const path = require('path');
const { guides, updated: GUIDES_UPDATED } = require('../data/articles');
const SITE_PAGES = require('../data/site-pages');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// "<" is escaped so no text can close the script tag around the JSON.
const jsonLd = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const TEXT = {
  en: {
    dir: 'ltr', prefix: '', other: 'ur', otherName: 'اردو', sep: ', ',
    home: 'Home', library: 'Disease Library', symptomGuide: 'Symptom Guide', findVet: 'Find a vet',
    checkSymptoms: 'Check symptoms', urgent: 'Urgent', quick: 'In short',
    q: {
      signs: (n) => `What are the signs of ${n}?`,
      vet: (n) => `When should I see a vet for ${n}?`,
      dos: () => 'What should I do before the vet arrives?',
      donts: () => 'What should I not do?',
      cause: (n) => `What causes ${n}?`,
      spread: (n) => `What causes ${n}, and how does it spread?`,
      treat: (n) => `How do vets treat ${n}?`,
      prevent: (n) => `How can I prevent ${n}?`,
    },
    more: 'More questions', sources: 'Sources', updated: 'Last updated',
    about: 'About', privacy: 'Privacy', animalsNav: 'By animal',
    animalTitle: (a) => `${a} diseases: signs, first care and when to call a vet | PawCare`,
    animalH1: (a) => `${a} diseases and their signs`,
    animalDesc: (a, names) => `Common ${a.toLowerCase()} diseases with signs and when to see a vet: ${names.join(', ')}. In English and Urdu.`,
    animalLead: (a, n, u) => `PawCare covers ${n} common ${a.toLowerCase()} diseases.${u ? ` ${u} of them can be emergencies and are marked Urgent: call a vet immediately if you see those signs.` : ''}`,
    signsLabel: 'Signs', vetLabel: 'See a vet', readMore: (n) => `Read about ${n}`,
    nfTitle: 'Page not found | PawCare', nf: 'This page does not exist. It may have moved.',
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
    checkSymptoms: 'علامات چیک کریں', urgent: 'ہنگامی', quick: 'مختصر جواب',
    q: {
      signs: (n) => `${n}: علامات کیا ہیں؟`,
      vet: (n) => `${n}: ڈاکٹر کو کب دکھائیں؟`,
      dos: () => 'ڈاکٹر کے آنے سے پہلے کیا کریں؟',
      donts: () => 'کیا نہیں کرنا چاہیے؟',
      cause: (n) => `${n}: وجہ کیا ہے؟`,
      spread: (n) => `${n}: وجہ کیا ہے اور یہ کیسے پھیلتا ہے؟`,
      treat: (n) => `${n}: ڈاکٹر علاج کیسے کرتے ہیں؟`,
      prevent: (n) => `${n}: بچاؤ کیسے کریں؟`,
    },
    more: 'مزید سوالات', sources: 'ذرائع', updated: 'آخری تبدیلی',
    about: 'ہمارے بارے میں', privacy: 'پرائیویسی', animalsNav: 'جانور کے لحاظ سے',
    animalTitle: (a) => `${a}: بیماریاں، علامات اور ڈاکٹر کو کب بلائیں | PawCare`,
    animalH1: (a) => `${a}: عام بیماریاں اور علامات`,
    animalDesc: (a, names) => `${a} کی عام بیماریاں، ان کی علامات اور ڈاکٹر کو کب دکھائیں: ${names.join('، ')}۔`,
    animalLead: (a, n, u) => `اس صفحے پر ${n} عام بیماریاں ہیں۔${u ? ` ان میں سے ${u} ہنگامی ہو سکتی ہیں اور ان پر "ہنگامی" لکھا ہے: ایسی علامات دیکھیں تو فوراً ڈاکٹر کو بلائیں۔` : ''}`,
    signsLabel: 'علامات', vetLabel: 'ڈاکٹر کو کب دکھائیں', readMore: (n) => `${n}: مکمل معلومات`,
    nfTitle: 'صفحہ نہیں ملا | PawCare', nf: 'یہ صفحہ موجود نہیں۔',
    emergency: 'ہنگامی حالت: فوراً ڈاکٹر سے رابطہ کریں۔', related: 'انہی جانوروں کی دوسری بیماریاں',
    title: (d) => `${d.name}: علامات، ابتدائی دیکھ بھال اور ڈاکٹر کو کب دکھائیں | PawCare`,
    desc: (d) => `${d.name} (${d.animalNames.join('، ')})۔ علامات: ${d.symptomNames.join('، ')}۔ ابتدائی دیکھ بھال، احتیاط اور ڈاکٹر کو کب دکھائیں۔`,
    listTitle: 'جانوروں کی بیماریاں: علامات اور ابتدائی دیکھ بھال | PawCare',
    listDesc: (n) => `پالتو اور فارمی جانوروں کی ${n} عام بیماریاں: علامات، محفوظ ابتدائی دیکھ بھال، احتیاط اور ڈاکٹر کو کب دکھائیں۔ مفت، اردو اور انگریزی میں۔`,
    listLead: 'علامات، ابتدائی دیکھ بھال اور ڈاکٹر کو کب دکھانا ہے، یہ جاننے کے لیے بیماری منتخب کریں۔',
    note: 'صرف معلومات، یہ ڈاکٹر کی تشخیص نہیں۔ ہمیشہ لائسنس یافتہ ڈاکٹر سے مشورہ کریں۔',
  },
};

/** "Dogs" reads badly in "Dogs diseases", so English headings use these. */
const ANIMAL_ADJ = { dogs: 'Dog', cats: 'Cat', birds: 'Bird and poultry', cattle: 'Cattle', 'goats-and-sheep': 'Goat and sheep',
  horses: 'Horse', rabbits: 'Rabbit', 'other-farm-animals': 'Other farm animal' };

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
.quick{border-inline-start:4px solid var(--ac);background:rgba(227,178,91,.1);padding:16px 20px;margin:20px 0 0}
.quick b{display:block;color:var(--ac2);font-size:15px}.quick p{margin:0}
h3{font-size:18px;line-height:1.5;margin:22px 0 4px}
.src{font-size:15px;color:var(--mu)}
.item{border-top:1px solid var(--bd);padding:22px 0 6px}.item h2{margin-top:0}.item p{margin-bottom:6px}
footer{border-top:1px solid var(--bd);padding:26px 20px 40px;text-align:center;font-size:15px;line-height:2.2}
footer a{margin:0 8px;white-space:nowrap}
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
    animals: d.animals.filter((slug) => animals.some((a) => a.slug === slug)),
    name: pick(d, 'name', lang),
    animalNames: d.animals.map((slug) => pick(animals.find((a) => a.slug === slug) || { name_en: slug }, 'name', lang)),
    symptomNames: d.symptoms.map((s) => pick(s, 'name', lang)),
    cause: pick(d, 'cause', lang),
    prevention: pick(d, 'prevention', lang),
    care: pick(d, 'care', lang),
    vet: pick(d, 'vet_advice', lang),
  });

  const link = (lang, rest, text) => `<a href="${TEXT[lang].prefix}${rest}">${esc(text)}</a>`;
  const guideOf = (slug) => guides[slug];

  function page({ lang, rest, title, desc, body, ld, slug, type = 'article', note = true, feedback = true }) {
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
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="PawCare">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:image" content="${site}/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&amp;family=Inter:wght@400;600${lang === 'ur' ? '&amp;family=Noto+Naskh+Arabic:wght@400;700' : ''}&amp;display=swap">
<style>${CSS}</style>
${ld ? jsonLd(ld) : ''}
<script>try{localStorage.setItem('pc_lang','${lang}')}catch(e){}</script>
<script src="/pawcare-api-bridge.js" defer></script>
<script src="/pawcare-feedback.js" defer></script>${slug ? `
<script>addEventListener('load',function(){window.PawCareAPI&&PawCareAPI.track('disease_view',{entity:'disease',entity_id:'${slug}'})})</script>` : ''}
</head>
<body>
<nav><a class="logo" href="/">🐾 PawCare</a><a href="${t.prefix}/diseases">${t.library}</a><a href="/#symptoms">${t.symptomGuide}</a><a href="/#vet">${t.findVet}</a><a href="${TEXT[t.other].prefix}${rest}" hreflang="${t.other}" lang="${t.other}">${t.otherName}</a></nav>
<main>
${body}
${note ? `<p class="note">${t.note}</p>` : ''}
${feedback ? '<div data-pawcare-feedback></div>' : ''}
</main>
<footer>${animals.map((a) => link(lang, `/animals/${a.slug}`, pick(a, 'name', lang))).join(' ')}<br>${link(lang, '/diseases', t.library)} ${link(lang, '/about', t.about)} ${link(lang, '/privacy', t.privacy)}</footer>
</body>
</html>
`;
  }

  const crumbs = (items) => ({
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  });
  const publisher = { '@type': 'Organization', name: 'PawCare', url: `${site}/`, logo: `${site}/share.jpg` };
  const list = (items) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const updatedOf = (row) => {
    const day = String(row.updated_at || '').slice(0, 10);
    return guideOf(row.slug) && GUIDES_UPDATED > day ? GUIDES_UPDATED : day;
  };

  function diseasePage(row, lang) {
    const t = TEXT[lang];
    const d = view(row, lang);
    const guide = guideOf(d.slug);
    const g = guide && guide[lang];
    const rest = `/diseases/${d.slug}`;
    const title = t.title(d);
    const desc = t.desc(d);
    const updated = updatedOf(row);
    const related = diseases
      .filter((x) => x.slug !== d.slug && x.animals.some((a) => d.animals.includes(a)))
      .sort((a, b) => b.animals.filter((x) => d.animals.includes(x)).length
                    - a.animals.filter((x) => d.animals.includes(x)).length)
      .slice(0, 6);

    // [question, html, the same answer as plain text for structured data]
    const para = (q, text) => text && [q, `<p>${esc(text)}</p>`, text];
    const bullets = (q, items) => items && items.length && [q, list(items), items.join(t.sep === ', ' ? '; ' : '؛ ')];
    const sections = (g ? [
      bullets(t.q.signs(d.name), g.signs),
      para(t.q.vet(d.name), d.vet),
      bullets(t.q.dos(), g.dos),
      bullets(t.q.donts(), g.donts),
      para(t.q.spread(d.name), g.spread),
      para(t.q.treat(d.name), g.vet),
      para(t.q.prevent(d.name), d.prevention),
    ] : [
      bullets(t.q.signs(d.name), d.symptomNames),
      para(t.q.vet(d.name), d.vet),
      para(t.q.dos(), d.care),
      para(t.q.cause(d.name), d.cause),
      para(t.q.prevent(d.name), d.prevention),
    ]).filter(Boolean);
    const extra = g ? g.faq : [];

    const body = `<p class="path"><a href="/">${t.home}</a> › <a href="${t.prefix}/diseases">${t.library}</a></p>
<h1>${esc(d.name)}</h1>
<div>${d.animals.map((slug, i) => `<a class="tag" href="${t.prefix}/animals/${slug}">${esc(d.animalNames[i])}</a>`).join('')}${d.urgent ? `<span class="tag urg">${t.urgent}</span>` : ''}</div>
${d.urgent ? `<p class="alert">${t.emergency}</p>\n` : ''}${g ? `<div class="quick"><b>${t.quick}</b><p>${esc(g.answer)}</p></div>\n` : ''}${
  sections.map(([q, html]) => `<h2>${esc(q)}</h2>\n${html}`).join('\n')}
<div class="btns"><a class="btn" href="/#vet">${t.findVet}</a><a class="btn g" href="/#symptoms">${t.checkSymptoms}</a></div>
${extra.length ? `<h2>${t.more}</h2>\n${extra.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join('\n')}\n` : ''}${
  related.length ? `<h2>${t.related}</h2>\n<ul>${related.map((r) => `<li>${link(lang, `/diseases/${r.slug}`, pick(r, 'name', lang))}</li>`).join('')}</ul>\n` : ''}${
  guide ? `<h2>${t.sources}</h2>\n<ul class="src" dir="ltr">${guide.sources.map(([name, href]) => `<li><a href="${esc(href)}" target="_blank" rel="noopener">${esc(name)}</a></li>`).join('')}</ul>\n` : ''}${
  updated ? `<p class="src">${t.updated}: <time datetime="${updated}">${longDate(updated, lang)}</time></p>` : ''}`;

    const url = `${site}${t.prefix}${rest}`;
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Article', headline: d.name, description: desc, inLanguage: lang, url, mainEntityOfPage: url,
          image: `${site}/share.jpg`, author: publisher, publisher,
          ...(updated ? { dateModified: updated } : {}),
          ...(guide ? { citation: guide.sources.map(([, href]) => href) } : {}) },
        { '@type': 'FAQPage', inLanguage: lang, mainEntity: [...sections.filter(([q]) => q.includes(d.name)).map(([q, , a]) => [q, a]), ...extra]
          .map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
        crumbs([[t.home, `${site}/`], [t.library, `${site}${t.prefix}/diseases`], [d.name, url]]),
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
    return rows.length ? `<h2>${link(lang, `/animals/${a.slug}`, pick(a, 'name', lang))}</h2>
<ul>${rows.map((d) => `<li>${link(lang, `/diseases/${d.slug}`, pick(d, 'name', lang))}${d.urgent ? ` <span class="tag urg">${t.urgent}</span>` : ''}</li>`).join('')}</ul>` : '';
  }).join('\n')}`;
    const ld = { '@context': 'https://schema.org',
      ...crumbs([[t.home, `${site}/`], [t.library, `${site}${t.prefix}/diseases`]]) };
    return page({ lang, rest: '/diseases', title: t.listTitle, desc, body, ld, type: 'website' });
  }

  function animalPage(a, lang) {
    const t = TEXT[lang];
    const name = pick(a, 'name', lang);
    const word = lang === 'en' ? ANIMAL_ADJ[a.slug] || name : name;
    const rest = `/animals/${a.slug}`;
    const rows = diseases.filter((d) => d.animals.includes(a.slug))
      .sort((x, y) => (y.urgent ? 1 : 0) - (x.urgent ? 1 : 0)).map((d) => view(d, lang));
    const body = `<p class="path"><a href="/">${t.home}</a> › <a href="${t.prefix}/diseases">${t.library}</a></p>
<h1>${esc(t.animalH1(word))}</h1>
<p>${esc(t.animalLead(word, rows.length, rows.filter((d) => d.urgent).length))}</p>
${rows.map((d) => `<div class="item"><h2>${link(lang, `/diseases/${d.slug}`, d.name)}${d.urgent ? ` <span class="tag urg">${t.urgent}</span>` : ''}</h2>
<p><b>${t.signsLabel}:</b> ${esc(d.symptomNames.join(t.sep))}</p>
<p><b>${t.vetLabel}:</b> ${esc(d.vet)}</p></div>`).join('\n')}
<div class="btns"><a class="btn" href="/#vet">${t.findVet}</a><a class="btn g" href="/#symptoms">${t.checkSymptoms}</a></div>`;
    const url = `${site}${t.prefix}${rest}`;
    const ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', name: t.animalH1(word), inLanguage: lang, url, mainEntity: { '@type': 'ItemList',
        itemListElement: rows.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${site}${t.prefix}/diseases/${d.slug}` })) } },
      crumbs([[t.home, `${site}/`], [t.library, `${site}${t.prefix}/diseases`], [name, url]]),
    ] };
    return page({ lang, rest, title: t.animalTitle(word), desc: t.animalDesc(word, rows.slice(0, 4).map((d) => d.name)), body, ld, type: 'website' });
  }

  function infoPage(key, lang) {
    const p = SITE_PAGES[key][lang];
    const body = `<h1>${esc(p.h1)}</h1>\n${p.blocks.map(([h, ...paras]) => `${h ? `<h2>${esc(h)}</h2>\n` : ''}${paras.map((x) => (Array.isArray(x) ? list(x) : `<p>${esc(x)}</p>`)).join('\n')}`).join('\n')}
<p class="src">${TEXT[lang].updated}: <time datetime="${SITE_PAGES.updated}">${longDate(SITE_PAGES.updated, lang)}</time></p>
<div class="btns"><a class="btn" href="/#contact">${esc(p.button)}</a></div>`;
    return page({ lang, rest: `/${key}`, title: p.title, desc: p.desc, body, type: 'website', note: false, feedback: false });
  }

  const write = (rel, text) => {
    const file = path.join(dist, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  };

  let count = 0;
  for (const lang of ['en', 'ur']) {
    const put = (rest, html) => { write(path.join(TEXT[lang].prefix.slice(1), rest, 'index.html'), html); count++; };
    put('diseases', listPage(lang));
    for (const d of diseases) put(`diseases/${d.slug}`, diseasePage(d, lang));
    for (const a of animals) put(`animals/${a.slug}`, animalPage(a, lang));
    for (const key of ['about', 'privacy']) put(key, infoPage(key, lang));
  }
  write('404.html', page({ lang: 'en', rest: '/diseases', title: TEXT.en.nfTitle, desc: TEXT.en.nf, type: 'website', note: false, feedback: false,
    body: `<h1>Page not found</h1>\n<p>${TEXT.en.nf}</p>\n<p dir="rtl" lang="ur">${TEXT.ur.nf}</p>\n<div class="btns"><a class="btn" href="/">PawCare</a><a class="btn g" href="/diseases">${TEXT.en.library}</a></div>` })
    .replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, '<meta name="robots" content="noindex">\n'));

  const entry = (rest, lastmod) => ['en', 'ur'].map((lang) => `<url><loc>${site}${TEXT[lang].prefix}${rest}</loc>${
    lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${
    ['en', 'ur'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${site}${TEXT[l].prefix}${rest}"/>`).join('')
  }</url>`).join('\n');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${site}/</loc></url>
${entry('/diseases')}
${animals.map((a) => entry(`/animals/${a.slug}`)).join('\n')}
${diseases.map((d) => entry(`/diseases/${d.slug}`, updatedOf(d))).join('\n')}
${entry('/about', SITE_PAGES.updated)}
${entry('/privacy', SITE_PAGES.updated)}
</urlset>
`);
  write('robots.txt', `User-agent: *\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
  // A short map of the site for AI assistants (llmstxt.org).
  write('llms.txt', `# PawCare

> Free animal health information in English and Urdu for pet owners and farmers: signs, safe first care, prevention and when to see a vet. It is not a veterinary diagnosis. Urdu versions are at the same addresses under /ur.

## Animals

${animals.map((a) => `- [${a.name_en}](${site}/animals/${a.slug})`).join('\n')}

## Diseases

${diseases.map((d) => `- [${d.name_en}](${site}/diseases/${d.slug}): ${pick(d, 'cause', 'en')}`).join('\n')}

## About

- [About PawCare and its sources](${site}/about)
`);
  return count;
}

/** "2 January 2027", written the same way on every machine. */
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
};
function longDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[lang][m - 1]} ${y}`;
}

module.exports = { buildPages, fromSeed, fromDatabase };
