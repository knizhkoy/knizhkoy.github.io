// Листы для печати к странице «Сколько грамм в ложке и стакане».
import { okr } from '../../site/js/engine/lozhka.js';
import { PO_ID, PRODUKTY } from '../../site/js/engine/lozhka-slova.js';
import { text } from './listy.mjs';
import { levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const fmt = (n) => (Math.abs(n) >= 100 ? okr(n, 0) : okr(n, 1));
const sGorkoy = (p, ml) => (p.zhidkoe ? fmt(ml * p.ro) : fmt(ml * p.ro * p.gorka));
const ryad = (id, kor) => {
  const p = PO_ID[id];
  return [kor ?? p.n, `${fmt(p.ch)} ч. л.  •  ${fmt(p.st)} ст. л.  •  ${fmt(p.s200)} ст.`];
};
const ryadKrupa = (id, kor) => {
  const p = PO_ID[id];
  return [kor ?? p.n, `${fmt(p.s200)} г (${fmt(p.st)} г в ст. л.)`];
};

// 1. Таблица мер на холодильник (крупно)
const HOLODILNIK = [
  'sahar', 'sahar-pudra', 'sol', 'soda', 'muka', 'krahmal-kart',
  'ris', 'grechka', 'manka', 'gerkules', 'psheno',
  'voda', 'moloko', 'smetana', 'maslo-rast', 'maslo-sliv', 'med', 'kakao',
].map((id) => PO_ID[id]);

const listHolodilnik = () => {
  const stroki = [
    ['Продукт', 'Ч. л.', 'Ст. л.', '200 мл', '250 мл'],
    ...HOLODILNIK.map((p) => [p.n, fmt(p.ch), fmt(p.st), fmt(p.s200), fmt(p.s250)]),
  ];
  const t = tablica(12, 34, [66, 26, 26, 34, 34], 11.4, stroki, {
    shapka: 11,
    shs: 4.5,
    size: 4.7,
    levyy: [0],
  });
  return [
    ...zagolovok('Сколько грамм в ложке и стакане', 'без горки; ч. л. = 5 мл, ст. л. = 15 мл, стакан = 200 или 250 мл'),
    ...t.chasti,
    pole(12, t.niz + 6, 186, 19, '#fff3c9', 0.35),
    levo('Подсказка: в стакане 200 мл помещается ≈ 13 ст. л., а в стакане 250 мл ≈ 16–17 ст. л.', 18, t.niz + 13.5, 4.2, { zhirno: true }),
    levo('Числа округлены. Повесь этот лист на холодильник – так удобно готовить без весов.', 18, t.niz + 21, 4.2),
  ];
};

// 2. Таблица для выпечки
const VYPECHKA = [
  'muka', 'muka-rzhanaya', 'muka-kukuruznaya', 'muka-risovaya', 'muka-mindalnaya',
  'krahmal-kart', 'krahmal-kuk', 'sahar', 'sahar-kor', 'sahar-pudra',
  'med', 'sol', 'soda', 'razryhlitel', 'limon-kislota', 'drozhzhi-suh',
  'kakao', 'vanil-sahar', 'mak', 'kokos-struzh', 'maslo-sliv', 'maslo-rast',
].map((id) => PO_ID[id]);

const listVypechka = () => {
  const stroki = [
    ['Продукт', 'Ч. л.', 'Ч. л. горка', 'Ст. л.', 'Ст. л. горка', '200 мл'],
    ...VYPECHKA.map((p) => [
      p.n,
      fmt(p.ch),
      p.zhidkoe ? '–' : sGorkoy(p, 5),
      fmt(p.st),
      p.zhidkoe ? '–' : sGorkoy(p, 15),
      fmt(p.s200),
    ]),
  ];
  const t = tablica(12, 34, [62, 22, 26, 22, 28, 26], 9.4, stroki, {
    shapka: 11,
    shs: 3.9,
    size: 4.3,
    levyy: [0],
    cveta: (_, j) => (j === 2 || j === 4 ? OTV : null),
  });
  return [
    ...zagolovok('Меры для выпечки (в граммах)', 'розовым указана масса с небольшой горкой'),
    ...t.chasti,
    pole(12, t.niz + 6, 186, 19, '#fff3c9', 0.35),
    levo('Для бисквита, макаронс и закваски лучше взвешивать продукты на кухонных весах.', 18, t.niz + 13.5, 4.2, { zhirno: true }),
    levo('Сода, соль и разрыхлитель сильно влияют на вкус – набирай их ножом ровно по краю ложки.', 18, t.niz + 21, 4.1),
  ];
};

// 3. Полная таблица: 60 продуктов на 2 листа
const POLNAYA_60 = PRODUKTY.slice(0, 60);

const listPolnaya = (chast) => {
  const n = chast === 1 ? 0 : 30;
  const k = n + 30;
  const sl = POLNAYA_60.slice(n, k);
  const stroki = [
    ['Продукт', 'Ч. л.', 'Д. л.', 'Ст. л.', '200 мл', '250 мл'],
    ...sl.map((p) => [p.n, fmt(p.ch), fmt(p.ds), fmt(p.st), fmt(p.s200), fmt(p.s250)]),
  ];
  const t = tablica(12, 34, [66, 22, 22, 24, 26, 26], 7.45, stroki, {
    shapka: 10,
    shs: 4.0,
    size: 4.0,
    levyy: [0],
  });
  return [
    ...zagolovok(`Полная таблица мер (${chast} из 2)`, 'граммы без горки; объёмы: 5, 10, 15, 200 и 250 мл'),
    ...t.chasti,
    levo(
      chast === 1
        ? 'Продолжение (продукты 31–60) смотри на втором листе.'
        : 'Числа округлены по плотности продуктов. Сохрани оба листа вместе.',
      12,
      t.niz + 8,
      4.2,
    ),
  ];
};

// 4. Карточки-закладки в кулинарную книгу (4 карточки на листе)
const ZAKLADKI = [
  ['Сахар, соль, мука (г)', [
    ryad('sahar', 'Сахар-песок'),
    ryad('sahar-pudra', 'Сахарная пудра'),
    ryad('sol', 'Соль мелкая'),
    ryad('soda', 'Сода пищевая'),
    ryad('muka', 'Мука пшеничная'),
    ryad('krahmal-kart', 'Крахмал картоф.'),
    ryad('kakao', 'Какао-порошок'),
  ]],
  ['Крупы (стакан 200 мл)', [
    ryadKrupa('ris', 'Рис белый'),
    ryadKrupa('grechka', 'Гречневая крупа'),
    ryadKrupa('manka', 'Манная крупа'),
    ryadKrupa('psheno', 'Пшено'),
    ryadKrupa('perlovka', 'Перловая крупа'),
    ryadKrupa('gerkules', 'Овсяные хлопья'),
    ryadKrupa('goroh', 'Горох колотый'),
  ]],
  ['Жидкости и масла (г)', [
    ryad('voda', 'Вода'),
    ryad('moloko', 'Молоко'),
    ryad('uksus', 'Уксус 9 %'),
    ryad('smetana', 'Сметана 20 %'),
    ryad('maslo-rast', 'Масло подсолн.'),
    ryad('med', 'Мёд жидкий'),
    ryad('sgushchenka', 'Сгущёнка'),
  ]],
  ['Меры из рецептов', [
    ['1 ч. л. =', '5 мл (≈ 100 капель)'],
    ['1 д. л. =', '10 мл (2 ч. л.)'],
    ['1 ст. л. =', '15 мл (3 ч. л.)'],
    ['1 стакан =', '200 мл (≈ 13 ст. л.)'],
    ['Гранёный =', '250 мл до краёв'],
    ['1 cup (US) =', '237 мл (≈ 16 tbsp)'],
    ['1 tbsp (US) =', '15 мл  •  1 tsp = 5 мл'],
  ]],
];

const punktir = (x1, y1, x2, y2) => {
  const d = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(4, Math.round(d / 5));
  const out = [];
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = Math.min(1, (i + 0.55) / n);
    out.push(liniya(x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1, 0.35, '#888'));
  }
  return out;
};

const listZakladki = () => {
  const out = [
    ...zagolovok('Карточки-закладки в кулинарную книгу', 'вырежи по пунктиру и положи рядом с любимыми рецептами'),
  ];
  const cardW = 88;
  const cardH = 112;
  const startX = 12;
  const startY = 36;
  const gapX = 10;
  const gapY = 12;

  ZAKLADKI.forEach(([zag, stroki], idx) => {
    const x = startX + (idx % 2) * (cardW + gapX);
    const y = startY + Math.floor(idx / 2) * (cardH + gapY);
    out.push(pole(x, y, cardW, cardH, '#fffdf3', 0.4));
    out.push(pole(x, y, cardW, 13, '#ffe27a', 0.4));
    out.push(T(zag, x + cardW / 2, y + 8.6, 5.0, { zhirno: true }));
    stroki.forEach(([k, v], j) => {
      const sy = y + 24 + j * 12;
      out.push(levo(k, x + 5, sy, 4.1, { zhirno: true, c: OTV }));
      out.push(levo(v, x + 5, sy + 5.1, 3.8));
    });
  });

  // Пунктирные линии реза между карточками
  out.push(...punktir(105, 32, 105, 276));
  out.push(...punktir(10, startY + cardH + gapY / 2, 200, startY + cardH + gapY / 2));
  out.push(levo('Вырежи четыре карточки по пунктиру. Массы даны в граммах без горки.', 12, 281, 4.2));
  return out;
};

// 5. Бланк рецепта с пересчётом
const listRecept = () => {
  const out = [
    ...zagolovok('Бланк рецепта с пересчётом', 'запиши исходные числа и рядом умножь на нужный коэффициент'),
    levo('Название блюда:', 12, 37, 4.6, { zhirno: true }),
    liniya(48, 38, 198, 38, 0.35),
    levo('Было порций:', 12, 47, 4.4),
    liniya(40, 48, 62, 48, 0.35),
    levo('Стало порций:', 70, 47, 4.4),
    liniya(98, 48, 122, 48, 0.35),
    levo('Множитель (стало : было):', 130, 47, 4.2),
    liniya(181, 48, 198, 48, 0.35),
  ];

  const stroki = [
    ['№', 'Продукт', 'Было', 'Ед.', 'Стало'],
    ...Array.from({ length: 12 }, (_, i) => [String(i + 1), '', '', '', '']),
  ];
  const t = tablica(12, 56, [14, 86, 30, 22, 34], 12.2, stroki, {
    shapka: 10,
    shs: 4.1,
    size: 4.3,
    levyy: [1],
  });
  out.push(...t.chasti);

  // Место для шагов приготовления
  out.push(levo('Приготовление:', 12, t.niz + 11, 4.6, { zhirno: true, c: OTV }));
  for (let i = 0; i < 5; i++) {
    out.push(liniya(12, t.niz + 21 + i * 10, 198, t.niz + 21 + i * 10, 0.25, '#888'));
  }
  out.push(levo('Температура:', 12, t.niz + 71, 4.2));
  out.push(liniya(38, t.niz + 72, 76, t.niz + 72, 0.3));
  out.push(levo('Время:', 86, t.niz + 71, 4.2));
  out.push(liniya(100, t.niz + 72, 138, t.niz + 72, 0.3));
  out.push(levo('Заметка:', 146, t.niz + 71, 4.2));
  out.push(liniya(164, t.niz + 72, 198, t.niz + 72, 0.3));
  return out;
};

export const NABORY = {
  lozhka: nabor(
    'skolko-gramm-v-lozhke',
    [
      {
        id: 'holodilnik',
        n: 'Таблица мер на холодильник (крупно)',
        alt: '18 частых продуктов: чайная, столовая ложка, стакан 200 и 250 мл',
        t: 'Таблица на холодильник: 18 продуктов',
        listy: listy(listHolodilnik),
      },
      {
        id: 'vypechka',
        n: 'Таблица мер для выпечки: с горкой и без',
        alt: 'мука, сахар, крахмал, сода, дрожжи и масла для выпечки',
        t: 'Для выпечки: с горкой и без горки',
        listy: listy(listVypechka),
      },
      {
        id: 'polnaya-60',
        n: 'Полная таблица: 60 продуктов на 2 листа',
        alt: '60 продуктов в чайной, десертной, столовой ложке и стаканах',
        t: '60 продуктов на двух листах А4',
        listy: listy(() => listPolnaya(1), () => listPolnaya(2)),
      },
      {
        id: 'zakladki',
        n: 'Карточки-закладки в кулинарную книгу',
        alt: 'четыре вырезные шпаргалки для кухни',
        t: 'Четыре карточки-закладки для книги',
        listy: listy(listZakladki),
      },
      {
        id: 'recept',
        n: 'Бланк рецепта с пересчётом порций',
        alt: 'бланк на 12 продуктов с полями было и стало',
        t: 'Бланк рецепта на 12 продуктов',
        listy: listy(listRecept),
      },
    ],
    [0, 1, 3, '#b30062'],
    [
      'Граммы в ложке',
      'таблица мер и калькулятор',
      `<path d="M22 50C22 36 44 36 44 50C44 62 36 68 33 68C30 68 22 62 22 50Z" fill="#ffe27a" stroke="#222" stroke-width="1.8"/><rect x="44" y="47" width="54" height="6" rx="3" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>${text('15 мл', 64, 34, 9.5, 'b')}${text('≈ г', 64, 68, 9.5, 'b').replace('<text', '<text style="fill:#b30062"')}`,
    ],
  ),
};
