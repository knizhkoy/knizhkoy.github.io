import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "vishnya": {
    "nazvanie": "Кекс с вишенкой",
    "shagi": [
      "Нарисуй стаканчик формочки.",
      "Добавь пышную шапку крема сверху.",
      "Укрась вишенкой и складками бумаги.",
      "Раскрась крем розовым, формочку синим."
    ]
  },
  "krem": {
    "nazvanie": "Кекс с кремом",
    "shagi": [
      "Наметь трапецию бумажной чашки.",
      "Сформируй три округлые волны крема.",
      "Нарисуй полоски и ягоду на макушке.",
      "Закрась яркими сладкими цветами."
    ]
  },
  "sladkij": {
    "nazvanie": "Сладкий капкейк",
    "shagi": [
      "Проведи ровные стенки формочки.",
      "Добавь мягкие облачка взбитого крема.",
      "Дорисуй черенки и вишенку сверху.",
      "Раскрась голубым, розовым и красным."
    ]
  },
  "domashnij": {
    "nazvanie": "Домашний кекс",
    "shagi": [
      "Нарисуй основу корзиночки.",
      "Нарисуй воздушную кремовую верхушку.",
      "Сделай вертикальные складки на бумаге.",
      "Раскрась цветными карандашами."
    ]
  }
};
const koren = document.getElementById('risunokkeks');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokkeks-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokkeks-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokkeks-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokkeks-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokkeks-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokkeks');
}
