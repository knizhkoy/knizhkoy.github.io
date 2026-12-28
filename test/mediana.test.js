import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CELYE, figM, figP, med, para, poMedianam, poStoronam, poTochkam, poUglu, pryam, pryamaya, risunokM, tochka, tretya, UTVERZHDENIYA, vidT, zadachaM, ZADANIYA } from '../site/js/engine/mediana.js';

const pochti = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
test('медианы по трём сторонам', () => {
  const r = poStoronam({ a: 10, b: 8, c: 6 }); pochti(r.ma, 5); pochti(r.mb, Math.sqrt(52)); pochti(r.S, 24); pochti(r.AO, 10 / 3); assert.match(r.dop.join(' '), /прямоугольный, разносторонний.*равна её половине/); assert.match(r.shagi[1], /AM = √\(2 · AB² \+ 2 · AC² − BC²\) : 2 = √\(2 · 6² \+ 2 · 8² − 10²\) : 2 = √100 : 2 = 10 : 2 = 5/);
  pochti(poStoronam({ a: 6, b: 6, c: 6 }).ma, 3 * Math.sqrt(3)); assert.match(poStoronam({ a: 6, b: 6, c: 6 }).dop.join(' '), /равносторонний.*Все три медианы равны/); assert.match(poStoronam({ a: 6, b: 5, c: 5 }).dop.join(' '), /основанию \(AM\)/); assert.match(poStoronam({ a: 5, b: 6, c: 5 }).dop.join(' '), /основанию \(BN\)/); assert.throws(() => poStoronam({ a: 1, b: 2, c: 3 }), /нет/); assert.throws(() => poStoronam({ a: 1, b: null, c: 3 }), /все три/); assert.deepEqual(vidT(2, 3, 4), ['тупоугольный', 'разносторонний']);
});
test('угол, третья сторона, три медианы, прямоугольный, точка O', () => {
  pochti(poUglu({ b: 8, c: 6, A: 90 }).m, 5); pochti(poUglu({ b: 5, c: 3, A: 120 }).m, Math.sqrt(19) / 2); pochti(poUglu({ b: 5, c: 3, A: 120 }).a, 7); assert.throws(() => poUglu({ b: 5, c: 3, A: 180 }), /меньше 180/);
  const [a, b, c, m] = CELYE[3]; pochti(tretya({ b, c, m }).a, a); assert.throws(() => tretya({ b: 3, c: 4, m: 9 }), /нет/); assert.throws(() => tretya({ b: 3, c: 9, m: 2 }), /разности/);
  const r = poStoronam({ a: 7, b: 9, c: 11 }); const q = poMedianam({ ma: r.ma, mb: r.mb, mc: r.mc }); pochti(q.a, 7); pochti(q.b, 9); pochti(q.c, 11); pochti(q.S, r.S); assert.throws(() => poMedianam({ ma: 1, mb: 2, mc: 5 }), /не бывает/);
  const p = pryam({ a: 6, b: 8 }); pochti(p.m, 5); pochti(p.ma, Math.sqrt(73)); pochti(p.mb, Math.sqrt(52)); pochti(p.ma, med(6, 8, 10)); pochti(p.mb, med(8, 6, 10));
  pochti(tochka({ m: 12 }).x, 8); pochti(tochka({ x: 8 }).m, 12); pochti(tochka({ y: 5 }).m, 15); assert.throws(() => tochka({ m: 3, x: 2 }), /одно число/);
});
test('координаты и уравнение', () => {
  const r = poTochkam({ A: '1; 2', B: '(4; 8)', C: '6; 4' }); assert.deepEqual(r.M, [5, 6]); pochti(r.m, Math.sqrt(32)); assert.equal(r.ur, 'x − y + 1 = 0'); assert.deepEqual(para('−2; 3,5'), [-2, 3.5]); assert.equal(pryamaya([0, 0], [0, 5]).t, 'x = 0'); assert.equal(pryamaya([1, 3], [4, 3]).t, 'y − 3 = 0'); assert.equal(pryamaya([0, 1], [2, 2.5]).t, '3x − 4y + 4 = 0'); assert.throws(() => poTochkam({ A: '0;0', B: '1;1', C: '2;2' }), /одной прямой/); assert.throws(() => para('5'), /точку с запятой/);
});
test('чертежи и задания', () => {
  for (const iz of ['A', 'B', 'BC', 'ABC']) assert.doesNotMatch(JSON.stringify(risunokM(figM([13, 12, 10], { iz, pod: { AB: 5, AC: 4 } }))), /null|NaN/); assert.doesNotMatch(JSON.stringify(risunokM(figP(6, 8, { BC: 6, B: '40°', CK: 5 }))), /null|NaN/); assert.ok(CELYE.length > 15); for (const [a, b, c, m] of CELYE) { pochti(med(a, b, c), m); assert.ok(a < b + c && a > c - b); }
  let z = 5; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (const [v] of ZADANIYA) for (let i = 0; i < 200; i += 1) { const q = zadachaM(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join('') + q.otvet + JSON.stringify(q.ris ? risunokM(q.ris) : ''), /NaN|undefined|null/); } assert.equal(UTVERZHDENIYA.length, 16);
});
