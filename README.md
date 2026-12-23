# Рождественский показ 2026

[Открыть витрину](https://raw.githack.com/djd1m/christmas-showcase/main/index.html) · [Лес](previews/A1366.png) · [Открытка](previews/B1366.png) · [Кино](previews/C1366.png)

Итоги с 23 октября по 23 декабря. Внизу страницы можно выбрать оформление. Иллюстрация открывает демонстрацию. Кнопка «Фичаборд» ведёт к результатам, «Блоки» показывает рекомендации по переносу.

| Проект | Демонстрация | Результаты |
|---|---|---|
| [Clipmkr](https://github.com/djd1m/clipmkr) | [Видеотур](https://djd1m.github.io/clipmkr/tutorials/demo/clipmkr-2026-11-18/index.html) | [Фичаборд](https://raw.githack.com/djd1m/christmas-showcase/main/boards/clip/index.html) |
| [Суфлёр](https://github.com/djd1m/rag-sales-chatbase) | [Виджет](assets/widget.png) | [Фичаборд](https://raw.githack.com/djd1m/christmas-showcase/main/boards/rag/index.html) |
| [Тарелка](https://github.com/djd1m/tarelka) | [Сценарии напоминаний](https://raw.githack.com/djd1m/tarelka/main/docs/mockups/push-smart-2026-12-16/index.html) | [Фичаборд](https://raw.githack.com/djd1m/christmas-showcase/main/boards/tarelka/index.html) |

## Как читать оценки

1. **Макет.** Можно обсудить интерфейс и проверить путь пользователя.
2. **Реализация.** Есть код, требуется проверка полного сценария.
3. **Проверено сценариями.** Есть проверки ключевого пути на стенде.
4. **Проверено в эксплуатации.** Есть подтверждение работы в выпущенном продукте.

Уровень относится к указанному сценарию в исходном проекте. Перед переносом отдельно оцените ограничения, конфигурацию и условия лицензии. Количество направлений на досках зависит от того, как сгруппированы функции. Сравнивать по этой цифре объём работ разных команд некорректно.

## Источники и запуск

Материалы взяты из трёх указанных выше репозиториев и их опубликованных демонстраций. Права на исходные материалы остаются у правообладателей. Для Clipmkr использованы [запись с субтитрами](https://djd1m.github.io/clipmkr/tutorials/demo/clipmkr-2026-11-18/video/01-auto-zoom.mp4) и [макет](https://github.com/djd1m/clipmkr/tree/14dbd9cf741bd86549d543e7a4d43be555d24e5f/docs/design/screenshots). Для «Суфлёра» использованы [экраны тестовой сборки](https://github.com/djd1m/rag-sales-chatbase/tree/a4283c1f82196a999ecd416360fc55233e4df296/docs/ui-ux/modernization-validation-2026-11-25), для «Тарелки» — [макеты](https://github.com/djd1m/tarelka/tree/48b9ae60a83d9b24e5904bea38f59b3cf35d5c62/docs/mockups/push-smart-2026-12-16). Шрифты [Onest](assets/OFL-Onest.txt) и [Unbounded](assets/OFL-Unbounded.txt) распространяются по SIL OFL 1.1.

Для локального просмотра запустите `python3 -m http.server 8080 --bind 127.0.0.1` в корне и откройте [localhost](http://127.0.0.1:8080/). Сборка и ключи не нужны.
