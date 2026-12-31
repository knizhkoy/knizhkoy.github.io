// Листы А4 для страницы «Змейка»: поле на бумаге, задачи «напиши команды» (2 уровня), лабиринт для малышей, раскраска по клеткам.
import { ZADACHI, naytiReshenie, tekstKomand } from '../../site/js/engine/zmey.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const setka = (x, y, cols, rows, k, c = '#6e8ba8', lw = 0.25) => [
  ...Array.from({ length: cols + 1 }, (_, i) => liniya(x + i * k, y, x + i * k, y + rows * k, lw, c)),
  ...Array.from({ length: rows + 1 }, (_, i) => liniya(x, y + i * k, x + cols * k, y + i * k, lw, c)),
];

const krug = (cx, cy, r, fill, stroke = '#222', lw = 0.35) => ({
  d: `M${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}Z`,
  m: [0, 0, 1],
  fill,
  stroke,
  lw,
});

// 1. Поле 10 × 10 и фишки для игры на бумаге вдвоём
function listBumaga() {
  const out = [...zagolovok('Змейка на бумаге: поле и фишки', 'распечатай лист, вырежи фишки внизу и играй вдвоём')];
  const [x0, y0, k] = [25, 34, 16];
  out.push(pole(x0, y0, 10 * k, 10 * k, '#f7fbf2', 0.6));
  out.push(...setka(x0, y0, 10, 10, k, '#7a9e6d', 0.28));
  // Подписи столбцов и строк (не ложатся на линии)
  for (let i = 0; i < 10; i++) {
    out.push(T(String(i + 1), x0 + i * k + k / 2, y0 - 2.5, 4.2, { c: '#444' }));
    out.push(T(String.fromCharCode(1040 + i), x0 - 4.5, y0 + i * k + k / 2 + 1.5, 4.2, { c: '#444' }));
  }

  out.push(levo('Вырежи фишки и плоды (по 12 мм):', 12, 206, 4.6, { zhirno: true }));
  // Голова и сегменты змейки (Коля)
  const fy = 214;
  out.push(levo('Змейка 1:', 12, fy + 6, 4.2, { zhirno: true }));
  for (let i = 0; i < 6; i++) {
    const fx = 38 + i * 16;
    out.push(pole(fx, fy, 12, 12, i === 0 ? '#1b5e20' : '#4caf50', 0.4));
    if (i === 0) out.push(krug(fx + 9, fy + 4, 1.3, '#fff'), krug(fx + 9, fy + 8, 1.3, '#fff'));
  }
  // Вторая змейка (Лена)
  const fy2 = 232;
  out.push(levo('Змейка 2:', 12, fy2 + 6, 4.2, { zhirno: true }));
  for (let i = 0; i < 6; i++) {
    const fx = 38 + i * 16;
    out.push(pole(fx, fy2, 12, 12, i === 0 ? '#2a5db0' : '#6ea8fe', 0.4));
    if (i === 0) out.push(krug(fx + 9, fy2 + 4, 1.3, '#fff'), krug(fx + 9, fy2 + 8, 1.3, '#fff'));
  }
  // Яблоки, груши и сливы
  const fy3 = 250;
  out.push(levo('Плоды:', 12, fy3 + 7, 4.2, { zhirno: true }));
  for (let i = 0; i < 8; i++) {
    const fx = 38 + i * 16;
    const c = i < 4 ? '#e53935' : i < 6 ? '#a8cf3b' : '#7c3fa0';
    out.push(pole(fx, fy3, 12, 12, '#fff', 0.35), krug(fx + 6, fy3 + 6.5, 3.8, c, '#222', 0.3));
  }
  const prav = abzac(
    'Правила: поставьте по 3 фишки на разные края. Ходите по очереди на 1 клетку. Кто первым съест 5 плодов и не заденет стену или хвост, тот победил.',
    12, 270, 172, 4.2, { c: '#333' },
  );
  out.push(...prav.chasti);
  return out;
}

// 2. Задачи «Напиши команды» – два уровня с ответами (ширина вопросов <= 172 мм)
const miniSetka = (z, x, y, k) => {
  const out = [pole(x, y, z.n * k, z.n * k, '#eef6e8', 0.45), ...setka(x, y, z.n, z.n, k, '#90a884', 0.2)];
  for (const [wx, wy] of z.steny) out.push(pole(x + wx * k + 0.5, y + wy * k + 0.5, k - 1, k - 1, '#6e655f', 0.2));
  for (const [ax, ay] of z.yabloki) out.push(krug(x + ax * k + k / 2, y + ay * k + k / 2, k * 0.3, '#e53935', '#222', 0.22));
  const [sx, sy] = z.start;
  out.push(pole(x + sx * k + 0.8, y + sy * k + 0.8, k - 1.6, k - 1.6, '#1b5e20', 0.25));
  return out;
};

const DIR_SLOVO = ['вправо', 'вниз', 'влево', 'вверх'];

const listKomandy = (uroven, idy) => (otv) => {
  const nazv = uroven === 1 ? 'Напиши команды: уровень 1' : 'Напиши команды: уровень 2';
  const pod = otv ? '' : 'команды: вперёд, направо, налево (зелёный – старт, красный – яблоко)';
  const out = [...zagolovok(otv ? `${nazv}: ответы` : nazv, pod)];
  const vybr = idy.map((id) => ZADACHI.find((z) => z.id === id));
  let y = 35;
  vybr.forEach((z, i) => {
    const res = naytiReshenie(z);
    const opis = `№${i + 1}. ${z.nazv}. Старт смотрит ${DIR_SLOVO[z.start[2]]}. Дойди до ${z.yabloki.length === 1 ? 'яблока' : 'всех яблок'}.`;
    const poleW = z.n * 5.2;
    out.push(...miniSetka(z, 12, y, 5.2));
    const tx = 12 + poleW + 6;
    const tw = Math.min(172, 196 - tx);
    const a = abzac(opis, tx, y + 4.5, tw, 4.3, { zhirno: true });
    out.push(...a.chasti);
    if (otv) {
      const b = abzac(`Ответ (${res.length} шагов): ${tekstKomand(res)}.`, tx, a.niz + 2, tw, 4.2, { zhirno: true, c: OTV });
      out.push(...b.chasti);
      y = Math.max(y + z.n * 5.2, b.niz) + 8;
    } else {
      const ly = Math.max(a.niz + 4, y + 15);
      out.push(liniya(tx, ly, 196, ly, 0.25, '#888'));
      out.push(liniya(tx, ly + 8, 196, ly + 8, 0.25, '#888'));
      y = Math.max(y + z.n * 5.2, ly + 10) + 8;
    }
  });
  // Нижняя памятка, чтобы лист был заполнен до ~275 мм
  const podskazkaY = Math.max(y + 4, 260);
  out.push(...abzac('Подсказка: «вперёд» двигает на 1 клетку, «направо» и «налево» только поворачивают змейку на месте.', 12, Math.min(podskazkaY, 276), 172, 4.2, { c: '#444' }).chasti);
  return out;
};

// 3. Лабиринт-змейка для малышей с ответом
const LAB_STENY = [
  [1, 0], [1, 1], [1, 2], [1, 3], [1, 5], [1, 6], [1, 7],
  [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 7], [3, 8],
  [5, 0], [5, 2], [5, 3], [5, 5], [5, 6], [5, 7], [5, 8],
  [7, 1], [7, 2], [7, 4], [7, 5], [7, 7], [7, 8],
  [8, 4], [9, 1],
  [3, 0], [7, 0], [5, 4], [7, 6], [3, 9], [5, 9], [7, 9], [1, 8], [1, 9], [9, 2], [8, 6], [8, 8],
];
const LAB_PUT = [
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 5], [2, 6],
  [3, 6], [4, 6], [4, 5], [4, 4], [4, 3], [4, 2], [4, 1], [5, 1], [6, 1],
  [6, 2], [6, 3], [7, 3], [8, 3], [9, 3], [9, 4], [9, 5],
  [9, 6], [9, 7], [9, 8], [9, 9],
];

const listLabirint = (otv) => {
  const out = [...zagolovok(otv ? 'Лабиринт-змейка: ответ' : 'Лабиринт-змейка для малышей', otv ? '' : 'проведи змейку от старта до яблока, не задевая серые камни')];
  const [x0, y0, k] = [20, 40, 17];
  out.push(pole(x0, y0, 10 * k, 10 * k, '#f7fbf2', 0.6));
  out.push(...setka(x0, y0, 10, 10, k, '#a2b99a', 0.25));
  for (const [wx, wy] of LAB_STENY) out.push(pole(x0 + wx * k + 1, y0 + wy * k + 1, k - 2, k - 2, '#7d7570', 0.35));
  if (otv) {
    for (let i = 0; i < LAB_PUT.length - 1; i++) {
      const [ax, ay] = LAB_PUT[i];
      const [bx, by] = LAB_PUT[i + 1];
      out.push(liniya(x0 + ax * k + k / 2, y0 + ay * k + k / 2, x0 + bx * k + k / 2, y0 + by * k + k / 2, 1.4, OTV));
    }
  }
  out.push(pole(x0 + 2, y0 + 2, k - 4, k - 4, '#1b5e20', 0.45));
  out.push(T('С', x0 + k / 2, y0 + k / 2 + 2.2, 6, { c: '#fff' }));
  out.push(krug(x0 + 9 * k + k / 2, y0 + 9 * k + k / 2, k * 0.34, '#e53935', '#222', 0.4));
  out.push(...abzac(otv ? 'Верный маршрут показан розовой линией. Посчитай, сколько клеток прошла змейка.' : 'Коля и Оля спорят, кто быстрее найдёт путь. Нарисуй линию карандашом от зелёного квадрата к красному яблоку.', 12, 224, 172, 4.5).chasti);
  out.push(...tablica(12, 246, [86, 86], 11, [['Кто прошёл', 'Сколько шагов'], ['Катя', ''], ['Миша', '']], { shapka: 9, size: 4.4 }).chasti);
  return out;
};

// 4. Раскраска по клеткам «Змейка»
const RASK_SETKA = [
  '0000000000',
  '0011100030',
  '0121210333',
  '0111110030',
  '0000110000',
  '0011110000',
  '0110000000',
  '0111111000',
  '0000001100',
  '0000000000',
];
function listRaskraska() {
  const out = [...zagolovok('Раскраска по клеткам: змейка', 'раскрась каждую клетку в цвет её цифры')];
  const [x0, y0, k] = [25, 42, 16];
  out.push(pole(x0, y0, 10 * k, 10 * k, '#fff', 0.6));
  out.push(...setka(x0, y0, 10, 10, k, '#7a8f7a', 0.3));
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const ch = RASK_SETKA[r][c];
      out.push(T(ch, x0 + c * k + k / 2, y0 + r * k + k / 2 + 2.2, 6, { c: '#555' }));
    }
  }
  const leg = tablica(25, 214, [32, 32, 32, 32], 12, [
    ['0', '1', '2', '3'],
    ['белый', 'зелёный', 'чёрный', 'красный'],
  ], { shapka: 10, levyy: [], size: 4.5 }).chasti;
  out.push(...leg);
  out.push(...abzac('Если раскрасить всё верно, получится весёлая зелёная змейка, которая ползёт за красным яблоком. Раскрась фон голубым или оставь белым.', 25, 248, 160, 4.4).chasti);
  out.push(levo('Имя: ___________________     Дата: _______________', 25, 274, 4.4, { c: '#444' }));
  return out;
}

const zmey = nabor(
  'zmeyka',
  [
    { id: 'bumaga', n: 'Змейка на бумаге: поле и фишки', alt: 'поле 10 на 10 и вырезные фишки змеек и плодов', t: 'Поле и фишки для игры вдвоём', listy: listy(listBumaga) },
    { id: 'komandy-1', n: 'Змейка: напиши команды (уровень 1)', alt: 'пять простых задач на программирование змейки с ответами', t: 'Задачи «команды», уровень 1', listy: dva(listKomandy(1, [1, 3, 7, 9, 13])) },
    { id: 'komandy-2', n: 'Змейка: напиши команды (уровень 2)', alt: 'пять задач с препятствиями и несколькими яблоками с ответами', t: 'Задачи «команды», уровень 2', listy: dva(listKomandy(2, [21, 23, 25, 27, 32])) },
    { id: 'labirint', n: 'Лабиринт-змейка для малышей', alt: 'простой лабиринт 10 на 10 до яблока с листом ответа', t: 'Лабиринт для малышей с ответом', listy: dva(listLabirint) },
    { id: 'raskraska', n: 'Раскраска по клеткам «Змейка»', alt: 'поле 10 на 10 с цифрами для раскрашивания змейки и яблока', t: 'Раскраска по клеткам', listy: listy(listRaskraska) },
  ],
  [0, 1, 3, '#1d7a37'],
  ['Змейка', 'поле, команды, лабиринт', `<rect x="20" y="20" width="80" height="58" rx="6" fill="#eef6e8" stroke="#222" stroke-width="1.8"/><path d="M30 58H58V38H74" fill="none" stroke="#1b5e20" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="88" cy="38" r="6" fill="#e53935" stroke="#222" stroke-width="1.4"/>${text('15 × 15', 60, 72, 8.5, 'b')}`],
);

export const NABORY = { zmey };
