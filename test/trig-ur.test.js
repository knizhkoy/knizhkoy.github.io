import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo, FUNK, krug, mnozhitel, naOtrezke, prostoe, slozhnoe, ugolPi, uglom, VIDY, zadachaT, znachU } from '../site/js/engine/trig-ur.js';
import { RAZL } from '../scripts/lib/trig-ur-nabor.mjs';

const L = 0.0123; const P = 2 * Math.PI;
/** Корни g на (0,0123; 0,0123 + 2π) перебором: смена знака и касания. */
function perebor(g) { const N = 200000; const out = []; const h = P / N; let a = g(L); let b = g(L + h); for (let i = 2; i <= N; i++) { const c = g(L + i * h); const x = L + (i - 1) * h; if (Number.isFinite(a + b + c) && Math.abs(b) < 0.5 && ((a > 0) !== (b > 0) || (Math.abs(b) < Math.abs(a) && Math.abs(b) <= Math.abs(c) && Math.abs(b) < 1e-7))) { if (!out.length || x - out.at(-1) > 5e-4) out.push(x); } a = b; b = c; } return out; }
const sverit = (serii, g, imya) => { const K = naOtrezke(serii, ugolPi([0, 1]), ugolPi([3, 1])).map((q) => q.x).filter((x) => x > L && x < L + P - 1e-4); const E = perebor(g).filter((x) => x < L + P - 1e-4); assert.equal(K.length, E.length, `${imya}: ${K.map((x) => x.toFixed(3))} и ${E.map((x) => x.toFixed(3))}`); K.forEach((x, i) => assert.ok(Math.abs(x - E[i]) < 1e-3, `${imya}: ${x} ${E[i]}`)); };
test('простейшие уравнения: корни совпадают с перебором', () => {
  for (const f of ['sin', 'cos', 'tg', 'ctg']) for (const a of ['0', '1', '-1', '1/2', '-√3/2', '√3', '-√3/3', '0,3', '-0,7', '1/√2']) for (const [k, b] of [['1', '0'], ['2', 'π/3'], ['-1', 'π/4'], ['1/2', '-π/6']]) { const v = chislo(a); const q = mnozhitel(k); const s = uglom(b); const r = prostoe(f, v, q, s); const g = (x) => FUNK[f]((q[0] / q[1]) * x + znachU(s)) - v.v; if (r.net) assert.ok(Math.abs(v.v) > 1); else sverit(r.serii, g, `${r.ur} → ${r.obsh}`); assert.doesNotMatch(JSON.stringify(r), /undefined|NaN|null/, r.ur); }
});
test('записи ответов', () => {
  const o = (f, a, k = '1', b = '') => prostoe(f, chislo(a), mnozhitel(k), uglom(b)).obsh;
  assert.deepEqual([o('sin', '1/2'), o('sin', '-√2/2'), o('cos', '1/2'), o('cos', '-0,3'), o('tg', '√3'), o('ctg', '0'), o('sin', '0,5', '2', 'π/3'), o('cos', '0', '3'), o('sin', '2')], ['x = (−1)^{n} · π/6 + πn', 'x = (−1)^{n + 1} · π/4 + πn', 'x = ±π/3 + 2πn', 'x = ±(π − arccos 0,3) + 2πn', 'x = π/3 + πn', 'x = π/2 + πn', 'x = (−1)^{n} · π/12 − π/6 + πn/2', 'x = π/6 + πn/3', 'корней нет']);
  for (const t of ['', 'abc', '1/0', '√']) assert.throws(() => chislo(t), t); for (const t of ['0', '', 'x']) assert.throws(() => mnozhitel(t), t);
});
test('сводимые к простейшим: корни совпадают с перебором', () => {
  const { sin, cos, tan } = Math; const G = { s2s: (x, a, b, c) => a * sin(x) ** 2 + b * sin(x) + c, c2c: (x, a, b, c) => a * cos(x) ** 2 + b * cos(x) + c, s2c: (x, a, b, c) => a * sin(x) ** 2 + b * cos(x) + c, c2s: (x, a, b, c) => a * cos(x) ** 2 + b * sin(x) + c, d2s: (x, a, b, c) => a * cos(2 * x) + b * sin(x) + c, d2c: (x, a, b, c) => a * cos(2 * x) + b * cos(x) + c, t2t: (x, a, b, c) => a * tan(x) ** 2 + b * tan(x) + c, odn: (x, a, b) => a * sin(x) + b * cos(x), odn2: (x, a, b, c) => a * sin(x) ** 2 + b * sin(x) * cos(x) + c * cos(x) ** 2, vsp: (x, a, b, c) => a * sin(x) + b * cos(x) - c };
  for (const [v] of VIDY) for (const [a, b, c] of [[2, 1, -1], [2, -3, 1], [1, -1, 0], [1, 3, -2], [2, -5, 2], [1, 1, 1], [0, 1, 1], [-1, 2, 0], [3, 4, 5], [1, Math.sqrt(3), 1]]) { const r = slozhnoe(v, a, b, c); sverit(r.serii, (x) => G[v](x, a, b, c), r.ur); assert.doesNotMatch(JSON.stringify([r.shagi, r.ur]), /undefined|NaN|null|Infinity/, r.ur); }
});
test('тренажёр принимает свой ответ, круг без мусора', () => { for (let u = 0; u <= 6; u++) for (let i = 0; i < 200; i++) { const q = zadachaT(u); assert.ok(q.verno(q.otvet), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /undefined|NaN|null|Infinity/, q.vopros); } assert.doesNotMatch(JSON.stringify(krug([{ x: 1, t: 'π/3' }], { uroven: { f: 'tg', v: 1 } })), /NaN|undefined/); });
test('лист «Разложи на множители»: ответы совпадают с перебором', () => { for (const [ur, g, m] of RAZL) sverit(m.flatMap((q) => prostoe(q[0], chislo(q[1]), mnozhitel(q[2] ?? '1')).serii), g, ur); });
