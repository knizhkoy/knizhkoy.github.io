import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Добрая черепаха",
    "shagi": [
      "Нарисуй большой купол панциря.",
      "Добавь головку, лапки и хвостик.",
      "Раздели панцирь узором и дорисуй глаз.",
      "Раскрась зелёным и оливковым."
    ]
  },
  "uzor": {
    "nazvanie": "Черепаха с узором",
    "shagi": [
      "Очерти ровную дугу панциря.",
      "Пририсуй голову спереди и хвост сзади.",
      "Наметь линии щитков на панцире.",
      "Подбери два-три зелёных оттенка."
    ]
  },
  "malysh": {
    "nazvanie": "Маленькая черепашка",
    "shagi": [
      "Сделай полукруглый панцирь.",
      "Дорисуй две толстые лапки внизу.",
      "Добавь глазик и лёгкую улыбку.",
      "Раскрась карандашами или гуашью."
    ]
  },
  "progulka": {
    "nazvanie": "Черепашка на прогулке",
    "shagi": [
      "Нарисуй основу панциря сверху.",
      "Соедини снизу голову и лапы.",
      "Дорисуй узор внутри панциря.",
      "Сделай панцирь ярким и контрастным."
    ]
  }
};
const koren = document.getElementById('risunokcherep');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokcherep-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokcherep-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokcherep-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokcherep-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokcherep-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokcherep');
}
