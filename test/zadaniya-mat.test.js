// Генератор заданий по дробям и уравнениям: ответ каждого задания сверяем решателем, варианты не повторяются.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DROBI, URAVNENIYA, posev, varianty, zadaniya } from '../site/js/engine/zadaniya-mat.js';
import { reshit as drob, sravnit } from '../site/js/engine/drobi.js';
import { reshit as uravnenie } from '../site/js/engine/uravneniya.js';
import { listyZadaniy } from '../site/js/engine/mat-list.js';
import { tekst } from '../site/js/engine/drob-pokaz.js';

const vse = (nabor) => Object.keys(nabor).flatMap((k) => zadaniya(nabor, [k], 60).map((q) => [k, q]));

test('ответы к дробям верные, у каждого задания есть варианты', () => {
  posev(1);
  for (const [k, q] of vse(DROBI)) {
    if (q.sravnit) { assert.equal(sravnit(...q.sravnit).znak, q.otv[0], tekst(q.usl)); assert.notEqual(q.sravnit[0], q.sravnit[1]); } else if (q.primer) assert.equal(tekst(drob(q.primer).otvet), tekst(q.otv), `${k}: ${tekst(q.usl)}`);
    const v = varianty(q); assert.ok(v.length >= 3 && v.filter((x) => x.verno).length === 1, `${k}: ${tekst(q.usl)}`);
    assert.equal(new Set(v.map((x) => tekst(x.r))).size, v.length, `${k}: повтор варианта`);
  }
  posev();
});

test('ответы к уравнениям верные', () => {
  posev(2);
  for (const [k, q] of vse(URAVNENIYA)) {
    const r = uravnenie(q.primer); assert.equal(r.status, 'resheno', q.primer);
    const v = varianty(q); assert.ok(v.length >= 3 && v.filter((x) => x.verno).length === 1, `${k}: ${q.primer}`);
    assert.equal(new Set(v.map((x) => tekst(x.r))).size, v.length, `${k}: повтор варианта в ${q.primer}`);
  }
  posev();
});

test('листы идут парами, слова не выходят за поля', () => {
  posev(3);
  for (const [razdel, nabor] of [['drobi', DROBI], ['uravn', URAVNENIYA]]) for (const k of Object.keys(nabor)) {
    const l = listyZadaniy(razdel, zadaniya(nabor, [k], 40), 'Проба', 'Задание'); assert.equal(l.length % 2, 0);
    for (const q of l.flat()) if (q.t) assert.ok(q.x >= 10 && q.x <= 200 && q.y >= 10 && q.y <= 291, `${razdel} ${k}: «${q.t}» ${q.x} ${q.y}`);
  }
  posev();
});
