// Парсер HTML-выгрузок стены VK в формате vkmate.ru (тот же формат, что и исходные пять файлов клуба).
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', '#39': "'" };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return ENT[e] ?? m;
});
export function parseVkHtml(html, sourceFile) {
  const out = [];
  for (const a of topLevelArticles(html)) {
    const date = a.match(/<small>\s*([0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2} UTC)\s*<\/small>/);
    const num = a.match(/<div class="ml-auto">#(\d+)<\/div>/);
    if (!date) continue;
    const sections = [...a.matchAll(/<section>([\s\S]*?)<\/section>/g)].map((s) => s[1]);
    let text = '';
    const media = [];
    for (const s of sections) {
      const frames = [...s.matchAll(/<iframe[^>]*src="([^"]+)"/g)].map((x) => decode(x[1]));
      if (frames.length) { media.push(...frames); continue; }
      const imgs = [...s.matchAll(/<a href="([^"]+)"[^>]*>\s*<img/g)].map((x) => decode(x[1]));
      if (imgs.length) { media.push(...imgs); continue; }
      const links = [...s.matchAll(/<a href="([^"]+)"/g)].map((x) => decode(x[1]));
      if (links.length && !s.replace(/<[^>]+>/g, '').trim()) { media.push(...links); continue; }
      const t = decode(s.replace(/<br\s*\/?>\s*\n?/g, '\n').replace(/<[^>]+>/g, '')).split('\n').map((l) => l.trimEnd()).join('\n').replace(/^\n+/, '').replace(/\s+$/, '');
      text = text ? text + '\n' + t : t;
    }
    const tags = [...new Set([...text.matchAll(/#([\p{L}\p{N}_]+)/gu)].map((x) => x[1]))];
    out.push({ export_number: num ? Number(num[1]) : null, published_utc: date[1], text, media_links: media, verified_vk_url: null, source_file: sourceFile, tags });
  }
  return out;
}

// Верхнеуровневые <article> без вложенных репостов (вложенные статьи вырезаются из текста родителя).
function topLevelArticles(html) {
  const res = []; const re = /<\/?article>/g; let depth = 0, start = 0, buf = '', m, last = 0;
  while ((m = re.exec(html))) {
    if (m[0] === '<article>') {
      if (depth === 0) { start = re.lastIndex; buf = ''; last = start; }
      else if (depth === 1) { buf += html.slice(last, m.index); }
      depth++;
    } else {
      depth--;
      if (depth === 0) { buf += html.slice(last, m.index); res.push(buf); }
      else if (depth === 1) { last = re.lastIndex; }
    }
  }
  return res;
}
