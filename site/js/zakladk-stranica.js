import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "cvetok": {
    "nazvanie": "Закладка с цветком",
    "shagi": [
      "Распечатай лист на плотной бумаге или картоне.",
      "Раскрась лепестки цветка и зелёный стебель.",
      "Аккуратно вырежи закладку по внешнему контуру.",
      "Проделай отверстие сверху и продень ленточку."
    ]
  },
  "kotenok": {
    "nazvanie": "Закладка с котёнком",
    "shagi": [
      "Распечатай шаблон закладки на плотной бумаге.",
      "Раскрась котёнка рыжим, серым или полосатым.",
      "Вырежи прямоугольник со скруглёнными углами.",
      "Сделай отверстие сверху для нитки или шнурка."
    ]
  },
  "kosmos": {
    "nazvanie": "Закладка с космосом",
    "shagi": [
      "Распечатай шаблон на обычном или плотном листе.",
      "Закрась фон тёмно-синим, а звёзды и луну – жёлтым.",
      "Вырежи закладку по внешнему контуру.",
      "По желанию наклей сверху прозрачный скотч."
    ]
  },
  "sova": {
    "nazvanie": "Закладка с совой",
    "shagi": [
      "Распечатай лист на плотной бумаге.",
      "Раскрась сову коричневыми и жёлтыми карандашами.",
      "Вырежи закладку ровно по контуру.",
      "Продень сверху тонкую ленту или верёвочку."
    ]
  }
};
const koren = document.getElementById('zakladk');
if (koren) {
  let id = 'cvetok';
  let vid = 1;
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="zakladk-panel">' +
      '<p><strong>Выбери лист и переключи вид:</strong></p>' +
      '<div class="zakladk-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="zakladk-tabs">' +
      `<button type="button" class="btn${vid === 1 ? ' primary' : ''}" data-vid="1">Контур А4</button>` +
      `<button type="button" class="btn${vid === 2 ? ' primary' : ''}" data-vid="2">Вариант цвета</button>` +
      '</div>' +
      '<div class="zakladk-stage">' +
      `<img src="${id}-${vid}.webp" width="480" height="480" alt="${tek.nazvanie}">` +
      `<p class="zakladk-tip"><strong>${tek.nazvanie}:</strong> ${tek.shagi[0]} ${tek.shagi[1]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; vid = 1; risovat(); return; }
    const bv = e.target.closest('[data-vid]');
    if (bv) { vid = Number(bv.dataset.vid); risovat(); }
  });
  risovat();
  gotovo('zakladk');
}
