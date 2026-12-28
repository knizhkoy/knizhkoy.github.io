import test from 'node:test';
import assert from 'node:assert/strict';
import { chast, reshitN, reshitP, reshitU, risN, risO, risP, risU, UTVERZHDENIYA, VIDY, VVODN, zadachaV } from '../site/js/engine/vpisannyy.js';

const blizko = (a, b, t) => assert.ok(Math.abs(a - b) < 1e-3, `${t}: ${a}, а не ${b}`);
test('вписанный, центральный, дуга, часть – по любому одному', () => {
  for (const d of [20, 60, 72, 90, 180, 210, 300]) { const v = { v: d / 2, c: d, d, p: d / 360 }; for (const k of Object.keys(v)) { const r = reshitU({ [k]: v[k] }); for (const q of Object.keys(v)) blizko(r.K[q], v[q], `${d} ${k} ${q}`); blizko(r.drugoy, 180 - d / 2, 'другая сторона'); assert.doesNotMatch(r.shagi.join(), /NaN|undefined|Infinity/); } }
  assert.equal(chast(72), '1/5'); assert.equal(chast(216), '3/5'); assert.match(reshitU({ v: 36 }).shagi.join(), /2 · 36° = 72°/); assert.equal(reshitU({ d: 100 }).OAB, 40); assert.equal(reshitU({ d: 180 }).OAB, null);
});
test('хорда и радиус', () => {
  blizko(reshitU({ AB: 6, R: 6 }).K.v, 30, 'AB = R'); blizko(reshitU({ AB: 5 * Math.sqrt(3), R: 5 }).K.v, 60, 'R√3'); blizko(reshitU({ v: 30, R: 7 }).K.AB, 7, 'хорда'); blizko(reshitU({ v: 45, AB: 10 }).K.R, 5 * Math.SQRT2, 'радиус'); blizko(reshitU({ AB: 10, R: 5 }).K.d, 180, 'диаметр');
  for (const o of [{}, { AB: 5 }, { AB: 11, R: 5 }, { v: 180 }, { d: 360 }, { v: 30, c: 50 }, { p: 1.2 }, { v: -4 }]) assert.throws(() => reshitU(o), JSON.stringify(o));
});
test('вписанный четырёхугольник: любые данные сходятся', () => {
  const cel = ([a, b, c, d]) => ({ a, b, c, d, A: b + c, B: c + d, C: a + d, D: a + b }); for (const q of [[30, 50, 40, 60], [45, 45, 45, 45], [20, 70, 35, 55]]) { const v = cel(q); for (const i of VVODN) for (const j of VVODN) for (const k of VVODN) { if (new Set([i, j, k]).size < 3) continue; let r; try { r = reshitN({ [i]: v[i], [j]: v[j], [k]: v[k] }); } catch (e) { assert.match(e.message, /Этого мало/); continue; } for (const m of Object.keys(r.K)) blizko(r.K[m], v[m], `${q} ${i}${j}${k} ${m}`); } }
  assert.equal(reshitN({ A: 70 }).K.C, 110); const r = reshitN({ B: 100, c: 35 }); assert.equal(r.K.d, 65); assert.match(r.shagi.join(), /∠ABD = 100° − 35° = 65°/); for (const o of [{}, { A: 70, C: 100 }, { A: 190 }, { B: 40, c: 50 }]) assert.throws(() => reshitN(o), JSON.stringify(o));
});
test('хорды, секущие, касательные', () => {
  assert.equal(reshitP({ x: 100, y: 40 }, 'v').K.u, 70); assert.equal(reshitP({ x: 100, y: 40 }, 's').K.u, 30); assert.equal(reshitP({ x: 100, u: 30 }, 's').K.y, 40); assert.equal(reshitP({ y: 40, u: 70 }, 'v').K.x, 100); assert.equal(reshitP({ x: 130 }, 'k').K.u, 65); assert.equal(reshitP({ u: 50 }, 't').K.x, 130);
  for (const [o, v] of [[{ x: 40, y: 100 }, 's'], [{ x: 200, y: 180 }, 'v'], [{ x: 100 }, 'v'], [{}, 'k'], [{ x: 190 }, 't']]) assert.throws(() => reshitP(o, v), JSON.stringify([o, v]));
});
test('чертежи без мусора и внутри поля', () => {
  const D = []; for (let d = 4; d < 360; d += 11) { D.push(risU(d), risU(d, { pod: { AB: 12, OB: 7 } })); } for (const q of [[30, 50, 40, 60], [5, 5, 85, 85], [100, 20, 30, 30]]) D.push(risN(q, { diag: ['AC', 'BD'], u: { A: '70°', CAD: '30°' } })); for (const [v] of VIDY) for (const [x, y] of [[100, 40], [150, 20], [60, 58], [20, 10]]) D.push(risP(v, { x, y }));
  for (const o of D) { const L = risO(o); assert.doesNotMatch(JSON.stringify(L), /NaN|undefined|null|Infinity/); for (const q of L.filter((z) => z.t)) assert.ok(q.x > -3 && q.x < 63 && q.y > -3 && q.y < 63, `${JSON.stringify(o.t)} ${q.t}: ${q.x} ${q.y}`); }
});
test('тренажёр: свой ответ принимается, в тексте нет мусора', () => {
  assert.equal(UTVERZHDENIYA.length, 20); assert.ok(UTVERZHDENIYA.filter((u) => u[1]).length > 8); let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 3000; i++) { const q = zadachaV(i % 7, rnd); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /NaN|undefined|null|Infinity/); assert.ok(q.verno(q.otvet.split(' ≈ ').at(-1)), `${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('777')); if (q.ris) assert.doesNotMatch(JSON.stringify(risO(q.ris)), /NaN|undefined|null|Infinity/, q.vopros); }
});
