import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "zolotaya": {
    "nazvanie": "Золотая рыбка",
    "shagi": [
      "Нарисуй вытянутый овал для туловища.",
      "Добавь раздвоенный хвост и плавники.",
      "Нарисуй круглый глаз и добрую улыбку.",
      "Добавь пузырьки воздуха и ярко раскрась."
    ]
  },
  "polosataya": {
    "nazvanie": "Полосатая рыбка",
    "shagi": [
      "Нарисуй плавный овал туловища.",
      "Добавь хвост, верхний и нижний плавники.",
      "Нарисуй большой глаз и ротик.",
      "Добавь полоски на боку, пузырьки и раскрась."
    ]
  },
  "kruglaya": {
    "nazvanie": "Круглая рыбка",
    "shagi": [
      "Нарисуй почти круглую форму туловища.",
      "Добавь небольшой хвост и два плавника.",
      "Нарисуй глаз и улыбку спереди.",
      "Добавь пузырьки и раскрась в голубой цвет."
    ]
  },
  "hvost": {
    "nazvanie": "Рыбка с большим хвостом",
    "shagi": [
      "Нарисуй гладкий овал туловища чуть правее центра.",
      "Добавь пышный большой хвост и плавники.",
      "Нарисуй глаз и аккуратную улыбку.",
      "Добавь пузырьки и ярко раскрась рыбку."
    ]
  }
};
const koren = document.getElementById('rybka');
if (koren) {
  let id = 'zolotaya';
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="rybka-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="rybka-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="rybka-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="rybka-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="rybka-tip"><strong>${tek.nazvanie}, шаг ${n} из 4:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('rybka');
}
