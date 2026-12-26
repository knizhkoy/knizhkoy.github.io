import test from 'node:test';
import assert from 'node:assert/strict';
import { ANIMALS, byDate, sameAnimalYears, yearInfo } from '../site/js/engine/vostochnyy.js';
import { KART, polnoe, zadaniya } from '../site/js/engine/vostochnyy-igra.js';

test('восточный календарь: животные, стихии и начало года', () => {
  assert.equal(ANIMALS.length, 12); assert.equal(KART.length, 12);
  for (const [god, kto, data] of [[1984, 'Крыса', '1984-02-02'], [1991, 'Коза', '1991-02-15'], [2000, 'Дракон', '2000-02-05'], [2008, 'Крыса', '2008-02-07'], [2026, 'Лошадь', '2026-02-17'], [2027, 'Коза', '2027-02-06'], [2028, 'Обезьяна', '2028-01-26']]) {
    const y = yearInfo(god); assert.equal(y.animal.name, kto, god); assert.equal(new Date(y.start).toISOString().slice(0, 10), data, god);
  }
  assert.match(polnoe(2027).chey, /Красной Огненной Козы/); assert.match(polnoe(1990).chey, /Белой Металлической Лошади/);
  assert.deepEqual(sameAnimalYears(2027, 1990, 2040), [1991, 2003, 2015, 2027, 2039]);
  for (let g = 1901; g <= 2099; g++) { const [a, b] = [yearInfo(g), yearInfo(g + 1)]; const dney = (new Date(b.start) - new Date(a.start)) / 864e5; assert.ok(dney >= 353 && dney <= 385, String(g)); }
});

test('восточный календарь: родившиеся до начала года', () => {
  assert.equal(byDate(1991, 2, 14).info.animal.name, 'Лошадь'); assert.equal(byDate(1991, 2, 15).info.animal.name, 'Коза');
  assert.equal(byDate(2027, 2, 5).info.animal.name, 'Лошадь'); assert.equal(byDate(2027, 2, 6).info.animal.name, 'Коза');
});

test('восточный календарь: в каждом задании один верный ответ', () => {
  for (let i = 0; i < 40; i++) for (const z of zadaniya()) { const v = z.v ?? z.varianty; if (v) assert.equal(new Set(v.map((q) => (typeof q === 'object' ? q.i ?? q.t ?? JSON.stringify(q) : q))).size, v.length); }
});
