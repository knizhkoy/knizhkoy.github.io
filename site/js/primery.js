// Примеры на таблицу умножения: подбор и место каждого на листе. Без внешнего вида — проверяется автотестом.

export const COLS = 4;
export const ROWS = 12;

const shuffle = (list, rnd) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * @param nums какие столбцы таблицы учим: [2, 3, …, 9]
 * @param kind 'mul' — умножение, 'div' — деление, 'mix' — вперемешку
 * @returns [{ q: '6 × 7', a: 42 }] — COLS × ROWS примеров; повторяются, только когда разные кончились
 */
export function makeExamples(nums, kind, rnd = Math.random) {
  const all = new Map();
  for (const n of nums) {
    for (let k = 2; k <= 9; k++) {
      if (kind !== 'div') {
        all.set(`${n} × ${k}`, n * k);
        all.set(`${k} × ${n}`, n * k);
      }
      if (kind !== 'mul') {
        all.set(`${n * k} : ${n}`, k);
        all.set(`${n * k} : ${k}`, n);
      }
    }
  }
  const pool = [...all].map(([q, a]) => ({ q, a }));
  const out = [];
  while (pool.length && out.length < COLS * ROWS) {
    const next = shuffle(pool, rnd);
    if (out.length && out.at(-1).q === next[0].q) next.push(next.shift());
    out.push(...next);
  }
  return out.slice(0, COLS * ROWS);
}

/** Место примера на листе А4, мм: левый край и линия строки. Считают столбиками сверху вниз. */
export const placeOf = (i) => ({ x: 15 + Math.floor(i / ROWS) * 46, y: 52 + (i % ROWS) * 19 });
