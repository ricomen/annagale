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
  received  — название подарка в винительном падеже (для «получите … в подарок»)
*/
const TIERS = [
  {
    threshold: 5000,
    of: "аксессуара для волос на выбор",
    reached: "аксессуар для волос на выбор",
    received: "аксессуар для волос на выбор",
  },
  {
    threshold: 8000,
    of: "сыворотки для ресниц и бровей",
    reached: "сыворотка для ресниц и бровей",
    received: "сыворотку для ресниц и бровей",
  },
  {
    threshold: 12000,
    of: "бальзам-маски для волос",
    reached: "бальзам-маска для волос",
    received: "бальзам-маску для волос",
  },
];


/*
  Акция: 14–17 декабря включительно по Москве.
  МСК = UTC+3 без перехода на летнее время, поэтому offset фиксированный:
  границы считаем в UTC и сдвигаем, иначе у клиента в другом поясе
  акция начнётся/закончится в его локальную полночь.
  После удалить
*/
const MSK_OFFSET = 3 * 60 * 60 * 1000;

/*
  Ручное переключение для проверки вёрстки вне дат акции:
    ?test=true  (или ?test, ?test=1) — показать виджеты;
    ?test=false (или ?test=0)       — скрыть;
    без параметра                   — реальные даты.
  Возвращает null, если параметра нет.
*/
function testOverride() {
  const value = new URLSearchParams(window.location.search).get("test");
  if (value === null) return null;
  return !/^(false|0|no|off)$/i.test(value.trim());
}

export function isInGiftPeriod() {
  const forced = testOverride();
  if (forced !== null) return forced;

  const now = Date.now();
  const year = new Date(now + MSK_OFFSET).getUTCFullYear();

  const start = Date.UTC(year, 11, 14, 0, 0, 0, 0) - MSK_OFFSET;        // 14 декабря, 00:00 МСК
  const end = Date.UTC(year, 11, 17, 23, 59, 59, 999) - MSK_OFFSET;     // 17 декабря, 23:59:59.999 МСК

  return now >= start && now <= end;
}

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


    get targetText() {
      return this.next
        ? `До ${this.next.of} осталось:<br /> <span style="display: inline-block; padding-top: .25rem; font-weight: 700; font-size: 1.4rem">${money(this.left)}</span>`
        : "Максимальный подарок доступен";
    },
  };
}

export function registerGiftWidget() {
  Alpine.data("giftWidget", giftWidget);
}
