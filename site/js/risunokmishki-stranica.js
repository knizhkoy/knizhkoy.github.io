import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Плюшевый мишка",
    "shagi": [
      "Нарисуй голову и круглые ушки.",
      "Добавь туловище, животик и лапки.",
      "Дорисуй мордочку, глазки и носик.",
      "Раскрась мишку тёплым коричневым."
    ]
  },
  "dobryj": {
    "nazvanie": "Добрый медвежонок",
    "shagi": [
      "Наметь овал головы и два ушка.",
      "Пририсуй круглое тело с лапами.",
      "Оформи ушки и весёлую улыбку.",
      "Закрась шерсть светлым и тёмным тоном."
    ]
  },
  "igrushka": {
    "nazvanie": "Игрушечный мишка",
    "shagi": [
      "Сделай аккуратную голову с ушами.",
      "Нарисуй туловище и овальный живот.",
      "Добавь глазки-бусинки и нос.",
      "Раскрась карандашами или мелками."
    ]
  },
  "malysh": {
    "nazvanie": "Маленький мишутка",
    "shagi": [
      "Нарисуй основу головы.",
      "Дорисуй передние и задние лапки.",
      "Отметь мордочку и улыбку.",
      "Раскрась мягкими лесными цветами."
    ]
  }
};
const koren = document.getElementById('risunokmishki');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokmishki-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokmishki-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokmishki-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokmishki-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokmishki-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokmishki');
}
