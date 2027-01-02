import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prostaya": {
    "nazvanie": "Простая сова",
    "shagi": [
      "Нарисуй овальное туловище и треугольные ушки.",
      "Добавь два больших круглых глаза и клюв.",
      "Пририсуй крылья по бокам и округлый животик.",
      "Добавь зрачки, лапки и раскрась сову."
    ]
  },
  "vetka": {
    "nazvanie": "Сова на ветке",
    "shagi": [
      "Нарисуй туловище и острые ушки-кисточки.",
      "Добавь круглые глаза и треугольный клюв.",
      "Пририсуй сложенные крылья и животик.",
      "Проведи ветку снизу, добавь лапки и раскрась."
    ]
  },
  "glaza": {
    "nazvanie": "Сова с большими глазами",
    "shagi": [
      "Нарисуй овальное туловище и ушки сверху.",
      "Добавь очень большие круглые глаза и клюв.",
      "Пририсуй крылья по бокам и животик.",
      "Нарисуй блестящие зрачки, лапки и раскрась."
    ]
  },
  "sovenok": {
    "nazvanie": "Маленький совёнок",
    "shagi": [
      "Нарисуй пухлое круглое туловище и маленькие ушки.",
      "Добавь два круглых глаза и клюв.",
      "Пририсуй небольшие крылья и светлый животик.",
      "Добавь зрачки, лапки и мягко раскрась."
    ]
  }
};
const koren = document.getElementById('sova');
if (koren) {
  let id = 'prostaya';
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="sova-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="sova-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="sova-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="sova-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="sova-tip"><strong>${tek.nazvanie}, шаг ${n} из 4:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('sova');
}
