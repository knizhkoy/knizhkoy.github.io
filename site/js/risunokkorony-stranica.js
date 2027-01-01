import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "zolotaya": {
    "nazvanie": "Золотая корона",
    "shagi": [
      "Нарисуй контур с тремя зубцами.",
      "Добавь нижний ровный ободок.",
      "Укрась верхушки и обод камнями.",
      "Раскрась корону золотисто-жёлтым."
    ]
  },
  "skazochnaya": {
    "nazvanie": "Сказочная корона",
    "shagi": [
      "Проведи острые вершины короны.",
      "Отдели полосу основания внизу.",
      "Дорисуй три круглых самоцвета.",
      "Сделай камни красным, синим и зелёным."
    ]
  },
  "princes": {
    "nazvanie": "Корона с камнями",
    "shagi": [
      "Наметь симметричный верх короны.",
      "Нарисуй аккуратный ободок снизу.",
      "Добавь маленькие шарики на кончики.",
      "Раскрась жёлтым и яркими оттенками."
    ]
  },
  "prostaya": {
    "nazvanie": "Простая корона",
    "shagi": [
      "Сделай широкий силуэт из трёх пиков.",
      "Подчеркни линию нижнего края.",
      "Расставь узоры из круглых бусин.",
      "Обведи контур и раскрась ярко."
    ]
  }
};
const koren = document.getElementById('risunokkorony');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokkorony-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokkorony-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokkorony-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokkorony-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokkorony-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokkorony');
}
