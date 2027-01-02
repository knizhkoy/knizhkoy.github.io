import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "klassik": {
    "nazvanie": "Весёлая лягушка",
    "shagi": [
      "Нарисуй голову и выступы для глаз.",
      "Добавь тело, животик и лапки.",
      "Дорисуй глазки, улыбку и румянец.",
      "Раскрась зелёным, животик светлым."
    ]
  },
  "prud": {
    "nazvanie": "Лягушка у пруда",
    "shagi": [
      "Очерти широкую голову с глазками.",
      "Нарисуй круглое тело и задние лапы.",
      "Проведи добрую широкую улыбку.",
      "Закрась яркими летними оттенками."
    ]
  },
  "malysh": {
    "nazvanie": "Маленький лягушонок",
    "shagi": [
      "Наметь голову и два кружка сверху.",
      "Дорисуй тело со светлым брюшком.",
      "Добавь зрачки и розовые щёчки.",
      "Раскрась фломастерами или мелками."
    ]
  },
  "veselaya": {
    "nazvanie": "Улыбчивая квакушка",
    "shagi": [
      "Сделай плавную форму головы.",
      "Пририсуй сидячие лапки по бокам.",
      "Нарисуй выразительные глазки.",
      "Раскрась разными оттенками зелёного."
    ]
  }
};
const koren = document.getElementById('risunoklyag');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoklyag-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoklyag-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoklyag-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoklyag-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoklyag-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoklyag');
}
