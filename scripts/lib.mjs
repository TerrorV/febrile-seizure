// Locate the JSON object literal assigned to `const EN = ` in app.js.
export function findEmbeddedEN(src) {
  const marker = 'const EN = ';
  const start = src.indexOf(marker) + marker.length;
  if (start < marker.length) throw new Error('const EN not found in app.js');
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) {
      return { start, end: i + 1, value: JSON.parse(src.slice(start, i + 1)) };
    }
  }
  throw new Error('Unterminated EN dictionary');
}

export function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}
