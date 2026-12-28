import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, risunokI, tochkiI, tretya, UTVERZHDENIYA, VVOD, zadachaI } from '../site/js/engine/ravnobedrennyy.js';

const cel = (a, h) => { const b = Math.hypot(a / 2, h); const A = (Math.atan((2 * h) / a) * 180) / Math.PI; return { a, b, P: a + 2 * b, A, B: 180 - 2 * A, h, S: (a * h) / 2 }; };
test('любая пара величин даёт тот же треугольник', () => {
  for (const v of [cel(10, 12), cel(16, 15), cel(7, 7)]) for (let i = 0; i < VVOD.length; i++) for (let j = i + 1; j < VVOD.length; j++) { const [p, q] = [VVOD[i], VVOD[j]]; const imya = `${v.a} ${v.h}: ${p} ${q}`; const d = { [p]: v[p], [q]: v[q] }; if (p === 'P' && q === 'S') { assert.throws(() => reshit(d), /два разных/); continue; } const r = reshit(d); assert.equal(r.polno, !(p === 'A' && q === 'B'), imya); if (!r.polno) continue; for (const k of VVOD) assert.ok(Math.abs(r.K[k] - v[k]) < 2e-3, `${imya}: ${k} = ${r.K[k]}, а не ${v[k]}`); assert.doesNotMatch(r.shagi.join(), /NaN|undefined|Infinity/, imya); }
});
test('особые треугольники и запись решения', () => {
  const r = reshit({ a: 6, b: 6 }); assert.equal(r.vid, 'равносторонний'); assert.match(r.shagi.join(), /все углы по 60°/); assert.equal(reshit({ b: 5, B: 90 }).vid, 'прямоугольный'); assert.equal(reshit({ b: 5, B: 120 }).vid, 'тупоугольный'); assert.ok(Math.abs(reshit({ b: 8, A: 30 }).K.h - 4) < 1e-6); assert.match(reshit({ b: 10, S: 48 }).shagi[0], /тупой угол 106,26°.*основанием 16/);
  const t = reshit({ a: 10, b: 13 }).K; assert.ok(Math.abs(t.r - 10 / 3) < 1e-6 && Math.abs(t.R - 169 / 24) < 1e-6 && Math.abs(t.hb - 120 / 13) < 1e-6); assert.deepEqual(tretya(4, 9).map((q) => q.est), [true, false]); assert.equal(tretya(5, 5).length, 1);
});
test('невозможные данные', () => { for (const o of [{ a: 10, b: 5 }, { a: 10, P: 20 }, { b: 5, P: 20 }, { b: 5, P: 10 }, { b: 4, h: 4 }, { A: 90, a: 3 }, { B: 180, a: 3 }, { a: 3 }, { b: 4, S: 9 }, { a: 6, b: 5, h: 5 }, { P: 10, h: 5 }, { a: -1, h: 2 }]) assert.throws(() => reshit(o), JSON.stringify(o)); });
test('чертёж без мусора', () => { for (const t of [tochkiI(1, 9), tochkiI(9, 1), tochkiI(6, 5)]) for (const vnesh of ['', 'B', 'C']) for (const vysB of [false, true]) assert.doesNotMatch(JSON.stringify(risunokI(t, { vys: true, vysB, vnesh, sh: [['A', 'B', 1]], pod: { AB: 1, BC: 2, AC: 3, AH: 4, BH: 5, A: '50°', C: '50°', B: '80°', ABH: '40°', vn: '130°', ...(vysB ? { AK: 6 } : {}) } })), /NaN|undefined|null/); });
test('тренажёр: свой ответ принимается, в тексте нет мусора', () => { assert.equal(UTVERZHDENIYA.length, 20); for (let u = 0; u <= 4; u++) for (let i = 0; i < 400; i++) { const q = zadachaI(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /undefined|NaN|null|-\d/); if (q.ris) risunokI(q.ris.t, q.ris.o); } });
