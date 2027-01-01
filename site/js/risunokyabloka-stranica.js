import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "krasnoe": {
    "nazvanie": "Красное яблоко",
    "shagi": [
      "Нарисуй плавный контур яблока.",
      "Добавь хвостик и зелёный листок.",
      "Дорисуй блик и прожилку листа.",
      "Раскрась яблоко сочным красным."
    ]
  },
  "zelenoe": {
    "nazvanie": "Зелёное яблоко",
    "shagi": [
      "Наметь округлую форму плода.",
      "Пририсуй веточку и листочек.",
      "Добавь светлый блик слева.",
      "Раскрась светло-зелёным цветом."
    ]
  },
  "spele": {
    "nazvanie": "Спелое яблочко",
    "shagi": [
      "Очерти мягкие бока яблока.",
      "Добавь сверху черенок и лист.",
      "Отметь блик для объёма.",
      "Раскрась красным, лист зелёным."
    ]
  },
  "sad": {
    "nazvanie": "Садовое яблоко",
    "shagi": [
      "Нарисуй крупную форму яблока.",
      "Дорисуй веточку с листиком.",
      "Наметь прожилку и блик.",
      "Раскрась яркими карандашами."
    ]
  }
};
const koren = document.getElementById('risunokyabloka');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokyabloka-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokyabloka-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokyabloka-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokyabloka-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokyabloka-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokyabloka');
}
