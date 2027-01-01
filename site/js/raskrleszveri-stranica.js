import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "zayac": {
    "nazvanie": "Зайчик на поляне",
    "opis": "Распечатай на А4 и раскрась зайца с длинными ушками."
  },
  "lisa": {
    "nazvanie": "Хитрая лисичка",
    "opis": "Распечатай на А4 и раскрась лису с пушистым хвостом."
  },
  "medved": {
    "nazvanie": "Добрый медведь",
    "opis": "Распечатай на А4 и раскрась мишку на солнечной полянке."
  },
  "ezhik": {
    "nazvanie": "Лесной ёжик",
    "opis": "Распечатай на А4 и раскрась колючего ёжика на прогулке."
  }
};
const koren = document.getElementById('raskrleszveri');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="raskrleszveri-panel">' +
      '<p><strong>Выбери лист для просмотра:</strong></p>' +
      '<div class="raskrleszveri-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raskrleszveri-stage">' +
      `<img src="raskraski-lesnye-zveri-${id}.webp" width="480" height="679" alt="${tek.nazvanie}">` +
      `<div class="raskrleszveri-tip"><p><strong>${tek.nazvanie}</strong></p><p>${tek.opis}</p><p><a class="btn primary" href="../../pdf/raskraski-lesnye-zveri/raskraski-lesnye-zveri-${id}.pdf" download>Скачать PDF А4</a></p></div>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; risovat(); }
  });
  risovat();
  gotovo('raskrleszveri');
}
