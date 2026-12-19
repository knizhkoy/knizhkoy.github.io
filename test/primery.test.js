// Тренажёр таблицы умножения: ответы верные, разных чисел хватает на лист без повторов, всё помещается на А4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeExamples, placeOf, COLS, ROWS } from '../site/js/primery.js';

const check = ({ q, a }) => {
  const [x, op, y] = q.split(' ');
  assert.equal(op === '×' ? x * y : x / y, a, q);
};

test('тренажёр: ответы верные, лист заполнен, повторов нет, когда чисел достаточно', () => {
  for (const kind of ['mul', 'div', 'mix']) {
    for (const nums of [[7], [2, 3], [2, 3, 4, 5], [2, 3, 4, 5, 6, 7, 8, 9]]) {
      const list = makeExamples(nums, kind);
      assert.equal(list.length, COLS * ROWS);
      list.forEach(check);
      for (const { q, a } of list) assert.ok(nums.some((n) => [a, ...q.split(/[^\d]+/).map(Number)].includes(n)), q);
      if (nums.length >= 4) assert.equal(new Set(list.map((e) => e.q)).size, list.length, `${kind} ${nums}`);
    }
  }
  assert.deepEqual(makeExamples([], 'mul'), []);
});

test('тренажёр: последний пример внутри листа', () => {
  const { x, y } = placeOf(COLS * ROWS - 1);
  assert.ok(x + 40 <= 198 && y <= 278);
});
