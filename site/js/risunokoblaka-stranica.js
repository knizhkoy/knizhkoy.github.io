import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "ulybka": {
    "nazvanie": "Облачко с улыбкой",
    "shagi": [
      "Нарисуй ровную линию снизу.",
      "Добавь три пушистые дуги сверху.",
      "Дорисуй добрые глазки и улыбку.",
      "Раскрась облако нежно-голубым."
    ]
  },
  "dozhd": {
    "nazvanie": "Дождевая тучка",
    "shagi": [
      "Нарисуй основание тучки.",
      "Добавь пышные верхние полукруги.",
      "Нарисуй под тучкой четыре капли.",
      "Раскрась тучку голубым, капли синим."
    ]
  },
  "puh": {
    "nazvanie": "Пушистое облако",
    "shagi": [
      "Проведи нижнюю ровную черту.",
      "Нарисуй мягкие волны сверху.",
      "Добавь румянец и весёлую улыбку.",
      "Обведи контур и оттени голубым."
    ]
  },
  "letnee": {
    "nazvanie": "Летнее облачко",
    "shagi": [
      "Наметь нижний край облака.",
      "Сделай три округлые вершины.",
      "Дорисуй глазки и широкую улыбку.",
      "Добавь лёгкий голубой оттенок."
    ]
  }
};
const koren = document.getElementById('risunokoblaka');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokoblaka-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokoblaka-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokoblaka-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokoblaka-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokoblaka-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokoblaka');
}
