#!/usr/bin/env node
/**
 * extract-from-html.js
 * ---------------------------------------------------------------------------
 * Reads the ORIGINAL PawCare single-file site and lifts every embedded data
 * structure out of it into a normalised JSON seed file.
 *
 * The original HTML is never modified. It is opened read-only.
 *
 * Structures lifted:
 *   ORDER  animal categories, in display order
 *   D      base disease array      (name, animals, symptoms, cause, prevention,
 *                                   initial care, when-to-see-a-vet, urgent flag)
 *   A      enriched bilingual disease array (long-form EN/UR content)
 *   SY     symptom translations            EN -> UR
 *   U      UI string translations          EN -> UR
 *   UD     per-disease [name_ur, care_ur, vet_ur]
 *   UC     per-disease [cause_ur, prevention_ur]
 *   PH     input placeholders              [en, ur]
 *
 * Usage:  node src/seed/extract-from-html.js <path-to-original.html> [outfile]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const OPEN = { '[': ']', '{': '}', '(': ')' };

/**
 * Scan a balanced bracket expression starting at `start`, honouring strings,
 * escapes and nesting. Returns the slice, or null when unbalanced.
 */
function extractBalancedAt(src, start) {
  let i = start;
  const stack = [];
  let quote = null;

  for (; i < src.length; i++) {
    const ch = src[i];

    if (quote) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }

    if (OPEN[ch]) { stack.push(OPEN[ch]); continue; }
    if (ch === ']' || ch === '}' || ch === ')') {
      if (stack[stack.length - 1] === ch) stack.pop();
      if (stack.length === 0) return src.slice(start, i + 1);
      continue;
    }
    if (stack.length === 0 && (ch === ';' || ch === '\n')) return src.slice(start, i);
  }
  return null;
}

/**
 * Find `const <name>=` in the source and return the complete balanced
 * expression that follows it.
 */
function extractExpression(src, name) {
  const decl = new RegExp('(?:const|let|var)\\s+' + name + '\\s*=\\s*');
  const m = decl.exec(src);
  if (!m) return null;
  return extractBalancedAt(src, m.index + m[0].length);
}

/**
 * A single persistent sandbox. Declarations are evaluated in source order so
 * that later ones (e.g. `U`, which is `Object.assign({...}, SY)`) can resolve
 * the earlier ones.
 */
const SANDBOX = vm.createContext(Object.assign(Object.create(null), { Object }));

function evalLiteral(expr, label, bindAs) {
  if (!expr) throw new Error('could not locate ' + label + ' in the HTML');
  try {
    const value = vm.runInContext('(' + expr + ')', SANDBOX, {
      timeout: 5000,
      displayErrors: true,
    });
    if (bindAs) SANDBOX[bindAs] = value;
    return value;
  } catch (err) {
    throw new Error('failed to evaluate ' + label + ': ' + err.message);
  }
}

/**
 * The page tops `U` up with extra keys later on via `Object.assign(U,{...})`.
 * Fold every such patch into the map so no translation is lost.
 */
function applyAssignPatches(src, target, varName) {
  const re = new RegExp('Object\\.assign\\(\\s*' + varName + '\\s*,\\s*', 'g');
  let m, patches = 0;
  while ((m = re.exec(src))) {
    const expr = extractBalancedAt(src, m.index + m[0].length);
    if (!expr) continue;
    try {
      Object.assign(target, vm.runInContext('(' + expr + ')', SANDBOX, { timeout: 5000 }));
      patches++;
    } catch { /* a patch we cannot read is skipped, never fatal */ }
  }
  return patches;
}

const slug = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

function main() {
  const htmlPath = process.argv[2];
  const outPath =
    process.argv[3] || path.join(__dirname, '..', '..', 'data', 'seed.json');

  if (!htmlPath) {
    console.error('usage: node src/seed/extract-from-html.js <original.html> [out.json]');
    process.exit(2);
  }

  const src = fs.readFileSync(htmlPath, 'utf8');

  // Order matters: `U` is assembled from `SY`.
  const ORDER = evalLiteral(extractExpression(src, 'ORDER'), 'ORDER', 'ORDER');
  const D = evalLiteral(extractExpression(src, 'D'), 'D', 'D');
  const A = evalLiteral(extractExpression(src, 'A'), 'A', 'A');
  const SY = evalLiteral(extractExpression(src, 'SY'), 'SY', 'SY');
  const U = evalLiteral(extractExpression(src, 'U'), 'U', 'U');
  const UD = evalLiteral(extractExpression(src, 'UD'), 'UD', 'UD');
  const UC = evalLiteral(extractExpression(src, 'UC'), 'UC', 'UC');
  const PH = evalLiteral(extractExpression(src, 'PH'), 'PH', 'PH');

  const uPatches = applyAssignPatches(src, U, 'U');

  // ---- animals -----------------------------------------------------------
  const animals = ORDER.map((name, idx) => ({
    slug: slug(name),
    name_en: name,
    name_ur: U[name] || null,
    sort_order: idx,
  }));

  // ---- symptoms (union across every disease) -----------------------------
  const symptomSet = new Set();
  D.forEach((d) => (d.sy || []).forEach((s) => symptomSet.add(s)));
  const symptoms = [...symptomSet].sort().map((name) => ({
    slug: slug(name),
    name_en: name,
    name_ur: SY[name] || null,
  }));

  // ---- diseases ----------------------------------------------------------
  const enrichedByName = new Map((A || []).map((x) => [x.n, x]));

  const diseases = D.map((d) => {
    const ur = UD[d.n] || [];          // [name_ur, care_ur, vet_ur]
    const uc = UC[d.n] || [];          // [cause_ur, prevention_ur]
    const rich = enrichedByName.get(d.n) || {};
    const pick = (obj, lang) =>
      obj && typeof obj === 'object' && obj[lang] ? obj[lang] : null;

    return {
      slug: slug(d.n),
      name_en: d.n,
      name_ur: rich.nu || ur[0] || null,
      urgent: d.u ? 1 : 0,

      // short text straight off the base array, long-form from `A` when present
      cause_en: pick(rich.c, 'en') || d.c || null,
      cause_ur: pick(rich.c, 'ur') || uc[0] || null,
      prevention_en: pick(rich.p, 'en') || d.p || null,
      prevention_ur: pick(rich.p, 'ur') || uc[1] || null,
      care_en: pick(rich.t, 'en') || d.t || null,
      care_ur: pick(rich.t, 'ur') || ur[1] || null,
      vet_advice_en: pick(rich.v, 'en') || d.v || null,
      vet_advice_ur: pick(rich.v, 'ur') || ur[2] || null,

      animals: (d.a || []).map(slug),
      symptoms: (d.sy || []).map(slug),
    };
  });

  // ---- UI strings --------------------------------------------------------
  const ui_strings = [];
  for (const [key, value] of Object.entries(U)) {
    ui_strings.push({ string_key: key, lang: 'ur', value, kind: 'label' });
  }
  for (const [selector, pair] of Object.entries(PH)) {
    ui_strings.push({ string_key: selector, lang: 'en', value: pair[0], kind: 'placeholder' });
    ui_strings.push({ string_key: selector, lang: 'ur', value: pair[1], kind: 'placeholder' });
  }

  const out = {
    generated_at: new Date().toISOString(),
    source_file: path.basename(htmlPath),
    source_bytes: Buffer.byteLength(src),
    counts: {
      animals: animals.length,
      symptoms: symptoms.length,
      diseases: diseases.length,
      ui_strings: ui_strings.length,
      enriched_diseases: (A || []).length,
      ui_patches_folded_in: uPatches,
    },
    animals,
    symptoms,
    diseases,
    ui_strings,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

  console.log('extracted ->', outPath);
  console.table(out.counts);
}

main();
