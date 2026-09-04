// Static checks: every local asset referenced from the HTML exists, every in-page anchor resolves,
// and images carry explicit dimensions. Run: node scripts/check-site.mjs
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'contact.html', 'privacy.html', 'terms.html'];
let failures = 0;
const fail = (m) => { failures++; console.error('FAIL', m); };
for (const p of pages) {
  const html = readFileSync(resolve(root, p), 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  for (const m of html.matchAll(/(?:src|href|srcset|poster)="([^"]+)"/g)) {
    const raw = m[1];
    for (let part of raw.split(',')) {
      part = part.trim().split(/\s+/)[0];
      if (!part || /^(https?:|mailto:|tel:|data:|\/\/)/.test(part)) continue;
      if (part.startsWith('#')) { if (!ids.has(part.slice(1))) fail(`${p}: anchor ${part} not found`); continue; }
      const [file, hash] = part.replace(/\?.*$/, '').split('#');
      const target = file === '/' ? 'index.html' : file;
      if (!existsSync(resolve(root, target))) { fail(`${p}: missing ${part}`); continue; }
      if (hash && target.endsWith('.html')) {
        const other = readFileSync(resolve(root, target), 'utf8');
        if (!new RegExp(`\\sid="${hash}"`).test(other)) fail(`${p}: ${target} has no #${hash}`);
      }
    }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) fail(`${p}: img without dimensions: ${m[0].slice(0, 80)}`);
    if (!/\salt="/.test(m[0])) fail(`${p}: img without alt: ${m[0].slice(0, 80)}`);
  }
}
// The hero sequence references its media from JS; check those files too.
for (const id of ['dental', 'garage', 'plumbing', 'electrical']) {
  for (const f of [`${id}.mp4`, `${id}.webm`, `${id}-poster-1280.jpg`, `${id}-poster-640.jpg`]) {
    if (!existsSync(resolve(root, 'assets/media/hero', f))) fail(`hero media missing: ${f}`);
  }
}
console.log(failures ? `${failures} failure(s)` : 'All checks passed');
process.exit(failures ? 1 : 0);
