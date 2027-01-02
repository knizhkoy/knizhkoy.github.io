import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Классическая роза",
    "shagi": [
      "Нарисуй плавный бутон цветка.",
      "Добавь изогнутый стебель и листики.",
      "Закрути внутри спираль лепестков.",
      "Раскрась розу алым, листья зелёным."
    ]
  },
  "buton": {
    "nazvanie": "Нежный бутон",
    "shagi": [
      "Очерти чашечку бутона сверху.",
      "Проведи стебель вниз с двумя листами.",
      "Сделай плавную линию внутри бутона.",
      "Закрась розовым или бордовым цветом."
    ]
  },
  "otkrytka": {
    "nazvanie": "Роза для открытки",
    "shagi": [
      "Наметь округлую форму розы.",
      "Дорисуй тонкие зелёные листочки.",
      "Оформи закрученные лепестки.",
      "Раскрась тёплыми цветочными тонами."
    ]
  },
  "prostaya": {
    "nazvanie": "Простая розочка",
    "shagi": [
      "Сделай мягкий контур головки цветка.",
      "Добавь аккуратный стебелёк.",
      "Сверни аккуратную спираль внутри.",
      "Раскрась фломастерами или карандашами."
    ]
  }
};
const koren = document.getElementById('risunokrozy');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokrozy-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokrozy-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokrozy-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokrozy-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokrozy-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokrozy');
}
