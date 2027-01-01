import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "kotenok": {
    "nazvanie": "Пушистый котёнок",
    "opis": "Распечатай на А4 и раскрась котёнка с длинным хвостиком."
  },
  "shchenok": {
    "nazvanie": "Добрый щенок",
    "opis": "Распечатай на А4 и раскрась щенка с висячими ушками."
  },
  "homyak": {
    "nazvanie": "Весёлый хомячок",
    "opis": "Распечатай на А4 и раскрась круглого хомячка."
  },
  "krolik": {
    "nazvanie": "Домашний кролик",
    "opis": "Распечатай на А4 и раскрась кролика с длинными ушами."
  }
};
const koren = document.getElementById('raskrdomzhiv');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskrdomzhiv-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskrdomzhiv-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskrdomzhiv-stage">' +
      `<img src="raskraski-domashnie-zhivotnye-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskrdomzhiv-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-domashnie-zhivotnye/raskraski-domashnie-zhivotnye-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskrdomzhiv');
}
