/* PawCare feedback box.
 * On pages with <div data-pawcare-feedback> it sits at the end of the text. On
 * the home page it is a small card in the corner that appears once, after the
 * visitor has had time to look around, and never covers the page. Any link to
 * #feedback opens it. Needs pawcare-api-bridge.js. */
(function () {
  'use strict';
  var TEXT = {
    en: { ask: 'Was PawCare helpful?', page: 'Was this page helpful?', yes: 'Yes', no: 'Not really', close: 'Close',
      more: { yes: 'Thank you! What should we add next? (optional)', no: 'Sorry about that. What was missing or unclear?' },
      hint: 'Please leave out private details. If you need a reply, use the contact form.',
      send: 'Send', thanks: 'Thank you. Your feedback helps us improve PawCare.', fail: 'It could not be sent. Please try again.' },
    ur: { ask: 'کیا PawCare آپ کے کام آئی؟', page: 'کیا یہ صفحہ آپ کے کام آیا؟', yes: 'جی ہاں', no: 'زیادہ نہیں', close: 'بند کریں',
      more: { yes: 'شکریہ! ہمیں آگے کیا شامل کرنا چاہیے؟ (ضروری نہیں)', no: 'معذرت۔ کیا کمی تھی یا کیا سمجھ نہیں آیا؟' },
      hint: 'ذاتی معلومات نہ لکھیں۔ جواب چاہیے تو رابطہ فارم استعمال کریں۔',
      send: 'بھیجیں', thanks: 'شکریہ۔ آپ کی رائے سے PawCare بہتر ہوگی۔', fail: 'رائے نہیں بھیجی جا سکی۔ دوبارہ کوشش کریں۔' }
  };
  var KEY = 'pc_feedback', WAIT_MS = 45000, AGAIN_MS = 30 * 864e5;
  var CSS = '.pcf{background:#121915;color:#f3efe6;border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:16px 18px;font-size:16px;line-height:1.6}' +
    '.pcf p{margin:0 0 10px;color:inherit;font-size:inherit}.pcf .pcf-hint{color:#b9b4a6;font-size:14px;margin:6px 0 10px}' +
    '.pcf button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:8px 20px;margin:0;margin-inline-end:8px;border-radius:99px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#f3efe6;cursor:pointer}' +
    '.pcf button:hover{border-color:#e3b25b;background:transparent}.pcf .pcf-main,.pcf .pcf-main:hover{background:#e3b25b;border-color:#e3b25b;color:#1b1608}' +
    '.pcf button:focus-visible,.pcf textarea:focus-visible{outline:2px solid #f2cf8a;outline-offset:2px}' +
    '.pcf textarea{display:block;width:100%;box-sizing:border-box;min-height:84px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:#0a0e0c;color:#f3efe6;font:inherit;font-size:16px;resize:vertical}' +
    '.pcf .pcf-x{position:absolute;top:6px;inset-inline-end:6px;width:44px;padding:0;margin:0;border:0;font-size:22px;line-height:1}' +
    '.pcf-card{position:fixed;z-index:40;inset-inline-end:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:340px;max-width:calc(100vw - 32px);box-shadow:0 10px 30px rgba(0,0,0,.5)}' +
    '.pcf-card>.pcf-ask{padding-inline-end:36px}.pcf-in{margin-top:28px}.pcf [hidden]{display:none}';

  function lang() { return document.documentElement.lang === 'ur' ? 'ur' : 'en'; }
  function remember() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* private mode */ } }
  function askedLately() { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < AGAIN_MS; } catch (e) { return true; } }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function newId() {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID()
      : 'f-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 14);
  }

  function build(floating) {
    var l = lang(), t = TEXT[l], id = newId(), helpful = null, box = el('section', 'pcf ' + (floating ? 'pcf-card' : 'pcf-in'));
    box.dir = l === 'ur' ? 'rtl' : 'ltr';
    box.setAttribute('aria-label', floating ? t.ask : t.page);
    var ask = el('p', 'pcf-ask', floating ? t.ask : t.page), votes = el('div'), form = el('form'), status = el('p');
    status.setAttribute('role', 'status'); status.style.margin = '0';
    var area = el('textarea'), label = el('label'), send = el('button', 'pcf-main', t.send);
    area.maxLength = 1000; area.id = 'pcf-' + id.slice(0, 8); label.htmlFor = area.id; send.type = 'submit'; form.hidden = true;
    form.append(label, area, el('p', 'pcf-hint', t.hint), send);

    function post(message) {
      var body = { submission: id, helpful: helpful, lang: l, page: location.pathname.slice(0, 200) };
      if (message) body.message = message;
      return window.PawCareAPI ? PawCareAPI.sendFeedback(body) : Promise.reject(new Error('offline'));
    }
    [['yes', true], ['no', false]].forEach(function (v) {
      var b = el('button', '', t[v[0]]); b.type = 'button';
      b.onclick = function () {
        helpful = v[1]; remember();
        post().catch(function () { /* sent again with the suggestion */ });
        ask.hidden = votes.hidden = true; form.hidden = false; label.textContent = t.more[v[0]]; area.focus();
      };
      votes.append(b);
    });
    form.onsubmit = function (e) {
      e.preventDefault(); var message = area.value.trim();
      function done() { form.hidden = true; status.textContent = t.thanks; if (floating) setTimeout(function () { box.remove(); }, 4000); }
      if (!message) return done();
      send.disabled = true; status.textContent = '';
      post(message).then(done, function () { send.disabled = false; status.textContent = t.fail; });
    };
    if (floating) {
      var x = el('button', 'pcf-x', '×'); x.type = 'button'; x.setAttribute('aria-label', t.close);
      x.onclick = function () { remember(); box.remove(); }; box.append(x);
    }
    box.append(ask, votes, form, status);
    return box;
  }

  function openCard(focus) {
    var old = document.querySelector('.pcf-card'); if (old) old.remove();
    var card = build(true); document.body.append(card);
    if (focus) card.querySelector('div button').focus();
  }

  function start() {
    var style = el('style'); style.textContent = CSS; document.head.append(style);
    var slot = document.querySelector('[data-pawcare-feedback]');
    if (slot) { slot.append(build(false)); return; }
    if (!document.getElementById('feedback-link')) return;
    document.getElementById('feedback-link').onclick = function (e) { e.preventDefault(); openCard(true); };
    // Only time spent with the page in view counts, and never over an open disease or while typing.
    var seen = 0, tick = setInterval(function () {
      if (askedLately()) return clearInterval(tick);
      if (document.hidden) return;
      seen += 1000;
      var busy = document.querySelector('.mo.on') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
      if (seen >= WAIT_MS && !busy) { clearInterval(tick); if (!document.querySelector('.pcf-card')) openCard(false); }
    }, 1000);
    // A card left in the other language would read oddly after a switch.
    new MutationObserver(function () { var c = document.querySelector('.pcf-card'); if (c) openCard(false); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
