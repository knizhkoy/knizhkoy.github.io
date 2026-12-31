// Общие словари, имена, склонения, точные дроби на BigInt, темы и ГСЧ для задач 5–6 классов.

export const IMENA_M = ['Коля', 'Петя', 'Миша', 'Игорь'];
export const IMENA_ZH = ['Лена', 'Оля', 'Катя', 'Света'];
export const VSE_IMENA = [...IMENA_M, ...IMENA_ZH];

export const IMENA_ROD = {
  Коля: 'Коли',
  Петя: 'Пети',
  Миша: 'Миши',
  Игорь: 'Игоря',
  Лена: 'Лены',
  Оля: 'Оли',
  Катя: 'Кати',
  Света: 'Светы',
};

export const IMENA_DAT = {
  Коля: 'Коле',
  Петя: 'Пете',
  Миша: 'Мише',
  Игорь: 'Игорю',
  Лена: 'Лене',
  Оля: 'Оле',
  Катя: 'Кате',
  Света: 'Свете',
};

export const IMENA_TVOR = {
  Коля: 'Колей',
  Петя: 'Петей',
  Миша: 'Мишей',
  Игорь: 'Игорем',
  Лена: 'Леной',
  Оля: 'Олей',
  Катя: 'Катей',
  Света: 'Светой',
};

export const rodGl = (name, m, zh) => (IMENA_M.includes(name) ? m : zh);

/** Детерминированный ГСЧ (Mulberry32). */
export function makeRng(seed) {
  let a = (Number(seed) >>> 0) || 123456789;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ri = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export function pickTwo(rng, arr) {
  const i = Math.floor(rng() * arr.length);
  let j = Math.floor(rng() * (arr.length - 1));
  if (j >= i) j++;
  return [arr[i], arr[j]];
}

export const escSvg = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

/** Выбор формы слова после целого числа: skl(1, ['задача', 'задачи', 'задач']) -> 'задача'. */
export function skl(n, form) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return form[2];
  if (b === 1) return form[0];
  if (b >= 2 && b <= 4) return form[1];
  return form[2];
}

/** Форматирование целого числа с неразрывным пробелом в разрядах. */
export function fmt(n) {
  const s = String(Math.trunc(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return n < 0 ? `−${s}` : s;
}

/** Форматирование десятичного числа с запятой и неразрывным пробелом в разрядах. */
export function fmtDec(n, maxFrac = 2) {
  const val = Number(n);
  if (!Number.isFinite(val)) return '0';
  const sign = val < 0 ? '−' : '';
  const abs = Math.abs(val);
  const fixed = abs.toFixed(maxFrac).replace(/\.?0+$/, '');
  const [cel, drob] = fixed.split('.');
  const celFmt = cel.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return drob ? `${sign}${celFmt},${drob}` : `${sign}${celFmt}`;
}

/** Строка «число слово» в правильной форме. */
export const ch = (n, form) => `${fmt(n)}\u00a0${skl(n, form)}`;

/** Точка в конце фразы без двойной точки после сокращений. */
export function kPeriod(s) {
  const t = String(s).trim();
  if (!t) return '';
  if (/(руб|коп|шт|стр|дет|мин|г|кг|ц|т|л|м|см|мм|дм|км|ч|с)\.$/.test(t)) return t;
  if (/[.!?]$/.test(t)) return t;
  return `${t}.`;
}

/* ---------- Точная арифметика рациональных чисел на BigInt ---------- */
export function nodBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function rat(n, d = 1n) {
  let num = typeof n === 'bigint' ? n : BigInt(Math.round(n));
  let den = typeof d === 'bigint' ? d : BigInt(Math.round(d));
  if (den === 0n) return [0n, 1n];
  if (den < 0n) {
    num = -num;
    den = -den;
  }
  const g = nodBig(num, den);
  return [num / g, den / g];
}

export const rAdd = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const rSub = (a, b) => rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
export const rMul = (a, b) => rat(a[0] * b[0], a[1] * b[1]);
export const rDiv = (a, b) => rat(a[0] * b[1], a[1] * b[0]);
export const rEq = (a, b) => {
  const x = rat(a[0], a[1]);
  const y = rat(b[0], b[1]);
  return x[0] === y[0] && x[1] === y[1];
};
export const rToNum = (a) => Number(a[0]) / Number(a[1]);

export function rToStr(a) {
  const [n, d] = rat(a[0], a[1]);
  if (d === 1n) return fmt(Number(n));
  const sign = n < 0n ? '−' : '';
  return `${sign}${n < 0n ? -n : n}/${d}`;
}

export function rToDecStr(a, maxFrac = 2) {
  return fmtDec(rToNum(a), maxFrac);
}

/** Разбор ответа ученика: целое, десятичная дробь (через , или .), обыкновенная 3/4 или смешанная 1 1/2. */
export function parseOtvet(raw) {
  let s = String(raw ?? '').trim().replace(/[\u00a0\u202f]+/g, ' ').replace(/−/g, '-').replace(/\s+/g, ' ');
  if (!s) return null;
  // Смешанное число: «1 1/2» или «-2 3/4»
  const mix = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mix) {
    const cel = BigInt(mix[1]);
    const chisl = BigInt(mix[2]);
    const znam = BigInt(mix[3]);
    if (znam === 0n) return null;
    const sign = mix[1].startsWith('-') ? -1n : 1n;
    const absCel = cel < 0n ? -cel : cel;
    return rat(sign * (absCel * znam + chisl), znam);
  }
  // Обыкновенная дробь: «3/4» или «-5/8»
  const frac = s.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const znam = BigInt(frac[2]);
    if (znam === 0n) return null;
    return rat(BigInt(frac[1]), znam);
  }
  // Целое или десятичное число
  const dec = s.replace(/\s+/g, '').replace(',', '.');
  if (/^-?\d+(\.\d+)?$/.test(dec)) {
    const [cel, dr] = dec.split('.');
    if (!dr) return rat(BigInt(cel), 1n);
    const sign = cel.startsWith('-') ? -1n : 1n;
    const absCel = BigInt(cel.replace('-', ''));
    const den = 10n ** BigInt(dr.length);
    return rat(sign * (absCel * den + BigInt(dr)), den);
  }
  return null;
}

/** Единицы измерения для выпадающего списка ответа. */
export const EDINICY = [
  ['', 'без ед.'],
  ['руб.', 'руб.'],
  ['шт.', 'шт.'],
  ['км', 'км'],
  ['м', 'м'],
  ['см', 'см'],
  ['дм', 'дм'],
  ['см²', 'см²'],
  ['м²', 'м²'],
  ['см³', 'см³'],
  ['м³', 'м³'],
  ['кг', 'кг'],
  ['г', 'г'],
  ['л', 'л'],
  ['ч', 'ч'],
  ['мин', 'мин'],
  ['км/ч', 'км/ч'],
  ['%', '%'],
  ['°C', '°C'],
  ['дет.', 'дет.'],
  ['стр.', 'стр.'],
  ['дм²', 'дм²'],
  ['дм³', 'дм³'],
  ['га', 'га'],
  ['с', 'с'],
  ['дн.', 'дн.'],
  ['°', '°'],
  ['м/с', 'м/с'],
];

/** Темы по классам (12 тем в каждом классе = 24 темы). */
export const TEMY = {
  5: [
    ['dvizh5', 'Движение (навстречу, вдогонку, по реке)'],
    ['chasti5', 'Части и «всего частей»'],
    ['drob_ot5', 'Доля и дробь от числа'],
    ['chislo_drob5', 'Число по его дроби'],
    ['slozh_drob5', 'Сложение и вычитание дробей'],
    ['desyat5', 'Десятичные дроби и покупки'],
    ['sdacha5', 'Покупки и сдача'],
    ['paral5', 'Площадь и объём параллелепипеда'],
    ['rabota5', 'Работа и производительность'],
    ['logika5', 'Логика и перебор'],
    ['tablica5', 'Таблицы и диаграммы'],
    ['sostav5', 'Составные в 3–4 действия'],
  ],
  6: [
    ['procent6', 'Проценты'],
    ['otnosh6', 'Отношения и пропорции'],
    ['prop6', 'Прямая и обратная пропорциональность'],
    ['masshtab6', 'Масштаб карты'],
    ['otric6', 'Положительные и отрицательные числа'],
    ['urav6', 'Уравнения к задаче'],
    ['smesi6', 'Смеси и растворы'],
    ['srab6', 'Совместная работа дробями'],
    ['dvizh6', 'Движение (дроби и время)'],
    ['krug6', 'Длина окружности и площадь круга'],
    ['veroyat6', 'Простая вероятность'],
    ['srednee6', 'Среднее арифметическое'],
  ],
};

export const VSE_TEMY = {
  ...Object.fromEntries(TEMY[5]),
  ...Object.fromEntries(TEMY[6]),
};
