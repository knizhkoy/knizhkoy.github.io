import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "kit": {
    "nazvanie": "Добрый кит",
    "opis": "Распечатай на А4 и раскрась кита с фонтанчиком, водоросли и пузырьки."
  },
  "delfin": {
    "nazvanie": "Весёлый дельфин",
    "opis": "Распечатай на А4 и раскрась дельфина в море."
  },
  "cherepaha": {
    "nazvanie": "Морская черепаха",
    "opis": "Распечатай на А4 и раскрась черепаху с узорным панцирем."
  },
  "osminog": {
    "nazvanie": "Улыбчивый осьминог",
    "opis": "Распечатай на А4 и раскрась осьминога и подводный мир."
  }
};
const koren = document.getElementById('raskraskimorskie');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskraskimorskie-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskraskimorskie-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskraskimorskie-stage">' +
      `<img src="raskraski-morskie-zhivotnye-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskraskimorskie-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-morskie-zhivotnye/raskraski-morskie-zhivotnye-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskraskimorskie');
}
