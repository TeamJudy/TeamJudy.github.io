// Импорт фотоархива в галерею.
//   npm run import-gallery -- <manifest.json> [--dry-run]
// Формат manifest.json (его должен формировать инструмент выгрузки фотографий VK):
// {
//   "albums": [{ "slug": "vk-photos", "title": "…", "category": "art", "description": "…" }],
//   "photos": [{ "id": "vk-123_456", "album": "vk-photos", "file": "photos/123.jpg", "title": "…",
//                "description": "…", "date": "2021-03-01", "author": "…", "source_url": "https://vk.com/photo-…",
//                "historical": true, "category": "art" }]
// }
// Пути file — относительно manifest.json. Для сайта создаются оптимизированные копии (оригиналы не меняются).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import sharp from 'sharp';

const ROOT = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const manifestPath = args.find((a) => !a.startsWith('--'));
if (!manifestPath) { console.error('Укажите manifest.json'); process.exit(1); }
const man = JSON.parse(readFileSync(resolve(manifestPath), 'utf8'));
const base = dirname(resolve(manifestPath));
const albumsFile = resolve(ROOT, 'src/data/gallery/albums.json');
const itemsFile = resolve(ROOT, 'src/data/gallery/items.json');
const albums = JSON.parse(readFileSync(albumsFile, 'utf8'));
const items = JSON.parse(readFileSync(itemsFile, 'utf8'));
const ids = new Set(items.map((i) => i.id));
const errors = [];
for (const a of man.albums ?? []) {
  if (!a.slug || !a.title) { errors.push('альбом без slug/title'); continue; }
  const ex = albums.albums.find((x) => x.slug === a.slug);
  if (ex) Object.assign(ex, a); else albums.albums.push({ status: 'awaiting-import', ...a });
}
let added = 0;
for (const p of man.photos ?? []) {
  if (!p.id || !p.album || !p.file) { errors.push(`фото без id/album/file: ${JSON.stringify(p).slice(0, 80)}`); continue; }
  if (ids.has(p.id)) continue;
  const src = join(base, p.file);
  if (!existsSync(src)) { errors.push(`нет файла ${src}`); continue; }
  const album = albums.albums.find((a) => a.slug === p.album);
  if (!album) { errors.push(`неизвестный альбом ${p.album}`); continue; }
  const outDir = resolve(ROOT, 'public/media/gallery', p.album);
  const safe = p.id.replace(/[^a-z0-9_-]/gi, '_');
  if (!dry) {
    mkdirSync(outDir, { recursive: true });
    const full = await sharp(src).rotate().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(outDir, `${safe}.webp`));
    await sharp(src).rotate().resize({ width: 480 }).webp({ quality: 72 }).toFile(join(outDir, `${safe}-thumb.webp`));
    items.push({ id: p.id, album: p.album, category: p.category ?? album.category, title: p.title ?? '', src: `/media/gallery/${p.album}/${safe}.webp`, thumb: `/media/gallery/${p.album}/${safe}-thumb.webp`,
      width: full.width, height: full.height, date: p.date ?? null, author: p.author ?? 'не указан', description: p.description ?? '', source_url: p.source_url ?? null, historical: p.historical ?? true });
    album.status = 'ready';
  }
  ids.add(p.id); added++;
}
console.log(`Новых изображений: ${added}. Ошибок: ${errors.length}`); errors.slice(0, 20).forEach((e) => console.log('  ', e));
if (!dry) { writeFileSync(albumsFile, JSON.stringify(albums, null, 2)); writeFileSync(itemsFile, JSON.stringify(items, null, 2)); }
