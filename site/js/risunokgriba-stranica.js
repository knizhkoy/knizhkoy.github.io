import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "borovik": {
    "nazvanie": "Крепкий боровик",
    "shagi": [
      "Нарисуй толстую плавную ножку.",
      "Добавь большую округлую шляпку.",
      "Дорисуй травинки и блик на шляпке.",
      "Раскрась шляпку коричневым, ножку бежевым."
    ]
  },
  "muhomor": {
    "nazvanie": "Яркий мухомор",
    "shagi": [
      "Нарисуй стройную ножку гриба.",
      "Добавь сверху широкую шляпку.",
      "Дорисуй юбочку и белые точки.",
      "Раскрась шляпку красным, точки оставь белыми."
    ]
  },
  "lisichka": {
    "nazvanie": "Рыжая лисичка",
    "shagi": [
      "Нарисуй ножку с плавным изгибом.",
      "Добавь воронкообразную шляпку.",
      "Дорисуй мягкие травинки у основания.",
      "Раскрась гриб солнечно-оранжевым цветом."
    ]
  },
  "opyata": {
    "nazvanie": "Лесной гриб",
    "shagi": [
      "Нарисуй аккуратную ножку гриба.",
      "Добавь круглую шляпку сверху.",
      "Нарисуй зелёные травинки рядом.",
      "Раскрась шляпку тёплым охристым цветом."
    ]
  }
};
const koren = document.getElementById('risunokgriba');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokgriba-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokgriba-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokgriba-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokgriba-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokgriba-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokgriba');
}
