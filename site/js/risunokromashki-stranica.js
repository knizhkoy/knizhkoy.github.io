import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prostaya": {
    "nazvanie": "Полевая ромашка",
    "shagi": [
      "Нарисуй жёлтую круглую серединку.",
      "Добавь по кругу двенадцать лепестков.",
      "Проведи стебель и два зелёных листа.",
      "Раскрась серединку жёлтым, листья зелёным."
    ]
  },
  "buket": {
    "nazvanie": "Летняя ромашка",
    "shagi": [
      "Нарисуй круглый центр цветка.",
      "Добавь ровные овальные лепестки.",
      "Дорисуй гибкий стебель и листья.",
      "Оставь лепестки белыми с лёгкой тенью."
    ]
  },
  "vaza": {
    "nazvanie": "Нежная ромашка",
    "shagi": [
      "Нарисуй ровный центр ромашки.",
      "Добавь аккуратные длинные лепестки.",
      "Проведи стебель и пару листочков.",
      "Раскрась солнечно-жёлтым и зелёным."
    ]
  },
  "pchelka": {
    "nazvanie": "Ромашка в саду",
    "shagi": [
      "Нарисуй круг для серединки.",
      "Дорисуй все лепестки по кругу.",
      "Добавь стебелёк и листья внизу.",
      "Раскрась яркими весенними цветами."
    ]
  }
};
const koren = document.getElementById('risunokromashki');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokromashki-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokromashki-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokromashki-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokromashki-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokromashki-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokromashki');
}
