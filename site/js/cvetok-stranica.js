import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  romashka: {
    nazvanie: 'Ромашка',
    shagi: [
      'Нарисуй круглую серединку чуть выше центра листа.',
      'Добавь по кругу 12 плавных вытянутых лепестков.',
      'Проведи стебель вниз и нарисуй два гладких листа.',
      'Обведи контур, добавь точки и прожилки, раскрась.'
    ]
  },
  tyulpan: {
    nazvanie: 'Тюльпан',
    shagi: [
      'Нарисуй плавную чашечку бутона с округлым центром.',
      'Проведи внутри две мягкие дуги, разделяя лепестки.',
      'Нарисуй стебель и два длинных изогнутых листа.',
      'Обведи линии, добавь блики и прожилки, раскрась.'
    ]
  },
  podsolnuh: {
    nazvanie: 'Подсолнух',
    shagi: [
      'Нарисуй большой круг для середины подсолнуха.',
      'Добавь вокруг широкие лепестки в два ряда.',
      'Проведи толстый стебель и два широких листа.',
      'Наметь сетку семечек, обведи и раскрась.'
    ]
  },
  roza: {
    nazvanie: 'Роза',
    shagi: [
      'Нарисуй ровную спираль в центре будущего бутона.',
      'Оберни спираль тремя плавными дугами лепестков.',
      'Добавь пять внешних лепестков и два чашелистика.',
      'Нарисуй стебель с листьями, обведи и раскрась.'
    ]
  }
};

const koren = document.getElementById('cvetok');
if (koren) {
  let cvet = 'romashka';
  let shag = 0;

  const risovat = () => {
    const tek = DANNYE[cvet];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="cvetok-panel">' +
      '<p><strong>Выбери цветок и нажимай шаги по порядку:</strong></p>' +
      '<div class="cvetok-tabs">' +
      Object.entries(DANNYE).map(([k, v]) =>
        `<button type="button" class="btn${k === cvet ? ' primary' : ''}" data-cvet="${k}">${v.nazvanie}</button>`
      ).join('') +
      '</div>' +
      '<div class="cvetok-tabs">' +
      tek.shagi.map((_, i) =>
        `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`
      ).join('') +
      '</div>' +
      '<div class="cvetok-stage">' +
      `<img src="${cvet}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="cvetok-tip"><strong>${tek.nazvanie}, шаг ${n} из 4:</strong> ${tek.shagi[shag]}</p>` +
      '</div>' +
      '</div>';
  };

  koren.addEventListener('click', (e) => {
    const bc = e.target.closest('[data-cvet]');
    if (bc) {
      cvet = bc.dataset.cvet;
      shag = 0;
      risovat();
      return;
    }
    const bs = e.target.closest('[data-shag]');
    if (bs) {
      shag = Number(bs.dataset.shag);
      risovat();
    }
  });

  risovat();
  gotovo('cvetok');
}
