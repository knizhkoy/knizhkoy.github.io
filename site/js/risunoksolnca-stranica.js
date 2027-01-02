import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "ulybka": {
    "nazvanie": "Улыбающееся солнце",
    "shagi": [
      "Нарисуй ровный круг в центре листа.",
      "Добавь лучи равномерно по кругу.",
      "Нарисуй добрые глазки и улыбку.",
      "Раскрась солнце жёлтым, лучи оранжевым."
    ]
  },
  "oblaka": {
    "nazvanie": "Солнце и облака",
    "shagi": [
      "Нарисуй круглый диск солнца.",
      "Добавь прямые лучи вокруг.",
      "Дорисуй облака и весёлую улыбку.",
      "Раскрась солнце жёлтым, облака голубым."
    ]
  },
  "volny": {
    "nazvanie": "Волнистые лучи",
    "shagi": [
      "Нарисуй ровный круг для солнышка.",
      "Добавь плавные волнистые лучи.",
      "Дорисуй глазки и широкую улыбку.",
      "Раскрась круг жёлтым, добавь румянец."
    ]
  },
  "zakat": {
    "nazvanie": "Закат над морем",
    "shagi": [
      "Нарисуй диск солнца чуть ниже центра.",
      "Добавь верхние лучи солнца.",
      "Проведи линию воды и лёгкие волны.",
      "Раскрась солнце золотистым, воду синим."
    ]
  }
};
const koren = document.getElementById('risunoksolnca');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoksolnca-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoksolnca-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoksolnca-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoksolnca-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoksolnca-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoksolnca');
}
