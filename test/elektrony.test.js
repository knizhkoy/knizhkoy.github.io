import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS } from '../site/js/engine/mendeleev.js';
import { atom, chastica, diagramma, ion, IONY, kratko, nesparennye, poFormule, poPravilu, razbor, razobrat, shema, sloi, takieZhe, valentnye, VOZB, vsego, zadachaE, zapis } from '../site/js/engine/elektrony.js';

const Z = Object.fromEntries(ELEMENTS.map((e) => [e.symbol, e.number])); const chisto = (x, m) => assert.doesNotMatch(JSON.stringify(x), /undefined|NaN|null|Infinity/, m);
test('формулы 118 элементов: число электронов и отличия от правила', () => {
  const iskl = []; for (const e of ELEMENTS) { const K = atom(e.number); assert.equal(vsego(K), e.number, e.symbol); assert.equal(sloi(K).reduce((a, b) => a + b), e.number); if (zapis(K) !== zapis(poPravilu(e.number))) iskl.push(e.symbol); }
  assert.equal(iskl.join(' '), 'Cr Cu Nb Mo Ru Rh Pd Ag La Ce Gd Pt Au Ac Th Pa U Np Cm Lr Ds Rg');
});
test('известные формулы', () => {
  const f = (t) => razbor(t).zapis; assert.equal(f('O'), '1s^{2} 2s^{2} 2p^{4}'); assert.equal(f('железо'), '1s^{2} 2s^{2} 2p^{6} 3s^{2} 3p^{6} 3d^{6} 4s^{2}'); assert.equal(f('Fe3+'), '1s^{2} 2s^{2} 2p^{6} 3s^{2} 3p^{6} 3d^{5}'); assert.equal(razbor('S^2-').kratko, '[Ne] 3s^{2} 3p^{6}'); assert.equal(razbor('Cu').kratko, '[Ar] 3d^{10} 4s^{1}');
  for (const [t, K] of [['Sn2+', '[Kr] 4d^{10} 5s^{2}'], ['Pb4+', '[Xe] 4f^{14} 5d^{10}'], ['Ce3+', '[Xe] 4f^{1}'], ['Ga3+', '[Ar] 3d^{10}'], ['Cu2+', '[Ar] 3d^{9}'], ['U4+', '[Rn] 5f^{2}']]) assert.equal(razbor(t).kratko, K, t);
  assert.deepEqual([1, 6, 7, 8, 24, 25, 26, 29, 30].map((z) => nesparennye(atom(z))), [1, 2, 3, 2, 6, 5, 4, 1, 0]); assert.deepEqual([8, 13, 26, 24, 50].map((z) => valentnye(z).n), [6, 3, 8, 6, 4]); assert.equal(valentnye(35).zapis, '4s^{2} 4p^{5}');
  assert.deepEqual(chastica('Cl-'), { z: 17, q: -1 }); assert.deepEqual(chastica('Fe+3'), { z: 26, q: 3 }); assert.deepEqual(takieZhe(atom(10)), ['Ne', 'N^{3−}', 'O^{2−}', 'F^{−}', 'Na^{+}', 'Mg^{2+}', 'Al^{3+}']);
  for (const t of ['', 'Na3+', 'Cl2-', 'Ne+', 'Zz', 'Al4+']) assert.throws(() => razbor(t), t);
});
test('элемент по формуле', () => {
  assert.deepEqual(razobrat('1s22s22p63s23p63d104s1'), atom(29)); assert.deepEqual(razobrat('1s² 2s² 2p⁴'), atom(8)); for (const e of ELEMENTS) { assert.deepEqual(poFormule(e.configuration).est, [e.number], e.symbol); assert.ok(poFormule(valentnye(e.number).zapis).est.includes(e.number), `валентная ${e.symbol}`); }
  assert.deepEqual(poFormule('3s2 3p4').est, [16]); assert.deepEqual(poFormule('4s2 4p5').est, [35]); assert.deepEqual(poFormule('3d5 4s1').est, [24]); assert.equal(poFormule('1s2 2s1 2p3').pohozhe, 6); for (const t of ['', '1s3', '2d1', '1s2 1s2', 'привет', '1p2']) assert.throws(() => poFormule(t), t);
});
test('ионы, возбуждённые состояния, рисунки и тренажёр', () => {
  for (const [s, Q] of Object.entries(IONY)) for (const q of Q) { assert.equal(vsego(ion(Z[s], q)), Z[s] - q, s); chisto({ ...razbor(`${s}${Math.abs(q)}${q > 0 ? '+' : '-'}`), e: 0, val: 0 }, s); } for (const e of ELEMENTS) { const r = razbor(String(e.number)); chisto({ ...r, e: 0, val: r.val.zapis }, e.symbol); chisto(diagramma(r.K), e.symbol); chisto(shema(e.number, r.sloi, 20, 20)); assert.match(kratko(r.K, e.number), /^(\[|1s)/); }
  for (const [s, V] of Object.entries(VOZB)) { assert.equal(zapis(razobrat(V[0])), valentnye(Z[s]).zapis, s); const n = V.map((t) => { assert.equal(vsego(razobrat(t)), vsego(razobrat(V[0])), t); return nesparennye(razobrat(t)); }); n.slice(1).forEach((x, i) => assert.equal(x, n[i] + 2, `${s} ${n}`)); }
  for (let u = 0; u <= 6; u++) for (let i = 0; i < 300; i++) { const q = zadachaE(u); assert.ok(q.verno(q.otvet.replace(/ \(.*/, '')), `${q.vopros} ${q.otvet}`); chisto([q.vopros, q.otvet, q.razbor], q.vopros); if (/Ряд/.test(q.vopros)) assert.equal(q.otvet.length, 2, q.vopros); }
});
