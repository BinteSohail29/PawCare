# Getting PawCare online

One Vercel project serves the site and the API; Supabase holds the data.

1. **Vercel → Add New → Project**, import this repository, and set
   **Root Directory** to `backend`. `vercel.json` covers the rest.
2. In that project, **Storage → Supabase → Create**. It sets `POSTGRES_URL`
   on its own; there is nothing to copy.
3. **Redeploy.** The build creates the tables and loads the disease library,
   once. Later deployments apply new migrations and leave your data alone.
4. **First admin.** In Supabase open the table `app_meta` and copy the value
   of `setup_code`. Go to `/admin.html`, enter the code and choose an email
   and password. The code works once.

Check it: `https://<your-site>/api/health` should say `"status":"ok"`.

## Things to know

- Preview deployments never touch the database.
- Contact messages arrive in `/admin.html`. No email is sent for them.
- Changing the database password signs every admin out.
- The free Vercel plan is for non-commercial sites.

- Every deployment writes a page per disease and per animal in English and
  Urdu, plus About, Privacy, `sitemap.xml`, `robots.txt` and `llms.txt`. Short
  disease text comes from the database, the longer guides and their sources
  from `data/articles*.js`. Redeploy after editing a disease through the admin API.
  Addresses follow the project's production domain.
- The Privacy page (`data/site-pages.js`) describes what the code stores and
  which outside services it uses. Update it before adding ads or a new service.
- Visitor feedback arrives in `/admin.html`. The smoke test leaves one sample
  answer behind, so do not run it against the live site.

## Lost the only admin login

In Supabase, open the SQL editor. First look at who has an account:

```sql
select email, role, created_at, last_login_at from users;
```

If the only account listed is yours, this removes it and prints a new one-time
code. Messages and visitor history stay. Then use the code at `/admin.html`.

```sql
delete from users;
insert into app_meta (key, value)
values ('setup_code', upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)))
on conflict (key) do update set value = excluded.value
returning value;
```

## Back up

```bash
pg_dump "$DATABASE_URL" --schema=public --no-owner > pawcare-$(date +%F).sql
```

## Test a live deployment

```bash
SMOKE_BASE=https://<your-site> npm run smoke
```

The full suite needs the sample clinics, so its vet checks pass only against a
development database.
