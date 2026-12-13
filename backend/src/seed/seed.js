#!/usr/bin/env node
'use strict';
/**
 * Loads data/seed.json (produced by extract-from-html.js) into the database.
 *
 * Idempotent: rerunning upserts by slug, so content can be re-extracted from
 * an updated front-end file without wiping message history, users or analytics.
 */
const fs = require('fs');
const crypto = require('crypto');
const config = require('../config');
const { db, all, get, run, rebuildFts } = require('../db');

/**
 * Signs that should push a match up the ranking and trigger the emergency
 * banner. Only those that exist in the extracted symptom list are marked.
 */
const RED_FLAGS = [
  'Seizures', 'Convulsions', 'Sudden death', 'Difficulty breathing',
  'Paralysis', 'Bloody diarrhea', 'Bloody stool', 'Blood in urine',
  'Pale gums', 'Bloat', 'Swollen left abdomen', 'Straining to urinate',
  'Twisted neck', 'Fear of water', 'Mouth blisters', 'Rolling',
  'Small or no droppings', 'Wheezing',
];

/**
 * Sample clinic rows so /api/vets is demonstrable out of the box.
 * These are placeholders, flagged unverified and labelled as samples —
 * replace them with real clinic records before going live.
 */
const SAMPLE_VETS = [
  { name: 'Sample City Animal Clinic',        clinic_type: 'clinic',    city: 'Lahore',    region: 'Punjab', lat: 31.5204, lng: 74.3587, open_24h: 0, treats_large_animals: 0 },
  { name: 'Sample 24h Pet Hospital',          clinic_type: 'hospital',  city: 'Lahore',    region: 'Punjab', lat: 31.4826, lng: 74.3295, open_24h: 1, treats_large_animals: 0 },
  { name: 'Sample Livestock Health Centre',   clinic_type: 'livestock', city: 'Kasur',     region: 'Punjab', lat: 31.1187, lng: 74.4506, open_24h: 0, treats_large_animals: 1 },
  { name: 'Sample Mobile Vet Unit',           clinic_type: 'mobile',    city: 'Islamabad', region: 'ICT',    lat: 33.6844, lng: 73.0479, open_24h: 0, treats_large_animals: 1 },
  { name: 'Sample Coastal Veterinary Clinic', clinic_type: 'clinic',    city: 'Karachi',   region: 'Sindh',  lat: 24.8607, lng: 67.0011, open_24h: 1, treats_large_animals: 0 },
];

function main() {
  if (!fs.existsSync(config.paths.seed)) {
    console.error(`[seed] ${config.paths.seed} not found.`);
    console.error('[seed] Run:  npm run extract -- <path-to-original.html>');
    process.exit(2);
  }

  const data = JSON.parse(fs.readFileSync(config.paths.seed, 'utf8'));
  const redFlagSet = new Set(RED_FLAGS);

  const upAnimal = db.prepare(`
    INSERT INTO animals (slug, name_en, name_ur, sort_order)
    VALUES (@slug, @name_en, @name_ur, @sort_order)
    ON CONFLICT(slug) DO UPDATE SET
      name_en = excluded.name_en,
      name_ur = excluded.name_ur,
      sort_order = excluded.sort_order,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`);

  const upSymptom = db.prepare(`
    INSERT INTO symptoms (slug, name_en, name_ur, is_red_flag)
    VALUES (@slug, @name_en, @name_ur, @is_red_flag)
    ON CONFLICT(slug) DO UPDATE SET
      name_en = excluded.name_en,
      name_ur = excluded.name_ur,
      is_red_flag = excluded.is_red_flag`);

  const upDisease = db.prepare(`
    INSERT INTO diseases (
      slug, name_en, name_ur, urgent,
      cause_en, cause_ur, prevention_en, prevention_ur,
      care_en, care_ur, vet_advice_en, vet_advice_ur, status)
    VALUES (
      @slug, @name_en, @name_ur, @urgent,
      @cause_en, @cause_ur, @prevention_en, @prevention_ur,
      @care_en, @care_ur, @vet_advice_en, @vet_advice_ur, 'published')
    ON CONFLICT(slug) DO UPDATE SET
      name_en = excluded.name_en,  name_ur = excluded.name_ur,
      urgent = excluded.urgent,
      cause_en = excluded.cause_en, cause_ur = excluded.cause_ur,
      prevention_en = excluded.prevention_en, prevention_ur = excluded.prevention_ur,
      care_en = excluded.care_en, care_ur = excluded.care_ur,
      vet_advice_en = excluded.vet_advice_en, vet_advice_ur = excluded.vet_advice_ur,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`);

  const upUi = db.prepare(`
    INSERT INTO ui_strings (string_key, lang, value, kind)
    VALUES (@string_key, @lang, @value, @kind)
    ON CONFLICT(string_key, lang, kind) DO UPDATE SET
      value = excluded.value,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`);

  const idOfAnimal  = db.prepare('SELECT id FROM animals  WHERE slug = ?');
  const idOfSymptom = db.prepare('SELECT id FROM symptoms WHERE slug = ?');
  const idOfDisease = db.prepare('SELECT id FROM diseases WHERE slug = ?');

  const clearAnimals  = db.prepare('DELETE FROM disease_animals  WHERE disease_id = ?');
  const clearSymptoms = db.prepare('DELETE FROM disease_symptoms WHERE disease_id = ?');
  const linkAnimal  = db.prepare('INSERT OR IGNORE INTO disease_animals (disease_id, animal_id) VALUES (?,?)');
  const linkSymptom = db.prepare('INSERT OR IGNORE INTO disease_symptoms (disease_id, symptom_id, weight) VALUES (?,?,?)');

  const upVet = db.prepare(`
    INSERT INTO vets (name, clinic_type, city, region, country, lat, lng,
                      open_24h, treats_large_animals, is_verified, notes)
    SELECT @name, @clinic_type, @city, @region, 'PK', @lat, @lng,
           @open_24h, @treats_large_animals, 0,
           'Sample record for development. Replace with a real clinic entry.'
    WHERE NOT EXISTS (SELECT 1 FROM vets WHERE name = @name)`);

  const upMeta = db.prepare(`
    INSERT INTO app_meta (key, value) VALUES (?,?)
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`);

  const report = db.transaction(() => {
    for (const a of data.animals) upAnimal.run(a);

    for (const s of data.symptoms) {
      upSymptom.run({ ...s, is_red_flag: redFlagSet.has(s.name_en) ? 1 : 0 });
    }

    for (const d of data.diseases) {
      upDisease.run({
        slug: d.slug, name_en: d.name_en, name_ur: d.name_ur, urgent: d.urgent,
        cause_en: d.cause_en, cause_ur: d.cause_ur,
        prevention_en: d.prevention_en, prevention_ur: d.prevention_ur,
        care_en: d.care_en, care_ur: d.care_ur,
        vet_advice_en: d.vet_advice_en, vet_advice_ur: d.vet_advice_ur,
      });

      const did = idOfDisease.get(d.slug).id;
      clearAnimals.run(did);
      clearSymptoms.run(did);

      for (const slug of d.animals) {
        const row = idOfAnimal.get(slug);
        if (row) linkAnimal.run(did, row.id);
      }
      for (const slug of d.symptoms) {
        const row = idOfSymptom.get(slug);
        if (!row) continue;
        // A red-flag sign counts for more when ranking symptom matches.
        const weight = redFlagSet.has(
          data.symptoms.find((s) => s.slug === slug)?.name_en
        ) ? 1.6 : 1.0;
        linkSymptom.run(did, row.id, weight);
      }
    }

    for (const u of data.ui_strings) upUi.run(u);
    for (const v of SAMPLE_VETS) upVet.run(v);

    // Content version lets the front end cache a bundle and revalidate cheaply.
    const fingerprint = crypto
      .createHash('sha256')
      .update(JSON.stringify(data.diseases) + JSON.stringify(data.animals))
      .digest('hex')
      .slice(0, 16);

    upMeta.run('content_version', fingerprint);
    upMeta.run('content_seeded_at', new Date().toISOString());
    upMeta.run('content_source', data.source_file || 'unknown');

    return {
      animals: get('SELECT COUNT(*) c FROM animals').c,
      symptoms: get('SELECT COUNT(*) c FROM symptoms').c,
      red_flag_symptoms: get('SELECT COUNT(*) c FROM symptoms WHERE is_red_flag=1').c,
      diseases: get('SELECT COUNT(*) c FROM diseases').c,
      disease_animal_links: get('SELECT COUNT(*) c FROM disease_animals').c,
      disease_symptom_links: get('SELECT COUNT(*) c FROM disease_symptoms').c,
      ui_strings: get('SELECT COUNT(*) c FROM ui_strings').c,
      vets: get('SELECT COUNT(*) c FROM vets').c,
      content_version: fingerprint,
    };
  })();

  const indexed = rebuildFts();
  console.log('[seed] loaded from', config.paths.seed);
  console.table(report);
  console.log(`[seed] full-text index: ${indexed ? indexed + ' rows' : 'unavailable (LIKE fallback)'}`);
}

main();
