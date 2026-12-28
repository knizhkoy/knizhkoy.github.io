import test from 'node:test';
import assert from 'node:assert/strict';
import { produkty, REAKCII, uravnyat, VIDY, zadachaR } from '../site/js/engine/ovr.js';

test('известные коэффициенты', () => {
  for (const [t, k] of [['KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O', [2, 16, 2, 2, 5, 8]], ['KMnO4 + Na2SO3 + H2SO4 = MnSO4 + Na2SO4 + K2SO4 + H2O', [2, 5, 3, 2, 5, 1, 3]], ['KMnO4 + K2SO3 + H2O = MnO2 + K2SO4 + KOH', [2, 3, 1, 2, 3, 2]], ['KMnO4 + K2SO3 + KOH = K2MnO4 + K2SO4 + H2O', [2, 1, 2, 2, 1, 1]], ['KMnO4 + H2O2 + H2SO4 = O2 + MnSO4 + K2SO4 + H2O', [2, 5, 3, 5, 2, 1, 8]], ['K2Cr2O7 + HCl = CrCl3 + Cl2 + KCl + H2O', [1, 14, 2, 3, 2, 7]], ['Cr2(SO4)3 + Br2 + NaOH = Na2CrO4 + NaBr + Na2SO4 + H2O', [1, 3, 16, 2, 6, 3, 8]], ['Cu + HNO3 = Cu(NO3)2 + NO + H2O', [3, 8, 3, 2, 4]], ['Zn + HNO3 = Zn(NO3)2 + NH4NO3 + H2O', [4, 10, 4, 1, 3]], ['P + HNO3 + H2O = H3PO4 + NO', [3, 5, 2, 3, 5]], ['FeS2 + O2 = Fe2O3 + SO2', [4, 11, 2, 8]], ['KMnO4 = K2MnO4 + MnO2 + O2', [2, 1, 1, 1]], ['KClO3 + HCl = KCl + Cl2 + H2O', [1, 6, 1, 3, 3]], ['MnO4^- + Fe^2+ + H^+ = Mn^2+ + Fe^3+ + H2O', [1, 5, 8, 1, 5, 4]], ['2KMnO4+16HCl -> 2KCl+2MnCl2+5Cl2+8H2O', [2, 16, 2, 2, 5, 8]]]) assert.deepEqual(uravnyat(t).koef, k, t);
});
test('атомы, заряды и электроны сходятся во всех реакциях', () => {
  for (const { t } of REAKCII) { const r = uravnyat(t); const V = [...r.L, ...r.R]; const S = {}; V.forEach((v, i) => v.A.forEach((x) => { S[x.s] = (S[x.s] ?? 0) + (i < r.L.length ? 1 : -1) * r.koef[i] * x.k; })); assert.ok(Object.values(S).every((n) => n === 0), t); assert.ok(r.pary.length > 1 && r.pary.every((p) => Number.isInteger(p.m) && Number.isInteger(p.e) && p.m > 0), t); assert.equal(r.pary.reduce((a, p) => a + p.e * p.m, 0), 0, t); assert.ok(r.okislitel.length && r.vosstanovitel.length && r.vid > 0, t); assert.doesNotMatch(JSON.stringify([r.shagi, r.uravnenie, r.pary]), /undefined|NaN|null/, t); }
});
test('окислитель, вид, подсказка продуктов и ошибки', () => {
  const r = uravnyat('KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O'); assert.deepEqual([r.okislitel, r.vosstanovitel], [['KMnO₄'], ['HCl']]); assert.match(r.pary.map((p) => p.stroka).join(), /Mn\^\{\+7\} \+ 5e\^\{−\} → Mn\^\{\+2\},2Cl\^\{−1\} − 2e\^\{−\} → Cl_\{2\}\^\{0\}/);
  for (const [t, v] of [['Cl2 + KOH = KCl + KClO3 + H2O', 3], ['H2S + SO2 = S + H2O', 4], ['KClO3 = KCl + O2', 2], ['Fe + Cl2 = FeCl3', 1], ['NaOH + HCl = NaCl + H2O', 0]]) assert.equal(uravnyat(t).vid, v, `${t}: ${VIDY[v]}`); assert.equal(produkty('HNO3 + Cu').length, 2);
  for (const t of ['', 'KMnO4 + HCl', 'Fe + O2 = FeCl3', 'H2 = H2O + O2', 'Xx + O2 = XxO', 'Fe + Fe = Fe']) assert.throws(() => uravnyat(t), t);
});
test('тренажёр принимает свой ответ', () => { for (let u = 0; u <= 7; u++) for (let i = 0; i < 150; i++) { const q = zadachaR(u); assert.ok(q.verno(q.otvet.split(/[,:]/)[0]), `${q.vopros} ${q.otvet}`); assert.doesNotMatch(JSON.stringify([q.vopros, q.otvet, q.razbor]), /undefined|NaN|null/); } });
