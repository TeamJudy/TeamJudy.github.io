import postsRaw from '../data/generated/posts.json';
import statsRaw from '../data/generated/stats.json';
import creditsRaw from '../data/generated/credits.json';
import rubricsData from '../data/rubrics.json';
import eventsRaw from '../data/history/events.json';
import snapshotsRaw from '../data/history/snapshots.json';
import subscribers from '../data/history/subscribers.json';
import team from '../data/team.json';
import creative from '../data/creative.json';
import news from '../data/news.json';
import community from '../data/community.json';
import site from '../data/site.json';
import albumsData from '../data/gallery/albums.json';
import galleryItems from '../data/gallery/items.json';

export interface Post {
  archive_number: number; published_utc: string; text: string; media_links: string[];
  verified_vk_url: string | null; source_file: string; tags: string[];
  iso: string; year: number; rubrics: string[]; credits: string[];
}
export interface HistEvent {
  slug: string; event_date: string; title: string; description: string; category: string;
  featured: boolean; source_posts: number[]; verified_vk_url: string | null; snapshot: string | null; note: string | null;
}
export const posts = postsRaw as Post[];
export const stats = statsRaw as any;
export const credits = creditsRaw as { slug: string; handle: string; platform: string; url: string; posts: number[] }[];
export const rubrics = rubricsData.items as { slug: string; tag: string; emoji: string; group: string; description: string; domain?: string; adult?: boolean }[];
export const rubricGroups = rubricsData.groups;
export const events = (eventsRaw as HistEvent[]).slice().sort((a, b) => a.event_date.localeCompare(b.event_date));
export const snapshots = snapshotsRaw as any[];
export { subscribers, team, creative, news, community, site, albumsData, galleryItems };

const postMap = new Map(posts.map((p) => [p.archive_number, p]));
export const getPost = (n: number) => postMap.get(n);
export const rubricBySlug = new Map(rubrics.map((r) => [r.slug, r]));
export const rubricTag = (slug: string) => {
  const r = rubricBySlug.get(slug);
  return r ? `#${r.tag}@${r.domain ?? 'teamjudy'}` : slug;
};
export const postsByDate = posts.slice().sort((a, b) => b.iso.localeCompare(a.iso));
export const eventsForPost = (n: number) => events.filter((e) => e.source_posts.includes(n));
export const years = Object.keys(stats.years).map(Number).sort();
export const creditBySlug = new Map(credits.map((c) => [c.slug, c]));
