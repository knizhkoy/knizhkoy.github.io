import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "buket": {
    "nazvanie": "Букет тюльпанов на окне",
    "opis": "Распечатай на А4 и раскрась весенний букет и пейзаж за окном."
  },
  "babochka": {
    "nazvanie": "Весенний луг с бабочкой",
    "opis": "Распечатай на А4 и раскрась бабочку, ромашки и тёплый луг."
  },
  "korablik": {
    "nazvanie": "Бумажный кораблик в ручье",
    "opis": "Распечатай на А4 и раскрась кораблик, ручей и ветку вербы."
  },
  "skvorechnik": {
    "nazvanie": "Скворечник на цветущей ветке",
    "opis": "Распечатай на А4 и раскрась домик для птиц и весенний сад."
  }
};
const koren = document.getElementById('vesna');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="vesna-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="vesna-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="vesna-stage">' +
      `<img src="raskraski-vesna-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="vesna-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-vesna/raskraski-vesna-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('vesna');
}
