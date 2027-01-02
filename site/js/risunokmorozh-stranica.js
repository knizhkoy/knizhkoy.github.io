import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "rozhok": {
    "nazvanie": "Мороженое в рожке",
    "shagi": [
      "Нарисуй треугольный вафельный рожок.",
      "Добавь два круглых шарика сверху.",
      "Нарисуй сеточку и вишенку на макушке.",
      "Раскрась рожок оранжевым, шарики ярко."
    ]
  },
  "dva": {
    "nazvanie": "Два шарика",
    "shagi": [
      "Очерти острый конус рожка.",
      "Размести сверху два вкусных шарика.",
      "Разлинуй вафлю перекрёстными линиями.",
      "Подбери розовый и жёлтый оттенки."
    ]
  },
  "letnee": {
    "nazvanie": "Летний рожок",
    "shagi": [
      "Сделай ровный треугольник внизу.",
      "Добавь пышные шарики пломбира.",
      "Укрась верхушку маленькой ягодкой.",
      "Раскрась нежными летними цветами."
    ]
  },
  "sladkoe": {
    "nazvanie": "Сладкое мороженое",
    "shagi": [
      "Наметь нижний вафельный конус.",
      "Дорисуй два аккуратных шарика.",
      "Проведи тонкие линии вафельного узора.",
      "Раскрась фломастерами или мелками."
    ]
  }
};
const koren = document.getElementById('risunokmorozh');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokmorozh-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokmorozh-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokmorozh-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokmorozh-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokmorozh-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokmorozh');
}
