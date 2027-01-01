import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "cvetok": {
    "nazvanie": "Закладка Весенний цветок",
    "opis": "Распечатай на плотной бумаге, раскрась узор и вырежи закладку."
  },
  "kosmos": {
    "nazvanie": "Закладка Космос",
    "opis": "Распечатай на картоне, раскрась ракету и звёзды во всю длину."
  },
  "kotenok": {
    "nazvanie": "Закладка Котёнок и клубок",
    "opis": "Распечатай на плотной бумаге, раскрась котёнка, нить и клубок."
  },
  "sova": {
    "nazvanie": "Закладка Сова на ветке",
    "opis": "Распечатай на картоне, раскрась сову, дубовую ветку и жёлудь."
  }
};
const koren = document.getElementById('zakladk');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="zakladk-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="zakladk-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="zakladk-stage">' +
      `<img src="zakladki-dlya-knig-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="zakladk-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/zakladki-dlya-knig/zakladki-dlya-knig-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('zakladk');
}
