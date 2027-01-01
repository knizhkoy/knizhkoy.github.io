import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "oblaka": {
    "nazvanie": "Радуга с облаками",
    "shagi": [
      "Нарисуй три верхние дуги.",
      "Добавь четыре нижние дуги.",
      "Дорисуй облака по краям радуги.",
      "Раскрась все семь цветов по порядку."
    ]
  },
  "sem": {
    "nazvanie": "Семь цветов",
    "shagi": [
      "Проведи верхние плавные арки.",
      "Дорисуй нижнюю часть радуги.",
      "Добавь два пушистых облачка.",
      "Повтори цвета: К-О-Ж-З-Г-С-Ф."
    ]
  },
  "leto": {
    "nazvanie": "Летняя радуга",
    "shagi": [
      "Нарисуй широкие верхние полосы.",
      "Добавь остальные четыре полосы.",
      "Оформи края облаками.",
      "Раскрась ярко фломастерами."
    ]
  },
  "nebo": {
    "nazvanie": "Радуга в небе",
    "shagi": [
      "Сделай три главные дуги сверху.",
      "Дорисуй нижние дуги.",
      "Нарисуй мягкие облака внизу.",
      "Раскрась яркой палитрой радуги."
    ]
  }
};
const koren = document.getElementById('risunokradugi');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokradugi-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokradugi-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokradugi-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokradugi-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokradugi-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokradugi');
}
