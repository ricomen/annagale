# Исходники SCSS прод-фронта

Путь: `src/legacy_prod_scss/`.

> **Единственный источник истины** для легаси-CSS прод-фронта (`dist/css/index.css` и `dist/css/index.min.css`).
> Собирается через `config/legacy-css.js`: Sass (`index.scss`) → PostCSS/Autoprefixer → CleanCSS.
> Используется и в dev (`LegacyCssPlugin` в `config/webpack.dev.js`), и в prod (gulp-задача `css`).
> В `src/scss/style.scss` эти файлы не импортируются — это отдельный слой стилей, подключаемый после `style.min.css`.

## Откуда взято
Распаковано из `sourcesContent` файла `index.css.map` (source map для прод-сборки `index.css` от 30.10.2026).
На проде файлы лежат в `/public_html/front/dist/css/` (`index.css`, `index.css.map`; URL `/front/dist/css/index.css`):
- `index.css.map` sha256: `473cee9370fd647f39489ab80cf76f5e83cc6faf4508eccbce3b04c0919a597f`
- `index.css` sha256: `0823fad38b4d5caf641c56b8d564bbf3e45b9022d594fa4f789f8da27c612b58`
- исходные пути файлов сохранены как в карте (`app/header.scss`, `common.scss`, `variable.scss`, ...)

Карта соответствует прод-сборке `index.css` от 30.10.2026. Позднейшие правки, внесённые вручную в `src/index.css` (кроме намеренно пропущенных `.widget-elem__inner` и `.widget-elem:has(.header__phone)`), перенесены в эти SCSS-исходники; сам `src/index.css` удалён.

## Что здесь есть
- `index.scss` — точка входа
- `app/*.scss` — партиалы страниц/блоков
- `common.scss`, `variable.scss`, `mixins.scss`, `normalize.scss`, `reset.scss`, `fonts.scss`, `extends.scss`
- `index.css` — вложенный в карту скомпилированный CSS-источник (~240 КБ), исторический справочный снимок (в сборке не участвует)

## Где актуальные стили проекта
- Собираемый SCSS шаблона: `src/scss/style.scss` (+ `src/scss/*.scss`) → `dist/css/style.css` / `style.min.css`
- Легаси-CSS прод-фронта: `src/legacy_prod_scss/index.scss` → `dist/css/index.css` / `index.min.css`
