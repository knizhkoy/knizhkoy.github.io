import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Весёлая пчёлка",
    "shagi": [
      "Нарисуй овальное тело пчёлки.",
      "Добавь два лёгких крылышка сверху.",
      "Проведи полоски, усики и улыбку.",
      "Раскрась жёлтым, полоски чёрным."
    ]
  },
  "polosatka": {
    "nazvanie": "Полосатая пчела",
    "shagi": [
      "Наметь вытянутый овал туловища.",
      "Пририсуй пару нежных крылышек.",
      "Дорисуй глазик и весёлый ротик.",
      "Крылышки оттени светло-голубым."
    ]
  },
  "letnyaya": {
    "nazvanie": "Летняя пчёлка",
    "shagi": [
      "Сделай аккуратную форму тела.",
      "Подними вверх прозрачные крылья.",
      "Раздели спинку тремя полосками.",
      "Раскрась ярко фломастерами."
    ]
  },
  "malysh": {
    "nazvanie": "Маленькая пчёлка",
    "shagi": [
      "Нарисуй основу брюшка.",
      "Добавь округлые крылышки.",
      "Дорисуй два тонких усика спереди.",
      "Закрась солнечным жёлтым цветом."
    ]
  }
};
const koren = document.getElementById('risunokpchely');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokpchely-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokpchely-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokpchely-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokpchely-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokpchely-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokpchely');
}
