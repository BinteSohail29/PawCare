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
