import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "zheltaya": {
    "nazvanie": "Жёлтая груша",
    "shagi": [
      "Нарисуй плавный контур груши.",
      "Добавь хвостик и листочек.",
      "Дорисуй мягкий блик на боку.",
      "Раскрась грушу солнечно-жёлтым."
    ]
  },
  "zelenaya": {
    "nazvanie": "Зелёная груша",
    "shagi": [
      "Очерти узкий верх и круглый низ.",
      "Нарисуй веточку и листик.",
      "Добавь световой блик слева.",
      "Раскрась нежно-зелёным цветом."
    ]
  },
  "spela": {
    "nazvanie": "Спелая груша",
    "shagi": [
      "Нарисуй мягкую форму плода.",
      "Добавь черенок и лист сверху.",
      "Отметь блик для объёма.",
      "Раскрась жёлтым с тёплой тенью."
    ]
  },
  "sad": {
    "nazvanie": "Садовая груша",
    "shagi": [
      "Проведи плавный силуэт груши.",
      "Дорисуй веточку с листом.",
      "Добавь световой акцент сбоку.",
      "Раскрась цветными карандашами."
    ]
  }
};
const koren = document.getElementById('risunokgrushi');
if (koren) {
  const keys = Object.keys(DANNYE);
  let id = keys[0];
  let shag = 0;
  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="risunokgrushi-panel">' +
      '<p><strong>Выбери схему и нажимай шаги по порядку:</strong></p>' +
      '<div class="risunokgrushi-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="risunokgrushi-tabs">' +
      tek.shagi.map((_, i) => `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`).join('') +
      '</div>' +
      '<div class="risunokgrushi-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="risunokgrushi-tip"><strong>${tek.nazvanie}, шаг ${n} из ${tek.shagi.length}:</strong> ${tek.shagi[shag]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; shag = 0; risovat(); return; }
    const bs = e.target.closest('[data-shag]');
    if (bs) { shag = Number(bs.dataset.shag); risovat(); }
  });
  risovat();
  gotovo('risunokgrushi');
}
