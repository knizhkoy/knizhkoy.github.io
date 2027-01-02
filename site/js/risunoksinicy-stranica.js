import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "vetka": {
    "nazvanie": "Синица на ветке",
    "shagi": [
      "Нарисуй наклонный овал туловища и круглую голову сверху справа.",
      "Добавь аккуратное сложенное крылышко и длинный прямой хвостик.",
      "Дорисуй острый клюв, глаз с бликом, лапки и ветку под птичкой.",
      "Раскрась грудку жёлтым, шапочку сине-чёрным, оставив белую щёчку."
    ]
  },
  "profil": {
    "nazvanie": "Синица в профиль",
    "shagi": [
      "Наметь овальное тело под небольшим наклоном и круглую голову.",
      "Проведи плавные линии крыла и вытянутого хвоста.",
      "Добавь клювик, круглый глаз и тонкие лапки.",
      "Выдели тёмную шапочку, белую щёчку, жёлтую грудку и голубое крыло."
    ]
  },
  "polet": {
    "nazvanie": "Синица в полёте",
    "shagi": [
      "Нарисуй вытянутое туловище и небольшую круглую голову впереди.",
      "Добавь раскрытое верхнее и нижнее крылья, а сзади – узкий хвостик.",
      "Дорисуй клюв, глаз и светлое пятнышко на щёчке.",
      "Раскрась тело жёлтым, голову синим, а крылья серо-голубым."
    ]
  },
  "malysh": {
    "nazvanie": "Маленькая синичка",
    "shagi": [
      "Нарисуй пухлое овальное туловище и аккуратную голову.",
      "Дорисуй крылышко и короткий хвостик.",
      "Добавь клюв, глаз, лапки и веточку с парой красных ягод.",
      "Раскрась грудку жёлтым, шапочку синим, а ягоды сделай алыми."
    ]
  }
};
const koren = document.getElementById('risunoksinicy');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoksinicy-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoksinicy-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoksinicy-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoksinicy-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoksinicy-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoksinicy');
}
