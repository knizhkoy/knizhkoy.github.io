import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "para": {
    "nazvanie": "Пара вишенок",
    "shagi": [
      "Нарисуй рядом две круглые ягоды.",
      "Соедини их изогнутыми веточками.",
      "Добавь зелёный листок и блики.",
      "Раскрась ягоды алым, листок зелёным."
    ]
  },
  "spela": {
    "nazvanie": "Спелая вишня",
    "shagi": [
      "Сделай два аккуратных кружка.",
      "Проведи вверх две тонкие дуги.",
      "Отметь светлые блики на каждой ягоде.",
      "Закрась сочным красным цветом."
    ]
  },
  "listok": {
    "nazvanie": "Вишенка с листиком",
    "shagi": [
      "Наметь пару гладких ягод.",
      "Дорисуй общую точку для веточек.",
      "Добавь сбоку вытянутый листок.",
      "Раскрась карандашами или гуашью."
    ]
  },
  "sadovaya": {
    "nazvanie": "Садовая вишня",
    "shagi": [
      "Нарисуй две симметричные вишни.",
      "Нарисуй плавные стебельки вверх.",
      "Укрась веточку листом и бликами.",
      "Сделай ягоды ярко-красными."
    ]
  }
};
const koren = document.getElementById('risunokvishni');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokvishni-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokvishni-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokvishni-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokvishni-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokvishni-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokvishni');
}
