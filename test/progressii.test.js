import test from 'node:test';
import assert from 'node:assert/strict';
import { html, poDvum, reshitA, reshitG, shagBesk, z, zadacha } from '../site/js/engine/progressii.js';
import { chislo } from '../site/js/engine/schet.js';

const c = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, chislo(String(v))]));
const troyki = (k) => { const o = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) for (let m = j + 1; m < 5; m++) o.push([k[i], k[j], k[m]]); return o; };
const obratno = (f, start, klyuchi) => { const e = f(c(start))[0]; const v = Object.fromEntries(klyuchi.map((k) => [k, k === 'n' ? [BigInt(e.n), 1n] : e[k]])); for (const t of troyki(klyuchi)) { let r; try { r = f(Object.fromEntries(t.map((k) => [k, v[k]]))); } catch (x) { assert.match(x.message, /подбором/); continue; } assert.ok(r.some((q) => klyuchi.every((k) => (k === 'n' ? q.n === e.n : z(q[k]) === z(e[k])))), `${JSON.stringify(start)} по ${t}`); } };

test('арифметическая: любые три данных возвращают ту же прогрессию', () => {
  for (const [a1, d, n] of [['3', '4', 10], ['-5', '2', 7], ['12', '-3', 6], ['1/2', '1/3', 5]]) obratno(reshitA, { a1, d, n }, ['a1', 'd', 'n', 'an', 'S']);
  const r = reshitA(c({ a1: 3, d: 4, n: 10 }))[0]; assert.equal(z(r.an), '39'); assert.equal(z(r.S), '210'); assert.throws(() => reshitA(c({ a1: 3, d: 4, an: 40 })));
});
test('геометрическая: любые три данных возвращают ту же прогрессию', () => {
  for (const [b1, q, n] of [['3', '2', 6], ['-4', '3', 4], ['81', '1/3', 5]]) obratno(reshitG, { b1, q, n }, ['b1', 'q', 'n', 'bn', 'S']);
  const r = reshitG(c({ b1: 3, q: 2, n: 8 }))[0]; assert.equal(z(r.bn), '384'); assert.equal(z(r.S), '765'); assert.match(shagBesk(chislo('8'), chislo('1/2')), /16/);
});
test('два члена, индексы и задачи тренажёра', () => {
  assert.ok(poDvum('a', 3, chislo('12'), 5, chislo('18')).length); assert.equal(html('b_n = 3 · 2^{n − 1}').replace(/\u00a0/g, ' '), 'b<sub>n</sub> = 3 · 2<sup>n − 1</sup>');
  for (const v of ['a', 'g']) for (let u = 1; u <= 5; u++) for (let i = 0; i < 150; i++) { const q = zadacha(v, u); assert.ok(q.verno(q.otvet), q.vopros); assert.doesNotMatch(q.vopros + q.shagi, /undefined|NaN|null/); }
});
