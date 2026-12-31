import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { igr, IGRY, otobrat, RAZDELY, sluchaynaya } from '../site/js/engine/igonl.js';

test('у каждой игры есть страница, раздел и понятные сведения', () => {
  assert.equal(new Set(IGRY.map((i) => i[0])).size, IGRY.length);
  for (const i of IGRY) {
    assert.ok(existsSync(`site/shablony/${i[0]}/index.html`), i[0]);
    assert.ok(RAZDELY.some((r) => r[0] === i[3]), i[0]);
    assert.match(i[4], /^(1|k|12|k2)$/); assert.ok(i[5] >= 5 && i[5] <= 30 && i[6] >= 3 && i[6] <= 12, i[0]);
  }
  for (const r of RAZDELY) assert.ok(IGRY.filter((i) => i[3] === r[0]).length >= 3, r[0]);
});
test('подбор: пустых сочетаний нет, случайная игра подходит и не повторяется', () => {
  assert.equal(otobrat({ kto: '', min: 0, vozrast: 0 }).length, IGRY.length);
  for (const kto of ['', '1', 'k', '2']) for (const min of [0, 5, 10, 20]) for (const vozrast of [0, 5, 7, 9]) {
    const f = { kto, min, vozrast }; const a = otobrat(f); assert.ok(a.length, JSON.stringify(f));
    for (let k = 0; k < 20; k++) { const x = sluchaynaya(f, a[0][0], () => k / 20); assert.ok(a.includes(x)); if (a.length > 1) assert.notEqual(x[0], a[0][0]); }
  }
  assert.deepEqual([1, 2, 5, 11, 12, 21, 28].map(igr), ['игра', 'игры', 'игр', 'игр', 'игр', 'игра', 'игр']);
});
test('на странице есть карточка каждой игры и её картинка', () => {
  const h = readFileSync('site/shablony/igry-onlayn/index.html', 'utf8');
  for (const i of IGRY) assert.ok(h.includes(`href="../${i[0]}/" data-igra="${i[0]}"`), i[0]);
  for (const m of h.matchAll(/<img src="\.\.\/([^"]+)"/g)) assert.ok(existsSync(`site/shablony/${m[1]}`), m[1]);
});
test('порядок встреч: каждая пара один раз', () => {
  const t = readFileSync('scripts/lib/igonl-nabor.mjs', 'utf8'); const pary = [...t.matchAll(/тур: ([^']+)'/g)].flatMap((m) => m[1].split(', ')).map((x) => x.split('–').sort().join('-'));
  assert.equal(pary.length, 15); assert.equal(new Set(pary).size, 15);
});
