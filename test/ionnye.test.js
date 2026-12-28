// Ионные уравнения: продукты, три уравнения, заряды, обратная задача, разбор готового уравнения, задания.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { atomy, dissociaciya, koef, OBRATNYE, poKratkomu, produkty, prosto, razobrat, UTVERZHDENIYA, veshchestvo, vseReakcii, zadachaI, ZADANIYA } from '../site/js/engine/ionnye.js';

const R = (t) => { const r = razobrat(t); return r.net ? r : { ...r, mol: prosto(r.mol), polnoe: prosto(r.polnoe), kratkoe: prosto(r.kratkoe) }; };

test('сокращённые уравнения по двум веществам', () => {
  const o = { 'BaCl2 + Na2SO4': 'Ba²⁺ + SO₄²⁻ → BaSO₄↓', 'AgNO3 + CaCl2': 'Ag⁺ + Cl⁻ → AgCl↓', 'Na2CO3 + HCl': '2H⁺ + CO₃²⁻ → CO₂↑ + H₂O', 'CaCO3 + HCl': 'CaCO₃ + 2H⁺ → Ca²⁺ + CO₂↑ + H₂O', 'NaOH + H2SO4': 'H⁺ + OH⁻ → H₂O', 'Cu(OH)2 + H2SO4': 'Cu(OH)₂ + 2H⁺ → Cu²⁺ + 2H₂O', 'CuO + HCl': 'CuO + 2H⁺ → Cu²⁺ + H₂O', 'CO2 + NaOH': 'CO₂ + 2OH⁻ → CO₃²⁻ + H₂O', 'CO2 + Ca(OH)2': 'CO₂ + Ca²⁺ + 2OH⁻ → CaCO₃↓ + H₂O', 'Fe + CuSO4': 'Fe + Cu²⁺ → Fe²⁺ + Cu', 'Al + HCl': '2Al + 6H⁺ → 2Al³⁺ + 3H₂↑', 'NH4Cl + NaOH': 'NH₄⁺ + OH⁻ → NH₃↑ + H₂O', 'AlCl3 + Na2CO3': '2Al³⁺ + 3CO₃²⁻ + 3H₂O → 2Al(OH)₃↓ + 3CO₂↑', 'Al(OH)3 + NaOH': 'Al(OH)₃ + OH⁻ → [Al(OH)₄]⁻', 'CH3COOH + KOH': 'CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O', 'CaCl2 + Na3PO4': '3Ca²⁺ + 2PO₄³⁻ → Ca₃(PO₄)₂↓', 'Na2SiO3 + HCl': '2H⁺ + SiO₃²⁻ → H₂SiO₃↓', 'Cu + FeCl3': 'Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺', 'FeS + HCl': 'FeS + 2H⁺ → Fe²⁺ + H₂S↑', 'CuSO4 + H2S': 'Cu²⁺ + H₂S → CuS↓ + 2H⁺', 'H3PO4 + NaOH': 'H₃PO₄ + 3OH⁻ → PO₄³⁻ + 3H₂O', 'AgNO3 + NaOH': '2Ag⁺ + 2OH⁻ → Ag₂O↓ + H₂O', 'NaHCO3 + HCl': 'H⁺ + HCO₃⁻ → CO₂↑ + H₂O', 'Zn + NaOH': 'Zn + 2OH⁻ + 2H₂O → [Zn(OH)₄]²⁻ + H₂↑', 'СаСl2 + К2СО3': 'Ca²⁺ + CO₃²⁻ → CaCO₃↓', 'NH3·H2O + AlCl3': 'Al³⁺ + 3NH₃·H₂O → Al(OH)₃↓ + 3NH₄⁺' };
  for (const [a, b] of Object.entries(o)) assert.equal(R(a).kratkoe, b, a); const q = R('Al2(SO4)3 + BaCl2'); assert.equal(q.mol, 'Al₂(SO₄)₃ + 3BaCl₂ → 2AlCl₃ + 3BaSO₄↓'); assert.equal(q.polnoe, '2Al³⁺ + 3SO₄²⁻ + 3Ba²⁺ + 6Cl⁻ → 2Al³⁺ + 6Cl⁻ + 3BaSO₄↓'); assert.equal(q.summaK, 3); assert.equal(q.summaP, 25);
});

test('не идёт и нельзя рассчитать', () => {
  for (const t of ['NaCl + KNO3', 'CuSO4 + MgCl2', 'Cu + HCl', 'CuS + HCl', 'BaSO4 + HCl', 'BaCO3 + Na2SO4', 'Cu(OH)2 + NaCl', 'Ag + CuSO4', 'HCl + HNO3', 'NaOH + BaCl2', 'CO2 + HCl', 'NaCl + H2SO4', 'CaCO3 + NaOH']) assert.ok(razobrat(t).net, t);
  for (const [t, re] of [['Cu + HNO3', /водорода/], ['FeCl3 + KI', /окислительно/], ['CuSO4 + Na2CO3', /основная соль/], ['CaO + CO2', /без раствора/], ['NaSO4 + BaCl2', /нет в школьной таблице/], ['Ba2+ + SO42-', /без зарядов/], ['HCl', /второе вещество/], ['', /Впишите/], ['HCl + вода', /Не понимаю/], ['NaCl + NaCl', /разных/], ['Na + HCl', /активен/], ['H2CO3 + NaOH', /CO₂/], ['BaCl2 = BaSO4', /Элемент|справа/]]) assert.throws(() => razobrat(t), re, t);
});

test('заряд и атомы сходятся во всех парах', () => {
  const B = vseReakcii(); assert.ok(B.length > 450); const z = (A) => A.reduce((a, q) => a + q.n * q.z, 0); const at = (A) => { const m = new Map(); for (const q of A) for (const [e, n] of atomy(q.f)) m.set(e, (m.get(e) ?? 0) + n * q.n); return JSON.stringify([...m].sort()); };
  for (const { a, b, T } of B) { const n = `${a} + ${b}`; assert.equal(z(T.kl), z(T.kr), n); assert.equal(z(T.PL), 0, n); assert.equal(z(T.PR), 0, n); assert.equal(at(T.kl), at(T.kr), n); assert.equal(at(T.PL), at(T.PR), n); assert.ok(T.kl.every((q) => !T.kr.some((w) => w.f === q.f && w.z === q.z)), n); assert.ok([...T.kl, ...T.kr].every((q) => Number.isInteger(q.n) && q.n > 0), n); }
  for (const [a, b] of OBRATNYE) { const T = razobrat(`${a} + ${b}`); assert.ok(poKratkomu(T.kratkoe).length, `${a} ${b}`); } assert.ok(poKratkomu(razobrat('BaCl2 + Na2SO4').kratkoe).length >= 10);
});

test('готовое уравнение, вещества и диссоциация', () => {
  assert.equal(R('KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O').kratkoe, '2MnO₄⁻ + 16H⁺ + 10Cl⁻ → 2Mn²⁺ + 5Cl₂↑ + 8H₂O'.replace('2MnO₄⁻ + 16H⁺ + 10Cl⁻', '16H⁺ + 2MnO₄⁻ + 10Cl⁻')); assert.equal(R('2CuSO4 + 2Na2CO3 + H2O = Cu2(OH)2CO3 + CO2 + 2Na2SO4').kratkoe, '2Cu²⁺ + 2CO₃²⁻ + H₂O → Cu₂(OH)₂CO₃↓ + CO₂↑'); assert.equal(R('Fe(NO3)3 + KSCN → Fe(SCN)3 + KNO3').mol, 'Fe(NO₃)₃ + 3KSCN → Fe(SCN)₃ + 3KNO₃');
  assert.match(razobrat('Na2CO3 + HCl = NaCl + CO2 + H2O').prim[0], /расставлены/); assert.match(razobrat('Na2CO3 + 3HCl = 2NaCl + CO2 + H2O').prim[0], /не сходилось/); assert.equal(razobrat('NaCl + KNO3 = NaNO3 + KCl').est, false); assert.deepEqual(koef(['Al', 'O2'], ['Al2O3']), [4, 3, 2]); assert.deepEqual(produkty('BaCl2', 'K2SO4').R, ['BaSO4', 'KCl']);
  for (const [f, n] of [['Al2(SO4)3', 5], ['HCl', 2], ['Na3PO4', 4], ['(NH4)2SO4', 3], ['K4[Fe(CN)6]', 5]]) assert.equal(dissociaciya(f).vsego, n, f); for (const f of ['BaSO4', 'H2O', 'CO2', 'Fe', 'CH3COOH', 'Cu(OH)2', 'CuO', 'C2H5OH', 'NH3']) assert.ok(dissociaciya(f).net, f); assert.equal(veshchestvo('Ca(OH)2').malo, true); assert.throws(() => veshchestvo('Al2S3'), /прочерк/);
});

test('задания: верный ответ принимается, неверный нет', () => {
  for (const [u] of ZADANIYA) for (let i = 0; i < 60; i++) { const q = zadachaI(u); const o = q.otvet.replace(/\^\{([^}]*)\}/g, '$1').replace(/[_{}]/g, ''); assert.ok(q.vopros && q.razbor.length, u); assert.ok(q.verno(o), `${u} ${q.vopros} ${o}`); assert.ok(!q.verno('9999'), `${u} ${q.vopros}`); assert.ok(!q.verno(''), u); }
  assert.equal(UTVERZHDENIYA.length, 16); assert.equal(new Set(UTVERZHDENIYA.map((q) => q[0])).size, 16);
});
