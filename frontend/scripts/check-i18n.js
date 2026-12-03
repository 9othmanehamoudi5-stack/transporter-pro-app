#!/usr/bin/env node
/**
 * check-i18n.js
 * Vérifie que toutes les clés t('...') utilisées dans le code source existent
 * dans fr.json, en.json et es.json. Signale aussi les traductions manquantes
 * (clé présente dans fr mais absente d'en/es, et inversement).
 *
 * Usage : npm run check:i18n   (n'interrompt pas le build)
 * Sortie : 0 si aucune clé manquante, 1 sinon.
 */
const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '..', 'src');
const I18N_DIR = path.join(SRC_DIR, 'i18n');
const LOCALES = ['fr', 'en', 'es'];

function loadJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

function flatten(obj, prefix = '', out = new Set()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, key, out);
    } else {
      out.add(key);
    }
  }
  return out;
}

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === 'i18n') continue; // ne pas scanner les fichiers de traduction
      walk(full, files);
    } else if (/\.(jsx?|tsx?)$/.test(name)) {
      files.push(full);
    }
  }
  return files;
}

// Capture les clés t('a.b') et t("a.b", fallback).
const KEY_RE = /\bt\(\s*['"]([a-z0-9_.:-]+)['"]/gi;
const usedKeys = new Set();
for (const file of walk(SRC_DIR)) {
  const content = fs.readFileSync(file, 'utf-8');
  let m;
  while ((m = KEY_RE.exec(content)) !== null) {
    usedKeys.add(m[1]);
  }
}

const dicts = {};
for (const loc of LOCALES) {
  dicts[loc] = flatten(loadJson(path.join(I18N_DIR, `${loc}.json`)));
}

const frKeys = dicts.fr;
const missing = {};
for (const loc of LOCALES) {
  const list = [...usedKeys].filter((k) => !dicts[loc].has(k));
  if (list.length) missing[loc] = list.sort();
}

// Clés présentes dans fr mais absentes dans une autre locale (cohérence).
const frOnly = {};
for (const loc of ['en', 'es']) {
  const list = [...frKeys].filter((k) => !dicts[loc].has(k));
  if (list.length) frOnly[loc] = list.sort();
}

let failed = false;
console.log(`Clés t('...') utilisées dans le code : ${usedKeys.size}`);
for (const loc of LOCALES) {
  if (missing[loc]) {
    failed = true;
    console.error(`\n[MANQUANT ${loc}] ${missing[loc].length} clé(s) utilisée(s) dans le code mais absente(s) de ${loc}.json :`);
    missing[loc].forEach((k) => console.error(`  - ${k}`));
  } else {
    console.log(`[OK ${loc}] toutes les clés utilisées existent dans ${loc}.json`);
  }
}
for (const [loc, list] of Object.entries(frOnly)) {
  console.log(`\n[COHÉRENCE] ${list.length} clé(s) présente(s) dans fr mais absente(s) de ${loc} :`);
  list.forEach((k) => console.log(`  - ${k}`));
}

if (failed) {
  console.error('\ncheck:i18n a échoué : corrigez les clés manquantes (français d\'abord).');
  process.exit(1);
} else {
  console.log('\ncheck:i18n OK : aucune clé brute ne devrait s\'afficher.');
  process.exit(0);
}
