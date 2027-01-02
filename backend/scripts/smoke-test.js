#!/usr/bin/env node
'use strict';
/**
 * End-to-end smoke test against a running server.
 *
 *   npm start                 # in one terminal
 *   npm run smoke             # in another
 *
 * Exercises the public API, the auth flow and the admin surface, and asserts
 * that protected routes actually reject anonymous callers.
 */
const BASE = process.env.SMOKE_BASE || 'http://127.0.0.1:' + (process.env.PORT || 3000);

let pass = 0, fail = 0;
const results = [];

async function call(method, path, { body, token, headers } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: Object.assign(
      { Accept: 'application/json' },
      body ? { 'Content-Type': 'application/json' } : {},
      token ? { Authorization: 'Bearer ' + token } : {},
      headers || {}
    ),
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty body, e.g. 304 */ }
  return { status: res.status, json, headers: res.headers };
}

function check(name, condition, detail) {
  if (condition) { pass++; results.push(['PASS', name, '']); }
  else { fail++; results.push(['FAIL', name, detail || '']); }
}

(async function run() {
  console.log('smoke test ->', BASE, '\n');

  /* ---------------------------------------------------------- public --- */

  const health = await call('GET', '/api/health');
  check('health responds 200', health.status === 200, 'got ' + health.status);
  check('health reports database reachable', health.json?.data?.database?.reachable === true);
  check('health reports seeded diseases', health.json?.data?.database?.diseases > 0,
    'diseases=' + health.json?.data?.database?.diseases);
  const ftsOn = health.json?.data?.database?.full_text_search;

  const animals = await call('GET', '/api/animals');
  check('animals returns 8 categories', animals.json?.data?.length === 8,
    'got ' + animals.json?.data?.length);
  check('animals carry disease counts', animals.json?.data?.[0]?.disease_count > 0);
  check('animals are bilingual', !!animals.json?.data?.[0]?.name?.ur);

  const diseases = await call('GET', '/api/diseases?limit=5');
  check('diseases paginates', diseases.json?.data?.length === 5 && diseases.json?.meta?.total === 26,
    'len=' + diseases.json?.data?.length + ' total=' + diseases.json?.meta?.total);
  check('urgent conditions sort first', diseases.json?.data?.[0]?.urgent === true);

  const searchEn = await call('GET', '/api/diseases?q=fever');
  check('english search finds matches', searchEn.json?.meta?.total > 0,
    'total=' + searchEn.json?.meta?.total);

  const searchUr = await call('GET', '/api/diseases?q=' + encodeURIComponent('بخار'));
  check('urdu search finds matches', searchUr.json?.meta?.total > 0,
    'total=' + searchUr.json?.meta?.total);

  const filtered = await call('GET', '/api/diseases?animal=cats');
  check('animal filter works',
    filtered.json?.meta?.total > 0 && filtered.json.data.every((d) => d.animals.includes('cats')));

  const one = await call('GET', '/api/diseases/canine-parvovirus');
  check('single disease returns full body',
    one.status === 200 && !!one.json?.data?.cause?.en && !!one.json?.data?.cause?.ur);

  const missing = await call('GET', '/api/diseases/does-not-exist');
  check('unknown disease returns 404', missing.status === 404, 'got ' + missing.status);

  const badSlug = await call('GET', '/api/diseases/Not_A_Slug!');
  check('malformed slug is rejected', badSlug.status === 400 || badSlug.status === 404,
    'got ' + badSlug.status);

  const symptoms = await call('GET', '/api/symptoms?animal=dogs');
  check('symptoms scoped to an animal', symptoms.json?.data?.length > 0 && symptoms.json.data.length < 78,
    'got ' + symptoms.json?.data?.length);
  check('red-flag symptoms are marked', symptoms.json?.data?.some((s) => s.red_flag === true));

  /* --------------------------------------------------- content bundle --- */

  const bundle = await call('GET', '/api/content');
  const etag = bundle.headers.get('etag');
  check('content bundle returns everything',
    bundle.json?.data?.diseases?.length === 26 && bundle.json?.data?.animals?.length === 8);
  check('content bundle sends an ETag', !!etag);

  const revalidate = await call('GET', '/api/content', { headers: { 'If-None-Match': etag } });
  check('content bundle revalidates with 304', revalidate.status === 304, 'got ' + revalidate.status);

  /* -------------------------------------------------- symptom matching -- */

  const matched = await call('POST', '/api/symptom-check', {
    body: { animal: 'dogs', symptoms: ['vomiting', 'bloody-diarrhea', 'lethargy'] },
  });
  const top = matched.json?.data?.matches?.[0];
  check('symptom check ranks parvovirus first', top?.slug === 'canine-parvovirus', 'got ' + top?.slug);
  check('symptom check reports confidence', top?.confidence === 'strong', 'got ' + top?.confidence);
  check('symptom check flags an emergency', matched.json?.data?.urgent_present === true);
  check('symptom check always returns a disclaimer', !!matched.json?.data?.disclaimer?.en);

  const emptyCheck = await call('POST', '/api/symptom-check', { body: { symptoms: [] } });
  check('empty symptom list is rejected', emptyCheck.status === 400, 'got ' + emptyCheck.status);

  /* ------------------------------------------------------------- vets --- */

  const vetsNear = await call('GET', '/api/vets?lat=31.5204&lng=74.3587&radius_km=40');
  check('vet proximity search returns results', vetsNear.json?.data?.length > 0,
    'got ' + vetsNear.json?.data?.length);
  check('vets are distance-sorted',
    vetsNear.json?.data?.every((v, i, a) => i === 0 || a[i - 1].distance_km <= v.distance_km));
  check('vets carry ready-made map links', !!vetsNear.json?.data?.[0]?.map_links?.google);

  const vetsFar = await call('GET', '/api/vets?lat=0&lng=0&radius_km=5');
  check('empty radius returns an empty list', vetsFar.json?.data?.length === 0);

  const badCoords = await call('GET', '/api/vets?lat=31.5');
  check('lat without lng is rejected', badCoords.status === 400, 'got ' + badCoords.status);

  /* ---------------------------------------------------------- contact --- */

  const stamp = Date.now();
  const msg = await call('POST', '/api/contact', {
    body: {
      name: 'Smoke Test',
      email: `smoke+${stamp}@example.com`,
      message: 'This is an automated smoke test message for the PawCare backend.',
      lang: 'en',
    },
  });
  check('contact message is accepted', msg.status === 200 && msg.json?.data?.received === true,
    'got ' + msg.status);
  const reference = msg.json?.data?.reference;

  const replay = await call('POST', '/api/contact', {
    body: {
      name: 'Smoke Test',
      email: `smoke+${stamp}@example.com`,
      message: 'This is an automated smoke test message for the PawCare backend.',
      lang: 'en',
    },
  });
  check('duplicate submission is de-duplicated', replay.json?.data?.duplicate === true);

  const badEmail = await call('POST', '/api/contact', {
    body: { name: 'Bot', email: 'not-an-email', message: 'hello there friend' },
  });
  check('invalid email is rejected with field details',
    badEmail.status === 400 && Array.isArray(badEmail.json?.error?.details),
    'got ' + badEmail.status);

  const honeypot = await call('POST', '/api/contact', {
    body: {
      name: 'Spam Bot', email: `bot+${stamp}@example.com`,
      message: 'Buy cheap backlinks now at http://spam.example http://spam2.example',
      company: 'i am a bot',
    },
  });
  check('honeypot submission is silently discarded',
    honeypot.json?.data?.reference === 'discarded', 'got ' + honeypot.json?.data?.reference);

  /* ----------------------------------------------------------- events --- */

  const event = await call('POST', '/api/events', {
    body: { type: 'page_view', path: '/smoke', lang: 'en' },
  });
  for (const [who, ref] of [['a', 'https://www.linkedin.com/feed'], ['b', 'utm:linkedin'], ['c', 'https://www.google.com/search']]) {
    await call('POST', '/api/events', { body: { type: 'page_view', ref, visitor_id: 'smoke-' + who, lang: 'en' } });
  }
  check('analytics event is recorded', event.json?.data?.recorded === true);

  const fb = { submission: 'smoke-' + Date.now() + '-abcdefgh', helpful: false, page: '/diseases/rabies', lang: 'en' };
  check('feedback vote is accepted', (await call('POST', '/api/feedback', { body: fb })).status === 200);
  check('a suggestion can be added to the vote', (await call('POST', '/api/feedback', { body: { ...fb, message: 'Smoke test suggestion' } })).status === 200);
  check('feedback without an answer is rejected', (await call('POST', '/api/feedback', { body: { submission: fb.submission } })).status >= 400);
  check('feedback list needs a token', (await call('GET', '/api/admin/feedback')).status === 401);

  const badEvent = await call('POST', '/api/events', { body: { type: 'not_a_real_event' } });
  check('unknown event type is rejected', badEvent.status === 400, 'got ' + badEvent.status);

  /* -------------------------------------------------- auth / admin ------ */

  const anon = await call('GET', '/api/admin/stats');
  check('admin requires a token', anon.status === 401, 'got ' + anon.status);

  const badToken = await call('GET', '/api/admin/stats', { token: 'nonsense.token.here' });
  check('invalid token is rejected', badToken.status === 401, 'got ' + badToken.status);

  const email = process.env.SMOKE_ADMIN_EMAIL;
  const password = process.env.SMOKE_ADMIN_PASSWORD;

  if (email && password) {
    const wrong = await call('POST', '/api/auth/login', { body: { email, password: 'wrong-password-x' } });
    check('wrong password is rejected', wrong.status === 401, 'got ' + wrong.status);

    const login = await call('POST', '/api/auth/login', { body: { email, password } });
    check('login issues an access token', login.status === 200 && !!login.json?.data?.access_token,
      'got ' + login.status);

    const token = login.json?.data?.access_token;
    const refreshToken = login.json?.data?.refresh_token;

    const me = await call('GET', '/api/auth/me', { token });
    check('profile endpoint returns the user', me.json?.data?.email === email.toLowerCase());

    const stats = await call('GET', '/api/admin/stats', { token });
    check('admin stats load', stats.status === 200 && stats.json?.data?.content?.diseases === 26,
      'got ' + stats.status);
    const v = stats.json?.data?.analytics?.visitors;
    check('admin stats include visitors by day', v?.by_day?.[0]?.count >= 1 && /^\d{4}-\d\d-\d\d$/.test(v.by_day[0].day));
    check('LinkedIn visits are recognised', v?.by_source?.some((s) => s.source === 'linkedin' && s.count >= 2),
      JSON.stringify(v?.by_source));
    check('admin stats include the inbox', typeof stats.json?.data?.inbox?.total === 'number');

    const inbox = await call('GET', '/api/admin/messages?status=any&limit=5', { token });
    check('admin can read the inbox', inbox.status === 200 && Array.isArray(inbox.json?.data));
    const found = inbox.json?.data?.find((m) => m.public_id === reference);
    check('submitted message is in the inbox', !!found, 'reference ' + reference);

    if (found) {
      const patched = await call('PATCH', '/api/admin/messages/' + found.id, {
        token, body: { status: 'read' },
      });
      check('admin can change message status', patched.json?.data?.status === 'read');
    }

    const created = await call('POST', '/api/admin/diseases', {
      token,
      body: {
        slug: 'smoke-test-condition',
        name_en: 'Smoke Test Condition',
        name_ur: 'ٹیسٹ بیماری',
        urgent: true,
        status: 'published',
        cause: { en: 'Created by the automated smoke test.', ur: 'خودکار ٹیسٹ' },
        animals: ['dogs'],
        symptoms: ['fever', 'lethargy'],
      },
    });
    check('admin can create a disease', created.status === 201, 'got ' + created.status);
    check('created disease links its animals and symptoms',
      created.json?.data?.animals?.includes('dogs') && created.json?.data?.symptoms?.length === 2);

    const reSearch = await call('GET', '/api/diseases?q=smoke');
    check('new disease is searchable immediately', reSearch.json?.meta?.total >= 1,
      'total=' + reSearch.json?.meta?.total + ' (fts=' + ftsOn + ')');

    const updated = await call('PUT', '/api/admin/diseases/smoke-test-condition', {
      token, body: { name_en: 'Smoke Test Condition v2', urgent: false },
    });
    check('admin can update a disease',
      updated.json?.data?.name?.en === 'Smoke Test Condition v2' && updated.json?.data?.urgent === false);

    const archived = await call('DELETE', '/api/admin/diseases/smoke-test-condition', { token });
    check('delete archives by default', archived.json?.data?.archived === true);

    const gone = await call('GET', '/api/diseases/smoke-test-condition');
    check('archived disease disappears from the public API', gone.status === 404, 'got ' + gone.status);

    const hardDelete = await call('DELETE', '/api/admin/diseases/smoke-test-condition?hard=1', { token });
    check('admin can hard-delete', hardDelete.json?.data?.deleted === true);

    const audit = await call('GET', '/api/admin/audit?limit=10', { token });
    check('audit log records admin writes',
      Array.isArray(audit.json?.data) && audit.json.data.some((r) => r.action === 'disease.create'));

    const refreshed = await call('POST', '/api/auth/refresh', { body: { refresh_token: refreshToken } });
    check('refresh token rotates', refreshed.status === 200 && !!refreshed.json?.data?.access_token,
      'got ' + refreshed.status);

    const reused = await call('POST', '/api/auth/refresh', { body: { refresh_token: refreshToken } });
    check('old refresh token cannot be reused', reused.status === 401, 'got ' + reused.status);

    const loggedOut = await call('POST', '/api/auth/logout', {
      body: { refresh_token: refreshed.json?.data?.refresh_token },
    });
    check('logout succeeds', loggedOut.json?.data?.signed_out === true);
  } else {
    results.push(['SKIP', 'auth + admin suite',
      'set SMOKE_ADMIN_EMAIL and SMOKE_ADMIN_PASSWORD to run']);
  }

  /* ----------------------------------------------------------- 404s ----- */

  const nope = await call('GET', '/api/no-such-route');
  check('unknown api route returns a 404 envelope',
    nope.status === 404 && nope.json?.error?.code === 'not_found');

  /* ---------------------------------------------------------- report ---- */

  console.log(results.map(([s, n, d]) =>
    `  ${s === 'PASS' ? '✓' : s === 'SKIP' ? '–' : '✗'} ${n}${d ? '  (' + d + ')' : ''}`
  ).join('\n'));

  console.log(`\n${pass} passed, ${fail} failed, ${results.filter(r => r[0] === 'SKIP').length} skipped`);
  process.exit(fail ? 1 : 0);
})().catch((err) => {
  console.error('\nsmoke test could not run:', err.message);
  console.error('Is the server running?  npm start');
  process.exit(2);
});
