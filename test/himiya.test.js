// Молярная масса и валентность: школьные значения, разбор ввода, задачи.
import test from 'node:test';
import assert from 'node:assert/strict';
import { VESHESTVA, chislo, doli, nayti, pereschitat, razobrat, verno, zadacha } from '../site/js/engine/massa.js';
import { ELEMENTY, OPREDELI, OSTATKI, SOLI, SOSTAV, izRim, opredelit, rim, sostavit, zadacha as zadachaV } from '../site/js/engine/valentnost.js';

const sluchay = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

test('молярная масса: известные школьные значения', () => {
  const Z = { H2O: 18, CO2: 44, O2: 32, H2: 2, N2: 28, NH3: 17, HCl: 36.5, NaCl: 58.5, H2SO4: 98, HNO3: 63, H3PO4: 98, NaOH: 40, 'Ca(OH)2': 74, CaCO3: 100, 'Al2(SO4)3': 342, 'CuSO4·5H2O': 250, KMnO4: 158, C6H12O6: 180, C12H22O11: 342, Fe2O3: 160, Al2O3: 102, AgNO3: 170, 'K4[Fe(CN)6]': 368 };
  for (const [f, m] of Object.entries(Z)) assert.equal(razobrat(f).M, m, f);
  for (const v of VESHESTVA) { const r = razobrat(v.f); assert.ok(r.M > 0 && Math.abs(r.M - parseFloat(r.tochnaya.replace(/\s/g, '').replace(',', '.'))) < Math.max(1.2, r.M * 0.02), v.f); assert.ok(Math.abs(r.atomy.reduce((s, a) => s + a.w, 0) - 100) < 1e-9, v.f); }
  assert.equal(new Set(VESHESTVA.map((v) => v.f)).size, VESHESTVA.length);
});

test('молярная масса: ввод названием, строчными и русскими буквами', () => {
  for (const [t, f] of [['вода', 'H2O'], ['Мел', 'CaCO3'], ['сода', 'NaHCO3'], ['серная кислота', 'H2SO4'], ['h2so4', 'H2SO4'], ['Н2О', 'H2O'], ['СО2', 'CO2'], ['H₂SO₄', 'H2SO4'], ['CuSO4*5H2O', 'CuSO4·5H2O'], ['Al2 (SO4)3', 'Al2(SO4)3'], ['железо', 'Fe'], ['Co', 'Co'], ['CO', 'CO']]) assert.equal(nayti(t), f, t);
  for (const t of ['', '   ', 'воздух', 'абракадабра', 'Xx2', 'H2+O2', '12', 'H('.repeat(50)]) assert.throws(() => razobrat(t), Error, t);
});

test('пересчёт массы, молей, объёма и частиц', () => {
  const r = razobrat('CO2'); const a = pereschitat(r, 'm', 88); assert.deepEqual([a.n, a.m, chislo(a.V), chislo(a.N)], [2, 88, '44,8', '12,04']);
  assert.equal(chislo(pereschitat(r, 'V', 11.2).m), '22'); assert.equal(chislo(pereschitat(r, 'N', 3.01).n), '0,5'); assert.equal(pereschitat(r, 'n', 0.5).m, 22);
  assert.ok(!pereschitat(razobrat('NaCl'), 'n', 1).itog.includes('V ='), 'объём соли не считаем');
  for (const x of [0, -1, NaN, Infinity]) assert.throws(() => pereschitat(r, 'm', x)); assert.equal(doli(razobrat('H2O'))[1], 'w(O) = 16 / 18 = 88,89%');
  assert.equal(chislo(1.204e24), '1,204·10²⁴'); assert.equal(chislo(12345.6), '12\u00a0350'); assert.equal(chislo(0), '0');
});

test('задачи по молярной массе решаются своим ответом', () => {
  const rnd = sluchay(7); for (const u of [1, 2, 3, 4, 5]) for (let i = 0; i < 60; i++) { const z = zadacha(rnd, u); assert.ok(verno(chislo(z.y), z.y), z.vopros); assert.ok(!verno(String(z.y * 1.1 + 0.5), z.y), z.vopros); assert.ok(z.reshenie.length && z.itog); }
  assert.ok(verno('36,5 г/моль', 36.5)); assert.ok(verno('36.5', 36.5)); assert.ok(!verno('', 1)); assert.ok(!verno('пять', 5));
});

test('валентность: таблица и определение по формуле', () => {
  assert.equal(new Set(ELEMENTY.map((e) => e.z)).size, ELEMENTY.length); assert.equal(ELEMENTY.find((e) => e.z === 'N').v.at(-1), 4, 'у азота нет валентности V');
  for (const f of OPREDELI) { const r = opredelit(f); assert.ok(r.va && r.vb, f); for (const [z, v] of [[r.a, r.va], [r.b, r.vb]]) assert.ok(ELEMENTY.find((e) => e.z === z).v.includes(v), `${f}: ${z} ${v}`); }
  const p = (f) => { const r = opredelit(f); return `${rim(r.va)} ${rim(r.vb)}`; };
  assert.deepEqual(['Al2O3', 'SO3', 'Mn2O7', 'FeCl3', 'NH3', 'Al2(SO4)3', 'Ca(OH)2', 'NaOH', 'C2H6'].map(p), ['III II', 'VI II', 'VII II', 'III I', 'III I', 'III II', 'II I', 'I I', 'IV I']);
  for (const f of ['H2O2', 'Na2O2', 'Fe3O4']) assert.ok(opredelit(f).osobo && !opredelit(f).va, f);
  assert.match(opredelit('Al2O5').osobo, /необычна/);
  for (const [t, f] of [['so3', 'SO3'], ['AL2O3', 'Al2O3'], ['ca(oh)2', 'Ca(OH)2'], ['h2so4', 'H2SO4'], ['cao', 'CaO'], ['sno2', 'SnO2'], ['hcl', 'HCl'], ['nh3', 'NH3'], ['CO2', 'CO2'], ['CuO', 'CuO']]) assert.equal(opredelit(t).f, f, t);
  for (const f of ['', 'O2', 'KMnO4', 'Al3O5', 'вода']) assert.throws(() => opredelit(f), Error, f);
});

test('формула по валентности и обратно', () => {
  for (const q of [...SOSTAV, ...SOLI]) { const r = sostavit(...q); const o = opredelit(r.f); assert.equal(o.va, q[1], r.f); assert.ok(r.im, r.f); }
  assert.equal(sostavit('S', 6, 'O', 2).f, 'SO3', 'индексы сокращаются'); assert.equal(sostavit('Na', 1, 'OH').f, 'NaOH', 'одна группа без скобок'); assert.equal(sostavit('H', 1, 'O', 2).im, 'вода'); assert.equal(sostavit('N', 3, 'H', 1).im, 'аммиак');
  for (const q of [['O', 2, 'O', 2], ['S', 6, 'SO4'], ['H', 1, 'OH'], ['Cl', 1, 'S', 2], ['S', 6, 'H', 1], ['H', 1, 'N', 3]]) assert.throws(() => sostavit(...q), Error, q.join());
  // любая пара из списков страницы даёт либо формулу, либо понятную подсказку
  for (const e of ELEMENTY) for (const v of e.v) for (const o of OSTATKI) { try { assert.match(sostavit(e.z, v, o.f).f, /^[A-Z]/); } catch (x) { assert.match(x.message, /[а-я]/); } }
  assert.deepEqual(['iv', '4', 'VII', 'x', '', '9'].map(izRim), [4, 4, 7, 0, 0, 0]);
  const rnd = sluchay(3); for (const v of [1, 2, 3]) for (let i = 0; i < 60; i++) { const z = zadachaV(rnd, v); assert.ok(z.verno(z.otvet), z.vopros); assert.ok(!z.verno('VIII'), z.vopros); }
});
