import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prazdnik": {
    "nazvanie": "Праздничный торт",
    "shagi": [
      "Нарисуй тарелку и нижний ярус.",
      "Добавь верхний ярус и волну крема.",
      "Поставь сверху три свечки с огоньком.",
      "Раскрась нежными сладкими оттенками."
    ]
  },
  "dvuhyarus": {
    "nazvanie": "Двухъярусный торт",
    "shagi": [
      "Очерти основание на блюде.",
      "Надстрой второй ярус и глазурь.",
      "Укрась верхушку тремя свечами.",
      "Раскрась жёлтым, розовым и голубым."
    ]
  },
  "svechi": {
    "nazvanie": "Торт со свечами",
    "shagi": [
      "Нарисуй большой нижний корж.",
      "Дорисуй верхний корж и полосу крема.",
      "Нарисуй свечи и маленькие язычки пламени.",
      "Раскрась фломастерами или карандашами."
    ]
  },
  "sladkij": {
    "nazvanie": "Сладкий тортик",
    "shagi": [
      "Проведи подставку и нижний слой.",
      "Добавь второй слой и узор глазури.",
      "Расставь свечки по верху торта.",
      "Подбери яркий цвет для каждого яруса."
    ]
  }
};
const koren = document.getElementById('risunoktorta');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoktorta-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoktorta-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoktorta-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoktorta-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoktorta-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoktorta');
}
