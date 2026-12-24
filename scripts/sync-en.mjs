// Copies assets/i18n/en.json into the embedded `const EN = {...}` dictionary in
// assets/js/app.js. English is served from that embedded copy (it is the
// offline-safe fallback), so the two must stay identical. Edit en.json, then run
// `npm run sync:en`. `npm run check` fails if they differ.
import { readFileSync, writeFileSync } from 'node:fs';
import { findEmbeddedEN } from './lib.mjs';

const appPath = 'assets/js/app.js';
const src = readFileSync(appPath, 'utf8');
const en = JSON.parse(readFileSync('assets/i18n/en.json', 'utf8'));
const { start, end } = findEmbeddedEN(src);
writeFileSync(appPath, src.slice(0, start) + JSON.stringify(en, null, 2) + src.slice(end));
console.log('Embedded EN dictionary synced from en.json');
