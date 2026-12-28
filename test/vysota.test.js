import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dve, figPV, figU, figV, poPloshchadi, poStoronam, poTochkam, poUglu, pryam, ravnob, ravnost, risunokV, UTVERZHDENIYA, zadachaV, ZADANIYA } from '../site/js/engine/vysota.js';

const pochti = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
test('высоты по сторонам', () => {
  const r = poStoronam({ a: 14, b: 13, c: 15 }); pochti(r.S, 84); pochti(r.ha, 12); pochti(r.hc, 11.2); assert.match(r.shagi.join(' '), /S = √\(21 · 7 · 8 · 6\) = √7056 = 84.*AH = 2S : BC = 168 : 14 = 12/); assert.match(r.dop.join(' '), /остроугольный/);
  assert.match(poStoronam({ a: 9, b: 17, c: 10 }).dop.join(' '), /Угол B тупой, поэтому высоты AH и CF/); assert.match(poStoronam({ a: 10, b: 8, c: 6 }).dop.join(' '), /Угол A прямой/); assert.match(poStoronam({ a: 5, b: 5, c: 5 }).dop.join(' '), /Все три высоты равны/); assert.throws(() => poStoronam({ a: 1, b: 2, c: 9 }), /нет/);
});
test('площадь, угол, две высоты', () => {
  pochti(poPloshchadi({ S: 30, a: 12, h: null }).h, 5); pochti(poPloshchadi({ S: null, a: 12, h: 5 }).S, 30); pochti(poPloshchadi({ S: 30, a: null, h: 5 }).a, 12); assert.throws(() => poPloshchadi({ S: 30, a: null, h: null }), /два поля/); pochti(poUglu({ c: 14, B: 30 }).h, 7); pochti(poUglu({ c: 14, B: 150 }).h, 7); assert.match(poUglu({ c: 14, B: 150 }).shagi.join(), /продолжении/);
  pochti(dve({ a: 12, ha: 5, b: 10, hb: null }).hb, 6); pochti(dve({ a: null, ha: 5, b: 10, hb: 6 }).a, 12); assert.match(dve({ a: 12, ha: 5, b: 10, hb: null }).shagi.join(), /BE = BC · AH : AC.*BE = 12 · 5 : 10 = 6/); assert.match(dve({ a: 12, ha: null, b: 10, hb: 6 }).shagi.join(), /AH = AC · BE : BC/); assert.throws(() => dve({ a: 1, ha: null, b: null, hb: 2 }), /три поля/);
});
test('прямоугольный, равнобедренный, равносторонний, координаты', () => {
  const p = pryam({ a: 20, b: 15 }); pochti(p.h, 12); pochti(p.x, 9); pochti(p.y, 16); const q = pryam({ x: 9, y: 16 }); pochti(q.h, 12); pochti(q.a, 20); pochti(q.b, 15); const r = ravnob({ b: 13, a: 10 }); pochti(r.h, 12); pochti(r.hb, 120 / 13); assert.throws(() => ravnob({ b: 5, a: 10 }), /нет/); pochti(ravnost({ a: 4 }).h, 2 * Math.sqrt(3)); pochti(ravnost({ h: 3 }).a, 2 * Math.sqrt(3)); assert.throws(() => ravnost({}), /одно число/);
  const k = poTochkam({ A: '−1; 6', B: '−3; 0', C: '5; 4' }); assert.deepEqual(k.H, [1, 2]); pochti(k.h, 40 / Math.sqrt(80)); assert.equal(k.ur, '2x + y − 4 = 0'); assert.equal(poTochkam({ A: '1;7', B: '-2;1', C: '6;1' }).ur, 'x − 1 = 0'); assert.throws(() => poTochkam({ A: '0;0', B: '1;1', C: '2;2' }), /одной прямой/);
});
test('чертежи и задания', () => {
  for (const s of [[13, 12, 10], [9, 14, 7], [7, 9, 14], [14, 7, 9], [10, 8, 6]]) for (const iz of ['A', 'BC', 'ABC']) assert.doesNotMatch(JSON.stringify(risunokV(figV(s, { iz, pod: { AB: 5, BC: 4 } }))), /null|NaN/); assert.equal(figV([13, 12, 10], { iz: 'ABC' }).t.O.length, 2); assert.equal(figV([9, 14, 7], { iz: 'ABC' }).t.O, undefined); assert.ok(figU(25, 120).otr.length > 4); assert.doesNotMatch(JSON.stringify(risunokV(figPV(6, 8, { AH: 6, HB: 4, CH: 5 }))), /null|NaN/);
  let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (const [v] of ZADANIYA) for (let i = 0; i < 200; i += 1) { const q = zadachaV(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join('') + q.otvet + JSON.stringify(q.ris ? risunokV(q.ris) : ''), /NaN|undefined|null/); } assert.equal(UTVERZHDENIYA.length, 16);
});
