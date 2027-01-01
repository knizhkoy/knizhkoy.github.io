import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "parusnik": {
    "nazvanie": "Парусник",
    "shagi": [
      "Нарисуй корпус корабля трапецией.",
      "Добавь мачту и два паруса.",
      "Дорисуй флажок, иллюминаторы и волны.",
      "Раскрась борт коричневым, волны синим."
    ]
  },
  "bumazhnyy": {
    "nazvanie": "Бумажный кораблик",
    "shagi": [
      "Нарисуй основание кораблика.",
      "Добавь мачту и треугольные паруса.",
      "Дорисуй кружки и лёгкие волны.",
      "Раскрась паруса голубым и жёлтым."
    ]
  },
  "kater": {
    "nazvanie": "Весёлый кораблик",
    "shagi": [
      "Нарисуй устойчивый корпус.",
      "Добавь высокие паруса.",
      "Дорисуй флажок и круглые окошки.",
      "Раскрась ярко, как в мультфильме."
    ]
  },
  "lodka": {
    "nazvanie": "Лодочка на волнах",
    "shagi": [
      "Нарисуй корпус лодочки.",
      "Добавь мачту с парусами.",
      "Проведи плавные линии волн.",
      "Раскрась море синими оттенками."
    ]
  }
};
const koren = document.getElementById('risunokkorablika');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokkorablika-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokkorablika-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokkorablika-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokkorablika-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokkorablika-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokkorablika');
}
