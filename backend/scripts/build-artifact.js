#!/usr/bin/env node
'use strict';
/**
 * Builds the hosted (claude.ai artifact) copy of the page.
 *
 *   node scripts/build-artifact.js <original.html> [out.html]
 *
 * Differences from the self-hosted build (scripts/build-frontend.js):
 *   - no API bridge: a published artifact's CSP blocks fetch to other hosts,
 *     so it uses the platform database through the page's own claude.use("db")
 *   - the `L` declaration is hoisted into <head>, which fixes the load-order
 *     bug at its root and restores every handler the page defines itself
 *
 * The source file is read-only and never written to.
 */
const fs = require('fs');
const path = require('path');

const HEAD_FIX = `
<!-- Load-order fix. The page's first <script> calls list() -> card(), which
     reads \`L\`, but \`L\` is only declared in the second <script>. That threw
     "L is not defined" and aborted the rest of the first script, leaving
     #send, #go, #clr and #loc with no handlers and init() never called.
     Declaring it here, before any of them run, makes the page's own code work
     as written. Nothing else is changed. -->
<script>var GP = "", L = "en";</script>
`;

const BODY_ADAPTER = `
<!-- Platform database adapter: replays the offline queue and adds an inbox
     panel for the owner and editors. See pawcare-artifact-db.js. -->
<script>
__ADAPTER__
</script>
`;

function main() {
  const input = process.argv[2];
  const output = process.argv[3] || path.join(__dirname, '..', 'public', 'PawCare_hosted.html');

  if (!input) {
    console.error('usage: node scripts/build-artifact.js <original.html> [out.html]');
    process.exit(2);
  }
  if (path.resolve(input) === path.resolve(output)) {
    console.error('refusing to write over the source file.');
    process.exit(2);
  }

  const html = fs.readFileSync(input, 'utf8');
  const adapter = fs.readFileSync(
    path.join(__dirname, '..', 'public', 'pawcare-artifact-db.js'), 'utf8'
  );

  const headIdx = html.toLowerCase().lastIndexOf('</head>');
  if (headIdx === -1) { console.error('no </head> found.'); process.exit(1); }

  let out = html.slice(0, headIdx) + HEAD_FIX + html.slice(headIdx);

  const bodyIdx = out.toLowerCase().lastIndexOf('</body>');
  const block = BODY_ADAPTER.replace('__ADAPTER__', adapter);
  out = bodyIdx === -1 ? out + block : out.slice(0, bodyIdx) + block + out.slice(bodyIdx);

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, out);

  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB';
  console.log('[artifact] source :', input, '(' + kb(html) + ', unmodified)');
  console.log('[artifact] written:', output, '(' + kb(out) + ')');
  console.log('[artifact] added  :', Buffer.byteLength(out) - Buffer.byteLength(html), 'bytes');
}

main();
