import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "pyat": {
    "nazvanie": "Пятиконечная звезда",
    "shagi": [
      "Нарисуй правую половину звезды.",
      "Замкни левую сторону контура.",
      "Добавь аккуратную звезду внутри.",
      "Раскрась ярко-жёлтым цветом."
    ]
  },
  "ulybka": {
    "nazvanie": "Звёздочка с улыбкой",
    "shagi": [
      "Нарисуй три правых луча.",
      "Замкни два левых луча.",
      "Дорисуй глазки и добрую улыбку.",
      "Раскрась звезду золотистым."
    ]
  },
  "dvojnaya": {
    "nazvanie": "Двойная звезда",
    "shagi": [
      "Наметь правую часть звезды.",
      "Заверши полный внешний контур.",
      "Повтори контур внутри поменьше.",
      "Раскрась жёлтым и оранжевым."
    ]
  },
  "yarkaya": {
    "nazvanie": "Сияющая звезда",
    "shagi": [
      "Сделай половину звёздочки.",
      "Дорисуй вторую половину.",
      "Добавь внутреннюю линию лучей.",
      "Закрась тёплым солнечным цветом."
    ]
  }
};
const koren = document.getElementById('risunokzvezdy');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokzvezdy-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokzvezdy-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokzvezdy-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokzvezdy-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokzvezdy-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokzvezdy');
}
