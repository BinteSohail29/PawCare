#!/usr/bin/env node
'use strict';
/**
 * Builds the standalone public copy of the page, for hosting anywhere that
 * serves static files over https (GitHub Pages, Netlify, Vercel, a VPS).
 *
 *   node scripts/build-public.js <original.html> [out.html]
 *
 * It is one self-contained file. Everything is inlined, so it can be dropped
 * on any host, opened from any tab, and needs no sign-in and no backend.
 *
 * Contents added to the original (which is never modified):
 *   <head>  the `L` declaration, fixing the load-order bug that left four
 *           buttons without handlers
 *   <body>  the vet finder: real geolocation, Leaflet map, live clinic
 *           lookup through the Overpass API
 *
 * The contact form keeps the page's own localStorage behaviour unless you
 * also point it at the API build (scripts/build-frontend.js).
 */
const fs = require('fs');
const path = require('path');

const HEAD_FIX = `
<!-- Load-order fix: the first <script> calls list() -> card(), which reads \`L\`,
     but \`L\` was only declared in the second <script>. The resulting
     "L is not defined" aborted the rest of that script, leaving #send, #go,
     #clr and #loc with no handlers. Declaring it here lets the page's own
     code run as written. -->
<script>var GP = "", L = "en";</script>
`;

function main() {
  const input = process.argv[2];
  const output = process.argv[3] || path.join(__dirname, '..', 'public', 'PawCare_public.html');

  if (!input) {
    console.error('usage: node scripts/build-public.js <original.html> [out.html]');
    process.exit(2);
  }
  if (path.resolve(input) === path.resolve(output)) {
    console.error('refusing to write over the source file.');
    process.exit(2);
  }

  const html = fs.readFileSync(input, 'utf8');
  const finder = fs.readFileSync(
    path.join(__dirname, '..', 'public', 'pawcare-vet-finder.js'), 'utf8');

  const headIdx = html.toLowerCase().lastIndexOf('</head>');
  if (headIdx === -1) { console.error('no </head> found.'); process.exit(1); }
  let out = html.slice(0, headIdx) + HEAD_FIX + html.slice(headIdx);

  const block = `
<!-- Vet finder: geolocation, Leaflet map and live OpenStreetMap clinic data.
     Needs an https page; it cannot work inside the Claude artifact sandbox,
     which blocks both geolocation and remote map tiles. -->
<script>
${finder}
</script>
`;
  const bodyIdx = out.toLowerCase().lastIndexOf('</body>');
  out = bodyIdx === -1 ? out + block : out.slice(0, bodyIdx) + block + out.slice(bodyIdx);

  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, out);

  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB';
  console.log('[public] source :', input, '(' + kb(html) + ', unmodified)');
  console.log('[public] written:', output, '(' + kb(out) + ')');
  console.log('[public] single self-contained file — drop it on any static host.');
}

main();
