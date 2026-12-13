#!/usr/bin/env node
'use strict';
/**
 * Produces a backend-wired COPY of the PawCare page.
 *
 *   node scripts/build-frontend.js <original.html> [output.html]
 *
 * The only change made to the markup is a single <script> tag added just
 * before </head>, which loads the API bridge. Nothing is removed, reordered
 * or rewritten, and the source file is opened read-only — it is never
 * modified in place.
 *
 * The tag must sit in <head> because the page calls `claude.use("db")` while
 * its own inline script is parsed; the bridge has to exist by then.
 */
const fs = require('fs');
const path = require('path');

const TAG_MARKER = 'pawcare-api-bridge.js';
const REPAIR_MARKER = 'pawcare-frontend-repair.js';

const SNIPPET = `
<!-- PawCare backend bridge — added by scripts/build-frontend.js.
     Connects this page to the PawCare REST API. The page's own markup,
     styles and logic are untouched; remove this one tag to go back to the
     standalone version. Configure with the optional globals below. -->
<script>
  /* window.PAWCARE_API_BASE = "https://api.your-domain.com"; // default: same origin */
  /* window.PAWCARE_TELEMETRY = false;        // disable anonymous usage events  */
  /* window.PAWCARE_HYDRATE_CONTENT = true;   // pull disease content from the API */
  /* window.PAWCARE_DEBUG = true;             // verbose console logging         */
</script>
<script src="/pawcare-api-bridge.js"></script>
`;

/**
 * Loaded last, after the page's own scripts, so it can see which handlers the
 * page managed to attach and fill in only the missing ones. See the comment
 * block at the top of pawcare-frontend-repair.js for the bug it works around
 * and the one-line fix for the source file.
 */
const REPAIR_SNIPPET = `
<!-- Optional: restores the four button handlers that the page's own load-order
     bug leaves unattached (#send, #go, #clr, #loc). Only fills in handlers
     that are missing, so it becomes a no-op once the source is fixed.
     Set window.PAWCARE_REPAIR_HANDLERS = false to switch it off. -->
<script src="/pawcare-frontend-repair.js"></script>
`;

function main() {
  const input = process.argv[2];
  const output = process.argv[3] ||
    path.join(__dirname, '..', 'public', 'PawCare_with_backend.html');

  if (!input) {
    console.error('usage: node scripts/build-frontend.js <original.html> [output.html]');
    process.exit(2);
  }
  if (path.resolve(input) === path.resolve(output)) {
    console.error('refusing to write over the source file — choose a different output path.');
    process.exit(2);
  }

  const html = fs.readFileSync(input, 'utf8');

  if (html.includes(TAG_MARKER)) {
    console.log('[build] source already references the bridge; copying unchanged.');
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, html);
    return report(input, output, html, html);
  }

  const idx = html.toLowerCase().lastIndexOf('</head>');
  if (idx === -1) {
    console.error('[build] no </head> found — is this the right file?');
    process.exit(1);
  }

  let out = html.slice(0, idx) + SNIPPET + html.slice(idx);

  if (!out.includes(REPAIR_MARKER)) {
    const bodyEnd = out.toLowerCase().lastIndexOf('</body>');
    out = bodyEnd === -1
      ? out + REPAIR_SNIPPET
      : out.slice(0, bodyEnd) + REPAIR_SNIPPET + out.slice(bodyEnd);
  }

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, out);
  report(input, output, html, out);
}

function report(input, output, before, after) {
  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB';
  console.log('[build] source  :', input, '(' + kb(before) + ', unmodified)');
  console.log('[build] written :', output, '(' + kb(after) + ')');
  console.log('[build] added   :', Buffer.byteLength(after) - Buffer.byteLength(before),
    'bytes — two script tags, nothing removed or rewritten');
  console.log('[build] serve it:  npm start   ->  http://localhost:3000/PawCare_with_backend.html');
}

main();
