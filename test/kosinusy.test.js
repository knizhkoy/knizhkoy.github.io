import test from 'node:test';
import assert from 'node:assert/strict';
import { nachertit, reshit, TROYKI, vidPoStoronam, zadachaK } from '../site/js/engine/kosinusy.js';

const blizko = (x, y, m) => assert.ok(Math.abs(x - y) < 1e-6 * (1 + Math.abs(y)), `${m}: ${x} и ${y}`);
test('любые три элемента возвращают исходный треугольник', () => {
  const KL = ['a', 'b', 'c', 'A', 'B', 'C']; const T = []; for (let i = 0; i < 300; i++) { const A = 10 + Math.random() * 100; const B = 10 + Math.random() * (160 - A - 10); const C = 180 - A - B; const d = 2 + Math.random() * 20; const s = (g) => d * Math.sin((g * Math.PI) / 180); T.push({ a: s(A), b: s(B), c: s(C), A, B, C }); }
  for (const t of T) for (let x = 0; x < 6; x++) for (let y = x + 1; y < 6; y++) for (let z = y + 1; z < 6; z++) { const k = [KL[x], KL[y], KL[z]]; if (k.join('') === 'ABC') continue; const r = reshit(Object.fromEntries(k.map((q) => [q, t[q]]))); assert.ok(r.otvety.some(({ K }) => KL.every((q) => Math.abs(K[q] - t[q]) < 1e-4 * (1 + t[q]))), `${k} ${JSON.stringify(t)}`); for (const { K, shagi } of r.otvety) { blizko(K.A + K.B + K.C, 180, 'сумма углов'); assert.doesNotMatch(shagi.join(), /NaN|undefined|Infinity/); } }
});
test('частные случаи и ошибки', () => {
  for (const [p, q, r, u] of TROYKI) blizko(p * p + q * q - 2 * p * q * Math.cos((u * Math.PI) / 180), r * r, `${p} ${q} ${u}`); const r = reshit({ a: 7, b: 8, c: 5 }).otvety[0].K; assert.equal(r.A, 60); assert.equal(reshit({ a: 5, b: 8, A: 30 }).otvety.length, 2); assert.equal(reshit({ a: 8, b: 5, A: 30 }).otvety.length, 1); assert.equal(reshit({ a: 5, b: 10, A: 30 }).otvety.length, 1); blizko(reshit({ a: 6, b: 8, c: 10 }).otvety[0].K.R, 5, 'R');
  for (const d of [{ a: 1, b: 2, c: 5 }, { a: 1, b: 2 }, { A: 60, B: 60, C: 60 }, { a: 1, b: 5, A: 40 }, { a: 3, A: 100, B: 90 }, { a: 5, b: 8, A: 120 }]) assert.throws(() => reshit(d), JSON.stringify(d)); assert.deepEqual([[4, 5, 6], [6, 8, 10], [4, 5, 8]].map((t) => vidPoStoronam(...t).vid), [1, 2, 3]);
});
test('тренажёр принимает свой ответ, чертежи без мусора', () => { for (let u = 0; u <= 6; u++) for (let i = 0; i < 300; i++) { const q = zadachaK(u); assert.ok(q.verno(q.otvet.split(',').length > 1 && u === 6 ? q.otvet.split(',')[0] : q.otvet) || q.verno(q.otvet.split(', ')[0]), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor, q.ris ? nachertit(...q.ris) : 0]), /undefined|NaN|null|Infinity/, q.vopros); } });
