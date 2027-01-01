import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "sidit": {
    "nazvanie": "Сидячий зайчик",
    "shagi": [
      "Нарисуй два мягких овала: большой для туловища и чуть меньше для головы.",
      "Добавь сверху два длинных плавных ушка с закруглёнными кончиками.",
      "Дорисуй передние лапки, широкие ступни, пушистый хвостик и мордочку с усами.",
      "Обведи контур, добавь розовый цвет внутри ушек и лёгкий румянец на щёчках."
    ]
  },
  "morkovka": {
    "nazvanie": "Зайка с морковкой",
    "shagi": [
      "Нарисуй овал туловища и круглую голову немного выше.",
      "Одно ушко сделай стоячим, а второе игриво согни в сторону.",
      "Нарисуй в лапах большую морковку с листьями, ступни и улыбку.",
      "Раскрась морковку оранжевым, листья зелёным, ушки розовым."
    ]
  },
  "profil": {
    "nazvanie": "Заяц в профиль",
    "shagi": [
      "Наметь наклонный овал тела и вытянутый овал головы справа.",
      "Отведи назад два длинных плавных ушка, одно чуть выше другого.",
      "Дорисуй круглый хвостик, сильную заднюю лапу, переднюю лапку, глаз и усики.",
      "Добавь розовый внутренний контур уха и мягкую тень на траве."
    ]
  },
  "malysh": {
    "nazvanie": "Зайчик-малыш",
    "shagi": [
      "Нарисуй крупную округлую голову и чуть меньшее пухлое туловище.",
      "Добавь аккуратные невысокие ушки с плавными линиями.",
      "Дорисуй маленькие лапки, круглый хвостик, большие блестящие глаза и улыбку.",
      "Обведи мягкий контур, добавь розовые щёчки и нежную окраску ушек."
    ]
  }
};
const koren = document.getElementById('risunokzayca');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokzayca-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokzayca-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokzayca-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokzayca-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokzayca-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokzayca');
}
