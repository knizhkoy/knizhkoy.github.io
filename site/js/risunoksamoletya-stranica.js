import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "passazhir": {
    "nazvanie": "Пассажирский лайнер",
    "shagi": [
      "Нарисуй вытянутый овал корпуса.",
      "Добавь два крыла и хвост.",
      "Дорисуй кабину и ряд иллюминаторов.",
      "Раскрась крылья синим, хвост красным."
    ]
  },
  "prostoy": {
    "nazvanie": "Простой самолётик",
    "shagi": [
      "Нарисуй основу фюзеляжа.",
      "Добавь пару крыльев и киль.",
      "Дорисуй окна и носовое стекло.",
      "Раскрась светло-серым и голубым."
    ]
  },
  "kukuruznik": {
    "nazvanie": "Учебный самолёт",
    "shagi": [
      "Нарисуй плавный овал корпуса.",
      "Добавь крылья с двух сторон.",
      "Дорисуй кабину и окошки.",
      "Раскрась корпус в яркие цвета."
    ]
  },
  "oblaka": {
    "nazvanie": "Полёт в небе",
    "shagi": [
      "Нарисуй корпус летящего самолёта.",
      "Добавь стреловидные крылья и хвост.",
      "Дорисуй стёкла кабины и окна.",
      "Раскрась синим, белым и красным."
    ]
  }
};
const koren = document.getElementById('risunoksamoletya');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoksamoletya-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoksamoletya-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoksamoletya-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoksamoletya-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoksamoletya-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoksamoletya');
}
