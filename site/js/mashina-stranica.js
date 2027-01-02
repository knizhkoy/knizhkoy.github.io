import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "legkovaya": {
    "nazvanie": "Легковая машина",
    "shagi": [
      "Нарисуй кузов с плавным верхом кабины.",
      "Добавь два круглых колеса с дисками.",
      "Нарисуй два окна на боковой стороне.",
      "Добавь фары, линию двери и раскрась."
    ]
  },
  "avtobus": {
    "nazvanie": "Автобус",
    "shagi": [
      "Нарисуй большой прямоугольник со скруглёнными углами.",
      "Добавь два круглых колеса снизу.",
      "Нарисуй четыре окна в ряд.",
      "Проведи полоску, добавь фару и раскрась."
    ]
  },
  "gruzovik": {
    "nazvanie": "Грузовик",
    "shagi": [
      "Нарисуй большой кузов и кабину справа.",
      "Добавь три круглых колеса снизу.",
      "Нарисуй окно в кабине водителя.",
      "Добавь доски на кузове, фару и раскрась."
    ]
  },
  "pozharnaya": {
    "nazvanie": "Пожарная машина",
    "shagi": [
      "Нарисуй длинный корпус машины со скруглёнными углами.",
      "Добавь два круглых колеса снизу.",
      "Нарисуй окно и лестницу на крыше.",
      "Добавь синий маячок, полоску и раскрась."
    ]
  }
};
const koren = document.getElementById('mashina');
if (koren) {
  let id = 'legkovaya';
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="mashina-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="mashina-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="mashina-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="mashina-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="mashina-tip"><strong>${tek.nazvanie}, шаг ${n} из 4:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('mashina');
}
