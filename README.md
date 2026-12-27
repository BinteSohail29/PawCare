# PawCare — Animal Health & Care

Bilingual (English / اردو) animal health site: a disease library for eight
animal categories, a symptom guide, home-care advice, a working vet finder
with a live map, and a contact form.

**Live site:** https://bintesohail29.github.io/pawcare/

---

## What's here

```
index.html     the complete public site — one self-contained file
backend/       Node + Express + PostgreSQL API and admin inbox (see backend/README.md)
```

`index.html` needs no build step, no server and no sign-in. Open it in any
browser or drop it on any static host.

---

## The site

| Section | What it does |
|---|---|
| Disease library | 26 conditions across 8 animal categories, searchable in both languages |
| Symptom guide | Pick an animal and the signs you see; ranked possible conditions |
| Home care | First aid, feeding, hygiene and prevention |
| **Find a vet** | Your location on a map, with the nearest clinics listed by distance |
| Contact | Message form |

### The vet finder

- Real geolocation, with a specific reason shown whenever it fails rather
  than one catch-all message
- A picker of 18 Pakistani cities, so it still works if location is refused
- Live clinic data from **OpenStreetMap** via the Overpass API — no API key,
  with a second endpoint used automatically if the first is busy
- Adjustable radius (5 / 15 / 30 / 60 km), results sorted by true
  great-circle distance
- Numbered map pins matched to numbered result cards; emergency clinics
  flagged in red
- Directions, phone and website links per clinic
- A referenced list of well-known Pakistani veterinary hospitals when
  OpenStreetMap has nothing mapped nearby

**Geolocation requires https.** GitHub Pages serves https, so it works there.
Opening the file directly from disk (`file://`) will not grant location — the
page says so explicitly instead of failing silently.

---

## Two fixes worth knowing about

**1. A load-order bug left four buttons dead.** The first `<script>` called
`list()` → `card()`, which reads the language variable `L`, but `L` was only
declared in the second `<script>`. The resulting `ReferenceError` aborted the
rest of that script, so `#send`, `#go`, `#clr` and `#loc` never got their
handlers and `init()` never ran. Declaring `var GP = "", L = "en"` in `<head>`,
before anything reads it, makes the page's own code run as written.

**2. Leaflet and the page both wanted the global `L`.** The page uses `L` for
the current language; Leaflet publishes itself as `L`. Whichever loaded second
destroyed the other. The vet finder calls `L.noConflict()`, which hands back
the library and restores the page's variable.

---

## Running it

Just open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Location works on `localhost` and on https, not on a plain `file://` path.

---

## Optional backend

`backend/` is a full REST API — PostgreSQL schema, bilingual search,
server-side symptom matching, a vet directory, a contact inbox, JWT auth and
an admin API. The public site does not need it.

```bash
cd backend
npm install
cp .env.example .env     # fill JWT_SECRET and IP_HASH_SALT
npm run extract -- ../index.html
npm run setup
npm start
```

See `backend/README.md` and `backend/DEPLOY.md`.

---

## Credits

Clinic data © OpenStreetMap contributors, via the
[Overpass API](https://overpass-api.de/). Maps rendered with
[Leaflet](https://leafletjs.com/).

Educational information only — always consult a licensed veterinarian.
