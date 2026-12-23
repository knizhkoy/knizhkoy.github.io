// Рисунки по шагам: каждый шаг что-то добавляет, числа целые, файл для экрана совпадает с описанием рисунка
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { gotovo, kadr } from '../site/js/engine/shagi.js';
import { dlyaEkrana, listShagov, listyObvesti, scena, vseShagi } from '../scripts/lib/poetapno.mjs';

for (const f of readdirSync(new URL('../scripts/lib/', import.meta.url)).filter((x) => /^risuem-.+\.mjs$/.test(x))) {
  test(`рисунки по шагам: ${f}`, async () => {
    const { GOSTI = {}, PAPKA, RISUNKI, SCENY } = await import(`../scripts/lib/${f}`);
    const naSayte = JSON.parse(readFileSync(new URL(`../site/shablony/${PAPKA}/risunki.json`, import.meta.url), 'utf8'));
    assert.deepEqual(naSayte, JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(RISUNKI).map(([k, r]) => [k, dlyaEkrana(r)])))), 'соберите заново: node scripts/make-risuem.mjs');
    for (const [k, r] of Object.entries(RISUNKI)) {
      const { chasti } = dlyaEkrana(r);
      r.shagi.forEach((_, i) => assert.ok(kadr(chasti, i, r.shagi.length).includes('#e0254a'), `${k}: на шаге ${i + 1} нет ничего нового`));
      assert.ok(!/#e0254a|#9aa0a8/.test(gotovo(chasti)), `${k}: на готовом рисунке остались линии шагов`);
      assert.ok(!/NaN|undefined/.test(vseShagi(r).svg + listShagov(r) + listyObvesti(r).join('')), `${k}: битое число`);
    }
    for (const [k, s] of Object.entries(SCENY)) assert.ok(!/NaN|undefined/.test(scena(s, { ...GOSTI, ...RISUNKI }, true) + scena(s, { ...GOSTI, ...RISUNKI }, false)), k);
  });
}
