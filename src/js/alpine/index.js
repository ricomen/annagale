import Alpine from "alpinejs";

/*
  Alpine.js — слой для «оживления» серверной разметки.
  Монтирование не нужно: директивы x-data / x-show / x-for / x-model
  пишутся прямо в HTML/Twig. Запуск — из src/js/app.js (startAlpine),
  после ванильных модулей, чтобы директивы инициализировались
  на готовом DOM и не конфликтовали со споллерами/табами.

  Документация: https://alpinejs.dev
*/

// Удобно для отладки из консоли и для сторонних скриптов
window.Alpine = Alpine;

/*
  Общее состояние корзины.

  Заполняется из MhzCart.getCart() и MhzCartSidebar.getCart() через setCart(),
  читается в разметке через $store.cart:

    <div x-data x-show="$store.cart.loaded">
      <span x-text="$store.cart.leftToFreeShipping.toLocaleString('ru-RU')"></span>
    </div>
*/
Alpine.store("cart", {
  json: null,

  get loaded() {
    return Boolean(this.json);
  },

  /*
    «Итого» числом. Сервер отдаёт только отформатированную строку
    в totals.total.text, поэтому здесь она приводится к числу один раз,
    а не в каждом виджете.
  */
  get total() {
    const text = this.json?.totals?.total?.text ?? "";
    return Number(String(text).replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
  },

  get leftToFreeShipping() {
    const threshold = Number(this.json?.toFreeShipping) || 0;
    return Math.max(0, threshold - this.total);
  },
});

/* Обновить состояние корзины во всех Alpine-виджетах */
export function setCart(json) {
  Alpine.store("cart").json = json;
}

export function startAlpine() {
  Alpine.start();
}
