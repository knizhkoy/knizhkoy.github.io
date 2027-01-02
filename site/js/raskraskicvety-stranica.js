import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "rozy": {
    "nazvanie": "Букет роз",
    "opis": "Распечатай на А4 и раскрась пять пышных роз с ленточкой и листьями."
  },
  "romashki": {
    "nazvanie": "Поле ромашек",
    "opis": "Распечатай на А4 и раскрась ромашки, холмы, облака и солнце."
  },
  "vesenniy-lug": {
    "nazvanie": "Весенний луг",
    "opis": "Распечатай на А4 и раскрась тюльпаны, ромашки и птиц в небе."
  },
  "vaza-tyulpany": {
    "nazvanie": "Ваза с тюльпанами",
    "opis": "Распечатай на А4 и раскрась букет тюльпанов в узорной вазе на столе."
  }
};
const koren = document.getElementById('raskraskicvety');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskraskicvety-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskraskicvety-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskraskicvety-stage">' +
      `<img src="raskraski-cvety-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskraskicvety-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-cvety/raskraski-cvety-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskraskicvety');
}
