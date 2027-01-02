import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "oreh": {
    "nazvanie": "Белку с орехом",
    "shagi": [
      "Нарисуй овальное туловище и круглую голову сверху.",
      "Добавь большой пушистый хвост и два острых ушка.",
      "Дорисуй животик, лапку, глаз, носик и жёлудь.",
      "Раскрась шубку рыжим, а животик светло-кремовым."
    ]
  },
  "profil": {
    "nazvanie": "Белку сбоку",
    "shagi": [
      "Нарисуй туловище и чуть наклонённую голову.",
      "Добавь изогнутый пушистый хвост и треугольные ушки.",
      "Нарисуй светлый животик, переднюю лапку, глаз и нос.",
      "Обведи контур и добавь светлую полосу на хвосте."
    ]
  },
  "vetka": {
    "nazvanie": "Белку на ветке",
    "shagi": [
      "Нарисуй тело и голову сидящей белочки.",
      "Добавь пышный хвост, ушки и плавные переходы.",
      "Дорисуй животик, лапку, мордочку и ветку снизу.",
      "Раскрась белку оранжевым, а ветку коричневым."
    ]
  },
  "malysh": {
    "nazvanie": "Бельчонка",
    "shagi": [
      "Нарисуй аккуратное тело и крупную круглую голову.",
      "Добавь большой пушистый хвост и острые ушки.",
      "Дорисуй животик, лапку, круглый глаз и носик.",
      "Добавь розовый румянец на щёчку и раскрась."
    ]
  }
};
const koren = document.getElementById('belka');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="belka-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="belka-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="belka-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="belka-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="belka-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('belka');
}
