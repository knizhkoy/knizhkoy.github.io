import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "mashina": {
    "nazvanie": "Легковая машина",
    "opis": "Распечатай на А4 и раскрась машинку на дороге."
  },
  "poezd": {
    "nazvanie": "Весёлый паровоз",
    "opis": "Распечатай на А4 и раскрась паровозик на рельсах."
  },
  "korabl": {
    "nazvanie": "Парусный кораблик",
    "opis": "Распечатай на А4 и раскрась кораблик на волнах."
  },
  "samolet": {
    "nazvanie": "Самолёт в облаках",
    "opis": "Распечатай на А4 и раскрась самолётик в небе."
  }
};
const koren = document.getElementById('raskrtransport');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskrtransport-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskrtransport-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskrtransport-stage">' +
      `<img src="raskraski-transport-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskrtransport-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-transport/raskraski-transport-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskrtransport');
}
