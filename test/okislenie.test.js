import test from 'node:test';
import assert from 'node:assert/strict';
import { BIN, chitat, formulaHtml, IONY, KISLOTY, okislenie, SOLI, TABLICA, zadachaO } from '../site/js/engine/okislenie.js';

const o = (t) => okislenie(t).itog.map((q) => q.join(' ')).join(', ');
test('вещества, соли и комплексы', () => {
  for (const [a, b] of [['KMnO4', 'K +1, Mn +7, O −2'], ['Fe2(SO4)3', 'Fe +3, S +6, O −2'], ['NH4NO3', 'N −3, H +1, N +5, O −2'], ['K2Cr2O7', 'K +1, Cr +6, O −2'], ['H2O2', 'H +1, O −1'], ['CaH2', 'Ca +2, H −1'], ['OF2', 'O +2, F −1'], ['O2', 'O 0'], ['Fe3O4', 'Fe +8/3, O −2'], ['K4[Fe(CN)6]', 'K +1, Fe +2, C +2, N −3'], ['[Cu(NH3)4]SO4', 'Cu +2, N −3, H +1, S +6, O −2'], ['CuSO4·5H2O', 'Cu +2, S +6, O −2'], ['CH3COOH', 'C 0, H +1, O −2'], ['серная кислота', 'H +1, S +6, O −2'], ['КМnО4', 'K +1, Mn +7, O −2']]) assert.equal(o(a), b, a);
});
test('ионы в разной записи', () => { for (const a of ['SO4^2-', 'SO42-', 'SO4 2-', 'SO₄²⁻', 'SO4(2-)']) assert.equal(o(a), 'S +6, O −2', a); assert.equal(o('Fe3+'), 'Fe +3'); assert.equal(o('NH4+'), 'N −3, H +1'); assert.equal(o('Cl-'), 'Cl −1'); });
test('ошибки записи', () => { for (const a of ['', 'абв', 'NCl3', 'C2H5NH2']) assert.throws(() => okislenie(a), a); });
test('сумма сходится во всех формулах заданий', () => { for (const f of [...BIN, ...KISLOTY, ...SOLI, ...IONY]) { const r = okislenie(f); const s = r.T.filter((q) => q.s).reduce((a, q) => a + (q.so[0] / q.so[1]) * q.k, 0); assert.ok(Math.abs(s - r.q) < 1e-9, f); assert.doesNotMatch(formulaHtml(r) + r.shagi, /undefined|NaN(?!O)|null/); } assert.equal(TABLICA.length, 40); assert.ok(TABLICA.every((e) => e.n)); });
test('тренажёр принимает свой ответ', () => { for (let u = 1; u <= 5; u++) for (let i = 0; i < 200; i++) { const q = zadachaO(u); assert.ok(q.verno(q.otvet), q.vopros); assert.ok(!q.verno('9')); } assert.equal(chitat('2−'), -2); assert.equal(chitat('6'), 6); assert.equal(chitat('два'), null); });
