import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "snegir": {
    "nazvanie": "Снегирь на ветке",
    "opis": "Распечатай на А4 и раскрась снегиря с красными ягодами."
  },
  "sinica": {
    "nazvanie": "Синичка на веточке",
    "opis": "Распечатай на А4 и раскрась синицу под солнышком."
  },
  "sova": {
    "nazvanie": "Мудрая сова",
    "opis": "Распечатай на А4 и раскрась совушку с ушками на ветке."
  },
  "lebed": {
    "nazvanie": "Белый лебедь",
    "opis": "Распечатай на А4 и раскрась лебедя на спокойной воде."
  }
};
const koren = document.getElementById('raskraskipticy');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskraskipticy-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskraskipticy-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskraskipticy-stage">' +
      `<img src="raskraski-pticy-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskraskipticy-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-pticy/raskraski-pticy-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskraskipticy');
}
