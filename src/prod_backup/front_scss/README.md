# Исходники SCSS прод-фронта (справочно)

> **Пометка:** это восстановленная копия исходников прод-фронта (`annagale.ru/front`), она **не участвует в сборке** (`src/scss/style.scss` её не импортирует) и не должна редактироваться под текущие задачи — только как справка/исторический снимок.

## Откуда взято
Распаковано из `sourcesContent` файла `index.css.map` (source map для прод-сборки `index.css` от 30.10.2026).
На проде файлы лежат в `/public_html/front/dist/css/` (`index.css`, `index.css.map`; URL `/front/dist/css/index.css`):

- `index.css.map` sha256: `473cee9370fd647f39489ab80cf76f5e83cc6faf4508eccbce3b04c0919a597f`
- `index.css` sha256: `0823fad38b4d5caf641c56b8d564bbf3e45b9022d594fa4f789f8da27c612b58`
- исходные пути файлов сохранены как в карте (`app/header.scss`, `common.scss`, `variable.scss`, ...)

Карта соответствует прод-сборке `index.css` от 30.10.2026. Позднейшие правки, внесённые вручную в `src/index.css` (стили `.header__phone`, `.widget-elem*`, `.widget-elem__inner` и т.п.), в этих SCSS-исходниках отсутствуют.

## Что здесь есть
- `app/header.scss` — исходник шапки, включая старые правила `.header__phone` и `.widget-elem` (строки ~50, ~359, ~768)
- остальные `app/*.scss`, `common.scss`, `variable.scss`, `mixins.scss`, `normalize.scss`, `reset.scss`, `fonts.scss`, `extends.scss`
- `index.css` — вложенный в карту скомпилированный CSS-источник (~240 КБ), сохранён как есть

## Где актуальные стили проекта
- Собираемый SCSS: `src/scss/style.scss` (+ `src/scss/*.scss`)
- Легаси-CSS, который реально копируется в сборку: `src/index.css` (см. `CopyPlugin` в `config/webpack.dev.js` и `config/webpack.prod.js`)
