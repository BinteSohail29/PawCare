'use strict';
/**
 * Admin API. Every route below requires a bearer token; writes require
 * `editor` and user management requires `admin`. Each write is recorded in
 * the audit log.
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const config = require('../config');
const { all, get, run, insert, tx, rebuildSearch } = require('../db');
const { requireAuth, requireRole, revokeAllForUser } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const contact = require('../services/contact');
const contentSvc = require('../services/content');
const vetsSvc = require('../services/vets');
const analytics = require('../services/analytics');
const feedback = require('../services/feedback');
const audit = require('../services/audit');
const { asyncH, ok, ApiError } = require('../utils/http');
const { ipHashOf } = require('../utils/privacy');

const router = express.Router();

// Nothing in the admin tree is cacheable or public.
router.use(requireAuth, (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const editor = requireRole('editor');
const admin = requireRole('admin');
const idParam = { params: z.object({ id: z.coerce.number().int().positive() }) };
const slugStr = z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/);

const track = (req, action, entity, entityId, meta) =>
  audit.log({ userId: req.user.id, action, entity, entityId, meta, ipHash: ipHashOf(req) });

/* ------------------------------------------------------------- overview -- */

router.get('/stats', asyncH(async (req, res) => ok(res, {
  content: {
    animals: (await get('SELECT COUNT(*) c FROM animals')).c,
    symptoms: (await get('SELECT COUNT(*) c FROM symptoms')).c,
    diseases: (await get('SELECT COUNT(*) c FROM diseases')).c,
    published: (await get("SELECT COUNT(*) c FROM diseases WHERE status='published'")).c,
    drafts: (await get("SELECT COUNT(*) c FROM diseases WHERE status='draft'")).c,
    urgent: (await get('SELECT COUNT(*) c FROM diseases WHERE urgent=1')).c,
    vets: (await get('SELECT COUNT(*) c FROM vets WHERE is_active=1')).c,
    content_version: await contentSvc.contentVersion(),
  },
  inbox: await contact.stats(),
  analytics: await analytics.dashboard({ days: Number(req.query.days) || 30 }),
})));

router.get('/audit', admin, asyncH(async (req, res) =>
  ok(res, await audit.list({ limit: Number(req.query.limit) || 100 }))
));

/* ---------------------------------------------------------------- inbox -- */

router.get('/messages',
  validate({
    query: z.object({
      status: z.enum(['new', 'read', 'replied', 'spam', 'archived', 'any']).default('any'),
      q: z.string().trim().max(120).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(25),
    }),
  }),
  asyncH(async (req, res) => {
    const r = await contact.list(req.query);
    return ok(res, r.items, { total: r.total, page: r.page, limit: r.limit, pages: r.pages });
  })
);

router.patch('/messages/:id',
  editor,
  validate({
    ...idParam,
    body: z.object({ status: z.enum(['new', 'read', 'replied', 'spam', 'archived']) }),
  }),
  asyncH(async (req, res) => {
    const updated = await contact.setStatus(req.params.id, req.body.status);
    await track(req, 'message.status', 'contact_message', req.params.id, { status: req.body.status });
    return ok(res, updated);
  })
);

router.delete('/messages/:id',
  admin,
  validate(idParam),
  asyncH(async (req, res) => {
    const r = await contact.remove(req.params.id);
    await track(req, 'message.delete', 'contact_message', req.params.id);
    return ok(res, r);
  })
);

/* ------------------------------------------------------------- feedback -- */

router.get('/feedback', asyncH(async (_req, res) => ok(res, await feedback.list())));

router.delete('/feedback/:id', editor, validate(idParam), asyncH(async (req, res) => {
  await feedback.remove(req.params.id);
  await track(req, 'feedback.delete', 'feedback', req.params.id);
  return ok(res, { deleted: true });
}));

/* ------------------------------------------------------------- diseases -- */

const bilingual = z.object({ en: z.string().max(4000).nullish(), ur: z.string().max(4000).nullish() });

const diseaseBody = z.object({
  slug: slugStr,
  name_en: z.string().trim().min(2).max(160),
  name_ur: z.string().trim().max(160).nullish(),
  urgent: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
  cause: bilingual.optional(),
  prevention: bilingual.optional(),
  care: bilingual.optional(),
  vet_advice: bilingual.optional(),
  animals: z.array(slugStr).default([]),
  symptoms: z.array(slugStr).default([]),
});

/** Replace a disease's animal and symptom links in one transaction. */
async function relink(diseaseId, animals, symptoms) {
  await run('DELETE FROM disease_animals  WHERE disease_id = ?', [diseaseId]);
  await run('DELETE FROM disease_symptoms WHERE disease_id = ?', [diseaseId]);

  for (const slug of animals) {
    const a = await get('SELECT id FROM animals WHERE slug = ?', [slug]);
    if (!a) throw ApiError.badRequest(`Unknown animal slug "${slug}"`);
    await run('INSERT INTO disease_animals (disease_id, animal_id) VALUES (?,?) ON CONFLICT DO NOTHING', [diseaseId, a.id]);
  }
  for (const slug of symptoms) {
    const s = await get('SELECT id, is_red_flag FROM symptoms WHERE slug = ?', [slug]);
    if (!s) throw ApiError.badRequest(`Unknown symptom slug "${slug}"`);
    await run('INSERT INTO disease_symptoms (disease_id, symptom_id, weight) VALUES (?,?,?) ON CONFLICT DO NOTHING',
      [diseaseId, s.id, s.is_red_flag ? 1.6 : 1.0]);
  }
}

router.get('/diseases',
  validate({
    query: z.object({
      status: z.enum(['draft', 'published', 'archived', 'any']).default('any'),
      q: z.string().trim().max(120).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(200).default(50),
    }),
  }),
  asyncH(async (req, res) => {
    const r = await contentSvc.searchDiseases({ ...req.query, includeBody: true });
    return ok(res, r.items, { total: r.total, page: r.page, limit: r.limit, pages: r.pages });
  })
);

router.post('/diseases',
  editor,
  validate({ body: diseaseBody }),
  asyncH(async (req, res) => {
    const b = req.body;
    if (await get('SELECT 1 x FROM diseases WHERE slug = ?', [b.slug])) {
      throw ApiError.conflict(`A disease with slug "${b.slug}" already exists.`);
    }

    const created = await tx(async () => {
      const id = await insert(
        `INSERT INTO diseases (slug, name_en, name_ur, urgent, status,
           cause_en, cause_ur, prevention_en, prevention_ur,
           care_en, care_ur, vet_advice_en, vet_advice_ur)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          b.slug, b.name_en, b.name_ur ?? null, b.urgent ? 1 : 0, b.status,
          b.cause?.en ?? null, b.cause?.ur ?? null,
          b.prevention?.en ?? null, b.prevention?.ur ?? null,
          b.care?.en ?? null, b.care?.ur ?? null,
          b.vet_advice?.en ?? null, b.vet_advice?.ur ?? null,
        ]
      );
      await relink(id, b.animals, b.symptoms);
      return id;
    });

    await rebuildSearch();
    await track(req, 'disease.create', 'disease', created, { slug: b.slug });
    return res.status(201).json({ ok: true, data: await contentSvc.getDisease(b.slug, { status: 'any' }) });
  })
);

router.put('/diseases/:slug',
  editor,
  validate({ params: z.object({ slug: slugStr }), body: diseaseBody.partial().omit({ slug: true }) }),
  asyncH(async (req, res) => {
    const existing = await get('SELECT * FROM diseases WHERE slug = ?', [req.params.slug]);
    if (!existing) throw ApiError.notFound(`No disease with slug "${req.params.slug}"`);
    const b = req.body;

    const sets = [];
    const params = {};
    const put = (col, val) => { if (val !== undefined) { sets.push(`${col} = @${col}`); params[col] = val; } };

    put('name_en', b.name_en);
    put('name_ur', b.name_ur === undefined ? undefined : (b.name_ur ?? null));
    put('urgent', b.urgent === undefined ? undefined : (b.urgent ? 1 : 0));
    put('status', b.status);
    if (b.cause)      { put('cause_en', b.cause.en ?? null);           put('cause_ur', b.cause.ur ?? null); }
    if (b.prevention) { put('prevention_en', b.prevention.en ?? null); put('prevention_ur', b.prevention.ur ?? null); }
    if (b.care)       { put('care_en', b.care.en ?? null);             put('care_ur', b.care.ur ?? null); }
    if (b.vet_advice) { put('vet_advice_en', b.vet_advice.en ?? null); put('vet_advice_ur', b.vet_advice.ur ?? null); }

    await tx(async () => {
      if (sets.length) {
        await run(`UPDATE diseases SET ${sets.join(', ')},
               updated_at = pc_now()
             WHERE id = @id`, { ...params, id: existing.id });
      }
      if (b.animals || b.symptoms) {
        await relink(
          existing.id,
          b.animals  || (await all(`SELECT a.slug FROM disease_animals da JOIN animals a ON a.id=da.animal_id WHERE da.disease_id=?`, [existing.id])).map((r) => r.slug),
          b.symptoms || (await all(`SELECT s.slug FROM disease_symptoms ds JOIN symptoms s ON s.id=ds.symptom_id WHERE ds.disease_id=?`, [existing.id])).map((r) => r.slug)
        );
      }
    });

    await rebuildSearch();
    await track(req, 'disease.update', 'disease', existing.id, { slug: req.params.slug, fields: Object.keys(b) });
    return ok(res, await contentSvc.getDisease(req.params.slug, { status: 'any' }));
  })
);

/** Archive rather than delete, so nothing referenced by analytics disappears. */
router.delete('/diseases/:slug',
  admin,
  validate({ params: z.object({ slug: slugStr }) }),
  asyncH(async (req, res) => {
    const hard = req.query.hard === '1';
    const existing = await get('SELECT id FROM diseases WHERE slug = ?', [req.params.slug]);
    if (!existing) throw ApiError.notFound(`No disease with slug "${req.params.slug}"`);

    if (hard) {
      await run('DELETE FROM diseases WHERE id = ?', [existing.id]);
    } else {
      await run(`UPDATE diseases SET status='archived',
             updated_at = pc_now() WHERE id = ?`, [existing.id]);
    }

    await rebuildSearch();
    await track(req, hard ? 'disease.delete' : 'disease.archive', 'disease', existing.id, { slug: req.params.slug });
    return ok(res, { slug: req.params.slug, deleted: hard, archived: !hard });
  })
);

/* --------------------------------------------------- animals & symptoms -- */

router.post('/animals',
  editor,
  validate({
    body: z.object({
      slug: slugStr,
      name_en: z.string().trim().min(2).max(120),
      name_ur: z.string().trim().max(120).nullish(),
      sort_order: z.coerce.number().int().min(0).default(99),
    }),
  }),
  asyncH(async (req, res) => {
    const b = req.body;
    await run(`INSERT INTO animals (slug, name_en, name_ur, sort_order) VALUES (?,?,?,?)
         ON CONFLICT(slug) DO UPDATE SET name_en=excluded.name_en,
           name_ur=excluded.name_ur, sort_order=excluded.sort_order`,
      [b.slug, b.name_en, b.name_ur ?? null, b.sort_order]);
    await track(req, 'animal.upsert', 'animal', b.slug);
    return ok(res, await get('SELECT * FROM animals WHERE slug = ?', [b.slug]));
  })
);

router.post('/symptoms',
  editor,
  validate({
    body: z.object({
      slug: slugStr,
      name_en: z.string().trim().min(2).max(120),
      name_ur: z.string().trim().max(120).nullish(),
      is_red_flag: z.boolean().default(false),
    }),
  }),
  asyncH(async (req, res) => {
    const b = req.body;
    await run(`INSERT INTO symptoms (slug, name_en, name_ur, is_red_flag) VALUES (?,?,?,?)
         ON CONFLICT(slug) DO UPDATE SET name_en=excluded.name_en,
           name_ur=excluded.name_ur, is_red_flag=excluded.is_red_flag`,
      [b.slug, b.name_en, b.name_ur ?? null, b.is_red_flag ? 1 : 0]);
    await track(req, 'symptom.upsert', 'symptom', b.slug);
    return ok(res, await get('SELECT * FROM symptoms WHERE slug = ?', [b.slug]));
  })
);

/* ----------------------------------------------------------------- vets -- */

const vetBody = z.object({
  name: z.string().trim().min(2).max(160),
  clinic_type: z.enum(['clinic', 'hospital', 'mobile', 'livestock']).default('clinic'),
  address: z.string().trim().max(240).nullish(),
  city: z.string().trim().max(80).nullish(),
  region: z.string().trim().max(80).nullish(),
  country: z.string().trim().length(2).default('PK'),
  phone: z.string().trim().max(40).nullish(),
  whatsapp: z.string().trim().max(40).nullish(),
  email: z.string().trim().email().max(160).nullish(),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  open_24h: z.boolean().default(false),
  treats_large_animals: z.boolean().default(false),
  is_verified: z.boolean().default(false),
  notes: z.string().trim().max(1000).nullish(),
});

const boolsToInt = (b) => ({
  ...b,
  ...(b.open_24h !== undefined ? { open_24h: b.open_24h ? 1 : 0 } : {}),
  ...(b.treats_large_animals !== undefined ? { treats_large_animals: b.treats_large_animals ? 1 : 0 } : {}),
  ...(b.is_verified !== undefined ? { is_verified: b.is_verified ? 1 : 0 } : {}),
});

router.get('/vets', asyncH(async (_req, res) =>
  ok(res, await all('SELECT * FROM vets ORDER BY is_active DESC, name'))
));

router.post('/vets', editor, validate({ body: vetBody }), asyncH(async (req, res) => {
  const created = await vetsSvc.create(boolsToInt(req.body));
  await track(req, 'vet.create', 'vet', created.id, { name: created.name });
  return res.status(201).json({ ok: true, data: created });
}));

router.patch('/vets/:id', editor, validate({ ...idParam, body: vetBody.partial() }), asyncH(async (req, res) => {
  const updated = await vetsSvc.update(req.params.id, boolsToInt(req.body));
  await track(req, 'vet.update', 'vet', req.params.id, { fields: Object.keys(req.body) });
  return ok(res, updated);
}));

router.delete('/vets/:id', admin, validate(idParam), asyncH(async (req, res) => {
  const r = await vetsSvc.deactivate(req.params.id);
  await track(req, 'vet.deactivate', 'vet', req.params.id);
  return ok(res, r);
}));

/* ---------------------------------------------------------------- users -- */

router.get('/users', admin, asyncH(async (_req, res) =>
  ok(res, await all(`SELECT id, email, name, role, is_active, last_login_at, created_at
                 FROM users ORDER BY created_at`))
));

router.post('/users',
  admin,
  validate({
    body: z.object({
      email: z.string().trim().toLowerCase().email().max(160),
      password: z.string().min(10, 'use at least 10 characters').max(200),
      name: z.string().trim().max(120).nullish(),
      role: z.enum(['admin', 'editor', 'viewer']).default('editor'),
    }),
  }),
  asyncH(async (req, res) => {
    const b = req.body;
    if (await get('SELECT 1 x FROM users WHERE email = ?', [b.email])) {
      throw ApiError.conflict('A user with that email already exists.');
    }
    const hash = await bcrypt.hash(b.password, config.auth.bcryptRounds);
    const userId = await insert('INSERT INTO users (email, password_hash, name, role) VALUES (?,?,?,?)',
      [b.email, hash, b.name ?? null, b.role]);

    await track(req, 'user.create', 'user', userId, { email: b.email, role: b.role });
    return res.status(201).json({
      ok: true,
      data: await get('SELECT id, email, name, role, is_active, created_at FROM users WHERE id = ?', [userId]),
    });
  })
);

router.patch('/users/:id',
  admin,
  validate({
    ...idParam,
    body: z.object({
      role: z.enum(['admin', 'editor', 'viewer']).optional(),
      is_active: z.boolean().optional(),
      name: z.string().trim().max(120).nullish(),
    }),
  }),
  asyncH(async (req, res) => {
    const target = await get('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!target) throw ApiError.notFound(`No user with id ${req.params.id}`);

    // Guard against locking everyone out of the admin role.
    if ((req.body.role && req.body.role !== 'admin' && target.role === 'admin') ||
        (req.body.is_active === false && target.role === 'admin')) {
      const admins = (await get("SELECT COUNT(*) c FROM users WHERE role='admin' AND is_active=1")).c;
      if (admins <= 1) throw ApiError.conflict('This is the last active admin — promote another first.');
    }

    const sets = [];
    const params = { id: req.params.id };
    for (const key of ['role', 'is_active', 'name']) {
      if (req.body[key] === undefined) continue;
      sets.push(`${key} = @${key}`);
      params[key] = key === 'is_active' ? (req.body[key] ? 1 : 0) : (req.body[key] ?? null);
    }
    if (sets.length) await run(`UPDATE users SET ${sets.join(', ')} WHERE id = @id`, params);
    if (req.body.is_active === false) await revokeAllForUser(req.params.id);

    await track(req, 'user.update', 'user', req.params.id, req.body);
    return ok(res, await get('SELECT id, email, name, role, is_active FROM users WHERE id = ?', [req.params.id]));
  })
);

/* ------------------------------------------------------------ utilities -- */

/** Rebuild the full-text index after a bulk edit or a restore. */
router.post('/reindex', admin, asyncH(async (req, res) => {
  const rows = await rebuildSearch();
  await track(req, 'search.reindex', 'diseases', null, { rows });
  return ok(res, { reindexed: rows, search_available: rows > 0 });
}));

module.exports = router;
