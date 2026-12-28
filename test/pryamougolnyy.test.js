import test from 'node:test';
import assert from 'node:assert/strict';
import { dlina, koren, reshit, risunokT, tochkiT, UTVERZHDENIYA, VVOD, zadachaT } from '../site/js/engine/pryamougolnyy.js';

const cel = (a, b) => { const c = Math.hypot(a, b); return { a, b, c, A: (Math.atan(a / b) * 180) / Math.PI, B: (Math.atan(b / a) * 180) / Math.PI, S: (a * b) / 2, P: a + b + c, h: (a * b) / c, ac: (a * a) / c, bc: (b * b) / c, m: c / 2 }; };
// По этим парам треугольник не определяется или нужен кубический корень
const NELZYA = ['A B', 'c m', 'S ac', 'S bc', 'P ac', 'P bc'];
test('любая пара величин даёт тот же треугольник', () => {
  const v = cel(8, 15); for (let i = 0; i < VVOD.length; i++) for (let j = i + 1; j < VVOD.length; j++) { const [p, q] = [VVOD[i], VVOD[j]]; const imya = `${p} ${q}`; const r = reshit({ [p]: v[p], [q]: v[q] }); assert.equal(r.polno, !NELZYA.includes(imya), imya); if (!r.polno) continue; for (const k of VVOD) assert.ok(Math.abs(r.K[k] - v[k]) < 1e-3, `${imya}: ${k} = ${r.K[k]}, а не ${v[k]}`); assert.doesNotMatch(r.shagi.join(), /NaN|undefined|Infinity/, imya); }
});
test('записи решения и невозможные данные', () => {
  assert.match(reshit({ a: 5, b: 5 }).shagi[0], /√50 = 5√2 ≈ 7,07/); assert.match(reshit({ c: 10, A: 30 }).shagi.join(), /вдвое меньше гипотенузы: a = 10 : 2 = 5/); assert.equal(dlina(Math.sqrt(75)), '5√3 ≈ 8,66'); assert.equal(koren(49), ''); assert.equal(koren(72), '6√2');
  for (const o of [{ a: 5, c: 4 }, { a: 5, c: 5 }, { c: 10, h: 6 }, { A: 90, c: 5 }, { a: 3, b: 4, c: 6 }, { a: 3 }, { b: 4, h: 4 }, { P: 10, a: 5 }, { a: -1, b: 2 }]) assert.throws(() => reshit(o), JSON.stringify(o));
  assert.equal(reshit({ a: 3, b: 4, c: 5 }).K.S, 6);
});
test('чертёж без мусора', () => { for (const [a, b] of [[1, 20], [3, 4], [20, 1], [5, 5]]) for (const krug of ['', 'vpis', 'opis']) assert.doesNotMatch(JSON.stringify(risunokT(tochkiT(a, b), { vys: true, med: true, bis: true, krug, pod: { a: 1, b: 2, c: 3, h: 4, m: 5, ac: 6, bc: 7, A: '30°', B: '60°' }, sh: [['A', 'C', 1]], dop: [['B', 'A', 'C', 1]] })), /NaN|undefined|null/, `${a} ${b}`); });
test('тренажёр: свой ответ принимается, в тексте нет мусора', () => { assert.ok(UTVERZHDENIYA.every(([t, d, p]) => t && p && (d === 0 || d === 1))); for (let u = 0; u <= 7; u++) for (let i = 0; i < 300; i++) { const q = zadachaT(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /undefined|NaN|null/); } });
