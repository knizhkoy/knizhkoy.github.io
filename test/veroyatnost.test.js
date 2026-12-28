import test from 'node:test';
import assert from 'node:assert/strict';
import { A, bernulli, C, chislo, derevo, desyat, drob, F, klass, kombi, kubiki, monety, MONETA3, shary, summy, verno, zadachaV } from '../site/js/engine/veroyatnost.js';

test('дроби, проценты, комбинаторика', () => {
  assert.equal(drob(6, 16).vse, '3/8 = 0,375 = 37,5\u00a0%'); assert.equal(drob(5, 36).vse, '5/36 ≈ 0,1389 ≈ 13,89\u00a0%'); assert.equal(drob(0, 5).vse, '0'); assert.equal(drob(5, 5).vse, '1 = 100\u00a0%'); assert.equal(desyat(0.0256), '= 0,0256 = 2,56\u00a0%');
  assert.deepEqual([F(5), A(10, 2), C(10, 2), C(10, 5), C(3, 5)], [120n, 90n, 45n, 252n, 0n]); assert.equal(chislo('1/4'), 0.25); assert.equal(chislo('25%'), 0.25); assert.throws(() => klass(5, 3)); assert.throws(() => kombi(2, 3));
});
test('кубики, монеты, шары, Бернулли сходятся с прямым перебором', () => {
  assert.equal(Object.values(summy(3)).reduce((a, b) => a + b), 216); assert.equal(kubiki(2, 'rovno', 7).d.t, '1/6'); assert.equal(kubiki(2, 'min', 10).d.t, '1/6'); assert.equal(kubiki(1, 'max', 4).d.t, '2/3'); assert.equal(kubiki(2, 'rovno', 13).d.t, '0');
  assert.equal(monety(3, 2, 'rovno').d.t, '3/8'); assert.equal(monety(3, 1, 'min').d.t, '7/8'); assert.equal(monety(3, 2, 'rovno').nado.filter(Boolean).length, 3); assert.equal(shary(5, 3, 2, 2, 'rovno').d.t, '5/14'); assert.equal(shary(4, 6, 2, 1, 'min').d.t, '2/3');
  for (let n = 1; n <= 12; n++) for (let k = 0; k <= n; k++) for (const v of ['rovno', 'min', 'max']) assert.ok(Math.abs(bernulli(n, k, 0.5, v).v - monety(n, k, v).d.v) < 1e-9, `${n} ${k} ${v}`); assert.ok(Math.abs(bernulli(4, 4, 0.8, 'rovno').v - 0.4096) < 1e-9); assert.throws(() => bernulli(3, 1, 1.5, 'min'));
});
test('ответы: дробь, десятичная, проценты, округление', () => { for (const t of ['1/6', '0,1667', '0,17', '16,67%', '17\u00a0%']) assert.ok(verno(1 / 6)(t), t); for (const t of ['0,2', '1/5', '6', '']) assert.ok(!verno(1 / 6)(t), t); assert.ok(verno(0.5)('50%')); });
test('тренажёр принимает свой ответ, дерево без мусора', () => {
  for (let u = 0; u <= 7; u++) for (let i = 0; i < 400; i++) { const q = zadachaV(u); assert.ok(q.verno(q.otvet.split(/ [=≈] /)[0].replace(/\u00a0/g, '')), `${q.vopros} ${q.otvet}`); assert.doesNotMatch([q.vopros, q.otvet, ...q.razbor].join(), /undefined|NaN|null|Infinity/, q.vopros); }
  assert.doesNotMatch(JSON.stringify(derevo(MONETA3())), /NaN|undefined|null/);
  for (const r of [klass(3, 8), kombi(10, 3), kombi(5, 0), kombi(60, 30), kubiki(3, 'min', 10), monety(20, 5, 'max'), shary(10, 20, 5, 1, 'min'), bernulli(10, 3, 0.2, 'min'), bernulli(30, 0, 0.01, 'rovno')]) assert.doesNotMatch(r.shagi.join(), /undefined|NaN|null|e-/);
});
