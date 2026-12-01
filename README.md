# TEAM JUDY | Клуб Джуди | Cyberpunk 2077

Самостоятельный многостраничный сайт **Клуба Джуди** — первого специализированного сообщества поклонников Джуди Альварес в России и СНГ, основанного 28 июня 2020 года.

- Сайт: https://teamjudy.github.io/
- Сообщество VK: https://vk.ru/teamjudy
- Портфолио основателя: https://nomberprojects.github.io/

> Независимый фан-проект. Не является официальным ресурсом CD PROJEKT RED и не связан с CD PROJEKT S.A.

## Стек

**Astro (статическая сборка) + небольшие клиентские скрипты на TypeScript** без UI-фреймворков.

Почему Astro: настоящие отдельные HTML-страницы для каждого маршрута (в т. ч. 2357 страниц публикаций) — прямые ссылки работают на GitHub Pages без SPA-хаков; JavaScript отправляется только туда, где нужна интерактивность (2.5D-сцена, поиск по архиву, фильтры, просмотрщик); данные хранятся в JSON-файлах в репозитории — не нужен сервер или база данных; сборка всего сайта занимает несколько секунд.

## Запуск локально

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # production-сборка в dist/
npm run preview    # просмотр сборки
npm run check-site # проверка внутренних ссылок и полноты архива после build
```

Требуется Node.js 22.23+ (рекомендуется 24).

## Маршруты

| Раздел | Маршрут |
|---|---|
| Главная (2.5D-сцена) | `/` |
| О клубе | `/about/` |
| История (хронология) | `/history/`, события `/history/event/<slug>/` |
| Машина времени | `/history/time-machine/` |
| Архив (поиск, фильтры) | `/archive/`, записи `/archive/post/<№>/`, годы `/archive/year/<год>/`, рубрики `/archive/rubrics/`, `/archive/rubric/<slug>/` |
| Галерея | `/gallery/`, альбомы `/gallery/album/<slug>/`, изображения `/gallery/item/<id>/` |
| Творчество | `/creativity/`, работы `/creativity/<slug>/`, авторы `/authors/`, `/authors/<slug>/` |
| Наша команда | `/team/` |
| Новости | `/news/`, `/news/<slug>/` |
| Сообщество | `/community/` |

## Данные

Все материалы — в `src/data/` (подробно: [docs/DATA.md](docs/DATA.md)):

- `archive/posts.json` — 2357 публикаций из пяти HTML-выгрузок (канонический архив, тексты не изменяются);
- `history/events.json` — события хронологии; `history/snapshots.json` — снимки Web Archive; `history/subscribers.json` — архивные показатели подписчиков;
- `rubrics.json`, `team.json`, `creative.json`, `news.json`, `community.json`, `gallery/albums.json`, `gallery/items.json`.

`npm run prepare-data` (запускается автоматически перед dev/build) строит производные данные: рубрики каждой записи, указанных авторов, статистику и поисковый индекс `public/data/archive-index.json`.

Импорт: `npm run import-posts -- <выгрузка.html|.json>` (новые публикации), `npm run import-gallery -- <manifest.json>` (фотоархив, см. [docs/GALLERY_IMPORT.md](docs/GALLERY_IMPORT.md)).

## Публикация

GitHub Actions (`.github/workflows/deploy.yml`) собирает сайт, проверяет ссылки и публикует на GitHub Pages при каждом push в `main`. Адрес и base path подставляются автоматически (`SITE_URL`, `BASE_PATH`).

## Исходные материалы

`source-materials/` — исходные скриншоты Web Archive (без изменений), список рубрик, документация стартового прототипа. Оригинальные HTML-выгрузки VK и исходники графики (PNG) хранятся у владельца проекта и в публичный репозиторий не включены; для сайта используются оптимизированные копии (`public/images/`, скрипт `npm run images`).
