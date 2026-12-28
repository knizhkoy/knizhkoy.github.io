import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, risunokR, tochki, tochkiR, UTVERZHDENIYA, VVOD, zadachaR } from '../site/js/engine/romb.js';

const cel = (d1, d2) => { const a = Math.hypot(d1, d2) / 2; const S = (d1 * d2) / 2; return { d1, d2, a, A: (Math.atan(d2 / d1) * 360) / Math.PI, S, h: S / a, P: 4 * a }; };
test('любая пара величин, кроме стороны с периметром, даёт тот же ромб', () => {
  for (const v of [cel(24, 10), cel(16, 12), cel(9, 9)]) for (let i = 0; i < VVOD.length; i++) for (let j = i + 1; j < VVOD.length; j++) { const [p, q] = [VVOD[i], VVOD[j]]; const imya = `${v.d1} ${v.d2}: ${p} ${q}`; const r = reshit({ [p]: v[p], [q]: v[q] }); assert.equal(r.polno, !(p === 'a' && q === 'P'), imya); if (!r.polno) continue; for (const k of VVOD) assert.ok(Math.abs(r.K[k] - v[k]) < 2e-3, `${imya}: ${k} = ${r.K[k]}, а не ${v[k]}`); assert.ok(Math.abs(r.K.r - v.h / 2) < 1e-3); assert.doesNotMatch(r.shagi.join(), /NaN|undefined|Infinity/, imya); }
});
test('перепутанные диагонали и тупой угол', () => {
  const v = cel(24, 10); for (const q of ['a', 'S', 'h', 'P']) { assert.ok(Math.abs(reshit({ d2: 24, [q]: v[q] }).K.d2 - 10) < 1e-3, `d2 ${q}`); assert.ok(Math.abs(reshit({ d1: 10, [q]: v[q] }).K.d1 - 24) < 1e-3, `d1 ${q}`); } assert.equal(reshit({ d1: 6, d2: 8 }).K.a, 5);
  const r = reshit({ a: 10, A: 150 }); assert.equal(Math.round(r.K.S), 50); assert.equal(r.K.B, 150); assert.match(r.shagi[0], /180° − 150° = 30°/); assert.ok(reshit({ d1: 6, d2: 6 }).kvadrat); assert.match(reshit({ a: 8, A: 60 }).shagi.join(), /d₂ = a = 8/);
});
test('невозможные данные', () => { for (const o of [{ a: 5, d1: 10 }, { a: 5, h: 6 }, { a: 5, S: 26 }, { d1: 8, h: 9 }, { A: 180, a: 3 }, { a: 3 }, { d1: 6, d2: 8, a: 7 }, { a: -1, h: 2 }, { a: 5, d2: 11 }]) assert.throws(() => reshit(o), JSON.stringify(o)); });
test('чертёж без мусора', () => { const pod = { AB: 1, BC: 2, CD: 3, AD: 4, AC: 5, BD: 6, AO: 7, BO: 8, OK: 9, A: '60°', B: '120°', OAB: '30°', ABO: '60°' }; for (const t of [tochkiR(30, 1), tochkiR(5, 5), tochkiR(4, 3), tochki(1, 1, 60, 70, 42)]) for (const diag of ['', 'AC', 'BD', 'oba']) for (const krug of [false, true]) assert.doesNotMatch(JSON.stringify(risunokR(t, t.O ? { diag, krug, vysO: true, pod, sh: [['A', 'B', 1]] } : { vys: true, pod: { AD: 1, h: 2, A: '60°' }, sh: [['A', 'B', 1]] })), /NaN|undefined|null/); });
test('тренажёр: свой ответ принимается, в тексте нет мусора', () => { assert.equal(UTVERZHDENIYA.length, 20); for (let u = 0; u <= 5; u++) for (let i = 0; i < 300; i++) { const q = zadachaR(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /undefined|NaN|null/); if (q.ris) risunokR(q.ris.t, q.ris.o); } });
