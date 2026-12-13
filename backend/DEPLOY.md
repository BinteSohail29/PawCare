# Getting the backend online

The API is a normal Node service with a SQLite file. It needs a host with a
**persistent disk** — SQLite is a file, so a platform with an ephemeral
filesystem loses your inbox on every restart.

Three options, cheapest effort first.

---

## 1. Render (easiest)

`render.yaml` is already in this repo.

1. Push this folder to a GitHub repo.
2. Render → **New** → **Blueprint** → pick the repo.
3. Render reads `render.yaml`, attaches a 1 GB disk, and generates
   `JWT_SECRET` and `IP_HASH_SALT` for you.
4. Set `CORS_ORIGINS` in the dashboard to your real site origin.
5. After the first deploy, open the Shell tab and run:
   ```bash
   node scripts/create-admin.js you@example.com
   ```

You get `https://pawcare-api.onrender.com`. Check it:

```bash
curl https://pawcare-api.onrender.com/api/health
```

> The free plan has **no persistent disk** and sleeps after inactivity. Use
> Starter or above, or your data will not survive.

---

## 2. Fly.io

`fly.toml` is already in this repo.

```bash
fly launch --no-deploy --copy-config
fly volumes create pawcare_data --size 1
fly secrets set JWT_SECRET=$(openssl rand -hex 48) \
                IP_HASH_SALT=$(openssl rand -hex 48)
fly deploy
fly ssh console -C "node scripts/create-admin.js you@example.com"
```

---

## 3. Any VPS (Hostinger, Contabo, DigitalOcean, a Pakistani host)

```bash
git clone <your-repo> /opt/pawcare && cd /opt/pawcare
npm ci
cp .env.example .env
# fill JWT_SECRET and IP_HASH_SALT:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm run setup
node scripts/create-admin.js you@example.com

sudo npm i -g pm2
pm2 start server.js --name pawcare
pm2 save && pm2 startup
```

nginx in front:

```nginx
server {
  server_name api.yourdomain.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Then `sudo certbot --nginx -d api.yourdomain.com`, and set `TRUST_PROXY=1` in
`.env` so rate limiting sees real client IPs.

Or skip all of that: `docker compose up -d --build`.

---

## Pointing the page at it

Once the API has a domain, rebuild the page against it:

```bash
npm run bridge -- "/path/to/your.html"
```

then open `public/PawCare_with_backend.html` and set the base URL in the
commented block the build script inserted:

```html
<script>window.PAWCARE_API_BASE = "https://api.yourdomain.com";</script>
```

Serve that HTML from anywhere — Netlify, Vercel, GitHub Pages, Cloudflare
Pages, the same VPS. Set `CORS_ORIGINS` on the API to that site's origin.

---

## Before you go live

- [ ] `JWT_SECRET` and `IP_HASH_SALT` set, 32+ chars, not committed
- [ ] `CORS_ORIGINS` is your real origin, not `*`
- [ ] `TRUST_PROXY=1` if behind nginx/Cloudflare/a platform router
- [ ] `data/pawcare.db` on a persistent volume, and backed up
      (`sqlite3 data/pawcare.db ".backup backup.db"`)
- [ ] The 5 sample clinics replaced with real ones
- [ ] `npm run smoke` passes against the live URL:
      `SMOKE_BASE=https://api.yourdomain.com npm run smoke`

## Backups

```bash
# safe while the server is running
sqlite3 /var/data/pawcare.db ".backup /var/data/backup-$(date +%F).db"
```

Keep the `.db`, `.db-wal` and `.db-shm` files together if you copy them raw.
