import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Божья коровка",
    "shagi": [
      "Нарисуй большой круглый панцирь.",
      "Добавь головку и линию между крыльями.",
      "Расставь пятнышки и усики сверху.",
      "Раскрась крылья красным, точки чёрным."
    ]
  },
  "pyatna": {
    "nazvanie": "Шесть пятнышек",
    "shagi": [
      "Очерти ровный овал спинки.",
      "Отдели полукруг головы сверху.",
      "Дорисуй по три кружка на крыло.",
      "Сделай головку и точки тёмными."
    ]
  },
  "malysh": {
    "nazvanie": "Маленький жучок",
    "shagi": [
      "Сделай гладкий контур тела.",
      "Проведи центральную линию крыльев.",
      "Нарисуй глазки и изогнутые усики.",
      "Раскрась ярко карандашами."
    ]
  },
  "letnyaya": {
    "nazvanie": "Летняя коровка",
    "shagi": [
      "Наметь широкое овальное тело.",
      "Пририсуй аккуратную головку.",
      "Укрась крылышки симметричными точками.",
      "Обведи контур ярче."
    ]
  }
};
const koren = document.getElementById('risunokkorov');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokkorov-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokkorov-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokkorov-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokkorov-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokkorov-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokkorov');
}
