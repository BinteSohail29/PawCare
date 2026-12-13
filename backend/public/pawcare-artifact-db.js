/* =========================================================================
 * PawCare artifact backend adapter
 * -------------------------------------------------------------------------
 * For the hosted (claude.ai artifact) build of the page only.
 *
 * The page's own contact handler already does:
 *     db = await claude.use("db"); usr = await claude.use("user");
 *     r = db.doc("messages/" + uid); s = await r.get();
 *     await r.set({ items: L.slice(-20) });
 * and that now talks to the platform's real database, so it is left exactly
 * as written. This file only adds the two things it cannot do for itself:
 *
 *   1. Drains localStorage["pc_outbox"]. The page's handler deliberately
 *      refuses a cached read (`if (s.metadata.fromCache) throw 0`), so the
 *      very first submit of a session can land in the local queue even
 *      though the database is reachable. This replays those.
 *
 *   2. An inbox panel for the owner and editors. It is drawn only if a read
 *      of the messages collection actually succeeds, so permission decides
 *      visibility — an ordinary visitor never sees the control.
 *
 * Nothing here replaces a page function. Every value out of the database is
 * written with textContent, never as markup.
 * ========================================================================= */
(function () {
  'use strict';

  var MSG_ROOT = 'messages';
  var dbRef = null, uidRef = null;

  function esc(v) { return v == null ? '' : String(v); }

  function fmtDate(ms) {
    try { return new Date(ms).toLocaleString(); } catch (e) { return String(ms); }
  }

  /* ----------------------------------------------------- offline queue -- */

  function readOutbox() {
    try {
      var q = JSON.parse(localStorage.getItem('pc_outbox') || '[]');
      return Array.isArray(q) ? q : [];
    } catch (e) { return []; }
  }

  function clearOutbox() {
    try { localStorage.removeItem('pc_outbox'); } catch (e) { /* blocked */ }
  }

  /**
   * Merge anything queued locally into this visitor's own message document.
   * The read must not be a cached one, or an append could drop rows another
   * device already saved.
   */
  function flushOutbox() {
    var queued = readOutbox();
    if (!queued.length || !dbRef || !uidRef) return;

    var ref = dbRef.doc(MSG_ROOT + '/' + uidRef);

    ref.get().then(function (snap) {
      if (snap && snap.metadata && snap.metadata.fromCache) return;

      var existing = (snap && snap.exists && snap.data().items) || [];
      var seen = {};
      existing.forEach(function (m) { seen[m.email + '|' + m.message] = true; });

      var merged = existing.slice();
      queued.forEach(function (m) {
        if (!m || !m.email || !m.message) return;
        if (seen[m.email + '|' + m.message]) return;
        seen[m.email + '|' + m.message] = true;
        merged.push(m);
      });

      if (merged.length === existing.length) { clearOutbox(); return; }

      return ref.set({ items: merged.slice(-20) }).then(function () {
        clearOutbox();
        var cs = document.getElementById('cs');
        if (cs && cs.style.display === 'block') {
          cs.textContent = (document.documentElement.lang === 'ur')
            ? 'شکریہ! آپ کا پیغام بھیج دیا گیا۔'
            : 'Thank you! Your message was sent.';
        }
      });
    }).catch(function () { /* stays queued for next visit */ });
  }

  /* ---------------------------------------------------------- inbox UI -- */

  function buildPanel(groups) {
    var total = groups.reduce(function (n, g) { return n + g.items.length; }, 0);

    var overlay = document.createElement('div');
    overlay.className = 'mo';
    overlay.id = 'admbox';

    var box = document.createElement('div');
    box.className = 'mb glass';

    var close = document.createElement('button');
    close.className = 'x';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '×';
    close.onclick = function () { overlay.classList.remove('on'); document.body.style.overflow = ''; };

    var h = document.createElement('h3');
    h.textContent = 'Inbox';

    var sub = document.createElement('p');
    sub.textContent = total + (total === 1 ? ' message' : ' messages') +
      ' from ' + groups.length + (groups.length === 1 ? ' sender' : ' senders');

    box.appendChild(close);
    box.appendChild(h);
    box.appendChild(sub);

    if (!total) {
      var empty = document.createElement('p');
      empty.className = 'note';
      empty.textContent = 'No messages yet. Send one from the contact form to see it here.';
      box.appendChild(empty);
    }

    groups.forEach(function (g) {
      g.items.slice().reverse().forEach(function (m) {
        var card = document.createElement('div');
        card.style.cssText =
          'border:1px solid var(--bd);border-radius:12px;padding:14px;margin:12px 0;background:rgba(255,255,255,.03)';

        var who = document.createElement('div');
        who.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:baseline';

        var nm = document.createElement('b');
        nm.textContent = esc(m.name) || 'Anonymous';

        var em = document.createElement('span');
        em.style.cssText = 'color:var(--mu);font-size:13px';
        em.textContent = esc(m.email);

        var when = document.createElement('span');
        when.style.cssText = 'color:var(--mu);font-size:12px;margin-inline-start:auto';
        when.textContent = m.at ? fmtDate(m.at) : '';

        who.appendChild(nm); who.appendChild(em); who.appendChild(when);

        var body = document.createElement('p');
        body.style.cssText = 'margin:10px 0 0;white-space:pre-wrap';
        body.textContent = esc(m.message);

        card.appendChild(who);
        card.appendChild(body);
        box.appendChild(card);
      });
    });

    overlay.appendChild(box);
    overlay.onclick = function (e) {
      if (e.target === overlay) { overlay.classList.remove('on'); document.body.style.overflow = ''; }
    };

    return overlay;
  }

  /**
   * The page's stylesheet already carries a rule for #adm (fixed, bottom
   * right, hidden). Reuse it rather than inventing new styling.
   */
  function mountInboxButton(groups) {
    var old = document.getElementById('adm');
    if (old) old.remove();
    var oldBox = document.getElementById('admbox');
    if (oldBox) oldBox.remove();

    var btn = document.createElement('button');
    btn.id = 'adm';
    btn.style.display = 'block';
    var count = groups.reduce(function (n, g) { return n + g.items.length; }, 0);
    btn.textContent = '✉ Inbox' + (count ? ' (' + count + ')' : '');

    var overlay = buildPanel(groups);

    btn.onclick = function () {
      overlay.classList.add('on');
      document.body.style.overflow = 'hidden';
      overlay.querySelector('.mb').scrollTop = 0;
    };

    document.body.appendChild(overlay);
    document.body.appendChild(btn);
  }

  /**
   * Try to read every message document. A visitor without permission gets a
   * rejection here and simply never sees the button.
   */
  function loadInbox() {
    if (!dbRef) return;

    dbRef.collection(MSG_ROOT).get().then(function (snap) {
      if (!snap || !snap.docs) return;

      var groups = snap.docs.map(function (d) {
        var data = d.data() || {};
        return { id: d.id, items: Array.isArray(data.items) ? data.items : [] };
      }).filter(function (g) { return g.items.length; });

      mountInboxButton(groups);
    }).catch(function () { /* not permitted: no panel, by design */ });
  }

  /* ------------------------------------------------------------- boot --- */

  function boot() {
    if (!window.claude || typeof window.claude.use !== 'function') return;

    Promise.all([
      window.claude.use('db').catch(function () { return null; }),
      window.claude.use('user').catch(function () { return null; }),
    ]).then(function (parts) {
      dbRef = parts[0];
      var user = parts[1];
      if (!dbRef) return;                   // signed out: page keeps localStorage
      if (!user) { loadInbox(); return; }

      return user.id().then(function (id) {
        uidRef = id;
        flushOutbox();
        loadInbox();
      }).catch(function () { loadInbox(); });
    }).catch(function () { /* page works without any of this */ });

    // A successful send should refresh the inbox count for whoever can see it.
    var send = document.getElementById('send');
    if (send) send.addEventListener('click', function () {
      setTimeout(function () { flushOutbox(); loadInbox(); }, 1500);
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
