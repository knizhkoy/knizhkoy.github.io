import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "planety": {
    "nazvanie": "Парад планет",
    "opis": "Распечатай на А4 и раскрась солнце, планеты и орбиты."
  },
  "kosmonavt": {
    "nazvanie": "Космонавт на Луне",
    "opis": "Распечатай на А4 и раскрась космонавта, флаг и Землю в небе."
  },
  "raketa": {
    "nazvanie": "Старт ракеты",
    "opis": "Распечатай на А4 и раскрась ракету, дым и далёкие звёзды."
  },
  "teleskop": {
    "nazvanie": "Небо в телескоп",
    "opis": "Распечатай на А4 и раскрась телескоп, полумесяц и планету."
  }
};
const koren = document.getElementById('rkosmos');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="rkosmos-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="rkosmos-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="rkosmos-stage">' +
      `<img src="raskraski-pro-kosmos-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="rkosmos-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-pro-kosmos/raskraski-pro-kosmos-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('rkosmos');
}
