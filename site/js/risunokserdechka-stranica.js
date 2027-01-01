import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prostoe": {
    "nazvanie": "Сердечко с бликом",
    "shagi": [
      "Нарисуй ровный контур сердца.",
      "Добавь блестящий блик слева.",
      "Нарисуй мягкий внутренний контур.",
      "Раскрась сердце ярко-красным."
    ]
  },
  "krylya": {
    "nazvanie": "Сердце с крылышками",
    "shagi": [
      "Нарисуй симметричное сердечко.",
      "Добавь светлый блик сверху.",
      "Дорисуй два пушистых крылышка.",
      "Раскрась сердце алым, крылья голубым."
    ]
  },
  "strela": {
    "nazvanie": "Нарядное сердечко",
    "shagi": [
      "Нарисуй плавный контур сердечка.",
      "Добавь блестящие капельки блика.",
      "Нарисуй узор внутри контура.",
      "Раскрась нежно-розовым или алым."
    ]
  },
  "buket": {
    "nazvanie": "Праздничное сердце",
    "shagi": [
      "Нарисуй большое сердце по центру.",
      "Добавь яркий блик слева.",
      "Дорисуй аккуратную рамку внутри.",
      "Раскрась сочным красным цветом."
    ]
  }
};
const koren = document.getElementById('risunokserdechka');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokserdechka-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokserdechka-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokserdechka-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokserdechka-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokserdechka-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokserdechka');
}
