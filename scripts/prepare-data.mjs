// Подготовка производных данных из канонического архива src/data/archive/posts.json.
// Исходные тексты не изменяются: добавляются только вычисляемые поля (рубрики, год, авторы источников).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const read = (p) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const posts = read('src/data/archive/posts.json');
const rubrics = read('src/data/rubrics.json').items;
const byTag = new Map(rubrics.map((r) => [r.tag.toLowerCase(), r.slug]));

// --- проверки целостности ---
const nums = new Set();
for (const p of posts) {
  for (const k of ['archive_number', 'published_utc', 'text', 'media_links', 'verified_vk_url', 'source_file', 'tags'])
    if (!(k in p)) throw new Error(`post ${p.archive_number}: missing ${k}`);
  if (nums.has(p.archive_number)) throw new Error(`duplicate archive_number ${p.archive_number}`);
  nums.add(p.archive_number);
}

const RUBRIC_RE = /#([\p{L}\p{N}_]+)@(teamjudy|criticssteam)/gu;
const CREDIT_RE = /(?:https?:\/\/)?(?:www\.)?((?:twitter\.com|x\.com|instagram\.com|artstation\.com|pixiv\.net|deviantart\.com|reddit\.com\/u(?:ser)?|tumblr\.com|patreon\.com)\/[^\s\]|,)"'<>]+)/giu;
const CREDIT_LINE = /(художни|автор|artist|инст|twitter|твиттер|источник|by\b|»)/iu;

const normHandle = (u) => u.replace(/^(https?:\/\/)?(www\.)?/i, '').split('?')[0].replace(/[/.]+$/, '').toLowerCase();
const slugify = (h) => h.replace(/\.com|\.net/g, '').replace(/\/u(ser)?\//, '/').replace(/\/en\/users\//, '/').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const platformOf = (h) => h.split('/')[0].replace(/\.(com|net)$/, '');

const credits = new Map();
const enriched = posts.map((p) => {
  const iso = p.published_utc.replace(' UTC', 'Z').replace(' ', 'T');
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new Error(`bad date in post ${p.archive_number}`);
  const rs = new Set();
  for (const m of p.text.matchAll(RUBRIC_RE)) {
    const slug = byTag.get(m[1].toLowerCase());
    if (slug) rs.add(slug);
  }
  const cr = new Set();
  for (const line of p.text.split('\n')) {
    if (!CREDIT_LINE.test(line)) continue;
    for (const m of line.matchAll(CREDIT_RE)) {
      const h = normHandle(m[1]);
      if (h.split('/').length < 2 || !h.split('/')[1]) continue;
      const slug = slugify(h);
      if (!slug) continue;
      cr.add(slug);
      if (!credits.has(slug)) credits.set(slug, { slug, handle: h, platform: platformOf(h), url: 'https://' + h, posts: [] });
      credits.get(slug).posts.push(p.archive_number);
    }
  }
  return { ...p, iso, year: date.getUTCFullYear(), rubrics: [...rs], credits: [...cr] };
});
enriched.sort((a, b) => a.archive_number - b.archive_number);

const out = resolve(ROOT, 'src/data/generated');
mkdirSync(out, { recursive: true });
mkdirSync(resolve(ROOT, 'public/data'), { recursive: true });
writeFileSync(resolve(out, 'posts.json'), JSON.stringify(enriched));

const creditList = [...credits.values()].map((c) => ({ ...c, posts: [...new Set(c.posts)] })).sort((a, b) => b.posts.length - a.posts.length || a.slug.localeCompare(b.slug));
writeFileSync(resolve(out, 'credits.json'), JSON.stringify(creditList, null, 1));

const years = {}, rub = {};
for (const p of enriched) {
  years[p.year] = (years[p.year] || 0) + 1;
  for (const r of p.rubrics) rub[r] = (rub[r] || 0) + 1;
}
const sortedByDate = [...enriched].sort((a, b) => a.iso.localeCompare(b.iso));
const stats = {
  total: enriched.length, years, rubrics: rub,
  first: { n: sortedByDate[0].archive_number, iso: sortedByDate[0].iso },
  last: { n: sortedByDate.at(-1).archive_number, iso: sortedByDate.at(-1).iso },
  verified: enriched.filter((p) => p.verified_vk_url).length,
  withMedia: enriched.filter((p) => p.media_links.length).length,
  credits: creditList.length,
  generated: new Date().toISOString(),
};
writeFileSync(resolve(out, 'stats.json'), JSON.stringify(stats, null, 1));

// Клиентский индекс для поиска: полный текст (для полнотекстового поиска), дата, рубрики.
const index = enriched.map((p) => ({ n: p.archive_number, d: p.iso, t: p.text, r: p.rubrics, m: p.media_links.length, v: p.verified_vk_url ? 1 : 0 }));
writeFileSync(resolve(ROOT, 'public/data/archive-index.json'), JSON.stringify({ v: 1, generated: stats.generated, posts: index }));
console.log(`prepare-data: ${enriched.length} posts, ${creditList.length} credited sources, verified VK links: ${stats.verified}`);
console.log('years', years);
