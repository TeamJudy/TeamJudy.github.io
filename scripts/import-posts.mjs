// Импорт новых публикаций в архив сайта.
//   npm run import-posts -- <файл.html|файл.json> [ещё файлы...] [--dry-run]
// Поддерживаются HTML-выгрузки стены VK в формате vkmate.ru (как исходные пять файлов)
// и JSON-массив объектов { published_utc: "YYYY-MM-DD HH:MM:SS UTC", text, media_links?, verified_vk_url?, tags? }.
// Существующие записи не изменяются. Новые получают следующие порядковые номера по дате публикации.
// Перед записью создаётся резервная копия в data-backups/.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { parseVkHtml } from './vk-html-parser.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const FILE = resolve(ROOT, 'src/data/archive/posts.json');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const inputs = args.filter((a) => !a.startsWith('--'));
if (!inputs.length) { console.error('Укажите файл(ы) для импорта.'); process.exit(1); }

const posts = JSON.parse(readFileSync(FILE, 'utf8'));
const key = (p) => p.published_utc + '|' + p.text.slice(0, 80);
const seen = new Set(posts.map(key));
const seenDates = new Set(posts.map((p) => p.published_utc));
const incoming = [];
for (const f of inputs) {
  const raw = readFileSync(resolve(f), 'utf8');
  const list = f.toLowerCase().endsWith('.html') ? parseVkHtml(raw, basename(f)) : JSON.parse(raw).map((p) => ({ ...p, source_file: p.source_file ?? basename(f) }));
  for (const p of list) {
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC$/.test(p.published_utc ?? '')) { console.warn('пропуск: неверная дата', p.published_utc); continue; }
    if (seen.has(key(p)) || seenDates.has(p.published_utc)) continue; // уже в архиве
    seen.add(key(p)); seenDates.add(p.published_utc);
    incoming.push({ published_utc: p.published_utc, text: p.text ?? '', media_links: p.media_links ?? [], verified_vk_url: p.verified_vk_url ?? null, source_file: p.source_file, tags: p.tags ?? [...new Set([...(p.text ?? '').matchAll(/#([\p{L}\p{N}_]+)/gu)].map((x) => x[1]))] });
  }
}
incoming.sort((a, b) => a.published_utc.localeCompare(b.published_utc));
let n = Math.max(...posts.map((p) => p.archive_number));
const added = incoming.map((p) => ({ archive_number: ++n, ...p }));
console.log(`Найдено новых публикаций: ${added.length}${added.length ? ` (№${added[0].archive_number}–№${n})` : ''}`);
if (dry || !added.length) process.exit(0);
mkdirSync(resolve(ROOT, 'data-backups'), { recursive: true });
copyFileSync(FILE, resolve(ROOT, `data-backups/posts-${new Date().toISOString().replace(/[:.]/g, '-')}.json`));
writeFileSync(FILE, JSON.stringify([...posts, ...added], null, 1));
console.log('Архив обновлён. Запустите npm run build для пересборки сайта.');
