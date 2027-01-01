import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "sboku": {
    "nazvanie": "Ёжик сбоку",
    "shagi": [
      "Нарисуй овальное туловище и острый носик справа.",
      "Добавь ряд колючек вдоль спинки.",
      "Нарисуй круглый нос, глаз, ушко и лапки.",
      "Обведи линии и раскрась ёжика."
    ]
  },
  "yabloko": {
    "nazvanie": "Ёжик с яблоком",
    "shagi": [
      "Нарисуй овальное туловище и вытянутую мордочку.",
      "Добавь острые иголки по спине.",
      "Нарисуй носик, глаз, ушко и две лапки.",
      "Нарисуй красное яблоко на иголках и раскрась."
    ]
  },
  "gribok": {
    "nazvanie": "Ёжик с грибочком",
    "shagi": [
      "Нарисуй овальное туловище и носик справа.",
      "Добавь иголки вдоль всей спины.",
      "Нарисуй глаз, носик, ушко и лапки.",
      "Добавь грибочек на спинке и раскрась."
    ]
  },
  "malysh": {
    "nazvanie": "Маленький ёжик",
    "shagi": [
      "Нарисуй овальное туловище и короткую мордочку.",
      "Добавь мягкие небольшие колючки.",
      "Нарисуй круглый носик, глаз, ушко и лапки.",
      "Обведи контур и аккуратно раскрась."
    ]
  }
};
const koren = document.getElementById('ezhik');
if (koren) {
  let id = 'sboku';
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="ezhik-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="ezhik-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="ezhik-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="ezhik-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="ezhik-tip"><strong>${tek.nazvanie}, шаг ${n} из 4:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('ezhik');
}
