import { gotovo } from './engine/zadachka.js';

const PODELKI = {
  raketa: {
    nazvanie: 'Ракета из бумаги',
    veshchi: 'Цветная бумага, картонная втулка или плотный лист, клей, ножницы.',
    shagi: [
      'Склей цилиндр-корпус и добавь сверху конус-нос.',
      'Вырежи и приклей два круглых иллюминатора.',
      'Закрепи снизу два крыла-стабилизатора.',
      'Добавь полоску, пламя из жёлтой бумаги и звёзды.'
    ]
  },
  tarelka: {
    nazvanie: 'Летающая тарелка',
    veshchi: 'Две бумажные тарелки, прозрачный стаканчик, цветные кружки, клей.',
    shagi: [
      'Склей две бумажные тарелки краями друг к другу.',
      'Закрепи сверху прозрачный купол из стаканчика.',
      'Наклей по краю цветные кружки-огоньки.',
      'Укрась тарелку звёздочками и полоской света снизу.'
    ]
  },
  sistema: {
    nazvanie: 'Солнечная система',
    veshchi: 'Картон, нитки, цветные карандаши, палочка или картонная полоска.',
    shagi: [
      'Вырежи и раскрась жёлтое Солнце в центре.',
      'Сделай круги-планеты: Землю, Марс, Сатурн и Нептун.',
      'Вырежи кольцо из картона и надень на Сатурн.',
      'Подвесь все планеты на нитках к общей палочке.'
    ]
  },
  otkrytka: {
    nazvanie: 'Открытка с космосом',
    veshchi: 'Лист синего картона, цветная бумага, клей, фломастеры.',
    shagi: [
      'Сложи лист плотного картона ровно пополам.',
      'Наклей на обложку жёлтую Луну и синюю планету.',
      'Собери и приклей бумажную ракету с иллюминатором.',
      'Добавь звёзды и подпиши поздравление внутри.'
    ]
  }
};

const koren = document.getElementById('kosmod');
if (koren) {
  let id = 'raketa';
  let shag = 0;

  const risovat = () => {
    const p = PODELKI[id];
    koren.innerHTML =
      '<div class="kosmod-panel">' +
      '<p><strong>Выбери поделку и смотри шаги по очереди:</strong></p>' +
      '<div class="kosmod-tabs">' +
      Object.entries(PODELKI).map(([k, v]) =>
        `<button type="button" class="btn${k === id ? ' primary' : ''}" data-pod="${k}">${v.nazvanie}</button>`
      ).join('') +
      '</div>' +
      `<p><em>Понадобится:</em> ${p.veshchi}</p>` +
      '<div class="kosmod-tabs">' +
      p.shagi.map((_, i) =>
        `<button type="button" class="btn${i === shag ? ' primary' : ''}" data-shag="${i}">Шаг ${i + 1}</button>`
      ).join('') +
      '</div>' +
      '<div class="kosmod-stage">' +
      `<img src="${id}-${shag + 1}.webp" width="480" height="480" alt="${p.nazvanie}, шаг ${shag + 1}">` +
      `<p class="kosmod-tip"><strong>${p.nazvanie}, шаг ${shag + 1} из 4:</strong> ${p.shagi[shag]}</p>` +
      '</div>' +
      '</div>';
  };

  koren.addEventListener('click', (e) => {
    const bp = e.target.closest('[data-pod]');
    if (bp) {
      id = bp.dataset.pod;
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
  gotovo('kosmod');
}
