import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deystvie, doli, element, him, pr2, rastvor, risSotnya, svgSotnya, UTVERZHDENIYA, VESHESTVA, zadachaMd, ZADANIYA } from '../site/js/engine/dolya.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('массовая доля в растворе: любые два поля', () => {
  const q = { v: [20, 'г'], a: [180, 'г'], r: [200, 'г'], w: 10 }; const K = Object.keys(q);
  for (let i = 0; i < 4; i += 1) for (let j = i + 1; j < 4; j += 1) { const o = rastvor({ [K[i]]: q[K[i]], [K[j]]: q[K[j]] }); b(o.v, 20); b(o.a, 180); b(o.r, 200); b(o.w, 10); assert.doesNotMatch(o.shagi.join(''), /NaN|undefined/); }
  b(rastvor({ v: [50, 'г'], a: [450, 'мл'] }).w, 10); b(rastvor({ r: [200, 'мл'], w: 10, ro: 1.1 }).v, 22); b(rastvor({ v: [1, 'кг'], a: [4, 'л'] }).w, 20);
  assert.throws(() => rastvor({ w: 10 }), /два поля/); assert.throws(() => rastvor({ ...q }), /два поля/); assert.throws(() => rastvor({ r: [200, 'мл'], w: 10 }), /плотность/); assert.throws(() => rastvor({ v: [20, 'г'], w: 120 }), /меньше 100/); assert.throws(() => rastvor({ v: [20, 'г'], r: [10, 'г'] }), /больше/);
});
test('смешать, разбавить, выпарить, получить нужную долю', () => {
  b(deystvie({ op: 'voda', m1: 150, w1: 20, m2: 50 }).w, 15); b(deystvie({ op: 'sol', m1: 180, w1: 10, m2: 20 }).w, 19); b(deystvie({ op: 'smesh', m1: 100, w1: 10, m2: 300, w2: 30 }).w, 25); b(deystvie({ op: 'upar', m1: 250, w1: 6, m2: 100 }).w, 10);
  b(deystvie({ op: 'do', m1: 200, w1: 15, w: 10 }).x, 100); const o = deystvie({ op: 'do', m1: 180, w1: 10, w: 19 }); b(o.x, 20); b(deystvie({ op: 'upar', m1: 180, w1: 10, m2: o.u }).w, 19);
  assert.throws(() => deystvie({ op: 'upar', m1: 100, w1: 10, m2: 95 }), /90 г воды/); assert.throws(() => deystvie({ op: 'do', m1: 100, w1: 10, w: 10 }), /уже такая/); assert.throws(() => deystvie({ op: 'smesh', m1: 100, w1: 10, m2: 5 }), /втором/);
});
test('массовая доля элемента', () => {
  const s = element('H2SO4', 49); assert.equal(s.Mr, 98); b(s.D.find((d) => d.s === 'O').w, 65.306, 1e-3); b(s.D.find((d) => d.s === 'S').m, 16); assert.equal(s.F, 'H_{2}SO_{4}'); assert.equal(element('CuSO4·5H2O').Mr, 250); assert.equal(element('NaCl').Mr, 58.5);
  assert.equal(doli('CaCO3'), 'Ca – 40 %, C – 12 %, O – 48 %'); assert.equal(him('Ca(OH)2'), 'Ca(OH)_{2}'); assert.equal(pr2(88.8888), '88,89 %'); for (const [f] of VESHESTVA) b(element(f).D.reduce((t, d) => t + d.w, 0), 100); assert.throws(() => element(''), /формулу/); assert.throws(() => element('Xx2'));
});
test('рисунок и задания', () => {
  assert.doesNotMatch(svgSotnya(12.5), /NaN|undefined/); assert.ok(risSotnya(0, 0, 5, 0.9).length); let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 120; i += 1) { const q = zadachaMd(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); } assert.equal(UTVERZHDENIYA.length, 16);
});
