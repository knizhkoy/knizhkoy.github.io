import test from 'node:test';
import assert from 'node:assert/strict';
import { uprostit, vStepen, zadachaS, zadachaT, zap } from '../site/js/engine/stepeni.js';
import { chislo } from '../site/js/engine/schet.js';

test('упрощение выражений со степенями', () => {
  for (const [v, itog] of [['a^5*a^3:a^2', 'a^{6}'], ['(x^2)^3·x', 'x^{7}'], ['9^3:27', '27'], ['6x^5:2x', '3x^{4}'], ['(2ab^2)^3', '8a^{3}b^{6}'], ['(-3x)^3', '−27x^{3}'], ['-a^2*(-a)^3', 'a^{5}'], ['x^3:x^7', 'x^{−4}'], ['а³ · а⁴', 'a^{7}'], ['2^10*5^10', '10 000 000 000'], ['0,5^3*4^3', '8'], ['a^(1/2)*a^(1/3)', 'a^{5/6}'], ['5^3*5^-3', '1'], ['a^0', '1'], ['(2/3)^3', '8/27'], ['12a^4b^3:4ab^3', '3a^{3}']]) assert.equal(uprostit(v).itog.replace(/\u00a0/g, ' '), itog, v);
  for (const v of ['a+b', '(a+b)^2', 'a^', '0*a', '']) assert.throws(() => uprostit(v), v);
  assert.match(uprostit('2^10*5^10').shagi[0], /Показатели одинаковые/); assert.equal(uprostit('x^3:x^7').drob, '1/x^{4}');
});
test('число в степени', () => {
  for (const [a, n, r] of [['2', 10, '1024'], ['-3', 3, '−27'], ['-3', 4, '81'], ['2/3', 3, '8/27'], ['2', -3, '0,125'], ['7', 0, '1'], ['1/2', -3, '8'], ['0', 5, '0']]) assert.equal(zap(vStepen(chislo(a), n).itog).replace(/\u00a0/g, ' '), r, a);
  assert.throws(() => vStepen(chislo('0'), 0)); assert.throws(() => vStepen(chislo('0'), -1));
});
test('задачи тренажёров принимают свой ответ', () => {
  for (const [f, k] of [[zadachaS, 5], [zadachaT, 4]]) for (let u = 1; u <= k; u++) for (let i = 0; i < 200; i++) { const q = f(u); assert.ok(q.verno(q.otvet.split(',  то есть')[0].split(', то есть')[0]), q.vopros + ' ' + q.otvet); assert.doesNotMatch(q.vopros + q.shagi, /undefined|NaN|null/); }
});
