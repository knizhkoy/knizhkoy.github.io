import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "vetka": {
    "nazvanie": "Снегиря на ветке",
    "shagi": [
      "Нарисуй овальное туловище плавной линией.",
      "Добавь скруглённое крыло и длинный хвост слева.",
      "Дорисуй шапочку, клюв, глаз, лапки и ветку.",
      "Добавь ягоды рябины и раскрась грудку алым."
    ]
  },
  "profil": {
    "nazvanie": "Снегиря сбоку",
    "shagi": [
      "Нарисуй круглое пышное туловище снегиря.",
      "Добавь крыло на боку и ровный хвост.",
      "Проведи линию шапочки, добавь клюв, глаз и лапки.",
      "Обведи контур и раскрась красную грудку."
    ]
  },
  "polet": {
    "nazvanie": "Летящего снегиря",
    "shagi": [
      "Нарисуй вытянутое туловище в полёте.",
      "Добавь поднятое крыло сверху и хвост слева.",
      "Нарисуй шапочку на голове, клюв и глаз.",
      "Добавь лёгкие снежинки и раскрась птичку."
    ]
  },
  "malysh": {
    "nazvanie": "Маленького снегиря",
    "shagi": [
      "Нарисуй пухлое круглое туловище птенца.",
      "Добавь небольшое крыло и короткий хвост.",
      "Дорисуй шапочку, аккуратный клюв, глаз и лапки.",
      "Добавь розовый румянец и раскрась."
    ]
  }
};
const koren = document.getElementById('snegir');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="snegir-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="snegir-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="snegir-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="snegir-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="snegir-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('snegir');
}
