import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Весёлый паровозик",
    "shagi": [
      "Нарисуй котёл и высокую кабину.",
      "Добавь трубу, крышу и три колеса.",
      "Дорисуй окошко, диски и клубы дыма.",
      "Раскрась синим, красным и серым."
    ]
  },
  "dymok": {
    "nazvanie": "Паровозик с дымком",
    "shagi": [
      "Очерти два прямоугольника корпуса.",
      "Поставь трубу спереди и колёса внизу.",
      "Добавь два облачка пара над трубой.",
      "Закрась яркими детскими цветами."
    ]
  },
  "poezd": {
    "nazvanie": "Детский поезд",
    "shagi": [
      "Сделай основу локомотива.",
      "Нарисуй ровную крышу над кабиной.",
      "Отметь кружки внутри каждого колеса.",
      "Раскрась карандашами или фломастерами."
    ]
  },
  "put": {
    "nazvanie": "Паровозик в пути",
    "shagi": [
      "Наметь корпус и место для кабины.",
      "Дорисуй три больших круглых колеса.",
      "Добавь квадратное окно машиниста.",
      "Дым оставь светло-серым."
    ]
  }
};
const koren = document.getElementById('risunokparov');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokparov-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokparov-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokparov-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokparov-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokparov-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokparov');
}
