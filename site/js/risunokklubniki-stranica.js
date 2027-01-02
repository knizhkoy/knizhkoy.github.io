import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prostaya": {
    "nazvanie": "Спелая клубника",
    "shagi": [
      "Нарисуй округлую форму сердечком.",
      "Добавь хвостик и зелёные листья.",
      "Расставь по ягоде зёрнышки.",
      "Раскрась красным, зёрнышки жёлтым."
    ]
  },
  "letnyaya": {
    "nazvanie": "Летняя ягода",
    "shagi": [
      "Наметь мягкий силуэт ягоды.",
      "Дорисуй волнистую чашечку листа.",
      "Добавь аккуратные семечки.",
      "Раскрась яркими летними цветами."
    ]
  },
  "sadovaya": {
    "nazvanie": "Садовая клубника",
    "shagi": [
      "Нарисуй крупную форму клубники.",
      "Сделай зелёный хвостик сверху.",
      "Расположи зёрнышки рядами.",
      "Закрась алым и сочно-зелёным."
    ]
  },
  "yagodka": {
    "nazvanie": "Сладкая ягодка",
    "shagi": [
      "Очерти форму спелой клубники.",
      "Пририсуй резные листочки.",
      "Нарисуй мелкие капли-семечки.",
      "Раскрась фломастерами или гуашью."
    ]
  }
};
const koren = document.getElementById('risunokklubniki');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokklubniki-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokklubniki-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokklubniki-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokklubniki-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokklubniki-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokklubniki');
}
