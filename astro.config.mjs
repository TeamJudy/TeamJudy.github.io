// @ts-check
import { defineConfig } from 'astro/config';

// Адрес и базовый путь задаются переменными окружения, чтобы сайт мог работать
// и как https://teamjudy.github.io/ (base "/"), и в репозитории-подкаталоге (base "/repo/").
const site = process.env.SITE_URL || 'https://teamjudy.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
});
