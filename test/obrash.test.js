// Проверки движка, тренажёра и листов страницы «Обращение» (без podklyuchenie.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  poluchitPredlozheniya,
  poluchitPrimeryRoli,
  proveritRol,
  proveritZnaki,
  sborPredlozheniya,
  sleduyushchiyZnak,
  spisokTipov,
  vzyatVoprosy,
} from '../site/js/engine/obrash.js';
import { VOPROSY } from '../site/js/engine/obrash-slova.js';
import { NABORY } from '../scripts/lib/obrash-nabor.mjs';

test('в первом помощнике ровно 20 предложений, все верно проверяются', () => {
  const list = poluchitPredlozheniya();
  assert.equal(list.length, 20);
  for (const item of list) {
    assert.ok(item.slova.length >= 3, item.id);
    const ok = proveritZnaki(item, item.znaki);
    assert.equal(ok.verno, true, `${item.id}: ожидалось верно`);
    assert.equal(sborPredlozheniya(item, item.znaki), ok.pravilno);
    const pust = proveritZnaki(item, {});
    assert.equal(pust.verno, false, `${item.id}: без знаков должно быть неверно`);
    assert.ok(pust.propushcheny.length > 0, item.id);
  }
});

test('переключение и ошибки расстановки знаков', () => {
  assert.equal(sleduyushchiyZnak(''), ',');
  assert.equal(sleduyushchiyZnak(','), '!');
  assert.equal(sleduyushchiyZnak('!'), '');
  const p1 = poluchitPredlozheniya()[0]; // Коля, закрой дверь в класс.
  assert.equal(proveritZnaki(p1, { 0: '!' }).nevernyy.length, 1);
  assert.equal(proveritZnaki(p1, { 0: ',', 2: ',' }).lishnie.length, 1);
});

test('помощник «Обращение или подлежащее?»: все примеры проверяются корректно', () => {
  const list = poluchitPrimeryRoli();
  assert.ok(list.length >= 10);
  for (const item of list) {
    const r = proveritRol(item, {
      ubrat: item.ubrat,
      drugoePodl: item.drugoePodl,
      adresat: item.adresat,
    });
    assert.equal(r.verno, true, item.id);
    assert.equal(r.tip, item.tip, item.id);
    const nepolny = proveritRol(item, { ubrat: item.ubrat });
    assert.equal(nepolny.vseZapolneny, false, item.id);
    assert.equal(nepolny.verno, false, item.id);
  }
});

test('тренажёр содержит не меньше 90 уникальных вопросов по всем темам', () => {
  assert.ok(VOPROSY.length >= 90, `сейчас ${VOPROSY.length}`);
  const ids = new Set(VOPROSY.map((q) => q.id));
  assert.equal(ids.size, VOPROSY.length, 'повтор id вопросов');
  const keys = new Set(VOPROSY.map((q) => `${q.fraza}||${q.vopros}`));
  assert.equal(keys.size, VOPROSY.length, 'повтор формулировок вопросов');
  const tipy = spisokTipov().filter(([k]) => k !== 'vse').map(([k]) => k);
  for (const t of tipy) {
    assert.ok(VOPROSY.some((q) => q.tip === t), `нет вопросов для темы ${t}`);
  }
});

test('в каждом вопросе тренажёра ровно 1 верный вариант и есть подсказки', () => {
  for (const q of VOPROSY) {
    const vernyh = q.varianty.filter((v) => v.verno);
    assert.equal(vernyh.length, 1, q.id);
    assert.ok(q.varianty.length >= 3, q.id);
    assert.ok(q.varianty.filter((v) => !v.verno).every((v) => v.h && v.h.length > 5), q.id);
  }
});

test('vzyatVoprosy возвращает уникальные вопросы без повторов', () => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const vibor = vzyatVoprosy('vse', 15, rand);
  assert.equal(vibor.length, 15);
  assert.equal(new Set(vibor.map((x) => x.id)).size, 15);
});

test('в предложениях помощника и тренажёра нет повторов', () => {
  const pom = new Set(poluchitPredlozheniya().map((x) => sborPredlozheniya(x, x.znaki)));
  for (const q of VOPROSY) {
    assert.equal(pom.has(q.fraza), false, `повтор с помощником: ${q.fraza}`);
  }
});

test('используются только разрешённые имена', () => {
  const zapret = /(Надя|Вася|Аня|Маша|Даша|Саша|Дима|Максим|Артём|Вова|Таня|Юля|Сергей|Андрей|Наташа|Ирина|Елена|Олег|Денис|Рома)/;
  for (const item of poluchitPredlozheniya()) {
    assert.equal(zapret.test(item.slova.join(' ')), false, item.id);
  }
  for (const q of VOPROSY) {
    assert.equal(zapret.test(`${q.fraza} ${q.vopros}`), false, q.id);
  }
});

test('набор листов содержит 6 уникальных комплектов и собирает SVG без NaN', () => {
  const q = NABORY.obrash;
  assert.ok(q);
  assert.equal(q.LISTY.length, 6);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(q.LISTY.map((x) => x[k])).size, 6, `повтор поля ${k}`);
  }
  for (const l of q.LISTY) {
    const svgs = l.listy();
    assert.ok(svgs.length >= 1, l.id);
    for (const s of svgs) {
      assert.equal(/NaN|undefined|null|\[object/.test(s), false, l.id);
    }
  }
});
