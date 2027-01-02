import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "gorshok": {
    "nazvanie": "Кактус в горшке",
    "shagi": [
      "Нарисуй горшочек с ободком.",
      "Добавь высокий стебель и отросток.",
      "Нарисуй линию ребра и цветок сверху.",
      "Раскрась кактус зелёным, горшок коричневым."
    ]
  },
  "cvetok": {
    "nazvanie": "Цветущий кактус",
    "shagi": [
      "Очерти аккуратный глиняный горшок.",
      "Вытяни вверх зелёный ствол кактуса.",
      "Укрась макушку маленьким бутоном.",
      "Раскрась цветок нежно-розовым."
    ]
  },
  "komnatnyj": {
    "nazvanie": "Комнатный кактус",
    "shagi": [
      "Проведи основание и край горшочка.",
      "Добавь боковую веточку слева.",
      "Наметь вертикальную грань на стебле.",
      "Закрась яркими природными оттенками."
    ]
  },
  "veselyj": {
    "nazvanie": "Забавный кактус",
    "shagi": [
      "Сделай трапецию горшка с планкой.",
      "Нарисуй округлый верх растения.",
      "Дорисуй розовый цветочек сверху.",
      "Раскрась фломастерами или карандашами."
    ]
  }
};
const koren = document.getElementById('risunokkaktus');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokkaktus-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokkaktus-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokkaktus-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokkaktus-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokkaktus-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokkaktus');
}
