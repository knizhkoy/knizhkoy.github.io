import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassika": {
    "nazvanie": "Уютный домик",
    "shagi": [
      "Нарисуй квадратный корпус стен.",
      "Добавь треугольную крышу и трубу.",
      "Дорисуй дверь, два окна и дымок.",
      "Раскрась крышу красным, стены кремовым."
    ]
  },
  "derevnya": {
    "nazvanie": "Деревенский дом",
    "shagi": [
      "Нарисуй стены будущего дома.",
      "Нарисуй скатную крышу и трубу.",
      "Добавь дверь и квадратные окошки.",
      "Раскрась тёплыми природными цветами."
    ]
  },
  "zimniy": {
    "nazvanie": "Зимний домик",
    "shagi": [
      "Нарисуй основу домика.",
      "Добавь крышу под белым снегом.",
      "Дорисуй окна, дверь и дымок.",
      "Оставь крышу белой, добавь голубую тень."
    ]
  },
  "skazochnyy": {
    "nazvanie": "Сказочный домик",
    "shagi": [
      "Нарисуй стены домика.",
      "Добавь высокую крышу и трубу.",
      "Нарисуй аккуратную дверь и окошки.",
      "Раскрась ярко, как в доброй сказке."
    ]
  }
};
const koren = document.getElementById('risunokdomika');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokdomika-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokdomika-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokdomika-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokdomika-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokdomika-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokdomika');
}
