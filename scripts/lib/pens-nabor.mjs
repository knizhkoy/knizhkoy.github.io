// Листы А4 для страницы «Калькулятор пенсии»: памятка, бланк стажа и баллов, список документов и шагов.
import {
  BAZA_VZNOSOV,
  DATA_OBNOVLENIYA,
  DOKUMENTY_SPISOK,
  FV_2026,
  IPK_STOIMOST_2026,
  MIN_IPK,
  MIN_STAZH,
  OTSR_KOEF,
  SHAGI_VYHODA,
} from '../../site/js/engine/pens-slova.js';
import { fmt, fmtRub } from '../../site/js/engine/pens.js';
import { text } from './listy.mjs';
import {
  abzac,
  levo,
  liniya,
  listy,
  OTV,
  pamyatka,
  pole,
  T,
  tablica,
  zagolovok,
} from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const pamyatkaList = () => {
  const baz = pamyatka('Страховая пенсия: памятка', [
    ['Формула расчёта', [
      ['Пенсия = ИПК · стоимость балла + фиксированная выплата'],
      `Цены 2026 года (проверено ${DATA_OBNOVLENIYA}): 1 балл = ${fmt(IPK_STOIMOST_2026)} руб.,`,
      `фиксированная выплата = ${fmtRub(FV_2026)}`,
    ]],
    ['Что нужно для выхода', [
      `Страховой стаж – не меньше ${MIN_STAZH} лет, баллы (ИПК) – не меньше ${MIN_IPK}.`,
      'Предельная база взносов:',
      `2026 год – ${fmtRub(BAZA_VZNOSOV[2026])}; 2027 год – ${fmtRub(BAZA_VZNOSOV[2027])}`,
      'Максимум за один год работы – 10 баллов (для работающих пенсионеров – 3).',
    ]],
    ['Уход за детьми и служба (за год)', [
      'Служба по призыву – 1,8 балла. Уход за 1-м ребёнком – 1,8; за 2-м – 3,6;',
      'за 3-м и последующими – 5,4 балла (ограничение в 6 лет снято с 2026 года).',
    ]],
  ], { size: 5.0, verh: 36, niz: 215 });

  const tbl = tablica(
    12,
    208,
    [46, 70, 70],
    10,
    [
      ['Отсрочка выхода', 'Коэффициент ИПК', 'Коэффициент выплаты'],
      ['1 год (12 мес.)', fmt(OTSR_KOEF[1].ipk, 2), fmt(OTSR_KOEF[1].fv, 3)],
      ['2 года (24 мес.)', fmt(OTSR_KOEF[2].ipk, 2), fmt(OTSR_KOEF[2].fv, 3)],
      ['3 года (36 мес.)', fmt(OTSR_KOEF[3].ipk, 2), fmt(OTSR_KOEF[3].fv, 3)],
      ['5 лет (60 мес.)', fmt(OTSR_KOEF[5].ipk, 2), fmt(OTSR_KOEF[5].fv, 3)],
      ['10 лет (120 мес.)', fmt(OTSR_KOEF[10].ipk, 2), fmt(OTSR_KOEF[10].fv, 3)],
    ],
    { shapka: 10, levyy: [0], size: 4.3, shs: 3.9 },
  );

  return [
    ...baz,
    levo('Повышение за поздний выход (400-ФЗ)', 12, 202, 5.2, { zhirno: true, c: OTV }),
    ...tbl.chasti,
    ...abzac('Сохрани памятку и сверяй свои данные с выпиской СФР (sfr.gov.ru).', 12, tbl.niz + 9, 172, 4.2, { c: '#444' }).chasti,
  ];
};

const blankList = () => {
  const stroki = [['Год', 'Место работы / период', 'Зарплата в мес.', 'Баллы (ИПК)', 'Отметка']];
  for (let i = 0; i < 20; i++) stroki.push(['', '', '', '', '']);
  const tbl = tablica(
    12,
    46,
    [18, 72, 34, 30, 32],
    10.4,
    stroki,
    { shapka: 11, levyy: [1], size: 4.2, shs: 3.7 },
  );
  return [
    ...zagolovok('Мой стаж и баллы по годам', 'выпиши данные из отчёта Госуслуг или СФР и отметь недостающие периоды'),
    levo('ФИО:', 12, 36, 4.4),
    liniya(26, 37, 118, 37, 0.3, '#666'),
    levo('Стаж всего:', 124, 36, 4.4),
    liniya(152, 37, 198, 37, 0.3, '#666'),
    ...tbl.chasti,
    ...abzac('Итого баллов за все годы: _____________     Проверь периоды службы и ухода за детьми.', 12, tbl.niz + 9, 172, 4.2).chasti,
    ...abzac('Если какого-то года нет в выписке, закажи справку у работодателя или в архиве.', 12, tbl.niz + 18, 172, 4.0, { c: '#444' }).chasti,
  ];
};

const shagiList = () => {
  const out = [...zagolovok('Документы и шаги перед пенсией', 'отмечай галочками, что уже готово')];
  let y = 38;
  out.push(levo('1. Список документов', 12, y, 5.4, { zhirno: true, c: OTV }));
  y += 9;
  for (const dok of DOKUMENTY_SPISOK) {
    out.push(pole(12, y - 4, 5.5, 5.5, '#fff', 0.4));
    const a = abzac(dok, 21, y, 172, 4.3);
    out.push(...a.chasti);
    y = Math.max(y + 8, a.niz + 3);
  }
  y += 5;
  out.push(levo('2. Пошаговый план', 12, y, 5.4, { zhirno: true, c: OTV }));
  y += 9;
  for (const shag of SHAGI_VYHODA) {
    out.push(pole(12, y - 4, 5.5, 5.5, '#fff', 0.4));
    const a = abzac(shag, 21, y, 172, 4.3);
    out.push(...a.chasti);
    y = Math.max(y + 8, a.niz + 3);
  }
  y += 4;
  out.push(pole(12, y, 186, 22, '#fff3c9', 0.35));
  out.push(...abzac('Важно: проверь, чтобы все ФИО и даты в справках совпадали с паспортом. Официальный расчёт делает Социальный фонд России.', 16, y + 7, 172, 4.2, { zhirno: true }).chasti);
  return out;
};

const pens = nabor(
  'kalkulyator-pensii',
  [
    {
      id: 'pamyatka',
      n: 'Памятка по страховой пенсии 2026–2027',
      alt: 'формула пенсии, стоимость балла, фиксированная выплата, отсрочка',
      t: 'Памятка крупным шрифтом',
      listy: listy(pamyatkaList),
    },
    {
      id: 'blank',
      n: 'Бланк: мой стаж и баллы по годам',
      alt: 'таблица для записи стажа, зарплаты и баллов по годам',
      t: 'Бланк учёта стажа и баллов',
      listy: listy(blankList),
    },
    {
      id: 'shagi',
      n: 'Список документов и шагов перед пенсией',
      alt: 'чек-лист документов и план действий перед выходом на пенсию',
      t: 'Чек-лист документов и шагов',
      listy: listy(shagiList),
    },
  ],
  [0, 1, 2, '#2b7a4b'],
  [
    'Калькулятор пенсии',
    'памятка, бланк и шаги',
    `<rect x="26" y="18" width="68" height="58" rx="6" fill="#fff3c9" stroke="#222" stroke-width="2"/><path d="M36 34H84M36 46H74M36 58H64" stroke="#2b7a4b" stroke-width="3" stroke-linecap="round"/>${text('ИПК', 60, 29, 9, 'b')}`,
  ],
);

export const NABORY = { pens };
