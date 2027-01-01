import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "sneg": {
    "nazvanie": "Зимний снеговик",
    "opis": "Распечатай на А4 и раскрась снеговика со снежинками."
  },
  "elka": {
    "nazvanie": "Нарядная ёлочка",
    "opis": "Распечатай на А4 и раскрась зимнюю ёлку с шарами."
  },
  "dom": {
    "nazvanie": "Зимний домик",
    "opis": "Распечатай на А4 и раскрась домик с дымком из трубы."
  },
  "katok": {
    "nazvanie": "Каток и коньки",
    "opis": "Распечатай на А4 и раскрась конёк на ледяном катке."
  }
};
const koren = document.getElementById('raskrzimscen');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskrzimscen-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskrzimscen-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskrzimscen-stage">' +
      `<img src="raskraski-zimnie-scenki-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskrzimscen-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-zimnie-scenki/raskraski-zimnie-scenki-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskrzimscen');
}
