// Листы А4 к странице «Игра 2048»: карточки и поле, таблица степеней двойки, задачи на сдвиг ряда с ответами, раскраска по степеням двойки.
import { sdvigRyad } from '../../site/js/engine/dvatysh.js';
import { STEPENI, stepen2 } from '../../site/js/engine/dvatysh-slova.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const ZADACHI_RYAD = [
  ['Коля сдвинул ряд [2, 2, 2, 2] влево. Какой ряд получился?', [2, 2, 2, 2], 'left'],
  ['Лена сдвинула ряд [4, 2, 2, 0] влево. Запиши новый ряд.', [4, 2, 2, 0], 'left'],
  ['Петя сдвинул ряд [0, 2, 0, 2] вправо. Что вышло?', [0, 2, 0, 2], 'right'],
  ['Оля сдвинула ряд [8, 8, 4, 4] влево. Запиши результат.', [8, 8, 4, 4], 'left'],
  ['Миша сдвинул ряд [4, 4, 4, 0] вправо. Какой ряд получился?', [4, 4, 4, 0], 'right'],
  ['Катя сдвинула ряд [16, 0, 16, 16] влево. Запиши новый ряд.', [16, 0, 16, 16], 'left'],
  ['Света сдвинула ряд [2, 4, 2, 4] влево. Что получилось?', [2, 4, 2, 4], 'left'],
  ['Игорь сдвинул ряд [32, 32, 16, 8] вправо. Запиши результат.', [32, 32, 16, 8], 'right'],
  ['Запиши ряд после сдвига [0, 8, 8, 8] влево и назови полученные очки.', [0, 8, 8, 8], 'left'],
  ['Запиши ряд после сдвига [64, 64, 64, 64] вправо и очки за ход.', [64, 64, 64, 64], 'right'],
  ['Коля сдвинул ряд [128, 0, 128, 64] влево. Запиши ряд и очки.', [128, 0, 128, 64], 'left'],
  ['Лена сдвинула ряд [2, 2, 4, 8] влево. Получится ли 16 за один ход?', [2, 2, 4, 8], 'left'],
];

const formatRyad = (r) => `[${r.join(', ')}]`;
const zadachiData = ZADACHI_RYAD.map(([q, ryad, dir], i) => {
  const src = dir === 'right' ? [...ryad].reverse() : [...ryad];
  const res = sdvigRyad(src, 'classic');
  const out = dir === 'right' ? res.ryad.reverse() : res.ryad;
  const dop = i === 11 ? '; нет, за один ход сливаются только 2 и 2' : '';
  return [q, `${formatRyad(out)}; очки за ход: ${res.ochki}${dop}`];
});

// 1. Карточки 2–2048 и поле для настольной игры
const kartochkiPole = () => {
  const out = [...zagolovok('Настольная игра 2048: поле и карточки', 'вырежи карточки по рамке и играй на поле 4 × 4')];
  const px = 45;
  const py = 34;
  const k = 30;
  out.push(pole(px, py, 120, 120, '#f6f3e8', 0.6));
  for (let i = 1; i < 4; i++) {
    out.push(liniya(px + i * k, py, px + i * k, py + 120, 0.35, '#333'));
    out.push(liniya(px, py + i * k, px + 120, py + i * k, 0.35, '#333'));
  }
  out.push(levo('Вырежи карточки ниже (можно напечатать два листа для запаса двоек и четвёрок).', 12, 162, 4.3));

  const vals = [2, 2, 2, 2, 4, 4, 8, 8, 16, 16, 32, 32, 64, 128, 256, 512, 1024, 2048];
  const cv = ['#eee4da', '#ede0c8', '#f2b179', '#f59563', '#f67c5f', '#f65e3b', '#ffe27a', '#cfe3ff', '#dff3e4', '#ffd9e6'];
  const cols = 6;
  const cw = 30;
  const ch = 28;
  const gap = 2;
  const sx = 12;
  const sy = 169;
  vals.forEach((v, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = sx + col * (cw + gap);
    const y = sy + row * (ch + gap);
    const ci = Math.min(cv.length - 1, Math.max(0, Math.round(Math.log2(v)) - 1));
    out.push(pole(x, y, cw, ch, cv[ci], 0.35));
    out.push(T(String(v), x + cw / 2, y + ch / 2 + 2.5, v >= 1024 ? 6.2 : 7.8, { zhirno: true }));
    out.push(T(stepen2(Math.round(Math.log2(v))), x + cw / 2, y + ch - 3.5, 3.8, { c: '#444' }));
  });

  const p = abzac('Как играть: начни с двух карточек «2». В свой ход сдвинь все карточки в одну сторону (вверх, вниз, влево или вправо). Одинаковые карточки рядом складываются и меняются на карточку с удвоенным числом. После хода положи новую «2» в свободную клетку.', 12, 265, 186, 4.2);
  out.push(...p.chasti);
  return out;
};

// 2. Степени двойки – таблица (1..17)
const stepeniTablica = () => {
  const out = [...zagolovok('Степени двойки: таблица от 2¹ до 2¹⁷', 'для уроков математики, информатики и игры 2048')];
  const stroki = [
    ['Степень', 'Значение', 'Заметка для уроков и игры'],
    ...STEPENI.map((s) => [s.zapis, String(s.val), s.inf || 'удвоение предыдущего числа']),
  ];
  const t = tablica(12, 33, [28, 38, 120], 10.2, stroki, {
    shapka: 9.5,
    size: 4.4,
    levyy: [2],
    cveta: (i, j) => (i === 11 && j < 2 ? OTV : null),
  });
  out.push(...t.chasti);

  const y = t.niz + 8;
  out.push(levo('Как быстро считать степени двойки:', 12, y, 4.9, { zhirno: true, c: OTV }));
  const a1 = abzac('Чтобы найти следующую степень, просто умножь предыдущую на 2. Запомни две опоры: 2¹⁰ = 1024 (1 килобайт в двоичном счёте) и 2¹¹ = 2048 (главная цель игры).', 12, y + 6.5, 186, 4.3);
  out.push(...a1.chasti);
  const a2 = abzac('На поле 4 × 4 наибольшее теоретически возможное число равно 2¹⁷ = 131072. Чтобы добраться до 2048, нужно примерно 900–1000 ходов.', 12, a1.niz + 3, 186, 4.3);
  out.push(...a2.chasti);
  out.push(pole(12, a2.niz + 4, 186, 15, '#fff3c9', 0.35));
  out.push(T('1 байт = 8 бит; 1 КиБ = 1024 байта; 2048 байт = 2 КиБ = 16384 бита', 105, a2.niz + 13.3, 4.4, { zhirno: true }));
  return out;
};

// 3. Задачи «какой будет ряд после хода» (с ответами)
const zadachiList = (o) => {
  const out = zadaniya(
    'Какой будет ряд после хода в 2048',
    'помни правило: каждая плитка сливается только один раз за ход',
    zadachiData,
    { otvety: o, strok: 1, size: 4.3, verh: 34, shag: 7.8, shir: 172 }
  );
  out.push(pole(12, 261, 186, 18, '#fff3c9', 0.35));
  const tip = abzac(
    o
      ? 'Проверь правило: после сдвига сумма всех чисел в ряду не меняется, а очки прибавляются за каждое новое слияние.'
      : 'Подсказка: сначала мысленно убери нули и сдвинь числа к нужному краю. Затем сложи соседние одинаковые пары, по одной паре за раз.',
    16,
    268,
    156,
    4.2
  );
  out.push(...tip.chasti);
  return out;
};

// 4. Раскраска по степеням двойки (сетка 8×8)
const RASKRASKA = [
  [1, 1, 1, 2, 2, 1, 1, 1],
  [1, 2, 1, 3, 3, 1, 2, 1],
  [1, 3, 3, 4, 4, 3, 3, 1],
  [1, 3, 4, 5, 5, 4, 3, 1],
  [1, 3, 4, 5, 5, 4, 3, 1],
  [1, 2, 3, 4, 4, 3, 2, 1],
  [1, 1, 2, 2, 2, 2, 1, 1],
  [1, 1, 1, 2, 2, 1, 1, 1],
];
const VAL_MAP = { 1: '2¹', 2: '2²', 3: '2³', 4: '2⁴', 5: '2⁵' };
const COLOR_NAME = {
  1: ['2', 'голубой', '#dbeafe'],
  2: ['4', 'жёлтый', '#fef08a'],
  3: ['8', 'оранжевый', '#fed7aa'],
  4: ['16', 'розовый', '#fbcfe8'],
  5: ['32', 'зелёный', '#bbf7d0'],
};

const raskraskaList = (o) => {
  const out = [...zagolovok(o ? 'Раскраска по степеням двойки: ответ' : 'Раскраска по степеням двойки', o ? '' : 'вычисли степень двойки в каждой клетке и раскрась её нужным цветом')];
  const sx = 25;
  const sy = 36;
  const k = 20;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const code = RASKRASKA[r][c];
      const fill = o ? COLOR_NAME[code][2] : '#ffffff';
      out.push(pole(sx + c * k, sy + r * k, k, k, fill, 0.35));
      out.push(T(VAL_MAP[code], sx + c * k + k / 2, sy + r * k + k / 2 + 2.2, 6, { c: o ? '#333' : '#222' }));
    }
  }
  const ly = sy + 8 * k + 12;
  out.push(levo('Ключ к раскраске:', 12, ly, 5.2, { zhirno: true, c: OTV }));
  const legendRows = [
    ['Ответ', 'Степень', 'Цвет'],
    ...[1, 2, 3, 4, 5].map((c) => [COLOR_NAME[c][0], VAL_MAP[c], COLOR_NAME[c][1]]),
  ];
  const lt = tablica(12, ly + 6, [44, 44, 98], 10.5, legendRows, {
    shapka: 9.5,
    size: 4.5,
    levyy: [2],
  });
  out.push(...lt.chasti);
  const footNote = abzac(
    o
      ? 'Проверь себя: в центре получился зелёный квадрат из плиток 2⁵ = 32, вокруг него розовая рамка 16 и оранжевая корона 8.'
      : 'Совет: сначала подпиши ответы карандашом в углу клеток, а потом закрашивай по цветам от самого светлого к яркому.',
    12,
    lt.niz + 8,
    186,
    4.4
  );
  out.push(...footNote.chasti);
  return out;
};

export const NABORY = {
  dvatysh: nabor(
    'igra-2048',
    [
      {
        id: 'kartochki-pole',
        n: 'Настольная игра 2048: поле и карточки',
        alt: 'поле 4 на 4 и карточки от 2 до 2048 для вырезания',
        t: 'Поле 4 × 4 и карточки 2–2048',
        listy: listy(kartochkiPole),
      },
      {
        id: 'stepeni-tablica',
        n: 'Степени двойки: таблица от 1 до 17',
        alt: 'таблица степеней двойки с заметками про байты и игру 2048',
        t: 'Таблица степеней двойки 2¹–2¹⁷',
        listy: listy(stepeniTablica),
      },
      {
        id: 'zadachi-ryad',
        n: 'Задачи: какой будет ряд после хода в 2048',
        alt: 'двенадцать задач на сдвиг ряда и лист ответов',
        t: 'Какой будет ряд после хода (с ответами)',
        listy: dva(zadachiList),
      },
      {
        id: 'raskraska',
        n: 'Раскраска по степеням двойки',
        alt: 'сетка 8 на 8 со степенями двойки и ключом цветов',
        t: 'Раскраска 2¹–2⁵ (с ответом)',
        listy: dva(raskraskaList),
      },
    ],
    [0, 1, 2, '#b30062'],
    [
      'Игра 2048',
      'карточки, степени и задачи',
      `<rect x="26" y="20" width="32" height="32" rx="4" fill="#eee4da" stroke="#222" stroke-width="1.6"/>${text('2', 42, 42, 16, 'b')}<rect x="62" y="20" width="32" height="32" rx="4" fill="#f59563" stroke="#222" stroke-width="1.6"/>${text('16', 78, 42, 14, 'b')}<rect x="26" y="56" width="68" height="22" rx="4" fill="#ffe27a" stroke="#222" stroke-width="1.6"/>${text('2048', 60, 72, 13, 'b')}`,
    ]
  ),
};
