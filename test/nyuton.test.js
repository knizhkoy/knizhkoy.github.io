import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dveSily, okr, risDve, risTyaga, SITUACII, strela, tyaga, UTVERZHDENIYA, vtoroy, vvod, zadachaNy, ZADANIYA } from '../site/js/engine/nyuton.js';

const b = (x, y, t = 1e-6) => assert.ok(Math.abs(x - y) <= t, `${x} ≠ ${y}`);
test('ввод и числа', () => { assert.equal(okr(16.666666), '16,67'); assert.equal(okr(0.1 + 0.2), '0,3'); assert.equal(okr(-2.5), '−2,5'); assert.equal(okr(15000), '15\u00a0000'); assert.equal(vvod(''), undefined); assert.equal(vvod('0'), null); assert.equal(vvod('0', true), 0); assert.equal(vvod('-1'), null); assert.equal(vvod('абв'), null); });
test('второй закон', () => {
  b(vtoroy({ m: [1.5, 'т'], a: [2, 'м/с²'] }).F, 3000); b(vtoroy({ F: [3, 'кН'], a: [2, 'м/с²'] }).m, 1500); const r = vtoroy({ F: [10, 'Н'], m: [600, 'г'] }); b(r.a, 16.6666667, 1e-5); assert.match(r.shagi.at(-1), /≈ 16,67 м\/с²/); assert.match(r.shagi[0], /600 г = 0,6 кг/);
  assert.throws(() => vtoroy({ F: [1, 'Н'] })); assert.match(vtoroy({ F: [6, 'Н'], m: [2, 'кг'], a: [3, 'м/с²'] }).shagi.at(-1), /Сходится/); assert.match(vtoroy({ F: [9, 'Н'], m: [2, 'кг'], a: [3, 'м/с²'] }).shagi.at(-1), /ещё одна сила/);
});
test('тяга и сопротивление', () => {
  const q = tyaga({ F: [5, 'кН'], Fc: [2, 'кН'], m: [1.5, 'т'], v0: [0, 'м/с'], t: 10 }); b(q.a, 2); b(q.v, 20); b(q.s, 100); const s = tyaga({ F: [0, 'Н'], Fc: [3000, 'Н'], m: [1000, 'кг'], v0: [54, 'км/ч'], t: 10 }); b(s.a, -3); b(s.v, 0); b(s.s, 37.5); assert.match(s.shagi.join(' '), /остановится/);
  const p = tyaga({ F: [1, 'Н'], Fc: [5, 'Н'], m: [1, 'кг'], t: 3 }); assert.equal(p.a, 0); assert.match(p.shagi.at(-1), /не сдвинется/); assert.match(tyaga({ F: [5, 'Н'], Fc: [5, 'Н'], m: [1, 'кг'], v0: [2, 'м/с'], t: 4 }).shagi.join(' '), /постоянной скоростью/); b(tyaga({ F: [5, 'Н'], Fc: [5, 'Н'], m: [1, 'кг'], v0: [2, 'м/с'], t: 4 }).s, 8); b(tyaga({ F: [1, 'Н'], Fc: [3, 'Н'], m: [1, 'кг'], v0: [10, 'м/с'], t: 2 }).v, 6); assert.throws(() => tyaga({ F: [1, 'Н'] }));
  for (const o of [q, s, p]) assert.doesNotMatch(risTyaga(o), /NaN|undefined/);
});
test('две силы', () => {
  const D = (x, y, u, m) => dveSily({ F1: [x, 'Н'], F2: [y, 'Н'], ugol: u, m }); b(D(3, 4, 90).R, 5); b(D(3, 4, 0).R, 7); b(D(3, 4, 180).R, 1); b(D(10, 10, 120).R, 10); b(D(5, 5, 60).R, Math.sqrt(75)); b(D(3, 4, 90, [2, 'кг']).a, 2.5); assert.equal(D(4, 4, 180).R, 0); assert.match(D(4, 4, 180).shagi.at(-1), /уравновешены/); assert.throws(() => D(1, 1, 200)); assert.match(D(10, 10, 120).shagi.join(' '), /cos 120° = −0,5/);
  for (const o of [D(3, 4, 90), D(3, 4, 0), D(3, 4, 180), D(4, 4, 180), D(1, 100, 170)]) assert.doesNotMatch(risDve(o), /NaN|undefined|Infinity/); assert.equal(strela(0, 0, 0, 0, '#000').length, 0); assert.equal(strela(0, 0, 10, 0, '#000').length, 2);
});
test('задания: верный ответ принимается, неверный нет', () => {
  let z = 7; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 80; i += 1) { const q = zadachaNy(v, rnd); assert.ok(q.vopros && q.razbor.length, v); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('999999'), q.vopros); assert.ok(!q.verno(''), q.vopros); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); }
  assert.ok(SITUACII.length === 14 && [1, 2, 3].every((n) => SITUACII.filter((q) => q[1] === n).length >= 4)); assert.equal(UTVERZHDENIYA.length, 16);
});
