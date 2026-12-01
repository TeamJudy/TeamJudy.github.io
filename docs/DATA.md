# Данные сайта TEAM JUDY

Принципы: тексты публикаций не переписываются; дата события (`event_date`) хранится отдельно от даты публикации (`published_utc`); номер `archive_number` — порядковый номер в HTML-выгрузке, **не** ID записи VK; ссылка VK указывается только если она достоверно известна (`verified_vk_url`).

## Публикации — `src/data/archive/posts.json`
```json
{ "archive_number": 1, "published_utc": "2020-06-28 10:27:57 UTC", "text": "…", "media_links": ["https://sun9-…"],
  "verified_vk_url": "https://vk.com/wall-196691685_2", "source_file": "club196691685_all_1-500.html", "tags": ["teamjudy"] }
```
Новые записи: `npm run import-posts -- файл.html` (формат vkmate.ru) или `файл.json`. Дубликаты (по дате публикации) пропускаются, существующие записи не меняются, резервная копия — в `data-backups/`.

## Событие хронологии — `src/data/history/events.json`
```json
{ "slug": "2023-03-11-pervyj-konkurs-skrinshotov", "event_date": "2023-03-11", "title": "…", "description": "…",
  "category": "Конкурс", "featured": true, "source_posts": [1567], "verified_vk_url": null, "snapshot": null, "note": null }
```
`featured: true` — событие попадает в избранное на главной и помечается «ключевое». Страница `/history/event/<slug>/` создаётся автоматически.

## Снимок «Машины времени» — `src/data/history/snapshots.json`
Добавьте изображение (оригинал — в `source-materials/historical-screenshots/`, оптимизированные копии `<год>-full.webp` и `<год>-thumb.webp` — в `public/images/history/`, их делает `npm run images`) и запись со ссылкой Web Archive, видимыми элементами (`visible`), отсутствующими элементами (`missing`), показателями (`stats`) и связанными событиями (`related_events`). Точку на графике подписчиков добавьте в `history/subscribers.json` (только подтверждённые значения; интерполяции нет).

## Новости — `src/data/news.json`
`{ "slug", "date", "type", "title", "text", "posts": [номера], "links": [{label,url}] }`. Автоматической синхронизации с VK нет.

## Команда — `src/data/team.json`
Только подтверждённые факты; у каждого факта — источник (`post` — номер публикации, `snapshot` — id снимка или `url`).

## Творчество — `src/data/creative.json`
Разделы (`sections`) связаны с рубриками; работы (`works`) — с публикациями и автором.
