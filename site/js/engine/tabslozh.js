// Движок таблицы сложения и вычитания до 20: разбор клетки, состав числа, переход через десяток и задания тренажёра.

export const REZHIMY = [
  ['do10', 'До 10'],
  ['do20', 'До 20'],
  ['perehod', 'С переходом через десяток'],
];

export const VIDY = {
  slozhenie: 'Сложение',
  vychitanie: 'Вычитание',
  propusk: 'Пропущенное число',
  sravnenie: 'Что больше',
};

/** Случайные числа с повторяемым посевом (без Math.random в тестах). */
export function generator(seed = 1) {
  let s = Number(seed) >>> 0 || 1;
  return (lo, hi) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return lo + Math.floor((s / 4294967296) * (hi - lo + 1));
  };
}

export function peremeshat(arr, rand) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Переход через десяток: оба слагаемых однозначные (2–9), а сумма больше 10. */
export const isPerehod = (a, b) => a >= 2 && a <= 9 && b >= 2 && b <= 9 && a + b > 10;

/** Состав числа n из двух натуральных слагаемых. Для 11–18 в школе берут однозначные пары. */
export function sostavChisla(n, tolkoOdnocifr = false) {
  const max = tolkoOdnocifr ? Math.min(9, n - 1) : n - 1;
  const min = tolkoOdnocifr ? Math.max(1, n - 9) : 1;
  const pary = [];
  for (let x = min; x <= max; x++) pary.push([x, n - x]);
  return pary;
}

/** Пошаговый переход через десяток для сложения a + b. */
export function razlozhitPerehod(a, b) {
  if (!isPerehod(a, b)) return null;
  const do10 = 10 - a;
  const ost = b - do10;
  const sum = a + b;
  return {
    do10,
    ost,
    zapis: `${a} + ${b} = ${a} + ${do10} + ${ost} = 10 + ${ost} = ${sum}`,
    shagi: [
      `Дополним ${a} до 10: не хватает ${do10}.`,
      `Разложим ${b} на ${do10} и ${ost}.`,
      `Сложим: ${a} + ${do10} = 10, потом 10 + ${ost} = ${sum}.`,
    ],
  };
}

/** Пошаговый переход через десяток для вычитания sum − a. */
export function razlozhitVychitanie(sum, a) {
  const b = sum - a;
  if (!(sum > 10 && sum <= 18 && a >= 2 && a <= 9 && b >= 2 && b <= 9)) return null;
  const do10 = sum - 10;
  const ost = a - do10;
  return {
    do10,
    ost,
    zapis: `${sum} − ${a} = ${sum} − ${do10} − ${ost} = 10 − ${ost} = ${b}`,
    shagi: [
      `Уберём сначала до 10: вычтем ${do10}.`,
      `Осталось вычесть ${ost}, потому что ${a} = ${do10} + ${ost}.`,
      `Посчитаем: 10 − ${ost} = ${b}.`,
    ],
  };
}

/** Всё, что показываем под таблицей при нажатии на клетку (a, b). */
export function cellInfo(a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || a > 10 || b < 1 || b > 10) {
    throw new RangeError('Слагаемые должны быть целыми от 1 до 10.');
  }
  const sum = a + b;
  const perehod = isPerehod(a, b);
  const obratnye = a === b
    ? [`${sum} − ${a} = ${b}`]
    : [`${sum} − ${a} = ${b}`, `${sum} − ${b} = ${a}`];
  const perestanovka = a === b ? null : `${b} + ${a} = ${sum}`;
  const sostav = sostavChisla(sum, sum >= 11 && sum <= 18);
  const shagi = perehod ? razlozhitPerehod(a, b) : null;
  return {
    a,
    b,
    sum,
    primer: `${a} + ${b} = ${sum}`,
    perestanovka,
    obratnye,
    sostav,
    perehod,
    shagi,
  };
}

/** Строки таблицы 10×10: rows[i][j] = (i+1)+(j+1). */
export function tablica() {
  return Array.from({ length: 10 }, (_, i) => Array.from({ length: 10 }, (_, j) => ({
    a: i + 1,
    b: j + 1,
    sum: i + j + 2,
    perehod: isPerehod(i + 1, j + 1),
  })));
}

/** Простые задачи для примеров на странице. Имена только из разрешённого списка. */
export const ZADACHI = [
  { imya: 'Коля', text: 'У Коли было 7 наклеек. Лена дала ему ещё 5. Сколько наклеек стало у Коли?', reshenie: '7 + 5 = 7 + 3 + 2 = 12', otvet: 12 },
  { imya: 'Петя', text: 'Петя собрал 8 яблок, а Оля – 6. Сколько яблок они собрали вместе?', reshenie: '8 + 6 = 8 + 2 + 4 = 14', otvet: 14 },
  { imya: 'Миша', text: 'У Миши было 13 карандашей. Он отдал Кате 5 карандашей. Сколько осталось?', reshenie: '13 − 5 = 13 − 3 − 2 = 8', otvet: 8 },
  { imya: 'Света', text: 'Света нашла 9 ракушек, а Игорь – 4. Сколько ракушек у них всего?', reshenie: '9 + 4 = 9 + 1 + 3 = 13', otvet: 13 },
];

/** Все уникальные пары слагаемых 2–9 для таблицы столбиками «2 + …». */
export function stolbikiTablicy() {
  return Array.from({ length: 8 }, (_, k) => {
    const a = k + 2;
    return {
      a,
      rows: Array.from({ length: 9 }, (_, j) => {
        const b = j + 1;
        return { a, b, sum: a + b, perehod: isPerehod(a, b) };
      }),
    };
  });
}

/** Уникальные примеры до 10 (сложение и вычитание, без нулей). */
export function primeryDo10(seed = 11, count = 24) {
  const rand = generator(seed);
  const addPool = [];
  const subPool = [];
  for (let a = 1; a <= 9; a++) {
    for (let b = 1; b <= 9; b++) {
      if (a + b <= 10) {
        addPool.push({ vid: 'add', a, b, otvet: a + b, text: `${a} + ${b} = ` });
        subPool.push({ vid: 'sub', a: a + b, b: a, otvet: b, text: `${a + b} − ${a} = ` });
      }
    }
  }
  const half = Math.floor(count / 2);
  return [
    ...peremeshat(addPool, rand).slice(0, half),
    ...peremeshat(subPool, rand).slice(0, count - half),
  ];
}

/** Уникальные примеры до 20 с переходом через десяток (суммы 11–18). */
export function primeryDo20Perehod(seed = 23, count = 24) {
  const rand = generator(seed);
  const addPool = [];
  const subPool = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = 2; b <= 9; b++) {
      if (a + b > 10) {
        const s = a + b;
        addPool.push({ vid: 'add', a, b, otvet: s, text: `${a} + ${b} = ` });
        subPool.push({ vid: 'sub', a: s, b: a, otvet: b, text: `${s} − ${a} = ` });
      }
    }
  }
  const half = Math.floor(count / 2);
  return [
    ...peremeshat(addPool, rand).slice(0, half),
    ...peremeshat(subPool, rand).slice(0, count - half),
  ];
}

/** Карточки для вырезания (лицевая — пример, оборот — ответ). */
export function kartochki(seed = 31, count = 12) {
  const rand = generator(seed);
  const pool = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = a; b <= 9; b++) {
      if (a + b > 10) {
        pool.push({
          front: `${a} + ${b}`,
          back: String(a + b),
          hint: razlozhitPerehod(a, b).zapis,
        });
      }
    }
  }
  return peremeshat(pool, rand).slice(0, count);
}

/** Данные для листа «Засели домики» (состав чисел 11–18). */
export function domiki() {
  return [11, 12, 13, 14, 15, 16, 17, 18].map((n) => {
    const pary = [];
    for (let x = Math.max(2, n - 9); x <= Math.floor(n / 2); x++) {
      pary.push([x, n - x]);
    }
    return { n, pary };
  });
}

/** Числовые пирамиды: каждый верхний кирпичик равен сумме двух под ним. */
export function piramidy() {
  const make = (base) => {
    const rows = [base.slice()];
    while (rows[rows.length - 1].length > 1) {
      const prev = rows[rows.length - 1];
      rows.push(Array.from({ length: prev.length - 1 }, (_, i) => prev[i] + prev[i + 1]));
    }
    return rows.reverse(); // сверху вершина, внизу основание
  };
  return [
    make([2, 3, 4]),
    make([3, 2, 5]),
    make([4, 3, 2]),
    make([1, 5, 3]),
    make([2, 4, 3, 1]),
    make([3, 1, 2, 4]),
  ];
}

/** Уникальные варианты ответа (один верный и два правдоподобных неверных). */
function sdelatVarianty(right, badList, pos, rand) {
  const bad = [...new Set(badList.map(String))].filter((x) => x !== String(right));
  while (bad.length < 2) {
    const num = Number(right);
    const cand = String(Number.isFinite(num) ? Math.max(1, num + rand(1, 3)) : right);
    if (cand !== String(right) && !bad.includes(cand)) bad.push(cand);
  }
  const out = bad.slice(0, 2);
  out.splice(pos, 0, String(right));
  return out;
}

/** Серия заданий для тренажёра. Позиции верного ответа равномерно перемешаны. */
export function seriya(vid = 'slozhenie', perehod = false, posev = 1, count = 8) {
  if (!VIDY[vid]) throw new RangeError(`Неизвестный вид задания: ${vid}`);
  const rand = generator(posev);
  const places = peremeshat(Array.from({ length: count }, (_, i) => i % 3), rand);
  const seen = new Set();
  const out = [];

  for (let attempt = 0; out.length < count && attempt < 400; attempt++) {
    let a, b;
    if (perehod) {
      a = rand(2, 9);
      b = rand(Math.max(2, 11 - a), 9);
    } else {
      a = rand(1, 10);
      b = rand(1, 10);
    }
    const sum = a + b;
    const key = `${vid}:${a}:${b}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const pos = places[out.length];
    let pole, vopros, right, bad, h, razbor;

    if (vid === 'slozhenie') {
      pole = `${a} + ${b} = ?`;
      vopros = 'Сколько получится?';
      right = sum;
      bad = [sum + 1, sum - 1, sum + 2, Math.max(1, sum - 2)];
      h = perehod ? razlozhitPerehod(a, b).shagi[0] : `Прибавляй по частям от ${Math.max(a, b)}.`;
      razbor = perehod ? razlozhitPerehod(a, b).zapis : `${a} + ${b} = ${sum}. Проверка: ${sum} − ${b} = ${a}.`;
    } else if (vid === 'vychitanie') {
      pole = `${sum} − ${a} = ?`;
      vopros = 'Сколько останется?';
      right = b;
      bad = [b + 1, Math.max(1, b - 1), b + 2, Math.max(1, b - 2)];
      h = perehod ? razlozhitVychitanie(sum, a).shagi[0] : `Какое число нужно прибавить к ${a}, чтобы получить ${sum}?`;
      razbor = perehod ? razlozhitVychitanie(sum, a).zapis : `${sum} − ${a} = ${b}. Проверка: ${b} + ${a} = ${sum}.`;
    } else if (vid === 'propusk') {
      const lev = out.length % 2 === 0;
      pole = lev ? `□ + ${b} = ${sum}` : `${a} + □ = ${sum}`;
      vopros = 'Какое число пропущено?';
      right = lev ? a : b;
      const izvestno = lev ? b : a;
      bad = [right + 1, Math.max(1, right - 1), right + 2, izvestno + 1];
      h = `Чтобы найти неизвестное слагаемое, вычти из ${sum} число ${izvestno}.`;
      razbor = `${sum} − ${izvestno} = ${right}. Проверка: ${a} + ${b} = ${sum}.`;
    } else {
      // sravnenie
      const delta = rand(-2, 2);
      const c = Math.max(1, Math.min(10, a + (delta === 0 ? 0 : delta > 0 ? 1 : -1)));
      const d = Math.max(1, Math.min(10, b + (delta === 0 ? 0 : delta < 0 ? 1 : -1)));
      const left = a + b;
      const rightSum = c + d;
      pole = `${a} + ${b} … ${c} + ${d}`;
      vopros = 'Какой знак пропущен?';
      right = left === rightSum ? '=' : left > rightSum ? '>' : '<';
      bad = ['<', '=', '>'];
      h = `Сначала посчитай сумму слева, потом справа.`;
      razbor = `${a} + ${b} = ${left}, а ${c} + ${d} = ${rightSum}. Значит, ${left} ${right} ${rightSum}.`;
    }

    const opts = vid === 'sravnenie'
      ? peremeshat(['<', '=', '>'], rand)
      : sdelatVarianty(right, bad, pos, rand);
    // Для сравнения тоже гарантируем, что верный ответ стоит на pos (не всегда 0).
    if (vid === 'sravnenie') {
      const k = opts.indexOf(String(right));
      [opts[k], opts[pos]] = [opts[pos], opts[k]];
    }

    out.push({
      vid,
      a,
      b,
      sum,
      pole,
      vopros,
      otvet: String(right),
      h,
      razbor,
      v: opts.map((t) => ({ t, verno: t === String(right), h })),
    });
  }

  return out;
}
