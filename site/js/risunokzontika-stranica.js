import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "yarkiy": {
    "nazvanie": "Яркий зонтик",
    "shagi": [
      "Нарисуй ровный полукруг купола.",
      "Добавь макушку и ручку-крючок.",
      "Проведи дуги-спицы на куполе.",
      "Раскрась купол синим или разноцветным."
    ]
  },
  "osenniy": {
    "nazvanie": "Осенний зонт",
    "shagi": [
      "Наметь верхнюю арку зонтика.",
      "Нарисуй длинную ручку с изгибом.",
      "Раздели купол на сектора.",
      "Раскрась тёплыми осенними цветами."
    ]
  },
  "detskiy": {
    "nazvanie": "Детский зонтик",
    "shagi": [
      "Сделай широкий купол зонта.",
      "Добавь прочную изогнутую ручку.",
      "Дорисуй линии ткани сверху вниз.",
      "Раскрась каждый сектор своим цветом."
    ]
  },
  "prostoy": {
    "nazvanie": "Простой зонтик",
    "shagi": [
      "Нарисуй полукруглую крышу зонта.",
      "Проведи стержень и крючок.",
      "Добавь плавные линии спиц.",
      "Раскрась голубым или жёлтым."
    ]
  }
};
const koren = document.getElementById('risunokzontika');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokzontika-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokzontika-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokzontika-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokzontika-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokzontika-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokzontika');
}
