import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "dub": {
    "nazvanie": "Пышный дуб",
    "shagi": [
      "Нарисуй крепкий ствол, расширяющийся книзу.",
      "Добавь пышную округлую крону сверху.",
      "Проведи лёгкие дуги листвы внутри кроны.",
      "Раскрась ствол коричневым, крону зелёным."
    ]
  },
  "bereza": {
    "nazvanie": "Русская берёза",
    "shagi": [
      "Нарисуй стройный светлый ствол.",
      "Добавь округлую весеннюю крону.",
      "Нанеси тёмные чёрточки на кору.",
      "Раскрась крону нежно-салатовым."
    ]
  },
  "el": {
    "nazvanie": "Зелёная ель",
    "shagi": [
      "Нарисуй невысокий ствол внизу.",
      "Добавь два широких яруса хвои.",
      "Дорисуй верхнюю треугольную верхушку.",
      "Раскрась хвою в оттенки зелёного."
    ]
  },
  "yablonya": {
    "nazvanie": "Яблоня с плодами",
    "shagi": [
      "Нарисуй прочный ствол дерева.",
      "Добавь пышную круглую крону.",
      "Нарисуй в кроне спелые яблочки.",
      "Раскрась листву зелёным, яблоки красным."
    ]
  }
};
const koren = document.getElementById('risunokdereva');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokdereva-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokdereva-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokdereva-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokdereva-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokdereva-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokdereva');
}
