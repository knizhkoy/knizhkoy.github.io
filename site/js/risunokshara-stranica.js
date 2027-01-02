import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Классический шар",
    "shagi": [
      "Нарисуй широкий купол шара.",
      "Добавь канаты и плетёную корзину.",
      "Проведи вертикальные полосы купола.",
      "Раскрась купол ярко, корзину коричневым."
    ]
  },
  "polosatyj": {
    "nazvanie": "Полосатый шар",
    "shagi": [
      "Очерти плавную каплю купола.",
      "Пририсуй внизу небольшую корзинку.",
      "Раздели шар на красивые сектора.",
      "Чередуй яркие цвета на полосах."
    ]
  },
  "nebo": {
    "nazvanie": "Шар в небе",
    "shagi": [
      "Сделай округлый верх шара.",
      "Соедини купол с корзиной стропами.",
      "Наметь дуги вдоль поверхности шара.",
      "Раскрась купол красным и жёлтым."
    ]
  },
  "puteshestvie": {
    "nazvanie": "Шар путешественника",
    "shagi": [
      "Нарисуй основу воздушного шара.",
      "Подвесь корзину на тонких линиях.",
      "Дорисуй узорные полосы сверху вниз.",
      "Подбери любимые светлые оттенки."
    ]
  }
};
const koren = document.getElementById('risunokshara');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokshara-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokshara-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokshara-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokshara-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokshara-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokshara');
}
