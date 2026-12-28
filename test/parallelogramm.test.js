import test from 'node:test';
import assert from 'node:assert/strict';
import { POYAS, reshit, risunok, tochki, ugly, UTVERZHDENIYA, zadachaP } from '../site/js/engine/parallelogramm.js';

const VSE = ['a', 'b', 'ha', 'hb', 'A', 'd1', 'd2', 'f', 'P', 'S']; const RAD = Math.PI / 180;
const cel = (a, b, A) => { const S = a * b * Math.sin(A * RAD); const c = 2 * a * b * Math.cos(A * RAD); const d1 = Math.sqrt(a * a + b * b + c); const d2 = Math.sqrt(a * a + b * b - c); return { a, b, A, S, ha: S / a, hb: S / b, d1, d2, f: Math.asin(Math.min(1, (2 * S) / (d1 * d2))) / RAD, P: 2 * (a + b) }; };
const dano = (o) => ({ ...Object.fromEntries(VSE.map((k) => [k, null])), ...o });
test('по разным данным находится одна и та же фигура', () => {
  const v = cel(12, 10, 30); for (const n of [['a', 'b', 'A'], ['a', 'b', 'S'], ['a', 'ha', 'b'], ['a', 'b', 'd1'], ['a', 'b', 'd2'], ['P', 'ha', 'hb'], ['P', 'a', 'A']]) { const r = reshit(dano(Object.fromEntries(n.map((k) => [k, v[k]])))); assert.ok(r.polno, n.join()); for (const k of ['a', 'b', 'S', 'P', 'ha', 'hb', 'd1', 'd2']) assert.ok(Math.abs(r.K[k] - v[k]) < 1e-4, `${n}: ${k} = ${r.K[k]}`); }
});
test('частные случаи и невозможные данные', () => {
  assert.match(reshit(dano({ a: 12, b: 10, A: 90 })).vid, /прямоугольник/); assert.match(reshit(dano({ a: 10, b: 10, A: 60 })).vid, /ромб/); assert.match(reshit(dano({ a: 10, b: 10, A: 90 })).vid, /квадрат/);
  for (const o of [{ a: 5, b: 3, S: 20 }, { a: 5, b: 3, d1: 9 }, { a: -5, b: 3 }, { a: 5, b: 3, A: 180 }]) assert.throws(() => reshit(dano(o)), JSON.stringify(o));
});
test('углы', () => { const U = (...q) => { const r = ugly(...q); return [r.A, r.B].map(Math.round).join(); }; assert.equal(U('odin', 60, null), '60,120'); assert.equal(U('summa', 140, null), '70,110'); assert.equal(U('raznost', 50, null), '65,115'); assert.equal(U('raz', 4, null), '36,144'); assert.equal(U('otn', 2, 7), '40,140'); assert.equal(U('diag', 35, 45), '80,100'); });
test('чертёж без мусора', () => { for (const A of [15, 60, 90, 150]) assert.doesNotMatch(JSON.stringify(risunok(tochki(13, 9, A), { diag: true, vys: true, vysB: true, sh: true, pod: { AD: 13, AB: 9, h: 4, A: '60°', B: '120°', AC: 5, BD: 6 } })), /NaN|undefined|null/, String(A)); });
test('утверждения и тренажёр', () => { assert.ok(UTVERZHDENIYA.every(([t, d]) => POYAS[t] && (d === 0 || d === 1))); for (let u = 0; u <= 5; u++) for (let i = 0; i < 200; i++) { const q = zadachaP(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /undefined|NaN/); } });
