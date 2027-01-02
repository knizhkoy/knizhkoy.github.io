import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "vedro": {
    "nazvanie": "Снеговик с ведром",
    "shagi": [
      "Нарисуй три снежных кома друг на друге: большой, средний и маленький.",
      "Добавь на голову ведёрко, а вокруг шеи – уютный шарф с хвостиком.",
      "Дорисуй руки-веточки, нос-морковку, глаза, улыбку из угольков и пуговицы.",
      "Раскрась ведро синим, шарф красным, морковку оранжевым и добавь снежинки."
    ]
  },
  "shapka": {
    "nazvanie": "Снеговик в шапке",
    "shagi": [
      "Нарисуй три ровных снежных шара один над другим.",
      "Добавь сверху шапку с отворотом и помпоном, а на шею – зелёный шарф.",
      "Нарисуй ветки-руки, морковку, глаза, улыбку и три тёмные пуговицы.",
      "Раскрась шапку красным, шарф зелёным и добавь голубую тень под снегом."
    ]
  },
  "metla": {
    "nazvanie": "Снеговик с метлой",
    "shagi": [
      "Наметь три снежных кома, слегка приплюснутых сверху и снизу.",
      "Нарисуй ведёрко на голове и завяжи вокруг шеи тёплый шарф.",
      "Дорисуй руки-веточки, метлу справа, морковку, глаза, улыбку и пуговицы.",
      "Раскрась черенок коричневым, метлу золотистым и добавь снежинки."
    ]
  },
  "malysh": {
    "nazvanie": "Снеговичок в варежках",
    "shagi": [
      "Нарисуй три круглых снежных кома друг на друге.",
      "Добавь шапку с круглым помпоном и длинный мягкий шарф.",
      "Дорисуй руки-веточки с варежками на концах, морковку, глазки и пуговицы.",
      "Сделай шапку и варежки красными, шарф зелёным, добавь румянец."
    ]
  }
};
const koren = document.getElementById('risunoksnegovika');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunoksnegovika-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunoksnegovika-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunoksnegovika-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunoksnegovika-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunoksnegovika-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunoksnegovika');
}
