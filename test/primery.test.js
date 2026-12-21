// Примеры и лабиринты: ответы верные, всё помещается на А4, у лабиринта ровно один путь.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeExamples, makeSums } from '../site/js/primery.js';
import { LAYOUTS, place, parts } from '../site/js/list-primerov.js';
import { LEVELS, rectMask, makeMaze, goodMaze, solve, walls, geometry, seeded } from '../site/js/labirint.js';

const check = ({ q, a }) => {
  const [x, op, y] = q.split(' ');
  assert.equal(op === '×' ? x * y : x / y, a, q);
};

test('тренажёр: ответы верные, лист заполнен, повторов нет, когда чисел достаточно', () => {
  for (const kind of ['mul', 'div', 'mix']) {
    for (const nums of [[7], [2, 3], [2, 3, 4, 5], [2, 3, 4, 5, 6, 7, 8, 9]]) {
      const list = makeExamples(nums, kind);
      assert.equal(list.length, 48);
      list.forEach(check);
      for (const { q, a } of list) assert.ok(nums.some((n) => [a, ...q.split(/[^\d]+/).map(Number)].includes(n)), q);
      if (nums.length >= 4) assert.equal(new Set(list.map((e) => e.q)).size, list.length, `${kind} ${nums}`);
    }
  }
  assert.deepEqual(makeExamples([], 'mul'), []);
});

test('сложение и вычитание: ответ верный, числа в своих пределах, на листе нет повторов', () => {
  const max = { 10: 10, 20: 20, perehod: 18, 100: 100 };
  for (const range of Object.keys(max)) {
    for (const op of ['add', 'sub', 'mix']) {
      for (const gap of [false, true]) {
        const list = makeSums(range, op, 36, { gap });
        assert.equal(list.length, 36);
        assert.equal(new Set(list.map((e) => e.q)).size, 36, `${range} ${op}: повторы`);
        for (const { q, a } of list) {
          assert.equal(q.includes('□'), gap, q);
          const [, x, sign, y, z] = (gap ? q.replace('□', a) : `${q} = ${a}`).match(/^(\d+) ([+−]) (\d+) = (\d+)$/).map((v) => (/^\d+$/.test(v) ? Number(v) : v));
          assert.equal(sign === '+' ? x + y : x - y, z, q);
          assert.ok(Math.max(x, y, z) <= max[range] && Math.min(x, y, z) >= 1, q);
          const [c, b] = sign === '+' ? [z, y] : [x, y];
          if (range === '20') assert.ok(c === 20 || c % 10 >= Math.min(b, c - b) % 10, `${q}: переход через десяток`);
          if (range === 'perehod') assert.ok(c > 10 && b < 10 && c - b < 10, `${q}: нет перехода`);
          if (op !== 'mix') assert.equal(sign, op === 'add' ? '+' : '−');
        }
      }
    }
  }
});

test('любой пример помещается в свой столбец и на лист', () => {
  const longest = [{ q: '□ − 88 = 12' }, { q: '100 − 88' }];
  for (const [n, l] of Object.entries(LAYOUTS)) {
    const list = n === '48' ? [{ q: '81 : 9' }] : longest;
    for (const e of list) assert.ok(parts(e, l.size).width <= l.step - 3, `${n}: ${e.q}`);
    const { x, y } = place(Number(n) - 1, l);
    assert.ok(x + l.step <= 212 && y <= 280, n);
  }
});

test('лабиринт: проход есть и он один, стены закрыты, лист не переполнен', () => {
  for (const [name, { w, h }] of Object.entries(LEVELS)) {
    for (let seed = 1; seed <= 12; seed++) {
      const { maze, doors, path } = goodMaze(rectMask(w, h), { rnd: seeded(seed * 97), tries: 6 });
      const passages = maze.links.flat().filter(Boolean).length / 2;
      assert.equal(passages, w * h - 1, `${name}: проходов на один меньше, чем клеток, — значит, петель нет`);
      assert.deepEqual([path[0], path.at(-1)], [[0, 0], [w - 1, h - 1]]);
      assert.equal(new Set(solve(maze, [0, 0], [w - 1, h - 1]).map(String)).size, path.length);
      assert.ok(path.length > w * h * 0.2, `${name}: слишком прямой путь`);
      const border = walls(maze, doors).filter(([a, b, c, d]) => (b === d && (b === 0 || b === h)) || (a === c && (a === 0 || a === w))).reduce((n, [a, b, c, d]) => n + c - a + d - b, 0);
      assert.equal(border, 2 * (w + h) - 2, `${name}: в наружной стене должно быть ровно два выхода`);
      const g = geometry(maze);
      assert.ok(g.x >= 14 && g.x + w * g.s <= 196 && g.finish[1] + 26 <= 286, `${name}: не помещается`);
    }
  }
  assert.throws(() => makeMaze(['#.#']), /из нескольких/);
});
