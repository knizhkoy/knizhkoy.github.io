import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo, deystviya, koren, ploskost, poTochkam, vernoCh, vernoKor, zadachaV } from '../site/js/engine/vektory.js';

test('вектор по двум точкам', () => { const r = poTochkam([2, -3], [5, 1]); assert.deepEqual([r.v, r.dlina, r.m], [[3, 4], 5, [3.5, -1]]); assert.equal(poTochkam([1, 2, 3], [3, 5, 9]).dlina, 7); assert.throws(() => poTochkam([1, 2], [1, 2, 3])); });
test('действия с двумя векторами', () => {
  const r = deystviya([2, 1], [1, 3]); assert.deepEqual([r.summa, r.raznost, r.skal, Math.round(r.ugol), r.S, r.K], [[3, 4], [1, -2], 5, 45, 5, [1, -7]]); assert.ok(deystviya([3, 4], [4, -3]).perp); assert.ok(deystviya([4, -6], [-2, 3]).kol); assert.equal(deystviya([0, 0], [1, 2]).ugol, null);
  const p = deystviya([1, 2, -2], [4, 0, 3]); assert.deepEqual([p.skal, p.krest], [-2, [6, -11, -8]]); for (const q of [r, p, deystviya([0, 0], [1, 2]), deystviya([0.5, -1 / 3], [2, 7])]) assert.doesNotMatch(q.shagi.join(), /NaN|undefined|null|Infinity/);
});
test('запись чисел, корней и ответов', () => { assert.equal(chislo('−2,5'), -2.5); assert.equal(chislo('1/2'), 0.5); assert.equal(chislo(''), null); assert.ok(Number.isNaN(chislo('2x'))); assert.equal(koren(50), '= √50 = 5√2 ≈ 7,07'); assert.equal(koren(25), '= √25 = 5'); for (const t of ['(3; −2)', '3;-2', '{3; –2}', '3 -2', '(3, -2)']) assert.ok(vernoKor([3, -2])(t), t); assert.ok(vernoKor([3, 4])('3,4')); assert.ok(!vernoKor([3, 4])('4;3')); assert.ok(vernoCh(5)('5')); assert.ok(vernoCh(Math.sqrt(50))('5√2')); assert.ok(vernoCh(4)('x = 4')); });
test('чертёж и тренажёр без мусора, свой ответ принимается', () => { for (let u = 0; u <= 6; u++) for (let i = 0; i < 300; i++) { const q = zadachaV(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor, q.ris ? ploskost(q.ris) : 0]), /undefined|NaN|null|Infinity|--|−−/, q.vopros); } });
