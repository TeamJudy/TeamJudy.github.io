// Проверка собранного сайта: все внутренние ссылки и ресурсы существуют, все 2357 записей собраны.
// Использование: npm run build && npm run check-site
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
const DIST = resolve(import.meta.dirname, '../dist');
const BASE = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } })(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const broken = new Map();
let links = 0;
const resolveTarget = (url) => {
  let p = decodeURIComponent(url.split('#')[0].split('?')[0]);
  if (!p.startsWith(BASE)) return true; // за пределами base — не наша зона
  p = p.slice(BASE.length);
  const full = join(DIST, p);
  if (p === '' || p.endsWith('/')) return existsSync(join(full, 'index.html'));
  return existsSync(full);
};
for (const f of html) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|#|data:|javascript:)/.test(url)) continue;
    links++;
    if (!resolveTarget(url)) { if (!broken.has(url)) broken.set(url, f.replace(DIST, '')); }
  }
  for (const m of s.matchAll(/srcset="([^"]+)"/g)) for (const part of m[1].split(',')) { const url = part.trim().split(/\s+/)[0]; links++; if (!resolveTarget(url)) broken.set(url, f.replace(DIST, '')); }
}
const postPages = existsSync(join(DIST, 'archive/post')) ? readdirSync(join(DIST, 'archive/post')).length : 0;
const idx = JSON.parse(readFileSync(join(DIST, 'data/archive-index.json'), 'utf8'));
const required = ['index.html', 'about/index.html', 'history/index.html', 'history/time-machine/index.html', 'archive/index.html', 'gallery/index.html', 'creativity/index.html', 'team/index.html', 'news/index.html', 'community/index.html', '404.html', 'sitemap.xml', 'robots.txt'];
const missing = required.filter((r) => !existsSync(join(DIST, r)));
console.log(`HTML pages: ${html.length}; internal links checked: ${links}; broken: ${broken.size}`);
console.log(`Post pages: ${postPages}; search index posts: ${idx.posts.length}; missing required: ${missing.join(', ') || 'none'}`);
for (const [u, f] of [...broken].slice(0, 30)) console.log('  BROKEN', u, 'in', f);
if (broken.size || missing.length || postPages !== idx.posts.length) process.exit(1);
