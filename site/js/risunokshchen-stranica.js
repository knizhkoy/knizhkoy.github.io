import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Весёлый щенок",
    "shagi": [
      "Нарисуй голову и висячие ушки.",
      "Добавь туловище, лапки и хвостик.",
      "Дорисуй мордочку, глазки и ошейник.",
      "Раскрась рыжим, ушки тёмно-коричневым."
    ]
  },
  "drug": {
    "nazvanie": "Маленький друг",
    "shagi": [
      "Очерти мягкую голову с ушами.",
      "Нарисуй тело и задний хвостик.",
      "Добавь носик, блики в глазах и улыбку.",
      "Закрась тёплыми бежевыми оттенками."
    ]
  },
  "malysh": {
    "nazvanie": "Щенок с ошейником",
    "shagi": [
      "Сделай округлую голову щенка.",
      "Дорисуй сидячее тело и лапы.",
      "Укрась шею ярким ошейником.",
      "Раскрась карандашами или фломастерами."
    ]
  },
  "igrovoy": {
    "nazvanie": "Игривый щенок",
    "shagi": [
      "Наметь голову и длинные ушки.",
      "Пририсуй тело и поднятый хвостик.",
      "Нарисуй добрые глазки и носик.",
      "Добавь яркий цвет для ошейника."
    ]
  }
};
const koren = document.getElementById('risunokshchen');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokshchen-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokshchen-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokshchen-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokshchen-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokshchen-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokshchen');
}
