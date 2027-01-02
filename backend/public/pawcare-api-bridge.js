/* =========================================================================
 * PawCare API bridge  v1.0
 * -------------------------------------------------------------------------
 * Connects the existing PawCare page to the PawCare backend WITHOUT changing
 * a single line of the page's own markup, styles or logic.
 *
 * How it works
 *   The page already asks for a storage layer via `claude.use("db")` and falls
 *   back to localStorage when that is unavailable. This file supplies an object
 *   with exactly that shape, backed by the real REST API. The page's own
 *   contact handler then runs unmodified and its messages land in SQL.
 *
 * It must load BEFORE the page's main <script>, i.e. inside <head>.
 * scripts/build-frontend.js inserts it there automatically.
 *
 * It never:
 *   - overwrites an existing window.claude (so it is inert inside a real
 *     Claude artifact runtime)
 *   - replaces page functions; it only wraps them, always calling the original
 *   - throws into the page; every failure degrades to the page's own fallback
 * ========================================================================= */
(function () {
  'use strict';

  /* ----------------------------------------------------------- settings -- */

  var CFG = {
    // Same origin by default. Override before this script loads:
    //   <script>window.PAWCARE_API_BASE = "https://api.example.com";</script>
    base: (window.PAWCARE_API_BASE || '').replace(/\/+$/, ''),
    // Send anonymous usage events (page views, searches, symptom checks).
    telemetry: window.PAWCARE_TELEMETRY !== false,
    // Replace the page's built-in disease data with the server's on load.
    // OFF by default: the page is fully functional offline and hydrating is
    // only useful once content is edited through the admin API.
    hydrate: window.PAWCARE_HYDRATE_CONTENT === true,
    debug: window.PAWCARE_DEBUG === true,
    timeoutMs: 12000,
  };

  var api = function (p) { return CFG.base + '/api' + p; };
  var log = function () {
    if (CFG.debug && window.console) console.log.apply(console, ['[pawcare]'].concat([].slice.call(arguments)));
  };

  /* -------------------------------------------------------- visitor id --- */
  /**
   * A random id kept in localStorage so repeat visits can be grouped without
   * cookies or any third party. Not tied to a person and safe to clear.
   */
  function visitorId() {
    try {
      var k = 'pc_visitor', v = localStorage.getItem(k);
      if (!v) {
        v = (window.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(k, v);
      }
      return v;
    } catch (e) {
      return 'anon';
    }
  }

  var VISITOR = visitorId();

  /* ------------------------------------------------------------- fetch --- */

  function request(path, options) {
    options = options || {};
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, CFG.timeoutMs) : null;

    var init = {
      method: options.method || 'GET',
      headers: Object.assign(
        { 'Accept': 'application/json', 'X-Visitor-Id': VISITOR },
        options.body ? { 'Content-Type': 'application/json' } : {},
        options.headers || {}
      ),
      credentials: 'same-origin',
      signal: ctrl ? ctrl.signal : undefined,
    };
    if (options.body) init.body = JSON.stringify(options.body);

    return fetch(api(path), init)
      .then(function (res) {
        if (timer) clearTimeout(timer);
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (!res.ok || json.ok === false) {
            var err = new Error((json.error && json.error.message) || ('HTTP ' + res.status));
            err.status = res.status;
            err.details = json.error && json.error.details;
            throw err;
          }
          return json;
        });
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        throw err;
      });
  }

  /* --------------------------------------------------------- public API -- */
  /**
   * window.PawCareAPI — available to any future front-end work. The current
   * page does not call it; it exists so new features need no further plumbing.
   */
  var PawCareAPI = {
    version: '1.0',
    visitorId: VISITOR,
    online: null,                      // null until the first health check

    health:        function ()        { return request('/health'); },
    content:       function ()        { return request('/content'); },
    contentVersion:function ()        { return request('/content/version'); },
    animals:       function ()        { return request('/animals'); },
    symptoms:      function (animal)  { return request('/symptoms' + (animal ? '?animal=' + encodeURIComponent(animal) : '')); },

    diseases: function (params) {
      var qs = new URLSearchParams();
      Object.keys(params || {}).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null && params[k] !== '') qs.set(k, params[k]);
      });
      var q = qs.toString();
      return request('/diseases' + (q ? '?' + q : ''));
    },
    disease: function (slug) { return request('/diseases/' + encodeURIComponent(slug)); },

    symptomCheck: function (animal, symptoms, lang) {
      return request('/symptom-check', {
        method: 'POST',
        body: { animal: animal || undefined, symptoms: symptoms, lang: lang || currentLang() },
      });
    },

    vets: function (opts) {
      opts = opts || {};
      var qs = new URLSearchParams();
      if (opts.lat !== undefined && opts.lng !== undefined) { qs.set('lat', opts.lat); qs.set('lng', opts.lng); }
      if (opts.radiusKm) qs.set('radius_km', opts.radiusKm);
      if (opts.city) qs.set('city', opts.city);
      if (opts.type) qs.set('type', opts.type);
      if (opts.open24h) qs.set('open_24h', '1');
      if (opts.largeAnimals) qs.set('large_animals', '1');
      var q = qs.toString();
      return request('/vets' + (q ? '?' + q : ''));
    },

    sendMessage: function (payload) {
      return request('/contact', {
        method: 'POST',
        body: {
          name: payload.name,
          email: payload.email,
          message: payload.message,
          lang: payload.lang || currentLang(),
          visitor_id: VISITOR,
          client_timestamp: payload.at || undefined,
        },
      });
    },

    sendFeedback: function (body) { return request('/feedback', { method: 'POST', body: body }); },

    track: function (type, extra) {
      if (!CFG.telemetry) return Promise.resolve({ ok: true, skipped: true });
      return request('/events', {
        method: 'POST',
        body: Object.assign(
          { type: type, path: location.pathname + location.hash, lang: currentLang(), visitor_id: VISITOR },
          extra || {}
        ),
      }).catch(function () { /* telemetry never disturbs the page */ });
    },
  };

  function currentLang() {
    try { return document.documentElement.lang === 'ur' ? 'ur' : 'en'; } catch (e) { return 'en'; }
  }

  window.PawCareAPI = PawCareAPI;

  /* ------------------------------------------------- claude.use() shim --- */
  /**
   * The page does:
   *     db  = await claude.use("db");
   *     usr = await claude.use("user");  uid = await usr.id();
   *     r = db.doc("messages/" + uid);
   *     s = await r.get();                       // must not be from cache
   *     L = (s.exists ? s.data().items : []) || [];
   *     L.push(rec);
   *     await r.set({ items: L.slice(-20) });
   *
   * so this shim returns a document handle whose set() posts the newest record
   * to /api/contact. A rejected set() is exactly what the page's catch block
   * expects, and it falls back to its own localStorage queue — which this
   * bridge then replays once the server is reachable again.
   */
  function makeDbShim() {
    return {
      doc: function (docPath) {
        return {
          path: docPath,

          get: function () {
            // The page only reads in order to append. Reporting an empty,
            // non-cached document keeps that logic correct and avoids
            // downloading a message history the browser has no business holding.
            return Promise.resolve({
              exists: false,
              metadata: { fromCache: false },
              data: function () { return { items: [] }; },
            });
          },

          set: function (value) {
            var items = (value && value.items) || [];
            var rec = items[items.length - 1];
            if (!rec) return Promise.resolve({ written: false });

            return PawCareAPI.sendMessage(rec).then(function (res) {
              log('message stored', res.data && res.data.reference);
              // A successful send is a good moment to drain anything queued
              // from an earlier offline attempt.
              flushOutbox();
              return res;
            });
          },
        };
      },

      collection: function (name) {
        return { path: name, add: function (rec) { return PawCareAPI.sendMessage(rec); } };
      },
    };
  }

  function makeUserShim() {
    return {
      id: function () { return Promise.resolve(VISITOR); },
      isAuthenticated: function () { return Promise.resolve(false); },
    };
  }

  // Only define the shim when nothing else has. Inside a real Claude artifact
  // runtime the genuine object wins and this bridge stays out of the way.
  if (!window.claude) {
    window.claude = {
      use: function (what) {
        if (what === 'db') return Promise.resolve(makeDbShim());
        if (what === 'user') return Promise.resolve(makeUserShim());
        return Promise.resolve(null);
      },
    };
    log('claude.use shim installed');
  } else {
    log('existing window.claude detected — shim not installed');
  }

  /* ------------------------------------------------------ offline queue -- */
  /**
   * The page queues failed sends in localStorage["pc_outbox"]. Replay them,
   * keeping anything the server would not accept so nothing is silently lost.
   */
  function flushOutbox() {
    var queue;
    try {
      queue = JSON.parse(localStorage.getItem('pc_outbox') || '[]');
    } catch (e) { return; }
    if (!Array.isArray(queue) || !queue.length) return;

    log('flushing ' + queue.length + ' queued message(s)');

    var remaining = [];
    var pending = queue.map(function (rec) {
      if (!rec || !rec.name || !rec.email || !rec.message) return Promise.resolve();
      return PawCareAPI.sendMessage(rec).catch(function (err) {
        // 4xx means the server examined it and said no — dropping it prevents
        // an un-sendable record from being retried forever. Anything else is
        // treated as a transient failure and kept.
        if (!err.status || err.status >= 500 || err.status === 429) remaining.push(rec);
      });
    });

    Promise.all(pending).then(function () {
      try {
        if (remaining.length) localStorage.setItem('pc_outbox', JSON.stringify(remaining));
        else localStorage.removeItem('pc_outbox');
      } catch (e) { /* storage full or blocked */ }
      log('flush complete, ' + remaining.length + ' left queued');
    });
  }

  /** The pop-up is a summary; each disease also has a full page of its own. */
  function addPageLink(i) {
    var box = document.getElementById('mc');
    if (!box || typeof D === 'undefined' || !D[i]) return;
    var ur = currentLang() === 'ur', p = document.createElement('p'), a = document.createElement('a');
    a.href = (ur ? '/ur' : '') + '/diseases/' + D[i].n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.className = 'btn g'; a.style.cssText = 'display:inline-block;margin-top:4px';
    a.textContent = ur ? 'مکمل صفحہ پڑھیں' : 'Read the full page';
    p.appendChild(a); box.appendChild(p);
  }

  /* ---------------------------------------------- non-invasive telemetry -- */
  /**
   * Observers and capture-phase listeners only. No page handler is replaced,
   * so behaviour is identical with telemetry switched off.
   */
  function attachTelemetry() {
    if (!CFG.telemetry) return;

    // A shared link can name where it was shared: ?utm_source=linkedin
    var campaign = null;
    try { campaign = new URLSearchParams(location.search).get('utm_source'); } catch (e) { /* old browser */ }
    PawCareAPI.track('page_view', {
      ref: campaign ? ('utm:' + campaign).slice(0, 255) : (document.referrer || '').slice(0, 255) || undefined
    });

    // Language switches: watch the attribute the page itself sets.
    try {
      var last = currentLang();
      new MutationObserver(function () {
        var now = currentLang();
        if (now !== last) { last = now; PawCareAPI.track('language_switch', { lang: now }); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    } catch (e) { /* no MutationObserver */ }

    // Disease detail opens: wrap, never replace.
    if (typeof window.openD === 'function' && !window.openD.__pawcareWrapped) {
      var originalOpenD = window.openD;
      var wrapped = function (i) {
        var result = originalOpenD.apply(this, arguments);
        try {
          var node = document.querySelector('#mc h3');
          PawCareAPI.track('disease_view', {
            entity: 'disease',
            entity_id: node ? node.textContent.slice(0, 120) : String(i),
          });
          addPageLink(i);
        } catch (e) { /* ignore */ }
        return result;
      };
      wrapped.__pawcareWrapped = true;
      window.openD = wrapped;
    }

    // Capture-phase listeners sit alongside the page's own onclick handlers.
    var loc = document.getElementById('loc');
    if (loc) loc.addEventListener('click', function () { PawCareAPI.track('vet_lookup'); }, true);

    var go = document.getElementById('go');
    if (go) go.addEventListener('click', function () {
      try {
        var animal = document.getElementById('sa');
        var picked = document.querySelectorAll('#chips input:checked');
        PawCareAPI.track('symptom_check', {
          entity: 'animal',
          entity_id: (animal && animal.value) || 'unspecified',
          ref: picked.length + ' symptoms',
        });
      } catch (e) { /* ignore */ }
    }, true);
  }

  /* ------------------------------------------------ optional hydration --- */
  /**
   * Opt-in. Refreshes the page's in-memory disease array from the API so
   * content edited in the admin panel appears without re-exporting the HTML.
   * Only runs when the server's shape matches what the page expects.
   */
  function hydrateContent() {
    if (!CFG.hydrate) return;

    PawCareAPI.content().then(function (res) {
      var data = res.data;
      if (!data || !Array.isArray(data.diseases) || !data.diseases.length) return;
      // The page declares `const D = [...]` at the top level of a classic
      // script, which lives in the shared script scope rather than on
      // `window`. A bare reference resolves through the scope chain at call
      // time, which is after that declaration has been evaluated.
      var target = null;
      try { target = (typeof window.D !== 'undefined' && Array.isArray(window.D)) ? window.D
                   : (typeof D !== 'undefined' && Array.isArray(D)) ? D : null; }
      catch (e) { target = null; }

      if (!target) {
        log('hydration skipped: page data array not reachable');
        return;
      }

      var mapped = data.diseases.map(function (d) {
        return {
          n: d.name.en,
          a: (d.animal_names && d.animal_names.en) || [],
          sy: (d.symptom_names && d.symptom_names.en) || [],
          c: (d.cause && d.cause.en) || '',
          p: (d.prevention && d.prevention.en) || '',
          t: (d.care && d.care.en) || '',
          v: (d.vet_advice && d.vet_advice.en) || '',
          u: d.urgent ? 1 : 0,
        };
      });

      target.length = 0;
      Array.prototype.push.apply(target, mapped);

      // Ask the page to redraw using its own render functions.
      ['rc', 'list', 'rch'].forEach(function (fn) {
        if (typeof window[fn] === 'function') { try { window[fn](); } catch (e) { /* ignore */ } }
      });
      log('hydrated ' + mapped.length + ' diseases from the API');
    }).catch(function (err) {
      log('hydration failed, page keeps its built-in data:', err.message);
    });
  }

  /* ------------------------------------------------------------- boot ---- */

  function boot() {
    PawCareAPI.health()
      .then(function (res) {
        PawCareAPI.online = true;
        log('backend reachable', res.data);
        flushOutbox();
        hydrateContent();
      })
      .catch(function (err) {
        PawCareAPI.online = false;
        log('backend unreachable, page runs standalone:', err.message);
      });

    attachTelemetry();

    // Drain the queue when connectivity returns mid-session.
    window.addEventListener('online', flushOutbox);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
