// Словари, склонения, генератор случайных чисел и рисование простых фигур для задач 1 класса.

export const KLASS = 1;

export const TEMY = [
  ['summa', 'На сумму'],
  ['ostatok', 'На остаток'],
  ['bolshe', 'На … больше'],
  ['menshe', 'На … меньше'],
  ['sravnenie', 'На сколько больше или меньше'],
  ['slag', 'Неизвестное слагаемое'],
  ['bylo', 'Сколько было сначала'],
  ['dve', 'Часть и целое'],
  ['dva', 'В два действия'],
  ['logika', 'Логические и на внимание'],
];

export const VSE_TEMY = Object.fromEntries(TEMY);

export const UROVNI = [
  [5, 'До 5'],
  [10, 'До 10'],
  [20, 'До 20 (с переходом через десяток)'],
];

/** Только разрешённые имена. */
export const MALCHIKI = ['Коля', 'Петя', 'Миша', 'Игорь'];
export const DEVOCHKI = ['Лена', 'Оля', 'Катя', 'Света'];
export const DETI = [
  ['Коля', 'm'],
  ['Лена', 'f'],
  ['Петя', 'm'],
  ['Оля', 'f'],
  ['Миша', 'm'],
  ['Катя', 'f'],
  ['Света', 'f'],
  ['Игорь', 'm'],
];

/** Имя в родительном падеже (у кого?). */
export const ROD = {
  Коля: 'Коли',
  Лена: 'Лены',
  Петя: 'Пети',
  Оля: 'Оли',
  Миша: 'Миши',
  Катя: 'Кати',
  Света: 'Светы',
  Игорь: 'Игоря',
};

/** Имя в дательном падеже (кому?). */
export const DAT = {
  Коля: 'Коле',
  Лена: 'Лене',
  Петя: 'Пете',
  Оля: 'Оле',
  Миша: 'Мише',
  Катя: 'Кате',
  Света: 'Свете',
  Игорь: 'Игорю',
};

/** Глаголы прошедшего времени по роду. */
export const GLAG = {
  m: {
    nash: 'нашёл',
    kup: 'купил',
    prin: 'принёс',
    otd: 'отдал',
    siel: 'съел',
    pod: 'подарил',
    vzyal: 'взял',
    pol: 'положил',
    sob: 'собрал',
    dal: 'дал',
    naris: 'нарисовал',
    vyrez: 'вырезал',
    posad: 'посадил',
    slozh: 'сложил',
    proch: 'прочитал',
    ust: 'устал',
    sdel: 'сделал',
    zapus: 'запустил',
    poim: 'поймал',
    poter: 'потерял',
    slez: 'сплёл',
    nakl: 'наклеил',
    vyp: 'выпустил',
    nalil: 'налил',
    spryat: 'спрятал',
    privez: 'привёз',
    sosh: 'сосчитал',
    poluch: 'получил',
  },
  f: {
    nash: 'нашла',
    kup: 'купила',
    prin: 'принесла',
    otd: 'отдала',
    siel: 'съела',
    pod: 'подарила',
    vzyal: 'взяла',
    pol: 'положила',
    sob: 'собрала',
    dal: 'дала',
    naris: 'нарисовала',
    vyrez: 'вырезала',
    posad: 'посадила',
    slozh: 'сложила',
    proch: 'прочитала',
    ust: 'устала',
    sdel: 'сделала',
    zapus: 'запустила',
    poim: 'поймала',
    poter: 'потеряла',
    slez: 'сплела',
    nakl: 'наклеила',
    vyp: 'выпустила',
    nalil: 'налила',
    spryat: 'спрятала',
    privez: 'привезла',
    sosh: 'сосчитала',
    poluch: 'получила',
  },
};

/** Склонение существительного: 1, 2–4, 5–20. */
export function skl(n, forms) {
  const abs = Math.abs(Math.trunc(Number(n) || 0));
  const m100 = abs % 100;
  const m10 = abs % 10;
  if (m100 >= 11 && m100 <= 14) return forms[2];
  if (m10 === 1) return forms[0];
  if (m10 >= 2 && m10 <= 4) return forms[1];
  return forms[2];
}

/** То же после глагола («положили 1 грушу», «на 1 рыбку больше»). */
export function chv(n, forms) {
  const s = ch(n, forms);
  return skl(n, forms) === forms[0] ? s.replace(/а$/, 'у') : s;
}

/** Согласует глагол с «n предмет»: при 1, 21… – по роду слова, иначе средний род. */
export function vg(n, forms, m, f, sr) {
  if (skl(n, forms) !== forms[0]) return sr;
  if (/а$/.test(forms[0])) return f;
  return /о$/.test(forms[0]) ? sr : m;
}

/** Имя в творительном падеже (перед кем?). */
export const TVOR = {
  Коля: 'Колей',
  Лена: 'Леной',
  Петя: 'Петей',
  Оля: 'Олей',
  Миша: 'Мишей',
  Катя: 'Катей',
  Света: 'Светой',
  Игорь: 'Игорем',
};

/** Разряды числа с неразрывным пробелом. */
export function fmt(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return String(n);
  const s = String(Math.round(num * 1000) / 1000);
  const parts = s.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return parts.join(',');
}

/** Число и слово с правильным окончанием и неразрывным пробелом. */
export function ch(n, forms) {
  return `${fmt(n)}\u00a0${skl(n, forms)}`;
}

/** Форма глагола «было / осталось / стало» по числу. */
export function byli(n, rod = 'n') {
  if (n === 1) return rod === 'm' ? 'был' : rod === 'f' ? 'была' : 'было';
  return 'было';
}

export function escSvg(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Воспроизводимый генератор псевдослучайных чисел (mulberry32). */
export function makeRng(seed) {
  let a = (Math.trunc(Number(seed)) || 107) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng, min, max) {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (hi <= lo) return lo;
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function pickTwo(rng, arr) {
  const i = Math.floor(rng() * arr.length) % arr.length;
  let j = Math.floor(rng() * arr.length) % arr.length;
  if (j === i) j = (i + 1) % arr.length;
  return [arr[i], arr[j]];
}

/** Подбор пары (a, b) для сложения по уровню 5 / 10 / 20. */
export function paraSumma(rng, u) {
  if (u <= 5) {
    const a = randInt(rng, 1, 4);
    const b = randInt(rng, 1, 5 - a);
    return [a, b];
  }
  if (u <= 10) {
    const a = randInt(rng, 2, 8);
    const b = randInt(rng, 1, Math.min(8, 10 - a));
    return [a, b];
  }
  // С переходом через десяток: a in 5..9, b in (11-a)..9
  const a = randInt(rng, 5, 9);
  const minB = Math.max(2, 11 - a);
  const b = randInt(rng, minB, 9);
  return [a, b];
}

/** Подбор пары (a, b) для вычитания a - b по уровню 5 / 10 / 20. */
export function paraMinus(rng, u) {
  if (u <= 5) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, a - 1);
    return [a, b];
  }
  if (u <= 10) {
    const a = randInt(rng, 5, 10);
    const b = randInt(rng, 1, a - 1);
    return [a, b];
  }
  // С переходом через десяток: 11..18 минус число, большее единиц
  const a = randInt(rng, 11, 18);
  const ed = a - 10;
  const b = randInt(rng, ed + 1, 9);
  return [a, b];
}

/** Подбор пары (a, b) для сравнения (a != b, |a - b| >= 1). */
export function paraSravn(rng, u) {
  if (u <= 5) {
    const a = randInt(rng, 3, 5);
    const b = randInt(rng, 1, a - 1);
    return rng() < 0.5 ? [a, b] : [b, a];
  }
  if (u <= 10) {
    const a = randInt(rng, 4, 10);
    const b = randInt(rng, 1, a - 1);
    return rng() < 0.5 ? [a, b] : [b, a];
  }
  const a = randInt(rng, 10, 18);
  const b = randInt(rng, 4, a - 2);
  return rng() < 0.5 ? [a, b] : [b, a];
}

/** Словарь предметов: [им., род. ед./мн., твор., ед. сокращ., вид рисунка]. */
export const PREDMETY = {
  yabloko: { f: ['яблоко', 'яблока', 'яблок'], s: 'ябл.', ris: 'yabloko' },
  grusha: { f: ['груша', 'груши', 'груш'], s: 'гр.', ris: 'grusha' },
  kubik: { f: ['кубик', 'кубика', 'кубиков'], s: 'куб.', ris: 'kubik' },
  rybka: { f: ['рыбка', 'рыбки', 'рыбок'], s: 'рыб.', ris: 'rybka' },
  sharik: { f: ['шарик', 'шарика', 'шариков'], s: 'шар.', ris: 'sharik' },
  cvetok: { f: ['цветок', 'цветка', 'цветов'], s: 'цв.', ris: 'cvetok' },
  konfeta: { f: ['конфета', 'конфеты', 'конфет'], s: 'конф.', ris: 'konfeta' },
  listik: { f: ['листик', 'листика', 'листиков'], s: 'лист.', ris: 'listik' },
  zvezda: { f: ['звёздочка', 'звёздочки', 'звёздочек'], s: 'зв.', ris: 'zvezda' },
  krug: { f: ['кружок', 'кружка', 'кружков'], s: 'кр.', ris: 'krug' },
};

/** Дуга окружности в формате SVG path (совместимо с vSvg и list-pdf.js). */
export function krugPath(cx, cy, r) {
  const f = (v) => Math.round(v * 100) / 100;
  return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0Z`;
}

/** Прямоугольник в формате SVG path. */
export function rectPath(x, y, w, h) {
  const f = (v) => Math.round(v * 100) / 100;
  return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
}

/**
 * Примитивы одного значка (в координатах 0..20 x 0..20) в формате { d, fill, stroke, lw }.
 * Используется и на экране, и на печатных листах А4 / в PDF.
 */
export function ikonkaPrimitives(vid, cvet = '#e04f3e') {
  switch (vid) {
    case 'yabloko':
      return [
        { d: krugPath(10, 11.8, 6.2), fill: cvet, stroke: '#222', lw: 1.1 },
        { d: 'M10 6.2L10.8 2.8', fill: 'none', stroke: '#5a3a1a', lw: 1.3 },
        { d: 'M10.8 4.4Q14.5 2 15.8 5.2Q13 6.8 10.8 4.4Z', fill: '#4fa846', stroke: '#222', lw: 0.7 },
      ];
    case 'grusha':
      return [
        { d: 'M10 4.5C12.2 4.5 13 7 13.3 9.2C14.8 10.6 15.8 12.6 15.2 14.8C14.4 17.2 12.2 18.2 10 18.2C7.8 18.2 5.6 17.2 4.8 14.8C4.2 12.6 5.2 10.6 6.7 9.2C7 7 7.8 4.5 10 4.5Z', fill: cvet, stroke: '#222', lw: 1.1 },
        { d: 'M10 4.5L10.6 2.2', fill: 'none', stroke: '#5a3a1a', lw: 1.2 },
      ];
    case 'kubik':
      return [
        { d: rectPath(3.5, 4, 13, 13), fill: cvet, stroke: '#222', lw: 1.1 },
        { d: 'M3.5 4L7 1.5H19L16.5 4Z', fill: '#fff3c9', stroke: '#222', lw: 0.9 },
        { d: 'M16.5 4L19 1.5V14L16.5 17Z', fill: '#d9a441', stroke: '#222', lw: 0.9 },
      ];
    case 'rybka':
      return [
        { d: 'M3.5 10L0.8 6.5V13.5Z', fill: cvet, stroke: '#222', lw: 0.9 },
        { d: 'M3.5 10C5.8 5.2 13.5 5 17.5 10C13.5 15 5.8 14.8 3.5 10Z', fill: cvet, stroke: '#222', lw: 1.1 },
        { d: krugPath(13.8, 9, 1), fill: '#222', stroke: 'none', lw: 0 },
      ];
    case 'sharik':
      return [
        { d: 'M10 15.8L9 17.3H11Z', fill: cvet, stroke: '#222', lw: 0.6 },
        { d: 'M10 17.3Q9.2 18.8 10.6 19.8', fill: 'none', stroke: '#555', lw: 0.9 },
        { d: 'M10 2.5C13.8 2.5 16 5.6 16 9.1C16 12.6 13 15.8 10 15.8C7 15.8 4 12.6 4 9.1C4 5.6 6.2 2.5 10 2.5Z', fill: cvet, stroke: '#222', lw: 1.1 },
      ];
    case 'cvetok':
      return [
        { d: krugPath(10, 5.5, 3.2), fill: cvet, stroke: '#222', lw: 0.8 },
        { d: krugPath(14.3, 8.6, 3.2), fill: cvet, stroke: '#222', lw: 0.8 },
        { d: krugPath(12.6, 13.6, 3.2), fill: cvet, stroke: '#222', lw: 0.8 },
        { d: krugPath(7.4, 13.6, 3.2), fill: cvet, stroke: '#222', lw: 0.8 },
        { d: krugPath(5.7, 8.6, 3.2), fill: cvet, stroke: '#222', lw: 0.8 },
        { d: krugPath(10, 10, 2.8), fill: '#ffd200', stroke: '#222', lw: 0.9 },
      ];
    case 'konfeta':
      return [
        { d: 'M2 7L6.5 10L2 13Z', fill: cvet, stroke: '#222', lw: 0.9 },
        { d: 'M18 7L13.5 10L18 13Z', fill: cvet, stroke: '#222', lw: 0.9 },
        { d: rectPath(6, 6.2, 8, 7.6), fill: cvet, stroke: '#222', lw: 1.1 },
        { d: 'M8.5 6.2V13.8M11.5 6.2V13.8', fill: 'none', stroke: '#fff', lw: 1.1 },
      ];
    case 'listik':
      return [
        { d: 'M3 16.5C4.5 8 10 3.5 17 3.5C17 10.5 12.5 16 4 17Z', fill: cvet, stroke: '#222', lw: 1.1 },
        { d: 'M3 16.5L13 7.5', fill: 'none', stroke: '#2a6b24', lw: 0.9 },
      ];
    case 'zvezda':
      return [
        { d: 'M10 1.8L12.5 7.2L18.4 7.9L14 12L15.1 17.8L10 14.9L4.9 17.8L6 12L1.6 7.9L7.5 7.2Z', fill: cvet, stroke: '#222', lw: 1.1 },
      ];
    default:
      return [
        { d: krugPath(10, 10, 6.5), fill: cvet, stroke: '#222', lw: 1.1 },
      ];
  }
}

/** Простая цветовая палитра для первой и второй группы предметов. */
export const CVET_A = {
  yabloko: '#e04f3e',
  grusha: '#f2c94c',
  kubik: '#3a86ff',
  rybka: '#ff9f1c',
  sharik: '#e04f3e',
  cvetok: '#ff6b9d',
  konfeta: '#b30062',
  listik: '#57b847',
  zvezda: '#ffd200',
  krug: '#3a86ff',
};

export const CVET_B = {
  yabloko: '#65b32e',
  grusha: '#9ad04b',
  kubik: '#f2c94c',
  rybka: '#2ec4b6',
  sharik: '#3a86ff',
  cvetok: '#9b5de5',
  konfeta: '#ff9f1c',
  listik: '#f2c94c',
  zvezda: '#ff9f1c',
  krug: '#e04f3e',
};
