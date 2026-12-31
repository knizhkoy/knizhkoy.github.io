import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GEN_VIDY,
  IMENA_DETEY,
  KLASSY,
  SOOBRAZITELNOST,
  SPOSOBY,
  VOPROSY,
  checkPravda,
  checkPoryadok,
  checkTablica,
  proveritOtvet,
  sobratNaborDlyaPdf,
  solvePereliv,
  sozdatZadachu,
  vseZadachi,
  zadachiPoKlassu,
} from '../site/js/engine/logz.js';

/* ---------- Независимые решатели ---------- */
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const uniq = (a) => [...new Set(a)];
const product = (lists) => lists.reduce((acc, l) => acc.flatMap((p) => l.map((x) => [...p, x])), [[]]);
const bools = (n) => product(Array(n).fill([true, false]));
const subsets = (a, k) => (k === 0 ? [[]] : a.length < k ? [] : [...subsets(a.slice(1), k - 1).map((s) => [a[0], ...s]), ...subsets(a.slice(1), k)]);

/** Поиск в ширину: наименьшее число ходов до цели. */
function bfs(start, goal, moves) {
  let front = [start];
  const seen = new Set([JSON.stringify(start)]);
  for (let d = 0; front.length; d++) {
    if (front.some(goal)) return d;
    const next = [];
    for (const s of front) for (const t of moves(s)) { const k = JSON.stringify(t); if (!seen.has(k)) { seen.add(k); next.push(t); } }
    front = next;
  }
  return null;
}
/** Кувшины объёмом V; tap – есть кран и слив. */
const jugs = (V, start, goal, tap) => bfs(start, goal, (s) => {
  const out = [];
  V.forEach((_, i) => {
    if (tap) { out.push(s.map((x, k) => (k === i ? V[i] : x))); out.push(s.map((x, k) => (k === i ? 0 : x))); }
    V.forEach((__, j) => { const d = Math.min(s[i], V[j] - s[j]); if (i !== j && d > 0) out.push(s.map((x, k) => (k === i ? x - d : k === j ? x + d : x))); });
  });
  return out;
});
/** Переправа: у каждого вида число на левом берегу; load – кто может плыть; safe – берега без беды. */
const river = (all, load, safe = () => true) => bfs([...all, 0], (s) => s.slice(0, -1).every((x) => x === 0), (s) => {
  const side = s.at(-1);
  const here = all.map((n, i) => (side ? n - s[i] : s[i]));
  return product(here.map((n) => range(0, n))).filter(load)
    .map((c) => [...all.map((_, i) => s[i] + (side ? c[i] : -c[i])), 1 - side])
    .filter((t) => safe(t.slice(0, -1)) && safe(all.map((n, i) => n - t[i])));
});
/** Наименьшее число взвешиваний: hyps – возможности, queries – взвешивания, done – всё ли ясно. */
function depth(hyps, queries, done, max = 6) {
  const memo = new Map();
  const can = (h, d) => {
    if (done(h)) return true;
    if (!d) return false;
    const key = `${d}|${h.map((x) => x.id).join(',')}`;
    if (!memo.has(key)) {
      memo.set(key, queries.some((q) => {
        const parts = new Map();
        for (const x of h) { const o = q(x); if (!parts.has(o)) parts.set(o, []); parts.get(o).push(x); }
        return parts.size > 1 && [...parts.values()].every((p) => can(p, d - 1));
      }));
    }
    return memo.get(key);
  };
  return range(0, max).find((d) => can(hyps, d));
}
const oneFake = (n, w) => {
  // для одной монеты известного веса достаточно рекурсии по размеру кучки
  const f = (m) => (m <= 1 ? 0 : 1 + Math.min(...range(1, Math.floor(m / 2)).map((k) => Math.max(f(k), f(m - 2 * k)))));
  return w ? f(n) : null;
};
const gridSegs = (w, h) => {
  const segs = [];
  for (let y = 0; y <= h; y++) for (let x = 0; x < w; x++) segs.push(`h${x},${y}`);
  for (let x = 0; x <= w; x++) for (let y = 0; y < h; y++) segs.push(`v${x},${y}`);
  const squares = [];
  for (let s = 1; s <= Math.min(w, h); s++) for (let x = 0; x + s <= w; x++) for (let y = 0; y + s <= h; y++) {
    squares.push(range(0, s - 1).flatMap((i) => [`h${x + i},${y}`, `h${x + i},${y + s}`, `v${x},${y + i}`, `v${x + s},${y + i}`]));
  }
  return { segs, squares };
};
/** Сколько спичек убрать, чтобы осталось ровно n квадратов (noExtra – без лишних спичек). */
const remove = (w, h, n, noExtra) => {
  const { segs, squares } = gridSegs(w, h);
  return range(0, segs.length).find((k) => subsets(segs, k).some((cut) => {
    const left = squares.filter((s) => s.every((e) => !cut.includes(e)));
    return left.length === n && (!noExtra || segs.every((e) => cut.includes(e) || left.some((s) => s.includes(e))));
  }));
};
/** Наименьшее k, при котором любая выборка k предметов удовлетворяет условию. */
const mustDraw = (counts, ok) => range(0, counts.reduce((a, b) => a + b, 0)).find((k) => product(counts.map((c) => range(0, c))).filter((d) => d.reduce((a, b) => a + b, 0) === k).every(ok));
const truthSets = (n, stmts) => bools(n).filter((t) => stmts.every(([who, claim]) => t[who] === claim(t)));
const count = (t) => t.filter(Boolean).length;
const orders = (names, ok) => perms(names).filter((o) => ok(Object.fromEntries(o.map((x, i) => [x, i])), o));
/** Замощение доминошками через паросочетание. */
const tileable = (cells) => {
  const set = new Set(cells.map(String));
  if (cells.length % 2) return false;
  const match = new Map();
  const aug = ([x, y], seen) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].some((c) => {
    const k = String(c);
    if (!set.has(k) || seen.has(k)) return false;
    seen.add(k);
    if (!match.has(k) || aug(match.get(k), seen)) { match.set(k, [x, y]); return true; }
    return false;
  });
  return cells.filter(([x, y]) => (x + y) % 2 === 0).filter((c) => aug(c, new Set())).length * 2 === cells.length;
};
const board = (n, cut = []) => product([range(0, n - 1), range(0, n - 1)]).filter((c) => !cut.includes(String(c)));

const F = ['круг', 'квадрат', 'треугольник'];

/* Каждая задача решается заново: функция возвращает ВСЕ возможные ответы. */
const R = {
  'z12-01': () => uniq(perms(F).filter(([k, l]) => k !== 'круг' && k !== 'квадрат' && l !== 'круг').map((p) => p[2])),
  'z12-02': () => uniq(perms(['кот', 'рыбка', 'попугай']).filter(([, m, k]) => m !== 'попугай' && m !== 'кот' && k !== 'попугай').map((p) => p[0])),
  'z12-03': () => ['под столом', 'на стуле', 'в шкафу'].filter((m) => !(m !== 'под столом')),
  'z12-04': () => ['в красной', 'в синей', 'в жёлтой'].filter((c) => c !== 'в красной' && c !== 'в жёлтой'),
  'z12-05': () => [String(oneFake(3, 1))],
  'z12-06': () => { const s = 1; const ya = 2 * s; return [String((2 * ya) / s)]; },
  'z12-07': () => { const t = orders(['кот', 'заяц', 'ёж'], (p) => p['кот'] < p['заяц'] && p['заяц'] < p['ёж']); return uniq(t.map((o) => o[2])); },
  'z12-08': () => [String(jugs([3, 5], [0, 0], (s) => s.includes(2), true))],
  'z12-09': () => [String(river([3], (c) => c[0] <= 1))],
  'z12-10': () => [String(river([1, 2], ([m, d]) => (m === 1 && d === 0) || (m === 0 && d >= 1 && d <= 2)))],
  'z12-11': () => uniq(orders(['Коля', 'Петя', 'Игорь'], (p) => p['Коля'] !== 0 && p['Петя'] === p['Игорь'] + 1).map((o) => o[0])),
  'z12-12': () => [String(3 + 1 + 4)],
  'z12-13': () => uniq(orders(['Лена', 'Оля', 'Катя'], (p) => p['Лена'] < p['Оля'] && p['Катя'] < p['Лена']).map((o) => o[2])),
  'z12-14': () => { const d = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье']; return d.filter((_, i) => d[(i + 2) % 7] === 'пятница'); },
  'z12-15': () => [`на ${8 + 3 - (5 + 3)}`],
  'z12-16': () => [String(gridSegs(2, 1).segs.length)],
  'z12-17': () => [String(remove(2, 1, 1, true))],
  'z12-18': () => [String(4 + 2)],
  'z12-19': () => [String(8 + 2)],
  'z12-20': () => { const s = []; for (let k = 1; s.length < 8; k++) s.push(...Array(k).fill(k)); assert.deepEqual(s.slice(0, 7), [1, 2, 2, 3, 3, 3, 4]); return [String(s[7])]; },
  'z12-21': () => [String(2 ** 4)],
  'z12-22': () => [String(3 - 1)],
  'z12-23': () => [String(2 * 4 - 1)],
  'z12-24': () => [String(gridSegs(2, 2).squares.length)],
  'z12-25': () => [String(mustDraw([4, 4], (d) => d.some((x) => x >= 2)))],
  'z12-26': () => [String(mustDraw([5, 3], (d) => d[0] >= 2))],
  'z12-27': () => [String(6 - 1)],
  'z12-28': () => [String(7 + 8 - 12)],
  'z12-29': () => ['морковь'],
  'z12-30': () => [String(9 - 2 - 1)],

  'z34-01': () => {
    const C = ['красный', 'синий', 'жёлтый'];
    const res = product([perms(C), perms(C)]).filter(([cap, bag]) => cap[0] === bag[0] && cap[1] !== bag[1] && cap[2] !== bag[2] && cap[1] === 'красный' && bag[2] === 'красный' && cap[0] !== 'синий');
    return uniq(res.map(([, bag]) => bag[1]));
  },
  'z34-02': () => uniq(perms([1, 2, 3, 4]).filter(([k, l, p, o]) => o === 4 && k > p && k < l).map(([k]) => `на ${k}-м`)),
  'z34-03': () => { const s = truthSets(2, [[0, (t) => !t[0] && !t[1]]]).filter((t) => count(t) === 1); return uniq(s.map((t) => (t[1] ? 'Миша' : 'Петя'))); },
  'z34-04': () => ['Коля', 'Лена', 'Оля'].filter((who) => [who === 'Коля', who !== 'Лена', who !== 'Коля'].filter(Boolean).length === 1),
  'z34-05': () => {
    const who = ['у Кати', 'у Светы', 'у Оли'];
    const res = perms(['красный', 'синий', 'зелёный']).filter(([k, , o]) => [k === 'красный', k !== 'синий', o === 'синий'].filter(Boolean).length === 1);
    return uniq(res.map((p) => who[p.indexOf('красный')]));
  },
  'z34-06': () => [String(oneFake(9, -1))],
  'z34-07': () => range(1, 20).filter((m) => 2 * m === m + 2).map((m) => `${m} кг`),
  'z34-08': () => [String(jugs([3, 5], [0, 0], (s) => s.includes(4), true))],
  'z34-09': () => [String(jugs([8, 5, 3], [8, 0, 0], (s) => s[0] === 4 && s[1] === 4, false))],
  'z34-10': () => [String(bfs([0, 0, 0, 0], (s) => s.every((x) => x === 1), (s) => [0, 1, 2, 3].filter((i) => i === 0 || s[i] === s[0]) // фермер, волк, коза, капуста
    .map((i) => s.map((x, k) => (k === 0 || k === i ? 1 - x : x))).filter(([f, w, g, c]) => !(w === g && f !== g) && !(g === c && f !== g))))],
  'z34-11': () => [String(river([4], (c) => c[0] >= 1 && c[0] <= 2))],
  'z34-12': () => uniq(orders(['Коля', 'Петя', 'Лена', 'Света'], (p) => p['Света'] === 3 && p['Света'] === p['Лена'] + 1 && (p['Коля'] - p['Петя']) * (p['Коля'] - p['Лена']) < 0).map((o) => o[0])),
  'z34-13': () => [`${12 - 5 + 1}-е`],
  'z34-14': () => { const kolya = 0; return [`на ${(kolya - 5) - (kolya - 8)}`]; },
  'z34-15': () => { const d = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье']; return [d[(2 + 10) % 7]]; },
  'z34-16': () => range(0, 50).filter((x) => 9 + x === 2 * (3 + x)).map((x) => `через ${x}`),
  'z34-17': () => [String(range(1, 31).filter((d) => (d - 1) % 7 === 0).length)],
  'z34-18': () => [String(remove(2, 2, 2, true))],
  'z34-19': () => range(1, 20).filter((n) => gridSegs(n, 1).segs.length === 22).map(String),
  'z34-20': () => (subsets(range(0, 3), 2).length === 6 && subsets(range(0, 3), 3).length === 4 ? ['построить пирамиду'] : []), // тетраэдр
  'z34-21': () => { const s = [1, 3, 6, 10, 15]; assert.ok(s.every((x, i) => x === ((i + 1) * (i + 2)) / 2)); return [String((6 * 7) / 2)]; },
  'z34-22': () => { const s = [2, 3]; while (s.length < 6) s.push(s.at(-1) + s.at(-2)); assert.deepEqual(s.slice(0, 5), [2, 3, 5, 8, 13]); return [String(s[5])]; },
  'z34-23': () => { const at = (i) => (i % 2 ? 10 - (i - 1) / 2 : 1 + i / 2); assert.deepEqual(range(0, 5).map(at), [1, 10, 2, 9, 3, 8]); return [String(at(6))]; },
  'z34-24': () => [`${4 * Math.sqrt((4 * 4) / 4)} см`],
  'z34-25': () => [String(2 + 1)],
  'z34-26': () => [String(mustDraw([6, 7, 8], (d) => d.every((x) => x > 0)))],
  'z34-27': () => range(0, 22).filter((b) => 14 + 16 - b === 25 - 3).map(String),
  'z34-28': () => [String(20 - (12 + 9 - 5))],
  'z34-29': () => [String(Math.max(...range(0, 10).filter((g) => g < 3)))],
  'z34-30': () => [`за ${(4 / (3 - 1)) * (5 - 1)}`],

  'z56-01': () => uniq(perms(['термос', 'плед', 'мяч', 'компас']).filter(([m, k, s, i]) => (i === 'мяч' || i === 'компас') && !['термос', 'мяч', 'компас'].includes(m) && !['термос', 'компас'].includes(k) && !['плед', 'компас'].includes(s)).map((p) => ['Миша', 'Катя', 'Света', 'Игорь'][p.indexOf('компас')])),
  'z56-02': () => {
    const res = product([perms([5, 6, 7]), perms(['шахматы', 'плавание', 'танцы'])]).filter(([c, h]) => c[h.indexOf('шахматы')] === 6 && c[0] !== 6 && h[0] !== 'танцы' && c[1] > c[0] && c[2] > c[1]);
    return uniq(res.map(([, h]) => `на ${h[2]}`));
  },
  'z56-03': () => uniq(truthSets(3, [[0, (t) => count(t) === 0], [1, (t) => count(t) === 1]]).map((t) => `только ${['Коля', 'Петя', 'Игорь'].filter((_, i) => t[i]).join()}`)),
  'z56-04': () => uniq(truthSets(4, range(0, 3).map((i) => [i, (t) => !t[(i + 1) % 4] && !t[(i + 3) % 4]])).map((t) => String(count(t)))),
  'z56-05': () => {
    const lie = (d) => d < 3;
    const days = range(0, 6).filter((d) => !lie(d) === lie((d + 6) % 7));
    assert.deepEqual(days, [0, 3]);
    return ['в понедельник или четверг'];
  },
  'z56-06': () => [String(oneFake(27, -1))],
  'z56-07': () => [String(uniq(product(Array(3).fill([-1, 0, 1])).map(([a, b, c]) => a + 3 * b + 9 * c).filter((x) => x > 0)).length)],
  'z56-08': () => range(1, 10).filter((k) => 3 + k === 1 + 2 * k).map((k) => `в ${k} раза`),
  'z56-09': () => [String(jugs([5, 8], [0, 0], (s) => s.includes(6), true))],
  'z56-10': () => [2, 3, 4].filter((t) => jugs([4, 6], [0, 0], (s) => s.includes(t) || s[0] + s[1] === t, true) === null).map((t) => `${t} л`),
  'z56-11': () => [String(river([2, 2], ([a, b]) => (a === 1 && b === 0) || (a === 0 && b >= 1 && b <= 2)))],
  'z56-12': () => [String(bridge([1, 2, 5, 10]))],
  'z56-13': () => uniq(orders(['Коля', 'Лена', 'Петя', 'Оля', 'Миша'], (p) => p['Лена'] > p['Коля'] && p['Миша'] > p['Лена'] && p['Оля'] === p['Миша'] + 1 && p['Петя'] === 4).map((o) => o[2])),
  'z56-14': () => [String((30 / 2) * 5)],
  'z56-15': () => [['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'][100 % 7]],
  'z56-16': () => range(0, 12).filter((x) => 36 - x === 4 * (12 - x)).map(String),
  'z56-17': () => [String(30 + 3 * 4)],
  'z56-18': () => [String(remove(3, 3, 0, false))],
  'z56-19': () => {
    const P = [[0, 0], [2, 0], [0, 2], [1, 0], [1, 1], [0, 1]]; // три вершины и три середины в косых координатах
    const edges = [[0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 0], [3, 4], [4, 5], [5, 3]];
    const has = (a, b) => edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const onLine = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) === (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
    const side = (a, b) => has(a, b) || range(0, 5).some((m) => has(a, m) && has(m, b) && onLine(a, m, b));
    return [String(subsets(range(0, 5), 3).filter(([a, b, c]) => !onLine(a, b, c) && side(a, b) && side(b, c) && side(a, c)).length)];
  },
  'z56-20': () => { assert.deepEqual(range(1, 5).map((n) => n * n), [1, 4, 9, 16, 25]); return ['36']; },
  'z56-21': () => { const s = [3]; while (s.length < 8) s.push(s.length % 2 ? s.at(-1) * 2 : s.at(-1) - 2); assert.deepEqual(s.slice(0, 7), [3, 6, 4, 8, 6, 12, 10]); return [String(s[7])]; },
  'z56-22': () => { const s = [3]; while (s.length < 5) s.push(2 * s.at(-1) + 1); assert.deepEqual(s.slice(0, 4), [3, 7, 15, 31]); return [String(s[4])]; },
  'z56-23': () => [tileable(board(5)) ? 'можно' : 'нельзя'],
  'z56-24': () => [tileable(board(8, ['0,0', '7,7'])) ? 'можно' : 'нельзя'],
  'z56-25': () => [String(Math.sqrt(4 * 9))],
  'z56-26': () => [String(mustDraw([10, 10, 10], (d) => d.some((x) => x >= 3)))],
  'z56-27': () => [String(range(1, 30).find((n) => n > 12))],
  'z56-28': () => range(0, 15).filter((b) => 18 + 15 - b === 30 - 5).map(String),
  'z56-29': () => [String(28 - 17)],
  'z56-30': () => {
    // левые чёрные, левые белые, правые чёрные, правые белые
    return [String(mustDraw([5, 5, 5, 5], ([lc, lw, rc, rw]) => (lc > 0 && rc > 0) || (lw > 0 && rw > 0)))];
  },

  'z78-01': () => {
    const res = product([perms([1, 2, 3]), perms(['кошка', 'собака', 'хомяк'])]).filter(([f, a]) => { // Лена, Оля, Катя
      const at = (x) => f[a.indexOf(x)];
      return f[2] > at('кошка') && f[1] !== 2 && a[1] !== 'кошка' && at('хомяк') > at('собака') && f[0] < f[2] && a[2] !== 'собака';
    });
    assert.equal(res.length, 1);
    return res.map(([f, a]) => `на ${f[a.indexOf('кошка')]}-м`);
  },
  'z78-02': () => {
    const pairs = subsets(range(0, 3), 2); // Коля, Лена, Петя, Оля
    const res = range(0, 6).flatMap((k) => subsets(pairs, k)).filter((g) => [3, 2, 1].every((d, i) => g.filter((e) => e.includes(i)).length === d));
    return uniq(res.map((g) => String(g.filter((e) => e.includes(3)).length)));
  },
  'z78-03': () => uniq(truthSets(3, [[0, (t) => !t[1]], [2, (t) => t[1]], [1, (t) => !t[0] && !t[2]]]).map((t) => `только ${['Коля', 'Миша', 'Оля'].filter((_, i) => t[i]).join()}`)),
  'z78-04': () => uniq(truthSets(2, [0, 1].map((i) => [i, (t) => count(t) === 1])).map((t) => String(2 - count(t)))),
  'z78-05': () => uniq(truthSets(10, range(0, 9).map((i) => [i, (t) => !t[(i + 1) % 10]])).map((t) => String(count(t)))),
  'z78-06': () => uniq(truthSets(2, [[0, (t) => count(t) < 2]]).map((t) => `только ${['Коля', 'Лена'].filter((_, i) => !t[i]).join()}`)),
  'z78-07': () => {
    // двух взвешиваний мало (9 исходов на 24 случая), а порядок из разбора решает все 24 случая за три
    assert.ok(12 * 2 > 3 ** 2);
    for (let coin = 1; coin <= 12; coin++) for (const w of [-1, 1]) assert.deepEqual(twelve(coin, w), [coin, 3]);
    return ['3'];
  },
  'z78-08': () => [String(depth(range(0, 4).map((i) => ({ id: i })), [(h) => h.id], (h) => h.length === 1))],
  'z78-09': () => {
    const hyps = perms([1, 2, 3, 4]).map((w, i) => ({ id: i, w }));
    const q = subsets(range(0, 3), 2).map(([a, b]) => (h) => h.w[a] > h.w[b]);
    return [String(depth(hyps, q, (h) => uniq(h.map((x) => `${x.w.indexOf(4)},${x.w.indexOf(1)}`)).length === 1))];
  },
  'z78-10': () => [String(jugs([10, 7, 3], [10, 0, 0], (s) => s[0] === 5 && s[1] === 5, false))],
  'z78-11': () => { const [v, spoon] = [100, 7]; const milkInTea = spoon - (spoon * spoon) / (v + spoon); const teaInMilk = (spoon * v) / (v + spoon); assert.ok(Math.abs(milkInTea - teaInMilk) < 1e-9); return ['поровну']; },
  'z78-12': () => [String(river([3, 3], ([r, d]) => r + d >= 1 && r + d <= 2, ([r, d]) => r === 0 || r >= d))],
  'z78-13': () => [String(perms([1, 2, 3, 4]).length)],
  'z78-14': () => [String(subsets(range(1, 6), 2).length)],
  'z78-15': () => [String(perms(range(1, 5)).map((p) => `${p[0]}${p[1]}`).filter((x, i, a) => a.indexOf(x) === i).length)],
  'z78-16': () => [['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'][(4 + 365) % 7]],
  'z78-17': () => range(1, 50).filter((x) => 2 * x - 2 === 3 * (x - 2)).map(String),
  'z78-18': () => { const d = Math.abs((3 * 30 + 30 * 0.5) - 30 * 6); return [`${Math.min(d, 360 - d)}°`]; },
  'z78-19': () => [String(gridSegs(3, 3).squares.length)],
  'z78-20': () => [String(3 * 2 * 3 * 3)],
  'z78-21': () => { const next = (s) => s.replace(/(\d)\1*/g, (m, d) => `${m.length}${d}`); assert.equal(next(next(next('1'))), '1211'); return [next('1211')]; },
  'z78-22': () => { let x = 1; for (let i = 0; i < 100; i++) x = (x * 7) % 10; return [String(x)]; },
  'z78-23': () => [(9 * 5) % 2 ? 'не может' : 'может'],
  'z78-24': () => [String(subsets([0, 1, 2], 2).length ** 2)],
  'z78-25': () => [String(1 + range(1, 3).reduce((a, b) => a + b, 0))],
  'z78-26': () => [String(product(Array(3).fill(range(0, 2))).filter((c) => c.filter((x) => x !== 1).length === 1).length)],
  'z78-27': () => [String(mustDraw([10, 10, 10, 10], // десяти каждого цвета для худшего случая достаточно
     (d) => d.some((x) => x >= 10)))],
  'z78-28': () => {
    const pairs = range(1, 10).map((i) => [i, 21 - i]);
    assert.equal(pairs.length, 10);
    return ['11'];
  },
  'z78-29': () => [String(30 - (15 + 18 + 12 - 8 - 6 - 5 + 3))],
  'z78-30': () => range(0, 25).filter((b) => 30 + 25 - b === 50 - 10).map((b) => String(40 - b)),
};

/** Порядок из разбора задачи про 12 монет: возвращает [найденная монета, число взвешиваний]. */
function twelve(coin, w) {
  let used = 0;
  const weigh = (l, r) => { used++; return Math.sign((l.includes(coin) ? w : 0) - (r.includes(coin) ? w : 0)); };
  const first = weigh([1, 2, 3, 4], [5, 6, 7, 8]);
  if (first === 0) {
    const second = weigh([9, 10, 11], [1, 2, 3]);
    if (second === 0) { weigh([12], [1]); return [12, used]; }
    const third = weigh([9], [10]);
    return [third === 0 ? 11 : third === second ? 9 : 10, used];
  }
  const [hv, lt] = first > 0 ? [[1, 2, 3, 4], [5, 6, 7, 8]] : [[5, 6, 7, 8], [1, 2, 3, 4]];
  const second = weigh([hv[0], hv[1], lt[0]], [hv[2], hv[3], lt[1]]);
  if (second > 0) { const found = weigh2(hv[0], hv[1], lt[1]); return [found, used]; }
  if (second < 0) { const found = weigh2(hv[2], hv[3], lt[0]); return [found, used]; }
  return [weigh([lt[2]], [lt[3]]) < 0 ? lt[2] : lt[3], used];
  function weigh2(a, b, c) { const r = weigh([a], [b]); return r > 0 ? a : r < 0 ? b : c; }
}

/** Переход по мосту: наименьшее суммарное время (алгоритм Дейкстры). */
function bridge(t) {
  const full = (1 << t.length) - 1;
  const best = new Map([[`${full},0`, 0]]);
  const queue = [[0, full, 0]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, left, side] = queue.shift();
    if (left === 0) return d;
    const here = range(0, t.length - 1).filter((i) => (side ? !(left & (1 << i)) : left & (1 << i)));
    for (const g of [...subsets(here, 1), ...subsets(here, 2)]) {
      const nl = g.reduce((m, i) => m ^ (1 << i), left);
      const nd = d + Math.max(...g.map((i) => t[i]));
      const k = `${nl},${1 - side}`;
      if (!best.has(k) || best.get(k) > nd) { best.set(k, nd); queue.push([nd, nl, 1 - side]); }
    }
  }
  return null;
}

test('все 120 готовых задач решаются заново, ответ один и совпадает', () => {
  const vse = vseZadachi();
  assert.equal(vse.length, 120);
  assert.equal(new Set(vse.map((z) => z.condition)).size, 120);
  for (const k of KLASSY) assert.equal(zadachiPoKlassu(k).length, 30);
  for (const z of vse) {
    assert.ok(R[z.id], `нет решателя: ${z.id}`);
    assert.deepEqual(R[z.id](), [z.answer], z.id);
  }
});

const slovo = (text, w) => new RegExp(`(^|[^а-яё0-9])${w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^а-яё0-9])`).test(text.toLowerCase());

test('варианты, подсказки, место верного ответа и его длина', () => {
  const vse = vseZadachi();
  const mesta = [0, 0, 0];
  let samyyDlinnyy = 0;
  for (const z of vse) {
    assert.equal(z.options.length, 3, z.id);
    assert.equal(new Set(z.options).size, 3, z.id);
    assert.equal(z.options[z.verno], z.answer, z.id);
    assert.ok(z.hint.length > 10 && z.steps.length >= 2, z.id);
    assert.ok(!slovo(z.hint, z.answer), `подсказка выдаёт ответ: ${z.id}`);
    mesta[z.verno]++;
    if (z.options.every((o) => o === z.answer || o.length < z.answer.length)) samyyDlinnyy++;
  }
  assert.ok(Math.min(...mesta) >= 30, `места: ${mesta}`);
  assert.ok(samyyDlinnyy <= 40, `верный самый длинный: ${samyyDlinnyy}`);
});

test('проверка ответа: пробелы, запятая, «ё», регистр, единицы', () => {
  const da = (answer, v, prinyat) => proveritOtvet({ answer, prinyat }, v).verno;
  assert.ok(da('ёж', '  ЕЖ. '));
  assert.ok(da('2,5', '2.5'));
  assert.ok(!da('2,5', '25'));
  assert.ok(da('2 кг', '2'));
  assert.ok(da('2 кг', '2кг'));
  assert.ok(!da('2 кг', '2 г'));
  assert.ok(da('3', '3   шарика'));
  assert.ok(!da('3', '33'));
  assert.ok(da('8-е', '8'));
  assert.ok(da('на 2-м', '2'));
  assert.ok(da('под столом', 'Под   столом!'));
  assert.ok(da('75°', '75'));
  assert.equal(proveritOtvet({ answer: '1' }, '   ').pusto, true);
  for (const z of vseZadachi()) for (const v of [z.answer, z.answer.toUpperCase(), ...z.prinyat]) assert.ok(proveritOtvet(z, v).verno, `${z.id}: ${v}`);
  for (const z of vseZadachi()) for (const o of z.options.filter((x) => x !== z.answer)) assert.ok(!proveritOtvet(z, o).verno, `${z.id}: принят неверный ${o}`);
});

/* ---------- Генераторы ---------- */
const days = (n) => range(1, n);
const proverkaGen = {
  tablica: (z) => assert.equal(checkTablica(z.verify.n, z.verify.clues).count, 1),
  pravda: (z) => assert.equal(checkPravda(z.verify.n, z.verify.stmts).count, 1),
  poryadok: (z) => assert.equal(checkPoryadok(z.verify.n, z.verify.clues).count, 1),
  pereliv: (z) => {
    const { a, b, target, minSteps } = z.verify;
    assert.equal(jugs([a, b], [0, 0], (s) => s.includes(target), true), minSteps);
    assert.equal(solvePereliv(a, b, target).length, minSteps);
    assert.ok(minSteps >= 2 && minSteps <= 12);
    assert.equal(z.answer, String(minSteps));
  },
  minimum: (z) => {
    const { counts, goalType, k, idx } = z.verify;
    const ok = { same_color: (d) => d.some((x) => x >= k), one_each: (d) => d.every((x) => x > 0), color: (d) => d[idx] >= k }[goalType];
    // перебор: самая большая выборка без нужного набора плюс один
    let worst = 0;
    const go = (i, d) => {
      if (i === counts.length) { if (!ok(d)) worst = Math.max(worst, d.reduce((a, b) => a + b, 0)); return; }
      for (let x = 0; x <= counts[i]; x++) go(i + 1, [...d, x]);
    };
    go(0, []);
    assert.equal(z.answer, String(worst + 1));
    assert.ok(worst + 1 <= counts.reduce((a, b) => a + b, 0) && worst + 1 >= 2 && worst < 60);
  },
  eyler: (z) => {
    const { total, a, b, both, neither, mode, ans } = z.verify;
    assert.equal(total, a + b - both + neither);
    assert.ok(a >= both && b >= both && neither >= 0 && total <= 45 && a !== 1 && b !== 1);
    assert.equal(ans, { both, neither, onlyA: a - both }[mode]);
    assert.equal(z.answer, String(ans));
  },
};

test('генераторы: по 500 прогонов, решение одно', () => {
  assert.equal(GEN_VIDY.length, 6);
  for (const vid of GEN_VIDY) {
    for (const k of KLASSY) {
      for (const seed of days(125)) {
        const z = sozdatZadachu(vid, k, seed);
        proverkaGen[vid](z);
        assert.equal(z.options[z.verno], z.answer, z.id);
        assert.equal(new Set(z.options).size, z.options.length, z.id);
        assert.ok(z.options.length >= 2, z.id);
        assert.ok(vid === 'pereliv' || !slovo(z.hint, z.answer), `подсказка: ${z.id}`);
        assert.ok(!/undefined|NaN|\[object|\(а\)|\u2014/.test(`${z.condition} ${z.steps.join(' ')}`), `${z.id}: ${z.condition}`);
        for (const v of [z.answer, ...z.prinyat]) assert.ok(proveritOtvet(z, v).verno, `${z.id}: ${v}`);
      }
    }
  }
});

test('имена, тексты без длинного тире, набор для PDF', () => {
  assert.deepEqual(IMENA_DETEY, ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
  assert.equal(SPOSOBY.length, 5);
  assert.equal(SOOBRAZITELNOST.length, 15);
  assert.equal(VOPROSY.length, 8);
  assert.ok(!JSON.stringify([vseZadachi(), SPOSOBY, SOOBRAZITELNOST, VOPROSY]).includes('\u2014'));
  for (const k of KLASSY) {
    for (const vid of ['vse', 'tablica', 'spichki', 'pereliv']) {
      const n = sobratNaborDlyaPdf(k, vid, 6, 42);
      assert.ok(n.length >= Math.min(6, vid === 'spichki' ? zadachiPoKlassu(k, vid).length : 6) || n.length >= 1);
      assert.equal(new Set(n.map((x) => x.condition)).size, n.length);
    }
    assert.equal(sobratNaborDlyaPdf(k, 'vse', 8, 7).length, 8);
  }
});

test('20 наборов листов: кегль, низ, поля, заполнение', async () => {
  const { NABORY } = await import('../scripts/lib/logz-nabor.mjs');
  const q = NABORY.logz;
  assert.equal(q.id, 'logicheskie-zadachi');
  assert.equal(q.LISTY.length, 20);
  for (const key of ['id', 'n', 't', 'alt']) assert.equal(new Set(q.LISTY.map((x) => x[key])).size, 20, `повтор поля ${key}`);
  for (const l of q.LISTY) {
    l.listy().forEach((svg, i) => {
      const id = `${l.id}-${i + 1}`;
      let niz = 0;
      for (const [, attr, t] of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
        if (/книжкой/.test(t)) continue;
        const n = (k) => Number(attr.match(new RegExp(`(?:^| )${k}="([\\d.]+)"`))?.[1]);
        const [x, y, size, w] = ['x', 'y', 'font-size', 'textLength'].map(n);
        const left = /text-anchor:middle/.test(attr) ? x - w / 2 : x;
        assert.ok(size >= 4.4, `${id}: кегль ${size}: ${t}`);
        assert.ok(left >= 10 && left + w <= 200, `${id}: ширина ${left} ${left + w}: ${t}`);
        assert.ok(!/[\u2014→←≥≤]|undefined|NaN/.test(t), `${id}: ${t}`);
        niz = Math.max(niz, y + size * 0.22);
      }
      for (const [, y1, y2] of svg.matchAll(/d="M[\d.]+ ([\d.]+)L[\d.]+ ([\d.]+)"/g)) niz = Math.max(niz, +y1, +y2);
      for (const [, y, h] of svg.matchAll(/d="M[\d.]+ ([\d.]+)h[\d.]+v([\d.]+)h/g)) niz = Math.max(niz, +y + +h);
      assert.ok(niz <= 282.5, `${id}: низ ${niz}`);
      assert.ok(niz >= 250, `${id}: пустой низ ${niz}`);
    });
  }
});
