import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIKTANTY, KARTINKI, NOVOGODNIE, MALENKIE, COLORS, UROVNI, MATEMATIKA, moves, primery } from '../scripts/lib/kletochki.mjs';

test('графические диктанты: ходы возвращают в начало, у простых нет «наискосок»', () => {
  for (const [key, list] of Object.entries(DIKTANTY)) {
    for (const d of list) {
      const end = moves(d.pts).reduce(([a, b], [n, dx, dy]) => [a + n * dx, b + n * dy], [0, 0]);
      assert.deepEqual(end, [0, 0], d.id);
      assert.ok(moves(d.pts).length <= 60, `${d.id}: слишком длинный`);
      assert.equal(new Set(d.pts.map(String)).size, d.pts.length, `${d.id}: линия касается сама себя`);
      if (key === 'prostye') assert.ok(moves(d.pts).every(([, dx, dy]) => !dx || !dy), d.id);
    }
  }
});

test('рисунки по клеточкам: ровные строки и знакомые цвета', () => {
  for (const k of [...KARTINKI, ...NOVOGODNIE, ...MALENKIE]) {
    assert.equal(new Set(k.cells.map((r) => r.length)).size, 1, k.id);
    for (const c of k.cells.join('').replaceAll('.', '')) assert.ok(COLORS[c], `${k.id}: ${c}`);
  }
});

test('раскраски с примерами: ответ каждого примера ведёт к своему цвету', () => {
  for (const level of Object.keys(UROVNI)) {
    for (const id of MATEMATIKA) {
      const k = KARTINKI.find((x) => x.id === id);
      const { answers, tasks } = primery(k, level);
      const all = Object.values(answers).flat();
      const seen = {};
      tasks.flat().filter(Boolean).forEach((t) => { const [, a, op, b] = t.match(/^(\d+)([+−×])(\d+)$/); const v = op === '+' ? +a + +b : op === '−' ? a - b : a * b; seen[v] = (seen[v] ?? 0) + 1; });
      const most = Math.max(...Object.values(seen)) / tasks.flat().filter(Boolean).length;
      assert.ok(most <= 0.35, `${level} ${id}: один ответ у ${Math.round(most * 100)} % клеток — раскрасят, не считая`);
      assert.equal(new Set(all).size, all.length, `${level} ${id}: ответ у двух цветов`);
      k.cells.forEach((r, j) =>
        [...r].forEach((c, i) => {
          const t = tasks[j][i];
          if (c === '.' || c === 'w') return assert.equal(t, '');
          const [, x, op, y] = t.match(/^(\d+)([+−×])(\d+)$/);
          const [a, b] = [Number(x), Number(y)];
          const res = op === '+' ? a + b : op === '−' ? a - b : a * b;
          assert.ok(answers[c].includes(res), `${level} ${id}: ${t}`);
          const max = level === 'do-10' ? 10 : 20;
          assert.ok(level === 'umnozhenie' ? a < 10 && b < 10 : Math.max(a, b, res) <= max && Math.min(a, b) > 0, `${level} ${id}: ${t}`);
        }),
      );
    }
  }
});
