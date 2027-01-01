import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "prostaya": {
    "nazvanie": "Простую ракету",
    "shagi": [
      "Нарисуй вытянутый корпус с заострённым верхом.",
      "Добавь два крыла по бокам и дугу на носу.",
      "Нарисуй круглый иллюминатор и пламя снизу.",
      "Раскрась нос и крылья красным, окно голубым."
    ]
  },
  "kosmos": {
    "nazvanie": "Ракету в космосе",
    "shagi": [
      "Нарисуй плавный корпус космической ракеты.",
      "Добавь боковые крылья и линию на носу.",
      "Нарисуй два иллюминатора, пламя и планету рядом.",
      "Раскрась ракету и добавь кольца вокруг планеты."
    ]
  },
  "dvuhstup": {
    "nazvanie": "Двухступенчатую ракету",
    "shagi": [
      "Нарисуй высокий заострённый корпус.",
      "Добавь крылья, линию носа и пояс второй ступени.",
      "Дорисуй два окна и яркое пламя двигателя.",
      "Раскрась детали красным, синим и оранжевым."
    ]
  },
  "shattl": {
    "nazvanie": "Космический корабль",
    "shagi": [
      "Нарисуй обтекаемый корпус корабля.",
      "Добавь широкие крылья по бокам и дугу носа.",
      "Дорисуй два иллюминатора и огонь снизу.",
      "Раскрась корпус и крылья яркими цветами."
    ]
  }
};
const koren = document.getElementById('raketa');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="raketa-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="raketa-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="raketa-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="raketa-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="raketa-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('raketa');
}
