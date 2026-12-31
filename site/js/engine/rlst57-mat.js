// Генераторы заданий по математике (5–6 класс), алгебре, геометрии и физике (7 класс).
// Все числа, ответы, подсказки и решения вычисляются из номера листа.

export const TIPY = ['Впиши', 'Соедини', 'Лишнее', 'Исправь', 'Таблица', 'Задача'];

export const MAT = {
  5: [
    ['natural', 'Натуральные числа', 'natural'],
    ['drobi', 'Обыкновенные дроби', 'frac5'],
    ['desyat', 'Десятичные дроби', 'dec5'],
    ['uravn', 'Уравнения', 'eq5'],
    ['ploshchad', 'Площадь и объём', 'area5'],
    ['zadachi', 'Задачи', 'task5'],
  ],
  6: [
    ['delimost', 'Делимость', 'div6'],
    ['drobi', 'Дроби', 'frac6'],
    ['procent', 'Отношения и проценты', 'pct6'],
    ['otric', 'Отрицательные числа', 'neg6'],
    ['koord', 'Координаты', 'coord6'],
    ['zadachi', 'Задачи', 'task6'],
  ],
};

export const ALG7 = [
  ['vyrazh', 'Выражения и скобки', 'expr7'],
  ['uravn', 'Линейные уравнения', 'eq7'],
  ['stepen', 'Степень с натуральным показателем', 'pow7'],
  ['mnogochl', 'Многочлены', 'poly7'],
  ['fsu', 'Формулы сокращённого умножения', 'fsu7'],
  ['sistemy', 'Системы уравнений', 'sys7'],
];

export const GEOM7 = [
  ['smezh', 'Смежные и вертикальные углы', 'adj7'],
  ['treug', 'Углы треугольника', 'tri7'],
  ['ravnob', 'Равнобедренный треугольник', 'iso7'],
  ['parall', 'Параллельные прямые', 'par7'],
  ['otrezki', 'Отрезки и середина', 'seg7'],
  ['perim', 'Периметр треугольников', 'per7'],
];

export const FIZ7 = [
  ['skorost', 'Скорость, путь и время', 'spd7'],
  ['plotnost', 'Плотность вещества', 'rho7'],
  ['tyazhest', 'Сила тяжести и вес', 'grav7'],
  ['davlenie', 'Давление твёрдых тел', 'pres7'],
  ['rabota', 'Механическая работа', 'work7'],
  ['moshchn', 'Мощность', 'powf7'],
];

export function rngFrom(seed) {
  let x = Number(seed) >>> 0;
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

const rand = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const choose = (r, a) => a[rand(r, 0, a.length - 1)];

export function shuffled(a, r) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = rand(r, 0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function nabratVidy(count, r) {
  const t = shuffled(TIPY, r).slice(0, Math.min(count, 6));
  if (!t.includes('Задача')) t[t.length - 1] = 'Задача';
  if (!t.includes('Впиши')) t[t.indexOf('Задача') === 0 ? 1 : 0] = 'Впиши';
  if (count > 6) t.push(...['Исправь', 'Задача'].slice(0, count - 6));
  return t;
}

const gcd = (a, b) => {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
};

const lcm = (a, b) => (Math.abs(a * b) / gcd(a, b));

const fmt = (n) => {
  const v = Math.round(n * 1000) / 1000;
  const s = Object.is(v, -0) ? '0' : String(v);
  return s.replace('-', '−').replace('.', ',');
};

const fmtSigned = (n) => (n < 0 ? `(${fmt(n)})` : fmt(n));
const plus = (n) => (n < 0 ? `− ${fmt(-n)}` : `+ ${fmt(n)}`);
const stepen = (a, n) => `${a}${['', '', '²', '³'][n]}`;
const koef = (a) => (a === 1 ? '' : a);
const edinica = (e) => e.op === 'sys_x' ? '' : formatAnswer(e).replace(/^[−\d\/,]+/u, '');

const wordForm = (n, forms) => {
  const v = Math.abs(n) % 100;
  const k = v % 10;
  return forms[v >= 11 && v <= 14 ? 2 : k === 1 ? 0 : k >= 2 && k <= 4 ? 1 : 2];
};

const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
const nameOf = (e) => IMENA[Math.abs(Math.round((e.a + e.b + (e.c || 0)) * 10)) % IMENA.length];
const isFem = (n) => ['Лена', 'Оля', 'Катя', 'Света'].includes(n);

const fracStr = (p, q) => {
  const g = gcd(p, q);
  const np = p / g;
  const nq = q / g;
  return nq === 1 ? fmt(np) : `${fmt(np)}/${nq}`;
};

export function calcExpr(e) {
  const { op, a, b, c = 0 } = e;
  switch (op) {
    case 'add': return a + b;
    case 'sub': return a - b;
    case 'mul': return a * b;
    case 'div': return a / b;
    case 'mix5': return a * b + c;
    case 'frac_add': return { p: (a * c + b), q: c };
    case 'frac_same_add': return { p: a + b, q: c };
    case 'frac_same_sub': return { p: a - b, q: c };
    case 'frac_of': return (a / b) * c;
    case 'frac_diff_add': return { p: a * e.k + c * b, q: b * e.k };
    case 'frac_mul': return { p: a * c, q: b * e.k };
    case 'dec_add': return Math.round((a + b) * 100) / 100;
    case 'dec_sub': return Math.round((a - b) * 100) / 100;
    case 'dec_mul': return Math.round(a * b * 100) / 100;
    case 'eq_add': return b - a;
    case 'eq_sub': return a + b;
    case 'eq_mul': return b / a;
    case 'area_rect': return a * b;
    case 'perim_rect': return 2 * (a + b);
    case 'vol_box': return a * b * c;
    case 'dist': return a * b;
    case 'cost': return a * b + c;
    case 'gcd': return gcd(a, b);
    case 'lcm': return lcm(a, b);
    case 'pct_of': return Math.round(a * b) / 100;
    case 'ratio_part': return (a / (b + c)) * b;
    case 'neg_add': return a + b;
    case 'neg_sub': return a - b;
    case 'neg_mul': return a * b;
    case 'coord_dist': return Math.abs(a - b);
    case 'coord_mid': return (a + b) / 2;
    case 'rev_speed': return a / b;
    case 'expr7': return a * (b + c);
    case 'lin7': return (c - b) / a;
    case 'pow_val': return Math.pow(a, b);
    case 'pow_mul': return Math.pow(a, b + c);
    case 'poly_at': return a * c + b * c;
    case 'poly_val': return a * c * c + b;
    case 'fsu_sq': return (a + b) * (a + b);
    case 'fsu_diff': return a * a - b * b;
    case 'sys_x': return a;
    case 'adj_ang': return 180 - a;
    case 'tri_ang': return 180 - a - b;
    case 'iso_base': return (180 - a) / 2;
    case 'iso_top': return 180 - 2 * a;
    case 'par_ang': return c === 0 ? a : 180 - a;
    case 'seg_mid': return (a + b) / 2;
    case 'seg_sum': return a + b;
    case 'tri_perim': return a + b + c;
    case 'phys_s': return a * b;
    case 'phys_v': return a / b;
    case 'phys_rho': return a / b;
    case 'phys_m': return a * b;
    case 'phys_f': return a * 10;
    case 'phys_p': return a / b;
    case 'phys_a': return a * b;
    case 'phys_n': return a / b;
    default: throw Error(`Неизвестная операция: ${op}`);
  }
}

export function formatAnswer(e) {
  const v = calcExpr(e);
  if (typeof v === 'object' && v !== null) return fracStr(v.p, v.q);
  const s = fmt(v);
  const units = {
    area_rect: 'кв. см',
    perim_rect: 'см',
    vol_box: 'куб. см',
    dist: 'км',
    cost: 'руб.',
    coord_dist: 'ед.',
    rev_speed: 'км/ч',
    adj_ang: '°',
    tri_ang: '°',
    iso_base: '°',
    iso_top: '°',
    par_ang: '°',
    seg_mid: 'см',
    seg_sum: 'см',
    tri_perim: 'см',
    phys_s: 'м',
    phys_v: 'м/с',
    phys_rho: 'кг/куб. м',
    phys_m: 'кг',
    phys_f: 'Н',
    phys_p: 'Па',
    phys_a: 'Дж',
    phys_n: 'Вт',
  };
  const u = units[e.op] || '';
  if (e.op === 'sys_x') return `x = ${fmt(e.a)}, y = ${fmt(e.b)}`;
  if (u === '°') return `${s}°`;
  return u ? `${s} ${u}` : s;
}

export function formatExpr(e) {
  const { op, a, b, c = 0 } = e;
  switch (op) {
    case 'add': return `${fmt(a)} + ${fmt(b)}`;
    case 'sub': return `${fmt(a)} − ${fmt(b)}`;
    case 'mul': return `${fmt(a)} · ${fmt(b)}`;
    case 'div': return `${fmt(a)} : ${fmt(b)}`;
    case 'mix5': return `${fmt(a)} · ${fmt(b)} + ${fmt(c)}`;
    case 'frac_same_add': return `${a}/${c} + ${b}/${c}`;
    case 'frac_same_sub': return `${a}/${c} − ${b}/${c}`;
    case 'frac_of': return `${c}/${b} от ${a}`;
    case 'frac_diff_add': return `${a}/${b} + ${c}/${e.k}`;
    case 'frac_mul': return `${a}/${b} · ${c}/${e.k}`;
    case 'frac_add': return `${a} + ${b}/${c}`;
    case 'dec_add': return `${fmt(a)} + ${fmt(b)}`;
    case 'dec_sub': return `${fmt(a)} − ${fmt(b)}`;
    case 'dec_mul': return `${fmt(a)} · ${fmt(b)}`;
    case 'eq_add': return `x + ${a} = ${b}`;
    case 'eq_sub': return `x − ${a} = ${b}`;
    case 'eq_mul': return `${a} · x = ${b}`;
    case 'area_rect': return `площадь: ${a} см на ${b} см`;
    case 'perim_rect': return `периметр: ${a} см на ${b} см`;
    case 'vol_box': return `объём: ${a} × ${b} × ${c} см`;
    case 'dist': return `путь: ${a} км/ч, ${b} ч`;
    case 'cost': return `${a} по ${b} руб. и ${c} руб.`;
    case 'gcd': return `НОД(${a}; ${b})`;
    case 'lcm': return `НОК(${a}; ${b})`;
    case 'pct_of': return `${b}% от ${a}`;
    case 'ratio_part': return `первая часть: ${a} в отношении ${b}:${c}`;
    case 'neg_add': return `${fmtSigned(a)} + ${fmtSigned(b)}`;
    case 'neg_sub': return `${fmtSigned(a)} − ${fmtSigned(b)}`;
    case 'neg_mul': return `${fmtSigned(a)} · ${fmtSigned(b)}`;
    case 'coord_dist': return `расстояние от ${fmt(a)} до ${fmt(b)}`;
    case 'coord_mid': return `середина ${fmt(a)} и ${fmt(b)}`;
    case 'rev_speed': return `скорость: ${a} км за ${b} ч`;
    case 'expr7': return `${a} · (${fmtSigned(b)} + ${fmtSigned(c)})`;
    case 'lin7': return `${a}x ${plus(b)} = ${fmt(c)}`;
    case 'pow_val': return `${fmtSigned(a)} в степени ${b}`;
    case 'pow_mul': return `${stepen(a, b)} · ${stepen(a, c)}`;
    case 'poly_at': return `${a}x + ${b}x при x = ${c}`;
    case 'poly_val': return `${koef(a)}x² ${plus(b)} при x = ${c}`;
    case 'fsu_sq': return `(${a} + ${b})²`;
    case 'fsu_diff': return `${a}² − ${b}²`;
    case 'sys_x': return `x + y = ${a + b}, x − y = ${a - b}`;
    case 'adj_ang': return `смежный к углу ${a}°`;
    case 'tri_ang': return `третий угол к ${a}° и ${b}°`;
    case 'iso_base': return `угол при основании (вершина ${a}°)`;
    case 'iso_top': return `угол при вершине (осн. ${a}°)`;
    case 'par_ang': return c === 0 ? `накрест лежащий к ${a}°` : `односторонний к ${a}°`;
    case 'seg_mid': return `середина отрезка от ${a} см до ${b} см`;
    case 'seg_sum': return `отрезки ${a} см и ${b} см`;
    case 'tri_perim': return `P: ${a} см, ${b} см, ${c} см`;
    case 'phys_s': return `v = ${a} м/с, t = ${b} с`;
    case 'phys_v': return `s = ${a} м, t = ${b} с`;
    case 'phys_rho': return `m = ${a} кг, V = ${b} куб. м`;
    case 'phys_m': return `ρ = ${a} кг/куб. м, V = ${b} куб. м`;
    case 'phys_f': return `m = ${a} кг (g = 10 Н/кг)`;
    case 'phys_p': return `F = ${a} Н, S = ${b} кв. м`;
    case 'phys_a': return `F = ${a} Н, s = ${b} м`;
    case 'phys_n': return `A = ${a} Дж, t = ${b} с`;
    default: throw Error(`Нет записи для ${op}`);
  }
}

export function hintFor(e) {
  switch (e.op) {
    case 'add': return 'Сложи по разрядам, начиная с единиц.';
    case 'sub': return 'Вычитай по разрядам, при нужде занимай десяток.';
    case 'mul': return 'Умножь удобным способом: разложи один множитель на разряды.';
    case 'div': return 'Подбери такое число, которое при умножении на делитель даст делимое.';
    case 'mix5': return 'Сначала выполни умножение, потом сложение.';
    case 'frac_same_add': return 'Знаменатели одинаковые: сложи числители, знаменатель оставь тем же.';
    case 'frac_same_sub': return 'Знаменатели одинаковые: вычти числители, потом сократи дробь.';
    case 'frac_of': return 'Раздели число на знаменатель, затем умножь на числитель.';
    case 'frac_diff_add': return 'Приведи дроби к общему знаменателю, потом сложи числители.';
    case 'frac_mul': return 'Перемножь числители и знаменатели, затем сократи дробь.';
    case 'frac_add': return 'Запиши целое число как дробь с нужным знаменателем или оставь смешанное число.';
    case 'dec_add': return 'Запиши десятичные дроби так, чтобы запятая оказалась под запятой.';
    case 'dec_sub': return 'Уравняй число знаков после запятой и вычти.';
    case 'dec_mul': return 'Умножь как целые числа, затем отдели запятой нужное число знаков.';
    case 'eq_add': return 'Чтобы найти неизвестное слагаемое, из суммы вычти известное.';
    case 'eq_sub': return 'Чтобы найти уменьшаемое, к разности прибавь вычитаемое.';
    case 'eq_mul': return 'Чтобы найти неизвестный множитель, произведение раздели на известный.';
    case 'area_rect': return 'Площадь прямоугольника равна произведению длины и ширины.';
    case 'perim_rect': return 'Сложи длину и ширину, затем умножь сумму на 2.';
    case 'vol_box': return 'Объём параллелепипеда равен произведению трёх измерений.';
    case 'dist': return 'Расстояние равно произведению скорости и времени.';
    case 'cost': return 'Сначала найди стоимость одинаковых покупок, потом прибавь остаток.';
    case 'gcd': return 'Разложи оба числа на простые множители и возьми общие.';
    case 'lcm': return 'Разложи оба числа на множители и перемножь, добавив недостающие.';
    case 'pct_of': return 'Найди 1% от числа (раздели на 100), затем умножь на число процентов.';
    case 'ratio_part': return 'Сложи части отношения, раздели целое на сумму частей и умножь на нужную часть.';
    case 'neg_add': return 'Если знаки разные, вычти меньший модуль из большего и поставь знак большего.';
    case 'neg_sub': return 'Замени вычитание прибавлением противоположного числа.';
    case 'neg_mul': return 'Посчитай произведение модулей; минус на минус даёт плюс.';
    case 'coord_dist': return 'Вычти меньшую координату из большей.';
    case 'coord_mid': return 'Сложи координаты концов и раздели сумму на 2.';
    case 'rev_speed': return 'Раздели пройденное расстояние на время в пути.';
    case 'expr7': return 'Сначала найди сумму в скобках, потом умножь на число за скобками.';
    case 'lin7': return 'Перенеси свободное слагаемое в правую часть с обратным знаком, затем раздели.';
    case 'pow_val': return 'Умножь основание само на себя столько раз, сколько указано в показателе.';
    case 'pow_mul': return 'При умножении степеней с одинаковым основанием показатели складываются.';
    case 'poly_at': return 'Сначала приведи подобные слагаемые, потом подставь x.';
    case 'poly_val': return 'Сначала возведи x в квадрат, умножь на коэффициент, потом прибавь число.';
    case 'fsu_sq': return 'Используй формулу квадрата суммы или просто возведи сумму в квадрат.';
    case 'fsu_diff': return 'Разность квадратов равна произведению разности и суммы чисел.';
    case 'sys_x': return 'Сложи оба уравнения, чтобы сразу найти 2x.';
    case 'adj_ang': return 'Сумма смежных углов равна 180°.';
    case 'tri_ang': return 'Сумма углов любого треугольника равна 180°.';
    case 'iso_base': return 'Углы при основании равнобедренного треугольника равны.';
    case 'iso_top': return 'Вычти оба угла при основании из 180°.';
    case 'par_ang': return 'Накрест лежащие углы равны, а сумма односторонних равна 180°.';
    case 'seg_mid': return 'Найди среднее арифметическое координат концов.';
    case 'seg_sum': return 'Длина всего отрезка равна сумме длин его частей.';
    case 'tri_perim': return 'Периметр равен сумме длин всех трёх сторон.';
    case 'phys_s': return 'Путь равен произведению скорости и времени: s = v · t.';
    case 'phys_v': return 'Скорость равна отношению пути ко времени: v = s : t.';
    case 'phys_rho': return 'Плотность равна отношению массы к объёму: ρ = m : V.';
    case 'phys_m': return 'Масса равна произведению плотности на объём: m = ρ · V.';
    case 'phys_f': return 'Сила тяжести равна произведению массы на 10 Н/кг.';
    case 'phys_p': return 'Давление равно отношению силы к площади опоры: p = F : S.';
    case 'phys_a': return 'Работа равна произведению силы на путь: A = F · s.';
    case 'phys_n': return 'Мощность равна отношению работы ко времени: N = A : t.';
    default: return 'Аккуратно выполни действие по шагам.';
  }
}

export function solutionFor(e) {
  // «ед.» и «руб.» уже с точкой
  return reshenie(e).replace(/\.\.$/u, '.');
}

function reshenie(e) {
  const ans = formatAnswer(e);
  const { op, a, b, c = 0 } = e;
  switch (op) {
    case 'add': return `${fmt(a)} + ${fmt(b)} = ${ans}.`;
    case 'sub': return `${fmt(a)} − ${fmt(b)} = ${ans}.`;
    case 'mul': return `${fmt(a)} · ${fmt(b)} = ${ans}.`;
    case 'div': return `${fmt(a)} : ${fmt(b)} = ${ans}.`;
    case 'mix5': return `${a} · ${b} = ${a * b}; ${a * b} + ${c} = ${ans}.`;
    case 'frac_same_add': return `(${a} + ${b})/${c} = ${a + b}/${c} = ${ans}.`;
    case 'frac_same_sub': return `(${a} − ${b})/${c} = ${a - b}/${c} = ${ans}.`;
    case 'frac_of': return `${a} : ${b} = ${a / b}; ${a / b} · ${c} = ${ans}.`;
    case 'frac_diff_add': { const m = lcm(b, e.k); return `Общий знаменатель ${m}: ${a * (m / b)}/${m} + ${c * (m / e.k)}/${m} = ${ans}.`; }
    case 'frac_mul': return `(${a} · ${c}) / (${b} · ${e.k}) = ${a * c}/${b * e.k} = ${ans}.`;
    case 'frac_add': return `${a} · ${c} + ${b} = ${a * c + b}; итог ${ans}.`;
    case 'dec_add': return `${fmt(a)} + ${fmt(b)} = ${ans}.`;
    case 'dec_sub': return `${fmt(a)} − ${fmt(b)} = ${ans}.`;
    case 'dec_mul': return `${fmt(a)} · ${fmt(b)} = ${ans}.`;
    case 'eq_add': return `x = ${b} − ${a} = ${ans}.`;
    case 'eq_sub': return `x = ${b} + ${a} = ${ans}.`;
    case 'eq_mul': return `x = ${b} : ${a} = ${ans}.`;
    case 'area_rect': return `S = ${a} · ${b} = ${ans}.`;
    case 'perim_rect': return `P = 2 · (${a} + ${b}) = 2 · ${a + b} = ${ans}.`;
    case 'vol_box': return `V = ${a} · ${b} · ${c} = ${ans}.`;
    case 'dist': return `s = ${a} · ${b} = ${ans}.`;
    case 'cost': return `${a} · ${b} = ${a * b}; ${a * b} + ${c} = ${ans}.`;
    case 'gcd': return `Наибольший общий делитель чисел ${a} и ${b} равен ${ans}.`;
    case 'lcm': return `Наименьшее общее кратное чисел ${a} и ${b} равно ${ans}.`;
    case 'pct_of': return `${a} : 100 = ${fmt(a / 100)}; ${fmt(a / 100)} · ${b} = ${ans}.`;
    case 'ratio_part': return `Всего частей ${b} + ${c} = ${b + c}; одна часть ${a / (b + c)}; нужная часть ${ans}.`;
    case 'neg_add': return `${fmtSigned(a)} + ${fmtSigned(b)} = ${ans}.`;
    case 'neg_sub': return `${fmtSigned(a)} + ${fmtSigned(-b)} = ${ans}.`;
    case 'neg_mul': return `${fmtSigned(a)} · ${fmtSigned(b)} = ${ans}.`;
    case 'coord_dist': return `|${fmt(a)} − ${fmtSigned(b)}| = ${ans}.`;
    case 'coord_mid': return `(${fmt(a)} + ${fmtSigned(b)}) : 2 = ${ans}.`;
    case 'rev_speed': return `${a} : ${b} = ${ans}.`;
    case 'expr7': return `${fmtSigned(b)} + ${fmtSigned(c)} = ${fmt(b + c)}; ${a} · ${fmtSigned(b + c)} = ${ans}.`;
    case 'lin7': return `${a}x = ${fmt(c)} ${plus(-b)} = ${fmt(c - b)}; x = ${ans}.`;
    case 'pow_val': return `${fmtSigned(a)} в степени ${b} = ${ans}.`;
    case 'pow_mul': return `Показатель: ${b} + ${c} = ${b + c}; ${a} в степени ${b + c} = ${ans}.`;
    case 'poly_at': return `(${a} + ${b}) · ${c} = ${a + b} · ${c} = ${ans}.`;
    case 'poly_val': return `${a} · ${c * c} ${plus(b)} = ${ans}.`;
    case 'fsu_sq': return `${a}² + 2·${a}·${b} + ${b}² = ${a * a} + ${2 * a * b} + ${b * b} = ${ans}.`;
    case 'fsu_diff': return `(${a} − ${b}) · (${a} + ${b}) = ${a - b} · ${a + b} = ${ans}.`;
    case 'sys_x': return `2x = ${2 * a}, x = ${a}; y = ${a + b} − ${a} = ${b}. Ответ: ${ans}.`;
    case 'adj_ang': return `180° − ${a}° = ${ans}.`;
    case 'tri_ang': return `180° − ${a}° − ${b}° = ${ans}.`;
    case 'iso_base': return `(180° − ${a}°) : 2 = ${ans}.`;
    case 'iso_top': return `180° − 2 · ${a}° = ${ans}.`;
    case 'par_ang': return c === 0 ? `Накрест лежащие углы равны: ${ans}.` : `180° − ${a}° = ${ans}.`;
    case 'seg_mid': return `(${a} + ${b}) : 2 = ${ans}.`;
    case 'seg_sum': return `${a} + ${b} = ${ans}.`;
    case 'tri_perim': return `${a} + ${b} + ${c} = ${ans}.`;
    case 'phys_s': return `s = ${a} · ${b} = ${ans}.`;
    case 'phys_v': return `v = ${a} : ${b} = ${ans}.`;
    case 'phys_rho': return `ρ = ${a} : ${b} = ${ans}.`;
    case 'phys_m': return `m = ${a} · ${b} = ${ans}.`;
    case 'phys_f': return `F = ${a} · 10 = ${ans}.`;
    case 'phys_p': return `p = ${a} : ${b} = ${ans}.`;
    case 'phys_a': return `A = ${a} · ${b} = ${ans}.`;
    case 'phys_n': return `N = ${a} : ${b} = ${ans}.`;
    default: return `Ответ: ${ans}.`;
  }
}

function wordProblem(e) {
  const n = nameOf(e);
  const { op, a, b, c = 0 } = e;
  switch (op) {
    case 'add': return `${n} собрал${isFem(n) ? 'а' : ''} ${a} ${wordForm(a, ['наклейку', 'наклейки', 'наклеек'])}, потом ещё ${b}. Сколько наклеек стало?`;
    case 'sub': return `В коробке лежало листов: ${a}. ${n} взял${isFem(n) ? 'а' : ''} ${b} ${wordForm(b, ['лист', 'листа', 'листов'])}. Сколько листов осталось?`;
    case 'mul': return `${n} разложил${isFem(n) ? 'а' : ''} тетради в стопки. Стопок получилось ${a}, в каждой тетрадей: ${b}. Сколько всего тетрадей?`;
    case 'div': return `Карандаши (всего ${a}) разложили поровну по коробкам. Коробок: ${b}. Сколько карандашей в каждой?`;
    case 'mix5': return `${n} купил${isFem(n) ? 'а' : ''} ${a} ${wordForm(a, ['тетрадь', 'тетради', 'тетрадей'])} по ${b} руб. и ластик за ${c} руб. Сколько всего рублей заплатил${isFem(n) ? 'а' : ''}?`;
    case 'frac_same_add': return `В первый день ${n} ${isFem(n) ? 'прошла' : 'прошёл'} ${a}/${c} пути, во второй – ${b}/${c}. Какую часть пути ${isFem(n) ? 'прошла' : 'прошёл'} всего?`;
    case 'frac_same_sub': return `От ленты длиной ${a}/${c} м отрезали ${b}/${c} м. Какая часть метра осталась?`;
    case 'frac_of': return `В книге ${a} ${wordForm(a, ['страница', 'страницы', 'страниц'])}. ${n} прочитал${isFem(n) ? 'а' : ''} ${c}/${b} книги. Сколько страниц прочитано?`;
    case 'frac_diff_add': return `Сначала покрасили ${a}/${b} забора, потом ещё ${c}/${e.k}. Какую часть забора покрасили всего?`;
    case 'frac_mul': return `Огород занимает ${a}/${b} участка, а картофель – ${c}/${e.k} огорода. Какую часть участка занимает картофель?`;
    case 'frac_add': return `К ${a} л воды долили ещё ${b}/${c} л. Сколько всего литров стало?`;
    case 'dec_add': return `${n} проехал${isFem(n) ? 'а' : ''} ${fmt(a)} км утром и ${fmt(b)} км днём. Сколько всего километров?`;
    case 'dec_sub': return `В бидоне было ${fmt(a)} л молока. Отлили ${fmt(b)} л. Сколько литров осталось?`;
    case 'dec_mul': return `Мешок крупы весит ${fmt(a)} кг. Мешков в кладовой: ${b}. Сколько килограммов весят все мешки?`;
    case 'eq_add': return `${n} задумал${isFem(n) ? 'а' : ''} число, прибавил${isFem(n) ? 'а' : ''} ${a} и получил${isFem(n) ? 'а' : ''} ${b}. Какое число задумано?`;
    case 'eq_sub': return `Из задуманного числа вычли ${a} и получили ${b}. Найди задуманное число.`;
    case 'eq_mul': return `Задуманное число умножили на ${a} и получили ${b}. Найди задуманное число.`;
    case 'area_rect': return `Стороны прямоугольного листа картона ${a} см и ${b} см. Найди его площадь.`;
    case 'perim_rect': return `Длина рамки ${a} см, ширина ${b} см. Найди периметр рамки.`;
    case 'vol_box': return `Размеры коробки ${a} см, ${b} см и ${c} см. Найди объём коробки.`;
    case 'dist': return `Велосипедист ехал ${b} ч со скоростью ${a} км/ч. Какое расстояние он проехал?`;
    case 'cost': return `${n} купил${isFem(n) ? 'а' : ''} ${a} ${wordForm(a, ['блокнот', 'блокнота', 'блокнотов'])} по ${b} руб. и ручку за ${c} руб. Найди общую стоимость.`;
    case 'gcd': return `Синих фишек ${a}, жёлтых ${b}. Все фишки раскладывают на одинаковые наборы без остатка. Найди наибольшее число наборов.`;
    case 'lcm': return `Один автобус ходит каждые ${a} мин, второй – каждые ${b} мин. Через сколько минут они снова отправятся вместе?`;
    case 'pct_of': return `Из ${a} деталей ${b}% – красные. Сколько красных деталей?`;
    case 'ratio_part': return `Сумму ${a} руб. разделили на две части в отношении ${b}:${c}. Сколько рублей в первой части?`;
    case 'neg_add': return `Утром было ${fmt(a)} °C, затем температура изменилась на ${fmt(b)} °C. Какой она стала?`;
    case 'neg_sub': return `Найди разность температур ${fmt(a)} °C и ${fmt(b)} °C.`;
    case 'neg_mul': return `Каждый час температура понижалась на ${-a} °C. На сколько градусов выше она была ${-b} ч назад?`;
    case 'coord_dist': return `На числовой прямой отмечены точки ${fmt(a)} и ${fmt(b)}. Найди расстояние между ними.`;
    case 'coord_mid': return `Точки ${fmt(a)} и ${fmt(b)} лежат на координатной прямой. Найди координату середины отрезка.`;
    case 'rev_speed': return `Велосипедист проехал ${a} км за ${b} ч. С какой скоростью он ехал?`;
    case 'expr7': return `Вычисли значение выражения ${a} · (${fmtSigned(b)} + ${fmtSigned(c)}) удобным способом.`;
    case 'lin7': return `Реши уравнение ${a}x ${plus(b)} = ${fmt(c)}.`;
    case 'pow_val': return `Найди значение степени: ${fmtSigned(a)} в степени ${b}.`;
    case 'pow_mul': return `Упрости и вычисли: ${stepen(a, b)} · ${stepen(a, c)}.`;
    case 'poly_at': return `Упрости многочлен ${a}x + ${b}x и найди его значение при x = ${c}.`;
    case 'poly_val': return `Найди значение выражения ${koef(a)}x² ${plus(b)} при x = ${c}.`;
    case 'fsu_sq': return `Примени формулу квадрата суммы и вычисли (${a} + ${b})².`;
    case 'fsu_diff': return `Примени формулу разности квадратов и вычисли ${a}² − ${b}².`;
    case 'sys_x': return `Сумма двух чисел равна ${a + b}, а их разность равна ${a - b}. Найди эти числа.`;
    case 'adj_ang': return `Один из смежных углов равен ${a}°. Найди второй угол.`;
    case 'tri_ang': return `Два угла треугольника равны ${a}° и ${b}°. Найди третий угол.`;
    case 'iso_base': return `В равнобедренном треугольнике угол при вершине равен ${a}°. Найди угол при основании.`;
    case 'iso_top': return `В равнобедренном треугольнике угол при основании равен ${a}°. Найди угол при вершине.`;
    case 'par_ang': return c === 0 ? `При пересечении двух параллельных прямых секущей один накрест лежащий угол равен ${a}°. Найди второй.` : `Один из односторонних углов при параллельных прямых равен ${a}°. Найди второй.`;
    case 'seg_mid': return `На линейке отмечены точки на делениях ${a} см и ${b} см. Где находится середина отрезка?`;
    case 'seg_sum': return `Точка лежит между концами отрезка и делит его на части ${a} см и ${b} см. Найди длину всего отрезка.`;
    case 'tri_perim': return `Стороны треугольника равны ${a} см, ${b} см и ${c} см. Найди его периметр.`;
    case 'phys_s': return `Тело движется равномерно со скоростью ${a} м/с в течение ${b} с. Какой путь оно пройдёт?`;
    case 'phys_v': return `Велосипедист проехал ${a} м за ${b} с. Найди его среднюю скорость.`;
    case 'phys_rho': return `Масса груза ${a} кг, а его объём ${b} куб. м. Найди плотность.`;
    case 'phys_m': return `Плотность вещества ${a} кг/куб. м, объём ${b} куб. м. Найди массу.`;
    case 'phys_f': return `Найди силу тяжести, действующую на груз массой ${a} кг (g = 10 Н/кг).`;
    case 'phys_p': return `Сила ${a} Н действует перпендикулярно на поверхность площадью ${b} кв. м. Найди давление.`;
    case 'phys_a': return `На тележку в направлении движения действует сила ${a} Н, и тележка проезжает ${b} м. Какую работу совершает сила?`;
    case 'phys_n': return `Механизм совершил работу ${a} Дж за ${b} с. Найди его мощность.`;
    default: return formatExpr(e);
  }
}

function nextExp(kind, d, r) {
  let a, b, c = 0, k, op;
  const maxD = d === 0 ? 1 : d === 1 ? 2 : 3;
  switch (kind) {
    case 'natural': {
      op = choose(r, ['add', 'sub', 'mul', 'div', 'mix5']);
      if (op === 'add') { a = rand(r, 12, 80 * maxD); b = rand(r, 10, 60 * maxD); }
      else if (op === 'sub') { b = rand(r, 10, 40 * maxD); a = b + rand(r, 10, 60 * maxD); }
      else if (op === 'mul') { a = rand(r, 4, 10 + 4 * d); b = rand(r, 3, 9 + 2 * d); }
      else if (op === 'div') { b = rand(r, 2, 9 + 2 * d); a = b * rand(r, 4, 15 + 5 * d); }
      else { a = rand(r, 2, 7 + d); b = rand(r, 3, 9 + d); c = rand(r, 4, 20 * maxD); }
      break;
    }
    case 'frac5': {
      op = choose(r, ['frac_same_add', 'frac_same_sub', 'frac_of']);
      if (op === 'frac_same_add') { c = choose(r, [4, 5, 6, 8, 9, 10, 12]); a = rand(r, 1, c - 2); b = rand(r, 1, c - a); }
      else if (op === 'frac_same_sub') { c = choose(r, [5, 6, 8, 9, 10, 12]); b = rand(r, 1, c - 2); a = rand(r, b + 1, c - 1); }
      else { b = rand(r, 2, 5 + d * 2); c = rand(r, 1, b - 1); a = b * rand(r, 3, 9 + d * 4); }
      break;
    }
    case 'dec5': {
      op = choose(r, ['dec_add', 'dec_sub', 'dec_mul']);
      if (op === 'dec_add') { a = rand(r, 11, 50 * maxD) / 10; b = rand(r, 11, 40 * maxD) / 10; }
      else if (op === 'dec_sub') { b = rand(r, 11, 30 * maxD) / 10; a = Math.round((b + rand(r, 12, 40 * maxD) / 10) * 10) / 10; }
      else { a = rand(r, 12, 25 + d * 10) / 10; b = rand(r, 2, 6 + d * 2); }
      break;
    }
    case 'eq5': {
      op = choose(r, ['eq_add', 'eq_sub', 'eq_mul']);
      if (op === 'eq_add') { a = rand(r, 8, 35 * maxD); b = a + rand(r, 7, 45 * maxD); }
      else if (op === 'eq_sub') { a = rand(r, 8, 30 * maxD); b = rand(r, 10, 40 * maxD); }
      else { a = rand(r, 2, 8 + d * 2); b = a * rand(r, 4, 15 + d * 5); }
      break;
    }
    case 'area5': {
      op = choose(r, ['area_rect', 'perim_rect', 'vol_box']);
      if (op === 'vol_box') { a = rand(r, 2, 6 + d * 2); b = rand(r, 2, 6 + d); c = rand(r, 2, 5 + d); }
      else { a = rand(r, 4, 12 + d * 5); b = rand(r, 3, 10 + d * 4); }
      break;
    }
    case 'task5': {
      op = choose(r, ['dist', 'cost', 'area_rect']);
      if (op === 'dist') { a = rand(r, 4, 14 + d * 4); b = rand(r, 2, 5 + d); }
      else if (op === 'cost') { a = rand(r, 2, 5 + d); b = rand(r, 10, 25 + d * 10); c = rand(r, 15, 45); }
      else { a = rand(r, 5, 14 + d * 4); b = rand(r, 4, 10 + d * 3); }
      break;
    }
    case 'div6': {
      op = choose(r, ['gcd', 'lcm']);
      const base = choose(r, [2, 3, 4, 5, 6]);
      a = base * rand(r, 2, 5 + d * 2);
      b = base * rand(r, 2, 5 + d * 2);
      if (a === b) b += base;
      break;
    }
    case 'frac6': {
      op = choose(r, ['frac_diff_add', 'frac_of', 'frac_mul']);
      if (op === 'frac_of') { b = rand(r, 3, 8 + d * 2); c = rand(r, 1, b - 1); a = b * rand(r, 4, 12 + d * 5); }
      else {
        b = choose(r, [2, 3, 4, 5, 6]); k = choose(r, [3, 4, 5, 6, 8, 9].filter((x) => x !== b));
        a = rand(r, 1, b - 1); c = rand(r, 1, k - 1);
        if (op === 'frac_diff_add' && a * k + c * b >= b * k) { a = 1; c = 1; }
      }
      break;
    }
    case 'pct6': {
      op = choose(r, ['pct_of', 'ratio_part']);
      if (op === 'pct_of') { b = choose(r, [5, 10, 15, 20, 25, 30, 40, 50, 75]); a = rand(r, 2, 10 + d * 5) * 20; }
      else { do { b = rand(r, 2, 5 + d); c = rand(r, 1, 4 + d); } while (gcd(b, c) > 1); a = (b + c) * rand(r, 3, 12 + d * 5); }
      break;
    }
    case 'neg6': {
      op = choose(r, ['neg_add', 'neg_sub', 'neg_mul']);
      a = -rand(r, 2, op === 'neg_mul' ? 3 + d : 15 * maxD);
      b = op === 'neg_mul' ? -rand(r, 2, 8 + d * 2) : rand(r, -12 * maxD, 15 * maxD);
      if (b === 0) b = 3;
      break;
    }
    case 'coord6': {
      op = choose(r, ['coord_dist', 'coord_mid']);
      a = rand(r, -10 * maxD, 10 * maxD);
      b = a + 2 * rand(r, 1, 8 + d * 4);
      break;
    }
    case 'task6': {
      op = choose(r, ['rev_speed', 'pct_of', 'coord_dist']);
      if (op === 'rev_speed') { b = rand(r, 2, 6 + d); a = b * rand(r, 4, 12 + d * 4); }
      else if (op === 'pct_of') { b = choose(r, [10, 20, 25, 50]); a = rand(r, 2, 12 + d * 4) * 20; }
      else { a = rand(r, -12, 8); b = a + rand(r, 3, 18); }
      break;
    }
    case 'expr7': {
      op = 'expr7';
      a = rand(r, 2, 6 + d * 2);
      b = rand(r, -9 * maxD, 9 * maxD);
      c = rand(r, -9 * maxD, 9 * maxD);
      if (b + c === 0) c += 3;
      break;
    }
    case 'eq7': {
      op = 'lin7';
      a = rand(r, 2, 6 + d * 2);
      const x = rand(r, -5 - d * 2, 9 + d * 3);
      b = rand(r, -15, 20);
      c = a * x + b;
      break;
    }
    case 'pow7': {
      op = choose(r, ['pow_val', 'pow_mul']);
      if (op === 'pow_val') { a = choose(r, [-3, -2, 2, 3, 4, 5]); b = rand(r, 2, a === 2 || a === -2 ? 4 + d : 3); }
      else { a = choose(r, [2, 3, 4, 5, 10]); b = rand(r, 1, 3); c = rand(r, 2, 3); }
      break;
    }
    case 'poly7': {
      op = choose(r, ['poly_at', 'poly_val']);
      if (op === 'poly_at') { a = rand(r, 2, 9); b = rand(r, 2, 9); c = rand(r, 2, 6 + d * 2); }
      else { a = rand(r, 1, 4 + d); b = rand(r, -10, 15) || 3; c = rand(r, 2, 5 + d); }
      break;
    }
    case 'fsu7': {
      op = choose(r, ['fsu_sq', 'fsu_diff']);
      if (op === 'fsu_sq') { a = rand(r, 2, 9 + d * 3); b = rand(r, 1, 6 + d); }
      else { b = rand(r, 2, 7 + d * 2); a = b + rand(r, 2, 8 + d * 3); }
      break;
    }
    case 'sys7': {
      op = 'sys_x';
      a = rand(r, 3, 12 + d * 4);
      b = rand(r, 1, a - 1);
      break;
    }
    case 'adj7': {
      op = 'adj_ang';
      a = rand(r, 25, 155);
      break;
    }
    case 'tri7': {
      op = 'tri_ang';
      a = rand(r, 25, 80);
      b = rand(r, 25, 145 - a);
      break;
    }
    case 'iso7': {
      op = choose(r, ['iso_base', 'iso_top']);
      if (op === 'iso_base') { a = rand(r, 10, 70) * 2; }
      else { a = rand(r, 25, 75); }
      break;
    }
    case 'par7': {
      op = 'par_ang';
      a = rand(r, 30, 150);
      c = rand(r, 0, 1);
      break;
    }
    case 'seg7': {
      op = choose(r, ['seg_mid', 'seg_sum']);
      if (op === 'seg_mid') { a = rand(r, 2, 12); b = a + 2 * rand(r, 2, 8 + d * 3); }
      else { a = rand(r, 3, 14 + d * 4); b = rand(r, 3, 14 + d * 4); }
      break;
    }
    case 'per7': {
      op = 'tri_perim';
      a = rand(r, 5, 15 + d * 4);
      b = rand(r, 5, 15 + d * 4);
      c = rand(r, Math.abs(a - b) + 2, a + b - 2);
      break;
    }
    case 'spd7': {
      op = choose(r, ['phys_s', 'phys_v']);
      if (op === 'phys_s') { a = rand(r, 3, 15 + d * 5); b = rand(r, 2, 8 + d * 2); }
      else { b = rand(r, 2, 9 + d); a = b * rand(r, 3, 12 + d * 4); }
      break;
    }
    case 'rho7': {
      op = choose(r, ['phys_rho', 'phys_m']);
      if (op === 'phys_rho') { b = rand(r, 2, 6 + d); a = b * choose(r, [200, 400, 500, 600, 800, 1000, 1200]); }
      else { a = choose(r, [400, 500, 800, 1000, 1200]); b = rand(r, 2, 6 + d); }
      break;
    }
    case 'grav7': {
      op = 'phys_f';
      a = rand(r, 2, 18 + d * 8);
      break;
    }
    case 'pres7': {
      op = 'phys_p';
      b = rand(r, 2, 6 + d);
      a = b * rand(r, 15, 60 + d * 20);
      break;
    }
    case 'work7': {
      op = 'phys_a';
      a = rand(r, 10, 40 + d * 20);
      b = rand(r, 2, 10 + d * 4);
      break;
    }
    case 'powf7': {
      op = 'phys_n';
      b = rand(r, 2, 8 + d * 2);
      a = b * rand(r, 20, 60 + d * 20);
      break;
    }
    default: throw Error(`Неизвестная тема: ${kind}`);
  }
  return k ? { op, a, b, c, k } : { op, a, b, c };
}

export function mathCards(klass, subject, id, d, count, r) {
  const list = subject === 'mat' ? MAT[klass] : subject === 'alg' ? ALG7 : subject === 'geom' ? GEOM7 : FIZ7;
  const topic = list.find((x) => x[0] === id);
  if (!topic) throw Error(`Тема не найдена: ${id}`);
  const kind = topic[2];
  const pool = new Map();
  for (let i = 0; i < 600; i++) {
    const x = nextExp(kind, d, r);
    pool.set(formatExpr(x), x);
    if (pool.size >= 120) break;
  }
  const available = shuffled([...pool.values()], r);
  const used = new Set();
  const pick = (pred = () => true) => {
    const x = available.find((e) => !used.has(formatExpr(e)) && pred(e));
    if (!x) throw Error('Не хватает разных выражений');
    used.add(formatExpr(x));
    return x;
  };
  const takeDistinct = (n) => {
    const arr = [];
    for (let j = 0; j < n; j++) {
      arr.push(pick((x) => !arr.some((y) => formatAnswer(y) === formatAnswer(x))));
    }
    return arr;
  };

  const podskazka = (es) => (es.every((e) => e.op === es[0].op)
    ? hintFor(es[0]) : 'Для каждой записи вспомни своё правило и считай по шагам.');

  const get = (type) => {
    if (type === 'Впиши') {
      const es = [];
      const need = 4;
      for (let j = 0; j < need; j++) {
        if (available.filter((x) => !used.has(formatExpr(x))).length < 10 && es.length >= 3) break;
        es.push(pick());
      }
      return {
        type,
        prompt: kind === 'sys7' ? 'Реши системы и впиши ответы.' : 'Вычисли и впиши ответ.',
        primery: es.map(formatExpr),
        answer: es.map((e, j) => `${j + 1}) ${formatAnswer(e)}`).join('; '),
        hint: podskazka(es),
        solution: es.map((e, j) => `${j + 1}) ${solutionFor(e)}`).join(' '),
        data: { kind: 'column', exprs: es },
      };
    }
    if (type === 'Соедини') {
      const es = takeDistinct(3);
      const rot = rand(r, 1, es.length - 1);
      const vs = es.map(formatAnswer);
      const right = vs.map((_, j) => vs[(j + rot) % vs.length]);
      return {
        type,
        prompt: 'Соедини запись с её ответом.',
        grid: es.map((e, j) => [formatExpr(e), right[j]]),
        answer: es.map((e, j) => `${j + 1}) ${vs[j]}`).join('; '),
        hint: 'Вычисли каждое выражение отдельно и найди совпадение в правом столбце.',
        solution: es.map((e, j) => `${j + 1}) ${solutionFor(e)}`).join(' '),
        data: { kind: 'match', exprs: es, right },
      };
    }
    if (type === 'Таблица') {
      const es = takeDistinct(3);
      return {
        type,
        prompt: 'Заполни пустые клетки таблицы.',
        table: [['Запись', 'Ответ'], ...es.map((e) => [formatExpr(e), ''])],
        answer: es.map(formatAnswer).join('; '),
        hint: podskazka(es),
        solution: es.map((e, j) => `${j + 1}) ${solutionFor(e)}`).join(' '),
        data: { kind: 'table', exprs: es },
      };
    }
    if (type === 'Исправь') {
      const e = pick();
      const v = calcExpr(e);
      let wrong;
      if (typeof v === 'object' && v !== null) {
        wrong = fracStr(v.p + 1, v.q);
      } else if (e.op === 'sys_x') {
        wrong = `x = ${fmt(e.a + 1)}, y = ${fmt(e.b)}`;
      } else {
        const fake = { ...e };
        const fakeVal = formatAnswer(fake);
        wrong = fakeVal.replace(/^([−\d,]+)/, (m) => fmt(Number(m.replace('−', '-').replace(',', '.')) + (v >= 0 ? 1 : -1)));
        if (wrong === formatAnswer(e)) wrong = `${wrong}0`;
      }
      return {
        type,
        prompt: `Найди и исправь ошибку: ${formatExpr(e)}. Неверный ответ: ${wrong}.`,
        answer: formatAnswer(e),
        hint: hintFor(e),
        solution: solutionFor(e),
        data: { kind: 'fix', exprs: [e], wrong },
      };
    }
    if (type === 'Задача') {
      const e = pick();
      return {
        type,
        prompt: wordProblem(e),
        answer: formatAnswer(e),
        hint: hintFor(e),
        solution: solutionFor(e),
        data: { kind: 'story', exprs: [e] },
      };
    }
    // Лишнее: находим выражение с наибольшим (или единственным отличающимся) ответом
    let pair = null;
    if (kind !== 'sys7') {
      for (const e of available) {
        if (used.has(formatExpr(e))) continue;
        const val = formatAnswer(e);
        const q = available.find((x) => formatExpr(x) !== formatExpr(e) && !used.has(formatExpr(x)) && formatAnswer(x) === val);
        const est = q && available.some((x) => !used.has(formatExpr(x)) && formatAnswer(x) !== val && edinica(x) === edinica(e));
        if (est) { pair = [e, q]; break; }
      }
    }
    if (pair) {
      for (const e of pair) used.add(formatExpr(e));
      const odd = pick((x) => formatAnswer(x) !== formatAnswer(pair[0]) && edinica(x) === edinica(pair[0]));
      const es = shuffled([...pair, odd], r);
      const index = es.indexOf(odd);
      return {
        type: 'Лишнее',
        prompt: `Найди лишнее выражение, ответ которого отличается от двух других: ${es.map(formatExpr).join('; ')}.`,
        answer: formatExpr(odd),
        hint: 'Посчитай все три выражения: у двух получатся одинаковые ответы.',
        solution: es.map((e, j) => `${j + 1}) ${formatExpr(e)}: ${formatAnswer(e)}.`.replace(/\.\.$/u, '.')).join(' ') + ` Отличается: ${formatExpr(odd)}.`,
        data: { kind: 'odd', exprs: es, index, property: 'result' },
      };
    }
    // величину берём только такую, у которой найдётся три разных ответа
    const raznyh = (e) => new Set(available.filter((x) => !used.has(formatExpr(x)) && edinica(x) === edinica(e))
      .map((x) => (kind === 'sys7' ? x.a : formatAnswer(x)))).size;
    const pervyy = pick((x) => kind === 'sys7' || raznyh(x) >= 3);
    const es = [pervyy];
    while (es.length < 3) {
      es.push(pick((x) => edinica(x) === edinica(pervyy) && !es.some((y) => (kind === 'sys7' ? y.a === x.a : formatAnswer(y) === formatAnswer(x)))));
    }
    const nums = es.map((e) => {
      const v = calcExpr(e);
      if (typeof v === 'object' && v !== null) return v.p / v.q;
      return v;
    });
    const maxVal = Math.max(...nums);
    const index = nums.indexOf(maxVal);
    const odd = es[index];
    return {
      type: 'Лишнее',
      prompt: `${kind === 'sys7' ? 'Найди систему с наибольшим значением x' : 'Найди запись с наибольшим ответом'}: ${es.map(formatExpr).join('; ')}.`,
      answer: formatExpr(odd),
      hint: 'Найди значение каждой записи и сравни числа.',
      solution: es.map((e, j) => `${j + 1}) ${formatExpr(e)}: ${formatAnswer(e)}.`.replace(/\.\.$/u, '.')).join(' ') + ` Наибольший ответ у записи ${formatExpr(odd)}.`,
      data: { kind: 'odd', exprs: es, index, property: 'maximum' },
    };
  };

  return nabratVidy(count, r).map((type, i) => ({
    ...get(type),
    id: `${subject}-${id}-${i}`,
  }));
}
