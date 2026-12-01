import type { APIRoute } from 'astro';
import { posts, events, years, rubrics, creative, credits, news, albumsData, galleryItems, team } from '../lib/data';
export const GET: APIRoute = ({ site }) => {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
  const abs = (p: string) => new URL(base + p.replace(/^\//, ''), site).href;
  const paths = ['/', '/about/', '/history/', '/history/time-machine/', '/archive/', '/archive/rubrics/', '/gallery/', '/creativity/', '/authors/', '/team/', '/news/', '/community/',
    ...events.map((e) => `/history/event/${e.slug}/`), ...years.map((y) => `/archive/year/${y}/`), ...rubrics.map((r) => `/archive/rubric/${r.slug}/`),
    ...posts.map((p) => `/archive/post/${p.archive_number}/`), ...creative.works.map((w) => `/creativity/${w.slug}/`), ...credits.map((c) => `/authors/${c.slug}/`),
    ...team.members.filter((m) => creative.works.some((w) => w.author === m.slug)).map((m) => `/authors/${m.slug}/`),
    ...news.items.map((n) => `/news/${n.slug}/`), ...albumsData.albums.map((a) => `/gallery/album/${a.slug}/`), ...(galleryItems as any[]).map((i) => `/gallery/item/${i.id}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${abs(p)}</loc></url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
