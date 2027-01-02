import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "stoyat": {
    "nazvanie": "Пингвина стоя",
    "shagi": [
      "Нарисуй большое овальное тело, чуть шире снизу.",
      "Добавь белый животик сердечком сверху и два крыла.",
      "Дорисуй клюв, глаза и две круглые лапки снизу.",
      "Обведи контур и раскрась спинку чёрным, клюв оранжевым."
    ]
  },
  "sharf": {
    "nazvanie": "Пингвина в шарфе",
    "shagi": [
      "Нарисуй плавное овальное тело пингвина.",
      "Добавь животик и два опущенных крыла по бокам.",
      "Дорисуй шарф на шее, клюв, глаза и лапки.",
      "Укрась шарф светлой полоской и раскрась."
    ]
  },
  "pingvinenok": {
    "nazvanie": "Пингвинёнка",
    "shagi": [
      "Нарисуй компактное округлое тело малыша.",
      "Добавь большой животик и два маленьких крыла.",
      "Дорисуй клюв, блестящие глаза и лапки.",
      "Добавь нежный румянец на щёчки и раскрась."
    ]
  },
  "katok": {
    "nazvanie": "Пингвина на льдине",
    "shagi": [
      "Нарисуй устойчивое овальное тело пингвина.",
      "Добавь животик и крылья по сторонам.",
      "Дорисуй клюв, глаза, лапки и овальную льдину.",
      "Раскрась льдину голубым, а лапки оранжевым."
    ]
  }
};
const koren = document.getElementById('pingvin');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="pingvin-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="pingvin-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="pingvin-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="pingvin-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="pingvin-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('pingvin');
}
