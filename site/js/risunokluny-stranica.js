import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "polumesyac": {
    "nazvanie": "Полумесяц со звёздами",
    "shagi": [
      "Нарисуй ровный большой круг.",
      "Внутри справа проведи второй круг.",
      "Добавь три маленькие звёздочки.",
      "Раскрась полумесяц и звёзды жёлтым."
    ]
  },
  "mesyac": {
    "nazvanie": "Золотой месяц",
    "shagi": [
      "Наметь ровную окружность луны.",
      "Выдели дугу внутреннего края.",
      "Дорисуй сияющие звёзды рядом.",
      "Закрась месяц тёплым золотым."
    ]
  },
  "noch": {
    "nazvanie": "Ночная луна",
    "shagi": [
      "Нарисуй круг для основы луны.",
      "Нарисуй плавный вырез полумесяца.",
      "Добавь три звёздочки в небе.",
      "Раскрась жёлтым и сотри лишнюю дугу."
    ]
  },
  "skazka": {
    "nazvanie": "Сказочный месяц",
    "shagi": [
      "Сделай аккуратный большой круг.",
      "Отчерти внутреннюю дугу справа.",
      "Дорисуй три весёлые звёздочки.",
      "Раскрась месяц ярким лимонным."
    ]
  }
};
const koren = document.getElementById('risunokluny');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokluny-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokluny-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokluny-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokluny-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokluny-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokluny');
}
