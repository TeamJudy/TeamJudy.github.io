// Создаёт оптимизированные копии графики для сайта.
// Оригиналы в ../originals не изменяются.
import sharp from 'sharp';
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ORIG = resolve(ROOT, '../originals');
const heroDir = join(ORIG, 'hero-assets');
const histDir = existsSync(join(ORIG, 'historical-screenshots')) ? join(ORIG, 'historical-screenshots') : join(ROOT, 'source-materials/historical-screenshots');
const outHero = join(ROOT, 'public/images/hero');
const outHist = join(ROOT, 'public/images/history');
mkdirSync(outHero, { recursive: true });
mkdirSync(outHist, { recursive: true });

// Порядок файлов в hero-assets (проверено визуально и по альфа-каналу):
// -1 полная сцена-референс (RGB), -2 фон города (RGB), -3 персонаж (RGBA),
// -4 туман (RGBA), -5 неоновый свет (RGBA, полупрозрачный по всей площади, alpha 119..244),
// -6 передний план: подоконник/перила/растение (RGBA)
const map = { '-1': 'scene', '-2': 'city', '-3': 'judy', '-4': 'fog', '-5': 'neon', '-6': 'foreground' };
if (!existsSync(heroDir)) { console.warn('hero-assets not found, skip'); }
else for (const f of readdirSync(heroDir)) {
  const key = Object.keys(map).find((k) => f.endsWith(k + '.png'));
  if (!key) continue;
  const name = map[key];
  for (const w of [1920, 960]) {
    const q = name === 'neon' ? 60 : name === 'fog' ? 65 : 78;
    let pipe = sharp(join(heroDir, f)).resize({ width: w });
    // Неоновый слой используется с mix-blend-mode: screen. Наложение на чёрный в режиме screen
    // ничего не меняет, поэтому слой сводится на чёрный фон без альфа-канала — файл в разы легче.
    if (name === 'neon') pipe = pipe.flatten({ background: '#000000' });
    await pipe.webp({ quality: q, alphaQuality: 80, effort: 5 }).toFile(join(outHero, `${name}-${w}.webp`));
  }
  if (name === 'scene') {
    await sharp(join(heroDir, f)).resize({ width: 1200 }).jpeg({ quality: 78, mozjpeg: true }).toFile(join(outHero, 'og-scene.jpg'));
    await sharp(join(heroDir, f)).resize({ width: 48 }).blur(1).webp({ quality: 40 }).toFile(join(outHero, 'scene-blur.webp'));
  }
  console.log('hero', name);
}
if (existsSync(histDir)) for (const f of readdirSync(histDir)) {
  if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
  const base = f.replace(/\.[^.]+$/, '');
  // Полноразмерная копия без масштабирования (исходники небольшие) и превью.
  await sharp(join(histDir, f)).webp({ quality: 88 }).toFile(join(outHist, `${base}-full.webp`));
  await sharp(join(histDir, f)).resize({ width: 480 }).webp({ quality: 75 }).toFile(join(outHist, `${base}-thumb.webp`));
  console.log('history', base);
}
