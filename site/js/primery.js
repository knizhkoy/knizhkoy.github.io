// Примеры: таблица умножения, сложение и вычитание. Только подбор, без внешнего вида — проверяется автотестом.

const shuffle = (list, rnd) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** Набрать count примеров из [вопрос, ответ]; повторяются, только когда разные кончились. */
const fill = (all, count, rnd) => {
  const pool = [...all].map(([q, a]) => ({ q, a }));
  const out = [];
  while (pool.length && out.length < count) {
    const next = shuffle(pool, rnd);
    if (out.length && out.at(-1).q === next[0].q) next.push(next.shift());
    out.push(...next);
  }
  return out.slice(0, count);
};

/**
 * @param nums какие столбцы таблицы учим: [2, 3, …, 9]
 * @param kind 'mul' — умножение, 'div' — деление, 'mix' — вперемешку
 * @returns [{ q: '6 × 7', a: 42 }] — 48 примеров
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
  return fill(all, 48, rnd);
}

/** Какие суммы a + b = c годятся; вычитание берём из них же: c − b = a. */
const RANGES = {
  10: (a, b) => a + b <= 10,
  20: (a, b) => a + b > 10 && a + b <= 20 && a >= 10 && b < 10, // без перехода: 12 + 5, 17 − 5
  perehod: (a, b) => a < 10 && b < 10 && a + b > 10, // через десяток: 8 + 5, 13 − 5
  100: (a, b) => a > 10 && b > 2 && a + b > 20 && a + b <= 100,
};
/**
 * Сложение и вычитание.
 * @param range '10' | '20' | 'perehod' | '100'
 * @param op 'add' | 'sub' | 'mix' — вперемешку поровну
 * @param gap true — пропущено не последнее число: «□ + 3 = 7»
 */
export function makeSums(range, op, count, { gap = false, rnd = Math.random } = {}) {
  const max = range === '100' ? 97 : 19;
  const plus = new Map();
  const minus = new Map();
  for (let a = 1; a <= max; a++) {
    for (let b = 1; b <= max; b++) {
      if (!RANGES[range](a, b)) continue;
      const c = a + b;
      if (gap) {
        plus.set(`□ + ${b} = ${c}`, a);
        plus.set(`${a} + □ = ${c}`, b);
        minus.set(`□ − ${b} = ${a}`, c);
        minus.set(`${c} − □ = ${a}`, b);
      } else {
        plus.set(`${a} + ${b}`, c);
        minus.set(`${c} − ${b}`, a);
      }
    }
  }
  if (op === 'add') return fill(plus, count, rnd);
  if (op === 'sub') return fill(minus, count, rnd);
  const left = Math.ceil(count / 2);
  return shuffle([...fill(plus, left, rnd), ...fill(minus, count - left, rnd)], rnd);
}
