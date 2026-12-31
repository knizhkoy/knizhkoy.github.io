// 5 наборов листов А4 для страницы «Проекты по английскому языку».
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { FRAZY_VYSTUPLENIYA } from '../../site/js/engine/proeng.js';

const ramkaStr = (cvet = '#2a5db0') => [
  pole(8, 6, 194, 276, 'none', 0.5),
  { d: 'M10 8h190v272h-190Z', m: [0, 0, 1], stroke: cvet, lw: 0.25 },
];

/** 1. Лист проекта с рамкой (2–9 класс). */
const listProekta = () => [
  ...ramkaStr('#2a5db0'),
  ...zagolovok('Мой проект по английскому', 'Заполни строки печатными буквами и добавь рисунок'),
  levo('Имя и класс:', 18, 38, 4.4, { zhirno: true }),
  liniya(50, 39, 192, 39, 0.3, '#555'),
  levo('Title (название):', 18, 49, 4.4, { zhirno: true }),
  liniya(58, 50, 192, 50, 0.3, '#555'),
  levo('Вопрос проекта:', 18, 60, 4.4, { zhirno: true }),
  liniya(58, 61, 192, 61, 0.3, '#555'),
  pole(18, 68, 174, 88, '#fafafa', 0.35),
  T('My Picture (место для рисунка или фото)', 105, 114, 4.2, { c: '#666' }),
  levo('My English Text:', 18, 168, 4.8, { zhirno: true, c: OTV }),
  ...Array.from({ length: 7 }, (_, i) => liniya(18, 178 + i * 9.5, 192, 178 + i * 9.5, 0.25, '#888')),
  levo('Key Words (4 новых слова):', 18, 249, 4.4, { zhirno: true, c: OTV }),
  ...Array.from({ length: 2 }, (_, i) => liniya(18, 258 + i * 9, 100, 258 + i * 9, 0.25, '#888')),
  ...Array.from({ length: 2 }, (_, i) => liniya(110, 258 + i * 9, 192, 258 + i * 9, 0.25, '#888')),
  T('Не забудь проверить артикли a/an и точки в конце предложений.', 105, 275, 3.8, { c: '#555' }),
];

/** 2. «My project» с подсказками для 2–4 класса (двусторонний: с подсказками и чистый). */
const myProject = (otvet = false) => [
  ...ramkaStr('#e59a00'),
  ...zagolovok(otvet ? 'My Project: образец заполнения' : 'My Project (2–4 класс)', otvet ? 'Посмотри, как заполнила лист Катя' : 'Допиши свои слова в пропуски'),
  pole(18, 34, 174, 62, '#fffdf3', 0.35),
  T('Draw here (нарисуй свою тему)', 105, 66, 4.2, { c: '#666' }),
  ...['Hello! My name is _______.', 'I live in _______.', 'The title of my project is _______.', 'I like _______ very much.', 'My favourite colour is _______.', 'My favourite season is _______.', 'At home I have _______.', 'Thank you for your attention!'].flatMap((line, i) => {
    const primery = [
      'Hello! My name is Kate.',
      'I live in Kazan.',
      'The title of my project is My Pet.',
      'I like playing with my cat very much.',
      'My favourite colour is green.',
      'My favourite season is summer.',
      'At home I have a funny cat.',
      'Thank you for your attention!',
    ];
    const y = 112 + i * 16;
    const text = otvet ? primery[i] : line;
    return [
      levo(`${i + 1}.`, 20, y, 4.6, { zhirno: true, c: otvet ? OTV : '#222' }),
      levo(text, 28, y, 4.6, { zhirno: otvet, c: otvet ? OTV : '#222' }),
      liniya(28, y + 4.5, 190, y + 4.5, 0.2, '#aaa'),
    ];
  }),
  pole(18, 244, 174, 24, '#fff7d6', 0.3),
  ...abzac(
    otvet
      ? 'Проверь себя: каждое предложение начинается с большой буквы и кончается точкой.'
      : 'Подсказка: имена и названия городов пиши с большой буквы. Выступай спокойно и с улыбкой.',
    22,
    252,
    166,
    4,
    { c: '#333' },
  ).chasti,
  T('Готовый лист можно вклеить в тетрадь или показать классу.', 105, 275, 3.8, { c: '#555' }),
];

/** 3. Карточки с фразами для выступления (разрежь по пунктиру). */
const kartochkiFrazy = () => {
  const out = [
    ...zagolovok('Карточки для выступления', 'Вырежи карточки и держи в руке во время рассказа'),
  ];
  const vybr = FRAZY_VYSTUPLENIYA.slice(0, 10);
  vybr.forEach(([en, ru, h], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 14 + col * 93;
    const y = 34 + row * 47;
    out.push(
      pole(x, y, 89, 43, col === 0 ? '#eef5ff' : '#fffdf3', 0.3),
      { d: `M${x} ${y}h89v43h-89Z`, m: [0, 0, 1], stroke: '#888', lw: 0.25 },
      ...abzac(en, x + 5, y + 10, 79, 4.1, { zhirno: true, c: '#1e4280' }).chasti,
      ...abzac(ru, x + 5, y + 25, 79, 3.8, { c: '#222' }).chasti,
      ...abzac(`[${h}]`, x + 5, y + 36, 79, 3.4, { c: '#666' }).chasti,
    );
  });
  out.push(T('Повтори фразы вслух 2–3 раза перед уроком.', 105, 276, 3.9, { c: '#444' }));
  return out;
};

/** 4. План выступления на одном листе. */
const planVystupleniya = () => {
  const shagi = [
    ['1. Приветствие', 'Hello, everyone! My name is...'],
    ['2. Название темы', 'Today I would like to present...'],
    ['3. Вопрос и цель', 'In my project I want to answer...'],
    ['4. Главные факты', 'First... Then... Finally...'],
    ['5. Рисунок или схема', 'Look at this picture, please.'],
    ['6. Новые слова', 'I learnt these English words...'],
    ['7. Вывод', 'To sum up, I think that...'],
    ['8. Благодарность', 'Thank you for your attention!'],
  ];
  const t = tablica(
    14,
    38,
    [48, 66, 68],
    24,
    [['Шаг', 'Фраза-помощница', 'Твои ключевые слова'], ...shagi.map(([a, b]) => [a, b, ''])],
    { shapka: 11, size: 3.9, levyy: [0, 1] },
  );
  return [
    ...zagolovok('План выступления с проектом', 'Впиши 2–3 опорных слова в правый столбец'),
    ...t.chasti,
    pole(14, 249, 182, 23, '#edf7ee', 0.35),
    ...abzac('Совет: не читай всё предложение с листа. Посмотри на 2–3 ключевых слова и говори спокойно.', 18, 257, 174, 4.1, { c: '#1b5e20' }).chasti,
    T('Время на рассказ: 1–2 минуты.', 105, 278, 3.8, { c: '#555' }),
  ];
};

/** 5. Грамота «Well done!». */
const gramota = () => [
  pole(12, 12, 186, 266, '#fffdf3', 1.1),
  pole(17, 17, 176, 256, 'none', 0.4),
  pole(21, 21, 168, 248, 'none', 0.25),
  T('CERTIFICATE', 105, 48, 10, { c: '#b30062' }),
  T('WELL DONE!', 105, 68, 14, { c: '#2a5db0' }),
  T('Награждается', 105, 88, 5.4, { c: '#333' }),
  liniya(30, 110, 180, 110, 0.4, '#222'),
  T('имя и фамилия', 105, 117, 4, { c: '#666' }),
  T('за отличный проект по английскому языку', 105, 142, 6, { c: '#333' }),
  T('Класс:', 55, 174, 4.8, { c: '#333' }),
  liniya(68, 175, 110, 175, 0.3, '#555'),
  T('Дата:', 125, 174, 4.8, { c: '#333' }),
  liniya(137, 175, 180, 175, 0.3, '#555'),
  T('Тема проекта:', 105, 198, 4.8, { c: '#333' }),
  liniya(30, 214, 180, 214, 0.3, '#555'),
  // Декоративная звезда-медаль
  pole(85, 224, 40, 28, '#ffe27a', 0.45),
  T('GREAT', 105, 236, 5.4, { c: '#b30062' }),
  T('JOB!', 105, 245, 5.4, { c: '#b30062' }),
  T('Молодец! Так держать!', 105, 263, 4.8, { c: '#1b5e20' }),
];

export const NABORY = {
  proeng: nabor(
    'proekty-po-angliyskomu',
    [
      {
        id: 'list-proekta',
        n: 'Лист проекта по английскому с рамкой',
        alt: 'бланк А4: название, вопрос, поле для рисунка, строки текста и словарь',
        t: 'Лист проекта с рамкой (2–9 класс)',
        listy: listy(listProekta),
      },
      {
        id: 'my-project-podskazki',
        n: 'Лист My Project с подсказками для 2–4 класса',
        alt: 'шаблон с готовыми началами фраз и заполненный образец',
        t: '«My project» с подсказками (2–4 класс)',
        listy: dva(myProject),
      },
      {
        id: 'kartochki-frazy',
        n: 'Карточки с фразами для выступления на английском',
        alt: 'десять карточек с переводом и русской подсказкой чтения',
        t: 'Карточки с фразами для выступления',
        listy: listy(kartochkiFrazy),
      },
      {
        id: 'plan-vystupleniya',
        n: 'План выступления с английским проектом',
        alt: 'таблица из восьми шагов с местом для ключевых слов',
        t: 'План выступления по шагам',
        listy: listy(planVystupleniya),
      },
      {
        id: 'gramota-well-done',
        n: 'Грамота Well done за проект по английскому',
        alt: 'праздничный бланк грамоты с рамкой и полями для имени и темы',
        t: 'Грамота «Well done!»',
        listy: listy(gramota),
      },
    ],
    [0, 1, 4, '#2a5db0'],
    ['Проекты по английскому', 'темы, планы, карточки', `<rect x="24" y="20" width="72" height="60" rx="4" fill="#eef5ff" stroke="#2a5db0" stroke-width="2"/><text x="60" y="48" font-size="14" font-weight="700" text-anchor="middle" fill="#1e4280">ABC</text><text x="60" y="64" font-size="7" text-anchor="middle" fill="#b30062">PROJECT</text>`],
  ),
};
