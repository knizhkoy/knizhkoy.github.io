import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cherez, dvePryamye, figL, figZ, paraUglov, priznak, razobrat, risunokL, sIksom, uslovie, UTVERZHDENIYA, vosem, zadachaL, ZADANIYA } from '../site/js/engine/parallel.js';

test('пары углов и восемь углов', () => {
  const V = { '3 5': 'накрест лежащие', '4 6': 'накрест лежащие', '4 5': 'односторонние', '3 6': 'односторонние', '1 5': 'соответственные', '2 6': 'соответственные', '3 7': 'соответственные', '4 8': 'соответственные', '1 3': 'вертикальные', '5 6': 'смежные', '1 7': '', '1 8': '', '2 5': '' };
  for (const [k, v] of Object.entries(V)) { const [i, j] = k.split(' '); assert.equal(paraUglov(i, j).vid, v, k); assert.equal(paraUglov(j, i).vid, v); }
  assert.deepEqual(vosem(3, 40).U, { 1: 40, 2: 140, 3: 40, 4: 140, 5: 40, 6: 140, 7: 40, 8: 140 }); assert.deepEqual(vosem(8, 110).U, { 1: 70, 2: 110, 3: 70, 4: 110, 5: 70, 6: 110, 7: 70, 8: 110 }); assert.match(vosem(8, 110).shagi.join(' '), /∠6 = ∠8 = 110° – вертикальные.*∠5 = ∠7 = 180° − 110° = 70°.*∠1 = ∠5 = 70°/); assert.throws(() => vosem(1, 180), /меньше 180/); assert.throws(() => paraUglov(2, 2), /разных/);
  for (let i = 1; i <= 8; i += 1) { const { U } = vosem(i, 65); for (let j = 1; j <= 8; j += 1) if (i !== j) assert.equal(paraUglov(i, j).ravny, U[j] === U[i], `${i} ${j}`); }
});
test('признаки параллельности', () => {
  assert.equal(priznak({ i: 3, gi: 65, j: 5, gj: 65 }).par, true); assert.equal(priznak({ i: 4, gi: 115, j: 5, gj: 65 }).par, true); assert.equal(priznak({ i: 4, gi: 65, j: 5, gj: 65 }).par, false); assert.match(priznak({ i: 4, gi: 100, j: 5, gj: 70 }).shagi.join(' '), /= 170°, а нужно 180°.*не параллельны/); assert.throws(() => priznak({ i: 1, gi: 65, j: 3, gj: 65 }), /разных прямых/);
  for (let i = 1; i <= 4; i += 1) for (let j = 5; j <= 8; j += 1) { const { U } = vosem(i, 73); assert.equal(priznak({ i, gi: 73, j, gj: U[j] }).par, true, `${i} ${j}`); assert.equal(priznak({ i: j, gi: U[j] + 1, j: i, gj: 73 }).par, false); }
});
test('углы с x и условия', () => {
  const r = sIksom({ i: 3, vi: '3x − 10', j: 5, vj: 'x + 40' }); assert.equal(r.x, 25); assert.equal(r.a, 65); assert.match(r.shagi.join(' '), /3x − 10 = x \+ 40 2x = 50 x = 25 ∠3 = 65°, ∠5 = 65°/); const q = sIksom({ i: 4, vi: '2x', j: 5, vj: '3x+30' }); assert.equal(q.x, 30); assert.equal(q.b, 120); assert.throws(() => sIksom({ i: 3, vi: '2x', j: 5, vj: '2x+1' }), /нельзя/); assert.throws(() => sIksom({ i: 3, vi: '50', j: 5, vj: '60' }), /буква x/); assert.throws(() => sIksom({ i: 3, vi: 'abc', j: 5, vj: '60' }), /например/); assert.throws(() => sIksom({ i: 3, vi: 'x', j: 5, vj: '200' }), /не бывает/);
  assert.deepEqual([uslovie('summa', '140').a, uslovie('summa', '140').b], [70, 110]); assert.deepEqual([uslovie('raznost', '50').a, uslovie('raznost', '50').b], [65, 115]); assert.deepEqual([uslovie('otn', '2 : 3').a, uslovie('otn', '2:3').b], [72, 108]); assert.deepEqual([uslovie('raz', '4').a, uslovie('raz', '4').b], [36, 144]); assert.throws(() => uslovie('otn', '2'), /двумя/);
});
test('уравнения прямых', () => {
  assert.deepEqual([razobrat('y = 2x + 3').k, razobrat('2x − y + 5 = 0').b, razobrat('у = −х/2').k, razobrat('y = 1/2x − 1,5').b, razobrat('x = 4').x], [2, 5, -0.5, -1.5, 4]); assert.throws(() => razobrat('y + 2'), /не прочиталось/); assert.throws(() => razobrat('3 = 3'), /буква/); assert.throws(() => razobrat('y = 2z'), /не прочиталось/);
  const p = dvePryamye('y = 2x + 3', '2x − y − 7 = 0'); assert.equal(p.par, true); assert.ok(Math.abs(p.d - 10 / Math.sqrt(5)) < 1e-6); assert.equal(dvePryamye('y = 2x + 3', '4x − 2y + 6 = 0').itog, 'Прямые совпадают'); const q = dvePryamye('y = 2x + 1', 'y = −x + 4'); assert.deepEqual([q.x, q.y, q.itog], [1, 3, 'Прямые пересекаются']); assert.equal(dvePryamye('y = 2x', 'y = −0,5x + 1').itog, 'Прямые перпендикулярны'); assert.equal(dvePryamye('x = 1', 'x = 4').d, 3); assert.equal(dvePryamye('x = 1', 'y = 4').itog, 'Прямые перпендикулярны');
  assert.equal(cherez('y = −3x + 5', '2; 1').ur, 'y = −3x + 7'); assert.equal(cherez('y = 4', '2; 1').ur, 'y = 1'); assert.equal(cherez('x = 4', '2; 1').ur, 'x = 2'); assert.equal(cherez('y = 2x + 1', '1; 3').ta, true);
});
test('чертежи и задания', () => {
  for (const f of [figL(40, { 1: '40°', 6: 'x' }), figL(140, {}, { nomera: true }), figL(90, { 3: '90°' }), figL(60, { 3: '60°', 5: '66°' }, { phi2: 66 }), figZ(30, 45, { A: '30°', C: '45°', B: '?' })]) assert.doesNotMatch(JSON.stringify(risunokL(f)), /null|NaN|undefined/);
  let z = 7; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; for (const [v] of ZADANIYA) for (let i = 0; i < 200; i += 1) { const q = zadachaL(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('987654')); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join('') + q.otvet + JSON.stringify(q.ris ? risunokL(q.ris) : ''), /NaN|undefined|null/); } assert.equal(UTVERZHDENIYA.length, 16);
});
