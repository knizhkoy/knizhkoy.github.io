import { gotovo } from './engine/zadachka.js';

const DANNYE = {
  klassik: {
    nazvanie: 'Классическая бабочка',
    shagi: [
      'Нарисуй вытянутое туловище и круглую голову сверху.',
      'Добавь два одинаковых больших верхних крыла.',
      'Пририсуй два округлых нижних крыла с боков.',
      'Нарисуй усики, кружки-узоры и раскрась бабочку.'
    ]
  },
  sboku: {
    nazvanie: 'Бабочка сбоку',
    shagi: [
      'Нарисуй наклонное туловище и голову в профиль.',
      'Добавь поднятое широкое верхнее крыло.',
      'Пририсуй нижнее крыло со скруглённым краем.',
      'Добавь два усика, пятна на крыльях и раскрась.'
    ]
  },
  pyshnaya: {
    nazvanie: 'Пышная бабочка',
    shagi: [
      'Нарисуй тонкое туловище и круглую голову.',
      'Добавь широкие фигурные верхние крылья.',
      'Пририсуй нижние крылья с мягкими волнами.',
      'Нарисуй усики, яркие глазки-узоры и раскрась.'
    ]
  },
  malysh: {
    nazvanie: 'Бабочка для малышей',
    shagi: [
      'Нарисуй крупную круглую голову и пухлое туловище.',
      'Добавь четыре округлых крыла-капельки с боков.',
      'Нарисуй усики, глазки и весёлую улыбку.',
      'Укрась крылья пятнышками и ярко раскрась.'
    ]
  }
};

const koren = document.getElementById('baboch');
if (koren) {
  let id = 'klassik';
  let shag = 0;

  const risovat = () => {
    const tek = DANNYE[id];
    const n = shag + 1;
    koren.innerHTML =
      '<div class="baboch-panel">' +
      '<p><strong>Выбери бабочку и нажимай шаги по порядку:</strong></p>' +
      '<div class="baboch-tabs">' +
      Object.entries(DANNYE).map(([k, v]) =>
        `<button type="button" class="btn${k === id ? ' primary' : ''}" data-bab="${k}">${v.nazvanie}</button>`
      ).join('') +
      '</div>' +
      '<div class="baboch-tabs">' +
      tek.shagi.map((_, i) =>
        `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`
      ).join('') +
      '</div>' +
      '<div class="baboch-stage">' +
      `<img src="${id}-${n}.webp" width="480" height="480" alt="${tek.nazvanie}, шаг ${n}">` +
      `<p class="baboch-tip"><strong>${tek.nazvanie}, шаг ${n} из 4:</strong> ${tek.shagi[shag]}</p>` +
      '</div>' +
      '</div>';
  };

  koren.addEventListener('click', (e) => {
    const bb = e.target.closest('[data-bab]');
    if (bb) {
      id = bb.dataset.bab;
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
  gotovo('baboch');
}
