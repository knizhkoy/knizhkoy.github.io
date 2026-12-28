import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eo, IONNYE, ionnaya, para, pary, razborSv, ryadSv, SHEMY, svgMol, SVOYSTVA, UTVERZHDENIYA, VESHCH, zadachaSv, ZADANIYA } from '../site/js/engine/svyaz.js';

test('вид связи и решётка по формуле сходятся с проверенным списком', () => {
  assert.ok(VESHCH.length > 60); for (const v of VESHCH) { const r = razborSv(v.f); const k = [...r.svyazi, ...(r.d ? ['d'] : []), ...(r.v ? ['v'] : [])].sort().join(''); assert.equal(k, [...v.sv].sort().join(''), `${v.f}: ${k}`); assert.equal(r.resh, v.r, v.f); assert.equal(razborSv(v.n).f, v.f); assert.doesNotMatch(r.shagi.join(' '), /undefined|NaN|null/); }
});
test('другие вещества и ошибки ввода', () => {
  const k = (f) => { const r = razborSv(f); return r.svyazi.join('') + (r.d ? 'd' : '') + (r.v ? 'v' : ''); };
  for (const [f, o] of [['KMnO4', 'ip'], ['HMnO4', 'pv'], ['Mn2O7', 'p'], ['K2C2O4', 'ipn'], ['(CH3)2NH', 'p'], ['CaC2', 'in'], ['Al4C3', 'i'], ['CO', 'pd'], ['Na[Al(OH)4]', 'ipd'], ['C6H5OH', 'pnv'], ['HCHO', 'p'], ['NaH', 'i'], ['O3', 'n'], ['CuZn', 'm'], ['H₂O', 'pv'], ['AlCl3', 'i'], ['Ca(HCO3)2', 'ip'], ['BaO2', 'in']]) assert.equal(k(f), o, f);
  assert.equal(razborSv('He').itog, 'связи между атомами нет'); assert.match(razborSv('AlCl3').shagi.join(' '), /меньше 1,7/); assert.throws(() => razborSv('')); assert.throws(() => razborSv('H'), /H2/); assert.throws(() => razborSv('чудо')); assert.throws(() => razborSv('Xx2'));
});
test('два элемента и электронные схемы', () => {
  assert.equal(para('H', 'Cl').vid, 'p'); assert.equal(para('H', 'Cl').k, 'Cl'); assert.equal(para('Na', 'Cl').vid, 'i'); assert.equal(para('O', 'O').vid, 'n'); assert.equal(para('Cu', 'Zn').vid, 'm'); assert.throws(() => para('He', 'H')); assert.equal(eo('F'), 3.98);
  assert.equal(pary('N2').obshchie, 3); assert.equal(pary('H2O').obshchie, 2); assert.deepEqual(pary('CO2').svoi, [2, 0, 2]); assert.deepEqual(pary('NH3').svoi, [1, 0, 0, 0]); for (const f of Object.keys(SHEMY)) { const s = svgMol(f); assert.doesNotMatch(s, /NaN|undefined/); const v = { H: 1, C: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7 }; assert.equal((s.match(/<path/g) ?? []).length, SHEMY[f][0].reduce((a, [z]) => a + v[z], 0), f); }
  assert.deepEqual(IONNYE.map((q) => ionnaya(q).f), ['NaCl', 'MgO', 'CaCl2', 'K2O', 'AlF3', 'Na2S', 'Mg3N2', 'LiBr']); assert.equal(ionnaya(IONNYE[2]).st[2], 'Ca^{2+} + 2Cl^{−} → CaCl_{2}');
});
test('задания тренажёра', () => {
  let z = 7; const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  for (const [v] of ZADANIYA) for (let i = 0; i < 120; i += 1) { const q = zadachaSv(v, rnd); assert.ok(q.verno(q.otvet), `${v}: ${q.vopros} → ${q.otvet}`); assert.ok(!q.verno('ерунда'), q.vopros); assert.ok(!q.verno('')); assert.doesNotMatch(q.vopros + q.razbor.join(''), /NaN|undefined/); }
  for (let k = 0; k < SVOYSTVA.length; k += 1) for (let i = 0; i < 20; i += 1) assert.equal(ryadSv(rnd, k).otvet.length, 2); assert.equal(UTVERZHDENIYA.length, 16);
});
