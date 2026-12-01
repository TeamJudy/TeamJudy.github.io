# Импорт фотоархива в галерею

Галерея уже работает на данных `src/data/gallery/albums.json` и `items.json`. Альбомы со статусом `awaiting-import` показывают аккуратное состояние ожидания.

Инструмент выгрузки фотографий VK (разрабатывается отдельно) должен сформировать `manifest.json`:

```json
{
  "albums": [{ "slug": "vk-photos", "title": "Фотоальбомы сообщества VK", "category": "art", "description": "…" }],
  "photos": [{ "id": "vk-196691685_457239017", "album": "vk-photos", "file": "photos/457239017.jpg",
               "title": "…", "description": "…", "date": "2021-03-01", "author": "…",
               "source_url": "https://vk.com/photo-196691685_457239017", "historical": true, "category": "art" }]
}
```

Затем:
```bash
npm run import-gallery -- путь/к/manifest.json --dry-run   # проверка
npm run import-gallery -- путь/к/manifest.json             # импорт
npm run build
```
Скрипт создаёт оптимизированные копии (`public/media/gallery/<альбом>/<id>.webp` и превью), добавляет записи в `items.json` и переводит альбом в статус `ready`. Оригиналы не изменяются. Перед публикацией сторонних работ проверьте права и укажите авторство.
