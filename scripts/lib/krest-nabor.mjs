// Наборы листов А4 для страницы «Крестики-нолики» (6 наборов).
import { izStroki, imyaKletki } from '../../site/js/engine/krest.js';
import { ZADACHI_VYIGRYSH } from '../../site/js/engine/krest-slova.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
const SER = '#777777';
const SIN = '#1f5fae';

/** Рисует квадратное игровое поле n × n с координатами (при желании) и фигурами. */
function risovatPole(x, y, size, n, kletki = [], { lw = 0.45, color = '#222', marks = true, otvIdx = -1, otvZnak = '', coord = false, fSize } = {}) {
  const out = [];
  const step = size / n;
  const fs = fSize ?? Math.max(3.6, step * 0.62);
  out.push(pole(x, y, size, size, '#fff', lw * 1.3));
  for (let i = 1; i < n; i++) {
    out.push(liniya(x + i * step, y, x + i * step, y + size, lw, color));
    out.push(liniya(x, y + i * step, x + size, y + i * step, lw, color));
  }
  if (coord && n <= 9) {
    const bukvy = 'ABCDEFGHI';
    for (let i = 0; i < n; i++) {
      out.push(T(bukvy[i], x + i * step + step / 2, y - 1.5, 3.2, { c: SER }));
      out.push(T(String(i + 1), x - 2.6, y + i * step + step / 2 + 1.1, 3.2, { c: SER }));
    }
  }
  if (marks && kletki.length) {
    for (let i = 0; i < kletki.length; i++) {
      const v = kletki[i];
      if (!v) continue;
      const r = Math.floor(i / n);
      const c = i % n;
      const cx = x + c * step + step / 2;
      const cy = y + r * step + step / 2 + fs * 0.34;
      out.push(T(v === 'X' ? '×' : '○', cx, cy, fs, { c: v === 'X' ? OTV : SIN }));
    }
  }
  if (otvIdx >= 0 && otvZnak) {
    const r = Math.floor(otvIdx / n);
    const c = otvIdx % n;
    out.push(pole(x + c * step + 0.5, y + r * step + 0.5, step - 1, step - 1, '#fff3c9', 0));
    out.push(T(otvZnak === 'X' ? '×' : '○', x + c * step + step / 2, y + r * step + step / 2 + fs * 0.34, fs, { c: OTV }));
  }
  return out;
}

/** Рисует поле 3×3 с короткими арифметическими примерами внутри клеток. */
function polePrimery(x, y, size, primery, otvety, pokazOtv) {
  const out = [];
  const step = size / 3;
  out.push(pole(x, y, size, size, '#fff', 0.6));
  for (let i = 1; i < 3; i++) {
    out.push(liniya(x + i * step, y, x + i * step, y + size, 0.4, '#222'));
    out.push(liniya(x, y + i * step, x + size, y + i * step, 0.4, '#222'));
  }
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const cx = x + c * step + step / 2;
    const cy = y + r * step + step / 2;
    if (pokazOtv) {
      out.push(T(primery[i], cx, cy - 2.2, 4.4, { c: '#444' }));
      out.push(T(`= ${otvety[i]}`, cx, cy + 5.2, 5.2, { c: OTV }));
    } else {
      out.push(T(primery[i], cx, cy + 1.8, 5.2, { c: '#222' }));
    }
  }
  return out;
}

/** 1. Поля 3 × 3 (12 на листе). */
const listPolya3 = () => {
  const out = [...zagolovok('Крестики-нолики: 12 полей 3 × 3', 'играй с другом или решай партии; побеждает тот, кто первым соберёт три в ряд')];
  const cols = 3;
  const rows = 4;
  const size = 46;
  const gapX = 16;
  const gapY = 14;
  const startX = 12 + (186 - (cols * size + (cols - 1) * gapX)) / 2;
  const startY = 34;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const n = r * cols + c + 1;
      const x = startX + c * (size + gapX);
      const y = startY + r * (size + gapY);
      out.push(levo(`Партия ${n}`, x, y - 2.2, 4.2, { zhirno: true, c: '#333' }));
      out.push(...risovatPole(x, y, size, 3, [], { lw: 0.55 }));
    }
  }
  out.push(levo('Счёт:   Крестики _______    Нолики _______    Ничьи _______', 12, 276, 4.6, { zhirno: true }));
  return out;
};

/** 2. Большое поле 15 × 15 и 20 × 20 (2 листа). */
const listBolshoe = (n, nazv, pod) => () => {
  const out = [...zagolovok(nazv, pod)];
  const size = 180;
  const x = (210 - size) / 2;
  const y = 36;
  out.push(...risovatPole(x, y, size, n, [], { lw: 0.3, color: '#446' }));
  // Подписи сверху и снизу
  out.push(levo('Игрок ×: __________________________', 15, 229, 4.4));
  out.push(levo('Игрок ○: __________________________', 112, 229, 4.4));
  out.push(...abzac('Правило: ходите по очереди и ставьте один знак в пустую клетку. Выигрывает тот, кто первым соберёт пять своих знаков подряд по горизонтали, вертикали или диагонали.', 15, 240, 180, 4.4).chasti);
  out.push(levo('Подсказка: следи за открытой тройкой (три знака в ряд с пустыми краями) – это почти победа.', 15, 268, 4.2, { c: '#444' }));
  out.push(levo('Победитель: ________________________    Число ходов: ________', 15, 279, 4.4));
  return out;
};

/** 3. Памятка «Как не проиграть». */
const listPamyatka = () => {
  const out = [...zagolovok('Памятка: как не проиграть в крестики-нолики', 'четыре простых правила для поля 3 × 3')];
  let y = 36;

  // Правило 1: ходы с показом трёх стартовых полей
  out.push(levo('1. Если ты ходишь первым (крестики)', 12, y, 5.2, { zhirno: true, c: OTV }));
  y += 6;
  const p1 = [
    ['X........', 'Лучше угол или центр'],
    ['....X....', 'Центр: 4 линии'],
    ['.X.......', 'Край слабее угла'],
  ];
  p1.forEach(([s, cap], i) => {
    const x = 14 + i * 62;
    out.push(...risovatPole(x, y, 42, 3, [...s].map((c) => (c === '.' ? '' : c)), { lw: 0.45 }));
    out.push(T(cap, x + 21, y + 48, 4.2, { c: '#333' }));
  });
  y += 58;

  // Правило 2: ответ ноликами
  out.push(levo('2. Если ты ходишь вторым (нолики)', 12, y, 5.2, { zhirno: true, c: OTV }));
  y += 6;
  const p2 = [
    ['X...O....', 'Угол → займи центр'],
    ['O...X....', 'Центр → займи угол'],
    ['.X..O....', 'Край → займи центр'],
  ];
  p2.forEach(([s, cap], i) => {
    const x = 14 + i * 62;
    out.push(...risovatPole(x, y, 42, 3, [...s].map((c) => (c === '.' ? '' : c)), { lw: 0.45 }));
    out.push(T(cap, x + 21, y + 48, 4.2, { c: '#333' }));
  });
  y += 58;

  // Правило 3: порядок проверки
  out.push(levo('3. Что проверять перед каждым ходом', 12, y, 5.2, { zhirno: true, c: OTV }));
  y += 8;
  const pravila = [
    'Шаг 1. Есть ли у тебя два знака в ряд? Поставь третий и выиграй сразу.',
    'Шаг 2. Есть ли у соперника два знака в ряд? Перекрой эту линию.',
    'Шаг 3. Поищи вилку – клетку, которая создаст сразу две угрозы.',
    'Шаг 4. Займи центр, а если он занят – свободный угол.',
  ];
  for (const s of pravila) {
    const a = abzac(s, 16, y, 180, 4.6);
    out.push(...a.chasti);
    y = a.niz + 2;
  }

  y += 4;
  out.push(pole(12, y, 186, 46, '#fff3c9', 0.4));
  out.push(levo('Помни о силе клеток (поле 3 × 3):', 18, y + 9, 4.8, { zhirno: true }));
  const a1 = abzac('• Центр B2 входит в 4 выигрышные линии – самая сильная клетка.', 18, y + 18, 174, 4.4);
  const a2 = abzac('• Углы A1, C1, A3, C3 входят в 3 линии – вторые по силе.', 18, a1.niz + 2, 174, 4.4);
  const a3 = abzac('• Края B1, A2, C2, B3 входят только в 2 линии.', 18, a2.niz + 2, 174, 4.4);
  out.push(...a1.chasti, ...a2.chasti, ...a3.chasti);

  out.push(levo('Если оба игрока не ошибаются, партия 3 × 3 всегда заканчивается вничью.', 12, 276, 4.4, { c: '#444' }));
  return out;
};

/** 4. Найди выигрыш: уровень 1 (3×3 в 1 ход) и уровень 2 (вилка 3×3) с ответами. */
const zad3Lvl1 = ZADACHI_VYIGRYSH.filter((z) => z.razmer === 3 && z.uroven === 1).slice(0, 6);
const zad3Lvl2 = ZADACHI_VYIGRYSH.filter((z) => z.razmer === 3 && z.uroven === 2).slice(0, 6);

const listNaydi = (spisok, nazv, pod) => (pokazOtv) => {
  const out = [...zagolovok(pokazOtv ? `${nazv}: ответы` : nazv, pokazOtv ? 'ответ отмечен жёлтой клеткой' : pod)];
  const cols = 2;
  const size = 54;
  const startX = 24;
  const gapX = 54;
  const startY = 38;
  const gapY = 23;
  spisok.forEach((z, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (size + gapX);
    const y = startY + r * (size + gapY);
    const { pole: p } = izStroki(z.pole);
    out.push(levo(`${i + 1}. Ход «${z.hod === 'X' ? '×' : '○'}»`, x, y - 6.2, 4.2, { zhirno: true }));
    out.push(...risovatPole(x, y, size, 3, p, { lw: 0.45, coord: true, otvIdx: pokazOtv ? z.otvet : -1, otvZnak: z.hod }));
    if (pokazOtv) {
      out.push(levo(`Ответ: ${imyaKletki(z.otvet, 3)}`, x, y + size + 7, 4.4, { zhirno: true, c: OTV }));
    } else {
      out.push(levo('Ответ: _______', x, y + size + 7, 4.2, { c: '#444' }));
    }
  });
  out.push(levo('Запиши координату клетки, например: B2.', 12, 276, 4.2, { c: '#444' }));
  return out;
};

/** 5. Крестики-нолики с примерами (сложение и таблица умножения, 6 полей). */
const POLYA_PRIMEROV = [
  { nazv: 'Сложение до 20 (поле 1)', p: ['7 + 8', '9 + 6', '5 + 9', '8 + 4', '6 + 7', '9 + 5', '4 + 9', '8 + 8', '7 + 6'], o: [15, 15, 14, 12, 13, 14, 13, 16, 13] },
  { nazv: 'Сложение до 20 (поле 2)', p: ['9 + 9', '6 + 8', '7 + 9', '8 + 5', '5 + 7', '9 + 4', '6 + 9', '8 + 7', '4 + 8'], o: [18, 14, 16, 13, 12, 13, 15, 15, 12] },
  { nazv: 'Сложение и вычитание (поле 3)', p: ['14 − 6', '8 + 9', '16 − 7', '12 − 5', '9 + 8', '15 − 8', '13 − 4', '7 + 7', '17 − 9'], o: [8, 17, 9, 7, 17, 7, 9, 14, 8] },
  { nazv: 'Умножение на 2–5 (поле 4)', p: ['3 · 4', '2 · 7', '5 · 6', '4 · 5', '3 · 8', '2 · 9', '5 · 7', '4 · 6', '3 · 9'], o: [12, 14, 30, 20, 24, 18, 35, 24, 27] },
  { nazv: 'Умножение на 6–7 (поле 5)', p: ['6 · 4', '7 · 3', '6 · 6', '7 · 5', '6 · 8', '7 · 4', '6 · 7', '7 · 8', '6 · 9'], o: [24, 21, 36, 35, 48, 28, 42, 56, 54] },
  { nazv: 'Умножение на 8–9 (поле 6)', p: ['8 · 4', '9 · 3', '8 · 7', '9 · 5', '8 · 8', '9 · 6', '8 · 9', '9 · 7', '9 · 9'], o: [32, 27, 56, 45, 64, 54, 72, 63, 81] },
];

const listPrimery = (pokazOtv) => {
  const out = [...zagolovok(pokazOtv ? 'Крестики-нолики с примерами: ответы' : 'Крестики-нолики с примерами', pokazOtv ? 'проверь себя по ответам ниже' : 'чтобы поставить крестик или нолик, сначала реши пример в клетке')];
  const cols = 2;
  const size = 66;
  const startX = 24;
  const gapX = 30;
  const startY = 39;
  const gapY = 14;
  POLYA_PRIMEROV.forEach((pf, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (size + gapX);
    const y = startY + r * (size + gapY);
    out.push(levo(pf.nazv, x, y - 2.6, 4.2, { zhirno: true, c: '#333' }));
    out.push(...polePrimery(x, y, size, pf.p, pf.o, pokazOtv));
  });
  out.push(levo('Играйте вдвоём: верный ответ – можно поставить свой знак (× или ○).', 12, 276, 4.4, { c: '#444' }));
  return out;
};

/** 6. Доска и фишки для вырезания для малышей (с 4 лет). */
const listMalyshi = () => {
  const out = [...zagolovok('Доска и фишки для малышей', 'вырежи фишки и играй много раз')];
  // Большая доска 3×3
  const size = 144;
  const x = (210 - size) / 2;
  const y = 34;
  out.push(...risovatPole(x, y, size, 3, [], { lw: 1.0, color: '#222' }));

  // Пунктирные фишки для вырезания (2 ряда по 5 = 10 фишек: 5 крестиков + 5 ноликов)
  out.push(levo('Вырежи фишки по линиям:', 12, 194, 4.8, { zhirno: true, c: OTV }));
  const fs = 30;
  const gap = 7;
  const fx0 = (210 - (5 * fs + 4 * gap)) / 2;
  for (let i = 0; i < 5; i++) {
    const fx = fx0 + i * (fs + gap);
    // Ряд крестиков
    out.push({ d: `M${fx} 201h${fs}v${fs}h${-fs}Z`, m: [0, 0, 1], fill: '#fff3c9', stroke: '#444', lw: 0.45 });
    out.push(T('×', fx + fs / 2, 201 + fs / 2 + 6.5, 19, { c: OTV }));
    // Ряд ноликов
    out.push({ d: `M${fx} 238h${fs}v${fs}h${-fs}Z`, m: [0, 0, 1], fill: '#e8f1ff', stroke: '#444', lw: 0.45 });
    out.push(T('○', fx + fs / 2, 238 + fs / 2 + 6.5, 19, { c: SIN }));
  }
  out.push(levo('Совет: наклей лист на картон, чтобы фишки дольше служили.', 12, 279, 4.4, { c: '#444' }));
  return out;
};

export const NABORY = {
  krest: nabor(
    'krestiki-noliki',
    [
      { id: 'polya-3x3', n: 'Крестики-нолики: 12 полей 3 × 3 для печати', alt: 'двенадцать пустых полей три на три со строкой для счёта', t: '12 полей 3 × 3 на одном листе', listy: listy(listPolya3) },
      { id: 'bolshoe-pole', n: 'Большие поля 15 × 15 и 20 × 20 для пяти в ряд', alt: 'сетки пятнадцать на пятнадцать и двадцать на двадцать', t: 'Поля 15 × 15 и 20 × 20 (пять в ряд)', listy: listy(listBolshoe(15, 'Поле 15 × 15 для игры пять в ряд', 'классический размер поля для игры «пять в ряд»'), listBolshoe(20, 'Поле 20 × 20 для игры пять в ряд', 'большой лист для долгой партии')) },
      { id: 'pamyatka', n: 'Памятка: как не проиграть в крестики-нолики', alt: 'правила первых ходов, ответ ноликами и сила клеток', t: 'Памятка «Как не проиграть»', listy: listy(listPamyatka) },
      { id: 'naydi-vyigrysh-1', n: 'Найди выигрыш (уровень 1): 6 задач с ответами', alt: 'шесть положений три на три, победа в один ход', t: 'Найди выигрыш: уровень 1, с ответами', listy: dva(listNaydi(zad3Lvl1, 'Найди выигрыш (уровень 1)', 'найди единственный ход, чтобы сразу собрать три в ряд')) },
      { id: 'naydi-vyigrysh-2', n: 'Найди выигрыш (уровень 2): вилки с ответами', alt: 'шесть сложных положений три на три с единственным выигрышным ходом', t: 'Найди выигрыш: уровень 2, с ответами', listy: dva(listNaydi(zad3Lvl2, 'Найди выигрыш (уровень 2)', 'найди единственный ход, ведущий к победе через вилку')) },
      { id: 's-primerami', n: 'Крестики-нолики с примерами: сложение и умножение', alt: 'шесть полей с примерами на сложение и таблицу умножения', t: '6 полей с примерами и ответами', listy: dva(listPrimery) },
      { id: 'dlya-malyshey', n: 'Доска и фишки для малышей для вырезания', alt: 'большое поле три на три и десять фишек для вырезания', t: 'Доска и фишки для малышей', listy: listy(listMalyshi) },
    ],
    [0, 3, 2, '#b30062'],
    [
      'Крестики-нолики',
      'поля, памятка и задачи',
      `<path d="M22 28H98M22 50H98M47 16V68M73 16V68" stroke="#222" stroke-width="2"/><text x="35" y="45" font-size="16" font-weight="700" fill="#b30062" text-anchor="middle">×</text><text x="60" y="45" font-size="16" font-weight="700" fill="#1f5fae" text-anchor="middle">○</text><text x="60" y="65" font-size="16" font-weight="700" fill="#b30062" text-anchor="middle">×</text><text x="85" y="65" font-size="16" font-weight="700" fill="#1f5fae" text-anchor="middle">○</text>`,
    ],
  ),
};
