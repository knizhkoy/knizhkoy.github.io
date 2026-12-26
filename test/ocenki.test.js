import { test } from 'node:test';
import assert from 'node:assert/strict';
import { razobrat, vStroku, sredniy, zapis, vyhodit, skolkoNado, zapas, ispravit, otmetka, shkala, SHKALY, porogiVerny, shtuk } from '../site/js/engine/ocenki.js';

const sp = (...o) => o.map((x) => (Array.isArray(x) ? { o: x[0], v: x[1] } : { o: x, v: 1 }));

test('оценки читаются в любой записи', () => {
  assert.deepEqual(razobrat('5 4, 3;5').spisok, sp(5, 4, 3, 5));
  assert.deepEqual(razobrat('544').spisok, sp(5, 4, 4));
  assert.deepEqual(razobrat('5(2) 4*3 3 x 2').spisok, sp([5, 2], [4, 3], [3, 2]));
  assert.deepEqual(razobrat('5 7 н 0').nepon, ['7', 'н', '0']);
  assert.equal(vStroku(sp(5, [4, 2])), '5 4(2)');
});

test('средний балл, вес и порог', () => {
  assert.equal(zapis(sredniy(sp(5, 4, 4, 3, 5)).ball), '4,2');
  assert.equal(zapis(sredniy(sp([5, 2], 3)).ball), '4,33');
  assert.equal(vyhodit(sredniy(sp(4, 5))), 5); assert.equal(vyhodit(sredniy(sp(4, 5)), 60), 4);
  assert.equal(vyhodit(sredniy(sp(4, 4, 5))), 4); assert.equal(vyhodit(sredniy(sp(2))), 2); assert.equal(vyhodit(sredniy([])), null);
});

// Перебор: формула обещает ровно столько оценок, сколько нужно, и ни одной лишней.
test('сколько оценок нужно и какой есть запас – сверка перебором', () => {
  for (const porog of [50, 60, 70]) for (const nabor of [sp(2), sp(3, 4), sp(5, 5, 4, 2), sp([4, 3], 3), sp(4, 4, 5), sp(3, 3, 3, 3), sp(5)]) for (const v of [1, 2, 3]) for (const cel of [5, 4, 3]) {
    const est = (dop) => vyhodit(sredniy([...nabor, ...dop]), porog) >= cel;
    for (const stavka of [5, 4]) {
      let k = 0; while (k < 200 && !est(Array(k).fill({ o: stavka, v }))) k++;
      assert.equal(skolkoNado(sredniy(nabor), cel, stavka, porog, v), k === 200 ? null : k, `${vStroku(nabor)} → ${cel} по ${stavka}(${v}), порог ${porog}`);
    }
    for (const stavka of [4, 3, 2].filter((o) => o < cel)) {
      const z = zapas(sredniy(nabor), cel, stavka, porog, v);
      if (!est([])) { assert.equal(z, null); continue; }
      let k = 0; while (k < 200 && est(Array(k + 1).fill({ o: stavka, v }))) k++;
      assert.equal(z, k, `запас ${vStroku(nabor)} ${cel} ${stavka}(${v})`);
    }
  }
});

test('исправленная двойка', () => {
  const [q] = ispravit(sp(5, 5, 4, 2)); assert.equal(q.o, 2); assert.equal(q.ball, 4.75);
  assert.equal(ispravit(sp(5, 5)).length, 0);
});

test('шкала за тест без дыр и совпадает с отметкой', () => {
  for (const p of Object.values(SHKALY)) { assert.ok(porogiVerny(p)); for (let n = 1; n <= 60; n++) { const sh = shkala(n, p); for (let k = 0; k <= n; k++) { const v = sh.filter(([, a, b]) => a !== null && k >= a && k <= b); assert.equal(v.length, 1, `${n}/${k}`); assert.equal(v[0][0], otmetka(k, n, p)); } } }
  assert.deepEqual(shkala(20, SHKALY.obychnaya), [[5, 18, 20], [4, 14, 17], [3, 10, 13], [2, 0, 9]]);
  assert.equal(porogiVerny([70, 90, 50]), false);
});

test('слова после чисел', () => { assert.equal(shtuk(1, 5), '1 пятёрка'); assert.equal(shtuk(1, 5, true), '1 пятёрку'); assert.equal(shtuk(3, 5, true), '3 пятёрки'); assert.equal(shtuk(12, 2), '12 двоек'); assert.equal(shtuk(21, 4, true), '21 четвёрку'); });
