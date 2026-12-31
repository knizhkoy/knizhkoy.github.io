// Листы А4 для страницы «Проект «Семья слов»»: 6 наборов.
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { SEMI, LISHNEE_ZADANIYA } from '../../site/js/engine/semslo-slova.js';
import { formatMorfTekst, naytiSemju, risunokElem } from '../../site/js/engine/semslo.js';

const pustoSlova = Array.from({ length: 12 }, () => '____________');

const oblozhka = () => [
  ...zagolovok('ПРОЕКТ «СЕМЬЯ СЛОВ»', '3 класс  ·  русский язык'),
  pole(18, 42, 174, 210, '#fffdf3', 0.8),
  pole(26, 50, 158, 194, 'none', 0.35),
  T('Тема проекта:', 105, 76, 5.2, { c: '#444' }),
  levo('Семья слова:', 38, 96, 5.4, { zhirno: true }),
  liniya(78, 97, 172, 97, 0.4, '#222'),
  levo('Корень:', 38, 114, 5.4, { zhirno: true }),
  liniya(64, 115, 172, 115, 0.4, '#222'),
  pole(48, 132, 114, 56, '#ffe27a', 0.5),
  T('Здесь нарисуй', 105, 156, 5.4, { c: '#222' }),
  T('или вклей свой рисунок', 105, 166, 4.8, { c: '#444' }),
  levo('Подготовил(а):', 38, 210, 5.0, { zhirno: true }),
  liniya(79, 211, 172, 211, 0.35, '#222'),
  levo('Класс:', 38, 224, 5.0, { zhirno: true }),
  liniya(59, 225, 112, 225, 0.35, '#222'),
  levo('Школа:', 118, 224, 5.0, { zhirno: true }),
  liniya(139, 225, 172, 225, 0.35, '#222'),
  levo('Город:', 38, 238, 5.0, { zhirno: true }),
  liniya(59, 239, 172, 239, 0.35, '#222'),
  T('Мой мини-проект для защиты в классе', 105, 268, 4.6, { c: '#555' }),
];

const shablonRisunok = (nazv, pod, vid, koren, slova, cvetno = false, podskazka = '') => () => [
  ...zagolovok(nazv, pod),
  ...risunokElem({ vid, koren, slova, ox: 12, oy: 34, cvetno }),
  levo('Моё предложение с этими словами:', 12, 206, 4.8, { zhirno: true, c: OTV }),
  liniya(12, 220, 198, 220, 0.3, '#888'),
  liniya(12, 234, 198, 234, 0.3, '#888'),
  liniya(12, 248, 198, 248, 0.3, '#888'),
  ...abzac(podskazka || 'Запиши в центре корень, а на плашках – родные слова. Не забудь выделить корень дугой.', 12, 260, 172, 4.2, { c: '#444' }).chasti,
  levo('Имя и класс:', 12, 281, 4.2),
  liniya(42, 282, 130, 282, 0.3, '#888'),
];

const obrazecList = (id, vid, nazv) => () => {
  const s = naytiSemju(id);
  const slova = s.slova.slice(0, 10);
  const rows = [
    ['Слово', 'Часть речи', 'Разбор по составу'],
    ...slova.map(([w, pos, morf]) => [w, pos, formatMorfTekst(morf)]),
  ];
  const tbl = tablica(12, 196, [34, 24, 128], 7.4, rows, {
    shapka: 8,
    shs: 3.5,
    size: 3.4,
    levyy: [0, 2],
  });
  return [
    ...zagolovok(nazv, `корень -${s.koren}-  ·  ${s.chered ? `чередование: ${s.chered}` : 'без чередования'}`),
    ...risunokElem({ vid, koren: s.koren, slova, ox: 12, oy: 33, cvetno: true }),
    ...tbl.chasti,
  ];
};

const zadanLishnee = LISHNEE_ZADANIYA.slice(0, 8).map((z) => [
  `Найди лишнее слово: ${z.slova.join(', ')}.`,
  `${z.otvet} – ${z.obyas}`,
]);

const listLishnee = (o) => {
  const body = zadaniya(
    'Найди лишнее слово',
    'прочитай все четыре слова, сравни их смысл и выпиши чужое слово',
    zadanLishnee,
    { otvety: o, strok: o ? 1 : 2, shir: 172, size: 4.3, verh: 38, shag: 8.2 },
  );
  return [
    ...body,
    pole(12, 263, 186, 17, '#fff3c9', 0.4),
    ...abzac(
      o
        ? 'Проверь себя: всё верно – значит, ты хорошо отличаешь однокоренные слова от похожих.'
        : 'Подсказка: в каждом задании есть ровно одно слово с другим смыслом корня. Запиши его и коротко объясни выбор.',
      16,
      269,
      178,
      4.0,
      { c: '#222' },
    ).chasti,
  ];
};

const derevoIcon = `${text('Семья', 60, 34, 10, 'b')}<circle cx="60" cy="52" r="18" fill="#dff3e4" stroke="#222" stroke-width="1.6"/><rect x="56" y="64" width="8" height="16" fill="#c79a6b" stroke="#222" stroke-width="1.4"/>${text('-лес-', 60, 56, 8.8, 'b').replace('<text', '<text style="fill:#b30062"')}`;

export const NABORY = {
  semslo: nabor(
    'proekt-semya-slov',
    [
      {
        id: 'derevo-pusto',
        n: 'Дерево слов: пустой шаблон',
        alt: 'контурное дерево для раскрашивания и записи однокоренных слов',
        t: 'Пустое дерево слов для заполнения',
        listy: listy(shablonRisunok(
          'Дерево слов',
          'впиши корень на стволе, а родные слова – в облачках',
          'derevo',
          '___',
          pustoSlova,
          false,
          'Раскрась дерево карандашами, подпиши части речи и составь предложение с двумя словами семьи.',
        )),
      },
      {
        id: 'cvetok-pusto',
        n: 'Цветок слов: пустой шаблон',
        alt: 'контурный цветок с лепестками для семьи однокоренных слов',
        t: 'Пустой цветок для семьи слов',
        listy: listy(shablonRisunok(
          'Цветок слов',
          'впиши корень в серединке, а однокоренные слова – вокруг',
          'cvetok',
          '___',
          pustoSlova.slice(0, 10),
          false,
          'Подбери 10 слов с общим смыслом и выдели в каждом слове корень.',
        )),
      },
      {
        id: 'obrazec-les',
        n: 'Образец проекта: семья «лес»',
        alt: 'готовое дерево слов для корня лес с таблицей разбора по составу',
        t: 'Готовый лист с корнем «лес»',
        listy: listy(obrazecList('les', 'derevo', 'Образец: семья слова «лес»')),
      },
      {
        id: 'obrazec-sneg',
        n: 'Образец проекта: семья «снег»',
        alt: 'готовый цветок слов для корня снег с чередованием г и ж',
        t: 'Готовый лист с корнем «снег»',
        listy: listy(obrazecList('sneg', 'cvetok', 'Образец: семья слова «снег»')),
      },
      {
        id: 'lishnee-slovo',
        n: 'Задания: найди лишнее слово',
        alt: 'девять заданий на поиск слова с другим корнем и лист с ответами',
        t: 'Девять заданий с ответами',
        listy: dva(listLishnee),
      },
      {
        id: 'oblozhka',
        n: 'Обложка проекта «Семья слов»',
        alt: 'титульный лист с рамкой для рисунка, темой, классом и городом',
        t: 'Титульный лист для проекта',
        listy: listy(oblozhka),
      },
    ],
    [2, 3, 5, '#1d7a37'],
    ['Семья слов', 'проект, 3 класс', derevoIcon],
  ),
};

export { SEMI };
