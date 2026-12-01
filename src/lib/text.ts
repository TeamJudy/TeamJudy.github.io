import { u } from './url';
import rubricsData from '../data/rubrics.json';

const byTag = new Map(rubricsData.items.map((r) => [r.tag.toLowerCase(), r.slug]));
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function href(raw: string): string | null {
  let h = raw.trim();
  if (/^(id|club|public)\d+$/.test(h)) return 'https://vk.com/' + h;
  if (/^https?:\/\//i.test(h)) return h;
  if (/^(www\.|vk\.(com|me|ru|cc)\/|[a-z0-9-]+\.(com|ru|net|me|org|tv|gg)\/)/i.test(h)) return 'https://' + h;
  return null;
}

const TOKEN = /\[([^\]|\n]{1,300})\|([^\]\n]{1,300})\]|((?:https?:\/\/|www\.)[^\s<>\]\[]+|\b(?:vk\.(?:com|me|cc)|twitter\.com|instagram\.com|youtu\.be|youtube\.com|reddit\.com|deviantart\.com|pixiv\.net|artstation\.com|t\.me)\/[^\s<>\]\[]+)|#([\p{L}\p{N}_]+)@(teamjudy|criticssteam)/gu;

/**
 * Безопасное отображение оригинального текста публикации:
 * текст не переписывается, лишь экранируется; разметка VK [ссылка|текст], URL и рубрики становятся ссылками.
 */
export function renderPostText(text: string): string {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    out += esc(text.slice(last, m.index));
    last = m.index! + m[0].length;
    if (m[1] !== undefined) {
      const h = href(m[1]);
      out += h ? `<a href="${esc(h)}" rel="noopener nofollow" target="_blank">${esc(m[2])}</a>` : esc(m[0]);
    } else if (m[3] !== undefined) {
      let url = m[3];
      const trail = url.match(/[.,;:!?)»"']+$/);
      if (trail) url = url.slice(0, -trail[0].length);
      const h = href(url);
      out += h ? `<a href="${esc(h)}" rel="noopener nofollow" target="_blank">${esc(url)}</a>` : esc(url);
      if (trail) out += esc(trail[0]);
      // корректируем позицию, т.к. хвост уже выведен
    } else {
      const slug = byTag.get(m[4].toLowerCase());
      out += slug ? `<a class="rubric-link" href="${u('/archive/rubric/' + slug + '/')}">${esc(m[0])}</a>` : esc(m[0]);
    }
  }
  out += esc(text.slice(last));
  return out.replace(/\n/g, '<br>\n');
}

/** Короткая выдержка без разметки VK и служебных хэштегов. */
export function excerpt(text: string, len = 180): string {
  let t = text
    .replace(/\[([^\]|\n]+)\|([^\]\n]+)\]/g, '$2')
    .replace(/={5,}/g, ' ')
    .replace(/(^|\s)#[\p{L}\p{N}_]+(@\w+)?/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!t) return '';
  return t.length > len ? t.slice(0, len).replace(/\s\S*$/, '') + '…' : t;
}
