import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "lug": {
    "nazvanie": "Бабочка над лугом",
    "opis": "Распечатай на А4 и раскрась бабочку, ромашки и солнце."
  },
  "cvetok": {
    "nazvanie": "Бабочка на цветке",
    "opis": "Распечатай на А4 и раскрась бабочку, сидящую на ромашке."
  },
  "dve": {
    "nazvanie": "Две бабочки",
    "opis": "Распечатай на А4 и раскрась пару бабочек среди облаков."
  },
  "uzor": {
    "nazvanie": "Узорная бабочка",
    "opis": "Распечатай на А4 и раскрась большую бабочку с узорами."
  }
};
const koren = document.getElementById('raskrbabochki');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskrbabochki-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskrbabochki-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskrbabochki-stage">' +
      `<img src="raskraski-babochki-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskrbabochki-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-babochki/raskraski-babochki-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskrbabochki');
}
