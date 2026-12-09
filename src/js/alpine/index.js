import Alpine from "alpinejs";
import { isInGiftPeriod, registerGiftWidget } from "./gift-widget.js";

/*
  Alpine.js
  Монтирование не нужно: директивы x-data / x-show / x-for / x-model
  пишутся прямо в HTML/Twig. Запуск — из src/js/app.js (startAlpine),
  после ванильных модулей, чтобы директивы инициализировались
  на готовом DOM и не конфликтовали со споллерами/табами.

  Документация: https://alpinejs.dev
*/

// Для отладки из консоли и для сторонних скриптов
window.Alpine = Alpine;

/*
 Удалить после акции 14.12.2026-17.12.2026
*/
window.isInGiftPeriod = isInGiftPeriod;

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

  get total() {
    const text = this.json?.totals?.total?.text ?? "";
    return Number(String(text).replace(/[^\d.,]/g, "").replace(",", ".")) || 0;
  },

  get leftToFreeShipping() {
    const threshold = Number(this.json?.toFreeShipping) || 0;
    return Math.max(0, threshold - this.total);
  },
});

/* Виджеты подарков в корзине */
registerGiftWidget();

/* Обновить состояние корзины во всех Alpine-виджетах */
export function setCart(json) {
  Alpine.store("cart").json = json;
}

export function startAlpine() {
  Alpine.start();
}
