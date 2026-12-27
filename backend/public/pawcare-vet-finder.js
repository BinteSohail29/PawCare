/* =========================================================================
 * PawCare vet finder  v1.0
 * -------------------------------------------------------------------------
 * Replaces the placeholder "Find a Vet" panel with a working map.
 *
 *   - real geolocation, with an explicit reason whenever it fails
 *   - a city picker so the feature still works when location is refused
 *   - live clinic data from OpenStreetMap via the Overpass API (no key,
 *     two endpoints, the second used if the first is busy)
 *   - results sorted by true great-circle distance, with directions links
 *   - a referenced fallback list of major Pakistani veterinary hospitals
 *     when OpenStreetMap has nothing mapped nearby
 *   - English and Urdu, following the page's own language toggle
 *
 * REQUIREMENTS: this needs a real browser page served over https (or
 * http://localhost). Geolocation and map tiles are both blocked inside the
 * Claude artifact sandbox, which is why the panel showed "permission denied"
 * there no matter what the code did.
 * ========================================================================= */
(function () {
  'use strict';

  /* ------------------------------------------------------------ config -- */

  var OVERPASS = [
    'https://overpass.private.coffee/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ];

  var DEFAULT_RADIUS_KM = 15;
  var RADIUS_STEPS = [5, 15, 30, 60];

  /** Well-known city centres, so the finder works without geolocation. */
  var CITIES = [
    { en: 'Karachi',    ur: 'کراچی',        lat: 24.8607, lng: 67.0011 },
    { en: 'Lahore',     ur: 'لاہور',        lat: 31.5204, lng: 74.3587 },
    { en: 'Islamabad',  ur: 'اسلام آباد',   lat: 33.6844, lng: 73.0479 },
    { en: 'Rawalpindi', ur: 'راولپنڈی',     lat: 33.5651, lng: 73.0169 },
    { en: 'Faisalabad', ur: 'فیصل آباد',    lat: 31.4504, lng: 73.1350 },
    { en: 'Multan',     ur: 'ملتان',        lat: 30.1575, lng: 71.5249 },
    { en: 'Peshawar',   ur: 'پشاور',        lat: 34.0151, lng: 71.5249 },
    { en: 'Quetta',     ur: 'کوئٹہ',        lat: 30.1798, lng: 66.9750 },
    { en: 'Hyderabad',  ur: 'حیدرآباد',     lat: 25.3960, lng: 68.3578 },
    { en: 'Gujranwala', ur: 'گوجرانوالہ',   lat: 32.1877, lng: 74.1945 },
    { en: 'Sialkot',    ur: 'سیالکوٹ',      lat: 32.4945, lng: 74.5229 },
    { en: 'Bahawalpur', ur: 'بہاولپور',     lat: 29.3956, lng: 71.6836 },
    { en: 'Sargodha',   ur: 'سرگودھا',      lat: 32.0836, lng: 72.6711 },
    { en: 'Sukkur',     ur: 'سکھر',         lat: 27.7052, lng: 68.8574 },
    { en: 'Abbottabad', ur: 'ایبٹ آباد',    lat: 34.1688, lng: 73.2215 },
    { en: 'Mardan',     ur: 'مردان',        lat: 34.1989, lng: 72.0231 },
    { en: 'Sahiwal',    ur: 'ساہیوال',      lat: 30.6682, lng: 73.1114 },
    { en: 'Gujrat',     ur: 'گجرات',        lat: 32.5740, lng: 74.0789 }
  ];

  /**
   * Directory of well-known veterinary hospitals, shown only when nothing is
   * mapped nearby in OpenStreetMap. These are reference entries compiled from
   * published sources, not live records: no coordinates are asserted, each
   * links to a map search by name, and the panel says to phone ahead.
   */
  var DIRECTORY = [
    { name: 'Richmond Crawford Veterinary Hospital', city: 'Karachi',
      note: { en: 'Government hospital on M.A. Jinnah Road; long-running free treatment service.',
              ur: 'ایم اے جناح روڈ پر سرکاری ہسپتال؛ دیرینہ مفت علاج کی سہولت۔' } },
    { name: 'Army Veterinary Hospital DHA Phase 2', city: 'Karachi',
      note: { en: 'Near PNS Shifa, DHA Phase 2.', ur: 'پی این ایس شفا کے قریب، ڈی ایچ اے فیز 2۔' } },
    { name: 'UVAS Outdoor Hospital City Campus', city: 'Lahore',
      note: { en: 'University of Veterinary and Animal Sciences, Out Fall Road. Year-round emergency service.',
              ur: 'یونیورسٹی آف ویٹرنری اینڈ اینیمل سائنسز، آؤٹ فال روڈ۔ سال بھر ہنگامی سہولت۔' } },
    { name: 'UVAS Pet Centre', city: 'Lahore',
      note: { en: 'Pet-focused centre run by UVAS.', ur: 'یو وی اے ایس کا پالتو جانوروں کا مرکز۔' } },
    { name: 'Modern Pets Hospital Model Town', city: 'Lahore',
      note: { en: 'Operation theatre, pharmacy, laboratory and X-ray on site.',
              ur: 'آپریشن تھیٹر، فارمیسی، لیبارٹری اور ایکس رے کی سہولت۔' } },
    { name: 'Pet City Animal Hospital Model Town', city: 'Lahore',
      note: { en: 'Bank Square, Model Town.', ur: 'بینک اسکوائر، ماڈل ٹاؤن۔' } }
  ];

  /* ----------------------------------------------------------- helpers -- */

  var state = { lat: null, lng: null, label: '', radiusKm: DEFAULT_RADIUS_KM, map: null, layer: null, results: [], cityIndex: null };

  /**
   * Leaflet publishes itself as the global `L` — and so does this page, which
   * uses `L` for the current language. Whichever loads second destroys the
   * other. Leaflet ships noConflict() for exactly this: it hands back the
   * library and restores whatever `L` meant before. The library is kept here
   * under its own name and the page keeps its language variable.
   */
  var LF = null;

  function lang() { return document.documentElement.lang === 'ur' ? 'ur' : 'en'; }
  function isUr() { return lang() === 'ur'; }
  function t(en, ur) { return isUr() ? ur : en; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function haversineKm(aLat, aLng, bLat, bLng) {
    var R = 6371.0088, toRad = function (d) { return d * Math.PI / 180; };
    var dLat = toRad(bLat - aLat), dLng = toRad(bLng - aLng);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function loadOnce(tag, attrs) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector(tag + '[data-pawcare="' + attrs.key + '"]');
      if (existing) { resolve(); return; }
      var n = document.createElement(tag);
      n.setAttribute('data-pawcare', attrs.key);
      Object.keys(attrs).forEach(function (k) { if (k !== 'key') n.setAttribute(k, attrs[k]); });
      n.onload = function () { resolve(); };
      n.onerror = function () { reject(new Error('could not load ' + attrs.key)); };
      document.head.appendChild(n);
    });
  }

  /** Leaflet is fetched only when the section is actually used. */
  function loadLeaflet() {
    if (LF && LF.map) return Promise.resolve();
    return loadOnce('link', {
      key: 'leaflet-css', rel: 'stylesheet',
      href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'
    }).then(function () {
      return loadOnce('script', {
        key: 'leaflet-js',
        src: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'
      }).then(function () {
        if (!window.L) throw new Error('Leaflet did not load');
        // Take the library and give the page its `L` back in the same tick,
        // before any other script can read the wrong one.
        LF = (typeof window.L.noConflict === 'function') ? window.L.noConflict() : window.L;
      });
    });
  }

  /* -------------------------------------------------------------- UI ----- */

  var ui = {};

  /**
   * Leaflet's default marker is an external PNG resolved relative to its CSS.
   * A divIcon drawn in CSS removes that dependency entirely — nothing to
   * 404, and it matches the page's gold palette.
   */
  function injectMarkerStyles() {
    if (document.getElementById('vfPinStyle')) return;
    var st = document.createElement('style');
    st.id = 'vfPinStyle';
    st.textContent =
      '.vf-pin{position:relative;width:28px;height:28px}' +
      '.vf-pin i{position:absolute;inset:0;border-radius:50% 50% 50% 0;' +
        'transform:rotate(-45deg);background:var(--ac,#e3b25b);' +
        'border:2px solid rgba(0,0,0,.45);box-shadow:0 2px 8px rgba(0,0,0,.5)}' +
      '.vf-pin b{position:absolute;inset:0;display:flex;align-items:center;' +
        'justify-content:center;font:700 12px Inter,sans-serif;color:#1a1405;z-index:1}' +
      '.vf-pin.urg i{background:var(--wa,#ff8a78)}' +
      '.leaflet-container{background:#0d1210}' +
      '.leaflet-popup-content-wrapper,.leaflet-popup-tip{background:#121a16;color:#f3efe6}' +
      '.leaflet-popup-content a{color:#e3b25b}';
    document.head.appendChild(st);
  }

  function buildPanel() {
    var section = document.getElementById('vet');
    if (!section) return false;

    var panel = section.querySelector('.panel');
    if (!panel) return false;

    // Keep the page's own buttons working; append below them.
    var host = el('div');
    host.id = 'vetfinder';
    host.style.cssText = 'margin-top:18px;text-align:start';

    /* controls */
    var controls = el('div');
    controls.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:14px';

    // Take over the page's existing "Use my location" button rather than
    // adding a second one. Its label stays the page's, so the page's own
    // translation pass keeps handling it.
    ui.locate = document.getElementById('loc');
    if (ui.locate) ui.locate.onclick = function () { locateMe(); };

    ui.city = document.createElement('select');
    ui.city.id = 'vfCity';
    ui.city.style.cssText = 'min-width:180px';

    ui.radius = document.createElement('select');
    ui.radius.id = 'vfRadius';

    controls.appendChild(ui.city);
    controls.appendChild(ui.radius);

    /* status line */
    ui.status = el('div');
    ui.status.id = 'vfStatus';
    ui.status.style.cssText = 'color:var(--mu);font-size:14px;text-align:center;margin-bottom:12px;min-height:22px';

    /* map */
    ui.map = el('div');
    ui.map.id = 'vfMap';
    ui.map.style.cssText =
      'height:380px;border-radius:14px;overflow:hidden;border:1px solid var(--bd);' +
      'background:rgba(255,255,255,.03);display:none';

    /* results */
    ui.results = el('div');
    ui.results.id = 'vfResults';
    ui.results.style.cssText = 'margin-top:16px';

    host.appendChild(controls);
    host.appendChild(ui.status);
    host.appendChild(ui.map);
    host.appendChild(ui.results);
    panel.appendChild(host);
    injectMarkerStyles();

    ui.city.onchange = function () {
      var i = ui.city.value;
      if (i === '') return;
      var c = CITIES[Number(i)];
      state.cityIndex = Number(i);
      setOrigin(c.lat, c.lng, isUr() ? c.ur : c.en, false);
    };
    ui.radius.onchange = function () {
      state.radiusKm = Number(ui.radius.value);
      if (state.lat != null) search();
    };

    paintLabels();
    return true;
  }

  /** Re-labels every control; called again whenever the language changes. */
  function paintLabels() {
    if (!ui.city) return;

    var cityValue = ui.city.value;
    ui.city.innerHTML = '';
    var first = document.createElement('option');
    first.value = '';
    first.textContent = t('Or choose a city…', 'یا شہر منتخب کریں…');
    ui.city.appendChild(first);
    CITIES.forEach(function (c, i) {
      var o = document.createElement('option');
      o.value = String(i);
      o.textContent = isUr() ? c.ur : c.en;
      ui.city.appendChild(o);
    });
    ui.city.value = cityValue;

    var radiusValue = ui.radius.value || String(DEFAULT_RADIUS_KM);
    ui.radius.innerHTML = '';
    RADIUS_STEPS.forEach(function (km) {
      var o = document.createElement('option');
      o.value = String(km);
      o.textContent = isUr() ? ('‫' + km + ' کلومیٹر کے اندر') : ('Within ' + km + ' km');
      ui.radius.appendChild(o);
    });
    ui.radius.value = radiusValue;

    // The origin's name is language-dependent too.
    if (state.cityIndex != null) {
      var picked = CITIES[state.cityIndex];
      state.label = isUr() ? picked.ur : picked.en;
    } else if (state.precise) {
      state.label = t('your location', 'آپ کی لوکیشن');
    }

    if (state.lat != null) renderResults();
  }

  function status(message, tone) {
    ui.status.textContent = message;
    ui.status.style.color = tone === 'bad' ? 'var(--wa)' : 'var(--mu)';
  }

  /* ------------------------------------------------------- geolocation -- */
  /**
   * Explains exactly why a location attempt failed, instead of the single
   * catch-all message the original page showed.
   */
  function locateMe() {
    if (!navigator.geolocation) {
      status(t('This browser has no location support. Choose a city below instead.',
               'اس براؤزر میں لوکیشن کی سہولت نہیں۔ نیچے سے شہر منتخب کریں۔'), 'bad');
      return;
    }

    // Geolocation is only granted on https (or localhost). Saying so beats a
    // bare "permission denied", which is what a browser reports here.
    if (!window.isSecureContext) {
      status(t('Location needs a secure (https) page. Open the https link, or choose a city below.',
               'لوکیشن کے لیے محفوظ (https) صفحہ ضروری ہے۔ https لنک کھولیں یا نیچے سے شہر منتخب کریں۔'), 'bad');
      return;
    }

    status(t('Finding your location…', 'آپ کی لوکیشن تلاش کی جا رہی ہے…'));
    if (ui.locate) ui.locate.disabled = true;

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        if (ui.locate) ui.locate.disabled = false;
        ui.city.value = '';
        setOrigin(pos.coords.latitude, pos.coords.longitude,
                  t('your location', 'آپ کی لوکیشن'), true, pos.coords.accuracy);
      },
      function (err) {
        if (ui.locate) ui.locate.disabled = false;
        var msg;
        if (err.code === 1) {
          msg = t('Location permission was blocked. Allow it from the icon in the address bar, or choose a city below.',
                  'لوکیشن کی اجازت بند ہے۔ ایڈریس بار کے آئیکن سے اجازت دیں، یا نیچے سے شہر منتخب کریں۔');
        } else if (err.code === 2) {
          msg = t('Your position could not be determined. Choose a city below instead.',
                  'آپ کی پوزیشن معلوم نہیں ہو سکی۔ نیچے سے شہر منتخب کریں۔');
        } else {
          msg = t('Location timed out. Try again, or choose a city below.',
                  'لوکیشن میں تاخیر ہو گئی۔ دوبارہ کوشش کریں یا شہر منتخب کریں۔');
        }
        status(msg, 'bad');
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  function setOrigin(lat, lng, label, precise, accuracy) {
    state.lat = lat; state.lng = lng; state.label = label; state.precise = !!precise;
    if (precise) state.cityIndex = null;
    state.accuracy = accuracy;
    showMap().then(search);
  }

  /* --------------------------------------------------------------- map -- */

  function showMap() {
    return loadLeaflet().then(function () {
      ui.map.style.display = 'block';

      if (!state.map) {
        state.map = LF.map('vfMap', { scrollWheelZoom: false }).setView([state.lat, state.lng], 12);
        LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(state.map);
        state.layer = LF.layerGroup().addTo(state.map);
      } else {
        state.map.setView([state.lat, state.lng], 12);
        state.layer.clearLayers();
      }

      // Leaflet needs a nudge when its container was hidden at creation.
      setTimeout(function () { state.map.invalidateSize(); }, 80);

      var here = LF.circleMarker([state.lat, state.lng], {
        radius: 8, color: '#e3b25b', fillColor: '#e3b25b', fillOpacity: 0.9, weight: 2,
      }).addTo(state.layer);
      here.bindPopup(state.label || t('You are here', 'آپ یہاں ہیں'));

      if (state.precise && state.accuracy) {
        LF.circle([state.lat, state.lng], {
          radius: Math.min(state.accuracy, 2000),
          color: '#e3b25b', weight: 1, opacity: 0.35, fillOpacity: 0.06,
        }).addTo(state.layer);
      }
    }).catch(function () {
      ui.map.style.display = 'none';
      status(t('The map could not load, but the clinic list below still works.',
               'نقشہ لوڈ نہیں ہو سکا، لیکن نیچے کلینک کی فہرست کام کر رہی ہے۔'), 'bad');
    });
  }

  /* ----------------------------------------------------------- search -- */

  function overpassQuery(lat, lng, radiusM) {
    return '[out:json][timeout:20];nwr["amenity"="veterinary"](around:' +
      radiusM + ',' + lat + ',' + lng + ');out center tags;';
  }

  /**
   * These are free, shared servers that turn many requests away with an
   * instant "busy". Asking again a moment later usually works, so this goes
   * round the list until one answers or the time is up.
   */
  function askOverpass(query, attempt, startedAt) {
    attempt = attempt || 0;
    startedAt = startedAt || Date.now();

    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 12000) : null;

    return fetch(OVERPASS[attempt % OVERPASS.length], {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query),
      signal: controller ? controller.signal : undefined,
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      if (timer) clearTimeout(timer);
      return data;
    }, function () {
      if (timer) clearTimeout(timer);
      if (attempt >= 14 || Date.now() - startedAt > 25000) throw new Error('no endpoint answered');
      return new Promise(function (next) {
        setTimeout(next, attempt % OVERPASS.length === OVERPASS.length - 1 ? 1000 : 150);
      }).then(function () { return askOverpass(query, attempt + 1, startedAt); });
    });
  }

  /**
   * Clinics across Pakistan, saved with the site at each deployment. Filtered
   * here in the browser, so results are instant and the visitor's position is
   * sent nowhere. Hosts without the file simply use the live lookup.
   */
  var saved = null;
  function savedClinics() {
    if (!saved) {
      saved = fetch('clinics-pk.json').then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).catch(function () { return { elements: [] }; });
    }
    return saved;
  }

  function findClinics() {
    return savedClinics().then(function (data) {
      var covered = false;
      var near = data.elements.filter(function (e) {
        var km = haversineKm(state.lat, state.lng, e.lat, e.lon);
        if (km < 250) covered = true;
        return km <= state.radiusKm;
      });
      // Where the saved list applies, "none nearby" is an answer in itself.
      return covered ? { elements: near }
        : askOverpass(overpassQuery(state.lat, state.lng, state.radiusKm * 1000));
    });
  }

  var searchTurn = 0;
  function search() {
    if (state.lat == null) return;

    status(t('Searching for veterinary clinics nearby…', 'قریبی ویٹرنری کلینک تلاش کیے جا رہے ہیں…'));
    ui.results.innerHTML = '';

    var turn = ++searchTurn;
    findClinics()
      .then(function (data) {
        if (turn !== searchTurn) return; // a newer search has started
        var items = (data && data.elements ? data.elements : []).map(function (e) {
          var lat = e.lat != null ? e.lat : (e.center && e.center.lat);
          var lng = e.lon != null ? e.lon : (e.center && e.center.lon);
          if (lat == null || lng == null) return null;
          var tags = e.tags || {};
          return {
            name: tags.name || tags['name:en'] || t('Unnamed veterinary clinic', 'بےنام ویٹرنری کلینک'),
            phone: tags.phone || tags['contact:phone'] || null,
            website: tags.website || tags['contact:website'] || null,
            hours: tags.opening_hours || null,
            emergency: tags.emergency === 'yes',
            street: [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') || null,
            lat: lat, lng: lng,
            km: haversineKm(state.lat, state.lng, lat, lng),
          };
        }).filter(Boolean);

        items.sort(function (a, b) { return a.km - b.km; });
        state.results = items;
        renderResults();
      })
      .catch(function () {
        if (turn !== searchTurn) return;
        state.results = [];
        renderResults(true);
      });
  }

  /* ---------------------------------------------------------- results -- */

  function mapsLink(item) {
    return 'https://www.google.com/maps/dir/?api=1&destination=' + item.lat + ',' + item.lng;
  }

  function searchLink(text) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(text);
  }

  function renderResults(failed) {
    ui.results.innerHTML = '';
    if (state.layer) state.layer.eachLayer(function (l) { if (l.options && l.options.pawcarePin) state.layer.removeLayer(l); });

    if (failed) {
      status(t('The clinic directory could not be reached just now. Well-known hospitals are listed below.',
               'کلینک ڈائریکٹری تک رسائی نہیں ہو سکی۔ نیچے معروف ہسپتال درج ہیں۔'), 'bad');
      renderDirectory();
      return;
    }

    if (!state.results.length) {
      status(t('No clinics are mapped within ' + state.radiusKm + ' km. Try a wider radius, or see the hospitals below.',
               '‫' + state.radiusKm + ' کلومیٹر کے اندر کوئی کلینک درج نہیں۔ دائرہ بڑھائیں یا نیچے ہسپتال دیکھیں۔'), 'bad');
      renderDirectory();
      return;
    }

    status(t(state.results.length + ' clinic' + (state.results.length === 1 ? '' : 's') +
             ' found within ' + state.radiusKm + ' km of ' + state.label + '.',
             state.label + ' سے ' + state.radiusKm + ' کلومیٹر کے اندر ' + state.results.length + ' کلینک ملے۔'));

    var heading = el('h3', '', t('Nearest clinics', 'قریب ترین کلینک'));
    heading.style.cssText = 'font:700 22px "Playfair Display",Georgia,serif;margin:0 0 12px';
    ui.results.appendChild(heading);

    state.results.slice(0, 25).forEach(function (item, i) {
      /* map pin */
      if (state.layer && LF) {
        var icon = LF.divIcon({
          className: '',
          html: '<div class="vf-pin' + (item.emergency ? ' urg' : '') + '">' +
                '<i></i><b>' + (i + 1) + '</b></div>',
          iconSize: [28, 28],
          iconAnchor: [14, 28],
          popupAnchor: [0, -26],
        });
        var pin = LF.marker([item.lat, item.lng], { pawcarePin: true, icon: icon }).addTo(state.layer);
        var popup = el('div');
        popup.appendChild(el('b', '', item.name));
        popup.appendChild(el('div', '', item.km.toFixed(1) + ' km'));
        var go = document.createElement('a');
        go.href = mapsLink(item); go.target = '_blank'; go.rel = 'noopener';
        go.textContent = t('Directions', 'راستہ');
        popup.appendChild(go);
        pin.bindPopup(popup);
      }

      /* list card */
      var card = el('div', 'glass');
      card.style.cssText = 'padding:14px 16px;border-radius:12px;margin-bottom:10px;border:1px solid var(--bd)';

      var top = el('div');
      top.style.cssText = 'display:flex;gap:10px;align-items:baseline;flex-wrap:wrap';

      var num = el('span', '', String(i + 1));
      num.style.cssText =
        'flex:0 0 auto;width:22px;height:22px;border-radius:50%;display:inline-flex;' +
        'align-items:center;justify-content:center;font:700 12px Inter,sans-serif;' +
        'background:' + (item.emergency ? 'var(--wa)' : 'var(--ac)') + ';color:#1a1405';
      top.appendChild(num);

      var name = el('b', '', item.name);
      name.style.cssText = 'font-size:16px';
      top.appendChild(name);

      if (item.emergency) {
        var em = el('span', 'tag urg', t('Emergency', 'ہنگامی'));
        top.appendChild(em);
      }

      var dist = el('span', '', item.km.toFixed(1) + ' km');
      dist.style.cssText = 'color:var(--ac2);font-size:13px;margin-inline-start:auto';
      top.appendChild(dist);
      card.appendChild(top);

      if (item.street) {
        var addr = el('div', '', item.street);
        addr.style.cssText = 'color:var(--mu);font-size:13px;margin-top:4px';
        card.appendChild(addr);
      }
      if (item.hours) {
        var hrs = el('div', '', t('Hours: ', 'اوقات: ') + item.hours);
        hrs.style.cssText = 'color:var(--mu);font-size:13px;margin-top:2px';
        card.appendChild(hrs);
      }

      var links = el('div');
      links.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:10px';

      var dir = document.createElement('a');
      dir.className = 'btn'; dir.href = mapsLink(item);
      dir.target = '_blank'; dir.rel = 'noopener';
      dir.style.cssText = 'padding:7px 16px;font-size:13px';
      dir.textContent = t('Directions', 'راستہ');
      links.appendChild(dir);

      if (item.phone) {
        var call = document.createElement('a');
        call.className = 'btn g'; call.href = 'tel:' + item.phone.replace(/\s+/g, '');
        call.style.cssText = 'padding:7px 16px;font-size:13px';
        call.textContent = t('Call ', 'کال ') + item.phone;
        links.appendChild(call);
      }
      if (item.website && /^https:\/\//i.test(item.website)) {
        var site = document.createElement('a');
        site.className = 'btn g'; site.href = item.website;
        site.target = '_blank'; site.rel = 'noopener';
        site.style.cssText = 'padding:7px 16px;font-size:13px';
        site.textContent = t('Website', 'ویب سائٹ');
        links.appendChild(site);
      }

      card.appendChild(links);
      ui.results.appendChild(card);
    });

    var credit = el('p', '', t(
      'Clinic data from OpenStreetMap contributors. Always phone ahead in an emergency.',
      'کلینک کی معلومات اوپن اسٹریٹ میپ سے۔ ہنگامی حالت میں پہلے فون ضرور کریں۔'));
    credit.style.cssText = 'color:var(--mu);font-size:12px;margin-top:14px';
    ui.results.appendChild(credit);
  }

  /** Reference list, shown only when the live search finds nothing. */
  function renderDirectory() {
    var wrap = el('div');
    wrap.style.cssText = 'margin-top:14px';

    var h = el('h3', '', t('Well-known veterinary hospitals', 'معروف ویٹرنری ہسپتال'));
    h.style.cssText = 'font:700 20px "Playfair Display",Georgia,serif;margin:0 0 6px';
    wrap.appendChild(h);

    var note = el('p', 'note', t(
      'Reference list, not live availability. Phone the hospital to confirm before travelling.',
      'یہ حوالہ جاتی فہرست ہے، موجودہ دستیابی نہیں۔ جانے سے پہلے فون کر کے تصدیق کریں۔'));
    note.style.cssText = 'font-size:13px';
    wrap.appendChild(note);

    DIRECTORY.forEach(function (d) {
      var row = el('div');
      row.style.cssText = 'padding:12px 0;border-bottom:1px solid var(--bd)';

      var line = el('div');
      line.style.cssText = 'display:flex;gap:10px;align-items:baseline;flex-wrap:wrap';
      var nm = el('b', '', d.name);
      var ct = el('span', '', d.city);
      ct.style.cssText = 'color:var(--ac2);font-size:13px';
      line.appendChild(nm); line.appendChild(ct);
      row.appendChild(line);

      var desc = el('div', '', isUr() ? d.note.ur : d.note.en);
      desc.style.cssText = 'color:var(--mu);font-size:13px;margin-top:4px';
      row.appendChild(desc);

      var a = document.createElement('a');
      a.href = searchLink(d.name + ' ' + d.city + ' Pakistan');
      a.target = '_blank'; a.rel = 'noopener';
      a.textContent = t('Find on map', 'نقشے پر دیکھیں');
      a.style.cssText = 'color:var(--ac);font-size:13px;display:inline-block;margin-top:6px';
      row.appendChild(a);

      wrap.appendChild(row);
    });

    ui.results.appendChild(wrap);
  }

  /* -------------------------------------------------------------- boot -- */

  function boot() {
    if (!buildPanel()) return;

    status(t('Use your location, or pick a city, to see clinics on the map.',
             'نقشے پر کلینک دیکھنے کے لیے اپنی لوکیشن استعمال کریں یا شہر منتخب کریں۔'));

    // Follow the page's own language toggle without touching setLang().
    try {
      var last = lang();
      new MutationObserver(function () {
        if (lang() !== last) { last = lang(); paintLabels(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) { /* no observer */ }

    // If permission was granted earlier, locate without a second click.
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then(function (p) {
        if (p.state === 'granted') locateMe();
      }).catch(function () { /* unsupported */ });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }
})();
