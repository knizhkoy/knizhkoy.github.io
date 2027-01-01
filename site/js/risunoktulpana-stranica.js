import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prostoy": {
    "nazvanie": "Простой тюльпан",
    "shagi": [
      "Нарисуй плавный бутон из трёх лепестков: центрального и двух боковых.",
      "Проведи от основания бутона слегка изогнутый крепкий стебель вниз.",
      "Добавь с обеих сторон два длинных вытянутых листа с острыми кончиками.",
      "Раскрась бутон алым цветом, а стебель и листья – сочной зеленью."
    ]
  },
  "buket": {
    "nazvanie": "Букет тюльпанов",
    "shagi": [
      "Нарисуй три бутона тюльпанов на разной высоте: в центре и по бокам.",
      "Проведи три плавных стебля, сходящихся внизу в одну точку.",
      "Добавь два широких листа по краям и перевяжи стебли нарядной лентой.",
      "Сделай бутоны красным, жёлтым и сиреневым, а ленточку – алой."
    ]
  },
  "vaza": {
    "nazvanie": "Тюльпан в вазе",
    "shagi": [
      "Нарисуй красивый закрытый бутон тюльпана в верхней части листа.",
      "Проведи стебель вниз и очерти округлую вазу с широким основанием.",
      "Добавь два плавных листа, расходящихся от стебля над горлышком вазы.",
      "Раскрась цветок розово-алым, листья зелёным, а вазу оттени голубым."
    ]
  },
  "raskrytyy": {
    "nazvanie": "Оранжевый тюльпан",
    "shagi": [
      "Нарисуй большой округлый бутон из трёх плавно изогнутых лепестков.",
      "Проведи длинный гибкий стебель вниз к краю листа.",
      "Добавь пару широких листьев, обнимающих стебель с двух сторон.",
      "Раскрась бутон солнечно-оранжевым, а листья сделай с прожилками."
    ]
  }
};
const koren = document.getElementById('risunoktulpana');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoktulpana-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoktulpana-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoktulpana-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoktulpana-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoktulpana-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoktulpana');
}
