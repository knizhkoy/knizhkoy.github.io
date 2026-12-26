import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS, formula, poisk } from '../site/js/engine/mendeleev.js';
import { dlinnoe, GLAVNYE, korotkoe, listyMendeleev, PERVYE } from '../site/js/engine/mendeleev-list.js';
import { krasivo, raschet, voprosy } from '../site/js/mendeleev-stranica.js';

test('таблица Менделеева: 118 элементов, места не повторяются', () => {
  assert.equal(ELEMENTS.length, 118);
  assert.equal(new Set(ELEMENTS.map((e) => e.symbol)).size, 118);
  ELEMENTS.forEach((e, i) => { assert.equal(e.number, i + 1); assert.ok(e.name && e.latin && e.reading && e.massText && e.type, e.symbol); });
  for (const gde of [dlinnoe, korotkoe]) assert.equal(new Set(ELEMENTS.map((e) => String(gde(e)))).size, 118, gde.name);
  const e = (s) => ELEMENTS.find((q) => q.symbol === s);
  assert.deepEqual([e('Fe').period, e('Fe').group, e('Cl').group, e('He').group, e('Og').period], [4, 8, 17, 18, 7]);
  assert.deepEqual([e('Cl').massSchool, e('Cu').massSchool, e('Fe').massSchool], [35.5, 64, 56]);
});

test('таблица Менделеева: поиск и молярная масса', () => {
  assert.equal(poisk('железо')[0].symbol, 'Fe'); assert.equal(poisk('26')[0].symbol, 'Fe'); assert.equal(poisk('au')[0].symbol, 'Au');
  for (const [f, m] of [['H2O', 18], ['H2SO4', 98], ['Ca(OH)2', 74], ['Al2(SO4)3', 342], ['CuSO4·5H2O', 250], ['NaCl', 58.5]]) assert.equal(raschet(f).summa, m, f);
  assert.throws(() => formula('Xx2')); assert.throws(() => formula('Ca(OH2'));
  assert.equal(krasivo('CuSO4·5H2O'), 'CuSO<sub>4</sub>·5H<sub>2</sub>O');
});

test('таблица Менделеева: вопросы и листы', () => {
  for (const nabor of [PERVYE, GLAVNYE, ELEMENTS.map((q) => q.number)]) for (let i = 0; i < 20; i++) {
    const v = voprosy(nabor); assert.equal(v.length, 8); assert.equal(new Set(v.map((q) => q.e.number)).size, 8);
    for (const q of v) { assert.equal(new Set(q.v.map((x) => x.symbol)).size, 4); assert.ok(q.v.includes(q.e)); }
  }
  for (const [n, listov] of [[{ vid: 'dlinnaya' }, 1], [{ vid: 'korotkaya', chb: true }, 1], [{ vid: 'nazvaniya' }, 1], [{ vid: 'kartochki' }, 4]]) assert.equal(listyMendeleev(n).length, listov, n.vid);
});
