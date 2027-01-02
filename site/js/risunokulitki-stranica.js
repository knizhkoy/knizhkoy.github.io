import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "malyshka": {
    "nazvanie": "Маленькая улитка",
    "shagi": [
      "Нарисуй плавное тело улитки.",
      "Добавь круглый домик со спиралью.",
      "Дорисуй рожки с глазками и улыбку.",
      "Раскрась домик коричневым, тело бежевым."
    ]
  },
  "sadovaya": {
    "nazvanie": "Садовая улитка",
    "shagi": [
      "Проведи мягкий силуэт тельца.",
      "Сверни спираль ракушки сверху.",
      "Добавь глазки и весёлый ротик.",
      "Раскрась тёплыми осенними цветами."
    ]
  },
  "domik": {
    "nazvanie": "Улитка с домиком",
    "shagi": [
      "Наметь нижний контур улитки.",
      "Нарисуй закрученный домик.",
      "Оформи рожки и маленькую улыбку.",
      "Обведи линии и раскрась ярко."
    ]
  },
  "veselaya": {
    "nazvanie": "Весёлая улитка",
    "shagi": [
      "Нарисуй удлинённую основу тела.",
      "Добавь красивую спираль раковины.",
      "Дорисуй длинные рожки с глазками.",
      "Закрась карандашами или мелками."
    ]
  }
};
const koren = document.getElementById('risunokulitki');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokulitki-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokulitki-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokulitki-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokulitki-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokulitki-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokulitki');
}
