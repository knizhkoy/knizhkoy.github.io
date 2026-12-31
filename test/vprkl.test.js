import assert from 'node:assert/strict';
import test from 'node:test';
import { IMENA, POVTORIT, PREDMETY, VOPROSY } from '../site/js/engine/vprkl-dannye.js';
import { KLASSY, otmetka, plan, proverit, shkaly, varianty } from '../site/js/engine/vprkl.js';
import { existsSync } from 'node:fs';

test('предметы ВПР 5–8: русский и математика обязательны, максимум баллов совпадает со шкалами', () => {
  for (const g of KLASSY) {
    assert.deepEqual(PREDMETY[g].filter((x) => x[1] === 0).map((x) => x[0]), ['ru', 'ma']);
    for (const [k, , , b, u] of PREDMETY[g]) {
      const s = shkaly(g).filter((x) => x.subject === IMENA[k] && x.level !== 'углублённый'); assert.ok(u === 1 || u === 2);
      if (s.length) assert.equal(s.reduce((a, x) => a + x.ranges[3][1], 0), b, `${g} ${k}`);
    }
  }
});
test('проверка: 16 вопросов, четыре разных ответа, верный ответ на своём месте', () => {
  for (const g of KLASSY) {
    const v = varianty(g); assert.equal(v.length, 16); const mesta = [0, 0, 0, 0];
    v.forEach((q, i) => { assert.equal(new Set(q.otvety).size, 4); assert.equal(q.otvety[q.verno], VOPROSY[g][i][2][0]); assert.ok(q.pochemu.length > 15); mesta[q.verno] += 1; });
    assert.ok(Math.min(...mesta) >= 2, `${g}: ${mesta}`);
    assert.equal(proverit(g, v.map((q) => q.verno)).itog, 16); assert.equal(proverit(g, v.map(() => null)).itog, 0);
    for (const d of Object.values(POVTORIT[g])) assert.ok(existsSync(new URL(`../site/shablony/${d}/index.html`, import.meta.url)), d);
  }
});
test('баллы в отметку и план', () => {
  const ru8 = shkaly(8).find((s) => s.subject === 'Русский язык'); assert.equal(otmetka(ru8.id, 21).otmetka, 3); assert.equal(otmetka(ru8.id, 28).otmetka, 5); assert.ok(otmetka(ru8.id, 35).oshibka); assert.ok(otmetka(ru8.id, '').oshibka);
  assert.equal(plan(7, ['fiz'], 6).length, 6); assert.match(plan(7, ['fiz'], 6)[0].chto[1], /Физика/); assert.equal(plan(5, [], 2).length, 2);
});
