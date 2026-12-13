/* =========================================================================
 * PawCare front-end repair  v1.0   (OPTIONAL — disable with one line)
 * -------------------------------------------------------------------------
 * WHY THIS FILE EXISTS
 *
 * The original page has a load-order bug that predates this backend:
 *
 *   script #1  declares card() and list(), then CALLS list() immediately.
 *              card() reads the variable `L` (the current language).
 *   script #2  is where `L` is actually declared:  var GP="", L="en";
 *
 * So the call to list() in script #1 throws "L is not defined", and because an
 * uncaught error aborts the rest of that script, every statement after it
 * never runs. The casualties are:
 *
 *     #send  Send message          — no handler attached
 *     #go    Show possible conditions — no handler attached
 *     #clr   Clear                 — no handler attached
 *     #loc   Use my location       — no handler attached
 *     init() claude.use("db")      — never called
 *
 * Script #2 later redefines card() and list() and calls setLang(), which is
 * why the disease list, search, filters and the language toggle still work.
 *
 * WHAT THIS FILE DOES
 *
 * It attaches those four handlers, and ONLY when they are missing. Each one
 * reproduces the page's own logic, using the page's own card(), T() and D.
 * Nothing is replaced or overridden: fix the bug in your source (see below)
 * and every block here turns into a no-op automatically.
 *
 * THE ONE-LINE FIX FOR YOUR SOURCE FILE
 *
 * In your HTML, the first <script> block begins with:
 *
 *     const D=[
 *
 * Put this line immediately BEFORE it:
 *
 *     var GP="", L="en";
 *
 * and delete that same declaration from the second <script> block. The page
 * then works standalone and this file becomes unnecessary.
 *
 * To switch this file off without removing it, set before it loads:
 *     window.PAWCARE_REPAIR_HANDLERS = false;
 * ========================================================================= */
(function () {
  'use strict';

  if (window.PAWCARE_REPAIR_HANDLERS === false) return;

  var repaired = [];
  var skipped = [];

  function $(sel) { return document.querySelector(sel); }

  /** The page's translator, with a safe fallback if script #2 did not run. */
  function T(s) {
    try { return typeof window.T === 'function' ? window.T(s) : s; }
    catch (e) { return s; }
  }

  /** The page's disease array lives in script scope, not on window. */
  function diseases() {
    try {
      if (typeof window.D !== 'undefined' && Array.isArray(window.D)) return window.D;
      if (typeof D !== 'undefined' && Array.isArray(D)) return D;
    } catch (e) { /* not reachable */ }
    return null;
  }

  function currentLang() {
    return document.documentElement.lang === 'ur' ? 'ur' : 'en';
  }

  /**
   * Attach a handler only if the element exists and has none already.
   * This is what keeps the file harmless once the source bug is fixed.
   */
  function attach(id, prop, fn, label) {
    var el = document.getElementById(id);
    if (!el) return;
    if (el[prop]) { skipped.push(label + ' (page already handles it)'); return; }
    el[prop] = fn;
    repaired.push(label);
  }

  /* --------------------------------------------------- Clear (#clr) ----- */

  function wireClear() {
    attach('clr', 'onclick', function () {
      document.querySelectorAll('#chips input').forEach(function (i) { i.checked = false; });
      var res = $('#res');
      if (res) res.innerHTML = '';
    }, '#clr Clear');
  }

  /* ------------------------------- Show possible conditions (#go) ------- */
  /**
   * Reproduces the page's original ranking exactly: filter to the chosen
   * animal, count matching symptoms, sort by match count then by the urgent
   * flag, and render with the page's own card() so the markup is identical.
   */
  function wireSymptomGuide() {
    attach('go', 'onclick', function () {
      var res = $('#res');
      var sa = $('#sa');
      if (!res || !sa) return;

      var animal = sa.value;
      var selected = Array.prototype.slice
        .call(document.querySelectorAll('#chips input:checked'))
        .map(function (i) { return i.value; });

      if (!animal || !selected.length) {
        res.innerHTML = '<p class="note">' + T('Pick an animal and at least one symptom.') + '</p>';
        return;
      }

      var D_ = diseases();
      if (!D_ || typeof window.card !== 'function') {
        res.innerHTML = '<p class="note">' + T('No matches found.') + '</p>';
        return;
      }

      var ranked = D_
        .filter(function (d) { return d.a.indexOf(animal) !== -1; })
        .map(function (d) {
          return {
            d: d,
            m: d.sy.filter(function (s) { return selected.indexOf(s) !== -1; }).length,
          };
        })
        .filter(function (x) { return x.m; })
        .sort(function (x, y) { return (y.m - x.m) || ((y.d.u || 0) - (x.d.u || 0)); });

      var urgentBanner = ranked.some(function (x) { return x.d.u; })
        ? '<p class="note" style="border-color:var(--wa);margin-bottom:16px">' +
          T('Some matches can be emergencies. If unsure, contact a vet now.') + '</p>'
        : '';

      res.innerHTML = urgentBanner + (ranked.length
        ? '<div class="grid">' + ranked.map(function (x) { return window.card(x.d, x.m); }).join('') + '</div>'
        : '<p class="note">' + T('No close matches. If you’re worried, see a vet.') + '</p>');

      // Log the check server-side for the admin dashboard. Display is
      // unaffected either way.
      if (window.PawCareAPI) {
        window.PawCareAPI.track('symptom_check', {
          entity: 'animal', entity_id: animal, ref: selected.length + ' symptoms',
        });
      }
    }, '#go Show possible conditions');
  }

  /* ------------------------------------------- Use my location (#loc) --- */

  function wireVetFinder() {
    attach('loc', 'onclick', function () {
      var s = $('#st');
      if (!s) return;

      if (!navigator.geolocation) {
        s.textContent = T('Location isn’t supported here. Use the search link instead.');
        return;
      }
      s.textContent = T('Finding your location…');

      navigator.geolocation.getCurrentPosition(function (p) {
        var la = p.coords.latitude.toFixed(5);
        var lo = p.coords.longitude.toFixed(5);

        s.innerHTML =
          '<div class="btns">' +
            '<a class="btn" target="_blank" rel="noopener" ' +
              'href="https://www.google.com/maps/search/veterinary+clinic/@' + la + ',' + lo + ',14z">' +
              T('Open Google Maps') + '</a>' +
            '<a class="btn g" target="_blank" rel="noopener" ' +
              'href="https://www.openstreetmap.org/search?query=veterinary%20clinic&mlat=' + la +
              '&mlon=' + lo + '#map=14/' + la + '/' + lo + '">' +
              T('Open OpenStreetMap') + '</a>' +
          '</div><p>' + T('Check hours and call ahead in emergencies.') + '</p>';

        // If the backend has clinics on file, list the nearest ones underneath
        // the map links. Purely additive — the links above are unchanged.
        if (window.PawCareAPI) {
          window.PawCareAPI.vets({ lat: la, lng: lo, radiusKm: 40 })
            .then(function (r) {
              var items = (r && r.data) || [];
              if (!items.length) return;
              var list = items.slice(0, 5).map(function (v) {
                return '<li>' + v.name +
                  (v.city ? ' — ' + v.city : '') +
                  ' · ' + v.distance_km + ' km' +
                  (v.open_24h ? ' · 24h' : '') +
                  (v.phone ? ' · ' + v.phone : '') + '</li>';
              }).join('');
              var box = document.createElement('div');
              box.style.marginTop = '14px';
              box.innerHTML = '<p><b>' + (currentLang() === 'ur' ? 'قریبی کلینک' : 'Clinics on file nearby') +
                '</b></p><ul style="text-align:start">' + list + '</ul>';
              s.appendChild(box);
            })
            .catch(function () { /* directory is optional */ });
        }
      }, function () {
        s.textContent = T('Location permission was denied or unavailable. Use the search link instead.');
      }, { timeout: 10000 });
    }, '#loc Use my location');
  }

  /* --------------------------------------------- Send message (#send) --- */
  /**
   * Same validation and same status messages as the original handler. The
   * message goes to the API; if that fails it is queued in localStorage under
   * "pc_outbox", exactly as the page intended, and the bridge replays it later.
   */
  function wireContactForm() {
    attach('send', 'onclick', function () {
      var cn = $('#cn'), ce = $('#ce'), cm = $('#cm'), cs = $('#cs');
      if (!cn || !ce || !cm || !cs) return;

      var name = cn.value.trim();
      var email = ce.value.trim();
      var message = cm.value.trim();

      cs.style.display = 'block';

      if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
        cs.textContent = T('Please enter your name, a valid email and a message.');
        return;
      }

      var record = { name: name, email: email, message: message, at: Date.now() };

      function queueLocally() {
        try {
          var queue = JSON.parse(localStorage.getItem('pc_outbox') || '[]');
          queue.push(record);
          localStorage.setItem('pc_outbox', JSON.stringify(queue));
          cs.textContent = T('Saved on this device. Server sending wasn’t available; please try again later.');
        } catch (e) {
          cs.textContent = T('Couldn’t send right now. Please try again.');
        }
      }

      if (!window.PawCareAPI) { queueLocally(); return; }

      cs.textContent = currentLang() === 'ur' ? 'بھیجا جا رہا ہے…' : 'Sending…';

      window.PawCareAPI.sendMessage(Object.assign({ lang: currentLang() }, record))
        .then(function () {
          cs.textContent = T('Thank you! Your message was sent.');
          cn.value = ce.value = cm.value = '';
        })
        .catch(function (err) {
          // A 4xx means the server read it and declined; show why rather than
          // queueing something that will never be accepted.
          if (err && err.status && err.status >= 400 && err.status < 500 && err.status !== 429) {
            cs.textContent = err.message || T('Couldn’t send right now. Please try again.');
            return;
          }
          queueLocally();
        });
    }, '#send Send message');
  }

  /* ------------------------------------------------------------ boot ---- */

  function boot() {
    try {
      wireClear();
      wireSymptomGuide();
      wireVetFinder();
      wireContactForm();

      if (window.PAWCARE_DEBUG) {
        console.log('[pawcare-repair] attached:', repaired.length ? repaired.join(', ') : 'nothing');
        if (skipped.length) console.log('[pawcare-repair] left alone:', skipped.join(', '));
      }
      window.PawCareRepair = { attached: repaired, skipped: skipped };
    } catch (e) {
      if (window.console) console.warn('[pawcare-repair] skipped:', e.message);
    }
  }

  // Runs last, so the page has every chance to attach its own handlers first.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }
})();
