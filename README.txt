# Anna Gale

Лендинг оформления заказа (корзина) для магазина Anna Gale на OpenCart,
собранный на Gulp + Webpack (шаблон FLS «Чертоги Фрилансера» v3).

## Быстрый старт

```bash
npm install
npm run dev    # gulp (шрифты/очистка) + webpack dev-server, открывает /home.html
npm run build  # production-сборка в dist/ (папка в .gitignore)
```

Отдельные команды:

- `npm run fonts` — пересобрать woff/woff2 и `src/scss/fonts/_fonts.scss`
  после добавления OTF/TTF в `src/fonts/`.
- `npm run deploy` / `npm run zip` — требуют FTP-доступов в
  `config/gulp-settings.js` (`configFTP`), сейчас пустые.
- Флаги gulp: `--build`, `--nowebp`, `--rewrite`.

## Структура

- `src/html/` — HTML-партиалы (`@@include('html/_head.htm', ...)`).
- `src/js/app.js` — единая точка входа JS; модули подключаются импортами отсюда.
- `src/scss/style.scss` — единая точка входа SCSS; собирается в
  `dist/css/style.css`, gulp-задача `css` дополнительно делает `style.min.css`
  (autoprefixer, clean-css, webp-классы).
- `src/index.css` — легаси-CSS прод-фронта (на проде лежит в
  `/public_html/front/dist/css/index.css`, URL `/front/dist/css/index.css`;
  скопирован в репозиторий в `a7d2e99`). В webpack-бандл и SCSS не входит:
  `CopyPlugin` копирует его как есть в `dist/css/index.css`, а gulp-задача
  `css` (и `CopyPlugin` с transform в dev) дополнительно минифицирует его в
  `dist/css/index.min.css` (clean-css). Подключается в `src/html/_head.htm`
  после `css/style.min.css` и перекрывает часть его правил.
- `config/webpack.dev.js`, `config/webpack.prod.js` — конфигурация webpack.
- `config/webpack-mock.js` — dev-мок эндпоинтов OpenCart
  (`checkout/mhz966/*`, `checkout/cart/*`), данные из `src/files/mock/cart.json`.
- `src/prod_backup/` — замороженная копия старой прод-темы OpenCart (Twig),
  только для справки.
- `src/legacy_prod_scss/` — восстановленные из `index.css.map`
  исходники SCSS прод-фронта (сборка от 30.10.2026). В dev-режиме
  `LegacyProdScssPlugin` (`config/webpack.dev.js`) собирает `index.scss`
  в `dist/css/index.css` и `index.min.css`; в прод-сборке по-прежнему
  используется `src/index.css`. Подробности — в
  `src/legacy_prod_scss/README.md`.
- `src/two_step.js` — старый standalone-чекаут, не собирается.
- `pvzwidget/` — исходники стороннего виджета ПВЗ; на сайте используется
  `src/files/widjet.js`.

## Документация шаблона

https://template.fls.guru/template-docs

---

Я надеюсь, «Чертоги Фрилансера» помогут сэкономить кучу времени
и получать удовольствие от разработки :)
Спасибо за поддержку бесплатного обучающего контента!

Жека Андриканич (Фрилансер по жизни)
