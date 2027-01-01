import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "yabloko": {
    "nazvanie": "Спелое яблоко",
    "opis": "Распечатай на А4 и раскрась крупное яблоко с листочком."
  },
  "grusha": {
    "nazvanie": "Сочная груша",
    "opis": "Распечатай на А4 и раскрась большую грушу с листиком."
  },
  "klubnika": {
    "nazvanie": "Сладкая клубника",
    "opis": "Распечатай на А4 и раскрась ягоду с зёрнышками."
  },
  "vaza": {
    "nazvanie": "Ваза с фруктами",
    "opis": "Распечатай на А4 и раскрась вазу со спелыми фруктами."
  }
};
const koren = document.getElementById('raskraskifrukti');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskraskifrukti-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskraskifrukti-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskraskifrukti-stage">' +
      `<img src="raskraski-frukti-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskraskifrukti-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-frukti/raskraski-frukti-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskraskifrukti');
}
