import Alpine from "alpinejs";

/*
  Виджет «Подарок к вашему заказу».
  Сумма берётся из $store.cart.total — итог после всех скидок
  и промокодов. Подарки не суммируются: доступен один подарок
  по достигнутому уровню. Копия порогов есть только здесь.
*/

/*
  threshold — сумма заказа, с которой уровень доступен
  of        — название подарка в родительном падеже (для «До … : N ₽»)
  reached   — текст, когда этот уровень уже достигнут
*/
const TIERS = [
  {
    threshold: 5000,
    of: "аксессуара в подарок",
    reached: "аксессуар на выбор",
  },
  {
    threshold: 8000,
    of: "сыворотки для ресниц и бровей",
    reached: "сыворотка для ресниц и бровей",
  },
  {
    threshold: 12000,
    of: "бальзама-маски для волос",
    reached: "бальзам-маска для волос",
  },
];

const LAST_TIER = TIERS[TIERS.length - 1];

/* 5 280 → «5 280 ₽» */
function money(value) {
  return `${value.toLocaleString("ru-RU")} руб`;
}

export default function giftWidget() {
  return {
    get total() {
      return this.$store.cart.total;
    },

    /* Ближайший недостигнутый уровень; null — все подарки уже доступны */
    get next() {
      console.log('reached', TIERS.find((tier) => this.total < tier.threshold) ?? null)
      return TIERS.find((tier) => this.total < tier.threshold) ?? null;
    },

    /* Верхняя граница полосы: порог ближайшего подарка или последний порог */
    get target() {
      return this.next ? this.next.threshold : LAST_TIER.threshold;
    },

    /* Заполнение полосы: набранная сумма, но не больше target */
    get value() {
      return Math.min(this.total, this.target);
    },

    /* Сколько ₽ осталось до следующего подарка */
    get left() {
      return Math.max(0, this.target - this.total);
    },


    get totalText() {
      return money(this.total);
    },

    get leftText() {
      return money(this.left);
    },

    /* Подпись справа от полосы: порог ближайшего подарка (правый край шкалы) */
    get thresholdText() {
      return money(this.target);
    },

    /* Достигнут ли хотя бы первый уровень (есть что показать в «Вам доступен») */
    get hasReached() {
      return this.total >= TIERS[0].threshold;
    },

    /* Сообщение о достигнутом уровне */
    get message() {
      const reached = TIERS.filter((tier) => this.total >= tier.threshold).pop();
      return reached ? reached.reached : `До ${TIERS[0].of} в подарок`;
    },

    /* Подпись справа от полосы */
    get targetText() {
      return this.next
        ? `${this.next.of} осталось: ${money(this.left)}`
        : "Максимальный подарок доступен";
    },
  };
}

export function registerGiftWidget() {
  Alpine.data("giftWidget", giftWidget);
}
