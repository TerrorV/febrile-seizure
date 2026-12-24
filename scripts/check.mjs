// Fast, dependency-free static checks. Run with `npm run check`.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { findEmbeddedEN, flatten } from './lib.mjs';

const failures = [];
const fail = (msg) => failures.push(msg);
const read = (p) => readFileSync(p, 'utf8');
const LOCALES = ['en', 'es', 'bg'];

// 1. JavaScript syntax
for (const f of ['assets/js/app.js', 'assets/js/i18n.js', 'sw.js']) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); }
  catch (e) { fail(`${f}: syntax error\n${e.stderr}`); }
}

// 2. JSON parses
const dicts = {};
for (const l of LOCALES) {
  try { dicts[l] = JSON.parse(read(`assets/i18n/${l}.json`)); } catch (e) { fail(`${l}.json: ${e.message}`); }
}
let manifest;
try { manifest = JSON.parse(read('manifest.webmanifest')); } catch (e) { fail(`manifest: ${e.message}`); }

// 3. Embedded EN in app.js === en.json (English is served from the embedded copy)
try {
  const embedded = findEmbeddedEN(read('assets/js/app.js')).value;
  if (JSON.stringify(embedded) !== JSON.stringify(dicts.en)) {
    const a = flatten(embedded), b = flatten(dicts.en);
    const diff = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    fail(`Embedded EN in app.js differs from en.json (run npm run sync:en): ${diff.slice(0, 10).join(', ')}`);
  }
} catch (e) { fail(e.message); }

// 4. Locale key + placeholder parity
if (dicts.en) {
  const base = flatten(dicts.en);
  const ph = (v) => JSON.stringify(String(v).match(/\{\w+\}/g)?.sort() || []);
  for (const l of LOCALES.slice(1)) {
    if (!dicts[l]) continue;
    const other = flatten(dicts[l]);
    const missing = Object.keys(base).filter((k) => !(k in other));
    const extra = Object.keys(other).filter((k) => !(k in base));
    if (missing.length) fail(`${l}.json missing keys: ${missing.join(', ')}`);
    if (extra.length) fail(`${l}.json has extra keys: ${extra.join(', ')}`);
    for (const k of Object.keys(base)) {
      if (k in other && ph(base[k]) !== ph(other[k])) fail(`${l}.json placeholder mismatch at ${k}`);
    }
  }
}

// 5. Safety: owner-decided milestones (2026-12-24) exist in every locale, and every
//    data-i18n key used in index.html exists.
const html = read('index.html');
for (const l of LOCALES) {
  const d = dicts[l]; if (!d) continue;
  for (const m of ['2min', '5min', '15min', '30min']) if (!d.milestones?.[m]?.label) fail(`${l}: milestones.${m} missing`);
  const flat = flatten(d);
  for (const [, key] of html.matchAll(/data-i18n="([^"]+)"/g)) if (!(key in flat)) fail(`${l}: data-i18n key ${key} missing`);
}

// 6. Service worker precaches every local asset the app loads
const sw = read('sw.js');
const listMatch = sw.match(/STATIC_ASSETS\s*=\s*\[([\s\S]*?)\]/);
const precached = new Set(listMatch ? [...listMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []);
const app = read('assets/js/app.js');
const referenced = new Set([
  ...[...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]),
  ...[...app.matchAll(/fetch\('([^']+)'\)/g)].map((m) => m[1]),
  ...(manifest?.icons || []).map((i) => i.src),
]);
for (const ref of referenced) {
  const p = ref.replace(/^\.\//, '');
  if (!precached.has(p)) fail(`sw.js STATIC_ASSETS is missing ${p} (app would break offline)`);
}
for (const p of precached) if (p !== './' && !existsSync(p)) fail(`sw.js precaches missing file ${p}`);
if (!/CACHE_NAME = 'fs-responder-v\d+'/.test(sw)) fail('sw.js CACHE_NAME format changed');

// 7. Manifest icons have the declared pixel size
for (const icon of manifest?.icons || []) {
  if (!icon.src.endsWith('.png') || !existsSync(icon.src)) continue;
  const buf = readFileSync(icon.src);
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  if (`${w}x${h}` !== icon.sizes) fail(`${icon.src} is ${w}x${h}, manifest says ${icon.sizes}`);
}

// 8. Whitespace errors in tracked changes
try { execFileSync('git', ['diff', '--check', 'HEAD'], { stdio: 'pipe' }); }
catch (e) { fail(`git diff --check:\n${e.stdout}`); }

if (failures.length) {
  console.error(`✗ ${failures.length} check(s) failed:\n- ` + failures.join('\n- '));
  process.exit(1);
}
console.log('✓ static checks passed');
