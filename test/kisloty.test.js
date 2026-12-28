import test from 'node:test';
import assert from 'node:assert/strict';
import { KISLOTY, kislota, PARY, pasport, PRIMERY, reakciya, UTVERZHDENIYA, zadacha, ZADANIYA } from '../site/js/engine/kisloty.js';
import { otvetHtml, pasportHtml } from '../site/js/kisloty-stranica.js';

test('кислота находится по формуле и названию', () => {
  for (const [t, f] of [['соляная', 'HCl'], ['Серная кислота', 'H2SO4'], ['H₂SO₄', 'H2SO4'], ['h2so4', 'H2SO4'], ['НNO3', 'HNO3'], ['плавиковая', 'HF'], ['фосфорная', 'H3PO4'], ['йодоводородная', 'HI'], ['уксусная', 'CH3COOH']]) assert.equal(kislota(t).f, f, t);
  for (const t of ['', 'абв', 'NaOH']) assert.throws(() => kislota(t), t);
});
test('число атомов водорода равно основности', () => { for (const k of KISLOTY) if (!k.org) assert.equal(Number(k.f.match(/^H(\d?)/)[1] || 1), k.n, k.f); });
test('реакции: продукты и коэффициенты', () => {
  for (const [a, b, m] of [['HCl', 'Zn', 'Zn + 2HCl → ZnCl₂ + H₂↑'], ['H2SO4', 'Fe(OH)3', '2Fe(OH)₃ + 3H₂SO₄ → Fe₂(SO₄)₃ + 6H₂O'], ['H3PO4', 'CaO', '3CaO + 2H₃PO₄ → Ca₃(PO₄)₂ + 3H₂O'], ['HNO3', 'Cu', '3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO↑ + 4H₂O'], ['угольная', 'NaOH', '2NaOH + CO₂ → Na₂CO₃ + H₂O'], ['HCl', 'сода', 'NaHCO₃ + HCl → NaCl + CO₂↑ + H₂O'], ['HF', 'песок', 'SiO₂ + 4HF → SiF₄↑ + 2H₂O']]) assert.equal(reakciya(a, b).mol, m);
  for (const [a, b] of [['HCl', 'Cu'], ['H2SO4', 'CO2'], ['HCl', 'H2SO4'], ['HNO3', 'NaCl'], ['HCl', 'вода'], ['HCl', 'Au']]) assert.ok(reakciya(a, b).net, a + b);
  for (const [a, b] of [['HCl', ''], ['HCl', 'xyz'], ['H2SO4', 'Pb']]) assert.throws(() => reakciya(a, b), a + b);
});
test('паспорт есть у каждой кислоты', () => { for (const k of KISLOTY) { const q = pasport(k.f); assert.equal(q.priznaki.length, 8, k.f); assert.ok(q.reakcii.length, k.f); assert.ok(q.reakcii.every(([, m]) => m.includes('→')), k.f); assert.match(pasportHtml(k.nazv), /sk-formula/); } });
test('примеры и ответ страницы', () => { for (const t of PRIMERY) assert.match(otvetHtml('p', t), /at-sostav/, t); for (const [a, b] of PARY) assert.match(otvetHtml('r', a, b), /sk-formula|не идёт/, a + b); assert.match(otvetHtml('p', 'абв'), /Такой кислоты нет/); });
test('задания: свой ответ принимается', () => { for (const [u] of ZADANIYA) for (let k = 0; k < 300; k++) { const q = zadacha(u); assert.ok(q.verno(q.otvet), q.vopros); assert.ok(!q.verno('абв'), q.vopros); assert.ok(q.razbor.every(Boolean)); } assert.equal(UTVERZHDENIYA.length, 14); });
