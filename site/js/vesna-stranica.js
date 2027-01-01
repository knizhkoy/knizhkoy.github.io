import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  "buket": {
    "nazvanie": "Букет тюльпанов",
    "shagi": [
      "Раскрась вазу голубым или синим карандашом.",
      "Добавь зелёные стебли к каждому цветку.",
      "Сделай бутоны розовым, жёлтым и сиреневым.",
      "Обведи края ярче, чтобы букет стал объёмным."
    ]
  },
  "skvorechnik": {
    "nazvanie": "Скворечник и птичка",
    "shagi": [
      "Раскрась домик в тёплый бежевый или светло-жёлтый цвет.",
      "Крышу можно сделать коричневой или терракотовой.",
      "Птичку раскрась ярко-голубым с жёлтым клювом.",
      "Окошко внутри домика заштрихуй тёмно-коричневым."
    ]
  },
  "babochka": {
    "nazvanie": "Бабочка и ромашка",
    "shagi": [
      "Серединку ромашки закрась ярко-жёлтым цветом.",
      "Лепестки ромашки можно оставить белыми с лёгкой тенью.",
      "Крылья бабочки сделай розовыми или оранжевыми.",
      "По краям можно добавить светло-голубой фон неба."
    ]
  },
  "korablik": {
    "nazvanie": "Кораблик в ручье",
    "shagi": [
      "Лодочку раскрась коричневым цветом.",
      "Один парус оставь белым, другой сделай красным.",
      "Волны обведи синим и голубым фломастером.",
      "Сверху можно дорисовать весеннее солнышко."
    ]
  }
};
const koren = document.getElementById('vesna');
if (koren) {
  let id = 'buket';
  let vid = 1;
  const risovat = () => {
    const tek = DANNYE[id];
    koren.innerHTML =
      '<div class="vesna-panel">' +
      '<p><strong>Выбери лист и переключи вид:</strong></p>' +
      '<div class="vesna-tabs">' +
      Object.entries(DANNYE).map(([k, v]) => `<button type="button" class="btn${k === id ? ' primary' : ''}" data-it="${k}">${v.nazvanie}</button>`).join('') +
      '</div>' +
      '<div class="vesna-tabs">' +
      `<button type="button" class="btn${vid === 1 ? ' primary' : ''}" data-vid="1">Контур А4</button>` +
      `<button type="button" class="btn${vid === 2 ? ' primary' : ''}" data-vid="2">Вариант цвета</button>` +
      '</div>' +
      '<div class="vesna-stage">' +
      `<img src="${id}-${vid}.webp" width="480" height="480" alt="${tek.nazvanie}">` +
      `<p class="vesna-tip"><strong>${tek.nazvanie}:</strong> ${tek.shagi[0]} ${tek.shagi[1]}</p>` +
      '</div></div>';
  };
  koren.addEventListener('click', (e) => {
    const bi = e.target.closest('[data-it]');
    if (bi) { id = bi.dataset.it; vid = 1; risovat(); return; }
    const bv = e.target.closest('[data-vid]');
    if (bv) { vid = Number(bv.dataset.vid); risovat(); }
  });
  risovat();
  gotovo('vesna');
}
